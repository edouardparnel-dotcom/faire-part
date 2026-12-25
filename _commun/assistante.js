// Assistante virtuelle de Maison Vivat : un bouton discret, une discussion, et un relais par courriel si elle ne sait pas.
// Seulement sur les pages de la maison (pied de page « pied ») et la page de commande : jamais dans les démonstrations ni chez les invités.
// La conversation reste dans cet onglet (sessionStorage) ; le serveur ne l'enregistre pas.
(function () {
  if (window.mvAssistante || window.top !== window) return; window.mvAssistante = true;
  var EN = (document.documentElement.lang || "fr").slice(0, 2) === "en";
  var T = EN ? {
    bouton: "Any question?", titre: "Your assistant", sous: "Virtual assistant, day and night",
    accueil: "Hello. Tell me about your wedding, or ask me anything.", place: "Your question…", envoyer: "Send", fermer: "Close",
    puces: ["How much does it cost?", "We have several ceremonies", "My family lives abroad", "Which plan for us?"],
    ecrit: "She is writing…", conseil: "Our advice", inclus: "Included:", total: "Total", puis: "instead of", preparer: "Prepare my wedding", plus: function (p) { return "For " + p.total + " € in total, the " + p.nom + " plan covers even more."; },
    gratuit: "Free until you send the link.", relais: "Write to Maison Vivat", relaisTexte: "We reply by email within 24 hours.", mail: "Your email address", message: "Your question", envoyerMail: "Send my question",
    seulement: "Only used to reply to you.", merci: "Thank you. We will reply by email within 24 hours.", erreur: "Something went wrong. Write to contact@maisonvivat.com.", trop: "Many questions today. Leave yours in writing, we will reply.", mauvais: "Please check the address and the question.", recommencer: "Start again", donnees: "Your data"
  } : {
    bouton: "Une question ?", titre: "Votre assistante", sous: "Assistante virtuelle, jour et nuit",
    accueil: "Bonjour. Parlez-moi de votre mariage, ou posez-moi votre question.", place: "Votre question…", envoyer: "Envoyer", fermer: "Fermer",
    puces: ["Combien ça coûte ?", "Nous avons plusieurs cérémonies", "Ma famille est loin", "Quelle formule pour nous ?"],
    ecrit: "Elle écrit…", conseil: "Notre conseil", inclus: "Compris :", total: "Total", puis: "au lieu de", preparer: "Préparer mon mariage", plus: function (p) { return "Pour " + p.total + " € en tout, la formule " + p.nom + " en couvre encore plus."; },
    gratuit: "Gratuit jusqu’à l’envoi du lien.", relais: "Écrire à Maison Vivat", relaisTexte: "Réponse par courriel sous 24 heures.", mail: "Votre adresse e-mail", message: "Votre question", envoyerMail: "Envoyer ma question",
    seulement: "Elle sert seulement à vous répondre.", merci: "Merci. Nous vous répondons par courriel sous 24 heures.", erreur: "L’envoi n’a pas abouti. Écrivez à contact@maisonvivat.com.", trop: "Beaucoup de questions aujourd’hui. Laissez la vôtre, nous vous écrivons.", mauvais: "Vérifiez l’adresse et la question.", recommencer: "Recommencer", donnees: "Vos données"
  };
  var API = window.MV_ASSISTANTE_API || "https://europe-west9-maison-vivat.cloudfunctions.net/";
  var fil = []; try { fil = JSON.parse(sessionStorage.getItem("mv-assistante") || "[]"); } catch (e) {}
  if (!Array.isArray(fil)) fil = [];
  function garder() { try { sessionStorage.setItem("mv-assistante", JSON.stringify(fil.slice(-30))); } catch (e) {} }
  function el(nom, classe, texte) { var x = document.createElement(nom); if (classe) x.className = classe; if (texte != null) x.textContent = texte; return x; }

  var css = el("style"); css.textContent =
    ".mva,.mva *{box-sizing:border-box}.mva{font-family:'Karla',system-ui,sans-serif;font-weight:400;letter-spacing:0;text-transform:none;line-height:1.5}" +
    ".mva-b{position:fixed;right:22px;bottom:22px;z-index:900;display:flex;align-items:center;gap:9px;background:#FFFDF8;color:#16130F;border:1px solid #C9A86A;border-radius:999px;padding:13px 20px 13px 16px;font:500 16px/1 'Karla',system-ui,sans-serif;cursor:pointer;box-shadow:0 8px 28px rgba(22,19,15,.28);transition:opacity .25s,transform .25s}" +
    ".mva-b:hover{background:#F8F3EA}.mva-b i{font-style:normal;color:#A8834A;font-size:15px}.mva-b[hidden]{display:none}" +
    ".mva-p{position:fixed;right:22px;bottom:22px;z-index:901;width:400px;max-width:calc(100vw - 32px);height:min(640px,calc(100dvh - 44px));display:flex;flex-direction:column;background:#FFFDF8;color:#2A241C;border:1px solid #E5DCCB;border-radius:20px;overflow:hidden;box-shadow:0 24px 70px rgba(22,19,15,.42)}.mva-p[hidden]{display:none}" +
    ".mva-t{background:#16130F;color:#F8F3EA;padding:18px 58px 16px 22px;position:relative;flex:none}.mva-t b{display:block;font:400 26px/1.1 'Italiana',serif}.mva-t span{display:block;margin-top:5px;font-size:14px;color:#E2C891}" +
    ".mva-x{position:absolute;right:10px;top:12px;width:44px;height:44px;border:0;background:none;color:#F8F3EA;font:300 28px/1 'Karla',sans-serif;cursor:pointer;border-radius:50%}.mva-x:hover{background:#2B251E}" +
    ".mva-f{flex:1;overflow-y:auto;overscroll-behavior:contain;padding:20px;display:flex;flex-direction:column;gap:12px;background:#F8F3EA}" +
    ".mva-m{max-width:88%;padding:12px 15px;border-radius:16px;font-size:16px;white-space:pre-line;overflow-wrap:anywhere}.mva-m.e{align-self:flex-start;background:#FFFDF8;border:1px solid #E5DCCB;border-bottom-left-radius:5px}.mva-m.v{align-self:flex-end;background:#16130F;color:#F8F3EA;border-bottom-right-radius:5px}" +
    ".mva-m.att{color:#6E665C}.mva-l{display:flex;flex-wrap:wrap;gap:8px}.mva-l a,.mva-l button{font:500 15px/1.25 'Karla',sans-serif;color:#2A241C;background:#FFFDF8;border:1px solid #C9A86A;border-radius:999px;padding:11px 15px;text-decoration:none;cursor:pointer;text-align:left}.mva-l a:hover,.mva-l button:hover{background:#C9A86A;color:#16130F}" +
    ".mva-c{display:block;text-decoration:none;color:#2A241C;background:#FFFDF8;border:1px solid #C9A86A;border-radius:16px;padding:17px}.mva-c:hover{background:#fff}.mva-c small{display:block;font-size:14px;color:#8A6A36}.mva-c b{display:block;font:400 28px/1.15 'Italiana',serif;margin:2px 0 10px}.mva-c p{display:flex;justify-content:space-between;gap:14px;margin:0;padding:6px 0;font-size:15px;border-top:1px solid #EFE7D8}.mva-c p span:last-child{white-space:nowrap}.mva-c .tt{font-weight:600;font-size:18px;color:#16130F}.mva-c .tt s{font-weight:400;font-size:14px;color:#6E665C;margin-right:7px}.mva-c em{display:block;font-style:normal;font-size:14px;color:#5C5246;margin-top:8px}.mva-c .go{display:block;text-align:center;margin-top:13px;background:#C9A86A;color:#16130F;border-radius:999px;padding:13px;font-weight:600;font-size:16px}" +
    ".mva-r{background:#FFFDF8;border:1px solid #E5DCCB;border-radius:16px;padding:16px;display:flex;flex-direction:column;gap:10px}.mva-r b{font:400 22px/1.15 'Italiana',serif}.mva-r label{font-size:14px;color:#5C5246;display:block}.mva-r input,.mva-r textarea{display:block;width:100%;margin-top:4px;font:400 16px/1.4 'Karla',sans-serif;color:#16130F;background:#fff;border:1px solid #CDBFA6;border-radius:10px;padding:11px}.mva-r textarea{min-height:84px;resize:vertical}.mva-r small{font-size:14px;color:#6E665C}.mva-r small.al{color:#9B2C1F}.mva-r .pg{position:absolute;left:-9999px}" +
    ".mva-r button,.mva-s button{font:600 16px/1 'Karla',sans-serif;background:#C9A86A;color:#16130F;border:0;border-radius:999px;padding:14px 20px;cursor:pointer}.mva-r button:hover,.mva-s button:hover{background:#E2C891}.mva-r button:disabled,.mva-s button:disabled{opacity:.5;cursor:default}" +
    ".mva-s{flex:none;display:flex;gap:9px;padding:13px 14px 8px;background:#FFFDF8;border-top:1px solid #E5DCCB}.mva-s input{flex:1;min-width:0;font:400 16px/1.2 'Karla',sans-serif;color:#16130F;background:#fff;border:1px solid #CDBFA6;border-radius:999px;padding:13px 17px}.mva-s button{padding:13px 17px}" +
    ".mva-z{flex:none;display:flex;justify-content:space-between;gap:12px;padding:2px 18px 12px;background:#FFFDF8;font-size:14px}.mva-z button,.mva-z a{font:400 14px/1.4 'Karla',sans-serif;color:#6E5530;background:none;border:0;padding:6px 0;text-decoration:underline;text-underline-offset:3px;cursor:pointer}" +
    ".mva :focus-visible,.mva-b:focus-visible{outline:2px solid #A8834A;outline-offset:2px}" +
    "@media(max-width:560px){.mva-b{right:14px;bottom:14px;padding:12px 17px 12px 14px}.mva-p{right:0;left:0;bottom:0;width:100%;max-width:none;height:min(88dvh,720px);border-radius:20px 20px 0 0}}" +
    "@media(prefers-reduced-motion:reduce){.mva-b{transition:none}}@media print{.mva,.mva-b{display:none!important}}";
  document.head.appendChild(css);

  var bouton = el("button", "mva-b"); bouton.type = "button"; bouton.setAttribute("aria-haspopup", "dialog"); var ic = el("i", "", "✦"); ic.setAttribute("aria-hidden", "true"); bouton.append(ic, T.bouton);
  document.body.appendChild(bouton);
  var panneau, zone, champ, envoi, occupe = false;

  function polices() {
    if (document.querySelector("link[href*=Italiana]")) return;
    var l = el("link"); l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=Italiana&family=Karla:wght@400;500;600&display=swap"; document.head.appendChild(l);
  }
  function construire() {
    polices();
    panneau = el("div", "mva mva-p"); panneau.setAttribute("role", "dialog"); panneau.setAttribute("aria-label", T.titre);
    var t = el("div", "mva-t"); t.append(el("b", "", T.titre), el("span", "", T.sous));
    var x = el("button", "mva-x", "×"); x.type = "button"; x.setAttribute("aria-label", T.fermer); x.addEventListener("click", function () { fermer(); }); t.append(x);
    zone = el("div", "mva-f"); zone.setAttribute("aria-live", "polite");
    var s = el("form", "mva-s"); champ = el("input"); champ.type = "text"; champ.maxLength = 600; champ.placeholder = T.place; champ.setAttribute("aria-label", T.place); champ.autocomplete = "off"; champ.enterKeyHint = "send";
    envoi = el("button", "", T.envoyer); envoi.type = "submit"; s.append(champ, envoi);
    s.addEventListener("submit", function (e) { e.preventDefault(); poser(champ.value); });
    var z = el("div", "mva-z"), ec = el("button", "", T.relais); ec.type = "button"; ec.addEventListener("click", function () { relais(derniere()); });
    var d = el("a", "", T.donnees); d.href = "/confidentialite/"; z.append(ec, d);
    panneau.append(t, zone, s, z);
    panneau.addEventListener("keydown", function (e) { if (e.key === "Escape") { fermer(); } });
    document.body.appendChild(panneau); redessiner();
  }
  function ouvrir() { if (!panneau) { construire(); } panneau.hidden = false; bouton.hidden = true; if (matchMedia("(min-width: 561px)").matches) { champ.focus(); } }
  function fermer() { panneau.hidden = true; bouton.hidden = false; bouton.focus(); }
  function bas(cible) { zone.scrollTop = cible ? Math.max(0, cible.offsetTop - zone.offsetTop - 14) : zone.scrollHeight; }
  function derniere() { for (var i = fil.length - 1; i >= 0; i--) { if (fil[i].role === "user") { return fil[i].content; } } return ""; }

  function carte(c) {
    var a = el("a", "mva-c"); a.href = c.lien; a.append(el("small", "", T.conseil), el("b", "", c.nom));
    c.lignes.forEach(function (l) { var p = el("p"); p.append(el("span", "", l.nom), el("span", "", l.prix + " €")); a.append(p); });
    var tt = el("p", "tt"), v = el("span"); if (c.normal) { var s = el("s", "", c.normal + " €"); s.setAttribute("aria-label", T.puis + " " + c.normal + " €"); v.append(s); } v.append(c.total + " €"); tt.append(el("span", "", T.total), v); a.append(tt);
    if (c.compris && c.compris.length) { a.append(el("em", "", T.inclus + " " + c.compris.join(", ") + ".")); }
    if (c.plus) { a.append(el("em", "", T.plus(c.plus))); }
    a.append(el("em", "", T.gratuit), el("span", "go", T.preparer)); return a;
  }
  function dire(m) {
    var b = el("div", "mva-m " + (m.role === "user" ? "v" : "e"), m.content); zone.append(b);
    if (m.conseil) { zone.append(carte(m.conseil)); }
    if (m.liens && m.liens.length) { var l = el("div", "mva-l"); m.liens.forEach(function (x) { var a = el("a", "", x.nom); a.href = x.url; l.append(a); }); zone.append(l); }
    return b;
  }
  function redessiner() {
    zone.textContent = ""; zone.append(el("div", "mva-m e", T.accueil));
    if (!fil.length) { var l = el("div", "mva-l"); T.puces.forEach(function (p) { var b = el("button", "", p); b.type = "button"; b.addEventListener("click", function () { poser(p); }); l.append(b); }); zone.append(l); }
    fil.forEach(dire); bas();
  }
  function poser(q) {
    q = (q || "").trim(); if (!q || occupe) { return; }
    var puces = !fil.length && zone.querySelector(".mva-l"); if (puces) { puces.remove(); }
    occupe = true; envoi.disabled = true; champ.value = "";
    fil.push({ role: "user", content: q }); dire(fil[fil.length - 1]); garder();
    var att = el("div", "mva-m e att", T.ecrit); zone.append(att); bas();
    fetch(API + "assistante", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ messages: fil.slice(-10).map(function (m) { return { role: m.role, content: m.content }; }) }) })
      .then(function (r) { if (!r.ok) { throw new Error(String(r.status)); } return r.json(); })
      .then(function (d) {
        att.remove(); var m = { role: "assistant", content: d.reponse, conseil: d.conseil, liens: d.liens }; fil.push(m); garder();
        var b = dire(m); if (d.transmettre) { relais(q, true); } bas(b);
      })
      .catch(function (e) { att.remove(); zone.append(el("div", "mva-m e", T.trop)); if (e.message !== "429") { console.error("Assistante", e); } relais(q, true); bas(); })
      .then(function () { occupe = false; envoi.disabled = false; });
  }
  function relais(question, discret) {
    var ancien = zone.querySelector(".mva-r"); if (ancien) { ancien.remove(); }
    var f = el("form", "mva-r"); f.noValidate = true; f.append(el("b", "", T.relais), el("small", "", T.relaisTexte));
    var l1 = el("label", "", T.mail), mail = el("input"); mail.type = "email"; mail.autocomplete = "email"; mail.maxLength = 120; l1.append(mail);
    var l2 = el("label", "", T.message), tx = el("textarea"); tx.maxLength = 1500; tx.value = question || ""; l2.append(tx);
    var pg = el("input", "pg"); pg.tabIndex = -1; pg.autocomplete = "off"; pg.setAttribute("aria-hidden", "true");
    var b = el("button", "", T.envoyerMail); b.type = "submit"; var n = el("small", "", T.seulement); n.setAttribute("role", "status");
    f.append(l1, l2, pg, b, n); zone.append(f);
    f.addEventListener("submit", function (e) {
      e.preventDefault(); n.className = "";
      if (!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(mail.value.trim()) || tx.value.trim().length < 5) { n.className = "al"; n.textContent = T.mauvais; return; }
      b.disabled = true; n.textContent = "…";
      fetch(API + "assistanteTransmettre", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: mail.value.trim(), question: tx.value.trim(), site: pg.value, page: location.pathname, messages: fil.slice(-9).map(function (m) { return { role: m.role, content: m.content }; }) }) })
        .then(function (r) { if (!r.ok) { throw new Error(String(r.status)); } f.remove(); var m = { role: "assistant", content: T.merci }; fil.push(m); garder(); bas(dire(m)); })
        .catch(function (err) { console.error("Assistante, envoi", err); b.disabled = false; n.className = "al"; n.textContent = T.erreur; });
    });
    if (!discret) { bas(f); mail.focus({ preventScroll: true }); }
  }
  bouton.addEventListener("click", ouvrir);
  document.addEventListener("click", function (e) { var a = e.target.closest && e.target.closest("[data-assistante]"); if (a) { e.preventDefault(); ouvrir(); } });
})();
