// Les interludes : ce que partagent le téléphone de l'invité, le grand écran, la télécommande et l'exemple public.
// Le téléphone donne un signe, puis on le range : le jeu se passe entre les gens.
const P = { etoile: "M50 6 62 37 95 39 69 60 78 92 50 74 22 92 31 60 5 39 38 37Z", coeur: "M50 90C12 62 5 42 12 26 20 8 42 10 50 28 58 10 80 8 88 26 95 42 88 62 50 90Z", lune: "M66 6A46 46 0 1 0 94 70 38 38 0 1 1 66 6Z", losange: "M50 4 86 50 50 96 14 50Z", couronne: "M10 82 4 26 30 48 50 12 70 48 96 26 90 82Z", feuille: "M12 90C4 40 34 8 92 8 94 62 64 94 26 78L44 50 18 76Z", anneau: "M50 6A44 44 0 1 0 50 94 44 44 0 1 0 50 6ZM50 28A22 22 0 1 1 50 72 22 22 0 1 1 50 28Z", note: "M36 12 86 4V66A15 13 0 1 1 74 54V28L48 32V78A15 13 0 1 1 36 66Z", soleil: "M50 24A26 26 0 1 0 50 76 26 26 0 1 0 50 24ZM45 2H55V17H45ZM45 83H55V98H45ZM2 45H17V55H2ZM83 45H98V55H83ZM13 20 20 13 31 24 24 31ZM69 76 76 69 87 80 80 87ZM80 13 87 20 76 31 69 24ZM24 69 31 76 20 87 13 80Z", fleur: "M50 50C30 40 32 6 50 6S70 40 50 50C60 30 94 32 94 50S60 70 50 50C70 60 68 94 50 94S30 60 50 50C40 70 6 68 6 50S40 30 50 50Z" };
export const SIGNES = Object.keys(P), TEINTES = ["#A62B2B", "#1F6F5C", "#2B4C9B", "#B5561B", "#6B2F86", "#12708A", "#96316A", "#54701C", "#3D3A8C", "#8A5A12"];
export const signe = k => `<svg class="signe" viewBox="0 0 100 100" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="${P[SIGNES[k % SIGNES.length]]}"/></svg>`;

// La question est chez l'un, les réponses chez l'autre : la bonne réponse est toujours écrite en premier ici, puis mélangée
export const ENIGMES = [
  ["Plus il y en a, moins on voit. Qui suis-je ?", ["L’obscurité", "Les étoiles", "Les bougies", "Les fenêtres"]],
  ["J’ai des villes sans maisons et des rivières sans eau. Qui suis-je ?", ["Une carte", "Un rêve", "Un roman", "Un train"]],
  ["On me donne, et ensuite il faut me tenir. Qui suis-je ?", ["Une promesse", "Un secret", "Un cadeau", "Une heure"]],
  ["Je monte et je descends sans jamais bouger. Qui suis-je ?", ["L’escalier", "L’ascenseur", "La marée", "Le soleil"]],
  ["Dès qu’on me nomme, je disparais. Qui suis-je ?", ["Le silence", "Le vent", "Le prénom", "La musique"]],
  ["Je parle toutes les langues sans en avoir appris une. Qui suis-je ?", ["L’écho", "Le dictionnaire", "Le voyageur", "Le livre"]],
  ["J’ai des dents et je ne mords jamais. Qui suis-je ?", ["La fourchette", "La nappe", "La carafe", "La chaise"]],
  ["Plus je suis chaud, plus je suis frais. Qui suis-je ?", ["Le pain", "Le café", "Le soleil", "Le champagne"]],
  ["Je pleure dès qu’on m’allume. Qui suis-je ?", ["La bougie", "La lampe", "La radio", "Le téléphone"]],
  ["Je tombe chaque soir sans me faire mal. Qui suis-je ?", ["La nuit", "La vaisselle", "Le rideau de pluie", "La table"]]].map(([q, r]) => ({ q, r }));
// Une énigme par ligne : question | bonne réponse | autre réponse | autre réponse
export const lireEnigmes = x => String(x || "").split("\n").map(l => l.split("|").map(y => y.trim().slice(0, 160)).filter(Boolean)).filter(l => l.length >= 3).slice(0, 30).map(([q, ...r]) => ({ q, r: r.slice(0, 4) }));
export const RENCONTRES = noms => [`Comment avez-vous connu ${noms} ?`, "Quelle chanson vous fait lever à chaque fois ?", "Trouvez trois choses que vous avez en commun.", "Quel plat vous ramène en enfance ?", "Quel voyage referiez-vous demain ?", "Quel est votre talent caché ?", `Quel moment avec ${noms} raconteriez-vous en premier ?`, "Quel est le meilleur conseil qu’on vous ait donné ?"];

// Qui reçoit quoi : les tables se partagent en deux camps, le signe se cherche donc toujours à une autre table
export async function empreinte(x) { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(x)); return [...new Uint8Array(b)].slice(0, 6).map(v => v.toString(16).padStart(2, "0")).join(""); }
export async function tirer(invites, tables, alea = Math.random) {
  const rang = new Map(tables.map((t, i) => [t.id, i])), L = invites.map(i => ({ id: i.id, r: rang.has(i.table) ? rang.get(i.table) : -1, a: alea() })).sort((x, y) => x.a - y.a), n = L.length, K = Math.max(1, Math.min(SIGNES.length, Math.floor(n / 6))), T = {};
  const assis = L.filter(x => x.r >= 0), camp = new Map(); let A = 0, B = 0;   // la plus grande table d'abord, toujours dans le camp le moins rempli
  const taille = r => assis.filter(x => x.r === r).length; for (const r of [...new Set(assis.map(x => x.r))].sort((x, y) => taille(y) - taille(x))) { if (A <= B) { camp.set(r, 0); A += taille(r); } else { camp.set(r, 1); B += taille(r); } }
  if (camp.size < 2) { camp.clear(); A = B = 0; }
  const c = [0, 0]; for (const x of L) { let s = camp.get(x.r); if (s === undefined) { s = A <= B ? 0 : 1; s ? B++ : A++; } T[await empreinte(x.id)] = [s, c[s]++ % K, x.r < 0 ? 0 : x.r]; }
  return { tirage: T, signes: K, nbTables: Math.max(1, tables.length) };
}

// Les lumières. t en secondes depuis le lancement, x = place de la table dans la salle (0 à 1), h = hasard propre au téléphone.
// Chaque téléphone reste au moins une seconde dans le même état : jamais de clignotement rapide (épilepsie photosensible).
export const MOTIFS = { tous: ["Tout allumer", () => true], decompte: ["Compte à rebours", t => t >= 10], rideau: ["Table après table", (t, x) => t >= x * 9], vague: ["La vague", (t, x) => (((t / 9 - x) % 1) + 1) % 1 < .3], etoiles: ["Ciel étoilé", (t, x, h) => ((t / (4.5 + 3 * h) + h * 7) % 1) < .4], souffle: ["Respirer ensemble", t => t % 7 < 4], noir: ["Éteindre", () => false] };
export const allume = (m, t, x, h, tempo) => t >= 0 && !!MOTIFS[m]?.[1](t, x, h, tempo);

// La salle vue de haut : l'aperçu de la télécommande, le grand écran et l'exemple jouent le même motif que les vrais téléphones
export function salleVue(canvas, etat, nbTables = 12) {
  const g = canvas.getContext("2d"), n = Math.max(6, Math.min(24, nbTables)), L = []; let fin = false;
  const cols = n > 14 ? 6 : 4, lig = Math.ceil(n / cols); for (let i = 0; i < n; i++) for (let k = 0; k < 8; k++) L.push({ i, cx: (i % cols + .5 + (Math.floor(i / cols) % 2 ? .12 : -.12)) / cols, cy: (Math.floor(i / cols) + .5) / lig, a: k / 8 * 6.283 + i, x: i / (n - 1), h: (Math.sin(i * 91.7 + k * 13.3) * 4375.5 % 1 + 1) % 1, v: 0 });
  const dessin = () => { if (fin || !canvas.isConnected) return; requestAnimationFrame(dessin); const d = Math.min(2, devicePixelRatio), W = canvas.clientWidth * d | 0, H = canvas.clientHeight * d | 0; if (!W) return; if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    const { motif, t, tempo, rvb: ton = "255,226,170", rvb2, part = 1 } = etat(), r = Math.min(W / cols, H / lig) * .27; g.globalCompositeOperation = "source-over"; g.fillStyle = "#0d0907"; g.fillRect(0, 0, W, H); g.fillStyle = "#2a1f18"; for (let i = 0; i < L.length; i += 8) { g.beginPath(); g.arc(L[i].cx * W, L[i].cy * H, r * .8, 0, 7); g.fill(); }
    g.globalCompositeOperation = "lighter"; for (const p of L) { p.v += ((allume(motif, t, p.x, p.h, tempo) ? 1 : 0) - p.v) * .16; const X = p.cx * W + Math.cos(p.a) * r * 1.12, Y = p.cy * H + Math.sin(p.a) * r * 1.12, R = r * 1.25; if (p.v > .02) { const rvb = rvb2 && (p.h * 1.7 + p.i * .13) % 1 >= part ? rvb2 : ton, q = g.createRadialGradient(X, Y, 0, X, Y, R); q.addColorStop(0, `rgba(255,246,222,${.95 * p.v})`); q.addColorStop(.12, `rgba(${rvb},${.55 * p.v})`); q.addColorStop(1, `rgba(${rvb},0)`); g.fillStyle = q; g.fillRect(X - R, Y - R, 2 * R, 2 * R); } else { g.fillStyle = "#4a392c"; g.beginPath(); g.arc(X, Y, r * .07, 0, 7); g.fill(); } } };
  dessin(); return () => { fin = true; };
}

// Le flash du téléphone : la caméra arrière s'ouvre sans rien filmer ni garder ; s'il refuse, l'écran éclaire à sa place
export async function flash() {
  let flux = null, piste = null, dernier = null; try { flux = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: "environment" }, width: { ideal: 320 }, height: { ideal: 240 } } }); piste = flux.getVideoTracks()[0]; } catch (e) { console.info("Flash refusé", e?.name); }
  let ok = !!piste; if (ok) { try { const c = piste.getCapabilities?.() || {}; if ("torch" in c && !c.torch) ok = false; } catch {} }
  const eteindre = () => { flux?.getTracks().forEach(p => p.stop()); piste = null; ok = false; }; if (!ok) eteindre();
  return { get ok() { return ok; }, mettre: v => { if (!ok || v === dernier) return; dernier = v; piste.applyConstraints({ advanced: [{ torch: v }] }).catch(() => { eteindre(); }); }, eteindre };
}

// ---------- La salle s'allume par QR code (lumiere.js). etat = { motif, depart (ms), tempo (ms), couleur }
MOTIFS.duo = ["Un sur deux", (t, x, h) => (Math.floor(t / 3) % 2 === 0) === (h < .5)];
MOTIFS.mesure = ["En mesure", (t, x, h, tempo) => Math.floor(t / (Math.max(1000, tempo || 2000) / 1000)) % 2 === 0];
export const COULEURS = { or: ["Or", "#FFE2A0"], blanc: ["Blanc", "#FFFFFF"], rose: ["Rose", "#FF8FC0"], rouge: ["Rouge", "#E5484D"], vert: ["Vert", "#4CC38A"], bleu: ["Bleu", "#5B9BFF"], violet: ["Violet", "#A56BFF"] };
// Deux battements ou plus : la salle ne change jamais plus d'une fois par seconde, quel que soit le morceau
export const tempoDe = coups => { const d = coups.slice(1).map((c, i) => c - coups[i]).filter(x => x > 250 && x < 2000); if (d.length < 3) return 0; const b = d.reduce((a, x) => a + x, 0) / d.length; return Math.round(b * Math.ceil(1000 / b)); };
// L'exemple public : tous les téléphones suivent la même heure, sans serveur
export const programme = ms => { const S = ["decompte", "tous", "vague", "etoiles", "rideau", "duo", "souffle"], C = Object.keys(COULEURS), T = 14000, n = Math.floor(ms / T); return { motif: S[n % S.length], depart: n * T, tempo: 2000, couleur: C[n % C.length] }; };
