// Module commun aux pages de l'application (organisateur, invité, entrée, mur photo).
// En local (127.0.0.1 ou localhost), tout passe par les émulateurs Firebase : aucune donnée réelle.
// En ligne, il faut renseigner CONFIG_PRODUCTION avec la configuration du projet Firebase de la maison.
import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js';
import { getAuth, connectAuthEmulator, onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, sendPasswordResetEmail, GoogleAuthProvider, signInWithPopup, signOut } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js';
import { getFirestore, connectFirestoreEmulator, doc, getDoc } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';
import { getStorage, connectStorageEmulator } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-storage.js';
import { getFunctions, connectFunctionsEmulator } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-functions.js';

// Projet Firebase de production « maison-vivat » (identifiants publics d'application web, protégés par les règles).
const CONFIG_PRODUCTION = {
  apiKey: 'AIzaSyB2xVG8r9ViMPLbs_tgZMK9A98Na6zVPCk',
  authDomain: 'maison-vivat.firebaseapp.com',
  projectId: 'maison-vivat',
  storageBucket: 'maison-vivat.firebasestorage.app',
  messagingSenderId: '298135046191',
  appId: '1:298135046191:web:7e32e43e1b1744606c1eda',
};
export const LOCAL = ['127.0.0.1', 'localhost'].includes(location.hostname);
// Connexion avec Google : passer à true une fois le fournisseur Google activé dans la console Firebase (Authentication).
export const GOOGLE_ACTIF = true;
export const PRET = LOCAL || !!CONFIG_PRODUCTION;

let app, auth, db, storage, fonctions;
if (PRET) {
  app = initializeApp(LOCAL ? { apiKey: 'demo-key', projectId: 'demo-maison-lakou', storageBucket: 'demo-maison-lakou.appspot.com' } : CONFIG_PRODUCTION);
  auth = getAuth(app); db = getFirestore(app); storage = getStorage(app); fonctions = getFunctions(app, 'europe-west9');
  if (LOCAL) {
    connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
    connectFirestoreEmulator(db, '127.0.0.1', 8080);
    connectStorageEmulator(storage, '127.0.0.1', 9199);
    connectFunctionsEmulator(fonctions, '127.0.0.1', 5001);
  }
}
export { auth, db, storage, fonctions };

export const $ = s => document.querySelector(s);
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const dateLongue = d => d ? new Date(d).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : '';
export const heure = d => d ? new Date(d).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) : '';
export const majuscule = s => s ? s.charAt(0).toUpperCase() + s.slice(1) : s;

// Jeton d'invité : 20 caractères aléatoires (environ 119 bits), impossible à deviner.
export function jeton() {
  const a = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789', o = crypto.getRandomValues(new Uint8Array(20));
  return Array.from(o, x => a[x % a.length]).join('');
}

export const NOMS_OPTIONS = {
  savethedate: 'Save-the-date', ceremonies: 'Invitations par cérémonie', conservation: 'Une année de plus en ligne', guide: 'Nos traditions', etranger: "Savoir qui arrive, quand, et qui a besoin d’aide",
  tenues: 'Tenues coordonnées', langue: 'Langue supplémentaire', code: "Un code pour ouvrir l’invitation", qr: "Contrôle d'entrée", direct: 'Direct privé', directplus: 'Direct étendu (5 h, 200 connexions)', montage: 'Film souvenir', deroule: 'Déroulé en direct',
  murphoto: 'Mur photo', livredor: "Livre d'or vidéo", livreaudio: "Livre d'or audio", jeuxduo: 'Défis photo et quiz', covoiturage: 'Covoiturage', jeux: 'Jeux', album: 'Album partagé', merci: 'Remerciements',
};

export function bandeau(texte) {
  const b = document.createElement('div'); b.className = 'app-bandeau'; b.textContent = texte; document.body.prepend(b);
}

// Écran de connexion de l'organisateur ; appelle quandConnecte(user) une fois connecté avec un compte e-mail.
export function exigerOrganisateur(conteneur, quandConnecte) {
  if (!PRET) { conteneur.innerHTML = '<p class="app-note">Le serveur n\'est pas encore branché pour la version en ligne.</p>'; return; }
  onAuthStateChanged(auth, user => {
    if (user && !user.isAnonymous) return quandConnecte(user);
    const neuf = new URLSearchParams(location.search).get('nouveau');
    conteneur.innerHTML = `<form class="app-carte app-connexion" id="f-connexion">
      <span class="etq">${neuf ? 'Encore un pas' : 'Votre espace'}</span><h1 class="serif">${neuf ? 'Où garder votre invitation ?' : 'Connexion'}</h1>
      ${neuf ? '<p class="app-note">Avec Google ou votre adresse, pour la retrouver quand vous voulez. Rien à payer.</p>' : ''}
      ${GOOGLE_ACTIF ? '<button class="btn clair b-google" type="button" id="b-google"><svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.2C12.4 13.7 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M47 24.6c0-1.6-.1-3.1-.4-4.6H24v9h12.9c-.6 3-2.3 5.5-4.8 7.2l7.7 6C44.4 38 47 31.8 47 24.6z"/><path fill="#FBBC05" d="M10.5 28.6a14.5 14.5 0 0 1 0-9.2l-7.9-6.2a24 24 0 0 0 0 21.6l7.9-6.2z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.7-6c-2.2 1.4-4.9 2.3-8.2 2.3-6.3 0-11.6-4.2-13.5-9.9l-7.9 6.2C6.5 42.6 14.6 48 24 48z"/></svg>Continuer avec Google</button><p class="ou">ou avec votre adresse</p>' : ''}
      <label>Adresse e-mail<input name="email" type="email" autocomplete="username" required></label>
      <label>Mot de passe<input name="mdp" type="password" autocomplete="current-password" minlength="8" required></label>
      ${neuf ? '<button class="btn" type="button" id="b-creer">Créer mon compte</button><button class="btn clair">J’ai déjà un compte</button>' : '<button class="btn">Se connecter</button><button class="btn clair" type="button" id="b-creer">Créer mon compte</button>'}
      <button class="lien-nu" type="button" id="b-oubli">Mot de passe oublié ?</button>
      <p class="app-erreur" id="e-connexion"></p></form>`;
    const f = $('#f-connexion'), err = m => $('#e-connexion').textContent = m;
    f.addEventListener('submit', async ev => {
      ev.preventDefault();
      try { await signInWithEmailAndPassword(auth, f.email.value, f.mdp.value); } catch { err('Adresse ou mot de passe incorrect.'); }
    });
    $('#b-google')?.addEventListener('click', async () => {
      try { await signInWithPopup(auth, new GoogleAuthProvider()); }
      catch (e) { if (!/popup-closed|cancelled-popup/.test(e.code || '')) err('La fenêtre de Google ne s’ouvre pas ici. Utilisez votre adresse, ou ouvrez cette page dans votre navigateur.'); }
    });
    $('#b-oubli').addEventListener('click', async () => {
      if (!f.email.value || !f.email.checkValidity()) { err('Écrivez d’abord votre adresse e-mail, puis touchez « Mot de passe oublié ? ».'); f.email.focus(); return; }
      auth.languageCode = 'fr';
      try { await sendPasswordResetEmail(auth, f.email.value); } catch (e) { if (e.code !== 'auth/user-not-found') { err('Envoi impossible pour le moment. Réessayez dans quelques minutes.'); return; } }
      err('Si un compte existe avec cette adresse, un lien vient de partir. Regardez aussi dans les indésirables.');
    });
    $('#b-creer').addEventListener('click', async () => {
      if (!f.reportValidity()) return;
      try { await createUserWithEmailAndPassword(auth, f.email.value, f.mdp.value); } catch (e) { err(e.code === 'auth/email-already-in-use' ? 'Un compte existe déjà avec cette adresse.' : 'Création impossible : vérifiez l\'adresse et un mot de passe de 8 caractères.'); }
    });
  });
}
export const deconnecter = () => signOut(auth);

// L'organisateur, ou un membre de son équipe (co-organisateur, wedding planner) : mêmes pages de gestion.
export async function aLaMain(evt, e, uid) {
  if (!evt) return false;
  if (evt.owner === uid) return true;
  return (await getDoc(doc(db, `events/${e}/equipe/${uid}`)).catch(() => null))?.exists() || false;
}
