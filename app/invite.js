// Page personnelle d'un invité (lien invite.html?e=<événement>&g=<jeton>) : ses cérémonies et ses réponses,
// puis selon les options payées : pass d'entrée QR, infos de voyage, guide de la cérémonie, déroulé, direct, mur photo,
// livre d'or écrit, vocal ou vidéo, album en haute définition, jeux, tenues coordonnées, carte de remerciement ;
// sa table, si les organisateurs ont choisi de la montrer. Le tout dans la langue de l'invité (option langue).
import { prenom as appel } from './espace.js?v=11';
import { auth, db, storage, $, esc, heure, majuscule, LOCAL, PRET, bandeau } from './commun.js?v=8';
import { signInAnonymously, signOut, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
import { doc, getDoc, getDocs, setDoc, updateDoc, addDoc, deleteDoc, collection, query, where, onSnapshot, serverTimestamp } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-storage.js';
import { traduire, champ, LANGUES, LOCALES, RTL, langueChoisie, memoriserLangue, dateLangue } from './langues.js?v=19';
import { theme } from './themes.js?v=4';
import { decorJeux, varsJeux, ecritures } from './decor-jeux.js?v=1';
import { nomsFete } from './jeux-fetes.js?v=2';
import { preparer, versBlob, appliquerRetouche } from './retouche.js?v=2';

if (LOCAL) bandeau('Mode local · émulateurs Firebase, données de test');
const vue = $('#vue'), p = new URLSearchParams(location.search), E = p.get('e'), T = p.get('g');
let covoit = [], msgCovoit = '', cadeaux = [], msgMot = '', evt, inv, live = '', photos = [], mots = [], album = [], quiz = null, classement = null, mesJeux = null, coffre = null, salle = null, interlude = null, defis = null, dits = null, mesDits = null, defiVise = '', msgDefi = '', tenues = null, L = 'fr';
const a = o => evt?.options?.includes(o) || (['deroule', 'guide', 'merci'].includes(o) && evt?.type === 'mariage' && evt?.formule === 'prestige');
const t = x => traduire(L, x);
const dateLongue = d => dateLangue(d, L);
const euros = n => (Number(n) || 0).toLocaleString('fr-FR', { maximumFractionDigits: 2 }) + ' €';
const recents = l => l.sort((x, y) => (y.creeLe?.seconds || 0) - (x.creeLe?.seconds || 0));

if (!PRET) vue.innerHTML = '<p class="app-note">Le serveur n\'est pas encore branché pour la version en ligne.</p>';
else if (!E || !T) vue.innerHTML = '<p class="app-note">Ce lien d\'invitation est incomplet. Ouvrez le lien reçu en entier.</p>';
else demarrer().catch(() => vue.innerHTML = '<p class="app-note">Cette invitation est introuvable. Vérifiez le lien reçu.</p>');

// Connexion anonyme, puis rattachement du téléphone à la fiche de l'invité (une fois pour toutes).
async function rattacher() {
  const u = auth.currentUser || (await signInAnonymously(auth)).user;
  const m = doc(db, `events/${E}/membres/${u.uid}`), s = await getDoc(m);
  if (!s.exists()) return setDoc(m, { token: T });
  if (s.data().token !== T) { await signOut(auth); await signInAnonymously(auth); return rattacher(); }   // téléphone déjà relié à une autre invitation
}

// Direct filmé par les proches : un lecteur hors de la zone redessinée, monté une seule fois (sinon il repartirait à chaque réponse).
async function monterDirect() {
  if (!(await getDocs(collection(db, `events/${E}/cameras`)).catch(() => null))?.size) return;
  const bloc = document.createElement('section');
  bloc.className = 'app'; bloc.style.cssText = 'max-width:720px;margin:0 auto';
  bloc.innerHTML = `<div class="app-carte"><h2>${t('Le direct')}</h2><p class="app-note" style="margin-bottom:12px">${t('Vous ne pouvez pas venir ? Des proches filment la fête : suivez-la ici, en direct.')}</p><div id="direct-lecteur"></div></div>`;
  vue.after(bloc);
  const { lecteur } = await import('./direct.js?v=15');
  // tant que rien ne joue : l'affiche de l'invitation (le visuel de la collection, aux prénoms et à la date du couple)
  const m = evt.modele ? `../${evt.modele}/` : '';
  lecteur(bloc.querySelector('#direct-lecteur'), E, { t, affiche: { images: [m && m + 'ouverture-3d.jpg', m && m + 'ouverture.webp', evt.perso?.photo, m && m + 'photo.jpg'].filter(Boolean), titre: evt.titre, date: majuscule(dateLongue(evt.date)) } });
}

async function demarrer() {
  await auth.authStateReady();   // attendre l'état de connexion (l'ancienne attente pouvait rester bloquée quand il était déjà connu)
  await rattacher();
  evt = (await getDoc(doc(db, 'events', E))).data(); if (evt?.type && evt.type !== 'mariage') import('../_commun/fete3d.js?v=1').then(m => m.parlerDe(evt.type)).catch(() => {});
  appliquerRetouche(evt?.perso?.retouche);
  // Les hôtes ont retiré la mention « Maison Vivat » (Réglages) : seuls les liens légaux restent
  if (evt?.sansMarque) { const p = document.getElementById('pied-mv'), m = p?.querySelector('a[href*="utm_source=invitation"]'); if (m) { m.nextSibling?.remove(); m.remove(); } }
  // Parrainage : une ligne discrète au pied de la page pour les invités qui se marient aussi (code créé au paiement des mariés).
  if (!evt?.sansMarque && evt?.type === 'mariage' && /^MV-[A-Z0-9]{5}$/.test(evt.parrainage || '')) document.getElementById('pied-mv')?.insertAdjacentHTML('afterbegin',
    `<a href="https://maisonvivat.com/?utm_source=invitation&partenaire=${evt.parrainage}">Vous vous mariez aussi ? -10 % avec le code ${evt.parrainage}</a><br>`);
  if (evt?.formule === 'essai') { vue.innerHTML = '<div class="app-carte" style="text-align:center"><h2 class="serif">Cette invitation se prépare</h2><p class="app-note">Les hôtes mettent la dernière main à leur invitation. Revenez très vite.</p></div>'; return; }
  onSnapshot(doc(db, `events/${E}/invites/${T}`), s => { inv = s.data(); L = langueChoisie(evt.design?.langues || ['fr'], inv?.langue, evt.design?.langueDefaut); try { rendre(); } catch (e) { console.error('Affichage de la page invité', e); } }, e => console.error('Fiche invité', e));
  onSnapshot(collection(db, `events/${E}/cadeaux`), s => { cadeaux = s.docs.map(d => ({ id: d.id, ...d.data() })).sort((x, y) => (x.creeLe?.seconds || 0) - (y.creeLe?.seconds || 0)); rendre(); }, () => {});
  if (a('covoiturage')) onSnapshot(collection(db, `events/${E}/covoiturage`), s => { covoit = s.docs.map(d => ({ id: d.id, ...d.data() })); rendre(); }, () => {});
  if (a('direct')) { live = (await getDoc(doc(db, `events/${E}/prive/config`))).data()?.live || ''; rendre(); if (!live) monterDirect(); }
  if (a('murphoto') || a('jeux') || a('jeuxduo')) onSnapshot(query(collection(db, `events/${E}/photos`), where('visible', '==', true)), s => { photos = recents(s.docs.map(d => ({ id: d.id, ...d.data() }))); rendreGalerie(); rendreJeux(); });
  if (a('livredor') || a('livreaudio')) onSnapshot(query(collection(db, `events/${E}/livre`), where('visible', '==', true)), s => { mots = recents(s.docs.map(d => ({ id: d.id, ...d.data() }))); rendreMots(); });
  if (a('album')) onSnapshot(query(collection(db, `events/${E}/album`), where('visible', '==', true)), s => { album = recents(s.docs.map(d => ({ id: d.id, ...d.data() }))); rendreAlbum(); });
  if (a('jeux') || a('jeuxduo')) {   // Signature : les défis photo et le quiz
    onSnapshot(doc(db, `events/${E}/partage/quiz`), s => { quiz = s.data() || null; rendreJeux(); });
    onSnapshot(doc(db, `events/${E}/partage/classement`), s => { classement = s.data() || null; rendreJeux(); });
    onSnapshot(doc(db, `events/${E}/jeuxReponses/${T}`), s => { mesJeux = s.data() || null; rendreJeux(); }, () => {});
    onSnapshot(doc(db, `events/${E}/partage/defis`), s => { defis = s.data()?.ouvert ? s.data() : null; rendreJeux(); });
  }
  if (a('jeux')) {
    if (evt.type === 'gender') { const vuLe = Date.now(); onSnapshot(doc(db, `events/${E}/partage/revelation`), s => { const r = s.data(); if (r?.sexe) import('./revelation.js?v=1').then(m => m.montrer(r.sexe, !r.le || r.le.toMillis() > vuLe - 15e3)); }); }
    onSnapshot(doc(db, `events/${E}/partage/escape`), s => { coffre = s.data()?.ouvert ? s.data() : null; rendreJeux(); });
    onSnapshot(doc(db, `events/${E}/partage/interlude`), s => { interlude = s.data()?.actif ? s.data() : null; signalerInterlude(); });
    onSnapshot(doc(db, `events/${E}/partage/salle`), s => { salle = s.data()?.ouvert ? s.data() : null; rendreJeux(); });
    onSnapshot(doc(db, `events/${E}/partage/dits`), s => { dits = s.data()?.ouvert ? s.data() : null; rendreJeux(); });
    onSnapshot(doc(db, `events/${E}/ditsReponses/${T}`), s => { mesDits = s.data() || null; rendreJeux(); }, () => {});
  }
  if (a('tenues')) onSnapshot(doc(db, `events/${E}/partage/tenues`), s => { tenues = s.data() || null; rendre(); });
}

const lienPerso = () => new URL(`invite.html?e=${encodeURIComponent(E)}&g=${encodeURIComponent(T)}`, location.href).href;
const embed = u => { const m = u.match(/(?:youtu\.be\/|v=|embed\/|live\/)([\w-]{11})/); return m ? `https://www.youtube-nocookie.com/embed/${m[1]}` : u; };
// Arrivée de loin (toutes formules, 26/12) : on recueille et on prévient le couple, rien d'autre. Les anciennes cases (hébergement, visa) valent « oui ».
const besoinAide = v => !!(v?.aide || v?.hebergement || v?.visa), motAide = v => v?.mot || [v?.hebergement && t('Hébergement'), v?.visa && t('Lettre pour un visa')].filter(Boolean).join(', ');
const enSaisie = () => document.activeElement?.closest('#f-reponse, #f-voyage, #f-mot, #f-jeux, #f-dits, #f-tenue') && document.activeElement.matches('input, textarea, select');

function rendre() {
  if (!inv || !evt) return;
  if (enSaisie()) return;   // ne pas effacer une saisie en cours
  const mesC = (evt.ceremonies || []).filter(c => inv.ceremonies?.includes(c.cle));
  const prenom = appel(inv.nom), langues = evt.design?.langues || ['fr'];
  const guide = a('guide') && evt.guide?.valide ? evt.guide : null;   // seulement ce que le couple a écrit ET validé
  const merci = a('merci') && evt.merci?.actif ? evt.merci : null;
  document.documentElement.lang = L; document.documentElement.dir = RTL.includes(L) ? 'rtl' : 'ltr';
  vue.innerHTML = `${langues.length > 1 ? `<div class="langues-invite">${langues.map(l => `<button type="button" data-langue="${l}" class="${l === L ? 'actif' : ''}">${esc(LANGUES[l])}</button>`).join('')}</div>` : ''}
    ${merci ? `<div class="carte-merci" style="--accent-carte:${esc(carteCouleur())}">${inv.merci?.photo ? `<img src="${esc(inv.merci.photo)}" alt="">` : ''}<div><span class="etq">${t('Merci')}</span><h2 class="serif">${esc(prenom)},</h2>
      ${(champ(merci, 'texte', L) || '').split(/\n{2,}/).map(x => `<p>${esc(x)}</p>`).join('')}${inv.merci?.mot ? `<p class="mot-perso">« ${esc(inv.merci.mot)} »</p>` : ''}<p class="signature">${esc(evt.titre)}</p></div></div>` : ''}
    <div style="text-align:center;margin:20px 0 30px"><span class="etq">${t('Votre invitation')}</span><h1 class="serif">${esc(evt.titre)}</h1>
      <p class="app-note">${esc(majuscule(dateLongue(mesC.length && mesC.length < (evt.ceremonies || []).length && mesC[0].date ? mesC[0].date : evt.date)))}</p>
      <a class="btn clair" style="margin-top:18px" href="fp.html?e=${encodeURIComponent(E)}&g=${encodeURIComponent(T)}">${t('Ouvrir le faire-part')}</a></div>
    <form class="app-carte" id="f-reponse"><h2>${t('Bonjour')} ${esc(prenom)}</h2><p class="app-note">${mesC.length > 1 ? t('Vous êtes invité(e) aux moments suivants. Merci de répondre pour chacun.') : t('Merci de nous dire si vous serez présent(e).')}</p>
      ${mesC.map(c => `<div class="ceremonie"><div><h3>${esc(champ(c, 'nom', L))}</h3><p>${esc(majuscule(dateLongue(c.date)))} ${t('à')} ${heure(c.date)}<br>${esc(c.lieu)} · <a class="lien-or" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.lieu)}">${t('plan')}</a></p></div>
        <div class="choix-rep" data-cer="${esc(c.cle)}"><button type="button" data-r="oui" class="${inv.reponses?.[c.cle] === 'oui' ? 'choisi' : ''}">${t('Je serai là')}</button><button type="button" data-r="non" class="${inv.reponses?.[c.cle] === 'non' ? 'choisi' : ''}">${t('Je ne pourrai pas')}</button></div></div>`).join('')}
      <div class="app-grille" style="margin-top:16px">
        ${inv.max ? `<label>${t('Accompagnants')}<select name="accompagnants">${Array.from({ length: inv.max + 1 }, (_, k) => `<option ${k === (inv.accompagnants || 0) ? 'selected' : ''}>${k}</option>`).join('')}</select></label>` : ''}
        <label>${t('Régime, allergies')}<input name="regime" maxlength="120" value="${esc(inv.regime || '')}"></label></div>
      <label>${t(evt.type === 'mariage' ? 'Un mot pour les mariés' : 'Un mot pour les organisateurs')}<textarea name="message" rows="2" maxlength="500">${esc(inv.message || '')}</textarea></label>
      ${evt.dateLimiteReponse && !inv.reponduLe ? `<p class="app-note" style="margin-top:12px">${t('Merci de répondre avant le')} ${esc(dateLongue(evt.dateLimiteReponse + 'T12:00'))}.</p>` : ''}
      <button class="btn" style="margin-top:14px">${t('Envoyer ma réponse')}</button><p class="ok-msg" id="m-rep">${inv.reponduLe ? t('Réponse bien reçue, merci. Vous pouvez la modifier à tout moment.') : ''}</p></form>
    ${a('etranger') ? `<form class="app-carte" id="f-voyage"><h2>${t('Vous venez de loin ?')}</h2><p class="app-note" style="margin-bottom:12px">${t("Dites-nous quand vous arrivez, et si vous avez besoin d'aide.")}</p>
      <div class="app-grille"><label>${t("Date d'arrivée")}<input name="date" type="date" value="${esc(inv.arrivee?.date || '')}"></label><label>${t('Vol ou train')}<input name="vol" maxlength="40" value="${esc(inv.arrivee?.vol || '')}"></label></div>
      <fieldset class="aide-voyage"><legend>${t("Besoin d'aide ?")}</legend><div class="coches"><label><input type="radio" name="aide" value="non" ${besoinAide(inv.arrivee) ? '' : 'checked'}>${t('Non')}</label><label><input type="radio" name="aide" value="oui" ${besoinAide(inv.arrivee) ? 'checked' : ''}>${t('Oui')}</label></div>
        <label class="mot-aide">${t('Dites-nous en un mot')}<textarea name="mot" rows="3" maxlength="500" placeholder="${esc(t('Un logement, un trajet, une lettre pour un visa…'))}">${esc(motAide(inv.arrivee))}</textarea></label></fieldset>
      <button class="btn clair">${t('Enregistrer')}</button><p class="ok-msg" id="m-voyage"></p></form>` : ''}
    ${a('covoiturage') ? blocCovoit(prenom) : ''}
    ${a('qr') ? `<div class="app-carte qr"><h2>${t("Votre pass d'entrée")}</h2><div id="qr"></div><p class="app-note">${t("Présentez ce code à l'entrée. Il est personnel")}${inv.max ? ` ${t('et vaut pour vous et')} ${inv.max} ${t(inv.max > 1 ? 'accompagnants' : 'accompagnant')}` : ''}.</p>${inv.entree ? `<p class="ok-msg">${t('Entrée validée à')} ${heure(inv.entree.toDate())}. ${t('Bonne fête !')}</p>` : ''}</div>` : ''}
    ${evt.tablesVisibles && inv.tableNom ? `<div class="app-carte" id="table" style="text-align:center"><span class="etq">${t('Votre table')}</span><h2 style="font-size:34px;margin:6px 0 0">${esc(inv.tableNom)}</h2></div>` : ''}
    ${guide ? `<div class="app-carte"><h2>${esc(t('Nos traditions'))}</h2>${champ(guide, 'intro', L) ? `<p class="app-note" style="margin-bottom:12px">${esc(champ(guide, 'intro', L))}</p>` : ''}
      ${(champ(guide, 'texte', L) || '').split(/\n{2,}/).map(b => b.split('\n').filter(x => x.trim())).filter(b => b.length).map(([titre, ...l], k) => `<div class="etape-guide"><h3>${esc(titre)}</h3>${l.map(x => /^\s*(conseil|tip|consejo|dica|konsèy)\s*:/i.test(x) ? `<p class="conseil"><b>${t('Bon à savoir')}</b> ${esc(x.replace(/^[^:]*:\s*/, ''))}</p>` : `<p>${esc(x)}</p>`).join('')}</div>`).join('')}</div>` : ''}
    ${a('deroule') ? deroule(mesC) : ''}
    ${a('tenues') && tenues?.tissus?.length ? formTenue() : ''}
    ${evt.cagnotte?.lien || cadeaux.length ? `<div class="app-carte" id="cadeaux"><h2>${t('Liste et cagnotte')}</h2><p class="app-note" style="margin-bottom:12px">${esc(evt.cagnotte?.texte || t('Votre présence est notre plus beau cadeau. Pour ceux qui le souhaitent :'))}</p>
      ${/^https:\/\//.test(evt.cagnotte?.lien || '') ? `<a class="btn" href="${esc(evt.cagnotte.lien)}" target="_blank" rel="noopener">${esc(evt.cagnotte.libelle || t('Participer à la cagnotte'))}</a>` : ''}
      ${cadeaux.length ? `<ul class="liste-cadeaux" style="list-style:none;margin-top:14px;display:grid;gap:10px">${cadeaux.map(c => `<li style="display:flex;justify-content:space-between;gap:10px;align-items:center;padding:10px 12px;border:1px solid rgba(0,0,0,.08);border-radius:10px;${c.reservePar && c.reservePar !== T ? 'opacity:.5' : ''}">
        <span><b>${/^https:\/\//.test(c.lien || '') ? `<a href="${esc(c.lien)}" target="_blank" rel="noopener">${esc(c.nom)}</a>` : esc(c.nom)}</b>${c.prix ? ` · ${euros(c.prix)}` : ''}</span>
        ${!c.reservePar ? `<button class="btn petit" data-reserver="${c.id}">${t("Je l'offre")}</button>` : c.reservePar === T ? `<button class="btn petit clair" data-liberer="${c.id}">${t('Annuler')}</button>` : `<span class="app-note">${t('Déjà offert')}</span>`}</li>`).join('')}</ul>
        <p class="app-note" style="margin-top:10px">${t("Réservez le cadeau que vous offrez : les autres invités le verront pris. Vous l'achetez où vous voulez.")}</p>` : ''}</div>` : ''}
    ${a('jeux') || a('jeuxduo') ? `<div id="jeux"></div>` : ''}
    ${a('direct') && live ? `<div class="app-carte"><h2>${t('Le direct')}</h2><p class="app-note" style="margin-bottom:12px">${t('Vous ne pouvez pas venir ? Suivez la cérémonie ici, en direct.')}</p><div class="video"><iframe src="${esc(embed(live))}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen title="Direct"></iframe></div></div>` : ''}
    ${a('murphoto') ? `<div class="app-carte"><h2>${t('Le mur photo')}</h2><p class="app-note" style="margin-bottom:12px">${t("Partagez vos photos de la fête : elles s'affichent sur le mur.")}</p>
      <label class="btn clair" style="display:inline-block;cursor:pointer">${t('Ajouter des photos')}<input type="file" accept="image/*" multiple id="i-photo" hidden></label> <a class="btn clair" style="display:inline-block" href="mur.html?e=${encodeURIComponent(E)}&g=${encodeURIComponent(T)}" target="_blank" rel="noopener">${t('Voir le mur en grand')}</a><p class="ok-msg" id="m-photo"></p><div class="galerie" id="galerie" style="margin-top:14px"></div></div>` : ''}
    ${a('album') ? `<div class="app-carte"><h2>${t("L'album")}</h2><p class="app-note" style="margin-bottom:12px">${t('Les photos de la fête, en haute définition. Ajoutez les vôtres en qualité originale.')}</p>
      <label class="btn clair" style="display:inline-block;cursor:pointer">${t("Ajouter à l'album")}<input type="file" accept="image/*" multiple id="i-album" hidden></label><p class="ok-msg" id="m-album"></p><div class="galerie" id="album" style="margin-top:14px"></div></div>` : ''}
    ${a('livredor') || a('livreaudio') ? `<form class="app-carte" id="f-mot"><h2>${t("Le livre d'or")}</h2><label>${t('Votre prénom')}<input name="de" maxlength="60" required value="${esc(prenom)}"></label>
      <label style="margin-top:10px">${t('Votre message')}<textarea name="texte" rows="3" maxlength="1000"></textarea></label><button class="btn clair" style="margin-top:12px">${t("Signer le livre d'or")}</button>
      <div class="enregistreur" id="enregistreur"><button type="button" class="btn petit clair" data-enregistrer="audio">${t('Laisser un message vocal')}</button>${a('livredor') ? `<button type="button" class="btn petit clair" data-enregistrer="video">${t('Laisser une vidéo')}</button>` : ''}
        <label class="lien-or" style="cursor:pointer">${t('ou choisir un fichier')}<input type="file" accept="${a('livredor') ? 'audio/*,video/*' : 'audio/*'}" id="i-media" hidden></label></div>
      <p class="ok-msg" id="m-mot">${esc(msgMot)}</p><div id="mots" style="margin-top:14px"></div></form>` : ''}`;
  // Le pass contient le lien personnel : l'appareil photo de n'importe quel téléphone l'ouvre, et le scanner de l'entrée le reconnaît.
  if (a('qr') && window.qrcode) { const q = qrcode(0, 'M'); q.addData(lienPerso()); q.make(); $('#qr').innerHTML = q.createImgTag(5, 8, "Pass d'entrée"); }
  else if (a('qr')) $('#qr').innerHTML = '<p class="app-erreur">Le pass n\'a pas pu s\'afficher. Rechargez la page.</p>';
  rendreGalerie(); rendreMots(); rendreAlbum(); rendreJeux();
}
const carteCouleur = () => evt.design?.palette?.accent || theme(evt.design?.theme || 'ivoire').palette.accent;

// ── Tenues coordonnées : l'invité choisit son tissu, sa quantité et sa taille ; le règlement est noté par les organisateurs.
// ── Covoiturage : chacun dit d'où il part ; les trajets sont classés du plus proche au plus lointain de son propre départ ──
const km = (a, b) => { const R = 6371, r = x => x * Math.PI / 180, dLa = r(b.lat - a.lat), dLo = r(b.lng - a.lng);
  return 2 * R * Math.asin(Math.sqrt(Math.sin(dLa / 2) ** 2 + Math.cos(r(a.lat)) * Math.cos(r(b.lat)) * Math.sin(dLo / 2) ** 2)); };
// Adresse → coordonnées : la Base adresse nationale (France), puis OpenStreetMap pour l'étranger.
async function localiser(adresse) {
  try {
    const r = await (await fetch(`https://api-adresse.data.gouv.fr/search/?q=${encodeURIComponent(adresse)}&limit=1`)).json(), f = r.features?.[0];
    if (f && f.properties.score > 0.45) return { lat: f.geometry.coordinates[1], lng: f.geometry.coordinates[0] };
  } catch {}
  const o = await (await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(adresse)}`, { headers: { 'Accept-Language': 'fr' } })).json();
  if (o?.[0]) return { lat: +o[0].lat, lng: +o[0].lon };
  throw new Error('introuvable');
}
// Un interlude vient d'être lancé en salle : le signal passe devant tout, une fois
function signalerInterlude() {
  document.getElementById('interlude')?.remove(); if (!interlude) return; navigator.vibrate?.([60, 80, 60]);
  document.body.insertAdjacentHTML('beforeend', `<a id="interlude" class="interlude" href="interlude.html?e=${encodeURIComponent(E)}&g=${encodeURIComponent(T)}"><b>${t('Un interlude commence')}</b><i class="btn">${t('Participer')}</i></a>`);
}
function blocCovoit(prenom) {
  const moi = covoit.find(x => x.id === T), autres = covoit.filter(x => x.id !== T);
  const tri = l => moi ? l.map(x => ({ ...x, d: km(moi, x) })).sort((p, q) => p.d - q.d) : l;
  const carte = x => `<li class="trajet"><div><b>${esc(x.prenom)}</b> · ${esc(x.depart)}${x.d != null ? ` <span class="app-note">(${x.d < 1 ? t('tout près') : Math.round(x.d) + ' km'})</span>` : ''}
      <p class="app-note">${x.sens === 'propose' ? `${x.places} ${t(x.places > 1 ? 'places' : 'place')}` : t('cherche une place')}${x.heure ? ` · ${esc(x.heure)}` : ''}</p></div>
      ${/^[+\d][\d .-]{5,}$/.test(x.contact || '') ? `<a class="btn petit clair" href="tel:${esc(x.contact.replace(/[ .-]/g, ''))}">${t('Appeler')}</a>` : ''}</li>`;
  const offres = tri(autres.filter(x => x.sens === 'propose' && x.places > 0)), demandes = tri(autres.filter(x => x.sens === 'cherche'));
  return `<form class="app-carte" id="f-covoit"><h2 id="covoiturage">${t('Covoiturage')}</h2><p class="app-note" style="margin-bottom:12px">${t("Vous avez de la place, ou vous en cherchez une ? Indiquez d'où vous partez : les trajets les plus proches de chez vous s'affichent en premier.")}</p>
    <div class="choix-rep"><label><input type="radio" name="sens" value="propose" ${moi?.sens !== 'cherche' ? 'checked' : ''}> ${t("J'ai de la place")}</label><label><input type="radio" name="sens" value="cherche" ${moi?.sens === 'cherche' ? 'checked' : ''}> ${t('Je cherche une place')}</label></div>
    <div class="app-grille" style="margin-top:10px"><label>${t('Je pars de (ville ou adresse)')}<input name="depart" required maxlength="160" value="${esc(moi?.depart || '')}" placeholder="Montreuil"></label>
      <label>${t('Places libres')}<select name="places">${[1, 2, 3, 4, 5, 6].map(n => `<option ${n === (moi?.places || 2) ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
      <label>${t('Heure de départ')}<input name="heure" maxlength="40" value="${esc(moi?.heure || '')}" placeholder="13 h 30"></label>
      <label>${t('Téléphone (visible des invités, facultatif)')}<input name="contact" maxlength="40" value="${esc(moi?.contact || '')}" inputmode="tel"></label></div>
    <button class="btn clair" style="margin-top:12px">${t(moi ? 'Mettre à jour' : 'Publier mon trajet')}</button>${moi ? `<button type="button" class="btn petit clair" data-retirer-covoit="1" style="margin:12px 0 0 8px">${t('Retirer')}</button>` : ''}
    <p class="${msgCovoit.startsWith('!') ? 'app-erreur' : 'ok-msg'}">${esc(msgCovoit.replace(/^!/, ''))}</p>
    ${offres.length ? `<h3 style="margin-top:18px">${t('Ils ont de la place')}</h3><ul class="trajets">${offres.map(carte).join('')}</ul>` : ''}
    ${demandes.length ? `<h3 style="margin-top:18px">${t('Ils cherchent une place')}</h3><ul class="trajets">${demandes.map(carte).join('')}</ul>` : ''}
    ${!offres.length && !demandes.length ? `<p class="app-note" style="margin-top:14px">${t('Aucun trajet pour le moment.')}</p>` : ''}</form>`;
}

function formTenue() {
  const c = inv.tenue || {}, tissu = tenues.tissus.find(x => x.id === c.tissu);
  return `<form class="app-carte" id="f-tenue"><h2>${t('Les tenues')}</h2>${tenues.consigne ? `<p class="app-note" style="margin-bottom:12px">${esc(tenues.consigne)}</p>` : ''}
    <div class="tissus">${tenues.tissus.map(x => `<label class="tissu ${x.id === c.tissu ? 'choisi' : ''}"><input type="radio" name="tissu" value="${esc(x.id)}" ${x.id === c.tissu ? 'checked' : ''} required>
      <i style="background:${esc(x.couleur || '#ccc')}"></i><b>${esc(x.nom)}</b><small>${esc(euros(x.prix))} / ${esc(x.unite || 'pièce')}${x.description ? ` · ${esc(x.description)}` : ''}</small></label>`).join('')}</div>
    <div class="app-grille" style="margin-top:12px"><label>${t('Quantité')}<input name="qte" type="number" min="1" max="20" value="${c.qte || 1}"></label>
      ${tenues.tailles?.length ? `<label>${t('Votre taille')}<select name="taille">${tenues.tailles.map(x => `<option ${x === c.taille ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></label>` : ''}</div>
    <label>${t('Précisions (mesures, couleur…)')}<input name="note" maxlength="200" value="${esc(c.note || '')}"></label>
    <button class="btn clair" style="margin-top:12px">${t('Commander')}</button>
    ${c.tissu ? `<p class="${c.paye ? 'ok-msg' : 'app-note'}" style="margin-top:10px">${esc(tissu?.nom || '')} × ${c.qte} · ${esc(euros((tissu?.prix || 0) * (c.qte || 1)))} · <b>${c.paye ? t('Payé') : t('À régler')}</b>${!c.paye && tenues.paiement ? ` · ${esc(tenues.paiement)}` : ''}${tenues.dateLimite ? ` · ${t('Avant le')} ${esc(dateLongue(tenues.dateLimite))}` : ''}</p>` : ''}
    <p class="ok-msg" id="m-tenue"></p></form>`;
}

// ── Jeux : quiz sur les mariés et pronostics ; les réponses restent modifiables jusqu'à la révélation.
// Le décor de l'invitation 3D, les écritures et les noms habillent les jeux
function enteteJeux() { const d = decorJeux(evt), z = $('#jeux'); ecritures(d); z.className = 'jeux-habit'; z.style.cssText = varsJeux(d); return `<div class="jeux-lieu">${d.img ? `<img src="${esc(d.img)}" alt="">` : ''}<p>${esc(nomsFete(evt))}</p></div>`; }
function rendreJeux() {
  const z = $('#jeux'); if (!z || enSaisie()) return;
  const autres = cartesJeux();
  if (!quiz || (!quiz.ouvert && !quiz.revele)) { z.innerHTML = autres ? enteteJeux() + autres : `${enteteJeux()}<div class="app-carte"><h2>${t('Les jeux')}</h2><p class="app-note">${t('Les jeux ouvrent bientôt.')}</p></div>`; return; }
  const Q = quiz.questions || [], P = quiz.pronos || [], m = mesJeux || {};
  const choix = (nom, i, q, val, bonne) => `<div class="question"><p><b>${esc(champ(q, 'q', L))}</b></p><div class="choix-rep">${(q.choix || []).map((c, k) => `<label class="${val === k ? 'choisi' : ''} ${bonne === k ? 'bonne' : ''}"><input type="radio" name="${nom}${i}" value="${k}" ${val === k ? 'checked' : ''} ${quiz.revele ? 'disabled' : ''} hidden>${esc(c)}</label>`).join('')}</div></div>`;
  const score = quiz.revele ? Q.filter((q, i) => m.quiz?.[i] === q.bonne).length : null;
  z.innerHTML = `${enteteJeux()}${autres}<form class="app-carte" id="f-jeux"><h2>${t('Les jeux')}</h2>${quiz.revele ? `<p class="ok-msg">${t('Les réponses sont révélées.')}${Q.length ? ` ${t('Votre score')} : <b>${score} / ${Q.length}</b>` : ''}</p>` : ''}
    ${Q.length ? `<h3 class="serif" style="font-size:22px;margin:10px 0">${t('Le quiz')}</h3>${Q.map((q, i) => choix('q', i, q, m.quiz?.[i], quiz.revele ? q.bonne : -1)).join('')}` : ''}
    ${P.length ? `<h3 class="serif" style="font-size:22px;margin:16px 0 10px">${t('Les pronostics')}</h3>${P.map((q, i) => choix('p', i, q, m.pronos?.[i], -1) + (quiz.revele && classement?.pronos?.[i] ? `<p class="app-note">${q.choix.map((c, k) => `${esc(c)} : ${classement.pronos[i][k] || 0}`).join(' · ')}</p>` : '')).join('')}` : ''}
    ${quiz.revele ? '' : `<button class="btn clair" style="margin-top:12px">${t('Valider mes réponses')}</button>`}<p class="ok-msg" id="m-jeux">${mesJeux && !quiz.revele ? t('Réponses enregistrées. Vous pouvez les changer jusqu\'à la révélation.') : ''}</p>
    ${quiz.revele && classement?.quiz?.length ? `<h3 class="serif" style="font-size:22px;margin:16px 0 8px">${t('Le classement')}</h3><ol class="classement">${classement.quiz.slice(0, 10).map(x => `<li><span>${esc(x.prenom)}</span><b>${x.score} / ${x.sur}</b></li>`).join('')}</ol>` : ''}</form>`;
}

// Le coffre (page à part, coffre.html), les défis photo et « Qui a dit ça ? » : visibles seulement quand le couple les ouvre.
function cartesJeux() {
  const noms = dits?.choix || [], m = mesDits?.dits || {}, D = dits?.dits || [];
  return `${salle ? `<a class="app-carte carte-coffre" href="salle.html?e=${encodeURIComponent(E)}&g=${encodeURIComponent(T)}"><img src="salle/gateau.webp?v=1" alt=""><span><b>${t('La salle de jeux')}</b>${t('Un gâteau à empiler, des paires à retrouver, un bingo et des mots mêlés.')}<i class="btn">${t('Jouer')}</i></span></a>` : ''}${coffre ? `<a class="app-carte carte-coffre" href="coffre.html?e=${encodeURIComponent(E)}&g=${encodeURIComponent(T)}"><img src="coffre/ferme.webp" alt=""><span><b>${t(evt.type && evt.type !== 'mariage' ? 'Le secret du coffre' : 'Le secret des mariés')}</b>${t('Des énigmes à résoudre avec votre table, un coffre à ouvrir.')}<i class="btn">${t('Commencer')}</i></span></a>` : ''}
    ${defis?.liste?.length ? `<div class="app-carte"><h2>${t('Les défis photo')}</h2><ul class="defis">${defis.liste.map((x, i) => { const p = photos.find(y => y.token === T && y.defi === x); return `<li>${p ? `<img src="${esc(p.url)}" alt="">` : ''}<span>${esc(x)}</span><label class="btn petit${p ? ' clair' : ''}">${t(p ? 'Refaire' : 'Ajouter ma photo')}<input type="file" accept="image/*" data-defi="${i}" hidden></label></li>`; }).join('')}</ul><p class="ok-msg" role="status">${esc(msgDefi)}</p></div>` : ''}
    ${D.length ? `<form class="app-carte" id="f-dits"><h2>${t('Qui a dit ça ?')}</h2>${dits.revele ? `<p class="ok-msg">${t('Les réponses sont révélées.')} ${t('Votre score')} : <b>${D.filter((x, i) => m[i] === x.bonne).length} / ${D.length}</b></p>` : ''}
      ${D.map((x, i) => `<div class="question"><p><b>« ${esc(x.q)} »</b></p><div class="choix-rep">${noms.map((n, k) => `<label class="${m[i] === k ? 'choisi' : ''} ${dits.revele && x.bonne === k ? 'bonne' : ''}"><input type="radio" name="d${i}" value="${k}" ${m[i] === k ? 'checked' : ''} ${dits.revele ? 'disabled' : ''} hidden>${esc(t(n))}</label>`).join('')}</div></div>`).join('')}
      ${dits.revele ? '' : `<button class="btn clair" style="margin-top:12px">${t('Valider mes réponses')}</button>`}<p class="ok-msg" id="m-dits">${mesDits && !dits.revele ? t('Réponses enregistrées. Vous pouvez les changer jusqu\'à la révélation.') : ''}</p>
      ${dits.revele && dits.classement?.length ? `<h3 class="serif" style="font-size:22px;margin:16px 0 8px">${t('Le classement')}</h3><ol class="classement">${dits.classement.slice(0, 10).map(x => `<li><span>${esc(x.prenom)}</span><b>${x.score} / ${x.sur}</b></li>`).join('')}</ol>` : ''}</form>` : ''}`;
}

// ── Galeries ────────────────────────────────────────────────────────────────
// Chacun peut retirer les photos qu'il a lui-même partagées.
function rendreGalerie() { const g = $('#galerie'); if (g) g.innerHTML = photos.map(x => `<figure><img class="retouchee" src="${esc(x.url)}" alt="" loading="lazy">${x.token === T ? `<button class="galerie-perso" data-retirer-photo="${x.id}">${t('Retirer')}</button>` : ''}<figcaption>${esc(x.auteur)}</figcaption></figure>`).join(''); }
function rendreAlbum() { const g = $('#album'); if (g) g.innerHTML = album.map(x => `<figure><img src="${esc(x.apercu || x.url)}" alt="" loading="lazy">${x.token === T ? `<button class="galerie-perso" data-retirer-album="${x.id}">${t('Retirer')}</button>` : ''}<figcaption>${esc(x.photographe ? t('Photographe') : x.auteur)} · <a href="#" data-telecharger="${x.id}">${t('Télécharger')}</a></figcaption></figure>`).join(''); }
function rendreMots() {
  const m = $('#mots'); if (!m) return;
  m.innerHTML = mots.map(x => `<div class="mot">${x.media ? (x.media.type === 'video' ? `<video src="${esc(x.media.url)}" controls playsinline preload="metadata"></video>` : `<audio src="${esc(x.media.url)}" controls preload="metadata"></audio>`) : ''}${x.texte ? `<p>« ${esc(x.texte)} »</p>` : ''}<span>${esc(x.de)}${x.token === T ? ` · <a href="#" data-retirer-mot="${x.id}">${t('Retirer')}</a>` : ''}</span></div>`).join('');
}

// Déroulé des cérémonies auxquelles l'invité est convié (un moment sans cérémonie appartient à la première) ; un titre par cérémonie s'il y en a plusieurs.
function deroule(mesC) {
  const C = evt.ceremonies || [], cer = d => C.some(c => c.cle === d.cer) ? d.cer : C[0]?.cle;
  const blocs = mesC.map(c => [c, (evt.deroulePublic || []).filter(d => cer(d) === c.cle)]).filter(([, l]) => l.length);
  if (!blocs.length) return '';
  return `<div class="app-carte"><h2>${t('Le déroulé')}</h2>${blocs.map(([c, l]) => `${blocs.length > 1 ? `<h3 style="margin:16px 0 4px">${esc(c.nom)}</h3>` : ''}${l.map(d => `<div class="ceremonie"><div><h3>${esc(d.heure)} · ${esc(d.titre)}</h3>${d.lieu ? `<p>${esc(d.lieu)}</p>` : ''}</div></div>`).join('')}`).join('')}</div>`;
}

// Réduit une photo à 1600 px de côté avant l'envoi au mur (moins de données pour les invités en 4G) ; l'album garde l'original,
// avec en plus cette version réduite pour l'affichage (« apercu ») : la galerie ne télécharge jamais les originaux, seul « Télécharger » le fait.
// Version d'affichage de l'album, à côté de l'original ; si le navigateur ne sait pas lire le format (HEIC…), la galerie montre l'original.
async function apercu(fichier, chemin) {
  try { const cheminApercu = chemin.replace(/\.[a-z0-9]*$/, '') + '-ecran.jpg', r = ref(storage, cheminApercu);
    await uploadBytes(r, await reduire(fichier), { contentType: 'image/jpeg' }); return { cheminApercu, apercu: await getDownloadURL(r) }; }
  catch (e) { console.warn('Aperçu', e); return {}; }
}
async function reduire(fichier) {
  const img = await createImageBitmap(fichier), k = Math.min(1, 1600 / Math.max(img.width, img.height));
  const c = Object.assign(document.createElement('canvas'), { width: Math.round(img.width * k), height: Math.round(img.height * k) });
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return new Promise(r => c.toBlob(r, 'image/jpeg', 0.85));
}

// ── Livre d'or vocal ou vidéo : 60 secondes au plus, enregistrées dans le navigateur ──
let enreg = null;
async function enregistrer(type) {
  const z = $('#enregistreur');
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) { $('#m-mot').className = 'app-erreur'; $('#m-mot').textContent = t("Votre téléphone ne permet pas l'enregistrement ici : choisissez un fichier."); return; }
  try {
    const flux = await navigator.mediaDevices.getUserMedia(type === 'video' ? { audio: true, video: { facingMode: 'user', width: { ideal: 720 } } } : { audio: true });
    const mime = ['video/mp4', 'video/webm', 'audio/mp4', 'audio/webm'].filter(x => x.startsWith(type === 'video' ? 'video' : 'audio')).find(x => MediaRecorder.isTypeSupported(x)) || '';
    const rec = new MediaRecorder(flux, mime ? { mimeType: mime } : {}), morceaux = [];
    enreg = { rec, flux, type };
    rec.ondataavailable = e => e.data.size && morceaux.push(e.data);
    rec.onstop = () => {
      flux.getTracks().forEach(x => x.stop());
      enreg.blob = new Blob(morceaux, { type: rec.mimeType || (type === 'video' ? 'video/webm' : 'audio/webm') });
      const url = URL.createObjectURL(enreg.blob);
      z.innerHTML = `${type === 'video' ? `<video src="${url}" controls playsinline></video>` : `<audio src="${url}" controls></audio>`}<button type="button" class="btn petit" data-envoyer-media="1">${t('Envoyer')}</button><button type="button" class="btn petit clair" data-recommencer="1">${t('Recommencer')}</button>`;
    };
    z.innerHTML = `${type === 'video' ? '<video id="vu" autoplay muted playsinline></video>' : ''}<p class="enreg-encours">● ${t('Enregistrement…')} <span id="chrono">60</span> s</p><button type="button" class="btn petit" data-arreter="1">${t('Arrêter')}</button>`;
    if (type === 'video') $('#vu').srcObject = flux;
    rec.start(1000);
    let reste = 60; enreg.minuteur = setInterval(() => { reste--; if ($('#chrono')) $('#chrono').textContent = reste; if (reste <= 0) arreter(); }, 1000);
  } catch (e) { console.error('Micro ou caméra', e); $('#m-mot').className = 'app-erreur'; $('#m-mot').textContent = t("Votre téléphone ne permet pas l'enregistrement ici : choisissez un fichier."); }
}
function arreter() { if (enreg?.rec.state === 'recording') { clearInterval(enreg.minuteur); enreg.rec.stop(); } }
async function envoyerMedia(blob, type) {
  const msg = $('#m-mot'), uid = auth.currentUser.uid, f = $('#f-mot');
  const ext = /mp4/.test(blob.type) ? (type === 'video' ? 'mp4' : 'm4a') : /ogg/.test(blob.type) ? 'ogg' : /mpeg/.test(blob.type) ? 'mp3' : /quicktime/.test(blob.type) ? 'mov' : 'webm';
  msg.className = 'ok-msg'; msg.textContent = '…';
  try {
    const chemin = `events/${E}/livre/${uid}/${Date.now()}.${ext}`, r = ref(storage, chemin);
    await uploadBytes(r, blob, { contentType: blob.type || (type === 'video' ? 'video/webm' : 'audio/webm') });
    await addDoc(collection(db, `events/${E}/livre`), { token: T, de: (f?.de.value || appel(inv.nom)).slice(0, 60), texte: (f?.texte.value || '').slice(0, 1000), media: { type, chemin, url: await getDownloadURL(r) }, creeLe: serverTimestamp(), visible: true });
    msgMot = t('Message envoyé, merci !'); enreg = null; rendre();
  } catch (e) { console.error('Message du livre d\'or', e); msg.className = 'app-erreur'; msg.textContent = t("Le message n'a pas pu être envoyé. Réessayez."); }
}

// Téléchargement d'une photo de l'album sous son nom d'origine (le lien direct s'ouvrirait dans un onglet).
async function telecharger(x) {
  try { const b = await (await fetch(x.url)).blob(), u = URL.createObjectURL(b); Object.assign(document.createElement('a'), { href: u, download: x.nom || 'photo.jpg' }).click(); setTimeout(() => URL.revokeObjectURL(u), 1000); }
  catch { window.open(x.url, '_blank', 'noopener'); }
}

document.addEventListener('click', async ev => {
  if (ev.target.closest('[data-retirer-covoit]')) { await deleteDoc(doc(db, `events/${E}/covoiturage/${T}`)); msgCovoit = ''; return rendre(); }
  const c = ev.target.closest('button, a, label'); if (!c) return;
  const d = c.dataset;
  if (d.reserver) { try { await updateDoc(doc(db, `events/${E}/cadeaux/${d.reserver}`), { reservePar: T, reserveNom: inv.nom, reserveLe: serverTimestamp() }); } catch { alert(t('Ce cadeau vient d\'être réservé par un autre invité.')); } return; }
  if (d.liberer) { await updateDoc(doc(db, `events/${E}/cadeaux/${d.liberer}`), { reservePar: null, reserveNom: null, reserveLe: null }).catch(() => {}); return; }
  if (d.langue) { L = d.langue; memoriserLangue(L); rendre(); updateDoc(doc(db, `events/${E}/invites/${T}`), { langue: L }).catch(() => {}); return; }
  if (d.retirerPhoto) {
    const ph = photos.find(x => x.id === d.retirerPhoto); if (!ph) return;
    c.disabled = true;
    await deleteObject(ref(storage, ph.chemin)).catch(() => {});   // fichier déposé depuis un autre téléphone : seule la fiche est retirée
    try { await deleteDoc(doc(db, `events/${E}/photos/${ph.id}`)); } catch (e) { console.error('Retrait de photo', e); c.disabled = false; }
    return;
  }
  if (d.retirerAlbum) { const ph = album.find(x => x.id === d.retirerAlbum); if (!ph) return; c.disabled = true; await deleteObject(ref(storage, ph.chemin)).catch(() => {}); if (ph.cheminApercu) await deleteObject(ref(storage, ph.cheminApercu)).catch(() => {}); await deleteDoc(doc(db, `events/${E}/album/${ph.id}`)).catch(() => { c.disabled = false; }); return; }
  if (d.retirerMot) { ev.preventDefault(); const m = mots.find(x => x.id === d.retirerMot); if (!m) return; if (m.media) await deleteObject(ref(storage, m.media.chemin)).catch(() => {}); await deleteDoc(doc(db, `events/${E}/livre/${m.id}`)).catch(() => {}); return; }
  if (d.telecharger) { ev.preventDefault(); const x = album.find(y => y.id === d.telecharger); if (x) telecharger(x); return; }
  if (d.enregistrer) return enregistrer(d.enregistrer);
  if (d.arreter) return arreter();
  if (d.recommencer) { enreg = null; return rendre(); }
  if (d.envoyerMedia && enreg?.blob) { c.disabled = true; return envoyerMedia(enreg.blob, enreg.type); }
  if (d.r) { c.parentElement.querySelectorAll('button').forEach(x => x.classList.toggle('choisi', x === c)); return; }
  // Choix d'un jeu ou d'un tissu : la sélection se voit tout de suite.
  if (c.matches('.choix-rep label')) { c.parentElement.querySelectorAll('label').forEach(x => x.classList.toggle('choisi', x === c)); }
  if (c.matches('.tissu')) { c.parentElement.querySelectorAll('.tissu').forEach(x => x.classList.toggle('choisi', x === c)); }
});
document.addEventListener('submit', async ev => {
  ev.preventDefault(); const f = new FormData(ev.target), id = ev.target.id;
  if (id === 'f-reponse') {
    const reponses = { ...(inv.reponses || {}) };
    ev.target.querySelectorAll('[data-cer]').forEach(g => { const c = g.querySelector('.choisi'); if (c) reponses[g.dataset.cer] = c.dataset.r; });
    const maj = { reponses, regime: f.get('regime') || '', message: f.get('message') || '', reponduLe: serverTimestamp() };
    if (f.has('accompagnants')) maj.accompagnants = +f.get('accompagnants');
    document.activeElement?.blur();
    await updateDoc(doc(db, `events/${E}/invites/${T}`), maj);
  }
  if (id === 'f-covoit') {
    document.activeElement?.blur();
    try {
      const depart = (f.get('depart') || '').trim(), pos = await localiser(depart), sens = f.get('sens');
      await setDoc(doc(db, `events/${E}/covoiturage/${T}`), { sens, prenom: appel(inv.nom).slice(0, 60), depart: depart.slice(0, 160), lat: pos.lat, lng: pos.lng,
        places: sens === 'propose' ? +f.get('places') : 0, heure: (f.get('heure') || '').slice(0, 40), contact: (f.get('contact') || '').slice(0, 40), majLe: serverTimestamp() });
      msgCovoit = t('Trajet publié, merci.');
    } catch (e) { console.error('Covoiturage', e); msgCovoit = '!' + t("Adresse introuvable : essayez avec la ville et le code postal."); }
    rendre();
  }
  if (id === 'f-voyage') {
    document.activeElement?.blur();
    await updateDoc(doc(db, `events/${E}/invites/${T}`), { arrivee: { date: f.get('date') || '', vol: (f.get('vol') || '').slice(0, 40), aide: f.get('aide') === 'oui', mot: f.get('aide') === 'oui' ? (f.get('mot') || '').trim().slice(0, 500) : '' } });
    $('#m-voyage') && ($('#m-voyage').textContent = t('Enregistré, merci.'));
  }
  if (id === 'f-mot') {
    if (!(f.get('texte') || '').trim()) return;
    await addDoc(collection(db, `events/${E}/livre`), { token: T, de: f.get('de'), texte: f.get('texte'), creeLe: serverTimestamp(), visible: true });
    ev.target.texte.value = ''; document.activeElement?.blur();
  }
  if (id === 'f-jeux') {
    const lire = (pre, n) => Object.fromEntries(Array.from({ length: n }, (_, i) => [i, f.get(pre + i)]).filter(([, v]) => v !== null).map(([i, v]) => [i, +v]));
    document.activeElement?.blur();
    try { await setDoc(doc(db, `events/${E}/jeuxReponses/${T}`), { prenom: appel(inv.nom), quiz: lire('q', quiz.questions?.length || 0), pronos: lire('p', quiz.pronos?.length || 0), majLe: serverTimestamp() }); $('#m-jeux').textContent = t('Réponses enregistrées. Vous pouvez les changer jusqu\'à la révélation.'); }
    catch (e) { console.error('Jeux', e); }
  }
  if (id === 'f-dits') {
    const r = Object.fromEntries((dits?.dits || []).map((_, i) => [i, f.get('d' + i)]).filter(([, v]) => v !== null).map(([i, v]) => [i, +v]));
    document.activeElement?.blur();
    try { await setDoc(doc(db, `events/${E}/ditsReponses/${T}`), { prenom: appel(inv.nom).slice(0, 60), dits: r, majLe: serverTimestamp() }); } catch (e) { console.error('Qui a dit ça', e); }
  }
  if (id === 'f-tenue') {
    document.activeElement?.blur();
    await updateDoc(doc(db, `events/${E}/invites/${T}`), { tenue: { tissu: f.get('tissu'), qte: Math.max(1, +f.get('qte') || 1), taille: f.get('taille') || '', note: (f.get('note') || '').slice(0, 200), paye: !!inv.tenue?.paye, majLe: new Date().toISOString() } });
    $('#m-tenue') && ($('#m-tenue').textContent = t('Commande enregistrée.'));
  }
});
document.addEventListener('change', async ev => {
  const id = ev.target.id;
  if (id === 'i-media' && ev.target.files[0]) { const fi = ev.target.files[0]; if (fi.size > 60 * 1024 * 1024) { $('#m-mot').className = 'app-erreur'; $('#m-mot').textContent = '60 Mo max.'; return; } if (fi.type.startsWith('video') && !a('livredor')) { $('#m-mot').className = 'app-erreur'; $('#m-mot').textContent = t("Laisser un message vocal"); return; } return envoyerMedia(fi, fi.type.startsWith('video') ? 'video' : 'audio'); }
  if (ev.target.dataset.defi !== undefined && ev.target.files[0]) {
    const defi = defis?.liste?.[+ev.target.dataset.defi], fi = ev.target.files[0], uid = auth.currentUser.uid; if (!defi) return;
    msgDefi = '…'; rendreJeux();
    try {
      const chemin = `events/${E}/photos/${uid}/${Date.now()}-defi.jpg`, r = ref(storage, chemin), avant = photos.find(x => x.token === T && x.defi === defi);
      await uploadBytes(r, await versBlob(await preparer(fi)), { contentType: 'image/jpeg' });
      await addDoc(collection(db, `events/${E}/photos`), { token: T, auteur: appel(inv.nom), chemin, url: await getDownloadURL(r), creeLe: serverTimestamp(), visible: true, defi });
      if (avant) { await deleteObject(ref(storage, avant.chemin)).catch(() => {}); await deleteDoc(doc(db, `events/${E}/photos/${avant.id}`)).catch(() => {}); }   // « Refaire » remplace la photo du même défi
      msgDefi = t('Photo partagée, merci !');
    } catch (e) { console.error('Défi photo', e); msgDefi = t('La photo n’a pas pu être envoyée. Réessayez.'); }
    return rendreJeux();
  }
  if (id !== 'i-photo' && id !== 'i-album') return;
  const versAlbum = id === 'i-album', fichiers = [...ev.target.files], msg = $(versAlbum ? '#m-album' : '#m-photo'), uid = auth.currentUser.uid;
  msg.className = 'ok-msg';
  try {
    for (const [k, fi] of fichiers.entries()) {
      msg.textContent = `${k + 1} / ${fichiers.length}…`;
      const ext = versAlbum ? (fi.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '') : 'jpg';
      const chemin = `events/${E}/${versAlbum ? 'album' : 'photos'}/${uid}/${Date.now()}-${k}.${ext}`, r = ref(storage, chemin);
      if (versAlbum && fi.size > 40 * 1024 * 1024) throw new Error('trop lourd');
      await uploadBytes(r, versAlbum ? fi : await versBlob(await preparer(fi)), { contentType: versAlbum ? fi.type || 'image/jpeg' : 'image/jpeg' });
      const fiche = { token: T, auteur: appel(inv.nom), chemin, url: await getDownloadURL(r), creeLe: serverTimestamp(), visible: true };
      await addDoc(collection(db, `events/${E}/${versAlbum ? 'album' : 'photos'}`), versAlbum ? { ...fiche, nom: fi.name.slice(0, 120), ...await apercu(fi, chemin) } : fiche);
    }
    msg.textContent = t(fichiers.length > 1 ? 'Photos partagées, merci !' : 'Photo partagée, merci !');
  } catch (e) {
    // Un échec ne doit jamais passer pour un envoi réussi.
    console.error('Envoi de photo', e);
    msg.className = 'app-erreur';
    msg.textContent = 'La photo n\'a pas pu être envoyée. Réessayez dans un instant ; si cela continue, prévenez les organisateurs.';
  }
  ev.target.value = '';
});
