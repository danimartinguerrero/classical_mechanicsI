// La ruleta: en la Plaza Mayor, por turnos. Unos contra otros, o todos contra la calavera.
const Ruleta = (() => {
  // la rueda tiene ocho sectores: siete barajas y la rana. Entran las de un curso o siete al azar de las catorce
  const ORDEN = { primero: ['calculo', 'geometria', 'varias', 'fisica2', 'algebra', 'numeros', 'fisica1'], segundo: ['mecanica', 'termodinamica', 'electronica', 'ecuaciones-diferenciales', 'laboratorio', 'electromagnetismo', 'ecuaciones'] }; let RUEDA = [...ORDEN.segundo, 'rana'];
  const TINTA = Object.fromEntries(BARAJAS.map(b => [b.id, b.tono])); TINTA.rana = '#d99a3e';
  const TODAS = () => RUEDA.slice(0, 7), NIV = ['Mezcla', 'Para todos', 'De clase', 'De examen'], VIDAS = 5, SEG = TAU / 8, PUA = TAU / 24, ROCE = .088;
  const lejos = (a, b) => { const [p, q] = [a, b].map(k => rgb(TINTA[k])); return hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); };
  // siete al azar, tres o cuatro de cada curso, y en el orden en que menos se parezcan los colores que se tocan
  const sortea = () => { const n = 3 + floor(Math.random() * 2), L = [...baraja(ORDEN.primero).slice(0, n), ...baraja(ORDEN.segundo).slice(0, 7 - n)]; let mejor = L, m = -1; for (let i = 0; i < 90; i++) { const o = baraja(L), c = [...o, 'rana'], d = min(...c.map((k, j) => lejos(k, c[(j + 1) % 8]))); if (d > m) { m = d; mejor = o; } } return mejor; };
  const siete = L => Array.isArray(L) && L.length === 7 && new Set(L).size === 7 && L.every(k => de(k)), entra_ = () => A.rueda === 'mezcla' ? A.mezcla : ORDEN[A.rueda];
  const nueva = () => ({ modo: 'contra', J: [{ sab: G.sab, nom: '' }, { sab: G.sab === 'newton' ? 'einstein' : 'newton', nom: '' }], meta: 4, niv: 0 });
  let A = null, S = null, fase = ''; const W_ = { a: .2, w: 0, dir: 1, def: 0, pasa: false, gira: false, lamp: 0 };
  const nom = j => j.nom.trim() || SABIOS[j.sab].corto, med = j => S.modo === 'equipo' ? S.med : j.med, turno = () => S.J[S.i];

  // ---- el dibujo de la rueda, una vez por tamaño
  const ruido = (a, b) => { let h = Math.imul(a + 374761393, 668265263) ^ Math.imul(b + 1274126177, 2246822519); h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
  function disco(R) {
    const D = R * 2 + 1, c = document.createElement('canvas'); c.width = c.height = D; const g = c.getContext('2d'), col = RUEDA.map(k => { const b = rgb(TINTA[k]); return [b, mixc(b, [255, 255, 255], .13), mixc(b, [0, 0, 0], .14), mixc(b, [255, 255, 255], .24), mixc(b, [8, 4, 40], .30)].map(css); });
    for (let y = 0; y < D; y++) for (let x = 0; x < D; x++) {
      const u = x - R, v = y - R, r = hypot(u, v); if (r > R + .3) continue; let th = atan2(v, u); if (th < 0) th += TAU; let k;
      if (r > R - 1.2) k = '#2a1230'; else if (r > R - 9) { const q = ruido(floor(r), floor(th * r / 7)); k = r > R - 2.4 ? '#ffd9a0' : r < R - 7.6 ? '#4a2136' : q < .28 ? '#8f4a42' : q < .62 ? '#a85f48' : q < .9 ? '#7a3b40' : '#c4785a'; }
      else { const i = floor(th / SEG), d = min(th - i * SEG, (i + 1) * SEG - th) * r, a = floor(r), L = 5 + floor(ruido(a, 7) * 9), q = ruido(a * 13 + i, floor((th * r + ruido(a, 3) * 30) / L)); k = d < .8 ? '#ffd98c' : d < 1.7 ? col[i][4] : col[i][q < .42 ? 0 : q < .62 ? 1 : q < .82 ? 2 : q < .90 ? 3 : 0]; if (r > R * .9 - 1 && d >= 1.7) k = q < .5 ? col[i][4] : col[i][2]; if (r < 24) k = r > 22.6 ? '#2a1230' : r > 20.6 ? '#ffd98c' : r > 19.4 ? '#a85f3c' : q < .5 ? '#141a4c' : '#1a2260'; }
      g.fillStyle = k; g.fillRect(x, y, 1, 1);
    }
    return c;
  }
  // ---- la escena
  const gema = (g, x, y, c) => { g.fillStyle = '#1a0f33'; g.fillRect(x + 1, y, 5, 7); g.fillRect(x, y + 1, 7, 5); if (!c) { g.fillStyle = '#3a2a58'; g.fillRect(x + 2, y + 2, 3, 3); return; } g.fillStyle = css(mixc(c, '#ffffff', .22)); g.fillRect(x + 1, y + 1, 5, 5); g.fillStyle = css(mixc(c, '#ffffff', .72)); g.fillRect(x + 1, y + 1, 3, 1); g.fillRect(x + 1, y + 2, 1, 2); g.fillStyle = css(mixc(c, '#08042a', .3)); g.fillRect(x + 2, y + 5, 4, 1); g.fillRect(x + 5, y + 3, 1, 2); };
  const chispas = ({ g, t }, x, y, c, s) => { for (let i = 0; i < 7; i++) { const q = (t * (.34 + i % 3 * .07) + i * .37 + s * .21) % 1, u = round(x + sin(i * 2.4 + s) * 13 + sin(t * 1.6 + i) * 2), v = round(y - 2 - q * 27); g.globalAlpha = min(1, q * 6) * (1 - q) * .95; g.fillStyle = i % 3 ? c : '#ffffff'; g.fillRect(u, v, 1, q < .45 ? 2 : 1); } g.globalAlpha = 1; };   // el poder, listo
  let P = {}, fuegos = [];
  Vistas.V.mesa = {
    arte: ['cielo', 'espacio', 'lugares', 'rana', 'elenco', 'emblemas'], cada: 0, z: (w, h) => h < 424 && w > h * 1.3 ? max(1, h / 212) : Pincel.px(),        // en un móvil apaisado, la plaza se encoge para que quepa la rueda
    mide(K) {
      const { W, H } = K, ap = W > 300, R0 = W * .43, n_ = S ? S.J.length : 2, dos = n_ > 4 && (!ap || K.z < 2), pie = ap ? 84 : (dos ? 101 : 93) + (S?.J.some(j => ANTES[j.sab]) ? 10 : 0), so = ap ? 0 : max(0, H - 74 - pie - R0 * 2), y = round(H - pie - so * .34), R = floor(ap ? min(98, (y - 8) / 2) : min(R0, (y - 44) / 2)); P = { ap, dos, y, R, cx: round(ap ? W * .29 : W / 2), cy: y - R + (ap ? 14 : 4), D: disco(R) };
      const eq = S && S.modo === 'equipo', n = n_, a = ap ? W * .54 : eq ? 48 : 0, b = ap ? W * .97 : W, q = min((b - a) / n, ap ? 62 : 60), x0 = (a + b) / 2 - q * n / 2; P.x = rango(n, i => round(x0 + q * (i + .5))); P.pie = y + (!ap ? 46 : dos ? 22 : 30); P.q = q; P.eq = eq; nombres(K.z); const b_ = $('ruMando').style; b_.setProperty('--bajo', round(so * .34 * K.z * .7) + 'px');
    },
    f(K) {
      const { g, W, H, t, st } = K, { cx, cy, R, y, pie } = P; anda(K);
      K.fijo(() => { st.x0 = K.plaza(y, P.ap ? round(W * .72) : round(W / 2)); const k = K.g; const r = dado(4); const pata = (x0, y0, x1, y1) => { for (let q = 0; q <= y1 - y0; q++) { const x = round(mez(x0, x1, q / (y1 - y0))); k.fillStyle = ['#5f3032', '#6b3634', '#54283a'][floor(r() * 3)]; k.fillRect(x, y0 + q, 7, 1); k.fillStyle = '#c4735a'; if (r() < .85) k.fillRect(x, y0 + q, 1, 1); k.fillStyle = '#2a1426'; k.fillRect(x + 5, y0 + q, 2, 1); } }; k.fillStyle = 'rgba(20,8,40,.5)'; k.fillRect(cx - round(R * .8), y + 20, round(R * 1.6), 4); k.fillRect(cx - round(R * .6), y + 24, round(R * 1.2), 2); pata(cx - 3, cy, cx - round(R * .62), y + 23); pata(cx - 3, cy, cx + round(R * .62) - 6, y + 23); });
      for (let x = st.x0, i = 0; x < W; x += 48, i++) { if (K.parp(i * 1.7, .7) > .8) { g.fillStyle = 'rgba(255,240,190,.20)'; g.fillRect(x + 28 - (i % 2) * 22, y - 117, 14, 22); } K.halo(x + 24, y - 45, K.parp(i)); }
      K.titila(16, max(10, y - 190), 6);
      g.save(); g.translate(cx + .5, cy + .5); g.rotate(W_.a); g.drawImage(P.D, -R - .5, -R - .5); if (W_.lamp > t && !W_.gira && W_.k !== undefined && !S?.fin) { g.globalAlpha = .16 + .14 * sin(t * 13); g.fillStyle = '#fff3c0'; g.beginPath(); g.arc(0, 0, R - 9, W_.k * SEG, (W_.k + 1) * SEG); g.arc(0, 0, 24, (W_.k + 1) * SEG, W_.k * SEG, true); g.fill(); g.globalAlpha = 1; } g.restore();
      RUEDA.forEach((k, i) => { const a = W_.a + (i + .5) * SEG, x = cx + cos(a) * R * .635, y_ = cy + sin(a) * R * .635; const [c, f] = casilla(k); Arte.tira(g, 'emblemas', c * 24, f * 24, 24, 24, x - 12, y_ - 12); });
      for (let i = 0; i < 24; i++) { const a = W_.a + (i + .5) * PUA, x = round(cx + cos(a) * (R - 5)), y_ = round(cy + sin(a) * (R - 5)), on = W_.gira ? (i + floor(t * 11)) % 3 === 0 : W_.lamp > t ? floor(t * 7) % 2 === i % 2 : sin(t * 1.2 + i * 2.4) > -.2; g.fillStyle = on ? '#fff3c0' : '#8a5a3e'; g.fillRect(x - 1, y_ - 1, 3, 3); if (on) { g.fillStyle = 'rgba(255,214,130,.28)'; g.fillRect(x - 3, y_ - 1, 7, 3); g.fillRect(x - 1, y_ - 3, 3, 7); g.fillStyle = '#ffffff'; g.fillRect(x, y_ - 1, 1, 1); } }
      for (let i = 0; i < 24; i++) { const a = W_.a + i * PUA, x = round(cx + cos(a) * (R - 2)), y_ = round(cy + sin(a) * (R - 2)); g.fillStyle = '#2a1230'; g.fillRect(x - 1, y_ - 1, 3, 3); g.fillStyle = '#ffe9b8'; g.fillRect(x - 1, y_ - 1, 2, 2); }
      Arte.tira(g, 'emblemas', 7 * 24, 0, 24, 24, cx - 12, cy - 12);
      { const b = W_.def * 7.5, x = cx + .5, y0 = cy - R - 9; for (let q = 0; q < 17; q++) { const a = 5.4 * (1 - q / 17), m = x + sin(b) * q, h = y0 + q; g.fillStyle = '#2a1230'; g.fillRect(round(m - a - 1), h, ceil(a * 2) + 2, 1); g.fillStyle = q < 3 ? '#ffd9c2' : '#e8574a'; g.fillRect(round(m - a), h, max(1, ceil(a * 2)), 1); g.fillStyle = '#a02c40'; g.fillRect(round(m + a * .4), h, max(1, floor(a * .6)), 1); } g.fillStyle = '#ffd98c'; g.fillRect(cx - 1, y0 + 2, 3, 3); g.fillStyle = '#2a1230'; g.fillRect(cx, y0 + 3, 1, 1); }
      if (S) {
        if (P.eq) { const x = P.ap ? round(W * .53) - 44 : 3, yy = pie - 62; Arte.pon(g, 'rana40' + (S.fin === false && floor(t * 3) % 2 ? 'd' : 'a'), x, yy); for (let i = 0; i < S.fallos; i++) { const [u, v] = [[22, 38], [10, 38], [24, 42], [9, 41], [16, 47]][i], m = sin(t * 3 + i * 1.3); g.fillStyle = m > 0 ? '#ff8f7e' : '#e8574a'; g.fillRect(x + u - 1, yy + v, 3, 1); g.fillRect(x + u, yy + v - 1, 1, 3); g.fillStyle = '#fff3c0'; g.fillRect(x + u, yy + v, 1, 1); } }
        S.J.forEach((j, i) => { const on = i === S.i && !S.fin, x = P.x[i], q = S.fin && S.gana?.includes(i) ? 'celebra' : S.fin ? (S.modo === 'equipo' ? 'chasco' : '') : on ? P.gesto || '' : ''; if (on) { g.fillStyle = 'rgba(255,226,150,.16)'; for (let k = 0; k < 44; k++) { const a = 6 + k * .28; g.fillRect(round(x - a), pie - 44 + k, round(a * 2), 1); } g.fillStyle = 'rgba(255,226,150,.30)'; g.fillRect(x - 18, pie - 1, 36, 3); g.fillRect(x - 14, pie + 2, 28, 1); } else { g.fillStyle = 'rgba(16,6,34,.45)'; g.fillRect(x - 9, pie, 18, 2); } const salta = on && !P.gesto && !W_.gira && t % 1.6 < .22 ? 1 : 0; Arte.sabio(g, j.sab, Arte.cuadro(q, t, i * 2.3), x - 20, pie - 30 - salta); });
        S.J.forEach((j, i) => { if (!S.fin && j.pod && Poder.listo(j.sab, 'ruleta', j.pod)) chispas(K, P.x[i], pie, PODERES[j.sab].c, i); });
        if (P.eq) S.med.concat(rango(max(0, S.meta - S.med.length), () => null)).forEach((m, i) => gema(g, round((P.ap ? W * .755 : W * .62) - S.meta * 4.5 + i * 9), pie - 45, m && TINTA[m])); else S.J.forEach((j, i) => { const n = S.meta, f = P.q < 40 ? 4 : 7; for (let k = 0; k < n; k++) { const e = min(f, n - floor(k / f) * f); gema(g, round(P.x[i] - e * 4 + (k % f) * 8), pie - 42 - (ceil(n / f) - 1 - floor(k / f)) * 8, j.med[k] && TINTA[j.med[k]]); } });
        cohetes(K);
      }
    },
  };
  // ---- la física: rozamiento y una lengüeta que frena en cada púa y puede devolver la rueda. Al devolverla apenas roza (si no, se quedaría apoyada en la púa para siempre) y la aparta unos grados, para que nunca quede en la raya entre dos asignaturas
  function anda(K) {
    if (!W_.gira) { W_.def *= .7; return; } let dt = min(.05, K.t - (W_.t ?? K.t)); W_.t = K.t; if (W_.lenta) return despacio(dt, K); const n = max(1, ceil(dt * 480)), h = dt / n;
    for (let i = 0; i < n; i++) {
      const u = W_.a * W_.dir, f = ((u % PUA) + PUA) % PUA, toca = f < ROCE && !W_.pasa; let v = W_.w * W_.dir; const roza = toca && v <= 0 ? .1 : !toca && v > 0 && v < .34 && f > PUA - .05 ? 0 : 1.05; if (!roza) v = max(v, .12); let a = -sign(v) * (roza + .36 * abs(v) * (roza > 0)); if (toca) a -= 34 * f + (v < 0 ? 2.2 * v : 0); const v1 = v + a * h; if (v * v1 < 0 && !toca) v = 0; else v = v1;
      const u1 = u + v * h, f1 = ((u1 % PUA) + PUA) % PUA; if (toca && f1 >= ROCE && v > 0) { W_.pasa = true; Sonido.toca('taco', { en: i * h, vol: .8 - .5 * min(1, v / 8), tono: .92 + .14 * min(1, v / 10) + azar(-.02, .02) }); v = sqrt(max(0, v * v - .10)); } else if (toca && (v < 0 && f1 > ROCE || abs(v) < .012 && f1 < .004)) v = min(v, -.42); else if (!toca && v > 0 && f1 < f) W_.pasa = false; else if (!toca && v < 0 && f1 < ROCE && f >= ROCE) v = 0; W_.w = v * W_.dir; W_.a = u1 * W_.dir; W_.def = toca ? f1 / ROCE * .09 * W_.dir : W_.def * .93;
      if (abs(v) < .012 && !toca) { W_.quieta = (W_.quieta || 0) + h; if (W_.quieta > .18) { Sonido.toca('para'); W_.gira = false; W_.w = 0; W_.a = lim(W_.a % TAU, -TAU, TAU); const al = (((-PI / 2 - W_.a + W_.dir * .012) % TAU) + TAU) % TAU; W_.k = floor(al / SEG) % 8; const k = RUEDA[W_.k]; $('ruDice').textContent = rotulo_(k); setTimeout(() => cae(k), 900); W_.lamp = K.t + 1.6; return; } } else W_.quieta = 0;
    }
  }
  const bajo = () => floor((((-PI / 2 - W_.a) % TAU) + TAU) % TAU / SEG) % 8, rotulo_ = k => k === 'rana' ? '¡La rana!' : de(k).corto;
  // la rueda de Einstein: va despacio hasta que alguien la para, y entonces se queda en el sector que esté debajo de la lengüeta
  function despacio(dt, K) {
    const L = W_.lenta; L.t += dt; if (!L.para && L.t > 14) para_(); const u0 = floor(W_.a * W_.dir / PUA); let v = 1.15 * min(1, .25 + L.t * .5); if (L.para) { L.q += dt; const q = min(1, L.q / .55); W_.a = mez(L.a0, L.a1, 1 - (1 - q) ** 2); if (q === 1) { W_.lenta = null; W_.gira = false; W_.k = bajo(); Sonido.toca('para'); W_.lamp = K.t + 1.6; const k = RUEDA[W_.k]; $('ruDice').textContent = rotulo_(k); setTimeout(() => cae(k), 900); } } else W_.a += v * dt * W_.dir;
    const f = ((W_.a * W_.dir % PUA) + PUA) % PUA; W_.def = f < ROCE * 1.6 ? f / (ROCE * 1.6) * .09 * W_.dir : W_.def * .9; if (floor(W_.a * W_.dir / PUA) !== u0) Sonido.toca('taco', { vol: .7, tono: .8 }); if (!L.para) $('ruDice').textContent = rotulo_(RUEDA[bajo()]);
  }
  function para_() { const L = W_.lenta; if (!L || L.para) return; const u = (((-PI / 2 - W_.a) % TAU) + TAU) % TAU % SEG, queda = W_.dir > 0 ? u : SEG - u; L.para = true; L.q = 0; L.a0 = W_.a; L.a1 = W_.a + W_.dir * min(.12, queda * .6); $('ruGira').disabled = true; Pincel.pinta($('ruGira'), 'losa:apagada'); }
  function lanza(w) { if (W_.lenta) return para_(); if (W_.gira || W_.quieto || fase !== 'mesa' || S.fin || $('ruPanel').open) return; if (turno().pod?.vuelve) return cometa(); $('ruFuerza').hidden = true; const v = lim(abs(w), 8.5, 14) + azar(-1.4, 1.4); W_.dir = w < 0 ? -1 : 1; W_.w = v * W_.dir; W_.pasa = true; W_.quieta = 0; W_.t = undefined; P.gesto = 'numero'; $('ruGira').disabled = true; Pincel.pinta($('ruGira'), 'losa:apagada'); $('ruDice').textContent = 'Gira la ruleta…'; if (calma.matches && !W_.lenta) { const k = RUEDA[floor(Math.random() * 8)]; W_.a = -PI / 2 - (RUEDA.indexOf(k) + .5) * SEG; W_.w = 0; Sonido.toca('para'); cae(k); } else { Sonido.toca('lanza'); W_.gira = true; } }
  // ---- fuegos artificiales para quien gana: suben desde la plaza y se abren por delante de la rueda
  function cohetes(K) {
    const { g, W, t } = K, dt = lim(t - (W_.tf ?? t), 0, .05); W_.tf = t;
    if (S.fin && S.gana && !calma.matches) { if (W_.sig === undefined) W_.sig = t + .15; if (t >= W_.sig && fuegos.length < 7) { const n = W_.n = (W_.n || 0) + 1; W_.sig = t + (n < 4 ? .36 : azar(.4, .8)); const y = P.y - 6, T = azar(.55, .8), alto = azar(34, max(48, P.y * .42)); Sonido.toca('silba', { vol: .8, tono: .44 / T, pan: [-.5, .5, 0, -.7, .7, .2, -.3][n % 7] }); fuegos.push({ x: W * [.24, .76, .46, .13, .87, .6, .34][n % 7] + azar(-9, 9), y, u: azar(-7, 7), v: -(y - alto) / T, t: T, T, c: ['#ffc94d', '#ff6f5e', '#5fb2ff', '#86e06a', '#d08cff'][n % 5] }); } } else { W_.sig = undefined; W_.n = 0; }
    if (!fuegos.length) return; const punto = (x, y, d) => g.fillRect(round(x), round(y), d, d);
    for (const f of fuegos) {
      f.t -= dt; const q = f.t / f.T;
      if (!f.L) {
        f.x += f.u * dt; f.y += f.v * dt; g.fillStyle = f.c; for (let i = 1; i < 10; i++) { g.globalAlpha = .85 - i * .085; g.fillRect(round(f.x - f.u * i * .012) + (i % 3 === 1), round(f.y - f.v * i * .012), 1, 3); } g.globalAlpha = 1; g.fillStyle = '#fff6d8'; punto(f.x, f.y, 2);
        if (f.t <= 0) { Sonido.toca('estalla', { vol: azar(.5, .8), tono: azar(.9, 1.12), pan: f.x / W * 1.4 - .7 }); const w = azar(.9, 1.12), a0 = azar(0, TAU); f.t = f.T = azar(1.9, 2.3); f.s = 0; f.luz = .13; f.L = []; for (const [m, r] of [[26, 1], [18, .68], [11, .36]]) for (let i = 0; i < m; i++) { const a = a0 + TAU * (i + (r < 1) * .5) / m, v = 128 * r * w * azar(.93, 1.07); f.L.push({ x: f.x, y: f.y, u: cos(a) * v, v: sin(a) * v, h: [f.x, f.y], r }); } } continue;
      }
      if (f.luz > .01) { g.globalAlpha = f.luz; g.fillStyle = f.c; g.fillRect(0, 0, W, P.pie + 6); f.luz *= exp(-5 * dt); }
      const k = exp(-2.1 * dt), marca = (f.s -= dt) <= 0; if (marca) f.s = .05; for (const p of f.L) { p.u *= k; p.v = p.v * k + 25 * dt; p.x += p.u * dt; p.y += p.v * dt; if (marca) { p.h.unshift(p.x, p.y); p.h.length = min(p.h.length, 28); } }
      const luz = min(1, q * 2.2); g.lineWidth = 1; for (let i = 13; i >= 0; i--) { g.globalAlpha = luz * (1 - i / 14) ** 1.4; for (const [c, si] of [[f.c, p => p.r > .5], ['#ffe9a8', p => p.r < .5]]) { g.strokeStyle = c; g.beginPath(); for (const p of f.L) if (si(p) && p.h.length > i * 2 + 1) { g.moveTo(...(i ? [p.h[i * 2 - 2] + .5, p.h[i * 2 - 1] + .5] : [p.x + .5, p.y + .5])); g.lineTo(p.h[i * 2] + .5, p.h[i * 2 + 1] + .5); } g.stroke(); } }
      g.globalAlpha = luz; g.fillStyle = q > .86 ? '#ffffff' : css(mixc(f.c, '#ffffff', .55)); f.L.forEach((p, i) => { if (q > .36) punto(p.x, p.y, 2); else if (ruido(floor(t * 16), i * 7) < .34) { g.fillStyle = '#ffffff'; punto(p.x, p.y, ruido(i, floor(t * 16)) < .5 ? 2 : 1); } });
    }
    g.globalAlpha = 1; fuegos = fuegos.filter(f => f.t > 0);
  }

  // ---- jugadores y ajustes
  function pintaJugadores() {
    const C = $('ruJugadores'); C.textContent = ''; A.J.forEach((j, i) => {
      const f = crea('div', 'jugador', `<button type="button" class="quien" aria-label="Cambiar de personaje: ${SABIOS[j.sab].n}">${Arte.ficha(j.sab)}</button><span class="campo" data-p="hueco"><input type="text" maxlength="12" value="${esc(j.nom).replace(/"/g, '&quot;')}" placeholder="${SABIOS[j.sab].corto}" aria-label="Nombre del jugador ${i + 1}" autocomplete="off" enterkeyhint="done"></span><small style="color:${Elenco.claro(PODERES[j.sab].c)}">${PODERES[j.sab].n}</small>${A.J.length > 2 || A.modo === 'equipo' && A.J.length > 1 ? `<button type="button" class="losa cuadra" data-p="losa:noche" aria-label="Quitar a ${esc(j.nom || SABIOS[j.sab].corto)}">${Icono('no')}</button>` : ''}`);
      f.querySelector('input').oninput = e => { j.nom = e.target.value; guarda_(); }; f.querySelector('.quien').onclick = () => escoge(i); const q = f.querySelector('.losa'); if (q) q.onclick = () => { A.J.splice(i, 1); pintaAjustes(); }; C.append(f);
    }); Pincel.todo(C); $('ruMas').hidden = A.J.length >= 6; Vistas.E.quien = A.J.map(j => j.sab);
  }
  const guarda_ = () => { G.ruAjustes = A; graba(); };
  function pintaAjustes() { for (const [id, k] of [['ruModo', 'modo'], ['ruRueda', 'rueda'], ['ruMeta', 'meta'], ['ruNiv', 'niv']]) [...$(id).children].forEach(b => { const on = b.dataset.v === String(A[k]); b.setAttribute('aria-pressed', on); Pincel.pinta(b, on ? 'losa:elegida' : 'losa:noche'); }); $('ruRegla').textContent = A.modo === 'contra' ? 'Quien acierta se lleva el medallón de esa asignatura y vuelve a girar, hasta tres veces. Gana quien reúna antes los que hagan falta.' : `Los medallones son de todos y el turno va pasando. Cada fallo enciende una estrella de la calavera, y con ${VIDAS} gana ella.`; $('ruSiete').innerHTML = entra_().map(k => `<span>${emblema(k)}${de(k).corto}</span>`).join(''); $('ruSortea').hidden = A.rueda !== 'mezcla'; pintaJugadores(); guarda_(); }
  function monta() {
    if ($('ruModo').children.length) return; const pon = (id, k, L) => L.forEach(([v, n]) => { const b = crea('button', 'losa', n); b.dataset.v = v; b.onclick = () => { A[k] = typeof A[k] === 'number' ? +v : v; pintaAjustes(); }; $(id).append(b); });
    pon('ruModo', 'modo', [['contra', 'Unos contra otros'], ['equipo', 'Todos contra la calavera']]); pon('ruRueda', 'rueda', [['mezcla', 'Mezcla'], ['primero', 'Primero'], ['segundo', 'Segundo']]); $('ruSortea').onclick = () => { A.mezcla = sortea(); pintaAjustes(); }; pon('ruMeta', 'meta', [[4, 'Cuatro'], [7, 'Los siete']]); pon('ruNiv', 'niv', NIV.map((n, i) => [i, n])); $('ruMas').onclick = () => { const l = Object.keys(SABIOS).filter(k => Cielo.tiene(k) && !A.J.some(j => j.sab === k)); A.J.push({ sab: l[floor(Math.random() * l.length)], nom: '' }); pintaAjustes(); };
    $('ruEmpieza').onclick = () => { if (A.modo === 'contra' && A.J.length < 2) A.J.push({ sab: A.J[0].sab === 'newton' ? 'einstein' : 'newton', nom: '' }); S = { modo: A.modo, rueda: [...entra_()], meta: A.meta, niv: A.niv, J: A.J.map(j => ({ ...j, med: [], pod: Poder.nuevo(j.sab, 'ruleta') })), i: 0, racha: 0, med: [], fallos: 0, cola: {}, fin: undefined }; mesa(); }; $('ruSigue').onclick = () => { S = G.ruleta; S.mas = false; S.ult = null; S.J.forEach(j => { j.pod ??= Poder.nuevo(j.sab, 'ruleta'); }); mesa(); };
  }
  // elegir personaje para alguien: las mismas gradas y el mismo carnet que en «Elige personaje»
  const mira = (id, anima) => { const d = $('ruEscoge'); d._id = id; Elenco.marca($('ruElenco'), id); Elenco.carnet($('ruCarnet'), id, { anima, botones: [['Elegir', 'losa:elegida', () => { d.close(); d._ok(d._id); }], ['Ver su poder', 'losa:noche', () => Ensayo.abre(d._id)]] }); };
  const escoge = i => { const j = A.J[i]; elige_(j.sab, j.nom.trim() ? `Personaje para ${j.nom.trim()}` : `Personaje ${i + 1}`, id => { j.sab = id; pintaAjustes(); }); };
  const elige_ = (sab, para, ok) => { Sonido.prepara(); const d = $('ruEscoge'); d._ok = ok; $('ruPara').textContent = para; d.showModal(); d.firstElementChild.scrollTop = 0; Elenco.gradas($('ruElenco'), id => { Sonido.toca(id, { espera: 900 }); mira(id, true); }); mira(sab); Pincel.todo(d); $('ruElenco').querySelector('[aria-pressed="true"]')?.scrollIntoView({ block: 'center' }); };
  const pasa = f => { fase = f; $('ruAjustes').hidden = f !== 'ajustes'; $('ruMesa').hidden = f !== 'mesa'; $('ruVidas').hidden = true; scrollTo(0, 0); };
  function ajustes() { S = null; pasa('ajustes'); A = G.ruAjustes?.J?.every(j => SABIOS[j.sab] && Cielo.tiene(j.sab)) ? G.ruAjustes : nueva(); if (!['primero', 'segundo'].includes(A.rueda)) A.rueda = 'mezcla'; if (!siete(A.mezcla)) A.mezcla = sortea(); monta(); $('ruSigue').hidden = !(G.ruleta && G.ruleta.fin === undefined); pintaAjustes(); Pincel.todo($('ruAjustes')); Vistas.pon($('vRuleta'), 'plaza', { quien: A.J.map(j => j.sab) }); }

  // ---- la partida
  function nombres(z) { const C = $('ruNombres'); if (!S || P.x?.length !== S.J.length) return; C.innerHTML = S.J.map((j, i) => `<span style="left:${P.x[i] * z}px;top:${(P.pie + 3 + (P.dos && i % 2 ? 9 : 0)) * z}px;width:${P.q * z * (P.dos ? 2 : 1) - 4}px" class="${i === S.i && !S.fin ? 'toca' : ''}">${esc(nom(j))}</span>`).join(''); const L = [...C.children], m = document.createRange(), fila = P.dos ? 2 : 1;
    // cada nombre, entero, dentro de la pantalla y sin tocar al de al lado; si no caben, la letra baja un punto
    const aprieta = () => { const R = L.map(e => { e.style.marginLeft = ''; m.selectNodeContents(e); const r = m.getBoundingClientRect(), d = r.width ? max(0, 5 - r.left) - max(0, r.right - innerWidth + 5) : 0; if (d) e.style.marginLeft = d + 'px'; return [r.left + d, r.right + d]; }); return L.some(e => e.scrollWidth > e.clientWidth + 1) || R.some((r, i) => i >= fila && r[0] < R[i - fila][1] + 4); };
    let k = parseFloat(getComputedStyle(L[0]).fontSize); while (aprieta() && k > 13) { k--; L.forEach(e => { e.style.fontSize = k + 'px'; }); }
  }
  function mesa() { if (!siete(S.rueda)) S.rueda = [...ORDEN.segundo]; RUEDA = [...S.rueda, 'rana']; Sonido.prepara(...S.J.map(j => j.sab)); pasa('mesa'); $('ruMando').classList.toggle('conpoder', S.J.some(j => ANTES[j.sab])); W_.gira = false; W_.lamp = 0; fuegos = []; P.gesto = ''; Vistas.pon($('plaza'), 'mesa'); Pincel.todo($('ruMesa')); dice(); }
  function dice(t) {
    G.ruleta = S; graba(); const j = turno(), b = $('ruGira'); nombres(Vistas.z || Pincel.px()); { const v = $('ruVidas'); v.hidden = S.modo !== 'equipo'; v.innerHTML = rango(VIDAS, i => `<i class="${i < S.fallos ? 'arde' : ''}">${Icono('estrella', 2)}</i>`).join(''); v.setAttribute('aria-label', `Estrellas encendidas de la calavera: ${S.fallos} de ${VIDAS}`); } if (S.fin !== undefined) return final();
    $('ruDice').textContent = t || (S.racha ? `¡Bien! ${nom(j)} vuelve a girar` : `Le toca a ${nom(j)}`); b.hidden = false; b.disabled = false; b.innerHTML = 'Girar'; Pincel.pinta(b, 'losa:elegida'); $('ruOtra').hidden = true; $('ruMando').classList.remove('fin'); P.gesto = ''; W_.quieto = false; W_.palanca = false; W_.lenta = null;
    if (j.pod.vuelve) { $('ruDice').textContent = `Vuelve el cometa: ${nom(j)} repite la suya`; b.innerHTML = 'Contestar'; } fuerza();
  }
  // tres poderes se pueden gastar antes de girar
  const ANTES = {
    async einstein() { if (calma.matches) return elige(false, null, 'Párala donde quieras'); W_.lenta = { t: 0 }; W_.dir = 1; W_.t = undefined; W_.gira = true; P.gesto = 'numero'; const b = $('ruGira'); b.disabled = false; b.innerHTML = 'Parar'; Pincel.pinta(b, 'losa:elegida'); b.focus({ preventScroll: true }); },
    async arquimedes() { W_.palanca = true; W_.quieto = false; $('ruDice').textContent = 'Gira. Luego podrás moverla un sector'; const b = $('ruGira'); b.disabled = false; Pincel.pinta(b, 'losa:elegida'); },
    async copernico() { elige(false, null, 'Elige qué va en el centro'); },
  };
  function fuerza() {
    const j = turno(), b = $('ruFuerza'), si = !!ANTES[j.sab] && !j.pod.vuelve; b.hidden = !si; if (!si) return; Poder.boton(b, j.sab, 'ruleta', j.pod);
    b.onclick = async () => { if (W_.gira || W_.quieto || W_.palanca || $('ruPanel').open) return; if (!Poder.listo(j.sab, 'ruleta', j.pod)) { Sonido.toca('nada', { dura: .5, vol: .4 }); $('ruDice').textContent = Poder.falta(j.sab, 'ruleta', j.pod); return; } W_.quieto = true; j.pod.c = 0; j.pod.usos = (j.pod.usos || 0) + 1; $('ruGira').disabled = true; Pincel.pinta($('ruGira'), 'losa:apagada'); b.hidden = true; { const r = $('plaza').getBoundingClientRect(), z = Vistas.z; await Efecto.lanza(j.sab, { O: [], T: [], raiz: $('ruMesa'), rueda: { x: r.left + P.cx * z, y: r.top + P.cy * z, R: P.R * z } }); } if (fase !== 'mesa' || !S || turno() !== j) return; graba(); await ANTES[j.sab](); };
  }
  function mueve(k) {
    const i = RUEDA.indexOf(k), corto = q => q === 'rana' ? 'La rana' : de(q).corto; W_.palanca = false;
    abre(cabecera(PODERES.arquimedes.n) + `<h2>¿Mueves la palanca?</h2><div class="lista-as">${[[0, 'Se queda donde ha caído'], [1, 'La rueda gira a la izquierda'], [-1, 'La rueda gira a la derecha']].map(([d, t]) => { const q = RUEDA[(i + d + 8) % 8]; return `<button type="button" class="losa" data-p="losa:${d ? 'noche' : 'elegida'}" data-d="${d}">${emblema(q)}<span>${corto(q)}<small>${t}</small></span></button>`; }).join('')}</div>`, 'elige palanca');
    $('ruDentro').querySelectorAll('[data-d]').forEach(b => { b.onclick = () => { const d = +b.dataset.d, q = RUEDA[(i + d + 8) % 8]; if (!d) return cae(q); $('ruPanel').close(); Sonido.baja(false); $('ruDice').textContent = rotulo_(q); const a0 = W_.a, t0 = performance.now(); Sonido.toca('madera'); const f = t => { const u = min(1, (t - t0) / 700); W_.a = a0 - d * SEG * suave(u); if (u < 1) return requestAnimationFrame(f); W_.k = bajo(); Sonido.toca('para'); setTimeout(() => cae(q), 500); }; requestAnimationFrame(f); }; });
  }
  function cometa() { const j = turno(), [id, i] = j.pod.vuelve; delete j.pod.vuelve; pregunta(id, false, null, { p: PREGUNTAS[id][i], antes: true, regalo: true }); }
  function saca(id) { const L = PREGUNTAS[id].map((p, i) => i).filter(i => !S.niv || PREGUNTAS[id][i].n === S.niv); let c = S.cola[id]; if (!c || !c.length) c = S.cola[id] = baraja(L); return PREGUNTAS[id][c.pop()]; }
  function abre(h, cl = '') { Sonido.baja(true); const d = $('ruPanel'), c = $('ruDentro'); c.className = cl; c.innerHTML = h; $('ruPie').hidden = true; if (!d.open) { d.showModal(); if (!calma.matches) d.animate([{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.2,.8,.3,1)' }); } d.scrollTop = 0; Pincel.pinta($('ruFondo'), 'noche'); Pincel.todo(d); }
  const cabecera = (t, j = turno()) => { return `<header class="quienes">${Arte.ficha(j.sab)}<div><b>${esc(nom(j))}</b><span>${t}</span></div></header>`; };
  function cae(id) {
    if (fase !== 'mesa' || !S || S.fin !== undefined) return; const j = turno(); if (W_.palanca) return mueve(id); if (id === 'rana') return elige(true); if (med(j).includes(id)) return elige(false, id); pregunta(id);
  }
  function elige(rana, ya, titulo) {
    Pregunta.suelta(); const j = turno(), L = TODAS().filter(k => !med(j).includes(k)), due = k => rana && S.modo === 'contra' ? S.J.filter(x => x !== j && x.med.includes(k)).sort((a, b) => b.med.length - a.med.length)[0] : null;
    abre(cabecera(titulo ? PODERES.copernico.n : rana ? 'Ha salido la rana' : `Ya ${S.modo === 'contra' ? 'tienes' : 'tenéis'} ${de(ya).corto}`) + `<h2>${rana ? 'Elige la asignatura que quieras' : 'Elige una de las que faltan'}</h2>${rana ? `<p class="nota">${S.modo === 'contra' ? 'Si aciertas, te llevas el medallón. Si lo tiene un rival, se lo quitas.' : 'Si aciertas, además se apaga una estrella de la calavera.'}</p>` : ''}<div class="lista-as">${L.map(k => { const r = due(k); return `<button type="button" class="losa" data-p="losa:noche" data-k="${k}">${emblema(k)}<span>${de(k).corto}${r ? `<small>La tiene ${esc(nom(r))}</small>` : ''}</span></button>`; }).join('')}</div>`, 'elige');
    $('ruDentro').querySelectorAll('[data-k]').forEach(b => { b.onclick = () => { const r = due(b.dataset.k); pregunta(b.dataset.k, rana, r); }; });
  }
  // e = { p: pregunta concreta, v, quita, regalo: sin riesgo, antes: contesta y luego gira, de: quien la ha mandado con el viento }
  function pregunta(id, rana, robo, e = {}) {
    const j = turno(), q = e.contesta ?? j, p = e.p || saca(id), ya = med(j).includes(id); abre(cabecera(e.contesta ? S.modo === 'contra' ? `Se la manda ${esc(nom(j))}. Si la fallas, el medallón es suyo` : `Se la manda ${esc(nom(j))}. Si la fallas, no pasa nada` : e.regalo ? 'Por otro medallón, y sin riesgo' : robo ? `Le quiere quitar el medallón a ${esc(nom(robo))}` : `Por el medallón de ${de(id).corto}`, q) + '<div id="ruPreg"></div>', 'responde');
    S.sale = null; const P_ = Pregunta.pon($('ruPreg'), { id, p, n: 4, v: e.v, quita: e.quita, H: e.contesta ? null : mesa_(id, rana, robo, p, e), pie: $('ruPie'), get sigue() { return S.sale || S.mas && med(j).length < S.meta ? 'Siguiente' : 'Volver a la plaza'; }, avanza: cierra, fin(bien, k, v) {
      const c = $('ruDentro').querySelector('.quienes .sab'); c.dataset.modo = bien ? 'celebra' : 'chasco'; P.gesto = bien === !e.contesta ? 'celebra' : 'chasco';
      if (e.contesta) { if (S.modo === 'equipo') { S.ult = bien ? 'bien' : 'sigue'; if (bien) gana(j, id); return bien ? 'Medallón para el equipo.' : 'La calavera no se entera.'; } S.ult = bien ? 'mal' : 'bien'; gana(bien ? q : j, id); return bien ? `El medallón es para ${nom(q)}.` : `El medallón es para ${nom(j)}.`; }
      if (bien) { const L = [gana(j, id)]; if (robo) robo.med = robo.med.filter(x => x !== id); if (rana && S.modo === 'equipo') S.fallos = max(0, S.fallos - 1); for (let i = 1; i < floor(v); i++) L.push(gana(j)); const M = L.filter(Boolean).slice(ya ? 0 : 1).map(x => de(x).corto); if (!e.regalo) S.ult = v < 1 ? 'pasa' : 'bien'; return [M.length ? `Y también te llevas ${M.length > 1 ? 'los medallones' : 'el medallón'} de ${M.join(' y ')}.` : '', v < 1 && S.modo === 'contra' ? 'Medallón, pero pasa el turno.' : ''].filter(Boolean).join(' '); }
      if (e.regalo) return S.ult ? '' : 'Pero no pierdes nada.'; S.ult = v === null || v > 0 ? 'sigue' : 'mal'; if (S.modo === 'equipo' && S.ult === 'mal') S.fallos++; if (v < 0) { const F = baraja(med(j)).slice(0, -v); if (S.modo === 'equipo') S.med = S.med.filter(x => !F.includes(x)); else j.med = j.med.filter(x => !F.includes(x)); return F.length ? `Pierdes ${F.length > 1 ? 'los medallones' : 'el medallón'} de ${F.map(x => de(x).corto).join(' y ')}.` : ''; }
      return S.ult === 'sigue' && !S.sale ? S.modo === 'contra' ? 'Pero no pierdes el turno.' : 'Pero la calavera no enciende ninguna estrella.' : '';
    } });
    if (e.mitad) { P_.mal = null; P_.tras.push(b => { if (!b) { S.sale = () => pregunta(id, rana, robo, { ...e, p: e.mitad, mitad: undefined }); P_.dicho = 'Te queda la otra mitad.'; } }); Pregunta.di(P_, 'La primera mitad. Si la fallas, te queda la otra.'); }
  }
  // un medallón más, el que se diga o uno al azar de los que falten
  function gana(j, id) { const L = TODAS().filter(k => !med(j).includes(k)), k = id && L.includes(id) ? id : baraja(L)[0]; if (!k || med(j).length >= S.meta) return null; med(j).push(k); return k; }
  const lider = () => S.J.filter(x => x !== turno() && x.med.some(k => !turno().med.includes(k))).sort((a, b) => b.med.length - a.med.length)[0];
  // lo que un poder puede hacerle a la partida
  const mesa_ = (id, rana, robo, p, e) => ({
    modo: 'ruleta', sab: turno().sab, pod: turno().pod, guarda: graba,
    otra: ({ id: k, n }) => { const L = PREGUNTAS[k].map((q, i) => i).filter(i => PREGUNTAS[k][i] !== p), V = L.filter(i => PREGUNTAS[k][i].n === n), i = (V.length ? V : L)[floor(Math.random() * (V.length || L.length))]; S.cola[k] = S.cola[k]?.filter(x => x !== i); return { id: k, i, p: PREGUNTAS[k][i] }; },
    cambia(q, x = {}) { pregunta(q.id, rana, q.id === id ? robo : null, { ...e, v: undefined, quita: 0, ...x, p: q.p }); },
    repone() { S.sale = () => pregunta(id, rana, robo, { ...e, p: undefined }); }, vuelve() { turno().pod.vuelve = [id, PREGUNTAS[id].indexOf(p)]; },
    viento() { const R = S.J.filter(x => x !== turno()), va = q => pregunta(id, rana, robo, { p, contesta: q }); if (!R.length) return pregunta(id, rana, robo); if (R.length === 1) return va(R[0]); abre(cabecera(PODERES.bernoulli.n) + `<h2>¿A quién se la manda el viento?</h2><div class="lista-as quien">${R.map((x, i) => `<button type="button" class="losa" data-p="losa:noche" data-k="${i}">${Arte.ficha(x.sab, 'quieto')}<span>${esc(nom(x))}<small>${num_(x.med.length, 'medallón', 'medallones')}</small></span></button>`).join('')}</div>`, 'elige'); $('ruDentro').querySelectorAll('[data-k]').forEach(b => { b.onclick = () => va(R[+b.dataset.k]); }); },
    parte() { const a = this.otra({ id, n: 1 }); let b, k = 0; do b = this.otra({ id, n: 1 }); while (b.p === a.p && k++ < 20); this.cambia(a, { mitad: b.p }); },
    traga() { S.ult = 'gira'; cierra(); }, mas() { S.mas = true; }, puesta: () => med(turno()).length, centro() { elige(false, null, 'Elige qué va en el centro'); },
    frio: () => S.modo === 'equipo' ? S.fallos ? '' : 'La calavera no tiene ninguna estrella encendida. Guárdalo.' : lider() ? '' : 'Nadie tiene un medallón que te falte. Guárdalo.',
    calienta() { if (S.modo === 'equipo') { S.fallos = max(0, S.fallos - 1); return 'Y se apaga una estrella de la calavera.'; } const r = lider(); if (!r) return ''; const k = baraja(r.med.filter(x => !turno().med.includes(x)))[0]; r.med = r.med.filter(x => x !== k); turno().med.push(k); return `Y le quitas a ${nom(r)} el de ${de(k).corto}.`; },
  });
  function cierra() {
    const j = turno(); if (S.sale) { const f = S.sale; S.sale = null; return f(); } if (S.mas && med(j).length < S.meta) { S.mas = false; const L = TODAS().filter(k => !med(j).includes(k)); return pregunta(L[floor(Math.random() * L.length)], false, null, { regalo: true }); }
    const d = $('ruPanel'), u = S.ult; d.close(); Sonido.baja(false); Pregunta.suelta(); S.mas = false; S.ult = null; let t;
    if (med(j).length >= S.meta) { S.fin = true; S.gana = S.modo === 'equipo' ? S.J.map((_, i) => i) : [S.i]; } else if (S.J.some(x => x.med.length >= S.meta)) { S.fin = true; S.gana = [S.J.findIndex(x => x.med.length >= S.meta)]; } else if (!u) t = `Ahora sí: gira ${nom(j)}`; else if (u === 'gira') t = `${nom(j)} vuelve a girar`;
    else if (S.modo === 'equipo') { if (S.fallos >= VIDAS) { S.fin = false; S.gana = null; } else { S.i = (S.i + 1) % S.J.length; t = `${{ mal: 'Fallo', sigue: 'Salvado' }[u] || 'Medallón para el equipo'}. Le toca a ${nom(turno())}`; } }
    else if (u === 'sigue') t = `${nom(j)} no pierde el turno`; else if (u === 'bien' && ++S.racha < 3) t = null; else { const v = S.racha >= 3; S.racha = 0; S.i = (S.i + 1) % S.J.length; t = v ? `Tres seguidas. Ahora le toca a ${nom(turno())}` : null; }
    dice(t);
  }
  function final() { Sonido.toca(S.fin ? 'victoria' : 'suspende'); const g = S.gana && S.modo === 'contra' ? nom(S.J[S.gana[0]]) : ''; $('ruDice').textContent = S.modo === 'equipo' ? S.fin ? '¡Le habéis ganado a la calavera!' : 'La calavera se queda con la plaza' : `¡Gana ${g}!`; $('ruGira').hidden = true; $('ruOtra').hidden = false; $('ruMando').classList.add('fin'); Pincel.todo($('ruOtra')); G.ruleta = null; Cielo.gana.ruleta(S); W_.lamp = 1e9; }
  $('ruGira').onclick = () => lanza(azar(9, 13)); $('ruPanel').addEventListener('cancel', e => e.preventDefault()); $('ruEscoge').addEventListener('click', e => { if (e.target === $('ruEscoge')) $('ruEscoge').close(); }); $('ruCierra').onclick = () => $('ruEscoge').close();
  $('ruRevancha').onclick = () => { const p = S.J.map(j => ({ sab: j.sab, nom: j.nom, med: [], pod: Poder.nuevo(j.sab, 'ruleta') })); p.push(p.shift()); S = { ...S, J: p, i: 0, racha: 0, med: [], fallos: 0, fin: undefined, gana: null }; mesa(); }; $('ruCambia').onclick = ajustes;
  $('ruAtras').onclick = () => { if (fase === 'ajustes') return ve('#'); ajustes(); };
  { // la rueda también se lanza con el dedo
    const cv = $('plaza'); let q = null; const ang = e => { const [x, y] = Vistas.lugar(e, cv); return [atan2(y - P.cy, x - P.cx), hypot(x - P.cx, y - P.cy)]; };
    cv.addEventListener('pointerdown', e => { if (W_.lenta) return para_(); if (fase !== 'mesa' || W_.gira || W_.quieto || !S || S.fin !== undefined) return; const [a, r] = ang(e); if (r > P.R + 4) return; q = { a, t: e.timeStamp, w: 0, m: 0 }; try { cv.setPointerCapture(e.pointerId); } catch { /* ya suelto */ } });
    cv.addEventListener('pointermove', e => { if (!q) { if (e.pointerType === 'mouse' && fase === 'mesa') cv.style.cursor = !W_.gira && ang(e)[1] < P.R + 4 ? 'grab' : ''; return; } const [a] = ang(e); let d = a - q.a; if (d > PI) d -= TAU; if (d < -PI) d += TAU; const dt = max(1, e.timeStamp - q.t) / 1000; W_.a += d; q.m += abs(d); q.w = q.w * .6 + d / dt * .4; q.a = a; q.t = e.timeStamp; });
    const suelta = e => { if (!q) return; const w = e.timeStamp - q.t > 90 ? 0 : q.w; const toque = q.m < .03; q = null; if (toque) lanza(azar(9, 13)); else if (abs(w) > 2.2) lanza(w * 1.15); }; cv.addEventListener('pointerup', suelta); cv.addEventListener('pointercancel', () => { q = null; });
  }
  return { escoge: elige_, entra() { ajustes(); }, sale() { Pregunta.suelta(); if ($('ruPanel').open) $('ruPanel').close(); if ($('ruEscoge').open) $('ruEscoge').close(); Vistas.para(); fase = ''; S = null; }, _: { W: W_, get S() { return S; }, cae, lanza, dice } };
})();
