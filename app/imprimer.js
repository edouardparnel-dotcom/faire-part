// Cartes à imprimer : le couple choisit un modèle parmi quinze, dessinés sur le lieu de sa collection, corrige les textes,
// puis imprime la même carte pour tous ou une carte par invité (son nom, un mot pour lui et son lien personnel au dos).
import { db, $, esc, dateLongue, majuscule, exigerOrganisateur } from './commun.js?v=8';
import { doc, getDoc, getDocs, setDoc, collection } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';
import { modelesPour, trouver, POLICES, recto, verso, ajuster } from './cartes.js?v=8';
document.head.insertAdjacentHTML('beforeend', `<link rel="stylesheet" href="${POLICES}">`);

const E = new URLSearchParams(location.search).get('e'), vue = $('#vue');
let modeles = [], evt, invites = [], c, photo = '', vu = 0, minuteur;
const modele = () => trouver(c.modele);
const page = (nom, plus = '') => new URL(`${nom}.html?e=${encodeURIComponent(E)}${plus}`, location.href).href;
const heureCourte = d => { const x = new Date(d); return isNaN(x) ? '' : `${x.getHours()} h${x.getMinutes() ? ' ' + String(x.getMinutes()).padStart(2, '0') : ''}`; };
const jour = d => String(d || '').slice(0, 10);

function depart() {
  const [a, b = ''] = String(evt.titre || '').split(/\s*&\s*|\s+et\s+/i), [lieu, ...ville] = String(evt.lieu || '').split(',');
  return { modele: 'lavis', a: a.trim(), b: b.trim(), phrase: '', date: dateLongue(evt.date), lieu: lieu.trim(), ville: ville.join(',').trim(), pour: 'tous', mot: '', mots: {}, sans: [], tProgramme: '', tReponse: '', reponse: '',
    programme: (evt.ceremonies || []).slice(0, 6).map(x => ({ cle: x.cle, on: true, t: x.nom || '', h: [jour(x.date) !== jour(evt.date) && x.date ? new Date(x.date).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }) : '', x.date ? heureCourte(x.date) : ''].filter(Boolean).join(', ') })) };
}
// Avec une carte par invité, chacun ne voit que les moments auxquels il est convié.
const donnees = (i, vignette) => ({ modele: evt.modele, a: c.a, b: c.b, phrase: c.phrase, date: c.date, lieu: c.lieu, ville: c.ville, photo: photo || evt.perso?.photoInvitation || '', vignette,
  tProgramme: c.tProgramme, tReponse: c.tReponse, reponse: c.reponse, lien: page('carte'), programme: c.programme.filter(x => x.on && x.t && (!i || !x.cle || !i.ceremonies?.length || i.ceremonies.includes(x.cle))) });
const pourInvite = i => i && { nom: i.nom, mot: c.mots[i.id] ?? c.mot, lien: page('invite', '&g=' + encodeURIComponent(i.id)) };
const choisis = () => invites.filter(i => !c.sans.includes(i.id));

// Une carte garde ses vraies dimensions (mm) ; l'écran la réduit à la largeur de sa case.
function mettreALechelle() { document.querySelectorAll('.vue').forEach(v => { const s = v.firstElementChild; if (!s) return; const k = v.clientWidth / s.offsetWidth; s.style.transform = `scale(${k})`; v.style.height = s.offsetHeight * k + 'px'; }); }
// Une image qui n'arrive pas est redemandée deux fois ; pret() dit s'il en manque encore une.
const charger = async (i, reste = 2) => { try { await i.decode(); return true; } catch { if (!reste) return false; const s = i.src; await new Promise(r => setTimeout(r, 500)); i.src = ''; i.src = s; return charger(i, reste - 1); } };
const pret = async el => { const ok = await Promise.all([...el.querySelectorAll('img')].map(i => charger(i))); await ajuster(el); return ok.every(Boolean); };
let tour = 0;
async function dessiner() {
  const n = ++tour, i = c.pour === 'chacun' ? choisis()[vu] || choisis()[0] : null, d = donnees(i), [r, v] = await Promise.all([recto(modele(), d), verso(modele(), d, pourInvite(i))]);
  if (n !== tour) return;
  $('#face-r').innerHTML = r; $('#face-v').innerHTML = v; mettreALechelle(); await pret($('.faces')); compter();
}
async function galerie() {
  for (const m of modeles) { const el = document.querySelector(`[data-modele=${m.id}] .vue`); el.innerHTML = await recto(m, donnees(null, true)); mettreALechelle(); pret(el); }
}
function compter() {
  const n = c.pour === 'chacun' ? choisis().length : 1;
  $('#compte').textContent = c.pour === 'chacun' ? (invites.length ? `${n} carte${n > 1 ? 's' : ''}, une par invité, dans un seul PDF (${n * 2} pages : l’avant puis le dos).` : 'Ajoutez d’abord vos invités dans votre espace.') : 'Un PDF de 2 pages, l’avant puis le dos : indiquez le nombre d’exemplaires au moment d’imprimer.';
}
function garder() { clearTimeout(minuteur); $('#etat').textContent = 'Enregistrement…'; minuteur = setTimeout(() => setDoc(doc(db, `events/${E}/outils/carte`), c).then(() => $('#etat').textContent = 'Enregistré.', () => $('#etat').textContent = 'Enregistrement impossible : vérifiez votre connexion.'), 900); }

const champ = (n, lib, plus = '') => `<label>${lib}<input name="${n}" value="${esc(c[n])}" maxlength="80" ${plus}></label>`;
function page_() {
  vue.innerHTML = `<div class="app-haut"><div><a class="app-note" href="organisateur.html?e=${encodeURIComponent(E)}">← Votre espace</a><h1 class="serif" style="margin-top:12px">Vos cartes à imprimer</h1>
      <p class="app-note">Votre lieu en 3D, ou dessiné de quatorze façons. Touchez celui qui vous plaît, il s’affiche en grand aussitôt.</p></div></div>
    <div class="atelier"><div class="cote"><div class="faces"><div><p>L’avant</p><div class="vue" id="face-r" style="aspect-ratio:154/216"></div></div><div><p>Le dos</p><div class="vue" id="face-v" style="aspect-ratio:154/216"></div></div></div>
    <div class="modeles">${modeles.map(m => `<button type="button" class="modele" data-modele="${m.id}" aria-pressed="${m.id === modele().id}"><div class="vue" style="aspect-ratio:154/216"></div><b>${esc(m.nom)}</b><span>${esc(m.desc)}</span></button>`).join('')}</div></div>
    <form id="f-carte" autocomplete="off">
      <fieldset><legend>L’avant</legend><div class="deux">${champ('a', 'Premier prénom')}${champ('b', 'Second prénom')}</div>${champ('phrase', 'Phrase', `placeholder="${esc(modele().ti)}"`)}${champ('date', 'Date')}<div class="deux">${champ('lieu', 'Lieu')}${champ('ville', 'Ville')}</div>
        <label id="z-photo" ${c.modele === 'photo' ? '' : 'hidden'}>Votre photo<input type="file" id="i-photo" accept="image/*"></label></fieldset>
      <fieldset><legend>Le dos</legend>${c.programme.map((x, k) => `<div class="ligne"><input type="checkbox" data-on="${k}" ${x.on ? 'checked' : ''} aria-label="Montrer cette ligne"><input data-h="${k}" value="${esc(x.h)}" maxlength="30" aria-label="Heure"><input data-t="${k}" value="${esc(x.t)}" maxlength="60" aria-label="Moment"></div>`).join('')}
        ${c.programme.length < 6 ? '<button type="button" class="btn petit clair" id="b-ligne" style="justify-self:start">Ajouter un moment</button>' : ''}
        <details><summary class="app-note" style="cursor:pointer">Changer les titres du dos</summary><div style="display:grid;gap:10px;margin-top:10px">${champ('tProgramme', 'Titre du programme', 'placeholder="Le programme"')}${champ('tReponse', 'Titre de la réponse', 'placeholder="Votre réponse"')}${champ('reponse', 'À côté du QR code', 'placeholder="Votre invitation s’ouvre ici"')}</div></details></fieldset>
      <fieldset><legend>Pour qui ?</legend>
        <label class="choix"><input type="radio" name="pour" value="tous" ${c.pour === 'tous' ? 'checked' : ''}><span>La même carte pour tous<small>Un seul QR code. L’invité écrit son nom, puis répond.</small></span></label>
        <label class="choix"><input type="radio" name="pour" value="chacun" ${c.pour === 'chacun' ? 'checked' : ''}><span>Une carte par invité<small>Son nom au dos, un mot pour lui et son propre QR code.</small></span></label>
        <div id="z-invites" ${c.pour === 'chacun' ? '' : 'hidden'} style="display:${c.pour === 'chacun' ? 'grid' : 'none'};gap:12px"><label>Un mot pour tous<textarea name="mot" rows="2" maxlength="260" placeholder="Nous serions si heureux de vous avoir avec nous ce jour-là.">${esc(c.mot)}</textarea></label>
          ${invites.length ? `<div class="liste-inv">${invites.map(i => `<div class="inv" data-inv="${i.id}"><label><input type="checkbox" data-inclure="${i.id}" ${c.sans.includes(i.id) ? '' : 'checked'}>${esc(i.nom)}</label><textarea data-mot="${i.id}" rows="2" maxlength="260" aria-label="Un mot pour ${esc(i.nom)}" placeholder="Un mot rien que pour ${esc(i.nom)}">${esc(c.mots[i.id] || '')}</textarea></div>`).join('')}</div>` : `<p class="app-note">Votre liste est vide. <a href="organisateur.html?e=${encodeURIComponent(E)}">Ajoutez vos invités</a>, puis revenez ici.</p>`}</div></fieldset>
      <fieldset><legend>Imprimer</legend><p class="app-note" id="compte" style="margin:0"></p>
        <div class="sortie"><button type="button" class="btn" data-sortie="maison">Imprimer chez moi (A5)</button><button type="button" class="btn clair" data-sortie="imprimeur">Fichier pour l’imprimeur</button></div>
        <p class="app-note" style="margin:0">Dans la fenêtre qui s’ouvre, choisissez « Enregistrer au format PDF » pour garder le fichier. Celui de l’imprimeur a 3 mm de plus sur chaque bord, pour la coupe. Testez le QR code avec votre téléphone sur une première carte.</p>
        ${evt.formule === 'essai' ? '<p class="app-note" style="margin:0"><b>Le QR code s’ouvrira pour vos invités dès que votre formule sera choisie.</b></p>' : ''}<p class="ok-msg" id="etat"></p><p class="app-note" style="margin:0"><a href="couverture.html?e=${encodeURIComponent(E)}" target="_blank" rel="noopener">Imprimer plutôt la couverture de mon faire-part</a></p></fieldset></form></div>`;
  galerie(); dessiner();
}

async function imprimer(sortie) {
  const B = document.querySelectorAll('[data-sortie]'), etat = $('#etat');
  if (c.modele === 'photo' && !donnees().photo) { etat.textContent = 'Ajoutez d’abord votre photo : celle-ci est un exemple.'; $('#i-photo')?.focus(); return; }
  const L = c.pour === 'chacun' ? choisis() : [null]; if (!L.length) { etat.textContent = 'Choisissez au moins un invité.'; return; }
  B.forEach(b => { b.disabled = true; }); etat.textContent = 'Préparation de vos cartes…';
  const m = modele(), z = $('#impression'), bord = sortie === 'imprimeur' ? 0 : 3, l = 154 - 2 * bord, h = 216 - 2 * bord, parts = [];
  for (const i of L) { const d = donnees(i); parts.push(await recto(m, d), await verso(m, d, pourInvite(i))); }
  z.innerHTML = `<style>@page{size:${l}mm ${h}mm;margin:0}.feuille{width:${l}mm;height:${h}mm}.feuille>.ci{left:-${bord}mm;top:-${bord}mm}</style>` + parts.map(p => `<div class="feuille">${p}</div>`).join('');
  z.style.cssText = 'display:block;position:absolute;left:-9999px;top:0;height:0;overflow:hidden'; const complet = await pret(z); z.style.cssText = '';
  if (!complet) { z.innerHTML = ''; B.forEach(b => { b.disabled = false; }); etat.textContent = 'Une image n’a pas pu se charger. Vérifiez votre connexion, puis réessayez.'; return; }
  const titre = document.title; document.title = `Cartes ${c.a}${c.b ? ' et ' + c.b : ''}`; etat.textContent = '';
  print(); document.title = titre; B.forEach(b => { b.disabled = false; });
}
addEventListener('afterprint', () => { $('#impression').innerHTML = ''; });
addEventListener('resize', mettreALechelle);

vue.addEventListener('click', ev => {
  const m = ev.target.closest('[data-modele]'), s = ev.target.closest('[data-sortie]'), i = ev.target.closest('[data-inv]');
  if (m) { c.modele = m.dataset.modele; document.querySelectorAll('[data-modele]').forEach(x => x.setAttribute('aria-pressed', x === m)); $('#z-photo').hidden = c.modele !== 'photo'; $('[name=phrase]').placeholder = modele().ti; dessiner(); garder(); }
  if (s) imprimer(s.dataset.sortie);
  if (i) montrer(i.dataset.inv);
  if (ev.target.id === 'b-ligne') { c.programme.push({ cle: '', on: true, h: '', t: '' }); page_(); document.querySelector(`[data-h="${c.programme.length - 1}"]`).focus(); }
});
function montrer(id) { const k = choisis().findIndex(i => i.id === id); if (k < 0) return; vu = k; document.querySelectorAll('.inv').forEach(x => x.classList.toggle('vu', x.dataset.inv === id)); dessiner(); }
vue.addEventListener('submit', ev => { ev.preventDefault(); });
vue.addEventListener('input', ev => {
  if (!c) return;
  const t = ev.target, d = t.dataset;
  if (t.id === 'i-photo') { if (photo) URL.revokeObjectURL(photo); photo = t.files[0] ? URL.createObjectURL(t.files[0]) : ''; dessiner(); return; }
  if (d.on) c.programme[d.on].on = t.checked; else if (d.h) c.programme[d.h].h = t.value; else if (d.t) c.programme[d.t].t = t.value;
  else if (d.inclure) { c.sans = c.sans.filter(x => x !== d.inclure); if (!t.checked) c.sans.push(d.inclure); }
  else if (d.mot) { if (t.value.trim()) c.mots[d.mot] = t.value; else delete c.mots[d.mot]; montrer(d.mot); }
  else if (t.name) c[t.name] = t.value; else return;
  if (t.name === 'pour') { const z = $('#z-invites'); z.hidden = c.pour !== 'chacun'; z.style.display = z.hidden ? 'none' : 'grid'; }
  clearTimeout(dessiner.t); dessiner.t = setTimeout(dessiner, 250); garder();
});

exigerOrganisateur(vue, async () => {
  const s = E ? await getDoc(doc(db, 'events', E)).catch(() => null) : null;
  if (!s?.exists()) { vue.innerHTML = '<p class="app-note">Événement introuvable.</p>'; return; }
  evt = s.data();
  if (evt.type !== 'mariage') { location.replace(`couverture.html?e=${encodeURIComponent(E)}`); return; }
  if (evt.formule === 'faire-part') {   // le papier est compris dès Signature
    vue.innerHTML = `<div class="app-carte"><h1 class="serif">Vos cartes à imprimer</h1><p class="app-note" style="margin:12px 0 18px">Le faire-part papier est compris dès la formule Signature. Vous ne payez que la différence.</p><a class="btn" href="organisateur.html?e=${encodeURIComponent(E)}&onglet=paiement">Voir les formules</a></div>`; return;
  }
  const [o, l] = await Promise.all([getDoc(doc(db, `events/${E}/outils/carte`)).catch(() => null), getDocs(collection(db, `events/${E}/invites`)).catch(() => null)]);
  if (!l) { vue.innerHTML = '<p class="app-note">Ces cartes appartiennent à un autre compte.</p>'; return; }
  invites = l.docs.map(d => ({ id: d.id, ...d.data() })).sort((x, y) => x.nom.localeCompare(y.nom, 'fr'));
  modeles = await modelesPour(evt.modele); c = { ...depart(), modele: modeles[0].id, ...(o?.data() || {}) }; page_();
});
