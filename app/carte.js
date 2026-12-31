// Page ouverte par le QR code commun des cartes imprimées : voir l'invitation, puis répondre en écrivant son nom.
import { db, fonctions, $, esc, heure, majuscule } from './commun.js?v=8';
import { doc, getDoc } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';
import { httpsCallable } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-functions.js';
import { traduire, langueChoisie, dateLangue, LANGUES, RTL, memoriserLangue } from './langues.js?v=16';

const NEUF = {
  en: { ouvrir: "Open the invitation", nom: "Your first and last name", non: "I cannot come", combien: "How many of you, including you?", merci: "Thank you, your reply has reached the couple.", attente: "This invitation is still being prepared. Please come back very soon.", erreur: "Your reply could not be sent. Please try again.", nomDeux: "Please write your first and last name.", suite: "Will you be joining us?" },
  es: { ouvrir: "Abrir la invitación", nom: "Su nombre y apellido", non: "No podré ir", combien: "¿Cuántos serán, usted incluido?", merci: "Gracias, los novios han recibido su respuesta.", attente: "Esta invitación aún se está preparando. Vuelva muy pronto.", erreur: "No se pudo enviar su respuesta. Inténtelo de nuevo.", nomDeux: "Escriba su nombre y su apellido.", suite: "¿Nos acompañará?" },
  pt: { ouvrir: "Abrir o convite", nom: "O seu nome e apelido", non: "Não poderei ir", combien: "Quantos serão, contando consigo?", merci: "Obrigado, a sua resposta chegou aos noivos.", attente: "Este convite ainda está a ser preparado. Volte muito em breve.", erreur: "Não foi possível enviar a sua resposta. Tente novamente.", nomDeux: "Escreva o seu nome e apelido.", suite: "Estará connosco?" },
  ht: { ouvrir: "Louvri envitasyon an", nom: "Non ou ak siyati ou", non: "M p ap ka vini", combien: "Konbyen moun nou ye, ou menm ladan l?", merci: "Mèsi, repons ou a rive jwenn moun k ap marye yo.", attente: "Envitasyon sa a poko pare. Tounen talè.", erreur: "Repons ou a pa t ka ale. Eseye ankò.", nomDeux: "Ekri non ou ak siyati ou.", suite: "Èske w ap la avèk nou?" },
  it: { ouvrir: "Apri l'invito", nom: "Nome e cognome", non: "Non potrò esserci", combien: "Quanti sarete, Lei compreso?", merci: "Grazie, la sua risposta è arrivata agli sposi.", attente: "Questo invito è ancora in preparazione. Torni molto presto.", erreur: "Non è stato possibile inviare la risposta. Riprovi.", nomDeux: "Scriva nome e cognome.", suite: "Sarà con noi?" },
  de: { ouvrir: "Einladung öffnen", nom: "Ihr Vor- und Nachname", non: "Ich kann nicht kommen", combien: "Wie viele Personen, Sie eingeschlossen?", merci: "Danke, Ihre Antwort ist beim Brautpaar angekommen.", attente: "Diese Einladung wird noch vorbereitet. Schauen Sie bald wieder vorbei.", erreur: "Ihre Antwort konnte nicht gesendet werden. Bitte versuchen Sie es erneut.", nomDeux: "Bitte Vor- und Nachnamen eingeben.", suite: "Sind Sie dabei?" },
  nl: { ouvrir: "Open de uitnodiging", nom: "Uw voor- en achternaam", non: "Ik kan niet komen", combien: "Met hoeveel personen komt u, uzelf inbegrepen?", merci: "Bedankt, uw antwoord is bij het bruidspaar aangekomen.", attente: "Deze uitnodiging wordt nog voorbereid. Kom snel terug.", erreur: "Uw antwoord kon niet worden verstuurd. Probeer het opnieuw.", nomDeux: "Vul uw voor- en achternaam in.", suite: "Bent u erbij?" },
  tr: { ouvrir: "Davetiyeyi aç", nom: "Adınız ve soyadınız", non: "Gelemeyeceğim", combien: "Siz dahil kaç kişi olacaksınız?", merci: "Teşekkürler, yanıtınız çifte ulaştı.", attente: "Bu davetiye hâlâ hazırlanıyor. Lütfen kısa süre sonra tekrar bakın.", erreur: "Yanıtınız gönderilemedi. Lütfen tekrar deneyin.", nomDeux: "Lütfen adınızı ve soyadınızı yazın.", suite: "Bizimle olacak mısınız?" },
  ar: { ouvrir: "افتح الدعوة", nom: "الاسم واللقب", non: "لن أتمكن من الحضور", combien: "كم سيكون عددكم، بمن فيهم أنت؟", merci: "شكرًا، وصل ردّك إلى العروسين.", attente: "هذه الدعوة ما زالت قيد التحضير. عودوا قريبًا.", erreur: "تعذّر إرسال ردّك. حاول مرة أخرى.", nomDeux: "اكتب اسمك ولقبك.", suite: "هل ستكون معنا؟" },
  zh: { ouvrir: "打开请柬", nom: "您的姓名", non: "我无法出席", combien: "包括您在内共有几位？", merci: "谢谢，新人已收到您的回复。", attente: "请柬仍在准备中，请稍后再来。", erreur: "回复发送失败，请重试。", nomDeux: "请填写您的姓和名，中间留空格。", suite: "您会来吗？" },
  vi: { ouvrir: "Mở thiệp mời", nom: "Họ và tên của bạn", non: "Tôi không thể đến", combien: "Tổng cộng bao nhiêu người, kể cả bạn?", merci: "Cảm ơn, câu trả lời của bạn đã đến với cô dâu chú rể.", attente: "Thiệp mời đang được chuẩn bị. Vui lòng quay lại sớm.", erreur: "Không gửi được câu trả lời. Vui lòng thử lại.", nomDeux: "Vui lòng ghi họ và tên.", suite: "Bạn sẽ đến chứ?" },
};
const FR = { ouvrir: "Ouvrir l’invitation", nom: "Votre prénom et votre nom", non: "Je ne pourrai pas", combien: "Combien serez-vous, vous compris ?", merci: "Merci, votre réponse est arrivée chez les mariés.", attente: "Cette invitation se prépare encore. Revenez très vite.", erreur: "Votre réponse n’est pas partie. Réessayez.", nomDeux: "Écrivez votre prénom et votre nom.", suite: "Serez-vous des nôtres ?" };

const q = new URLSearchParams(location.search), E = q.get("e") || "", vue = $("#vue");
let evt, L = "fr", lieu = "";
const m = k => NEUF[L]?.[k] || FR[k], tr = t => traduire(L, t);

function rendre() {
  document.documentElement.lang = L; document.documentElement.dir = RTL.includes(L) ? "rtl" : "ltr";
  document.title = evt.titre; const langues = evt.design?.langues || ["fr"], pret = evt.formule !== "essai";
  vue.innerHTML = `<div class="accueil"><div><h1 class="serif">${esc(evt.titre)}</h1><p style="font-size:18px">${esc(majuscule(dateLangue(evt.date, L)))}${evt.codeAcces ? "" : `<br>${esc(evt.lieu)}`}</p>
      ${lieu ? `<img class="lieu-carte" src="cartes/lieux/${esc(lieu)}/couleur.webp" alt="" style="margin:18px 0">` : ""}
      ${pret ? `<a class="btn" href="fp.html?e=${encodeURIComponent(E)}">${esc(m("ouvrir"))}</a>` : `<p class="app-note">${esc(m("attente"))}</p>`}
      ${langues.length > 1 ? `<p style="margin-top:16px"><select id="langue" aria-label="Langue" style="width:auto">${langues.map(l => `<option value="${esc(l)}" ${l === L ? "selected" : ""}>${esc(LANGUES[l] || l)}</option>`).join("")}</select></p>` : ""}</div>
    ${pret ? `<form class="app-carte" id="f-carte"><h2>${esc(m("suite"))}</h2><label>${esc(m("nom"))}<input name="nom" autocomplete="name" maxlength="80" required></label>
      <fieldset class="rep"><label><input type="radio" name="present" value="oui" required>${esc(tr("Je serai là"))}</label><label><input type="radio" name="present" value="non">${esc(m("non"))}</label></fieldset>
      <div id="suite" hidden style="gap:14px"><label>${esc(m("combien"))}<input name="personnes" type="number" min="1" max="12" value="1" inputmode="numeric"></label><label>${esc(tr("Régime, allergies"))}<input name="regime" maxlength="120"></label></div>
      <label>${esc(tr(evt.type === "mariage" ? "Un mot pour les mariés" : "Un mot pour les organisateurs"))}<textarea name="message" rows="3" maxlength="500"></textarea></label>
      <input class="pot" name="site" tabindex="-1" autocomplete="off" aria-hidden="true"><button class="btn">${esc(tr("Envoyer ma réponse"))}</button><p class="app-erreur" id="err" role="alert"></p></form>` : ""}</div>`;
}
vue.addEventListener("change", ev => {
  if (ev.target.id === "langue") { L = ev.target.value; memoriserLangue(L); rendre(); }
  if (ev.target.name === "present") { const s = $("#suite"); s.hidden = ev.target.value !== "oui"; s.style.display = s.hidden ? "none" : "grid"; }
});
vue.addEventListener("submit", async ev => {
  ev.preventDefault(); const f = Object.fromEntries(new FormData(ev.target)), err = $("#err"), b = ev.target.querySelector("button");
  if (f.nom.trim().split(/\s+/).length < 2) { err.textContent = m("nomDeux"); return; }
  err.textContent = ""; b.disabled = true;
  try {
    await httpsCallable(fonctions, "repondreCarte")({ e: E, nom: f.nom, present: f.present === "oui", personnes: +f.personnes || 1, regime: f.regime, message: f.message, site: f.site });
    ev.target.innerHTML = `<h2 role="status">${esc(m("merci"))}</h2>`; ev.target.scrollIntoView({ behavior: "smooth", block: "center" });
  } catch (e) { console.error("Réponse par la carte", e); err.textContent = m("erreur"); b.disabled = false; }
});

const s = /^[A-Za-z0-9_-]{6,60}$/.test(E) ? await getDoc(doc(db, "events", E)).catch(() => null) : null;
if (!s?.exists()) vue.innerHTML = '<p class="app-note">Invitation introuvable. Vérifiez le QR code de votre carte.</p>';
else {
  evt = s.data(); L = langueChoisie(evt.design?.langues || ["fr"], "", evt.design?.langueDefaut); rendre();
  fetch("cartes/lieux.json?v=1").then(r => r.json()).then(j => { lieu = j.collections[evt.modele] || j.collections[evt.modele + "-3d"] || ""; const n = ($("[name=nom]")?.value || ""); if (lieu) { rendre(); if (n) $("[name=nom]").value = n; } }).catch(() => {});
}
