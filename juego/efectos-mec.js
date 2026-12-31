// Efectos: mecánica, cielo y relatividad. Cada uno es la física de su personaje, simulada o dibujada con su ecuación.
(() => {
  const { D, U } = Efecto, { F, L, P, aro, bola, luz, esfera, poli, pieza, pon, tono, hash, nube, ease, brota, campo, estela, ve, cifra, chispas, onda, flecha, cielo, marco, trazos } = U;
  const golpea = (K, i, k = 7) => { const e = (K.T || [])[i]; K.anima(e, [{ transform: 'none' }, { transform: `translateY(${k}px)` }, { transform: 'none' }], { duration: 260 }); };

  // la lámina del espacio-tiempo se hunde bajo una estrella. Seis relojes giran a su alrededor (Kepler: cuanto más cerca, más deprisa) y cada uno hace tictac a su ritmo: √(1 − r_s/r)
  D.einstein = K => {
    const { W, H } = U, b = K.b[0], x0 = K.salto || K.rueda || K.breve ? b.cx : W / 2, y0 = K.salto || K.rueda || K.breve ? b.cy : H * .45, e = max(11, round(W / 17)), s = min(W, H * 1.3) * .17, C = ['#22338f', '#3450c4', '#4d74ec', '#7fa4ff', '#bcd4ff', '#ffffff'], R = min(12, H * .06);
    const Q = [[1.16, 2.5], [1.62, 5.4], [2.12, 1.1], [2.7, 3.7], [3.55, .2], [4.6, 2.3]].map(([r, f], i) => { const v = sqrt(1 - 1.08 / r), w = lim((v - .25) / .6, 0, 1); return { r: r * s, f, v, w: 2.7 * (r / 1.16) ** -1.5, c: css(w < .5 ? mixc('#ff5a48', '#ffd06a', w * 2) : mixc('#ffd06a', '#9fd4ff', w * 2 - 1)), i }; });
    if (K.k?.e) K.anima(K.k.e, [{ transform: 'none' }, { transform: 'scale(1.07,1.6)', offset: .45 }, { transform: 'none' }], { duration: 1700, easing: 'ease-in-out' }); K.son('abismo', 0, { desde: .3, vol: K.breve ? .55 : .8, tono: 1.12 });
    for (let t = .1, q = .12, k = 0; t < (K.breve ? 1.2 : 2.2); t += q, q *= 1.38, k++) K.son('tic', t, { tono: 1.2 * .93 ** k, vol: .9 });   // el tictac, cada vez más despacio
    return { d: K.breve ? 1.35 : 2.4, velo: .88, ventanas: false, f(t, u) {
      cielo(t * .3, 50, .55); const A = brota(t / .7) * suave(1.02 - u, 0, .16), z = (a, c) => { const q = a * a + c * c * 1.35; return A * s * 1.9 * s * s / (q + s * s * .62); }, X = (a, c) => { const q = a * a + c * c * 1.35; return x0 + a * (1 - .34 * A * s * s / (q + s * s)); }, Y = (a, c) => y0 - A * s * 1.1 + c * (1 - .2 * A * s * s / (a * a + c * c + s * s)) + z(a, c) + sin(hypot(a, c) * .11 - t * 7) * 3.2 * exp(-t * 1.2);
      const col = (a, c) => C[lim(floor(z(a, c) / (s * 2.6) * 7 + .7), 0, 5)], i0 = floor(-x0 / e) - 2, i1 = ceil((W - x0) / e) + 2, j0 = floor(-y0 / e) - 1, j1 = ceil((H - y0 + s * 1.3) / e) + 1;   // solo lo que cae dentro de la pantalla
      for (let j = j0; j <= j1; j++) { let p, q; for (let i = i0 * 2; i <= i1 * 2; i++) { const a = i * e / 2, c = j * e, x = X(a, c), y = Y(a, c); if (p !== undefined && x > -9 && p < W + 9 && y > -9 && y < H + 30) L(col(a, c), p, q, x, y); p = x; q = y; } }
      for (let i = i0; i <= i1; i++) { let p, q; for (let j = j0 * 2; j <= j1 * 2; j++) { const a = i * e, c = j * e / 2, x = X(a, c), y = Y(a, c); if (p !== undefined && x > -9 && x < W + 9 && y > -9 && q < H + 9) L(col(a, c), p, q, x, y); p = x; q = y; } }
      const en = (o, t) => { const g = o.f + o.w * t, a = o.r * cos(g), c = o.r * sin(g); return [X(a, c), Y(a, c) - 6, c]; }, sale = suave(1.03 - u, 0, .12), pinta = o => {
        const [x, y] = en(o, t), k = brota((t - .05 * o.i) / .4) * sale; if (k <= .05) return; const dt = .06 / o.w; for (let i = 20; i > 0; i--) { const p = en(o, t - i * dt), q = en(o, t - (i - 1) * dt); g_((1 - i / 21) * k, () => L(o.c, p[0], p[1], q[0], q[1], i < 8 ? 3 : 2)); }
        const tau = t * o.v * 2.4 + o.i * .37, tic = tau % 1 / (o.v * 2.4); if (tic < t) onda(x, y, tic, o.c, 23, .55); const h = o.f + t * o.v * 9, B = (H < 230 ? 7 : 8.4) * k + (tic < .09 ? 1 : 0); if (x < -20 || x > W + 20 || y < -20 || y > H + 20) return;
        bola('#0a0e33', x, y, B + 1.6); bola('#f4e6c4', x, y, B); aro(o.c, x, y, B, B, 1); for (let i = 0; i < 4; i++) F('#8a5a34', x + cos(i * TAU / 4) * B * .74, y + sin(i * TAU / 4) * B * .74); L('#2a1b3e', x, y, x + cos(h) * B * .7, y + sin(h) * B * .7); L('#b3262e', x, y, x + cos(h / 6) * B * .45, y + sin(h / 6) * B * .45); };
      for (const o of Q) g_(.5 * ease(t / .6) * sale, () => { const m = ceil(o.r * TAU / 7); for (let i = 0; i < m; i++) { const [x, y] = en({ ...o, f: 0, w: 1 }, i / m * TAU); F(o.c, x, y); } });
      const F_ = Q.map(o => [o, en(o, t)[2]]).sort((p, q) => p[1] - q[1]); for (const [o, c] of F_) if (c < 0) pinta(o);
      const ye = Y(0, 0) - R * .8; luz('#ffb84a', x0, ye, R * (3.4 + .5 * sin(t * 9)), .75 * A); esfera(['#8a3a1c', '#c8602a', '#f0983a', '#ffc85a', '#ffe99a', '#fffbe0'], x0, ye, R * A, (p, q, k) => nube(p * 3 + t * 2, q * 3) > .74 ? '#ffdc7a' : 0);
      for (const [o, c] of F_) if (c >= 0) pinta(o);
    } };
  };

  // la foto estroboscópica: a intervalos iguales, la manzana baja 1, 3, 5, 7… y la Luna también está cayendo
  const MANZANA = `
......gg.....
.....bgG.....
.....b.......
..rrr.rrr....
.rRRrrrrrrr..
rRWRrrrrrrrd.
rRRrrrrrrrrd.
rrrrrrrrrrrd.
rrrrrrrrrrdd.
.rrrrrrrrrdd.
.rrrrrrrrdd..
..rrrrrrdd...
...rr.rdd....`, C_M = { r: '#e0362c', R: '#ff7a5e', W: '#ffe0cc', d: '#96202f', g: '#5fb045', G: '#9fe06a', b: '#5a3424' };
  const copa = (w, h, s = 4) => { const e = document.createElement('canvas'); e.width = w; e.height = h; const q = e.getContext('2d'), r = dado(s), M = rango(ceil(w / 11), i => ({ x: i * 11 + r() * 9, y: h * (.12 + r() * .42), r: h * (.24 + r() * .24) })); for (const [c, dy, k, n] of [['#0e2030', 3, 1.12, 1.25], ['#16343a', 1, 1.05, .8], ['#22534a', -1, .95, .5], ['#33704a', -3, .9, .34], ['#5c9a4c', -5, .85, .15], ['#93c25a', -7, .8, .055], ['#dcf08a', -8, .75, .016]]) for (const m of M) for (let i = 0; i < m.r * m.r * n; i++) { const a = r() * TAU, d = sqrt(r()) * m.r * k * 1.25, l = 2 + floor(r() * 3), x = m.x + cos(a) * d * 1.3 - (n < .3 ? m.r * .12 : 0), y = m.y + dy + sin(a) * d * .8 - (n < .3 ? r() * r() * m.r * .3 : 0); if (y < 0 || y > h - 1) continue; q.fillStyle = c; q.fillRect(floor(x), floor(y), l, 1); if (r() < .45) q.fillRect(floor(x) + 1, floor(y) + 1, max(1, l - 2), 1); } return e; };
  D.newton = K => {
    const { W, H } = U, M = pieza('manzana', MANZANA, C_M), hoja = copa(W + 20, min(64, round(H * .17))), n = K.salto ? K.manzanas || 1 : 0, T = n ? rango(n, i => ({ cx: W / 2 + (i - (n - 1) / 2) * min(W * .3, 78), cy: H * .66 })) : K.b, y0 = hoja.height - 20, d0 = .34;
    const O = T.map((b, i) => { const x = n || K.rueda ? b.cx : lim(b.cx + (hash(i, 5) - .5) * W * .42, 20, W - 20), cae = max(.36, sqrt((b.cy - y0) / H) * .66), t0 = d0 + i * .3; K.son('tecla', t0, { tono: .7, vol: .6 }); K.son('taco', t0 + cae, { tono: .8 + i * .08 }); K.cuando(t0 + cae, () => golpea(K, i)); return { x, y: b.cy - 6, cae, t0, g: 2 * (b.cy - 6 - y0) / (cae * cae), s: i % 2 ? 1 : -1 }; }), f = O.at(-1).t0 + O.at(-1).cae + .8;
    return { d: f, velo: .58, dan: i => O[i].t0 + O[i].cae, f(t) {
      // la Luna, a su aire
      const R = hypot(W * .5, H * .3), a = -2.72 + t * .24, X = W * .5, Y = H * .52; for (let i = 0; i < 44; i++) { const q = -3.1 + i * .072; F('#5c6fc8', X + cos(q) * W * .43, Y + sin(q) * H * .36, 2, 1); } const mx = X + cos(a) * W * .43, my = Y + sin(a) * H * .36; luz('#cfe0ff', mx, my, 18, .5); esfera(['#5a6394', '#8d97c4', '#c3cbe8', '#eef2ff'], mx, my, 9, (p, q, k) => k > .3 && (hypot(p + .34, q + .2) < .3 || hypot(p - .16, q - .1) < .2 || hypot(p + .1, q - .5) < .16) ? '#9aa5d0' : 0); flecha('#ffd98c', mx, my, mx - cos(a) * 17, my - sin(a) * 14, 1, 3);
      for (const [i, o] of O.entries()) {
        const q = t - o.t0; for (let j = 1; j < 9; j++) { const w = o.cae * j / 6; if (w > q || w > o.cae) break; const y = y0 + o.g * w * w / 2; g_(.5, () => pon(M, o.x - 6, y - 6)); F('#ffd98c', o.x + 10, y, 5, 1); }
        if (q < 0) { pon(M, o.x - 6 + (q > -.2 ? sin(t * 60) : 0), y0 - 6); continue; } if (q < o.cae) { const y = y0 + o.g * q * q / 2, v = o.g * q; for (let k = 0; k < 6; k++) F('#ffb0a0', o.x - 5 + k * 2, y - 8 - v * .028 * (1 + hash(k, i)), 1, v * .025); pon(M, o.x - 6, y - 6); continue; }
        const w = q - o.cae, y = o.y - abs(sin(min(w, .72) * 8.6)) * 15 * exp(-w * 4), x = o.x + o.s * w * 34; if (w < .62) pon(M, x - 6, y - 6, 1, floor(w * 9) % 2); chispas(o.x, o.y + 4, w, 18, ['#ffffff', '#ffd98c', '#ff7a5e', '#9fe06a'], 78, 130, i + 2); onda(o.x, o.y + 5, w, '#ffd98c', 34, .4, .4);
      }
      const e = ease(t / .3); pon(hoja, -10 + sin(t * 1.8) * 2, -hoja.height * (1 - e)); for (let i = 0; i < 9; i++) { const q = t - .3 - hash(i, 2) * 1.1; if (q > 0) F(i % 2 ? '#9fe06a' : '#5c9a4c', hash(i, 1) * W + sin(q * 4 + i) * 8, hoja.height * .7 + q * 55, 3, 1); }
    } };
  };
  const g_ = (a, f) => { const g = U.g; g.globalAlpha *= a; f(); g.globalAlpha = 1; };

  // las bolas de ’s Gravesande: al doble de velocidad, el hoyo es cuatro veces más hondo
  D.chatelet = K => {
    const { W, H } = U, h = min(100, round(H * .4)), Y = round(K.salto ? H * .62 : lim(K.cy + 24, H * .42, H - h - 8)), dx = min(64, W * .29), e = document.createElement('canvas'), p = h * .078; e.width = W; e.height = h; { const q = e.getContext('2d'); q.fillStyle = '#a8553f'; q.fillRect(0, 0, W, h); const r = dado(9); Pincel.vetas(q, r, 0, 0, W, h, ['#b8654a', '#94452f', '#c4735a', '#8a3a30', '#b05c44'], W * h / 14, 4, 30); q.fillStyle = '#5a2430'; q.fillRect(0, h - 4, W, 4); Pincel.canto(q, r, 0, 0, W, false, '#ffc49a', .94, 14); Pincel.canto(q, r, 0, 1, W, false, '#e08c68', .8, 10); }
    const q = e.getContext('2d'), B = rango(3, i => ({ x: round(W / 2 + (i - 1) * dx), v: i + 1, t0: .12 + i * .2, n: p * (i + 1) ** 2, cae: .42 })); B.forEach((b, i) => { K.son('madera', b.t0 + b.cae, { tono: 1.35 - i * .4, vol: .6 + i * .5 }); K.cuando(b.t0 + b.cae, () => { for (let y = 0; y < b.n; y++) { const w = 7 - (y > b.n - 4 ? (y - b.n + 4) * 1.4 : 0) + (hash(y, i) < .3 ? 1 : 0); q.clearRect(b.x - round(w), y, round(w * 2), 1); q.fillStyle = '#5a2430'; q.fillRect(b.x - round(w) - 1, y, 1, 1); q.fillStyle = '#ffb48a'; q.fillRect(b.x + round(w), y, 1, 1); } if (i === 2) K.tiembla(3); }); });
    return { d: 2.3, velo: .86, ventanas: false, f(t) {
      const a = ease(t / .22), y1 = Y + (1 - a) * (H - Y); F('#3a1430', 0, y1 + 2, W, h - 6); pon(e, 0, y1); for (const [i, b] of B.entries()) {
        const s = t - b.t0; if (s < 0) continue; const y0 = Y - 24 * b.v * b.v * min(1, H / 422) - 10, k = min(1, s / b.cae), y = s < b.cae ? mez(y0, Y - 6, k * k) : min(Y + b.n - 7, Y - 6 + (s - b.cae) * 420), C = ['#6a2f8a', '#a04cc0', '#d47cf0', '#f6c6ff', '#ffffff']; if (s < b.cae + .1) for (let j = 1; j < 3 + b.v * 3; j++) { g_(1 - j / (4 + b.v * 3), () => bola('#c86cf0', b.x, y - j * (2 + b.v * 1.6), 6 - j * .35)); }
        esfera(C, b.x, y, 6.4); const w = s - b.cae; chispas(b.x, Y, w, 10 + i * 10, ['#ffd8b0', '#e08c68', '#a8553f'], 50 + i * 30, 160, i); onda(b.x, Y, w, '#ffe0c0', 16 + i * 12, .4, .3);
        if (w > .12) { const n = brota((w - .12) / .3), z = 2, T = String(b.v * b.v); L('#ffe9ff', b.x + 12, Y + 1, b.x + 12, Y + b.n * n); F('#ffe9ff', b.x + 10, Y, 5, 1); F('#ffe9ff', b.x + 10, Y + b.n * n, 5, 1); cifra('#ffe9ff', T, b.x + 17, Y + b.n * n / 2 - 5, z); }
      }
      // las tres huellas caen sobre la misma parábola: v²
      const w = suave(t, 1.18, 1.7), en = v => [W / 2 + (v - 2) * dx, Y + p * v * v - 1]; if (w > 0) { const T = rango(ceil(48 * w) + 1, i => en(i / 48 * 3.25)), [x, y] = T.at(-1); P('#5a2430', T.map(q => [q[0], q[1] + 2]), 2); P('#ffe07a', T, 2); for (let k = 0; k < 3; k++) { const q = en((t * 1.7 + k * 1.08) % 3.25); if (q[0] < x) { luz('#fff0a0', ...q, 12, .7); F('#ffffff', q[0] - 1, q[1] - 1, 3, 3); } } if (w < 1) { luz('#ffe07a', x, y, 18, .9); bola('#ffffff', x, y, 2.4); } }
    } };
  };

  // un estrechamiento: donde el aire se aprieta, corre más. Y se lo lleva todo por delante
  D.bernoulli = K => {
    const { W, H } = U, up = K.salto, A = up ? W : H, B = up ? H : W, n = round(A / 1.25), am = min(.46, 62 / A), c0 = up ? K.b[0].cx : K.cy, S = rango(n, i => ({ y: (i + hash(i, 1)) / n * A * 1.3 - A * .15, x: hash(i, 2) * B, l: .6 + hash(i, 3) })), C = ['#3c6fb0', '#5aa0dc', '#8fd4f6', '#d6f6ff', '#ffffff'];
    const w = x => 1 - am * exp(-(((x - B * .5) / (B * .2)) ** 2)), V = [K.Q, ...(K.T || [])].filter(Boolean); if (!up) V.forEach((e, i) => K.anima(e, [{ transform: 'none' }, { transform: 'translate(-10px,2px) rotate(-1.2deg)', offset: .22 }, { transform: 'translate(24vw,-14px) rotate(3deg)', offset: .5 }, { transform: 'translate(125vw,-90px) rotate(16deg)' }], { delay: 420 + i * 120, duration: 780, easing: 'ease-in' })); else K.anima(K.Q, [{ transform: 'none' }, { transform: 'translateY(-14px)', offset: .5 }, { transform: 'none' }], { duration: 1300, easing: 'ease-in-out' });
    K.son('viento', 0, { tono: 1.15 });
    return { d: 1.95, velo: .5, ventanas: !up, f(t, u) {
      const a = suave(u, 0, .16) * (1 - suave(u, .84, 1)); for (const [i, s] of S.entries()) { const v0 = 150 + 330 * suave(u, .05, .5); let x = s.x; const v = v0 * (.55 + s.l * .5) * (1 + (1 / w(x) - 1) * .55 / am) * (B / 300 + .4); s.x += v * U.dt; if (s.x > B + 60) s.x -= B + 60 + hash(i, floor(t * 9)) * B * .5; x = s.x; const l = 8 + v * .075 * s.l, k = lim((1 / w(x) - 1) * 1.6 / am * .9 + s.l * .9, 0, 4.99); g_(a * (.45 + .55 * s.l / 1.6), () => { let px, py; for (let j = 0; j <= 4; j++) { const q = x - l * j / 4, z = c0 + (s.y - c0) * w(q) + sin(q * .03 + i) * 1.5, X = up ? z : q, Y = up ? H - q : z; if (j) L(C[floor(k)], px, py, X, Y); px = X; py = Y; } }); }
      for (let i = 0; i < 13; i++) { const q = (t * (.62 + hash(i, 4) * .5) - hash(i, 5) * .7) * 1.15, x = q * B, z = c0 + (hash(i, 6) - .5) * A * .86 * w(x) + sin(t * 7 + i) * 7; if (q < 0 || q > 1.05) continue; const X = up ? z : x, Y = up ? H - x : z, r = floor(t * 12 + i) % 4; F(i % 3 ? '#f6e8ca' : '#ffd98c', X, Y, [6, 4, 2, 4][r], [4, 2, 5, 3][r]); F('#cfa878', X, Y + [3, 1, 4, 2][r], [6, 4, 2, 4][r], 1); }
    } };
  };

  // subir todo lo posible sin salirse del camino: el máximo está donde los dos gradientes van en la misma dirección
  D.lagrange = K => {
    const { W, H } = U, R = min(W, H * .92), X = K.cx, Y = K.cy, G = [[.32, -.3, .52, 1], [-.62, .64, .38, .38], [-.45, -.62, .36, .5], [.6, .86, .34, .5]], f = (a, b) => G.reduce((s, [x, y, r, h]) => s + h * exp(-((a - x) ** 2 + (b - y) ** 2) / (r * r)), 0), cam = s => { const a = mez(-1.14, 1.14, s); return [a, .1 + .42 * a * a - .1 * a]; }, C = ['', '#12352c', '#16483a', '#1d5f48', '#2a7a56', '#3f9862', '#62b86e', '#94d680', '#d2f29a'];
    let m = 0, s1 = 0; for (let i = 0; i <= 200; i++) { const q = cam(i / 200), v = f(q[0], q[1]); if (v > m) { m = v; s1 = i / 200; } } const px = (a, b) => [X + a * R * .52, Y + b * R * .52], gr = (a, b) => [(f(a + .01, b) - f(a - .01, b)) / .02, (f(a, b + .01) - f(a, b - .01)) / .02], cap = K.letra ? K.capa('fx-letra', K.letra) : null; if (cap) { cap.style.opacity = 0; const q = px(...cam(s1)); K.anima(cap, [{ opacity: 0, transform: 'translate(-50%,-50%) scale(.3)' }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1.15)', offset: .3 }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1)' }], { delay: 1250, duration: 520 }); cap.style.left = X * U.z + 'px'; cap.style.top = Y * U.z + 'px'; } K.son('listo', 1.25, { tono: .9 });
    // las curvas de nivel no cambian: se calculan una vez
    const N = []; for (let k = 1; k < 9; k++) { const v = k / 8.6; for (const [x, y] of k > 4 ? [[.32, -.3]] : [[.32, -.3], [-.62, .64], [-.45, -.62], [.6, .86]]) if (f(x, y) >= v) for (let i = 0; i < 160; i++) { const q = i / 160 * TAU; let r0 = 0, r1 = 1.1; for (let j = 0; j < 9; j++) { const r = (r0 + r1) / 2; f(x + cos(q) * r, y + sin(q) * r) > v ? r0 = r : r1 = r; } if (r0 <= 1.05) N.push([...px(x + cos(q) * r0, y + sin(q) * r0), i + k * 3]); } } let hecho = false;
    // la altura en una malla, para seguir cualquier curva de nivel (cuadrados marchantes)
    const m0 = 76, pm = i => -1.3 + 2.6 * i / m0, V = rango((m0 + 1) ** 2, i => { const a = pm(i % (m0 + 1)), b = pm(floor(i / (m0 + 1))); return hypot(a, b * .84) > 1.2 ? NaN : f(a, b); }), nivel = (h, w) => { for (let j = 0; j < m0; j++) for (let i = 0; i < m0; i++) { const o = j * (m0 + 1) + i, E = [[i, j, V[o]], [i + 1, j, V[o + 1]], [i + 1, j + 1, V[o + m0 + 2]], [i, j + 1, V[o + m0 + 1]]], C = []; for (let k = 0; k < 4; k++) { const [x, y, p] = E[k], [x1, y1, r] = E[(k + 1) % 4]; if (p > h !== r > h && p === p && r === r) { const u = (h - p) / (r - p); C.push(px(pm(x + (x1 - x) * u), pm(y + (y1 - y) * u))); } } for (let k = 0; k + 1 < C.length; k += 2) L('#ffffff', ...C[k], ...C[k + 1], w); } };
    return { d: 2.35, velo: .72, f(t, u) {
      const a = suave(u, 0, .12) * (1 - suave(u, .9, 1)); g_(a, () => campo('lag', hecho ? null : (x, y) => { const p = (x - X) / (R * .52), q = (y - Y) / (R * .52), v = f(p, q), b = hypot(p, q * .84); return b > 1.24 + .12 * nube(x * .07, y * .07) ? 0 : .115 + lim(v * .83 + (nube(x * .06, y * .11) - .5) * .13, 0, .88); }, C, X - R * .72, Y - R * .8, R * 1.44, R * 1.6)); hecho = true;
      const fa = floor(t * 24); for (const [o, L_] of [[.32, 0], [.95, 1]]) g_(a * o, () => { for (const [x, y, i] of N) if (((i + 160 - fa % 160) % 8 < 3) == L_) F('#eaffd0', x, y); });
      const n = suave(t, .1, .55), T = []; for (let i = 0; i <= 80 * n; i++) T.push(px(...cam(i / 80))); g_(a, () => { P('#5a3410', T.map(q => [q[0], q[1] + 1]), 2); P('#ffc84a', T, 2); });
      const s = mez(.06, s1, suave(t, .5, 1.25)), q = cam(s), [x, y] = px(...q), v = gr(...q), l = hypot(...v) || 1, e = .01, c1 = cam(s + e), c0 = cam(s - e); let nx = c1[1] - c0[1], ny = -(c1[0] - c0[0]); const z = hypot(nx, ny); nx /= z; ny /= z; if (nx * v[0] + ny * v[1] < 0) { nx = -nx; ny = -ny; } // la curva de nivel que pasa por el punto: en el máximo, toca el camino sin cortarlo
      if (t > .45) g_(a * (t > 1.25 ? .8 + .2 * sin(t * 16) : .85), () => nivel(f(...q), t > 1.25 ? 2 : 1));
      if (t > .45) g_(a, () => { flecha('#ffd98c', x, y, x + nx * 30, y + ny * 30, 2, 6); flecha('#c8ff9a', x, y, x + v[0] / l * 44, y + v[1] / l * 44, 2, 6); bola('#1d1233', x, y, 5); bola('#ffffff', x, y, 3.6); });
      onda(...px(...cam(s1)), t - 1.25, '#ffffff', R * .5, .6); chispas(...px(...cam(s1)), t - 1.25, 26, ['#ffffff', '#ffd98c', '#94d680'], 90, 30);
    } };
  };

  // el retrato de fases del péndulo, dibujado por trescientos péndulos a la vez
  D.hamilton = K => {
    const { W, H } = U, N = 330, A = W / 2 / min(4.4, W / H > 1 ? 7 : 4.1), B = H / 2 / 2.95, S = rango(N, i => ({ q: (hash(i, 1) - .5) * W / A, p: (hash(i, 2) - .5) * H / B, n: hash(i, 3) })), Q = estela('ham', 1), CO = ['#2f49d8', '#4a74ff', '#62b4ff', '#a8e6ff', '#ffffff', '#ffd98c', '#ff9ad0', '#c86cf0'];
    const paso = h => { for (const s of S) { const x0 = W / 2 + s.q * A, y0 = H / 2 - s.p * B, pm = s.p - h / 2 * sin(s.q); s.q += h * pm; s.p = pm - h / 2 * sin(s.q); const x = W / 2 + s.q * A, y = H / 2 - s.p * B; if (x < -4 || x > W + 4) { s.q += s.q > 0 ? -W / A - .02 : W / A + .02; continue; } const E = s.p * s.p / 2 - cos(s.q), k = E < 1 ? lim(floor((E + 1) / 2 * 4.4), 0, 4) : lim(5 + floor((E - 1.15) * .9), 5, 7); Q.fillStyle = CO[k]; const n = max(1, ceil(max(abs(x - x0), abs(y - y0)))); for (let i = 0; i < n; i++) Q.fillRect(round(mez(x0, x, i / n)), round(mez(y0, y, i / n)), 1, 1); } };
    K.son('polvo', .05, { tono: .75, vol: .9 });
    return { d: 2.3, velo: .78, ventanas: false, f(t, u) {
      estela('ham', .045); for (let i = 0; i < 3; i++) paso(U.dt * .95 * suave(u, 0, .2)); const a = 1 - suave(u, .88, 1); F(al('#7f92e6', .35 * a), 0, H / 2, W, 1); F(al('#7f92e6', .35 * a), W / 2, 0, 1, H); g_(a, () => ve('ham'));
      // la separatriz y el péndulo que le corresponde al punto blanco
      const n = suave(t, .2, 1.1); g_(a, () => { for (let k = -2; k <= 2; k++) for (const s of [1, -1]) for (let i = 0; i < 70 * n; i++) { const q = -PI + i / 70 * TAU, x = W / 2 + (q + k * TAU) * A; if (x > 0 && x < W) F('#fff6e0', x, H / 2 - s * 2 * cos(q / 2) * B, 1, 1); } }); if (K.e.length || 1) for (const s of S.slice(0, 2)) bola('#ffffff', W / 2 + s.q * A, H / 2 - s.p * B, 2.4);
    } };
  };

  // la peonza, dibujada por rodajas, y la rosa que deja su eje
  const trompo = (x, y, z, th, ph, ps, C) => { const e = .42, a = [sin(th) * cos(ph), sin(th) * sin(ph), cos(th)], u = [cos(th) * cos(ph), cos(th) * sin(ph), -sin(th)], v = [-sin(ph), cos(ph), 0], X = q => x + q[0] * z, Y = q => y + (q[1] * e - q[2] * sqrt(1 - e * e)) * z, R = h => h < 9 ? h * 1.32 : h < 13 ? 11.9 - (h - 9) * .2 : h < 16 ? 11 - (h - 13) * 2.6 : 1.7; for (let h = 0; h <= 25; h += .5) { const r = h > 24 ? 2.4 : R(h), k = floor(h * .5) % 2, M = []; for (let i = 0; i < 18; i++) { const q = i / 18 * TAU; M.push([h * a[0] + r * (cos(q) * u[0] + sin(q) * v[0]), h * a[1] + r * (cos(q) * u[1] + sin(q) * v[1]), h * a[2] + r * cos(q) * u[2]]); } poli(h > 15.5 ? C[4] : h > 12.5 ? C[3] : h > 9 ? C[2] : h > 5 ? (k ? C[1] : C[5]) : C[0], M.map(q => [X(q), Y(q)])); if (h > 8 && h < 13) for (let i = 0; i < 5; i++) { const q = ps + i * TAU / 5; F(C[6], X([h * a[0] + r * (cos(q) * u[0] + sin(q) * v[0]), 0, 0]), Y([0, h * a[1] + r * (cos(q) * u[1] + sin(q) * v[1]), h * a[2] + r * cos(q) * u[2]]), 2, 1); } } return [X([25 * a[0], 0, 0]), Y([0, 25 * a[1], 25 * a[2]])]; };
  const cara = (x, y, z, th, ph, ps) => { const e = .42, a = [sin(th) * cos(ph), sin(th) * sin(ph), cos(th)], u = [cos(th) * cos(ph), cos(th) * sin(ph), -sin(th)], v = [-sin(ph), cos(ph), 0], p = (h, r, q) => { const c = cos(q), s = sin(q); return [x + (h * a[0] + r * (c * u[0] + s * v[0])) * z, y + ((h * a[1] + r * (c * u[1] + s * v[1])) * e - (h * a[2] + r * c * u[2]) * sqrt(1 - e * e)) * z]; }; for (let i = 0; i < 8; i += 2) { const q = ps + i * TAU / 8, M = [p(13.1, 2, q)]; for (let j = 0; j <= 4; j++) M.push(p(13.1, 10.6, q + j * TAU / 32)); poli('#e0508a', M); } };
  D.kovalevskaya = K => {
    const { W, H } = U, z = (H < 180 ? 1.2 : W < 260 ? 1.55 : 2.1) * (K.salto ? 1.5 : 1), f = K.salto ? { x: W * .1, y: H * .5, w: W * .8, h: H * .16, cx: W / 2, cy: H * .6 } : K.e[0] || K.b[0], C = ['#ffd27a', '#e0508a', '#ff7fb4', '#ffb4d2', '#fff0d0', '#b8346c', '#ffffff'], O = K.o.length ? K.o : [f], V = [[W * .5, H * .2], ...baraja(O.filter(o => o !== f), dado(5)).slice(0, 2).map((o, i) => [o.x + o.w * (i % 2 ? .28 : .74), o.cy + 5]), [f.x + f.w * (K.e.length ? .82 : .5), f.cy + (K.e.length ? 7 : 2)]], n = V.length - 1, q = estela('kov', 1);
    const en = s => { s = lim(s, 0, .9999) * n; const i = floor(s), u = s - i, p = k => V[lim(k, 0, n)], c = j => { const [a, b, d, e] = [p(i - 1)[j], p(i)[j], p(i + 1)[j], p(i + 2)[j]]; return .5 * (2 * b + (d - a) * u + (2 * a - 5 * b + 4 * d - e) * u * u + (3 * b - a - 3 * d + e) * u * u * u); }; return [c(0), c(1)]; }; let pe; const d = K.breve ? 1.5 : 2.5; K.son('para', d - .55, { vol: .7 });
    return { d, velo: .6, f(t, u) {
      const s = suave(u, .02, .74), [x, y] = en(s), th = .3 + .2 * abs(sin(t * 3.4)) * (1 - s * .7), ph = t * 10.5, ps = t * 34 * (1 - .72 * suave(u, .6, 1)); estela('kov', .012); const a = [x + (sin(th) * cos(ph)) * 25 * z, y + (sin(th) * sin(ph) * .42 - cos(th) * .907) * 25 * z]; if (pe) { const G0 = U.g, Q = q; Q.fillStyle = '#ff9ecb'; const m = max(1, ceil(hypot(a[0] - pe[0], a[1] - pe[1]))); for (let i = 0; i < m; i++) { Q.fillStyle = i % 5 ? '#ff9ecb' : '#fff0f8'; Q.fillRect(round(mez(pe[0], a[0], i / m)), round(mez(pe[1], a[1], i / m)), 2, 1); } } pe = a; g_(1 - suave(u, .9, 1), () => ve('kov'));
      g_(.45, () => bola('#0a0420', x + 5, y + 1, 13 * z * .8, 4 * z * .6)); if (u > .74) { onda(x, y, (u - .74) * d, '#ffd9ec', 46, .5, .4); if (K.e[0]) marco('#ffe07a', f, t); } trompo(x, y, z, th, ph, ps, C); cara(x, y, z, th, ph, ps); { const e = .42, a0 = [sin(th) * cos(ph), sin(th) * sin(ph), cos(th)], b = h => [x + a0[0] * h * z, y + (a0[1] * e - a0[2] * .907) * h * z]; L('#fff0d0', ...b(13), ...b(25), max(1, round(z * 1.5))); bola('#ffffff', ...b(25.5), z * 1.5); }
    } };
  };

  // quién está en el centro: vistos desde la Tierra, los planetas hacen rizos. Con el Sol en medio, los rizos son círculos
  D.copernico = K => {
    const { W, H } = U, X = K.rueda ? K.b[0].cx : W / 2, Y = K.rueda ? K.b[0].cy : H * .47, R = min(W, H) * .5 / 1.72 * (W > H * 1.2 ? 1.02 : 1), G = [[.39, 4.15, '#d8b48c', 2], [.72, 1.63, '#ffe0a0', 3.4], [1, 1, '#5fb4ff', 4], [1.52, .53, '#ff7a4f', 3], [2.35, .2, '#f0c08a', 6.5]].map(([a, w, c, r], i) => ({ a, w, c, r, f: i * 2.1 + .4 })), p = (o, s) => [cos(o.f + s * o.w) * o.a, sin(o.f + s * o.w) * o.a], E = G[2];
    K.son('mecanismo', .1, { vol: .9 });
    return { d: 2.7, velo: .84, ventanas: false, f(t, u) {
      const s = t * 2.3, l = 1 - suave(t, 1.1, 1.8), a = 1 - suave(u, .93, 1), ee = p(E, s); cielo(t, 80, .6 * a); luz('#ffb84a', X - ee[0] * l * R, Y - ee[1] * l * R, 26 + 5 * sin(t * 5), .8 * a);
      for (const o of [...G, { sol: 1 }]) { if (o === E && l > .02 && l > .98) continue; const c = o.sol ? '#ffb84a' : o.c, n = o === G[4] ? 420 : 260, M = o === G[4] ? 15 : o === G[3] ? 13 : 7; let q0; for (let i = 0; i <= n * suave(t, 0, .5); i++) { const v = s - i * M / n; if (o.sol && l < .02) break; const q = o.sol ? [0, 0] : p(o, v), e = p(E, v), x = X + (q[0] - e[0] * l) * R, y = Y + (q[1] - e[1] * l) * R; if (q0) g_(a * (1 - i / n) * .85, () => L(c, q0[0], q0[1], x, y, i < n * .16 ? 2 : 1)); q0 = [x, y]; } }
      const S = [X - ee[0] * l * R, Y - ee[1] * l * R]; esfera(['#c8602a', '#f0983a', '#ffc85a', '#ffe99a', '#fffbe0'], S[0], S[1], 9 * brota(t / .3), (b, c) => nube(b * 3 + t * 3, c * 3) > .75 ? '#ffd46a' : 0); for (const o of G) { const q = p(o, s); esfera([tono(o.c, -.55), tono(o.c, -.25), o.c, tono(o.c, .4)], X + (q[0] - ee[0] * l) * R, Y + (q[1] - ee[1] * l) * R, o.r, o === E ? (b, c, k) => nube(b * 2 + t * 3, c * 2 + 5) > .55 ? k > .5 ? '#8fe07a' : '#3f8a4a' : 0 : o === G[4] ? (b, c, k) => abs(c + .1) < .16 || abs(c - .5) < .1 ? '#b8764a' : 0 : 0); }
      onda(X, Y, t - 1.7, '#ffe99a', min(W, H) * .6, .7);
    } };
  };

  // áreas iguales en tiempos iguales: cada gajo tarda lo mismo
  D.kepler = K => {
    const { W, H } = U, v = H > W, e = .6, a = (v ? H : W) * .46, b = a * sqrt(1 - e * e), k = min(1, (v ? W * .47 : H * .47) / b), X = W / 2, Y = H * .48, T = K.breve ? 1.15 : 1.7, n = 9, pt = E => { const p = [a * k * (cos(E) - e), b * k * sin(E)]; return v ? [X - p[1], Y + p[0] + a * k * e * .55] : [X + p[0] + a * k * e * .55, Y + p[1]]; }, fo = v ? [X, Y + a * k * e * .55] : [X + a * k * e * .55, Y], M0 = PI, en = t => kep(((M0 + t / T * TAU) % TAU + TAU) % TAU, e) + TAU * floor((M0 + t / T * TAU) / TAU), da = K.b.map(o => { let m = 1e9, r = T * .7; for (let t = T * .3; t < T * .98; t += .02) { const p = pt(en(t)), d = hypot((p[0] - o.cx) * .25, p[1] - o.cy); if (d < m) { m = d; r = t; } } return r; });
    K.b.forEach((_, i) => { if (K.t.length) { K.son('taco', da[i], { tono: 1.2 }); K.cuando(da[i], () => golpea(K, i, 5)); } });
    return { d: T + .45, velo: .74, ventanas: false, dan: i => da[i], f(t, u) {
      const f = 1 - suave(u, .88, 1); cielo(t, 40, .5 * f); for (let i = 0; i < n; i++) { const t0 = i * T / n, q = min(1, (t - t0) / (T / n)); if (q <= 0) break; const M = [fo]; for (let j = 0; j <= 14; j++) M.push(pt(en(t0 + T / n * q * j / 14))); g_(f * (i % 2 ? .42 : .6), () => poli(i % 2 ? '#c8502e' : '#ffb84a', M)); g_(f, () => { L('#ffe0a0', ...fo, ...M[1]); }); }
      g_(f, () => { for (let i = 0; i < 150; i++) if (i % 3) F('#ffd98c', ...pt(i / 150 * TAU)); }); luz('#ffc85a', ...fo, 24, .8 * f); esfera(['#c8602a', '#f0983a', '#ffc85a', '#ffe99a', '#fffbe0'], ...fo, 8 * f); const p = pt(en(min(t, T))); for (let i = 9; i > 0; i--) { const q = pt(en(min(t, T) - i * .013)); g_((1 - i / 10) * .7, () => bola('#8fd4ff', ...q, 5 - i * .4)); } esfera(['#1c4a8a', '#3a80cc', '#6fbcf4', '#d0f0ff'], ...p, 6); K.b.forEach((o, i) => { if (K.t.length) chispas(o.cx, o.cy, t - da[i], 16, ['#ffffff', '#ffe99a', '#ffb84a'], 80, 60, i); });
    } };
  };

  // el atractor de Lorenz: treinta mariposas que salen casi del mismo punto
  D.poincare = K => {
    const { W, H } = U, k = min(W / 46, H / 52) * 1.02, X = W / 2, Y = K.cy, N = 34, S = rango(N, i => [.6 + (i - 17) * 9e-4, .6, 21]), Q = estela('lor', 1), CO = rango(N, i => css(mixc(i < N / 2 ? '#7a4dff' : '#ff8fe0', i < N / 2 ? '#c59bff' : '#ffe0a0', i / N))); const h = .0058; let j = 0;
    const paso = () => { const g2 = abs(S[0][0] - S[N - 1][0]) < 1.2 ? 2 : 1; for (let i = 0; i < N; i++) { const s = S[i], [x, y, z] = s, f = ([x, y, z]) => [10 * (y - x), x * (28 - z) - y, x * y - 8 / 3 * z], a = f(s), b = f([x + a[0] * h / 2, y + a[1] * h / 2, z + a[2] * h / 2]), x1 = x + b[0] * h, y1 = y + b[1] * h, z1 = z + b[2] * h; Q.fillStyle = CO[i]; const px = X + x * k, py = Y - (z - 25) * k, qx = X + x1 * k, qy = Y - (z1 - 25) * k, n = max(1, ceil(max(abs(qx - px), abs(qy - py)))); for (let m = 0; m < n; m++) Q.fillRect(round(mez(px, qx, m / n)), round(mez(py, qy, m / n)), g2, g2); S[i] = [x1, y1, z1]; } };
    K.son('polvo', .1, { vol: .9 });
    return { d: 2.6, velo: .84, ventanas: false, f(t, u) { estela('lor', .014); j += U.dt * 470 * (.75 + .5 * u); while (j > 1) { paso(); j--; } const a = 1 - suave(u, .9, 1); g_(a, () => ve('lor')); for (let i = 0; i < N; i++) { const [x, , z] = S[i]; F('#ffffff', X + x * k - .5, Y - (z - 25) * k - .5, 2, 2); } } };
  };

  // casi a la velocidad de la luz: el cielo se amontona delante, azul por donde vas y rojo por donde vienes, y las longitudes se contraen
  D.lorentz = K => {
    const { W, H } = U, X = W * .5, Y = K.salto || K.rueda ? K.b[0].cy : K.cy, R = hypot(W, H) * .5, S = rango(230, i => ({ c: hash(i, 1) * 2 - 1, f: hash(i, 2) * TAU, b: .4 + .6 * hash(i, 3) })), C = ['#8a1c2e', '#e0453a', '#ff9a6a', '#fff0dc', '#c4e2ff', '#76b0ff', '#8a7dff'], d = K.breve ? 1.5 : 2.05;
    K.b.forEach((b, i) => { if (K.t.length) K.anima(K.T[i], [{ transform: 'none', transformOrigin: '50% 50%' }, { transform: 'translateX(-10px) scaleX(1.02)', transformOrigin: '50% 50%', offset: .16 }, { transform: 'translateX(2vw) scaleX(.62)', transformOrigin: '50% 50%', offset: .52 }, { transform: 'translateX(4vw) scaleX(.015)', transformOrigin: '50% 50%', offset: .8 }, { transform: 'scaleX(0)', transformOrigin: '50% 50%' }], { duration: d * 1000 * .74 + i * 160, easing: 'ease-in', vuelve: true }); }); if (K.k?.e) K.anima(K.k.e, [{ transform: 'none' }, { transform: 'scaleX(.2)', offset: .6 }, { transform: 'none' }], { duration: d * 900, easing: 'ease-in-out' });
    K.son('viento', 0, { tono: 1.35 });
    return { d, velo: .8, dan: i => d * .66 + i * .16, f(t, u) {
      const b = .994 * suave(u, .04, .7), g0 = 1 / sqrt(1 - b * b), f = 1 - suave(u, .9, 1); for (const s of S) { const z = c => { const q = (c + b * .999) / (1 + b * .999 * c); return tan(Math.acos(lim(q, -1, 1)) / 2); }, r = z(s.c) * R * 1.35, r0 = z(s.c - .02 - .3 * b * b) * R * 1.35, D_ = (1 + b * s.c) * g0 / (1 + (g0 - 1) * .8), x = X + cos(s.f) * r, y = Y + sin(s.f) * r; if (r > R * 1.3) continue; const k = lim(floor(3 + (D_ - 1) * 3.6), 0, 6); g_(f * s.b, () => { L(C[k], x, y, X + cos(s.f) * min(r0, r + 34), Y + sin(s.f) * min(r0, r + 34)); F('#ffffff', x, y, 1, 1); }); }
      luz('#8a9dff', X, Y, 46 * b, .7 * f * b); for (const [i, o] of K.t.entries()) { const q = suave(u, .1, .66 + i * .05), w = o.w * sqrt(1 - min(.9998, q * q * q)); for (let j = 1; j < 5; j++) g_(f * .5 * (1 - j / 5) * q, () => { F('#ff5f7a', o.cx - w / 2 - j * 6 * q, o.y + 2, 2, o.h - 4); F('#8fd0ff', o.cx + w / 2 + j * 6 * q, o.y + 2, 2, o.h - 4); }); const v = t - d * .66 - i * .16; if (v > 0 && v < .4) g_(1 - v / .4, () => F('#ffffff', o.cx - 1, o.y - 14 * (1 + v * 4), 2, o.h + 28 * (1 + v * 4))); chispas(o.cx, o.cy, v, 16, ['#ffffff', '#8fd0ff', '#ff8fa0'], 100, 0, i); }
    } };
  };

  // la luz de una estrella, abierta en colores: las líneas que faltan dicen de qué está hecha
  D.payne = K => {
    const { W, H } = U, ap = W > H * 1.1, sx = ap ? W * .17 : W * .5, sy = ap ? H * .3 : H * .13, px = ap ? W * .4 : W * .5, py = ap ? H * .32 : H * .285, by = ap ? H * .56 : H * .43, bh = round(min(46, H * .17)), bx = ap ? W * .3 : 8, bw = ap ? W * .62 : W - 16, Li = K.L || [.12, .24, .33, .47, .62, .74, .9], Rj = document.createElement('canvas'); Rj.width = ceil(bw); Rj.height = bh; { const q = Rj.getContext('2d'), r = dado(5); for (let y = 0; y < bh; y++) for (let x = 0; x < bw;) { const l = 1 + floor(r() * 6); q.fillStyle = Efecto.arco(lim(x / bw + (r() - .5) * .035, 0, 1)); q.fillRect(x, y, l, 1); x += l; } } Li.forEach((_, i) => K.son('tecla', 1.02 + i * .09, { tono: .8 + i * .09, vol: .6 }));
    K.son('destello', .7, { tono: .9 });
    return { d: 2.6, velo: .86, ventanas: false, f(t, u) {
      const a = 1 - suave(u, .92, 1); cielo(t, 60, .6 * a); const s = brota(t / .4) * a, R = min(24, H * .1); luz('#ffc890', sx, sy, R * 2.6, .8 * s); esfera(['#a84a2a', '#e0803c', '#ffb45a', '#ffe09a', '#fffbe8'], sx, sy, R * s, (p, q, k) => { const n = nube(p * 8 + t * 1.6 + 31, q * 9 + 4); return n > .7 ? '#fff6d0' : n < .24 ? '#f0983a' : 0; });
      const l = suave(t, .35, .55), dx = px - sx, dy = py - sy; g_(a, () => { L('#fffbe8', sx + dx * .3, sy + dy * .3, sx + dx * mez(.3, 1, l), sy + dy * mez(.3, 1, l), 2); for (let i = 0; i < 4; i++) { const w = .3 + (t * 1.6 + i / 4) % 1 * .7; if (w < mez(.3, 1, l)) { luz('#ffe9b0', sx + dx * w, sy + dy * w, 9, .7); F('#ffffff', sx + dx * w - 1, sy + dy * w - 1, 4, 3); } } const T = 9; poli('#3f4f9e', [[px - T, py + T * .7], [px + T, py + T * .7], [px, py - T]]); P('#cfe0ff', [[px - T, py + T * .7], [px + T, py + T * .7], [px, py - T], [px - T, py + T * .7]]); });
      const m = suave(t, .5, .85); if (m > 0) { for (let i = 0; i < 60; i++) { const v = i / 59, x = bx + v * bw; g_(a * .42, () => L(Efecto.arco(v), px, py + 6, mez(px, x, m), mez(py + 6, by, m))); const w = (t * 1.9 + hash(i, 4)) % 1, w1 = min(1, w + .16); if (w1 <= m) g_(a * .95, () => L(U.tono(Efecto.arco(v), .35), mez(px, x, w), mez(py + 6, by, w), mez(px, x, w1), mez(py + 6, by, w1))); } if (m > .98) { const v = suave(t, .82, 1.05); U.g.drawImage(Rj, 0, 0, Rj.width, ceil(bh * v), round(bx), round(by), Rj.width, ceil(bh * v)); F('#0a0618', bx - 2, by - 2, bw + 4, 2); F('#0a0618', bx - 2, by + bh * v, bw + 4, 2); } }
      Li.forEach((q, i) => { const v = t - 1.02 - i * .09; if (v < 0) return; const x = bx + q * bw, n = ease(v / .16); F('#0a0618', x - 1, by + bh * (1 - n) / 2, 3, bh * n); if (v < .3) { g_(1 - v / .3, () => F('#ffffff', x, by - 10 * n, 1, bh + 20 * n)); chispas(x, by + bh, v, 5, ['#ffffff', Efecto.arco(q)], 40, 60, i); } if (v > .3) { const w = lim((v - .3) * 2.4, 0, 1); g_((1 - w) * a, () => F(Efecto.arco(q), x, by + bh + w * H * .4, 1, 9)); } });
    } };
  };

  // la galaxia gira igual de rápido por dentro que por fuera: algo que no se ve la está sujetando
  D.rubin = K => {
    const { W, H } = U, R = min(W * .56, H * .5), X = K.salto ? W / 2 : K.cx, Y = K.salto ? H * .46 : K.cy, S = rango(1500, i => { const b = hash(i, 9) < .22, r = b ? abs(hash(i, 1) + hash(i, 2) - 1) * .22 : .08 + .92 * hash(i, 1) ** .72, m = floor(hash(i, 4) * 2) * PI; return { r, a: b ? hash(i, 3) * TAU : m - log(r + .06) * 2.5 + (hash(i, 3) + hash(i, 5) - 1) * (.85 - r * .3), c: b || r < .16 ? ['#fff4d0', '#ffd98c', '#ffb87a'][i % 3] : ['#8fb4ff', '#cfe0ff', '#ffffff', '#ff9ad0', '#6f8cff'][floor(hash(i, 6) * 5)], l: hash(i, 7) < .5 ? 2 : 1 }; }), CH = ['', '#1d1450', '#2c1d72', '#43299a', '#6340c8', '#8a62ee'];
    K.son('polvo', 0, { tono: .85, vol: .8 }); K.son('abismo', .6, { desde: .55, vol: .35 });
    return { d: 2.6, velo: .84, ventanas: false, f(t, u) {
      const a = ease(t / .4) * (1 - suave(u, .92, 1)), h = suave(t, .75, 1.5); cielo(t, 60, .5 * a); if (h > 0) g_(a, () => campo('halo', (x, y) => { const p = (x - X) / R, q = (y - Y) / R / .82, r = hypot(p, q), n = nube(p * 4 + t * .3, q * 4 - t * .2) * .6 + nube(p * 9, q * 9 + t * .4) * .4; return r > 1.32 * h ? 0 : (exp(-((r - .78) ** 2) / .16) * .62 + .16) * (.55 + n * .8) * (r > 1.2 * h ? .5 : 1); }, CH, X - R * 1.35, Y - R * 1.12, R * 2.7, R * 2.24));
      for (const s of S) { const w = .62 / max(.12, s.r), q = s.a + t * w * 1.25, x = cos(q) * s.r, y = sin(q) * s.r; g_(a, () => F(s.c, X + x * R * .98 + y * R * .16, Y + y * R * .46 - x * R * .2, s.l, 1)); } luz('#ffe0a0', X, Y, R * .3, .75 * a);
      if (t > .9) for (const [i, r] of [.3, .56, .82].entries()) { const n = ease((t - .9 - i * .14) / .25); if (n <= 0) continue; const q = i * 2.2 + t * .62 / r * .5, x = cos(q) * r, y = sin(q) * r, xx = X + x * R * .98 + y * R * .16, yy = Y + y * R * .46 - x * R * .2, vx = -sin(q), vy = cos(q); g_(a, () => { bola('#ffffff', xx, yy, 2.2); flecha('#ffe07a', xx, yy, xx + (vx * .98 + vy * .16) * 25 * n, yy + (vy * .46 - vx * .2) * 25 * n, 1, 4); }); }
    } };
  };

  // enero de 1610: Júpiter por el anteojo, cuatro puntos que van y vienen, y la libreta en la que los apuntó
  D.galileo = K => {
    const { W, H } = U, ap = W > H * 1.1, R = ap ? H * .36 : min(W * .43, H * .23), X = ap ? W * .32 : W / 2, Y = ap ? H * .5 : H * .33, G = [[1.75, 1, 0], [2.7, .5, 1.6], [4.1, .25, 3.4], [6.6, .107, 5.2]], r = R * .2, x_ = (g, s) => G[g][0] * r * .72 * sin(G[g][2] + s * G[g][1] * 6), CJ = ['#6a3a2a', '#a8684a', '#d8a070', '#f2cfa0', '#fff0d2'], nx = ap ? W * .71 : W / 2, ny = ap ? H * .22 : H * .63, dy = ap ? H * .11 : 17; rango(5, i => K.son('tecla', .75 + i * .28, { vol: .5, tono: 1 + i * .06 }));
    return { d: 2.7, velo: .84, ventanas: false, f(t, u) {
      const a = ease(t / .35) * (1 - suave(u, .93, 1)), q = R * a, s = t * .62, ac = mez(.22, 1, suave(t, .1, .85)), vx = sin(t * 2.1) * 2.4, vy = cos(t * 1.7) * 1.8; bola('#04061a', X, Y, q + 5); aro('#8a5a34', X, Y, q + 5, q + 5, 2); aro('#ffc890', X, Y, q + 6, q + 6, 1, 3.4, 5.2); bola('#0c1440', X, Y, q);
      for (let i = 0; i < 26; i++) { const p = hash(i, 1) * TAU, m = sqrt(hash(i, 2)) * q * 2.2 * ac; if (m > q * .95) continue; F(al('#cfe0ff', .5), X + cos(p) * m + vx * .2, Y + sin(p) * m + vy * .2); }
      const en = (g, s) => { const h = G[g][2] + s * G[g][1] * 6, x = x_(g, s) * ac; return [X + vx + x, Y + vy + x * .06 + cos(h) * G[g][0] * r * .06 * ac, cos(h) > 0]; }, dentro = p => hypot(p[0] - X, p[1] - Y) < q - 5, luna = (g, del) => { const p = en(g, s); for (let i = 12; i > 0; i--) { const o = en(g, s - i * .02); if (o[2] === del && dentro(o)) g_((1 - i / 13) * .8, () => F(['#ffe0a0', '#ffffff', '#bfe0ff', '#ffc0a0'][g], o[0] - 1, o[1], 2, 1 + (i < 6))); } if (p[2] !== del || !dentro(p)) return; luz('#fff0c0', p[0], p[1], 9, .8); F('#ffffff', p[0] - 1, p[1] - 1, 3, 3); for (let i = 0; i < 5; i++) onda(p[0], p[1], t - .75 - i * .28, '#ffe0a0', 9, .24); };
      for (let g = 0; g < 4; g++) for (let i = 0; i < 70; i++) { const p = en(g, i / 70 * TAU / (G[g][1] * 6)); if (dentro(p)) F(al('#8fa8ff', .4), p[0], p[1]); } for (let g = 0; g < 4; g++) luna(g, false); esfera(CJ, X + vx, Y + vy, r * a * ac, (p, c, k) => { const b = c + nube(p * 3 + t * 1.4, c * 6) * .12; if (hypot((p - ((t * .5) % 2.4 - 1.2)) * 1.2, (c - .38) * 2.6) < .24) return '#c8452e'; return abs(b + .2) < .1 || abs(b - .32) < .12 || abs(b - .72) < .07 ? k > .45 ? '#c07a4e' : '#7a4430' : 0; }); for (let g = 0; g < 4; g++) luna(g, true);
      // el cuaderno: * * O *
      g_(a, () => { const w = ap ? W * .28 : W * .78, h = dy * 5 + 12; F('#6e4a3e', nx - w / 2, ny - 8, w, h + 2); F('#f6e8ca', nx - w / 2, ny - 8, w, h); trazos(['#f9eed6', '#f2e1be', '#efdcb6'], nx - w / 2 + 1, ny - 7, w - 2, h - 2, 60, 3, 4, 20); for (let i = 0; i < 5; i++) { const v = t - .75 - i * .28; if (v < 0) break; const y = ny + i * dy, e = w / 2 / (6.6 * r * .72) * .92; aro('#2a1b3e', nx, y + 2, 4, 4, 1); for (let g = 0; g < 4; g++) { if (v < g * .05) continue; const x = nx + x_(g, .465 + i * .174) * e; if (abs(x - nx) < 7) continue; L('#2a1b3e', x - 2, y + 2, x + 2, y + 2); L('#2a1b3e', x, y, x, y + 4); F('#2a1b3e', x - 1, y + 1); F('#2a1b3e', x + 1, y + 3); F('#2a1b3e', x + 1, y + 1); F('#2a1b3e', x - 1, y + 3); } } });
    } };
  };

  // pares que nacen en el borde: una cae y la otra se escapa. El agujero pierde masa, se calienta y se evapora
  D.hawking = K => {
    const { W, H } = U, br = K.breve, X = br || K.salto || K.rueda ? K.b[0].cx : W / 2, Y = br || K.salto || K.rueda ? K.b[0].cy : K.cy, R0 = br ? K.b[0].h * .62 : min(W, H) * .17, d = br ? 1.25 : 2.35, CT = ['#7a1c24', '#d8402e', '#ff8a3c', '#ffd070', '#fff6d8', '#d8ecff'], N = br ? 40 : 170, t1 = d * .8; if (K.t.length) K.anima(K.T[0], [{ filter: 'var(--v)' }, { filter: 'var(--v) brightness(1.5) saturate(1.4)', offset: .6 }, { filter: 'var(--v)' }], { duration: d * 1000 });
    K.son('abismo', 0, { desde: .4, vol: br ? .45 : .7, dura: t1 }); K.son('destello', t1, { tono: 1.1 });
    return { d, velo: br ? .3 : .86, ventanas: br, dan: () => t1, f(t, u) {
      const q = max(0, 1 - t / t1), R = R0 * cbrt(q) * brota(t / .3), c = CT[lim(floor((1 - cbrt(q)) * 6.4), 0, 5)], a = 1 - suave(u, .93, 1); if (!br) cielo(t, 60, .6 * a);
      if (q > 0) { luz(c, X, Y, R * 2.6 + 7, .8); for (let i = 0; i < 3; i++) aro(i ? tono(c, -.3 * i) : '#ffffff', X, Y, R + 1 + i, R + 1 + i, 1); for (let i = 0; i < 46; i++) { const p = i / 46 * TAU + t * 1.4, m = R + 3 + nube(i * .7, t * 5) * 7 * (R / R0 + .3); L(i % 2 ? c : tono(c, .4), X + cos(p) * (R + 2), Y + sin(p) * (R + 2), X + cos(p + .16) * m, Y + sin(p + .16) * m); } bola('#02020c', X, Y, R); }
      for (let i = 0; i < N; i++) { const t0 = (i + hash(i, 1)) / N * t1 * .95, v = t - t0; if (v < 0 || v > .9) continue; const r = R0 * cbrt(max(0, 1 - t0 / t1)), p = hash(i, 2) * TAU, e = i / N, cc = CT[lim(floor((1 - cbrt(max(0, 1 - t0 / t1))) * 6.4 + 1), 0, 5)], m = r + 3 + v * (70 + e * 170), w = sin(v * 40 + i) * 2.4; if (m < hypot(W, H)) g_(1 - v / .9, () => { F(cc, X + cos(p) * m - sin(p) * w, Y + sin(p) * m + cos(p) * w, 2, 2); for (let j = 1; j < 6; j++) { const mm = m - j * 2.2, ww = sin((v - j * .016) * 40 + i) * 2.4; F(cc, X + cos(p) * mm - sin(p) * ww, Y + sin(p) * mm + cos(p) * ww, j < 3 ? 2 : 1); } }); if (v < .22) F('#7f92ff', X + cos(p) * (r + 2 - v * 60), Y + sin(p) * (r + 2 - v * 60), 2, 1); }
      onda(X, Y, t - t1, '#ffffff', br ? 60 : min(W, H) * .7, .45); chispas(X, Y, t - t1, br ? 26 : 60, ['#ffffff', '#d8ecff', '#ffd070', '#ff8a3c'], br ? 110 : 190, 20);
    } };
  };

  // F₁·d₁ = F₂·d₂. En las preguntas se cuelgan dos opciones; en lo demás, se mueve el mundo
  D.arquimedes = K => {
    const { W, H } = U, X = W / 2; if (K.e.length === 2) {
      const l = min(W * .36, 120), Y = K.q ? lim(K.q.cy + 6, 60, H - 90) : H * .35, p = K.peso ?? -1, O = [...K.e], iz = O.map((o, i) => U.letra(K, o)); K.son('madera', .2); K.son('taco', 1.2, { tono: .7 });
      return { d: 2.25, velo: .78, f(t, u) {
        const a = ease(t / .25) * (1 - suave(u, .93, 1)), s = max(0, t - .4), m = p < 0 ? 0 : p ? 1 : -1, th = (.27 * m * (1 - exp(-s * 3.2) * cos(s * 9)) + (m ? 0 : .13 * sin(s * 7) * exp(-s * 1.9))), y0 = Y + (1 - a) * 40; g_(a, () => {
          poli('#5a2a3c', [[X - 15, y0 + 38], [X + 15, y0 + 38], [X, y0]]); poli('#e3a05c', [[X - 12, y0 + 36], [X + 12, y0 + 36], [X, y0 + 2]]); L('#ffe3a8', X - 1, y0 + 4, X - 11, y0 + 34); for (let i = -1; i < 3; i++) { const c = ['#4a2430', '#a85f3c', '#d98f4f', '#ffe3a8'][i + 1]; L(c, X - cos(th) * (l + 6), y0 - sin(th) * (l + 6) + 2 - i, X + cos(th) * (l + 6), y0 + sin(th) * (l + 6) + 2 - i); } bola('#ffd98c', X, y0, 3); bola('#a85f3c', X, y0, 1.4);
          for (const j of [0, 1]) { const k = j ? 1 : -1, x = X + cos(th) * l * k, y = y0 + sin(th) * l * k + 2, sw = sin(t * 5 + j) * 3 * exp(-t * .9); L('#f6e8ca', x, y, x - 13 + sw, y + 20); L('#f6e8ca', x, y, x + 13 + sw, y + 20); const bx = x + sw - 14, by = y + 20; F('#5a2a3c', bx - 1, by + 1, 30, 26); F(p === j && t > 1.1 ? '#ffd678' : '#e3a05c', bx, by, 28, 24); trazos(p === j && t > 1.1 ? ['#ffe08e', '#fcc85c'] : ['#d98f4f', '#efb36e'], bx + 1, by + 1, 26, 21, 26, j + 2, 2, 9); F('#ffe3a8', bx, by, 28, 1); F('#a85f3c', bx, by + 22, 28, 2); cifra('#1d1233', iz[j], bx + 8, by + 4, 4); }
        }); if (p >= 0) { const x = X + cos(th) * l * (p ? 1 : -1), y = y0 + sin(th) * l * (p ? 1 : -1) + 34; onda(x, y, t - 1.2, '#ffe07a', 44, .6); chispas(x, y, t - 1.2, 18, ['#ffffff', '#ffe07a', '#e3a05c'], 70, 90); }
      } };
    }
    const Y = K.rueda ? K.b[0].cy : H * .58, l1 = min(W * .27, H * .3), l2 = min(W * .56, H * .75), fx = X + W * .16, R = min(24, H * .1), tierra = (p, q, k, t) => nube(p * 1.7 + t * .5 + 3, q * 1.9 + 7) > .53 ? k > .55 ? '#9fe07a' : k > .35 ? '#5cac58' : '#2f6a4a' : 0; K.son('madera', .5);
    return { d: 2.4, velo: .82, ventanas: false, f(t, u) {
      const a = ease(t / .3) * (1 - suave(u, .93, 1)), q = suave(t, .45, 1.25), th = mez(-.26, .3, brota(q)), sx = fx - l2 * cos(th) * 1, sy = Y - l2 * sin(-th) * -1; cielo(t, 80, .7 * a); g_(a, () => {
        const A = [fx - cos(th) * l2, Y + sin(-th) * l2 * -1], B = [fx + cos(th) * l1, Y + sin(th) * l1 * -1]; poli('#5a2a3c', [[fx - 17, Y + 40], [fx + 17, Y + 40], [fx, Y]]); poli('#e3a05c', [[fx - 14, Y + 38], [fx + 14, Y + 38], [fx, Y + 2]]); L('#ffe3a8', fx - 1, Y + 4, fx - 13, Y + 36); F('#8a5a34', fx - 40, Y + 40, 80, 3); for (let i = 0; i < 4; i++) L(['#ffe3a8', '#d98f4f', '#a85f3c', '#4a2430'][i], A[0], A[1] + i - 2, B[0], B[1] + i - 2); luz('#8fd4ff', B[0], B[1] - R - 3, R * 1.7, .6); esfera(['#0f2a6a', '#1f55a8', '#3a88d8', '#7cc4f6', '#d8f4ff'], B[0], B[1] - R - 2 - max(0, sin((t - 1.2) * 7)) * 7 * exp(-max(0, t - 1.2) * 3) * (t > 1.2 ? 1 : 0), R, (x, y, k) => tierra(x, y, k, t));
        U.g.drawImage(Arte.L.elenco, Arte.cuadro('celebra', t) * 41, SABIOS.arquimedes.i * 32, 41, 32, round(A[0] - 14), round(A[1] - 33 - max(0, sin((t - .25) * 9)) * 12 * (t < .6 ? 1 : 0)), 41, 32); flecha('#ffd98c', A[0] + 4, A[1] + 6, A[0] + 4, A[1] + 24, 2, 5); flecha('#8fd4ff', B[0] + R + 8, B[1] - 4, B[0] + R + 8, B[1] - 4 - 26 * q, 2, 5);
      }); if (K.rueda) aro('#ffe07a', K.b[0].cx, K.b[0].cy, K.b[0].w / 2 + 3, K.b[0].w / 2 + 3, 1, t * 3, t * 3 + 1.4);
    } };
  };
})();
