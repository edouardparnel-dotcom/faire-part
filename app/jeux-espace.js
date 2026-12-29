// Les jeux dans l'espace du couple : l'escape game des tables, les défis photo, « Qui a dit ça ? » (le quiz et les pronostics restent dans organisateur.js).
import { lireEnigmes } from "./interlude-commun.js?v=3";
import { questionsPour, camps } from "./lumiere-jeux.js?v=2";
import { db, storage, $, esc } from './commun.js?v=8';
import { doc, setDoc, updateDoc, deleteDoc, collection, getDocs } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js';
import { ref, uploadBytes, getDownloadURL } from 'https://www.gstatic.com/firebasejs/11.10.0/firebase-storage.js';
import { jeuxPour, nomsFete } from './jeux-fetes.js?v=2';
import { TYPES, manques, sceller, jouer } from './escape.js?v=2';
import { decorJeux, varsJeux, ecritures } from './decor-jeux.js?v=1';

const pl = (n, m) => `${n} ${m}${n > 1 ? 's' : ''}`;

// c : le contexte de l'espace (lu à chaque appel : evt, outils, partage, tables, equipes, photos, dits, rendre, note, reduire)
export function espaceJeux(c) {
  let ouvert = '', msg = '', occupe = false;
  const E = c.E, D = n => doc(db, `events/${E}/${n}`), mariage = () => (c.evt().type || 'mariage') === 'mariage', noms = () => { if (!mariage()) return jeuxPour(c.evt()).dits; const [x, y] = (c.evt().titre || '').split(/\s+(?:&|et)\s+/); return [x || 'La mariée', y || 'Le marié', 'Tous les deux']; };
  const defautEscape = () => { if (!mariage()) return { secret: '', enigmes: jeuxPour(c.evt()).escape }; const [a] = noms(), d = String(c.evt().date || ''); return { secret: '', enigmes: [
    { type: 'cadenas', q: 'Le jour et le mois de notre mariage', r: d.length >= 10 ? d.slice(8, 10) + d.slice(5, 7) : '', indice: 'Regardez votre invitation.' },
    { type: 'lettres', q: 'Remettez les lettres en ordre : vous connaissez bien cette personne.', r: a.split(' ')[0], indice: '' },
    { type: 'photo', q: 'Remettez la photo en ordre.', r: '', photo: c.evt().perso?.photo || '', indice: '' },
    { type: 'mot', q: 'Dans quelle ville nous sommes-nous rencontrés ?', r: '', indice: '' },
    { type: 'code', q: 'Un message de nous deux, à déchiffrer', r: 'Merci d’être là ce soir', indice: 'Partagez-vous les mots.' }] }; };
  const jeu = () => c.outils().escape || defautEscape(), publie = () => c.partage().escape || {};
  const defis = () => c.outils().defis?.liste || jeuxPour(c.evt()).defis, dits = () => c.outils().dits?.liste || [{ q: '', bonne: 0 }, { q: '', bonne: 1 }, { q: '', bonne: 2 }];
  const etat = o => o?.revele ? 'Réponses révélées' : o?.ouvert ? 'Ouvert aux invités' : 'Pas encore ouvert';
  const retour = `<button type="button" class="lien-btn" data-jeu="">← Tous les jeux</button>`, info = () => `<p class="ok-msg" role="status" style="white-space:pre-line">${esc(msg)}</p>`;

  const titreCoffre = () => mariage() ? 'Le secret des mariés' : 'Le secret du coffre';
  const CARTES = () => ({ lumiere: ['Toute la salle joue', `Un seul QR code : la salle s’allume en rythme, « ${camps(c.evt()).nom} », « Chaud, froid » et des jeux où tout le monde se lève. Votre DJ anime en direct.`, () => 'Prêt pour le jour J'], interlude: ['Les interludes', 'Trois minutes entre deux plats : on se cherche d’une table à l’autre et on se parle.', () => c.partage().interlude?.actif ? 'En cours' : 'Prêts à lancer'], salle: ['La salle de jeux', 'Pour patienter avant la fête : un gâteau à empiler et des paires à retrouver en 3D, un bingo, des mots mêlés et des bulletins, sur les téléphones.', () => etat(c.partage().salle)], escape: [titreCoffre(), 'Chaque table résout vos énigmes pour ouvrir un coffre.', () => etat(publie())], atelier: ['Le coffret de papier', 'Un escape game à découper, plier et assembler : une pyramide, une lanterne, une roue, et un cube par table.', () => 'À imprimer'], defis: ['Les défis photo', 'Une liste de photos à prendre pendant la fête.', () => etat(c.partage().defis)],
    dits: ['Qui a dit ça ?', 'Vos phrases fétiches : à qui sont-elles ?', () => etat(c.partage().dits)], quiz: ['Le quiz et les pronostics', 'Des questions sur vous deux, et des paris sur la soirée.', () => etat(c.partage().quiz)] });
  // Signature (29/12) : deux jeux compris, les défis photo et le quiz ; les autres se préparent, et s'ouvrent aux invités avec Prestige ou l'option.
  const duo = () => c.a('jeuxduo') && !c.a('jeux'), COMPRIS = ['defis', 'quiz'];
  const menu = () => `${duo() ? '<p class="app-note" style="margin-bottom:12px">Votre formule comprend deux jeux : les défis photo et le quiz. Les autres s’ajoutent depuis « Ma formule ».</p>' : c.note('jeux')}<div class="jeux-cartes">${Object.entries(CARTES()).sort(([x], [y]) => duo() ? COMPRIS.includes(y) - COMPRIS.includes(x) : 0).map(([k, [n, d, s]]) => `<button type="button" data-jeu="${k}"><b>${n}</b><span>${d}</span><i>${duo() && !COMPRIS.includes(k) ? 'En option' : s()}</i></button>`).join('')}</div><a class="app-carte" style="display:block;text-decoration:none;color:inherit;margin-top:16px" href="jeux-imprimer.html?e=${encodeURIComponent(E)}" target="_blank" rel="noopener"><h2>Si vous préférez le papier</h2><p class="app-note">Bingo, mots mêlés, bulletins, cartes à piocher : vos feuilles prennent le décor de votre invitation et se remplissent toutes seules. Imprimez-les ou gardez le PDF.</p><b class="lien-or">Voir les jeux à imprimer →</b></a>`;

  function vueEscape() {
    const p = publie(), j = jeu(), eq = c.equipes().filter(x => x.partie === p.partie), n = p.enigmes?.length || 0, temps = x => x.finiLe && x.debutLe ? x.finiLe.toMillis() - x.debutLe.toMillis() : Infinity;
    const liste = eq.sort((x, y) => temps(x) - temps(y) || Object.keys(y.trouves || {}).length - Object.keys(x.trouves || {}).length);
    const suivi = p.partie ? `<div class="app-carte"><h2>${p.ouvert ? 'La partie en cours' : 'La dernière partie'}</h2>${liste.length ? `<ol class="classement">${liste.map(x => `<li><span>${esc(x.nom)}</span><b>${x.finiLe ? `Coffre ouvert en ${Math.max(1, Math.round(temps(x) / 60000))} min` : `${Object.keys(x.trouves || {}).length} / ${n}`}</b></li>`).join('')}</ol>` : '<p class="app-note">Les tables apparaîtront ici dès qu’elles commencent.</p>'}</div>` : '';
    return `<div class="app-carte"><h2>${titreCoffre()}</h2>${c.note('jeux')}<p class="app-note">Vos énigmes ouvrent un coffre. Dedans, un secret que vous écrivez. Chaque table joue ensemble, chacun sur son téléphone.</p>
      <div class="puces" style="margin-top:14px"><button class="btn petit clair" data-escape="essayer">Essayer</button>${p.ouvert ? '<button class="btn petit" data-escape="fermer">Fermer le jeu</button>' : `<button class="btn petit" data-escape="ouvrir">${eq.length ? 'Ouvrir une nouvelle partie' : 'Ouvrir aux invités'}</button>${eq.length ? '<button class="btn petit clair" data-escape="reprendre">Reprendre la partie</button>' : ''}`}</div>${info()}</div>
      ${suivi}${p.ouvert ? '<p class="app-note">Fermez le jeu pour changer les énigmes.</p>' : `<form class="app-carte" id="f-escape"><h2>Vos énigmes</h2>
      ${j.enigmes.map((e, i) => `<details class="enigme" ${manques({ secret: 'x', enigmes: [e] }).length ? 'open' : ''}><summary><b>${i + 1}</b><span>${esc(e.q || 'Nouvelle énigme')}<small>${TYPES[e.type]}${manques({ secret: 'x', enigmes: [e] }).length ? ' · à compléter' : ''}</small></span></summary><div class="enigme-champs"><label>Le genre<select name="type${i}" data-escape-type>${Object.entries(TYPES).map(([k, v]) => `<option value="${k}" ${k === e.type ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
        <label>${e.type === 'photo' ? 'La consigne' : 'La question'}<input name="q${i}" maxlength="160" value="${esc(e.q)}"></label>
        ${e.type === 'photo' ? `<input type="hidden" name="photo${i}" value="${esc(e.photo || '')}"><div class="enigme-photo">${e.photo ? `<img src="${esc(e.photo)}" alt="">` : ''}<label class="btn petit clair" style="cursor:pointer">${e.photo ? 'Changer la photo' : 'Choisir une photo'}<input type="file" accept="image/*" data-escape-photo="${i}" hidden></label></div>` : `<label>${e.type === 'code' ? 'Le message à déchiffrer' : e.type === 'cadenas' ? 'La réponse, en chiffres' : 'La réponse'}<input name="r${i}" maxlength="${e.type === 'code' ? 40 : 80}" value="${esc(e.r)}" ${e.type === 'cadenas' ? 'inputmode="numeric"' : ''} ${e.type === 'mot' ? 'placeholder="Plusieurs réponses possibles : Paris / à Paris"' : ''}></label>`}
        <label>Un indice, si vous voulez<input name="indice${i}" maxlength="160" value="${esc(e.indice || '')}"></label>${j.enigmes.length > 1 ? `<button type="button" class="lien-btn" data-escape-retirer="${i}">Retirer cette énigme</button>` : ''}</div></details>`).join('')}
      ${j.enigmes.length < 8 ? '<button type="button" class="btn petit clair" data-escape="ajouter">Ajouter une énigme</button>' : ''}
      <label style="margin-top:22px">Le secret caché dans le coffre<textarea name="secret" rows="4" maxlength="600" placeholder="Une surprise, un souvenir, un rendez-vous…">${esc(j.secret)}</textarea></label><button class="btn" style="margin-top:12px">Enregistrer</button></form>`}`;
  }
  function vueLumiere() {
    const e = encodeURIComponent(E); return `<div class="app-carte"><h2>Toute la salle joue</h2>${c.note('jeux')}<p class="app-note">Vos invités scannent le QR code et touchent une fois l’écran. Ensuite, votre DJ allume la salle en rythme et lance les jeux.</p>
      <div class="puces" style="margin-top:14px"><a class="btn petit" href="lumiere.html?e=${e}&ecran" target="_blank" rel="noopener">Afficher le QR code</a><a class="btn petit clair" href="lumiere.html?e=${e}&regie" target="_blank" rel="noopener">Ouvrir la télécommande</a><button class="btn petit clair" data-lumiere="dj">Copier le lien du DJ</button></div>${info()}
      <p class="app-note" style="margin-top:12px">Le lien du DJ ouvre la télécommande sans compte. Il ne donne accès à rien d’autre. </p><button class="btn petit clair" style="margin-top:10px" data-lumiere="couper">Annuler les liens déjà donnés</button></div>
      <form class="app-carte" id="f-lumiere"><h2>${camps(c.evt()).nom}</h2><p class="app-note">La salle choisit entre ${esc(camps(c.evt()).a)} et ${esc(camps(c.evt()).b)}. Gardez nos questions ou écrivez les vôtres.</p><label style="margin-top:12px">Une question par ligne<textarea name="liste" rows="9" maxlength="4000">${esc((c.outils().lumiere?.liste || questionsPour(c.evt())).join('\n'))}</textarea></label><button class="btn" style="margin-top:12px">Enregistrer</button></form>`;
  }
  function vueInterlude() {
    const o = c.outils().interlude || {}, e = encodeURIComponent(E), x = (n, d) => `<li><span><b>${n}</b><br>${d}</span></li>`;
    return `<div class="app-carte"><h2>Les interludes</h2>${c.note('jeux')}<p class="app-note">Le téléphone donne un signe, puis chacun le range. Le jeu se passe entre vos invités.</p>
      <ol class="classement">${x('L’autre moitié', 'Une énigme d’un côté, les réponses de l’autre, toujours à deux tables différentes.')}${x('La rencontre', 'Une question à poser à quelqu’un que l’on ne connaît pas.')}</ol>
      <div class="puces" style="margin-top:14px"><a class="btn petit" href="interlude.html?e=${e}&regie" target="_blank" rel="noopener">Ouvrir la télécommande</a><a class="btn petit clair" href="interlude.html?e=${e}&ecran" target="_blank" rel="noopener">Ouvrir le grand écran</a></div>
      <p class="app-note" style="margin-top:12px">La télécommande marche aussi sur le téléphone de votre DJ ou d’un témoin, s’il est dans votre équipe. ${c.tables().length > 1 ? '' : 'Placez d’abord vos invités à table : chacun cherchera alors à une autre table que la sienne.'}</p></div>
      <form class="app-carte" id="f-interlude"><h2>Vos propres questions</h2><p class="app-note">Laissez vide pour garder les nôtres.</p><label style="margin-top:12px">Les énigmes, une par ligne : question | bonne réponse | autre réponse | autre réponse<textarea name="enigmes" rows="6" maxlength="8000" placeholder="Où se sont-ils rencontrés ? | À Lyon | À Lille | À Nantes">${esc((o.enigmes || []).map(y => [y.q, ...y.r].join(' | ')).join('\n'))}</textarea></label><label style="margin-top:16px">Les questions de rencontre, une par ligne<textarea name="rencontres" rows="5" maxlength="4000">${esc((o.rencontres || []).join('\n'))}</textarea></label><button class="btn" style="margin-top:12px">Enregistrer</button>${info()}</form>`;
  }
  const salle = () => ({ bingo: c.outils().salle?.bingo || jeuxPour(c.evt()).bingo, mots: c.outils().salle?.mots || jeuxPour(c.evt()).mots });
  function vueSalle() {
    const p = c.partage().salle || {}, S = salle(), cl = c.scores().map(x => ({ ...x, total: ['gateau', 'cloches', 'bingo', 'mots'].reduce((s, k) => s + (+x[k] || 0), 0) })).sort((x, y) => y.total - x.total), B = c.bulletins();
    return `<div class="app-carte"><h2>La salle de jeux</h2>${c.note('jeux')}<p class="app-note">Pour patienter avant la fête, ou pendant le trajet. Le jour venu, lancez plutôt un interlude.</p>
      <div class="puces" style="margin-top:14px"><a class="btn petit clair" href="salle.html?e=${encodeURIComponent(E)}&essai" target="_blank" rel="noopener">Essayer</a><button class="btn petit" data-salle="${p.ouvert ? 'fermer' : 'ouvrir'}">${p.ouvert ? 'Fermer la salle' : 'Ouvrir aux invités'}</button></div>${info()}</div>
      ${cl.length ? `<div class="app-carte"><h2>Le classement</h2><ol class="classement">${cl.slice(0, 20).map(x => `<li><span>${esc(x.prenom)}</span><b>${x.total} points</b></li>`).join('')}</ol><button class="btn petit clair" style="margin-top:12px" data-salle="zero">Remettre les scores à zéro</button></div>` : ''}
      ${B.length ? `<div class="app-carte"><h2>${pl(B.length, 'bulletin')}</h2>${B.map(b => `<details class="enigme"><summary><span>${esc(b.prenom)}</span></summary><div class="enigme-champs">${(b.reponses || []).map((r, i) => r ? `<p class="app-note"><b>${esc(b.questions?.[i] || '')}</b><br>${esc(r)}</p>` : '').join('')}</div></details>`).join('')}</div>` : ''}
      <form class="app-carte" id="f-salle"><h2>À votre image</h2><label>Le bingo : une phrase par ligne, seize au moins<textarea name="bingo" rows="10" maxlength="3000">${esc(S.bingo.join('\n'))}</textarea></label><label style="margin-top:16px">Les mots mêlés : un mot par ligne, douze lettres au plus<textarea name="mots" rows="7" maxlength="400">${esc(S.mots.join('\n'))}</textarea></label><button class="btn" style="margin-top:12px">Enregistrer</button></form>`;
  }
  const lireSalle = () => { const f = $('#f-salle'), l = (n, max, k) => f.elements[n].value.split('\n').map(x => x.trim().slice(0, max)).filter(Boolean).slice(0, k); return f ? { bingo: l('bingo', 70, 40), mots: l('mots', 12, 12) } : salle(); };
  function vueDefis() {
    const p = c.partage().defis || {}, ph = c.photos().filter(x => x.defi);
    return `<div class="app-carte"><h2>Les défis photo</h2>${duo() ? '' : c.note('jeux')}<p class="app-note">Vos invités relèvent les défis avec leur téléphone. Leurs photos arrivent ici${c.a('murphoto') ? ' et sur le grand écran' : ''}.</p><div class="puces" style="margin-top:14px"><button class="btn petit" data-defis="${p.ouvert ? 'fermer' : 'ouvrir'}">${p.ouvert ? 'Fermer les défis' : 'Ouvrir aux invités'}</button></div>${info()}</div>
      <form class="app-carte" id="f-defis"><h2>Votre liste</h2><label>Un défi par ligne, vingt au plus<textarea name="liste" rows="9" maxlength="3000">${esc(defis().join('\n'))}</textarea></label><button class="btn" style="margin-top:12px">Enregistrer</button></form>
      ${ph.length ? `<div class="app-carte"><h2>${pl(ph.length, 'photo')}</h2><div class="galerie">${ph.map(x => `<figure><img class="retouchee" src="${esc(x.url)}" alt="" loading="lazy"><figcaption>${esc(x.auteur)} · ${esc(x.defi)}</figcaption></figure>`).join('')}</div></div>` : ''}`;
  }
  function vueDits() {
    const p = c.partage().dits || {}, l = dits(), N = noms(), rep = c.dits();
    return `<div class="app-carte"><h2>Qui a dit ça ?</h2>${c.note('jeux')}<p class="app-note">Écrivez vos phrases fétiches. Vos invités devinent de qui elles viennent.</p><div class="puces" style="margin-top:14px">${!p.ouvert && !p.revele ? '<button class="btn petit" data-dits="ouvrir">Ouvrir aux invités</button>' : ''}${p.ouvert && !p.revele ? '<button class="btn petit" data-dits="reveler">Révéler les réponses</button><button class="btn petit clair" data-dits="fermer">Fermer</button>' : ''}${p.revele ? '<button class="btn petit clair" data-dits="ouvrir">Rejouer</button>' : ''}</div>${rep.length ? `<p class="app-note" style="margin-top:10px">${pl(rep.length, 'participant')}</p>` : ''}${info()}</div>
      <form class="app-carte" id="f-dits"><h2>Vos phrases</h2>${p.ouvert && !p.revele ? '<p class="app-note">Fermez le jeu pour changer les phrases.</p>' : `${l.map((x, i) => `<div class="dit"><label>Phrase ${i + 1}<input name="q${i}" maxlength="200" value="${esc(x.q)}"></label><label>Dite par<select name="b${i}">${N.map((n, k) => `<option value="${k}" ${k === x.bonne ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label></div>`).join('')}
      <div class="puces" style="margin-top:14px"><button class="btn">Enregistrer</button>${l.length < 20 ? '<button type="button" class="btn clair" data-dits="ajouter">Ajouter une phrase</button>' : ''}</div>`}</form>`;
  }

  const lireEscape = () => { const f = $('#f-escape'); if (!f) return jeu(); const v = n => f.elements[n]?.value ?? '';
    return { secret: v('secret').trim(), enigmes: jeu().enigmes.map((e, i) => ({ type: v('type' + i) || e.type, q: v('q' + i).trim(), r: f.elements['r' + i] ? v('r' + i).trim() : e.r || '', indice: v('indice' + i).trim(), photo: f.elements['photo' + i] ? v('photo' + i) : e.photo || '' })) }; };
  const garder = async j => { document.activeElement?.blur(); await setDoc(D('outils/escape'), j); };
  const lireDits = () => { const f = $('#f-dits'); return dits().map((x, i) => f?.elements['q' + i] ? { q: f.elements['q' + i].value.trim(), bonne: +f.elements['b' + i].value } : x); };
  const lireDefis = () => { const z = $('#f-defis textarea'); return z ? z.value.split('\n').map(x => x.trim().slice(0, 160)).filter(Boolean).slice(0, 20) : defis(); };

  function essai(j) {
    document.querySelector('dialog.eg-dialogue')?.remove();
    const d = document.createElement('dialog'); d.className = 'eg-dialogue'; d.innerHTML = '<div></div>'; const h = decorJeux(c.evt()); ecritures(h); d.style.cssText = varsJeux(h); document.body.append(d);
    if (!document.querySelector('link[href*="escape.css"]')) document.head.insertAdjacentHTML('beforeend', '<link rel="stylesheet" href="escape.css?v=3">');
    const t = {}, debut = Date.now(); let fin = null; const p = jouer(d.firstElementChild, j, { lieu: h.img, noms: nomsFete(c.evt()), titre: titreCoffre(), equipe: 'Essai', quitter: 'Fermer l’essai', etat: () => ({ trouves: t, debut, fin }), trouver: (i, x) => { t[i] = x; }, finir: () => { fin = Date.now(); } });
    d.addEventListener('click', ev => { if (ev.target === d || ev.target.closest('[data-quitter]')) d.close(); }); d.addEventListener('close', () => { p.fin(); d.remove(); }); d.showModal();
  }

  return {
    vue: quiz => !ouvert ? menu() : `<p style="margin:0 0 12px">${retour}</p>${ouvert === 'lumiere' ? vueLumiere() : ouvert === 'interlude' ? vueInterlude() : ouvert === 'salle' ? vueSalle() : ouvert === 'escape' ? vueEscape() : ouvert === 'defis' ? vueDefis() : ouvert === 'dits' ? vueDits() : quiz()}`,
    async clic(d) {
      if (d.jeu === 'atelier') { location.href = `atelier.html?e=${encodeURIComponent(E)}`; return true; }
      if ('jeu' in d) { ouvert = d.jeu; msg = ''; c.rendre(); scrollTo(0, 0); return true; }
      if (!(d.lumiere || d.salle || d.escape || d.defis || d.dits || 'escapeRetirer' in d)) return false;
      if (occupe) return true; occupe = true;
      try {
        if (d.lumiere === 'dj') { const k = [...crypto.getRandomValues(new Uint8Array(15))].map(v => 'abcdefghjkmnpqrstuvwxyz23456789'[v % 31]).join(''), l = new URL(`lumiere.html?e=${encodeURIComponent(E)}&dj=${k}`, location.href).href; await setDoc(D(`animateursCles/${k}`), { le: Date.now() }); msg = `Lien du DJ : ${l}`; try { await navigator.clipboard.writeText(l); msg = `Lien copié. ${l}`; } catch {} }
        if (d.lumiere === 'couper') { for (const x of (await getDocs(collection(db, `events/${E}/animateursCles`))).docs) await deleteDoc(x.ref); msg = 'Les anciens liens ne marchent plus.'; }
        if (d.salle === 'zero') { if (confirm('Effacer tous les scores ?')) { for (const x of c.scores()) await deleteDoc(D(`scores/${x.id}`)); msg = 'Les scores sont remis à zéro.'; } }
        else if (d.salle) { const S = lireSalle(); if (S.bingo.length < 16) msg = 'Il faut au moins seize phrases pour le bingo.'; else { document.activeElement?.blur(); await setDoc(D('outils/salle'), S); await setDoc(D('partage/salle'), { ouvert: d.salle === 'ouvrir', ...S }); msg = d.salle === 'ouvrir' ? 'La salle est ouverte : vos invités la voient sur leur invitation.' : 'Salle fermée. Les scores et les bulletins sont gardés.'; } }
        if ('escapeRetirer' in d) { const j = lireEscape(); j.enigmes.splice(+d.escapeRetirer, 1); await garder(j); }
        if (d.escape === 'ajouter') { const j = lireEscape(); j.enigmes.push({ type: 'mot', q: '', r: '', indice: '', photo: '' }); await garder(j); }
        if (d.escape === 'essayer' || d.escape === 'ouvrir') {
          const j = lireEscape(), m = manques(j); if ($('#f-escape')) await garder(j);
          if (m.length) msg = 'Encore un peu de préparation :\n' + m.join('\n');
          else if (d.escape === 'essayer') { msg = ''; essai(await sceller(j, { titre: c.evt().titre })); }
          else { await setDoc(D('partage/escape'), await sceller(j, { titre: c.evt().titre || '', ouvert: true, partie: Date.now().toString(36), equipes: [...new Set(c.tables().map(x => x.nom))] })); msg = 'Le jeu est ouvert : vos invités le voient sur leur invitation.'; }
        }
        if (d.escape === 'fermer') { await updateDoc(D('partage/escape'), { ouvert: false }); msg = 'Jeu fermé. Le temps et les réponses des tables sont gardés.'; }
        if (d.escape === 'reprendre') { await updateDoc(D('partage/escape'), { ouvert: true }); msg = 'La partie reprend.'; }
        if (d.defis) { const l = lireDefis(); if (!l.length) msg = 'Écrivez au moins un défi.'; else { await setDoc(D('outils/defis'), { liste: l }); await setDoc(D('partage/defis'), { ouvert: d.defis === 'ouvrir', liste: l }); msg = d.defis === 'ouvrir' ? 'Les défis sont ouverts : vos invités les voient sur leur invitation.' : 'Défis fermés. Les photos restent.'; } }
        if (d.dits) {
          const l = lireDits(), pleines = l.filter(x => x.q), choix = noms();
          if (d.dits === 'ajouter') await setDoc(D('outils/dits'), { liste: [...l, { q: '', bonne: 0 }] });
          else if (!pleines.length) msg = 'Écrivez au moins une phrase.';
          else if (d.dits === 'reveler') { const cl = c.dits().map(r => ({ prenom: r.prenom, score: pleines.filter((x, i) => r.dits?.[i] === x.bonne).length, sur: pleines.length })).sort((x, y) => y.score - x.score).slice(0, 20); await setDoc(D('partage/dits'), { ouvert: true, revele: true, choix, dits: pleines, classement: cl }); msg = 'Les réponses sont révélées.'; }
          else { document.activeElement?.blur(); await setDoc(D('outils/dits'), { liste: pleines }); if (d.dits === 'ouvrir') for (const r of c.dits()) await deleteDoc(D(`ditsReponses/${r.id}`)); await setDoc(D('partage/dits'), { ouvert: d.dits === 'ouvrir', revele: false, choix, dits: pleines.map(({ q }) => ({ q })) }); msg = d.dits === 'ouvrir' ? 'Le jeu est ouvert : vos invités le voient sur leur invitation.' : 'Jeu fermé.'; }
        }
      } catch (e) { console.error('Jeux', e); msg = 'L’enregistrement n’a pas abouti. Réessayez dans un instant.'; }
      occupe = false; c.rendre(); return true;
    },
    async envoi(id) {
      if (!['f-lumiere', 'f-interlude', 'f-salle', 'f-escape', 'f-defis', 'f-dits'].includes(id)) return false;
      try {
        if (id === 'f-lumiere') { const liste = $('#f-lumiere').elements.liste.value.split('\n').map(x => x.trim().slice(0, 160)).filter(Boolean).slice(0, 40); document.activeElement?.blur(); await setDoc(D('outils/lumiere'), { liste }); await setDoc(D('lumiere/questions'), { liste }); msg = 'Enregistré : votre DJ les retrouve dans sa télécommande.'; }
        if (id === 'f-interlude') { const f = $('#f-interlude').elements, brut = f.enigmes.value.split('\n').filter(x => x.trim()).length, enigmes = lireEnigmes(f.enigmes.value), rencontres = f.rencontres.value.split('\n').map(x => x.trim().slice(0, 160)).filter(Boolean).slice(0, 30); if (enigmes.length < brut) msg = 'Une énigme est incomplète : il faut la question et au moins deux réponses, séparées par des barres.'; else { document.activeElement?.blur(); await setDoc(D('outils/interlude'), { enigmes, rencontres }); msg = 'Enregistré.'; } }
        if (id === 'f-salle') { const S = lireSalle(); if (S.bingo.length < 16) { msg = 'Il faut au moins seize phrases pour le bingo.'; } else { document.activeElement?.blur(); await setDoc(D('outils/salle'), S); if (c.partage().salle?.ouvert) await setDoc(D('partage/salle'), { ouvert: true, ...S }); msg = 'Enregistré.'; } }
        if (id === 'f-escape') { const j = lireEscape(), m = manques(j); await garder(j); msg = m.length ? 'Enregistré. Il manque encore :\n' + m.join('\n') : 'Enregistré. Le jeu est prêt.'; }
        if (id === 'f-defis') { const l = lireDefis(); document.activeElement?.blur(); await setDoc(D('outils/defis'), { liste: l }); if (c.partage().defis?.ouvert) await setDoc(D('partage/defis'), { ouvert: true, liste: l }); msg = 'Défis enregistrés.'; }
        if (id === 'f-dits') { const l = lireDits(); document.activeElement?.blur(); await setDoc(D('outils/dits'), { liste: l }); msg = 'Phrases enregistrées.'; }
      } catch (e) { console.error('Jeux', e); msg = 'L’enregistrement n’a pas abouti. Réessayez dans un instant.'; }
      c.rendre(); scrollTo(0, 0); return true;
    },
    async change(t) {
      if ('escapeType' in t.dataset) { await garder(lireEscape()); c.rendre(); return true; }
      if ('escapePhoto' in t.dataset && t.files[0]) {
        const i = +t.dataset.escapePhoto, r = ref(storage, `events/${E}/design/enigme-${Date.now()}.jpg`); t.disabled = true;
        try { const f = await c.reduire(t.files[0], 900).catch(() => t.files[0]); await uploadBytes(r, f, { contentType: f.type || 'image/jpeg' }); const j = lireEscape(); j.enigmes[i].photo = await getDownloadURL(r); await garder(j); msg = ''; }
        catch (e) { console.error(e); msg = 'La photo n’a pas pu être envoyée. Réessayez.'; }
        c.rendre(); return true;
      }
      return false;
    }
  };
}
