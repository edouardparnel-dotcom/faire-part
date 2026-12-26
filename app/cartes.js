// Cartes à imprimer : douze modèles, composés avec le lieu de la collection du couple (aquarelle, trait, gravure, tableau, gaufrage, nuit).
// Une carte = une section .ci de 154 × 216 mm : A5 (148 × 210) et 3 mm de fond perdu de chaque côté.
// adresses relatives à ce fichier : l'espace du couple et la page publique (cartes-a-imprimer/) s'en servent
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const R = new URL('cartes/', import.meta.url).href, LAT = 154, HAUT = 216;
export const POLICES = 'https://fonts.googleapis.com/css2?family=Imperial+Script&family=Herr+Von+Muellerhoff&family=Mrs+Saint+Delafield&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500;1,600&family=Cinzel:wght@400;500&family=Great+Vibes&family=Pinyon+Script&family=Cinzel+Decorative:wght@400;700&family=Alex+Brush&family=IM+Fell+Double+Pica:ital@0;1&family=Marcellus&family=Jost:wght@300;400&family=Libre+Baskerville:ital@0;1&family=La+Belle+Aurore&family=Allura&family=EB+Garamond:ital,wght@0,500;1,500&display=swap';
// Encre, fond profond et ton de la toile de Jouy, accordés à la couleur dominante du lieu
const PALETTES = [
  { encre: '#4F281C', profond: '#4E0B18', toile: '#96463A', sombre: '#5C221A' }, { encre: '#422E1A', profond: '#3A1220', toile: '#35507F', sombre: '#1F3560' }, { encre: '#383618', profond: '#26331F', toile: '#5F6632', sombre: '#383F1A' },
  { encre: '#27382D', profond: '#12322A', toile: '#3B6A50', sombre: '#1B402C' }, { encre: '#1F3449', profond: '#10264A', toile: '#35507F', sombre: '#1F3560' }, { encre: '#402B3D', profond: '#36142F', toile: '#7A4468', sombre: '#4C2242' }];
const ton = h => h < .055 || h > .93 ? 0 : h < .125 ? 1 : h < .2 ? 2 : h < .43 ? 3 : h < .7 ? 4 : 5;
const OR = '#E6C27C';
// fond : papier ou cadre ; lieu : calque, largeur et hauteur maximales, bas et décalage (mm) ; texte : haut minimal, largeur maximale, décalage (mm)
export const MODELES = [
  { id: 'lavis', nom: 'Le Lavis', desc: 'aquarelle, sans cadre', noms: 'Mrs Saint Delafield', t: 60, police: 'Libre Baskerville', pt: 9.8, ti: 'on se dit oui', lieu: ['couleur', 146, 98, 7], haut: 22, larg: 98, dx: 10, serre: .86 },
  { id: 'fil', nom: 'Le Fil', desc: 'un simple trait', noms: 'Herr Von Muellerhoff', t: 62, police: 'Jost', pt: 9.4, maj: 1, ti: 'nous nous marions', lieu: ['trait', 142, 96, 9], haut: 22, larg: 112, serre: .84, encre: '#1D1D1D' },
  { id: 'tableau', nom: 'Le Tableau', desc: 'peinture à l’huile', noms: 'Cormorant Garamond', t: 43, it: 1, police: 'Cormorant Garamond', pt: 14.5, gras: 1, ti: 'vous invitent à leur mariage', apres: 1, et: 1, lieu: ['tableau', 170, 112, -5], haut: 20, larg: 112, encre: '#3B230D' },
  { id: 'gaufrage', nom: 'Le Gaufrage', desc: 'blanc sur blanc', noms: 'Cinzel', t: 28, police: 'Marcellus', pt: 10, maj: 1, ti: 'mariage', lieu: ['relief', 146, 98, 8], haut: 26, larg: 116, encre: '#3B3732' },
  { id: 'nuit', nom: 'La Nuit', desc: 'lumières du soir', noms: 'Great Vibes', t: 45, police: 'Marcellus', pt: 10, maj: 1, ti: 'sous les étoiles', lieu: ['nuit', 170, 112, -5], haut: 30, larg: 108, encre: '#FBEBC6', sombre: '#0A1730' },
  { id: 'carnet', nom: 'Le Carnet', desc: 'encre et couleurs légères', noms: 'La Belle Aurore', t: 48, police: 'EB Garamond', pt: 13.5, ti: 'on se dit oui', lieu: ['couleur', 134, 92, 14], trait: 1, haut: 24, larg: 112 },
  { id: 'jouy', nom: 'La Toile de Jouy', desc: 'plus chargée', noms: 'Pinyon Script', t: 34, police: 'Cormorant Garamond', pt: 14.5, gras: 1, ti: 'vous invitent à leur mariage', apres: 1, haut: 74, bas: 142, larg: 76, serre: .9 },
  { id: 'couronne', nom: 'La Couronne', desc: 'royale, or et couleur profonde', noms: 'Cinzel Decorative', t: 25, police: 'Cinzel', pt: 9.2, maj: 1, ti: 'vous invitent à leur mariage', apres: 1, et: 1, lieu: ['trait', 98, 70, 31], cadre: 1, haut: 40, larg: 86, encre: OR, sombre: '#2A0710' },
  { id: 'roses', nom: 'Les Roses', desc: 'cadre fleuri', noms: 'Alex Brush', t: 42, police: 'Cormorant Garamond', pt: 14.5, gras: 1, ti: 'nous nous disons oui', lieu: ['couleur', 76, 52, 24], cadre: 1, haut: 44, larg: 78 },
  { id: 'estampe', nom: 'L’Estampe', desc: 'cadre gravé', noms: 'IM Fell Double Pica', t: 32, it: 1, police: 'IM Fell Double Pica', pt: 14, ti: 'vous prient d’assister à leur mariage', apres: 1, et: 1, lieu: ['gravure', 104, 74, 24], cadre: 1, haut: 47, larg: 88, encre: '#3A2816' },
  { id: 'arche', nom: 'L’Arche', desc: 'fleurs séchées, bohème chic', noms: 'Allura', t: 48, police: 'EB Garamond', pt: 13.5, ti: 'nous nous disons oui', lieu: ['couleur', 96, 66, 15, -17], cadre: 1, haut: 50, larg: 76, dx: 3, encre: '#74351F' },
  { id: 'photo', nom: 'Le Portrait', desc: 'avec votre photo', noms: 'Imperial Script', t: 50, police: 'Cormorant Garamond', pt: 14.5, gras: 1, ti: 'nous nous marions', haut: 119, bas: 170, larg: 118, serre: .82, tasse: 1 },
];

let FICHES;
export const fiches = () => FICHES ||= fetch(R + 'lieux.json?v=1').then(r => r.json());

// Un calque sans couleur (trait, gravure, toile) prend l'encre voulue ; gardé en mémoire pour ne le calculer qu'une fois.
const encres = new Map();
function encrer(src, couleur, l = 0) {
  const cle = src + couleur + l;
  if (!encres.has(cle)) encres.set(cle, (async () => {
    const im = new Image(); im.src = src; await im.decode().catch(async () => { await new Promise(r => setTimeout(r, 600)); im.src = ''; im.src = src; await im.decode().catch(e => { encres.delete(cle); throw e; }); });
    const c = document.createElement('canvas'), k = l ? Math.min(1, l / im.naturalWidth) : 1; c.width = im.naturalWidth * k; c.height = im.naturalHeight * k;
    const x = c.getContext('2d'); x.drawImage(im, 0, 0, c.width, c.height); x.globalCompositeOperation = 'source-in';
    if (couleur === OR) { const d = x.createLinearGradient(0, 0, c.width, c.height); [[0, '#C99B48'], [.35, '#F7E3AE'], [.7, '#C08F3C'], [1, '#EBCB86']].forEach(([p, v]) => d.addColorStop(p, v)); x.fillStyle = d; } else x.fillStyle = couleur;
    x.fillRect(0, 0, c.width, c.height);
    return URL.createObjectURL(await new Promise(r => c.toBlob(r, 'image/png')));
  })());
  return encres.get(cle);
}

const image = (src, st, cl = '') => `<img src="${esc(src)}" alt="" class="${cl}" style="${st}">`;
// Sur une carte sombre, le code se pose sur un cartouche doré : beaucoup de téléphones ne lisent pas un code clair sur fond sombre.
export function codeQR(url, couleur, cartouche = '') {
  const q = window.qrcode(0, 'M'); q.addData(url); q.make(); const n = q.getModuleCount(); let d = '';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (q.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
  return `<svg class="cq" viewBox="${cartouche ? `-3 -3 ${n + 6} ${n + 6}` : `0 0 ${n} ${n}`}" shape-rendering="crispEdges">${cartouche ? `<rect x="-3" y="-3" width="${n + 6}" height="${n + 6}" fill="${cartouche}"/>` : ''}<path d="${d}" fill="${couleur}"/></svg>`;
}

// Le décor d'une face. Au dos des cartes sans cadre, le lieu descend : seul le haut dépasse. Au dos des cartes à cadre, il s'efface.
async function decor(m, o, dos) {
  const { lieux, collections } = await fiches(), nom = collections[o.modele] || collections[o.modele + '-3d'] || 'champetre', f = lieux[nom], p = ton(f.h), P = PALETTES[p], encre = m.encre || P.encre, petit = o.vignette ? 420 : 0;
  const plein = 'left:0;top:0;width:100%;height:100%', fond = n => image(`${R}fonds/${n}.webp`, plein), L = (n, c) => c ? encrer(`${R}lieux/${nom}/${n}.webp`, c, petit) : `${R}lieux/${nom}/${n}.webp`;
  let h = '', limite = m.bas || HAUT - 20, couleur = '#FFFFFF';
  if (m.id === 'jouy') {
    const t = P.toile; couleur = '#F6F1E6'; h = image(await encrer(`${R}fonds/jouy.webp`, t, petit), plein);
    const v = await L('gravure', t), w = Math.min(68, 44 / f.r); h += image(v, `left:${40.5 - w / 2}mm;top:${43 - w * f.r / 2}mm;width:${w}mm`) + image(v, `left:${113.5 - w / 2}mm;top:${98 - w * f.r / 2}mm;width:${w}mm`);
    return { h: h + (dos ? '' : `<div class="medaillon" style="outline-color:${t}"></div>`), encre: P.sombre, limite, couleur };
  }
  if (m.id === 'photo') {
    couleur = '#FDFBF6'; const src = o.photo || new URL(`../${o.modele}/couple.jpg`, import.meta.url).href;
    const lavis = image(`${R}fonds/lavis${p}.webp`, plein + `;opacity:${dos ? .5 : .85}`), bas = image(await L('couleur'), `left:9mm;bottom:${46 - 136 * f.r}mm;width:136mm`);
    h = lavis + bas + (dos ? '' : `<div class="arc"></div><div class="portrait">${image(src, `width:100%;height:100%;object-fit:cover;object-position:${o.photoPos || '50% 30%'}`)}</div>${image(`${R}fonds/bouquet2.webp`, 'right:15mm;top:9mm;width:44mm')}${image(`${R}fonds/bouquet1.webp`, 'left:14mm;top:60mm;width:46mm')}`);
    return { h, encre, limite, couleur };
  }
  h = { lavis: image(`${R}fonds/lavis${p}.webp`, plein + (dos ? ';opacity:.5' : '')), tableau: fond('ciel'), gaufrage: fond('papier'), nuit: fond('nuit'), carnet: fond('creme'), roses: fond('roses'), estampe: fond('ruban'), arche: fond('arche'), couronne: fond('or') }[m.id] || '';
  if (m.id === 'couronne') couleur = P.profond;
  if (m.lieu && !(dos && m.cadre)) {
    const [n, wm, hm, bas, dx = 0] = m.lieu, w = Math.min(wm, hm / f.r), H = w * f.r, b = dos ? 46 - H : bas, st = `left:${(LAT - w) / 2 + dx}mm;bottom:${b}mm;width:${w}mm`;
    h += image(await L(n, n === 'trait' || n === 'gravure' ? encre : ''), st + (m.trait ? ';opacity:.62' : '')); if (m.trait) h += image(await L('trait', '#4A4038'), st);
    if (m.id === 'couronne') h += image(await L(n, encre), st).repeat(2);
    limite = HAUT - b - H;
  }
  return { h, encre, limite, couleur };
}

// Le fond est un dessin, pas une couleur de page : à l'impression, une couleur de page s'arrête parfois avant le bord.
const aplat = c => `<svg class="aplat" viewBox="0 0 154 216" preserveAspectRatio="none"><rect width="154" height="216" fill="${c}"/></svg>`;
const PROGRAMME_MAX = 6;
const styleTexte = (m, encre) => `color:${encre};--n:'${m.noms}';--t:${m.t}pt;--s:${m.serre || 1};font-family:'${m.police}',Georgia,serif;font-size:${m.pt}pt;${m.maj ? 'text-transform:uppercase;letter-spacing:.11em;' : 'letter-spacing:.03em;'}${m.gras ? 'font-weight:600;' : ''}`;

export async function recto(m, o) {
  const d = await decor(m, o, false), ti = `<p class="ti">${esc(o.phrase || m.ti)}</p>`;
  const noms = `<p class="nm${m.it ? ' it' : ''}${m.tasse ? ' tasse' : ''}">${esc(o.a)}${o.b ? `<i>${m.et ? 'et' : '&amp;'}</i>${esc(o.b)}` : ''}</p>`;
  return `<section class="ci ci-${m.id}">${aplat(d.couleur)}${d.h}<div class="bl" data-haut="${m.haut}" data-bas="${m.bas || d.limite - 3}" data-larg="${m.larg}" style="left:${(LAT - m.larg) / 2 + (m.dx || 0)}mm;width:${m.larg}mm;${styleTexte(m, d.encre)}">${m.apres ? noms + ti : ti + noms}<p class="da">${esc(o.date)}</p><p class="li">${esc(o.lieu)}${o.ville ? `<br>${esc(o.ville)}` : ''}</p></div></section>`;
}

// invite (facultatif) : { nom, mot, lien } ; la carte porte alors son nom, un mot pour lui et son lien personnel.
export async function verso(m, o, invite) {
  const d = await decor(m, o, true), etroit = m.cadre || m.id === 'jouy', pr = (o.programme || []).slice(0, PROGRAMME_MAX), police = m.maj && m.police === 'Cinzel' ? 'Cormorant Garamond' : m.police, pt = m.maj ? (m.police === 'Cinzel' ? 14.5 : m.police === 'Jost' ? 11 : 11.8) : m.pt;
  const zone = m.id === 'jouy' ? [48, 48, 41, 40] : m.id === 'couronne' ? [36, 36, 36, 34] : m.id === 'estampe' ? [36, 36, 46, 30] : m.id === 'roses' ? [46, 46, 50, 38] : m.id === 'arche' ? [48, 42, 56, 32] : m.id === 'lavis' || m.id === 'photo' ? [42, 24, 22, 52] : [20, 20, 20, 52];
  const mot = invite?.mot ? `<p class="mt">${esc(invite.mot)}</p>` : '', nom = invite ? `<p class="pour">${esc(invite.nom)}</p>` : '';
  const programme = pr.length ? `<div class="pg"><p class="gt">${esc(o.tProgramme || 'Le programme')}</p>${pr.map(x => `<p class="et"><b>${esc(x.h)}</b>${esc(x.t)}</p>`).join('')}</div>` : '';
  return `<section class="ci vv ci-${m.id}${etroit ? ' etroit' : ''}">${aplat(d.couleur)}${d.h}${m.id === 'jouy' ? `<div class="medaillon grand" style="outline-color:${d.encre}"></div>` : ''}<div class="zone" style="left:${zone[0]}mm;right:${zone[1]}mm;top:${zone[2]}mm;bottom:${zone[3]}mm;color:${d.encre};--n:'${m.noms}';--k:${Math.min(m.t * .6, 28)}pt;font-family:'${police}',Georgia,serif;font-size:${pt}pt;${m.gras || m.police === 'Cinzel' ? 'font-weight:600;' : ''}${m.it ? '--i:italic' : ''}">${mot}${programme}
    <div class="rp"><div class="rt">${nom || `<p class="gt">${esc(o.tReponse || 'Votre réponse')}</p>`}<p>${esc(o.reponse || 'Votre invitation s’ouvre ici')}</p></div><div class="qq">${m.sombre ? codeQR(invite?.lien || o.lien, m.sombre, OR) : codeQR(invite?.lien || o.lien, d.encre)}</div></div></div></section>`;
}

// Après l'affichage : chaque texte est placé entre le haut de la carte et le toit du lieu, et réduit s'il manque de place.
export async function ajuster(racine) {
  await document.fonts.ready;
  for (const s of racine.querySelectorAll('.ci')) {
    const k = s.getBoundingClientRect().width / LAT; if (!k) continue;
    const b = s.querySelector('.bl');
    if (b) {
      const haut = +b.dataset.haut, place = +b.dataset.bas - haut; let t = parseFloat(b.style.getPropertyValue('--t')), z = 1;
      const nm = b.querySelector('.nm'), deborde = () => nm.scrollWidth > nm.clientWidth + 1, H = () => b.getBoundingClientRect().height / k;
      while (t > 15 && (deborde() || H() > place)) { t *= .96; z = Math.max(.82, z * .985); b.style.setProperty('--t', t + 'pt'); b.style.setProperty('--z', z); }
      b.style.top = haut + Math.max(0, (place - H()) * .46) + 'mm';
    }
    const v = s.querySelector('.zone');
    if (v) { let z = 1; while (z > .55 && v.scrollHeight > v.clientHeight + 1) { z *= .96; v.style.setProperty('--z', z); } }
  }
}
