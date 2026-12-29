// Cartes à imprimer : quinze modèles (le premier est la vue en 3D du lieu, voir scenes.json), composés avec le lieu de la collection du couple (aquarelle, trait, gravure, gaufrage, nuit, pochoir, ombre, papier, gouache, acrylique).
// Une carte = une section .ci de 154 × 216 mm : A5 (148 × 210) et 3 mm de fond perdu de chaque côté.
// adresses relatives à ce fichier : l'espace du couple et la page publique (cartes-a-imprimer/) s'en servent
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const R = new URL('cartes/', import.meta.url).href, V = '?v=7' /* a changer des qu'une image de cartes/ change : sinon les navigateurs gardent l'ancienne */, LAT = 154, HAUT = 216;
export const POLICES = 'https://fonts.googleapis.com/css2?family=Imperial+Script&family=Mrs+Saint+Delafield&family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500;1,600&family=Cinzel:wght@400;500&family=Great+Vibes&family=Pinyon+Script&family=Cinzel+Decorative:wght@400;700&family=Alex+Brush&family=Marcellus&family=Jost:wght@300;400;600&family=Limelight&family=Josefin+Sans:wght@400;600&family=Sedgwick+Ave+Display&family=Parisienne&family=Cormorant+Upright:wght@500;600&family=Ephesis&family=Italiana&family=Libre+Baskerville:ital@0;1&family=Allura&family=EB+Garamond:ital,wght@0,500;1,500&display=swap';
// Encre, fond profond et ton de la toile de Jouy, accordés à la couleur dominante du lieu
const PALETTES = [
  { encre: '#4F281C', profond: '#4E0B18', toile: '#96463A', sombre: '#5C221A' }, { encre: '#422E1A', profond: '#3A1220', toile: '#35507F', sombre: '#1F3560' }, { encre: '#383618', profond: '#26331F', toile: '#5F6632', sombre: '#383F1A' },
  { encre: '#27382D', profond: '#12322A', toile: '#3B6A50', sombre: '#1B402C' }, { encre: '#1F3449', profond: '#10264A', toile: '#35507F', sombre: '#1F3560' }, { encre: '#402B3D', profond: '#36142F', toile: '#7A4468', sombre: '#4C2242' }];
const ton = h => h < .055 || h > .93 ? 0 : h < .125 ? 1 : h < .2 ? 2 : h < .43 ? 3 : h < .7 ? 4 : 5;
const OR = '#E6C27C';
// fond : papier ou cadre ; lieu : calque, largeur et hauteur maximales, bas et décalage (mm) ; texte : haut minimal, largeur maximale, décalage (mm)
export const MODELES = [
  { id: 'scene', nom: 'Le lieu en 3D', desc: 'la scène de votre invitation', noms: 'Cormorant Garamond', t: 44, police: 'Cormorant Garamond', pt: 15.5, gras: 1, ti: 'mariage', haut: 60, larg: 90, encre: '#2B2621' },
  { id: 'lavis', nom: 'Le Lavis', desc: 'aquarelle, sans cadre', noms: 'Mrs Saint Delafield', t: 60, police: 'Libre Baskerville', pt: 9.8, ti: 'on se dit oui', lieu: ['couleur', 146, 98, 7], haut: 22, larg: 98, dx: 10, serre: .86 },
  { id: 'gaufrage', nom: 'Le Gaufrage', desc: 'blanc sur blanc', noms: 'Cinzel', t: 28, police: 'Marcellus', pt: 10, maj: 1, ti: 'mariage', lieu: ['relief', 146, 98, 8], haut: 26, larg: 116, encre: '#3B3732' },
  { id: 'nuit', nom: 'La Nuit', desc: 'lumières du soir', noms: 'Great Vibes', t: 45, police: 'Marcellus', pt: 10, maj: 1, ti: 'sous les étoiles', lieu: ['nuit', 170, 112, -5], haut: 30, larg: 108, encre: '#FBEBC6', sombre: '#0A1730' },
  { id: 'jouy', nom: 'La Toile de Jouy', desc: 'plus chargée', noms: 'Pinyon Script', t: 34, police: 'Cormorant Garamond', pt: 14.5, gras: 1, ti: 'vous invitent à leur mariage', apres: 1, haut: 74, bas: 142, larg: 76, serre: .9 },
  { id: 'couronne', nom: 'La Couronne', desc: 'royale, or et couleur profonde', noms: 'Cinzel Decorative', t: 25, police: 'Cinzel', pt: 9.2, maj: 1, ti: 'vous invitent à leur mariage', apres: 1, et: 1, lieu: ['trait', 98, 70, 31], cadre: 1, haut: 40, larg: 86, encre: OR, sombre: '#2A0710' },
  { id: 'roses', nom: 'Les Roses', desc: 'cadre fleuri', noms: 'Alex Brush', t: 42, police: 'Cormorant Garamond', pt: 14.5, gras: 1, ti: 'nous nous disons oui', lieu: ['couleur', 78, 50, 28, 9], cadre: 1, haut: 51, larg: 88, dx: 12 },
  { id: 'arche', nom: 'L’Arche', desc: 'fleurs séchées, bohème chic', noms: 'Allura', t: 48, police: 'EB Garamond', pt: 13.5, ti: 'nous nous disons oui', lieu: ['couleur', 80, 50, 30], cadre: 1, haut: 60, larg: 68, encre: '#74351F' },
  { id: 'photo', nom: 'Le Portrait', desc: 'avec votre photo', noms: 'Imperial Script', t: 50, police: 'Cormorant Garamond', pt: 14.5, gras: 1, ti: 'nous nous marions', haut: 119, bas: 170, larg: 118, serre: .82, tasse: 1 },
  { id: 'deco', nom: 'L’Art déco', desc: 'noir et or, années 1920', noms: 'Limelight', t: 33, police: 'Josefin Sans', pt: 10.4, maj: 1, ti: 'vous invitent à leur mariage', apres: 1, et: 1, lieu: ['trait', 90, 58, 20], cadre: 1, haut: 28, bas: 110, larg: 106, encre: OR, sombre: '#12171C' },
  { id: 'abstrait', nom: 'L’Abstrait', desc: 'tout en gouache, trait d’or', noms: 'Italiana', t: 42, police: 'Jost', pt: 10, maj: 1, ti: 'nous nous marions', lieu: ['formes', 108, 66, 14], affiche: 1, haut: 46, larg: 104, dx: 2, encre: '#1C2B45' },
  { id: 'street', nom: 'Le Street art', desc: 'pochoir et voile de bombe', noms: 'Sedgwick Ave Display', t: 44, police: 'Jost', pt: 10, maj: 1, ti: 'on se dit oui', lieu: ['pochoir', 124, 84, 18], affiche: 1, haut: 20, larg: 112, serre: .95, encre: '#2A2D38' },
  { id: 'ombre', nom: 'L’Ombre chinoise', desc: 'théâtre d’ombres', noms: 'Parisienne', t: 42, police: 'EB Garamond', pt: 14, gras: 1, ti: 'vous invitent à leur mariage', apres: 1, lieu: ['ombre', 94, 62, 9, -21], affiche: 1, haut: 40, larg: 80, encre: '#1E120B' },
  { id: 'decoupe', nom: 'Le Papier découpé', desc: 'feuilles ciselées, vraies ombres', noms: 'Cormorant Upright', t: 41, police: 'Cormorant Garamond', pt: 14.5, gras: 1, ti: 'nous nous disons oui', lieu: ['decoupe', 86, 58, 39, -2], affiche: 1, haut: 38, larg: 78, dx: -2 },
  { id: 'acrylique', nom: 'L’Acrylique', desc: 'peinture épaisse, sur toile', noms: 'Ephesis', t: 50, police: 'Marcellus', pt: 10.4, maj: 1, ti: 'nous nous marions', lieu: ['acryl', 126, 86, 18], haut: 20, larg: 112, serre: .9 },
];
// Le lieu en 3D (demande, 29/12) : la photo du lieu à l'arrivée, pancarte vide ; les prénoms, la date et le lieu s'écrivent dessus, avec les polices et les couleurs de la scène.
// Fabriqué par animations-3d/fabrique/cartes (photographier.mjs puis preparer.py) : à refaire quand l'arrivée d'une scène change.
let SCENES;
const scenes = () => SCENES ||= fetch(R + 'scenes.json?v=2').then(r => r.json()).catch(() => ({}));
const sceneDe = async modele => { const S = await scenes(), k = [modele, modele + '-3d'].find(x => S[x]); return k ? { slug: k, ...S[k] } : null; };
// Les modèles proposés pour ce lieu : « Le lieu en 3D » seulement quand la scène existe.
export const modelesPour = async modele => await sceneDe(modele) ? MODELES : MODELES.filter(m => m.id !== 'scene');
const polices = new Map();
function chargerPolices(f) {
  if (f && !polices.has(f)) polices.set(f, new Promise(ok => { const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?' + f; l.onload = l.onerror = ok; document.head.append(l); setTimeout(ok, 4000); }));
  return polices.get(f);
}
// Un modèle retiré et déjà choisi par un couple devient le plus proche.
const ANCIENS = { tableau: 'acrylique', surreel: 'acrylique', carnet: 'lavis', fil: 'lavis', pop: 'abstrait', estampe: 'jouy' };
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
  return svg(`<g fill="none" stroke="${OR}">${h}<path d="${soleil(x, y, r + 3.4, 44, r + 15, r + 9)}" stroke-width=".4"/><path d="M${x - r} 198V${y}A${r} ${r} 0 0 1 ${x + r} ${y}V198Z" stroke-width=".9"/><path d="M${x - r - 2.2} 198V${y}A${r + 2.2} ${r + 2.2} 0 0 1 ${x + r + 2.2} ${y}V198" stroke-width=".3"/></g>`);
}
// Le décor d'une face. Au dos des cartes sans cadre, le lieu descend : seul le haut dépasse. Au dos des cartes à cadre, il s'efface.
async function decor(m, o, dos) {
  const { lieux, collections } = await fiches(), nom = collections[o.modele] || collections[o.modele + '-3d'] || 'champetre', f = lieux[nom], p = ton(f.h), P = PALETTES[p], encre = m.encre || P.encre, petit = o.vignette ? 420 : 0;
  const plein = 'left:0;top:0;width:100%;height:100%', fond = n => image(`${R}fonds/${n}.webp${V}`, plein), L = (n, c) => c ? encrer(`${R}lieux/${nom}/${n}.webp${V}`, c, petit) : `${R}lieux/${nom}/${n}.webp${V}`;
  let h = '', limite = m.bas || HAUT - 20, couleur = '#FFFFFF';
  if (m.id === 'scene') return { h: image(`${R}scenes/${m.slug}-dos.webp${V}`, plein), encre, limite, couleur };   // le dos s'écrit sur la pancarte, sans pavé (demande, 29/12)
  if (m.id === 'jouy') {
    const t = P.toile; couleur = '#F6F1E6'; h = image(await encrer(`${R}fonds/jouy.webp${V}`, t, petit), plein);
    const v = await L('gravure', t), w = Math.min(68, 44 / f.r); h += image(v, `left:${40.5 - w / 2}mm;top:${43 - w * f.r / 2}mm;width:${w}mm`) + image(v, `left:${113.5 - w / 2}mm;top:${98 - w * f.r / 2}mm;width:${w}mm`);
    return { h: h + (dos ? '' : `<div class="medaillon" style="outline-color:${t}"></div>`), encre: P.sombre, limite, couleur };
  }
  if (m.id === 'photo') {
    couleur = '#FDFBF6'; const src = o.photo || new URL(`../${o.modele}/couple.jpg`, import.meta.url).href;
    const lavis = image(`${R}fonds/lavis${p}.webp${V}`, plein + `;opacity:${dos ? .5 : .85}`), bas = image(await L('couleur'), `left:9mm;bottom:${46 - 136 * f.r}mm;width:136mm`);
    h = lavis + bas + (dos ? '' : `<div class="arc"></div><div class="portrait">${image(src, `width:100%;height:100%;object-fit:cover;object-position:${o.photoPos || '50% 30%'}`)}</div>${image(`${R}fonds/bouquet2.webp${V}`, 'right:12mm;top:5mm;width:74mm')}${image(`${R}fonds/bouquet1.webp${V}`, 'left:13mm;top:70mm;width:54mm')}`);
    return { h, encre, limite, couleur };
  }
  h = { lavis: image(`${R}fonds/lavis${p}.webp${V}`, plein + (dos ? ';opacity:.5' : '')), gaufrage: fond('papier'), nuit: fond('nuit'), roses: fond('roses'), arche: fond('arche'), couronne: fond('or'), deco: deco(dos), abstrait: fond('abstrait'), street: image(`${R}fonds/mur.webp${V}`, plein + (dos ? ';opacity:.7' : '')), ombre: fond('ombre'), decoupe: fond('decoupe'), acrylique: fond('acryl') }[m.id] || '';
  if (m.id === 'couronne') couleur = P.profond;
  if (m.id === 'deco') couleur = '#12171C';
  if (m.lieu && !(dos && (m.cadre || m.affiche))) {
    const [n, wm, hm, bas, dx = 0] = m.lieu, w = Math.min(wm, hm / f.r), H = w * f.r, b = dos ? 46 - H : bas, st = `left:${(LAT - w) / 2 + dx}mm;bottom:${b}mm;width:${w}mm`;
    h += image(await L(n, n === 'trait' || n === 'gravure' || n === 'pochoir' || n === 'ombre' ? encre : ''), st);
    if (m.id === 'couronne' || m.id === 'deco') h += image(await L(n, encre), st).repeat(2);
    if (m.id === 'ombre') h += image(await L(n, encre), st) + image(await encrer(`${R}fonds/couple-ombre.webp${V}`, encre, petit), 'right:12mm;bottom:9mm;height:44mm') + svg(`<path d="M0 216V207Q40 204 80 206T154 205V216Z" fill="${encre}"/>`);
    limite = HAUT - b - H;
  }
  return { h, encre, limite, couleur };
}

// Le fond est un dessin, pas une couleur de page : à l'impression, une couleur de page s'arrête parfois avant le bord.
const aplat = c => `<svg class="aplat" viewBox="0 0 154 216" preserveAspectRatio="none"><rect width="154" height="216" fill="${c}"/></svg>`;
const PROGRAMME_MAX = 6;
const styleTexte = (m, encre) => `color:${encre};--n:'${m.noms}';--t:${m.t}pt;--s:${m.serre || 1};font-family:'${m.police}',Georgia,serif;font-size:${m.pt}pt;${m.maj ? 'text-transform:uppercase;letter-spacing:.11em;' : 'letter-spacing:.03em;'}${m.gras ? 'font-weight:600;' : ''}`;

export async function recto(m, o) {
  if (m.id === 'scene') {
    const S = await sceneDe(o.modele); if (!S) return recto(trouver('lavis'), o);
    await chargerPolices(S.f); const seul = !o.b, textes = { ti: o.phrase || m.ti, a: o.a, et: seul ? '' : '&', b: o.b, date: o.date, lieu: o.lieu, ville: o.ville };
    const ligne = ([k, x]) => textes[k] ? `<p class="sc sc-${k}" style="left:${(S.x - S.l / 2).toFixed(2)}mm;width:${S.l}mm;top:${k === 'a' && seul && S.L.et ? S.L.et.y : x.y}mm;--t:${(k === 'date' ? x.t * .74 : x.t).toFixed(2)}mm;font-family:${esc(x.p)};font-weight:${x.w};${x.i ? 'font-style:italic;' : ''}letter-spacing:${x.e}em;${x.m ? 'text-transform:uppercase;' : ''}color:${x.c}"><bdi>${esc(textes[k])}</bdi></p>` : '';
    return `<section class="ci ci-scene">${aplat('#FFFFFF')}${image(`${R}scenes/${S.slug}.webp${V}`, 'left:0;top:0;width:100%;height:100%')}${Object.entries(S.L).map(ligne).join('')}</section>`;
  }
  const d = await decor(m, o, false), ti = `<p class="ti">${esc(o.phrase || m.ti)}</p>`;
  const noms = `<p class="nm${m.it ? ' it' : ''}${m.tasse ? ' tasse' : ''}">${esc(o.a)}${o.b ? `<i>${m.et ? 'et' : '&amp;'}</i>${esc(o.b)}` : ''}</p>`;
  return `<section class="ci ci-${m.id}">${aplat(d.couleur)}${d.h}<div class="bl" data-haut="${m.haut}" data-bas="${m.bas || d.limite - 3}" data-larg="${m.larg}" style="left:${(LAT - m.larg) / 2 + (m.dx || 0)}mm;width:${m.larg}mm;${styleTexte(m, d.encre)}">${m.apres ? noms + ti : ti + noms}<p class="da">${esc(o.date)}</p><p class="li">${esc(o.lieu)}${o.ville ? `<br>${esc(o.ville)}` : ''}</p></div></section>`;
}

// invite (facultatif) : { nom, mot, lien } ; la carte porte alors son nom, un mot pour lui et son lien personnel.
export async function verso(m, o, invite) {
  if (m.id === 'scene') { const S = await sceneDe(o.modele); if (!S) return verso(trouver('lavis'), o, invite); await chargerPolices(S.f); m = { ...m, noms: S.L.a.p.split(',')[0].replace(/["']/g, '').trim(), police: S.L.lieu.p.split(',')[0].replace(/["']/g, '').trim(), pt: S.D.p || 13.5, t: S.D.p ? 28 : 44, gras: 0, slug: S.slug, D: S.D, encre: S.D.c, sombre: S.D.s ? '#' + [1, 3, 5].map(i => Math.round(parseInt(S.D.f.slice(i, i + 2), 16) * .45).toString(16).padStart(2, '0')).join('') : '' }; }
  const d = await decor(m, o, true), etroit = m.cadre || m.D?.o || m.id === 'jouy' || ['ombre', 'decoupe'].includes(m.id), pr = (o.programme || []).slice(0, PROGRAMME_MAX), police = m.maj && m.police === 'Cinzel' ? 'Cormorant Garamond' : m.police, pt = m.maj ? (m.police === 'Cinzel' ? 14.5 : m.police === 'Jost' ? 11 : 11.8) : m.pt;
  const zone = m.id === 'jouy' ? [48, 48, 41, 40] : m.id === 'couronne' ? [36, 36, 36, 34] : m.id === 'roses' ? [46, 28, 53, 34] : m.id === 'arche' ? [45, 45, 66, 30] : m.id === 'deco' ? [30, 30, 32, 32] : m.id === 'street' ? [22, 22, 22, 26] : m.id === 'abstrait' ? [52, 18, 38, 62] : m.id === 'ombre' ? [38, 38, 44, 26] : m.id === 'decoupe' ? [38, 42, 36, 48] : m.id === 'acrylique' ? [20, 20, 20, 72] : m.id === 'scene' ? m.D.z : m.id === 'lavis' || m.id === 'photo' ? [42, 24, 22, 52] : [20, 20, 20, 52];
  const mot = invite?.mot ? `<p class="mt">${esc(invite.mot)}</p>` : '', nom = invite ? `<p class="pour">${esc(invite.nom)}</p>` : '';
  const programme = pr.length ? `<div class="pg"><p class="gt">${esc(o.tProgramme || 'Le programme')}</p>${pr.map(x => `<p class="et"><b>${esc(x.h)}</b>${esc(x.t)}</p>`).join('')}</div>` : '';
  return `<section class="ci vv ci-${m.id}${etroit ? ' etroit' : ''}${m.D?.p ? ' coquille' : ''}">${aplat(d.couleur)}${d.h}${m.id === 'jouy' ? `<div class="medaillon grand" style="outline-color:${d.encre}"></div>` : ''}<div class="zone" style="left:${zone[0]}mm;right:${zone[1]}mm;top:${zone[2]}mm;bottom:${zone[3]}mm;color:${d.encre};--n:'${m.noms}';--k:${Math.min(m.t * .6, 28)}pt;font-family:'${police}',Georgia,serif;font-size:${pt}pt;${m.gras || m.police === 'Cinzel' ? 'font-weight:600;' : ''}${m.it ? '--i:italic' : ''}">${mot}${programme}
    <div class="rp"><div class="rt">${nom || `<p class="gt">${esc(o.tReponse || 'Votre réponse')}</p>`}<p>${esc(o.reponse || 'Votre invitation s’ouvre ici')}</p></div><div class="qq">${m.sombre ? codeQR(invite?.lien || o.lien, m.sombre, m.D ? m.D.c : OR) : codeQR(invite?.lien || o.lien, d.encre)}</div></div></div></section>`;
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
      // Dans un médaillon ovale, chaque ligne reste à l'intérieur de la courbe
      const ovale = s.querySelector('.medaillon');
      if (ovale) {
        const o = ovale.getBoundingClientRect(), rx = o.width / 2 - 5 * k, ry = o.height / 2 - 4 * k, cx = o.left + o.width / 2, cy = o.top + o.height / 2;
        const dehors = () => [...b.querySelectorAll('p')].some(p => { const r = document.createRange(); r.selectNodeContents(p); return [...r.getClientRects()].some(q => q.width && [q.left, q.right].some(x => ((x - cx) / rx) ** 2 + ((q.top + q.height / 2 - cy) / ry) ** 2 > 1)); });
        for (let i = 0, f = parseFloat(b.style.fontSize); i < 10 && dehors(); i++) { t *= .96; f *= .965; b.style.setProperty('--t', t + 'pt'); b.style.fontSize = f + 'pt'; b.style.top = haut + (place - H()) * .46 + 'mm'; }
      }
    }
    // Le lieu en 3D : chaque ligne garde la taille de la pancarte, ou se réduit pour y tenir
    for (const p of s.querySelectorAll('.sc')) { const x = p.firstElementChild; let t = parseFloat(p.style.getPropertyValue('--t')); while (t > 1.8 && x.offsetWidth > p.clientWidth) { t *= .96; p.style.setProperty('--t', t + 'mm'); } }
    const v = s.querySelector('.zone');
    if (v) {
      const serrer = mini => { let z = 1; v.style.setProperty('--z', 1); while (z > mini && v.scrollHeight > v.clientHeight + 1) { z *= .96; v.style.setProperty('--z', z); } return z; };
      if (serrer(.55) < .85) { v.classList.add('serree'); serrer(.55); }   // programme chargé : l'heure et le moment sur la même ligne
    }
  }
}
