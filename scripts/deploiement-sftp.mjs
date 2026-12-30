// Dépose dist/ dans ./www/ par SFTP (voir CLAUDE.md §9). Remplace
// SamKirkland/FTP-Deploy-Action, qui ne connaît que FTP et FTPS, et reprend son
// fichier d'état au même format : seuls les fichiers modifiés sont envoyés, et
// seuls les fichiers déposés par un déploiement précédent peuvent être supprimés.
// Aucune dépendance : client OpenSSH présent sur le runner GitHub.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { chmodSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const LOCAL = resolve('dist');
const DISTANT = 'www';
const ETAT = '.ftp-deploy-sync-state.json';
const CLES = resolve('scripts/ovh_known_hosts');

const { FTP_SERVER, FTP_USERNAME, FTP_PASSWORD, SFTP_PORT = '22' } = process.env;
for (const [nom, valeur] of Object.entries({ FTP_SERVER, FTP_USERNAME, FTP_PASSWORD })) {
  if (!valeur) throw new Error(`Secret manquant : ${nom}`);
}
const hote = FTP_SERVER.trim().replace(/^s?ftp:\/\//, '').replace(/\/+$/, '');

const tmp = mkdtempSync(join(tmpdir(), 'sftp-'));
process.on('exit', () => rmSync(tmp, { recursive: true, force: true }));

// OpenSSH lit le mot de passe par ce relais, qui le prend dans l'environnement :
// il n'apparaît ni dans la ligne de commande, ni dans un fichier.
const relais = join(tmp, 'askpass.sh');
writeFileSync(relais, '#!/bin/sh\nprintf "%s\\n" "$FTP_PASSWORD"\n');
chmodSync(relais, 0o700);

function sftp(commandes) {
  const r = spawnSync('sftp', [
    '-oBatchMode=no', // avant -b, qui désactiverait sinon le mot de passe
    '-oStrictHostKeyChecking=yes',
    `-oUserKnownHostsFile=${CLES}`,
    '-oGlobalKnownHostsFile=/dev/null',
    '-oHostKeyAlias=ovh-hebergement',
    '-oPreferredAuthentications=password,keyboard-interactive',
    '-oPubkeyAuthentication=no',
    '-oNumberOfPasswordPrompts=1',
    '-oConnectTimeout=30',
    '-oServerAliveInterval=15',
    '-P', SFTP_PORT,
    '-b', '-',
    `${FTP_USERNAME}@${hote}`,
  ], {
    input: commandes.join('\n') + '\n',
    encoding: 'utf8',
    env: { ...process.env, SSH_ASKPASS: relais, SSH_ASKPASS_REQUIRE: 'force' },
  });
  if (r.error) throw r.error;
  return r;
}

function lister(dossier = '') {
  return readdirSync(join(LOCAL, dossier), { withFileTypes: true }).flatMap((e) => {
    const name = dossier ? `${dossier}/${e.name}` : e.name;
    if (e.isDirectory()) return [{ type: 'folder', name }, ...lister(name)];
    const contenu = readFileSync(join(LOCAL, name));
    return [{ type: 'file', name, size: contenu.length, hash: createHash('sha256').update(contenu).digest('hex') }];
  });
}

// Un nom sort de dist/ ou du fichier d'état distant : rien d'autre qu'un chemin
// relatif simple, sans « .. », ne doit atteindre une commande sftp.
function verifier(entrees) {
  for (const { name } of entrees) {
    if (!/^[A-Za-z0-9._/-]+$/.test(name) || name.startsWith('/') || name.split('/').includes('..')) {
      throw new Error(`Nom de fichier refusé : ${JSON.stringify(name)}`);
    }
  }
}

const local = lister();
verifier(local);
if (!local.some((e) => e.name === 'index.html')) throw new Error('dist/index.html absent, dépôt annulé.');

// « ls » distingue une première mise en ligne (pas de fichier d'état) d'une panne.
const liste = sftp([`ls -la ${DISTANT}`]);
if (liste.status !== 0) throw new Error(`Connexion ou lecture de ${DISTANT}/ impossible :\n${liste.stderr}`);
let ancien = [];
if (liste.stdout.includes(ETAT)) {
  const copie = join(tmp, 'etat.json');
  const lecture = sftp([`get ${DISTANT}/${ETAT} ${copie}`]);
  if (lecture.status !== 0 || !existsSync(copie)) throw new Error(`Fichier d'état illisible :\n${lecture.stderr}`);
  ancien = JSON.parse(readFileSync(copie, 'utf8')).data;
}
verifier(ancien);

const avant = new Map(ancien.map((e) => [`${e.type}:${e.name}`, e]));
const apres = new Set(local.map((e) => `${e.type}:${e.name}`));
const dossiers = local.filter((e) => e.type === 'folder' && !avant.has(`folder:${e.name}`));
const envois = local.filter((e) => e.type === 'file' && avant.get(`file:${e.name}`)?.hash !== e.hash);
const retraits = ancien.filter((e) => !apres.has(`${e.type}:${e.name}`));

const etat = join(tmp, 'nouvel-etat.json');
writeFileSync(etat, JSON.stringify({
  description: 'Ne pas supprimer : liste des fichiers du dernier déploiement (scripts/deploiement-sftp.mjs).',
  version: '1.0.0',
  generatedTime: Date.now(),
  data: local,
}, null, 4));

// Le tiret initial tolère l'échec d'une ligne (dossier déjà créé, fichier déjà
// retiré, dossier non vide). Un envoi raté arrête tout avant l'écriture de
// l'état : le déploiement suivant reprend alors les mêmes fichiers.
const depot = sftp([
  ...dossiers.map((e) => `-mkdir ${DISTANT}/${e.name}`),
  ...envois.map((e) => `put ${join(LOCAL, e.name)} ${DISTANT}/${e.name}`),
  ...retraits.filter((e) => e.type === 'file').map((e) => `-rm ${DISTANT}/${e.name}`),
  ...retraits.filter((e) => e.type === 'folder').sort((a, b) => b.name.length - a.name.length)
    .map((e) => `-rmdir ${DISTANT}/${e.name}`),
  `put ${etat} ${DISTANT}/${ETAT}`,
]);
if (depot.status !== 0) throw new Error(`Dépôt interrompu :\n${depot.stderr}`);

const nbRetraits = retraits.filter((e) => e.type === 'file').length;
console.log(`Dépôt SFTP terminé : ${envois.length} fichier(s) envoyé(s), ${nbRetraits} supprimé(s).`);
