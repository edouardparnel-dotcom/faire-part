// Petite mention « Maison Vivat » en bas de l'invitation d'un vrai événement (accord du 28/12/2026).
// Les hôtes la retirent sans frais dans leur espace › Réglages (evt.sansMarque). Branchement des scènes 3D : animations-3d/objets/marque.py.
const TEXTES = { fr: "Invitation créée avec", en: "Made with", es: "Creada con", pt: "Criado com", it: "Creato con", de: "Erstellt mit", nl: "Gemaakt met" };
export function lien(evt) {
  const code = evt.type === "mariage" && /^MV-[A-Z0-9]{5}$/.test(evt.parrainage || "") ? evt.parrainage : "";
  return "https://maisonvivat.com/?utm_source=invitation" + (code ? "&partenaire=" + code : "");
}
export function poser(evt, langue) {
  const barre = document.getElementById("suite");
  if (evt.sansMarque || !barre || document.getElementById("mv-marque")) return;
  const s = document.createElement("style");
  // sous les boutons, dans la même barre : elle apparaît et disparaît avec eux
  s.textContent = `#suite{bottom:calc(44px + env(safe-area-inset-bottom))!important}
#mv-marque{position:absolute;left:50%;top:calc(100% + 3px);transform:translateX(-50%);white-space:nowrap;padding:8px 14px;font:500 12px/1.3 'Karla',system-ui,sans-serif;color:#fff;text-decoration:none;text-shadow:0 1px 3px rgba(0,0,0,.85),0 0 10px rgba(0,0,0,.6)}
#mv-marque b{font-weight:600;text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:1px}`;
  document.head.appendChild(s);
  const a = Object.assign(document.createElement("a"), { id: "mv-marque", href: lien(evt), target: "_blank", rel: "noopener" }), t = TEXTES[langue || "fr"];
  if (t) a.append(t + " ");
  a.append(Object.assign(document.createElement("b"), { textContent: "Maison Vivat" }));
  a.addEventListener("click", e => { e.stopPropagation(); });
  barre.appendChild(a);
}
