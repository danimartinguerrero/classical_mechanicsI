// Efectos: análisis, álgebra, geometría, y lo que se deforma, se hunde o se cuenta por moles. Cada uno es la cuenta de su personaje, hecha de verdad.
(() => {
  const { D, U } = Efecto, { F, L, P, aro, bola, luz, esfera, poli, campo, tono, hash, nube, ease, brota, cifra, chispas, onda, flecha, cielo, marco, trazos } = U, g_ = (a, f) => { const g = U.g; g.globalAlpha *= a; f(); g.globalAlpha = 1; };
  // pizarra a trazos, para lo que se dibuja con tiza
  const pizarra = (x, y, w, h, C = ['#16204e', '#1a265a', '#131b45'], s = 5) => { F(C[2], x, y, w, h); trazos(C, x, y, w, h, w * h / 46, s, 8, 40); };
  // una caja en medio de la pantalla que no tapa el enunciado más de la cuenta
  const caja = (K, a = 172, b = 118) => { const w = min(U.W - 16, a), h = min(U.H * .42, b); return { x: round((U.W - w) / 2), y: round(lim(K.cy - h / 2, 14, U.H - h - 14)), w: round(w), h: round(h) }; };

  // cada vez el doble de rectángulos, la mitad de anchos, hasta que la suma se estira en una ∫
  D.leibniz = K => {
    const c = caja(K), n0 = min(6, 2 + (K.n || 2) % 5), pasos = 5, dt = .26, X = c.x + 44, w = c.w - 52, y0 = c.y + c.h - 10, f = x => (c.h - 34) * (.34 + .5 * sin(PI * x ** .8) + .16 * x); for (let i = 0; i < pasos; i++) K.son('tecla', .12 + i * dt, { tono: .8 * 1.189 ** i }); K.son('destello', .12 + pasos * dt, { vol: .7 });
    return { d: 2.15, velo: .55, f(t, u) {
      const k = min(pasos - 1, floor(max(0, t - .12) / dt)), n = n0 * 2 ** k, fin = lim((t - .12 - pasos * dt) / .3, 0, 1); pizarra(c.x, c.y, c.w, c.h);
      for (let i = 0; i < n; i++) { const a = X + w * i / n, b = X + w * (i + 1) / n, h = f((i + .5) / n) * brota(lim((t - .12 - k * dt) / .16 + (k ? .5 : 0), 0, 1)); if (b - a < 1) { F(i % 2 ? '#ffcf6a' : '#ffb84a', a, y0 - h, 1, h); continue; } F(fin > .5 ? '#ffcf6a' : i % 2 ? '#ffb06a' : '#ffd98c', a, y0 - h, max(1, round(b) - round(a) - (n < 40 && fin < .5 ? 1 : 0)), h); if (b - a > 3) F('#fff3d0', a, y0 - h, b - a - 1, 1); }
      P('#ffffff', rango(40, i => [X + w * i / 39, y0 - f(i / 39)])); L('#8f9ef0', X - 3, y0 + 1, X + w, y0 + 1);
      // la S de suma: cuanto más finos, más larga
      const e = .35 + .65 * ease((k + fin) / pasos), m = c.y + c.h / 2, s = (c.h / 2 - 8) * e, x = c.x + 22; luz('#ffcf6a', x, m, 26 * e, .4 + .5 * fin); const g = 7 * e; for (const [q, j] of [['#8a4b1c', 1], ['#ffd98c', 0]]) { for (const d of [-1, 1]) { P(q, rango(11, i => { const a = i / 10 * 2.5; return [x + j - d * (2 + g * .75 * (1 - cos(a))), m + j + d * (s - g + g * sin(a))]; }), 2); F(q, x + j - d * (2 + g * 1.35) - 1, m + j + d * (s - g * .6) - 1, 3, 3); } P(q, [[x + j + 2, m + j - s + g], [x + j + 1, m + j], [x + j - 2, m + j + s - g]], 3); } if (fin) chispas(x, m - s, t - .12 - pasos * dt, 14, ['#ffffff', '#ffd98c', '#ff9d4a'], 60, 60);
    } };
  };

  // ε aprieta por arriba y por abajo; δ contesta por los lados
  D.cauchy = K => {
    const c = caja(K), X = c.x + c.w / 2, Y = c.y + c.h * .5, f = x => 26 * Math.tanh(x / 34) + 5 * sin(x / 13), g0 = c.h * .4, N = 5; for (let i = 1; i < N; i++) K.son('madera', .1 + i * .3, { tono: .8 + i * .1 }); K.son('destello', .1 + N * .3, { vol: .6 });
    return { d: 2.1, velo: .55, f(t) {
      const k = min(N, max(0, (t - .1) / .3)), i = floor(k), s = ease((k - i) * 2.2), e = g0 * .52 ** mez(i, min(N, i + 1), s), q = max(1, e * .92); pizarra(c.x, c.y, c.w, c.h); U.g.save(); U.g.beginPath(); U.g.rect(c.x, c.y, c.w, c.h); U.g.clip();
      F('rgba(143,155,255,.26)', c.x, Y - e, c.w, 2 * e + 1); F('rgba(255,208,106,.24)', X - q, c.y, 2 * q + 1, c.h); for (let x = c.x; x < c.x + c.w; x += 5) { F('#8f9bff', x, Y - e, 3, 1); F('#8f9bff', x, Y + e, 3, 1); } for (let y = c.y; y < c.y + c.h; y += 5) { F('#ffd06a', X - q, y, 1, 3); F('#ffd06a', X + q, y, 1, 3); }
      P('#ffffff', rango(ceil(c.w / 3) + 1, j => [c.x + j * 3, Y - f(c.x + j * 3 - X)]), 2); U.g.restore();
      // los términos de la sucesión caen dentro y ya no salen
      for (let j = 0; j < 14; j++) { const q = t - .05 - j * .1; if (q < 0) continue; const x = X + 78 * .72 ** j * (j % 2 ? 1 : -1); if (abs(x - X) > c.w / 2 - 3) continue; const y = Y - f(x - X); bola('#1a0f33', x, y, 3); bola(j % 2 ? '#ff9d8f' : '#ffd98c', x, y, q < .1 ? 3 : 2); }
      if (k >= N) { luz('#c9d0ff', X, Y, 30, .8); onda(X, Y, t - .1 - N * .3, '#ffffff', 46, .5); bola('#ffffff', X, Y, 3); }
    } };
  };

  // la guillotina: la función, cortada en tiras. Lo rojo es lo que sobra, y cada vez es menos. Al final se abre por la mitad
  D.riemann = K => {
    const c = caja(K), w = c.w - 16, X = c.x + 8, y0 = c.y + c.h - 9, f = x => (c.h - 26) * (.3 + .3 * sin(x * 5.2 + .4) ** 2 + .36 * x), Q = [5, 9, 18, 36]; Q.forEach((_, i) => K.son('taco', .1 + i * .32, { tono: .8 + .12 * i })); K.son('cristal', 1.42, { vol: .5 });
    return { d: 2.1, velo: .55, f(t) {
      const k = min(3, floor(max(0, t - .1) / .32)), n = Q[k], abre = ease((t - 1.42) / .45) * 12; pizarra(c.x, c.y, c.w, c.h);
      for (let i = 0; i < n; i++) { const a = round(X + w * i / n), b = round(X + w * (i + 1) / n), s = t - .1 - k * .32 - i / n * .16, h = f((i + 1) / n); if (s < 0 && k === 0) continue; const m = i < n / 2 ? -abre : abre, cae = s < .08 ? (1 - max(0, s) / .08) * 20 : 0; F(i % 2 ? '#3f9f86' : '#5fc8a8', a + m, y0 - h - cae, b - a - (n < 30 ? 1 : 0), h); for (let x = a; x < b - (n < 30 ? 1 : 0); x++) { const v = f((x + .5 - X) / w); if (v < h) F('#ff6f6a', x + m, y0 - h - cae, 1, h - v); else if (v > h) F('#2c6f8a', x + m, y0 - v, 1, v - h); } F('#c8ffec', a + m, y0 - h - cae, b - a - 1, 1); }
      for (const s of [-1, 1]) P('#ffffff', rango(24, i => { const x = (s < 0 ? 0 : .5) + i / 46; return [X + w * x + s * abre, y0 - f(x)]; })); if (abre) { F('#ffffff', c.x + c.w / 2, c.y + 4, 1, c.h - 8); luz('#7fe0c0', c.x + c.w / 2, c.y + c.h / 2, 34, .7 * (1 - abre / 16)); chispas(c.x + c.w / 2, c.y + 20, t - 1.42, 16, ['#ffffff', '#7fe0c0'], 70, 120); }
    } };
  };

  // una lista de todos los números, y el que no está: se cambia la cifra de la diagonal
  D.cantor = K => {
    const e = 2, a = 12, b = 15, n = min(9, floor((U.W - 30) / a)), x0 = round((U.W - n * a) / 2), y0 = round(lim(K.cy - (n + 1) * b / 2, 10, U.H - (n + 2) * b)), v = (i, j, s) => +(hash(i * 7 + s, j * 13) > .5), dt = .13; for (let i = 0; i < n; i++) K.son('tecla', .35 + i * dt, { tono: .7 * 1.122 ** i }); const T = .35 + n * dt; K.son('listo', T + .1);
    return { d: T + .95, velo: .78, ventanas: false, f(t) {
      const cae = ease((t - T) / .35);
      for (let i = 0; i < n; i++) for (let j = -9; j < 40; j++) { const x = x0 + j * a, y = y0 + i * b; if (x < -a || x > U.W || t < .02 * i) continue; const d = i === j, ya = d && t > .35 + i * dt, q = v(i, j, 3); if (d) { F(ya ? '#c78bff' : '#2a2460', x - 3, y - 3, a, b - 1); if (ya) F('#efdcff', x - 3, y - 3, a, 1); } g_(d ? 1 : j < 0 || j >= n ? .28 : .62, () => cifra(ya ? '#1c0f3a' : '#a9b4ea', q, x, y, e)); if (ya) onda(x + 3, y + 4, t - .35 - i * dt, '#ffffff', 16, .3); }
      // cada cifra de la diagonal baja cambiada a la fila que nadie había escrito
      for (let i = 0; i < n; i++) { const s = ease((t - .45 - i * dt) / .3); if (s <= 0) continue; const y = mez(y0 + i * b, y0 + n * b + 8, s); cifra('#1a0f33', 1 - v(i, i, 3), x0 + i * a + 1, y + 1, e); cifra('#ffd98c', 1 - v(i, i, 3), x0 + i * a, y, e); }
      if (cae) { marco('#ffd98c', { x: x0 - 3, y: y0 + n * b + 4, w: n * a, h: b }, t, 1, 1); luz('#ffd98c', x0 + n * a / 2, y0 + n * b + 12, 46, .5 * cae); }
    } };
  };

  // círculos sobre círculos: cada uno gira más deprisa y es más pequeño, y la suma dibuja una onda con esquinas
  D.fourier = K => {
    const { W, H } = U, R = min(26, W * .14), x0 = R + 14, y0 = round(lim(K.cy, R * 1.5 + 10, H - R * 1.5 - 10)), x1 = x0 + R * 1.7, C = ['#ff8f5a', '#ffc46a', '#8fe0c0', '#7fc0ff', '#c9a0ff', '#ff9dc4', '#ffffff']; K.son('zumbe', 0, { vol: .5, tono: .9 }); for (let i = 0; i < 6; i++) K.son('tecla', .25 + i * .24, { tono: .75 * [1, 1.5, 1.68, 1.89, 2, 2.24][i], vol: .7 }); K.son('viento', 1.75, { vol: .4 });
    return { d: 2.5, velo: .7, ventanas: false, f(t, u) {
      const n = 1 + min(6, max(0, (t - .25) / .24)), w = 5.4, am = i => i < floor(n) ? 1 : i < n ? n - floor(n) : 0, S = a => { let y = 0; for (let i = 0; i < 7; i++) y += am(i) * sin((2 * i + 1) * a) / (2 * i + 1); return y * R; }, junta = ease((t - 1.75) / .5);
      let x = x0, y = y0; for (let i = 0; i < 7; i++) { const r = R * am(i) / (2 * i + 1), a = (2 * i + 1) * t * w; if (r < .6) break; g_(.75, () => aro(C[i], x, y, r)); const X = x + cos(a) * r, Y = y - sin(a) * r; L(C[i], x, y, X, Y); x = X; y = Y; bola('#ffffff', x, y, 1); } for (let q = x; q < x1; q += 4) F('#fff3d0', q, y, 2, 1);
      // la onda y su contraria: donde una sube, la otra baja
      let p, q; for (let i = 0; i < W - x1; i++) { const Y = y0 - S(t * w - i * .085); if (p !== undefined) { const m = (1 - junta) * .55; if (m > .02) g_(m, () => { const A = 2 * y0 - p, B = 2 * y0 - Y; F('#7fc0ff', x1 + i, min(A, B), 1, max(1, abs(A - B))); }); const k = 1 - junta * .92; F('#7a2f1c', x1 + i, y0 + (min(p, Y) - y0) * k + 1, 1, max(1, abs(p - Y) * k) + 1); F(hash(floor(i / 5), 3) > .3 ? '#ff9d5a' : '#ffd08a', x1 + i, y0 + (min(p, Y) - y0) * k, 1, max(1, abs(p - Y) * k)); } p = Y; } L('#5c6fc8', x1, y0, W, y0); if (junta) luz('#ffd98c', W / 2, y0, 60 * junta, .5 * (1 - junta * .6));
    } };
  };

  // el seno, y los polinomios de grado 1, 3, 5, 7 y 9 que se le van pegando
  D.taylor = K => {
    const { W, H } = U, y0 = round(lim(K.cy, 60, H - 60)), X = W / 2, s = W / 15, A = min(26, H * .1), G = [1, 3, 5, 7, 9, 11], C = ['#ff7a6a', '#ffa85a', '#ffd86a', '#a8e07a', '#6fd0ff', '#ffffff'], T = (n, x) => { let a = x, y = 0; for (let i = 1; i <= n; i += 2) { y += a; a *= -x * x / ((i + 1) * (i + 2)); } return y; }, dt = .29; G.forEach((_, i) => K.son('silba', .12 + i * dt, { tono: .75 + .12 * i, vol: .6 }));
    return { d: 2.35, velo: .72, ventanas: false, f(t) {
      for (let x = X % 12; x < W; x += 12) F('#1c2766', x, y0 - A * 1.9, 1, A * 3.8); for (let y = -3; y <= 3; y++) F('#1c2766', 0, y0 + y * 14, W, 1); L('#4b5db4', 0, y0, W, y0); L('#4b5db4', X, y0 - A * 1.9, X, y0 + A * 1.9); g_(.9, () => P('#8f9ef0', rango(ceil(W / 2) + 1, i => [i * 2, y0 - A * sin((i * 2 - X) / s)]), 3));
      G.forEach((n, i) => { const q = t - .12 - i * dt; if (q < 0) return; const l = ease(q / .28) * W * .6, viejo = i < floor((t - .12) / dt); g_(viejo ? max(.16, .5 - q * .4) : 1, () => { for (const d of [-1, 1]) { let p; for (let x = 0; x < l; x += 2) { const y = y0 - A * T(n, d * x / s); if (abs(y - y0) > A * 2.6) break; if (p !== undefined) L(C[i], X + d * (x - 2), p, X + d * x, y, 2); p = y; } } }); });
      const i = min(5, floor(max(0, t - .12) / dt)), r = [1, 1.9, 2.9, 3.7, 4.6, 5.5][i] * s; for (const d of [-1, 1]) { const x = X + d * r; if (x > 3 && x < W - 3) flecha('#ffd98c', x - d * 7, y0 + A * 1.7, x, y0 + A * 1.7, 1, 3); } bola('#1a0f33', X, y0, 4); bola('#ffffff', X, y0, 2);
    } };
  };

  // la construcción de la curva: una recta gira, corta el círculo y la tangente, y de los dos cortes sale el punto. Debajo, los frascos
  D.agnesi = K => {
    const { W, H } = U, a = min(17, H * .055), X = W / 2, y0 = round(lim(K.cy + a * .4, 60, H - 70)), C = [['#2f7a3f', '#74e07f', '#d6ffd0'], ['#5a2f9a', '#b98cff', '#f0e0ff'], ['#9a6418', '#ffcb45', '#fff3c0']], el = K.frasco ?? 1, c = C[el], fr = y0 + 22, xf = i => X + (i - 1) * min(46, W * .26), ran = K.que === 'rana'; K.son('estalla', .3, { vol: .5, tono: 1.3 }); K.son('vapor', .3, { vol: .6 }); K.son(ran ? 'taco' : 'destello', 1.55, { vol: .8 });
    const frasco = (i, abre, t) => { const x = round(xf(i)), [o, m, l] = C[i], v = i === el && abre ? sin(t * 40) * (t < .9 ? 1 : 0) : 0; F('#dff3fb', x - 3 + v, fr, 7, 2); F('#9fc4d8', x - 2 + v, fr + 2, 5, 6); for (let j = 0; j < 17; j++) { const w = 2 + round(min(10, j * .9)), y = fr + 8 + j; F('#bfe0ee', x - w - 1 + v, y, 2 * w + 3, 1); F(j > 5 ? (j + i) % 4 ? o : tono(o, .12) : '#24386a', x - w + v, y, 2 * w + 1, 1); if (j > 5) F(m, x - w + 1 + v, y, 2, 1); } F('#dff3fb', x - 12 + v, fr + 25, 25, 1); for (let j = 0; j < 4; j++) { const q = (t * 1.3 + hash(j, i)) % 1; F(l, x - 6 + hash(j, i + 4) * 12 + v, fr + 23 - q * 9, 1, 1); } if (!abre || i !== el) F('#b87a41', x - 2, fr - 4, 5, 5); };
    return { d: 2.4, velo: .74, ventanas: false, f(t, u) {
      const s = ease((t - .3) / 1.15), th = mez(.16, PI - .16, s), R = x => 8 * a ** 3 / (x * x + 4 * a * a), ex = x => X + x * min(1, W / 2 / (a * 6.6)); for (let i = 0; i < 3; i++) frasco(i, t > .3, t);
      if (t > .3) { const q = t - .3, y = fr - 4 - 90 * q + 150 * q * q; if (y < H) F('#b87a41', xf(el) + 14 * q * (el - 1 || 1), y, 5, 5); for (let i = 0; i < 26; i++) { const v = (q * 1.1 + hash(i, 8)) % 1.2; if (v > 1 || q < v * .3) continue; const x = mez(xf(el), X, v) + sin(v * 9 + i) * 4; g_(.6 * (1 - v), () => bola(i % 3 ? c[1] : c[2], x, fr - v * (fr - y0 + 2 * a), 1 + v * 3)); } }
      aro('#5c6fc8', X, y0 - a, a); L('#3f4f9e', 0, y0, W, y0); for (let x = 0; x < W; x += 6) F('#8f9ef0', x, y0 - 2 * a, 3, 1);
      const pt = v => { const x = 2 * a / Math.tan(v); return [ex(-x), y0 - R(x)]; }, x = -2 * a / Math.tan(th), xa = ex(x), xb = X + 2 * a * sin(th) * cos(PI - th) * min(1, W / 2 / (a * 6.6)) , yb = y0 - 2 * a * sin(th) ** 2; if (s < 1) { L('#ffffff', X, y0, xa, y0 - 2 * a); L('#ffd98c', xa, y0 - 2 * a, xa, yb); L('#ffd98c', xb, yb, xa, yb); }
      const Q = rango(ceil(60 * s) + 1, i => pt(mez(PI - .16, PI - th, i / ceil(60 * s || 1)))).filter(q => q[0] > -20 && q[0] < W + 20); if (Q.length > 1) { P(c[0], Q.map(q => [q[0], q[1] + 1]), 2); P(c[1], Q, 2); } if (s < 1) { bola('#ffffff', xa, yb, 2); } else { luz(c[1], X, y0 - a, 40, .7 * (1 - lim((t - 1.45) / .9, 0, 1))); onda(X, y0 - 2 * a, t - 1.5, c[2], 50, .5); if (ran && Arte.L.rana) { const h = abs(sin((t - 1.5) * 7)) * 12 * exp(-(t - 1.5) * 2); Arte.pon(U.g, t % .3 < .15 ? 'rana26a' : 'rana26c', X - 14, y0 - 2 * a - 28 - h); } }
    } };
  };

  // dentro, cada remolino se anula con el de al lado; lo único que queda es lo que corre por el borde, y mueve el molino
  D.green = K => {
    const { W, H } = U, X = W / 2, Y = round(lim(K.cy, 70, H - 70)), A = min(W * .42, 92), B = min(54, H * .2), r = v => 1 + .09 * sin(3 * v + 1) + .05 * cos(5 * v), p = (v, k = 1) => [X + cos(v) * A * r(v) * k, Y + sin(v) * B * r(v) * k], e = 14; K.son('viento', 0, { vol: .7 }); for (let i = 0; i < 5; i++) K.son('madera', .3 + i * .3, { vol: .45, tono: .8 });
    return { d: 2.2, velo: .62, f(t, u) {
      const a = ease(t / .4), sale = 1 - lim((t - 1.9) / .3, 0, 1), dentro = (x, y) => { const v = atan2((y - Y) / B, (x - X) / A); return hypot((x - X) / A, (y - Y) / B) < r(v) * .93; }; poli('#12351f', rango(48, i => p(i / 48 * TAU, a))); trazos(['#17452a', '#1c5432', '#0f2c1a'], X - A * .7, Y - B * .7, A * 1.4 * a, B * 1.4, 90, 4, 5, 22);
      const borra = ease((t - .7) / .7); if (borra < 1) for (let y = Y - B * 1.1; y < Y + B * 1.1; y += e) for (let x = X - A * 1.1; x < X + A * 1.1; x += e) { if (!dentro(x, y) || hypot(x - X, y - Y) < 26) continue; const f = t * 7; g_((1 - borra) * a, () => { aro('#5fae5a', x, y, 5, 5, 1, f, f + 4.4); F('#c8f0a0', x + cos(f + 4.4) * 5, y + sin(f + 4.4) * 5, 2, 2); }); }
      P('#2f6a35', rango(49, i => p(i / 48 * TAU, a)), 3); const n = 46; for (let i = 0; i < n; i++) { const v = i / n * TAU + t * (1.2 + borra * 2.6), [x, y] = p(v, a), [x1, y1] = p(v - .06 - borra * .1, a); if (i % 2) L(borra > .4 ? '#ffe9a0' : '#7fd06a', x1, y1, x, y, 2); else F('#ffffff', x, y, 2, 2); }
      // el molino, en medio
      const m = t * (1 + borra * 5), ty = Y - 6; for (let j = 0; j < 30; j++) { const w = 6 + j * .17; F(j % 6 ? '#e9dcc3' : '#cdb98f', X - w, ty + j, 2 * w + 1, 1); F('#b89a68', X + w - 3, ty + j, 3, 1); F('#fff6e2', X - w, ty + j, 1, 1); } for (let j = 0; j < 8; j++) F(j % 2 ? '#a3543a' : '#8a4230', X - 7 + j * .7, ty - 1 - j, 15 - j * 1.4, 1); F('#5a3524', X - 3, ty + 20, 7, 10); F('#ffd873', X - 2, ty + 9, 4, 4);
      for (let k = 0; k < 4; k++) { const v = m + k * PI / 2, c = cos(v), s = sin(v), l = 25 * a; poli('#fff6e2', [[X + c * 6 - s, ty - 2 + s * 6 + c], [X + c * l - s, ty - 2 + s * l + c], [X + c * l - s * 7, ty - 2 + s * l + c * 7], [X + c * 6 - s * 7, ty - 2 + s * 6 + c * 7]]); for (let j = 8; j < l; j += 4) L('#c9b48c', X + c * j, ty - 2 + s * j, X + c * j - s * 6, ty - 2 + s * j + c * 6); L('#6b4a2a', X, ty - 2, X + c * l, ty - 2 + s * l, 2); } bola('#ffcb45', X, ty - 2, 2); if (sale < 1) luz('#c8f0a0', X, Y, A * .8, .4 * sale);
    } };
  };

  // el flujo lento alrededor de una bola, con la solución de Stokes: el líquido se aparta mucho antes de que llegue
  D.stokes = K => {
    const { W, H } = U, k = K.k && K.salto, X = k ? K.k.cx : W / 2, a = min(15, W * .08), Y = round(k ? lim(K.k.cy, 40, H - 60) : lim(K.cy, 60, H - 60)), N = 150, R = dado(4), Q = rango(N, () => ({ x: (R() - .5) * W * 1.1, y: (R() - .5) * H * 1.1, c: R() })), V = 74; K.son('abismo', 0, { desde: .3, vol: .5, tono: .9 }); for (let i = 0; i < 4; i++) K.son('taco', .2 + .28 * i * (1 + i * .22), { tono: .7 - i * .06, vol: .4 }); if (K.k?.e && k) K.anima(K.k.e, [{ transform: 'none' }, { transform: 'translateY(5px) scale(1,.94)', offset: .6 }, { transform: 'none' }], { duration: 1900, easing: 'ease-in-out' });
    return { d: 2.2, velo: .3, ventanas: false, f(t, u) {
      const e = min(1, t / .25, (2.2 - t) / .3), z = .3 + .7 * exp(-t * .8); g_(.86 * e, () => campo('miel', (x, y) => .18 + .5 * (1 - y / H) + .3 * nube(x * .03, y * .05 + t * .22), ['#08283a', '#0b3448', '#0e4258', '#125468', '#1a6a7c', '#25808e', '#3a9aa4']));
      g_(e, () => { for (const o of Q) { const r = max(a * 1.02, hypot(o.x, o.y)), th = atan2(o.x, -o.y), c = cos(th), s = sin(th), vr = -V * z * c * (1 - 1.5 * a / r + .5 * (a / r) ** 3), vt = V * z * s * (1 - .75 * a / r - .25 * (a / r) ** 3), vx = vr * s + vt * c, vy = -vr * c + vt * s, m = hypot(vx, vy); o.x += vx * U.dt; o.y += -vy * U.dt * 1; const x = X + o.x, y = Y + o.y; if (y < -8 || y > H + 8) { o.y = -sign(o.y) * (H * .55); } L(['#5fc0c8', '#8fe0e0', '#c8f8f4'][floor(o.c * 3)], x, y, x - vx * .11, y + vy * .11, 1); }
        luz('#ffb8a0', X, Y, a * 2.4, .35); esfera(['#5a1a24', '#8a2a30', '#c0443c', '#e8705a', '#ffa88a', '#ffe0d0'], X, Y, a); for (let i = 0; i < 5; i++) { const q = (t * .5 + hash(i, 2)) % 1; aro('#c8f8f4', W * (.12 + .19 * i), H * (1 - q), 2 + i % 3); }
        flecha('#ffd98c', X, Y - a - 3, X, Y - a - 6 - 20 * (1 - z), 2, 4); flecha('#ffffff', X, Y + a + 4, X, Y + a + 24, 2, 4); });
    } };
  };

  // la primera proposición de los Elementos: dos círculos, y donde se cortan, un triángulo equilátero
  D.euclides = K => {
    const { W, H } = U, r = min(40, W * .21, H * .13), X = W / 2, Y = round(lim(K.cy + r * .3, r * 1.4 + 10, H - r - 12)), A = [X - r / 2, Y], B = [X + r / 2, Y], C = [X, Y - r * sin(PI / 3)]; K.son('silba', .2, { tono: .8, vol: .6 }); K.son('silba', .7, { tono: .95, vol: .6 }); [1.2, 1.32, 1.44].forEach((t, i) => K.son('tecla', t, { tono: [1, 1.26, 1.5][i] })); K.son('destello', 1.6, { vol: .6 });
    const compas = ([x, y], a, k) => { const u = x + cos(a) * r, v = y + sin(a) * r, mx = (x + u) / 2, my = min(y, v) - r * .95; L('#8a5a1c', mx + 1, my, x + 1, y, 2); L('#ffd98c', mx, my, x, y, 2); L('#c98a2b', mx, my, u, v, 2); bola('#dfe5f3', mx, my, 3); F('#ffffff', mx - 1, my - 7, 2, 5); F('#ff6f6a', x - 1, y - 1, 2, 2); };
    return { d: 2.35, velo: .66, f(t, u) {
      F('#20160f', X - r * 1.75, Y - r * 1.35, r * 3.5, r * 2.6); F('#e6cfa0', X - r * 1.75, Y - r * 1.35 - 1, r * 3.5 - 2, r * 2.6 - 1); trazos(['#efdcb2', '#dcc08c', '#e9d3a4', '#d4b680'], X - r * 1.75, Y - r * 1.35, r * 3.5 - 2, r * 2.6 - 3, 260, 9, 6, 30);
      const s0 = ease(t / .2), a = lim((t - .2) / .5, 0, 1), b = lim((t - .7) / .5, 0, 1); L('#5a3a22', A[0], A[1], mez(A[0], B[0], s0), Y, 1); if (a) aro('#2f5fa8', ...A, r, r, 1, 0, -TAU * a); if (b) aro('#2f5fa8', ...B, r, r, 1, PI, PI + TAU * b); const lado = (p, q, t0) => { const s = ease((t - t0) / .2); if (s > 0) L('#c8323a', p[0], p[1], mez(p[0], q[0], s), mez(p[1], q[1], s), 2); };
      if (t > 1.6) g_(.35, () => poli('#ff9d6a', [A, B, C])); lado(A, C, 1.2); lado(C, B, 1.32); lado(B, A, 1.44); for (const [p, t0] of [[A, 0], [B, .1], [C, 1.15]]) if (t > t0) bola('#3a2214', p[0], p[1], 2); if (a && a < 1) compas(A, -TAU * a); else if (b && b < 1) compas(B, PI + TAU * b); onda(C[0], C[1], t - 1.15, '#c8323a', 20, .4); if (t > 1.6) { luz('#ffd98c', X, Y - r * .3, r * 1.2, .5 * (1 - (t - 1.6) / .75)); F('#3a2214', X + r * 1.5, Y + r * 1, 6, 6); }   // el cuadradito negro del final de una demostración
    } };
  };

  // un cono y un plano. Según se incline: círculo, elipse, parábola o hipérbola
  D.hipatia = K => {
    const { W, H } = U, n = K.n || 1, h = min(96, H * .3), R = h * .56, X = W / 2, y0 = round(lim(K.cy - h / 2, 14, H - h - 20)), q = .3, C = ['#7fc8ff', '#8fe08a', '#ffd06a', '#ff9fb0'][n - 1], G = ['#7a4a2a', '#a8683a', '#d09050', '#eebb78', '#ffdfa8'], m = [0, .55, 1.02, 2.6][n - 1] * h / R; K.son('silba', .55, { tono: .7, vol: .8 }); K.son('cristal', .8, { vol: .6 }); K.son('destello', 1.15, { vol: .5 });
    // corte del cono r = R·y/h con el plano y = y1 + m·x
    const y1 = h * [.62, .6, .52, .5][n - 1], Q = []; for (let i = 0; i < 160; i++) { const a = i / 160 * TAU, k = R / h, d = 1 - m * k * cos(a), y = y1 / d; if (d > .02 && y > 0 && y < h) Q.push([k * y * cos(a), y, k * y * sin(a)]); else Q.push(null); }
    if (n === 4) for (let i = 0; i < 160; i++) if (Q[i] && Q[i][0] > 0 && Q[i][1] > h) Q[i] = null; const pt = ([x, y, z], s) => [X + x + s * 26, y0 + y + z * q - s * 16];
    return { d: 2.3, velo: .66, f(t, u) {
      const a = brota(t / .35), s = ease((t - .55) / .3), va = ease((t - 1.15) / .5); for (let j = 0; j < h * a; j++) { const w = R * j / h; for (let x = -round(w); x <= w; x += 3) { const k = .5 - x / max(1, w) * .4 + (hash(x, j) - .5) * .22; F(G[lim(floor(k * 5), 0, 4)], X + x, y0 + j, 3, 1); } } for (let x = -R; x <= R; x += 2) { const v = sqrt(max(0, 1 - (x / R) ** 2)) * R * q; F('#5a3420', X + x, y0 + h, 2, v); F('#8a5530', X + x, y0 + h + v - 1, 2, 1); } F('#ffffff', X, y0, 1, 1);
      // el plano entra por un lado
      const x1 = R * 1.6, lin = x => y0 + y1 + m * x; if (s > 0 && va < 1) g_(.5 * (1 - va), () => { const e = mez(-x1, x1, s), b = m > 1.2 ? x1 * .42 : x1; poli(C, [[X - b, lin(-b) - 8], [X + min(b, e), lin(min(b, e)) - 8], [X + min(b, e), lin(min(b, e)) + 8], [X - b, lin(-b) + 8]].map(([x, y]) => [x, lim(y, 0, H)])); });
      if (t > .8) { let p = null; const L_ = Q.map(z => z && pt(z, va)); const cerrada = L_.every(Boolean); if (va > .1 && cerrada) g_(.4, () => poli(C, L_)); for (let i = 0; i <= 160; i++) { const z = L_[i % 160]; if (z && p && hypot(z[0] - p[0], z[1] - p[1]) < 14) { L('#1a0f33', p[0] + 1, p[1] + 1, z[0] + 1, z[1] + 1, 2); L(i % 7 ? C : '#ffffff', p[0], p[1], z[0], z[1], 2); } p = z; } luz(C, X + va * 26, y0 + y1 - va * 16, 34, .5 * (1 - u)); } if (t > .55 && t < 1) chispas(X + mez(-R, R, s) * .6, lin(mez(-R, R, s) * .6), t - .65, 12, ['#ffffff', C], 60, 90, 3);
    } };
  };

  // la misma cuadrícula, contada con otros dos vectores
  D.grassmann = K => {
    const { W, H } = U, X = W / 2, Y = round(lim(K.cy, 60, H - 60)), e = 20, B = [[[1, 0], [0, 1]], [[1, .45], [-.35, 1]], [[.8, -.5], [.7, .85]], [[1.25, .15], [.35, .8]]], t1 = .5; for (let i = 0; i < 3; i++) K.son('madera', .2 + i * t1, { tono: .8 + i * .16 }); K.son('listo', 1.7, { vol: .7 });
    return { d: 2.2, velo: .74, ventanas: false, f(t, u) {
      const k = lim((t - .2) / t1, 0, 2.999), i = floor(k), s = brota(lim((k - i) * 1.4, 0, 1)), M = [0, 1].map(j => [0, 1].map(c => mez(B[i][j][c], B[i + 1][j][c], s))), [a, b] = M, p = (x, y) => [X + e * (x * a[0] + y * b[0]), Y - e * (x * a[1] + y * b[1])], n = ceil(max(W, H) / e * .9), A = suave(t, 0, .2) * (1 - suave(t, 1.95, 2.2));
      g_(A, () => { for (let j = -n; j <= n; j++) for (const [P0, P1, c] of [[p(j, -n), p(j, n), j ? '#2f4a9c' : '#8fb0ff'], [p(-n, j), p(n, j), j ? '#3a3f8c' : '#8fb0ff']]) { const y0 = min(P0[1], P1[1]), y1 = max(P0[1], P1[1]); if (y1 < 0 || y0 > H) continue; L(c, ...P0, ...P1); }
        poli('rgba(127,168,255,.42)', [p(0, 0), p(2, 0), p(2, 2), p(0, 2)]); P('#cfe0ff', [p(2, 0), p(2, 2), p(0, 2)]); for (let x = -5; x <= 5; x++) for (let y = -8; y <= 8; y++) { const [u, v] = p(x, y); F((x + y) & 1 ? '#7fa8ff' : '#cfe0ff', u - 1, v - 1, 2, 2); }
        flecha('#5a1420', ...p(0, 0).map(v => v + 1), ...p(2, 0).map(v => v + 1), 3, 7); flecha('#ff6f6a', ...p(0, 0), ...p(2, 0), 3, 7); flecha('#6a4408', ...p(0, 0).map(v => v + 1), ...p(0, 2).map(v => v + 1), 3, 7); flecha('#ffcb45', ...p(0, 0), ...p(0, 2), 3, 7); bola('#ffffff', X + 1, Y + 1, 3); });
    } };
  };

  // las cinco raíces de una quíntica cambian de sitio: hay 120 maneras, y por eso no hay fórmula
  D.galois = K => {
    const { W, H } = U, r = min(46, W * .25, H * .15), X = W / 2, Y = round(lim(K.cy, r + 20, H - r - 20)), V = rango(5, i => [X + r * sin(i * TAU / 5), Y - r * cos(i * TAU / 5)]), C = [['#8a1f2c', '#ff6f7f', '#ffd0d4'], ['#8a5a10', '#ffcb45', '#fff3c0'], ['#1f6a34', '#74e07f', '#dcffd8'], ['#1c4a8a', '#7fc0ff', '#e0f2ff'], ['#4f2a8a', '#c08bff', '#f0e0ff']], T = [[1, 0, 2, 3, 4], [1, 2, 3, 0, 4], [4, 2, 3, 0, 1], [2, 4, 0, 3, 1], [3, 4, 2, 1, 0]], dt = .34; T.forEach((_, i) => K.son('madera', .15 + i * dt, { tono: .75 + i * .1 })); K.son('estalla', .15 + 5 * dt, { vol: .5, tono: 1.4 });
    const en = (i, k) => k < 0 ? i : T[k][i], pos = (i, t) => { const k = lim((t - .15) / dt, 0, 4.999), j = floor(k), s = suave((k - j) / .82), a = V[en(i, j - 1)], b = V[en(i, j)], d = hypot(b[0] - a[0], b[1] - a[1]), h = sin(s * PI) * d * .22, q = d || 1; return [mez(a[0], b[0], s) - (b[1] - a[1]) / q * h, mez(a[1], b[1], s) + (b[0] - a[0]) / q * h]; };
    return { d: 2.2, velo: .74, ventanas: false, f(t, u) {
      const A = brota(t / .3); cielo(t, 40, .5, 9); for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) L(j - i === 1 || j - i === 4 ? '#5c6fc8' : '#2b3878', X + (V[i][0] - X) * A, Y + (V[i][1] - Y) * A, X + (V[j][0] - X) * A, Y + (V[j][1] - Y) * A); for (const v of V) aro('#8f9ef0', X + (v[0] - X) * A, Y + (v[1] - Y) * A, 9);
      for (let i = 0; i < 5; i++) { for (let j = 9; j > 0; j--) { const [x, y] = pos(i, t - j * .018); g_(.09 * (10 - j) / 2, () => bola(C[i][1], x, y, 6 - j * .4)); } const [x, y] = pos(i, t); bola('#0a0e33', x, y, 8); bola(C[i][0], x, y, 7); bola(C[i][1], x - 1, y - 1, 5.4); bola(C[i][2], x - 2, y - 3, 1.6); } const f = t - .15 - 5 * dt; if (f > 0) { onda(X, Y, f, '#ffffff', r * 1.7, .35); luz('#ff9da8', X, Y, r * 1.5, .5 * (1 - f / .35)); }
    } };
  };

  // el doble de peso, el doble de largo. Y si se suelta, va y viene
  D.hooke = K => {
    const { W, H } = U, n = K.salto ? 1 : 3, w = 1.9, S = rango(n, i => ({ m: i + 1, x: W / 2 + (i - (n - 1) / 2) * min(52, W * .29) })), l0 = min(34, H * .1), dl = K.salto ? 18 + 46 * (K.x ?? .6) : min(24, H * .075), y0 = 8; S.forEach((s, i) => { K.son('silba', .12 + i * .14, { tono: 1.1 - i * .16, vol: .5 }); K.son('taco', .5 + i * .14, { tono: .9 - i * .12 }); }); K.son('madera', 1.05, { vol: .5, tono: .7 });
    return { d: 2.3, velo: .55, f(t, u) {
      for (let x = 0; x < W; x += 1) F(hash(x, 1) > .5 ? '#6b4a2a' : '#8a5f36', x, 0, 1, y0 - 1); F('#3a2214', 0, y0 - 1, W, 1); trazos(['#a87848', '#5a3a20'], 0, 1, W, y0 - 3, 30, 2, 8, 30);
      for (const [i, s] of S.entries()) {
        const q = max(0, t - .12 - i * .14), e = s.m * dl, om = 13 / sqrt(s.m), y = l0 + e * (1 - exp(-q * w) * cos(om * q)) * min(1, q * 8), Y = y0 + y, N = 9, am = 6; let p = [s.x, y0]; const tenso = (y - l0 - e) / e; for (let j = 0; j <= N * 6; j++) { const v = j / (N * 6), a = v * N * TAU, x = s.x + sin(a) * am * min(1, v * 9, (1 - v) * 9), yy = y0 + v * y; const d = cos(a) > 0; L(d ? '#fff0c0' : '#a87c30', p[0], p[1], x, yy, d ? 2 : 1); p = [x, yy]; }
        const b = 6 + s.m * 2; F('#3a2810', s.x - b, Y, 2 * b + 1, b * 1.7); F('#d8b05a', s.x - b, Y, 2 * b, b * 1.7 - 1); trazos(['#e8c878', '#c89a40', '#f0d890'], s.x - b, Y + 1, 2 * b, b * 1.7 - 2, 10, i, 3, 9); F('#fff3d0', s.x - b, Y, 2 * b, 1); cifra('#4a3010', s.m, s.x - 1, Y + b * .85 - 2); flecha(tenso > 0 ? '#ff7a6a' : '#8fd8ff', s.x + b + 5, Y + b, s.x + b + 5, Y + b - (tenso > 0 ? 1 : -1) * (4 + 24 * min(1, abs(tenso))), 1, 3); for (let x = -b - 6; x < b + 6; x += 4) F('#8fa0e0', s.x + x, y0 + l0 + e + b * 1.7 + 2, 2, 1);
      } if (n === 3) { const z = lim((t - 1.2) / .4, 0, 1); if (z) for (let i = 0; i < 40 * z; i++) F('#ffffff', mez(S[0].x, S[2].x, i / 40), y0 + l0 + mez(1, 3, i / 40) * dl + mez(8, 12, i / 40) * 1.7 + 6, 2, 1); }
    } };
  };

  // la placa de Chladni: la arena huye de donde vibra y se queda en las líneas quietas. Tres notas, tres figuras
  D.germain = K => {
    const { W, H } = U, s = min(104, W * .56, H * .3), X = round(W / 2), Y = round(lim(K.cy, s / 2 + 12, H - s / 2 - 24)), M = [[1, 2, -1], [1, 3, 1], [2, 3, -1]], r = dado(8), N = 1500, Q = rango(N, () => ({ x: r() * 2 - 1, y: r() * 2 - 1, c: r() })), f = ([n, m, z], x, y) => cos(n * PI * x) * cos(m * PI * y) + z * cos(m * PI * x) * cos(n * PI * y); M.forEach((_, i) => K.son('zumbe', .1 + i * .72, { tono: .8 * [1, 1.335, 1.782][i], vol: .75, dura: .68 }));
    return { d: 2.45, velo: .7, ventanas: false, f(t, u) {
      const i = min(2, floor(max(0, t - .1) / .72)), m = M[i], q = t - .1 - i * .72, v = q > 0 ? exp(-max(0, q - .4) * 9) : 0, a = brota(t / .22), h = s / 2 * a, tb = v * sin(t * 160) * .8; F('#0a0820', X - h - 1, Y - h + 3, 2 * h + 4, 2 * h + 2); F('#3a2f6a', X - h, Y - h + tb, 2 * h, 2 * h); trazos(['#43377a', '#342a60', '#4b3f86'], X - h, Y - h + tb, 2 * h, 2 * h, 120, 6, 8, 34); F('#8f80d8', X - h, Y - h + tb, 2 * h, 1); F('#1f1840', X - h, Y + h + tb, 2 * h, 2); F('#8f98b8', X - 2, Y + h + 2, 4, 14); F('#5a6394', X + 1, Y + h + 2, 1, 14); F('#8f98b8', X - 12, Y + h + 16, 25, 2);
      for (const o of Q) { if (v > .05) { const k = abs(f(m, o.x, o.y)), d = min(.11, .012 + k * .085) * v * (k > .06 ? 1 : .12) * sqrt(U.dt * 60); o.x += (Math.random() - .5) * 2 * d; o.y += (Math.random() - .5) * 2 * d; if (abs(o.x) > 1) o.x = sign(o.x) * (2 - abs(o.x)); if (abs(o.y) > 1) o.y = sign(o.y) * (2 - abs(o.y)); } F(o.c < .2 ? '#fff6d8' : o.c < .7 ? '#ffdc98' : '#d8a05a', X + o.x * (h - 1), Y + o.y * (h - 1) + tb * (1 + o.c * 2), 1, 1); }
      if (v > .2) for (const d of [-1, 1]) for (let j = 1; j < 4; j++) aro('#c9b0ff', X, Y, h + 4 + ((j * 9 + t * 60) % 27), h * .6, 1, d < 0 ? PI - .4 : -.4, d < 0 ? PI + .4 : .4);
    } };
  };

  // se duplican y se duplican. Hacen falta setenta y nueve veces para llegar a un mol
  D.avogadro = K => {
    const { W, H } = U, w = min(116, W * .66), h = min(86, H * .27), X = round(W / 2), Y = round(lim(K.cy, h / 2 + 26, H - h / 2 - 30)), x0 = X - w / 2, y0 = Y - h / 2, r = dado(12), Q = rango(512, () => ({ x: r(), y: r(), a: r() * TAU, v: .3 + r() * .7, c: floor(r() * 3) })), dt = .17; for (let i = 0; i < 9; i++) K.son('taco', .1 + i * dt, { tono: .7 * 1.1 ** i, vol: .6 }); K.son('destello', 1.75, { vol: .9 });
    return { d: 2.5, velo: .72, ventanas: false, f(t) {
      const k = max(0, (t - .1) / dt), n = min(512, floor(2 ** min(9, floor(k)))), lleno = t > 1.75, e = ease(t / .2); F('#0a1030', x0 - 2, y0 - 2, w * e + 5, h + 5); F('#12343f', x0, y0, w * e, h); trazos(['#164450', '#0f2c38', '#1a505c'], x0, y0, w * e, h, 90, 3, 6, 30); for (let i = 0; i < n; i++) { const o = Q[i], x = x0 + 3 + abs(((o.x + cos(o.a) * o.v * t * .5) % 2 + 2) % 2 - 1) * (w - 7), y = y0 + 3 + abs(((o.y + sin(o.a) * o.v * t * .7) % 2 + 2) % 2 - 1) * (h - 7), c = lleno ? ['#ffcb45', '#fff3c0', '#ffa840'][o.c] : ['#6fe0d0', '#ff8a7a', '#ffe08a'][o.c], l = n > 200 ? 1 : 2; F(c, x, y, l + 1, l); F('#ffffff', x, y, 1, 1); if (l > 1) F(c, x + 3, y + 1, 2, 2); }
      F('#bff0ea', x0 - 2, y0 - 2, w + 4, 1); F('#bff0ea', x0 - 2, y0 - 2, 1, h + 4); F('#5fa8a4', x0 + w + 1, y0 - 2, 1, h + 4); F('#5fa8a4', x0 - 2, y0 + h + 1, w + 4, 1); for (let y = 6; y < h - 10; y += 1) if (hash(y, 4) > .3) F('rgba(255,255,255,.3)', x0 + 3, y0 + y, 2, 1);
      // el contador: 1, 2, 4… y de repente, 6,022 × 10²³
      const s = lleno ? '6.022×10' : String(n), p = lleno ? 2 : 2, l = s.length * 4 * p + (lleno ? 9 : 0), cx = round(X - l / 2), cy = y0 + h + 8; cifra('#0a1030', s, cx + 1, cy + 1, p); cifra(lleno ? '#ffd98c' : '#e6fffa', s, cx, cy, p); if (lleno) { cifra('#ffd98c', '23', cx + s.length * 4 * p, cy - 3, 1); luz('#ffd98c', X, Y, w * .7, .7 * (1 - (t - 1.75) / .75)); onda(X, Y, t - 1.75, '#ffffff', w * .8, .5, .7); chispas(X, Y, t - 1.75, 34, ['#ffffff', '#ffd98c', '#6fe0d0'], 120, 60, 4); }
    } };
  };
})();
