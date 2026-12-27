// Sites de mariage en 3D : chaque vue de la scène est une image avec sa vraie profondeur. En défilant, on avance dans le lieu ; la souris ou le doigt fait bouger le regard.
(() => {
  const hote = document.querySelector(".s3-fond"); if (!hote) return;
  const VUES = JSON.parse(hote.dataset.vues), cv = hote.querySelector("canvas"), calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const gl = cv.getContext("webgl", { antialias: false, alpha: false, powerPreference: "high-performance" });
  const barre = () => { const n = document.querySelector(".suite-nav"); document.documentElement.style.setProperty("--s3-haut", (n && n.offsetParent !== null ? n.offsetHeight : 0) + "px"); };
  barre(); addEventListener("resize", barre); setTimeout(barre, 2500);
  if (!gl) return;   // sans WebGL : la première image reste en fond
  const VS = "attribute vec2 p; varying vec2 v; void main(){ v = p; gl_Position = vec4(p, 0., 1.); }";
  const FS = `precision highp float; varying vec2 v; uniform sampler2D ima, pro; uniform vec2 cadre, q, regard; uniform vec3 oeil; uniform float voile, T;
  float prof(vec2 u){ return q.x + texture2D(pro, u).r * (q.y - q.x); }
  void main(){
    vec3 r = normalize(vec3(v * cadre, -1.)); float cy = cos(regard.x), sy = sin(regard.x), cx = cos(regard.y), sx = sin(regard.y);
    r = vec3(r.x, cx * r.y - sx * r.z, sx * r.y + cx * r.z); r = vec3(cy * r.x + sy * r.z, r.y, -sy * r.x + cy * r.z);
    vec2 d = r.xy / -r.z; vec2 a = d / T * .5 + .5, b = (oeil.xy - d * oeil.z) / T * .5;   // le long du rayon : u = a + b / distance
    float haut = min(q.y, .92 / max(oeil.z, 1e-3)), pas = (haut - q.x) / 32., e = haut, av = haut, sous = q.x; bool devant = true, trou = false; vec2 u = a + b * q.x;
    // on descend le rayon ; un passage sous la surface compte seulement si la surface est continue à cet endroit (sinon c'est le bord d'un objet : on passe derrière)
    for (int i = 0; i < 33; i++) { bool dessous = prof(a + b * e) >= e;
      if (dessous && devant) { float lo = e, hi = av; for (int j = 0; j < 6; j++) { float m = (lo + hi) * .5; if (prof(a + b * m) >= m) lo = m; else hi = m; } float s = prof(a + b * lo); if (s - lo < .008 + .035 * lo) { u = a + b * lo; break; } }
      if (!dessous) sous = e; devant = !dessous; av = e; e -= pas; if (i == 32) { trou = !devant; u = a + b * (devant ? q.x : sous); } }
    vec3 c = texture2D(ima, clamp(u, .001, .999)).rgb;
    // ce que l'objet du premier plan cachait : on prolonge en douceur le décor voisin, sans jamais reprendre l'objet lui-même
    if (trou) { vec3 s = c * .4; float n = .4, lim = sous + .012 + .12 * sous; for (int i = 1; i < 25; i++) { float k = float(i), g = k * 2.39996; vec2 w = clamp(u + vec2(cos(g), sin(g)) * .0052 * sqrt(k), .001, .999); if (prof(w) < lim) { s += texture2D(ima, w).rgb; n += 1.; } } c = s / n; }
    gl_FragColor = vec4(c, voile); }`;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
  const pg = gl.createProgram(); gl.attachShader(pg, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pg, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pg); if (!gl.getProgramParameter(pg, gl.LINK_STATUS)) return; gl.useProgram(pg);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(pg, 0, "p"); { const l = gl.getAttribLocation(pg, "p"); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0); }
  const U = {}; for (const n of ["ima", "pro", "cadre", "q", "regard", "oeil", "voile", "T"]) U[n] = gl.getUniformLocation(pg, n); const TAN = Math.tan(31 * Math.PI / 180); gl.uniform1i(U.ima, 0); gl.uniform1i(U.pro, 1); gl.uniform1f(U.T, TAN);
  gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  const tex = (im, f) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, f], [gl.TEXTURE_MAG_FILTER, f]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
  const charger = async src => { const i = new Image(); i.src = src; await i.decode(); return i; }, etat = VUES.map(() => null);
  const appeler = k => { if (k < 0 || k >= VUES.length || etat[k]) return; etat[k] = {}; const n = VUES[k][0]; Promise.all([charger(`site3d/${n}.webp`), charger(`site3d/${n}.p.webp`)]).then(([a, b]) => { etat[k] = { a: tex(a, gl.LINEAR), b: tex(b, gl.NEAREST), pret: 1 }; sale = true; }).catch(() => { etat[k] = null; }); };
  let W = 0, H = 0, sale = true, qualite = 1.5, lent = 0; const taille = () => { const d = Math.min(devicePixelRatio || 1, qualite); W = hote.clientWidth; H = hote.clientHeight; cv.width = Math.round(W * d); cv.height = Math.round(H * d); gl.viewport(0, 0, cv.width, cv.height); sale = true; }; taille(); addEventListener("resize", taille);
  // le regard : la souris sur ordinateur, sinon un balancement très lent
  let sx = 0, sy = 0, mx = 0, my = 0, pos = null; if (matchMedia("(hover: hover)").matches) addEventListener("pointermove", e => { sx = e.clientX / innerWidth * 2 - 1; sy = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  const doux = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  // où l'on est : chaque [data-vue] de la page marque l'arrivée dans une vue
  const reperes = () => { const L = [...document.querySelectorAll("[data-vue]")].filter(x => x.offsetParent !== null).map(x => [x.getBoundingClientRect().top + scrollY - innerHeight * .55, +x.dataset.vue]); return L.length ? L : [[0, 0]]; };
  const cible = () => { const y = scrollY, L = reperes(), fin = Math.max(1, document.documentElement.scrollHeight - innerHeight); let i = 0; while (i + 1 < L.length && y >= L[i + 1][0]) i++; const a = i ? L[i][0] : 0, b = i + 1 < L.length ? L[i + 1][0] : fin; return L[i][1] + Math.max(0, Math.min(.9999, (y - a) / Math.max(1, b - a))); };
  const dessiner = (k, u, voile, t) => { const e = etat[k]; if (!e || !e.pret) return false; const [, q0, q1, pres, mil] = VUES[k], a = W / H, c = .87 * TAN, X = a >= 1 ? c : c * a, Y = a >= 1 ? c / a : c, m = Math.min(pres, 6);
    const bx = m * .085 * (mx + (calme ? 0 : .55 * Math.sin(t * .33))), by = m * .04 * (-my + (calme ? 0 : .5 * Math.sin(t * .27 + 1))), z = m * (-.02 + .34 * u);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, e.a); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, e.b); gl.uniform2f(U.cadre, X, Y); gl.uniform2f(U.q, q0, q1); gl.uniform3f(U.oeil, bx, by, z); const f = Math.min(mil, 14); gl.uniform2f(U.regard, bx / f, -by / f); gl.uniform1f(U.voile, voile); gl.drawArrays(gl.TRIANGLES, 0, 3); return true; };
  let av = 0; const boucle = ms => { requestAnimationFrame(boucle); if (document.hidden) return; const dt = Math.min(.1, (ms - av) / 1000), c = cible(); if (pos === null) pos = c; const bouge = Math.abs(c - pos) > .0008 || Math.abs(sx - mx) + Math.abs(sy - my) > .004;
    if (!sale && !bouge && (calme || ms - av < 32)) return; av = ms; const saut = Math.abs(c - pos) > 1.6; pos += (c - pos) * (saut ? 1 : 1 - Math.exp(-dt * 7)); mx += (sx - mx) * (1 - Math.exp(-dt * 3)); my += (sy - my) * (1 - Math.exp(-dt * 3)); sale = false;
    const k = Math.min(VUES.length - 1, Math.floor(pos)), u = pos - k; appeler(k); if (etat[k] && etat[k].pret) { appeler(k + 1); appeler(k - 1); }
    const F = .15, fond = k + 1 < VUES.length ? doux((u - (1 - F)) / F) : 0;
    if (dessiner(k, u, 1, ms / 1000)) { if (fond > 0) dessiner(k + 1, (u - 1) * .8, fond, ms / 1000); if (!hote.classList.contains("s3-pret")) hote.classList.add("s3-pret"); }
    if (bouge) { lent = dt > .045 ? lent + 1 : Math.max(0, lent - 1); if (lent > 24 && qualite > .75) { qualite -= .375; lent = 0; taille(); } } };
  requestAnimationFrame(boucle); window.__s3 = { get pos() { return pos; }, etat };
})();
