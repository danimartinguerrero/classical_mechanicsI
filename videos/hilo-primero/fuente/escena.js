// Lo que no está en el juego y se pinta solo para estos clips, con sus mismos dibujos y su mismo pincel: los dorsos que se reparten,
// los modelos a pantalla, la banda de rótulos, la lluvia de perseidas, las tablas de los logros y el muro de siluetas.
// Se apoya en las piezas de la escena del hilo de los poderes, que se carga antes.
const Primero = (() => {
  const E = Escena, { ease, brota, hash } = Efecto.U, { F, L, tono, hoja, pano, sabio, abre, letrero, cabe } = E, al_ = (a, f) => { E.g.globalAlpha = a; f(); E.g.globalAlpha = 1; };
  const COL = { b: '#5f78d0', B: '#a9c4ff', W: '#ffffff', y: '#ffe08a', o: '#f0a83c' }, FUGAZ = ['..........bb.', '........bBb..', '....o..BBb...', '....y.WBB....', '...oyoWB.....', 'ooyyWWyoo....', '.oyWWWyo.....', '..oyWyo......', '..yyyyy......', '.oyo.oyo.....', '.o.....o.....'];
  const fugaz = (x, y, e = 1) => FUGAZ.forEach((f, j) => [...f].forEach((c, i) => { if (COL[c]) F(COL[c], x + i * e, y + j * e, e, e); }));
  const dorso = {}, carga = () => Promise.all(ORDEN_.map(b => new Promise(ok => { const i = new Image(); i.onload = () => { dorso[b] = i; ok(); }; i.src = `arte/naipe-${b}.png`; }))), ORDEN_ = ['numeros', 'calculo', 'varias', 'algebra', 'geometria', 'fisica1', 'fisica2'];
  // la noche del juego, con sus estrellas
  const noche = (y = 0) => hoja(E.W, E.H, () => { F('#0a1030', 0, 0, E.W, E.H); for (let j = 0; j < E.H; j += 320) Arte.pon(E.g, 'espacio', -190, j - y); });
  const titila = (t, n = 26, h = E.H) => { for (let i = 0; i < n; i++) { const a = .5 + .5 * sin(t * (1 + hash(i, 1)) + i * 3); if (a > .45) al_(a, () => F(i % 4 ? '#cfd8ff' : '#ffffff', hash(i, 2) * E.W, hash(i, 3) * h)); } };
  const suelta = (e, u, dy = 14) => { e.style.opacity = min(1, max(0, u) / .12); e.style.transform = `translateY(${((1 - ease(u / .26)) * dy).toFixed(1)}px)`; };
  // una carta por detrás, girada sobre su eje (g: 1 de frente, 0 de canto) y torcida como si la mano no la hubiera dejado recta
  const carta = (b, x, y, e = 1, g_ = 1, a = 0) => { const g = E.g, w = max(1, round(62 * e * abs(g_))); g.save(); g.translate(round(x), round(y)); if (a) g.rotate(a); F('rgba(4,3,20,.5)', -w / 2 + 2, -43 * e + 3, w, 86 * e); g.drawImage(dorso[b], round(-w / 2), round(-43 * e), w, round(86 * e)); g.restore(); };

  // ---- clip 1: siete dorsos que caen, uno por corchea, y el título
  const SITIO = i => i < 4 ? [36 + i * 66, 180] : [69 + (i - 4) * 66, 272];
  function dorsos(R, tt, fin) {
    let n, A, B; abre(2, t => {
      n ??= noche(); E.g.drawImage(n, 0, 0); titila(t, 30, 130);
      ORDEN_.forEach((b, i) => { const u = (t - R[i]) / .24; if (u <= 0) return; const [x, y] = SITIO(i), k = ease(u), bote = u > 1 ? sin(min(1, (u - 1) / .7) * PI) * 2 : 0, v = (t - fin + .34 - i * .02) / .26, s = lim(v, 0, 1); carta(b, x + (1 - k) * (i % 2 ? 60 : -60), y - (1 - k) * 230 - bote + s * s * 26 * (1 - s), 1, cos(s * PI / 2) || .02, (1 - k) * (i % 2 ? .5 : -.5)); if (u > 1 && u < 1.8) for (let j = 0; j < 8; j++) { const v = (u - 1) / .8; al_(1 - v, () => F(j % 2 ? '#ffd98c' : '#ffffff', x + (hash(i * 9 + j, 1) - .5) * (60 + 40 * v), y + 43 + v * 4 - hash(j, i) * 8 * v)); } });
      A ??= letrero('Primero de carrera', 'left:0;right:0;text-align:center;top:52px;font-size:67px', '#ffb84a'); B ??= letrero('7 barajas nuevas, 238 cartas', 'left:0;right:0;text-align:center;top:140px;font-size:38px;color:#ffe9a8', '#1a1a5e'); suelta(B, t - tt);
    });
  }
  // ---- clip 1: los modelos de siete cartas, tal cual están en el juego, uno por compás. Deslizar es lo que haría quien juega
  const MUEVE = { numeros: (v, u) => { v.n = 1 + floor(min(1, u / 1.5) * 11); }, calculo: (v, u) => { v.n = round(4 + 46 * suave(u, .1, 1.6)); }, geometria: (v, u) => { v.v = 8 + 74 * suave(u, .1, 1.9); } }, AJUSTA = { fisica1: { v: 10.4 }, numeros: { n: 1 }, calculo: { n: 4 } };
  function modelos(M, dura, fun = .1) {
    const lw = 432, lh = 406, S = M.map(([b, i, pre]) => { const c = MAZOS[b][i], q = document.createElement('canvas'), L_ = new Lienzo(q, de(b)), d = 1080 / lw; L_.mide = () => { L_.W = lw; L_.H = lh; L_.d = d; q.width = round(lw * d); q.height = round(lh * d); L_.g.setTransform(d, 0, 0, d, 0, 0); L_.g.lineCap = L_.g.lineJoin = 'round'; L_.s = min(lw, lh); L_.cx = lw / 2; L_.cy = lh / 2; L_.chico = true; }; L_.mide(); L_.t = L_.dato = () => {}; q.style.cssText = 'position:absolute;left:0;top:0;width:540px;height:507.5px;opacity:0'; const v = {}; SIM[c.s].c.forEach(z => v[z[0]] = c.v[z[0]] ?? z[4]); Object.assign(v, AJUSTA[b]); const f = SIM[c.s].f(L_, v, c.p); L_.fondo(); let t = 0; const paso = dt => { t += dt; if (!f.acumula) L_.fondo(); f(dt, t); L_.m.clic = false; }; for (let j = 0; j < pre * 60; j++) paso(1 / 60); return { q, v, b, paso }; });
    let puesto = false; abre(2, t => { if (!puesto) { S.forEach(s => E.raiz.append(s.q)); puesto = true; } F('#0a0828', 0, 0, E.W, E.H); S.forEach((s, i) => { const u = t - i * dura, v = u - dura; if (u < -fun || v > fun) { s.q.style.opacity = 0; return; } MUEVE[s.b]?.(s.v, max(0, u)); s.paso(1 / 60); s.q.style.opacity = i ? lim((u + fun / 2) / fun, 0, 1) : 1; }); });
  }

  // ---- la banda de abajo: lo mismo que el rótulo de los personajes, con el dorso de una baraja, un personaje o una perseida a la izquierda
  function banda(K_, fin) {
    const B = 84, W_ = 270, K = K_.map((k, i) => { const c = k.c || de(k.baraja).tono, w = W_ + 120, p = hoja(w, B, () => { const r = dado(i * 13 + 5); E.g.drawImage(pano(c, w, B, i + 60), 0, 0); Pincel.canto(E.g, r, 0, 0, w, false, tono(c, .8), .92, 22); Pincel.canto(E.g, r, 0, 1, w, false, tono(c, .4), .8, 16); for (let x = 0; x < w;) { const l = 5 + floor(r() * 26); if (r() < .34) E.g.clearRect(x, 0, l, 1); x += l; } }); return { ...k, c, p }; }); let T = [];
    abre(2, t => {
      const { g, W, H } = E; if (!T.length) T = K.map(k => { const q = crea('div'), x = k.baraja ? 172 : k.per ? 176 : 240, an = 540 - x - 12, pon = (s, y, f, col) => { const e = letrero(s, `left:0;top:${y}px;font-size:${f}px;${col ? `color:${col}` : ''}`, k.c); q.append(e); cabe(e, an, f); return e; }; q.style.cssText = `position:absolute;left:${x}px;top:507px;width:${an}px;height:168px`; E.raiz.append(q); pon(k.a, 34, 32, css(mixc(k.c, '#fff6dc', .76))); const N = pon(k.n, 70, 66); N.style.top = 70 + (66 - parseFloat(N.style.fontSize)) * .4 + 'px'; return q; });
      const y = H - B; K.forEach((k, i) => {
        const u = t - k.s, ult = i + 1 === K.length, v = ult ? t - fin : t - K[i + 1].s, q = T[i]; if (u < 0 || v > .3) { q.style.opacity = 0; return; } const a = ease(u / .22), b = v > 0 ? ease(v / .2) : 0;
        const xa = mez(-10, W + 26, a), xb = ult ? mez(-10, W + 26, b) : -99; for (let x = 0; x < W; x += 6) { const j = hash(x + i * 7, 3) * 20; if (x > xa + j - 20 || x < xb + j - 20) continue; g.drawImage(k.p, floor(x + u * 34 % 100), 0, 6, B, x, y, 6, B); }
        for (let n = 0; n < 12; n++) { const l = 12 + hash(n, 2) * 34, x = W + 50 - (u * (220 + hash(n, 1) * 330) + hash(n, 5) * 400) % (W + 130), Y = y + 5 + hash(n, 9) * (B - 12); if (x < xa && x > xb) al_(.12 + .24 * hash(n, 4), () => F('#ffffff', x, Y, l, 1)); }
        q.style.opacity = min(1, max(0, u - .04) * 14) * (1 - min(1, max(0, v) / .1)); q.style.transform = `translateX(${((1 - ease((u - .04) / .24)) * 90 - min(u, 4) * 3 - max(0, b) * 50).toFixed(1)}px)`;
      });
      K.forEach((k, i) => {
        const u = t - k.s, ult = i + 1 === K.length, v = ult ? t - fin : t - K[i + 1].s, mismo = !ult && k.sab && K[i + 1].sab === k.sab; if (u < 0 || v > (mismo ? 0 : .24)) return; const antes = i && k.sab && K[i - 1].sab === k.sab, a = antes ? 1 : ease((u - .02) / .26), b = v > 0 ? (v / .24) ** 2 : 0; g.globalAlpha = v > 0 ? max(0, 1 - v / .2) : 1;
        if (k.baraja) carta(k.baraja, 43 - (1 - a) * 90 + b * 40, H - 45, 1, 1, -.06 + (1 - a) * -.4); else if (k.per) { const s = sin(t * 2.4) * 1.5; fugaz(20 - (1 - a) * 90 + b * 40, H - 62 + s, 4); } else sabio(k.sab, Arte.cuadro('numero', t), 50 - 61.5 - (1 - a) * 130 + b * 60, H - 93, 3, .95); g.globalAlpha = 1;
      });
    });
  }
  // ---- clip 1: las cuentas
  function suma(L, tf) {
    let n, T, P; abre(2, t => {
      n ??= noche(60); E.g.drawImage(n, 0, 0); titila(t, 34); T ??= L.map(([v, d], i) => { const q = crea('div'); q.style.cssText = `position:absolute;left:0;right:0;top:${44 + i * 112}px;height:110px;opacity:0`; E.raiz.append(q); const A = letrero('0', 'right:300px;top:0;font-size:96px;text-align:right;font-variant-numeric:tabular-nums', '#ffb84a'), B = letrero(d, 'left:256px;top:36px;font-size:38px;color:#ffe9a8', '#1a1a5e'); q.append(A, B); return [q, A, v]; });
      T.forEach(([q, A, v], i) => { const u = t - i * .5; q.style.opacity = min(1, max(0, u) / .1); q.style.transform = `translateX(${((1 - ease(u / .3)) * (i % 2 ? 70 : -70)).toFixed(1)}px)`; A.textContent = num(round(v * ease(u / .55))); });
      P ??= letrero('eppursicroa.github.io', 'left:0;right:0;text-align:center;top:612px;font-size:38px;color:#fff', '#3347b8'); suelta(P, t - tf + .25);
      const c = t - tf, k = 3, x = 135 - 21, y = 337 - 34 - 64; const a = ease((t - tf + .3) / .3); if (a > 0) { Arte.pon(E.g, 'rana40' + (c < 0 ? 'a' : c < .1 ? 'c' : c < .62 ? 'd' : c < .74 ? 'c' : c % 3 > 2.86 ? 'b' : 'a'), x, y + (1 - a) * 110); }
    });
  }
  const num = v => v >= 1000 ? floor(v / 1000) + String(1000 + v % 1000).slice(1) : String(v);

  // ---- clip 2: lluvia de perseidas sobre Salamanca. C = [[segundo en que cruza, x a la que llega, y, grande], …]
  function lluvia(C, tt, X1, X2, tc = 99) {
    let n, A, B; abre(2, t => {
      const { g, W, H } = E, y0 = H - 30; n ??= hoja(W, H, () => { F('#0a1030', 0, 0, W, H); Arte.pon(E.g, 'cielo', -270, y0 - 392); Arte.pon(E.g, 'cielo', -270, y0 - 392); Arte.pon(E.g, 'sierra', -270, y0 - 118); Arte.pon(E.g, 'ciudad', -270, y0 - 182); const r = dado(4); F('#2b1f4e', 0, y0, W, 30); Pincel.vetas(E.g, r, 0, y0, W, 30, ['#33245a', '#3d2a62', '#231a44'], 500, 3, 20); Pincel.canto(E.g, r, 0, y0, W, false, '#8f6f9a', .85, 12); });
      g.drawImage(n, 0, 0); titila(t, 30, 200);
      for (const [s, x, y, k] of C) { const u = (t - s + .34) / .34; if (u <= 0 || u > 2.2) continue; const lx = 150 + 60 * k, ly = -(92 + 44 * k), q = min(1, u), N = 110 + 50 * k; for (let j = N - 1; j >= 0; j--) { const v = q - j * .0065; if (v < 0) continue; al_((1 - j / N) * (u > 1 ? max(0, 1 - (u - 1) / .9) : 1), () => F(j < 6 ? '#ffffff' : j < N * .3 ? '#ffe9a8' : j < N * .6 ? '#cfdcff' : '#8fa6ff', x + lx * (1 - v), y + ly * (1 - v), j < N * .3 ? 2 + k : j < N * .6 ? 1 + k : 1, j < N * .3 ? 2 + k : j < N * .6 ? 1 + k : 1)); } if (u > 1 && u < 1.8) { const v = (u - 1) / .8; al_(1 - v, () => { for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let i = 1; i < 3 + 3 * k * (1 + v); i++) F('#fff3c4', x + a * i, y + b * i); }); } }
      A ??= letrero(X1[0], `left:0;right:0;text-align:center;top:${X1[1]}px;font-size:${X1[2]}px`, '#ffb84a'); B ??= letrero(X2[0], `left:0;right:0;text-align:center;top:${X2[1]}px;font-size:${X2[2]}px;color:#ffe9a8`, '#1a1a5e'); suelta(A, t - tt, 24); suelta(B, t - tt - .625);
      const c = t - tc; Arte.pon(g, 'rana26' + (c < 0 ? t % 3.1 < .12 ? 'b' : 'a' : c < .1 ? 'c' : c < .62 ? 'd' : c < .74 ? 'c' : 'a'), 121, y0 - 39);
    });
  }

  // ---- clip 3: los logros caen en tablas, una detrás de otra, y se van en perseidas. R: segundos en que cae cada uno
  function logros(R, tt, tv) {
    const FUERA = ['rana', 'segundo', 'r30'], TL = [...Cielo._.TODOS_.filter(q => !FUERA.includes(q[0])), ...Cielo._.TODOS_.filter(q => FUERA.includes(q[0]))], PASO = 66; let n, caja, D, A, tot;
    abre(2, t => {
      const { g, W, H } = E; n ??= noche(120); g.drawImage(n, 0, 0); titila(t, 30);
      if (!D) { caja = crea('div'); caja.style.cssText = 'position:absolute;left:0;right:0;top:0;bottom:0'; E.raiz.append(caja); D = TL.map(([, nom, , pre]) => { const e = crea('div', 'caeAviso', `${Perseida(3)}<p><b>${nom}</b></p><em>+${pre}</em>`); e.style.cssText = 'position:absolute;left:50%;top:0;width:470px;max-width:none;opacity:0'; e.querySelector('p').style.flex = 1; e.querySelector('b').style.fontSize = '30px'; e.querySelector('b').style.whiteSpace = 'nowrap'; caja.append(e); return e; }); A = letrero('32 logros', 'left:0;right:0;text-align:center;top:0;padding:26px 0 0;font-size:100px', '#ffb84a'); }
      // la pila baja conforme llegan las de arriba
      const m = R.filter(s => t >= s).length, baja = R.reduce((s, r, i) => s + (i ? ease((t - r) / Math.min(.16, .9 * ((R[i + 1] ?? r + .2) - r))) : 0), 0);
      D.forEach((e, i) => { const u = t - R[i]; if (u < 0) { e.style.opacity = 0; return; } const y = 168 + (baja - i) * PASO - (1 - ease(u / .16)) * 22, v = lim((t - tv - (y / 675) * .28) / .2, 0, 1); e.style.opacity = y > 720 ? 0 : min(1, u / .05) * (1 - v); e.style.transform = `translate(-50%, ${y.toFixed(1)}px) scale(${(1 - .15 * v).toFixed(3)})`; });
      suelta(A, t - tt, 24); if (t > tv + .3) A.style.opacity = max(0, 1 - (t - tv - .3) / .2);
      // y se van hacia arriba hechos perseidas
      for (let i = 0; i < 46; i++) { const s = tv + hash(i, 7) * .45, u = (t - s) / .5; if (u <= 0 || u >= 1) continue; const x0 = 40 + hash(i, 1) * 190, y0 = 90 + hash(i, 2) * 240, x1 = 135 + (hash(i, 3) - .5) * 60, y1 = -20; for (let j = 0; j < 12; j++) { const v = u * u - j * .02; if (v < 0) break; F(j < 1 ? '#ffffff' : j < 5 ? '#ffe9a8' : j < 8 ? '#a9c4ff' : '#5f78d0', mez(x0, x1, v), mez(y0, y1, v), j < 4 ? 2 : 1, j < 4 ? 2 : 1); } }
    });
  }

  // ---- clip 4: el muro de siluetas. Se encienden los doce que se van a ver; los otros cuatro se quedan en sombra
  // la silueta la pinta el juego en su propio lienzo, como en la página de los personajes; aquí se copia
  const SIL = {}, silueta = (id, x, y, e) => { if (!SIL[id]) { const q = document.createElement('canvas'); q.width = 41; q.height = 32; q.dataset.sab = id; q.dataset.oculto = ''; q.style.cssText = 'position:absolute;left:-99px;top:0'; E.raiz.append(q); SIL[id] = q; } const g = E.g, d = [round(x), round(y), 41 * e, 32 * e]; g.drawImage(SIL[id], ...d); g.globalCompositeOperation = 'lighter'; g.drawImage(SIL[id], ...d); g.globalCompositeOperation = 'source-over'; };
  function muro(IDS, SOM, en, tt) {
    const w = 68, h = 62, y0 = 90, P = {}; let A; abre(2, t => {
      const { g, W, H } = E; F('#0a0828', 0, 0, W, H); IDS.forEach((id, i) => {
        const x = i % 4 * w - 1, y = y0 + floor(i / 4) * h, d = (i % 4 + floor(i / 4)) * .07, s = SOM.includes(id), on = s ? -1 : t - en[id], u = t - d - .05; if (u < 0) return; P[id] ??= [casillaNoche(w, h, i), casillaAlta(id, w, h, i)]; al_(min(1, u / .12), () => g.drawImage(P[id][on > 0 ? 1 : 0], x, y)); const X = x + 13, Y = y + h - 38;
        if (on > 0) { sabio(id, Arte.cuadro(on < .8 ? 'celebra' : '', on < .8 ? on : t + i), X, Y); if (on < .16) al_(1 - on / .16, () => F('#ffffff', x, y, w, h)); } else al_(min(1, u / .12), () => silueta(id, X, Y, 1));
      });
      A ??= letrero('16 caras nuevas', 'left:0;right:0;text-align:center;top:62px;font-size:80px', '#ffb84a'); suelta(A, t - tt, 24);
    });
  }
  const casillaAlta = (id, w, h, i) => hoja(w, h, () => { const c = PODERES[id].c; E.g.drawImage(pano(c, w, h, i + 1), 0, 0); marco(c, w, h, i); }), casillaNoche = (w, h, i) => hoja(w, h, () => { F('#0c1136', 0, 0, w, h); Pincel.vetas(E.g, dado(i + 5), 0, 0, w, h, ['#0e143d', '#0a0e2e', '#101747'], w * h / 16, 5, 34); marco('#20296e', w, h, i); });
  const marco = (c, w, h, i) => { const r = dado(i + 90), g = E.g; F(tono(c, -.62), 0, h - 8, w, 8); Pincel.vetas(g, r, 0, h - 8, w, 7, [tono(c, -.55), tono(c, -.7), tono(c, -.48)], w * .6, 3, 18); Pincel.canto(g, r, 0, h - 9, w, false, tono(c, .34), .9, 12); F('#0a0828', 0, 0, w, 1); F('#0a0828', 0, h - 1, w, 1); F('#0a0828', 0, 0, 1, h); F('#0a0828', w - 1, 0, 1, h); Pincel.canto(g, r, 1, 1, w - 2, false, tono(c, .5), .9, 10); Pincel.canto(g, r, 1, 1, h - 2, true, tono(c, .22), .8, 7); };
  // los cuatro que no se dicen, con la pista que da el juego, y la dirección al final
  function adivina(SOM, T0, tl) {
    const w = 135, h = 146; let D, P, A, B, C, n; abre(2, t => {
      const { g, W, H } = E; P ??= SOM.map((id, i) => casillaNoche(w, h, i + 30)); F('#0a0828', 0, 0, W, H); const v = suave(t, tl - .3, tl + .05); D ??= SOM.map((id, i) => { const e = crea('p', '', PISTAS[id]); e.style.cssText = `position:absolute;left:${i % 2 * 270 + 16}px;width:238px;top:${floor(i / 2) * 292 + 88 + 196}px;margin:0;text-align:center;font:400 26px/1.02 var(--titulo);color:#ffe9a8;text-wrap:balance;text-shadow:0 2px #0a0636,2px 0 #0a0636,-2px 0 #0a0636,0 -2px #0a0636;opacity:0`; E.raiz.append(e); return e; });
      SOM.forEach((id, i) => { const u = t - T0[i], x = i % 2 * w, y = 44 + floor(i / 2) * h, a = u < 0 ? .35 : 1; g.drawImage(P[i], x, y); silueta(id, x + (w - 82) / 2, y + 26 - (u > 0 && u < .3 ? round(sin(u / .3 * PI) * 5) : 0), 2); if (u < 0) al_(.5, () => F('#070a26', x, y, w, h)); else if (u < .14) al_(.7 * (1 - u / .14), () => F('#ffffff', x, y, w, h)); suelta(D[i], u - .08, 10); });
      A ??= letrero('¿Quiénes son?', 'left:0;right:0;text-align:center;top:16px;font-size:72px', '#ffb84a'); suelta(A, t - .1, 18);
      if (v > 0) { n ??= noche(60); al_(v, () => g.drawImage(n, 0, 0)); [A, ...D].forEach(e => { e.style.opacity = +e.style.opacity * (1 - v); }); if (v >= 1) titila(t, 34); const c = t - tl - .75, a = ease((t - tl) / .3), y = 96 - round((1 - a) * 10); if (a > 0) al_(a, () => { Arte.pon(g, 'rotulo', 10, y); const b = c < 0 ? 'a' : c < .1 ? 'c' : c < .62 ? 'd' : c < .74 ? 'c' : c % 3 > 2.86 ? 'b' : 'a'; if (b !== 'a') Arte.pon(g, 'rana26' + b, 209, y + 4); }); B ??= letrero('eppursicroa.github.io', 'left:0;right:0;text-align:center;top:392px;font-size:54px;color:#fff', '#3347b8'); C ??= letrero('Gratis y sin registro', 'left:0;right:0;text-align:center;top:462px;font-size:34px;color:#ffe9a8', '#1a1a5e'); suelta(B, t - tl - .375); suelta(C, t - tl - .75); }
    });
  }
  return { carga, dorsos, modelos, banda, suma, lluvia, logros, muro, adivina };
})();
