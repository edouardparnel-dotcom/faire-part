// Mesure d'audience de Maison Vivat, sans cookie ni identifiant : la page vue, le site d'où vient le visiteur, s'il commence une visite,
// le type d'appareil, le fuseau horaire et le temps passé. Lu seulement par le tableau de bord de la maison (app/admin.html).
(function () {
  if (!/(^|\.)maisonvivat\.com$/.test(location.hostname) || navigator.webdriver) return;
  var nouvelle = false, maison = false;
  try { nouvelle = !sessionStorage.getItem("mv-visite"); sessionStorage.setItem("mv-visite", "1"); } catch (e) {}
  // Appareil de la maison : marqué quand on ouvre le tableau de bord dessus ; ses visites sont comptées à part.
  try { maison = localStorage.getItem("mv-maison") === "1"; } catch (e) {}
  var q = new URLSearchParams(location.search), source = q.get("utm_source") || q.get("partenaire") || "";
  // 30/12 : un lien avec un code (Leboncoin, planner) ouvert directement sur un lieu en 3D garde aussi le code, comme _commun/partenaire.js.
  var code = (q.get("partenaire") || "").trim().toUpperCase();
  if (/^[A-Z0-9-]{3,24}$/.test(code)) { try { localStorage.setItem("mv-partenaire", JSON.stringify({ code: code, t: Date.now() })); } catch (e) {} }
  if (!source && document.referrer) {
    try { var h = new URL(document.referrer).hostname.replace(/^www\./, ""); if (!/(^|\.)maisonvivat\.com$/.test(h)) source = h; } catch (e) {}
  }
  // Le moteur générique (app/fp.html?demo=…) sert plusieurs modèles : le modèle vu fait partie du chemin compté.
  var chemin = location.pathname + (q.get("demo") ? "/" + q.get("demo").replace(/[^a-z0-9\-]/gi, "").slice(0, 30) : "");
  var ua = navigator.userAgent, zone = "";
  var nav = /Instagram/.test(ua) ? "Instagram" : /FBAN|FBAV/.test(ua) ? "Facebook" : /TikTok|musical_ly|Bytedance/i.test(ua) ? "TikTok" : /SamsungBrowser/.test(ua) ? "Samsung" : /Edg\//.test(ua) ? "Edge" : /Firefox|FxiOS/.test(ua) ? "Firefox" : /Chrome|CriOS/.test(ua) ? "Chrome" : /Safari/.test(ua) ? "Safari" : "Autre";
  try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch (e) {}
  var url = "https://europe-west9-maison-vivat.cloudfunctions.net/compter";
  function envoyer(d) {
    if (maison) d.x = 1;
    var corps = JSON.stringify(d);
    if (!(navigator.sendBeacon && navigator.sendBeacon(url, new Blob([corps], { type: "text/plain" })))) {
      fetch(url, { method: "POST", body: corps, keepalive: true, mode: "no-cors" }).catch(function () {});
    }
  }
  envoyer({ p: chemin, s: source.slice(0, 60), n: nouvelle, m: matchMedia("(max-width: 760px)").matches, b: nav, z: zone.slice(0, 60) });
  if (maison) return;
  // Temps passé : seulement quand la page est vraiment à l'écran.
  var debut = document.visibilityState === "visible" ? Date.now() : 0;
  function solder() {
    if (!debut) return;
    var s = Math.round((Date.now() - debut) / 1000); debut = 0;
    if (s >= 2) envoyer({ p: chemin, t: Math.min(s, 1800) });
  }
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") { solder(); } else { debut = Date.now(); } });
  addEventListener("pagehide", solder);
})();
