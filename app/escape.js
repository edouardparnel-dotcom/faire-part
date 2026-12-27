// « Le secret des mariés » : l'escape game des tables. Les réponses ne quittent jamais l'espace du couple :
// chaque bonne réponse ouvre un sceau chiffré, et le message du coffre ne se lit qu'avec tous les sceaux.
// Sert à la page des invités (coffre.html), à l'essai du couple et à la démonstration publique.
const enc = new TextEncoder(), dec = new TextDecoder(), b64 = u => btoa(String.fromCharCode(...new Uint8Array(u))), oct = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const TYPES = { mot: 'Une question', cadenas: 'Un cadenas à chiffres', lettres: 'Un mot aux lettres mêlées', code: 'Un message en symboles', photo: 'Une photo en morceaux' };
const sansAccent = s => String(s ?? '').normalize('NFD').replace(/\p{M}/gu, '').toUpperCase();
export const nettoyer = s => sansAccent(s).replace(/[^\p{L}\p{N}]/gu, '');
const SYMBOLES = '✦☾♥♣♦♠✿☂⚓♪✈☀★❄♛✚◆●▲■☘♞✂☎✉∞⌂◐♨☯'.split('');
const melanger = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };

async function cle(secret, sel) {
  const k = await crypto.subtle.importKey('raw', enc.encode(secret), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: oct(sel), iterations: 60000, hash: 'SHA-256' }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function fermer(texte, secret, sel) {
  const iv = crypto.getRandomValues(new Uint8Array(12)), c = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await cle(secret, sel), enc.encode(texte));
  return b64(iv) + '.' + b64(c);
}
async function lire(boite, secret, sel) {
  const [iv, c] = boite.split('.');
  try { return dec.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: oct(iv) }, await cle(secret, sel), oct(c))); } catch { return null; }
}
// Plusieurs réponses acceptées : « Paris / à Paris »
const variantes = e => e.type === 'photo' ? ['PHOTO'] : [...new Set(String(e.r || '').split('/').map(nettoyer).filter(Boolean))];

// Ce qui manque avant de pouvoir ouvrir le jeu, dit au couple ; [] si tout est prêt.
export function manques(j) {
  const l = [];
  (j.enigmes || []).forEach((e, i) => {
    const v = variantes(e);
    if (e.type === 'photo') { if (!e.photo) l.push(`Énigme ${i + 1} : choisissez une photo.`); return; }
    if (!(e.q || '').trim()) l.push(`Énigme ${i + 1} : écrivez la question.`);
    if (!v.length) l.push(`Énigme ${i + 1} : écrivez la réponse.`);
    else if (e.type === 'cadenas' && v.some(x => !/^\d{2,6}$/.test(x))) l.push(`Énigme ${i + 1} : la réponse du cadenas compte de 2 à 6 chiffres.`);
    else if (e.type === 'cadenas' && new Set(v.map(x => x.length)).size > 1) l.push(`Énigme ${i + 1} : les réponses du cadenas ont toutes le même nombre de chiffres.`);
    else if (e.type === 'lettres' && (v[0].length < 3 || new Set(v[0]).size < 2)) l.push(`Énigme ${i + 1} : il faut un mot d’au moins trois lettres.`);
  });
  if (!(j.enigmes || []).length) l.push('Ajoutez au moins une énigme.');
  if (!(j.secret || '').trim()) l.push('Écrivez le secret caché dans le coffre.');
  return l;
}

// Du brouillon du couple au jeu publié : aucune réponse en clair.
export async function sceller(j, reste = {}) {
  const sel = b64(crypto.getRandomValues(new Uint8Array(16))), parts = [], enigmes = [];
  for (const e of j.enigmes) {
    const part = b64(crypto.getRandomValues(new Uint8Array(9))), v = variantes(e), clair = String(e.r || '').split('/')[0].trim();
    parts.push(part);
    const p = { type: e.type, q: (e.q || '').trim(), indice: (e.indice || '').trim(), sceaux: await Promise.all(v.map(x => fermer(part + '|' + clair, x, sel))) };
    if (e.type === 'cadenas') p.chiffres = v[0].length;
    if (e.type === 'lettres') { let m; do m = melanger(v[0]).join(''); while (m === v[0]); p.lettres = m; }
    if (e.type === 'photo') p.photo = e.photo;
    if (e.type === 'code') {
      const mots = sansAccent(clair).split(/\s+/).map(m => [...m].filter(c => /[\p{L}\p{N}]/u.test(c))).filter(m => m.length), uniques = [...new Set(mots.flat())];
      const leurres = melanger([...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].filter(c => !uniques.includes(c))).slice(0, Math.max(0, Math.min(6, SYMBOLES.length - uniques.length)));
      const s = melanger(SYMBOLES), table = Object.fromEntries([...uniques, ...leurres].map((c, i) => [c, s[i] || c]));
      p.message = mots.map(m => m.map(c => table[c]).join(' ')).join('   ');
      p.legende = Object.entries(table).sort(([x], [y]) => x.localeCompare(y)).map(([c, x]) => `${x}=${c}`);
    }
    enigmes.push(p);
  }
  return { sel, enigmes, coffre: await fermer(j.secret.trim(), parts.join('·'), sel), ...reste };
}
export async function essayer(jeu, i, reponse) {
  const r = nettoyer(reponse); if (!r) return null;
  for (const s of jeu.enigmes[i].sceaux) { const x = await lire(s, r, jeu.sel); if (x) return x; }
  return null;
}
export const lireCoffre = (jeu, trouves) => lire(jeu.coffre, jeu.enigmes.map((_, i) => String(trouves[i] || '').split('|')[0]).join('·'), jeu.sel);

const duree = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

// La partie elle-même. o : { t, equipe, base (dossier des images), etat() → {trouves, debut, fin}, trouver(i, part), finir(), quitter? }
export function jouer(el, jeu, o) {
  const t = o.t || (x => x), base = o.base || ''; let choix = -1, message = '', indices = new Set(), secret = null, occupe = false, pieces = null, tenue = -1, joue = false, roues = {}, saisie = '';
  const E = () => o.etat(), trouves = () => E().trouves || {}, n = jeu.enigmes.length, combien = () => jeu.enigmes.filter((_, i) => trouves()[i]).length;
  function epreuve(e, i) {
    if (e.type === 'cadenas') { const r = roues[i] ||= Array(e.chiffres).fill(0);
      return `<form class="eg-form" data-eg="${i}"><div class="eg-roues">${r.map((c, k) => `<div class="eg-roue"><button type="button" data-roue="${k},1" aria-label="+">▲</button><b aria-live="polite">${c}</b><button type="button" data-roue="${k},-1" aria-label="-">▼</button></div>`).join('')}</div><button class="eg-btn">${t('Essayer')}</button></form>`; }
    if (e.type === 'photo') { pieces ||= (() => { let m; do m = melanger([0, 1, 2, 3, 4, 5, 6, 7, 8]); while (m.every((x, k) => x === k)); return m; })();
      return `<div class="eg-puzzle">${pieces.map((x, k) => `<button type="button" data-piece="${k}" class="${tenue === k ? 'tenue' : ''}" aria-label="${k + 1}" style="background-image:url('${esc(e.photo)}');background-position:${(x % 3) * 50}% ${Math.floor(x / 3) * 50}%"></button>`).join('')}</div><p class="eg-aide">${t('Touchez deux morceaux pour les échanger.')}</p>`; }
    return `${e.type === 'lettres' ? `<div class="eg-lettres">${[...e.lettres].map(c => `<i>${esc(c)}</i>`).join('')}</div>` : ''}${e.type === 'code' ? `<p class="eg-code">${e.message.split('   ').map(m => `<span>${m.split(' ').map(c => `<i>${esc(c)}\uFE0E</i>`).join('')}</span>`).join('')}</p><div class="eg-legende">${e.legende.map(x => { const [s, c] = x.split('='); return `<span><i>${esc(s)}\uFE0E</i>${esc(c)}</span>`; }).join('')}</div>` : ''}
      <form class="eg-form" data-eg="${i}"><input name="r" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="80" aria-label="${t('Votre réponse')}" placeholder="${t('Votre réponse')}" value="${esc(saisie)}"><button class="eg-btn">${t('Essayer')}</button></form>`;
  }
  function rendre() {
    const s = E(), ouvert = secret !== null, e = jeu.enigmes[choix];
    if (el.contains(document.activeElement) && document.activeElement.name === 'r') saisie = document.activeElement.value;
    const avait = document.activeElement?.name === 'r' && el.contains(document.activeElement);
    el.innerHTML = `<div class="eg${ouvert ? ' eg-ouvert' : ''}${o.lieu ? ' eg-habille' : ''}">
      ${o.lieu ? `<div class="eg-lieu"><img src="${esc(o.lieu)}" alt=""></div>` : ''}${o.noms ? `<p class="eg-noms">${esc(o.noms)}</p>` : ''}
      <header class="eg-tete"><span>${esc(o.equipe || '')}</span><b class="eg-chrono">${s.debut ? duree((s.fin || Date.now()) - s.debut) : ''}</b></header>
      <div class="eg-scene" aria-hidden="true"><img class="eg-ferme" src="${base}coffre/ferme.webp" alt=""><img class="eg-beant" src="${base}coffre/ouvert.webp" alt=""></div>
      ${ouvert ? `<div class="eg-secret"><h2>${t('Le coffre est ouvert')}</h2><p>${esc(secret).replace(/\n/g, '<br>')}</p>${jeu.titre ? `<p class="eg-signe">${esc(jeu.titre)}</p>` : ''}</div>`
      : `<div class="eg-sceaux">${jeu.enigmes.map((x, i) => `<button type="button" data-ouvrir-eg="${i}" class="${trouves()[i] ? 'fait' : ''}${choix === i ? ' actif' : ''}" aria-label="${t('Énigme')} ${i + 1}${trouves()[i] ? ', ' + t('Trouvé') : ''}">${trouves()[i] ? '✓' : i + 1}</button>`).join('')}</div>
        ${e ? `<section class="eg-carte"><h2>${esc(e.q || t('Remettez la photo en ordre.'))}</h2>${trouves()[choix] ? `<p class="eg-bon">${t('Trouvé')}${e.type !== 'photo' ? ` : ${esc(trouves()[choix].split('|').slice(1).join('|'))}` : ''}</p>` : `${epreuve(e, choix)}<p class="eg-non" role="status">${esc(message)}</p>${e.indice ? (indices.has(choix) ? `<p class="eg-indice">${esc(e.indice)}</p>` : `<button type="button" class="eg-lien" data-indice="${choix}">${t('Un indice')}</button>`) : ''}`}</section>`
        : `<section class="eg-carte"><h2>${t(o.titre || 'Le secret des mariés')}</h2><p>${t('Trouvez toutes les réponses pour ouvrir le coffre. Partagez-vous les énigmes autour de la table.')}</p></section>`}
        ${o.quitter ? `<button type="button" class="eg-lien" data-quitter>${esc(o.quitter)}</button>` : ''}`}</div>`;
    if (avait) { const z = el.querySelector('[name=r]'); z?.focus({ preventScroll: true }); z?.setSelectionRange(z.value.length, z.value.length); }
  }
  async function verifier() {
    if (joue || combien() < n) return;
    joue = true; const x = await lireCoffre(jeu, trouves()); if (x === null) { joue = false; return; }
    if (!E().fin) o.finir?.();   // sans attendre : le coffre s'ouvre même si le réseau de la salle est faible
    el.querySelector('.eg')?.classList.add('eg-tremble'); await new Promise(r => setTimeout(r, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 900)); secret = x; rendre();
  }
  async function tenter(i, r) {
    if (occupe) return; occupe = true;
    const x = await essayer(jeu, i, r); occupe = false;
    if (!x) { message = t('Ce n’est pas ça. Cherchez encore.'); rendre(); el.querySelector('.eg-carte')?.classList.add('eg-secoue'); return; }
    message = ''; saisie = ''; if (document.activeElement?.name === 'r') document.activeElement.blur(); Promise.resolve(o.trouver(i, x)).catch(e => console.error('Coffre', e)); maj();
  }
  const clic = async ev => {
    const b = ev.target.closest('button'); if (!b) return; const d = b.dataset;
    if ('ouvrirEg' in d) { choix = +d.ouvrirEg; message = ''; saisie = ''; tenue = -1; return rendre(); }
    if (d.roue) { const [k, s] = d.roue.split(',').map(Number); roues[choix][k] = (roues[choix][k] + s + 10) % 10; b.parentElement.querySelector('b').textContent = roues[choix][k]; return; }
    if ('indice' in d) { indices.add(+d.indice); return rendre(); }
    if (d.piece) { const k = +d.piece; if (tenue < 0) tenue = k; else { [pieces[tenue], pieces[k]] = [pieces[k], pieces[tenue]]; tenue = -1; } rendre(); if (pieces.every((x, i) => x === i)) tenter(choix, 'photo'); }
  };
  const envoi = ev => { const f = ev.target.closest('.eg-form'); if (!f) return; ev.preventDefault(); ev.stopPropagation(); const i = +f.dataset.eg; tenter(i, jeu.enigmes[i].type === 'cadenas' ? roues[i].join('') : f.r.value); };
  const maj = () => { rendre(); verifier(); };
  el.addEventListener('click', clic); el.addEventListener('submit', envoi);
  const h = setInterval(() => { if (!el.isConnected) { clearInterval(h); return; } const s = E(), c = el.querySelector('.eg-chrono'); if (c && s.debut && !s.fin) c.textContent = duree(Date.now() - s.debut); }, 1000);
  maj();
  return { maj, fin() { clearInterval(h); el.removeEventListener('click', clic); el.removeEventListener('submit', envoi); } };
}
