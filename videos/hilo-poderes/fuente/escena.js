// Las tres escenas que no están en el juego y se pintan solo para los clips, con sus mismos dibujos y su mismo pincel:
// el muro con los 48, el rótulo con el nombre de cada uno y la foto de familia.
const Escena = (() => {
  const { ease, brota, hash } = Efecto.U, IDS = Object.keys(SABIOS), PASO = .6; let cv, g, W, H, z, t0 = 0, f = null, raiz;
  const F = (c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(round(x), round(y), round(w), round(h)); }, tono = (c, k) => css(mixc(c, k > 0 ? '#ffffff' : '#0a0636', abs(k)));
  const L = (c, x0, y0, x1, y1) => { g.fillStyle = c; x0 = round(x0); y0 = round(y0); x1 = round(x1); y1 = round(y1); const n = max(abs(x1 - x0), abs(y1 - y0)) || 1; for (let i = 0; i <= n; i++) g.fillRect(round(x0 + (x1 - x0) * i / n), round(y0 + (y1 - y0) * i / n), 1, 1); };
  const hoja = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const a = g; g = c.getContext('2d'); g.imageSmoothingEnabled = false; f(); g = a; return c; };
  function abre(z_, f_) {
    document.querySelectorAll('.pag').forEach(e => { e.hidden = true; }); document.getElementById('__escena')?.remove(); z = z_; W = ceil(innerWidth / z); H = ceil(innerHeight / z); raiz = crea('div'); raiz.id = '__escena'; raiz.style.cssText = 'position:fixed;inset:0;overflow:hidden;z-index:40'; cv = document.createElement('canvas'); cv.width = W; cv.height = H; cv.style.cssText = `position:absolute;left:0;top:0;width:${W * z}px;height:${H * z}px;image-rendering:pixelated`; raiz.append(cv); document.body.append(raiz);
    g = cv.getContext('2d'); g.imageSmoothingEnabled = false; f = f_; t0 = performance.now(); const anda = () => { requestAnimationFrame(anda); const t = (performance.now() - t0) / 1000; g.clearRect(0, 0, W, H); f(t); }; anda();
  }
  const desde = () => { t0 = performance.now(); };                                    // aquí empieza a contar
  // un personaje a tamaño e, con borde claro para que se despegue del fondo
  const somb = new Map(); function sabio(id, c, x, y, e = 1, borde = 0, col = '#ffffff') {
    const j = SABIOS[id].i; x = round(x); y = round(y); if (borde) { const k = id + c + col; if (!somb.has(k)) somb.set(k, hoja(41, 32, () => { g.drawImage(Arte.L.elenco, c * 41, j * 32, 41, 32, 0, 0, 41, 32); g.globalCompositeOperation = 'source-in'; F(col, 0, 0, 41, 32); })); const a = g.globalAlpha; g.globalAlpha = a * borde; for (const [p, q] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) g.drawImage(somb.get(k), x + p, y + q, 41 * e, 32 * e); g.globalAlpha = a; } g.drawImage(Arte.L.elenco, c * 41, j * 32, 41, 32, x, y, 41 * e, 32 * e);
  }
  // paño de pinceladas en el color de alguien, como la banda que cruza la pantalla en el juego
  function pano(c, w, h, s = 1) { return hoja(w, h, () => { const r = dado(s * 31 + 7), m = k => tono(c, k); F(m(-.36), 0, 0, w, h); Pincel.vetas(g, r, 0, 0, w, h, [m(-.44), m(-.28), m(-.52), m(-.18)], w * h / 13, 6, 46); for (let i = 0; i < h * .55; i++) { const y = floor(h * (.46 + (r() + r() - 1) * .46)), l = min(w, 8 + floor(r() * w * .5)); F(m([.02, .16, -.08, .3][floor(r() * 4)]), floor(r() * (w - l + 1)), y, l, 1 + (r() < .22)); } }); }
  // una línea de letras del juego, con su sombra de casillas
  const letrero = (t, css_, c) => { const e = crea('div', '', t); e.style.cssText = `position:absolute;white-space:nowrap;font-family:var(--titulo);line-height:.84;color:#fff;text-shadow:0 2px ${c},0 4px #0a0636,2px 2px #0a0636,-2px 2px #0a0636,0 -2px #0a0636,2px 0 #0a0636,-2px 0 #0a0636;${css_}`; raiz.append(e); return e; };
  const cabe = (e, w, k) => { e.style.fontSize = k + 'px'; while (k > 18 && e.scrollWidth > w) e.style.fontSize = (k -= 2) + 'px'; };

  const casilla = (id, w, h, i) => hoja(w, h, () => { const c = PODERES[id].c, p = pano(c, w, h, i + 1), r = dado(i + 90); g.drawImage(p, 0, 0); F(tono(c, -.62), 0, h - 7, w, 7); Pincel.vetas(g, r, 0, h - 7, w, 6, [tono(c, -.55), tono(c, -.7), tono(c, -.48)], w * .6, 3, 18); Pincel.canto(g, r, 0, h - 8, w, false, tono(c, .34), .9, 12); F('#0a0828', 0, 0, w, 1); F('#0a0828', 0, h - 1, w, 1); F('#0a0828', 0, 0, 1, h); F('#0a0828', w - 1, 0, 1, h); Pincel.canto(g, r, 1, 1, w - 2, false, tono(c, .5), .9, 10); Pincel.canto(g, r, 1, 1, h - 2, true, tono(c, .22), .8, 7); });
  // el comienzo del tercer clip: los 24 que llegan, encima de donde irá el rótulo
  function nuevos(L) {
    const w = 68, h = 42; let P = null; abre(2, t => { P ??= L.map((id, i) => casilla(id, w, h, i)); F('#0a0828', 0, 0, W, H); L.forEach((id, i) => { const x = i % 4 * w - 1, y = floor(i / 4) * h + 1, d = (i % 4 + floor(i / 4)) * .045, salta = t > d && t < d + .75; g.drawImage(P[i], x, y); sabio(id, Arte.cuadro(salta ? 'celebra' : '', salta ? t - d : t, salta ? 0 : i * 1.37), x + floor((w - 41) / 2), y + h - 36); }); });
  }

  // ---- el muro: los 48 en sus casillas, ordenados por color como en un espectro, y un cursor que busca con quién jugar
  function muro() {
    const C = 6, R = 8, w = 45, h = 42, y0 = 1, hsl = c => { const [r, a, b] = rgb(c).map(v => v / 255), M = max(r, a, b), m = min(r, a, b), d = M - m; return d ? (M === r ? ((a - b) / d + 6) % 6 : M === a ? (b - r) / d + 2 : (r - a) / d + 4) / 6 : 0; };
    const orden = [...IDS].sort((p, q) => (hsl(PODERES[p].c) + .06) % 1 - (hsl(PODERES[q].c) + .06) % 1), sitios = rango(48, i => [i % C, floor(i / C)]).sort((p, q) => (p[1] / 7 * 1.25 + p[0] / 5) - (q[1] / 7 * 1.25 + q[0] / 5) || p[0] - q[0]), DONDE = Object.fromEntries(orden.map((id, i) => [id, sitios[i]]));
    let P = null, L1, L2; const banda = {}, ruta = 'newton hawking curie bohr tesla meitner galileo rubin noether carnot feynman schrodinger einstein'.split(' '), T = [1.83, 1.88, 1.935, 1.995, 2.06, 2.135, 2.22, 2.315, 2.42, 2.54, 2.695, 2.895, 3.16];
    abre(2, t => {
      if (!Arte.L.elenco) return; P ??= Object.fromEntries(IDS.map((id, i) => [id, casilla(id, w, h, i)])); F('#0a0828', 0, 0, W, H);
      let k = -1; while (k + 1 < T.length && t >= T[k + 1]) k++; const quien_ = k < 0 ? null : ruta[k], llega = t - T[T.length - 1], osc = .74 * suave(t, 1.66, 1.98) + (llega > 0 ? .14 * suave(llega, 0, .3) : 0);
      for (const id of IDS) {
        const [i, j] = DONDE[id], x = i * w, y = y0 + j * h, d = (i + j) * .075, on = id === quien_, salta = !on && t > d + .1 && t < d + .72, m = on ? 'numero' : salta ? 'celebra' : '', s = SABIOS[id].i * 1.37; g.drawImage(P[id], x, y);
        if (osc && !on) { g.globalAlpha = osc; F('#070a26', x, y, w, h); g.globalAlpha = 1; } const q = Arte.cuadro(m, m ? on ? t - T[k] : t - d : t, m ? 0 : s), alza = on && llega > 0 ? round(max(0, sin(min(1, llega / .34) * PI)) * 5) : 0; g.globalAlpha = on ? 1 : 1 - osc * .72; sabio(id, q, x + 2, y + h - 36 - alza, 1, on ? .95 : 0); g.globalAlpha = 1;
      }
      if (quien_) { const [i, j] = DONDE[quien_], x = i * w, y = y0 + j * h, u = t - T[k], a = 2 + round(3 * (1 - ease(u / .12))), c = '#fff3c4'; for (const [p, q, r_] of [[a, '#0a0636', 3], [a - 1, c, 1], [a - 2, '#ffd678', 1]]) { F(q, x - p, y - p, w + 2 * p, r_); F(q, x - p, y + h + p - r_, w + 2 * p, r_); F(q, x - p, y - p, r_, h + 2 * p); F(q, x + w + p - r_, y - p, r_, h + 2 * p); } if (u < .07) { g.globalAlpha = .5; F('#ffffff', x, y, w, h); g.globalAlpha = 1; }
        if (llega > 0) for (const b of [0, .13]) { const v = (llega - b) / .5; if (v > 0 && v < 1) { const p = round(ease(v) * 74); g.globalAlpha = 1 - v; for (const [X, Y, A, B] of [[x - p, y - p, w + 2 * p, 2], [x - p, y + h + p - 2, w + 2 * p, 2], [x - p, y - p, 2, h + 2 * p], [x + w + p - 2, y - p, 2, h + 2 * p]]) F('#ffe9a8', X, Y, A, B); g.globalAlpha = 1; } } }
      // la banda con las dos cifras
      const a = ease((t - .04) / .26), b = suave(t, 1.66, 1.92); if (a > 0 && b < 1) {
        banda.p ??= (() => { const c = '#3347b8', p = pano(c, W + 200, 116, 5); const r = dado(4), a_ = g; g = p.getContext('2d'); F(tono(c, -.72), 0, 0, W + 200, 3); F(tono(c, -.72), 0, 113, W + 200, 3); Pincel.canto(g, r, 0, 2, W + 200, false, tono(c, .75), .92, 26); Pincel.canto(g, r, 0, 113, W + 200, false, tono(c, .55), .92, 26); g = a_; return p; })(); const y1 = round(H * .5 - 58), xa = mez(-30, W + 24, a), xb = mez(-30, W + 24, b);
        for (let x = 0; x < W; x += 6) { const j = hash(x, 3) * 22; if (x > xa + j - 22 || x < xb + j - 22) continue; g.drawImage(banda.p, floor(x + t * 60 % 180), 0, 6, 116, x, y1 + round((W / 2 - x) * .085 / 2) * 2, 6, 116); }
        for (let i = 0; i < 22; i++) { const v = 260 + hash(i, 1) * 380, l = 14 + hash(i, 2) * 40, x = W + 60 - (t * v + hash(i, 5) * 400) % (W + 160), y = y1 + 6 + hash(i, 9) * 104; if (x < xa && x > xb) { g.globalAlpha = .14 + .26 * hash(i, 4); F('#ffffff', x, y + (W / 2 - x) * .085, l, 1); g.globalAlpha = 1; } }
      }
      L1 ??= letrero('48 personajes', 'left:0;right:0;text-align:center;top:252px;font-size:94px', '#8fa6ff'); L2 ??= letrero('48 poderes', 'left:0;right:0;text-align:center;top:338px;font-size:94px', '#ffb84a');
      for (const [e, s] of [[L1, .12], [L2, .66]]) { const n = ease((t - s) / .28); e.style.opacity = min(1, max(0, t - s) * 12) * (1 - suave(t, 1.64, 1.8)); e.style.transform = `translateX(${((1 - n) * 120 - (t - s) * 7 - suave(t, 1.64, 1.88) * 90).toFixed(1)}px)`; }
    });
  }

  // ---- el rótulo de abajo: quién es y cómo se llama su poder. L = [[personaje, segundo en que entra], …]; deja transparente todo lo demás
  function rotulo(L, fin) {
    const B = 84, e = 3, K = L.map(([id, s], i) => { const c = id ? PODERES[id].c : '#3347b8', p = hoja(W_ + 120, B, () => { const w = W_ + 120, r = dado(i * 13 + 5), q = pano(c, w, B, i + 60); g.drawImage(q, 0, 0); Pincel.canto(g, r, 0, 0, w, false, tono(c, .8), .92, 22); Pincel.canto(g, r, 0, 1, w, false, tono(c, .4), .8, 16); for (let x = 0; x < w;) { const l = 5 + floor(r() * 26); if (r() < .34) g.clearRect(x, 0, l, 1); x += l; } }); return { id, s, c, p }; });
    let T = []; abre(2, t => {
      if (!T.length) T = K.map(({ id, c }) => { if (!id) { const q = crea('div'); q.style.cssText = 'position:absolute;left:0;right:0;top:507px;height:168px'; raiz.append(q); q.append(letrero('24 caras nuevas', 'left:0;right:0;text-align:center;top:46px;font-size:78px', '#ffb84a')); return q; } const n = SABIOS[id].n, dos = { copernico: ['Nicolás', 'Copérnico'], arquimedes: ['', 'Arquímedes'], coulomb: ['Charles-Augustin de', 'Coulomb'], payne: ['Cecilia', 'Payne-Gaposchkin'], kelvin: ['Lord', 'Kelvin'], hipatia: ['De Alejandría', 'Hipatia'], euclides: ['De Alejandría', 'Euclides'] }[id] || [n.slice(0, n.lastIndexOf(' ')), n.slice(n.lastIndexOf(' ') + 1)], q = crea('div'); q.style.cssText = 'position:absolute;left:236px;top:507px;width:298px;height:168px'; raiz.append(q); const cl = css(mixc(c, '#fff6dc', .72)), pon = (t, x) => { const e = letrero(t, x, c); q.append(e); return e; }, A = pon(dos[0], 'left:0;top:20px;font-size:30px;color:#fff'), N = pon(dos[1], `left:0;top:${dos[0] ? 50 : 40}px;font-size:70px`), P = pon(PODERES[id].n, `left:0;top:${dos[0] ? 119 : 112}px;font-size:32px;color:${cl}`); cabe(A, 292, 30); cabe(N, 292, 70); cabe(P, 292, 32); if (parseFloat(N.style.fontSize) < 56) N.style.top = '60px'; return q; });
      const y = H - B; K.forEach((k, i) => {
        const u = t - k.s, v = i + 1 < K.length ? t - K[i + 1].s : t - fin, q = T[i]; if (u < 0 || v > .3) { q.style.opacity = 0; return; } const a = ease(u / .22), b = v > 0 ? ease(v / .2) : 0, ultimo = i + 1 === K.length;
        const xa = mez(-10, W + 26, a), xb = ultimo ? mez(-10, W + 26, max(0, b)) : -99; for (let x = 0; x < W; x += 6) { const j = hash(x + i * 7, 3) * 20; if (x > xa + j - 20 || x < xb + j - 20) continue; g.drawImage(k.p, floor(x + (u * 34) % 100), 0, 6, B, x, y, 6, B); }
        for (let n = 0; n < 12; n++) { const l = 12 + hash(n, 2) * 34, x = W + 50 - (u * (220 + hash(n, 1) * 330) + hash(n, 5) * 400) % (W + 130), Y = y + 5 + hash(n, 9) * (B - 12); if (x < xa && x > xb) { g.globalAlpha = .12 + .24 * hash(n, 4); F('#ffffff', x, Y, l, 1); g.globalAlpha = 1; } }
        q.style.opacity = min(1, max(0, u - .04) * 14) * (1 - min(1, max(0, v) / .1)); q.style.transform = `translateX(${((1 - ease((u - .04) / .24)) * 90 - u * 5 - max(0, b) * 50).toFixed(1)}px)`;
      });
      K.forEach((k, i) => { const u = t - k.s, v = i + 1 < K.length ? t - K[i + 1].s : t - fin; if (!k.id || u < 0 || v > .24) return; const a = ease((u - .02) / .26), b = v > 0 ? (v / .24) ** 2 : 0; g.globalAlpha = v > 0 ? max(0, 1 - v / .2) : 1; sabio(k.id, Arte.cuadro('numero', u), 42 - 20.5 * e - (1 - a) * 130 + u * 3 + b * 60, H - 30 * e - 3, e, .95); g.globalAlpha = 1; });
    });
  }
  const W_ = 270;
  // ---- los nombres del primer clip, sueltos sobre el poder. L = [[personaje, entra, sale, con el nombre del poder], …]
  function nombres(L) {
    const APE = { galileo: 'Galileo', kovalevskaya: 'Kovalévskaya' }; let T = [];
    abre(2, t => {
      if (!T.length) T = L.map(([id, , , p]) => { const c = PODERES[id].c, q = crea('div'), n = SABIOS[id].n; q.style.cssText = 'position:absolute;inset:0'; raiz.append(q); const A = letrero(APE[id] || n.slice(n.lastIndexOf(' ') + 1), `left:0;right:0;text-align:center;top:${p ? 562 : 576}px;font-size:76px`, c); q.append(A); if (p) { const P = letrero(PODERES[id].n, `left:0;right:0;text-align:center;top:626px;font-size:34px;color:${css(mixc(c, '#fff6dc', .6))}`, '#0a0636'); q.append(P); } return q; });
      L.forEach(([, a, b], i) => { const u = (t - a) / .1, v = (b - t) / .067; T[i].style.opacity = max(0, min(1, u, v)); T[i].style.transform = `translateY(${((1 - ease(u)) * 8).toFixed(1)}px)`; });
    });
  }

  // ---- la foto de familia, como la de Solvay de 1927: todos quietos… menos la rana
  const FILAS = ['kepler copernico poincare schrodinger boltzmann pauli heisenberg hamilton gibbs', 'joule carnot bernoulli pascal gauss laplace lagrange euler coulomb', 'clairaut kelvin clausius maxwell faraday higgs fermi rutherford', 'oppenheimer dirac tesla feynman born bohr payne hilbert',
    'arquimedes kovalevskaya wu galileo noether meitner chatelet rubin', 'planck curie lorentz einstein newton hawking'].map(l => l.split(' '));
  const SEPIA = ['#1c110d', '#2b1b14', '#3d281c', '#523827', '#6b4b34', '#866244', '#a27c57', '#bd986e', '#d5b68b', '#e8d0a9', '#f5e6c8', '#fdf4e0'];
  function foto(tc, tf, tm) {                                                       // tc: croa; tf: salta el flash; tm: en la foto, la rana se mueve
    let fondo, copia, rana, pie, rot, blanco; const X = 90, base = 164, y1 = 190, paso = 14, rx = 75, ry = 157, sitio = (j, i, n) => j === 5 ? X + [-66, -46, -26, 27, 46, 63][i] : j === 4 ? X + [-77, -58, -40, -22, 21, 40, 59, 77][i] : X + (i - (n - 1) / 2) * (n > 8 ? 18.4 : 20.4) + (j % 2 ? 2 : -2);
    const grupo = (t, quieto) => FILAS.forEach((L, j) => L.forEach((id, i) => { const u = SABIOS[id].i * 1.7, c = quieto ? id === 'einstein' ? 5 : [0, 0, 9, 0, 1][(i + j * 3) % 5] : t > tc + .1 && t < tf + .2 ? Arte.cuadro('celebra', t + u) : Arte.cuadro('', t, u % 9), x = sitio(j, i, L.length) - 20.5, y = y1 - (5 - j) * paso - 30; F('rgba(14,6,34,.42)', x + 12, y + 29, 17, 2); sabio(id, c, x, y); }));
    const pinta = (t, quieto) => { g.drawImage(fondo, 0, 0); if (!quieto) for (let i = 0; i < 24; i++) { const a = .5 + .5 * sin(t * (1 + hash(i, 1)) + i * 3); if (a > .5) { g.globalAlpha = a; F('#ffffff', hash(i, 2) * W, hash(i, 3) * 34); g.globalAlpha = 1; } } grupo(t, quieto); };
    abre(3, t => {
      fondo ??= hoja(W, H, () => { const r = dado(12); F('#131a52', 0, 0, W, H); Arte.pon(g, 'cielo', -270, base - 332); for (let x = X - 24 - 48 * 2, i = 0; x < W; x += 48, i++) Arte.pon(g, ['tramo', 'tramo2', 'tramo3'][(i * 2 + 1) % 3], x, base - 132); Arte.pon(g, 'pabellon', X - 48, base - 184); F('#3a2148', 0, base, W, H - base); for (let i = 0; i < W * (H - base) / 7; i++) { const l = 3 + floor(r() * 16), b = floor(r() ** 1.3 * (H - base)); F(['#432750', '#352046', '#4d2d54', '#2f1b40', '#573350'][floor(r() * 5)], floor(r() * W) - 4, base + b, l); } Pincel.canto(g, r, 0, base, W, false, '#ffcf9a', .85, 14); Pincel.canto(g, r, 0, base + 1, W, false, '#c4735a', .6, 9); });
      const boca = (t, c) => { const u = t - c; return u < 0 ? '' : u < .1 ? 'c' : u < .62 ? 'd' : u < .74 ? 'c' : ''; }, croa = (x, y) => { const L = ['.##', '#..', '#..', '.##', '', '#.#', '##.', '#..', '#..', '', '.#.', '#.#', '#.#', '.#.', '', '.##', '#.#', '#.#', '.##'], w = 37, h = 17; F('#1a0f33', x + 1, y, w - 2, h); F('#1a0f33', x, y + 1, w, h - 2); F('#fff6e2', x + 1, y + 1, w - 2, h - 2); F('#1a0f33', x + 5, y + h, 6); F('#1a0f33', x + 4, y + h + 1, 5); F('#1a0f33', x + 3, y + h + 2, 3); F('#fff6e2', x + 6, y + h - 1, 4); F('#fff6e2', x + 5, y + h, 4); F('#fff6e2', x + 4, y + h + 1, 2); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const f = L[i * 5 + j]; for (let q = 0; q < 3; q++) if (f[q] === '#') F('#2a1b4e', x + 4 + i * 8 + q * 2, y + 5 + j * 2, 2, 2); } };
      if (t < tf) { pinta(t); Arte.pon(g, 'rana26' + (boca(t, tc) || (t % 3.1 < .12 ? 'b' : 'a')), rx, ry); if (t > tc + .06 && t < tc + .95) croa(rx + 22, ry - 17); }
      else {
        const sep = (c, x, y, w, h) => { const i = c.getImageData(x, y, w, h), d = i.data; for (let k = 0; k < d.length; k += 4) { if (!d[k + 3]) continue; const l = (d[k] * .3 + d[k + 1] * .59 + d[k + 2] * .11) / 255, q = rgb(SEPIA[lim(floor(l ** .82 * 12 + (hash(k >> 2, 5) - .5) * .5), 0, 11)]); [d[k], d[k + 1], d[k + 2]] = q; } c.putImageData(i, x, y); };
        copia ??= hoja(W, H, () => { pinta(tf, true); sep(g, 0, 0, W, H); const r = dado(8), b = 6, a = 30; g.globalAlpha = .5; for (let i = 0; i < 90; i++) F(SEPIA[r() < .5 ? 1 : 9], r() * W, r() * H, 1, 1); g.globalAlpha = 1; const P = '#f3e7cc'; F(P, 0, 0, W, b); F(P, 0, H - a, W, a); F(P, 0, 0, b, H); F(P, W - b, 0, b, H); Pincel.vetas(g, r, 0, 0, W, b, ['#f8efd9', '#ecdcba'], 60, 4, 26); Pincel.vetas(g, r, 0, H - a, W, a, ['#f8efd9', '#ecdcba', '#f0e2c2'], 260, 4, 30); Pincel.vetas(g, r, 0, b, b, H - a - b, ['#f8efd9', '#ecdcba'], 90, 2, 5); Pincel.vetas(g, r, W - b, b, b, H - a - b, ['#f8efd9', '#ecdcba'], 90, 2, 5); Pincel.canto(g, r, b, b, W - 2 * b, false, '#8f7350', .9, 14); Pincel.canto(g, r, b, b, H - a - b, true, '#8f7350', .9, 12); Pincel.canto(g, r, b, H - a - 1, W - 2 * b, false, '#c9b086', .9, 14); Pincel.canto(g, r, W - b - 1, b, H - a - b, true, '#c9b086', .9, 12); });
        rana ??= hoja(28, 42, () => { Arte.pon(g, 'rana26a', 0, 0); sep(g, 0, 0, 28, 42); }); g.drawImage(copia, 0, 0); if (t < tm - .12) g.drawImage(rana, rx, ry); else { Arte.pon(g, 'rana26' + (boca(t, tm) || (t < tm ? 'b' : (t - tm) % 2.3 > 2.18 ? 'b' : 'a')), rx, ry); if (t > tm + .06 && t < tm + 1) croa(rx + 22, ry - 17); }
        pie ??= (() => { const e = crea('div', '', 'Primer Consejo de Física. Salamanca, 2026'); e.style.cssText = 'position:absolute;left:0;right:0;bottom:29px;text-align:center;font:500 25px/1 var(--cuerpo);letter-spacing:.02em;color:#4a3226'; raiz.append(e); return e; })();
        if (t > tm) { rot ??= (() => { const c = document.createElement('canvas'); c.width = 251; c.height = 75; c.getContext('2d').drawImage(Arte.L.rotulo, 0, 0); c.style.cssText = 'position:absolute;left:19px;top:30px;width:502px;height:150px;image-rendering:pixelated'; raiz.append(c); return c; })(); const u = t - tm; rot.style.opacity = min(1, u * 9); rot.style.transform = `translateY(${round(-46 * (1 - brota(u / .42)) / 2) * 2}px)`; }
      }
      const q = t - tf; blanco ??= (() => { const e = crea('div'); e.style.cssText = 'position:absolute;inset:0;background:#fffdf4'; raiz.append(e); return e; })(); blanco.style.opacity = q < -.05 ? 0 : q < .03 ? 1 : max(0, 1 - (q - .03) / .85) ** 1.6;
    });
  }
  // ---- el efecto Pauli, llevado hasta el final: se agrieta la pantalla entera y salta en pedazos. Detrás no hay nada: lo que se vea lo pone el montaje
  async function rompe(url, tr) {
    const im = new Image(); im.src = url; await im.decode(); let peq, Z, X, Y, E; const capa = crea('img');
    abre(2, t => {
      peq ??= (() => { const c = document.createElement('canvas'); c.width = W; c.height = H; const q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(im, 0, 0, W, H); return c; })();
      Z ??= (() => {
        X = W * .5; Y = H * .47; const n = 13, R = [0, 15, 36, 66, 108, 166, 250, 400], P = R.map((r, k) => rango(n, i => { const a = (i + (hash(i, k + 3) - .5) * (k > 1 ? .62 : .3)) / n * TAU, q = r * (1 + (hash(k, i + 9) - .5) * .34); return [X + cos(a) * q, Y + sin(a) * q]; })), z = []; E = [];
        for (let k = 0; k < R.length - 1; k++) for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = P[k][i], b = P[k][j], c = P[k + 1][j], d = P[k + 1][i]; E.push([a, d, R[k]], [d, c, R[k + 1]]); const T = k ? hash(k * 31, i) < .5 ? [[a, b, c], [a, c, d]] : hash(k, i * 17) < .5 ? [[a, b, d], [b, c, d]] : [[a, b, c, d]] : [[a, c, d]]; for (const Q_ of T) { const Q = [[0, 0, 1], [0, W, -1], [1, 0, 1], [1, H, -1]].reduce((P, [e, v, s]) => P.flatMap((p, i) => { const q = P[(i + 1) % P.length], a = (p[e] - v) * s >= 0, b = (q[e] - v) * s >= 0, u = (v - p[e]) / (q[e] - p[e]), m = [mez(p[0], q[0], u), mez(p[1], q[1], u)]; return [...(a ? [p] : []), ...(a !== b ? [m] : [])]; }), Q_); if (Q.length < 3) continue; const x = Q.reduce((s, q) => s + q[0], 0) / Q.length, y = Q.reduce((s, q) => s + q[1], 0) / Q.length; const m = z.length, D = hypot(x - X, y - Y) || 1; z.push({ x, y, Q: Q.map(q => [q[0] - x, q[1] - y]), vx: (x - X) / D * (70 + 110 * hash(m, 1)) + (hash(m, 2) - .5) * 60, vy: (y - Y) / D * 70 - 60 - 120 * hash(m, 3), w: (hash(m, 4) - .5) * 7, e: hash(m, 5) * 1.5 - .25, d: D / 2600 }); } }
        return z.sort((a, b) => a.e - b.e);
      })();
      if (t < tr) {                                                                // tres golpes, cada uno llega más lejos
        const f = 26 * suave(t, 0, .05) + 60 * suave(t, tr * .5, tr * .5 + .05) + 420 * suave(t, tr * .75, tr * .75 + .07); for (const [a, b, r] of E) if (r < f) { const u = min(1, (f - r) / 30), x = mez(a[0], b[0], u), y = mez(a[1], b[1], u); L('rgba(10,6,40,.75)', a[0] + 1, a[1] + 1, x + 1, y + 1); L('#ffffff', a[0], a[1], x, y); }
        const k = max(0, 1 - (t < tr * .75 ? t % (tr * .5) : t - tr * .75) / .1) * (t < tr * .75 ? 2 : 3); capa.style.transform = cv.style.transform = `translate(${round(sin(t * 190) * k)}px,${round(cos(t * 230) * k)}px)`; return;
      }
      capa.style.display = 'none'; cv.style.transform = ''; const s = t - tr;
      for (const p of Z) { const v = max(0, s - p.d), x = p.x + p.vx * v, y = p.y + p.vy * v + 330 * v * v, a = p.w * v, e = 1 + p.e * v, C = cos(a) * e, S = sin(a) * e; if (y > H + 90 || y < -160) continue; const M = p.Q.map(([q, r]) => [x + q * C - r * S, y + q * S + r * C]); g.save(); g.beginPath(); M.forEach((m, i) => i ? g.lineTo(m[0], m[1]) : g.moveTo(m[0], m[1])); g.closePath(); g.clip(); g.translate(x, y); g.rotate(a); g.scale(e, e); g.drawImage(peq, -p.x, -p.y); g.restore(); M.forEach((m, i) => { const q = M[(i + 1) % M.length], luz = (q[0] - m[0]) - (q[1] - m[1]) > 0; L(luz ? '#ffffff' : '#7f8ad8', m[0], m[1], q[0], q[1]); }); }
      for (let i = 0; i < 130; i++) { const a = hash(i, 31) * TAU, v = 60 + 330 * hash(i, 32), x = X + cos(a) * (v * s + 12), y = Y + sin(a) * (v * s + 12) - 40 * s + 360 * s * s; if (s < .1 + 1.4 * hash(i, 33)) F(['#ffffff', '#cfd8ff', '#d8b8ff', '#9fb0ff'][i % 4], x, y, 1 + (i % 5 === 0), 1 + (i % 7 === 0)); }
      const q = s / .3; if (q < 1) { g.globalAlpha = (1 - q) ** 2 * .85; F('#ffffff', 0, 0, W, H); g.globalAlpha = 1; }
    });
    capa.src = url; capa.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'; await capa.decode(); raiz.prepend(capa);
  }
  return { muro, nuevos, nombres, rotulo, foto, rompe, desde, FILAS, casilla, pano, hoja, tono, abre, letrero, cabe, sabio, F, L, get g() { return g; }, get W() { return W; }, get H() { return H; }, get raiz() { return raiz; } };   // de `casilla` en adelante, lo que usan el tráiler y los clips de primero
})();
