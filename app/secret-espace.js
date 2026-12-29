// L'espace des futurs parents : « Le secret confié ». Le serveur ne dit jamais la réponse ici, seulement si elle a été confiée.
import { httpsCallable } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-functions.js";
import { esc } from "./commun.js?v=7";
let etat = null, demande = false, msg = "", occupe = false;
const lien = E => new URL(`secret.html?e=${encodeURIComponent(E)}&k=${encodeURIComponent(etat.lien)}`, location.href).href;
let adresse = "";
const appeler = async (E, f, action) => { etat = { ...etat, ...(await httpsCallable(f, "secretRevelation")({ eventId: E, action })).data }; if (etat.lien) { adresse = lien(E); } };
export function chargerSecret(E, f, rendre) { if (demande) { return; } demande = true; appeler(E, f, "etat").catch(e => { console.error("Secret", e); msg = "Le secret n’a pas pu être chargé. Rechargez la page."; etat = {}; }).finally(rendre); }
export function pageSecret(note, active) {
  if (!etat) { return '<div class="app-carte"><p class="app-note">Un instant…</p></div>'; }
  const partage = `https://wa.me/?text=${encodeURIComponent(`Tu gardes notre secret ? Touche ce lien et indique fille ou garçon. Nous ne verrons pas ta réponse : ${adresse}`)}`;
  return `<div class="app-carte"><h2>1. Choisissez qui garde le secret</h2>${note}<p class="app-note">Une amie, une sœur, votre sage-femme. Cette personne ouvre l’enveloppe du médecin et indique la réponse. Vous ne pouvez pas la voir, même ici.</p>
    ${etat.lien ? `<div class="puces" style="margin-top:14px"><a class="btn petit" href="${partage}" target="_blank" rel="noopener">Envoyer par WhatsApp</a><button class="btn petit clair" data-secret="copier">Copier le lien</button>${etat.revele ? "" : '<button class="lien-btn" data-secret="lien">Changer de personne</button>'}</div><p class="${etat.confie ? "ok-msg" : "app-note"}" style="margin-top:12px">${etat.confie ? "Le secret est confié." : "En attente de sa réponse."}</p>`
      : '<button class="btn petit" style="margin-top:14px" data-secret="lien">Créer son lien</button>'}</div>
    <div class="app-carte"><h2>2. Révélez, tous ensemble</h2><p class="app-note">Vous touchez le bouton. Cinq secondes de compte à rebours, puis la couleur apparaît au même moment sur votre écran et sur le téléphone de chaque invité qui a ouvert sa page, même à l’autre bout du monde.</p>
    ${etat.revele ? '<div class="puces" style="margin-top:14px"><button class="btn petit" data-secret="revoir">Revoir la révélation</button></div>' : `<button class="btn" style="margin-top:14px" data-secret="reveler" ${etat.confie && active ? "" : "disabled"}>Lancer la révélation</button>`}</div>
    <p class="ok-msg" role="status">${esc(msg)}</p>`;
}
export async function clicSecret(quoi, E, f, rendre) {
  if (occupe) { return; }
  if (quoi === "copier") { try { await navigator.clipboard.writeText(adresse); msg = "Lien copié."; } catch { msg = adresse; } return rendre(); }
  if (quoi === "lien" && etat.confie && !confirm("Changer de personne efface la réponse déjà confiée. Continuer ?")) { return; }
  if (quoi === "reveler" && !confirm("Tout le monde est prêt ? La révélation part sur tous les téléphones.")) { return; }
  occupe = true; msg = "";
  try {
    if (quoi === "lien") { etat = {}; await appeler(E, f, "lien"); }
    if (quoi === "reveler") { await appeler(E, f, "reveler"); }
    if (quoi === "reveler" || quoi === "revoir") {
      const { db } = await import("./commun.js?v=7"), fs = await import("https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js");
      const r = (await fs.getDoc(fs.doc(db, `events/${E}/partage/revelation`))).data(); if (r?.sexe) { (await import("./revelation.js?v=1")).montrer(r.sexe, quoi === "reveler"); }
    }
  } catch (e) { console.error("Secret", e); msg = e.code === "functions/failed-precondition" ? e.message : "Cela n’a pas abouti. Réessayez dans un instant."; }
  occupe = false; rendre();
}
