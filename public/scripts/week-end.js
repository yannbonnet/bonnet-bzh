// Page /week-end/ : contrôle des dates, puis préparation d'un mail dans la
// messagerie du visiteur. Aucune requête réseau.
(() => {
  const form = document.getElementById('week-end');
  if (!form) return;
  const champ = (id) => document.getElementById(id);
  const arrivee = champ('arrivee');
  const depart = champ('depart');
  const recap = champ('recap');
  const texteRecap = champ('recap-texte');
  const etat = champ('copie-etat');

  const iso = (d) =>
    [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
  const jour = (valeur, decalage = 0) => {
    const [a, m, j] = valeur.split('-').map(Number);
    return new Date(a, m - 1, j + decalage);
  };
  const enClair = (valeur) =>
    jour(valeur).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  arrivee.min = iso(new Date());
  depart.min = iso(jour(arrivee.min, 1));
  arrivee.addEventListener('change', () => {
    if (!arrivee.value) return;
    depart.min = iso(jour(arrivee.value, 1));
    if (depart.value && depart.value < depart.min) depart.value = '';
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const lignes = [
      `Destination : ${champ('destination').value}`,
      `Arrivée : ${enClair(arrivee.value)}`,
      `Départ : ${enClair(depart.value)}`,
      `Adultes : ${champ('adultes').value}`,
      `Enfants : ${champ('enfants').value}`,
      `Hébergement : ${champ('hebergement').value}`,
    ];
    const mot = champ('mot').value.trim();
    if (mot) lignes.push('', mot);

    texteRecap.textContent = lignes.join('\n');
    etat.textContent = '';
    recap.hidden = false;
    recap.focus();
    window.location.href =
      `mailto:yann@bonnet.bzh?subject=${encodeURIComponent('Week-end')}&body=${encodeURIComponent(lignes.join('\r\n'))}`;
  });

  champ('copier').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(texteRecap.textContent);
      etat.textContent = 'Copié.';
    } catch {
      etat.textContent = 'Copie impossible, sélectionne le texte à la main.';
    }
  });
})();
