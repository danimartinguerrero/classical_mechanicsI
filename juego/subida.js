// La subida de «El gran salto»: de la azotea de la catedral al borde del universo. Cada punto son cuatro casillas hacia arriba.
const Subida = (() => {
  const U = 4, metros = p => 100 * 10 ** (24.64 * p / 700);
  // puntos, nombre, distancia, con artículo, dibujo, x desde la rana, profundidad, frase del final
  const H_ = [
    [12, '', '', 'las cigüeñas', '', 0, 1, 'Aquí solo suben ellas. Las mejores vistas de Salamanca.'],
    [40, 'Las nubes', '2,5 km', 'las nubes', '', -60, 1, 'Ya no se ve la catedral. Falta todo lo demás.'],
    [57, 'Un avión de línea', '10 km', 'los aviones', 'avion', 40, 1, 'A esta altura, los demás llevan cinturón.'],
    [72, 'Globo estratosférico', '35 km', 'la estratosfera', 'globo', -62, 1, 'El cielo ya es negro, aunque sea de día.'],
    [85, 'Línea de Kármán', '100 km', 'la línea de Kármán', '', -60, 1, 'Aquí se acaba el aire y empieza el espacio.'],
    [103, 'Estación Espacial Internacional', '400 km', 'la Estación Espacial Internacional', 'estacion', -52, 1, 'Desde aquí se ven dieciséis amaneceres al día.'],
    [158, 'Satélites de televisión', '35 786 km', 'los satélites de televisión', 'satelite', 58, 1, 'Tardan un día en dar la vuelta, y por eso las antenas parabólicas no se mueven.'],
    [178, 'Casa', 'desde aquí se tapa con el pulgar', '', 'casa', 58, .9, ''],
    [187, 'La Luna', '384 400 km', 'la Luna', 'luna', -74, .95, 'Doce personas la han pisado. Tú has pasado de largo.'],
    [205, 'Telescopio Webb', '1,5 millones de km', 'el telescopio Webb', 'webb', 60, 1, 'Vive en un punto de Lagrange, donde la gravedad le ayuda a no perderse.'],
    [243, 'Marte', 'desde 55 millones de km', 'Marte', 'marte', -62, 1, 'El único planeta habitado solo por robots.'],
    [262, 'El Sol', '150 millones de km', 'el Sol', 'sol', 98, .95, 'La luz tarda ocho minutos en hacer este viaje.'],
    [291, 'Saturno', '1400 millones de km', 'los anillos de Saturno', 'saturno', -66, .95, 'De cerca, los anillos son trozos de hielo.'],
    [307, 'Un punto azul', '6000 millones de km', 'donde la Tierra cabe en un píxel', '', 52, 1, 'Ese punto somos nosotros. Todos.'],
    [325, 'Voyager 1', 'a un día luz', 'la Voyager 1', 'voyager', -56, 1, 'Es lo más lejos que ha llegado algo hecho a mano.'],
    [369, 'Nube de Oort', '0,1 años luz', 'la nube de Oort', 'cometa', 26, 1, 'De aquí salen los cometas que tardan miles de años en volver.'],
    [415, 'Próxima Centauri', '4,2 años luz', 'Próxima Centauri', 'proxima', -62, .95, 'La estrella más cercana después del Sol. Nadie ha ido todavía.'],
    [444, 'TRAPPIST-1', '40 años luz', 'TRAPPIST-1', 'trappist', 4, .95, 'Siete planetas del tamaño de la Tierra alrededor de una sola estrella.'],
    [487, 'Nebulosa de Orión', '1300 años luz', 'la nebulosa de Orión', 'orion', 16, .8, 'Aquí nacen estrellas ahora mismo. Bueno, hace 1300 años.'],
    [526, 'Centro de la Vía Láctea', '26 700 años luz', 'el centro de la Vía Láctea', 'centro', -6, .85, 'Hay un agujero negro con la masa de cuatro millones de soles.'],
    [581, 'Andrómeda', '2,5 millones de años luz', 'la galaxia de Andrómeda', 'andromeda', 0, .8, 'La luz que ves salió de allí cuando aún no existía nuestra especie.'],
    [618, 'Cúmulo de Virgo', '54 millones de años luz', 'el cúmulo de Virgo', 'virgo', -16, .85, 'Más de mil galaxias juntas. La nuestra vive en las afueras.'],
    [668, 'Abell 370', '4000 millones de años luz', 'Abell 370', 'lente', 8, .85, 'Hay tanta masa que dobla la luz de las galaxias que tiene detrás.'],
    [700, 'La luz más antigua', '46 000 millones de años luz', 'el borde del universo observable', '', -60, 1, 'No se puede ver más lejos, y no es por falta de telescopio.'],
  ].map(([p, n, d, a, k, x, f, t]) => ({ p, n, d, a, k, x, f, t }));
  // media anchura y media altura de lo que de verdad se ve de cada dibujo, para arrimarle el letrero
  const BULTO = { avion: [27, 9], globo: [22, 46], estacion: [49, 22], satelite: [38, 15], casa: [15, 15], luna: [58, 60], webb: [35, 29], marte: [31, 31], sol: [78, 78], saturno: [88, 44], voyager: [44, 27], cometa: [60, 34], proxima: [44, 44], trappist: [92, 24], orion: [130, 80], centro: [90, 56], andromeda: [120, 64], virgo: [90, 62], lente: [92, 62] };
  const mil = n => { const s = String(n); return s.length < 5 ? s : s.replace(/\B(?=(\d{3})+$)/g, '\u202f'); }, dos = x => x < 9.95 ? coma(round(x * 10) / 10) : mil(x < 1000 ? round(x) : +x.toPrecision(3));
  function altura(p) { const m = metros(p); if (m < 1000) return round(m) + ' m'; if (m < 1e9) return dos(m / 1e3) + ' km'; if (m < 2.59e13) return dos(m / 1e9) + ' millones de km'; if (m < 9.4607e15) { const d = dos(m / 2.5902e13); return d + (d === '1' ? ' día luz' : ' días luz'); } const a = m / 9.4607e15; return (a < 1e6 ? dos(a) : dos(a / 1e6) + ' millones de') + ' años luz'; }

  let cv, g, zR, W = 0, H = 0, E = 2, fx = 97, viva = false, reloj = 0, prev = 0, t = 0, F = 0, Ft = 0, c = 0, v = 0, J = null, sac = 0, agacha = 0, S = [], V = [], GX = [], PT = [], lineas = [], R = [], fug = null, prox = 4, quieto = true, sx = 0, sy = 0, gira = 0, ap = 0;
  const e = { modo: '', croa: -9, alSubir: null };
  function mide() {
    const iw = innerWidth, ih = innerHeight, d = devicePixelRatio || 1; if (!iw || !ih) return false; const q = lim(min(iw / 195, ih / 300), 1.34, 5); E = max(1, floor(q * d + .02) / d, ceil(iw / 640 * d - .001) / d); W = ceil(iw / E); H = ceil(ih / E); cv.width = W; cv.height = H; cv.style.width = W * E + 'px'; cv.style.height = H * E + 'px'; g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
    const r = dado(5); S = rango(round(W * H / 620), () => { const f = [.10, .10, .22, .22, .42][floor(r() * 5)]; return { x: floor(r() * W), y: r() * (H + 80), f, w: .4 + r() * 1.5, a: r() * 9, c: ['#ffffff', '#cfe0ff', '#a9b8f4', '#ffe6b0', '#ffc9b0', '#b8b4ff'][floor(r() * 6)], g: r() < f * .5, q: r() }; });
    GX = rango(round(W * H / 1500), () => ({ x: floor(r() * W), y: r() * (H + 80), f: .14 + r() * .3, l: 2 + floor(r() ** 2 * 6), h: 1 + floor(r() * 2), c: ['#7f94ee', '#ffcf9a', '#c0a8f4', '#ffb0a0', '#a8d0ff'][floor(r() * 5)], q: r(), d: r() < .5 ? 1 : -1 }));
    // velos: pinceladas de color que tiñen cada región del viaje
    V = []; for (const [p, a, n, C] of [[262, 46, 520, ['#1f1640', '#2c1a44', '#3d2046', '#4c2646']], [291, 26, 160, ['#1d1a48', '#281f4c']], [415, 30, 240, ['#1f1240', '#301442', '#3c173f']], [487, 44, 560, ['#1b1450', '#281758', '#371a5c', '#2a1a62']], [526, 30, 460, ['#24123c', '#351740', '#471c42', '#1c1140']], [581, 44, 520, ['#101c56', '#152566', '#1c2c74', '#1a1c58']], [618, 28, 220, ['#1a1548', '#241a50']], [668, 34, 260, ['#101a50', '#1c1652']]]) for (let i = 0; i < round(n * W / 240); i++) { const z = (r() + r() + r() - 1.5) / 1.5; V.push({ x: floor(r() * (W + 60)) - 60, y: p * U + z * a * U, l: 5 + floor(r() * r() * 58), c: C[floor(r() * C.length)] }); }
    V.sort((a, b) => a.y - b.y); return true;
  }
  // la rana se coloca en medio del hueco que dejan los paneles
  let arr = 0, aba = 9999, izq = 0;
  function marco(y0, y1, x) { arr = y0; aba = min(y1, innerHeight); izq = x ? max(0, 2 * x - innerWidth) : 0; const a = y0 / E, b = min(y1, innerHeight) / E, m = b - a < 74 ? H * .62 : (a + b) / 2; Ft = lim(m + 34, 76, H - 14); if (c < 60 && !J) Ft = lim(max(Ft, H * .52), 76, H - 46); fx = round((x ?? innerWidth / 2) / E); if (!F) F = Ft; posa(); }
  const posa = () => { if (viva && g && calma.matches) { F = Ft; pinta(.016); rotula(); } };   // sin animaciones: un cuadro quieto
  const yM = (h, f = 1) => F - 34 - (h.p * U - c) * f;

  function burbuja(x, y, r, a) { for (let i = 0; i < 64; i++) { const u = i / 64 * TAU, X = round(x + r * cos(u) - .5), Y = round(y + r * sin(u) - .5); g.globalAlpha = a * (u > 3.5 && u < 4.4 ? 1 : u > .5 && u < 1.3 ? .8 : .42); g.fillStyle = u > 3.5 && u < 4.4 ? '#ffffff' : '#bfdcff'; g.fillRect(X, Y, 1, 1); } g.globalAlpha = a * .9; g.fillStyle = '#ffffff'; for (const [i, j] of [[-.62, -.44], [-.56, -.54], [-.46, -.62], [-.70, -.30]]) g.fillRect(round(x + i * r), round(y + j * r), 1, 1); g.globalAlpha = a * .08; g.fillStyle = '#9fd0ff'; for (let j = -floor(r) + 1; j < r; j++) { const l = floor(sqrt(max(0, r * r - j * j))); g.fillRect(round(x - l), round(y + j), 2 * l, 1); } g.globalAlpha = 1; }
  function cielo(p) {
    const y0 = ((c * .16) % 320 + 320) % 320; g.fillStyle = '#0a0f30'; g.fillRect(0, 0, W, H); for (let y = y0 - 320; y < H; y += 320) for (let x = 0; x < W; x += 640) Arte.pon(g, 'espacio', x, y);
    { const f = .55, m = F - 34; let a = 0, b = V.length; const lo = c - (H - m + 4) / f, hi = c + (m + 4) / f; while (a < b) { const k = a + b >> 1; if (V[k].y < lo) a = k + 1; else b = k; } for (; a < V.length && V[a].y < hi; a++) { const q = V[a]; g.fillStyle = q.c; g.fillRect(q.x, round(m - (q.y - c) * f), q.l, 1); } }
    const lejos = suave(lim((p - 530) / 45, 0, 1)), atm = lim((p - 6) / 40, 0, 1), al = max(1, round(v * .012));
    for (const s of S) { if (s.q < lejos * .9) continue; const y = floor((s.y + c * s.f) % (H + 80)) - 40, a = .5 + .5 * sin(t * s.w * 2 + s.a); if (a < .22 && al < 3) continue; g.globalAlpha = (a > .8 ? 1 : a > .5 ? .7 : .42) * (.3 + .7 * atm); g.fillStyle = s.c; const k = max(1, round(al * s.f * 2.2)); g.fillRect(s.x, y - k + 1, 1, k); if (s.g && a > .72 && k < 3) { g.globalAlpha *= a > .93 ? .85 : .4; g.fillRect(s.x - 1, y, 3, 1); g.fillRect(s.x, y - 1, 1, 3); if (a > .97) { g.fillRect(s.x - 2, y, 5, 1); g.fillRect(s.x, y - 2, 1, 5); } } }
    if (lejos > 0) for (const s of GX) { if (s.q > lejos * (1 - .5 * suave(lim((p - 672) / 20, 0, 1)))) continue; const y = floor((s.y + c * s.f) % (H + 80)) - 40; g.globalAlpha = .85; g.fillStyle = s.c; for (let i = 0; i < s.l; i++) g.fillRect(s.x + i, y + (s.d * i * .4 | 0), 1, s.h); g.fillStyle = '#ffffff'; if (s.l > 3) g.fillRect(s.x + (s.l >> 1), y + (s.d * (s.l >> 1) * .4 | 0), 1, 1); } g.globalAlpha = 1;
    // estrella fugaz de vez en cuando
    if (quieto && !fug && t > prox && p < 480) fug = { t, x: azar(W * .1, W * .9), y: azar(6, H * .4), d: azar() < .5 ? 1 : -1, l: azar(12, 28), v: azar(120, 200), T: azar(.45, .8) };
    if (fug) { const u = (t - fug.t) / fug.T; if (u > 1) { fug = null; prox = t + azar(3, 8); } else { const b = u < .7 ? 1 : (1 - u) / .3, q = (t - fug.t) * fug.v, n = floor(min(q, fug.l) * b); for (let i = 0; i < n; i++) { const a = 1 - i / fug.l; g.globalAlpha = a > .7 ? 1 : a > .4 ? .6 : .3; g.fillStyle = i < 2 ? '#ffffff' : i < 9 ? '#d8e8ff' : '#8fa8f0'; g.fillRect(round(fug.x + fug.d * (q - i)), round(fug.y + (q - i) * .42), i < 2 ? 2 : 1, 1); } g.globalAlpha = 1; } }
  }
  const capa = (k, x, y) => { if (y > H || y + PZ[k][4] < 0) return; for (let X = x % 640 - 640; X < W; X += 640) if (X > -640) Arte.pon(g, k, X, y); };
  function objetos(p, delante) {
    if (!delante) for (const h of H_) {
      if (!h.k) continue; const z = PZ[h.k], y = yM(h, h.f); if (y - z[4] > H || y + z[4] < 0) continue; let x = fx + h.x * ap, yy = y;
      if (h.k === 'avion') { x = avion(); for (let i = 0; i < 46; i++) if ((i * 7 + floor(t * 3)) % 5) { g.fillStyle = i < 14 ? '#cfd8ff' : '#6f80c8'; g.fillRect(round(x - 28 - i * 2), round(y + 3), 2, 1); } }
      else if (['estacion', 'satelite', 'webb', 'voyager', 'globo'].includes(h.k)) { x += 2.4 * sin(t * .23 + h.p); yy += 2 * sin(t * .31 + h.p * 2); }
      Arte.pon(g, h.k, x - z[3] / 2, yy - z[4] / 2);
      if (h.k === 'avion' && t % 1.4 < .12) { g.fillStyle = '#ff5a4e'; g.fillRect(round(x + 2), round(yy - 5), 2, 1); } if (h.k === 'estacion' && t % 2.1 < .1) { g.fillStyle = '#ffffff'; g.fillRect(round(x + 1), round(yy - 21), 2, 2); } if (h.k === 'satelite' && t % 1.7 < .1) { g.fillStyle = '#ff5a4e'; g.fillRect(round(x), round(yy - 15), 1, 1); }
      if (h.k === 'centro' || h.k === 'sol' || h.k === 'proxima') chispas(h, x, yy);
    }
    if (!delante) {
      { const h = H_.find(q => q.p === 307), y = yM(h), x = round(fx + h.x * ap); if (y > -90 && y < H + 90) { const r = dado(3); for (let i = 0; i < 260; i++) { const u = r(), q = r() + r() - 1; g.fillStyle = ['#1c1a3c', '#2a2140', '#3a2a42'][floor(r() * 3)]; g.fillRect(round(x + q * 9 + (u - .5) * 14), round(y + (u - .5) * 170), 1, 2 + floor(r() * 7)); } g.fillStyle = '#bfe6ff'; g.fillRect(x, round(y), 1, 1); g.fillStyle = '#8fa8f0'; const m = 5 + (sin(t * .9) > .6), Y = round(y); for (const i of [-1, 1]) for (const j of [-1, 1]) { g.fillRect(x + i * m - (i > 0 ? 2 : 0), Y + j * m, 3, 1); g.fillRect(x + i * m, Y + j * m - (j > 0 ? 2 : 0), 1, 3); } } }
      { const y = round(F - (85 * U - c)); if (y > -2 && y < H) { g.fillStyle = '#8fb0ff'; for (let x = 0; x < W; x += 6) if ((x / 6 * 7 | 0) % 11) g.fillRect(x, y, 3, 1); } }
      for (const [p0, x0, f] of [[352, -58, .8], [383, 74, .7], [396, -30, .6], [361, 66, .5]]) { const y = F - 40 - (p0 * U - c) * f, x = fx + x0 * ap; if (y > -9 && y < H + 9) { g.fillStyle = '#5f86c8'; g.fillRect(round(x), round(y), 3, 2); g.fillStyle = '#dff0ff'; g.fillRect(round(x), round(y), 2, 1); } }
    }
  }
  function chispas(h, x, y) { const r = dado(h.p), R0 = { centro: 40, sol: 52, proxima: 22 }[h.k], C = { centro: ['#fff2c0', '#ffd06a', '#ff9d42'], sol: ['#fff0a8', '#ffd86e', '#ff9a42'], proxima: ['#ffb070', '#ff7a4d', '#e84c3d'] }[h.k]; for (let i = 0; i < 26; i++) { const a0 = r() * TAU, T = 2 + r() * 4, u = ((t + r() * 9) % T) / T; if (h.k === 'centro') { const a = a0 + t * (.25 + .2 * r()), q = 44 + r() * 90; if (sin(a) < 0 && q < 60) continue; g.fillStyle = C[i % 3]; g.fillRect(round(x + q * cos(a)), round(y + q * .2 * sin(a)), 2, 1); } else { const q = R0 + u * 26; g.globalAlpha = 1 - u; g.fillStyle = C[floor(u * 2.99)]; g.fillRect(round(x + q * cos(a0)), round(y + q * sin(a0)), 1, 1); g.globalAlpha = 1; } } }
  function borde() { const h = PZ.borde[4], y = round(F - 340 - (700 * U - c) * .9); if (y + h < 0) return; capa('borde', 0, y); if (y > 0) for (let x = 0; x < W; x += 640) { g.save(); g.beginPath(); g.rect(0, 0, W, y); g.clip(); g.translate(x, 2 * y); g.scale(1, -1); Arte.pon(g, 'borde', 0, y); g.restore(); } }
  function personajes(p) {
    const vuela = suave(lim(c / 60, 0, 1)), b = vuela * 2.2 * sin(t * .95), x = fx, y = F + b, q = agacha, u = t - e.croa, k = u > 0 && u < 1.6 ? 'acdca'[min(4, floor(u * 5))] : J && J.on ? 'd' : (t + 1.3) % 4.6 < .13 || (t + 2) % 11.3 < .12 ? 'b' : 'a';
    // cable del científico
    const ox = 57 - 23 * vuela, qx = x + ox + sx, qy = y + (1 - vuela) * 9 - vuela * 7 + sy + vuela * 1.8 * sin(t * .8 + 2); if (vuela > .3) { g.fillStyle = '#8b97c8'; for (let i = 0; i <= 14; i++) { const w = i / 14, X = x + 15 + (qx - 4 - x - 15) * w, Y = y - 14 + (qy - 13 - y + 14) * w + 7 * sin(w * PI) + sin(t * 1.1 + w * 5) * .8; if (i % 3 !== 2) g.fillRect(round(X), round(Y), 1, 1); } }
    const w = 42 + round(q * 4), h = 64 - round(q * 7), z = PZ['rana40' + k], i = Arte.L.rana; if (i) g.drawImage(i, z[1], z[2], 42, 64, round(x - w / 2), round(y - h), w, h);
    if (vuela > .5 || c > 0) for (const [j, [a, d]] of [[18, 37], [21, 36], [22, 40], [19, 41], [8, 36], [10, 39]].entries()) { const m = sin(t * (1.1 + j * .23) + j * 2); if (m > .5) { g.fillStyle = m > .88 ? '#ffffff' : ['#ffd98c', '#c9b6ff', '#cfe0ff'][j % 3]; g.fillRect(round(x - 21 + a), round(y - 64 + d), 1, 1); } }
    const cas = lim((p - 62) / 10, 0, 1); Arte.sabio(g, quien(), Arte.cuadro(e.modo, t), qx - 20, qy - 31); if (cas > 0) { burbuja(x - 1, y - 49, 18, cas); burbuja(qx + .5, qy - 21, 11, cas); }
  }
  const PC = ['#ffd98c', '#fff3c8', '#c9b6ff', '#8fa8f0', '#ff9d8a'];
  function estela(dt) {
    if (J && J.on && v > 60) { const n = v * dt * .09; for (let i = 0; i < n || (i === floor(n) && azar() < n % 1); i++) PT.push({ x: fx + azar(-15, 15), y: c + azar(-3, 6), u: 0, T: azar(.5, 1.3), w: azar(-9, 9), c: PC[floor(azar() * 5)], g: azar() < .22 }); if (azar() < v * dt * .035) lineas.push({ x: azar(0, W), y: -20, l: azar(8, 26), v: v * azar(1.5, 2.3) }); }
    for (const o of PT) { o.u += dt / o.T; const a = 1 - o.u, y = round(F - (o.y - c)); if (a <= 0 || y > H) { o.u = 2; continue; } g.globalAlpha = a > .6 ? 1 : a > .3 ? .6 : .3; g.fillStyle = o.c; const x = round(o.x + o.w * o.u); g.fillRect(x, y, 1, a > .7 ? 2 : 1); if (o.g && a > .4) { g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); } } g.globalAlpha = 1; PT = PT.filter(o => o.u < 1);
    g.fillStyle = '#cfe0ff'; for (const o of lineas) { o.y += o.v * dt; g.globalAlpha = .35; g.fillRect(round(o.x), round(o.y), 1, round(o.l)); } g.globalAlpha = 1; lineas = lineas.filter(o => o.y < H);
  }
  let limbo = 9999;
  function pinta(dt) {
    const p = c / U; cielo(p); if (p > 560) borde();
    const yc = F - 409 + c * .8; if (yc < H) { const x0 = lim((apa() ? 372 : 336) - fx, 0, max(0, 640 - W)); capa('cielo', -x0, yc); capa('sierra', -x0, F - 89 + c * .86); }
    objetos(p, false);
    if (c < 700) { const x0 = 320 - fx; capa('nubes', -x0 - 170 + t * 1.2, F - 52 - (38 * U - c) * 2.7); capa('tejados', -x0, F - 41 + c * .95); ciguenas(); }
    { const s = p < 100 ? suave(lim((p - 60) / 34, 0, 1)) * 72 : 72 * (1 - suave(lim((p - 118) / 74, 0, 1))); limbo = H; if (s > 1) { const y = H - s; limbo = y + 12; Arte.pon(g, 'tierra', lim(fx - 320, W - 640, 0), y); } }
    if (c < 700) { capa('azotea', fx - 320, F - 75 + c * 1.12); const y = F - 75 + c * 1.12 + 196; if (y < H) { g.fillStyle = '#1d1233'; g.fillRect(0, round(y), W, H); } }
    if (c < 400) capa('nubes', fx - 260 - t * 2.1, F + 2 - (26 * U - c) * 3.4); estela(dt); personajes(p);
  }
  const avion = () => (t * 7 + 40) % (W + 120) - 60;
  const apa = () => W > H * 1.15;
  function ciguenas() { const y = F - 40 - (13 * U - c) * .97; if (y < -30 || y > H + 30) return; for (const [i, d, h, s] of [[0, 0, 0, 0], [1, 34, 13, .4], [2, 30, -15, .9]]) { const u = ((t * 9 + 60 - d) % (W + 150)) - 50, a = (t * 1.1 + s) % 5, k = a < 2.4 ? [0, 1, 2, 3, 2, 1][floor(a * 5) % 6] : 1; Arte.tira(g, 'ciguena', k * 32, 0, 31, 18, u, y + h + (a < 2.4 ? 0 : (a - 2.4) * .8)); } }

  // letreros de cada hito: texto de verdad. Cada uno busca sitio junto a su objeto sin pisar a la rana, a otro objeto ni a otro letrero
  const cruza = (a, b, m = 5) => a.x < b.x + b.w + m && a.x + a.w + m > b.x && a.y < b.y + b.h + m && a.y + a.h + m > b.y;
  function sitios(o, q, bajo) {
    const { h, w, a } = o, dcha = innerWidth - 12 - w, X = x => lim(x, izq + 12, dcha); if (h.p === 85) return [[izq + 14, q.y - a - 4], [dcha, q.y - a - 4], [izq + 14, q.y + 7], [dcha, q.y + 7]]; if (h.p === 700) return [[izq + 16, arr + 14], [dcha, arr + 14], [izq + 16, bajo - a - 14]];
    const L = [], y0 = q.y + q.b + 5, y1 = q.y - q.b - a - 5; for (const y of [y0, y1]) L.push([X(q.x - w / 2), y], [X(q.x - 12), y], [X(q.x - w + 12), y]); L.push([q.x + q.a + 8, q.y - a / 2], [q.x - q.a - w - 8, q.y - a / 2]);
    if (q.b > 50 * E) { const y2 = min(bajo - a - 10, y0), y3 = max(arr + 10, y1); if (h.k === 'centro') L.push([izq + 14, y3], [dcha, y3]); for (const y of [y2, y3]) L.push([X(q.x - w / 2), y], [X(q.x - q.a), y], [X(q.x + q.a - w), y]); } return L.map(p => p[0] < izq + 8 || p[0] + w > innerWidth - 8 ? null : p);
  }
  function rotula() {
    const s = E, caj = (x, y, w, h) => ({ x: x * s, y: y * s, w: w * s, h: h * s }), bajo = min(aba, limbo * s), L = [], C = [], puestos = [caj(fx - 23, F - 68, 45, 70), c > 60 ? caj(fx + 22, F - 42, 28, 48) : caj(fx + 44, F - 32, 28, 44)];
    for (const o of R) {
      const h = o.h, z = BULTO[h.k] || (h.p === 40 ? [50, 12] : h.p === 307 ? [7, 7] : [2, 2]), y = (h.p === 85 ? F - (85 * U - c) : h.p === 40 ? F - 12 - (38 * U - c) * 2.7 : h.p === 700 ? F - 60 - (700 * U - c) * .9 : yM(h, h.f)) * s, x = (h.k === 'avion' ? avion() : fx + h.x * ap) * s, q = { o, x, y, a: z[0] * s, b: z[1] * s };
      if (y < arr || y > bajo || x < izq - 20 || x > innerWidth + 20) { if (o.v) { o.v = false; o.e.style.opacity = 0; } o.c = -1; o.t = 0; } else L.push(q); if (h.k && h.k !== 'avion' && y + q.b > arr && y - q.b < bajo) C.push({ o, x: x - q.a, y: y - q.b, w: q.a * 2, h: q.b * 2 });
    }
    const lejos = q => abs(q.o.h.p * U - c) + (q.o.h.k === 'avion') * 1e5; L.sort((a, b) => lejos(a) - lejos(b));
    for (const q of L) {
      const o = q.o, P = sitios(o, q, bajo), caja = p => ({ x: p[0], y: p[1], w: o.w, h: o.a }), mal = p => !p || p[1] < arr + 2 || p[1] + o.a > bajo - 2 || puestos.some(z => cruza(caja(p), z)), va = p => { o.e.style.transform = `translate(${round(p[0])}px,${round(p[1])}px)`; };
      let k = o.c ?? -1; if (quieto || k < 0) { let m = 1e9; k = -1; P.forEach((p, i) => { if (mal(p)) return; const n = i * .5 + C.filter(z => z.o !== o && cruza(caja(p), z, 0)).length * 5 - (i === o.c ? 7 : 0); if (n < m) { m = n; k = i; } }); }
      const p = P[k], bien = p && !mal(p); if (bien) puestos.push(caja(p));
      if (o.v && k !== o.c) { o.v = false; o.e.style.opacity = 0; o.t = t; } if (!bien) { if (o.v) { o.v = false; o.e.style.opacity = 0; } o.c = k; if (p) va(p); continue; }
      if (!o.v && o.t && t - o.t < .3 && !calma.matches) continue; o.t = 0; o.c = k; va(p); if (!o.v) { o.v = true; o.e.style.opacity = 1; }
    }
  }
  function mideRotulos() { for (const o of R) { o.w = o.e.offsetWidth; o.a = o.e.offsetHeight; } }

  function anda(ms) {
    if (!viva) return; reloj = requestAnimationFrame(anda); if (!J && ms - prev < 31) return; const dt = min(.05, (ms - prev) / 1000 || .016); prev = ms; t += dt; F += (Ft - F) * (1 - exp(-dt * 7)); if (abs(Ft - F) < .2) F = Ft; const c1 = c;
    if (J) { const u = (t - J.t0) / J.T; if (t < J.t0) agacha = suave(1 - (J.t0 - t) / .2); else if (u < 1) { J.on = true; const s = u ** 1.3; c = J.a + (J.b - J.a) * (1 - (1 - s) ** 2.7); agacha = -.8 * exp(-u * J.T * 3.2) + 1.8 * exp(-u * J.T * 16); } else { c = J.b; agacha = 0; const f = J.f; J = null; quieto = true; rotula(); f(); } e.alSubir?.(c / U); }
    v = max(0, (c - c1) / dt); const L = J && J.on ? min(26, v * .06) : 0; sy += (L - sy) * (1 - exp(-dt * 6)); pinta(dt); rotula();
  }
  const salta = p => new Promise(f => { const b = p * U; if (calma.matches || b === c) { c = b; e.alSubir?.(p); F = Ft; quieto = true; posa(); return f(); } quieto = false; J = { t0: t + .2, T: 1.15 + 2.05 * sqrt(abs(b - c) / 400), a: c, b, f, on: false }; });
  const corta = () => { if (J) { J.t0 = min(J.t0, t); J.T = min(J.T, max(.05, t - J.t0 + .25)); } };
  const ve = p => { J = null; c = p * U; v = 0; quieto = true; e.alSubir?.(p); posa(); };
  async function pon(canvas, rot) {
    cv = canvas; zR = rot; viva = true; await Promise.all([Arte.carga('espacio', 'cielo', 'sierra', 'tejados', 'azotea', 'rana', 'elenco'), document.fonts?.ready]); if (!viva || !mide()) return; Arte.carga('nubes', 'tierra', 'cosmos', 'viaje', 'borde'); ap = max(1, min(1.5, min(fx, W - fx) / 97));
    if (!R.length) for (const h of H_) if (h.n) { const el = crea('p', '', `<b>${h.n}</b> <span>${h.d}</span>`); zR.append(el); R.push({ h, e: el, v: false, op: 1 }); } mideRotulos(); cancelAnimationFrame(reloj); if (calma.matches) { posa(); await Arte.carga('nubes', 'tierra', 'cosmos', 'viaje', 'borde'); posa(); } else reloj = requestAnimationFrame(anda);
  }
  const para = () => { viva = false; cancelAnimationFrame(reloj); J = null; };
  addEventListener('resize', () => { if (!viva || !mide()) return; ap = max(1, min(1.5, min(fx, W - fx) / 97)); mideRotulos(); posa(); });
  const tras = p => [...H_].reverse().find(h => h.a && h.p <= p), sigue = p => H_.find(h => h.a && h.p > p);
  return { pon, para, salta, corta, ve, marco, altura, tras, sigue, E: e, HITOS: H_, toca: ev => { const x = ev.clientX / E, y = ev.clientY / E; if (abs(x - fx) < 26 && y > F - 70 && y < F + 6) { e.croa = t; return true; } return false; }, get p() { return c / U; }, get salta_() { return !!J; } };
})();
