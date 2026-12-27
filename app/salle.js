// La salle de jeux des invités : deux jeux en 3D (salle3d.js), le bingo, les mots mêlés et les bulletins. Tout se joue à l'écran.
// ?e=<événement>&g=<jeton> depuis l'invitation ; ?e=…&essai pour les hôtes ; ?demo=<fête>&decor=<scène> pour l'exemple public.
import { jeuxPour, nomsFete } from "./jeux-fetes.js?v=2";
import { DEMOS, hasard, melanger, sansAccent, motsMeles } from "./jeux-outils.js?v=1";
import { decorJeux, varsJeux, ecritures, DECORS, LIEUX } from "./decor-jeux.js?v=1";
import { traduire, langueChoisie, RTL } from "./langues.js?v=18";

const Q = new URLSearchParams(location.search), E = Q.get("e"), G = Q.get("g"), vue = document.querySelector("#vue"), $ = s => vue.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const LIEUX_MARIAGE = ["riad-3d", "kreyol-3d", "come-3d", "versailles-3d", "kente-3d", "provence-3d", "shiromuku-3d", "chalet-3d"].filter(x => DECORS[x]);
let evt, H, J, L = "fr", salle = {}, classement = [], envoyer = async () => {}, bulletin = { lire: async () => null, garder: async () => {} }, partie3d = null, exemple = !E, moi = "", prenom = "";
const t = x => traduire(L, x), cle = n => `mv-salle-${E ? E + (G || "") : "demo-" + evt.type}-${n}`;
const lire = (n, d) => { try { return JSON.parse(localStorage.getItem(cle(n))) ?? d; } catch { return d; } }, ecrire = (n, v) => { try { localStorage.setItem(cle(n), JSON.stringify(v)); } catch {} };
const JEUX = () => ({ gateau: ["La pièce montée", "Touchez l’écran pour poser chaque étage."], cloches: ["Sous les cloches", "Retrouvez les six paires."], bingo: ["Le bingo", "Touchez une case quand c’est trouvé."], mots: ["Les mots mêlés", "Glissez le doigt sur les mots."], bulletin: ["Les bulletins", "Quelques mots que les hôtes garderont."] });
const DESSIN = {
  bingo: `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="2.4">${Array.from({ length: 16 }, (_, i) => `<rect x="${4 + (i % 4) * 24}" y="${4 + Math.floor(i / 4) * 24}" width="20" height="20" rx="4" ${[0, 5, 10, 15, 3, 9].includes(i) ? 'fill="currentColor"' : ""}/>`).join("")}</svg>`,
  mots: `<svg viewBox="0 0 100 100" fill="currentColor" font-family="Karla,sans-serif" font-weight="600" font-size="15" text-anchor="middle"><g stroke="currentColor" stroke-linecap="round" stroke-width="17" opacity=".26"><path d="M14 30H86M14 48 68 84"/></g>${"RPTEAFETEBJOIESLMAUANRBIUM".slice(0, 25).split("").map((c, i) => `<text x="${14 + (i % 5) * 18}" y="${17 + Math.floor(i / 5) * 18}">${["RPTEA", "FETES", "BJOIN", "LMAUR", "NRBIX"][Math.floor(i / 5)][i % 5]}</text>`).join("")}</svg>`,
  bulletin: `<svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M10 42 50 14 90 42V86H10Z"/><path d="M10 42 50 68 90 42M22 34V20H78V34" fill="none"/><path d="M34 30H66M38 39H62"/></svg>` };

const record = n => lire("records", {})[n] || 0;
// Le score part en arrière-plan : la fin de partie s'affiche même sans réseau
function gagner(n, points) { const R = lire("records", {}); if (points > (R[n] || 0)) { R[n] = Math.round(points); ecrire("records", R); envoyer(R).catch(e => console.error("Score", e)); return true; } return false; }

// ---------- L'accueil
function menu() {
  const ouverts = Object.entries(JEUX());
  const carte = ([k, [nom, d]]) => { const g = k === "gateau" || k === "cloches", r = record(k); return `<button type="button" class="sj-jeu ${g ? "grand" : "petit"}" data-jeu="${k}"><span class="img">${g ? `<img src="salle/${k}.webp?v=1" alt="">` : DESSIN[k]}</span><span class="txt"><b>${t(nom)}</b><i>${t(d)}</i>${g || r ? `<span class="bas">${g ? `<u>${t("Jouer")}</u>` : ""}${r ? `<small>${t("Votre record")} : ${r}</small>` : ""}</span>` : ""}</span></button>`; };
  vue.innerHTML = `<header class="sj-tete">${H.img ? `<img src="${esc(H.img)}" alt="">` : ""}<div><p class="sj-noms">${esc(nomsFete(evt) || evt.titre)}</p><h1>${t("La salle de jeux")}</h1><p>${t("Des jeux à faire seul ou à plusieurs, sur votre téléphone.")}</p></div></header>
    ${exemple ? `<div class="sj-decors" role="group" aria-label="Le décor">${(LIEUX[evt.type] || LIEUX_MARIAGE).map(s => `<button type="button" data-decor="${s}" aria-pressed="${s === evt.modele}"><img src="../${s}/jeux.webp" alt=""><span>${esc(DECORS[s].nom)}</span></button>`).join("")}</div>` : ""}
    <section class="sj-jeux">${ouverts.map(carte).join("")}</section><section id="classement"></section>`;
  rangs();
}
function rangs() { const z = $("#classement"); if (!z) return; const l = classement.map(x => ({ ...x, total: ["gateau", "cloches", "bingo", "mots"].reduce((s, k) => s + (+x[k] || 0), 0) })).filter(x => x.total).sort((a, b) => b.total - a.total).slice(0, 10); z.className = l.length ? "sj-class" : ""; z.innerHTML = l.length ? `<h2>${t("Le classement")}</h2><ol>${l.map((x, i) => `<li class="${x.id === moi ? "moi" : ""}"><span>${i + 1}. ${esc(x.prenom)}</span><b>${x.total}</b></li>`).join("")}</ol>` : ""; }
const barre = (titre, score = "") => `<div class="sj-barre"><button type="button" class="sj-retour" data-menu>${t("Tous les jeux")}</button><h2>${esc(titre)}</h2><span class="sj-score">${score}</span></div>`;

// ---------- Les deux jeux en 3D
async function jeu3d(n) {
  const [nom, consigne] = JEUX()[n], gateau = n === "gateau"; vue.innerHTML = `<div class="sj-3d"><canvas aria-label="${esc(t(nom))}"></canvas>${barre(t(nom))}${gateau ? '<p class="sj-gros" aria-live="polite"></p>' : ""}<p class="sj-aide"><span>${t(consigne)}</span></p></div>`;
  const z = $(".sj-3d"), aide = $(".sj-aide"), score = $(".sj-score"), gros = $(".sj-gros"); let touches = 0, neuf = false;
  const o = { decor: H.img, type: evt.type || "mariage", accent: H.accent, accent2: H.accent2, clair: H.clair, voile: H.voile, nuit: H.nuit,
    score: (a, b, c) => { if (gateau) { score.textContent = b || ""; gros.innerHTML = a ? `${a}<small>${c ? `${t("Parfait")}${c > 1 ? ` × ${c}` : ""}` : ""}</small>` : ""; } else score.textContent = `${a} / 6`; },
    fin: r => { if (!z.isConnected) return; neuf = gagner(n, r.points); gros && (gros.innerHTML = ""); z.insertAdjacentHTML("beforeend", `<div class="sj-fin"><h3>${gateau ? `${r.etages} ${t(r.etages > 1 ? "étages" : "étage")}` : t("Bravo !")}</h3><p>${gateau ? "" : `${r.coups} ${t("coups")} · `}${r.points} ${t("points")}${neuf ? `<br><b>${t("Votre record")}</b>` : ""}</p><div class="deux"><button type="button" class="sj-btn" data-rejouer>${t("Rejouer")}</button><button type="button" class="sj-btn clair" data-menu>${t("Tous les jeux")}</button></div></div>`); } };
  try { const m = await import("./salle3d.js?v=1"); if (!z.isConnected) return; const p = await (gateau ? m.pieceMontee : m.cloches)($("canvas"), o); if (!z.isConnected) return p.detruire(); partie3d = p; window.__partie = p; }
  catch (e) { console.error("Jeu 3D", e); if (z.isConnected) vue.innerHTML = `<div class="sj-page">${barre(t(nom))}<p class="sj-attente">${t("La 3D ne s’ouvre pas sur ce téléphone. Les autres jeux vous attendent.")}</p></div>`; return; }
  const toucher = (x, y) => { if (z.querySelector(".sj-fin")) return; if (++touches > (gateau ? 2 : 1)) aide.style.opacity = 0; partie3d?.toucher(x, y); };
  $("canvas").addEventListener("pointerdown", e => { e.preventDefault(); toucher(e.clientX, e.clientY); });
  z.addEventListener("click", e => { if (!e.target.closest("[data-rejouer]")) return; z.querySelector(".sj-fin").remove(); partie3d.recommencer(); });
  if (gateau) z._clavier = e => { if (e.code === "Space" && !e.target.closest("button")) { e.preventDefault(); toucher(0, 0); } };
}
addEventListener("keydown", e => { document.querySelector(".sj-3d")?._clavier?.(e); });

// ---------- Le bingo : chacun sa grille ; une personne différente par case, ou un cadeau
function bingo(neuve) {
  const phrases = (salle.bingo?.length >= 16 ? salle.bingo : J.bingo), trouve = /quelqu/.test(J.bingoTitre); let B = lire("bingo", null);
  if (neuve || !B || B.cases.length !== 16) { const h = hasard(String(Math.random())); B = { cases: melanger(phrases, h).slice(0, 16).map(x => ({ x, nom: "" })) }; ecrire("bingo", B); }
  const LIGNES = [...Array(4).keys()].flatMap(i => [[0, 1, 2, 3].map(k => i * 4 + k), [0, 1, 2, 3].map(k => k * 4 + i)]).concat([[0, 5, 10, 15], [3, 6, 9, 12]]), faites = () => LIGNES.filter(l => l.every(i => B.cases[i].ok)), pts = () => B.cases.filter(c => c.ok).length * 5 + faites().length * 20;
  vue.innerHTML = `<div class="sj-page">${barre(t("Le bingo"))}<div class="sj-carte"><div class="sj-dans"><p class="sj-consigne"><b>${esc(J.bingoTitre)}</b><br>${t("Touchez une case quand c’est trouvé.")}</p><div class="sj-bingo" lang="fr"></div><div class="sj-actions"><button type="button" class="sj-btn clair" data-neuve>${t("Nouvelle grille")}</button></div></div></div></div><dialog><form method="dialog"><h3></h3><label>${t("Son prénom")}<input name="nom" maxlength="30" autocomplete="off"></label><button class="sj-btn">${t("C’est trouvé")}</button></form></dialog>`;
  const z = $(".sj-bingo"), d = $("dialog"); let vise = -1, avant = faites().length;
  const montrer = () => { const f = new Set(faites().flat()); z.innerHTML = B.cases.map((c, i) => `<button type="button" data-case="${i}" aria-pressed="${!!c.ok}" class="${c.ok ? "ok" : ""} ${f.has(i) ? "ligne" : ""}"><span>${esc(trouve ? "… " + c.x : c.x)}</span>${c.nom ? `<small>${esc(c.nom)}</small>` : ""}</button>`).join(""); $(".sj-score").textContent = pts() || ""; };
  const cocher = (i, nom) => { B.cases[i].ok = true; B.cases[i].nom = nom.trim(); ecrire("bingo", B); montrer(); gagner("bingo", pts()); const n = faites().length; if (n > avant) { navigator.vibrate?.([20, 40, 20]); $(".sj-consigne").innerHTML = `<b style="font-size:26px">${t("Bingo !")}</b>`; } avant = n; };
  z.addEventListener("click", e => { const b = e.target.closest("[data-case]"); if (!b) return; vise = +b.dataset.case; const c = B.cases[vise]; if (c.ok) { c.ok = false; c.nom = ""; ecrire("bingo", B); avant = faites().length; return montrer(); } if (!trouve) return cocher(vise, ""); d.querySelector("h3").textContent = "… " + c.x; d.querySelector("input").value = ""; d.returnValue = ""; d.showModal(); });
  d.addEventListener("click", e => { if (e.target === d) d.close(); }); d.querySelector("form").addEventListener("submit", () => cocher(vise, d.querySelector("input").value)); $("[data-neuve]").addEventListener("click", () => bingo(true)); montrer();
}

// ---------- Les mots mêlés : on glisse le doigt d'un bout à l'autre du mot
function mots() {
  const noms = nomsFete(evt).split(/\s+(?:&|et)\s+/i).map(x => sansAccent(x.split(" ")[0]).slice(0, 11)).filter(x => x.length > 2), M = [...new Set([...noms, ...(salle.mots?.length ? salle.mots.map(sansAccent) : J.mots)])].filter(x => x.length > 2 && x.length < 13).slice(0, 10), m = motsMeles(M, hasard(String(Math.random()))), N = 13, vus = new Set(), debut = Date.now();
  vue.innerHTML = `<div class="sj-page">${barre(t("Les mots mêlés"), `0 / ${M.length}`)}<div class="sj-carte"><div class="sj-dans"><p class="sj-consigne">${t("Glissez le doigt sur les mots.")}</p><div class="sj-mots"><div class="sj-grille" dir="ltr"><svg viewBox="0 0 ${N} ${N}"><g></g><line class="trait" visibility="hidden"/></svg>${m.g.flat().map(c => `<span>${c}</span>`).join("")}</div><div class="sj-liste">${M.map(x => `<span data-mot="${x}">${x}</span>`).join("")}</div></div></div></div></div>`;
  const z = $(".sj-grille"), trait = $(".trait"); let a = null, b = null; const ou = e => { const r = z.getBoundingClientRect(); return [Math.max(0, Math.min(N - 1, Math.floor((e.clientX - r.left) / r.width * N))), Math.max(0, Math.min(N - 1, Math.floor((e.clientY - r.top) / r.height * N)))]; };
  const poser = (l, p, q) => { l.setAttribute("x1", p[0] + .5); l.setAttribute("y1", p[1] + .5); l.setAttribute("x2", q[0] + .5); l.setAttribute("y2", q[1] + .5); };
  const droit = p => { let dx = p[0] - a[0], dy = p[1] - a[1]; const g = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)), n = Math.max(Math.abs(dx), Math.abs(dy)), ux = Math.round(Math.cos(g * Math.PI / 4)), uy = Math.round(Math.sin(g * Math.PI / 4)); let k = n; while (k && (a[0] + ux * k < 0 || a[0] + ux * k >= N || a[1] + uy * k < 0 || a[1] + uy * k >= N)) k--; return [a[0] + ux * k, a[1] + uy * k]; };
  z.addEventListener("pointerdown", e => { e.preventDefault(); z.setPointerCapture?.(e.pointerId); a = b = ou(e); poser(trait, a, b); trait.setAttribute("visibility", "visible"); });
  z.addEventListener("pointermove", e => { if (a) { b = droit(ou(e)); poser(trait, a, b); } });
  const lacher = () => { if (!a) return; const n = Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])), dx = Math.sign(b[0] - a[0]), dy = Math.sign(b[1] - a[1]); let s = ""; for (let i = 0; i <= n; i++) s += m.g[a[1] + dy * i][a[0] + dx * i]; const mot = M.find(x => !vus.has(x) && (x === s || x === [...s].reverse().join(""))); trait.setAttribute("visibility", "hidden");
    if (mot) { vus.add(mot); const l = document.createElementNS("http://www.w3.org/2000/svg", "line"); poser(l, a, b); $("svg g").append(l); $(`[data-mot="${mot}"]`).classList.add("vu"); $(".sj-score").textContent = `${vus.size} / ${M.length}`; navigator.vibrate?.(14);
      if (vus.size === M.length) { const s2 = Math.round((Date.now() - debut) / 1000), p = Math.max(30, 200 - Math.round(s2 / 2)); gagner("mots", p); $(".sj-consigne").innerHTML = `<b style="font-size:28px">${t("Bravo !")}</b><br>${p} ${t("points")}`; $(".sj-dans").insertAdjacentHTML("beforeend", `<div class="sj-actions"><button type="button" class="sj-btn" data-encore>${t("Rejouer")}</button></div>`); $("[data-encore]").addEventListener("click", mots); scrollTo({ top: 0, behavior: "smooth" }); } }
    a = null; };
  z.addEventListener("pointerup", lacher); z.addEventListener("pointercancel", () => { a = null; trait.setAttribute("visibility", "hidden"); });
}

// ---------- Les bulletins : pronostics ou mots à garder, envoyés aux hôtes
async function bulletins() {
  const deja = lire("bulletin", null) || await Promise.race([bulletin.lire().catch(() => null), new Promise(r => setTimeout(r, 1500))]), C = J.bulletin; if (location.hash !== "#bulletin") return;
  vue.innerHTML = `<div class="sj-page">${barre(t("Les bulletins"))}<div class="sj-carte"><div class="sj-dans"><p class="sj-consigne"><b>${esc(J.bulletinTitre)}</b></p><form class="sj-form">${prenom ? "" : `<label>${t("Votre prénom")}<input name="prenom" maxlength="60" required value="${esc(deja?.prenom || "")}"></label>`}${C.map((x, i) => `<label>${esc(x)}<input name="r${i}" maxlength="300" value="${esc(deja?.reponses?.[i] || "")}"></label>`).join("")}<div class="sj-actions"><button class="sj-btn">${t("Envoyer")}</button></div><p class="sj-consigne" role="status"></p></form></div></div></div>`;
  $("form").addEventListener("submit", async e => { e.preventDefault(); const f = e.target, b = { prenom: (prenom || f.prenom.value).trim().slice(0, 60), reponses: C.map((_, i) => f["r" + i].value.trim().slice(0, 300)) }, s = f.querySelector("[role=status]"); if (!b.reponses.some(Boolean)) return; f.querySelector("button").disabled = true;
    try { await Promise.race([bulletin.garder(b, C), new Promise((_, non) => setTimeout(non, 12000, new Error("réseau")))]); ecrire("bulletin", b); s.innerHTML = `<b>${t("C’est envoyé, merci.")}</b>`; } catch (x) { console.error("Bulletin", x); s.textContent = t("L’envoi n’a pas abouti. Réessayez."); } f.querySelector("button").disabled = false; });
}

// ---------- Aller d'un jeu à l'autre ; la touche retour du téléphone ramène à l'accueil
function aller() { partie3d?.detruire(); partie3d = null; const n = location.hash.slice(1); scrollTo(0, 0); if (n === "gateau" || n === "cloches") jeu3d(n); else if (n === "bingo") bingo(); else if (n === "mots") mots(); else if (n === "bulletin") bulletins(); else menu(); }
addEventListener("hashchange", aller);
function habiller() { H = decorJeux(evt); ecritures(H); document.body.style.cssText = varsJeux(H); J = jeuxPour(evt); document.querySelector("meta[name=theme-color]").content = H.nuit; }
vue.addEventListener("click", e => { const j = e.target.closest("[data-jeu]"), d = e.target.closest("[data-decor]"); if (j) location.hash = j.dataset.jeu; else if (e.target.closest("[data-menu]")) location.hash = ""; else if (d) { evt.modele = d.dataset.decor; const x = $(".sj-decors").scrollLeft; habiller(); menu(); $(".sj-decors").scrollLeft = x; } });
const attente = x => { vue.innerHTML = `<p class="sj-attente">${esc(x)}</p>`; };
function langue(l) { L = l; document.documentElement.lang = l; if (RTL.includes(l)) document.documentElement.dir = "rtl"; document.title = `${evt.titre || "Maison Vivat"} · ${t("La salle de jeux")}`; }

if (exemple) {
  const k = DEMOS[Q.get("demo")] ? Q.get("demo") : "anniversaire", s = Q.get("decor"); evt = { type: k, ...DEMOS[k] }; evt.modele = DECORS[s] ? s : (LIEUX[k] || LIEUX_MARIAGE)[0]; langue(Q.get("lang") || "fr"); habiller(); aller();
} else (async () => {
  const { auth, db, PRET } = await import("./commun.js?v=6"), fs = await import("https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js"), { doc, getDoc, setDoc, onSnapshot, collection, serverTimestamp } = fs;
  const essai = Q.has("essai"), ch = n => doc(db, `events/${E}/${n}`); if (!PRET || (!G && !essai)) return attente(t("Ouvrez le lien de votre invitation en entier."));
  await auth.authStateReady();
  if (!essai) { const { signInAnonymously, signOut } = await import("https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js"), relier = async () => { const u = auth.currentUser || (await signInAnonymously(auth)).user, m = ch(`membres/${u.uid}`), s = await getDoc(m); if (!s.exists()) return setDoc(m, { token: G }); if (s.data().token !== G) { await signOut(auth); await signInAnonymously(auth); return relier(); } }; await relier(); }
  evt = (await getDoc(doc(db, "events", E))).data(); let inv = null; if (!essai) { inv = (await getDoc(ch(`invites/${G}`))).data(); moi = auth.currentUser.uid; prenom = String(inv?.prenom || inv?.nom || "").trim().split(/\s+/)[0].slice(0, 60); }
  langue(langueChoisie(evt.design?.langues || ["fr"], inv?.langue, evt.design?.langueDefaut)); habiller();
  if (essai) { salle = (await getDoc(ch("outils/salle")).catch(() => null))?.data() || {}; return aller(); }
  bulletin = { lire: async () => (await getDoc(ch(`bulletins/${G}`))).data(), garder: (b, questions) => setDoc(ch(`bulletins/${G}`), { ...b, questions, majLe: serverTimestamp() }) };
  envoyer = R => { const p = lire("pseudo", "") || prenom; return p ? setDoc(ch(`scores/${moi}`), { prenom: p, ...R, majLe: serverTimestamp() }) : Promise.resolve(); };
  let ouvert = null; onSnapshot(ch("partage/salle"), s => { salle = s.data() || {}; const o = !!salle.ouvert; if (o === ouvert) return; ouvert = o; if (o) { aller(); return; } partie3d?.detruire(); partie3d = null; attente(t("La salle de jeux ouvre bientôt.")); }, e => { console.error("Salle", e); attente(t("Le jeu n’a pas pu s’ouvrir. Rechargez la page.")); });
  onSnapshot(collection(db, `events/${E}/scores`), s => { classement = s.docs.map(d => ({ id: d.id, ...d.data() })); rangs(); }, () => {});
})().catch(e => { console.error("Salle de jeux", e); attente(t("Le jeu n’a pas pu s’ouvrir. Rechargez la page.")); });
