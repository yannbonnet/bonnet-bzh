# bonnet.bzh — brief de projet

Ce fichier est lu à chaque session Claude Code. Il fait autorité sur les décisions
d'architecture, d'édition et de design. En cas de doute, demander plutôt qu'inventer.

---

## 1. Objectif

Site personnel de Yann Bonnet sur `bonnet.bzh`. Ce n'est **pas** un CV en ligne ni un
site de personal branding. C'est une **bibliothèque d'archives commentées** sur les
politiques publiques du numérique, la gouvernance de l'IA et la cybersécurité — un
endroit où l'on vient chercher un rapport, comprendre pourquoi il a été écrit, et savoir
ce qu'il en est advenu.

Test de validation permanent : *un chercheur, un journaliste ou un fonctionnaire qui ne
sait pas qui est Yann Bonnet doit repartir avec quelque chose d'utile.* Toute page qui
échoue à ce test est à retravailler ou à supprimer.

## 2. Précédent à respecter : genea.bonnet.bzh

Le sous-domaine `genea.bonnet.bzh` existe déjà et donne le standard de qualité :
long-form éditorial, prose française soignée, données chiffrées, cartes et graphiques
SVG faits main, sources listées, et surtout **honnêteté méthodologique** (contradictions
entre sources signalées, biais statistiques explicités, hypothèses présentées comme
telles).

Le nouveau site doit être reconnaissable comme venant de la même main : même voix, même
exigence de sourçage, même couleur de thème (`#222b33`). Ne pas produire un site
« corporate » à côté d'un site « artisanal ».

## 3. Ce qui règle le problème du nombrilisme

Trois règles non négociables. Elles priment sur toute considération esthétique.

1. **Le rôle exact est déclaré, toujours.** Chaque ressource porte un champ `role` :
   `auteur`, `co-auteur`, `coordinateur`, `contributeur`, `membre du groupe`. Jamais de
   flou. « Membre du HLEG, contribution aux volets économiques et sécurité » est plus
   honnête, donc plus solide, que le silence.
2. **La notice critique est obligatoire.** Chaque fiche comporte une rétrospective de
   3 à 6 lignes : ce que le texte visait, ce qu'il a produit, **et ce qui a mal vieilli
   ou n'a pas été suivi d'effet**. Une fiche sans cette dernière partie est incomplète.
3. **On cite les autres.** Co-auteurs nommés systématiquement. Chaque thème comporte au
   moins deux ou trois références *non écrites par Yann Bonnet* qui font autorité sur le
   sujet, clairement identifiées comme telles.

Volume cible : **12 à 20 ressources**, pas davantage. Une sélection resserrée et
commentée vaut mieux qu'un catalogue exhaustif. Si une entrée n'a pas de notice critique
intéressante à porter, elle ne rentre pas.

## 4. Public visé

Par ordre de priorité : chercheurs et étudiants en politiques publiques du numérique ;
journalistes ; agents publics et parlementaires ; pairs internationaux (d'où la version
anglaise). Pas les recruteurs — le CV PDF existe pour ça.

## 5. Architecture

```
/                       Accueil — 2 lignes de présentation, orientation, rien de plus
/communs                Bibliothèque, filtrable et triable
/communs/[slug]         Fiche détaillée d'une ressource
/communs/theme/[theme]  Page de thème préfiltrée (repli sans JS des filtres, §8)
/a-propos               Parcours factuel + lien vers le CV PDF
/mentions-legales       Obligatoire (LCEN)
/genealogie             Enquête généalogique (ex-genea.bonnet.bzh)
/en/...                 Miroir anglais de / et /communs au minimum
                        (/en/commons, /en/commons/[slug], /en/commons/theme/[theme],
                        /en/genealogy — traduction intégrale de /genealogie)
```

**`/genealogie` n'est pas un commun.** Page intégrée depuis l'ancien site
`genea.bonnet.bzh`, hors de la collection `ressources` : absente du flux RSS, des
filtres, des pages de thème — sur les deux langues. Traduite intégralement en anglais
(`/en/genealogy`, slug propre puisque le mot lui-même se traduit), avec `hreflang`
réciproque entre les deux comme une vraie paire FR/EN. La prop `hreflangSeul` de
`BaseLayout.astro` (hreflang sans réciproque) a servi pendant la traduction, le temps
que la version anglaise n'existait pas encore ; elle reste disponible pour une future
page qui se trouverait dans la même situation transitoire. La redirection 301 de
`genea.bonnet.bzh` vers `/genealogie` **ne se fait pas dans ce dépôt** : ce sous-domaine
vit dans son propre dossier sur l'hébergement OVH (§9), la règle doit être posée côté
serveur, hors du `.htaccess` de `bonnet.bzh`.

Section renommée « Ressources » → « Communs » en cours de phase 4 (URL et libellés) ;
le dossier de contenu `src/content/ressources/` et la clé de collection Astro
`ressources` gardent leur nom, chemins techniques invisibles du lecteur (§6).

Plus un lien net et assumé vers `genea.bonnet.bzh` (projet distinct, sous-domaine
distinct, pas de fusion).

**Accueil — contrainte stricte :** deux lignes de présentation maximum. Poste actuel,
et ce à quoi sert le site. Les fonctions passées (Campus Cyber, ANSSI, CNNum) vont dans
`/a-propos`, pas sur la home. Le premier bloc visible sous l'en-tête doit être la
bibliothèque, pas la biographie.

## 6. Modèle de contenu

Astro 5 content collections avec la **Content Layer API**. Le fichier de définition vit
à la racine de `src/` (**`src/content.config.ts`, pas `src/content/config.ts`**), et
charge les fiches via un `loader: glob(...)`. Le schéma est le cœur du projet : le poser
avant tout le reste.

**Bilingue : un fichier par langue de site.** Chaque ressource a une fiche FR et,
quand elle existe, une fiche EN — deux fichiers Markdown distincts, pas des champs
imbriqués `{ fr, en }`. Ils vivent dans
`src/content/ressources/fr/<slug>.md` et `src/content/ressources/en/<slug>.md`, reliés
par un champ `groupe` commun aux deux fichiers. **Les deux slugs peuvent différer**, mais
seulement pour suivre le nom du document, pas la langue de la fiche : un document
français garde son nom propre dans l'URL anglaise, exactement comme dans son titre (voir
plus bas) — `rapport-villani-2018` reste `rapport-villani-2018` en EN, il ne devient pas
`villani-report-2018`. Seuls les documents nativement anglais (HLEG, *Blueprint*, INTAiC)
peuvent porter un slug d'apparence anglaise, et ils l'ont déjà côté FR puisque c'est leur
vrai nom. En pratique, sur les dix-sept ressources actuelles, aucune ne justifie un slug
EN distinct du slug FR — y compris `rapport-villani-2018` : « the Villani report » est
bien la désignation anglaise établie, mais une exception unique sur dix-sept coûte plus
en incohérence qu'elle n'apporte en exactitude, et a été écartée pour cette raison. Le
slug de chaque fiche est celui de son nom de fichier ; `groupe` est le seul champ qui les
relie (retrouver le pendant EN d'une fiche FR, générer les liens hreflang, etc.). Absence
de fichier dans `en/` = pas encore de traduction : c'est le signal lui-même, pas un champ
vide à gérer — cas fréquent puisque la version française est toujours rédigée en premier.

**`groupe` reste indispensable même quand les dix-sept slugs FR et EN coïncident.**
Ce champ peut sembler redondant avec le nom de fichier tant que l'égalité est parfaite —
elle ne le restera pas : `groupe` redevient la seule clé d'appariement dès qu'une
ressource future n'existe que dans une langue, ou qu'un slug doit changer d'un seul côté
sans casser le lien FR/EN. Ne pas le supprimer au prétexte de simplifier.

**`resume` (front-matter) et notice critique (corps Markdown) sont deux choses
différentes et ne doivent jamais être fusionnées, ni paraphrasées l'une dans l'autre :**
le premier décrit factuellement, en une ligne, ce que dit le document ; le second juge,
en 3 à 6 lignes de prose, ce qu'il en est advenu (§3.2). La notice n'est **pas** un champ
Zod — rédiger du texte long dans une chaîne YAML impose des blocs `|` et une discipline
d'indentation pénible, alors que le corps Markdown s'écrit naturellement (paragraphes,
liens, emphase). Le front-matter porte uniquement les métadonnées et `resume` ; le corps
du fichier porte la notice.

**`dateNotice` et `annee`/`dateExacte` décrivent deux choses différentes, à ne jamais
confondre : `annee`/`dateExacte` datent le document commenté, `dateNotice` date la
rédaction de la notice elle-même (ce texte-ci).** Les deux peuvent être très éloignées —
une notice écrite en août 2026 sur un avis de 2013 porte `annee: 2013` et
`dateNotice: "2026-08"`. Champ ajouté a posteriori pour les données structurées JSON-LD de chaque fiche
(`Article.datePublished`, dans `RessourceLayout.astro`) : sans lui, la seule date
disponible était celle du document, et l'attribuer à la notice aurait affirmé qu'elle
datait de 2013 alors qu'elle vient d'être écrite. Optionnel dans le schéma, mais renseigné sur les dix-sept
ressources actuelles à `"2026-08"`, la date réelle de leur rédaction.

```ts
// src/content.config.ts
import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const ressources = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/ressources' }),
  schema: z.object({
    titre: z.string(),
    sousTitre: z.string().optional(),
    annee: z.number(),
    dateExacte: z.string().optional(),            // ISO, si connue
    dateNotice: z.string().optional(),             // rédaction de LA NOTICE, pas du document
    type: z.enum(['rapport', 'avis', 'note', 'article', 'tribune',
                  'guidelines', 'audition']),
    cadre: z.string(),                             // institution commanditaire
    role: z.enum(['auteur', 'co-auteur', 'coordinateur',
                  'contributeur', 'membre du groupe']),
    coAuteurs: z.array(z.string()).default([]),
    langueDocument: z.enum(['fr', 'en']),          // langue du DOCUMENT ARCHIVÉ, pas du site
    groupe: z.string(),                            // identifiant partagé FR/EN de la ressource
    themes: z.array(z.enum(['ia', 'cybersecurite', 'souverainete',
                            'politiques-publiques', 'education',
                            'sante', 'travail'])).min(1),
    lienCanonique: z.string().url().optional(),    // source officielle
    lienArchive: z.string().url().optional(),      // Wayback Machine
    copieLocale: z.string().optional(),            // /pdf/xxx.pdf
    licence: z.string().optional(),                // ex. « Licence Ouverte 2.0 »
    resume: z.string().max(300),                   // factuel, une ligne, ce que dit le texte
    aVerifier: z.boolean().default(false),         // lien mort ou info à confirmer
  }),
});

export const collections = { ressources };
```

**`langueDocument` ne décrit pas la langue de la fiche** (celle-ci est déterminée par
son dossier `fr/` ou `en/`), mais celle du document archivé lui-même — un rapport de la
Commission européenne rédigé en anglais reste `langueDocument: 'en'` même sur la fiche
EN *et* sur une éventuelle fiche FR qui le commente.

**Champ `aVerifier` :** beaucoup de liens vers des rapports publics des années 2013-2019
sont morts ou instables (dissolution d'institutions, refonte de sites). Marquer, ne pas
deviner. Ne jamais fabriquer une URL plausible : si le lien canonique n'est pas confirmé,
laisser vide et passer `aVerifier: true`.

**Traduction de `role: coordinateur` :** en anglais, ce libellé est **« Coordinator »**,
pas « Coordinating author ». Ce n'est pas un oubli à corriger : la valeur désigne
spécifiquement le fait d'avoir fait produire un texte sans le signer soi-même, et
« Coordinating author » réintroduirait une paternité d'auteur que le rôle exclut
justement. Un choix plus flatteur n'est pas un choix plus exact.

**Noms d'institutions dans les fiches EN (`cadre`, `sousTitre`, et tout champ qui les
mentionne) : ne jamais forger une dénomination anglaise qui n'existe pas.** Deux cas,
deux traitements :
- **L'institution a une dénomination anglaise officielle** (celle qu'elle emploie
  elle-même en anglais, pas une traduction qu'on lui invente) : on l'utilise directement.
  Exemples : *Paris Peace Forum* (nom anglais officiel du Forum de Paris sur la Paix),
  *High-Level Expert Group on Artificial Intelligence* / *European Commission* (la
  Commission européenne publie en anglais sous ces noms).
- **L'institution n'a pas de dénomination anglaise officielle** : on garde le nom
  français, glosé en bas de casse entre parenthèses au premier usage — jamais une
  traduction forgée. Le Conseil national du numérique n'a pas de nom anglais officiel ;
  « French National Digital Council » serait une invention qui rendrait l'institution
  introuvable pour qui chercherait sa trace. Écrire plutôt :
  ```yaml
  cadre: "Conseil national du numérique (French national digital council)"
  ```
  Même logique pour tout futur sigle ou institution française sans équivalent anglais
  reconnu, y compris dans le corps des notices (`saisine`, `rapporteur général`, etc.) —
  voir le glossaire ci-dessous, qui recense les choix déjà faits pour ne pas les
  retraduire différemment fiche après fiche.

**Glossaire des termes institutionnels sans équivalent anglais officiel**, choix retenus
en traduisant les dix-sept notices (à compléter à chaque nouveau terme rencontré, jamais
à retraduire autrement une fois qu'il y figure) :
- **ANSSI** → *ANSSI (the French national cybersecurity agency)*
- **Conseil national du numérique / CNNum** → *Conseil national du numérique (French
  national digital council)* ; ou, en cours de phrase après une première mention, *the
  CNNum (Conseil national du numérique)* / *the Council*
- **Cour des comptes** → *the Cour des comptes (France's national audit court)*
- **Défenseur des droits** → *the Défenseur des droits (the French ombudsman)*
- **saisine** → *a saisine (formal referral)*
- **rapporteur** (poste de chargé de mission au CNNum, pas le sens onusien du terme) →
  *a rapporteur — a staff policy officer — at the Conseil national du numérique*
- **direction interministérielle du numérique (DINUM)** → *the direction
  interministérielle du numérique (the interministerial digital directorate)*
- **direction générale des entreprises (DGE)** → *the direction générale des
  entreprises (the directorate general for enterprises)*
- **Alliance pour la confiance numérique** → *the Alliance pour la confiance numérique
  (the digital trust industry alliance)*
- **Studio des Communs** (programme interne au Campus Cyber) → *the Studio des Communs
  (the Campus's shared-commons studio)*
- **Forum International de la Cybersécurité (FIC)** → *the Forum International de la
  Cybersécurité (the International Cybersecurity Forum)*
- **espace numérique de santé** → *the espace numérique de santé (the personal digital
  health record)*
- **SNT (sciences numériques et technologie)** → *the SNT (sciences numériques et
  technologie — digital sciences and technology) course*
- **NSI (numérique et sciences informatiques)** → *the NSI (numérique et sciences
  informatiques — digital and computer science) specialisation*
- **ISN (informatique et sciences du numérique)** → *the ISN option (informatique et
  sciences du numérique — information technology and digital sciences)*
- **CAPES** → *the CAPES (the secondary-school teaching certification exam)*
- **agrégation** (concours d'enseignement, pas le sens général du mot) → *the agrégation
  (a more senior, competitive teaching qualification)*
- **Société informatique de France** → *the Société informatique de France (France's
  computer science learned society)*
- **lycée / lycées** → gardé tel quel, glosé *(upper-secondary schools)* au premier
  usage seulement — mot suffisamment passé dans l'usage anglais pour ne pas répéter la
  glose à chaque occurrence, à la différence des sigles ci-dessus.

Cas apparentés qui ne suivent **pas** cette règle, à ne pas confondre avec elle :
- **Plateforme des données de santé** garde son propre nom de marque, déjà bilingue :
  *Health Data Hub*, sans glose — ce n'est pas une traduction qu'on lui prête, c'est son
  vrai nom.
- **OCDE** se traduit directement en **OECD** : les deux sont les sigles officiels d'une
  même organisation multilingue, pas une invention.
- **règlement sur l'IA**, **règlement sur les services numériques**, **règlement sur les
  marchés numériques** se traduisent directement par leurs noms anglais officiels — *the
  AI Act*, *the Digital Services Act*, *the Digital Markets Act* — puisque ce sont des
  actes de l'Union européenne dotés d'une dénomination anglaise propre, pas des
  institutions françaises sans équivalent.

**RÈGLE ABSOLUE, sans exception : toute liste du front-matter s'écrit à tirets, jamais
entre crochets.** `coAuteurs`, `themes`, `liensComplementaires` — un élément par ligne,
quelle que soit la longueur de la liste :
```yaml
coAuteurs:
  - "Daniel Kaplan"
  - "Jan Krewer"
```
jamais `coAuteurs: [Daniel Kaplan, Jan Krewer]` — même courte, même sur une seule ligne,
même séparée par des virgules régulières. Si tu écris ou modifies une fiche et que tu
rencontres une liste entre crochets, convertis-la avant de continuer, sans attendre qu'on
te le demande.

**Pourquoi ce n'est pas négociable :** la forme entre crochets a cassé silencieusement,
sans erreur de schéma et donc sans que `npm run check` le détecte, sur **huit fiches**
relevées à ce jour lors de balayages successifs — la plupart avec des noms séparés par des
points-virgules, parsés comme une chaîne unique au lieu d'une liste de plusieurs
co-auteurs (incidents sur `rapport-villani-2018.md`, `ambition-numerique-2015.md`,
`cnnum-fiscalite-numerique-2013.md`, `cnnum-jules-ferry-3-0-2014.md`,
`cnnum-neutralite-plateformes-2014.md`, `cnnum-ptci-numerique-2014.md`,
`cnnum-sante-2015.md`, `cnnum-travail-emploi-2016.md`), et deux fois par un repli de ligne
invalide en YAML de bloc (`blueprint-multinational-ai-2025.md`,
`intaic-evidence-gap-2026.md`). Le nombre de récidives, malgré la règle déjà documentée
ici, est la preuve que la vérifier une fois ne suffit pas : à chaque intervention sur une
fiche existante, vérifier aussi ses autres listes, pas seulement celle qu'on modifie.

**Champ `copieLocale` :** un PDF par fiche dans `public/pdf/` (recopié tel quel dans
`dist/` par Astro), nommé strictement `<groupe>.pdf` (ex. `intaic-evidence-gap-2026.pdf`),
référencé par `copieLocale: "/pdf/<groupe>.pdf"`. Dans le bloc de métadonnées
(`MetaBloc.astro`), ce lien est mis en évidence typographique par rapport à
`lienCanonique` et `lienArchive` : c'est celui que la plupart des lecteurs suivront.
**`licence` devient obligatoire dès qu'une copie locale est servie** — pas une simple
recommandation : héberger un document sans indiquer sous quelle licence serait une
négligence, sur un site qui publie ses propres notices en CC BY 4.0 (§10). Vérifier la
licence avant le dépôt du PDF, jamais après.

**Vérification obligatoire :** Zod ne peut pas rendre la notice obligatoire puisqu'elle
n'est plus un champ du schéma. `npm run check` doit donc, en plus de `astro check`,
échouer si le corps Markdown d'une fiche est vide ou contient encore `TODO` — c'est le
garde-fou qui remplace la contrainte Zod perdue.

## 7. Contenu à couvrir

À structurer, en appliquant la règle des 12-20 entrées.

- **IA & gouvernance** — Rapport Villani (2018, co-pilote) ; HLEG Commission européenne
  (2018-2020) : *Ethics Guidelines for Trustworthy AI* (2019) et *Policy and Investment
  Recommendations* (2019) ; note *A Blueprint for Multinational Advanced AI Development*
  (Oxford Martin AI Governance Initiative / Forum de Paris sur la Paix, 2025, avec
  Adrien Abécassis, Yoshua Bengio et al.).
- **CNNum (2013-2018)** — *Ambition Numérique* (2015, rapport au Premier ministre) ;
  fiscalité du numérique (2013) ; volet numérique du PTCI (2014) ; neutralité des
  plateformes (2014) ; *Jules Ferry 3.0* / éducation (2014) ; santé (2015) ;
  travail & emploi (2016) ; prédictions, chiffrement et libertés (2017) ; *Pour une
  convergence des transitions écologique et numérique*, appel à engagements avec l'IDDRI
  et Place to B (2015, cinq jours avant l'ouverture de la COP21).
  → Regrouper : une fiche « série CNNum » ne suffit pas, mais huit fiches séparées
  déséquilibrent la bibliothèque. Proposer un arbitrage plutôt que de trancher seul.
  → **Ne pas confondre** cet appel de 2015 avec la feuille de route « environnement et
  numérique » remise par le CNNum en juillet 2020 : cinquante mesures chiffrées, un
  instrument d'une tout autre nature, remise à une ministre de la Transition écologique et
  un secrétaire d'État au Numérique — et à laquelle Yann Bonnet n'a pas participé, ayant
  quitté le Conseil en 2018. Erreur factuelle facile à commettre, la fiche 2015 le
  précise déjà dans sa notice.
- **Cybersécurité & souveraineté** — positions et synthèses des périodes ANSSI
  (2018-2021) et Campus Cyber (2021-2025) : communs numériques, confiance, souveraineté
  technologique européenne. Deux fiches se répondent sur le Campus Cyber : le rapport de
  préfiguration remis au Premier ministre (janvier 2020) et la note rétrospective écrite
  pour ce site (2026) — la seule paire de la bibliothèque où projet et bilan sont tous
  deux commentés par le même co-auteur.
- **Articles & contributions** — publications académiques et en revue (Dauphine,
  I2D/Cairn), interventions institutionnelles.

## 8. Design

Style éditorial et académique, dans la continuité de genea. Palette sombre/neutre
articulée autour de `#222b33`, fond clair cassé, une seule couleur d'accent utilisée avec
parcimonie.

**Interdits explicites** (sinon le rendu tombe dans le gabarit générique) :
dégradés, glassmorphisme, ombres portées diffuses, cartes à coins très arrondis,
émojis en guise d'icônes, animations d'apparition au scroll, section « hero » pleine
hauteur, badges colorés multiples.

**Typographie** : une serif de lecture pour le corps (Source Serif, Newsreader ou
équivalent), une sans-serif pour la navigation et les métadonnées. Échelle typographique
définie explicitement, mesure de ligne entre 62 et 72 caractères. Ne pas utiliser la
police Marianne (usage réservé à l'État).

**Nombres, dans le corps des notices :** les nombres qui constituent une donnée —
montants, effectifs, surfaces, pourcentages, années — s'écrivent en chiffres, jamais en
lettres : « dix virgule quarante-cinq milliards » est illisible, « 10,45 milliards »
se lit d'un coup d'œil. Séparateur de milliers : une espace insécable fine (` `),
jamais un point ni une virgule (`107 000 emplois`, pas `107.000` ni `107,000`).
Séparateur décimal : la virgule (`21,3 milliards`, jamais `21.3`). Les nombres qui ne sont
*pas* une donnée — une approximation assumée (« une trentaine de ressources », « une
cinquantaine de délégations »), un dénombrement rhétorique de petite quantité (« trois
choses », « cinq campus territoriaux », « deux registres »), ou une durée narrative
(« trois ans après l'ouverture », « cinq jours avant ») — restent en toutes lettres : les
convertir en chiffres ferait paraître précis ce qui ne l'est pas, ou alourdirait une
tournure qui n'a pas vocation à l'être.

**Filtres** : sur ~20 entrées, pas de framework JS. Astro + un peu de JavaScript vanille
sur des attributs `data-`. Les filtres doivent fonctionner sans JS (liens vers des pages
de thème préfiltrées) et refléter leur état dans l'URL.

Tailwind est acceptable, mais il pousse vers le rendu par défaut : si utilisé, définir
d'abord les tokens (échelle typo, couleurs, espacements) dans `tailwind.config` et
n'utiliser que ceux-là.

## 9. Technique et hébergement

- **Stack** : Astro, sortie statique (`output: 'static'`). Pas de SSR, pas de base de
  données, pas d'API.
- **Hébergement** : OVH mutualisé Perso existant (cluster111, IPv4 213.186.33.40),
  entrée multisite dédiée pour `bonnet.bzh` + `www`, SSL Let's Encrypt via l'interface
  OVH. `genea.bonnet.bzh` reste inchangé sur son propre dossier.
- **Déploiement** : GitHub Action sur `main` → `npm ci && npm run build` → dépôt SFTP du
  dossier `dist/` dans `./www/` par `scripts/deploiement-sftp.mjs` (client OpenSSH du
  runner, aucune dépendance). Le SFTP doit rester activé chez OVH (onglet FTP-SSH de
  l'hébergement). Identifiants dans les *secrets* du dépôt (`FTP_SERVER`,
  `FTP_USERNAME`, `FTP_PASSWORD`, noms gardés de l'ancien dépôt FTP) — **jamais** en clair
  dans un fichier ni dans une conversation. Le serveur est authentifié par ses clés
  d'hôte, dans `scripts/ovh_known_hosts` : si OVH les change, le déploiement s'arrête, et
  les nouvelles clés se vérifient auprès d'OVH avant d'être remplacées.
  **Mécanique à connaître :** le script tient un fichier d'état
  (`.ftp-deploy-sync-state.json`) dans `www/` sur le serveur ; à chaque déploiement, il
  compare le contenu de `dist/` à cet état, n'envoie que les fichiers modifiés et
  **supprime sur le serveur** tout fichier précédemment déployé qui n'est plus présent
  localement. Toutes ses opérations sont bornées à `www/` — il ne peut jamais toucher un
  dossier frère comme celui de `genea.bonnet.bzh`.
- **`.htaccess`** à produire : redirection `www` → apex (ou l'inverse, à trancher),
  forçage HTTPS, page 404 personnalisée, en-têtes de sécurité de base
  (`X-Content-Type-Options`, `Referrer-Policy`, CSP restrictive puisqu'aucun script tiers).
- **À générer aussi** : `sitemap.xml`, flux RSS de la bibliothèque, `robots.txt`,
  métadonnées OpenGraph par page, image `og.png`.
- **Poids** : deux budgets distincts, posés après mesure réelle en phase 3 (l'objectif
  initial unique de 150 Ko/page avait été fixé en phase 1, avant tout chargement de
  police, et s'est révélé incompatible avec trois familles typographiques) —
  - HTML, CSS et JS : moins de 50 Ko par page (hors polices).
  - Polices (Newsreader, Bricolage Grotesque, IBM Plex Mono, `woff2` auto-hébergées —
    pas de Google Fonts : requête tierce inutile et incohérente avec le propos) :
    environ 263 Ko pour l'ensemble du site, à tenir dès le premier chargement. Pas
    d'amortissement par le cache à supposer : une bibliothèque d'archives reçoit
    l'essentiel de son trafic depuis un moteur de recherche, sur une seule fiche,
    souvent sans deuxième page vue.
- **Pas d'analytics tiers.** Si une mesure d'audience est souhaitée un jour : Matomo
  auto-hébergé ou rien.

## 10. Droit et obligations

- **Mentions légales obligatoires (LCEN)** : identité de l'éditeur, coordonnées de
  contact, directeur de la publication, et hébergeur — OVH SAS, 2 rue Kellermann,
  59100 Roubaix. Mentionner le SIRET si une activité de conseil ou de conférence est
  présentée sur le site.
  **Contenu actuel de `src/pages/mentions-legales.astro`** (phase 4) : éditeur et
  directeur de la publication Yann Bonnet (contact `yann@bonnet.bzh`) ; hébergeur OVH SAS ;
  propriété intellectuelle (notices et textes originaux en CC BY 4.0, documents référencés
  sous leurs licences respectives, indiquées fiche par fiche) ; données personnelles
  (aucun cookie, aucun traceur, aucune mesure d'audience, aucun formulaire, polices
  auto-hébergées donc aucune requête tierce) ; absence de bandeau de consentement motivée
  explicitement par l'absence de tout traitement de données qui le rendrait nécessaire.
- **Rehébergement des PDF** : ne pas déposer une copie locale sans vérifier la licence.
  Les documents publics français relèvent souvent de la Licence Ouverte 2.0 (Etalab)
  mais pas systématiquement ; les documents de la Commission européenne sont
  généralement réutilisables avec mention de la source. En cas de doute : lien canonique
  seul, pas de copie. La licence applicable est affichée sur chaque fiche.
- **Licence du site** : les notices originales sous CC BY 4.0, mention explicite en pied
  de page. Le code sous licence libre dans le dépôt.
- **RGPD** : aucun cookie, aucun formulaire, aucun traceur → pas de bandeau de consentement.
  C'est un choix de conception, à préserver.
- **Fichier GEDCOM de `/genealogie`** (`public/genealogie-bonnet-public.ged`) : version
  déjà expurgée des personnes vivantes avant dépôt (nées il y a moins de cent ans et dont
  le décès n'est pas établi, figurant sous le nom « Vivant », sans date ni lieu) — ne
  jamais déposer une version non expurgée à sa place. Le lien de téléchargement porte une
  mention de ce fait à côté de lui ; ne pas la retirer si le fichier est un jour remplacé.
- **Crédits des images de `/genealogie`** : huit des dix-sept images reprises de Wikimedia
  Commons imposent une attribution nommée (licences CC BY / CC BY-SA), les neuf autres
  sont du domaine public. La liste complète (auteur, licence, lien vers la page Commons)
  vit dans `src/data/credits-images-genealogie.json` — toute image ajoutée à cette page
  doit y porter sa mention avant d'être déposée dans `public/img/genealogie/`, sur le
  même principe que la licence obligatoire d'un `copieLocale` de fiche (ci-dessus).

## 11. Accessibilité

Cible RGAA 4 / WCAG 2.1 AA. Contraste vérifié, navigation clavier complète, structure de
titres cohérente, `lang` correct sur les deux versions linguistiques, focus visible,
alternatives textuelles réelles sur les visuels. Non négociable compte tenu du sujet du
site.

## 12. Déroulé

Une phase par session, un commit par phase. Ne pas anticiper sur la phase suivante.

1. **Architecture** — squelette Astro, `content/config.ts`, layouts, routage, i18n,
   configuration Tailwind ou CSS. Aucune donnée réelle, deux fiches d'exemple.
   *À faire en mode plan, validé avant écriture.*
2. **Contenu** — *terminé.* Dix-sept fiches FR dans `src/content/ressources/fr/`,
   front-matter complet et notices critiques rédigées à la main par Yann Bonnet
   (3 à 6 lignes, §3.2). `scripts/check-notices.mjs` échoue si le corps Markdown d'une
   fiche est vide ou contient encore `TODO`, sauf pour les fiches `externe: true`
   (référence externe : une contextualisation de deux ou trois phrases suffit, pas de
   rétrospective critique — §6).
   **Convention `TODO` pour toute fiche future :** front-matter complet dès la
   création, corps Markdown laissé en `TODO: rédiger la notice critique.` jusqu'à
   rédaction manuelle — c'est ce marqueur littéral que `check-notices.mjs` détecte.
   Ne jamais rédiger la notice à la place de Yann Bonnet. Signaler tout lien non
   confirmé avec `aVerifier: true`.
3. **Design** — mise en forme, échelle typographique, composants de fiche, filtres,
   états vides, responsive.
4. **Périphérie** — *faite.* RSS (`/rss.xml`, titre/`resume`/lien vers la fiche, sans le
   corps de la notice), sitemap (`@astrojs/sitemap`, `sitemap-index.xml`), OpenGraph et
   Twitter Card par page (`BaseLayout.astro`, `og.png` 1200×630 généré), 404
   (`src/pages/404.astro`), mentions légales rédigées (`src/pages/mentions-legales.astro`,
   contenu au §10), `public/.htaccess` (redirections www et domaine technique OVH vers
   l'apex, forçage HTTPS, page 404, en-têtes de sécurité dont une CSP `script-src 'self'`
   sans `unsafe-inline` — script des filtres sorti en fichier externe
   `public/scripts/filtres.js` pour la rendre possible). **Version anglaise construite au
   fil des phases suivantes, au fur et à mesure que le contenu EN existait** — plus le
   « hors version anglaise » que cette note portait à l'origine : `/en/rss.xml`
   (`src/pages/en/rss.xml.js`), `/en/404` (`src/pages/en/404.astro`), mentions légales
   anglaises (`src/pages/en/mentions-legales.astro`), `og:locale` dynamique selon la
   langue dans `BaseLayout.astro`, et sitemap unique couvrant les deux langues (pas de
   fichier séparé).
5. **Déploiement** — GitHub Action, test sur un sous-domaine de préproduction avant
   bascule de `bonnet.bzh`.
6. **Audit** — accessibilité, Lighthouse, vérification manuelle de chaque lien externe.

## 13. Règles de travail

- Le français est la langue du site et des commits.
- **Ne jamais inventer une URL, une date, une référence ou un nom de co-auteur.** En
  l'absence de certitude : laisser vide et signaler. Une bibliothèque d'archives qui
  contient une seule référence fabriquée perd toute sa valeur.
- Proposer avant d'exécuter quand un arbitrage éditorial est en jeu (regroupement des
  fiches CNNum, sélection finale, hiérarchie de la home).
- Rester dans le périmètre demandé : pas de dépendance ajoutée sans justification, pas de
  fonctionnalité non prévue au brief.
