// Lo que no está en el juego y se pinta solo para estos clips, con sus mismos dibujos y su mismo pincel: las campanadas en la Plaza Mayor, la sala que se enciende, el desfile
// de los ocho libros, el muro de láminas, los cuatro periodos, la hoja de enero, las cuatro monedas, la luna que se junta a cuartos y la banda de rótulos.
// Se apoya en las piezas de la escena del hilo de los poderes, que se carga antes, y en las láminas vivas del propio juego.
const Libreria = (() => {
  const E = Escena, U = Efecto.U, { ease, hash, nube } = U, { F, L, tono, hoja, pano, sabio, abre, letrero, cabe } = E, al_ = (a, f) => { if (a <= 0) return; E.g.globalAlpha = min(1, a); f(); E.g.globalAlpha = 1; };
  const suelta = (e, u, dy = 14) => { e.style.opacity = min(1, max(0, u) / .12); e.style.transform = `translateY(${((1 - ease(u / .26)) * dy).toFixed(1)}px)`; }, golpea = (e, u) => { e.style.opacity = min(1, max(0, u) / .05); e.style.transform = `scale(${(1 + .32 * (1 - ease(u / .2))).toFixed(3)})`; }, borra = (e, u, d = .12) => { if (u > 0) e.style.opacity *= 1 - min(1, u / d); };
  const centro = (y, f, m = '') => `left:0;right:0;text-align:center;top:${y}px;font-size:${f}px;${m}`, ORO = 'color:#ffe9a8;', NOCHE = '#1a1a5e', con = (f, z = 2) => Efecto.en(E.g, E.W, E.H, z, f), entre = (u, a, b) => lim((u - a) / (b - a), 0, 1);
  const rana = (x, y, t, tc, n = 26) => { const c = t - tc; Arte.pon(E.g, 'rana' + n + (c < 0 ? t % 3.1 < .12 ? 'b' : 'a' : c < .1 ? 'c' : c < .62 ? 'd' : c < .74 ? 'c' : 'a'), round(x), round(y)); };
  const ICO = {}, icono = (n, x, y, e) => { const c = ICO[n] ??= (() => { const f = { perseida: Perseida, prisma: Prisma, eclipse: Eclipse, cuarto: Biblioteca.Cuarto }[n], d = crea('div', '', f(1)), s = d.firstElementChild, [, , w, h] = s.getAttribute('viewBox').split(' ').map(Number); return hoja(w, h, () => { for (const p of s.children) for (const m of p.getAttribute('d').matchAll(/M(\d+) (\d+)/g)) F(p.getAttribute('fill'), +m[1], +m[2]); }); })(); E.g.imageSmoothingEnabled = false; E.g.drawImage(c, round(x - c.width * e / 2), round(y - c.height * e / 2), c.width * e, c.height * e); return c; };

  // ---- una lámina viva, con su marco y su nombre. v, 2 si va iluminada; T, el segundo por el que va
  const T0 = { cielo: 40, formulas: 9, caos: 14, curvas: 11 };
  function lamina([id, i], v = 1) {
    const l = Biblioteca.libro(id), c = l.C[i], a = Biblioteca._.prepara(l, i), h = Laminas.lienzo(96, 134), q = h.getContext('2d'), T = T0[id] || 6; for (let n = 24; n >= 0; n--) a.pon(T - n * .1, 0, 0); let e = null;
    return { c, pinta(x, y, t, { ix = .24 * sin(t * .9 + i), iy = .16 * sin(t * .7 + i * 2), alfa = 1, k = 1, nombre = true, velo = 0 } = {}) {
      a.pon(T + t, ix, iy); Biblioteca._.pinta_(q, a.c, c.p, v, T + t, ix, iy); x = round(x); y = round(y); al_(alfa, () => { F('rgba(4,3,20,.45)', x + 3, y + 5, 96 * k, 134 * k); E.g.imageSmoothingEnabled = false; E.g.drawImage(h, x, y, 96 * k, 134 * k); });
      if (!nombre) return; e ??= (() => { const d = crea('div', '', esc(c.n)); d.style.cssText = `position:absolute;display:grid;place-content:center;text-align:center;width:${168 * k}px;height:${30 * k}px;font:400 ${17 * k}px/.92 var(--titulo);color:#fff4d6;text-wrap:balance`; E.raiz.append(d); return d; })(); e.style.left = (x + 6 * k) * 2 + 'px'; e.style.top = (y + 112.5 * k) * 2 + 'px'; e.style.opacity = alfa * (1 - velo);
    }, quita() { if (e) e.style.opacity = 0; } };
  }
  const hojas = L => [...new Set(L.flatMap(([id, i]) => { const h = Laminas.hojas[id], l = Biblioteca.libro(id); return typeof h === 'function' ? h(l.C[i].k) : h || []; }))];

  // ---- una esfera con su textura, como las del juego pero del tamaño que se quiera
  function esfera(cx, cy, R, tex, S, { l = [-.55, -.5, .67], giro = 0, eje = .3, amb = .06, alfa } = {}) {
    const g = E.g, n = S[0].length, ce = cos(eje), se = sin(eje), a0 = ceil(R) + 1, x0 = round(cx) - a0, y0 = round(cy) - a0, w = 2 * a0 + 1, c = esfera.c ??= document.createElement('canvas'); if (c.width < w) c.width = c.height = w; const q = c.getContext('2d', { willReadFrequently: true }), I = q.createImageData(w, w), D = I.data;
    for (let y = 0, k = 0; y < w; y++) for (let x = 0; x < w; x++, k += 4) { const u = (x + x0 - cx) / R, v = (y + y0 - cy) / R, d = u * u + v * v; if (d > 1 || alfa && !alfa(u, v)) continue; const z = sqrt(1 - d), a = u * ce + v * se, b = -u * se + v * ce, lu = max(0, u * l[0] + v * l[1] + z * l[2]), T = S[lim(round(tex(atan2(a, z) + giro, Math.asin(lim(b, -1, 1)))), 0, S.length - 1)], p = T[lim(floor((amb + lu * (1 - amb)) * n + (Laminas.rz(x + 31, y + 7) - .5) * 1.1), 0, n - 1)]; D[k] = p[0]; D[k + 1] = p[1]; D[k + 2] = p[2]; D[k + 3] = 255; }
    q.clearRect(0, 0, c.width, c.height); q.putImageData(I, 0, 0); g.drawImage(c, 0, 0, w, w, x0, y0, w, w);
  }
  let MU = null; const mundos = () => MU ??= (() => { const { mapa, sombras, fb: f, crateres } = Laminas, cr = crateres(46, 9, .05, .22);
    return { tierra: [mapa((x, y, z, lo, la) => { const q = f(x * 1.7 + 12, y * 1.7, z * 1.7 + 4, 5), n = f(x * 3 + 40, y * 5, z * 3, 4); return n > .6 ? 4 : abs(la) > 1.22 ? 4 : q > .56 ? 3 : q > .5 ? 2 : q > .46 ? 1 : 0; }), sombras(['#1f5fae', '#3f8fce', '#4f9a4a', '#a8904a', '#f2f6ff'], 7, '#060a2c')], luna: [mapa((x, y, z) => { const c = cr(x, y, z), m = f(x * 1.6 + 3, y * 1.6, z * 1.6 + 9, 4); return c > 0 ? 3 : c < 0 ? 1 : m > .54 ? 0 : 2; }), sombras(['#8f8a8c', '#a09a98', '#cfc8bc', '#f2ead8'], 8, '#141230')], sol: [mapa((x, y, z) => floor(f(x * 5, y * 5, z * 5, 4) * 6.2) - 1), sombras(['#d8581a', '#f08a2a', '#ffb03a', '#ffcf5a', '#fff0a0'], 8, '#7a1a10', .55)], rojo: [() => 0, sombras(['#1a0c10'], 6, '#050208')] }; })();

  // ---- la banda de abajo, la misma de los otros hilos: a la izquierda, un personaje, un cuarto de luna o un sobre
  function banda(K_, desde, fin) {
    const B = 84, W_ = 270, K = K_.map((k, i) => ({ ...k, s: k.s - desde, p: hoja(W_ + 120, B, () => { const w = W_ + 120, c = k.c, r = dado(i * 13 + 5); E.g.drawImage(pano(c, w, B, i + 60), 0, 0); Pincel.canto(E.g, r, 0, 0, w, false, tono(c, .8), .92, 22); Pincel.canto(E.g, r, 0, 1, w, false, tono(c, .4), .8, 16); for (let x = 0; x < w;) { const l = 5 + floor(r() * 26); if (r() < .34) E.g.clearRect(x, 0, l, 1); x += l; } }) })); let T = []; fin -= desde;
    abre(2, t => {
      const { g, W, H } = E; if (!T.length) T = K.map(k => {
        const q = crea('div'), x = k.sab ? 226 : 196, an = 540 - x - 14, pon = (s, y, f, col) => { const e = letrero(s, `left:0;top:${y}px;font-size:${f}px;${col ? `color:${col}` : ''}`, k.c); q.append(e); cabe(e, an, f); return e; }; q.style.cssText = `position:absolute;left:${x}px;top:507px;width:${an}px;height:168px`; E.raiz.append(q); pon(k.a, 36, 31, css(mixc(k.c, '#fff6dc', .8))); const N = pon(k.n, 72, 62); N.style.top = 72 + (62 - parseFloat(N.style.fontSize)) * .45 + 'px'; return q;
      });
      const y = H - B; K.forEach((k, i) => {
        const u = t - k.s, ult = i + 1 === K.length, v = ult ? t - fin : t - K[i + 1].s, q = T[i]; if (u < 0 || v > .3) { q.style.opacity = 0; return; } const a = ease(u / .22), b = v > 0 ? ease(v / .2) : 0;
        const xa = mez(-10, W + 26, a), xb = ult ? mez(-10, W + 26, b) : -99; for (let x = 0; x < W; x += 6) { const j = hash(x + i * 7, 3) * 20; if (x > xa + j - 20 || x < xb + j - 20) continue; g.drawImage(k.p, floor(x + u * 34 % 100), 0, 6, B, x, y, 6, B); }
        for (let n = 0; n < 12; n++) { const l = 12 + hash(n, 2) * 34, x = W + 50 - (u * (220 + hash(n, 1) * 330) + hash(n, 5) * 400) % (W + 130), Y = y + 5 + hash(n, 9) * (B - 12); if (x < xa && x > xb) al_(.12 + .24 * hash(n, 4), () => F('#ffffff', x, Y, l, 1)); }
        q.style.opacity = min(1, max(0, u - .04) * 14) * (1 - min(1, max(0, v) / .1)); q.style.transform = `translateX(${((1 - ease((u - .04) / .24)) * 90 - min(u, 4) * 2 - max(0, b) * 50).toFixed(1)}px)`;
      });
      K.forEach((k, i) => {
        const u = t - k.s, ult = i + 1 === K.length, v = ult ? t - fin : t - K[i + 1].s; if (u < 0 || v > .24) return; const a = ease((u - .02) / .26), b = v > 0 ? (v / .24) ** 2 : 0, X = (1 - a) * -110 + b * 50, s = round(sin(t * 2.4) * 1.5); g.globalAlpha = v > 0 ? max(0, 1 - v / .2) : 1;
        if (k.ico) icono(k.ico, 49 + X, H - 42 + s, 6); else if (k.sobre) { const c = PZ['bi-sobrecito-' + k.sobre], im = Arte.L.biblioteca; g.drawImage(im, c[1], c[2], c[3], c[4], round(49 - 45 + X), H - 65 + s, c[3] * 3, c[4] * 3); } else sabio(k.sab, Arte.cuadro('numero', u), 48 - 61.5 + X, H - 93, 3, .95); g.globalAlpha = 1;
      });
    });
  }

  // ---- la felicitación. La Plaza Mayor, el reloj, doce uvas en parábola y los fuegos, que de lejos son discos y de cerca, esferas
  function plaza({ cuartos, lanza, no, camp, titulo, primo, firma, quien }) {
    const SU = 240, XP = 135, RX = 135, RY = SU - 145, VU = .66, BO = [130, 254]; let cie, fa, A, B, C, D, G_, N, tmp;
    // cuatro delante, a doble tamaño, y ocho detrás. Lanzan por turnos, uno de cada lado
    const SI = [[22, 334, 2], [248, 334, 2], [71, 336, 2], [200, 336, 2], [14, 261, 1], [256, 261, 1], [42, 257, 1], [229, 257, 1], [70, 261, 1], [200, 261, 1], [97, 257, 1], [173, 257, 1]], CA = camp.map((c, i) => [BO[0] + (i % 2 ? 13 : -13) + (hash(i, 3) - .5) * 12, BO[1] - 30 - 9 * hash(i, 4)]), ALTO = i => 74 + 46 * hash(i, 8) + (SI[i][2] > 1 ? 24 : 0);
    const mano = i => { const [x, y, e] = SI[i]; return [x + (x < 135 ? 9 : -9) * e, y - 23 * e]; }, en = (i, u) => { const [a, b] = mano(i), [c, d] = CA[i]; return [mez(a, c, u), mez(b, d, u) - 4 * ALTO(i) * u * (1 - u)]; }, uva = (x, y, e = 1) => { const r = 2 + e; U.bola('#2a5a1a', x, y, r + 1); U.bola('#8fcf4a', x, y, r); F('#e8ffb0', x - 1, y - 2, 2, 1); F('#5a9a2a', x, y + r - 1, 2, 1); };
    const FU = [[10, 135, 46, 62, 0], [10.5, 52, 62, 46, 1], [11, 222, 54, 50, 2], [11.75, 92, 34, 52, 3], [12.5, 188, 66, 46, 4], [13.25, 44, 44, 48, 0], [14, 135, 52, 66, 1], [14.5, 226, 40, 46, 3], [15.25, 74, 66, 46, 2], [16, 196, 50, 54, 4], [16.5, 46, 40, 44, 1], [17.1, 140, 44, 56, 0]].map(([s, ...r]) => [s - 10 + titulo, ...r]), COL = [['#ffffff', '#ffe08a', '#ffb43a'], ['#ffffff', '#8ae8ff', '#3f9ae8'], ['#ffffff', '#ffa0c8', '#e84a8a'], ['#ffffff', '#b8ff9a', '#4ac86a'], ['#ffffff', '#d8b0ff', '#8a5ae8']];
    const fuego = (t, [s, x, y, R, c], P) => { const u = t - s, C = COL[c]; if (u < 0) { const v = (u + .6) / .6; if (v > 0) for (let i = 0; i < 9; i++) al_((1 - i / 9) * v, () => F(i < 2 ? '#ffffff' : C[1], x + sin(v * 9 - i * .5) * 1.5, mez(SU - 30, y, 1 - (1 - v) ** 2) + P + i * 3, 1, 2)); return; } if (u > 2.1) return;
      const n = 300, r = R * (1 - exp(-u * 3.6)), fa_ = lim(1 - (u - .5) / 1.6, 0, 1); for (let i = 0; i < n; i++) { const z = 1 - 2 * (i + .5) / n, w = sqrt(1 - z * z), a = i * 2.39996 + c, px = w * cos(a), py = z, pz = w * sin(a), q = hash(i, c + 9); if (u > .5 + 1.5 * q) continue; const X = x + px * r, Y = y + P + py * r + 15 * u * u * (.5 + .5 * q), b = fa_ * (.55 + .45 * pz) * (u > .8 ? .5 + .5 * sin(t * 40 + i * 2) : 1); al_(b, () => F(u < .12 ? C[0] : pz > .25 ? C[1] : C[2], X, Y, u < .5 ? 2 : 1, u < .5 ? 2 : 1)); for (const j of [2, 4, 6]) al_(b * (.6 - .08 * j), () => F(C[2], X - px * j, Y - py * j - 1)); }
      con(() => U.luz(C[2], x, y + P, R * 1.7, .8 * max(0, 1 - u / 1.1))); };
    abre(2, t => {
      const { g, W, H } = E, P = round(20 * suave(entre(t, titulo - .15, titulo + 1))), ya = t >= camp[0];
      cie ??= hoja(W, H + 40, () => { F('#0b1040', 0, 0, W, H + 40); Arte.pon(E.g, 'espacio', -200, -40); Arte.pon(E.g, 'cielo', -227, SU - 428 + 40); E.g.globalCompositeOperation = 'multiply'; F('#7f88c8', 0, 0, W, H + 40); E.g.globalCompositeOperation = 'source-over'; });
      fa ??= hoja(W, H, () => {
        const g = E.g, y = SU, x0 = -((48 - round(XP - 24) % 48) % 48); for (let x = x0, i = 0; x < W; x += 48, i++) Arte.pon(g, ['tramo', 'tramo2', 'tramo3'][(i * 2 + 1) % 3], x, y - 132); Arte.pon(g, 'pabellon', XP - 48, y - 132 - 52); con(() => { U.bola('#3a2030', RX, RY, 13); U.bola('#f0c070', RX, RY, 12); U.bola('#fff2cc', RX, RY, 10.4); }); for (let i = 0; i < 12; i++) F(i % 3 ? '#a8703a' : '#3a2030', RX + sin(i * TAU / 12) * 9 - .5, RY - cos(i * TAU / 12) * 9 - .5, 1, 1);
        const r = dado(12); F('#3a2148', 0, y, W, H - y); for (let i = 0; i < W * (H - y) / 8; i++) { const l = 3 + floor(r() * 16), b = floor(r() ** 1.4 * (H - y)); F(['#432750', '#352046', '#4d2d54', '#2f1b40', '#573350'][floor(r() * 5)], floor(r() * W) - 4, y + b, l, 1); } for (let x = x0; x < W; x += 48) for (let k = 0; k < 40; k++) { const b = floor(r() ** 1.7 * 30), l = 3 + floor(r() * 12); g.fillStyle = ['#a85f4e', '#c98058', '#8a4c50', '#e0a068'][floor(r() * (b < 8 ? 4 : 3))]; if (r() < .8 - b / 40) g.fillRect(x + 24 - floor(l / 2) + floor((r() - .5) * (22 + b)), y + b, l, 1); } for (let j = 0, b = 4; y + b < H; j++, b += 5 + j * 2) for (let x = 0; x < W;) { const l = 5 + floor(r() * 22); F('rgba(24,12,40,.55)', x, y + b, l, 1); x += l + floor(r() * 5); }
        Pincel.canto(g, r, 0, y, W, false, '#ffcf9a', .85, 14); Pincel.canto(g, r, 0, y + 1, W, false, '#c4735a', .6, 9);
      });
      g.drawImage(cie, 0, P - 40); con(() => U.cielo(t, 40, .6)); for (const f of FU) fuego(t, f, P * .6); g.drawImage(fa, 0, P);
      // el reloj, con sus agujas; las campanas, arriba
      const pega = (L, d) => { let u = 9; for (const s of L) if (t >= s) u = t - s; return max(0, 1 - u / d); }, cu = pega(cuartos.flatMap(s => [s, s + .2]), .18), ca = pega(camp, .42), me = ya ? 0 : -TAU / 60 * mez(.62, .03, entre(t, 0, camp[0])); L('#3a1a2a', RX, RY + P, RX + sin(me) * 8.5, RY + P - cos(me) * 8.5); L('#3a1a2a', RX - 1, RY + P, RX - 1 + sin(me / 12) * 5, RY + P - cos(me / 12) * 5); L('#3a1a2a', RX, RY + P, RX + sin(me / 12) * 5, RY + P - cos(me / 12) * 5); F('#c84a3a', RX - 1, RY + P - 1, 2, 2);
      con(() => { if (cu) for (const x of [-12, 0, 12]) U.luz('#ffd070', RX + x, SU - 176 + P, 15, .6 * cu); U.luz('#ffe0a0', RX, RY + P, 26 + 26 * ca, .22 + .6 * ca); for (const s of camp) U.onda(RX, RY + P, t - s, '#fff0c0', 54, .45); });
      const fin = t > titulo, gente = k => SI.forEach(([x, y, e], i) => { if (e !== k) return; const q = camp[i] - VU, u = t - q, mal = i === 0 && t > lanza - .1 && t < lanza + .6, f = mal || u > -.08 && u < .5 ? Arte.cuadro('celebra', mal ? t - lanza + .1 : u + .08) : fin ? Arte.cuadro('celebra', (t + i * .13) % 1.5) : Arte.cuadro('', t, i * 1.3), b = fin ? round(abs(sin((t - titulo) * PI * 2 + i * .8)) * 2.2) : 0; F('rgba(20,8,30,.45)', x - 10 * e, y - 1 + P, 20 * e, 2 * e); sabio(quien[i], f, x - 20.5 * e, y - 31 * e - b + P, e); if (!ya && !(i === 0 && t > lanza) || ya && u < -.05) { const [a, b2] = mano(i); con(() => uva(a, b2 + P + sin(t * 3 + i), e > 1 ? 1 : 0)); } });
      gente(1);
      // las parábolas que van quedando dibujadas
      const TR = (en_, t0, n = 52, d = 3.4) => { for (let k = 0; k <= n; k += 1.5) { const u = k / n, v = t - t0 - u * VU; if (v < 0) continue; const [x, y] = en_(u); al_(max(0, 1 - v / d) ** .7 * (fin ? max(0, 1 - (t - titulo) / .4) : 1), () => { F('#5a3a10', x, y + P + 1, 2, 2); F('#fff0b0', x, y + P, 2, 1); }); } }; camp.forEach((c, i) => TR(u => en(i, u), c - VU)); gente(2);
      // la rana caza cada uva con la lengua y traga
      let tr = 9, li = -1; camp.forEach((c, i) => { if (t >= c - .09) { li = i; tr = t - c; } }); const X = 103, Y = 236, fr = fin ? (t - firma > 0 && t - firma < .7 ? 'd' : (t % .9 < .16 ? 'c' : 'a')) : li >= 0 && tr > .08 && tr < .36 ? 'd' : li >= 0 && tr > .36 && tr < .44 ? 'c' : t % 3.1 < .12 ? 'b' : 'a'; F('rgba(20,8,30,.5)', X + 4, Y + 95 + P, 56, 3); Arte.pon(g, 'rana62' + fr, X, Y + P);
      if (li >= 0 && tr < .13) { const k = tr < 0 ? 1 + tr / .09 : 1 - tr / .13, [cx, cy] = CA[li], mx = X + 27, my = Y + 18, x = mez(mx, cx, k), y = mez(my, cy, k) + P; for (const d of [0, 1]) L('#e85a7a', mx + d, my + P, x + d, y); L('#ffa0b0', mx, my + P, x, y); con(() => { U.bola('#ff7a96', x, y, 3); if (tr >= 0) uva(x, y, 1); }); }
      camp.forEach((c, i) => { const u = (t - c + VU) / VU; if (u > 0 && u < 1) { const [x, y] = en(i, u); con(() => uva(x, y + P, SI[i][2] > 1 ? 1 : 0)); } con(() => U.chispas(CA[i][0], CA[i][1] + P, t - c, 12, ['#ffffff', '#d8ff9a', '#8fcf4a'], 46, 90, i + 3)); });
      // la del que se ha adelantado: sube, le da a la calavera y rueda
      { const u = (t - lanza) / VU, [a, b] = mano(0), c = [133, 272], v = t - lanza - VU; if (u > 0) { TR(w => [mez(a, c[0], w), mez(b, c[1], w) - 4 * 96 * w * (1 - w)], lanza, 44, 1.6); let x, y; if (u < 1) { x = mez(a, c[0], u); y = mez(b, c[1], u) - 4 * 96 * u * (1 - u); } else if (v < .5) { const w = v / .5; x = mez(c[0], 92, w); y = mez(c[1], 333, w) - 4 * 20 * w * (1 - w); } else { const w = min(1, (v - .5) / .8); x = 92 - 12 * ease(w); y = 333 - abs(sin(min(1, w * 1.6) * PI)) * 5 * (w < .63 ? 1 : 0); } con(() => { uva(x, y + P, 1); U.chispas(c[0], c[1], v, 10, ['#ffffff', '#ffe08a'], 50, 90, 4); }); } }
      if (fin) al_(max(0, 1 - (t - titulo) / .3) * .8, () => F('#fff6d8', 0, 0, W, H));
      // al empezar, el reloj de cerca
      const z = t < .92 ? 3 : 1; if (z > 1) { tmp ??= hoja(W, H, () => 0); const q = tmp.getContext('2d'); q.clearRect(0, 0, W, H); q.drawImage(g.canvas, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(tmp, 90, 48, 90, 113, 0, 0, 270, 339); }
      G_ ??= letrero('31 de diciembre, 23:59', centro(560, 50, ORO), NOCHE); suelta(G_, t - .1); borra(G_, t - .84, .08);
      A ??= letrero('Todavía no', centro(12, 76), '#c4452c'); golpea(A, t - no); borra(A, t - camp[0] + .7); B ??= letrero('que eso eran los cuartos', centro(80, 36, ORO), NOCHE); suelta(B, t - no - .5); borra(B, t - camp[0] + .7);
      N ??= camp.map((c, i) => letrero(String(i + 1), centro(4, 104), '#c4452c')); N.forEach((e, i) => { golpea(e, t - camp[i]); borra(e, t - (camp[i + 1] ?? titulo), .01); });
      C ??= letrero('Feliz 2027', centro(9, 106), '#c4452c'); golpea(C, t - titulo); D ??= [letrero('Año primo: no hay quien lo divida', centro(108, 36, ORO), NOCHE), letrero('De parte de Eppur si croa', centro(105, 41, ORO), NOCHE)]; suelta(D[0], t - primo); borra(D[0], t - firma + .12); suelta(D[1], t - firma);
    });
  }

  // ---- la Biblioteca Antigua, a oscuras hasta que alguien enciende el velón. Encima, la bóveda con el cielo pintado. modo: 'entra' o 'cierre'
  function sala(tv, tt, ts, modo, textos) {
    let fo, luz, A, B, EZ = null, DO = null, q_; const giro = [0, 2]; abre(3, t => {
      const { g, W, H } = E, y0 = H - 150, cx = round(W / 2), my = H - 42, mx = cx - 58, u = t - tv;
      fo ??= hoja(W, H, () => {
        const g = E.g, r = dado(21); F('#151a52', 0, 0, W, y0 + 2); Pincel.vetas(g, r, 0, 0, W, y0 + 2, ['#1b2160', '#10143f', '#232a70', '#1a1c58'], 900, 4, 26); for (let i = 0; i < 90; i++) F(r() < .3 ? '#ffe9a8' : '#b08a4a', floor(r() * W), floor(r() * (y0 - 4)), 1, 1);
        // dos figuras en oro, como las que quedan del cielo pintado: el Cisne y la Osa
        const fig = (P, J) => { for (const [a, b] of J) L('#a87c3a', ...P[a], ...P[b]); for (const [x, y] of P) { F('#ffe9a8', x - 1, y, 3, 1); F('#ffe9a8', x, y - 1, 1, 3); F('#ffffff', x, y); } }; fig([[18, 20], [30, 24], [42, 29], [56, 35], [38, 14], [46, 46], [64, 44]], [[0, 1], [1, 2], [2, 3], [4, 2], [2, 5], [3, 6]]); fig([[112, 18], [124, 15], [134, 19], [143, 25], [141, 36], [156, 38], [160, 27]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 3]]);
        for (const c of [-30, 90, 210]) for (let x = -62; x <= 62; x++) { const y = y0 + 2 - 60 * sqrt(max(0, 1 - (x / 62) ** 2)); if (r() < .9) { F('#5a3a6a', c + x, y, 1, 2); F('#b88a9a', c + x, y); } } Arte.pon(g, 'bi-sala', cx - 240, y0);
      }); g.drawImage(fo, 0, 0); for (let i = 0; i < 12; i++) al_(.5 + .5 * sin(t * (1.1 + hash(i, 5)) + i * 2), () => F('#fff6d0', hash(i, 1) * W, hash(i, 2) * (y0 - 6)));
      for (const s of [-80, 80]) { const x = cx + s; for (let j = 0; j < 46; j += 2) F(`rgba(150,180,255,${.05 * (1 - j / 60)})`, x - 8 - j * .9 * sign(s), y0 + 92 + j, 20 + j * .3, 2); }
      // los «libros redondos»
      const { mapa, sombras, fb: f } = Laminas; EZ ??= [[mapa((x, y, z, lo, la) => { const q = f(x * 1.7 + 12, y * 1.7, z * 1.7 + 4, 5); return abs(la) > 1.3 ? 3 : q > .54 ? 2 : q > .47 ? 1 : abs(sin(lo * 6)) < .09 || abs(sin(la * 6)) < .09 ? 4 : 0; }), sombras(['#4f8a8c', '#7a5a34', '#b98a4c', '#e8d8ac', '#3f7478'], 6, '#1a0c24')], [mapa((x, y, z, lo, la) => { const q = Laminas.azar(floor(lo * 20) * 31 + floor(la * 16)); return q > .93 ? 2 : abs(sin(lo * 4)) < .08 || abs(la) < .05 || abs(la + .4 * sin(lo)) < .05 ? 1 : 0; }), sombras(['#1f3486', '#8a7a4a', '#fff0b0'], 6, '#0a0624')]];
      [[-4, H - 58, 0], [W - 34, H - 58, 1]].forEach(([x, y, n]) => { F('rgba(6,3,18,.5)', x + 3, y + 48, 32, 2); esfera(x + 19, y + 18, 15.4, ...EZ[n], { giro: t * (n ? -.5 : .6) + giro[n], eje: .41, amb: .16, l: n ? [-.62, -.38, .68] : [.62, -.38, .68] }); Arte.pon(g, 'bi-globo', x, y); });
      F('rgba(6,3,18,.45)', mx + 4, H - 5, 108, 3); Arte.pon(g, 'bi-mesa', mx, my); const vx = mx + 54, vy = my - 15; Arte.pon(g, 'bi-velon', vx, vy);
      // encima de la mesa: los libros con la rana y los sobres
      { let y = my - 1; for (const [c, w, h] of [['#b8343c', 24, 4], ['#1f7a6c', 20, 3], ['#2f4fb0', 22, 4]]) { y -= h; F('#120a1c', mx + 76, y - 1, w + 2, h + 1); F(c, mx + 77, y, w, h); F('#e2c99a', mx + 78, y + 1, w - 1, h - 2); F(al('#ffffff', .3), mx + 77, y, w, 1); } rana(mx + 74, y - 41, t, modo === 'cierre' ? ts : 99); }
      const so = modo === 'cierre' ? ['l'] : ['c', 'c', 'c']; so.forEach((s, i) => Arte.pon(g, 'bi-sobrecito-' + s, mx + 14 + i % 2, my - 7 - i * 3 - (modo === 'cierre' ? round(3 + 2 * sin(t * 2.4)) : 0)));
      sabio('hipatia', Arte.cuadro(t > tt && t < tt + 1.3 ? 'celebra' : 'numero', t > tt ? t - tt : t), 22, H - 37);
      // la luz del velón: crece a saltos, como las de verdad
      luz ??= hoja(W / 2, ceil(H / 2), () => 0); const q = luz.getContext('2d'), R = u < 0 ? 0 : (u < .16 ? 20 + 110 * u : 40 + 120 * ease((u - .16) / 1.1)) * (1 + .02 * sin(t * 13) + .015 * sin(t * 21)); q.fillStyle = u < 0 ? '#23265c' : '#2c2650'; q.fillRect(0, 0, W, H); const TT = ['#3a3060', '#5c4668', '#86646e', '#b48a7a', '#dcb48c', '#f6dcb0', '#ffffff']; if (R) TT.forEach((c, k) => { const r = R * (1 - k / TT.length) ** .7; q.fillStyle = c; for (let y = -floor(r); y <= r; y++) { const w = sqrt(max(0, r * r - y * y)), a = (hash(y + 200, k) - .5) * 5, b = (hash(y + 500, k) - .5) * 5; q.fillRect(round((vx + 4) / 2 - w + a), round(vy / 2 + y), round(2 * w + b - a), 1); } });
      g.globalCompositeOperation = 'multiply'; g.imageSmoothingEnabled = false; g.drawImage(luz, 0, 0, W, H + H % 2); g.globalCompositeOperation = 'source-over';
      if (u > 0) { const fl = floor(t * 7) % 3; F('#ffb347', vx + 3, vy - 3, 3, 4); F('#fff3b0', vx + 4, vy - 4 - (fl === 1), 1, 4); F('#ff8a3a', vx + 3 + (fl === 2), vy - 5, 1, 2); con(() => { U.luz('#ffb04a', vx + 4, vy, 30 + 2 * sin(t * 13), .5); U.chispas(vx + 4, vy, u, 20, ['#ffffff', '#ffe08a', '#ff8a3a'], 40, 50, 5); if (modo === 'cierre') U.luz('#c9a8ff', mx + 29, my - 4, 22 + 4 * sin(t * 3), .5); for (let i = 0; i < 16; i++) { const p = (t * .12 + hash(i, 61)) % 1; al_(sin(p * PI) * .6, () => F('#ffdf9a', hash(i, 62) * W + 5 * sin(t * .6 + i), H - 12 - 120 * p)); } }, 3); }
      A ??= letrero(textos[0], centro(...(modo === 'cierre' ? [40, 60, 'color:#fff;'] : [28, 104])), modo === 'cierre' ? '#3347b8' : '#c4452c'); B ??= letrero(textos[1], centro(modo === 'cierre' ? 112 : 134, modo === 'cierre' ? 38 : 36, ORO), NOCHE); golpea(A, t - tt); suelta(B, t - ts);
    });
  }

  // ---- el desfile de los ocho libros: cada uno cae, se abre de golpe y suelta tres de sus láminas
  function libros(D, TRES) {
    const X = [-9, 87, 183]; let P, T, Q; abre(2, t => {
      const { g, W, H } = E; P ??= LIBROS.map((l, i) => hoja(W, H, () => { E.g.drawImage(pano(l.tono, W, H, i + 31), 0, 0); F('rgba(5,5,28,.34)', 0, 0, W, H); })); Q ??= LIBROS.map(l => TRES[l.id].map(i => lamina([l.id, i])));
      T ??= LIBROS.map(l => { const q = crea('div'), c = css(mixc(l.tono, '#0a0636', .55)); q.style.cssText = 'position:absolute;inset:0;opacity:0'; E.raiz.append(q); const a = letrero(l.n, centro(22, 88), c), b = letrero(l.s, centro(104, 34, ORO), NOCHE), n = letrero(String(l.C.length), 'left:36px;width:130px;text-align:center;top:530px;font-size:92px', c), m = letrero('láminas', 'right:28px;width:150px;text-align:center;top:560px;font-size:44px;' + ORO, c); q.append(a, b, n, m); cabe(a, 541, 88); cabe(b, 541, 34); return q; });
      const i = min(7, floor(t / D)), u = t - i * D, l = LIBROS[i], ent = ease(u / .22); T.forEach((q, k) => { const v = t - k * D; q.style.opacity = v < 0 ? 0 : min(1, v / .06) * (1 - lim((v - D + .08) / .08, 0, k < 7 ? 1 : 0)); q.style.transform = `translateX(${((1 - ease(v / .2)) * 50).toFixed(1)}px)`; }); Q.forEach((c, k) => { if (k !== i) c.forEach(z => z.quita()); });
      if (i) g.drawImage(P[i - 1], 0, 0); for (let y = 0; y < H; y += 6) { const j = hash(y, i + 3) * 40, a = (W + 60) * ent - j; if (a > 0) g.drawImage(P[i], W - a, y, a, 6, W - a, y, a, 6); }
      const bx = 89, sa = entre(u, .1, .2), by = u < .14 ? mez(360, 222, ease(u / .14)) : 222 + round(3 * sin(entre(u, .14, .3) * PI)); con(() => { U.luz(css(mixc(l.tono, '#fff0c0', .6)), 135, 232, 90 * sa + 6 * sin(t * 5), .55 * sa); });
      // las láminas salen de detrás del libro y se abren en abanico
      for (const k of [0, 2, 1]) { const v = u - .1 - (k === 1 ? 0 : .06), q = ease(v / .26); if (v <= 0) { Q[i][k].quita(); continue; } Q[i][k].pinta(mez(87, X[k], q), mez(236, 77 + (k === 1 ? 0 : 7), q) - 8 * sin(q * PI) + sin(t * 2 + k) * 1.2, t, { alfa: min(1, v / .07) }); }
      const c = PZ['ca-tapa-' + l.id]; F('rgba(4,3,20,.5)', bx + 4, by + 112, 92, 6); g.drawImage(Arte.L.cartas, c[1], c[2], c[3], c[4], bx, by, 92, 116); con(() => U.chispas(135, 226, u - .1, 26, ['#ffffff', '#ffe08a', css(mixc(l.tono, '#ffffff', .5))], 110, 110, i + 5));
    });
  }
  // los ocho, en su estantería
  function estante(S, tt, ts) {
    let M, T, A, B; const y0 = [204, 308]; abre(2, t => { const { g, W, H } = E; M ??= hoja(W, H, () => { const r = dado(12); F('#1c1430', 0, 0, W, H); Pincel.vetas(E.g, r, 0, 0, W, H, ['#221a3a', '#181028', '#281e44'], 1500, 3, 26); for (const y of y0) { F('#4a2c22', 0, y, W, 9); Pincel.vetas(E.g, r, 0, y, W, 9, ['#5a3626', '#3c221a', '#6a4430'], 160, 5, 40); Pincel.canto(E.g, r, 0, y, W, false, '#a8703e', .94, 18); F('rgba(4,2,14,.5)', 0, y + 9, W, 5); } }); g.drawImage(M, 0, 0); con(() => { U.luz('#ffb04a', 135, 150, 190 + 4 * sin(t * 9), .14); });
      T ??= LIBROS.map((l, i) => { const e = letrero(l.n.replace('Caos y fractales', 'Caos'), `left:${(4 + i % 4 * 67) * 2 - 20}px;width:150px;text-align:center;top:${(y0[floor(i / 4)] + 10) * 2}px;font-size:26px;${ORO}`, '#2a1420'); return e; });
      LIBROS.forEach((l, i) => { const u = t - S[i], x = 10 + i % 4 * 67, y = y0[floor(i / 4)] - 58, q = u < 0 ? 0 : ease(u / .2), b = t > tt && (t - tt - i * .09) % 2.4 < .3 ? round(sin(((t - tt - i * .09) % 2.4) / .3 * PI) * 6) * (t - tt - i * .09 > 0 ? 1 : 0) : 0; suelta(T[i], u - .1, 8); if (u < 0) return; F('rgba(4,2,14,.45)', x + 3, y + 54, 46, 4); Arte.pon(g, 'ca-tapa-' + l.id, x, mez(y - 70, y, q * q) - b); con(() => U.chispas(x + 23, y + 56, u - .14, 12, ['#fff8e0', '#ffe08a', css(mixc(l.tono, '#ffffff', .5))], 50, 70, i + 3)); });
      A ??= letrero('¿Por cuál empezáis?', centro(70, 60), '#c4452c'); B ??= letrero('Todos tienen huecos', centro(146, 42, ORO), NOCHE); golpea(A, t - tt); suelta(B, t - ts); });
  }

  // ---- el muro: veinte láminas quietas hasta que cae el título
  const MURO = [['astros', 7], ['cuerpos', 32], ['formulas', 21], ['caos', 12], ['efemerides', 58], ['curvas', 14], ['cielo', 59], ['particulas', 16], ['cuerpos', 15], ['efemerides', 1], ['caos', 3], ['astros', 44], ['curvas', 27], ['cielo', 82], ['efemerides', 45], ['cuerpos', 10], ['astros', 33], ['formulas', 30], ['curvas', 8], ['particulas', 26]];
  function muro(tt, ts) {
    let Q, A, B, ve; abre(2, t => { const { g, W, H } = E, vi = max(0, t - tt), T = vi * 1.15, ox = 14 * t, oy = 9 * t + 20 * ease(vi / .8); Q ??= MURO.map((c, i) => lamina(c, [1, 4, 11, 16].includes(i) ? 2 : 1)); F('#0a0826', 0, 0, W, H);
      const an = 5 * 100, al = 4 * 138; Q.forEach((c, i) => { const r = floor(i / 5), x = ((i % 5 * 100 + (r % 2) * 50 - ox) % an + an) % an - 104, y = ((r * 138 - oy) % al + al) % al - 138; if (x > W || y > H) { c.pinta(-500, -500, T, { alfa: 0 }); return; } c.pinta(x, y, T, { ix: vi ? undefined : 0, iy: vi ? undefined : 0, velo: vi ? .9 * exp(-(((y + 120 - 166) / 62) ** 4)) : .5 }); });
      // quietas, a media luz. Detrás del título, un velo para que se lea
      const k = .62 * (1 - ease(vi / .25)); if (k > .01) al_(k, () => F('#080624', 0, 0, W, H)); ve ??= hoja(W, H, () => { for (let y = 0; y < H; y++) for (let x = 0; x < W;) { const l = 3 + floor(hash(x, y) * 9), a = .74 * exp(-(((y - 166) / 56) ** 4)); F(`rgba(8,6,36,${a * (.9 + .1 * hash(x, y + 1))})`, x, y, l, 1); x += l; } }); al_(ease(vi / .2), () => g.drawImage(ve, 0, 0)); al_(vi ? max(0, 1 - vi / .28) * .7 : 0, () => F('#fff6d8', 0, 0, W, H));
      A ??= letrero('372 láminas', centro(258, 108), '#c4452c'); B ??= letrero('y ninguna se está quieta', centro(366, 46, ORO), NOCHE); golpea(A, t - tt); suelta(B, t - ts); });
  }

  // ---- los cuatro periodos: lo que tarda en pasar cada cosa. Una vuelta entera de la Tierra, de la Luna y del año; y Venus por delante del Sol, que es una vez en la vida
  const PE = [['d', 'Diaria', '192 de las que pasan cada día', '#a8642a'], ['l', 'Lunar', '103 de las de una vez al mes', '#3f5f9a'], ['a', 'Anual', '63 de las de una vez al año', '#b0801a'], ['s', 'Secular', '14 de las de una vez en la vida', '#8a2f8f']];
  function periodos(D, TRES) {
    const X = [-9, 87, 183], cx = 135, cy = 134; let fo, T, Q; abre(2, t => {
      const { g, W, H } = E, M = mundos(); fo ??= hoja(W, H, () => { F('#0a0c30', 0, 0, W, H); for (let j = 0; j < H; j += 320) Arte.pon(E.g, 'espacio', -190, j); F('rgba(6,6,30,.35)', 0, 0, W, H); }); g.drawImage(fo, 0, 0); con(() => U.cielo(t, 50, .7)); Q ??= PE.map(([p]) => TRES[p].map((c, k) => lamina(c, p === 's' && k === 1 ? 2 : 1)));
      T ??= PE.map(([p, n, s, c]) => { const q = crea('div'); q.style.cssText = 'position:absolute;inset:0;opacity:0'; E.raiz.append(q); q.append(letrero(n, centro(16, 94), c), letrero(s, centro(108, 38, ORO), NOCHE)); return q; });
      const i = min(3, floor(t / D)), u = t - i * D, v = u / D, ent = ease(u / .3), sal = i < 3 ? entre(u, D - .14, D) : 0, k = (.6 + .4 * ent) * (1 + .5 * sal), vu = suave(v) * TAU; T.forEach((q, j) => { const w = t - j * D; q.style.opacity = w < 0 ? 0 : min(1, w / .05) * (1 - lim((w - D + .1) / .1, 0, j < 3 ? 1 : 0)); q.style.transform = `scale(${(1 + .2 * (1 - ease(w / .2))).toFixed(3)})`; }); Q.forEach((c, j) => { if (j !== i) c.forEach(z => z.quita()); });
      const orb = (a, b, c) => { for (let j = 0; j < 90; j++) if (j % 3) F(c, cx + cos(j / 90 * TAU) * a * k, cy + sin(j / 90 * TAU) * b * k); }, ve = (1 - sal) * min(1, u / .1); g.globalAlpha = ve;
      if (i === 0) { con(() => U.luz('#4a8aff', cx, cy, 72 * k, .35 * ve)); esfera(cx, cy, 50 * k, ...M.tierra, { giro: -vu, eje: .41, l: [-.72, -.25, .64], amb: .1 }); }
      if (i === 1) { orb(104, 34, '#6a78b8'); const a = vu - PI / 2, lx = cx + cos(a) * 104 * k, ly = cy + sin(a) * 34 * k, pon = () => esfera(lx, ly, 11 * k, ...M.luna, { l: [-.95, -.1, .3], giro: a, amb: .05 }); if (sin(a) < 0) pon(); esfera(cx, cy, 24 * k, ...M.tierra, { giro: -vu * 6, eje: .41, l: [-.95, -.1, .3], amb: .08 }); if (sin(a) >= 0) pon(); }
      if (i === 2) { orb(112, 40, '#a8925a'); const a = vu - PI / 2, lx = cx + cos(a) * 112 * k, ly = cy + sin(a) * 40 * k, dx = cx - lx, dy = (cy - ly) * 2.4, d = hypot(dx, dy), pon = () => esfera(lx, ly, 8 * k, ...M.tierra, { giro: -t * 9, eje: .41, l: [dx / d * .9, dy / d * .5, .3], amb: .1 }); if (sin(a) < 0) pon(); con(() => U.luz('#ffb04a', cx, cy, 66 * k + 2 * sin(t * 5), .7 * ve)); esfera(cx, cy, 24 * k, ...M.sol, { giro: -t * .6, l: [0, 0, 1], amb: .5 }); if (sin(a) >= 0) pon(); }
      if (i === 3) { con(() => U.luz('#ff9a3a', cx, cy, 104 * k + 3 * sin(t * 4), .6 * ve)); esfera(cx, cy, 58 * k, ...M.sol, { giro: -t * .12, l: [0, 0, 1], amb: .42 }); const w = entre(u, .25, D - .1), x = cx + mez(-66, 66, w) * k, y = cy + mez(-26, -12, w) * k; for (let j = 0; j < w * 30; j++) { const s = j / 30; if (j % 2) al_(.5 * ve, () => F('#7a2a10', cx + mez(-66, 66, s), cy + mez(-26, -12, s), 2, 1)); } U.g; con(() => { U.bola('#1a0810', x, y, 4); }); g.globalAlpha = ve; }
      g.globalAlpha = 1; for (const j of [0, 2, 1]) { const w = u - .16 - j * .1, q = ease(w / .28); if (w <= 0) { Q[i][j].quita(); continue; } Q[i][j].pinta(X[j], mez(H + 10, 200 + (j === 1 ? -4 : 3), q) + 150 * sal * sal + sin(t * 2 + j) * 1.2, t, { alfa: min(1, w / .06) }); }
      al_(i === 3 ? max(0, 1 - u / .25) * .7 : 0, () => F('#ffd8ff', 0, 0, W, H)); });
  }

  // ---- la hoja de enero, con los días que tienen lámina
  function enero(S, tt, ts) {
    const X = [-9, 87, 183], ID = [0, 1, 2], DI = [1, 4, 7, 10, 27], x0 = 29, y0 = 80, cw = 30, ch = 18, si = d => { const k = d + 3; return [x0 + 1 + k % 7 * cw, y0 + 20 + floor(k / 7) * ch]; }; let fo, Q, A, B, M; abre(2, t => {
      const { g, W, H } = E; fo ??= hoja(W, H, () => {
        const r = dado(5), g = E.g; E.g.drawImage(pano('#5a2a44', W, H, 9), 0, 0); F('rgba(5,5,28,.5)', 0, 0, W, H); F('rgba(4,3,20,.5)', x0 + 4, y0 + 6, 212, 114); F('#e8d8ac', x0, y0, 212, 114); Pincel.vetas(g, r, x0, y0, 212, 114, ['#efe2bc', '#dcc996', '#f4eacb', '#e4d4a4'], 900, 5, 40); F('#b8343c', x0, y0, 212, 18); Pincel.vetas(g, r, x0, y0, 212, 18, ['#c84450', '#a82c34', '#b8343c'], 160, 4, 24); Pincel.canto(g, r, x0, y0 + 18, 212, false, '#7a1a24', .9, 14); Pincel.canto(g, r, x0, y0 + 113, 212, false, '#a8905a', .9, 14);
        for (let d = 1; d <= 31; d++) { const [x, y] = si(d); con(() => U.cifra(DI.includes(d) ? '#a8242c' : '#4a3424', d, x + (d < 10 ? 11 : 8), y + 4, 2)); } for (let i = 1; i < 7; i++) for (let y = y0 + 22; y < y0 + 110; y += 3) F('#c8b27a', x0 + i * cw, y, 1, 1);
      }); g.drawImage(fo, 0, 0); M ??= letrero('Enero de 2027', `left:0;right:0;text-align:center;top:${y0 * 2 + 2}px;font-size:36px;color:#fff4d6`, '#7a1a24'); Q ??= ID.map(i => lamina(['efemerides', i], i === 0 ? 2 : 1));
      DI.forEach((d, i) => { const [x, y] = si(d), s = S[i] ?? S[2] + .4 + .15 * i, u = t - s; if (u < 0) return; const q = ease(u / .16), c = i < 3 ? '#c8303a' : '#b0802a'; for (let a = 0; a < 64 * q; a++) { const w = a / 64 * TAU - 1; F(c, x + 15 + cos(w) * (12 + hash(a, d)), y + 9 + sin(w) * (8 + .6 * hash(a, d + 1)), 1, 1); F(c, x + 15 + cos(w) * 12, y + 9 + sin(w) * 8, 2, 1); } con(() => U.chispas(x + 15, y + 9, u, 12, ['#ffffff', '#ffe08a', '#ff8a7a'], 50, 70, i + 2)); });
      for (const k of [0, 2, 1]) { const u = t - S[k] - .1, q = ease(u / .34), [x, y] = si(DI[k]); if (u <= 0) continue; Q[k].pinta(mez(x - 33, X[k], q), mez(y - 30, 201 + (k === 1 ? -3 : 3), q) + sin(t * 2 + k) * 1.2, t, { alfa: min(1, u / .08) }); }
      A ??= letrero('Y 60 tienen día', centro(18, 82), '#c4452c'); B ??= letrero('Abrís un sobre ese día y os toca', centro(102, 37, ORO), NOCHE); golpea(A, t - tt); suelta(B, t - ts); });
  }

  // ---- las tres monedas de siempre y la que falta
  const MC = { perseida: '#8fb0ff', prisma: '#b07bff', eclipse: '#ffb84a', cuarto: '#ffe9b0' };
  function monedas(S, tt, ts) {
    const K = [['perseida', 48, 206, 4, 'Perseidas'], ['prisma', 135, 206, 4, 'Prismas'], ['eclipse', 222, 206, 4, 'Eclipses'], ['cuarto', 135, 274, 8, 'Cuartos']]; let n, A, B, N, M; abre(2, t => {
      const { g, W, H } = E; n ??= hoja(W, H, () => { F('#0a1030', 0, 0, W, H); for (let j = 0; j < H; j += 320) Arte.pon(E.g, 'espacio', -190, j); }); g.drawImage(n, 0, 0); con(() => U.cielo(t, 50, .7)); const sube = ease(entre(t, S[3] - .32, S[3] - .02)), baja = t > S[3];
      K.forEach(([m, x, y1, e], i) => { const u = t - S[i], y0 = i < 3 ? y1 - 62 * sube : y1 - 22; if (u < -.4) return; const f = lim((u + .4) / .4, 0, 1), y = u < 0 ? mez(-70, y0, f * f) : y0 - abs(sin(min(u / .5, 1) * PI)) * (i < 3 ? 22 : 30) * (u < .5 ? 1 : 0) + (u > .5 ? sin(t * 2.2 + i * 1.4) * 2 : 0); if (u < 0) for (let k = 1; k < 14; k++) al_(.5 * (1 - k / 14), () => F(MC[m], x - 3, y - k * 8, 6, 5)); con(() => U.luz(MC[m], x, y, (i < 3 ? 30 : 62) + 3 * sin(t * 2 + i), .5)); icono(m, x, y, e); con(() => { U.chispas(x, y0 + 16, u, i < 3 ? 20 : 40, ['#ffffff', '#ffe08a', MC[m]], i < 3 ? 80 : 130, 120, i + 7); U.onda(x, y0 + 14, u, MC[m], i < 3 ? 44 : 100, .6, .4); }); });
      N ??= K.map(([, x, , , s], i) => letrero(s, `left:${x * 2 - 100}px;width:200px;text-align:center;font-size:${i < 3 ? 36 : 54}px;${ORO}`, NOCHE)); N.forEach((e, i) => { suelta(e, t - S[i] - .1, 10); e.style.top = (i < 3 ? 454 - 124 * sube : 594) + 'px'; }); M ??= [letrero('para los personajes', `left:0;right:0;text-align:center;top:376px;font-size:28px;color:#b8c6ff`, NOCHE), letrero('para las láminas', `left:0;right:0;text-align:center;top:644px;font-size:28px;color:#b8c6ff`, NOCHE)]; suelta(M[0], t - S[3] - .2, 8); suelta(M[1], t - S[3] - .35, 8);
      al_(baja ? max(0, 1 - (t - S[3]) / .25) * .45 : 0, () => F('#fff6d8', 0, 0, W, H)); A ??= letrero('La cuarta moneda', centro(38, 70), '#c4452c'); B ??= letrero('es un cuarto. De luna', centro(112, 50, ORO), NOCHE); golpea(A, t - tt); suelta(B, t - ts); });
  }

  // ---- cuatro cuartos hacen una luna, y una luna paga un sobre
  function junta(S, tl, tc) {
    const cx = 135, R = 62, Q = [[1, -1], [1, 1], [-1, 1], [-1, -1]]; let n, A, B, C; abre(2, t => {
      const { g, W, H } = E, M = mundos(), v = t - tc; n ??= hoja(W, H, () => { F('#0a1030', 0, 0, W, H); for (let j = 0; j < H; j += 320) Arte.pon(E.g, 'espacio', -120, j); }); g.drawImage(n, 0, 0); con(() => U.cielo(t, 60, .8)); const cy = 176;
      // el hueco que hay que llenar
      if (v < 0) for (let a = 0; a < 120; a++) if (a % 3) F('#4a58a0', cx + cos(a / 120 * TAU) * (R + 2), cy + sin(a / 120 * TAU) * (R + 2)); if (v < 0 && t < tl) { for (let k = -R; k < R; k += 4) { F('#3a478f', cx + k, cy, 2, 1); F('#3a478f', cx, cy + k, 1, 2); } }
      // el sobre sube desde abajo; la luna se mete, se cierra la solapa y cae el lacre
      const sb = 'ca-sobre-c-', e = 2, xs = cx - 114, ys = round(mez(H + 20, H - 268 - 6, ease(v / .3))), me = entre(v, .2, .62), ci = entre(v, .66, .86), la = v - .9; const pz = (q, sy, alto, dy, h2) => { const p = PZ[q]; g.drawImage(Arte.L.cartas, p[1], p[2] + sy, 114, alto, xs, ys + dy, 228, h2); };
      if (v > -.02) { F('rgba(4,3,20,.5)', xs + 6, ys + 262, 218, 8); pz(sb + 'dentro', 50, 84, 100, 168); if (ci < .5) { const h = round(102 * (1 - ci * 2)); pz(sb + 'dentro', 0, 51, 102 - h, h); } }
      S.forEach((s, i) => { const u = t - s; if (u < -.34 || me >= 1) return; const q = u < 0 ? (1 + u / .34) ** 2 : 1, [a, b] = Q[i], d = (1 - q) * 190, k = 1 - .55 * ease(me), y = mez(cy, ys + 150, me * me), x = cx + a * d, yy = y + b * d; if (u < 0) for (let j = 1; j < 9; j++) al_(.25 * (1 - j / 9), () => F('#ffe9b0', x + a * (20 + j * 9), yy + b * (20 + j * 9), 5, 5)); esfera(x, yy, R * k, ...M.luna, { l: [-.3, -.35, .9], giro: .4, amb: .18, alfa: (p, w) => p * a >= 0 && w * b >= 0 }); con(() => { U.chispas(cx + a * 26, cy + b * 26, u, 20, ['#ffffff', '#ffe08a', '#c6d4ee'], 90, 90, i + 4); }); al_(u > 0 ? max(0, 1 - u / .2) * .6 : 0, () => { E.g.fillStyle = '#ffffff'; for (let w = 0; w < R; w++) { const l = sqrt(R * R - w * w); E.g.fillRect(a > 0 ? cx : round(cx - l), cy + b * w, round(l), 1); } }); });
      con(() => { if (t > tl && v < .6) U.luz('#ffe9b0', cx, mez(cy, ys + 150, me * me), 130 * (1 - .5 * me) + 4 * sin(t * 3), .26); U.onda(cx, cy, t - tl, '#fff6d0', 170, .8); });
      if (v > -.02) { pz(sb + 'frente', 50, 84, 100, 168); if (ci >= .5) { const h = round(100 * (ci * 2 - 1)); pz(sb + 'solapa', 50, 50, 100, h); } if (la > 0) { const p = PZ['ca-lacre-c'], k = la < .1 ? 3 : 2; al_(min(1, la / .05), () => g.drawImage(Arte.L.cartas, p[1], p[2], 32, 32, cx - 16 * k, ys + 196 - 16 * k, 32 * k, 32 * k)); con(() => { U.chispas(cx, ys + 196, la - .08, 30, ['#ffffff', '#ff9a8a', '#dc5a50'], 110, 130, 9); U.onda(cx, ys + 196, la - .08, '#ffe0c0', 90, .5); }); } con(() => U.chispas(cx, ys + 110, v - .6, 26, ['#ffffff', '#ffe08a', '#c6d4ee'], 100, 60, 3)); }
      al_(t > tl ? max(0, 1 - (t - tl) / .3) * .6 : 0, () => F('#fff6d8', 0, 0, W, H));
      A ??= letrero('Cuatro cuartos', centro(40, 84), '#3f5fc0'); B ??= letrero('Una luna', centro(34, 100), '#c4452c'); C ??= letrero('Un sobre', centro(34, 100), '#c4452c'); golpea(A, t - S[0]); borra(A, t - tl + .02, .02); golpea(B, t - tl); borra(B, t - tc + .02, .02); golpea(C, t - tc); });
  }
  return { banda, plaza, sala, libros, estante, muro, periodos, enero, monedas, junta, hojas, MURO };
})();
