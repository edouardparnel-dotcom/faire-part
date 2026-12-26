// Page publique des cartes à imprimer : un lieu, un modèle, l'avant et le dos ; l'adresse garde le choix (?lieu=riad-3d&modele=lavis).
import { MODELES, POLICES, recto, verso, ajuster } from '../app/cartes.js?v=2';
const $ = id => document.getElementById(id), L = JSON.parse($('p-donnees').textContent), Q = new URLSearchParams(location.search);
document.head.insertAdjacentHTML('beforeend', `<link rel="stylesheet" href="${POLICES}">`);
let lieu = L.find(x => x.slug === Q.get('lieu') || x.slug === Q.get('lieu') + '-3d') || L.find(x => x.slug === 'riad-3d') || L[0], modele = MODELES.find(m => m.id === Q.get('modele')) || MODELES[0], tour = 0;
const donnees = vignette => ({ modele: lieu.slug, a: lieu.a, b: lieu.b, date: lieu.date, lieu: lieu.lieu, ville: lieu.ville, photo: `../${lieu.slug}/couple-web.jpg`, vignette,
  lien: `https://maisonvivat.com/${lieu.slug}/faire-part.html`, programme: [{ h: '15 h', t: 'Cérémonie' }, { h: '17 h', t: 'Vin d’honneur' }, { h: '20 h', t: 'Dîner et bal' }] });
const invitee = () => ({ nom: 'Rosa Ferrante', mot: 'Chère Rosa, tu nous as vus grandir.\nRien ne serait pareil sans toi.' });
const echelle = () => document.querySelectorAll('.papier-page .vue').forEach(v => { const s = v.firstElementChild; if (s) s.style.transform = `scale(${v.clientWidth / s.offsetWidth})`; });
async function poser(z, html) { z.innerHTML = html; echelle(); await Promise.all([...z.querySelectorAll('img')].map(i => i.decode().catch(() => {}))); await ajuster(z); }
async function grandes() {
  const n = ++tour, d = donnees(false);
  $('p-nom').textContent = modele.nom; $('p-desc').textContent = `${modele.desc[0].toUpperCase() + modele.desc.slice(1)}. Ici avec « ${lieu.nom} ».`;
  $('p-lieu').value = lieu.slug; $('p-3d').href = `../${lieu.slug}/faire-part.html`; $('p-creer').href = `../creer/?evt=mariage&modele=${encodeURIComponent(lieu.slug)}&formule=1`;
  document.querySelectorAll('#p-modeles button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === modele.id));
  history.replaceState(null, '', `?lieu=${lieu.slug}&modele=${modele.id}`);
  const [r, v] = await Promise.all([recto(modele, d), verso(modele, d, invitee())]); if (n !== tour) return;
  await Promise.all([poser($('p-r'), r), poser($('p-v'), v)]);
}
let serie = 0;
async function galerie() { const n = ++serie; await Promise.all(MODELES.map(async m => { const h = await recto(m, donnees(true)); if (n === serie) await poser(document.querySelector(`[data-m=${m.id}] .vue`), h); })); if (n === serie) $('p-modeles').dataset.pret = '1'; }
$('p-modeles').innerHTML = MODELES.map(m => `<button type="button" data-m="${m.id}"><div class="vue"></div><b>${m.nom}</b><span>${m.desc}</span></button>`).join('');
$('p-modeles').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; modele = MODELES.find(m => m.id === b.dataset.m); grandes(); scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); });
$('p-lieu').addEventListener('change', () => { lieu = L.find(x => x.slug === $('p-lieu').value); grandes(); galerie(); });
addEventListener('resize', echelle);
const debut = () => { grandes().then(galerie); };
if (window.qrcode) debut(); else addEventListener('load', debut);
