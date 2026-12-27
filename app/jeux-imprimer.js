// Les jeux sur papier : des feuilles A4 remplies avec les prénoms, les questions et les défis de la famille, à imprimer ou à enregistrer en PDF.
// ?e=<événement> depuis l'espace ; ?demo=<fête> pour l'exemple public. Aucune intervention de notre part.
import { jeuxPour, nomsFete, de } from "./jeux-fetes.js?v=2";
import { decorJeux, varsJeux, ecritures, DECORS, LIEUX } from "./decor-jeux.js?v=1";
const Q = new URLSearchParams(location.search), E = Q.get("e"), $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const DEMOS = { anniversaire: { titre: "Les 50 ans de Nadia", date: "2027-05-15T20:00" }, bapteme: { titre: "Baptême d’Alma", date: "2027-06-06T11:00" }, baby: { titre: "Baby shower de Clara", date: "2027-04-10T15:00" }, gender: { titre: "Inès & Karim", date: "2027-04-24T16:00" }, naissance: { titre: "Bienvenue à Lila", date: "2027-05-02T15:00" }, mariage: { titre: "Awa & Thomas", date: "2027-06-19T15:00" } };
let evt, J, O = {}, demo = !E, exemple = !E, H;   // H : l’habit de la scène 3D choisie
// Un hasard répétable : la feuille imprimée est celle de l'écran
const hasard = graine => { let x = [...graine].reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, 7); return () => { x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296; }; };
const melanger = (l, h) => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(h() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const questions = t => String(t || "").split(/\n{2,}/).map(b => b.split("\n").map(x => x.trim()).filter(Boolean)).filter(b => b.length > 2).map(([q, ...c]) => ({ q, choix: c.map(x => x.replace(/^\*\s*/, "")), bonne: c.findIndex(x => x.startsWith("*")) }));
const sansAccent = s => String(s || "").normalize("NFD").replace(/\p{M}/gu, "").toUpperCase().replace(/[^A-Z]/g, "");
const LIEUX_MARIAGE = ["riad-3d", "kreyol-3d", "come-3d", "versailles-3d", "kente-3d", "provence-3d", "shiromuku-3d", "chalet-3d"].filter(x => DECORS[x]);
const SYMBOLES = "✦☾♥♣♦♠✿☂⚓♪✈☀★❄♛✚◆●▲■☘♞✂☎✉∞".split("");

const jour = () => { const d = new Date(evt.date || ""); return isNaN(d) ? "" : d.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }); };
const feuille = (titre, sous, corps, classe = "") => { const noms = nomsFete(evt) || evt.titre || ""; return `<section class="a4 ${demo ? "exemple" : ""} ${classe}">${H.img ? `<div class="lieu"><img src="${H.img}" alt=""></div>` : ""}
  <header><p class="noms${noms.length > 24 ? " long" : ""}">${esc(noms)}</p><h2>${esc(titre)}</h2>${sous ? `<span>${esc(sous)}</span>` : ""}</header>${corps}<footer><b>${esc([evt.titre !== noms ? evt.titre : "", jour()].filter(Boolean).join(" · "))}</b><i>MAISON VIVAT</i></footer></section>`; };
const parPages = (l, n) => Array.from({ length: Math.ceil(l.length / n) }, (_, i) => l.slice(i * n, i * n + n));

function motsMeles(mots, h) {
  const N = 13; for (let essai = 0; essai < 60; essai++) {
    const g = Array.from({ length: N }, () => Array(N).fill("")), places = []; let ok = true;
    for (const m of [...mots].sort((a, b) => b.length - a.length)) {
      let pose = false;
      for (let k = 0; k < 220 && !pose; k++) {
        const [dx, dy] = [[1, 0], [0, 1], [1, 1], [1, -1]][Math.floor(h() * 4)], x = Math.floor(h() * N), y = Math.floor(h() * N), fx = x + dx * (m.length - 1), fy = y + dy * (m.length - 1);
        if (fx >= N || fy >= N || fy < 0 || [...m].some((c, i) => g[y + dy * i][x + dx * i] && g[y + dy * i][x + dx * i] !== c)) continue;
        [...m].forEach((c, i) => { g[y + dy * i][x + dx * i] = c; places.push(`${y + dy * i}-${x + dx * i}`); }); pose = true;
      }
      if (!pose) { ok = false; break; }
    }
    if (ok) return { places: new Set(places), g: g.map(r => r.map(c => c || "ABCDEFGHILMNOPRSTUV"[Math.floor(h() * 19)])) };
  }
  return motsMeles(mots.slice(0, -1), h);
}
function enigme(e, h) {
  const r = String(e.r || "").split("/")[0].trim();
  if (e.type === "lettres") { const l = sansAccent(r); let m = l, k = 0; while (m === l && k++ < 9) m = melanger([...l], h).join(""); return { q: e.q, corps: `<p class="symb">${esc(m)}</p>`, rep: r }; }
  if (e.type === "cadenas") return { q: e.q, corps: `<p class="symb">${"□".repeat(r.length || 4)}</p>`, rep: r };
  if (e.type === "code") { const M = r.split(/\s+/).map(sansAccent).filter(Boolean), L = [...new Set(M.join(""))].sort(), c = Object.fromEntries(L.map((x, i) => [x, SYMBOLES[i]])), cle = L.filter((_, i) => i % 2 === 0);
    return { q: e.q, corps: `<p class="symb">${M.map(m => [...m].map(x => c[x]).join("")).join(" ")}</p><p style="margin-top:4mm">Quelques lettres pour commencer : ${cle.map(x => `${c[x]} = ${x}`).join(" · ")}</p>`, rep: r }; }
  return { q: e.q, corps: "", rep: r };
}
const FEUILLES = {
  bingo: ["Le bingo", "Six grilles, toutes différentes", () => { const L = J.bingo, trouve = /quelqu/.test(J.bingoTitre); return Array.from({ length: 6 }, (_, i) => feuille(J.bingoTitre, trouve ? "Une personne différente par case. Notez son prénom. Une ligne pleine : criez bingo !" : "Cochez quand le cadeau apparaît. Une ligne pleine : criez bingo !",
    `<div class="bingo ${trouve ? "trouve" : ""}">${melanger(L, hasard(evt.titre + "b" + i)).slice(0, 16).map(x => `<div>${esc(trouve ? "… " + x : x)}</div>`).join("")}</div>`)); }],
  mots: ["Les mots mêlés", "Avec le prénom du jour, et la solution", () => { const p = nomsFete(evt).split(/\s+(?:&|et)\s+/i).map(x => sansAccent(x.split(" ")[0]).slice(0, 11)).filter(x => x.length > 2), mots = [...new Set([...p, ...J.mots])].slice(0, 11), m = motsMeles(mots, hasard(evt.titre + "m"));
    const t = sol => `<table class="grille">${m.g.map((r, y) => `<tr>${r.map((c, x) => `<td${sol && m.places.has(`${y}-${x}`) ? ' class="r"' : ""}>${c}</td>`).join("")}</tr>`).join("")}</table><div class="mots">${mots.map(x => `<span>${x}</span>`).join("")}</div>`;
    return [feuille("Les mots mêlés", "Horizontal, vertical ou en diagonale.", t(false)), feuille("La solution", "À garder pour l’organisateur.", t(true))]; }],
  bulletins: ["Les bulletins", "Quatre par page, à découper", () => [feuille(J.bulletinTitre, "", `<div class="coupe">${Array.from({ length: 4 }, () => `<div><p class="n">De la part de</p><div class="trait"></div>${J.bulletin.map(x => `<p class="lib">${esc(x)}</p><div class="trait"></div>`).join("")}</div>`).join("")}</div>`)]],
  defis: ["Les défis photo", "Une affiche et des cartes à piocher", () => { const L = O.defis?.liste?.length ? O.defis.liste : J.defis; return [feuille("Les défis photo", "Un téléphone, un défi, une photo.", `<ul class="liste">${L.slice(0, 14).map(x => `<li>${esc(x)}</li>`).join("")}</ul>`),
    ...parPages(L, 8).map(l => feuille("Piochez un défi", "Découpez, pliez, mélangez dans un chapeau.", `<div class="coupe">${l.map(x => `<div style="justify-content:center;text-align:center"><p class="n">Défi photo ${esc(de(nomsFete(evt) || "la fête"))}</p><p style="font-size:16pt">${esc(x)}</p></div>`).join("")}</div>`))]; }],
  quiz: ["Le quiz", "Une feuille par table, et les réponses", () => { const L = questions(O.quiz?.quiz ?? (E ? "" : J.quiz)); if (!L.length) return []; const f = juste => L.slice(0, 8).map((x, i) => `<div class="q"><b>${i + 1}. ${esc(x.q)}</b>${x.choix.map((c, k) => `<span${juste && k === x.bonne ? ' class="juste"' : ""}>${esc(c)}</span>`).join("")}</div>`).join("");
    return [feuille("Le quiz", "Le nom de votre table : ........................................", f(false)), feuille("Le quiz, les réponses", "À garder pour l’organisateur.", f(true))]; }],
  escape: ["L’escape game", "Une fiche par énigme, et les réponses", () => { const j = O.escape || { enigmes: E ? [] : J.escape }, L = (j.enigmes || []).filter(e => e.type !== "photo" && e.q && e.r).map((e, i) => enigme(e, hasard(evt.titre + i + e.q))); if (!L.length) return [];
    return [...parPages(L, 4).map((l, p) => feuille("Le secret du coffre", "Une fiche par énigme : cachez-les dans la salle. Toutes les réponses ouvrent le coffre.", `<div class="coupe">${l.map((x, i) => `<div><p class="n">Énigme ${p * 4 + i + 1}</p><p style="font-size:15pt;margin-bottom:5mm">${esc(x.q)}</p>${x.corps}<p class="lib" style="margin-top:auto">Notre réponse</p><div class="trait"></div></div>`).join("")}</div>`)),
      feuille("Le coffre, les réponses", "À garder pour l’organisateur.", `<ul class="liste">${L.map(x => `<li><span>${esc(x.q)}<br><b>${esc(x.rep)}</b></span></li>`).join("")}</ul>${j.secret ? `<p style="font-size:14pt;margin:9mm 0 0"><b>Le secret du coffre :</b> ${esc(j.secret)}</p>` : ""}`)]; }],
  dits: ["Qui a dit ça ?", "Vos phrases, à deviner", () => { const L = (O.dits?.liste || []).filter(x => x.q), noms = J.dits, l = L.length ? L : demo ? (J.roles || []).map(q => ({ q, bonne: 0 })) : []; return l.length ? [feuille("Qui a dit ça ?", "Une phrase, une seule personne.", l.slice(0, 9).map((x, i) => `<div class="q"><b>${i + 1}. « ${esc(x.q)} »</b>${noms.map(n => `<span>${esc(n)}</span>`).join("")}</div>`).join(""))] : []; }],
};
const choisies = new Set(["bingo", "mots", "bulletins", "defis", "quiz", "escape"]);
const produire = () => Object.entries(FEUILLES).filter(([k]) => choisies.has(k)).flatMap(([, f]) => f[2]());
function habiller() { H = decorJeux(evt); ecritures(H); document.body.style.cssText = varsJeux(H); }
function rendre() {
  const F = produire();
  $("#feuilles").innerHTML = F.map(x => `<div class="vue">${x}</div>`).join(""); $("#impression").innerHTML = F.join("");
  document.querySelectorAll(".vue").forEach(v => { v.firstElementChild.style.transform = `scale(${v.clientWidth / v.firstElementChild.offsetWidth})`; });
  $("#imprimer").disabled = !F.length; $("#nombre").textContent = `${F.length} page${F.length > 1 ? "s" : ""}`;
}
function ouvrir() {
  J = jeuxPour(evt); habiller(); document.title = `${evt.titre} · les jeux`;   // le nom du fichier PDF
  const dispo = Object.entries(FEUILLES).filter(([, f]) => f[2]().length);
  $("#barre").innerHTML = `<h1>Les jeux à imprimer</h1><p>${demo ? exemple ? "Voici un exemple. Dans votre espace, les feuilles prennent le décor de votre invitation, vos prénoms, vos questions et vos défis." : "Voici un aperçu de vos feuilles, au décor de votre invitation." : "Au décor de votre invitation, avec vos prénoms et vos questions. Gardez ceux qui vous plaisent."}</p>
    ${exemple ? `<div class="decors" role="group" aria-label="Le décor">${(LIEUX[evt.type] || LIEUX_MARIAGE).map(s => `<button type="button" data-decor="${s}" aria-pressed="${s === evt.modele}"><img src="../${s}/jeux.webp" alt=""><span>${esc(DECORS[s].nom)}</span></button>`).join("")}</div>` : ""}
    <div class="choix">${dispo.map(([k, f]) => `<label><input type="checkbox" value="${k}" ${choisies.has(k) ? "checked" : ""}>${f[0]}</label>`).join("")}</div>
    <button type="button" id="imprimer">Imprimer ou enregistrer en PDF</button> <span id="nombre" style="margin-left:14px"></span>
    <small>Pour garder un PDF : dans la fenêtre d’impression, choisissez « Enregistrer au format PDF » comme imprimante.${E ? ` <a href="organisateur.html?e=${encodeURIComponent(E)}&onglet=jeux">Modifier mes questions</a>` : ""}</small>`;
  $("#barre").addEventListener("change", e => { if (e.target.checked) { choisies.add(e.target.value); } else { choisies.delete(e.target.value); } rendre(); });
  $("#barre").addEventListener("click", e => { const b = e.target.closest("[data-decor]"); if (!b) return; evt.modele = b.dataset.decor; document.querySelectorAll("[data-decor]").forEach(x => x.setAttribute("aria-pressed", x === b)); habiller(); rendre(); });
  $("#imprimer").addEventListener("click", async () => { await document.fonts?.ready; await Promise.all([...document.querySelectorAll("#impression img")].map(i => i.decode().catch(() => {}))); print(); });
  rendre(); addEventListener("resize", rendre); document.fonts?.ready.then(rendre);
}
if (demo) { const t = DEMOS[Q.get("demo")] ? Q.get("demo") : "anniversaire"; evt = { type: t, ...DEMOS[t] }; const s = Q.get("decor"); evt.modele = DECORS[s] ? s : (LIEUX[t] || LIEUX_MARIAGE)[0]; ouvrir(); }
else {
  const { db, exigerOrganisateur } = await import("./commun.js?v=6"), fs = await import("https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js");
  exigerOrganisateur($("#barre"), async () => {
    try {
      const lire = async n => (await fs.getDoc(fs.doc(db, `events/${E}/outils/${n}`))).data();
      evt = (await fs.getDoc(fs.doc(db, "events", E))).data();
      const [escape, defis, dits, quiz] = await Promise.all(["escape", "defis", "dits", "quiz"].map(lire)); O = { escape, defis, dits, quiz };
      demo = !(evt.options || []).includes("jeux"); ouvrir();
    } catch (err) { console.error("Jeux à imprimer", err); $("#barre").innerHTML = "<h1>Un instant</h1><p>Vos jeux n’ont pas pu être chargés. Rechargez la page.</p>"; }
  });
}
