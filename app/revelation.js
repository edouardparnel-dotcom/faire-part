// La révélation, plein écran : cinq secondes, puis la couleur et les confettis. Sur tous les téléphones au même moment.
let faite = false;
export function montrer(sexe, compte = true) {
  if (faite) { return; } faite = true;
  const fille = sexe === "fille", d = document.createElement("div"); d.setAttribute("role", "dialog"); d.setAttribute("aria-live", "assertive");
  d.style.cssText = "position:fixed;inset:0;z-index:9999;display:grid;place-items:center;text-align:center;background:linear-gradient(100deg,#E9A9BB 0 50%,#8FBCDD 50% 100%);color:#fff;font-family:'Cormorant Garamond',Georgia,serif;overflow:hidden;transition:background 1s";
  d.innerHTML = '<canvas style="position:absolute;inset:0;width:100%;height:100%"></canvas><p style="position:relative;margin:0;font-size:clamp(110px,34vw,260px);line-height:1;text-shadow:0 6px 40px rgba(60,30,50,.35)"></p>';
  document.body.append(d); const p = d.querySelector("p");
  const fin = () => {
    d.style.background = fille ? "radial-gradient(circle at 50% 42%,#F6C7D4,#D9748F)" : "radial-gradient(circle at 50% 42%,#BBDDF2,#4E8FBF)";
    p.style.fontSize = "clamp(54px,15vw,140px)"; p.textContent = fille ? "C’est une fille !" : "C’est un garçon !";
    const b = document.createElement("button"); b.textContent = "Fermer"; b.style.cssText = "position:absolute;bottom:max(28px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);font:600 17px Karla,system-ui,sans-serif;background:rgba(255,255,255,.94);color:#2A241C;border:0;border-radius:999px;padding:15px 30px;cursor:pointer";
    b.addEventListener("click", () => { faite = false; d.remove(); }); d.append(b); b.focus({ preventScroll: true });
    if (navigator.vibrate) { navigator.vibrate([120, 60, 240]); }
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { return; }
    const c = d.querySelector("canvas"), x = c.getContext("2d"), k = Math.min(2, devicePixelRatio || 1); c.width = innerWidth * k; c.height = innerHeight * k; x.scale(k, k);
    const T = fille ? ["#FFF3F6", "#F2A3B8", "#C94F74", "#FFE1A8"] : ["#F1F9FF", "#8CC4EA", "#2E6D9E", "#FFE1A8"], N = Array.from({ length: 170 }, () => ({ x: Math.random() * innerWidth, y: -Math.random() * innerHeight, v: 2 + Math.random() * 3.4, r: Math.random() * 6, l: 6 + Math.random() * 9, t: T[Math.floor(Math.random() * 4)] })), debut = performance.now();
    const pas = n => { x.clearRect(0, 0, innerWidth, innerHeight); const age = n - debut; for (const f of N) { f.y += f.v; f.r += .06; if (f.y > innerHeight + 20 && age < 9000) { f.y = -20; } x.save(); x.translate(f.x + Math.sin(f.r) * 18, f.y); x.rotate(f.r); x.fillStyle = f.t; x.fillRect(-f.l / 2, -f.l / 4, f.l, f.l / 2); x.restore(); } if (d.isConnected && age < 14000) { requestAnimationFrame(pas); } }; requestAnimationFrame(pas);
  };
  if (!compte) { return fin(); }
  let n = 5; const tic = () => { if (n === 0) { return fin(); } p.textContent = n; p.animate?.([{ transform: "scale(1.25)", opacity: .2 }, { transform: "scale(1)", opacity: 1 }], { duration: 420, easing: "ease-out" }); n -= 1; setTimeout(tic, 1000); }; tic();
}
