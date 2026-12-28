// Motor de los modelos: un lienzo con luz, ejes, 3D sencillo y puntero.
// Cada modelo se define con def(nombre, controles, fabrica, pista, arrastra).
//   controles: [clave, etiqueta, mínimo, máximo, valor inicial, paso, reinicia]
//   fabrica(L, v, p): prepara el estado y devuelve dibuja(dt, t); si lleva .acumula, no se borra el lienzo
const SIM = {}, R = String.raw, PI = Math.PI, TAU = 2 * Math.PI;
const def = (n, c, f, h = '', arrastra = false) => { SIM[n] = { c, f, h, arrastra }; };
const { atan, sin, cos, exp, log, sqrt, abs, min, max, floor, ceil, round, atan2, hypot, tan, sign } = Math;

const lim = (x, a, b) => x < a ? a : x > b ? b : x;
const mez = (a, b, t) => a + (b - a) * t;
const suave = (t, a = 0, b = 1) => { t = lim((t - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const azar = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const gauss = () => sqrt(-2 * log(1 - Math.random())) * cos(TAU * Math.random());
const rango = (n, f = i => i) => Array.from({ length: n }, (_, i) => f(i));
const muestra = (a, b, n, f) => rango(n + 1, i => f(mez(a, b, i / n), i));
const num = (x, d = 2) => x.toFixed(d).replace('-', '−').replace('.', ',');
const rk = (f, y, h) => {
  const s = (a, b, k) => a.map((q, i) => q + b[i] * k);
  const a = f(y), b = f(s(y, a, h / 2)), c = f(s(y, b, h / 2)), d = f(s(y, c, h));
  return y.map((q, i) => q + h / 6 * (a[i] + 2 * b[i] + 2 * c[i] + d[i]));
};
const _hex = {};
const rgb = h => _hex[h] || (_hex[h] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)));
const al = (h, a) => { const c = rgb(h); return `rgba(${c[0]},${c[1]},${c[2]},${a})`; };
const css = c => `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})`;
const mixc = (a, b, t) => { a = typeof a === 'string' ? rgb(a) : a; b = typeof b === 'string' ? rgb(b) : b; return a.map((x, i) => x + (b[i] - x) * t); };
const iris = (t, l = 67, a = 1) => `hsla(${262 - 245 * lim(t, 0, 1)}, 88%, ${l}%, ${a})`;
// resuelve A x = b por eliminación de Gauss
const resuelve = (A, b) => {
  const n = b.length, M = A.map((f, i) => [...f, b[i]]);
  for (let i = 0; i < n; i++) {
    let p = i; for (let k = i + 1; k < n; k++) if (abs(M[k][i]) > abs(M[p][i])) p = k;
    [M[i], M[p]] = [M[p], M[i]];
    for (let k = i + 1; k < n; k++) { const f = M[k][i] / M[i][i]; for (let j = i; j <= n; j++) M[k][j] -= f * M[i][j]; }
  }
  const x = Array(n);
  for (let i = n - 1; i >= 0; i--) { let s = M[i][n]; for (let j = i + 1; j < n; j++) s -= M[i][j] * x[j]; x[i] = s / M[i][i]; }
  return x;
};

const LETRA = k => `500 ${(k * 1.12).toFixed(2)}px "Source Sans 3", "Alegreya Sans", "Gill Sans", system-ui, sans-serif`;   // las cifras, de Source: la de Alegreya dibuja el cero como una o
class Lienzo {
  constructor(cv, pal) {
    this.cv = cv; this.g = cv.getContext('2d'); Object.assign(this, pal);     // A, B, C: acentos; T: tinta; N: fondo
    this.m = { x: 0, y: 0, on: false, clic: false, dentro: false, dx: 0, dy: 0 };
    this.az = 0.7; this.el = 0.42; this.mide();
  }
  mide() {
    const d = min(window.devicePixelRatio || 1, 2), r = this.cv.getBoundingClientRect();
    this.W = max(r.width, 40); this.H = max(r.height, 40); this.d = d;
    this.cv.width = round(this.W * d); this.cv.height = round(this.H * d);
    this.g.setTransform(d, 0, 0, d, 0, 0); this.g.lineCap = this.g.lineJoin = 'round';
    this.s = min(this.W, this.H); this.cx = this.W / 2; this.cy = this.H / 2; this.chico = this.W < 460;
  }
  fondo(a = 1) { const g = this.g; g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.fillStyle = a === 1 ? this.N : al(this.N, a); g.fillRect(0, 0, this.W, this.H); }
  suma(f) { const g = this.g; g.globalCompositeOperation = 'lighter'; f(); g.globalCompositeOperation = 'source-over'; }
  ruta(p, cerr) {
    const g = this.g; g.beginPath(); let sube = true;
    for (let i = 0; i < p.length; i++) { const x = p[i][0], y = p[i][1]; if (!isFinite(x) || !isFinite(y)) { sube = true; continue; } if (sube) g.moveTo(x, y); else g.lineTo(x, y); sube = false; }
    if (cerr) g.closePath();
  }
  l(p, c = this.A, w = 2, cerr = false, raya) { const g = this.g; this.ruta(p, cerr); g.strokeStyle = c; g.lineWidth = w; if (raya) g.setLineDash(raya); g.stroke(); if (raya) g.setLineDash([]); }
  luz(p, c = this.A, w = 2, cerr = false) {                                    // trazo con halo
    const g = this.g; this.ruta(p, cerr); g.strokeStyle = c;
    g.globalAlpha = 0.13; g.lineWidth = w * 5; g.stroke(); g.globalAlpha = 0.25; g.lineWidth = w * 2.6; g.stroke(); g.globalAlpha = 1; g.lineWidth = w; g.stroke();
  }
  rell(p, c) { this.ruta(p, true); this.g.fillStyle = c; this.g.fill(); }
  p(x, y, r = 4, c = this.A, halo = 0) {
    const g = this.g; g.fillStyle = c;
    if (halo) { g.globalAlpha = 0.12; g.beginPath(); g.arc(x, y, r * halo, 0, TAU); g.fill(); g.globalAlpha = 0.22; g.beginPath(); g.arc(x, y, r * (1 + halo) / 2, 0, TAU); g.fill(); g.globalAlpha = 1; }
    g.beginPath(); g.arc(x, y, max(r, 0.1), 0, TAU); g.fill();
  }
  bola(x, y, r, c = this.A) { r = max(r, 0.1);                                                  // esfera con luz arriba a la izquierda
    const g = this.g, q = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.08, x, y, r);
    q.addColorStop(0, css(mixc(c, '#ffffff', 0.72))); q.addColorStop(0.45, c); q.addColorStop(1, css(mixc(c, this.N, 0.62)));
    g.fillStyle = q; g.beginPath(); g.arc(x, y, max(r, 0.1), 0, TAU); g.fill();
  }
  aro(x, y, r, c = this.A, w = 2, a = 0, b = TAU) { const g = this.g; g.beginPath(); g.arc(x, y, max(r, 0.1), a, b); g.strokeStyle = c; g.lineWidth = w; g.stroke(); }
  elip(x, y, rx, ry, c, w = 2, rell) { const g = this.g; g.beginPath(); g.ellipse(x, y, max(rx, .1), max(ry, .1), 0, 0, TAU); if (rell) { g.fillStyle = rell; g.fill(); } if (c) { g.strokeStyle = c; g.lineWidth = w; g.stroke(); } }
  rec(x, y, w, h, c, r = 0, borde, bw = 2) { const g = this.g; g.beginPath(); if (r) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); if (c) { g.fillStyle = c; g.fill(); } if (borde) { g.strokeStyle = borde; g.lineWidth = bw; g.stroke(); } }
  f(x0, y0, x1, y1, c = this.B, w = 2.5) {                                     // flecha
    const L = hypot(x1 - x0, y1 - y0); if (L < 1.5) return; const g = this.g, a = atan2(y1 - y0, x1 - x0), h = min(4 + w * 2.4, L * 0.6);
    g.strokeStyle = g.fillStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1 - cos(a) * h * 0.8, y1 - sin(a) * h * 0.8); g.stroke();
    g.beginPath(); g.moveTo(x1, y1); g.lineTo(x1 - h * cos(a - 0.42), y1 - h * sin(a - 0.42)); g.lineTo(x1 - h * cos(a + 0.42), y1 - h * sin(a + 0.42)); g.fill();
  }
  t(s, x, y, c = this.T, k = 14, a = 'center', mat = false, orla = true, placa = false) {                  // rótulo; mat: letra matemática
    const g = this.g; g.font = mat ? `italic 600 ${k * 1.14}px "Source Serif 4", "Alegreya", Georgia, serif` : LETRA(k);
    g.textAlign = a; g.textBaseline = 'middle'; if (placa) { const w = g.measureText(s).width, m = x - (a === 'left' ? 0 : a === 'right' ? w : w / 2); g.fillStyle = al(this.N, 0.82); g.beginPath(); g.roundRect(m - 7, y - k * 0.76, w + 14, k * 1.5, 5); g.fill(); } else if (orla) { g.lineWidth = 4; g.strokeStyle = al(this.N, 0.75); g.strokeText(s, x, y); } g.fillStyle = c; g.fillText(s, x, y);
  }
  caja(a = 0, b = 0, c = 1, d = 1, m = 16) { return [this.W * a + m, this.H * b + m, this.W * (c - a) - 2 * m, this.H * (d - b) - 2 * m]; }
  dos(f = 0.5, m = 16) { return this.W > this.H * 1.12 ? [this.caja(0, 0, f, 1, m), this.caja(f, 0, 1, 1, m)] : [this.caja(0, 0, 1, f, m), this.caja(0, f, 1, 1, m)]; }
  ejes(q, xr, yr, tx = '', ty = '', cero = false, dx = 9) {                            // ejes en la caja q; devuelve las funciones de paso
    const [x, y, w, h] = q, X = u => x + (u - xr[0]) / (xr[1] - xr[0]) * w, Y = u => y + h - (u - yr[0]) / (yr[1] - yr[0]) * h, c = al(this.T, 0.38);
    const y0 = cero && yr[0] < 0 && yr[1] > 0 ? Y(0) : y + h;
    this.l([[x, y], [x, y + h]], c, 1.2); this.l([[x, y0], [x + w, y0]], c, 1.2);
    if (tx) { if (tx.length === 1 && this.W - x - w > 13) this.t(tx, x + w + 8, y0, al(this.T, .8), 14, 'center', true); else this.t(tx, x + w, y0 + (y0 > y + h - 14 ? -12 : 14), al(this.T, .8), 14, 'right', true); } if (ty) this.t(ty, x + dx, y + 8, al(this.T, .8), 14, 'left', true);
    return { X, Y, q };
  }
  fn(E, f, a, b, c = this.A, w = 2.4, n = 180, luz = true) { const P = muestra(a, b, n, x => { const y = E.Y(f(x)); return [E.X(x), y < E.q[1] - 3 * E.q[3] || y > E.q[1] + 4 * E.q[3] ? NaN : y]; }); this.recorta(E.q, () => luz ? this.luz(P, c, w) : this.l(P, c, w)); return P; }
  recorta(q, f) { const g = this.g; g.save(); g.beginPath(); g.rect(q[0] - 2, q[1] - 2, q[2] + 4, q[3] + 4); g.clip(); f(); g.restore(); }
  muelle(x0, y0, x1, y1, n = 10, a = 8, c = al(this.T, 0.8), w = 2) {
    const L = hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / L, uy = (y1 - y0) / L;
    this.l(muestra(0, 1, n * 10, t => { const e = suave(t, 0, .08) * (1 - suave(t, .92, 1)), s = sin(t * n * TAU) * a * e; return [x0 + ux * L * t - uy * s, y0 + uy * L * t + ux * s]; }), c, w);
  }
  mapa(q, w, h, f) {                                                           // imagen de w×h celdas estirada en la caja q; f(i, j) → [r, g, b]
    if (!this.off || this.off.width !== w || this.off.height !== h) { this.off = document.createElement('canvas'); this.off.width = w; this.off.height = h; this.im = this.off.getContext('2d').createImageData(w, h); }
    const D = this.im.data; let k = 0;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = f(i, j); D[k++] = c[0]; D[k++] = c[1]; D[k++] = c[2]; D[k++] = 255; }
    this.off.getContext('2d').putImageData(this.im, 0, 0); this.g.imageSmoothingEnabled = true; this.g.imageSmoothingQuality = 'high'; this.g.drawImage(this.off, q[0], q[1], q[2], q[3]);
  }
  signo(x) { x = lim(x, -1, 1); return x < 0 ? mixc(this.N, this.B, -x) : mixc(this.N, this.C, x); }   // negativo: B; positivo: C
  calor(x) { x = lim(x, 0, 1); return x < .5 ? mixc('#2f5fd0', '#f2d7b0', x * 2) : mixc('#f2d7b0', '#ff4a2e', x * 2 - 1); }
  // ---- 3D: se gira arrastrando
  gira(dt, v = 0.18) { const m = this.m; if (m.on) { this.az -= m.dx * 0.009; this.el = lim(this.el + m.dy * 0.007, -0.25, 1.45); } else this.az += v * dt; }
  v3(x, y, z, k = this.s * 0.3, cy = this.cy, cx = this.cx) {                  // z hacia arriba
    const ca = cos(this.az), sa = sin(this.az), ce = cos(this.el), se = sin(this.el), u = x * ca - y * sa, w = x * sa + y * ca, d = w * ce - z * se, f = 5 / (5 + d * 0.55);
    return [cx + u * k * f, cy - (z * ce + w * se) * k * f, d, f];
  }
  malla(f, xr, yr, n, color, k, cy, borde = 0.1, cx) {                             // superficie z = f(x, y)
    const V = [], Q = [], g = this.g, u = i => mez(xr[0], xr[1], i / n), w = j => mez(yr[0], yr[1], j / n);
    for (let i = 0; i <= n; i++) { V.push([]); for (let j = 0; j <= n; j++) { const z = f(u(i), w(j)); V[i].push([...this.v3(u(i), w(j), z, k, cy, cx), z]); } }
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const a = V[i][j], b = V[i + 1][j], c = V[i + 1][j + 1], d = V[i][j + 1], z = (a[4] + b[4] + c[4] + d[4]) / 4; const nx = (b[4] - a[4]) * n / (xr[1] - xr[0]), ny = (d[4] - a[4]) * n / (yr[1] - yr[0]); Q.push([a[2] + c[2] + b[2] + d[2], a, b, c, d, z, lim(0.72 + (nx * .5 - ny * .35) / sqrt(1 + nx * nx + ny * ny) * .6, .35, 1.25), u(i + .5), w(j + .5)]); }
    Q.sort((a, b) => b[0] - a[0]);
    for (const q of Q) { const c = color(q[5], q[7], q[8]).map(x => min(255, x * q[6])); g.fillStyle = css(c); g.strokeStyle = al(this.T, borde); g.lineWidth = 0.6; g.beginPath(); g.moveTo(q[1][0], q[1][1]); for (let i = 2; i < 5; i++) g.lineTo(q[i][0], q[i][1]); g.closePath(); g.fill(); g.strokeStyle = borde ? al(this.T, borde) : css(c); g.stroke(); }
  }
  f3(a, b, c, w, k, cy) { const p = this.v3(...a, k, cy), q = this.v3(...b, k, cy); this.f(p[0], p[1], q[0], q[1], c, w); return q; }
  // curvas de nivel (marching squares) de F en la caja q
  nivel(q, n, m, F, niveles, c, w = 1.3) {
    const V = rango(n + 1, i => rango(m + 1, j => F(i / n, j / m))), g = this.g, px = i => q[0] + i / n * q[2], py = j => q[1] + j / m * q[3];
    niveles.forEach((z, k) => {
      g.beginPath();
      for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) {
        const a = V[i][j] - z, b = V[i + 1][j] - z, d = V[i + 1][j + 1] - z, e = V[i][j + 1] - z, P = [];
        if (a * b < 0) P.push(px(i + a / (a - b)), py(j)); if (b * d < 0) P.push(px(i + 1), py(j + b / (b - d)));
        if (d * e < 0) P.push(px(i + e / (e - d)), py(j + 1)); if (e * a < 0) P.push(px(i), py(j + a / (a - e)));
        for (let r = 0; r + 3 < P.length; r += 4) { g.moveTo(P[r], P[r + 1]); g.lineTo(P[r + 2], P[r + 3]); }
      }
      g.strokeStyle = typeof c === 'function' ? c(z, k) : c; g.lineWidth = w; g.stroke();
    });
  }
  barra(x, y, w, h, f, c, s, val) {                                            // barra vertical rellena hasta f (0 a 1)
    this.rec(x, y, w, h, al(this.T, .1), 5); const k = lim(f, 0, 1) * h; if (k > 1) this.rec(x, y + h - k, w, k, c, min(5, k / 2)); if (s) this.t(s, x + w / 2, y + h + 14, al(this.T, .9), 13); if (val !== undefined) this.t(val, x + w / 2, y - 12, this.T, 13);
  }
  dato(s, i = 0, c = this.T) { this.g.font = LETRA(14); this.t(s, 16, 20 + 21 * i, c, lim(14 * (this.W - 28) / this.g.measureText(s).width, 11.5, 14), 'left', false, true, true); }            // lectura, arriba a la izquierda
  cola(P, c = this.A, w = 2.2, n = 18) {                                       // estela que se desvanece hacia atrás
    const m = P.length; if (m < 2) return; const g = this.g; g.strokeStyle = c;
    for (let k = 0; k < n; k++) { const a = floor(k * (m - 1) / n), b = floor((k + 1) * (m - 1) / n); if (b <= a) continue; g.globalAlpha = ((k + 1) / n) ** 1.5; g.lineWidth = w * (.45 + .55 * (k + 1) / n); this.ruta(P.slice(a, b + 1)); g.stroke(); }
    g.globalAlpha = 1;
  }
  agarra(P, r = 36) {                                                          // índice del punto que se está arrastrando, o −1
    const m = this.m; if (m.clic) { let d = r; this.cog = -1; P.forEach((q, i) => { const e = hypot(q[0] - m.x, q[1] - m.y); if (e < d) { d = e; this.cog = i; } }); }
    if (!m.on) this.cog = -1; return this.cog ?? -1;
  }
  capa(k, f) {                                                                 // dibujo fijo que se calcula una sola vez
    this.capas ??= {}; if (!this.capas[k]) { const c = document.createElement('canvas'), g = this.g; c.width = this.cv.width; c.height = this.cv.height; this.g = c.getContext('2d'); this.g.setTransform(this.d, 0, 0, this.d, 0, 0); this.g.lineCap = this.g.lineJoin = 'round'; f(); this.g = g; this.capas[k] = c; }
    this.g.drawImage(this.capas[k], 0, 0, this.W, this.H);
  }
  // ---- símbolos de circuito
  cable(P, fase = 0, c = this.A, paso = 26, puntos = true) {
    this.l(P, al(this.T, .55), 2.4); if (!puntos) return; let L = 0; const S = P.slice(1).map((q, i) => { const d = hypot(q[0] - P[i][0], q[1] - P[i][1]); L += d; return d; });
    let o = ((fase % paso) + paso) % paso; for (; o < L; o += paso) { let r = o, i = 0; while (i < S.length - 1 && r > S[i]) r -= S[i++]; const k = r / (S[i] || 1); this.p(mez(P[i][0], P[i + 1][0], k), mez(P[i][1], P[i + 1][1], k), 3.2, c, 2.2); }
  }
  resis(x0, y0, x1, y1, c = this.B, s) {
    const L = hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / L, uy = (y1 - y0) / L, a = min(9, L * .16); this.l([[x0, y0], [x1, y1]], this.N, 7);
    this.l(rango(14, i => { const t = i / 13, k = i === 0 || i === 13 ? 0 : i % 2 ? a : -a; return [x0 + ux * L * t - uy * k, y0 + uy * L * t + ux * k]; }), c, 2.6); if (s) this.t(s, (x0 + x1) / 2 - uy * 26 * (uy ? -1 : 1), (y0 + y1) / 2 - abs(ux) * 24, this.T, 14, 'center', true);
  }
  conden(x, y, vert = true, c = this.B, s) { const a = 15, d = 5; if (vert) { this.l([[x, y - d], [x, y + d]], this.N, 6); this.l([[x - a, y - d], [x + a, y - d]], c, 3); this.l([[x - a, y + d], [x + a, y + d]], c, 3); if (s) this.t(s, x + a + 14, y, this.T, 14, 'center', true); } else { this.l([[x - d, y], [x + d, y]], this.N, 6); this.l([[x - d, y - a], [x - d, y + a]], c, 3); this.l([[x + d, y - a], [x + d, y + a]], c, 3); if (s) this.t(s, x, y - a - 13, this.T, 14, 'center', true); } }
  fuente(x, y, r = 17, c = this.C, s = '~') { this.p(x, y, r, this.N); this.aro(x, y, r, c, 2.4); this.t(s, x, y, c, 17); }
  opamp(x, y, k = 46, c = this.A) { const P = [[x - k * .8, y - k], [x + k, y], [x - k * .8, y + k]]; this.rell(P, css(mixc(this.N, c, .16))); this.l(P, c, 2.4, true); this.t('−', x - k * .55, y - k * .48, this.T, 17); this.t('+', x - k * .55, y + k * .48, this.T, 17); return { men: [x - k * .8, y - k * .48], mas: [x - k * .8, y + k * .48], sal: [x + k, y] }; }
}

const kep = (M, e) => { let E = M + e * sin(M); for (let i = 0; i < 7; i++) E -= (E - e * sin(E) - M) / (1 - e * cos(E)); return E; };   // ecuación de Kepler
const estrellas = (L, n = 70) => { const S = rango(n, () => [azar(), azar(), azar(.3, 1.2), azar(.15, .6)]); return (dy = 0) => S.forEach(s => L.p(s[0] * L.W, ((s[1] + dy * s[2]) % 1 + 1) % 1 * L.H, s[2], al(L.T, s[3]))); };
const guarda = (P, q, n) => { P.push(q); if (P.length > n) P.splice(0, P.length - n); };
const agm = (a, b) => { for (let i = 0; i < 9; i++) [a, b] = [(a + b) / 2, sqrt(a * b)]; return a; };
const cbrt = Math.cbrt, css2 = c => '#' + c.map(x => (x | 0).toString(16).padStart(2, '0')).join(''), mezc2 = (a, b, t) => css2(mixc(a, b, t));   // colores en hexadecimal
// superficie de revolución: P = [[radio, z], …]; caras ordenadas por profundidad
const revol = (L, P, n, color, k, cy, cx, borde = .14) => {
  const g = L.g, V = P.map(([r, z]) => rango(n + 1, j => L.v3(r * cos(j / n * TAU), r * sin(j / n * TAU), z, k, cy, cx))), Q = [];
  for (let i = 0; i + 1 < P.length; i++) for (let j = 0; j < n; j++) { const a = V[i][j], b = V[i + 1][j], c = V[i + 1][j + 1], d = V[i][j + 1]; Q.push([a[2] + b[2] + c[2] + d[2], a, b, c, d, i, .62 + .38 * cos((j + .5) / n * TAU + L.az + 2.2)]); }
  Q.sort((a, b) => b[0] - a[0]); for (const q of Q) { L.ruta([q[1], q[2], q[3], q[4]], true); g.fillStyle = color(q[5] / (P.length - 1), q[6]); g.fill(); if (borde) { g.strokeStyle = al(L.T, borde); g.lineWidth = .7; g.stroke(); } }
};
// función compleja pintada con colores: el tono es el argumento y el brillo, el módulo. f(x, y) → [re, im]
const colorea = (L, q, clave, R, f, giro = 0) => {
  const n = 150, m = max(30, round(n * q[3] / q[2])); if (L._ck !== clave + m) { L._ck = clave + m; L._cv = new Float32Array(n * m * 2); for (let j = 0, k = 0; j < m; j++) for (let i = 0; i < n; i++) { const [a, b] = f(((i + .5) / n - .5) * 2 * R * q[2] / q[3], -((j + .5) / m - .5) * 2 * R); L._cv[k++] = atan2(b, a); L._cv[k++] = log(hypot(a, b) + 1e-9); } }
  const D = L._cv; L.mapa(q, n, m, (i, j) => { const k = (j * n + i) * 2, a = D[k] + giro, u = D[k + 1], b = 1 / (1 + exp(-u * 1.15)), c = .91 + .09 * cos(u * 9.1), s = b > .5 ? 1 - (b - .5) * 1.7 : 1, w = b < .5 ? .1 + b * 1.7 : .95; return [0, 2.094, 4.189].map(h => { const z = .5 + .5 * cos(a - h); return 255 * c * w * (1 - s * (1 - z)); }); });
  return { X: x => q[0] + q[2] / 2 + x / R * q[3] / 2, Y: y => q[1] + q[3] / 2 - y / R * q[3] / 2 };
};
// texto en una línea que se reduce si no cabe
Lienzo.prototype.fila = function (s, x, y, c, k, a, w) { this.g.font = LETRA(k); const z = this.g.measureText(s).width; this.t(s, x, y, c, z > w ? max(11.5, k * w / z) : k, a); };
