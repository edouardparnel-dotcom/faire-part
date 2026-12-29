// Effet de profondeur au survol des pages d'accueil : le fond glisse à l'opposé de la souris, l'image suit dans son cadre.
// Souris uniquement : rien sur téléphone, rien si la personne a demandé moins d'animations.
(function () {
  if (!matchMedia("(hover:hover) and (pointer:fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) { return; }
  var actifs = new Set(), tourne = false;

  // Chaque élément rejoint doucement sa cible ; la boucle s'arrête dès que plus rien ne bouge
  function boucle() {
    actifs.forEach(function (o) {
      o.x += (o.cx - o.x) * 0.1; o.y += (o.cy - o.y) * 0.1; o.z += (o.cz - o.z) * 0.1;
      if (Math.abs(o.cx - o.x) + Math.abs(o.cy - o.y) + Math.abs(o.cz - o.z) < 0.002) {
        o.x = o.cx; o.y = o.cy; o.z = o.cz; actifs.delete(o);
      }
      o.poser(o);
    });
    if (actifs.size) { requestAnimationFrame(boucle); } else { tourne = false; }
  }
  function viser(o, x, y, z) {
    o.cx = x; o.cy = y; o.cz = z; actifs.add(o);
    if (!tourne) { tourne = true; requestAnimationFrame(boucle); }
  }
  function suivre(zone, objets) {
    zone.addEventListener("pointermove", function (e) {
      var r = zone.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 2 - 1, y = (e.clientY - r.top) / r.height * 2 - 1;
      objets.forEach(function (o) { viser(o, x, y, 1); });
    });
    zone.addEventListener("pointerleave", function () { objets.forEach(function (o) { viser(o, 0, 0, 0); }); });
  }
  function objet(el, poser) { return { el: el, x: 0, y: 0, z: 0, cx: 0, cy: 0, cz: 0, poser: poser }; }
  function glisser(px, agrandir) {
    return function (o) {
      o.el.style.transform = o.z ? "translate3d(" + (o.x * px).toFixed(2) + "px," + (o.y * px * 0.7).toFixed(2) + "px,0) scale(" + (1 + agrandir * o.z).toFixed(4) + ")" : "";
    };
  }

  // Haut de page, mariage : la vidéo recule, le texte avance à peine
  var haut = document.querySelector(".haut-video");
  if (haut) { suivre(haut, [objet(haut.querySelector(".fond"), glisser(-22, 0.06)), objet(haut.querySelector(".txt"), glisser(6, 0))]); }
  // Haut de page, autres fêtes : la photo recule, le téléphone avance
  var fete = document.querySelector(".ft-ouv");
  if (fete) {
    var L = [];
    [[".ft-scene .fond", -9], [".ft-tel", 18], [".txt", 4]].forEach(function (p) { var el = fete.querySelector(p[0]); if (el) { L.push(objet(el, glisser(p[1], 0))); } });
    suivre(fete, L);
  }

  // Les images des cartes : elles grandissent et glissent, mais restent découpées dans leur cadre d'origine
  function cadrer(o) {
    if (!o.z) { o.el.style.transform = o.el.style.clipPath = ""; return; }
    var w = o.el.offsetWidth, h = o.el.offsetHeight, s = 1 + 0.1 * o.z, tx = -o.x * w * 0.045 * o.z, ty = -o.y * h * 0.045 * o.z,
      mx = w / 2 * (1 - 1 / s), my = h / 2 * (1 - 1 / s), px = function (n) { return n.toFixed(2) + "px"; };
    o.el.style.transform = "translate3d(" + px(tx) + "," + px(ty) + ",0) scale(" + s.toFixed(4) + ")";
    o.el.style.clipPath = "inset(" + [my - ty / s, mx + tx / s, my + ty / s, mx - tx / s].map(px).join(" ") + " round " + px(o.rayon / s) + ")";
  }
  document.querySelectorAll(".cartes3 img,.etapes4 .ph,.ft-val .trois img,.ft-lieux img,.ecrans img").forEach(function (img) {
    var o = objet(img, cadrer); o.rayon = parseFloat(getComputedStyle(img).borderTopLeftRadius) || 0;
    suivre(img.closest("a") || img.parentElement, [o]);
  });
})();
