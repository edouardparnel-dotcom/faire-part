// Espace de l'organisateur : ses événements, ses invités (par cérémonie), les envois et relances, le plan de table,
// le budget, les prestataires, le planning, le déroulé du jour J, l'équipe (co-organisateur, wedding planner),
// les réponses en direct, les entrées, la modération des photos et du livre d'or, le lien du direct, les exports ;
// et les options : jeux (quiz, pronostics, classement), tenues coordonnées, remerciements, album en haute définition.
import { auth, db, storage, fonctions, $, esc, dateLongue, heure, majuscule, jeton, NOMS_OPTIONS, LOCAL, bandeau, exigerOrganisateur, deconnecter } from './commun.js?v=8';
import { collection, doc, query, where, getDocs, addDoc, setDoc, updateDoc, deleteDoc, onSnapshot, serverTimestamp, getDoc, writeBatch, increment, deleteField } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';
import { ref, deleteObject, uploadBytes, getDownloadURL } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-storage.js';
import { httpsCallable } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-functions.js';
import { LANGUES, dateLangue } from './langues.js?v=16';
import { pageSecret, clicSecret, chargerSecret } from './secret-espace.js?v=2';
import { jeuxPour } from './jeux-fetes.js?v=2';
import { espaceJeux } from './jeux-espace.js?v=11';
import { pageTraditions, momentVide, lireTraditions, pagePortrait, validerPortrait, retirerPortrait } from './traditions.js?v=2';
import { STYLES, appliquerRetouche } from './retouche.js?v=2';
import { lireCSV, invitesDepuisCSV, telephone, telechargerCSV, personnes, declineTout, prenom, MESSAGES, remplir, planningType, POSTES, METIERS, STATUTS, euros, LIENS, DISTANCE, infractions, MESSAGES_LANGUES, proposerPlacement } from './espace.js?v=11';

// Idées de surprise : les couples ne savent pas quelle image choisir ; des exemples concrets pour se projeter (demande, 21/12)
// Collections avec une scène 3D
const SCENES_3D = ['cabines-3d', 'parapluies-3d', 'piscine-3d', 'tulipes-3d', 'montgolfieres-3d', 'alpage-3d', 'lin-3d', 'nympheas-3d', 'patinoire-3d', 'phare-3d', 'citrouilles-3d', 'bouleaux-3d', 'berlingots-3d', 'toits-3d', 'tournesols-3d', 'pelotes-3d', 'lac-3d', 'hortensias-3d', 'guinguette-3d', 'fournil-3d', 'potager-3d', 'cloitre-3d', 'teinturiers-3d', 'foraine-3d', 'berceau-3d', 'palais-de-givre-3d', 'cinema-3d', 'express-3d', 'cabane-3d', 'rideau-d-eau-3d', 'grande-tablee-3d', 'grand-secret-3d', 'petit-matin-3d', 'bali-3d', 'come-3d', 'cyclades-3d', 'emeraude-3d', 'sape-3d', 'porcelaine-3d', 'classique-3d', 'monogramme-3d', 'ivoire-3d', 'adinkra-3d', 'karabela-3d', 'faubourg-3d', 'bazin-3d', 'toghu-3d', 'orangerie-3d', 'kita-3d', 'madras-3d', 'soie-3d', 'liputa-3d', 'kanaval-3d', 'nocturne-3d', 'owambe-3d', 'tibeb-3d', 'kanchipuram-3d', 'keswa-3d', 'imbali-3d', 'bordeaux-3d', 'champetre-3d', 'celeste-3d', 'bindalli-3d', 'versailles-3d', 'ndop-3d', 'kente-3d', 'huipil-3d', 'hanbok-3d', 'marine-3d', 'heritage-3d', 'qunkwa-3d', 'grand-hotel-3d', 'teranga-3d', 'aodai-3d', 'karakou-3d', 'opera-3d', 'chapelle-3d', 'shiromuku-3d', 'kreyol-3d', 'lehenga-3d', 'gatsby-3d', 'segou-3d', 'paris-3d', 'verriere-3d', 'chalet-3d', 'plage-3d', 'provence-3d', 'riad-3d', 'lakou-3d', 'fond-marin', 'chateau', 'citadelle-3d', 'lanternes-celestes'];
const SANS_LIEU = ['fond-marin', 'chateau', 'citadelle-3d', 'lanternes-celestes'];
const IDEES_SURPRISE = `<details class="idees-surprise"><summary>Des idées de surprise</summary><ul>${[
  ['enfants', 'Vous deux enfants', 'Deux photos d’enfance côte à côte : vos invités cherchent qui est qui.'],
  ['premiere-photo', 'Votre toute première photo ensemble', 'Même floue, même ancienne : c’est elle qui fait sourire.'],
  ['demande', 'La demande en mariage', 'La photo prise juste après le « oui », ou le lieu où c’est arrivé.'],
  ['rencontre', 'Le lieu de votre rencontre', 'Le café, la fac, la plage, la soirée : là où tout a commencé.'],
  ['idee-aines', 'Vos parents ou grands-parents', 'Les premiers amoureux de la famille, hier ou aujourd’hui.'],
  ['idee-amis', 'Vos amis, prêts pour la fête', 'La bande au complet : chacun se cherche sur la photo.'],
  ['idee-brunch', 'Le brunch du lendemain', 'La fête continue le jour d’après : donnez envie de rester un peu plus longtemps.'],
  ['idee-noces', 'La destination du voyage de noces', 'Une image du lieu où vous partirez juste après.'],
  ['voyage', 'Votre plus beau voyage à deux', 'Le bout du monde ou le bout de la rue : le souvenir qui vous ressemble.'],
  ['idee-plongee', 'Votre passion commune', 'La plongée, la danse, la randonnée, la cuisine : vos invités vous découvrent autrement.'],
  ['idee-voiture', 'La voiture du grand jour', 'Ancienne, décapotable ou décorée par les cousins : un avant-goût de l’arrivée.'],
  ['idee-chanteuse', 'L’artiste de la soirée', 'Une chanteuse, un groupe, un DJ : annoncez qui fera danser tout le monde.'],
  ['idee-feu', 'Le moment à ne pas manquer', 'Un feu d’artifice, un lâcher de lanternes, un spectacle : personne ne partira trop tôt.'],
  ['idee-henne', 'Une tradition de famille', 'Le henné, une danse, un plat, un geste : ce que vous voulez transmettre ce jour-là.'],
  ['nouvelle', 'Une nouvelle à annoncer', 'Une maison, un projet, une arrivée : à vous de voir ce que vous voulez partager.']
].map(([img, t, d]) => `<li><img src="../_commun/surprises/${img}.webp" alt="Exemple : ${t}" loading="lazy" width="640" height="800"><b>${t}</b><span>${d}</span></li>`).join('')}</ul><p class="aide">Photos d’exemple, pour vous donner des idées. Évitez les photos avec du texte : elles ne se traduisent pas. Pour écrire quelque chose, utilisez plutôt le mot des mariés.</p></details>`;
// Mots proposés : les trois premiers et le quatrième sont déjà traduits dans toutes les langues (langues3d.js)
// Parties de la scène 3D que le couple peut retirer (demande, 24/12) ; la surprise se retire en la laissant vide
const ETAPES_LIBRES = [['programme', 'Le programme'], ['tenue', 'La tenue'], ['compte', 'Le compte à rebours']];
// Phrase lue pendant le chargement de la scène 3D (demande, 24/12)
const PHRASES = [['Amour', 'Deux chemins, une seule route'], ['Bible', 'L’amour ne périt jamais — 1 Corinthiens 13, 8'], ['Bible', 'Les grandes eaux ne peuvent éteindre l’amour — Cantique 8, 7'], ['Coran', 'Il a mis entre vous de l’affection et de la bonté — Coran 30, 21'], ['Proverbe', 'Seul on va plus vite, ensemble on va plus loin — Proverbe']];
const MOTS_SURPRISE = ['Merci d’être dans notre vie', 'Gardez de la place pour le gâteau', 'La première danse vous attend', 'On a hâte de vous serrer dans nos bras'];
// Textes écrits par les mariés que l'invitation 3D affiche : à traduire pour les invités d'une autre langue
const textes3D = P => [['Votre phrase', P.phrase], ['Le mot surprise', P.surpriseMot], ['Tenue : titre', P.tenueTitre], ['Tenue : conseils', P.tenue], ['Mot de remerciement', P.merci], ...(evt.deroulePublic || []).map(d => ['Programme', d.titre])].filter(([, t]) => t);
const traductions3D = (f, perso) => { const neufs = Object.fromEntries(textes3D(perso)), anciens = textes3D(evt.perso || {}), T = anciens.map(([lib, t]) => lib === 'Programme' ? t : neufs[lib] || t); return Object.fromEntries(evt.design.langues.filter(l => l !== 'fr').map(l => [l, T.map((t, i) => { const v = (f[`trad@${l}@${i}`] || '').trim(), vieux = anciens[i][1]; return { f: t, t: t !== vieux && v === ((evt.perso?.trad?.[l] || []).find(x => x.f === vieux)?.t || '') ? '' : v }; }).filter(x => x.t)])); };

if (LOCAL) bandeau('Mode local · émulateurs Firebase, données de test');
const vue = $('#vue'), Q = new URLSearchParams(location.search);
const TYPES = { mariage: 'Mariage', anniversaire: 'Anniversaire', bapteme: 'Baptême', gender: 'Gender reveal', baby: 'Baby shower', naissance: 'Naissance' };
const ROLES = { coorganisateur: 'Co-organisateur', planner: 'Wedding planner' };
let user, E = null, evt = null, proprio = false, onglet = Q.get('onglet') || 'accueil', abonnements = [];
let invites = [], photos = [], presences = [], livre = [], tables = [], budget = [], prestataires = [], taches = [], equipe = [], acces = [], outils = {};
let equipesEscape = [], ditsRep = [], scoresSalle = [], bulletinsSalle = [], jeuxE = null;
let album = [], jeuxRep = [], partage = {}, cadeaux = [], photoPour = null, msgOption = '', cameras = [], camerasCles = [];
const MAX_CAMERAS = 3;   // direct : trois téléphones au plus par mariage
let usageDirect = {};    // direct/compteur (secondes filmées) et direct/stats (connexions)
const lienCamera = k => new URL(`filmer.html?e=${encodeURIComponent(E)}&k=${encodeURIComponent(k)}`, location.href).href;
let tarifs = null, paiements = [], choixFormule = Q.get('formule') || '', choixOptions = new Set((Q.get('options') || '').split(',').filter(Boolean)), msgPaiement = '', msgPublier = '', offreC = null;
let COLLECTIONS = [], choisirCollection = false, familleLieux = '', NUANCIERS = {};
fetch('../_commun/nuanciers.json?v=3').then(r => r.json()).then(l => { NUANCIERS = l; rendre(); }).catch(() => {});
fetch('collections.json?v=5').then(r => r.json()).then(l => { COLLECTIONS = l; rendre(); }).catch(() => {});
let filtreEnvoi = 'aenvoyer', apercuImport = null, msgImport = '', avantPlacement = null, msgPlacement = '', recherche = '', enAttente = false;

// Le lien partagé ouvre le faire-part personnel (fp.html) ; son bouton « Répondre » mène à la page invité.
const lienInvite = t => new URL(`fp.html?e=${encodeURIComponent(E)}&g=${encodeURIComponent(t)}`, location.href).href;
const lienPage = t => new URL(`invite.html?e=${encodeURIComponent(E)}&g=${encodeURIComponent(t)}`, location.href).href;
const lienEquipe = c => new URL(`organisateur.html?rejoindre=${encodeURIComponent(E)}&code=${encodeURIComponent(c)}`, location.href).href;
// Prestige payé avant le 26/12/2026 : les options ajoutées depuis à la formule sont ouvertes aussi.
const a = o => evt?.options?.includes(o) || (['deroule', 'guide', 'merci'].includes(o) && evt?.type === 'mariage' && evt?.formule === 'prestige');
// Prix de lancement (formule Faire-part) : affiché ici, décidé par le serveur (date et nombre de places).
const palierF = f => f.lancement ? (f.lancement.paliers || [f.lancement]).find(p => Date.now() < Date.parse(p.jusqu)) : null;
const prixF = f => palierF(f)?.prix ?? f.prix;
// Options prises avec une formule au prix de lancement : même remise (premier paiement seulement, comme le serveur).
const prixO = (o, f, actuelle) => !actuelle && prixF(f) < f.prix && palierF(f)?.options ? Math.ceil(o.prix * palierF(f).options - 1e-9) : o.prix;
// Nom affiché d'une formule (la clé « faire-part » s'affiche « Sérénité » depuis le 26/12/2026)
// Grille du type de fête. Une formule venue de l'autre grille (fête devenue mariage, « Essentiel ») reste affichée comme formule actuelle : on paie la différence (même règle au serveur).
const grilleDe = (t, type, actuelle) => {
  const g = type === 'mariage' ? t.mariage : t.evenement, autre = type === 'mariage' ? t.evenement : t.mariage;
  return !actuelle || g.formules[actuelle] ? g : { ...g, formules: { [actuelle]: autre.formules[actuelle] || { nom: nomFormule(actuelle), prix: 0, inclus: [] }, ...g.formules } };
};
const nomFormule = k => k === 'faire-part' ? 'Sérénité' : k ? k[0].toUpperCase() + k.slice(1) : '';
// Formule Sérénité (clé faire-part) : l'invitation, les invités, les envois et les réponses ; le reste de l'espace s'ouvre en passant à une formule complète.
const FAIRE_PART = ['accueil', 'invites', 'envois', 'paiement', 'equipe', 'reglages'];
const jours = d => Math.ceil((new Date(d) - Date.now()) / 864e5);
const aujourdhui = () => new Date().toISOString().slice(0, 10);

exigerOrganisateur(vue, u => {
  user = u; $('#b-sortir').hidden = false;
  u.getIdTokenResult().then(r => { if (r.claims.admin) $('#b-tableau').hidden = false; }).catch(() => {});
  if (Q.get('rejoindre')) return rejoindre(Q.get('rejoindre'), Q.get('code'));
  Q.get('e') ? ouvrir(Q.get('e')) : liste();
});
$('#b-sortir').addEventListener('click', ev => { ev.preventDefault(); deconnecter(); location.href = 'organisateur.html'; });

// ── Liste des événements (les siens et ceux où l'on fait partie de l'équipe) et création ──
async function liste() {
  abonnements.forEach(f => f()); abonnements = []; E = null;
  const [miens, autres] = await Promise.all([getDocs(query(collection(db, 'events'), where('owner', '==', user.uid))), getDocs(collection(db, `utilisateurs/${user.uid}/acces`))]);
  const carte = (id, d, role) => `<a class="app-carte" style="display:block;text-decoration:none" href="?e=${id}"><span class="etq">${esc(TYPES[d.type] || '')}${d.formule ? ` · formule ${esc(nomFormule(d.formule))}` : ''}${role ? ` · ${esc(ROLES[role])}` : ''}</span>
      <h2 style="margin-top:6px">${esc(d.titre)}</h2>${d.date ? `<p class="app-note">${esc(majuscule(dateLongue(d.date)))}</p>` : ''}</a>`;
  const nouveau = Q.get('nouveau'), dateQ = Q.get('date') ? Q.get('date') + 'T15:00' : '';
  const form = `<form class="app-carte ${nouveau ? 'nouvel-espace' : ''}" id="f-evt"><h2>${Q.has('std') ? 'Dernière vérification, et votre save-the-date est prêt' : nouveau ? 'Dernière vérification, et votre espace est prêt' : 'Créer un événement'}</h2>${nouveau ? '<p class="app-note" style="margin-bottom:12px">Vous préparez tout gratuitement, vous voyez votre faire-part, puis vous validez votre formule quand il vous plaît.</p>' : ''}
      <div class="app-grille">
        <label>Type<select name="type">${Object.entries(TYPES).map(([k, v]) => `<option value="${k}" ${nouveau === k ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
        <label>Prénoms ou titre<input name="titre" required maxlength="120" placeholder="Awa et Thomas" value="${esc(Q.get('noms') || '')}"></label>
        <label>Date et heure<input name="date" type="datetime-local" required value="${esc(dateQ)}"></label>
        <label>Lieu (facultatif)<input name="lieu" placeholder="Domaine des Tilleuls" value="${esc(Q.get('lieu') || '')}"></label>
      </div><button class="btn">${nouveau ? 'Ouvrir mon espace' : 'Créer'}</button></form>`;
  const cartes = `${miens.docs.map(d => carte(d.id, d.data())).join('')}${autres.docs.map(d => carte(d.id, d.data(), d.data().role)).join('')}`;
  vue.innerHTML = nouveau ? `<div class="app-haut"><div><span class="etq">Bienvenue</span><h1 class="serif">Votre espace</h1></div></div>${form}${cartes ? `<h2 style="margin-top:32px">Vos autres événements</h2>${cartes}` : ''}`
    : `<div class="app-haut"><div><span class="etq">Bonjour</span><h1 class="serif">Vos événements</h1></div></div>
    ${cartes}${miens.empty && autres.empty ? '<p class="app-note">Aucun événement pour l\'instant.</p>' : ''}${form}`;
  const creer = async f => {
    const r = await addDoc(collection(db, 'events'), { owner: user.uid, type: f.type, titre: f.titre, date: f.date, lieu: f.lieu, modele: Q.get('modele') || '',
      formule: 'essai', options: [], ceremonies: [{ cle: 'principale', nom: f.type === 'mariage' ? 'Cérémonie' : 'La fête', date: f.date, lieu: f.lieu }], creeLe: serverTimestamp() });
    location.replace(`?e=${r.id}` + (Q.has('std') ? '&onglet=envois' : Q.get('nouveau') ? `&formule=${encodeURIComponent(Q.get('formule') || '')}&options=${encodeURIComponent(Q.get('options') || '')}` : ''));
  };
  $('#f-evt').addEventListener('submit', ev => { ev.preventDefault(); creer(Object.fromEntries(new FormData(ev.target))); });
  // Tout a déjà été saisi sur la page « Créer » : on ne redemande rien, l'espace s'ouvre directement.
  if (TYPES[nouveau] && Q.get('noms') && Q.get('date')) {
    vue.innerHTML = '<div class="app-carte app-connexion"><span class="etq">Un instant</span><h1 class="serif">Votre espace se prépare</h1></div>';
    creer({ type: nouveau, titre: Q.get('noms').slice(0, 120), date: dateQ, lieu: Q.get('lieu') || '' }).catch(e => { console.error('Création', e); vue.innerHTML = '<div class="app-carte app-connexion"><h1 class="serif">La connexion a coupé</h1><p class="app-note">Rechargez la page : vos prénoms et votre date sont gardés.</p></div>'; });
  }
}

// ── Rejoindre l'équipe d'un événement avec le lien reçu du propriétaire ─────
async function rejoindre(e, code) {
  const msg = t => { vue.innerHTML = `<div class="app-carte app-connexion"><span class="etq">Équipe</span><h1 class="serif">Accès</h1><p class="app-note">${t}</p><a class="btn" href="organisateur.html">Mon espace</a></div>`; };
  try {
    const [ac, ev, deja] = await Promise.all([getDoc(doc(db, `events/${e}/acces/${code}`)), getDoc(doc(db, 'events', e)), getDoc(doc(db, `events/${e}/equipe/${user.uid}`))]);
    if (!ev.exists()) return msg('Cet événement n\'existe plus.');
    if (ev.data().owner === user.uid || deja.exists()) { location.href = `organisateur.html?e=${e}`; return; }
    if (!ac.exists()) return msg('Ce lien d\'accès n\'est plus valable : demandez-en un nouveau aux organisateurs.');
    await setDoc(doc(db, `events/${e}/equipe/${user.uid}`), { code, role: ac.data().role, nom: ac.data().nom, email: user.email || '', rejointLe: serverTimestamp() });
    await setDoc(doc(db, `utilisateurs/${user.uid}/acces/${e}`), { titre: ev.data().titre, date: ev.data().date || '', type: ev.data().type, role: ac.data().role });
    location.href = `organisateur.html?e=${e}`;
  } catch (err) { console.error('Rejoindre', err); msg('L\'accès n\'a pas pu être ouvert. Réessayez, ou demandez un nouveau lien.'); }
}

// ── Un événement : abonnements en direct ────────────────────────────────────
function suivre(chemin, f) { abonnements.push(onSnapshot(collection(db, `events/${E}/${chemin}`), s => { f(s.docs.map(d => ({ id: d.id, ...d.data() }))); if (onglet !== 'fairepart') rendre(); }, () => {})); }
const recents = l => l.sort((x, y) => (y.creeLe?.seconds || 0) - (x.creeLe?.seconds || 0));
function ouvrir(id) {
  E = id; let premiere = true;
  abonnements.push(onSnapshot(doc(db, 'events', E), s => {
    evt = s.data(); if (evt?.type && evt.type !== 'mariage') import('../_commun/fete3d.js?v=1').then(m => m.parlerDe(evt.type)).catch(() => {});
    appliquerRetouche(evt?.perso?.retouche);
    if (!evt && s.metadata.fromCache) return;   // réseau lent : la vraie réponse arrive
    if (!evt) { vue.innerHTML = '<p class="app-note">Événement introuvable.</p>'; return; }
    proprio = evt.owner === user.uid;
    if (premiere) {
      premiere = false;
      suivre('invites', l => { invitesLus = true; invites = l.sort((x, y) => x.nom.localeCompare(y.nom)); });
      suivre('cartes', l => cartes = recents(l)); suivre('photos', l => photos = recents(l)); suivre('presences', l => presences = recents(l)); suivre('livre', l => livre = recents(l));
      suivre('tables', l => tables = l.sort((x, y) => (x.ordre ?? 0) - (y.ordre ?? 0) || x.nom.localeCompare(y.nom, 'fr', { numeric: true })));
      suivre('budget', l => budget = l.sort((x, y) => POSTES.indexOf(x.poste) - POSTES.indexOf(y.poste)));
      suivre('prestataires', l => prestataires = l.sort((x, y) => METIERS.indexOf(x.metier) - METIERS.indexOf(y.metier)));
      suivre('taches', l => taches = l.sort((x, y) => (x.echeance || '').localeCompare(y.echeance || '') || (x.ordre ?? 0) - (y.ordre ?? 0)));
      suivre('equipe', l => equipe = l);
      abonnements.push(onSnapshot(collection(db, `events/${E}/cameras`), x => { cameras = x.docs.map(d => ({ id: d.id, ...d.data() })); if (onglet === 'direct') rendre(); }, () => {}));
      for (const k of ['compteur', 'stats']) abonnements.push(onSnapshot(doc(db, `events/${E}/direct/${k}`), x => { usageDirect[k] = x.data() || {}; if (onglet === 'direct') rendre(); }, () => {}));
      abonnements.push(onSnapshot(collection(db, `events/${E}/camerasCles`), x => { camerasCles = x.docs.map(d => ({ id: d.id, ...d.data() })).sort((p, q) => p.nom.localeCompare(q.nom, 'fr', { numeric: true })); if (onglet === 'direct') rendre(); }, () => {}));
      suivre('cadeaux', l => cadeaux = recents(l).reverse());
      suivre('album', l => album = recents(l)); suivre('jeuxReponses', l => jeuxRep = l); suivre('escape', l => equipesEscape = l); suivre('ditsReponses', l => ditsRep = l); suivre('scores', l => scoresSalle = l); suivre('bulletins', l => bulletinsSalle = l);
      jeuxE = espaceJeux({ E, a, evt: () => evt, outils: () => outils, partage: () => partage, tables: () => tables, equipes: () => equipesEscape, photos: () => photos, dits: () => ditsRep, scores: () => scoresSalle, bulletins: () => bulletinsSalle, rendre, note: noteOption, reduire: reduirePhoto });
      suivre('partage', l => partage = Object.fromEntries(l.map(d => [d.id, d])));
      suivre('outils', l => outils = Object.fromEntries(l.map(d => [d.id, d])));
      if (proprio) suivre('acces', l => acces = recents(l));
      suivre('paiements', l => paiements = recents(l));
      fetch('tarifs.json?v=4').then(r => r.json()).then(t => { tarifs = t; rendre(); }).catch(() => {});
      // Code à prix fixe (annonces) : le serveur dit ce qu'il donne pour ce type de fête.
      const codeO = window.codePartenaire ? window.codePartenaire() : '';
      if (codeO && codeO !== 'FONDATEUR' && !codeO.startsWith('MV-')) httpsCallable(fonctions, 'offreCode')({ code: codeO, type: evt.type }).then(r => { if (r.data.fixe) { offreC = r.data; rendre(); } }).catch(() => {});
    }
    rendre();
  }, () => { vue.innerHTML = '<p class="app-note">Événement introuvable, ou votre accès a été retiré.</p>'; }));
}

// Ne pas effacer une saisie en cours : on attend que le champ perde le focus.
const enSaisie = () => { const el = document.activeElement; return el?.matches('input:not([type=checkbox]):not([type=radio]):not([type=file]), textarea, select') && el.closest('#vue'); };
document.addEventListener('focusout', () => setTimeout(() => { if (enAttente && !enSaisie()) { enAttente = false; rendre(); } }, 350));

// Réponses venues du QR code commun des cartes imprimées, quand le nom n'a pas été reconnu : les mariés décident.
let cartes = [];
const reponseCarte = (r, cles) => ({ reponses: Object.fromEntries((cles || []).map(c => [c, r.present ? 'oui' : 'non'])), accompagnants: Math.max(0, r.personnes - 1), regime: r.regime || '', message: r.message || '', parCarte: true });
const mots = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().split(/[^a-z0-9]+/).filter(x => x.length > 1);
function reponsesCartes() {
  if (!cartes.length) return '';
  return `<div class="app-carte"><h2>${cartes.length > 1 ? `${cartes.length} réponses reçues` : 'Une réponse reçue'} par la carte</h2><p class="app-note" style="margin-bottom:6px">Le nom écrit ne correspond pas exactement à votre liste. Dites-nous de qui il s’agit.</p>
    ${cartes.map(r => { const m = mots(r.nom), note = i => mots(i.nom).filter(x => m.includes(x)).length, L = [...invites].sort((x, y) => note(y) - note(x));
      return `<div class="ceremonie" style="grid-template-columns:minmax(0,1fr)"><div><h3>${esc(r.nom)}</h3><p>${r.present ? `Présent · ${r.personnes} personne${r.personnes > 1 ? 's' : ''}` : 'Ne pourra pas venir'}${r.regime ? ` · ${esc(r.regime)}` : ''}${r.message ? `<br>« ${esc(r.message)} »` : ''}</p></div>
        <div class="puces" style="align-items:center">${L.length ? `<select id="lier-${r.id}" aria-label="Invité correspondant" style="width:auto;max-width:100%">${L.map(i => `<option value="${i.id}">${esc(i.nom)}${i.reponduLe ? ' (a déjà répondu)' : ''}</option>`).join('')}</select><button type="button" class="btn petit" data-carte-lier="${r.id}">C’est cette personne</button>` : ''}<button type="button" class="btn petit clair" data-carte-ajouter="${r.id}">Ajouter à ma liste</button><button type="button" class="btn petit clair" data-carte-oter="${r.id}">Écarter</button></div></div>`; }).join('')}</div>`;
}

// Une page qui échoue le dit, au lieu de laisser la précédente à l'écran (lien qui semblait mort, 29/12).
function contenuPage() {
  try { return RUBRIQUES[onglet] ? pageRubrique(onglet) : VUES[onglet](); }
  catch (e) { console.error('Page', onglet, e); return '<div class="app-carte"><p class="app-note">Cette page ne s’ouvre pas pour le moment. Écrivez-nous à contact@maisonvivat.com, nous la réparons.</p></div>'; }
}
function rendre() {
  if (!evt) return;
  if (enSaisie()) { enAttente = true; return; }
  if (!VUES[onglet] && !RUBRIQUES[onglet] || !permis(onglet)) onglet = 'accueil';
  document.body.classList.add('dans');
  const y = scrollY;
  // Saisies pas encore enregistrées (prénoms, lieu…) : une mise à jour arrivée entre-temps (photo envoyée, image du lieu
  // récupérée) redessine la page ; on les remet en place, tant que la valeur enregistrée n'a pas changé (demande 15/11)
  const brouillon = [...vue.querySelectorAll('form[id] input, form[id] textarea')].filter(c => (c.name || c.id) && c.type !== 'file' && c.type !== 'radio'
    && (c.type === 'checkbox' ? c.checked !== c.defaultChecked : c.value !== c.defaultValue))
    .map(c => ({ f: c.form.id, n: c.name || c.id, coche: c.type === 'checkbox', v: c.type === 'checkbox' ? c.checked : c.value, d: c.type === 'checkbox' ? c.defaultChecked : c.defaultValue }));
  const ancien = document.querySelector('.fp-perso-apercu iframe'), garde = ancien && document.body.moveBefore ? document.createElement('div') : null;
  if (garde) { garde.hidden = true; document.body.append(garde); garde.moveBefore(ancien, null); }
  vue.innerHTML = `${barreHaut()}
    ${Q.get('paiement') === 'ok' ? `<div class="app-carte bandeau-paiement ok">${evt.formule === 'essai' ? 'Paiement reçu, merci. Vos options s\'activent dans quelques secondes ; la facture arrive par courriel.' : `Paiement reçu, merci : formule ${esc(nomFormule(evt.formule))} active. La facture arrive par courriel.`}</div>` : Q.get('paiement') === 'annule' && onglet === 'paiement' ? '<div class="app-carte bandeau-paiement">Paiement annulé : rien n\'a été débité.</div>' : ''}
    ${entetePage()}<div id="contenu">${contenuPage()}</div>`;
  plier();
  for (const x of brouillon) {
    const c = [...(document.getElementById(x.f)?.elements || [])].find(e => (e.name || e.id) === x.n);
    if (!c || (x.coche ? c.defaultChecked : c.defaultValue) !== x.d) continue;
    if (x.coche) c.checked = x.v; else c.value = x.v;
  }
  if (garde) {
    const nouveau = document.querySelector('.fp-perso-apercu iframe');
    if (nouveau && nouveau.getAttribute('src') === ancien.getAttribute('src')) { nouveau.parentNode.moveBefore(ancien, nouveau); nouveau.remove(); }
    garde.remove();
  }
  if (onglet === 'fairepart' && SCENES_3D.includes(evt.modele)) { const cle = JSON.stringify([evt.perso?.photoInvitation, evt.perso?.photoInvitationStyle, evt.perso?.photoInvitationPos]); if (photo3D !== null && photo3D !== cle) apercuPhoto3D(); photo3D = cle; }
  appliquerRecherche(); scrollTo(0, y);
}

let photo3D = null;   // dernière photo d'invitation montrée dans l'aperçu 3D

// Navigation par besoin (demande, 26/12) : cinq entrées ; chaque rubrique montre l'essentiel en tuiles, le reste attend dans « Aller plus loin ».
const ico = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const ICO = {
  accueil: '<path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>', invitation: '<rect x="3" y="6" width="18" height="13" rx="1.5"/><path d="m3.5 7 8.5 6.5L20.5 7"/>',
  gens: '<circle cx="9" cy="8.5" r="3.5"/><path d="M2.5 20c.5-4 3-6 6.5-6s6 2 6.5 6M15.5 5.300a3.5 3.5 0 0 1 0 6.400M18 14.5c2 .8 3.200 2.600 3.5 5.5"/>', liste: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V2.5h6V4M8.5 10h7M8.5 14h7M8.5 18h4"/>',
  coeur: '<path d="M12 20S4 15 4 9.200A4.200 4.200 0 0 1 12 7a4.200 4.200 0 0 1 8 2.200C20 15 12 20 12 20z"/>', plume: '<path d="M4 20c4-9 8-14 16-16-1 7-5 12-13 13M4 20l5-6"/>', oeil: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
  carte: '<rect x="4" y="3" width="11" height="16" rx="1"/><path d="M15 6l4.5 1.200-3.400 13L9 18.800M7 8h5M7 11h5"/>', heure: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/>', lieu: '<path d="M12 21s7-6.5 7-11.5a7 7 0 0 0-14 0C5 14.5 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  site: '<rect x="3" y="4" width="18" height="14" rx="1.5"/><path d="M3 8h18M9 21h6"/>', envoyer: '<path d="M21 3 3 10.5l7 3 3 7z"/><path d="m21 3-11 10.5"/>', table: '<circle cx="12" cy="12" r="5"/><circle cx="12" cy="3.5" r="1.5"/><circle cx="12" cy="20.5" r="1.5"/><circle cx="3.5" cy="12" r="1.5"/><circle cx="20.5" cy="12" r="1.5"/>',
  entree: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM18 14h2M14 19v1"/>', date: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4M9 15l2 2 4-4"/>', budget: '<path d="M4 7h15a1 1 0 0 1 1 1v11H5a1 1 0 0 1-1-1V6a2 2 0 0 1 2-2h11v3"/><circle cx="16" cy="13.5" r="1.200"/>',
  mains: '<path d="M3 8h4l5-2 5 2h4v8h-3l-5 4-6-4H3zM12 6l-3 5c1.5 1.5 3 1 4-.5l5 5"/>', cadeau: '<path d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7S11 3 8.5 3 6.5 7 12 7s6-4 3.5-4S12 7 12 7z"/>', tenue: '<path d="m9 3-5 3 2 5 2-1-1 11h10L16 10l2 1 2-5-5-3-3 3z"/>',
  photo: '<path d="M3 8h4l2-3h6l2 3h4v11H3z"/><circle cx="12" cy="13" r="3.5"/>', livre: '<path d="M12 6c-2-1.5-5-2-9-2v14c4 0 7 .5 9 2 2-1.5 5-2 9-2V4c-4 0-7 .5-9 2zM12 6v14"/>', visage: '<rect x="4" y="3" width="16" height="18" rx="2"/><circle cx="12" cy="10" r="3"/><path d="M7.5 18c.5-2.5 2-3.5 4.5-3.5s4 1 4.5 3.5"/>',
  album: '<rect x="6" y="3" width="15" height="13" rx="1.5"/><path d="M3 7v13.5h15M9 13l3-4 2.5 3 1.5-1.5 2.5 2.5"/>', film: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m10 9 5 3-5 3z"/>', jeux: '<path d="M9 9a3 3 0 1 1 4.5 2.600c-1 .6-1.5 1.200-1.5 2.400M12 17.5v.1"/><circle cx="12" cy="12" r="9"/>', ecran: '<rect x="2.5" y="4" width="19" height="12.5" rx="1.5"/><path d="M8 20.5h8M12 16.5v4"/>',
  merci: '<path d="M4 5h16v11H11l-5 4v-4H4z"/><path d="M12 13s-3-1.700-3-3.700A1.600 1.600 0 0 1 12 8.5a1.600 1.600 0 0 1 3 .8c0 2-3 3.700-3 3.700z"/>', cle: '<circle cx="8" cy="15" r="4.5"/><path d="m11 12 9-9M16 7l3 3"/>', reglage: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>', etoile: '<path d="m12 3 2.600 5.700 6.200.6-4.700 4.100 1.400 6.100L12 16.300l-5.5 3.200 1.400-6.100-4.700-4.100 6.200-.6z"/>' };
const pl = (n, un, des = un + 's') => `${n} ${n > 1 ? des : un}`;
// Une page : nom, icône, ce qu'on y fait, l'état en direct, et les mots que les mariés tapent pour la trouver.
const PAGES = {
  fairepart: ['Personnaliser', 'plume', 'Vos prénoms, vos textes, vos photos, la musique.', '', 'modifier texte photo musique prénoms couleurs langue jeu sans jeu surprise phrase tenue date lieu hébergement histoire'],
  voir: ['Voir mon invitation', 'oeil', 'Exactement comme vos invités la recevront.', '', 'aperçu faire-part regarder', { 'data-apercu': 'fp' }],
  papier: ['Cartes à imprimer', 'carte', 'Quinze modèles, dont votre lieu en 3D, avec QR code.', '', 'papier imprimer pdf carton qr code imprimeur', { href: () => `imprimer.html?e=${E}` }],
  traditions: ['Nos traditions', 'coeur', 'Vos rites, expliqués avec vos mots. Rien ne part sans votre accord.', () => evt.guide?.valide ? 'Validé par vous' : evt.guide?.texte ? 'Brouillon à valider' : '', 'tradition rite coutume dot henné religion famille expliquer guide cérémonie', null, 'guide'],
  portrait: ['Notre portrait', 'visage', 'Vous deux à l’aquarelle, d’après votre photo.', () => evt.portrait?.url && !evt.portrait.choix ? 'À valider' : evt.portrait?.choix === 'valide' ? 'Validé par vous' : evt.portrait?.photo ? 'En préparation' : '', 'portrait aquarelle dessin peinture illustration', null, 'portrait'],
  ceremonies: ['Le programme', 'heure', 'Vos cérémonies, les horaires et les lieux.', () => (evt.ceremonies || []).length > 1 ? pl(evt.ceremonies.length, 'cérémonie') : '', 'cérémonie déroulé horaires mairie église dot henné soirée jour j'],
  collection: ['Changer de collection', 'lieu', 'Un autre lieu, une autre ambiance ; vos textes vous suivent.', () => COLLECTIONS.find(x => x.slug === evt.modele)?.nom || '', 'modèle thème décor collection lieu 3d'],
  site: ['Le site du mariage', 'site', 'La page à garder : programme, accès, hébergement.', '', 'site internet page accès hôtel', { 'data-apercu': 'site' }],
  invites: ['La liste', 'gens', 'Ajouter vos proches, voir qui vient.', () => invites.length ? pl(invites.length, 'invitation') : 'À commencer', 'invité liste importer excel réponses présents régime allergie accompagnant'],
  envois: ['Envoyer et relancer', 'envoyer', 'Un message personnel par invité, depuis votre téléphone.', () => { const n = invites.filter(i => !i.envoi).length, r = invites.filter(i => i.envoi && !i.reponduLe).length; return n ? `${n} à envoyer` : r ? `${r} sans réponse` : invites.length ? 'Tout est parti' : ''; }, 'whatsapp sms mail courriel message relance save the date partager lien'],
  table: ['Plan de table', 'table', 'Placez chacun d’un geste.', () => tables.length ? pl(tables.length, 'table') : '', 'plan de table placement chaises'],
  entree: ['Accueil à l’entrée', 'entree', 'Le jour venu, un téléphone suffit pour pointer les arrivées.', '', 'contrôle entrée qr scanner sécurité pointage', { href: () => `entree.html?e=${E}` }, 'qr'],
  planning: ['Ce qu’il reste à faire', 'date', 'Vos tâches, dans l’ordre, jusqu’au grand jour.', () => { const r = taches.filter(t => !t.fait), k = r.filter(t => t.echeance && t.echeance < aujourdhui()).length; return !taches.length ? 'À créer en un clic' : k ? `${k} en retard` : r.length ? pl(r.length, 'tâche') : 'Tout est fait'; }, 'planning tâches rétroplanning agenda calendrier liste'],
  budget: ['Le budget', 'budget', 'Ce qui est prévu, ce qui est payé.', () => { const v = budget.reduce((t, b) => t + (+b.prevu || 0), 0); return v ? `${euros(budget.reduce((t, b) => t + (+b.paye || 0), 0))} payés sur ${euros(v)}` : ''; }, 'budget argent dépenses coût acompte'],
  prestataires: ['Les prestataires', 'mains', 'Contacts, devis et rendez-vous au même endroit.', () => prestataires.length ? pl(prestataires.length, 'contact') : '', 'traiteur photographe dj fleuriste salle devis contrat'],
  cadeaux: ['Liste et cagnotte', 'cadeau', 'Vos liens et vos souhaits de cadeaux.', '', 'cadeau cagnotte liste de mariage voyage de noces'],
  tenues: ['Tenues coordonnées', 'tenue', 'Tissus, tailles et commandes de la famille.', '', 'tenue tissu pagne aso ebi couleur commande', null, 'tenues'],
  photos: ['Les photos des invités', 'photo', 'Tout ce qu’ils ont pris pendant la fête.', () => photos.length ? pl(photos.length, 'photo') : 'Elles arriveront ici', 'photo galerie image mur retouche', null, 'murphoto'],
  livredor: ['Le livre d’or', 'livre', 'Leurs mots, leur voix, leurs vidéos.', () => livre.length ? pl(livre.length, 'message') : 'Les messages arriveront ici', 'livre d or message mot vidéo audio souvenir', null, 'livredor'],
  presences: ['« J’y serai »', 'visage', 'Les portraits envoyés avec leur réponse.', () => presences.length ? pl(presences.length, 'portrait') : '', 'j y serai portrait photo présence'],
  album: ['Toutes les photos', 'album', 'Celles de vos invités et du photographe, en haute définition, à télécharger d’un coup.', () => album.length ? pl(album.length, 'photo') : '', 'album photographe hd télécharger zip', null, 'album'],
  film: ['Le film souvenir', 'film', 'Cinq minutes montées pour vous.', () => evt.film?.url ? 'Il est prêt' : '', 'film vidéo montage souvenir', null, 'montage'],
  mur: ['Le mur photo', 'ecran', 'Les photos défilent sur grand écran pendant la fête.', '', 'mur photo écran projecteur soirée', null, 'murphoto'],
  direct: ['Le direct', 'film', 'Pour ceux qui sont loin : la fête, en direct.', '', 'direct live vidéo caméra filmer loin rediffusion', null, 'direct'],
  secret: ['Le secret confié', 'cle', 'Une personne de confiance garde la réponse. Vous la découvrez avec tout le monde.', '', 'secret révélation fille garçon surprise enveloppe', null, 'jeux'],
  jeux: ['Les jeux', 'jeux', 'Toute la salle joue, escape game, défis photo, quiz.', () => { const n = Object.values(partage).filter(x => x.ouvert).length; return n ? `${n} ${n > 1 ? 'jeux' : 'jeu'} en cours` : ''; }, 'jeux quiz pronostics escape game coffre énigme défi photo qui a dit', null, 'jeux'],
  merci: ['Les remerciements', 'merci', 'Une carte avec photo pour chacun.', '', 'merci remerciement carte après', null, 'merci'],
  duree: ['Garder mes souvenirs', 'heure', 'Jusqu’à quand ils restent en ligne.', '', 'conservation durée supprimer prolonger année'],
  paiement: ['Ma formule', 'etoile', 'Votre formule, vos options, vos factures.', () => evt.formule === 'essai' ? 'À valider quand vous voulez' : nomFormule(evt.formule), 'prix payer formule option facture signature prestige'],
  equipe: ['Les personnes qui m’aident', 'gens', 'Votre moitié, un témoin, votre wedding planner.', () => equipe.length ? pl(equipe.length, 'personne') : '', 'équipe témoin wedding planner accès partager'],
  reglages: ['Réglages et exports', 'reglage', 'Date, langues, téléchargements.', '', 'réglages langue export excel supprimer date code']
};
const RUBRIQUES = {
  invitation: ['Mon invitation', 'invitation', 'Ce que vos invités reçoivent.', ['fairepart', 'voir', 'papier', 'ceremonies'], ['traditions', 'portrait', 'collection', 'site']],
  gens: ['Mes invités', 'gens', 'Qui vient, avec qui, et à quelle table.', ['invites', 'envois', 'table'], ['entree']],
  preparatifs: ['Préparatifs', 'liste', 'Tout ce qu’il faut prévoir, au même endroit.', ['planning', 'budget', 'prestataires'], ['cadeaux', 'tenues']],
  souvenirs: ['Souvenirs', 'coeur', 'Ce que vos proches vous laissent, pendant et après la fête.', ['photos', 'livredor', 'presences', 'album'], ['mur', 'direct', 'secret', 'jeux', 'merci', 'film', 'duree']],
  compte: ['Mon compte', 'cle', '', ['paiement', 'equipe', 'reglages'], []]
};
// Formule Sérénité (clé faire-part) : l'invitation, les invités et les envois, sans le papier (dès Signature) ; la suite se découvre depuis « Ma formule ».
// Le plan de table, le budget et les prestataires sont dans toutes les formules (29/12). L'album et le programme du jour aussi (26/12), et une option achetée ouvre toujours sa page. Tenues coordonnées : en pause (26/12), visibles seulement si déjà acquises.
const permis = k => (k !== 'secret' || evt.type === 'gender') && (k !== 'tenues' || a('tenues')) && (evt.formule !== 'faire-part' || [...FAIRE_PART, 'table', 'budget', 'prestataires', 'preparatifs', 'fairepart', 'voir', 'collection', 'site', 'ceremonies', 'invitation', 'gens', 'souvenirs', 'album', 'presences', 'duree', 'compte'].includes(k) || !!(PAGES[k]?.[6] && a(PAGES[k][6])));
const rubriqueDe = o => RUBRIQUES[o] ? o : Object.keys(RUBRIQUES).find(k => [...RUBRIQUES[k][3], ...RUBRIQUES[k][4]].includes(o)) || 'accueil';
const lienVers = (k, contenu, classe) => { const at = PAGES[k][5]; return at?.href ? `<a class="${classe}" href="${at.href()}">${contenu}</a>` : `<button type="button" class="${classe}" ${at ? Object.entries(at).map(([n, v]) => `${n}="${v}"`).join(' ') : `data-onglet="${k}"`}>${contenu}</button>`; };
// Une photo par cadre (demande, 29/12) : _commun/rubriques/<page>.webp ; hors mariage, une version sans mariés quand la photo en montre.
const PHOTOS_FETE = ['ceremonies', 'photos', 'equipe', 'livredor', 'collection', 'film'];
const photoRubrique = k => `../_commun/rubriques/${k}${evt.type !== 'mariage' && PHOTOS_FETE.includes(k) ? '-fete' : ''}.webp`;
function tuile(k) {
  const [nom, , aide, etat, , , option] = PAGES[k], verrou = option && !a(option) && !(option === 'livredor' && a('livreaudio')) && !(k === 'jeux' && a('jeuxduo')) && evt.formule !== 'essai', e = verrou ? 'En option' : typeof etat === 'function' ? etat() : etat;
  return lienVers(k, `<img src="${photoRubrique(k)}" alt="" width="640" height="420" loading="lazy"><b>${nom}</b><small>${aide}</small>${e ? `<em>${esc(e)}</em>` : ''}`, 'tuile');
}
function pageRubrique(r) {
  const [nom, , aide, voici, plus] = RUBRIQUES[r], P = voici.filter(permis), Q2 = plus.filter(permis);
  const bande = r === 'souvenirs' ? [...photos.filter(p => p.visible), ...presences].slice(0, 10) : [];
  return `<div class="titre-page"><h1>${nom}</h1>${aide ? `<p>${aide}</p>` : ''}</div>${bande.length ? `<div class="apercu-souvenirs">${bande.map(p => `<img src="${esc(p.url)}" alt="" loading="lazy">`).join('')}</div>` : ''}
    <div class="tuiles">${P.map(tuile).join('')}</div>
    ${Q2.length ? `<details class="plus-loin" data-cle="plus-${r}"><summary>Aller plus loin</summary><div class="tuiles">${Q2.map(tuile).join('')}</div></details>` : ''}
    ${r === 'compte' ? '<div class="actions-page" style="margin-top:30px"><a class="btn clair" href="organisateur.html">Mes autres fêtes</a><a class="btn clair" href="../index.html">Accueil du site, sans me déconnecter</a><button type="button" class="btn clair" data-sortir="1">Se déconnecter</button></div>' : ''}`;
}
function barreHaut() {
  const ici = rubriqueDe(onglet), n = cartes.length;
  return `<div class="barre-haut"><a class="marque-e" href="../index.html" title="Accueil du site" aria-label="Maison Vivat, accueil du site"></a>
    <nav class="entrees" aria-label="Votre espace">${[['accueil', 'Accueil', 'accueil'], ['invitation', 'Invitation', 'invitation'], ['gens', 'Invités', 'gens'], ['preparatifs', 'Préparatifs', 'liste'], ['souvenirs', 'Souvenirs', 'coeur']].filter(([k]) => k === 'accueil' || permis(k))
      .map(([k, nom, ic]) => `<button type="button" data-onglet="${k}" class="${k === ici ? 'actif' : ''}" ${k === ici ? 'aria-current="page"' : ''}>${ico(ICO[ic])}${nom}${k === 'gens' && n ? `<em aria-label="${n} à valider">${n}</em>` : ''}</button>`).join('')}</nav>
    <a class="vers-site" href="../index.html">Le site</a><button type="button" class="mon-compte ${ici === 'compte' ? 'actif' : ''}" data-onglet="compte">Mon compte</button></div>`;
}
function entetePage() {
  if (onglet === 'accueil' || RUBRIQUES[onglet]) return '';
  const r = rubriqueDe(onglet), [nom, , aide] = PAGES[onglet] || [''];
  return `<div class="titre-page"><button type="button" class="retour" data-onglet="${r}">← ${RUBRIQUES[r]?.[0] || 'Accueil'}</button><h1>${nom}</h1>${aide ? `<p>${aide}</p>` : ''}</div>`;
}
// « Que cherchez-vous ? » : on tape un mot, la bonne page se propose.
const sansAccents = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
function trouvailles(q) {
  const m = sansAccents(q).split(/[^a-z0-9]+/).filter(x => x.length > 1), L = Object.keys(PAGES).filter(permis);
  const T = m.length ? L.map(k => { const nom = sansAccents(PAGES[k][0]), tout = sansAccents(PAGES[k].slice(0, 5).filter(x => typeof x === 'string').join(' ')); return [k, m.reduce((n, x) => n + (nom.includes(x) ? 3 : tout.includes(x) ? 1 : -2), 0)]; }).filter(x => x[1] > 0).sort((x, y) => y[1] - x[1]).slice(0, 5).map(x => x[0])
    : ['envois', 'livredor', 'papier', 'ceremonies'].filter(permis);
  return T.map(k => lienVers(k, PAGES[k][0], '')).join('') || '<p class="app-note">Rien à ce nom. Essayez un autre mot, par exemple « photo » ou « réponse ».</p>';
}
function aller(o) {
  onglet = o; msgImport = ''; msgPlacement = ''; msgOption = ''; avantPlacement = null; photoPour = null; choisirCollection = o === 'collection';
  const u = new URL(location.href); u.searchParams.set('onglet', o); u.searchParams.delete('paiement'); history.pushState({ o }, '', u); rendre(); scrollTo(0, 0);
}
addEventListener('popstate', () => { if (E && evt) { onglet = new URLSearchParams(location.search).get('onglet') || 'accueil'; rendre(); scrollTo(0, 0); } });
// Ce que les mariés ont ouvert ou fermé reste ainsi quand la page se redessine.
let invitesLus = false;
const ouverts = new Map(), plis = new Map([['Vous', true]]);
document.addEventListener('toggle', ev => { const k = ev.target.dataset?.cle; if (k) ouverts.set(k, ev.target.open); }, true);
function plier() {
  vue.querySelectorAll('details[data-cle]').forEach(x => { if (ouverts.has(x.dataset.cle)) x.open = ouverts.get(x.dataset.cle); });
  vue.querySelectorAll('#f-perso fieldset').forEach(x => { const g = x.querySelector('legend'), nom = g.textContent; x.classList.toggle('plie', !plis.get(nom));
    g.innerHTML = `<button type="button" data-pli="${esc(nom)}" aria-expanded="${!!plis.get(nom)}">${esc(nom)}</button>`; });
}
document.addEventListener('invalid', ev => { const x = ev.target.closest('fieldset.plie'); if (x) { x.classList.remove('plie'); plis.set(x.querySelector('[data-pli]').dataset.pli, true); } }, true);

// Aperçu de l'invitation dans l'espace, dans un téléphone (hors de #vue : il survit aux mises à jour en direct).
// Couleurs de tenue suggérées (Messieurs, Mesdames) : celles de la collection, lues une fois dans sa page, ou celles du couple
const TENUES = {};
function couleursTenue(slug, P) {
  if (!(slug in TENUES)) {
    TENUES[slug] = null;
    fetch(`../${slug}/faire-part.html`).then(r => r.text()).then(h => {
      const p = new DOMParser().parseFromString(h, 'text/html'), t = p.querySelector('#tenue .titre-tenue');
      const blocs = [...p.querySelectorAll('.nuancier-tenue > div')].map(d => [...d.querySelectorAll('span')].map(s => {
        const c = s.getAttribute('style')?.match(/#[0-9a-fA-F]{6}/); return c ? c[0] : '#ffffff'; }));
      TENUES[slug] = { ...(blocs.length === 2 ? { h: blocs[0], f: blocs[1] } : {}), titre: t?.textContent.trim() || '', texte: t?.nextElementSibling?.textContent.trim() || '' };
      rendre();
    }).catch(() => { TENUES[slug] = false; });
  }
  const T = TENUES[slug];
  if (!T?.h) return '';
  const C = P.tenueCouleurs || {}, ligne = (k, lib) => `<div class="couleurs-tenue"><b>${lib}</b>${T[k].map((def, j) => `<input type="color" data-tenue-couleur="${k}:${j}" value="${esc(C[k]?.[j] || def)}" aria-label="${lib}, couleur ${j + 1}">`).join('')}</div>`;
  return `<div class="tenue-couleurs"><span class="app-note">Couleurs suggérées à vos invités (la pastille change dès que vous choisissez) :</span>${ligne('h', 'Messieurs')}${ligne('f', 'Mesdames')}
    ${P.tenueCouleurs ? '<button type="button" class="lien-btn" data-tenue-origine="1">Reprendre les couleurs de la collection</button>' : ''}<small class="aide">L'illustration des invités garde ses couleurs ; vous pouvez la remplacer par votre image, plus haut (« Image de la tenue »).</small></div>`;
}
// Photo réduite à « bord » px au plus, en JPEG : envoi et affichage rapides
async function reduirePhoto(f, bord) {
  const img = await createImageBitmap(f), k = Math.min(1, bord / Math.max(img.width, img.height));
  if (k === 1 && f.size < 900000) return f;
  const c = Object.assign(document.createElement('canvas'), { width: Math.round(img.width * k), height: Math.round(img.height * k) });
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return new Promise((ok, ko) => c.toBlob(b => b ? ok(b) : ko(new Error('réduction')), 'image/jpeg', 0.87));
}
// Réglages propres à une cérémonie : ce que voit l'invité de cette cérémonie (la première reprend ceux de « Personnaliser »)
function detailsCeremonie(c, k) {
  if (!k) return `<p class="app-note" style="margin:-6px 0 10px">Image du lieu, date de réponse et couleurs de tenue : celles de « Personnaliser ».</p>`;
  const T = TENUES[evt.modele] || (couleursTenue(evt.modele, evt.perso || {}), TENUES[evt.modele]), P = evt.perso || {};
  const base = c.tenueCouleurs || P.tenueCouleurs || T || null;
  const pastilles = base ? ['h', 'f'].map(g => `<div class="couleurs-tenue"><b>${g === 'h' ? 'Messieurs' : 'Mesdames'}</b>${(base[g] || []).map((v, j) => `<input type="color" data-cer-couleur="${k}:${g}:${j}" value="${esc(v)}" aria-label="${g === 'h' ? 'Messieurs' : 'Mesdames'}, couleur ${j + 1}">`).join('')}</div>`).join('') : '';
  return `<details class="details-cer" ${c.photoLieu || c.reponse || c.tenueCouleurs ? 'open' : ''}><summary>Pour les invités de « ${esc(c.nom)} » : image du lieu, réponse, couleurs</summary>
    <div class="app-grille"><label>Image du lieu<input type="file" accept="image/*" data-cer-photo="${k}"><small class="aide">${c.photoLieu ? 'Votre image est en place.' : 'Sinon, celle de « Personnaliser ».'}</small></label>
      <label>Répondre avant le<input type="date" data-cer="${k}:reponse" value="${esc(c.reponse || '')}"><small class="aide">Vide : un mois avant cette cérémonie.</small></label></div>
    ${c.photoLieu ? `<img class="vignette-perso large" src="${esc(c.photoLieu)}" alt="Lieu : ${esc(c.nom)}">` : ''}
    <div class="app-grille"><label>Tenue : titre<input data-cer="${k}:tenueTitre" value="${esc(c.tenueTitre || '')}" maxlength="60" placeholder="${esc(P.tenueTitre || T?.titre || '')}"></label>
      <label>Tenue : conseils<textarea data-cer="${k}:tenue" rows="3" placeholder="${esc(P.tenue || T?.texte || '')}">${esc(c.tenue || '')}</textarea><small class="aide">Vide : ceux de « Personnaliser ». Enregistré dès que vous quittez la case.</small></label></div>
    ${pastilles ? `<div class="tenue-couleurs"><span class="app-note">Couleurs de tenue pour cette cérémonie :</span>${pastilles}${c.tenueCouleurs ? `<button type="button" class="lien-btn" data-cer-couleur-origine="${k}">Reprendre celles de « Personnaliser »</button>` : ''}</div>` : ''}
    <p class="app-note">Le déroulé de cette cérémonie se règle plus bas, dans son tableau. <button type="button" class="lien-btn" data-ap-ceremonie="${esc(c.cle)}">Voir ce que reçoit un invité de « ${esc(c.nom)} »</button></p></details>`;
}
let apercuCer = '';   // aperçu « vu par un invité de telle cérémonie » (vide : invité à toutes)
function apercu(f) {
  document.querySelector('.apercu-fond')?.remove();
  const c = COLLECTIONS.find(x => x.slug === evt.modele), d = document.createElement('div');   // collection réelle : sa page, à vos prénoms
  const C = evt.ceremonies || [], cer = f === 'fp' && C.length > 1 && C.some(x => x.cle === apercuCer) ? `&cer=${encodeURIComponent(apercuCer)}` : '';
  const url = (c ? `../${c.slug}/${f === 'site' ? 'site' : 'faire-part'}.html?e=${E}` : `fp.html?e=${E}${f === 'site' ? '&f=site' : ''}`) + cer;   // site du couple : la page site de sa collection, à ses informations (perso.js)   // le site du mariage : celui aux vraies infos du couple
  d.className = 'apercu-fond';
  d.innerHTML = `<div class="apercu-boite"><div class="puces apercu-barre"><button class="btn petit ${f === 'fp' ? '' : 'clair'}" data-ap="fp">Faire-part</button><button class="btn petit ${f === 'site' ? '' : 'clair'}" data-ap="site">Site</button>
    <a class="btn petit clair" href="${url}" target="_blank" rel="noopener">Ouvrir en grand</a><button class="btn petit clair" data-ap="fermer">Fermer</button></div>
    ${f === 'fp' && C.length > 1 ? `<div class="puces apercu-barre" style="margin-top:-4px"><span class="app-note">Vu par un invité de :</span><button class="btn petit ${apercuCer ? 'clair' : ''}" data-ap-cer="">Toutes</button>${C.map(x => `<button class="btn petit ${x.cle === apercuCer ? '' : 'clair'}" data-ap-cer="${esc(x.cle)}">${esc(x.nom)}</button>`).join('')}</div>` : ''}
    <div class="telephone"><iframe src="${url}" title="Aperçu de votre invitation"></iframe></div>
    <p class="app-note">C'est exactement ce que verront vos invités${evt.formule === 'essai' ? ', une fois votre formule validée' : ''}.</p></div>`;
  d.addEventListener('click', e => { const k = e.target.closest('[data-ap-cer]'); if (k) { apercuCer = k.dataset.apCer; return apercu('fp'); }
    const b = e.target.closest('[data-ap]'); if (e.target === d || b?.dataset.ap === 'fermer') d.remove(); else if (b) apercu(b.dataset.ap); });
  document.body.appendChild(d);
}

// Carte « Votre collection » : la voir, la personnaliser, en changer ou la retirer.
function carteCollection() {
  const c = COLLECTIONS.find(x => x.slug === evt.modele);
  // Un lieu par famille pour commencer, puis la famille touchée : jamais soixante choix d'un coup
  const lieux = COLLECTIONS.filter(x => !x.archive), familles = [...new Set(lieux.map(x => x.famille).filter(Boolean))].sort((x, y) => x.localeCompare(y, 'fr'));
  const liste = familleLieux ? lieux.filter(x => x.famille === familleLieux) : familles.length ? familles.map(f => lieux.find(x => x.famille === f)) : lieux;
  const sans = t => (t || '').replace(/( ·)? en 3D$/, '');
  const choix = choisirCollection || onglet === 'collection' || !c ? `<div class="puces familles" role="group" aria-label="Familles de lieux">${['', ...familles].map(f => `<button class="puce-famille ${f === familleLieux ? 'choisie' : ''}" data-famille-lieux="${esc(f || 'tous')}">${esc(f || 'Un aperçu')}</button>`).join('')}</div><div class="choix-collections">${liste.map(x => `<button class="vignette-col ${x.slug === evt.modele ? 'choisie' : ''}" data-collection="${esc(x.slug)}"><img src="${esc(x.img)}" alt="" loading="lazy"><b>${esc(sans(x.nom))}</b><span>${esc(sans(x.culture))}</span></button>`).join('')}</div>` : '';
  if (!COLLECTIONS.length) return '';
  if (!c) return `<div class="app-carte"><h2>Choisissez votre collection</h2><p class="app-note" style="margin-bottom:14px">Elle donne son ouverture, sa musique et sa mise en page à votre invitation ; vous pourrez en changer à tout moment.</p>${choix}</div>`;
  return `<div class="app-carte carte-collection"><img src="${esc(c.img)}" alt=""><div><span class="etq">Votre collection</span><h2>${esc(sans(c.nom))}</h2><p class="app-note">${esc(sans(c.culture))}</p>
    <div class="puces" style="margin-top:12px"><button class="btn petit" data-personnaliser="1">Personnaliser</button><a class="btn petit clair" href="../${esc(c.slug)}/faire-part.html" target="_blank" rel="noopener">Voir la démonstration</a>
    ${onglet === 'collection' ? '' : `<button class="btn petit clair" data-changer-collection="1">${choisirCollection ? 'Fermer' : 'Changer de collection'}</button>`}<button class="btn petit clair" data-retirer-collection="1">Retirer</button></div></div></div>${choix ? `<div class="app-carte">${choix}</div>` : ''}`;
}

// Onglet d'une option : visible si elle est active, ou pendant l'essai pour la découvrir.
const voirOption = o => a(o) || evt.formule === 'essai';
const noteOption = o => a(o) ? '' : `<p class="app-note" style="margin-bottom:12px">Option « ${esc(NOMS_OPTIONS[o])} » non activée : vous pouvez tout préparer, vos invités le verront une fois l'option ajoutée.</p>`;
const demandeAide = i => !!(i.arrivee?.aide || i.arrivee?.hebergement || i.arrivee?.visa);
const arriveeDe = i => { const v = i.arrivee; if (!v) return ''; const L = [[v.date && dateLongue(v.date + 'T12:00'), v.vol].filter(Boolean).join(', ')]; return [L[0] && `Arrivée : ${L[0]}`, demandeAide(i) && `Besoin d’aide : ${v.mot || [v.hebergement && 'hébergement', v.visa && 'lettre pour un visa'].filter(Boolean).join(', ') || 'oui'}`].filter(Boolean).join(' · '); };
// Format des questions : un bloc par question (ligne vide entre deux), la question puis un choix par ligne ; « * » devant la bonne réponse.
const lireQuestions = texte => (texte || '').split(/\n{2,}/).map(b => b.split('\n').map(x => x.trim()).filter(Boolean)).filter(b => b.length > 2)
  .map(([q, ...choix]) => ({ q, choix: choix.map(c => c.replace(/^\*\s*/, '')), bonne: Math.max(0, choix.findIndex(c => c.startsWith('*'))) }));
const rep = (i, c) => { const r = i.reponses?.[c.cle]; return !i.ceremonies?.includes(c.cle) ? '' : r === 'oui' ? '<span class="ok">Oui</span>' : r === 'non' ? '<span class="non">Non</span>' : '<span class="attente">…</span>'; };
const date = d => d ? new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) : '';
const dateTs = t => t?.toDate ? date(t.toDate()) : '';
const barre = (x, total, alerte) => `<div class="barre${alerte ? ' alerte' : ''}"><i style="width:${total ? Math.min(100, Math.round(100 * x / total)) : 0}%"></i></div>`;
const champ = (chemin, v, attrs = '') => `<input data-maj="${chemin}" value="${esc(v ?? '')}" ${attrs}>`;

const VUES = {
  direct() {
    if (!a('direct')) return `<div class="app-carte"><h2>Le direct</h2><p class="app-note">Avec l'option « La fête en direct pour ceux qui sont loin », un ou plusieurs proches filment la fête avec leur téléphone, sans application, et les invités qui ne peuvent pas venir la suivent depuis leur page. Tout est enregistré : la rediffusion se fait toute seule.</p></div>`;
    const vivante = c => c && Date.now() - (c.dernier?.toMillis?.() || 0) < 20e3;
    const lignes = camerasCles.map(k => { const c = cameras.find(x => x.id === k.cam) || {}; return `<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;padding:10px 0;border-bottom:1px solid var(--filet)">
      <b style="min-width:90px">${esc(k.nom)}</b><span class="${vivante(c) ? 'ok' : 'attente'}">${vivante(c) ? '● En direct' : c.n !== undefined ? 'Arrêtée' : 'Pas encore utilisée'}</span>
      ${c.stab !== undefined ? `<span class="app-note">stabilité ${Math.round(c.stab * 100)} % · réseau ${Math.round((c.reseau ?? 0) * 100)} %</span>` : ''}
      <span style="margin-left:auto" class="puces"><button type="button" class="btn petit clair" data-copier-camera="${esc(k.id)}">Copier le lien</button><button type="button" class="lien-btn" data-retirer-camera="${esc(k.id)}">Retirer</button></span></div>`; }).join('');
    const L = a('directplus') ? { heures: 5, places: 200 } : { heures: 2, places: 100 };   // direct étendu : 5 h et 200 connexions
    return `<div class="app-carte"><h2>Le direct, filmé par vos proches</h2>
      <p class="app-note">1. Ajoutez une caméra par proche qui filmera, et envoyez-lui son lien : il l'ouvre sur son téléphone (Chrome ou Safari) et touche « Commencer à filmer ». Aucune application.<br>
      2. Vos invités regardent depuis leur page, dans « Le direct », avec environ 15 secondes de décalage.<br>
      3. Le jour J, la régie choisit la caméra montrée ; sans régie, la caméra la plus stable passe automatiquement.<br>
      Tout est enregistré : quand personne ne filme, vos invités voient la rediffusion.</p>
      <p style="margin:12px 0 4px"><b>Inclus : ${L.heures} heures de direct et ${L.places} connexions.</b> Utilisé : ${Math.floor((usageDirect.compteur?.secondes || 0) / 60)} min sur ${L.heures * 60} · ${usageDirect.stats?.spectateurs || 0} connexion${(usageDirect.stats?.spectateurs || 0) > 1 ? 's' : ''} sur ${L.places}.</p>
      ${a('directplus') || evt.type !== 'mariage' ? '' : `<p class="app-note">Toute la journée à filmer, ou une grande famille ? Le direct étendu passe à 5 heures et 200 connexions (150 €). <button type="button" class="lien-btn" data-onglet="paiement">Ajouter le direct étendu</button></p>`}
      <p class="app-note">Une connexion = un téléphone ou un ordinateur qui regarde, en direct ou en rediffusion (compté une seule fois). Les caméras qui filment en même temps ne comptent qu'une fois dans les ${L.heures} heures. Vos invités voient la rediffusion pendant 30 jours après le direct${usageDirect.compteur?.fin ? ` (jusqu'au ${new Date(usageDirect.compteur.fin + 30 * 864e5).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })})` : ''} ; vous, vous la gardez dans la régie.</p>
      ${lignes || '<p class="app-note" style="margin-top:12px">Aucune caméra pour l\'instant.</p>'}
      <div class="puces" style="margin-top:14px">${camerasCles.length < MAX_CAMERAS ? '<button type="button" class="btn petit" data-ajouter-camera>Ajouter une caméra</button>' : `<span class="app-note">${MAX_CAMERAS} caméras au plus : retirez-en une pour en ajouter une autre.</span>`}<a class="btn petit clair" href="regie.html?e=${encodeURIComponent(E)}" target="_blank" rel="noopener">Ouvrir la régie</a></div></div>`;
  },
  // ── Vue d'ensemble : où en est-on, et quoi faire maintenant ────────────────
  accueil() {
    const j = jours(evt.date), attendus = invites.filter(i => !declineTout(i)), nbAttendus = attendus.reduce((s, i) => s + personnes(i), 0);
    const places = attendus.filter(i => i.table).reduce((s, i) => s + personnes(i), 0);
    const restantes = taches.filter(t => !t.fait), retard = restantes.filter(t => t.echeance && t.echeance < aujourdhui());
    const nonEnvoyes = invites.filter(i => !i.envoi).length, sansReponse = invites.filter(i => i.envoi && !i.reponduLe).length;
    const conseils = [
      !invites.length && ['Ajoutez ou importez votre liste d\'invités.', 'invites', 'Mes invités'],
      nonEnvoyes && [`${nonEnvoyes} invitation${nonEnvoyes > 1 ? 's' : ''} pas encore envoyée${nonEnvoyes > 1 ? 's' : ''}.`, 'envois', 'Envoyer'],
      sansReponse && [`${sansReponse} invité${sansReponse > 1 ? 's' : ''} sans réponse.`, 'envois', 'Relancer'],
      retard.length && [`${retard.length} tâche${retard.length > 1 ? 's' : ''} en retard.`, 'planning', 'Planning'],
      !taches.length && ['Créez votre planning : les tâches arrivent avec leurs dates, jusqu\'au jour J.', 'planning', 'Créer'],
      !budget.length && ['Posez votre budget, poste par poste.', 'budget', 'Budget'],
      attendus.length && places < nbAttendus && j < 90 && [`${nbAttendus - places} personne${nbAttendus - places > 1 ? 's' : ''} sans table.`, 'table', 'Plan de table'],
    ].filter(Boolean);
    const c = COLLECTIONS.find(x => x.slug === evt.modele), repondu = invites.filter(i => i.reponduLe).length, essai = evt.formule === 'essai';
    // Une seule prochaine étape : le chemin de l'invitation d'abord, puis ce qui attend vraiment.
    const [phrase, bouton, ou] = COLLECTIONS.length && !c ? ['Choisissez le lieu de votre invitation.', 'Choisir ma collection', 'data-onglet="collection"']
      : !(evt.design || evt.perso) ? ['Mettez l’invitation à votre image : prénoms, photos, musique.', 'Personnaliser', 'data-onglet="fairepart"']
      : cartes.length ? [`${pl(cartes.length, 'réponse')} par la carte à rattacher à votre liste.`, 'Regarder', 'data-onglet="invites"']
      : !invites.length ? ['Qui sera là ? Commencez votre liste d’invités.', 'Ajouter mes invités', 'data-onglet="invites"']
      : essai ? ['Tout est prêt : validez votre formule pour envoyer vos invitations.', 'Voir ma formule', 'data-onglet="paiement"']
      : conseils.length ? [conseils[0][0], conseils[0][2], `data-onglet="${conseils[0][1]}"`] : ['Tout est à jour. Profitez.', 'Voir mon invitation', 'data-apercu="fp"'];
    const besoin = (k, img, dit) => permis(k) ? `<button type="button" class="besoin" data-onglet="${k}"><img src="${esc(img)}" alt="" loading="lazy"><span><b>${RUBRIQUES[k][0]}</b><small>${esc(dit)}</small></span></button>` : '';
    const S = '../_commun/surprises/', image = evt.perso?.photo || c?.img || S + 'idee-noces.webp', nbS = photos.length + livre.length + presences.length;
    return `<div class="heros"><div class="dit"><span class="etq">${j > 1 ? `Dans ${j} jours` : j === 1 ? 'Demain' : j === 0 ? 'C’est aujourd’hui' : 'Un beau souvenir'}</span><h1>${esc(evt.titre)}</h1><p>${esc(majuscule(dateLongue(evt.date)))} · ${esc(evt.lieu)}</p>
        <div class="suite"><p>${esc(phrase)}</p><button type="button" class="btn" ${ou}>${esc(bouton)}</button></div></div>
        ${c ? `<button type="button" class="img" data-apercu="fp"><img src="${esc(image)}" alt="Votre invitation"><span>Voir mon invitation</span></button>` : `<button type="button" class="img" data-onglet="collection"><img src="${esc(image)}" alt=""><span>Choisir ma collection</span></button>`}</div>
      <div class="besoins">${besoin('invitation', !c ? S + 'demande.webp' : SANS_LIEU.includes(c.slug) || !SCENES_3D.includes(c.slug) ? (evt.perso?.photo ? c.img : S + 'carte.webp') : `../${c.slug}/lieu.webp`, c ? c.nom : 'À choisir')}
        ${besoin('gens', S + 'idee-brunch.webp', invites.length ? `${pl(repondu, 'réponse')} sur ${invites.length}${nbAttendus && repondu ? `, ${pl(nbAttendus, 'personne attendue', 'personnes attendues')}` : ''}` : 'Votre liste vous attend')}
        ${besoin('preparatifs', S + 'idee-voiture.webp', retard.length ? `${pl(retard.length, 'tâche')} en retard` : restantes.length ? `${pl(restantes.length, 'tâche')} à venir` : 'Planning, budget, prestataires')}
        ${besoin('souvenirs', S + 'idee-aines.webp', nbS ? [photos.length + presences.length && pl(photos.length + presences.length, 'photo'), livre.length && pl(livre.length, 'message')].filter(Boolean).join(', ') : 'Photos et livre d’or')}</div>
      <div class="chercher"><h2>Que cherchez-vous ?</h2><input id="chercher" type="search" placeholder="Livre d’or, relance, plan de table…" aria-label="Que cherchez-vous ?" autocomplete="off"><div class="trouvailles" id="trouvailles" aria-live="polite">${trouvailles('')}</div></div>
      ${essai ? '<p class="app-note essai-note">Vous préparez tout gratuitement. L’envoi aux invités s’ouvre quand vous validez votre formule.</p>' : ''}`;
  },
  collection() { return carteCollection(); },

  // ── Mon faire-part : les textes et la photo du couple, sur la collection choisie, avec l'aperçu à côté ──
  fairepart() {
    const c = COLLECTIONS.find(x => x.slug === evt.modele), P = evt.perso || {};
    if (!c) return `<div class="app-carte"><h2>Votre faire-part</h2><p class="app-note" style="margin-bottom:12px">Choisissez d'abord une collection, ou composez le vôtre dans l'éditeur.</p><a class="btn petit" href="editeur.html?e=${E}">Ouvrir l'éditeur</a></div>`;
    const champ = (n, lib, v, aide = '', attrs = '') => `<label>${lib}<input name="${n}" value="${esc(v || '')}" ${attrs}>${aide ? `<small class="aide">${aide}</small>` : ''}</label>`;
    const zone = (n, lib, v, aide = '') => `<label>${lib}<textarea name="${n}" rows="3">${esc(v || '')}</textarea>${aide ? `<small class="aide">${aide}</small>` : ''}</label>`;
    return `<div class="fp-perso"><form class="app-carte" id="f-perso"><p class="app-note" style="margin-bottom:8px">Ouvrez ce que vous voulez changer. Une case vide garde le texte de la collection.</p>
        <fieldset><legend>Vous</legend>${champ('titre', 'Prénoms', evt.titre, 'Par exemple : Awa & Thomas', 'required maxlength="120"')}
          ${champ('date', 'Date et heure', evt.date, '', 'type="datetime-local" required')}${champ('lieu', 'Lieu', evt.lieu, '', 'required')}</fieldset>
        <fieldset><legend>Le lieu en image</legend>
          <label>Lien du lieu<span class="ligne-lien"><input type="url" id="i-lien-lieu" placeholder="https://www.domaine-des-acacias.fr" value="${esc(P.lienLieu || '')}"><button type="button" class="btn petit" data-image-lieu="1">Récupérer la photo</button></span>
            <small class="aide">Le lien du site de votre salle ou de votre domaine : on reprend sa photo principale. Ou ajoutez la vôtre :</small></label>
          <label>Photo du lieu<input type="file" data-photo-perso="photoLieu" accept="image/*"></label>
          ${P.photoLieu ? `<img class="vignette-perso large" src="${esc(P.photoLieu)}" alt="Photo du lieu">` : ''}<p class="app-note" id="m-lieu"></p></fieldset>
        <fieldset><legend>La couverture</legend>${champ('chapeau', 'Phrase d\'invitation', P.chapeau, 'Par défaut : « Ont la joie de vous inviter à leur mariage »', 'maxlength="140"')}
          <label>Photo du couple<input type="file" data-photo-perso="photo" accept="image/*"><small class="aide">${P.photo ? 'Votre photo est en place. Choisissez-en une autre pour la remplacer.' : 'Sans photo, aucune photo de couple n’apparaît sur votre faire-part (jamais celle d’un autre couple).'}</small></label>
          ${P.photo ? `<img class="photo-couple" src="${esc(P.photo)}" alt="Votre photo" style="object-position:${+(P.photoPos?.x ?? 50)}% ${+(P.photoPos?.y ?? 50)}%">` : ''}
          <div class="cadrage"><span class="app-note">Cadrage de la photo : déplacez-la pour bien centrer les visages.</span>
            <label>Gauche ↔ droite<input type="range" min="0" max="100" step="1" data-cadrage="x" value="${+(P.photoPos?.x ?? 50)}"></label>
            <label>Haut ↕ bas<input type="range" min="0" max="100" step="1" data-cadrage="y" value="${+(P.photoPos?.y ?? 50)}"></label></div>
          <div class="photos-plus">${[['photoSurprise', 'Photo à gratter', 'Révélée quand vos invités touchent « Une surprise ». Besoin d’une idée ? Voyez les exemples juste en dessous.'],
            ['photoGalerie', 'Photo de la galerie', 'La grande photo de la mosaïque, à côté du lieu et de la table.'],
            ['photoTenue', 'Image de la tenue', "Remplace l'illustration des invités en tenue : vos tissus, une inspiration, une photo de vos tenues."]]
            .map(([k, lib, aide]) => `<label>${lib}<input type="file" data-photo-perso="${k}" accept="image/*"><small class="aide">${P[k] ? 'Votre photo est en place.' : aide}</small>${P[k] ? `<img class="vignette-perso" src="${esc(P[k])}" alt="">` : ''}</label>${k === 'photoSurprise' ? IDEES_SURPRISE : ''}`).join('')}</div></fieldset>
        ${SCENES_3D.includes(evt.modele) || SANS_LIEU.includes(evt.modele) ? `<fieldset><legend>Avec ou sans jeu</legend>
          <p class="app-note">Comment vos invités découvrent vos prénoms. Le reste de l’invitation ne change pas.</p>
          <div class="styles-photo">${[['', 'Avec le jeu', 'trois objets à trouver, puis vos prénoms'], ['sans', 'Sans jeu', 'on touche une fois, vos prénoms apparaissent']].map(([v, lib, aide]) => `<label><input type="radio" name="jeu" value="${v}" ${(P.sansJeu ? 'sans' : '') === v ? 'checked' : ''}><b>${lib}</b><small>${aide}</small></label>`).join('')}</div>
          <p class="app-note"><a class="lien-or" href="../${esc(evt.modele)}/faire-part.html" target="_blank" rel="noopener">Essayer avec le jeu</a> · <a class="lien-or" href="../${esc(evt.modele)}/faire-part.html?sansjeu" target="_blank" rel="noopener">Essayer sans jeu</a></p></fieldset>` : ''}
        ${SCENES_3D.includes(evt.modele) ? `<fieldset><legend>Les parties de votre invitation 3D</legend>
          <p class="app-note">Décochez ce que vous ne voulez pas montrer : la partie et son objet disparaissent de la scène et de votre site. Une partie laissée vide n’apparaît pas non plus. Le lieu et la réponse restent toujours.</p>
          <div class="coches">${ETAPES_LIBRES.map(([k, lib]) => `<label><input type="checkbox" name="etape_${k}" ${(P.sansEtapes || []).includes(k) ? '' : 'checked'}>${lib}</label>`).join('')}</div></fieldset>
        <fieldset><legend>La surprise de l’invitation 3D (en option)</legend>
          <p class="app-note">Une photo (« Photo à gratter », ci-dessus), un mot, ou les deux. Sans photo ni mot, l’étape surprise n’apparaît pas dans la scène.</p>
          ${P.photoSurprise ? '<label class="app-note"><input type="checkbox" data-oter-photo="photoSurprise"> Retirer la photo surprise</label>' : ''}
          <label>Un mot de vous<textarea name="surpriseMot" rows="2" maxlength="160" placeholder="Merci d’être dans notre vie">${esc(P.surpriseMot || '')}</textarea><small class="aide">Seul, il s’écrit en grand dans la scène. Avec une photo, il s’affiche en dessous.</small></label>
          <div class="mots-surprise">${MOTS_SURPRISE.map(m => `<button type="button" class="btn petit" data-mot-surprise="${esc(m)}">${esc(m)}</button>`).join('')}</div></fieldset>
        ${(evt.design?.langues || []).length > 1 ? `<fieldset><legend>Vos textes dans les autres langues</legend><p class="app-note">Les titres, les dates et les boutons sont déjà traduits. Il reste vos propres textes ; une case vide garde le français.</p>
          ${evt.design.langues.filter(l => l !== 'fr').map(l => `<details><summary>${esc(LANGUES[l])}</summary>${textes3D(P).map(([lib, t], i) => `<label>${lib} · ${esc(t)}<textarea name="trad@${l}@${i}" rows="${t.length > 60 ? 3 : 1}">${esc((P.trad?.[l] || []).find(x => x.f === t)?.t || '')}</textarea></label>`).join('')}</details>`).join('')}</fieldset>` : ''}
        <fieldset><legend>Votre photo sur l’invitation 3D (en option)</legend>
          <label>Photo, avec vos prénoms<input type="file" data-photo-perso="photoInvitation" accept="image/*"><small class="aide">${P.photoInvitation ? 'Votre photo est en place.' : 'Elle apparaît au moment où vos prénoms se découvrent. Sans photo, l’invitation reste telle quelle.'}</small></label>
          ${P.photoInvitation ? `<img class="photo-couple" src="${esc(P.photoInvitation)}" alt="Votre photo sur l’invitation">` : ''}
          <div class="styles-photo">${[['cercle', 'Petit cercle', 'au-dessus des prénoms'], ['degrade', 'Dégradé', 'fondue dans la carte'], ['fond', 'En fond', 'derrière les prénoms']].map(([v, lib, aide]) => `<label><input type="radio" name="photoInvitationStyle" value="${v}" data-photo-invit="style" ${(P.photoInvitationStyle || 'cercle') === v ? 'checked' : ''}><img src="../${esc(evt.modele)}/apercus/photo-${v}.webp" alt="" loading="lazy"><b>${lib}</b><small>${aide}</small></label>`).join('')}</div>
          ${P.photoInvitation ? `<div class="cadrage"><span class="app-note">Cadrage : placez bien les visages.</span>${[['x', 'Gauche ↔ droite', 50], ['y', 'Haut ↕ bas', (evt.modele === 'fond-marin' ? { degrade: 30, fond: 30 } : { degrade: 13, fond: 13 })[P.photoInvitationStyle] ?? 30], ['z', 'Zoom', 0]].map(([a, lib, d]) => `<label>${lib}<input type="range" min="0" max="100" step="1" data-photo-invit="${a}" value="${+(P.photoInvitationPos?.[a] ?? d)}"></label>`).join('')}</div>
          <label class="app-note"><input type="checkbox" data-oter-photo="photoInvitation"> Retirer la photo de l’invitation</label>` : ''}</fieldset>` : ''}
        <fieldset><legend>Votre site du mariage</legend>${zone('histoire', 'Notre histoire', P.histoire, 'Comment vous vous êtes rencontrés. Vide : pas de partie « Notre histoire ».')}
          ${zone('hebergement', 'Hébergement', P.hebergement, 'Une adresse par ligne, par exemple : Hôtel de la Gare — à 5 minutes, tarif invité. Vide : pas de partie hébergement.')}</fieldset>
        <fieldset><legend>Votre phrase</legend>${SCENES_3D.includes(c.slug) ? `<label>Pendant que la scène se charge<textarea name="phrase" rows="3" maxlength="240">${esc(P.phrase || '')}</textarea><small class="aide">Un mot d’amour, un verset, un proverbe. Vos invités la lisent juste avant la scène. Pour la référence, terminez par un tiret : « … — 1 Corinthiens 13, 8 ». Vide : pas de phrase.</small></label>
          <details><summary>Des idées de phrases</summary>${PHRASES.map(([lib, t], i) => `<p class="app-note"><button type="button" class="lien-btn" data-phrase-proposee="${i}">${lib}</button> ${esc(t)}</p>`).join('')}</details>` : ''}${zone('citation', 'Citation', P.citation, 'Une phrase sur votre histoire, signée de vos prénoms. Vide : pas de citation.')}</fieldset>
        ${NUANCIERS[c.slug] ? `<fieldset><legend>Couleurs</legend><p class="app-note">Les couleurs des textes, des filets et du fond changent ; les images (enveloppe, décors, fleurs) gardent les leurs.</p>
          <div class="nuanciers">${[{ id: '', nom: 'Couleurs d’origine', c: {} }, ...NUANCIERS[c.slug]].map(n => `<button type="button" class="nuancier ${(P.nuancier || '') === n.id ? 'choisi' : ''}" data-nuancier="${n.id || '-'}"><span class="pastilles">${['fond', 'accent', 'or1'].filter(k => n.c[k]).map(k => `<i style="background:${n.c[k]}"></i>`).join('') || '<i class="origine"></i>'}</span>${esc(n.nom)}</button>`).join('')}</div></fieldset>` : ''}
        <fieldset><legend>Musique</legend>${(() => {
          const M = P.musique || {}, src = M.source || 'collection', autre = COLLECTIONS.filter(x => x.slug !== c.slug && !x.archive);
          const ecoute = src === 'aucune' ? '' : src === 'perso' ? M.url : src === 'piste' ? `../${M.piste}/musique.mp3` : `../${c.slug}/musique.mp3`;
          return `<p class="app-note">Incluse dans toutes les formules. Vos invités l'activent ou la coupent avec le haut-parleur de l'invitation.</p>
          <div class="choix-ligne">${[['collection', `La musique de la collection ${esc(c.nom)}`], ['piste', 'Une autre musique de notre bibliothèque'], ['perso', 'Votre propre morceau'], ['aucune', 'Sans musique']]
            .map(([k, v]) => `<label class="coche"><input type="radio" name="m-source" data-musique-source="${k}" ${src === k ? 'checked' : ''}> ${v}</label>`).join('')}</div>
          ${src === 'piste' ? `<label>Musique de la bibliothèque<select data-musique-piste>${autre.map(x => `<option value="${esc(x.slug)}" ${M.piste === x.slug ? 'selected' : ''}>${esc(x.nom)}</option>`).join('')}</select></label>` : ''}
          ${src === 'perso' ? `<div class="depot-musique"><label class="coche"><input type="checkbox" id="c-droits-musique" ${M.attestation ? 'checked' : ''}> Je détiens les droits de ce morceau, ou il est libre de droits (composition, enregistrement de famille, musique libre de droits).</label>
            <label>Votre fichier (MP3, 15 Mo au plus)<input type="file" id="i-musique" accept="audio/*" ${M.attestation ? '' : 'disabled'}></label>
            <p class="app-note" id="m-musique">${M.url ? 'Votre morceau est en place.' : 'Cochez la case pour choisir votre fichier.'}</p></div>` : ''}
          ${ecoute ? `<audio controls preload="none" src="${esc(ecoute)}" class="ecoute"></audio>` : ''}
          ${src !== 'aucune' ? `<div class="choix-ligne"><label class="coche"><input type="radio" name="m-depart" data-musique-depart="coupee" ${M.depart !== 'ouverte' ? 'checked' : ''}> Coupée au départ : vos invités l'activent</label>
            <label class="coche"><input type="radio" name="m-depart" data-musique-depart="ouverte" ${M.depart === 'ouverte' ? 'checked' : ''}> Lancée à l'ouverture de l'enveloppe</label></div>` : ''}`;
        })()}</fieldset>
        <fieldset><legend>Pour vos invités</legend>${SCENES_3D.includes(c.slug) ? `${champ('tenueTitre', 'Tenue : titre', P.tenueTitre, 'Par exemple : Soirée élégante', 'maxlength="60"')}${zone('tenue', 'Tenue : conseils', P.tenue, 'Laissez le titre et les conseils vides pour ne pas montrer la tenue.')}${TENUES[c.slug]?.titre ? '<button type="button" class="btn petit" data-tenue-proposee="1">Reprendre le texte proposé</button>' : ''}` : `${champ('tenueTitre', 'Tenue : titre', P.tenueTitre || TENUES[c.slug]?.titre, 'Le titre au-dessus des conseils', 'maxlength="60"')}${zone('tenue', 'Tenue : conseils', P.tenue || TENUES[c.slug]?.texte, 'Modifiez le texte directement, puis « Enregistrer ».')}`}
          ${couleursTenue(c.slug, P)}
          ${champ('reponse', 'Répondre avant le', P.reponse, 'Par défaut : un mois avant', 'type="date"')}${zone('merci', 'Mot de la fin', P.merci, 'En bas du faire-part')}</fieldset>
        <p class="app-note">Le programme reprend vos cérémonies et les moments « invités » du déroulé. <button type="button" class="lien-btn" data-onglet="ceremonies">Modifier le programme</button></p>
        <div class="garder"><button class="btn">Enregistrer</button><p class="ok-msg" id="m-perso"></p></div></form>
      <div class="fp-perso-apercu"><div class="telephone"><iframe src="../${esc(c.slug)}/faire-part.html?e=${E}&ouvert&v=${encodeURIComponent(JSON.stringify({ ...P, photoInvitation: SCENES_3D.includes(c.slug) ? '' : P.photoInvitation, photoInvitationPos: 0, photoInvitationStyle: 0 }).length + (evt.titre || '') + evt.date + evt.lieu)}" title="Aperçu"></iframe></div>
        <div class="puces" style="justify-content:center;margin-top:10px"><button class="btn petit voir" data-apercu="fp">Voir en grand</button><button class="btn petit clair" data-apercu="site">Voir le site</button></div></div></div>`;
  },

  // ── Invités : ajout, import, liste ─────────────────────────────────────────
  invites() {
    const C = evt.ceremonies || [];
    const repondu = invites.filter(i => i.reponduLe).length, viennent = invites.filter(i => Object.values(i.reponses || {}).includes('oui')).reduce((t, i) => t + 1 + (i.accompagnants || 0), 0);
    const etat = i => { const r = C.filter(c => i.ceremonies?.includes(c.cle)).map(c => i.reponses?.[c.cle]), n = 1 + (i.accompagnants || 0); return r.includes('oui') ? `<span class="etat oui">${n > 1 ? `Viennent à ${n}` : 'Vient'}</span>` : i.reponduLe ? '<span class="etat non">Ne vient pas</span>' : i.envoi ? '<span class="etat">En attente</span>' : '<span class="etat">À inviter</span>'; };
    return `${reponsesCartes()}${invites.length ? `<div class="compte-invites"><div><b>${invites.length}</b><span>${invites.length > 1 ? 'invitations' : 'invitation'}</span></div><div><b>${repondu}</b><span>${repondu > 1 ? 'ont répondu' : 'a répondu'}</span></div><div><b>${viennent}</b><span>${viennent > 1 ? 'personnes viennent' : 'personne vient'}</span></div></div>` : ''}
      <div class="actions-page"><button type="button" class="btn" data-ouvrir="d-invite">Ajouter un invité</button><button type="button" class="btn clair" data-ouvrir="d-import">Importer une liste</button>${invites.length ? '<button type="button" class="btn clair" data-onglet="envois">Envoyer et relancer</button>' : ''}</div>
      <details class="replie app-carte" id="d-invite" data-cle="d-invite" ${invitesLus && !invites.length ? 'open' : ''}><summary><h2 style="display:inline">Ajouter un invité</h2></summary><form id="f-invite" style="margin-top:14px">
      <div class="app-grille" style="margin-bottom:10px"><label>Nom<input name="nom" required maxlength="80"></label><label>Téléphone<input name="tel" type="tel" placeholder="06 12 34 56 78"></label>
        <label>E-mail<input name="email" type="email"></label><label>Groupe<input name="groupe" maxlength="60" placeholder="Famille de Naïka" list="groupes"></label><label>Accompagnants autorisés<input name="max" type="number" min="0" max="10" value="0"></label></div>
      <datalist id="groupes">${[...new Set(invites.map(i => i.groupe).filter(Boolean))].map(g => `<option value="${esc(g)}">`).join('')}</datalist>
      ${C.length > 1 ? `<div class="coches">${a('ceremonies') ? C.map(c => `<label><input type="checkbox" name="c_${esc(c.cle)}" checked>${esc(c.nom)}</label>`).join('') : '<span class="app-note">Invité à toutes les cérémonies. Avec l\'option « Invitations par cérémonie », vous choisissez pour chacun.</span>'}</div>` : ''}
      ${(evt.design?.langues || []).length > 1 ? `<label style="max-width:320px;margin-bottom:10px">Langue de l'invité<select name="langue"><option value="">Langue par défaut (${esc(LANGUES[evt.design.langueDefaut || 'fr'])})</option>${evt.design.langues.map(l => `<option value="${l}">${esc(LANGUES[l])}</option>`).join('')}</select></label>` : ''}
      <button class="btn">Ajouter</button></form></details>
    <details class="replie app-carte" id="d-import" data-cle="d-import" ${apercuImport || msgImport ? 'open' : ''}><summary><h2 style="display:inline">Importer une liste</h2></summary>
      <p class="app-note" style="margin:10px 0">Collez les colonnes depuis Excel ou Google Sheets, ou choisissez un fichier .csv. Colonnes reconnues : nom, prénom, téléphone, e-mail, accompagnants, groupe, cérémonies. Sans en-tête : le nom d'abord.</p>
      <form id="f-import"><textarea name="texte" rows="6" placeholder="Nom;Téléphone;E-mail;Accompagnants;Groupe&#10;Rosa Joseph;06 12 34 56 78;rosa@exemple.fr;1;Famille de Naïka"></textarea>
        <div class="puces" style="margin-top:10px"><label class="btn petit clair" style="cursor:pointer">Choisir un fichier<input type="file" accept=".csv,.txt,text/csv" id="i-csv" hidden></label><button class="btn petit">Prévisualiser</button></div></form>
      ${apercuImport ? `<div style="margin-top:14px"><p><b>${apercuImport.length}</b> invité${apercuImport.length > 1 ? 's' : ''} reconnu${apercuImport.length > 1 ? 's' : ''}${apercuImport.length > 8 ? ' (8 premiers ci-dessous)' : ''} :</p>
        <table class="app-table"><thead><tr><th>Nom</th><th>Téléphone</th><th>E-mail</th><th>Accomp.</th><th>Groupe</th></tr></thead><tbody>${apercuImport.slice(0, 8).map(i => `<tr><td>${esc(i.nom)}</td><td>${esc(i.tel)}</td><td>${esc(i.email)}</td><td>${i.max}</td><td>${esc(i.groupe)}</td></tr>`).join('')}</tbody></table>
        <div class="puces" style="margin-top:12px"><button class="btn petit" data-importer="1">Importer ces ${apercuImport.length} invités</button><button class="btn petit clair" data-annuler-import="1">Annuler</button></div></div>` : ''}<p class="${msgImport.startsWith('Aucun') ? 'app-erreur' : 'ok-msg'}" id="m-import">${esc(msgImport)}</p></details>
    ${invites.length ? `<div class="app-carte"><div class="barre-outils"><input id="recherche" type="search" placeholder="Rechercher un invité, un groupe…" aria-label="Rechercher" value="${esc(recherche)}"><button type="button" class="lien-btn" data-export="invites">Télécharger pour Excel</button></div>
      ${invites.map(i => `<details class="inv" data-cle="inv-${i.id}" data-texte="${esc([i.nom, i.groupe, i.email, i.tel, i.tableNom, demandeAide(i) && 'besoin d’aide besoin d\'aide'].join(' ').toLowerCase())}"><summary><span class="init">${esc(i.nom.split(/\s+/).map(x => x[0]).slice(0, 2).join('').toUpperCase())}</span><span><b>${esc(i.nom)}</b><small>${esc([i.groupe, i.tableNom, i.regime].filter(Boolean).join(' · '))}</small>${demandeAide(i) ? '<small class="besoin-aide">Besoin d’aide</small>' : ''}</span>${etat(i)}</summary>
        <div class="suite-inv">${C.length > 1 ? `<p>${C.filter(c => i.ceremonies?.includes(c.cle)).map(c => `${esc(c.nom)} : ${rep(i, c)}`).join(' &nbsp; ')}</p>` : ''}
          ${i.tel || i.email ? `<p>${esc([i.tel, i.email].filter(Boolean).join(' · '))}</p>` : ''}<p>Accompagnants : ${i.accompagnants ?? 0} sur ${i.max} possible${i.max > 1 ? 's' : ''}</p>${i.message ? `<p>« ${esc(i.message)} »</p>` : ''}
          ${arriveeDe(i) ? `<p>${esc(arriveeDe(i))}</p>` : ''}
          ${a('qr') && i.entree ? `<p class="ok">Entrée validée à ${heure(i.entree.toDate())}</p>` : ''}
          ${(evt.design?.langues || []).length > 1 ? `<label>Langue<select data-maj="invites/${i.id}/langue">${['', ...evt.design.langues].map(l => `<option value="${l}" ${(i.langue || '') === l ? 'selected' : ''}>${l ? esc(LANGUES[l]) : 'Langue par défaut'}</option>`).join('')}</select></label>` : ''}
          <div class="puces"><button type="button" class="btn petit clair" data-copier="${i.id}">Copier son lien</button><button type="button" class="btn petit clair" data-suppr-invite="${i.id}">Retirer de la liste</button></div></div></details>`).join('')}</div>` : ''}<p class="ok-msg" id="m-copie"></p>`;
  },

  // ── Envois et relances : un message personnel par invité, WhatsApp, SMS ou e-mail ──
  envois() {
    const m = { ...MESSAGES, ...outils.messages }, relance = filtreEnvoi === 'relance';
    const liste = invites.filter(i => filtreEnvoi === 'aenvoyer' ? !i.envoi : relance ? i.envoi && !i.reponduLe : true);
    const suivant = liste.find(i => i.tel);
    const etat = i => i.reponduLe ? '<span class="ok">A répondu</span>' : i.relance ? `Relancé ${i.relance.n > 1 ? i.relance.n + ' fois, ' : ''}le ${dateTs(i.relance.le)}` : i.envoi ? `Envoyé le ${dateTs(i.envoi.le)} (${esc(i.envoi.canal)})` : '<span class="attente">À envoyer</span>';
    const lienStd = new URL(`fp.html?e=${encodeURIComponent(E)}&f=std`, location.href).href;
    const offert = evt.formule === 'essai' ? `<div class="app-carte" style="border-left:4px solid var(--accent, #A8834A)"><h2>Votre save-the-date en 3D est offert</h2>
        <p class="app-note" style="margin-bottom:12px">Un seul lien pour toute la famille. Une petite mention « créé avec Maison Vivat » reste en bas tant que vous n’avez pas choisi de formule.</p><div class="actions-page">
        <a class="btn" href="${esc(lienStd)}" target="_blank" rel="noopener">Voir mon save-the-date</a><button class="btn clair" data-copier-std="1" data-whatsapp="1">Envoyer sur WhatsApp</button><button class="btn clair" data-copier-std="1">Copier le lien</button></div><p class="ok-msg" id="m-std"></p></div>` : '';
    return `${offert}<div class="app-carte"><h2>Envoyer les invitations</h2>
        <p class="app-note">Chaque invité reçoit son lien personnel, avec son prénom. Le message part de votre téléphone ou de votre messagerie : vos proches reconnaissent votre numéro, et rien ne finit en indésirable. Chaque envoi est noté ici, pour savoir qui relancer.</p>
        <div class="app-onglets">${Object.entries({ aenvoyer: `À envoyer (${invites.filter(i => !i.envoi).length})`, relance: `Sans réponse (${invites.filter(i => i.envoi && !i.reponduLe).length})`, tous: `Tous (${invites.length})` }).map(([k, v]) => `<button data-filtre-envoi="${k}" class="${k === filtreEnvoi ? 'actif' : ''}">${v}</button>`).join('')}</div>
        ${suivant ? `<div class="envoi-guide"><div><span class="etq">Envoi guidé</span><p>Suivant : <b>${esc(suivant.nom)}</b> · ${liste.filter(i => i.tel).length} avec un numéro</p></div><a class="btn" target="_blank" rel="noopener" data-envoi="${suivant.id}" data-canal="WhatsApp" href="${lienEnvoi(suivant, 'WhatsApp', relance)}">${relance ? 'Relancer' : 'Envoyer'} sur WhatsApp</a></div>` : liste.length ? '' : `<p class="app-note">${relance ? 'Tous les invités relancés ont répondu.' : 'Toutes les invitations sont parties.'}</p>`}
      </div>
      <div class="app-carte table-defile"><table class="app-table"><thead><tr><th>Invité</th><th>État</th><th>Envoyer ${relance ? 'une relance' : 'l\'invitation'}</th></tr></thead><tbody>
        ${liste.map(i => `<tr><td><b>${esc(i.nom)}</b>${(evt.design?.langues || []).length > 1 ? ` <span class="app-note">· ${esc(LANGUES[langueInvite(i)])}</span>` : ''}<br><span class="app-note">${esc([i.tel, i.email].filter(Boolean).join(' · ') || 'ni téléphone ni e-mail')}</span></td><td>${etat(i)}</td>
          <td style="white-space:nowrap">${['WhatsApp', 'SMS', 'E-mail'].filter(c => c !== 'SMS' || i.tel).filter(c => c !== 'E-mail' || i.email).map(c => `<a class="btn petit clair" target="_blank" rel="noopener" data-envoi="${i.id}" data-canal="${c}" href="${lienEnvoi(i, c, relance)}">${c}</a>`).join(' ')}
            <button class="btn petit clair" data-copier-message="${i.id}">Copier le message</button></td></tr>`).join('')}
      </tbody></table><p class="ok-msg" id="m-copie"></p></div>
      <details class="app-carte" data-cle="messages"><summary><h2 style="display:inline">Modifier les messages</h2></summary><form id="f-messages" style="margin-top:14px"><p class="app-note" style="margin-bottom:10px">Repères remplacés pour chacun : {prenom}, {titre}, {date}, {lien}.</p>
        <div class="app-grille"><label>Invitation${(evt.design?.langues || []).length > 1 ? ' (français)' : ''}<textarea name="invitation" rows="8">${esc(m.invitation)}</textarea></label><label>Relance${(evt.design?.langues || []).length > 1 ? ' (français)' : ''}<textarea name="relance" rows="8">${esc(m.relance)}</textarea></label></div>
        ${(evt.design?.langues || []).filter(l => l !== 'fr').map(l => `<details style="margin-top:10px"><summary>${esc(LANGUES[l])} : les invités qui reçoivent dans cette langue</summary>
          <div class="app-grille" style="margin-top:8px"><label>Invitation<textarea name="invitation@${l}" rows="8">${esc(outils.messages?.[`invitation@${l}`] || MESSAGES_LANGUES[l]?.invitation || '')}</textarea></label><label>Relance<textarea name="relance@${l}" rows="8">${esc(outils.messages?.[`relance@${l}`] || MESSAGES_LANGUES[l]?.relance || '')}</textarea></label></div></details>`).join('')}
        <button class="btn" style="margin-top:10px">Enregistrer les messages</button><p class="ok-msg" id="m-messages"></p></form></details>`;
  },

  // ── Plan de table : glisser-déposer, ou choisir la table dans la liste ─────
  table() {
    const attendus = invites.filter(i => !declineTout(i)), sans = attendus.filter(i => !i.table || !tables.some(t => t.id === i.table));
    const total = attendus.reduce((s, i) => s + personnes(i), 0), places = tables.reduce((s, t) => s + (+t.places || 0), 0);
    const options = i => `<select data-placer="${i.id}" aria-label="Table de ${esc(i.nom)}"><option value="">Sans table</option>${tables.map(t => `<option value="${t.id}" ${i.table === t.id ? 'selected' : ''}>${esc(t.nom)}</option>`).join('')}</select>`;
    const liens = outils.placement?.liens || [], fautes = infractions(attendus, tables, liens), fautesDe = id => fautes.filter(f => f.tables.includes(id));
    const choixInvite = n => `<select name="${n}" required><option value="">Choisir…</option>${attendus.map(i => `<option value="${i.id}">${esc(i.nom)}</option>`).join('')}</select>`;
    const nom = id => invites.find(i => i.id === id)?.nom || '…';
    const puce = i => `<div class="convive" draggable="true" data-glisser="${i.id}"><span><b>${esc(i.nom)}</b>${personnes(i) > 1 ? ` +${personnes(i) - 1}` : ''}${i.groupe ? `<small>${esc(i.groupe)}</small>` : ''}${i.regime ? `<small>${esc(i.regime)}</small>` : ''}</span>${options(i)}</div>`;
    return `<div class="app-carte"><div class="barre-outils" style="justify-content:space-between"><p class="app-note">${total} personnes attendues · ${places} places sur ${tables.length} tables · ${sans.reduce((s, i) => s + personnes(i), 0)} sans table. Les invités qui ont décliné n'apparaissent pas.</p>
        <label class="coche"><input type="checkbox" data-tables-visibles ${evt.tablesVisibles ? 'checked' : ''}> Chaque invité voit sa table sur son invitation</label></div>
        <form id="f-table" class="form-ligne" style="grid-template-columns:2fr 1fr auto auto"><label>Nom de la table<input name="nom" required maxlength="40" placeholder="Baobab, Table 1, Famille…"></label><label>Places<input name="places" type="number" min="1" max="40" value="10"></label><button class="btn">Ajouter</button>${tables.length ? '' : '<button class="btn clair" type="button" data-tables-type="1">Créer 10 tables de 10</button>'}</form></div>
      <details class="app-carte" data-cle="quiavecqui" ${liens.length || msgPlacement ? 'open' : ''}><summary><h2 style="display:inline">Qui avec qui, placement automatique</h2></summary>
        <p class="app-note" style="margin-bottom:12px">Indiquez qui doit être ensemble, qui doit être à des tables séparées, et qui doit être éloigné dans la salle (au moins ${DISTANCE} tables d'écart, dans l'ordre des tables). Les invités d'un même groupe sont rapprochés d'eux-mêmes.</p>
        <form id="f-lien" class="form-ligne" style="grid-template-columns:2fr 1.4fr 2fr auto"><label>Invité${choixInvite('a')}</label><label>Doit être<select name="type">${Object.entries(LIENS).map(([k, v]) => `<option value="${k}">${v.toLowerCase()}</option>`).join('')}</select></label><label>de, avec${choixInvite('b')}</label><button class="btn">Ajouter</button></form>
        ${liens.length ? `<div style="margin-top:12px">${liens.map((l, k) => `<div class="ligne-conseil"><span><b>${esc(nom(l.a))}</b> · ${esc(LIENS[l.type].toLowerCase())} · <b>${esc(nom(l.b))}</b></span><button class="icone" data-suppr-lien="${k}" title="Retirer">✕</button></div>`).join('')}</div>` : ''}
        ${fautes.length ? `<div class="alertes">${fautes.map(f => `<p>⚠ ${esc(f.texte)}</p>`).join('')}</div>` : liens.length && attendus.some(i => i.table) ? '<p class="ok-msg" style="margin-top:10px">Toutes les contraintes sont respectées.</p>' : ''}
        <div class="puces" style="margin-top:14px"><button class="btn petit" data-proposer="garder" ${tables.length ? '' : 'disabled'}>Placer les invités sans table</button><button class="btn petit clair" data-proposer="tout" ${tables.length ? '' : 'disabled'}>Tout replacer</button>${avantPlacement ? '<button class="btn petit clair" data-annuler-placement="1">Annuler le placement</button>' : ''}</div>
        ${msgPlacement ? `<p class="${msgPlacement.startsWith('⚠') ? 'app-erreur' : 'ok-msg'}" style="margin-top:10px">${esc(msgPlacement)}</p>` : ''}</details>
      <div class="plan">
        <div class="table-plan sans" data-deposer=""><div class="table-tete"><h3>Sans table</h3><span>${sans.reduce((s, i) => s + personnes(i), 0)}</span></div>${sans.map(puce).join('') || '<p class="app-note">Tout le monde est placé.</p>'}</div>
        ${tables.map(t => { const ici = attendus.filter(i => i.table === t.id), n = ici.reduce((s, i) => s + personnes(i), 0), f = fautesDe(t.id); return `<div class="table-plan${f.length ? ' alerte' : ''}" data-deposer="${t.id}">
          <div class="table-tete"><input class="nom-table" data-renommer-table="${t.id}" value="${esc(t.nom)}" aria-label="Nom de la table"><span class="${n > t.places ? 'non' : ''}">${n}/<input type="number" min="1" max="40" data-maj="tables/${t.id}/places" value="${+t.places || 0}" aria-label="Places"></span><button class="icone" data-suppr-table="${t.id}" title="Supprimer la table">✕</button></div>
          ${f.map(x => `<p class="alerte-table">⚠ ${esc(x.texte)}</p>`).join('')}${ici.map(puce).join('') || '<p class="app-note">Déposez des invités ici.</p>'}</div>`; }).join('')}
      </div>
      <div class="puces"><button class="btn petit clair" onclick="print()">Imprimer le plan</button><button type="button" class="lien-btn" data-export="plan">Télécharger pour Excel</button></div>`;
  },

  // ── Cérémonies et déroulé du jour J ────────────────────────────────────────
  ceremonies() {
    const C = evt.ceremonies || [], D = outils.deroule?.items || [];
    // chaque cérémonie se modifie sur place : nom, date et heure, lieu (la première reste celle du faire-part)
    return `<div class="app-carte"><h2>${C.length > 1 ? 'Vos cérémonies' : 'Votre cérémonie'}</h2><p class="app-note" style="margin-bottom:6px">Modifiez le nom, la date ou le lieu directement : l'enregistrement est automatique.${C.length > 1 ? ' La première est celle de votre faire-part.' : ''}</p>
      ${C.map((c, k) => `<div class="ceremonie modifiable"><div class="app-grille"><label>Nom<input data-cer="${k}:nom" value="${esc(c.nom)}" required maxlength="80"></label><label>Date et heure<input type="datetime-local" data-cer="${k}:date" value="${esc(c.date || '')}" required></label><label>Lieu<input data-cer="${k}:lieu" value="${esc(c.lieu || '')}" maxlength="160"></label></div>${C.length > 1 ? `<button class="btn petit clair" data-suppr-cer="${k}">Retirer</button>` : ''}</div>${C.length > 1 ? detailsCeremonie(c, k) : ''}`).join('')}</div>
      <form class="app-carte" id="f-cer"><h2>Ajouter une cérémonie</h2><p class="app-note" style="margin-bottom:12px">Coutumier ou dot, mairie, église, soirée : chaque invité sera invité aux cérémonies que vous choisissez.</p>
        <div class="app-grille"><label>Nom<input name="nom" required placeholder="Cérémonie coutumière"></label><label>Date et heure<input name="date" type="datetime-local" required></label><label>Lieu<input name="lieu" required></label></div>
        <button class="btn">Ajouter</button></form>
      ${C.map((c, n) => { const lignes = D.map((d, k) => [d, k]).filter(([d]) => cerDe(d) === c.cle);
        return `<div class="app-carte table-defile"><h2>${C.length > 1 ? `Déroulé · ${esc(c.nom)}` : 'Déroulé du jour J'}</h2><p class="app-note" style="margin-bottom:12px">${c.date ? `${esc(majuscule(dateLongue(c.date)))}${c.lieu ? ' · ' + esc(c.lieu) : ''}. ` : ''}${n ? '' : `Heure par heure, avec qui s'en occupe : la feuille de route des témoins et des prestataires. ${a('deroule') ? 'Les moments cochés « invités » s\'affichent sur le téléphone des invités de cette cérémonie.' : 'Avec l\'option « Déroulé en direct », les moments choisis s\'affichent aussi chez les invités.'}`}</p>
        ${lignes.length ? `<table class="app-table"><thead><tr><th>Heure</th><th>Moment</th><th>Lieu</th><th>Qui s'en occupe</th>${C.length > 1 ? '<th>Cérémonie</th>' : ''}<th>Invités</th><th></th></tr></thead><tbody>
        ${lignes.map(([d, k]) => `<tr><td><input type="time" data-deroule="${k}:heure" value="${esc(d.heure)}"></td><td><input data-deroule="${k}:titre" value="${esc(d.titre)}"></td><td><input data-deroule="${k}:lieu" value="${esc(d.lieu)}"></td><td><input data-deroule="${k}:qui" value="${esc(d.qui)}"></td>
          ${C.length > 1 ? `<td><select data-deroule="${k}:cer" aria-label="Déplacer vers une autre cérémonie">${C.map(x => `<option value="${esc(x.cle)}" ${x.cle === c.cle ? 'selected' : ''}>${esc(x.nom)}</option>`).join('')}</select></td>` : ''}
          <td><input type="checkbox" data-deroule="${k}:public" ${d.public ? 'checked' : ''}></td><td><button class="icone" data-suppr-deroule="${k}">✕</button></td></tr>`).join('')}</tbody></table>` : '<p class="app-note">Aucun moment pour l\'instant.</p>'}
        <form id="f-deroule-${n}" data-cer="${esc(c.cle)}" class="form-ligne" style="grid-template-columns:110px 2fr 1fr 1fr auto;margin-top:12px"><label>Heure<input name="heure" type="time" required></label><label>Moment<input name="titre" required placeholder="${n ? 'Arrivée des familles' : 'Entrée des mariés'}"></label><label>Lieu<input name="lieu"></label><label>Qui<input name="qui" placeholder="DJ, témoin…"></label><button class="btn">Ajouter</button></form>
        ${lignes.length || n ? '' : `<button class="btn petit clair" data-deroule-type="${esc(c.cle)}" style="margin-top:10px">Partir d'un déroulé type</button>`}</div>`; }).join('')}`;
  },

  // ── Budget ─────────────────────────────────────────────────────────────────
  budget() {
    const prevu = budget.reduce((s, b) => s + (+b.prevu || 0), 0), paye = budget.reduce((s, b) => s + (+b.paye || 0), 0), cible = +outils.reglages?.budgetCible || 0;
    const parPoste = POSTES.map(p => [p, budget.filter(b => b.poste === p)]).filter(([, l]) => l.length);
    const aVenir = budget.filter(b => b.echeance && (+b.prevu || 0) > (+b.paye || 0)).sort((x, y) => x.echeance.localeCompare(y.echeance)).slice(0, 5);
    return `<div class="app-grille">
        <div class="app-stat"><label>Budget total<input type="number" min="0" step="100" data-maj="outils/reglages/budgetCible" value="${cible || ''}" placeholder="25000"></label></div>
        <div class="app-stat"><b>${euros(prevu)}</b><span>Prévu${cible ? ` · ${prevu > cible ? `<span class="non">${euros(prevu - cible)} au-dessus</span>` : `${euros(cible - prevu)} de marge`}` : ''}</span>${barre(prevu, cible, cible && prevu > cible)}</div>
        <div class="app-stat"><b>${euros(paye)}</b><span>Payé</span>${barre(paye, prevu)}</div>
        <div class="app-stat"><b>${euros(prevu - paye)}</b><span>Reste à payer</span></div></div>
      ${aVenir.length ? `<div class="app-carte"><h2>Prochaines échéances</h2>${aVenir.map(b => `<div class="ligne-conseil"><span>${esc(date(b.echeance))} · ${esc(b.libelle)}</span><b>${euros((+b.prevu || 0) - (+b.paye || 0))}</b></div>`).join('')}</div>` : ''}
      <div class="app-carte table-defile"><table class="app-table"><thead><tr><th>Poste</th><th>Dépense</th><th>Prévu</th><th>Payé</th><th>Échéance du solde</th><th></th></tr></thead><tbody>
        ${parPoste.map(([p, l]) => `<tr class="sous-total"><td colspan="2"><b>${esc(p)}</b></td><td><b>${euros(l.reduce((s, b) => s + (+b.prevu || 0), 0))}</b></td><td><b>${euros(l.reduce((s, b) => s + (+b.paye || 0), 0))}</b></td><td colspan="2"></td></tr>
          ${l.map(b => `<tr><td><select data-maj="budget/${b.id}/poste">${POSTES.map(x => `<option ${x === b.poste ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></td><td>${champ(`budget/${b.id}/libelle`, b.libelle)}</td>
            <td>${champ(`budget/${b.id}/prevu`, b.prevu, 'type="number" min="0" step="10"')}</td><td>${champ(`budget/${b.id}/paye`, b.paye, 'type="number" min="0" step="10"')}</td><td>${champ(`budget/${b.id}/echeance`, b.echeance, 'type="date"')}</td><td><button class="icone" data-suppr="budget/${b.id}">✕</button></td></tr>`).join('')}`).join('')}
      </tbody></table>${budget.length ? '' : '<p class="app-note">Aucune dépense pour l\'instant.</p>'}
        <form id="f-budget" class="form-ligne" style="grid-template-columns:1.4fr 2fr 1fr auto;margin-top:14px"><label>Poste<select name="poste">${POSTES.map(x => `<option>${esc(x)}</option>`).join('')}</select></label><label>Dépense<input name="libelle" required placeholder="Acompte traiteur"></label><label>Prévu<input name="prevu" type="number" min="0" step="10"></label><button class="btn">Ajouter</button></form>
        <div class="puces" style="margin-top:12px">${budget.length ? '' : '<button class="btn petit clair" data-budget-type="1">Créer les postes habituels</button>'}<button class="btn petit clair" data-export="budget">Exporter (Excel)</button></div></div>`;
  },

  // ── Prestataires : contacts, devis, réservations, acomptes ─────────────────
  prestataires() {
    const reserves = prestataires.filter(p => p.statut === 'reserve');
    return `<div class="app-grille"><div class="app-stat"><b>${reserves.length}/${prestataires.length}</b><span>Réservés</span></div><div class="app-stat"><b>${euros(reserves.reduce((s, p) => s + (+p.montant || 0), 0))}</b><span>Engagés</span></div>
        <div class="app-stat"><b>${euros(reserves.reduce((s, p) => s + (+p.montant || 0) - (+p.verse || 0), 0))}</b><span>Reste à verser</span></div></div>
      <form class="app-carte" id="f-presta"><h2>Ajouter un prestataire</h2><div class="app-grille"><label>Métier<select name="metier">${METIERS.map(m => `<option>${esc(m)}</option>`).join('')}</select></label><label>Nom<input name="nom" required maxlength="80"></label>
        <label>Téléphone<input name="tel" type="tel"></label><label>E-mail<input name="email" type="email"></label><label>Montant du devis<input name="montant" type="number" min="0" step="10"></label></div><button class="btn">Ajouter</button></form>
      <div class="prestas">${prestataires.map(p => `<div class="app-carte presta ${esc(p.statut)}"><div class="table-tete"><div><span class="etq">${esc(p.metier)}</span><h3>${esc(p.nom)}</h3></div><button class="icone" data-suppr="prestataires/${p.id}">✕</button></div>
        <div class="app-grille"><label>Statut<select data-maj="prestataires/${p.id}/statut">${Object.entries(STATUTS).map(([k, v]) => `<option value="${k}" ${k === p.statut ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
          <label>Montant${champ(`prestataires/${p.id}/montant`, p.montant, 'type="number" min="0" step="10"')}</label><label>Déjà versé${champ(`prestataires/${p.id}/verse`, p.verse, 'type="number" min="0" step="10"')}</label></div>
        <label>Notes (horaires, contact le jour J, ce qui est compris)<textarea data-maj="prestataires/${p.id}/notes" rows="2">${esc(p.notes || '')}</textarea></label>
        <div class="puces" style="margin-top:10px">${p.tel ? `<a class="btn petit clair" href="tel:${esc(telephone(p.tel))}">${esc(p.tel)}</a><a class="btn petit clair" target="_blank" rel="noopener" href="https://wa.me/${esc(telephone(p.tel).replace('+', ''))}">WhatsApp</a>` : ''}${p.email ? `<a class="btn petit clair" href="mailto:${esc(p.email)}">${esc(p.email)}</a>` : ''}${p.statut === 'reserve' && !budget.some(b => b.presta === p.id) ? `<button class="btn petit clair" data-presta-budget="${p.id}">Ajouter au budget</button>` : ''}</div></div>`).join('') || '<p class="app-note">Notez ici vos pistes, devis et réservations.</p>'}</div>
      <p style="margin-top:8px"><button type="button" class="lien-btn" data-export="prestataires">Télécharger pour Excel</button></p>`;
  },

  // ── Planning ───────────────────────────────────────────────────────────────
  planning() {
    const auj = aujourdhui(), mois = new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10), faites = taches.filter(t => t.fait);
    const groupes = [['En retard', taches.filter(t => !t.fait && t.echeance && t.echeance < auj)], ['Dans les 30 jours', taches.filter(t => !t.fait && (!t.echeance || (t.echeance >= auj && t.echeance <= mois)))],
      ['Plus tard', taches.filter(t => !t.fait && t.echeance > mois)], ['Faites', faites]].filter(([, l]) => l.length);
    return `<div class="app-carte"><div class="barre-outils" style="justify-content:space-between"><p><b>${faites.length}</b> tâche${faites.length > 1 ? 's' : ''} faite${faites.length > 1 ? 's' : ''} sur ${taches.length}</p>${taches.length ? '' : '<button class="btn petit" data-planning-type="1">Créer le planning type</button>'}</div>${barre(faites.length, taches.length)}
        <form id="f-tache" class="form-ligne" style="grid-template-columns:2fr 1fr auto;margin-top:14px"><label>Nouvelle tâche<input name="titre" required maxlength="120"></label><label>Pour le<input name="echeance" type="date"></label><button class="btn">Ajouter</button></form></div>
      ${groupes.map(([g, l]) => `<div class="app-carte"><h2>${g}</h2>${l.map(ligneTache).join('')}</div>`).join('')}
      <p style="margin-top:8px"><button type="button" class="lien-btn" data-export="planning">Télécharger pour Excel</button></p>`;
  },

  blocsSouvenirs() {
    // Film souvenir (option montage) : monté à la main par Maison Vivat, à partir du direct, ou des photos avec un effet de profondeur
    const film = a('montage') ? `<div class="app-carte" style="border-left:4px solid var(--accent, #A8834A)"><h2>Votre film souvenir</h2>
        <p class="app-note">${evt.film?.url ? 'Votre film est prêt : regardez-le ici et téléchargez-le pour le garder. ' : ''}Un film de 5 minutes, livré ici sous 15 jours après le mariage. ${a('direct') ? 'Nous le montons avec les plus beaux plans filmés par vos proches pendant le direct, mis en musique.' : 'Nous le montons avec vos photos et celles de vos invités : chacune prend vie, avec un effet de profondeur.'} Ajoutez dans l'album les photos que vous tenez à y voir, et dites-nous votre musique préférée en répondant à notre courriel.</p>
        ${evt.film?.url ? `<video src="${esc(evt.film.url)}" controls playsinline preload="metadata" style="width:100%;max-height:70vh;margin-top:14px;background:#000;border-radius:8px"></video>
        <div class="puces" style="margin-top:10px"><a class="btn petit" href="${esc(evt.film.url)}" download="${esc((evt.titre || 'film').replace(/[^\p{L}\d]+/gu, '-'))}-film-souvenir.mp4">Télécharger le film</a></div>` : ''}</div>` : '';
    // Durée en ligne : 12 mois après la date, plus une année par option « conservation » (même calcul que la suppression automatique)
    const fin = new Date(evt.date); fin.setMonth(fin.getMonth() + 12 * (1 + (evt.conservationAnnees || 0)));
    const duree = evt.date ? `<div class="app-carte"><h2>Combien de temps vos souvenirs restent en ligne</h2>
        <p class="app-note" style="margin-bottom:12px">Photos, album, livre d'or et vidéos restent en ligne jusqu'au <b>${esc(fin.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }))}</b>, puis ils sont supprimés. Nous vous prévenons par courriel un mois avant. Pensez à tout télécharger, ou gardez-les une année de plus.</p>
        <button class="btn petit clair" data-prolonger="1">Garder une année de plus (29 €)</button></div>` : '';
return { film: film || '<div class="app-carte"><p class="app-note">Avec l’option « Film souvenir », nous montons cinq minutes de votre journée, en musique. <button type="button" class="lien-btn" data-onglet="paiement">Voir les options</button></p></div>', duree,
      mur: `${a('murphoto') ? `<div class="app-carte" style="border-left:4px solid var(--accent, #A8834A)"><h2>Le mur photo sur grand écran</h2>
        <p class="app-note" style="margin-bottom:12px">Le jour J, branchez un ordinateur sur un écran ou un vidéoprojecteur, ouvrez le mur et passez-le en plein écran : les photos de vos invités défilent en grand, et chaque nouvelle photo apparaît aussitôt. Vos invités le voient aussi sur leur téléphone, depuis leur page.</p>
        <a class="btn" href="mur.html?e=${E}" target="_blank" rel="noopener">Ouvrir le mur photo</a>
        <h3 style="margin:22px 0 4px">Retouche automatique des photos</h3>
        <p class="app-note" style="margin-bottom:10px">Choisissez un style : toutes les photos de vos invités prennent ce style, celles déjà envoyées comme les suivantes, pour un mur harmonieux. Vous pouvez en changer à tout moment, même pendant la fête. Les photos trop petites sont agrandies. L'album en haute définition garde les originaux.</p>
        <div class="puces">${Object.entries(STYLES).map(([k, st]) => `<button type="button" class="btn petit ${(evt.perso?.retouche || 'naturel') === k ? '' : 'clair'}" data-retouche="${k}" title="${esc(st.note)}">${esc(st.nom)}</button>`).join('')}</div>
        <p class="app-note" style="margin-top:8px">${esc(STYLES[evt.perso?.retouche || 'naturel']?.note || '')}</p></div>` : ''}` || '',
      presences: `<div class="app-carte"><p class="app-note" style="margin-bottom:10px">${presences.length ? `${presences.length} photo${presences.length > 1 ? 's' : ''} de vos invités dans le cadre de votre faire-part. Touchez une photo pour la voir en grand. Leur présence est notée dans la liste des invités.` : 'Quand un invité répond « Je serai présent·e » depuis son lien personnel, il peut ajouter sa photo dans le cadre de votre faire-part : elle arrive ici.'}</p>
      <div class="galerie" style="grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:14px">${presences.map(p => `<figure><a href="${esc(p.url)}" target="_blank" rel="noopener" title="Voir en grand"><img src="${esc(p.url)}" alt="Photo de ${esc(p.auteur)}" loading="lazy" style="aspect-ratio:4/5"></a><figcaption>${esc(p.auteur)}<span class="puces" style="margin-top:4px"><a class="btn petit clair" href="${esc(p.url)}" target="_blank" rel="noopener" download>Télécharger</a><button class="btn petit clair" data-suppr-presence="${p.id}">Supprimer</button></span></figcaption></figure>`).join('')}</div></div>`,
      photos: `<div class="app-carte">${!photos.length ? '<p class="app-note">Dès la première photo prise par un invité, elle s’affiche ici.</p>' : a('murphoto') ? '<p class="app-note" style="margin-bottom:10px">« Masquer » retire la photo du mur et de la galerie des invités, réversible ; « Supprimer » l\'efface définitivement.</p>' : '<p class="app-note">Option « Mur photo » non activée.</p>'}
      <div class="galerie">${photos.map(p => `<figure class="${p.visible ? '' : 'masquee'}"><img class="retouchee" src="${esc(p.url)}" alt="" loading="lazy"><figcaption>${esc(p.auteur)}${p.visible ? '' : ' · masquée'}<span class="puces" style="margin-top:4px"><button class="btn petit clair" data-visible-photo="${p.id}">${p.visible ? 'Masquer' : 'Afficher'}</button><button class="btn petit clair" data-suppr-photo="${p.id}">Supprimer</button></span></figcaption></figure>`).join('')}</div></div>`,
      livredor: `<div class="app-carte">${livre.length ? '' : '<p class="app-note">Dès le premier mot laissé par un invité, il s’affiche ici.</p>'}${a('livredor') ? '' : a('livreaudio') ? '<p class="app-note">Vos invités laissent un mot ou un message vocal. La vidéo est comprise dans Prestige, ou s’ajoute en option.</p>' : '<p class="app-note">Option « Livre d\'or » non activée.</p>'}
      ${livre.map(m => `<div class="mot" style="${m.visible ? '' : 'opacity:.4'}">${m.media ? (m.media.type === 'video' ? `<video src="${esc(m.media.url)}" controls playsinline preload="metadata"></video>` : `<audio src="${esc(m.media.url)}" controls preload="metadata"></audio>`) : ''}${m.texte ? `<p>« ${esc(m.texte)} »</p>` : ''}<span>${esc(m.de)} · <a href="#" data-visible-mot="${m.id}">${m.visible ? 'masquer' : 'afficher'}</a> · <a href="#" data-suppr-mot="${m.id}">supprimer</a></span></div>`).join('')}</div>`,
      album: `${voirOption('album') ? `<div class="app-carte">${noteOption('album')}<p class="app-note" style="margin-bottom:12px">Les photos du photographe et celles que vos invités ajoutent en qualité originale. Vous pouvez tout télécharger d'un coup.</p>
        <div class="puces"><label class="btn petit" style="cursor:pointer">Ajouter les photos du photographe<input type="file" accept="image/*" multiple id="i-album-photographe" hidden></label>${album.length ? `<button class="btn petit clair" data-zip="1">Tout télécharger (${album.length} photos, .zip)</button>` : ''}</div><p class="ok-msg" id="m-album">${esc(msgOption)}</p>
        <div class="galerie" style="margin-top:12px">${album.map(p => `<figure class="${p.visible ? '' : 'masquee'}"><img src="${esc(p.apercu || p.url)}" alt="" loading="lazy"><figcaption>${esc(p.photographe ? 'Photographe' : p.auteur)}<span class="puces" style="margin-top:4px"><button class="btn petit clair" data-visible-album="${p.id}">${p.visible ? 'Masquer' : 'Afficher'}</button><button class="btn petit clair" data-suppr-album="${p.id}">Supprimer</button></span></figcaption></figure>`).join('')}</div></div>` : ''}` };
  },
  photos() { return this.blocsSouvenirs().photos; }, livredor() { return this.blocsSouvenirs().livredor; }, presences() { return this.blocsSouvenirs().presences; }, album() { return this.blocsSouvenirs().album || noteOption('album'); },
  mur() { return this.blocsSouvenirs().mur || `<div class="app-carte"><p class="app-note">Avec l’option « Mur photo », les photos de vos invités défilent sur grand écran pendant la fête. <button type="button" class="lien-btn" data-onglet="paiement">Voir les options</button></p></div>`; }, film() { return this.blocsSouvenirs().film; }, duree() { return this.blocsSouvenirs().duree; },

  // ── Jeux : quatre cartes (jeux-espace.js), dont le quiz et les pronostics ──
  jeux() { return jeuxE ? jeuxE.vue(() => this.quiz()) : ''; },
  secret() { chargerSecret(E, fonctions, rendre); return pageSecret(noteOption('jeux'), a('jeux')); },
  quiz() {
    const q = partage.quiz || {}, brouillon = outils.quiz || {}, Q = lireQuestions(brouillon.quiz ?? modeleQuiz()), P = lireQuestions((brouillon.pronos ?? modelePronos()).replace(/^(?!\*)/gm, '')).map(x => ({ ...x, bonne: undefined }));
    const scores = jeuxRep.map(r => ({ prenom: r.prenom, score: (q.questions || Q).filter((x, i) => r.quiz?.[i] === x.bonne).length })).sort((x, y) => y.score - x.score);
    return `<div class="app-carte"><h2>Le quiz et les pronostics</h2>${a('jeuxduo') ? '' : noteOption('jeux')}
        <p class="app-note" style="margin-bottom:12px">Un quiz sur vous (avec les bonnes réponses) et des pronostics (sans bonne réponse : l'heure du premier slow, le prénom du premier enfant…). Ouvrez les jeux quand vous voulez ; les invités répondent depuis leur page, puis vous révélez les réponses et le classement.</p>
        <p><b>État :</b> ${q.revele ? 'réponses révélées' : q.ouvert ? 'ouverts aux invités' : 'pas encore ouverts'} · ${jeuxRep.length} invité${jeuxRep.length > 1 ? 's ont' : ' a'} joué</p>
        <div class="puces" style="margin-top:12px">${!q.ouvert && !q.revele ? '<button class="btn petit" data-jeux="ouvrir">Ouvrir les jeux</button>' : ''}${q.ouvert && !q.revele ? '<button class="btn petit" data-jeux="reveler">Révéler les réponses et le classement</button><button class="btn petit clair" data-jeux="fermer">Fermer sans révéler</button>' : ''}${q.revele ? '<button class="btn petit clair" data-jeux="rouvrir">Rouvrir (efface la révélation)</button>' : ''}</div>
        <p class="ok-msg">${esc(msgOption)}</p></div>
      <form class="app-carte" id="f-jeux"><h2>Les questions</h2><p class="app-note" style="margin-bottom:10px">Une question par bloc (ligne vide entre deux) : la question, puis un choix par ligne ; mettez « * » devant la bonne réponse du quiz.</p>
        <div class="app-grille"><label>Quiz (${Q.length} questions)<textarea name="quiz" rows="14">${esc(brouillon.quiz ?? modeleQuiz())}</textarea></label><label>Pronostics (${P.length})<textarea name="pronos" rows="14">${esc(brouillon.pronos ?? modelePronos())}</textarea></label></div>
        <button class="btn">Enregistrer les questions</button>${q.ouvert ? '<p class="app-note" style="margin-top:8px">Les jeux sont ouverts : enregistrer met aussi à jour les questions vues par les invités.</p>' : ''}</form>
      ${scores.length ? `<div class="app-carte"><h2>Classement provisoire</h2><ol class="classement">${scores.slice(0, 15).map(x => `<li><span>${esc(x.prenom)}</span><b>${x.score} / ${(q.questions || Q).length}</b></li>`).join('')}</ol></div>` : ''}`;
  },

  // ── Tenues coordonnées : tissus, commandes, règlements ─────────────────────
  tenues() {
    const c = partage.tenues || { tissus: [], tailles: ['XS', 'S', 'M', 'L', 'XL', 'XXL'] }, prix = id => +(c.tissus.find(x => x.id === id)?.prix || 0);
    const cmd = invites.filter(i => i.tenue?.tissu), total = cmd.reduce((s, i) => s + prix(i.tenue.tissu) * (i.tenue.qte || 1), 0), encaisse = cmd.filter(i => i.tenue.paye).reduce((s, i) => s + prix(i.tenue.tissu) * (i.tenue.qte || 1), 0);
    return `<div class="app-grille"><div class="app-stat"><b>${cmd.length}</b><span>Commandes</span></div><div class="app-stat"><b>${euros(total)}</b><span>Commandé</span></div><div class="app-stat"><b>${euros(encaisse)}</b><span>Réglé</span></div><div class="app-stat"><b>${euros(total - encaisse)}</b><span>Reste à régler</span></div></div>
      <div class="app-carte"><h2>Les tissus</h2>${noteOption('tenues')}
        ${c.tissus.map((x, k) => `<div class="ligne-conseil"><span><i class="pastille" style="background:${esc(x.couleur)}"></i><b>${esc(x.nom)}</b> · ${euros(x.prix)} / ${esc(x.unite)}${x.description ? ` · ${esc(x.description)}` : ''} · ${cmd.filter(i => i.tenue.tissu === x.id).reduce((s, i) => s + (i.tenue.qte || 1), 0)} ${esc(x.unite)}(s) commandé(s)</span><button class="icone" data-suppr-tissu="${k}">✕</button></div>`).join('') || '<p class="app-note">Ajoutez le ou les tissus de la famille (aso ebi, pagne).</p>'}
        <form id="f-tissu" class="form-ligne" style="grid-template-columns:1.6fr 70px 1fr 1fr 1.6fr auto;margin-top:12px"><label>Tissu<input name="nom" required maxlength="60" placeholder="Pagne or, famille de la mariée"></label><label>Couleur<input name="couleur" type="color" value="#C9A04A"></label><label>Prix<input name="prix" type="number" min="0" step="0.5" required></label><label>Par<select name="unite"><option>pièce</option><option>yard</option><option>mètre</option><option>tenue</option></select></label><label>Précision<input name="description" maxlength="100" placeholder="6 yards, cousu ou non"></label><button class="btn">Ajouter</button></form></div>
      <form class="app-carte" id="f-tenues-reglages"><h2>Consignes aux invités</h2><div class="app-grille">
        <label>Tailles proposées (séparées par des virgules)<input name="tailles" value="${esc((c.tailles || []).join(', '))}"></label><label>Commander avant le<input name="dateLimite" type="date" value="${esc(c.dateLimite || '')}"></label></div>
        <label>Mot d'introduction<input name="consigne" maxlength="200" value="${esc(c.consigne || '')}" placeholder="Toute la famille porte le même pagne pour la dot."></label>
        <label>Comment régler<input name="paiement" maxlength="200" value="${esc(c.paiement || '')}" placeholder="Virement à Marie (IBAN sur demande) ou espèces à Tata Rose"></label>
        <button class="btn" style="margin-top:12px">Enregistrer</button></form>
      <div class="app-carte table-defile"><h2>Les commandes</h2><table class="app-table"><thead><tr><th>Invité</th><th>Tissu</th><th>Qté</th><th>Taille</th><th>Précisions</th><th>Montant</th><th>Réglé</th></tr></thead><tbody>
        ${cmd.map(i => `<tr><td>${esc(i.nom)}</td><td>${esc(c.tissus.find(x => x.id === i.tenue.tissu)?.nom || '?')}</td><td>${i.tenue.qte || 1}</td><td>${esc(i.tenue.taille || '')}</td><td>${esc(i.tenue.note || '')}</td><td>${euros(prix(i.tenue.tissu) * (i.tenue.qte || 1))}</td><td><input type="checkbox" data-paye="${i.id}" ${i.tenue.paye ? 'checked' : ''}></td></tr>`).join('')}
      </tbody></table>${cmd.length ? '' : '<p class="app-note">Les commandes de vos invités arrivent ici.</p>'}<button class="btn petit clair" data-export="tenues" style="margin-top:12px">Exporter (Excel)</button></div>`;
  },

  traditions() { return pageTraditions(evt, { note: noteOption('guide'), langues: LANGUES }); },
  portrait() { return a('portrait') ? pagePortrait(evt) : `<div class="app-carte"><h2>Votre portrait à l’aquarelle</h2>${noteOption('portrait')}<p class="app-note">Vous nous envoyez une photo de vous deux, nous la peignons à l’aquarelle, et vous le validez avant que vos invités le voient. <button type="button" class="lien-btn" data-onglet="paiement">Voir les options</button></p></div>`; },
  // ── Remerciements : une carte par invité, avec une photo choisie et un mot ─
  merci() {
    const m = evt.merci || {}, galerie = [...album, ...photos].filter(p => p.visible !== false), presents = invites.filter(i => !declineTout(i));
    const choixDe = i => [...presences.filter(p => p.token === i.id), ...galerie];   // son propre portrait d'abord, jamais celui d'un autre invité
    const mess = i => `Merci ${prenom(i.nom)} ! Votre carte de remerciement vous attend : ${lienPage(i.id)}`;
    return `<form class="app-carte" id="f-merci"><h2>La carte de remerciement</h2>${noteOption('merci')}
        <p class="app-note" style="margin-bottom:10px">Après la fête, chaque invité trouve en haut de sa page une carte à son prénom, avec la photo que vous choisissez pour lui et, si vous le souhaitez, un mot personnel.</p>
        <label>Votre message à tous<textarea name="texte" rows="5" maxlength="1500">${esc(m.texte || 'Merci d\'avoir été là, d\'avoir dansé, ri et partagé ce jour avec nous. Votre présence en a fait un souvenir inoubliable.')}</textarea></label>
        <label class="coche" style="margin-top:10px"><input type="checkbox" name="actif" ${m.actif ? 'checked' : ''}> Afficher la carte sur la page de chaque invité</label>
        <button class="btn" style="margin-top:12px">Enregistrer</button></form>
      <div class="app-carte table-defile"><h2>Carte par invité</h2>${galerie.length ? '' : '<p class="app-note">Les portraits envoyés avec les réponses, les photos du mur et celles de l’album apparaîtront ici. Un invité sans photo reçoit quand même sa carte, avec votre mot.</p>'}
        <table class="app-table"><thead><tr><th>Invité</th><th>Photo</th><th>Mot personnel</th><th>Envoyer</th></tr></thead><tbody>
        ${presents.map(i => `<tr><td><b>${esc(i.nom)}</b></td><td>${i.merci?.photo ? `<img class="vignette-merci" src="${esc(i.merci.photo)}" alt="">` : ''}${choixDe(i).length ? `<button class="btn petit clair" data-choisir-photo="${i.id}">${i.merci?.photo ? 'Changer' : 'Choisir'}</button>` : ''}
          ${photoPour === i.id ? `<div class="choix-photos">${choixDe(i).map(p => `<img src="${esc(p.apercu || p.url)}" alt="" data-photo-merci="${esc(p.apercu || p.url)}" loading="lazy">`).join('')}</div>` : ''}</td>
          <td><input data-mot-merci="${i.id}" value="${esc(i.merci?.mot || '')}" maxlength="300" placeholder="Merci pour ton discours, Tonton !"></td>
          <td style="white-space:nowrap">${i.tel ? `<a class="btn petit clair" target="_blank" rel="noopener" data-merci-envoye="${i.id}" href="https://wa.me/${esc(i.tel.replace('+', ''))}?text=${encodeURIComponent(mess(i))}">WhatsApp</a>` : ''}${i.email ? ` <a class="btn petit clair" data-merci-envoye="${i.id}" href="mailto:${encodeURIComponent(i.email)}?subject=${encodeURIComponent('Merci')}&body=${encodeURIComponent(mess(i))}">E-mail</a>` : ''}${i.merciEnvoye ? ' <span class="ok">envoyé</span>' : ''}</td></tr>`).join('')}
        </tbody></table></div>`;
  },

  // ── Formule et paiement : Stripe Checkout, le montant est recalculé par le serveur ──
  paiement() {
    if (!tarifs) return '<div class="app-carte"><p class="app-note">Chargement des tarifs…</p></div>';
    const actuelle = evt.formule && evt.formule !== 'essai' ? evt.formule : null, g = grilleDe(tarifs, evt.type, actuelle);
    const cible = choixFormule && g.formules[choixFormule] && (!actuelle || g.formules[choixFormule].prix >= g.formules[actuelle].prix) ? choixFormule : actuelle || 'signature';
    const acquises = new Set([...(evt.options || []), ...g.formules[cible].inclus]);
    const nouvelles = [...choixOptions].filter(o => g.options[o] && !acquises.has(o));
    const total = (actuelle ? g.formules[cible].prix - g.formules[actuelle].prix : prixF(g.formules[cible])) + nouvelles.reduce((s, o) => s + prixO(g.options[o], g.formules[cible], actuelle), 0);
    const payes = paiements.filter(p => p.etat === 'paye');
    const codeP = window.codePartenaire ? window.codePartenaire() : '';
    // Couples fondateurs : -50 % sur le prix normal, sans le prix de lancement (le serveur fait le même calcul).
    const fondateur = codeP === 'FONDATEUR' && !actuelle, plein = g.formules[cible].prix + nouvelles.reduce((s, o) => s + g.options[o].prix, 0);
    const fixeC = offreC?.offre, fixeOk = fixeC && !actuelle && cible === fixeC.formule;
    const remise = offreC ? (fixeOk ? Math.max(0, prixF(g.formules[cible]) - fixeC.prix) : 0) : fondateur ? Math.max(0, total) - plein / 2 : codeP ? Math.round(Math.max(0, total) * 0.1) : 0;
    return `${msgPublier && !actuelle ? `<div class="app-carte bandeau-paiement ok">${esc(msgPublier)}</div>` : ''}<div class="app-carte"><h2>${actuelle ? `Votre formule : ${esc(g.formules[actuelle].nom)}` : 'De quoi avez-vous besoin ?'}</h2>
        <p class="app-note" style="margin-bottom:14px">${actuelle ? 'Vous pouvez passer à une formule supérieure (vous ne payez que la différence) ou ajouter des options.' : 'Tout est gratuit tant que vous préparez : invitation, site, invités, plan de table, budget. Vous validez votre formule quand votre invitation vous plaît : le lien part alors à vos invités, avec votre message.'}</p>
        <div class="choix-formules">${Object.entries(g.formules).map(([k, f]) => { const bloquee = actuelle && f.prix < g.formules[actuelle].prix; return `<label class="formule-paie ${k === cible ? 'choisie' : ''} ${bloquee ? 'bloquee' : ''}"><input type="radio" name="formule" value="${k}" data-choix-formule="${k}" ${k === cible ? 'checked' : ''} ${bloquee ? 'disabled' : ''}>${f.besoin ? `<i class="nomf">${esc(f.nom)}</i>` : ''}<b>${esc(f.besoin || f.nom)}</b><span>${euros(actuelle ? f.prix : prixF(f))}</span>${f.comprend ? `<small class="comprend">${esc(f.comprend)}</small>` : ''}${(f.resume || []).map(l => `<small class="besoin-l">${esc(l)}</small>`).join('')}${!actuelle && prixF(f) < f.prix ? `<small>Prix de lancement. Prix habituel : ${euros(f.prix)}</small>` : ''}<small>${k === actuelle ? 'Votre formule' : actuelle && !bloquee ? `+ ${euros(f.prix - g.formules[actuelle].prix)}` : f.besoin ? '' : `${f.inclus.length} option${f.inclus.length > 1 ? 's' : ''} incluse${f.inclus.length > 1 ? 's' : ''}`}</small></label>`; }).join('')}</div></div>
      <div class="app-carte"><h2>Envie d’un peu plus ?</h2><div class="options-paie">${Object.entries(g.options).map(([k, o]) => { const deja = acquises.has(k); return `<label class="coche ${deja ? 'deja' : ''}"><input type="checkbox" data-choix-option="${k}" ${deja || choixOptions.has(k) ? 'checked' : ''} ${deja ? 'disabled' : ''}><span>${esc(o.nom)}</span><em>${deja ? (a(k) ? 'Active' : 'Incluse') : '+ ' + euros(prixO(o, g.formules[cible], actuelle)) + (prixO(o, g.formules[cible], actuelle) < o.prix ? ` <small>puis ${euros(o.prix)}</small>` : '')}</em></label>`; }).join('')}</div></div>
      <div class="app-carte total-paie">${fixeC && !actuelle && !fixeOk ? `<p class="app-note">Votre code ${esc(codeP)} s’applique à la formule ${esc(g.formules[fixeC.formule].nom)} : ${euros(fixeC.prix)}.</p>` : ''}${remise ? `<div class="ligne-conseil"><span>${fixeOk ? `Offre ${esc(codeP)}` : fondateur ? 'Offre couples fondateurs (-50 %)' : (codeP.startsWith('MV-') ? `Code invité ${esc(codeP)} (-10 %)` : `Remise partenaire ${esc(codeP)}`)}</span><b>− ${euros(remise)}</b></div>` : ''}<div class="ligne-conseil"><span>Total à payer</span><b>${euros(Math.max(0, total) - remise)}</b></div>
        ${proprio ? `<label class="coche"><input type="checkbox" id="c-cgv-paie"> J'accepte les <a href="../cgv/index.html" target="_blank" rel="noopener">conditions générales de vente</a>.</label>
        <label class="coche"><input type="checkbox" id="c-debut-paie"> Je demande que la réalisation commence tout de suite ; je sais que je perdrai mon droit de rétractation une fois l'invitation validée par moi et mise en ligne.</label>
        <button class="btn" data-payer="1" ${total > 0 ? '' : 'disabled'} style="margin-top:12px">Payer ${euros(Math.max(0, total) - remise)} par carte</button><p class="app-note" style="margin-top:8px">Paiement sécurisé par Stripe : Maison Vivat ne voit jamais votre carte. Facture envoyée par courriel.</p>` : '<p class="app-note">Seul le propriétaire de l\'événement peut payer.</p>'}
        <p class="app-erreur" id="m-paiement">${esc(msgPaiement)}</p></div>
      ${payes.length ? `<div class="app-carte"><h2>Vos paiements</h2>${payes.map(p => `<div class="ligne-conseil"><span>${esc(p.payeLe?.toDate ? p.payeLe.toDate().toLocaleDateString('fr-FR') : '')} · ${esc((p.lignes || []).map(l => l.nom).join(', '))}</span><b>${euros((p.montantPaye ?? p.total) / 100)}</b></div>`).join('')}</div>` : ''}`;
  },

  // ── Équipe : co-organisateur, wedding planner, famille qui aide ────────────
  equipe() {
    const membres = equipe.map(m => `<div class="ligne-conseil"><span><b>${esc(m.nom)}</b> · ${esc(ROLES[m.role])}${m.email ? ` · ${esc(m.email)}` : ''}</span>${proprio || m.id === user.uid ? `<button class="btn petit clair" data-retirer-membre="${m.id}">${m.id === user.uid ? 'Quitter' : 'Retirer l\'accès'}</button>` : ''}</div>`).join('');
    if (!proprio) return `<div class="app-carte"><h2>L'équipe</h2>${membres}</div>`;
    return `<div class="app-carte"><h2>L'équipe</h2><p class="app-note" style="margin-bottom:12px">Donnez accès à votre espace à un co-organisateur, à votre wedding planner ou à un proche qui vous aide. Il voit et modifie les invités, le plan de table, le budget, les prestataires et le planning, mais ne peut ni gérer l'équipe ni supprimer l'événement.</p>
        ${membres || '<p class="app-note">Vous êtes seul pour l\'instant.</p>'}</div>
      <form class="app-carte" id="f-acces"><h2>Inviter dans l'équipe</h2><div class="form-ligne" style="grid-template-columns:2fr 1fr auto"><label>Pour qui<input name="nom" required maxlength="80" placeholder="Agence Lys, Maman, Marc (témoin)…"></label>
        <label>Rôle<select name="role">${Object.entries(ROLES).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></label><button class="btn">Créer le lien</button></div>
        <p class="app-note" style="margin-top:10px">Le lien demande de se connecter ou de créer un compte avec une adresse e-mail. Envoyez-le à la personne concernée seulement ; retirez-le une fois utilisé.</p></form>
      ${acces.length ? `<div class="app-carte"><h2>Liens d'accès actifs</h2>${acces.map(c => `<div class="ligne-conseil"><span><b>${esc(c.nom)}</b> · ${esc(ROLES[c.role])}${equipe.some(m => m.code === c.id) ? ' · utilisé' : ''}</span><span class="puces"><button class="btn petit clair" data-copier-acces="${c.id}">Copier le lien</button><button class="btn petit clair" data-suppr="acces/${c.id}">Retirer</button></span></div>`).join('')}<p class="ok-msg" id="m-copie"></p></div>` : ''}`;
  },

  // ── Liste de cadeaux et cagnotte : Maison Vivat ne touche jamais l'argent ──
  cadeaux() {
    const cg = evt.cagnotte || {}, sur = u => /^https:\/\//.test(u || '');
    return `<form class="app-carte" id="f-cagnotte"><h2>La cagnotte</h2>
        <p class="app-note" style="margin-bottom:12px">Collez le lien de votre cagnotte (Lydia, Leetchi, PayPal…). Vos invités y participent directement : Maison Vivat ne prélève rien et ne touche jamais l'argent.</p>
        <div class="app-grille"><label>Lien de la cagnotte<input name="lien" type="url" value="${esc(cg.lien || '')}" placeholder="https://…"></label>
        <label>Texte du bouton<input name="libelle" maxlength="60" value="${esc(cg.libelle || 'Participer à la cagnotte')}"></label></div>
        <label style="margin-top:10px">Un mot pour vos invités<textarea name="texte" rows="2" maxlength="300">${esc(cg.texte || 'Votre présence est notre plus beau cadeau. Pour ceux qui le souhaitent :')}</textarea></label>
        <button class="btn" style="margin-top:12px">Enregistrer</button><p class="ok-msg" id="m-cagnotte"></p></form>
      <div class="app-carte"><h2>La liste de cadeaux</h2>
        <p class="app-note">Ajoutez les cadeaux qui vous feraient plaisir. Un invité réserve celui qu'il offre : les autres le voient pris, il n'y a pas de doublon. Il l'achète où il veut, ou dans la boutique que vous indiquez.</p>
        <form id="f-cadeau" class="app-grille" style="margin-top:12px"><label>Cadeau<input name="nom" required maxlength="80" placeholder="Service à thé"></label>
          <label>Prix indicatif (€)<input name="prix" type="number" min="0" step="1"></label>
          <label>Lien vers la boutique (facultatif)<input name="lien" type="url" placeholder="https://…"></label><button class="btn" style="align-self:end">Ajouter</button></form>
        ${cadeaux.length ? `<table class="app-table" style="margin-top:14px"><thead><tr><th>Cadeau</th><th>Prix</th><th>Offert par</th><th></th></tr></thead><tbody>${cadeaux.map(c => `<tr>
          <td>${sur(c.lien) ? `<a class="lien-or" href="${esc(c.lien)}" target="_blank" rel="noopener">${esc(c.nom)}</a>` : esc(c.nom)}</td><td>${c.prix ? euros(c.prix) : ''}</td>
          <td>${c.reservePar ? esc(c.reserveNom || 'Un invité') : '<span class="app-note">Disponible</span>'}</td><td><button class="icone" data-suppr="cadeaux/${c.id}" title="Supprimer">✕</button></td></tr>`).join('')}</tbody></table>`
          : '<p class="app-note" style="margin-top:12px">Aucun cadeau pour l\'instant.</p>'}</div>`;
  },

  reglages() {
    return `<form class="app-carte" id="f-reglages"><h2>Informations</h2><div class="app-grille">
        <label>Prénoms ou titre<input name="titre" value="${esc(evt.titre)}" required maxlength="120"></label>
        <label>Date et heure<input name="date" type="datetime-local" value="${esc(evt.date)}" required></label>
        <label>Lieu<input name="lieu" value="${esc(evt.lieu)}" required></label>
        <label>Collection du faire-part<input name="modele" value="${esc(evt.modele || '')}" placeholder="lakay"></label>
        <label>Date limite de réponse<input name="dateLimiteReponse" type="date" value="${esc(evt.dateLimiteReponse || '')}"></label></div>
        <h3 style="margin-top:16px">Langues de vos invités</h3>
        ${(evt.design?.langues || []).length > 1 ? `<label style="max-width:320px">Langue par défaut de vos invités<select name="langueDefaut">${evt.design.langues.map(l => `<option value="${l}" ${l === (evt.design.langueDefaut || 'fr') ? 'selected' : ''}>${esc(LANGUES[l])}</option>`).join('')}</select></label>
        <p class="app-note">Vos invités reçoivent leur page dans cette langue, sauf ceux à qui vous en donnez une autre dans la liste des invités. Chacun peut ensuite changer sur sa page.</p>` : ''}
        <div class="coches">${Object.entries(LANGUES).map(([l, n]) => `<label><input type="checkbox" name="lg_${l}" ${l === 'fr' ? 'checked disabled' : (evt.design?.langues || []).includes(l) ? 'checked' : ''}>${esc(n)}</label>`).join('')}</div>
        <p class="app-note">Français et ${a('langue') ? 'deux autres langues' : 'une autre langue'} au choix${a('langue') ? '' : ' (une troisième avec l’option « Langue supplémentaire »)'}. Chaque invité choisit sa langue sur sa page de réponse : réponses, programme, table et messages sont traduits. Le faire-part et le site gardent les textes que vous écrivez. Le créole haïtien, le swahili et le yoruba sont traduits par machine et pas encore relus : faites-les vérifier par un proche qui les parle.</p>
        ${a('code') ? `<label style="margin-top:6px">Un code pour ouvrir l’invitation (facultatif)<input name="code" maxlength="20" autocomplete="off" placeholder="${evt.codeAcces ? 'Un code est en place : tapez-en un nouveau, ou « aucun » pour le retirer' : 'Par exemple : NAIKA2027'}"></label>
        <p class="app-note">Avec un code, le faire-part, le save-the-date, le site, le mur photo, le livre d'or et le plan de table ne s'ouvrent qu'aux personnes qui le connaissent : utile si le lien général circule. Les liens personnels envoyés à vos invités s'ouvrent toujours directement.</p>` : `<p class="app-note" style="margin-top:10px">Avec l’option « Un code pour ouvrir l’invitation », votre faire-part, votre site, le mur photo et le livre d'or ne s'ouvrent qu'avec le code que vous donnez à vos invités.</p>`}
        <label class="coche" style="margin-top:6px"><input type="checkbox" name="notifReponses" ${evt.notifReponses === false ? '' : 'checked'}> Recevoir un courriel à chaque réponse, arrivée ou demande d'aide</label>
        <label class="coche" style="margin-top:6px"><input type="checkbox" name="marque" ${evt.sansMarque ? '' : 'checked'}> Petite mention « Maison Vivat » en bas de l’invitation</label>
        <p class="app-note">Décochez pour la retirer, sans frais.</p>
        <p class="app-note">Les invités dont vous avez l'adresse e-mail reçoivent un rappel 7 jours puis 1 jour avant la date limite s'ils n'ont pas répondu, et la veille de l'événement s'ils viennent.</p>
        ${a('direct') ? `<p class="app-note" style="margin-top:16px">Le direct filmé par vos proches se prépare dans « Le jour J › Le direct ».</p>
        <label style="margin-top:12px">Un vidéaste diffuse sur YouTube ? Son lien (non répertorié) remplace alors le direct de vos proches<input name="live" id="i-live" placeholder="https://www.youtube.com/watch?v=…"></label>` : ''}
        <button class="btn" style="margin-top:14px">Enregistrer</button><p class="ok-msg" id="m-reglages"></p></form>
      <div class="app-carte"><h2>Exporter vos données</h2><p class="app-note" style="margin-bottom:12px">Des fichiers qui s'ouvrent dans Excel, Numbers ou Google Sheets : pour le traiteur, le lieu, le wedding planner, ou vos archives.</p>
        <div class="puces">${Object.entries({ invites: 'Invités et réponses', plan: 'Plan de table', budget: 'Budget', prestataires: 'Prestataires', planning: 'Planning' }).map(([k, v]) => `<button class="btn petit clair" data-export="${k}">${v}</button>`).join('')}</div></div>`;
  },
};

const ligneTache = t => `<div class="tache ${t.fait ? 'faite' : ''} ${!t.fait && t.echeance && t.echeance < aujourdhui() ? 'retard' : ''}"><label class="coche"><input type="checkbox" data-fait="${t.id}" ${t.fait ? 'checked' : ''}><span>${esc(t.titre)}</span></label>
  <input type="date" data-maj="taches/${t.id}/echeance" value="${esc(t.echeance || '')}" aria-label="Échéance"><button class="icone" data-suppr="taches/${t.id}" title="Supprimer">✕</button></div>`;

// Empreinte du code d'accès : le code lui-même n'est jamais enregistré.
async function empreinte(e, code) {
  const o = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(e + ':' + code.trim().toUpperCase()));
  return [...new Uint8Array(o)].map(x => x.toString(16).padStart(2, '0')).join('');
}

// Langue d'envoi d'un invité : celle qu'on lui a donnée (ou qu'il a choisie), sinon la langue par défaut des mariés
function langueInvite(i) {
  const L = evt.design?.langues || ['fr'];
  return [i.langue, evt.design?.langueDefaut].find(l => l && L.includes(l)) || 'fr';
}
// Le message d'un invité dans sa langue : celui que les mariés ont écrit pour cette langue, sinon notre traduction
function messageInvite(i, relance) {
  const lg = langueInvite(i), cle = relance ? 'relance' : 'invitation', perso = outils.messages || {};
  const modele = lg === 'fr' ? perso[cle] || MESSAGES[cle] : perso[`${cle}@${lg}`] || MESSAGES_LANGUES[lg]?.[cle] || perso[cle] || MESSAGES[cle];
  // invité à une partie des cérémonies seulement : la date de sa première cérémonie (comme sur sa page)
  const C = evt.ceremonies || [], siennes = C.filter(c => i.ceremonies?.includes(c.cle) && c.date), quand = siennes.length && siennes.length < C.length ? siennes[0].date : evt.date;
  const date = lg === 'fr' ? dateLongue(quand) : dateLangue(quand, lg);
  return remplir(modele, { prenom: prenom(i.nom), titre: evt.titre, date, lien: lienInvite(i.id) });
}

function lienEnvoi(i, canal, relance) {
  const texte = messageInvite(i, relance);
  if (canal === 'WhatsApp') return `https://wa.me/${(i.tel || '').replace('+', '')}?text=${encodeURIComponent(texte)}`;
  if (canal === 'SMS') return `sms:${i.tel}?&body=${encodeURIComponent(texte)}`;
  return `mailto:${encodeURIComponent(i.email || '')}?subject=${encodeURIComponent(evt.titre)}&body=${encodeURIComponent(texte)}`;
}

function appliquerRecherche() {
  const r = recherche.trim().toLowerCase();
  document.querySelectorAll('tr[data-texte], .inv').forEach(tr => { tr.hidden = !!r && !tr.dataset.texte.includes(r); });
}

// ── Exports ─────────────────────────────────────────────────────────────────
function exporter(quoi) {
  const C = evt.ceremonies || [], nom = s => `${evt.titre.replace(/[^\p{L}\d]+/gu, '-')}-${s}.csv`;
  if (quoi === 'invites') telechargerCSV(nom('invites'), [['Nom', 'Groupe', 'Téléphone', 'E-mail', ...C.map(c => c.nom), 'Accompagnants', 'Maximum', 'Table', 'Régime', 'Message', 'Arrivée et aide', 'Envoyé le', 'Lien personnel'],
    ...invites.map(i => [i.nom, i.groupe, i.tel, i.email, ...C.map(c => !i.ceremonies?.includes(c.cle) ? '' : ({ oui: 'Oui', non: 'Non' })[i.reponses?.[c.cle]] || 'Sans réponse'), i.accompagnants ?? '', i.max, i.tableNom, i.regime, i.message, arriveeDe(i), dateTs(i.envoi?.le), lienInvite(i.id)])]);
  if (quoi === 'plan') telechargerCSV(nom('plan-de-table'), [['Table', 'Invité', 'Personnes', 'Régime'], ...tables.flatMap(t => invites.filter(i => i.table === t.id && !declineTout(i)).map(i => [t.nom, i.nom, personnes(i), i.regime])),
    ...invites.filter(i => !declineTout(i) && !tables.some(t => t.id === i.table)).map(i => ['Sans table', i.nom, personnes(i), i.regime])]);
  if (quoi === 'budget') telechargerCSV(nom('budget'), [['Poste', 'Dépense', 'Prévu', 'Payé', 'Reste', 'Échéance'], ...budget.map(b => [b.poste, b.libelle, +b.prevu || 0, +b.paye || 0, (+b.prevu || 0) - (+b.paye || 0), b.echeance])]);
  if (quoi === 'prestataires') telechargerCSV(nom('prestataires'), [['Métier', 'Nom', 'Statut', 'Téléphone', 'E-mail', 'Montant', 'Versé', 'Notes'], ...prestataires.map(p => [p.metier, p.nom, STATUTS[p.statut], p.tel, p.email, p.montant, p.verse, p.notes])]);
  if (quoi === 'tenues') { const c = partage.tenues || { tissus: [] }; telechargerCSV(nom('tenues'), [['Invité', 'Tissu', 'Quantité', 'Taille', 'Précisions', 'Montant', 'Réglé'], ...invites.filter(i => i.tenue?.tissu).map(i => { const x = c.tissus.find(y => y.id === i.tenue.tissu); return [i.nom, x?.nom, i.tenue.qte || 1, i.tenue.taille, i.tenue.note, (+x?.prix || 0) * (i.tenue.qte || 1), i.tenue.paye ? 'Oui' : 'Non']; })]); }
  if (quoi === 'planning') telechargerCSV(nom('planning'), [['Tâche', 'Échéance', 'Faite'], ...taches.map(t => [t.titre, t.echeance, t.fait ? 'Oui' : 'Non'])]);
}

// ── Album : dépôt des photos du photographe (originales) et téléchargement de tout l'album en .zip ──
async function deposerAlbum(fichiers) {
  const uid = user.uid;
  try {
    for (const [k, fi] of fichiers.entries()) {
      msgOption = `Envoi ${k + 1} sur ${fichiers.length}…`; if ($('#m-album')) $('#m-album').textContent = msgOption;
      const chemin = `events/${E}/album/${uid}/${Date.now()}-${k}.${(fi.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '')}`, r = ref(storage, chemin);
      await uploadBytes(r, fi, { contentType: fi.type || 'image/jpeg' });
      await addDoc(collection(db, `events/${E}/album`), { auteur: 'Photographe', photographe: true, chemin, url: await getDownloadURL(r), nom: fi.name.slice(0, 120), creeLe: serverTimestamp(), visible: true, ...await versionEcran(fi, chemin) });
    }
    msgOption = `${fichiers.length} photo${fichiers.length > 1 ? 's ajoutées' : ' ajoutée'} à l'album.`;
  } catch (e) { console.error('Album', e); msgOption = 'Une photo n\'a pas pu être envoyée (40 Mo au plus par photo). Réessayez.'; }
  rendre();
}
// Version d'affichage (1600 px) à côté de l'original : les galeries ne chargent jamais les originaux, seuls le téléchargement et le .zip le font.
// Sans elle (format que le navigateur ne lit pas, HEIC…), la galerie montre l'original.
async function versionEcran(fichier, chemin) {
  try {
    const img = await createImageBitmap(fichier), k = Math.min(1, 1600 / Math.max(img.width, img.height));
    const c = Object.assign(document.createElement('canvas'), { width: Math.round(img.width * k), height: Math.round(img.height * k) });
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    const cheminApercu = chemin.replace(/\.[a-z0-9]*$/, '') + '-ecran.jpg', r = ref(storage, cheminApercu);
    await uploadBytes(r, await new Promise(ok => c.toBlob(ok, 'image/jpeg', 0.85)), { contentType: 'image/jpeg' });
    return { cheminApercu, apercu: await getDownloadURL(r) };
  } catch (e) { console.warn('Aperçu', e); return {}; }
}
async function toutTelecharger(bouton) {
  bouton.disabled = true;
  try {
    const { default: JSZip } = await import('https://cdn.jsdelivr.net/npm/jszip@3.10.1/+esm');
    const zip = new JSZip(), noms = new Set();
    for (const [k, p] of album.entries()) {
      bouton.textContent = `Préparation ${k + 1} / ${album.length}…`;
      let n = (p.nom || `photo-${k + 1}.jpg`).replace(/[\\/:*?"<>|]/g, '-'); while (noms.has(n)) n = `${k + 1}-${n}`; noms.add(n);
      zip.file((p.photographe ? 'Photographe/' : 'Invités/') + n, await (await fetch(p.url)).blob());
    }
    const blob = await zip.generateAsync({ type: 'blob' }), u = URL.createObjectURL(blob);
    Object.assign(document.createElement('a'), { href: u, download: `${evt.titre.replace(/[^\p{L}\d]+/gu, '-')}-album.zip` }).click(); setTimeout(() => URL.revokeObjectURL(u), 2000);
  } catch (e) { console.error('Zip', e); alerteZip(); }
  rendre();
}
const alerteZip = () => { msgOption = 'Le téléchargement groupé a échoué ; téléchargez les photos une à une.'; };

// ── Écritures ───────────────────────────────────────────────────────────────
async function lots(ecritures) {   // par paquets de 400 (limite Firestore : 500 par lot)
  for (let k = 0; k < ecritures.length; k += 400) { const b = writeBatch(db); ecritures.slice(k, k + 400).forEach(f => f(b)); await b.commit(); }
}
const placer = (id, tableId) => { const t = tables.find(x => x.id === tableId); return updateDoc(doc(db, `events/${E}/invites/${id}`), { table: t ? t.id : '', tableNom: t ? t.nom : '' }); };
// Cérémonie d'un moment du déroulé : la sienne si elle existe encore, sinon la première (déroulés d'avant le 15/11)
const cerDe = d => (evt.ceremonies || []).some(c => c.cle === d.cer) ? d.cer : (evt.ceremonies || [])[0]?.cle || '';
async function majDeroule(items) {
  items = items.sort((x, y) => (x.heure || '').localeCompare(y.heure || ''));
  await setDoc(doc(db, `events/${E}/outils/deroule`), { items });
  await updateDoc(doc(db, 'events', E), { deroulePublic: items.filter(d => d.public).map(d => ({ heure: d.heure, titre: d.titre, lieu: d.lieu || '', cer: cerDe(d) })) });
}
const modeleQuiz = () => evt.type === 'mariage' ? MODELE_QUIZ : jeuxPour(evt).quiz, modelePronos = () => evt.type === 'mariage' ? MODELE_PRONOS : jeuxPour(evt).pronos;
const MODELE_QUIZ = `Où nous sommes-nous rencontrés ?
À une fête chez des amis
*À l'église
Au travail

Qui a dit « je t'aime » le premier ?
*Elle
Lui

Quel est notre plat préféré ?
Le griot
*Le poulet DG
La pizza`;
const MODELE_PRONOS = `À quelle heure la piste sera-t-elle pleine ?
Avant 22 h
Entre 22 h et minuit
Après minuit

Qui pleurera le premier pendant la cérémonie ?
La mariée
Le marié
Une maman`;
const DEROULE_TYPE = [['14:00', 'Préparatifs, photos des mariés', 'Photographe'], ['15:00', 'Cérémonie', 'Officiant', true], ['16:30', 'Vin d\'honneur', 'Traiteur', true], ['17:30', 'Photos de groupe', 'Photographe, témoins', true],
  ['19:30', 'Entrée des mariés', 'DJ', true], ['20:00', 'Dîner', 'Traiteur', true], ['21:30', 'Discours et surprises', 'Témoins', true], ['22:30', 'Ouverture du bal', 'DJ', true], ['23:30', 'Gâteau', 'Traiteur', true]];

// ── Actions ─────────────────────────────────────────────────────────────────
document.addEventListener('click', async ev => {
  const img = ev.target.closest('[data-photo-merci]');
  if (img && E && photoPour) { const id = photoPour; photoPour = null; return updateDoc(doc(db, `events/${E}/invites/${id}`), { 'merci.photo': img.dataset.photoMerci }); }
  const t = ev.target.closest('button, a'); if (!t || !E) return;
  const d = t.dataset, C = evt.ceremonies || [];
  if (jeuxE && await jeuxE.clic(d)) return;
  if (d.imageLieu) {
    const lien = ($('#i-lien-lieu')?.value || '').trim(), m = $('#m-lieu');
    if (!/^https?:\/\//i.test(lien)) { if (m) m.textContent = 'Collez un lien qui commence par https://'; return; }
    if (m) m.textContent = 'Recherche de la photo…'; t.disabled = true;
    try { await httpsCallable(fonctions, 'imageLieu')({ eventId: E, lien }); if ($('#m-lieu')) $('#m-lieu').textContent = 'Photo du lieu ajoutée.'; }
    catch (err) { if ($('#m-lieu')) $('#m-lieu').textContent = err.message || 'Photo introuvable sur cette page.'; t.disabled = false; }
    return;
  }
  if (d.apercu) return apercu(d.apercu);
  if (d.cerCouleurOrigine) { const L = (evt.ceremonies || []).map(x => ({ ...x })); delete L[+d.cerCouleurOrigine].tenueCouleurs; return updateDoc(doc(db, 'events', E), { ceremonies: L }); }
  if (d.apCeremonie !== undefined) { apercuCer = d.apCeremonie; return apercu('fp'); }
  if (d.tenueOrigine) return updateDoc(doc(db, 'events', E), { 'perso.tenueCouleurs': deleteField() });
  if (d.retouche) return updateDoc(doc(db, 'events', E), { 'perso.retouche': d.retouche in STYLES ? d.retouche : 'naturel' });
  if (d.momentPlus) { const z = $('#moments'); z.insertAdjacentHTML('beforeend', momentVide(z.children.length)); z.lastElementChild.querySelector('input').focus(); return; }
  if (d.portraitValider) return updateDoc(doc(db, 'events', E), validerPortrait(evt));
  if (d.portraitRetirer) return updateDoc(doc(db, 'events', E), retirerPortrait(evt));
  if (d.phraseProposee) { const f = $('#f-perso'); f.phrase.value = PHRASES[+d.phraseProposee][1]; f.phrase.focus(); return; }
  if (d.tenueProposee) { const f = $('#f-perso'), T = TENUES[evt.modele] || {}; f.tenueTitre.value = T.titre || ''; f.tenue.value = T.texte || ''; f.tenue.focus(); return; }
  if (d.motSurprise) { const z = $('#f-perso').surpriseMot; z.value = d.motSurprise; z.focus(); return; }
  if (d.nuancier) return updateDoc(doc(db, 'events', E), { 'perso.nuancier': d.nuancier === '-' ? '' : d.nuancier });
  if (d.personnaliser) { if (!COLLECTIONS.some(x => x.slug === evt.modele)) { location.href = `editeur.html?e=${E}`; return; } return aller('fairepart'); }
  if (d.sortir) { $('#b-sortir').click(); return; }
  if (d.pli) { plis.set(d.pli, !plis.get(d.pli)); const x = t.closest('fieldset'); x.classList.toggle('plie', !plis.get(d.pli)); t.setAttribute('aria-expanded', plis.get(d.pli)); return; }
  if (d.ouvrir) { const x = document.getElementById(d.ouvrir); x.open = !x.open; if (x.open) { x.scrollIntoView({ block: 'nearest' }); x.querySelector('input:not([type=hidden]), textarea')?.focus(); } return; }
  if (d.lien) { location.href = d.lien; return; }
  if (d.familleLieux) { familleLieux = d.familleLieux === 'tous' ? '' : d.familleLieux; return rendre(); }
  if (d.changerCollection) { choisirCollection = !choisirCollection; return rendre(); }
  if (d.collection) { choisirCollection = false; await updateDoc(doc(db, 'events', E), { modele: d.collection }); return aller('fairepart'); }
  if (d.retirerCollection) { if (!confirm('Retirer cette collection ? Votre personnalisation est conservée ; vous en choisirez une autre.')) return; choisirCollection = false; await updateDoc(doc(db, 'events', E), { modele: '' }); return; }
  if (d.prolonger) { choixOptions.add('conservation'); msgPaiement = ''; return aller('paiement'); }
  if (d.onglet) { aller(d.onglet); if (onglet === 'reglages' && a('direct')) { const c = await getDoc(doc(db, `events/${E}/prive/config`)); if ($('#i-live')) $('#i-live').value = c.data()?.live || ''; } return; }
  if (d.copierTexte) { await navigator.clipboard?.writeText(d.copierTexte).catch(() => {}); t.textContent = 'Lien copié'; return; }
  // Direct : une caméra = un lien secret (camerasCles) et une fiche publique pour les invités (cameras)
  if (d.ajouterCamera !== undefined) {
    if (camerasCles.length >= MAX_CAMERAS) return;
    const cam = 'c' + Date.now().toString(36), secret = jeton() + jeton(), nomCam = `Caméra ${camerasCles.length + 1}`;
    await setDoc(doc(db, `events/${E}/cameras/${cam}`), { nom: nomCam, creeLe: serverTimestamp() });
    await setDoc(doc(db, `events/${E}/camerasCles/${secret}`), { cam, nom: nomCam });
    return;
  }
  if (d.copierCamera) { const l = lienCamera(d.copierCamera); await navigator.clipboard?.writeText(l).catch(() => {}); t.textContent = 'Lien copié'; return; }
  if (d.retirerCamera) { await deleteDoc(doc(db, `events/${E}/camerasCles/${d.retirerCamera}`)); return; }
  if (d.filtreEnvoi) { filtreEnvoi = d.filtreEnvoi; return rendre(); }
  if (d.copierStd) {   // save-the-date offert : on l'ouvre aux invités (stdOffert) et on copie le lien général
    if (d.whatsapp) window.open('https://wa.me/?text=' + encodeURIComponent(`${evt.titre} : gardez la date !\n` + new URL(`fp.html?e=${encodeURIComponent(E)}&f=std`, location.href).href), '_blank', 'noopener');
    if (!evt.stdOffert) await updateDoc(doc(db, 'events', E), { stdOffert: true });
    const l = new URL(`fp.html?e=${encodeURIComponent(E)}&f=std`, location.href).href;
    await navigator.clipboard?.writeText(l).catch(() => {});
    $('#m-std').textContent = 'Lien copié : ' + l; return;
  }
  if ((d.copier || d.copierMessage || d.envoi) && evt.formule === 'essai') {   // gratuit jusqu'à la publication : l'envoi aux invités se débloque au paiement
    ev.preventDefault();
    msgPublier = 'Votre invitation est prête à partir. Validez votre formule pour l\'envoyer à vos invités : tout ce que vous avez préparé reste en place, rien n\'est à refaire.';
    aller('paiement'); return;
  }
  if (d.copier) { await navigator.clipboard?.writeText(lienInvite(d.copier)).catch(() => {}); $('#m-copie').textContent = 'Lien copié : ' + lienInvite(d.copier); return; }
  if (d.copierMessage) { const i = invites.find(x => x.id === d.copierMessage);
    await navigator.clipboard?.writeText(messageInvite(i, filtreEnvoi === 'relance')).catch(() => {});
    $('#m-copie').textContent = `Message de ${i.nom} copié.`; return; }
  if (d.copierAcces) { await navigator.clipboard?.writeText(lienEquipe(d.copierAcces)).catch(() => {}); $('#m-copie').textContent = 'Lien copié : ' + lienEquipe(d.copierAcces); return; }
  if (d.envoi) {   // le lien s'ouvre normalement (WhatsApp, SMS, messagerie) ; on note l'envoi ou la relance
    const i = invites.find(x => x.id === d.envoi), champ = filtreEnvoi === 'relance' && i.envoi ? 'relance' : 'envoi';
    return updateDoc(doc(db, `events/${E}/invites/${i.id}`), champ === 'relance' ? { relance: { le: serverTimestamp(), n: (i.relance?.n || 0) + 1, canal: d.canal } } : { envoi: { le: serverTimestamp(), canal: d.canal } });
  }
  if (d.carteLier) {   // réponse reçue par la carte imprimée : elle rejoint la fiche choisie
    const r = cartes.find(x => x.id === d.carteLier), i = invites.find(x => x.id === $(`#lier-${d.carteLier}`)?.value); if (!r || !i) return;
    await updateDoc(doc(db, `events/${E}/invites/${i.id}`), { ...reponseCarte(r, i.ceremonies), max: Math.max(i.max || 0, r.personnes - 1), reponduLe: serverTimestamp() });
    return deleteDoc(doc(db, `events/${E}/cartes/${r.id}`));
  }
  if (d.carteAjouter) {
    const r = cartes.find(x => x.id === d.carteAjouter); if (!r) return; const cles = C.map(c => c.cle);
    await setDoc(doc(db, `events/${E}/invites/${jeton()}`), { nom: r.nom, max: Math.max(0, r.personnes - 1), tel: '', email: '', groupe: '', ceremonies: cles, ...reponseCarte(r, cles), reponduLe: serverTimestamp(), creeLe: serverTimestamp() });
    return deleteDoc(doc(db, `events/${E}/cartes/${r.id}`));
  }
  if (d.carteOter) return deleteDoc(doc(db, `events/${E}/cartes/${d.carteOter}`));
  if (d.supprInvite) return deleteDoc(doc(db, `events/${E}/invites/${d.supprInvite}`));
  if (d.supprCer) { const L = [...C]; L.splice(+d.supprCer, 1); return updateDoc(doc(db, 'events', E), { ceremonies: L }); }
  if (d.supprPresence) { const p = presences.find(x => x.id === d.supprPresence); if (!p) return; await deleteObject(ref(storage, p.chemin)).catch(() => {}); return deleteDoc(doc(db, `events/${E}/presences/${p.id}`)); }
  if (d.supprPhoto) { const p = photos.find(x => x.id === d.supprPhoto); await deleteObject(ref(storage, p.chemin)).catch(() => {}); return deleteDoc(doc(db, `events/${E}/photos/${p.id}`)); }
  if (d.visiblePhoto) { const p = photos.find(x => x.id === d.visiblePhoto); return updateDoc(doc(db, `events/${E}/photos/${p.id}`), { visible: !p.visible }); }
  if (d.visibleMot) { ev.preventDefault(); const m = livre.find(x => x.id === d.visibleMot); return updateDoc(doc(db, `events/${E}/livre/${m.id}`), { visible: !m.visible }); }
  if (d.supprMot) { ev.preventDefault(); const m = livre.find(x => x.id === d.supprMot); if (m?.media) await deleteObject(ref(storage, m.media.chemin)).catch(() => {}); return deleteDoc(doc(db, `events/${E}/livre/${d.supprMot}`)); }
  if (d.suppr) return deleteDoc(doc(db, `events/${E}/${d.suppr}`));
  if (d.importer && apercuImport) {
    const l = apercuImport; apercuImport = null;
    await lots(l.map(i => b => b.set(doc(db, `events/${E}/invites/${jeton()}`), { ...i, reponses: {}, creeLe: serverTimestamp() })));
    msgImport = `${l.length} invités importés.`; rendre(); return;
  }
  if (d.annulerImport) { apercuImport = null; msgImport = ''; return rendre(); }
  if (d.tablesType) return lots(Array.from({ length: 10 }, (_, k) => b => b.set(doc(collection(db, `events/${E}/tables`)), { nom: `Table ${k + 1}`, places: 10, ordre: k + 1 })));
  if (d.supprTable) { await lots(invites.filter(i => i.table === d.supprTable).map(i => b => b.update(doc(db, `events/${E}/invites/${i.id}`), { table: '', tableNom: '' }))); return deleteDoc(doc(db, `events/${E}/tables/${d.supprTable}`)); }
  if (d.budgetType) return lots(POSTES.map(p => b => b.set(doc(collection(db, `events/${E}/budget`)), { poste: p, libelle: p, prevu: 0, paye: 0 })));
  if (d.prestaBudget) { const p = prestataires.find(x => x.id === d.prestaBudget);
    const poste = { Lieu: 'Lieu de réception', Traiteur: 'Traiteur et boissons', Photographe: 'Photo et vidéo', Vidéaste: 'Photo et vidéo', 'DJ ou orchestre': 'Musique et animation', Fleuriste: 'Décoration et fleurs', Décorateur: 'Décoration et fleurs', Pâtissier: 'Gâteau et douceurs', 'Coiffure et maquillage': 'Tenues, coiffure et beauté', 'Couturier ou créateur': 'Tenues, coiffure et beauté', 'Location de voitures': 'Transport', Officiant: 'Cérémonies (mairie, culte, coutumier, dot)' }[p.metier] || 'Divers';
    return addDoc(collection(db, `events/${E}/budget`), { poste, libelle: `${p.metier} · ${p.nom}`, prevu: +p.montant || 0, paye: +p.verse || 0, presta: p.id }); }
  if (d.planningType) return lots(planningType(evt.type, evt.date).map(x => b => b.set(doc(collection(db, `events/${E}/taches`)), x)));
  if (d.secret) return clicSecret(d.secret, E, fonctions, rendre);
  if (d.derouleType) return majDeroule([...(outils.deroule?.items || []), ...DEROULE_TYPE.map(([heure, titre, qui, pub]) => ({ heure, titre, lieu: '', qui, public: !!pub, cer: d.derouleType }))]);
  if (d.supprDeroule) { const L = [...(outils.deroule?.items || [])]; L.splice(+d.supprDeroule, 1); return majDeroule(L); }
  if (d.export) return exporter(d.export);
  if (d.payer) {
    if (!$('#c-cgv-paie')?.checked) { msgPaiement = 'Cochez l\'acceptation des conditions générales de vente.'; return rendre(); }
    const g = evt.type === 'mariage' ? tarifs.mariage : tarifs.evenement, formule = document.querySelector('[data-choix-formule]:checked')?.value;
    t.disabled = true; t.textContent = 'Ouverture du paiement sécurisé…'; msgPaiement = '';
    try {
      const r = await httpsCallable(fonctions, 'creerPaiement')({ eventId: E, formule, ajouts: [...choixOptions].filter(o => g.options[o]), debutImmediat: !!$('#c-debut-paie')?.checked, partenaire: window.codePartenaire ? window.codePartenaire() : '' });
      location.href = r.data.url;
    } catch (e) {
      // Les refus du serveur (formule, options, propriétaire) sont déjà rédigés en français ; le reste reçoit un message clair.
      console.error('Paiement', e);
      msgPaiement = ['functions/failed-precondition', 'functions/permission-denied', 'functions/unauthenticated', 'functions/not-found'].includes(e.code) ? e.message
        : 'Le paiement n\'a pas pu s\'ouvrir. Réessayez dans un instant ; si cela continue, écrivez à contact@maisonvivat.com.';
      t.disabled = false; rendre();
    }
    return;
  }
  if (d.jeux) {
    const brouillon = outils.quiz || {}, Q = lireQuestions(brouillon.quiz ?? modeleQuiz()), P = lireQuestions(brouillon.pronos ?? modelePronos()).map(({ q, choix }) => ({ q, choix }));
    const publiques = Q.map(({ q, choix }) => ({ q, choix }));
    if (d.jeux === 'ouvrir' || d.jeux === 'rouvrir') { await setDoc(doc(db, `events/${E}/partage/quiz`), { ouvert: true, revele: false, questions: publiques, pronos: P }); await deleteDoc(doc(db, `events/${E}/partage/classement`)).catch(() => {}); msgOption = 'Les jeux sont ouverts : vos invités les voient sur leur page.'; }
    if (d.jeux === 'fermer') { await setDoc(doc(db, `events/${E}/partage/quiz`), { ouvert: false, revele: false, questions: publiques, pronos: P }); msgOption = 'Jeux fermés.'; }
    if (d.jeux === 'reveler') {
      const quiz = jeuxRep.map(r => ({ prenom: r.prenom, score: Q.filter((x, i) => r.quiz?.[i] === x.bonne).length, sur: Q.length })).sort((x, y) => y.score - x.score);
      const pronos = P.map((x, i) => x.choix.map((_, k) => jeuxRep.filter(r => r.pronos?.[i] === k).length));
      await setDoc(doc(db, `events/${E}/partage/classement`), { quiz, pronos: Object.fromEntries(pronos.map((x, i) => [i, x])) });
      await setDoc(doc(db, `events/${E}/partage/quiz`), { ouvert: true, revele: true, questions: Q, pronos: P });
      msgOption = 'Réponses et classement révélés.';
    }
    return rendre();
  }
  if (d.supprTissu) { const c = partage.tenues || { tissus: [] }; const L = [...c.tissus]; L.splice(+d.supprTissu, 1); return setDoc(doc(db, `events/${E}/partage/tenues`), { tissus: L }, { merge: true }); }
  if (d.choisirPhoto) { photoPour = photoPour === d.choisirPhoto ? null : d.choisirPhoto; return rendre(); }
  if (d.merciEnvoye) return updateDoc(doc(db, `events/${E}/invites/${d.merciEnvoye}`), { merciEnvoye: serverTimestamp() });
  if (d.visibleAlbum) { const p = album.find(x => x.id === d.visibleAlbum); return updateDoc(doc(db, `events/${E}/album/${p.id}`), { visible: !p.visible }); }
  if (d.supprAlbum) { const p = album.find(x => x.id === d.supprAlbum); await deleteObject(ref(storage, p.chemin)).catch(() => {}); if (p.cheminApercu) await deleteObject(ref(storage, p.cheminApercu)).catch(() => {}); return deleteDoc(doc(db, `events/${E}/album/${p.id}`)); }
  if (d.zip) return toutTelecharger(t);
  if (d.supprLien) { const L = [...(outils.placement?.liens || [])]; L.splice(+d.supprLien, 1); return setDoc(doc(db, `events/${E}/outils/placement`), { liens: L }); }
  if (d.proposer) {
    const attendus = invites.filter(i => !declineTout(i)), r = proposerPlacement(attendus, tables, outils.placement?.liens || [], { garder: d.proposer === 'garder' });
    avantPlacement = Object.fromEntries(attendus.map(i => [i.id, i.table || '']));
    const changes = attendus.filter(i => (r.place[i.id] || '') !== (i.table || ''));
    await lots(changes.map(i => b => { const t = tables.find(x => x.id === r.place[i.id]); b.update(doc(db, `events/${E}/invites/${i.id}`), { table: t?.id || '', tableNom: t?.nom || '' }); }));
    msgPlacement = (r.infractions.length ? `⚠ ${r.infractions.length} contrainte${r.infractions.length > 1 ? 's' : ''} impossible${r.infractions.length > 1 ? 's' : ''} à respecter avec ces tables. ` : '')
      + `${changes.length} invité${changes.length > 1 ? 's' : ''} placé${changes.length > 1 ? 's' : ''} ou déplacé${changes.length > 1 ? 's' : ''}.`
      + (r.debordement.length ? ` Tables trop pleines : ${r.debordement.join(', ')} ; ajoutez des places ou une table.` : '');
    return rendre();
  }
  if (d.annulerPlacement && avantPlacement) {
    const avant = avantPlacement; avantPlacement = null; msgPlacement = 'Placement annulé.';
    await lots(invites.filter(i => i.id in avant && (i.table || '') !== avant[i.id]).map(i => b => { const t = tables.find(x => x.id === avant[i.id]); b.update(doc(db, `events/${E}/invites/${i.id}`), { table: t?.id || '', tableNom: t?.nom || '' }); }));
    return rendre();
  }
  if (d.retirerMembre) {
    await deleteDoc(doc(db, `events/${E}/equipe/${d.retirerMembre}`));
    if (d.retirerMembre === user.uid) { await deleteDoc(doc(db, `utilisateurs/${user.uid}/acces/${E}`)).catch(() => {}); location.href = 'organisateur.html'; }
  }
});

// Champs modifiés sur place : data-maj="collection/id/champ" (nombres convertis), cases à cocher, plan de table.
document.addEventListener('change', async ev => {
  const t = ev.target; if (!E) return;
  if (jeuxE && await jeuxE.change(t)) return;
  if (t.dataset.maj) { const [col, id, champ] = t.dataset.maj.split('/'), v = t.type === 'number' ? (t.value === '' ? 0 : +t.value) : t.value; return setDoc(doc(db, `events/${E}/${col}/${id}`), { [champ]: v }, { merge: true }); }
  if (t.dataset.choixFormule) { choixFormule = t.dataset.choixFormule; msgPaiement = ''; return rendre(); }
  if (t.dataset.choixOption) { t.checked ? choixOptions.add(t.dataset.choixOption) : choixOptions.delete(t.dataset.choixOption); msgPaiement = ''; return rendre(); }
  if (t.dataset.paye) return updateDoc(doc(db, `events/${E}/invites/${t.dataset.paye}`), { 'tenue.paye': t.checked });
  if (t.dataset.motMerci) return updateDoc(doc(db, `events/${E}/invites/${t.dataset.motMerci}`), { 'merci.mot': t.value.slice(0, 300) });
  if (t.id === 'i-album-photographe' && t.files.length) return deposerAlbum([...t.files]);
  if (t.dataset.cadrage) {
    const pos = { x: 50, y: 50, ...(evt.perso?.photoPos || {}) }; pos[t.dataset.cadrage] = +t.value;
    return updateDoc(doc(db, 'events', E), { 'perso.photoPos': pos });
  }
  if (t.dataset.musiqueSource || t.dataset.musiquePiste !== undefined || t.dataset.musiqueDepart || t.id === 'c-droits-musique') {
    const M = { ...(evt.perso?.musique || {}) };
    if (t.dataset.musiqueSource) { M.source = t.dataset.musiqueSource; if (M.source === 'piste' && !M.piste) M.piste = COLLECTIONS.find(x => x.slug !== evt.modele)?.slug; }
    if (t.dataset.musiquePiste !== undefined) M.piste = t.value;
    if (t.dataset.musiqueDepart) M.depart = t.dataset.musiqueDepart;
    if (t.id === 'c-droits-musique') M.attestation = t.checked ? new Date().toISOString() : '';
    // l'adresse jouée par la page de l'invitation (vide : la musique de la collection)
    M.url = M.source === 'piste' ? `../${M.piste}/musique.mp3` : M.source === 'perso' ? (M.fichier || '') : '';
    return updateDoc(doc(db, 'events', E), { 'perso.musique': M });
  }
  if (t.id === 'i-musique' && t.files[0]) {
    const f = t.files[0], m = $('#m-musique');
    if (!evt.perso?.musique?.attestation) { if (m) m.textContent = 'Cochez d’abord la case sur les droits du morceau.'; return; }
    if (f.size > 15 * 1024 * 1024) { if (m) m.textContent = 'Fichier trop lourd : 15 Mo au plus.'; return; }
    if (m) m.textContent = 'Envoi en cours…';
    const r = ref(storage, `events/${E}/musique/${Date.now()}.${(f.name.split('.').pop() || 'mp3').toLowerCase().replace(/[^a-z0-9]/g, '')}`);
    await uploadBytes(r, f, { contentType: f.type || 'audio/mpeg' });
    const url = await getDownloadURL(r);
    return updateDoc(doc(db, 'events', E), { 'perso.musique': { ...(evt.perso?.musique || {}), source: 'perso', fichier: url, url, nom: f.name.slice(0, 80) } });
  }
  if (t.dataset.tenueCouleur) {
    const [k, j] = t.dataset.tenueCouleur.split(':'), T = TENUES[evt.modele] || { h: [], f: [] }, C = { h: [...(evt.perso?.tenueCouleurs?.h || T.h)], f: [...(evt.perso?.tenueCouleurs?.f || T.f)] };
    C[k][+j] = t.value; return updateDoc(doc(db, 'events', E), { 'perso.tenueCouleurs': C });
  }
  if (t.dataset.photoInvit) {   // présentation choisie (le cadrage repart de zéro) ou cadrage
    const a = t.dataset.photoInvit;
    return updateDoc(doc(db, 'events', E), a === 'style' ? { 'perso.photoInvitationStyle': t.value, 'perso.photoInvitationPos': {} } : { ['perso.photoInvitationPos.' + a]: +t.value });
  }
  if (t.dataset.oterPhoto) return updateDoc(doc(db, 'events', E), { ['perso.' + t.dataset.oterPhoto]: '' });
  if (t.dataset.portraitPhoto && t.files[0]) {
    const r = ref(storage, `events/${E}/design/portrait-source-${Date.now()}.jpg`), m = $('#m-portrait'); t.disabled = true; m.textContent = 'Envoi de la photo…';
    try { const fichier = await reduirePhoto(t.files[0], 2400).catch(() => t.files[0]); await uploadBytes(r, fichier, { contentType: fichier.type || 'image/jpeg' });
      return await updateDoc(doc(db, 'events', E), { 'portrait.photo': await getDownloadURL(r), 'portrait.envoyeLe': serverTimestamp() }); }
    catch (e) { console.error(e); t.disabled = false; m.textContent = 'La photo n’a pas pu être envoyée. Réessayez dans un instant.'; return; }
  }
  if (t.dataset.photoPerso && t.files[0]) {
    // réduite avant l'envoi (une photo de téléphone fait souvent 4 à 8 Mo) : elle s'affiche tout de suite sur le faire-part
    const k = t.dataset.photoPerso, r = ref(storage, `events/${E}/design/${k}-${Date.now()}.jpg`), m = $('#m-lieu');
    t.disabled = true;
    const fichier = await reduirePhoto(t.files[0], 1800).catch(() => t.files[0]);
    await uploadBytes(r, fichier, { contentType: fichier.type || 'image/jpeg' });
    t.disabled = false;
    return updateDoc(doc(db, 'events', E), { ['perso.' + k]: await getDownloadURL(r) });
  }
  if (t.dataset.fait) return updateDoc(doc(db, `events/${E}/taches/${t.dataset.fait}`), { fait: t.checked, faitLe: t.checked ? aujourdhui() : '' });
  if (t.dataset.placer !== undefined) return placer(t.dataset.placer, t.value);
  if ('tablesVisibles' in t.dataset) return updateDoc(doc(db, 'events', E), { tablesVisibles: t.checked });
  if (t.dataset.renommerTable) { const id = t.dataset.renommerTable, nom = t.value.trim().slice(0, 40); if (!nom) return;
    await updateDoc(doc(db, `events/${E}/tables/${id}`), { nom });
    return lots(invites.filter(i => i.table === id).map(i => b => b.update(doc(db, `events/${E}/invites/${i.id}`), { tableNom: nom }))); }
  if (t.dataset.cer) {
    const [k, champ] = t.dataset.cer.split(':'), v = t.value.trim(), L = (evt.ceremonies || []).map(x => ({ ...x }));
    if (!L[+k] || (!v && (champ === 'nom' || champ === 'date'))) return rendre();   // nom et date obligatoires : on remet l'ancienne valeur
    L[+k][champ] = v;
    // la première cérémonie est celle du faire-part : sa date et son lieu restent ceux de l'événement
    return updateDoc(doc(db, 'events', E), { ceremonies: L, ...(+k === 0 && (champ === 'date' || champ === 'lieu') ? { [champ]: v } : {}) });
  }
  if (t.dataset.cerCouleur) {
    const [k, g, j] = t.dataset.cerCouleur.split(':'), L = (evt.ceremonies || []).map(x => ({ ...x })), T = TENUES[evt.modele] || { h: [], f: [] };
    const b = L[+k].tenueCouleurs || evt.perso?.tenueCouleurs || T;
    L[+k].tenueCouleurs = { h: [...(b.h || [])], f: [...(b.f || [])] }; L[+k].tenueCouleurs[g][+j] = t.value;
    return updateDoc(doc(db, 'events', E), { ceremonies: L });
  }
  if (t.dataset.cerPhoto && t.files[0]) {
    const k = +t.dataset.cerPhoto, r = ref(storage, `events/${E}/design/lieu-ceremonie-${k}-${Date.now()}.jpg`);
    t.disabled = true;
    const fichier = await reduirePhoto(t.files[0], 1800).catch(() => t.files[0]);
    await uploadBytes(r, fichier, { contentType: fichier.type || 'image/jpeg' });
    const L = (evt.ceremonies || []).map(x => ({ ...x })); L[k].photoLieu = await getDownloadURL(r);
    return updateDoc(doc(db, 'events', E), { ceremonies: L });
  }
  if (t.dataset.deroule) { const [k, champ] = t.dataset.deroule.split(':'), L = (outils.deroule?.items || []).map(x => ({ ...x })); L[+k][champ] = t.type === 'checkbox' ? t.checked : t.value; return majDeroule(L); }
  if (t.id === 'i-csv' && t.files[0]) { const f = $('#f-import'); f.texte.value = await t.files[0].text(); f.requestSubmit(); }
});
document.addEventListener('input', ev => {
  if (ev.target.id === 'chercher') { $('#trouvailles').innerHTML = trouvailles(ev.target.value); return; }
  if (ev.target.id === 'recherche') { recherche = ev.target.value; appliquerRecherche(); }
  if (ev.target.closest?.('#f-perso') && !ev.target.dataset.cadrage) {
    const f = Object.fromEntries(new FormData(ev.target.form)), w = document.querySelector('.fp-perso-apercu iframe')?.contentWindow;
    const perso = { ...(evt.perso || {}), ...Object.fromEntries(['chapeau', 'tenueTitre', 'tenue', 'reponse', 'merci', 'citation', 'phrase', 'histoire', 'hebergement'].map(k => [k, (f[k] ?? (evt.perso?.[k] || '')).trim()])) };
    w?.persoAppliquer?.({ ...evt, titre: f.titre || evt.titre, date: f.date || evt.date, lieu: f.lieu ?? evt.lieu, perso });
  }
  if (ev.target.dataset.cadrage) {   // le cadrage suit le curseur dans l'aperçu et sur la vignette, avant même l'enregistrement
    const v = k => (document.querySelector(`[data-cadrage=${k}]`) || {}).value ?? 50, pos = `${v('x')}% ${v('y')}%`;
    document.querySelector('.photo-couple')?.style.setProperty('object-position', pos);
    document.querySelector('.fp-perso-apercu iframe')?.contentDocument?.documentElement.style.setProperty('--photo-pos', pos);
  }
});

// La photo sur l'invitation 3D : l'aperçu suit la présentation et les curseurs, avant même l'enregistrement
function apercuPhoto3D() {
  const v = a => document.querySelector(`[data-photo-invit=${a}]`)?.value, pos = Object.fromEntries(['x', 'y', 'z'].filter(a => v(a) !== undefined).map(a => [a, +v(a)]));
  document.querySelector('.fp-perso-apercu iframe')?.contentWindow?.mvPhoto?.(evt.perso?.photoInvitation || '', document.querySelector('[data-photo-invit=style]:checked')?.value || 'cercle', pos);
}
document.addEventListener('input', ev => { if (ev.target.dataset.photoInvit && ev.target.dataset.photoInvit !== 'style') apercuPhoto3D(); });

// Glisser-déposer des convives d'une table à l'autre.
document.addEventListener('dragstart', ev => { const c = ev.target.closest?.('[data-glisser]'); if (c) { ev.dataTransfer.setData('text/plain', c.dataset.glisser); ev.dataTransfer.effectAllowed = 'move'; } });
document.addEventListener('dragover', ev => { const z = ev.target.closest?.('[data-deposer]'); if (z) { ev.preventDefault(); z.classList.add('survol'); } });
document.addEventListener('dragleave', ev => { const z = ev.target.closest?.('[data-deposer]'); if (z && !z.contains(ev.relatedTarget)) z.classList.remove('survol'); });
document.addEventListener('drop', ev => { const z = ev.target.closest?.('[data-deposer]'); if (!z) return; ev.preventDefault(); z.classList.remove('survol'); const id = ev.dataTransfer.getData('text/plain'); if (id) placer(id, z.dataset.deposer); });

document.addEventListener('submit', async ev => {
  if (!E) return; ev.preventDefault();
  const f = Object.fromEntries(new FormData(ev.target)), C = evt.ceremonies || [], id = ev.target.id;
  if (jeuxE && await jeuxE.envoi(id)) return;
  if (id === 'f-invite') {
    document.activeElement?.blur(); setTimeout(() => { $('#f-invite')?.nom.focus({ preventScroll: true }); }, 700);   // la liste se met à jour, puis on enchaîne sur le suivant
    const choisies = C.length > 1 && a('ceremonies') ? C.filter(c => f['c_' + c.cle]).map(c => c.cle) : C.map(c => c.cle);
    ev.target.reset();
    await setDoc(doc(db, `events/${E}/invites/${jeton()}`), { nom: f.nom.trim(), max: Math.max(0, +f.max || 0), tel: telephone(f.tel), email: f.email.trim(), groupe: f.groupe.trim(), ceremonies: choisies, reponses: {}, ...(f.langue ? { langue: f.langue } : {}), creeLe: serverTimestamp() });
  }
  if (id === 'f-import') { apercuImport = invitesDepuisCSV(lireCSV(f.texte || ''), C); if (!apercuImport.length) apercuImport = null; msgImport = apercuImport ? '' : 'Aucun invité reconnu : vérifiez qu\'il y a au moins une colonne de noms.'; document.activeElement?.blur(); rendre(); }
  if (id === 'f-messages') { await setDoc(doc(db, `events/${E}/outils/messages`), Object.fromEntries(Object.entries(f).filter(([k]) => /^(invitation|relance)(@[a-z]{2})?$/.test(k)))); if ($('#m-messages')) $('#m-messages').textContent = 'Messages enregistrés.'; }
  if (id === 'f-lien') {
    if (!f.a || !f.b || f.a === f.b) { msgPlacement = '⚠ Choisissez deux invités différents.'; return rendre(); }
    const L = (outils.placement?.liens || []).filter(l => !((l.a === f.a && l.b === f.b) || (l.a === f.b && l.b === f.a)));
    msgPlacement = ''; ev.target.reset();
    await setDoc(doc(db, `events/${E}/outils/placement`), { liens: [...L, { a: f.a, b: f.b, type: f.type }] });
  }
  if (id === 'f-table') { ev.target.reset(); await addDoc(collection(db, `events/${E}/tables`), { nom: f.nom.trim(), places: Math.max(1, +f.places || 10), ordre: tables.length + 1 }); }
  if (id === 'f-budget') { ev.target.reset(); await addDoc(collection(db, `events/${E}/budget`), { poste: f.poste, libelle: f.libelle.trim(), prevu: +f.prevu || 0, paye: 0 }); }
  if (id === 'f-presta') { ev.target.reset(); await addDoc(collection(db, `events/${E}/prestataires`), { metier: f.metier, nom: f.nom.trim(), tel: f.tel.trim(), email: f.email.trim(), montant: +f.montant || 0, verse: 0, statut: f.montant ? 'devis' : 'piste', notes: '' }); }
  if (id === 'f-cagnotte') {
    const lien = f.lien.trim();
    await updateDoc(doc(db, 'events', E), { cagnotte: { lien: /^https:\/\//.test(lien) ? lien : '', libelle: f.libelle.trim() || 'Participer à la cagnotte', texte: f.texte.trim() } });
    if ($('#m-cagnotte')) $('#m-cagnotte').textContent = lien && !/^https:\/\//.test(lien) ? 'Le lien doit commencer par https://' : 'Enregistré.';
  }
  if (id === 'f-cadeau') { ev.target.reset(); await addDoc(collection(db, `events/${E}/cadeaux`), { nom: f.nom.trim(), prix: +f.prix || 0, lien: /^https:\/\//.test(f.lien.trim()) ? f.lien.trim() : '', reservePar: null, creeLe: serverTimestamp() }); }
  if (id === 'f-tache') { ev.target.reset(); await addDoc(collection(db, `events/${E}/taches`), { titre: f.titre.trim(), echeance: f.echeance || '', fait: false, ordre: taches.length }); }
  if (id.startsWith('f-deroule')) { const cer = ev.target.dataset.cer; ev.target.reset(); await majDeroule([...(outils.deroule?.items || []), { heure: f.heure, titre: f.titre.trim(), lieu: f.lieu.trim(), qui: f.qui.trim(), public: true, cer }]); }
  if (id === 'f-jeux') {
    await setDoc(doc(db, `events/${E}/outils/quiz`), { quiz: f.quiz, pronos: f.pronos });
    if (partage.quiz?.ouvert && !partage.quiz?.revele) await setDoc(doc(db, `events/${E}/partage/quiz`), { ouvert: true, revele: false, questions: lireQuestions(f.quiz).map(({ q, choix }) => ({ q, choix })), pronos: lireQuestions(f.pronos).map(({ q, choix }) => ({ q, choix })) });
    msgOption = 'Questions enregistrées.'; document.activeElement?.blur(); rendre();
  }
  if (id === 'f-tissu') {
    const c = partage.tenues || { tissus: [], tailles: ['XS', 'S', 'M', 'L', 'XL', 'XXL'] }; ev.target.reset();
    await setDoc(doc(db, `events/${E}/partage/tenues`), { tailles: c.tailles || [], consigne: c.consigne || '', paiement: c.paiement || '', dateLimite: c.dateLimite || '', tissus: [...(c.tissus || []), { id: jeton().slice(0, 8), nom: f.nom.trim(), couleur: f.couleur, prix: +f.prix || 0, unite: f.unite, description: f.description.trim() }] });
  }
  if (id === 'f-tenues-reglages') {
    await setDoc(doc(db, `events/${E}/partage/tenues`), { tissus: partage.tenues?.tissus || [], tailles: f.tailles.split(',').map(x => x.trim()).filter(Boolean).slice(0, 20), dateLimite: f.dateLimite || '', consigne: f.consigne.trim(), paiement: f.paiement.trim() });
  }
  if (id === 'f-traditions') {
    const { guide, erreur } = lireTraditions(ev.target, ev.submitter?.value);
    if (erreur) { $('#m-traditions').textContent = erreur; return; }
    document.activeElement?.blur(); await updateDoc(doc(db, 'events', E), { guide: { ...guide, valideLe: guide.valide ? serverTimestamp() : null } }); return;
  }
  if (id === 'f-retouche') { document.activeElement?.blur(); await updateDoc(doc(db, 'events', E), { 'portrait.choix': 'retouche', 'portrait.mot': f.mot.trim().slice(0, 500) }); return; }
  if (id === 'f-merci') { await updateDoc(doc(db, 'events', E), { merci: { ...(evt.merci || {}), texte: f.texte.trim(), actif: 'actif' in f } }); }
  if (id === 'f-acces') { ev.target.reset(); await setDoc(doc(db, `events/${E}/acces/${jeton()}`), { role: f.role, nom: f.nom.trim(), creeLe: serverTimestamp() }); }
  if (id === 'f-perso') {
    const perso = { ...(evt.perso || {}), ...Object.fromEntries(['chapeau', 'tenueTitre', 'tenue', 'reponse', 'merci', 'citation', 'phrase', 'histoire', 'hebergement'].map(k => [k, (f[k] ?? (evt.perso?.[k] || '')).trim()])) };
    if ('surpriseMot' in f) { perso.surpriseMot = f.surpriseMot.trim().slice(0, 160); perso.sansEtapes = ETAPES_LIBRES.map(([k]) => k).filter(k => !('etape_' + k in f)); }
    if (SCENES_3D.includes(evt.modele) && (evt.design?.langues || []).length > 1) perso.trad = { ...(evt.perso?.trad || {}), ...traductions3D(f, perso) };
    if ('jeu' in f) perso.sansJeu = f.jeu === 'sans';
    if (evt.perso?.photo) perso.photo = evt.perso.photo;
    if (evt.perso?.nuancier) perso.nuancier = evt.perso.nuancier;
    if (evt.perso?.musique) perso.musique = evt.perso.musique;
    if (evt.perso?.photoPos) perso.photoPos = evt.perso.photoPos;
    const C2 = C.map((c, k) => k === 0 ? { ...c, date: f.date, lieu: f.lieu.trim() } : c);
    await updateDoc(doc(db, 'events', E), { titre: f.titre.trim(), date: f.date, lieu: f.lieu.trim(), ceremonies: C2, perso });
    const m = $('#m-perso'); if (m) m.textContent = 'Enregistré : votre faire-part est à jour.';
    return;
  }
  if (id === 'f-cer') {
    const cle = f.nom.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'ceremonie';
    ev.target.reset();
    await updateDoc(doc(db, 'events', E), { ceremonies: [...C, { cle: C.some(c => c.cle === cle) ? cle + '-' + C.length : cle, nom: f.nom, date: f.date, lieu: f.lieu }] });
  }
  if (id === 'f-reglages') {
    const langues = ['fr', ...Object.keys(LANGUES).filter(l => l !== 'fr' && ('lg_' + l) in f)], maxL = a('langue') ? 3 : 2;
    if (langues.length > maxL) { if ($('#m-reglages')) $('#m-reglages').textContent = `${maxL} langues au plus avec votre formule : décochez-en une.`; return; }
    await updateDoc(doc(db, 'events', E), { titre: f.titre, date: f.date, lieu: f.lieu, modele: f.modele.trim(), dateLimiteReponse: f.dateLimiteReponse || '', notifReponses: 'notifReponses' in f, sansMarque: !('marque' in f), 'design.langues': langues, 'design.langueDefaut': langues.includes(f.langueDefaut) ? f.langueDefaut : 'fr' });
    if ('live' in f) await setDoc(doc(db, `events/${E}/prive/config`), { live: f.live.trim() }, { merge: true });
    const code = a('code') ? (f.code || '').trim() : '';
    if (code) await updateDoc(doc(db, 'events', E), { codeAcces: code.toLowerCase() === 'aucun' ? '' : await empreinte(E, code) });
    if ($('#m-reglages')) $('#m-reglages').textContent = 'Enregistré.';
  }
});
