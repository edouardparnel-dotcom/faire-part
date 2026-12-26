// Cartes à imprimer : quatorze modèles, composés avec le lieu de la collection du couple (aquarelle, trait, gravure, gaufrage, nuit, huile, pop, pochoir).
// Une carte = une section .ci de 154 × 216 mm : A5 (148 × 210) et 3 mm de fond perdu de chaque côté.
// adresses relatives à ce fichier : l'espace du couple et la page publique (cartes-a-imprimer/) s'en servent
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const R = new URL('cartes/', import.meta.url).href, LAT = 154, HAUT = 216;
export const POLICES = 'https://fonts.googleapis.com/css2?family=Imperial+Script&family=Herr+Von+Muellerhoff&family=Mrs+Saint+Delafield&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500;1,600&family=Cinzel:wght@400;500&family=Great+Vibes&family=Pinyon+Script&family=Cinzel+Decorative:wght@400;700&family=Alex+Brush&family=Marcellus&family=Jost:wght@300;400;600&family=Limelight&family=Josefin+Sans:wght@400;600&family=Shrikhand&family=Permanent+Marker&family=Italiana&family=Libre+Baskerville:ital@0;1&family=Allura&family=EB+Garamond:ital,wght@0,500;1,500&display=swap';
// Encre, fond profond et ton de la toile de Jouy, accordés à la couleur dominante du lieu
const PALETTES = [
  { encre: '#4F281C', profond: '#4E0B18', toile: '#96463A', sombre: '#5C221A' }, { encre: '#422E1A', profond: '#3A1220', toile: '#35507F', sombre: '#1F3560' }, { encre: '#383618', profond: '#26331F', toile: '#5F6632', sombre: '#383F1A' },
  { encre: '#27382D', profond: '#12322A', toile: '#3B6A50', sombre: '#1B402C' }, { encre: '#1F3449', profond: '#10264A', toile: '#35507F', sombre: '#1F3560' }, { encre: '#402B3D', profond: '#36142F', toile: '#7A4468', sombre: '#4C2242' }];
const ton = h => h < .055 || h > .93 ? 0 : h < .125 ? 1 : h < .2 ? 2 : h < .43 ? 3 : h < .7 ? 4 : 5;
const OR = '#E6C27C';
const SOL_COUPLE = .8547, SOL_ALLIANCES = .7705; // hauteur du fil dans les deux dessins
// fond : papier ou cadre ; lieu : calque, largeur et hauteur maximales, bas et décalage (mm) ; texte : haut minimal, largeur maximale, décalage (mm)
export const MODELES = [
  { id: 'lavis', nom: 'Le Lavis', desc: 'aquarelle, sans cadre', noms: 'Mrs Saint Delafield', t: 60, police: 'Libre Baskerville', pt: 9.8, ti: 'on se dit oui', lieu: ['couleur', 146, 98, 7], haut: 22, larg: 98, dx: 10, serre: .86 },
  { id: 'fil', nom: 'Le Fil', desc: 'sculpture en fil de fer', noms: 'Herr Von Muellerhoff', t: 60, police: 'Jost', pt: 9.4, maj: 1, ti: 'nous nous marions', lieu: ['trait', 64, 46, 22, -36], bas: 116, haut: 20, larg: 112, serre: .84, encre: '#1D1D1D' },
  { id: 'gaufrage', nom: 'Le Gaufrage', desc: 'blanc sur blanc', noms: 'Cinzel', t: 28, police: 'Marcellus', pt: 10, maj: 1, ti: 'mariage', lieu: ['relief', 146, 98, 8], haut: 26, larg: 116, encre: '#3B3732' },
  { id: 'nuit', nom: 'La Nuit', desc: 'lumières du soir', noms: 'Great Vibes', t: 45, police: 'Marcellus', pt: 10, maj: 1, ti: 'sous les étoiles', lieu: ['nuit', 170, 112, -5], haut: 30, larg: 108, encre: '#FBEBC6', sombre: '#0A1730' },
  { id: 'jouy', nom: 'La Toile de Jouy', desc: 'plus chargée', noms: 'Pinyon Script', t: 34, police: 'Cormorant Garamond', pt: 14.5, gras: 1, ti: 'vous invitent à leur mariage', apres: 1, haut: 74, bas: 142, larg: 76, serre: .9 },
  { id: 'couronne', nom: 'La Couronne', desc: 'royale, or et couleur profonde', noms: 'Cinzel Decorative', t: 25, police: 'Cinzel', pt: 9.2, maj: 1, ti: 'vous invitent à leur mariage', apres: 1, et: 1, lieu: ['trait', 98, 70, 31], cadre: 1, haut: 40, larg: 86, encre: OR, sombre: '#2A0710' },
  { id: 'roses', nom: 'Les Roses', desc: 'cadre fleuri', noms: 'Alex Brush', t: 42, police: 'Cormorant Garamond', pt: 14.5, gras: 1, ti: 'nous nous disons oui', lieu: ['couleur', 78, 50, 28, 9], cadre: 1, haut: 51, larg: 88, dx: 12 },
  { id: 'arche', nom: 'L’Arche', desc: 'fleurs séchées, bohème chic', noms: 'Allura', t: 48, police: 'EB Garamond', pt: 13.5, ti: 'nous nous disons oui', lieu: ['couleur', 80, 50, 30], cadre: 1, haut: 60, larg: 68, encre: '#74351F' },
  { id: 'photo', nom: 'Le Portrait', desc: 'avec votre photo', noms: 'Imperial Script', t: 50, police: 'Cormorant Garamond', pt: 14.5, gras: 1, ti: 'nous nous marions', haut: 119, bas: 170, larg: 118, serre: .82, tasse: 1 },
  { id: 'deco', nom: 'L’Art déco', desc: 'noir et or, années 1920', noms: 'Limelight', t: 33, police: 'Josefin Sans', pt: 10.4, maj: 1, ti: 'vous invitent à leur mariage', apres: 1, et: 1, lieu: ['couleur', 90, 58, 19], cadre: 1, haut: 28, bas: 110, larg: 106, encre: OR, sombre: '#12171C' },
  { id: 'pop', nom: 'Le Pop art', desc: 'couleurs vives et gros points', noms: 'Shrikhand', t: 40, police: 'Jost', pt: 11.6, gras: 1, maj: 1, ti: 'on se dit oui !', lieu: ['pop', 134, 90, 12], affiche: 1, haut: 20, larg: 116, encre: '#15131C' },
  { id: 'abstrait', nom: 'L’Abstrait', desc: 'formes peintes, trait d’or', noms: 'Italiana', t: 42, police: 'Jost', pt: 10, maj: 1, ti: 'nous nous marions', lieu: ['couleur', 110, 74, 13], affiche: 1, bas: 92, haut: 18, larg: 112, encre: '#1C2B45' },
  { id: 'surreel', nom: 'Le Surréaliste', desc: 'un rêve peint à l’huile', noms: 'Cormorant Garamond', t: 38, it: 1, police: 'Cormorant Garamond', pt: 14, gras: 1, ti: 'vous attendent dans leur rêve', apres: 1, et: 1, lieu: ['tableau', 104, 72, 14], affiche: 1, haut: 55, larg: 70, dx: -3, encre: '#22304A' },
  { id: 'street', nom: 'Le Street art', desc: 'pochoir et bombe de peinture', noms: 'Permanent Marker', t: 38, police: 'Jost', pt: 11, gras: 1, maj: 1, ti: 'on se dit oui', lieu: ['pochoir', 132, 90, 12], affiche: 1, haut: 20, larg: 96, encre: '#17171A' },
];
// Un modèle retiré le 27/12 et déjà choisi par un couple devient le plus proche.
const ANCIENS = { tableau: 'surreel', carnet: 'lavis', estampe: 'jouy' };
export const trouver = id => MODELES.find(m => m.id === (ANCIENS[id] || id)) || MODELES[0];

let FICHES;
export const fiches = () => FICHES ||= fetch(R + 'lieux.json?v=2').then(r => r.json());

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

const svg = d => `<svg class="aplat" viewBox="0 0 154 216">${d}</svg>`, pol = (x, y, r, a) => [x + r * Math.cos(a), y + r * Math.sin(a)].map(v => v.toFixed(2)).join(' ');
// Art déco : cadre à gradins, soleil de rayons derrière l'arche où se tient le lieu
function deco(dos) {
  const cadre = (m, g) => { const a = m, b = m + g, c = m + 2 * g, R = 154 - m, S = R - g, T = R - 2 * g, B = 216 - m, C = B - g, D = B - 2 * g; return `M${c} ${a}H${T}V${b}H${S}V${c}H${R}V${D}H${S}V${C}H${T}V${B}H${c}V${C}H${b}V${D}H${a}V${c}H${b}V${b}H${c}Z`; };
  const soleil = (x, y, r0, n, lo, co, a0 = Math.PI, a1 = 2 * Math.PI) => { let d = ''; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; d += `M${pol(x, y, r0, a)}L${pol(x, y, i % 2 ? co : lo, a)}`; } return d; };
  let h = `<path d="${cadre(8, 4)}" stroke-width=".7"/><path d="${cadre(10, 4)}" stroke-width=".25"/>`;
  const eventail = (y, s) => `<g transform="translate(77 ${y}) scale(1 ${s})"><path d="${soleil(0, 0, 3, 12, 11, 8)}M-3 0A3 3 0 0 1 3 0M-12.5 0A12.5 12.5 0 0 1 12.5 0" stroke-width=".35"/></g>`;
  if (dos) return svg(`<g fill="none" stroke="${OR}">${h}${eventail(25, 1)}${eventail(191, -1)}</g>`);
  const x = 77, y = 180, r = 52;
  return svg(`<g fill="none" stroke="${OR}">${h}<path d="${soleil(x, y, r + 3.4, 44, r + 15, r + 9)}" stroke-width=".4"/><path d="M${x - r} 198V${y}A${r} ${r} 0 0 1 ${x + r} ${y}V198Z" fill="#F7F0E0" stroke-width=".9"/><path d="M${x - r - 2.2} 198V${y}A${r + 2.2} ${r + 2.2} 0 0 1 ${x + r + 2.2} ${y}V198" stroke-width=".3"/></g>`);
}
// Pop art : rayons et trame de points ; au dos, une grande bulle blanche
const POPS = [['#FFD426', '#FFE36B', '#F0436B'], ['#6FD3EA', '#9BE3F2', '#F0436B'], ['#FFD426', '#FFE36B', '#22A7C9'], ['#FFB1CC', '#FFCBDD', '#22A7C9'], ['#FFD426', '#FFE36B', '#F0436B'], ['#FFD426', '#FFE36B', '#8A4FC7']];
function popart(p, dos) {
  const [f, c, t] = POPS[p], x = 77, y = 165; let ray = '', pt = '';
  for (let i = 0; i < 18; i++) ray += `M${x} ${y}L${pol(x, y, 260, i * Math.PI / 9)}L${pol(x, y, 260, (i + .5) * Math.PI / 9)}Z`;
  for (let j = 0; j < 62; j++) for (let i = 0; i < 44; i++) { const X = i * 3.6 + (j % 2 ? 1.8 : 0), Y = j * 3.6, d = Math.max(0, 1 - Math.hypot(X, Y) / 62, 1 - Math.hypot(154 - X, 216 - Y) / 96, 1 - Math.hypot(X, 216 - Y) / 50); if (d > .06) { const r = Math.min(1.75, d * 2.7).toFixed(2); pt += `M${(X - r).toFixed(2)} ${Y.toFixed(2)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`; } }
  return svg(`<rect width="154" height="216" fill="${f}"/><path d="${ray}" fill="${c}"/><path d="${pt}" fill="${t}"/>${dos ? '<rect x="18" y="18.500" width="124" height="184" fill="#15131C"/><rect x="14.500" y="15" width="124" height="184" fill="#FFFDF8" stroke="#15131C" stroke-width="1.300"/>' : ''}`);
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
    h = lavis + bas + (dos ? '' : `<div class="arc"></div><div class="portrait">${image(src, `width:100%;height:100%;object-fit:cover;object-position:${o.photoPos || '50% 30%'}`)}</div>${image(`${R}fonds/bouquet2.webp`, 'right:12mm;top:5mm;width:74mm')}${image(`${R}fonds/bouquet1.webp`, 'left:13mm;top:70mm;width:54mm')}`);
    return { h, encre, limite, couleur };
  }
  h = { lavis: image(`${R}fonds/lavis${p}.webp`, plein + (dos ? ';opacity:.5' : '')), gaufrage: fond('papier'), nuit: fond('nuit'), roses: fond('roses'), arche: fond('arche'), couronne: fond('or'), deco: deco(dos), pop: popart(p, dos), abstrait: fond(dos ? 'abstrait-dos' : 'abstrait'), surreel: image(`${R}fonds/surreel.webp`, plein + (dos ? ';opacity:.38' : '')), street: fond('mur') + (dos ? svg('<rect x="17" y="18" width="121" height="181" fill="#000" opacity=".22"/><rect x="16" y="17" width="121" height="181" fill="#FBFAF6"/>') : '') }[m.id] || '';
  if (m.id === 'couronne') couleur = P.profond;
  if (m.id === 'deco') couleur = '#12171C';
  if (m.id === 'fil') { // un seul fil court d'un bord à l'autre : il porte le lieu et les mariés ; au dos, les alliances
    const n = `${R}fonds/fil-${dos ? 'alliances' : 'couple'}.webp`, w = dos ? 84 : 108, x = dos ? 14 : 52, sol = dos ? 203 : 194, y = sol - w * (dos ? SOL_ALLIANCES : SOL_COUPLE), pose = (e, i, dx, o) => image(i, `left:${x + dx}mm;top:${y + dx * 1.2}mm;width:${w}mm;opacity:${o}`) + svg(`<path d="M0 ${sol + (dos ? -.2 : .04) + dx * 1.2}H${x + dx + .3}M${x + w + dx - .3} ${sol + (dos ? .2 : -.08) + dx * 1.2}H154" stroke="${e}" stroke-width=".48" opacity="${o}"/>`);
    h += pose('#8A8580', await encrer(n, '#8A8580', petit), .8, .3) + pose(encre, await encrer(n, encre, petit), 0, 1);
  }
  if (m.lieu && !(dos && (m.cadre || m.affiche || m.id === 'fil'))) {
    const [n, wm, hm, bas, dx = 0] = m.lieu, w = Math.min(wm, hm / f.r), H = w * f.r, b = dos ? 46 - H : bas, st = `left:${(LAT - w) / 2 + dx}mm;bottom:${b}mm;width:${w}mm`;
    if (m.id === 'abstrait') { const W = w * 1.032; h += image(await L('contour', '#FBF7EC'), `left:${(LAT - W) / 2 + dx}mm;bottom:${b - w * .016}mm;width:${W}mm`); } // papier découpé
    h += image(await L(n, n === 'trait' || n === 'gravure' || n === 'pochoir' ? encre : ''), st);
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
  const d = await decor(m, o, true), etroit = m.cadre || m.id === 'jouy' || m.id === 'surreel', pr = (o.programme || []).slice(0, PROGRAMME_MAX), police = m.maj && m.police === 'Cinzel' ? 'Cormorant Garamond' : m.police, pt = m.maj ? (m.police === 'Cinzel' ? 14.5 : m.police === 'Jost' ? 11 : 11.8) : m.pt;
  const zone = m.id === 'jouy' ? [48, 48, 41, 40] : m.id === 'couronne' ? [36, 36, 36, 34] : m.id === 'roses' ? [46, 28, 53, 34] : m.id === 'arche' ? [45, 45, 66, 30] : m.id === 'deco' ? [30, 30, 32, 32] : m.id === 'pop' || m.id === 'street' ? [26, 27, 26, 28] : m.id === 'abstrait' ? [20, 20, 20, 62] : m.id === 'surreel' ? [43, 43, 56, 20] : m.id === 'fil' ? [20, 20, 20, 66] : m.id === 'lavis' || m.id === 'photo' ? [42, 24, 22, 52] : [20, 20, 20, 52];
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
