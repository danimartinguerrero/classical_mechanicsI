// El escenario de los poderes: una lámina a pantalla completa, en casillas del mismo tamaño que el resto del juego.
// Primero el corte (el personaje cruza la pantalla con el nombre de su poder y su fórmula) y luego su efecto, que actúa sobre las opciones o el reloj de verdad.
// Cada efecto (efectos*.js) es D.nombre = K => ({ d: segundos, velo: cuánto oscurece, f(t, u) }), con t en segundos y u de 0 a 1.
const Efecto = (() => {
  const D = {}, vivos = new Set(); let ahora = () => performance.now() / 1000;
  // ---- útiles de dibujo: todo en casillas enteras
  let g, W, H, z, dt = 0; const cruza = []; const U = {
    get g() { return g; }, get W() { return W; }, get H() { return H; }, get z() { return z; }, get dt() { return dt; },
    F(c, x, y, w = 1, h = 1) { g.fillStyle = c; g.fillRect(round(x), round(y), round(w), round(h)); },
    // línea sin suavizar, por tramos
    L(c, x0, y0, x1, y1, w = 1) {
      g.fillStyle = c; x0 = round(x0); y0 = round(y0); x1 = round(x1); y1 = round(y1); const dx = x1 - x0, dy = y1 - y0, n = max(abs(dx), abs(dy)); if (!n) return g.fillRect(x0, y0, w, w);
      if (abs(dx) >= abs(dy)) { const s = sign(dx); let a = 0, y = y0; for (let i = 1; i <= n + 1; i++) { const v = i > n ? 1e9 : round(y0 + dy * i / n); if (v !== y) { const p = x0 + s * a, q = x0 + s * (i - 1); g.fillRect(min(p, q), y, abs(q - p) + w, w); a = i; y = v; } } }
      else { const s = sign(dy); let a = 0, x = x0; for (let i = 1; i <= n + 1; i++) { const v = i > n ? 1e9 : round(x0 + dx * i / n); if (v !== x) { const p = y0 + s * a, q = y0 + s * (i - 1); g.fillRect(x, min(p, q), w, abs(q - p) + w); a = i; x = v; } } }
    },
    P(c, L, w = 1) { for (let i = 1; i < L.length; i++) U.L(c, L[i - 1][0], L[i - 1][1], L[i][0], L[i][1], w); },
    // círculo o elipse: borde y relleno
    aro(c, cx, cy, rx, ry = rx, w = 1, a0 = 0, a1 = TAU) { g.fillStyle = c; const n = max(6, ceil(abs(a1 - a0) * max(rx, ry) * 1.15)); let u, v; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n, x = round(cx + cos(a) * rx), y = round(cy + sin(a) * ry); if (x !== u || y !== v) g.fillRect(x, y, w, w); u = x; v = y; } },
    bola(c, cx, cy, rx, ry = rx) { if (rx < .5) return; g.fillStyle = c; const a = ceil(cy - ry), b = floor(cy + ry); for (let y = a; y <= b; y++) { const q = 1 - ((y - cy) / ry) ** 2; if (q < 0) continue; const w = sqrt(q) * rx, x = round(cx - w); g.fillRect(x, y, max(1, round(cx + w) - x), 1); } },
    // resplandor a pinceladas: siete manos de luz con el borde deshilachado
    luz(c, cx, cy, r, a = .5) { if (r < 1) return; g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = c; cx = round(cx); cy = round(cy); for (let i = 7; i > 0; i--) { const R = r * (.12 + .88 * i / 7), m = R > 40 ? 2 : 1; g.globalAlpha = lim(a * [0, .34, .2, .14, .1, .075, .055, .04][i], 0, 1); for (let y = -floor(R); y <= R; y += m) { const q = sqrt(max(0, 1 - (y / R) ** 2)) * R, e = R * .17, x0 = q + (U.hash(y, i * 3) - .6) * e, x1 = q + (U.hash(y, i * 3 + 1) - .6) * e; if (x0 + x1 > 1) g.fillRect(round(cx - x0), cy + y, round(x0 + x1), m); } } g.restore(); },
    // esfera con luz arriba a la izquierda: C de oscuro a claro
    esfera(C, cx, cy, r, f) { const n = C.length; for (let y = -ceil(r); y <= r; y++) for (let x = -ceil(r); x <= r; x++) { const q = x * x + y * y; if (q > r * r) continue; const k = sqrt(1 - q / (r * r)) * .6 + (-x * .55 - y * .7) / r * .5 + .32 + (((x * 7 + y * 13) & 3) - 1.5) * .02; g.fillStyle = f && f(x / r, y / r, k) || C[lim(floor(k * n), 0, n - 1)]; g.fillRect(round(cx + x), round(cy + y), 1, 1); } },
    rayo(x0, y0, x1, y1, o = {}) { const r = o.r || Math.random, q = [[x0, y0], [x1, y1]]; let a = o.amp ?? hypot(x1 - x0, y1 - y0) * .16; while (a > 1.2) { for (let i = q.length - 1; i > 0; i--) { const [p, s] = [q[i - 1], q[i]], L = hypot(s[0] - p[0], s[1] - p[1]) || 1, d = (r() - .5) * 2 * a; q.splice(i, 0, [(p[0] + s[0]) / 2 - (s[1] - p[1]) / L * d, (p[1] + s[1]) / 2 + (s[0] - p[0]) / L * d]); } a *= .52; } const c = o.c || '#b79bff'; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = (o.a ?? 1) * .28; U.P(c, q.map(p => [p[0] - 2, p[1] - 2]), 5); g.globalAlpha = (o.a ?? 1) * .5; U.P(c, q.map(p => [p[0] - 1, p[1] - 1]), 3); g.restore(); g.globalAlpha = o.a ?? 1; U.P('#ffffff', q); g.globalAlpha = 1; return q; },
    // trazos horizontales sueltos dentro de un rectángulo
    trazos(C, x, y, w, h, n, s = 1, l0 = 3, l1 = 14) { const r = dado(s); for (let i = 0; i < n; i++) { const l = min(w, l0 + floor(r() * l1)); g.fillStyle = C[floor(r() * C.length)]; g.fillRect(round(x + r() * (w - l)), round(y + r() * (h - 1)), l, 1); } },
    // la pieza se escribe con letras: cada una, un color
    pieza(k, map, C) { const c = piezas[k] ??= (() => { const F = map.trim().split('\n').map(l => l.trimEnd()), e = document.createElement('canvas'); e.width = max(...F.map(l => l.length)); e.height = F.length; const q = e.getContext('2d'); F.forEach((l, y) => [...l].forEach((x, i) => { if (C[x]) { q.fillStyle = C[x]; q.fillRect(i, y, 1, 1); } })); return e; })(); return c; },
    pon(c, x, y, e = 1, rev) { g.imageSmoothingEnabled = false; x = round(x); y = round(y); if (rev) { g.save(); g.translate(x + c.width * e, y); g.scale(-1, 1); g.drawImage(c, 0, 0, c.width * e, c.height * e); g.restore(); } else g.drawImage(c, x, y, c.width * e, c.height * e); },
    tono: (c, k) => css(mixc(c, k > 0 ? '#ffffff' : '#08042a', abs(k))),
    hash: (a, b = 0) => { let h = Math.imul(floor(a) + 374761393, 668265263) ^ Math.imul(floor(b) + 1274126177, 2246822519); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; },
    nube(x, y) { const i = floor(x), j = floor(y), a = suave(x - i), b = suave(y - j), h = U.hash; return mez(mez(h(i, j), h(i + 1, j), a), mez(h(i, j + 1), h(i + 1, j + 1), a), b); },
    ease: u => 1 - (1 - lim(u, 0, 1)) ** 3, brota: u => { u = lim(u, 0, 1); return 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2; },
    // un campo pintado a pinceladas: f(x, y) da de 0 a 1 y C son los colores, de menos a más ('' es transparente). Las pinceladas son siempre las mismas. Con f = null repite lo último que pintó
    campo(k, f, C, x0 = 0, y0 = 0, w = W, h = H) {
      w = ceil(w); h = ceil(h); let q = lienzos.get(k); if (!q || q.w !== w || q.h !== h) { const e = document.createElement('canvas'); e.width = w; e.height = h; const G_ = e.getContext('2d'), i = G_.createImageData(w, h), r = dado(w * 7 + h), R = []; for (let y = 0; y < h; y++) for (let x = 0; x < w;) { const l = min(w - x, 2 + floor(r() * r() * 9)); R.push(x, y, l); x += l; } q = { w, h, e, G: G_, i, b: new Uint32Array(i.data.buffer), R: new Int16Array(R) }; lienzos.set(k, q); }
      const P = C._p ??= new Uint32Array(C.map(c => { if (!c) return 0; const m = c.match(/[\d.]+/g), h_ = c[0] === '#' ? [...rgb(c), 1] : m.map(Number); return (round((h_[3] ?? 1) * 255) << 24 | h_[2] << 16 | h_[1] << 8 | h_[0]) >>> 0; })), n = P.length, { R, b } = q; if (f) { for (let i = 0; i < R.length; i += 3) { const x = R[i], y = R[i + 1], l = R[i + 2], v = f(x0 + x + l / 2, y0 + y), c = P[v <= 0 ? 0 : v >= 1 ? n - 1 : v * n | 0], a = y * w + x; for (let j = 0; j < l; j++) b[a + j] = c; } q.G.putImageData(q.i, 0, 0); } g.drawImage(q.e, round(x0), round(y0));
    },
    // lienzo aparte que se va apagando, para estelas
    estela(k, a = .1) { let e = lienzos.get(k); if (!e || e.width !== W || e.height !== H) { e = document.createElement('canvas'); e.width = W; e.height = H; lienzos.set(k, e); } const q = e.getContext('2d'); q.globalCompositeOperation = 'destination-out'; q.fillStyle = `rgba(0,0,0,${a})`; q.fillRect(0, 0, W, H); q.globalCompositeOperation = 'source-over'; return q; },
    ve(k) { g.drawImage(lienzos.get(k), 0, 0); },
    // polígono relleno, sin suavizar
    poli(c, Q) {
      const n = Q.length; let a = 1e9, b = -1e9, p0 = 0, q0 = 0, y0 = 0; for (const q of Q) { a = min(a, q[1]); b = max(b, q[1]); } a = max(0, ceil(a - .5)); b = min(H - 1, floor(b - .5)); g.fillStyle = c;
      const echa = y => { if (q0 > p0) g.fillRect(p0, y0, q0 - p0, y - y0); };   // las filas iguales se pintan de una vez
      for (let y = a; y <= b; y++) {
        const v = y + .5; let k = 0; for (let i = 0, j = n - 1; i < n; j = i++) { const A = Q[j], B = Q[i]; if (A[1] <= v !== B[1] <= v) { const x = A[0] + (v - A[1]) / (B[1] - A[1]) * (B[0] - A[0]); let m = k++; while (m && cruza[m - 1] > x) { cruza[m] = cruza[m - 1]; m--; } cruza[m] = x; } }
        const p = k === 2 ? round(cruza[0]) : 0, q = k === 2 ? round(cruza[1]) : 0; if (p !== p0 || q !== q0) { echa(y); p0 = p; q0 = q; y0 = y; }
        if (k > 2) for (let i = 0; i + 1 < k; i += 2) { const x0 = round(cruza[i]), x1 = round(cruza[i + 1]); if (x1 > x0) g.fillRect(x0, y, x1 - x0, 1); }
      }
      echa(b + 1);
    },
    // chispas que salen de un golpe dado hace t segundos, y la onda que deja
    chispas(x, y, t, n, C, v = 70, cae = 110, s = 1) { if (t < 0 || t > .95) return; for (let i = 0; i < n; i++) { const d = .3 + U.hash(i, s) * .6; if (t > d) continue; const a = U.hash(i, s + 7) * TAU, q = v * (.25 + U.hash(i, s + 3)), l = t < d * .45 ? 2 : 1; U.F(C[min(C.length - 1, floor(t / d * C.length))], x + cos(a) * q * t, y + sin(a) * q * t + cae * t * t, l, l); } },
    onda(x, y, t, c, r = 40, d = .5, k = 1) { if (t < 0 || t > d) return; const u = U.ease(t / d); g.globalAlpha = 1 - t / d; U.aro(c, x, y, r * u, r * u * k, t < d * .4 ? 2 : 1); g.globalAlpha = 1; },
    flecha(c, x0, y0, x1, y1, w = 1, p = 4) { U.L(c, x0, y0, x1, y1, w); const a = atan2(y1 - y0, x1 - x0); if (hypot(x1 - x0, y1 - y0) < 2) return; for (const s of [2.5, -2.5]) U.L(c, x1, y1, x1 + cos(a + s) * p, y1 + sin(a + s) * p, w); },
    // estrellas que titilan, siempre en el mismo sitio
    cielo(t, n = 70, a = .8, s = 3) { for (let i = 0; i < n; i++) { const h = U.hash(i, s), b = .35 + .65 * abs(sin(t * (1 + h * 3) + i)); U.F(al(['#ffffff', '#cfe0ff', '#ffe6c0'][i % 3], a * b * (.3 + .7 * U.hash(i, s + 1))), U.hash(i, s + 2) * W, U.hash(i, s + 4) * H, h > .93 ? 2 : 1, 1); } },
    // un borde de trazos que corre alrededor de una opción
    marco(c, r, t = 0, o = 2, w = 1) { const x = round(r.x) - o, y = round(r.y) - o, a = round(r.w) + o * 2, b = round(r.h) + o * 2, L = 2 * (a + b); g.fillStyle = c; for (let i = 0; i < L; i++) { if ((i + floor(t * 26)) % 8 > 4) continue; const q = i < a ? [x + i, y] : i < a + b ? [x + a, y + i - a] : i < 2 * a + b ? [x + a - (i - a - b), y + b] : [x, y + b - (i - 2 * a - b)]; g.fillRect(q[0], q[1], w, w); } },
    // un fotón: paquete de ondas de l casillas a cada lado
    paquete(x, y, a, c, l = 26, f = 0, am = 9) { const n = 30, ca = cos(a), sa = sin(a); let p; for (let i = 0; i <= n; i++) { const s = (i / n - .5) * 2, w = exp(-s * s * 4) * sin(s * 13 + f) * am, X = x + s * l * ca - w * sa, Y = y + s * l * sa + w * ca; if (p) { g.globalAlpha = .35; U.L(c, p[0], p[1] + 1, X, Y + 1, 3); g.globalAlpha = 1; U.L(U.tono(c, .55), p[0], p[1], X, Y, 1); } p = [X, Y]; } },
    // todo en negativo dentro de un círculo de borde escalonado; el velo queda claro y se sigue adivinando lo de debajo
    negativo(x, y, r) { if (r < 1) return; const tapa = () => { for (let j = max(0, floor(y - r)), h = r * .02 + 2; j < H && j < y + r; j += 2) { const w = sqrt(max(0, r * r - (j + 1 - y) ** 2)) + U.hash(j, 6) * h, i = max(0, round(x - w)); g.fillRect(i, j, min(W, round(x + w)) - i, 2); } }; g.save(); g.globalAlpha = 1; g.globalCompositeOperation = 'difference'; g.fillStyle = '#ffffff'; tapa(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = al('#000000', .1); tapa(); g.restore(); },
    letra: (K, r) => 'abcde'[K.o.findIndex(q => q.e === r?.e)] || '',
    // cifras de casillas, de 3 × 5
    cifra(c, s, x, y, e = 1) { g.fillStyle = c; x = round(x); y = round(y); for (const q of String(s)) { const m = CIF[q]; if (m) for (let i = 0; i < 15; i++) if (m[i] === '#') g.fillRect(x + i % 3 * e, y + floor(i / 3) * e, e, e); x += (q === ' ' ? 2 : 4) * e; } },
  };
  const CIF = { 0: '####.##.##.####', 1: '.#.##..#..#.###', 2: '##...#.#.#..###', 3: '##...#.#...###.', 4: '#.##.####..#..#', 5: '####..##...###.', 6: '.###..####.####', 7: '###..#.#..#..#.', 8: '####.#.#.#.####', 9: '####.####..###.', '×': '...#.#.#.#.#...', '+': '....#.###.#....', '−': '......###......', K: '#.##.###.#.##.#', '½': '#..#..#.##.#.##', a: '.#.#.####.##.##', b: '##.#.###.#.###.', c: '.###..#..#...##', d: '##.#.##.##.###.', e: '####..##.#..###', '/': '..#..#.#.#..#..', '=': '...###...###...', '.': '.............#.', '?': '##...#.#.....#.' }, piezas = {}; let lienzos = new Map();

  // ---- el corte: una banda de pinceladas que cruza la pantalla, y el personaje encima
  const TC = 1.22;
  function banda(c, w, h) {
    const e = document.createElement('canvas'); e.width = w; e.height = h; const q = e.getContext('2d'), r = dado(77), m = k => css(mixc(c, k > 0 ? '#ffffff' : '#0a0636', abs(k))); q.fillStyle = m(-.34); q.fillRect(0, 0, w, h); Pincel.vetas(q, r, 0, 0, w, h, [m(-.42), m(-.26), m(-.5), m(-.16)], w * h / 14, 10, 70);
    for (let i = 0; i < h * .5; i++) { const y = floor(h * (.5 + (r() + r() - 1) * .5)), l = 20 + floor(r() * 90); q.fillStyle = m([.05, .2, -.05, .4][floor(r() * 4)]); q.fillRect(floor(r() * (w - l)), y, l, 1 + (r() < .2)); }
    q.fillStyle = m(-.72); q.fillRect(0, 0, w, 3); q.fillRect(0, h - 3, w, 3); Pincel.canto(q, r, 0, 2, w, false, m(.75), .92, 26); Pincel.canto(q, r, 0, 3, w, false, m(.35), .8, 18); Pincel.canto(q, r, 0, h - 3, w, false, m(.55), .92, 26); Pincel.canto(q, r, 0, h - 4, w, false, m(.1), .8, 18); return e;
  }
  function corte(s, T) {
    const c = PODERES[s.sab].c, ap = W > H * 1.05, e = H < 175 ? 3 : ap && H > 220 ? 5 : 4, hb = ap ? min(118, round(H * .52)) : 104, y0 = round(ap ? H * .5 - hb / 2 : H * .40 - hb / 2), a = U.ease(T / .24), b = suave(T, TC - .26, TC); s.banda ??= banda(c, W + 260, hb); const cal = 1 - b;
    U.F(al('#060820', .82 * a * cal), 0, 0, W, H); g.globalAlpha = a * cal; U.trazos([al('#1b2466', .5), al('#0b1040', .6), al(c, .10)], 0, 0, W, H, W * H / 220, 9, 12, 60); g.globalAlpha = 1;
    // la banda, en lonchas de seis casillas que suben en escalera
    const x1 = mez(-30, W + 24, a), x2 = mez(-30, W + 24, b), corre = T * 300 % 240; for (let x = 0; x < W; x += 6) { const j = U.hash(x, 3) * 22; if (x > x1 + j - 22 || x < x2 + j - 22) continue; const y = y0 + round((W / 2 - x) * .085 / 2) * 2; g.drawImage(s.banda, floor(x + corre), 0, 6, hb, x, y, 6, hb); }
    for (let i = 0; i < 26; i++) { const v = 340 + U.hash(i, 1) * 500, l = 16 + U.hash(i, 2) * 46, x = W + 60 - (T * v + U.hash(i, 5) * 400) % (W + 160), y = y0 + 6 + U.hash(i, 9) * (hb - 12); if (x < x1 && x > x2) U.F(al('#ffffff', .16 + .3 * U.hash(i, 4)), x, y + (W / 2 - x) * .085, l, 1); }
    // el personaje: entra frenando, hace lo suyo y sale acelerando
    const ent = U.ease((T - .06) / .34), xp = (ap ? W * .25 : W * .5) - 20.5 * e, x = xp - (1 - ent) * W * .9 + (T - .4) * 9 + b * b * W * 1.1, y = y0 + hb - 29 * e + round((W / 2 - (xp + 20 * e)) * .085) + (ap ? 4 : 2); if (Arte.L.elenco && ent > 0) {
      const f = Arte.cuadro('numero', T), j = SABIOS[s.sab].i; g.imageSmoothingEnabled = false; if (!s.som || s.som._f !== f) { const o = s.som || document.createElement('canvas'); o.width = 41; o.height = 32; const q = o.getContext('2d'); q.drawImage(Arte.L.elenco, f * 41, j * 32, 41, 32, 0, 0, 41, 32); q.globalCompositeOperation = 'source-in'; q.fillStyle = '#ffffff'; q.fillRect(0, 0, 41, 32); o._f = f; s.som = o; }
      g.save(); g.beginPath(); g.rect(0, 0, W, y + 31 * e); g.clip(); g.globalAlpha = .9; const X = round(x), Y = round(y); for (const [p, q] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) g.drawImage(s.som, X + p, Y + q, 41 * e, 32 * e); g.globalAlpha = 1; g.drawImage(Arte.L.elenco, f * 41, j * 32, 41, 32, X, Y, 41 * e, 32 * e); g.restore();
    }
    if (!s.grito) { const q = s.grito = crea('div', 'grito', `<b>${PODERES[s.sab].n}</b><span>${tex(PODERES[s.sab].f, true)}</span>`); q.style.setProperty('--c', c); s.e.append(q); Sonido.toca('poder', { tono: s.sab === 'poincare' ? 1.12 : 1 }); setTimeout(() => Sonido.toca(s.sab, { vol: .8 }), 260); if (ap) { q.classList.add('ap'); const lx = W * .25 + 20.5 * e + 4; q.style.left = lx * z + 'px'; q.style.top = (y0 + hb / 2 - W * .085 * .24) * z + 'px'; q.style.width = (W * .975 - lx) * z + 'px'; } else q.style.top = (y0 + hb + W * .0425 + 9) * z + 'px'; const b_ = q.firstElementChild; let k = parseFloat(getComputedStyle(b_).fontSize); while (k > 22 && b_.scrollWidth > b_.clientWidth + 1) b_.style.fontSize = --k + 'px'; b_.classList.toggle('chico', k < 40); const f = q.lastElementChild; k = parseFloat(getComputedStyle(f).fontSize); while (k > 12 && f.scrollWidth > f.clientWidth + 1) f.style.fontSize = --k + 'px'; }
    const n = U.ease((T - .16) / .3), m = 1 - b; s.grito.style.opacity = min(1, n * 1.4) * m; s.grito.firstElementChild.style.transform = `translateX(${((1 - n) * 90 - (T - .4) * 5 - b * 60).toFixed(1)}px)`; s.grito.lastElementChild.style.opacity = suave(T, .34, .56); s.grito.lastElementChild.style.transform = `translateX(${((1 - U.ease((T - .3) / .3)) * 60 - (T - .4) * 3).toFixed(1)}px)`;
  }

  // ---- el escenario. o = { O: opciones, T: las que caen, E: las elegidas, Q: enunciado, C: reloj, I: casilla, da(i): se ha dado a la i, corte, breve, ligero (no tapa los toques), … }
  const caja = (e, r0) => { if (!e) return null; const r = e.R ? { left: e.x - e.R, top: e.y - e.R, width: e.R * 2, height: e.R * 2 } : e.getBoundingClientRect(), x = (r.left - r0.left) / z, y = (r.top - r0.top) / z, w = r.width / z, h = r.height / z; return { x, y, w, h, cx: x + w / 2, cy: y + h / 2, e: e.R ? null : e }; };
  function lanza(sab, o = {}) {
    if (calma.matches || !D[sab] && !o.solo) { (o.T || []).forEach((_, i) => o.da?.(i)); return Promise.resolve(); }
    return new Promise(ok => {
      const raiz = arriba() || document.body, e = crea('div', 'efecto' + (o.ligero ? ' ligero' : ''), '<canvas aria-hidden="true"></canvas>'); raiz.append(e); const vv = window.visualViewport; if (vv && vv.height < innerHeight - 60) { e.style.top = vv.offsetTop + 'px'; e.style.height = vv.height + 'px'; }
      const cv = e.firstElementChild, s = { sab, o, e, cv, t0: ahora(), tc: o.corte === false ? 0 : TC, L: [], anim: [], z: Pincel.px(), S: new Map() }; s.W = cv.width = max(60, ceil(e.clientWidth / s.z)); s.H = cv.height = max(60, ceil(e.clientHeight / s.z)); s.g = cv.getContext('2d');
      s.fin = () => { if (s.ya) return; s.ya = true; vivos.delete(s); cancelAnimationFrame(s.id); if (!s.K && !o.solo) prepara(s); s.L.splice(0).sort((a, b) => a[0] - b[0]).forEach(x => x[1]()); (o.T || []).forEach((_, i) => { if (!s.dadas?.has(i)) o.da?.(i); }); s.anim.forEach(a => { const e = a.effect?.target; a.cancel(); if (a._v && e?.isConnected && !ahora.falso) e.animate([{ opacity: 0 }, {}], { duration: 240 }); }); s.K?.limpia?.(); if (ahora.falso) e.remove(); else e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'forwards' }).onfinish = () => e.remove(); ok(); };
      if (!o.ligero) { e.onpointerdown = q => q.preventDefault(); e.onclick = q => { q.stopPropagation(); if (ahora() - s.t0 > .3) s.fin(); }; } s.paso = () => { if (s.ya) return; pinta(s); if (!s.ya && !ahora.falso) s.id = requestAnimationFrame(s.paso); }; vivos.add(s); s.paso();
    });
  }
  function prepara(s) {
    [g, W, H, z, lienzos] = [s.g, s.W, s.H, s.z, s.S]; const o = s.o, r0 = s.e.getBoundingClientRect(), q = e => caja(e, r0); s.dadas = new Set();
    const K = s.K = { ...o, sab: s.sab, c: PODERES[s.sab].c, o: (o.O || []).map(q), t: (o.T || []).map(q), e: (o.E || []).map(q), q: q(o.Q), k: q(o.C), i: q(o.I), rueda: q(o.rueda), cx: W / 2, cy: H * .47, cuando(t, f) { s.L.push([t, f]); }, da(i) { if (s.dadas.has(i) || !(o.T || [])[i]) return; s.dadas.add(i); o.da?.(i); }, son: (n, t = 0, x) => s.L.push([t, () => Sonido.toca(n, x)]),
      anima(e, F, x) { if (!e?.animate) return; const { vuelve, ...m } = x, a = e.animate(F, { fill: 'both', easing: 'ease-out', ...m }); s.anim.push(a); a._v = vuelve; if (ahora.falso) { a.pause(); a._0 = ahora(); } return a; }, tiembla(k = 3, ms = 260) { for (const e of [o.Q, ...(o.O || [])]) K.anima(e, rango(9, i => ({ translate: i % 8 ? `${(i % 2 ? 1 : -1) * k * (1 - i / 8)}px ${(i % 3 - 1) * k * .6 * (1 - i / 8)}px` : '0 0' })), { duration: ms, easing: 'linear', fill: 'none' }); }, capa(cl, h = '') { const d = crea('div', cl, h); s.e.append(d); return d; } };
    // a qué apunta: las que caen, o el reloj, o la casilla donde se escribe
    K.b = K.t.length ? K.t : [K.rueda || (o.salto && Poder.DE_RELOJ.includes(s.sab) && K.k?.w ? K.k : null) || K.i || K.q || { x: W / 2 - 30, y: H * .47 - 10, w: 60, h: 20, cx: W / 2, cy: H * .47 }]; s.q = D[s.sab](K); s.d = s.q.d; (o.T || []).forEach((_, i) => { if (s.q.dan !== false) s.L.push([(s.q.dan || (j => s.d * .62 + j * .16))(i), () => K.da(i)]); });
  }
  function pinta(s) {
    [g, W, H, z, lienzos] = [s.g, s.W, s.H, s.z, s.S]; const T = ahora() - s.t0, t1 = s.tc ? s.tc - .2 : 0; dt = min(.05, max(0, T - (s.tt ?? T))); s.tt = T; if (ahora.falso) s.anim.forEach(a => { a.currentTime = (ahora() - a._0) * 1000; }); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H);
    if (!s.o.solo && T >= t1) {
      if (!s.K) prepara(s); const t = T - t1, q = s.q, u = min(1, t / s.d); if (q.velo) { const a = q.velo * min(1, t / .16, (s.d - t) / .28); if (a > 0) { U.F(al('#070a26', a), 0, 0, W, H); if (q.ventanas !== false) for (const r of K_(s)) if (!r.e?.disabled) g.clearRect(round(r.x), round(r.y), round(r.w), round(r.h)); } }
      g.save(); q.f(t, u); g.restore(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; for (let i = 0; i < s.L.length; i++) if (s.L[i][0] <= t) { const [x] = s.L.splice(i--, 1); x[1](); if (s.ya) return; } if (t >= s.d) return s.fin();
    }
    if (s.tc && T < s.tc) corte(s, T); else if (s.grito) { s.grito.remove(); s.grito = null; } if (s.o.solo && T >= s.tc) s.fin();
  }
  const K_ = s => s.K.o;
  // solo el corte, cuando después hay que elegir algo
  const cortes = sab => lanza(sab, { solo: true });
  const corta = () => { for (const s of [...vivos]) { s.L.length = 0; s.o.da = null; s.fin(); s.e.remove(); } };
  // el arcoíris, de violeta a rojo, con la luz de cada color bajando en las puntas
  const ARCO = ['#3a1f8f', '#4a2fd0', '#3f58f0', '#2f8ff0', '#28bfe0', '#2fd0a0', '#5fd85f', '#a8e048', '#f0e040', '#ffc030', '#ff9028', '#ff5a30', '#e8302c', '#a81c28'], arco = u => css(mixc(ARCO[lim(floor(u * 13), 0, 12)], ARCO[lim(floor(u * 13) + 1, 0, 13)], lim(u * 13 - floor(u * 13), 0, 1)));
  // para quien tenga su propio lienzo: los mismos útiles, dibujando en él
  const en = (q, w, h, k, f) => { const a = [g, W, H, z, lienzos]; [g, W, H, z] = [q, w, h, k]; try { f(U); } finally { [g, W, H, z, lienzos] = a; } };
  return { D, U, en, lanza, corte: cortes, corta, arco, ARCO, get vivos() { return vivos; }, set ahora(f) { ahora = f; }, pinta };
})();
