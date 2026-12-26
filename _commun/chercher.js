// Recherche dans les lieux : pages Collections (français et anglais) et page Créer (window.chercheLieux).
// Chaque carte porte ses mots dans data-cherche ; on compare sans accents, au début de chaque mot.
(() => {
  const zone = document.getElementById('catalogue-main'), champ = document.getElementById('chercher'), reponse = document.getElementById('chercher-reponse'), effacer = document.getElementById('chercher-effacer');
  const plat = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/œ/g, 'oe').replace(/[^a-z0-9]+/g, ' ').trim();
  const VIDES = new Set(['a', 'au', 'aux', 'd', 'de', 'des', 'du', 'en', 'et', 'l', 'la', 'le', 'les', 'sur', 'un', 'une', 'dans', 'faire', 'part', 'mariage', 'invitation', 'the', 'of', 'in', 'on', 'at', 'an', 'and', 'wedding']);
  // « jardins » trouve « jardin » : on retire le s ou le x final des mots assez longs
  // renvoie null si rien à chercher, sinon une fonction qui dit si les mots d’un lieu conviennent
  window.chercheLieux = texte => {
    const cles = plat(texte).split(' ').filter(m => m && !VIDES.has(m)).map(k => k.length > 4 ? k.replace(/[sx]$/, '') : k);
    return cles.length ? mots => { const l = plat(mots).split(' '); return cles.every(k => l.some(m => m.startsWith(k))); } : null;
  };
  if (!champ || !zone) { return; }
  const cartes = [...zone.querySelectorAll('.vignette-cat')].map(el => ({ el, mots: el.dataset.cherche || '' }));
  const familles = [...zone.querySelectorAll('.famille')];

  function chercher() {
    const convient = window.chercheLieux(champ.value), actif = !!convient;
    let n = 0;
    cartes.forEach(c => {
      const ok = !actif || convient(c.mots);
      c.el.hidden = !ok;
      if (ok) { n += 1; }
    });
    familles.forEach(f => { f.hidden = actif && !f.querySelector('.vignette-cat:not([hidden])'); });
    document.body.classList.toggle('en-recherche', actif);
    effacer.hidden = !champ.value;
    reponse.textContent = !actif ? '' : n === 0 ? reponse.dataset.rien : n === 1 ? reponse.dataset.un : reponse.dataset.plusieurs.replace('#', n);
  }

  champ.addEventListener('input', () => { chercher(); });
  champ.form.addEventListener('submit', ev => { ev.preventDefault(); champ.blur(); });
  effacer.addEventListener('click', () => { champ.value = ''; chercher(); champ.focus(); });
  const q = new URLSearchParams(location.search).get('q');
  if (q) { champ.value = q; }
  chercher();
})();
