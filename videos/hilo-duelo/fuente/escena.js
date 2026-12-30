// Lo que no está en el juego y se pinta solo para estos dos clips: los títulos sobre el puente, la banda con las cinco estrellas, la cigüeña que lleva el reto
// y el río del final, con los que han perdido. Se apoya en las piezas de la escena del hilo de los poderes, que se carga antes.
const Alba = (() => {
  const E = Escena, U = Efecto.U, { ease, hash } = U, { F, tono, hoja, pano, sabio, abre, letrero, cabe } = E, al_ = (a, f) => { E.g.globalAlpha = a; f(); E.g.globalAlpha = 1; };
  const suelta = (e, u, dy = 14) => { e.style.opacity = min(1, max(0, u) / .12); e.style.transform = `translateY(${((1 - ease(u / .26)) * dy).toFixed(1)}px)`; };
  const golpea = (e, u) => { e.style.opacity = min(1, max(0, u) / .05); e.style.transform = `scale(${(1 + .32 * (1 - ease(u / .2))).toFixed(3)})`; }, centro = (y, f, m = '') => `left:0;right:0;text-align:center;top:${y}px;font-size:${f}px;${m}`;
  // lo que se escribe encima del puente de verdad: la hoja va transparente y la página del duelo se queda debajo
  const encima = (z, f) => { abre(z, f); $('duelo').hidden = false; };

  // ---- las cinco estrellas, como en el combate y en grande. t: segundos que lleva ahí
  const FISICA = [
    (x, y, t) => { U.luz('#e0402c', x, y, 27, .4); U.esfera(['#5a1018', '#8a1a24', '#c4302a', '#e85a3c', '#ff9a74'], x, y, 14, (p, q, k) => U.nube(p * 4 + t * .7, q * 4 + 3) > .78 ? '#ffc09a' : 0); for (let i = 0; i < 3; i++) { const u = (t * .7 + i / 3) % 1, w = i * 2.4 + 1; U.aro(al('#ff8a68', (1 - u) * .9), x + cos(w) * 13, y + sin(w) * 13, 2 + 5 * u, 2 + 5 * u, 1, w - 1.5, w + 1.5); } },
    (x, y, t) => { const r = 27 + .8 * sin(t * 5); U.luz('#f27a2e', x, y, 40, .4); U.esfera(['#7a2418', '#b8421e', '#e8702c', '#ffa04a', '#ffd68c'], x, y, r, (p, q) => { const n = U.nube(p * 3 + t * .8, q * 3 - t * .3); return n > .76 ? '#fff0c0' : n < .2 ? '#a83a1c' : 0; }); for (let i = 0; i < 16; i++) { const u = (t * .5 + hash(i, 3)) % 1, w = hash(i, 4) * TAU, d = r + 1 + u * 17; al_((1 - u) * .8, () => F(i % 2 ? '#ffbe5c' : '#f27a2e', x + cos(w) * d, y + sin(w) * d, 2, 1)); } },
    (x, y, t) => { const b = t * 7, on = floor(t * 14) % 2; for (const s of [0, PI]) for (const [d, l, c, a] of [[.16, 44, '#2b5fd0', .5], [.09, 44, '#62b8ff', .7], [.03, 44, '#ffffff', .95]]) U.poli(al(c, on ? a : a * .6), [[x, y], [x + cos(b + s - d) * l, y + sin(b + s - d) * l * .8], [x + cos(b + s + d) * l, y + sin(b + s + d) * l * .8]]); for (let i = 0; i < 3; i++) { const u = (t * 1.6 + i / 3) % 1; U.aro(al('#62b8ff', 1 - u), x, y, 8 + 26 * u); } U.luz('#62b8ff', x, y, 24, .7); U.esfera(['#2b5fd0', '#62b8ff', '#c8eeff', '#ffffff'], x, y, 8); },
    (x, y, t) => { const b = t * 1.6; for (const [p, q] of [[34, 11], [25, 17], [16, 21]]) for (const s of [0, PI]) for (let i = 0; i < 34; i++) { const h = i / 34 * TAU, m = p * .5 + cos(h) * p * .5, n = sin(h) * q * .5, c = cos(b + s), d = sin(b + s); if ((i + floor(t * 26)) % 6 > 1) F(i % 3 ? '#b878ff' : '#ead0ff', x + m * c - n * d, y + (m * d + n * c) * .86); } if (floor(t * 13) % 3) { const h = hash(floor(t * 13), 1) * TAU; U.rayo(x, y, x + cos(h) * 34, y + sin(h) * 30, { c: '#b878ff', a: .9, r: dado(floor(t * 13)) }); } U.luz('#b878ff', x, y, 27, .6); U.esfera(['#4a1f96', '#6a34c0', '#8a4ae0', '#b878ff', '#ead0ff', '#ffffff'], x, y, 11); },
    (x, y, t) => {                                                             // se buscan durante siete décimas y se funden
      const f = .7; if (t < f) { const u = t / f; U.luz('#ffce4a', x, y, 14 + 18 * u, .3 + .5 * u); for (let i = 26; i >= 0; i--) { const v = max(0, u - i * .012), b = 5 * TAU * v ** 2.2 + 1, q = 26 * (1 - v) ** .55; for (const s of [0, PI]) F(i < 3 ? '#ffffff' : s ? '#9fe0ff' : '#ffce4a', x + cos(b + s) * q, y + sin(b + s) * q * .62, i < 10 ? 3 : 2, i < 10 ? 3 : 2); } return; }
      const u = t - f, a = max(0, 1 - u / 1.5); U.luz('#ffce4a', x, y, 40, .4 + .4 * a); for (let i = 0; i < 3; i++) { const v = (u * .8 + i / 3) % 1; U.aro(al('#fff3c0', (1 - v) * .8), x, y, 12 + 30 * v, 7 + 20 * v, 2); } for (let i = 0; i < 46; i++) { const w = hash(i, 11) * TAU, v = (u * (.35 + hash(i, 12) * .5) + hash(i, 13)) % 1, d = 8 + v * 40; al_(1 - v, () => F(['#ffffff', '#fff3c0', '#ffce4a', '#f08a2c'][min(3, floor(v * 4))], x + cos(w) * d, y + sin(w) * d * .8, 2, 2)); } const r = 12 + 3 * a + sin(t * 9); for (let i = 0; i < 8; i++) { const w = i * PI / 4 + t * .4, l = r + (i % 2 ? 9 : 19) + 2 * sin(t * 12 + i); U.poli(al('#fff3c0', .85), [[x + cos(w - .2) * r * .8, y + sin(w - .2) * r * .8], [x + cos(w) * l, y + sin(w) * l], [x + cos(w + .2) * r * .8, y + sin(w + .2) * r * .8]]); } U.bola('#ffce4a', x, y, r); U.bola('#fff3c0', x, y, r - 3); U.bola('#ffffff', x, y, r - 6);
    },
  ];
  // la banda de abajo, la misma de los otros hilos: con un personaje a la izquierda o con una estrella y lo que vale
  function banda(K_, fin) {
    const B = 84, W_ = 270, K = K_.map((k, i) => ({ ...k, p: hoja(W_ + 120, B, () => { const w = W_ + 120, c = k.c, r = dado(i * 13 + 5); E.g.drawImage(pano(c, w, B, i + 60), 0, 0); Pincel.canto(E.g, r, 0, 0, w, false, tono(c, .8), .92, 22); Pincel.canto(E.g, r, 0, 1, w, false, tono(c, .4), .8, 16); for (let x = 0; x < w;) { const l = 5 + floor(r() * 26); if (r() < .34) E.g.clearRect(x, 0, l, 1); x += l; } }) })); let T = [];
    abre(2, t => {
      const { g, W, H } = E; if (!T.length) T = K.map(k => {
        const q = crea('div'), x = k.v ? 176 : 232, an = 540 - x - (k.v ? 138 : 14), pon = (s, y, f, col) => { const e = letrero(s, `left:0;top:${y}px;font-size:${f}px;${col ? `color:${col}` : ''}`, k.c); q.append(e); cabe(e, an, f); return e; }; q.style.cssText = `position:absolute;left:${x}px;top:507px;width:${540 - x}px;height:168px`; E.raiz.append(q); pon(k.a, 36, 31, css(mixc(k.c, '#fff6dc', .8))); const N = pon(k.n, 72, 62); N.style.top = 72 + (62 - parseFloat(N.style.fontSize)) * .45 + 'px'; if (k.v) q.append(k.V = letrero(k.v, `right:16px;top:43px;font-size:104px;color:#ffe9a8`, k.c)); return q;
      });
      const y = H - B; K.forEach((k, i) => {
        const u = t - k.s, ult = i + 1 === K.length, v = ult ? t - fin : t - K[i + 1].s, q = T[i]; if (u < 0 || v > .3) { q.style.opacity = 0; return; } const a = ease(u / .22), b = v > 0 ? ease(v / .2) : 0;
        const xa = mez(-10, W + 26, a), xb = ult ? mez(-10, W + 26, b) : -99; for (let x = 0; x < W; x += 6) { const j = hash(x + i * 7, 3) * 20; if (x > xa + j - 20 || x < xb + j - 20) continue; g.drawImage(k.p, floor(x + u * 34 % 100), 0, 6, B, x, y, 6, B); }
        for (let n = 0; n < 12; n++) { const l = 12 + hash(n, 2) * 34, x = W + 50 - (u * (220 + hash(n, 1) * 330) + hash(n, 5) * 400) % (W + 130), Y = y + 5 + hash(n, 9) * (B - 12); if (x < xa && x > xb) al_(.12 + .24 * hash(n, 4), () => F('#ffffff', x, Y, l, 1)); }
        q.style.opacity = min(1, max(0, u - .04) * 14) * (1 - min(1, max(0, v) / .1)); q.style.transform = `translateX(${((1 - ease((u - .04) / .24)) * 90 - min(u, 4) * 2 - max(0, b) * 50).toFixed(1)}px)`; if (k.V) { const w = u - .1; k.V.style.opacity = min(1, max(0, w) / .05); k.V.style.transform = `scale(${(1 + .8 * (1 - ease(w / .22))).toFixed(3)})`; }
      });
      Efecto.en(g, W, H, 2, () => K.forEach((k, i) => {
        const u = t - k.s, ult = i + 1 === K.length, v = ult ? t - fin : t - K[i + 1].s, mismo = !ult && k.sab && K[i + 1].sab === k.sab; if (u < 0 || v > (mismo ? 0 : .24)) return; const antes = i && k.sab && K[i - 1].sab === k.sab, a = antes ? 1 : ease((u - .02) / .26), b = v > 0 ? (v / .24) ** 2 : 0; g.globalAlpha = v > 0 ? max(0, 1 - v / .2) : 1; const X = (1 - a) * -100 + b * 50;
        if (k.k !== undefined) { if (v > 0) { g.globalAlpha = 1; return; } FISICA[k.k](44 + X, H - 43, max(0, u - .06)); } else sabio(k.sab, Arte.cuadro('numero', antes ? t : u), 48 - 61.5 + X, H - 93, 3, .95); g.globalAlpha = 1;
      }));
    });
  }

  // ---- clip 1: el título, que cae con la kilonova
  function titulo(th, tt, fin) { let A, B; encima(2, t => { A ??= letrero('El duelo', centro(58, 132), '#c4452c'); B ??= letrero('Un tema, un minuto y lo que sepas', centro(188, 38, 'color:#ffe9a8;'), '#1a1a5e'); golpea(A, t - tt); suelta(B, t - tt - .75); for (const e of [A, B]) e.style.opacity *= 1 - lim((t - fin) / .12, 0, 1); }); }

  // ---- clip 1: la cigüeña con la carta en el pico, por encima de Salamanca. Tres capas que corren cada una a su paso
  function vuela(img, tt, fin) {
    const I = new Image(); I.src = img; const N = 8, w = 132, h = 128, AN = 480, y0 = 288; let A, B; const capa = (n, x, y) => { x = ((x % (2 * AN)) + 2 * AN) % (2 * AN); for (let k = -1; k < 3; k++) { const X = k * AN - x; if (X > E.W || X < -AN) continue; Arte.pon(E.g, n, X, y, (k & 1) === 1); } };
    abre(2, t => {
      const { g, W, H } = E; F('#0c1440', 0, 0, W, H); capa('alba', 176 + t * 5, y0 - 294); for (let i = 0; i < 24; i++) { const a = .5 + .5 * sin(t * (1 + hash(i, 1)) * 2 + i * 3); if (a > .5) al_(a, () => F('#ffffff', hash(i, 2) * W, hash(i, 3) * 90)); }
      for (const [i, d, q] of [[0, 0, 0], [1, 40, 15], [2, 31, -12]]) Arte.tira(g, 'ciguena', [0, 1, 2, 3, 2, 1][floor(t * 6 + i) % 6] * 32, 0, 31, 18, W + 10 - t * 9 - d, 136 + q); capa('ribera', 60 + t * 17, y0 - 164);
      for (let i = 0; i < 18; i++) { const l = 40 + hash(i, 21) * 90, u = ((hash(i, 22) * 420 - t * (30 + hash(i, 23) * 30)) % 420 + 420) % 420 - 110; al_(.16 + .14 * hash(i, 24), () => F(['#f3c9a4', '#d5a8a8', '#ffe0ac'][i % 3], u, y0 - 22 + floor(hash(i, 25) * 20), l, 1 + (i % 4 === 0))); } F('#131f52', 0, y0 + 24, W, H); capa('tormes', 40 + t * 30, y0 + 26); capa('puente', 20 + t * 66, y0);
      const en = ease(t / 1.1), sale = max(0, t - fin + .75), x = mez(-150, 66, en) + sin(t * 1.3) * 4 + sale * sale * 420, y = 80 + sin(t * 2.1) * 4 - sale * 26, f = floor(t * 15) % N, b = [2, 1, 0, -1, -2, -1, 0, 1][f]; if (!I.width) return;
      for (let i = 0; i < 9; i++) { const v = (t * 1.1 + hash(i, 31)) % 1; al_((1 - v) * .4 * min(1, t), () => F('#ffffff', x - v * 90 + 10, y + 50 + hash(i, 32) * 34, 9 + 26 * hash(i, 33), 1)); }
      g.drawImage(I, w * N, 0, 26, 22, round(x + 109 + sin(t * 4.2 - .8) * 1.6 - sale * 5), round(y + 61 + b * .5), 26, 22); g.drawImage(I, w * f, 0, w, h, round(x), round(y + b), w, h);
      for (let i = 0; i < 3; i++) { const v = t - .9 - i * .8; if (v < 0) continue; const px = 118 - i * 26 - v * 22 + sin(v * 3 + i) * 9, py = 196 + v * 20, s = sin(v * 3 + i); F('#ffffff', px, py, 5, 1); F('#cfd0ec', px + (s > 0 ? 1 : 0), py + 1, 4, 1); F('#8f8ac0', px + (s > 0 ? 5 : -1), py + (s > 0 ? -1 : 1), 1, 1); }                                          // y alguna pluma
      A ??= letrero('El reto va en un enlace', centro(34, 55), '#c4452c'); B ??= letrero('La cigüeña es opcional', centro(98, 38, 'color:#ffe9a8;'), '#1a1a5e'); suelta(A, t - tt, 24); suelta(B, t - tt - 1);
    });
  }

  // ---- clip 1: llegan los dos al puente, y la dirección
  function cita(tg) { let A, B, C; encima(2, t => { A ??= letrero('Al alba, en el puente', centro(76, 60), '#c4452c'); B ??= letrero('eppursicroa.github.io', centro(74, 58, 'color:#fff;'), '#3347b8'); C ??= letrero('Gratis y sin registro', centro(146, 36, 'color:#ffe9a8;'), '#1a1a5e'); suelta(A, t - .35, 20); if (t > tg - .1) A.style.opacity = max(0, 1 - (t - tg + .1) / .1); golpea(B, t - tg); suelta(C, t - tg - .75); }); }

  // ---- clip 2: el final. Croac en el puente, la rana encima del toro y los demás a remojo
  function rio(MOJADOS, tl, tc) {
    let B, C; const z = Puente.z; encima(z, t => {
      const { g, W } = E, pie = Puente._.pie, yw = pie + 59; Efecto.en(g, W, E.H, z, () => {
        MOJADOS.forEach(([id, dx, f]) => { const x = round(W / 2 + dx), b = round(sin(t * 2.3 + f) * 1.3); for (let i = 0; i < 3; i++) { const u = (t * .55 + i / 3 + f * .13) % 1; al_(1 - u, () => U.aro(i % 2 ? '#d8f0ff' : '#8fc4e8', x, yw + 1, 9 + 21 * u, 2 + 4.5 * u)); } g.save(); g.beginPath(); g.rect(0, 0, W, yw + 1); g.clip(); Arte.sabio(g, id, 11, x - 20, yw - 18 - b); g.restore(); F('#d8f0ff', x - 11, yw + 1, 22); F('#8fc4e8', x - 14, yw + 2, 28); });
        const c = t - tc, k = c < 0 ? t % 3.1 < .12 ? 'b' : 'a' : c < .1 ? 'c' : c < .62 ? 'd' : c < .74 ? 'c' : 'a'; Arte.pon(g, 'rana26' + k, round(W / 2) - 13, pie - 81);
      });
      B ??= letrero('eppursicroa.github.io', centro(64, 62, 'color:#fff;'), '#3347b8'); C ??= letrero('Retad a quien queráis', centro(140, 40, 'color:#ffe9a8;'), '#1a1a5e'); golpea(B, t - tl); suelta(C, t - tl - .75);
    });
  }
  return { banda, titulo, vuela, cita, rio };
})();
