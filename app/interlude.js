// Les interludes en salle. ?e=&g= téléphone de l'invité · ?e=&regie télécommande · ?e=&ecran grand écran · ?demo=<fête>&decor=<scène> exemple public.
import { nomsFete } from "./jeux-fetes.js?v=2";
import { DEMOS } from "./jeux-outils.js?v=1";
import { decorJeux, varsJeux, ecritures, DECORS, LIEUX } from "./decor-jeux.js?v=1";
import { traduire, langueChoisie, RTL } from "./langues.js?v=19";
import { SIGNES, TEINTES, signe, ENIGMES, RENCONTRES, empreinte, tirer, MOTIFS, allume, salleVue, flash } from "./interlude-commun.js?v=3";

const Q = new URLSearchParams(location.search), E = Q.get("e"), G = Q.get("g"), vue = document.querySelector("#vue"), $ = s => vue.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
let evt, H, L = "fr"; const t = x => traduire(L, x), noms = () => nomsFete(evt) || evt.titre || "", fond = () => H.img ? `<img class="in-fond" src="${esc(H.img)}" alt="">` : "";
const DUREE = { moitie: 240, rencontre: 180 }, TITRES = { moitie: "L’autre moitié", rencontre: "La rencontre", lumiere: "La salle s’allume" };
const CONSIGNES = { moitie: "Une énigme, deux moitiés. L’autre est à une autre table.", rencontre: "Une question à poser à quelqu’un que vous ne connaissez pas.", lumiere: "Tous les téléphones s’allument ensemble." };
function habiller() { H = decorJeux(evt); ecritures(H); document.body.style.cssText = varsJeux(H); document.querySelector("meta[name=theme-color]").content = H.nuit; }
function langue(l) { L = l; document.documentElement.lang = l; if (RTL.includes(l)) document.documentElement.dir = "rtl"; }
const centre = (h, classe = "", style = "") => `<section class="in-centre ${classe}" style="${style}">${h}</section>`;
const nombre = s => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7), mele = (l, cle) => l.map((x, i) => [x, nombre(cle + i + x)]).sort((a, b) => a[1] - b[1]).map(x => x[0]);
const enigmeDe = (I, k) => I.enigmes[(nombre(I.partie) + k) % I.enigmes.length], questionDe = (I, k) => I.rencontres[(nombre(I.partie) + k) % I.rencontres.length];

// ---------- Un téléphone dans un duo : le signe à lever, puis chacun sa moitié. Sert aux invités et à l'exemple.
function telephone(z, I, [camp, k], reussi = () => {}) {
  const teinte = `--teinte:${TEINTES[k % TEINTES.length]}`, final = x => { z.innerHTML = centre(`${signe(k)}<h2>${x}</h2><p>${t("Rangez votre téléphone et faites connaissance.")}</p>`, "in-signe", teinte); };
  z.innerHTML = centre(`<h2>${t("Levez votre téléphone")}</h2>${signe(k)}<p>${t("Cherchez le même signe à une autre table.")}</p><button type="button" class="in-btn" data-trouve>${t("Nous nous sommes trouvés")}</button>`, "in-signe", teinte);
  z.querySelector("[data-trouve]").addEventListener("click", () => {
    if (I.type === "rencontre") { reussi(); z.innerHTML = centre(`<h2>${esc(questionDe(I, k))}</h2><p>${t("Posez-vous la question, puis rangez votre téléphone.")}</p>`, "in-signe", teinte); return; }
    const { q, r } = enigmeDe(I, k);
    if (camp === 0) { z.innerHTML = centre(`<h2>${esc(q)}</h2><p>${t("Lisez l’énigme à voix haute. L’autre a les réponses.")}</p>`, "in-signe", teinte); return; }
    z.innerHTML = centre(`<h2>${t("Écoutez l’énigme, puis choisissez à deux.")}</h2><div class="in-choix">${mele(r, I.partie + k).map(x => `<button type="button" data-r="${esc(x)}">${esc(x)}</button>`).join("")}</div>`, "in-signe", teinte);
    z.querySelector(".in-choix").addEventListener("click", e => { const b = e.target.closest("[data-r]"); if (!b) return; if (b.dataset.r === r[0]) { navigator.vibrate?.([20, 40, 60]); reussi(); final(`${t("Bravo !")} ${esc(r[0])}`); } else { b.classList.add("non"); b.disabled = true; } });
  });
}

// ---------- Les lumières sur un téléphone. etat() rend le motif en cours et l'heure commune
function lumieres(z, etat, x, h, arret) {
  z.innerHTML = centre(`<h2>${t("La salle s’allume")}</h2><p>${t("Votre téléphone va demander la caméra : elle sert seulement à allumer le flash, rien n’est filmé.")}</p><button type="button" class="in-btn" data-oui>${t("Allumer mon téléphone")}</button>`);
  let F = null, fin = false, boucle = 0; const eteindre = () => { fin = true; clearInterval(boucle); F?.eteindre(); document.removeEventListener("visibilitychange", cacher); }, cacher = () => { if (document.hidden) F?.mettre(false); };
  z.querySelector("[data-oui]").addEventListener("click", async () => {
    z.innerHTML = `<div class="in-lumiere in-centre"><span class="chiffre"></span><p>${t("Levez votre téléphone, l’écran vers la salle.")}</p>${arret ? `<button type="button" class="in-btn clair" data-arret>${t("Terminer")}</button>` : ""}</div>`; const l = z.querySelector(".in-lumiere"), c = z.querySelector(".chiffre");
    z.querySelector("[data-arret]")?.addEventListener("click", () => { eteindre(); arret(); }); navigator.wakeLock?.request("screen").catch(() => {});
    F = await flash(); if (fin) return F.eteindre(); document.addEventListener("visibilitychange", cacher); const depart = Date.now();
    boucle = setInterval(() => { const s = etat(); if (Date.now() - depart > 600000) return eteindre(); const v = allume(s.motif, s.t, x, h); l.classList.toggle("on", v); if (!document.hidden) F.mettre(v); c.textContent = s.motif === "decompte" && s.t >= 0 && s.t < 10 ? Math.ceil(10 - s.t) : ""; }, 60);
    z.dispatchEvent(new CustomEvent("pret"));
  });
  return eteindre;
}

// ---------- L'exemple public : les deux téléphones côte à côte, et la salle vue de haut
function demo() {
  if (Q.get("jeu") === "lumiere") return location.replace("lumiere.html?demo=" + encodeURIComponent(Q.get("demo") || "mariage"));
  const k = DEMOS[Q.get("demo")] ? Q.get("demo") : "mariage"; evt = { type: k, ...DEMOS[k] }; evt.modele = DECORS[Q.get("decor")] ? Q.get("decor") : (LIEUX[k] || ["riad-3d"])[0]; langue(Q.get("lang") || "fr"); habiller();
  let type = Q.get("jeu") in TITRES ? Q.get("jeu") : "moitie", motif = "etoiles", debut = Date.now(), stop = null, tel = null;
  const rendre = () => { stop?.(); tel?.();  tel = null; vue.innerHTML = `<div class="in-page"><p class="in-noms" style="margin:0">${esc(noms())}</p><h1>Les interludes</h1><p>Trois minutes entre deux plats. Un signe sur le téléphone, puis on le range et on se parle.</p><div class="in-cartes">${["moitie", "rencontre"].map(x => `<button type="button" class="in-carte ${x === type ? "actif" : ""}" data-type="${x}" aria-pressed="${x === type}"><h2>${TITRES[x]}</h2><span>${CONSIGNES[x]}</span></button>`).join("")}</div><div id="scene"></div></div>`;
    const s = $("#scene"); if (type === "lumiere") { s.innerHTML = `<canvas class="in-salle"></canvas><div class="in-motifs">${Object.entries(MOTIFS).map(([m, [n]]) => `<button type="button" data-motif="${m}" aria-pressed="${m === motif}">${n}</button>`).join("")}</div><p style="margin-top:20px"><button type="button" class="in-btn clair" data-flash>Essayer avec mon téléphone</button></p>`; stop = salleVue($(".in-salle"), () => ({ motif, t: (Date.now() - debut) / 1000 })); return; }
    s.innerHTML = `<div class="in-duo"><div><h3>Vous</h3><div class="in-tel"></div></div><div><h3>Quelqu’un, à une autre table</h3><div class="in-tel"></div></div></div><p style="margin-top:20px"><button type="button" class="in-btn clair" data-encore>Un autre duo</button></p>`; const I = { type, partie: String(Math.random()), enigmes: ENIGMES, rencontres: RENCONTRES(noms()) }, n = Math.floor(Math.random() * SIGNES.length); vue.querySelectorAll(".in-tel").forEach((z, i) => telephone(z, I, [i, n]));
  };
  vue.addEventListener("click", e => { const a = e.target.closest("[data-type]"), m = e.target.closest("[data-motif]"); if (a) { type = a.dataset.type; rendre(); } else if (m) { motif = m.dataset.motif; debut = Date.now(); vue.querySelectorAll("[data-motif]").forEach(b => { b.setAttribute("aria-pressed", b === m); }); } else if (e.target.closest("[data-encore]")) rendre(); else if (e.target.closest("[data-flash]")) { stop?.(); debut = Date.now(); if (motif === "noir") motif = "etoiles"; tel = lumieres(vue, () => ({ motif, t: (Date.now() - debut) / 1000 }), .2, .35, rendre); } });
  rendre();
}

// ---------- En vrai : invité, télécommande, grand écran
async function vraie() {
  const { auth, db, PRET, exigerOrganisateur, aLaMain } = await import("./commun.js?v=8"), { doc, getDoc, setDoc, updateDoc, onSnapshot, collection, getDocs, serverTimestamp } = await import("https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js"), ch = n => doc(db, `events/${E}/${n}`), col = n => collection(db, `events/${E}/${n}`);
  if (!PRET) return; const lireI = s => { const d = s.data({ serverTimestamps: "estimate" }); return d ? { ...d, debut: d.debut?.toMillis?.() || Date.now() } : null; };
  if (G) return invite(); const z = document.createElement("section"); z.className = "in-centre"; vue.replaceChildren(z);
  return exigerOrganisateur(z, async u => { evt = (await getDoc(doc(db, "events", E))).data(); if (!(await aLaMain(evt, E, u.uid))) { z.innerHTML = "<p>Cette page est réservée aux hôtes.</p>"; return; } habiller(); Q.has("ecran") ? ecran() : regie(); });

  async function invite() {
    await auth.authStateReady(); const { signInAnonymously, signOut } = await import("https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js"), relier = async () => { const u = auth.currentUser || (await signInAnonymously(auth)).user, m = ch(`membres/${u.uid}`), s = await getDoc(m); if (!s.exists()) return setDoc(m, { token: G }); if (s.data().token !== G) { await signOut(auth); await signInAnonymously(auth); return relier(); } }; await relier();
    evt = (await getDoc(doc(db, "events", E))).data(); const inv = (await getDoc(ch(`invites/${G}`))).data(), uid = auth.currentUser.uid, moi = await empreinte(G); langue(langueChoisie(evt.design?.langues || ["fr"], inv?.langue, evt.design?.langueDefaut)); habiller();
    let I = null, partie = "", arreter = null, decal = 0; const presence = x => setDoc(ch(`presences/${uid}`), { partie, duo: false, lumiere: false, ...x, le: serverTimestamp() });
    onSnapshot(ch("partage/interlude"), s => {
      I = lireI(s); const n = I?.actif ? I.partie : ""; if (n && n === partie) return; if (!n && !partie && vue.querySelector("[data-repos]")) return; partie = n; arreter?.(); arreter = null;
      if (!n) { vue.innerHTML = centre(`${fond()}<h2 class="in-noms">${esc(noms())}</h2><h1 data-repos>${t("Rangez votre téléphone.")}</h1><p>${t("On vous fera signe pour le prochain interlude.")}</p>`); return; }
      const [camp, k, r] = I.tirage?.[moi] || [nombre(G) % 2, nombre(G + "s") % (I.signes || 1), 0]; navigator.vibrate?.(60);
      if (I.type !== "lumiere") return telephone(vue, I, [camp, k], () => { presence({ duo: true }).catch(e => console.error("Duo", e)); });
      arreter = lumieres(vue, () => ({ motif: I.motif, t: (Date.now() + decal - I.debut) / 1000 }), r / Math.max(1, I.nbTables - 1), (nombre(uid) % 997) / 997);
      vue.addEventListener("pret", async () => { const a = Date.now(); await presence({ lumiere: true }).catch(() => {}); const b = Date.now(), m = await getDoc(ch(`presences/${uid}`)).catch(() => null), le = m?.data()?.le?.toMillis?.(); if (le && b - a < 4000) decal = le - (a + b) / 2; }, { once: true });   // l'heure commune : celle du serveur, à une fraction de seconde
    }, e => { console.error("Interlude", e); vue.innerHTML = centre(`<h2>${t("Le jeu n’a pas pu s’ouvrir. Rechargez la page.")}</h2>`); });
  }

  function regie() {
    let I = null, P = [], stop = null; const compte = () => { const l = P.filter(p => p.partie === I?.partie); return I?.type === "lumiere" ? `${l.filter(p => p.lumiere).length} téléphones allumés` : I?.type === "moitie" ? `${l.filter(p => p.duo).length} énigme${l.filter(p => p.duo).length > 1 ? "s résolues" : " résolue"}` : `${l.filter(p => p.duo).length} personnes en conversation`; };
    const rendre = () => { stop?.(); stop = null; const A = I?.actif; vue.innerHTML = `<div class="in-page"><h1>La télécommande</h1><p>Annoncez l’interlude au micro, puis touchez « Lancer ». Vos invités ouvrent leur invitation, le signe les attend.</p>${A ? `<div class="in-etat"><span><b>${TITRES[I.type]}</b> · <span data-compte>${compte()}</span></span><button type="button" class="in-btn in-stop" data-stop>Terminer</button></div>` : ""}
      ${A && I.type === "lumiere" ? `<canvas class="in-salle"></canvas><div class="in-motifs">${Object.entries(MOTIFS).map(([m, [n]]) => `<button type="button" data-motif="${m}" aria-pressed="${m === I.motif}">${n}</button>`).join("")}</div>` : A ? "" : `<div class="in-cartes">${["moitie", "rencontre"].map(x => `<div class="in-carte"><h2>${TITRES[x]}</h2><span>${CONSIGNES[x]}</span><div class="bas"><button type="button" class="in-btn" data-lancer="${x}">Lancer</button></div></div>`).join("")}</div><p data-info role="status" style="margin-top:18px"></p><p><a href="interlude.html?e=${encodeURIComponent(E)}&ecran" target="_blank" rel="noopener">Ouvrir le grand écran</a> sur l’ordinateur relié au projecteur.</p>`}</div>`;
      if (A && I.type === "lumiere") stop = salleVue($(".in-salle"), () => ({ motif: I.motif, t: (Date.now() - I.debut) / 1000 }), I.nbTables); };
    onSnapshot(ch("partage/interlude"), { includeMetadataChanges: false }, s => { const avant = I; I = lireI(s); if (avant?.actif && I?.actif && avant.partie === I.partie && $(".in-page")) { vue.querySelectorAll("[data-motif]").forEach(b => { b.setAttribute("aria-pressed", b.dataset.motif === I.motif); }); return; } rendre(); });
    onSnapshot(col("presences"), s => { P = s.docs.map(d => d.data()); const c = $("[data-compte]"); if (c) c.textContent = compte(); }, () => {});
    vue.addEventListener("click", async e => { const l = e.target.closest("[data-lancer]"), m = e.target.closest("[data-motif]"); try {
      if (l) { l.disabled = true; const [i, tb, q] = await Promise.all([getDocs(col("invites")), getDocs(col("tables")), getDoc(ch("outils/interlude")).catch(() => null)]), tables = tb.docs.map(d => ({ id: d.id, ...d.data() })).sort((x, y) => (x.ordre ?? 0) - (y.ordre ?? 0));
        const perso = q?.data() || {}, enigmes = perso.enigmes?.length ? perso.enigmes : ENIGMES, rencontres = perso.rencontres?.length ? perso.rencontres : RENCONTRES(noms());
        await setDoc(ch("partage/interlude"), { actif: true, type: l.dataset.lancer, partie: Date.now().toString(36), motif: "noir", debut: serverTimestamp(), enigmes, rencontres, ...(await tirer(i.docs.map(d => ({ id: d.id, table: d.data().table })), tables)) }); }
      if (m) await updateDoc(ch("partage/interlude"), { motif: m.dataset.motif, debut: serverTimestamp() });
      if (e.target.closest("[data-stop]")) await updateDoc(ch("partage/interlude"), { actif: false });
    } catch (x) { console.error("Télécommande", x); const i = $("[data-info]"); if (i) i.textContent = "Le lancement n’a pas abouti. Réessayez."; if (l) l.disabled = false; } });
  }

  function ecran() {
    let I = null, P = [], stop = null, tic = 0; const duos = () => P.filter(p => p.partie === I?.partie && p.duo).length, plein = '<button type="button" class="in-btn clair in-plein" data-plein>Plein écran</button>';
    const rendre = () => { stop?.(); stop = null; clearInterval(tic); const bouton = document.fullscreenElement ? "" : plein;
      if (!I?.actif) { vue.innerHTML = `<section class="in-ecran">${fond()}<h1 class="in-noms">${esc(noms())}</h1>${bouton}</section>`; return; }
      if (I.type === "lumiere") { vue.innerHTML = `<section class="in-ecran"><canvas></canvas><span class="chiffre"></span><h1 data-t></h1>${bouton}</section>`; const etat = () => ({ motif: I.motif, t: (Date.now() - I.debut) / 1000 }); stop = salleVue($("canvas"), etat, I.nbTables); tic = setInterval(() => { const s = etat(), c = $(".chiffre"); if (!c) return; c.textContent = s.motif === "decompte" && s.t >= 0 && s.t < 10 ? Math.ceil(10 - s.t) : ""; $("[data-t]").textContent = s.motif === "noir" ? "Ouvrez votre invitation, levez votre téléphone" : ""; }, 100); return; }
      vue.innerHTML = `<section class="in-ecran">${fond()}<p class="in-noms">${esc(noms())}</p><h1>${TITRES[I.type]}</h1><p>Ouvrez votre invitation, levez votre téléphone, trouvez le même signe à une autre table.</p><div class="rang">${Array.from({ length: I.signes || 1 }, (_, k) => signe(k)).join("")}</div><p class="compte"></p>${bouton}</section>`;
      tic = setInterval(() => { const r = Math.max(0, DUREE[I.type] - Math.floor((Date.now() - I.debut) / 1000)), n = duos(), c = $(".compte"); if (c) c.textContent = `${r ? `${Math.floor(r / 60)}:${String(r % 60).padStart(2, "0")}` : "Rangez les téléphones, levez les verres"}${n ? ` · ${n} ${I.type === "moitie" ? (n > 1 ? "énigmes résolues" : "énigme résolue") : "en conversation"}` : ""}`; }, 500); };
    onSnapshot(ch("partage/interlude"), s => { const av = I; I = lireI(s); if (av?.actif && I?.actif && av.partie === I.partie) return; rendre(); }); onSnapshot(col("presences"), s => { P = s.docs.map(d => d.data()); }, () => {});
    vue.addEventListener("click", e => { if (e.target.closest("[data-plein]")) document.documentElement.requestFullscreen?.().then(rendre).catch(() => {}); }); document.addEventListener("fullscreenchange", rendre); navigator.wakeLock?.request("screen").catch(() => {});
  }
}
if (E) vraie().catch(e => { console.error("Interludes", e); vue.innerHTML = centre("<h2>La page n’a pas pu s’ouvrir. Rechargez-la.</h2>"); }); else demo();
