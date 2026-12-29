// Sols sans répétition visible (demande de Parnel, 29/12) : une même image de 2 à 4 mètres couvrait tout le sol, et le carré se voyait.
// Sable, terre, herbe, gravier : chaque endroit mélange deux morceaux de l'image, décalés au hasard (méthode d'Inigo Quilez). Dalles et parquets : l'alignement est gardé.
// Partout : de grandes nuances irrégulières, plus larges que le motif. Deux lectures d'image au lieu d'une : sans effet sensible sur téléphone.
const GLSL = `varying vec3 vSolR;
float solH(vec2 p) { p = fract(p * vec2(.1031, .1130)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x * 7.13); }
float solN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(solH(i), solH(i + vec2(1, 0)), f.x), mix(solH(i + vec2(0, 1)), solH(i + vec2(1, 1)), f.x), f.y); }
vec4 solT(sampler2D s, vec2 x) { vec2 dx = dFdx(x), dy = dFdy(x); float l = (solN(x * .37 + 40.0) * .7 + solN(x * .93 + 11.0) * .3) * 8.0, a = floor(l), f = fract(l);
  vec4 A = textureGrad(s, x + sin(vec2(3, 7) * a), dx, dy), B = textureGrad(s, x + sin(vec2(3, 7) * (a + 1.0)), dx, dy); return mix(A, B, smoothstep(.2, .8, f - .1 * dot(A - B, vec4(1, 1, 1, 0)))); }
`;
// Un motif aligné (dalles, briques, lames) garde des lignes droites : la moyenne de ses rangées ou de ses colonnes varie, celle d'un sable ou d'une herbe non.
export function aligne(image) {
  try {
    const n = 128, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(image, 0, 0, n, n);
    const d = x.getImageData(0, 0, n, n).data, L = new Float32Array(n), C = new Float32Array(n); let m = 0, v = 0; const g = i => (d[i * 4] + d[i * 4 + 1] * 2 + d[i * 4 + 2]) / 4;
    for (let i = 0; i < n * n; i++) { const e = g(i); m += e / (n * n); L[i / n | 0] += e / n; C[i % n] += e / n; }
    for (let i = 0; i < n * n; i++) v += (g(i) - m) ** 2 / (n * n);
    const e = T => T.reduce((s, y) => s + (y - m) ** 2 / n, 0), lignes = Math.max(e(L), e(C)) / Math.max(v, .5);
    // Chevrons, damiers, briques : l'image décalée se superpose à elle-même ; un sable ou une herbe, jamais.
    const q = 48, P = new Float32Array(q * q); for (let i = 0; i < q * q; i++) { const X = (i % q) * n / q | 0, Y = (i / q | 0) * n / q | 0; P[i] = (g(Y * n + X) + g(Y * n + (X + 1) % n) + g(((Y + 1) % n) * n + X) + g(((Y + 1) % n) * n + (X + 1) % n)) / 4 - m; }
    let v2 = 0, motif = 0; for (const y of P) v2 += y * y; for (let b = 0; b <= q / 2; b++) for (let a = 0; a < q; a++) { if (Math.hypot(Math.min(a, q - a), b) < 5) continue; let s = 0; for (let y = 0; y < q; y++) for (let x2 = 0; x2 < q; x2++) s += P[y * q + x2] * P[((y + b) % q) * q + (x2 + a) % q]; motif = Math.max(motif, Math.abs(s) / Math.max(v2, 1)); }
    aligne.dernier = [lignes, motif]; return Math.max(lignes, motif > .2 ? 1 : 0);
  } catch { return 1; }
}
export function sansRepetition(scene, seuil = .1) {
  const faits = new Map(), releve = [], mesures = new Map(); scene.updateMatrixWorld(true);
  scene.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || Array.isArray(o.material) || !o.material.isMeshStandardMaterial || faits.has(o.material)) return;
    const m = o.material, t = m.map; if (o.name !== 'sable' && !(t && t.wrapS === 1000)) return;
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld), X = b.max.x - b.min.x, Y = b.max.y - b.min.y, Z = b.max.z - b.min.z;
    if (X * Z < 40 || Y > Math.min(X, Z) * .2 || b.min.y > 2.5) return;
    let fois = 0; const u = o.geometry.attributes.uv; if (t && u) { let a = 1e9, c = -1e9, d = 1e9, e = -1e9; for (let i = 0; i < u.count; i++) { const p = u.getX(i), q = u.getY(i); a = Math.min(a, p); c = Math.max(c, p); d = Math.min(d, q); e = Math.max(e, q); } fois = Math.max((c - a) * t.repeat.x, (e - d) * t.repeat.y); }
    if (o.name !== 'sable' && fois < 3) return;
    const k = t?.image ? (mesures.has(t.image) ? mesures.get(t.image) : mesures.set(t.image, aligne(t.image)).get(t.image)) : 0, libre = k < seuil; faits.set(m, 1); releve.push([o.name || '-', X.toFixed(0) + 'x' + Z.toFixed(0), fois.toFixed(0), (t?.image ? (aligne.dernier || []).map(x => x.toFixed(2)).join('/') : '-'), libre ? 'libre' : 'aligné', (t?.image?.currentSrc || t?.image?.src || t?.name || '').split('/').pop().slice(0, 40)].join(' '));
    const avant = m.onBeforeCompile, cle = Object.hasOwn(m, 'customProgramCacheKey') ? m.customProgramCacheKey.bind(m) : () => avant.toString();   // même recette, même programme graphique
    m.customProgramCacheKey = () => 'sol' + (libre ? 1 : 0) + cle();
    m.onBeforeCompile = (sh, r) => { avant.call(m, sh, r);
      sh.vertexShader = 'varying vec3 vSolR;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n  vSolR = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      let f = sh.fragmentShader; const deja = f.includes('vSolM');
      if (libre) f = f.replace('#include <map_fragment>', '#ifdef USE_MAP\n  diffuseColor *= solT(map, vMapUv);\n#endif').replace('#include <normal_fragment_maps>', '#ifdef USE_NORMALMAP_TANGENTSPACE\n  { vec3 mapN = solT(normalMap, vNormalMapUv).xyz * 2.0 - 1.0; mapN.xy *= normalScale; normal = normalize(tbn * mapN); }\n#else\n  #include <normal_fragment_maps>\n#endif').replace(/texture2D\(rzD, q\)/g, 'solT(rzD, q)');
      const nuance = `\n  { vec2 q = vSolR.xz + 300.0; float g = solN(q * .13) * .5 + solN(q * .37 + 9.0) * .3 + solN(q * .041 + 5.0) * .2; diffuseColor.rgb *= mix(vec3(1.0), mix(vec3(.80, .80, .84), vec3(1.14, 1.12, 1.07), smoothstep(.22, .78, g)), ${deja ? '.5' : '1.0'}); }`;
      sh.fragmentShader = GLSL + f.replace('#include <color_fragment>', '#include <color_fragment>' + nuance); };
    m.needsUpdate = true;
  });
  return releve;
}
