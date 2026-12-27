// Outils partagés par les jeux en ligne (salle.js) et les feuilles à imprimer (jeux-imprimer.js)
export const DEMOS = { anniversaire: { titre: "Les 50 ans de Nadia", date: "2027-05-15T20:00" }, bapteme: { titre: "Baptême d’Alma", date: "2027-06-06T11:00" }, baby: { titre: "Baby shower de Clara", date: "2027-04-10T15:00" }, gender: { titre: "Inès & Karim", date: "2027-04-24T16:00" }, naissance: { titre: "Bienvenue à Lila", date: "2027-05-02T15:00" }, mariage: { titre: "Awa & Thomas", date: "2027-06-19T15:00" } };
// Un hasard répétable : la feuille imprimée est celle de l'écran
export const hasard = graine => { let x = [...graine].reduce((s, c) => (s * 31 + c.charCodeAt(0)) >>> 0, 7); return () => { x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296; }; };
export const melanger = (l, h) => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(h() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
export const sansAccent = s => String(s || "").normalize("NFD").replace(/\p{M}/gu, "").toUpperCase().replace(/[^A-Z]/g, "");
export function motsMeles(mots, h) {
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
