// Dorsos de las cartas: un dibujo por asignatura, simétrico si se le da media vuelta, como en una baraja de verdad.
// DORSO[k](g, w, h, t): dibuja en un rectángulo w × h centrado en el origen; t anima.
const DORSO = (() => {
  const raya = (g, P, cerr) => { g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); if (cerr) g.closePath(); g.stroke(); };
  // líneas de nivel de F(x, y) en la caja, por cuadrados
  const niveles = (g, w, h, n, F, Z, col) => {
    const m = Math.round(n * h / w), V = rango(n + 1, i => rango(m + 1, j => F((i / n - .5) * w, (j / m - .5) * h)));
    Z.forEach((z, k) => { g.strokeStyle = col(k); g.beginPath(); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = V[i][j] - z, b = V[i + 1][j] - z, c = V[i + 1][j + 1] - z, d = V[i][j + 1] - z, P = [], x = i => (i / n - .5) * w, y = j => (j / m - .5) * h; if (a * b < 0) P.push([x(i + a / (a - b)), y(j)]); if (b * c < 0) P.push([x(i + 1), y(j + b / (b - c))]); if (c * d < 0) P.push([x(i + d / (d - c)), y(j + 1)]); if (d * a < 0) P.push([x(i), y(j + a / (a - d))]); for (let r = 0; r + 1 < P.length; r += 2) { g.moveTo(...P[r]); g.lineTo(...P[r + 1]); } } g.stroke(); });
  };
  const b = a => `rgba(255,255,255,${a})`;
  const pistas = (() => {                                                       // pistas de circuito impreso, siempre las mismas
    let s = 11; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, X = 12, Y = 17, U = {}, T = [], key = (x, y) => x + ',' + y;
    for (let k = 0; k < 90 && T.length < 17; k++) { let x = floor(r() * (X + 1)), y = floor(r() * 9), d = floor(r() * 4) * 2, P = [[x, y]]; if (U[key(x, y)]) continue; const mio = new Set([key(x, y)]); for (let i = 0; i < 12; i++) { if (r() < .3) d = (d + (r() < .5 ? 1 : 7)) % 8; const a = x + [1, 1, 0, -1, -1, -1, 0, 1][d], c = y + [0, 1, 1, 1, 0, -1, -1, -1][d]; if (a < 0 || a > X || c < 0 || c > Y || U[key(a, c)] || mio.has(key(a, c)) || mio.has(key(X - a, Y - c)) || c > 8) break; x = a; y = c; P.push([x, y]); mio.add(key(x, y)); } if (P.length > 3) { mio.forEach(q => { U[q] = 1; const [a, c] = q.split(',').map(Number); U[key(X - a, Y - c)] = 1; }); T.push(P); } }
    return { T, X, Y };
  })();
  return {
    mecanica(g, w, h, t) {
      const R = hypot(w, h) * .47, P = 14, n = 1500, V = 13; g.lineWidth = w * .0055; g.strokeStyle = b(.8); g.save(); g.rotate(t * .05);
      raya(g, rango(n, i => { const a = i / n * TAU * V, r = R * .36 / (1 + .64 * cos(a * P / V)); return [r * cos(a), r * sin(a)]; }), true); g.restore();
      g.fillStyle = '#fff'; g.beginPath(); g.arc(0, 0, w * .035, 0, TAU); g.fill();
    },
    'ecuaciones-diferenciales'(g, w, h, t) {
      const kx = TAU * .92 / h * 1.55, ky = 5.6 / w; g.lineWidth = w * .006;
      niveles(g, w, h, 60, (x, y) => (ky * x) ** 2 / 2 - cos(kx * y), [-.9, -.65, -.32, .06, .45, .8, 1.001, 1.35, 1.9, 2.6, 3.4, 4.3], k => b(k === 6 ? .95 : .55));
      g.fillStyle = '#fff'; for (let i = 0; i < 5; i++) { const E = [-.75, -.1, .6][i % 3], a = t * .7 + i * 2.4, q = 2 * Math.asin(Math.sqrt((E + 1) / 2)) * sin(a), p = sqrt(max(0, 2 * (E + cos(q)))) * (cos(a) > 0 ? 1 : -1), c = i % 2 ? 0 : 1; if (c || i === 1) { g.beginPath(); g.arc(p / ky, q / kx, w * .017, 0, TAU); g.fill(); } }
    },
    electromagnetismo(g, w, h, t) {
      const q = h * .235, c = [[0, -q, 1], [0, q, -1]], E = (x, y) => { let a = 0, d = 0; for (const [u, v, s] of c) { const X = x - u, Y = y - v, r = (X * X + Y * Y) ** 1.5 + 1e-6; a += s * X / r; d += s * Y / r; } return [a, d]; }; g.lineWidth = w * .006; g.strokeStyle = b(.78); const m = 28;
      for (let k = 0; k < m; k++) { const a = (k + .5) / m * TAU, P = [[w * .05 * cos(a), -q + w * .05 * sin(a)]]; for (let i = 0; i < 700; i++) { const [x, y] = P.at(-1), e = E(x, y), l = hypot(...e), s = w * .02; const X = x + e[0] / l * s / 2, Y = y + e[1] / l * s / 2, f = E(X, Y), n = hypot(...f); P.push([x + f[0] / n * s, y + f[1] / n * s]); const z = P.at(-1); if (hypot(z[0], z[1] - q) < w * .05 || abs(z[0]) > w * 1.6 || abs(z[1]) > h * 1.5) break; } raya(g, P); if (P.length < 320) { const u = ((t * .1 + k * .37) % 1) * (P.length - 1), z = P[floor(u)]; g.fillStyle = '#fff'; g.beginPath(); g.arc(z[0], z[1], w * .009, 0, TAU); g.fill(); } }
      for (const [x, y, s] of c) { g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, w * .055, 0, TAU); g.fill(); g.strokeStyle = g.canvas.tono || '#0b4a50'; g.lineWidth = w * .014; raya(g, [[x - w * .025, y], [x + w * .025, y]]); if (s > 0) raya(g, [[x, y - w * .025], [x, y + w * .025]]); }
    },
    laboratorio(g, w, h, t) {
      g.lineWidth = w * .0075; const R = hypot(w, h), e = w * .062, q = h * .2, f = (t * .25) % 1; for (const s of [-1, 1]) for (let r = e * f; r < R; r += e) { g.strokeStyle = b(.72 * min(1, r / e)); g.beginPath(); g.arc(0, s * q, r, 0, TAU); g.stroke(); } g.fillStyle = '#fff'; for (const s of [-1, 1]) { g.beginPath(); g.arc(0, s * q, w * .022, 0, TAU); g.fill(); }
    },
    termodinamica(g, w, h, t) {
      const k = TAU / (w * .43), a = .22 * sin(t * .35); g.lineWidth = w * .006; niveles(g, w, h, 72, (x, y) => cos(k * x) + cos(k * (x / 2 + y * .866)) + cos(k * (x / 2 - y * .866)), [-1.35, -1.12, -.8, -.4, .1, .7, 1.4, 2.1, 2.65].map((z, i) => z + a * (i > 2 ? .6 : .2)), i => b(.4 + .065 * i));
    },
    electronica(g, w, h, t) {
      const { T, X, Y } = pistas, p = ([x, y]) => [(x - X / 2) * w / X * .93, (y - Y / 2) * h / Y * .95]; for (const s of [1, -1]) T.forEach((P, i) => { const Q = P.map(p).map(z => [z[0] * s, z[1] * s]); g.strokeStyle = b(.62); g.lineWidth = w * .013; raya(g, Q); for (const z of [Q[0], Q.at(-1)]) { g.strokeStyle = b(.95); g.lineWidth = w * .012; g.beginPath(); g.arc(z[0], z[1], w * .021, 0, TAU); g.fillStyle = g.canvas.tono || '#0f4a33'; g.fill(); g.stroke(); } const u = ((t * .16 + i * .37) % 1) * (Q.length - 1), j = floor(u), a = Q[j], c = Q[min(j + 1, Q.length - 1)]; g.fillStyle = '#fff'; g.beginPath(); g.arc(mez(a[0], c[0], u - j), mez(a[1], c[1], u - j), w * .017, 0, TAU); g.fill(); });
    },
    ecuaciones(g, w, h, t) {
      const S = '∇∫π∂Σλδε√φΩ∮', e = h * .93 / (2 * max(1, round(h / min(w, h * 1.35) * 2.9))), nx = floor(w * .93 / e / 2), ny = floor(h * .94 / e / 2), ex = w * .93 / max(2, 2 * nx), llano = w > h * .9; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let i = -nx; i < nx; i++) for (let j = -ny; j < ny; j++) { const x = (i + .5) * ex, y = (j + .5) * e, arr = llano || y < 0, u = arr ? i : -i - 1, v = arr ? j : -j - 1, k = ((u * 5 + v * 7) % 12 + 24) % 12, o = .5 + .45 * sin(t * .5 + u * 1.3 + v * 2.1); g.save(); g.translate(x, y); if (!arr) g.rotate(PI); g.font = `italic 600 ${e * .82}px "Cormorant Garamond", Georgia, serif`; g.fillStyle = b(.4 + .55 * o); g.fillText(S[k], 0, 0); g.restore(); }
    },
  };
})();
// dibuja el dorso completo, con su marco, en un lienzo
const pintaDorso = (cv, k, tono, t = 0) => {
  const g = cv.getContext('2d'), w = cv.width, h = cv.height, m = min(w, h) * .055; cv.tono = tono; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#fbfaf7'; g.fillRect(0, 0, w, h); g.save(); g.beginPath(); g.roundRect(m, m, w - 2 * m, h - 2 * m, m * .7); g.clip(); g.fillStyle = tono; g.fillRect(0, 0, w, h); g.beginPath(); g.roundRect(m * 1.6, m * 1.6, w - 3.2 * m, h - 3.2 * m, m * .45); g.clip(); g.translate(w / 2, h / 2); g.lineCap = g.lineJoin = 'round'; const W = w - 2 * m, H = h - 2 * m; DORSO[k](g, W, H, t); g.restore();
  g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = m * .16; g.beginPath(); g.roundRect(m * 1.6, m * 1.6, w - 3.2 * m, h - 3.2 * m, m * .45); g.stroke();
};
