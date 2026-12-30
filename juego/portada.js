// La portada: Salamanca al anochecer, pintada por capas y viva (estrellas que titilan, fugaces, un cometa, ventanas, agua, luciérnagas).
const Portada = (() => {
  let cv, g, W = 0, H = 0, E = 1, ag = 0, x0 = 0, gr = 0, apa = true, viva = false, reloj = 0, prev = 0, t0 = 0, capa = {}, S = [], fug = null, prox = 2.2, luc = [], ola = [], ven = [], croa = -9, eco = -9, pide = false, notas = [], nota = 0, P = {};
  const FOCO = 372, hoja = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const k = c.getContext('2d'); k.imageSmoothingEnabled = false; f(k); return c; };
  const ancho = (k, n, y) => { Arte.pon(k, n, -x0, y); if (W + x0 > 640) { k.save(); k.translate(1280 - x0, 0); k.scale(-1, 1); Arte.pon(k, n, 0, y); k.restore(); } };       // más allá del borde, la capa sigue en espejo
  function mide() {
    const iw = cv.parentElement.clientWidth, ih = cv.parentElement.clientHeight, d = devicePixelRatio || 1; if (!iw || !ih) return false; apa = iw > ih * 1.12; const q = apa ? max(ih / 292, iw / 860) : min(iw / 245, ih / 420), f = floor(q * d + .02) / d; E = apa ? max(f, iw / 860, 1) : (f >= 1.3 ? f : max(q, 1));
    W = ceil(iw / E); H = ceil(ih / E); cv.width = W; cv.height = H; cv.style.width = W * E + 'px'; cv.style.height = H * E + 'px'; g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
    const L = $('letrero'), M = $('miSabio'); L.className = apa ? 'poste' : ih < 780 ? 'dos' : 'lista'; let yS, xS;
    if (apa) { const w = lim(round(138 * E), 300, 400), n = 5, s = max(ih < 420 ? 6 : 8, round(3 * E)), h = min(lim(round(26 * E), 56, 78), floor((ih - 12 * E - 62 - (n - 1) * s) / n)); L.style.cssText = `width:${w}px;gap:${s}px;--alto:${h}px;right:${max(14, round(iw * .022))}px;bottom:${round(12 * E)}px`; yS = (ih - 12 * E - n * h - (n - 1) * s) / E; xS = (iw - max(14, iw * .022) - w) / E; ag = round(min(H - 60, H * .80)); }
    else { const h = 56, n = L.className === 'dos' ? 3 : 5, s = 8, a = n * h + (n - 1) * s; L.style.cssText = `gap:${s}px;--alto:${h}px;left:16px;right:16px;bottom:16px`; yS = (ih - a - 16) / E; xS = 16 / E; ag = round(yS - 30); }
    x0 = round(lim(FOCO + (apa ? 0 : 6) - W / 2, 0, max(0, 640 - W))); gr = ag + 34; P = { yS, xS, w: L.offsetWidth / E, alto: L.offsetHeight / E };
    P.rot = apa ? [min(334 - x0, W - 257), round(lim((ag - 230) / 2, 2, 60))] : [round((W - 251) / 2), round(lim((ag - 262) / 2, 5, 46))]; if (apa && yS < P.rot[1] + 74) P.rot[0] = max(4, min(P.rot[0], round(xS - 254))); P.gal = apa ? [434 - x0, ag - 150] : [W - 76, lim(ag - 196, 78, 999)];
    P.roca = apa ? [round(W * .15), gr - 8] : [-2, gr - 14]; P.rana = apa ? [P.roca[0] + 20, P.roca[1] - 84] : [20, round(yS) - 96]; P.sab = apa ? [round(xS - 54), gr - 10] : [W - 70, round(yS) - 31];
    // el rótulo del personaje no se mete bajo el cartel ni se sale, y el gramófono queda entre la calavera y el rótulo más largo
    const borde = apa ? P.xS - 5 / E : W - 6 / E, medio = P.sab[0] + 20.5, largo = 136 / E, izq = min(medio - largo / 2, borde - largo); P.gra = [round(apa ? lim(P.sab[0] - 46, P.rana[0] + 64, max(P.rana[0] + 64, izq - 35)) : (P.rana[0] + 58 + P.sab[0]) / 2 - 17), P.sab[1] - 3];
    { const a = max(44, round(42 * E)); $('gramola').style.cssText = `left:${round((P.gra[0] + 17) * E - a / 2)}px;top:${round((P.gra[1] - 8) * E)}px;width:${a}px;height:${max(44, round(44 * E))}px`; }
    P.maq = typeof Instala === 'undefined' ? null : Instala.pon(P, E);                     // la maquinita solo sale donde el juego se puede instalar
    { const F = $('fugaces'), [x, y] = P.rot; const a = round((y + 71) * E); F.style.cssText = `top:${a}px;right:${max(10, round(iw - (a + 44 > yS * E ? min(x + 247, xS - 5 / E) : x + 247) * E))}px`; }      // lo que se ha ganado, al pie del rótulo
    if (typeof Mudanza !== 'undefined') Mudanza.pon(P, E);
    M.style.cssText = `left:${round((P.sab[0] - 4) * E)}px;top:${round((P.sab[1] - 2) * E)}px;width:${round(49 * E)}px;height:${round(34 * E)}px;--tope:${floor((borde - medio) * E)}px`;
    capa.cielo = hoja(W, H, k => { k.fillStyle = '#0a1030'; k.fillRect(0, ag, W, H); for (let y = ag - 400; y > 0; y -= 320) for (let x = 0; x < W; x += 640) Arte.pon(k, 'espacio', x, y - 320); ancho(k, 'cielo', ag - 400); Arte.pon(k, 'galaxia', ...P.gal); });
    capa.ciudad = hoja(W, H, k => { ancho(k, 'sierra', ag - 126); ancho(k, 'ciudad', ag - 190); });
    capa.agua = hoja(W + 16, 46, k => { const v = x0; x0 -= 8; if (x0 < 0) { k.save(); k.translate(-x0, 0); k.scale(-1, 1); Arte.pon(k, 'reflejo', 0, 0); k.restore(); } W += 16; ancho(k, 'reflejo', 0); W -= 16; x0 = v; });
    capa.orilla = hoja(W, H, k => { if (apa) Arte.pon(k, 'pinos', W - 168, gr - 214); Arte.pon(k, 'pino', W - (apa ? 92 : 50), H - 330 - (apa ? 0 : max(0, H - gr - 60))); for (let x = -x0; x < W; x += 640) Arte.pon(k, 'suelo', x, gr); if (H > gr + 150) { k.fillStyle = '#090817'; k.fillRect(0, gr + 150, W, H); } Arte.pon(k, 'penasco', ...P.roca); poste(k); });
    const r = dado(11); S = rango(round(W * min(ag, 400) / 1500) + 18, () => ({ x: floor(r() * W), y: floor(r() ** 1.3 * (ag - 110)), f: r() * 9, v: .5 + r() * 1.3, c: ['#ffffff', '#cfe0ff', '#ffe6b0', '#ffc9b0', '#b8b4ff'][floor(r() * 5)], g: r() < .3 }));
    luc = rango(apa ? 11 : 7, () => ({ x: r() * W, y: gr - 26 + r() * 52, a: r() * TAU, f: r() * 9, v: .5 + r() * .6 })); ola = rango(round(W * .30), () => ({ x: floor(r() * W), y: floor(r() ** 1.3 * 36), l: 2 + floor(r() * 9), f: r() * 9, v: .5 + r(), q: r() })); ven = VENTANAS.filter(v => v[1] > 20).map(v => ({ v, f: r() * 40, k: r() })).filter(v => v.k < .55); return true;
  }
  function poste(k) {
    const pinta = (x, y0, y1, a) => { const r = dado(floor(x)); for (let y = floor(y0); y < y1; y++) { const c = ['#54283a', '#6b3634', '#5f3032'][floor(r() * 3)]; k.fillStyle = c; k.fillRect(x, y, a, 1); k.fillStyle = '#c4735a'; if (r() < .8) k.fillRect(x, y, 1, 1); k.fillStyle = '#2a1426'; k.fillRect(x + a - 2, y, 2, 1); } k.fillStyle = '#ffb58a'; k.fillRect(x, floor(y0), a - 2, 1); };
    if (apa) pinta(round(P.xS + P.w * .5) - 4, P.yS - 9, H, 8); else if ($('letrero').className === 'lista') for (const u of [.13, .84]) pinta(round(P.xS + P.w * u), P.yS - 6, H, 6);
  }
  const LETRAS = ['.##', '#..', '#..', '.##', '', '#.#', '##.', '#..', '#..', '', '.#.', '#.#', '#.#', '.#.', '', '.##', '#.#', '#.#', '.##'];
  function globo(x, y) {                                                          // «croa», en casillas
    const w = 37, h = 17; g.fillStyle = '#1a0f33'; g.fillRect(x + 1, y, w - 2, h); g.fillRect(x, y + 1, w, h - 2); g.fillStyle = '#fff6e2'; g.fillRect(x + 1, y + 1, w - 2, h - 2); g.fillStyle = '#1a0f33'; g.fillRect(x + 5, y + h, 6, 1); g.fillRect(x + 4, y + h + 1, 5, 1); g.fillRect(x + 3, y + h + 2, 3, 1); g.fillStyle = '#fff6e2'; g.fillRect(x + 6, y + h - 1, 4, 1); g.fillRect(x + 5, y + h, 4, 1); g.fillRect(x + 4, y + h + 1, 2, 1);
    g.fillStyle = '#2a1b4e'; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const f = LETRAS[i * 5 + j]; for (let q = 0; q < 3; q++) if (f[q] === '#') g.fillRect(x + 4 + i * 8 + q * 2, y + 5 + j * 2, 2, 2); }
  }
  // el gramófono: con música, la bocina respira y suelta notas; sin ella, un bocadillo con la nota tachada
  const NOTAS = [['...#..', '...##.', '...###', '...#.#', '...#..', '.###..', '####..', '###...'], ['..#######', '..#######', '..#.....#', '..#.....#', '..#.....#', '.##....##', '###...###', '##....##.'], ['..#..', '..##.', '..#.#', '..#..', '.##..', '###..', '##...'], ['#...#', '##.##', '.###.', '##.##', '#...#']], TINTA = ['#ffd98c', '#c9b6ff', '#8fd8ff', '#ffa9a0'];
  const casillas = (F, x, y, c) => { g.fillStyle = c; F.forEach((f, j) => { for (let i = 0; i < f.length; i++) if (f[i] === '#') g.fillRect(x + i, y + j, 1, 1); }); };
  function gramola(t) {
    const [x, y] = P.gra, si = Sonido.suena, m = sin(t * 1.9) + sin(t * 3.1 + 1); Arte.pon(g, 'gramola' + (!si ? 0 : m > .7 ? 3 : m > -.6 ? 2 : 1), x, y);
    if (si && t > nota) { nota = t + azar(.75, 1.7); notas.push({ t, k: +(azar() < .4), c: TINTA[floor(azar() * 4)], f: azar() * TAU, d: azar(.6, 1.5) }); } notas = notas.filter(n => t >= n.t && t - n.t < 3.4);
    for (const n of notas) { const u = (t - n.t) / 3.4, a = round(x + 1 - 11 * n.d * u + sin(u * 6 + n.f) * 3), b = round(y - 3 - 38 * u ** .9); g.globalAlpha = u < .72 ? 1 : u < .88 ? .6 : .3; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) casillas(NOTAS[n.k], a + i, b + j, '#1a0f33'); casillas(NOTAS[n.k], a, b, n.c); } g.globalAlpha = 1;
    if (!si) { const a = x - 11, b = y - 9; g.fillStyle = '#1a0f33'; g.fillRect(a + 1, b, 19, 13); g.fillRect(a, b + 1, 21, 11); g.fillRect(a + 13, b + 13, 5, 1); g.fillRect(a + 15, b + 14, 3, 1); g.fillStyle = '#fff6e2'; g.fillRect(a + 1, b + 1, 19, 11); g.fillRect(a + 14, b + 12, 3, 1); g.fillRect(a + 16, b + 13, 1, 1); casillas(NOTAS[2], a + 4, b + 3, '#2a1b4e'); casillas(NOTAS[3], a + 12, b + 4, '#d8453a'); }
  }
  const boca = (t, c) => { const u = t - c; return u < 0 ? 0 : u < .10 ? 1 : u < .62 ? 2 : u < .74 ? 1 : u < .9 ? 0 : u < 1.0 ? 1 : u < 1.5 ? 2 : u < 1.62 ? 1 : 0; };
  const gesto = (t, c, s) => { const b = boca(t, c); return b ? 'acd'[b] : (t + s) % 4.6 < .13 || (t + s) % 11.3 < .12 ? 'b' : 'a'; };
  function pinta(t) {
    g.drawImage(capa.cielo, 0, 0);
    for (const s of S) { const a = .5 + .5 * sin(t * s.v * 2 + s.f); if (a < .25) continue; g.globalAlpha = a > .8 ? 1 : a > .5 ? .7 : .4; g.fillStyle = s.c; g.fillRect(s.x, s.y, 1, 1); if (s.g && a > .72) { g.globalAlpha = a > .93 ? .85 : .4; g.fillRect(s.x - 1, s.y, 3, 1); g.fillRect(s.x, s.y - 1, 1, 3); if (a > .97) { g.globalAlpha = .35; g.fillRect(s.x - 2, s.y, 5, 1); g.fillRect(s.x, s.y - 2, 1, 5); } } } g.globalAlpha = 1;
    { const T = 95, u = (t + 62) % T, x = W + 30 - u * (W + 220) / T, y = 6 + u * (ag - 150) / T; Arte.pon(g, 'cometa', x, y - 40); }
    if (!fug && t > prox) { Sonido.toca('fugaz', { vol: .8 }); const d = azar() < .5 ? 1 : -1; fug = { t, x: azar(W * .1, W * .9), y: azar(4, max(20, ag * .42)), d, l: azar(12, 30), v: azar(120, 210), T: azar(.45, .85) }; }
    if (fug) { const u = (t - fug.t) / fug.T; if (u > 1) { fug = null; prox = t + azar(3.5, 8.5); } else { const b = u < .7 ? 1 : (1 - u) / .3, q = (t - fug.t) * fug.v, n = floor(min(q, fug.l) * b); for (let i = 0; i < n; i++) { const a = 1 - i / fug.l; g.globalAlpha = a > .7 ? 1 : a > .4 ? .6 : .3; g.fillStyle = i < 2 ? '#ffffff' : i < 9 ? '#d8e8ff' : '#8fa8f0'; g.fillRect(round(fug.x + fug.d * (q - i)), round(fug.y + (q - i) * .42), i < 2 ? 2 : 1, 1); } g.globalAlpha = 1; } }
    g.drawImage(capa.ciudad, 0, 0);
    for (const o of ven) { const [x, y, w, h] = o.v, X = x - x0; if (X < -9 || X > W) continue; const u = (t + o.f) % 40, m = sin(t * 1.7 + o.f) + sin(t * 2.9 + o.f * 3); if (o.k < .16 && u < 13) { g.fillStyle = '#1f1238'; g.fillRect(X, ag - 190 + y, w, h); } else if (m > 1.25) { g.fillStyle = 'rgba(255,248,214,.38)'; g.fillRect(X, ag - 190 + y, w, h); } else if (m < -1.3) { g.fillStyle = 'rgba(150,60,60,.32)'; g.fillRect(X, ag - 190 + y, w, h); } }
    for (const [x, y] of FAROLAS) { const X = x - x0, Y = ag - 190 + y; if (X < -9 || X > W + 9) continue; const m = .5 + .5 * sin(t * 1.3 + x) * sin(t * .77 + x * 2); g.fillStyle = `rgba(255,214,140,${m > .6 ? .22 : .15})`; g.fillRect(X - 3, Y - 2, 7, 5); g.fillRect(X - 2, Y - 3, 5, 7); g.fillStyle = 'rgba(255,214,140,.1)'; g.fillRect(X - 5, Y - 3, 11, 7); g.fillRect(X - 3, Y - 5, 7, 11); }
    for (let k = 0; k < 46 && ag + k < H; k++) { const d = 8 - round(sin(t * .9 + k * .55) * (.7 + k * .03) + sin(t * .37 + k * .21) * (.6 + k * .05)); g.drawImage(capa.agua, d, k, W, 1, 0, ag + k, W, 1); }
    for (const o of ola) { const u = (t * o.v * .5 + o.f) % 3; if (u > 1.4) continue; const a = sin(u / 1.4 * PI), l = max(1, round(o.l * a)), c = abs(o.x + x0 - 438) < 72 * (1 + o.y / 60) && o.q < .62; g.fillStyle = c ? ['#ffd58c', '#ffab6e', '#e8826e'][floor(o.q * 4.8)] : ['#3d5aa8', '#6f8ce0', '#4a68c0', '#2c4080'][floor(o.q * 3.99)]; g.fillRect(o.x - (l >> 1), ag + o.y, l, 1); }
    const jx = W - (apa ? 96 : 62), jy = gr - 48; for (let k = 0; k < 78; k += 2) Arte.tira(g, 'juncos', 0, k, 54, 2, jx + round(sin(t * .8 + k * .02) * 2.4 * (1 - k / 78) ** 2), jy + k);
    g.drawImage(capa.orilla, 0, 0);
    const a = gesto(t, croa, 1.3); Arte.pon(g, 'rana62' + a, ...P.rana);
    for (const [i, [u, v]] of [[28, 57], [33, 56], [35, 62], [30, 64], [13, 56], [16, 60], [14, 62]].entries()) { const m = sin(t * (1.1 + i * .23) + i * 2); if (m > .55) { const x = P.rana[0] + u, y = P.rana[1] + v; g.fillStyle = m > .9 ? '#ffffff' : ['#ffd98c', '#c9b6ff', '#cfe0ff'][i % 3]; g.fillRect(x, y, 1, 1); if (m > .93) { g.globalAlpha = .55; g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); g.globalAlpha = 1; } } }
    gramola(t); if (P.maq) Instala.pinta(g, P.maq, t); Arte.sabio(g, G.sab, Arte.cuadro(P.sobre ? 'numero' : '', t), ...P.sab);
    Arte.pon(g, 'encina', apa ? -6 : -62, apa ? min(-52, H - 400) : -52);
    for (const o of luc) { o.a += (azar() - .5) * .5; o.x += cos(o.a) * .22; o.y += sin(o.a) * .12; if (o.x < -4) o.x = W + 3; if (o.x > W + 4) o.x = -3; o.y = lim(o.y, gr - 34, min(H - 3, gr + 34)); if (o.y === gr - 34 || o.y === min(H - 3, gr + 34)) o.a = -o.a; const m = sin(t * o.v * 1.6 + o.f); if (m < .1) continue; const x = round(o.x), y = round(o.y); g.fillStyle = `rgba(214,255,140,${m > .7 ? .22 : .1})`; g.fillRect(x - 2, y - 1, 6, 4); g.fillRect(x - 1, y - 2, 4, 6); g.fillStyle = m > .5 ? '#f4ffb8' : '#a8d86a'; g.fillRect(x, y, 2, 2); }
    Arte.pon(g, 'rotulo', ...P.rot); const b = gesto(t, eco, 0); if (b !== 'a') Arte.pon(g, 'rana26' + b, P.rot[0] + 199, P.rot[1] + 4);
    if (typeof Mudanza === 'undefined' && t - croa < 1.9 && t > croa) { const u = t - croa; globo(P.rana[0] + 40, P.rana[1] - 14 - (u < .12 ? 0 : 2)); }
  }
  function anda(ms) {
    if (!viva) return; reloj = requestAnimationFrame(anda); if (ms - prev < 31) return; prev = ms; const t = t0 += 1 / 30; if (t > croa + 13 + 6 * sin(t) || pide) { Sonido.toca('croa', { vol: pide ? 1 : .5 }); croa = t; eco = t + 1.0; pide = false; } pinta(t);
  }
  async function entra() {
    cv ??= $('cuadro'); viva = true; await Arte.carga('cielo', 'sierra', 'ciudad', 'reflejo', 'orilla', 'suelo', 'rana', 'elenco', 'gramola', 'rotulo', 'espacio', 'cosmos'); if (!viva) return; if (!mide()) return; Pincel.todo($('letrero')); $('portada').classList.add('lista-ya'); t0 = max(t0, 0); croa = max(croa, -9) < 0 ? 1.6 - 14 + 14 : croa; if (calma.matches) { pinta(4); return; } cancelAnimationFrame(reloj); reloj = requestAnimationFrame(anda);
  }
  const sale = () => { viva = false; cancelAnimationFrame(reloj); };
  const toca = e => { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / E, y = (e.clientY - r.top) / E, [a, b] = P.rana; if (x > a && x < a + 64 && y > b && y < b + 98 || x > P.rot[0] + 195 && x < P.rot[0] + 230 && y > P.rot[1] && y < P.rot[1] + 50) { pide = true; if (calma.matches) { Sonido.toca('croa'); pinta(4); } } };
  addEventListener('resize', () => { if (viva && mide() && calma.matches) pinta(4); }); Sonido.alCambiar = () => { if (viva && calma.matches && capa.cielo) pinta(4); };
  return { entra, sale, toca, sobre: v => { P.sobre = v; }, recoloca() { if (viva && capa.cielo && mide() && calma.matches) pinta(4); } };
})();
