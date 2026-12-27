// Save-the-date en 3D (?f=std) : on arrive devant la porte, on touche une fois, les prénoms et la date apparaissent.
// Le moteur de chaque scène appelle ce module (branchement : animations-3d/objets/std3d.py). Aucun jeu (demande, 26/12).
export const TITRE = "RÉSERVEZ LA DATE";
let barre, mention = false;
// Téléphone sans 3D : le save-the-date en images de la même famille
export async function preparer(repli) {
  const c = document.createElement("canvas");
  if (!c.getContext("webgl2") && !c.getContext("webgl")) { location.replace(repli + location.search); await new Promise(() => {}); }
  document.documentElement.classList.add("std3d");
  document.title = "Réservez la date · Maison Vivat";
  const s = document.createElement("style");
  s.textContent = `.std3d :is(#hud,#direct,#suite,#points,#actions,#selfie,#fleche,#passer){display:none!important}
#std-fin{position:fixed;left:50%;bottom:calc(16px + env(safe-area-inset-bottom));z-index:40;transform:translate(-50%,14px);opacity:0;pointer-events:none;transition:opacity .8s,transform .8s;
 display:flex;flex-direction:column;align-items:center;gap:10px;width:max-content;max-width:calc(100vw - 32px);text-align:center;font-family:Karla,system-ui,sans-serif}
#std-fin.vue{opacity:1;transform:translate(-50%,0);pointer-events:auto}
#std-fin p{margin:0;color:#FFF9EC;background:rgba(20,16,12,.62);padding:7px 16px;border-radius:999px;font-size:16px;line-height:1.4}
#std-fin .agenda{background:#C9A86A;color:#16130F;font-weight:600;font-size:17px;text-decoration:none;padding:14px 26px;border-radius:999px;box-shadow:0 8px 26px rgba(0,0,0,.35)}
#std-fin .mv{color:#F7F3EC;background:rgba(20,16,12,.74);font-size:13px;text-decoration:none;padding:6px 13px;border-radius:999px}`;
  document.head.appendChild(s);
}
// Save-the-date offert, avant le choix d'une formule : la mention Maison Vivat
export function offert() { mention = true; }
export function fin(agenda) {
  if (!barre) {
    barre = document.createElement("div"); barre.id = "std-fin"; document.body.appendChild(barre);
    barre.innerHTML = "<p>Réservez la date, l’invitation suivra</p>" + agenda.replace("<a ", '<a class="agenda" ') + (mention ? '<a class="mv" href="https://maisonvivat.com/?utm_source=std-offert" target="_blank" rel="noopener">Créé gratuitement avec Maison Vivat</a>' : "");
  }
  requestAnimationFrame(() => { barre.classList.add("vue"); });
}
export function cacher() { barre?.classList.remove("vue"); }
