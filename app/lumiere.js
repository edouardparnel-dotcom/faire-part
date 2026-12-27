// La salle s'allume. ?e=<événement> page ouverte par le QR code · &ecran grand écran avec le QR code · &regie hôtes · &dj=<clé> animateur sans compte · ?demo exemple public.
import { nomsFete } from "./jeux-fetes.js?v=2";
import { DEMOS } from "./jeux-outils.js?v=1";
import { decorJeux, varsJeux, ecritures, LIEUX } from "./decor-jeux.js?v=1";
import { traduire, langueChoisie, RTL } from "./langues.js?v=20";
import { MOTIFS, COULEURS, allume, salleVue, flash, tempoDe, programme } from "./interlude-commun.js?v=2";

const Q = new URLSearchParams(location.search), E = Q.get("e"), vue = document.querySelector("#vue"), $ = s => vue.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const ORDRE = ["tous", "vague", "rideau", "etoiles", "duo", "souffle", "mesure", "decompte"], AVANCE = 900;   // les ordres partent avec un peu d'avance : tous les téléphones les reçoivent à temps
let evt, H, L = "fr", decal = 0; const t = x => traduire(L, x), maintenant = () => Date.now() + decal, rvb = c => { const n = parseInt((COULEURS[c]?.[1] || "#FFE2A0").slice(1), 16); return `${n >> 16},${n >> 8 & 255},${n & 255}`; };
const seconde = I => I.motif === "decompte" ? (maintenant() - I.depart) / 1000 : -1, chiffre = I => { const s = seconde(I); return s >= 0 && s < 10 ? Math.ceil(10 - s) : ""; };
function habiller() { H = decorJeux(evt); ecritures(H); document.body.style.cssText = varsJeux(H); }
function langue() { L = langueChoisie(["fr", "en", "es", "pt", "ht", "it", "de", "nl", "tr", "ar", "zh", "vi", "sw", "yo"], "", "fr"); document.documentElement.lang = L; if (RTL.includes(L)) document.documentElement.dir = "rtl"; }
// L'ordre en cours reste en place jusqu'à l'heure de départ du suivant
function suite() { let l = []; return { ajouter: I => { l = [...l.filter(x => x.depart !== I.depart), I].slice(-3); }, courant: () => { const n = maintenant(), p = l.filter(x => x.depart <= n); return p.at(-1) || { motif: "noir", depart: 0, tempo: 2000, couleur: "or" }; } }; }
const vueDe = f => () => { const I = f(); return { motif: I.motif, t: (maintenant() - I.depart) / 1000, tempo: I.tempo, rvb: rvb(I.couleur) }; };
const qr = url => { const q = window.qrcode(0, "M"); q.addData(url); q.make(); return q.createSvgTag({ scalable: true, margin: 0 }); };

// ---------- Le téléphone d'un invité : un seul toucher
function invite(courant, pret = () => {}) {
  langue(); vue.innerHTML = `<section class="in-centre"><p class="in-noms">${esc(nomsFete(evt) || evt.titre)}</p><h1>${t("La salle s’allume")}</h1><h2 style="font-size:24px">${t("Où êtes-vous dans la salle ?")}</h2><div class="in-choix">${["Près de la piste", "Au milieu", "Au fond"].map((x, i) => `<button type="button" data-place="${i}">${t(x)}</button>`).join("")}</div><p style="font-size:17px">${t("Touchez votre place : votre téléphone demandera la caméra pour allumer le flash. Rien n’est filmé.")}</p></section>`;
  vue.addEventListener("click", async e => { const b = e.target.closest("[data-place]"); if (!b || $(".in-lumiere")) return; const h = Math.random(), x = Math.min(1, Math.max(0, [.12, .5, .88][+b.dataset.place] + (h - .5) * .2));
    vue.innerHTML = `<div class="in-lumiere in-centre"><span class="chiffre"></span><p data-mot></p></div>`; const l = $(".in-lumiere"), c = $(".chiffre"), m = $("[data-mot]");
    let veille = null; const eveil = () => { navigator.wakeLock?.request("screen").then(v => { veille = v; }).catch(() => {}); }; eveil(); document.documentElement.requestFullscreen?.().catch(() => {});
    let F = await flash(); m.innerHTML = `<b>${t("C’est prêt. Gardez cette page ouverte et profitez.")}</b><br>${t(F.ok ? "Le DJ s’occupe du reste." : "Votre écran éclairera à la place du flash.")}`; setTimeout(() => l.classList.add("discret"), 7000); pret();
    // Revenu d'une autre appli : le flash et la veille se reprennent
    document.addEventListener("visibilitychange", async () => { if (document.hidden) { F.eteindre(); veille = null; } else { eveil(); if (!F.ok) F = await flash(); } });
    let etat = false, change = 0;   // au moins une seconde dans le même état, même si l'animateur change d'avis très vite (épilepsie photosensible)
    setInterval(() => { const I = courant(), veut = allume(I.motif, (maintenant() - I.depart) / 1000, x, h, I.tempo), n0 = performance.now(); if (veut !== etat && n0 - change >= 950) { etat = veut; change = n0; } const v = etat; l.style.setProperty("--ton", COULEURS[I.couleur]?.[1] || "#FFE2A0"); l.classList.toggle("on", v); if (!document.hidden) F.mettre(v); const n = chiffre(I); if (c.textContent !== String(n)) c.textContent = n; }, 40);
  });
}

// ---------- Le grand écran : le QR code en grand, puis la salle vue de haut avec le code dans un coin
function ecran(url, courant, compte = () => "", exemple = "") {
  let mode = "", stop = null; const outils = `<div class="lu-outils"><button type="button" class="in-btn clair" data-imprimer>Imprimer pour les tables</button><button type="button" class="in-btn clair" data-plein>Plein écran</button></div>`;
  const rendre = () => { const I = courant(), n = I.motif === "noir" ? "code" : "salle"; if (n !== mode) { mode = n; stop?.(); stop = null; const o = document.fullscreenElement ? "" : outils;
      if (n === "code") vue.innerHTML = `<section class="in-ecran">${H.img ? `<img class="in-fond" src="${esc(H.img)}" alt="">` : ""}<p class="in-noms">${esc(nomsFete(evt) || evt.titre)}</p><h1 style="font-size:clamp(34px,5.4vw,110px)">Scannez, touchez, levez la main</h1><div class="lu-qr">${qr(url)}</div><p class="compte"></p>${o}</section>`;
      else { vue.innerHTML = `<section class="in-ecran"><canvas></canvas><span class="chiffre"></span><div class="lu-qr lu-coin ${exemple ? "ex" : ""}">${qr(url)}</div>${exemple}${o}</section>`; stop = salleVue($("canvas"), vueDe(courant)); } }
    const c = $(".chiffre"), k = $(".compte"); if (c) c.textContent = chiffre(I); if (k) k.textContent = compte(); };
  rendre(); setInterval(rendre, 100); document.addEventListener("fullscreenchange", () => { mode = ""; rendre(); }); navigator.wakeLock?.request("screen").catch(() => {});
  vue.addEventListener("click", e => { if (e.target.closest("[data-plein]")) document.documentElement.requestFullscreen?.().catch(() => {}); if (e.target.closest("[data-imprimer]")) print(); });
}

// ---------- La télécommande : de gros boutons, lisibles dans le noir
function telecommande(courant, envoyer, compte) {
  let voulu = { motif: "noir", couleur: "or", tempo: 2000 }, coups = [];
  vue.innerHTML = `<div class="lu-dj"><header><h1>La salle s’allume</h1><span class="compte"></span></header><canvas class="in-salle"></canvas><button type="button" class="lu-noir" data-motif="noir">Éteindre la salle</button><div class="lu-gros">${ORDRE.map(m => `<button type="button" data-motif="${m}">${MOTIFS[m][0]}</button>`).join("")}<button type="button" data-taper>Tapez le rythme</button></div><div class="lu-tons" role="group" aria-label="Couleur des écrans">${Object.entries(COULEURS).map(([k, [n, c]]) => `<button type="button" data-ton="${k}" style="--c:${c}" aria-label="${n}"></button>`).join("")}</div><p data-info role="status" style="font-size:16px">La couleur s’affiche sur les écrans. Le flash, lui, reste blanc.</p></div>`;
  salleVue($(".in-salle"), vueDe(courant)); navigator.wakeLock?.request("screen").catch(() => {}); const marquer = () => { vue.querySelectorAll("[data-motif]").forEach(b => { b.setAttribute("aria-pressed", b.dataset.motif === voulu.motif); }); vue.querySelectorAll("[data-ton]").forEach(b => { b.setAttribute("aria-pressed", b.dataset.ton === voulu.couleur); }); }; marquer();
  setInterval(() => { $(".compte").textContent = compte(); }, 500);
  const partir = async depart => { marquer(); try { await envoyer({ ...voulu, depart: Math.round(depart || maintenant() + AVANCE) }); } catch (x) { console.error("Télécommande", x); $("[data-info]").textContent = "L’ordre n’est pas parti. Vérifiez le réseau, ou demandez un nouveau lien aux mariés."; } };
  vue.addEventListener("pointerdown", e => { if (!e.target.closest("[data-taper]")) return; const n = performance.now(); if (n - (coups.at(-1) || 0) > 2200) coups = []; coups = [...coups, n].slice(-8); const p = tempoDe(coups); if (!p) { $("[data-info]").textContent = "Continuez à taper sur le temps…"; return; } voulu = { ...voulu, motif: "mesure", tempo: Math.max(1000, p) }; $("[data-info]").textContent = "La salle suit votre rythme."; clearTimeout(partir.attente); const maint = maintenant(); partir.attente = setTimeout(() => partir(maint + Math.ceil(1500 / voulu.tempo) * voulu.tempo), 500); });
  vue.addEventListener("click", e => { const m = e.target.closest("[data-motif]"), c = e.target.closest("[data-ton]"); if (m) { voulu.motif = m.dataset.motif; partir(); } else if (c) { voulu.couleur = c.dataset.ton; const I = courant(); I.motif === voulu.motif && I.motif !== "noir" ? partir(I.depart + .001 > maintenant() ? 0 : suivre(I)) : marquer(); } });
  // Changer de couleur ne coupe pas le mouvement : on repart sur un multiple exact de la même horloge
  const suivre = I => ["mesure", "souffle", "duo", "tous"].includes(I.motif) ? I.depart + Math.ceil((maintenant() + AVANCE - I.depart) / (I.motif === "mesure" ? 2 * I.tempo : I.motif === "duo" ? 6000 : I.motif === "souffle" ? 7000 : 1)) * (I.motif === "mesure" ? 2 * I.tempo : I.motif === "duo" ? 6000 : I.motif === "souffle" ? 7000 : 1) : 0;
}

async function vraie() {
  const { auth, db, PRET, exigerOrganisateur, aLaMain } = await import("./commun.js?v=6"), { doc, getDoc, setDoc, onSnapshot, collection, serverTimestamp } = await import("https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js"), { signInAnonymously } = await import("https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js"), ch = n => doc(db, `events/${E}/${n}`); if (!PRET) return;
  await auth.authStateReady(); evt = (await getDoc(doc(db, "events", E))).data(); if (!evt) throw new Error("événement inconnu"); habiller(); const file = suite(), url = new URL(`lumiere.html?e=${encodeURIComponent(E)}`, location.href).href;
  const ecouter = () => onSnapshot(ch("lumiere/etat"), s => { if (s.exists()) file.ajouter(s.data()); }, e => console.error("Lumière", e));
  // L'heure commune : celle du serveur, mesurée sur un aller-retour
  const caler = async () => { const p = ch(`lumieres/${auth.currentUser.uid}`), a = Date.now(); await setDoc(p, { le: serverTimestamp() }); const b = Date.now(), le = (await getDoc(p)).data()?.le?.toMillis?.(); if (le && b - a < 4000) decal = le - (a + b) / 2; };
  let n = 0; const compter = () => onSnapshot(collection(db, `events/${E}/lumieres`), s => { const m = auth.currentUser?.uid; n = s.docs.filter(d => d.id !== m && (d.data().le?.toMillis?.() || Date.now()) > Date.now() - 43200000).length; }, () => {}), compte = () => n ? `${n} téléphone${n > 1 ? "s" : ""}` : "";
  if (Q.has("dj")) { if (!auth.currentUser) await signInAnonymously(auth); try { await setDoc(ch(`animateurs/${auth.currentUser.uid}`), { cle: Q.get("dj") }); } catch { vue.innerHTML = `<section class="in-centre"><h2>Ce lien n’est plus valable.</h2><p>Demandez-en un nouveau aux mariés.</p></section>`; return; } await caler().catch(() => {}); ecouter(); compter(); return telecommande(file.courant, x => { file.ajouter(x); return setDoc(ch("lumiere/etat"), x); }, compte); }
  if (Q.has("regie") || Q.has("ecran")) { const z = document.createElement("section"); z.className = "in-centre"; vue.replaceChildren(z); return exigerOrganisateur(z, async u => { if (!(await aLaMain(evt, E, u.uid))) { z.innerHTML = "<p>Cette page est réservée aux hôtes.</p>"; return; } await caler().catch(() => {}); ecouter(); compter(); Q.has("ecran") ? ecran(url, file.courant, compte) : telecommande(file.courant, x => { file.ajouter(x); return setDoc(ch("lumiere/etat"), x); }, compte); }); }
  ecouter(); invite(file.courant, async () => { try { if (!auth.currentUser) await signInAnonymously(auth); await caler(); } catch (e) { console.error("Heure", e); } });
}
function demo() {
  const k = DEMOS[Q.get("demo")] ? Q.get("demo") : "mariage"; evt = { type: k, ...DEMOS[k], modele: (LIEUX[k] || ["riad-3d"])[0] }; habiller(); const courant = () => programme(maintenant());
  if (Q.has("dj")) { const f = suite(); return telecommande(f.courant, async x => { f.ajouter(x); }, () => "Exemple"); }
  if (matchMedia("(pointer:coarse)").matches || Q.has("tel")) return invite(courant);
  const url = new URL("lumiere.html?demo=" + k + "&tel", location.href).href; ecran(url, courant, () => "", `<div class="lu-mot"><p class="in-noms">${esc(nomsFete(evt))}</p><h1>La salle s’allume</h1><p>Scannez avec deux ou trois téléphones et regardez-les suivre le même mouvement. <a href="lumiere.html?demo=${k}&dj">Voir la télécommande du DJ</a></p></div>`);
}
if (E) vraie().catch(e => { console.error("Lumière", e); vue.innerHTML = `<section class="in-centre"><h2>${t("Le jeu n’a pas pu s’ouvrir. Rechargez la page.")}</h2></section>`; }); else demo();
