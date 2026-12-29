// Page des invités pour l'escape game : coffre.html?e=<événement>&g=<jeton>. Chaque table avance ensemble : ce qu'un téléphone trouve, les autres le voient.
import { auth, db, $, esc, PRET } from './commun.js?v=7';
import { signInAnonymously, signOut } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
import { doc, getDoc, setDoc, updateDoc, onSnapshot, serverTimestamp } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';
import { traduire, langueChoisie, RTL } from './langues.js?v=19';
import { jouer } from './escape.js?v=2';
import { decorJeux, varsJeux, ecritures } from './decor-jeux.js?v=1';
import { nomsFete } from './jeux-fetes.js?v=2';

const vue = $('#vue'), q = new URLSearchParams(location.search), E = q.get('e'), G = q.get('g'), memo = `mv-equipe-${E}`;
let habit = {};   // décor, noms et titre
let evt, inv, jeu = null, equipe = null, partie = null, suivi = null, L = 'fr';
const t = x => traduire(L, x), attente = x => { partie?.fin(); partie = null; vue.innerHTML = `<p class="eg-attente">${esc(x)}</p>`; };
const code = nom => nom.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/^\s*table\s+/, '').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '').slice(0, 40);

async function relier() {
  const u = auth.currentUser || (await signInAnonymously(auth)).user, m = doc(db, `events/${E}/membres/${u.uid}`), s = await getDoc(m);
  if (!s.exists()) return setDoc(m, { token: G });
  if (s.data().token !== G) { await signOut(auth); await signInAnonymously(auth); return relier(); }
}
function choisir() {
  suivi?.(); suivi = null; partie?.fin(); partie = null; equipe = null;
  const noms = jeu.equipes || [], defaut = evt.tablesVisibles && inv?.tableNom || '';
  vue.innerHTML = `<div class="eg${habit.lieu ? ' eg-habille' : ''}">${habit.lieu ? `<div class="eg-lieu"><img src="${esc(habit.lieu)}" alt=""></div>` : ''}${habit.noms ? `<p class="eg-noms">${esc(habit.noms)}</p>` : ''}<header class="eg-tete"></header><div class="eg-scene"><img src="coffre/ferme.webp" alt=""></div><section class="eg-carte" style="margin-top:10px"><h2>${t(habit.titre || 'Le secret des mariés')}</h2><p style="margin-bottom:18px">${t('Trouvez toutes les réponses pour ouvrir le coffre. Partagez-vous les énigmes autour de la table.')}</p>
    <form class="eg-form" id="f-equipe"><label for="i-equipe">${t('Votre table')}</label>${noms.length ? `<select id="i-equipe" name="nom" required style="min-height:50px;font:500 18px Karla,sans-serif;width:100%;max-width:340px;padding:8px"><option value=""></option>${noms.map(n => `<option ${n === defaut ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>` : `<input id="i-equipe" name="nom" required maxlength="40" value="${esc(defaut)}">`}<button class="eg-btn">${t('Commencer')}</button><p class="eg-non" role="status"></p></form></section></div>`;
}
async function entrer(nom) {
  const id = code(nom); if (!id) return choisir();
  const r = doc(db, `events/${E}/escape/${id}`), s = await getDoc(r);
  if (!s.exists() || s.data().partie !== jeu.partie) await setDoc(r, { nom: nom.trim().slice(0, 40), partie: jeu.partie, trouves: {}, debutLe: serverTimestamp() });
  try { localStorage.setItem(memo, nom); } catch {}
  let zone = null; suivi?.();
  suivi = onSnapshot(r, { includeMetadataChanges: false }, x => {
    if (!x.exists()) return choisir();   // le couple a remis les parties à zéro
    equipe = x.data({ serverTimestamps: 'estimate' });
    if (partie) return partie.maj();
    vue.innerHTML = '<div></div>'; zone = vue.firstElementChild;
    partie = jouer(zone, jeu, { ...habit, t, equipe: equipe.nom, quitter: t('Changer de table'), etat: () => ({ trouves: equipe.trouves, debut: equipe.debutLe?.toMillis(), fin: equipe.finiLe?.toMillis() }),
      trouver: (i, part) => updateDoc(r, { [`trouves.${i}`]: part }), finir: () => updateDoc(r, { finiLe: serverTimestamp() }).catch(() => {}) });
  }, () => attente(t('Le jeu n’a pas pu s’ouvrir. Rechargez la page.')));
}
vue.addEventListener('submit', ev => { if (ev.target.id !== 'f-equipe') return; ev.preventDefault(); document.activeElement?.blur(); entrer(ev.target.nom.value).catch(e => { console.error('Coffre', e); const m = vue.querySelector('.eg-non'); if (m) m.textContent = t('Le jeu n’a pas pu s’ouvrir. Rechargez la page.'); }); });
vue.addEventListener('click', ev => { if (ev.target.closest('[data-quitter]')) { try { localStorage.removeItem(memo); } catch {} choisir(); } });

// Réseau trop faible : ne pas laisser l'invité devant une page vide.
setTimeout(() => { if (vue.querySelector('.eg-attente')?.textContent === '…') attente(t('Le jeu n’a pas pu s’ouvrir. Rechargez la page.')); }, 15000);
(async () => {
  if (!PRET || !E || !G) return attente(t('Ouvrez le lien de votre invitation en entier.'));
  await auth.authStateReady(); await relier();
  evt = (await getDoc(doc(db, 'events', E))).data(); inv = (await getDoc(doc(db, `events/${E}/invites/${G}`))).data();
  { const d = decorJeux(evt || {}); ecritures(d); document.body.style.cssText = varsJeux(d); habit = { lieu: d.img, noms: nomsFete(evt), titre: (evt?.type || 'mariage') === 'mariage' ? '' : 'Le secret du coffre' }; }
  L = langueChoisie(evt.design?.langues || ['fr'], inv?.langue, evt.design?.langueDefaut); document.documentElement.lang = L; document.documentElement.dir = RTL.includes(L) ? 'rtl' : 'ltr';
  onSnapshot(doc(db, `events/${E}/partage/escape`), s => {
    const avant = jeu?.partie; jeu = s.data()?.ouvert ? s.data() : null;
    if (!jeu) { suivi?.(); suivi = null; return attente(t('Le coffre s’ouvrira pendant la fête.')); }
    if (jeu.partie === avant && partie) return;
    partie?.fin(); partie = null; let nom = ''; try { nom = localStorage.getItem(memo) || ''; } catch {}
    if (nom && (!jeu.equipes?.length || jeu.equipes.includes(nom))) entrer(nom).catch(choisir); else choisir();
  }, () => attente(t('Le jeu n’a pas pu s’ouvrir. Rechargez la page.')));
})().catch(e => { console.error('Coffre', e); attente(t('Ouvrez le lien de votre invitation en entier.')); });
