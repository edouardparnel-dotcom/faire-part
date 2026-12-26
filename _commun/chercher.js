// Recherche dans les lieux de la page Collections (français et anglais).
// Chaque carte porte ses mots dans data-cherche ; on compare sans accents, au début de chaque mot.
(() => {
  const champ = document.getElementById('chercher');
  if (!champ) { return; }
  const zone = document.getElementById('catalogue-main'), reponse = document.getElementById('chercher-reponse'), effacer = document.getElementById('chercher-effacer');
  const plat = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/œ/g, 'oe').replace(/[^a-z0-9]+/g, ' ').trim();
  const VIDES = new Set(['a', 'au', 'aux', 'd', 'de', 'des', 'du', 'en', 'et', 'l', 'la', 'le', 'les', 'sur', 'un', 'une', 'dans', 'faire', 'part', 'mariage', 'invitation', 'the', 'of', 'in', 'on', 'at', 'an', 'and', 'wedding']);
  const cartes = [...zone.querySelectorAll('.vignette-cat')].map(el => ({ el, mots: plat(el.dataset.cherche || '').split(' ') }));
  const familles = [...zone.querySelectorAll('.famille')];

  function chercher() {
    const cles = plat(champ.value).split(' ').filter(m => m && !VIDES.has(m));
    const actif = cles.length > 0;
    let n = 0;
    cartes.forEach(c => {
      // « jardins » trouve « jardin » : on retire le s ou le x final des mots assez longs
      const ok = !actif || cles.every(k => { const r = k.length > 4 ? k.replace(/[sx]$/, '') : k; return c.mots.some(m => m.startsWith(r)); });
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
