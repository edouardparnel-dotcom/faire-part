// L'habit des jeux, en ligne comme sur papier : le décor, les couleurs et les écritures de la scène 3D choisie, et le nom de ceux que l'on fête.
import { DECORS, LIEUX } from "./decors-jeux.js?v=1";
import { theme } from "./themes.js?v=4";
export { DECORS, LIEUX };
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), hex = c => "#" + c.map(x => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, "0")).join("");
const lum = h => { const [r, g, b] = rgb(h).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
export const contraste = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
const meler = (a, b, k) => { const A = rgb(a), B = rgb(b); return hex(A.map((v, i) => v + (B[i] - v) * k)); };
// Une couleur de la scène, foncée ou éclaircie juste assez pour rester lisible sur son fond
const lisible = (c, fond, mini = 4.6) => { const vers = lum(fond) > .4 ? "#000000" : "#ffffff"; let x = c; for (let k = 0; k <= 1 && contraste(x, fond) < mini; k += .06) x = meler(c, vers, k); return x; };
const couleur = (x, d) => /^#[0-9a-f]{6}$/i.test(x || "") ? x : d;

export function decorJeux(evt, base = "../") {
  const slug = DECORS[evt?.modele] ? evt.modele : DECORS[`${evt?.modele}-3d`] ? `${evt.modele}-3d` : "", D = DECORS[slug];
  let C, F, fonts = "", img = "";
  if (D) { C = D.C; F = D.F; fonts = D.fonts; img = D.sans ? "" : `${base}${slug}/jeux.webp`; }
  else {
    const P = { ...(theme(evt?.design?.theme || "ivoire").palette || {}), ...(evt?.design?.palette || {}) };
    C = { carte: "#FFFDF8", encre: couleur(P.encre, "#2A241C"), doux: "#5C5246", or1: couleur(P.accent, "#8A6A36"), or2: "#E9D6AC", or3: couleur(P.accent2, "#8A6A36") };
    F = { titre: "Italiana,serif", script: "Italiana,serif", texte: "Karla,system-ui,sans-serif" }; fonts = "https://fonts.googleapis.com/css2?family=Italiana&family=Karla:wght@400;500;600&display=swap";
  }
  const nuit = meler(C.encre, "#000000", lum(C.encre) > .03 ? .45 : .2);
  return { slug, img, fonts, F, carte: C.carte, encre: lisible(C.encre, C.carte, 9), doux: lisible(C.doux, C.carte), accent: lisible(C.or1, C.carte), accent2: lisible(C.or3 || C.or1, C.carte), clair: C.or2, filet: meler(C.or1, C.carte, .5), voile: meler(C.or2, C.carte, .55), nuit, lueur: lisible(C.or2, nuit, 5) };
}
export const varsJeux = d => `--j-carte:${d.carte};--j-encre:${d.encre};--j-doux:${d.doux};--j-accent:${d.accent};--j-accent2:${d.accent2};--j-filet:${d.filet};--j-voile:${d.voile};--j-nuit:${d.nuit};--j-lueur:${d.lueur};--j-titre:${d.F.titre.replace(/"/g, "'")};--j-script:${(d.F.script || d.F.titre).replace(/"/g, "'")};--j-texte:${d.F.texte.replace(/"/g, "'")}`;
export function ecritures(d) { if (d.fonts && !document.querySelector(`link[href="${d.fonts}"]`)) document.head.append(Object.assign(document.createElement("link"), { rel: "stylesheet", href: d.fonts })); }
