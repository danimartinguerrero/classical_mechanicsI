// El Puente Romano al alba, con el toro de piedra del Lazarillo de juez: el decorado del duelo y el combate.
// Cada respuesta es un golpe y cada rareza, una estrella. Lo que dicen los dos choca en el aire, y quien pierde acaba en el Tormes.
const Puente = (() => {
  const C = 240, PIE = 21, AN = 480, AGUA = 59, SOL = 62;                      // el centro del puente en los dibujos, la fila donde se pisa, lo que baja hasta el agua y por dónde sale el sol
  let cv = null, g, W = 0, H = 0, z = 3, id = 0, prev = 0, t = 0, pie = 0, meta = 0, capa = {}, S = [], N = [], R = [], P = null, temblor = 0, luz = null, toro = 0, gloria = 0, zum = 0, serie = 0; const F = { A: null, B: null };
  const ESTRELLA = [
    { pre: .10, d: .46, alto: 20, r: 2.6, C: ['#ffe0c8', '#ff8a68', '#e0402c', '#8a1a24'] },
    { pre: .16, d: .58, alto: 13, r: 6, C: ['#fff0c0', '#ffbe5c', '#f27a2e', '#a83a1c'] },
    { pre: .18, d: .42, alto: 4, r: 3.4, C: ['#ffffff', '#c8eeff', '#62b8ff', '#2b5fd0'] },
    { pre: .30, d: .50, alto: 7, r: 5, C: ['#ffffff', '#ead0ff', '#b878ff', '#6a34c0'] },
    { pre: .74, d: .40, alto: 6, r: 6, C: ['#ffffff', '#fff3c0', '#ffce4a', '#f08a2c'] },
  ], FUERZA = [38, 62, 70, 96, 165], TIEMBLA = [0, 1.4, 1.8, 3, 7], PARA = [0, .03, .05, .07, .17], CHISPAS = [9, 18, 20, 30, 60];
  const hash = (a, b = 0) => Efecto.U.hash(a, b), X_ = f => W / 2 + f.x, Y_ = f => pie + f.y;

  // ---- las medidas y las capas
  function mide() {
    const w = cv.parentElement.clientWidth || innerWidth, h = innerHeight, d = devicePixelRatio || 1; if (!w || !h) return false; const q = w < h * 1.05 ? w / (w < 600 ? 128 : 210) : min(h / 190, w / 230); z = max(1.5, floor(q * d + .02) / d); W = ceil(w / z); H = ceil(h / z); cv.width = W; cv.height = H; cv.style.width = W * z + 'px'; cv.style.height = H * z + 'px'; g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
    // el río, con el puente reflejado boca abajo; luego se mece por filas
    const c = capa.agua = document.createElement('canvas'); c.width = W + 24; c.height = 300; const k = c.getContext('2d'), r = dado(5), x0 = C - W / 2 - 12; k.fillStyle = '#131f52'; k.fillRect(0, 0, W + 24, 300); ancho(k, 'tormes', x0, 0, W + 24); for (let i = 0; i < W * 9; i++) { k.fillStyle = ['#17255c', '#1c2f6c', '#101a48', '#243c7c'][floor(r() * 4)]; k.fillRect(floor(r() * W), 100 + floor(r() * 200), 3 + floor(r() * 16), 1); }
    k.save(); k.globalAlpha = .62; k.beginPath(); k.rect(0, AGUA - 8, W + 24, 300); k.clip(); k.translate(0, 2 * (AGUA - 8)); k.scale(1, -1); ancho(k, 'puente', x0, -PIE - 8, W + 24); k.restore(); k.fillStyle = 'rgba(16,24,76,.34)'; k.fillRect(0, AGUA - 8, W + 24, 300);
    S = rango(26, i => ({ x: hash(i, 1) * W, y: hash(i, 2) ** 1.6 * 110, f: hash(i, 3) * 9, v: .6 + hash(i, 4) })); R = rango(round(W * .5), i => ({ x: hash(i, 5) * W, y: hash(i, 6), l: 2 + floor(hash(i, 7) * 9), f: hash(i, 8) * 9, v: .5 + hash(i, 9), q: hash(i, 10) })); return true;
  }
  // una capa de 480 casillas; si la pantalla es más ancha, sigue en espejo
  function ancho(k, n, x0, y, w) { Arte.pon(k, n, -x0, y); if (x0 < 0) Arte.pon(k, n, -x0 - AN, y, true); if (w + x0 > AN) Arte.pon(k, n, AN - x0, y, true); }
  const marco = (p, ya) => { meta = round(p / z); if (ya || calma.matches || !pie) pie = meta; if (calma.matches) quieta(); };

  // ---- los dos: dónde están, qué hacen y qué les acaba de pasar. x se cuenta desde el toro
  const sitio = () => W < 200 ? 41 : 56, pone = (l, sab, dentro) => { const s = l === 'A' ? -1 : 1; F[l] = sab ? { l, sab, s, x: dentro ? s * sitio() : s * (W / 2 + 30), v: 0, y: 0, w: 0, modo: '', hasta: 0, blanco: 0, anda: !dentro, ini: hash(SABIOS[sab].i, 3) * 6 } : null; };
  function quienes(A, B, dentro = true) { serie++; P = null; N = []; gloria = 0; luz = null; temblor = zum = 0; cv && (cv.style.transform = ''); pone('A', A, dentro); pone('B', B, dentro); if (calma.matches) quieta(); }
  const gesto = (f, m, d) => { f.modo = m; f.hasta = t + d; };
  function mueve(f, dt) {
    if (f.cae) return; const casa = f.s * sitio() + (P ? P.ventaja * 6 : 0);
    if (f.anda) { const d = casa - f.x; f.x += sign(d) * min(abs(d), 62 * dt); if (abs(casa - f.x) < .5) f.anda = false; return; }
    f.v += ((casa - f.x) * 60 - f.v * 9) * dt; f.x += f.v * dt; if (f.y < 0 || f.w < 0) { f.w += 420 * dt; f.y += f.w * dt; if (f.y > 0) { f.y = 0; f.w = 0; polvo(X_(f), pie + 1, 7); } }
  }
  const tmp = document.createElement('canvas'), tq = tmp.getContext('2d'); tmp.width = tmp.height = 41;
  function pintaSabio(f) {
    if (f.dentro) return; const m = f.hasta > t ? f.modo : f.fijo || '', c = f.anda ? floor(t * 8) % 2 : Arte.cuadro(m, m === 'numero' ? t - f.t0 + .01 : t, m ? 0 : f.ini), x = round(X_(f)), y = round(Y_(f)) - 30 - (f.anda ? floor(t * 8) % 2 : 0); if (!f.cae) { g.fillStyle = 'rgba(18,10,44,.42)'; const a = round(max(4, 10 + f.y * .12)); g.fillRect(x - a, pie, a * 2, 2); g.fillRect(x - a + 3, pie + 2, a * 2 - 6, 1); }
    if (!f.giro && !(f.blanco > t)) return Arte.sabio(g, f.sab, c, x - 20, y); tq.clearRect(0, 0, 41, 41); Arte.sabio(tq, f.sab, f.cae ? 11 : c, 0, 5); if (f.blanco > t) { tq.globalCompositeOperation = 'source-in'; tq.fillStyle = '#ffffff'; tq.fillRect(0, 0, 41, 41); tq.globalCompositeOperation = 'source-over'; } g.save(); g.translate(x + .5, y + 15.5); g.rotate((f.giro || 0) * PI / 2); g.drawImage(tmp, -20.5, -20.5); g.restore();
  }

  // ---- partículas: N = [{ x, y, u, v, t, d: cuánto duran, C: colores de nueva a vieja, g: cuánto caen, l: lado }]
  const mota = (x, y, u, v, d, C_, q = 120, l = 1) => { if (N.length < 900) N.push({ x, y, u, v, t: 0, d, C: C_, g: q, l }); };
  const estalla = (x, y, n, C_, v = 80, q = 120) => { for (let i = 0; i < n; i++) { const a = azar(0, TAU), w = v * azar(.2, 1.1); mota(x, y, cos(a) * w, sin(a) * w - v * .2, azar(.25, .75), C_, q, i % 4 ? 1 : 2); } }, polvo = (x, y, n) => { for (let i = 0; i < n; i++) mota(x + azar(-8, 8), y, azar(-26, 26), azar(-16, -4), azar(.2, .5), ['#e2b89c', '#b08c98', '#836891'], 40); };
  function motas(dt) { for (const m of N) { m.t += dt; m.v += m.g * dt; m.x += m.u * dt; m.y += m.v * dt; if (m.t < m.d) { g.fillStyle = m.C[min(m.C.length - 1, floor(m.t / m.d * m.C.length))]; g.fillRect(round(m.x), round(m.y), m.l, m.l); } } N = N.filter(m => m.t < m.d); }

  // ---- los golpes. o = { de: 'A' o 'B', k: rareza, t0, choca: se encuentra con otro igual a medio camino }
  const otro = l => l === 'A' ? 'B' : 'A', mano = f => [X_(f) - f.s * 12, Y_(f) - 17], pecho = f => [X_(f) - f.s * 4, Y_(f) - 14];
  function dondeva(o, a) { const e = ESTRELLA[o.k], f = F[o.de], q = F[otro(o.de)], p0 = o.p0 ??= o.k === 4 ? [X_(f) - f.s * 4, Y_(f) - 46] : mano(f), p1 = o.choca ? [W / 2 + f.s * 4, pie - 38] : pecho(q), u = lim((a - e.pre) / o.d, 0, 1), v = o.k === 4 ? u * u : u; return [mez(p0[0], p1[0], v), mez(p0[1], p1[1], v) - e.alto * 4 * u * (1 - u) * (o.choca ? .5 : 1), u]; }
  function golpe(U, o, T) {
    const e = ESTRELLA[o.k], [c0, c1, c2, c3] = e.C, f = F[o.de], a = T - o.t0; if (a < 0) return; if (!o.sale) { o.sale = true; o.d = e.d * (o.choca ? .62 : 1); f.t0 = t; gesto(f, 'numero', e.pre + .42); f.v -= f.s * 34; P.lanza(o); }
    if (a < e.pre) {                                                           // se carga
      const u = a / e.pre, [x, y] = o.k === 4 ? [X_(f) - f.s * 4, Y_(f) - 46] : mano(f);
      if (o.k === 4) {                                                         // dos estrellas de neutrones que se buscan, cada vez más deprisa
        const r = 19 * (1 - u) ** .55, w = 5 * TAU * u ** 2.4 + 1; U.luz(c2, x, y, 12 + 22 * u, .5 * u + .2); for (let i = 26; i >= 0; i--) { const v = max(0, u - i * .012), b = 5 * TAU * v ** 2.4 + 1, q = 19 * (1 - v) ** .55; for (const s of [0, PI]) U.F(i < 2 ? c0 : i < 10 ? (s ? '#9fe0ff' : c1) : i < 18 ? (s ? '#5a9ce0' : c2) : c3, x + cos(b + s) * q, y + sin(b + s) * q * .62, i < 10 ? 2 : 1, i < 10 ? 2 : 1); } for (const s of [0, PI]) U.bola(s ? '#cfeeff' : '#fff3c0', x + cos(w + s) * r, y + sin(w + s) * r * .62, 3.2); for (let i = 0; i < 3; i++) U.aro(al(c2, .5 * u), x, y, 30 * ((u * 3 + i / 3) % 1), 19 * ((u * 3 + i / 3) % 1)); return;
      }
      U.luz(c2, x, y, e.r * (1 + 2.6 * u), .5); for (let i = 0; i < 7; i++) { const w = i / 7 * TAU + a * 9, q = (e.r + 13) * (1 - u) + e.r; U.F(i % 2 ? c1 : c2, x + cos(w) * q, y + sin(w) * q); } U.bola(c1, x, y, e.r * u); return;
    }
    const [x, y, u] = dondeva(o, a), [x1, y1] = dondeva(o, a - .03), w = atan2(y - y1, x - x1); if (o.k === 4 && !o.fund) { o.fund = true; luz = { c: '#fff3c0', a: .5, v: 5 }; estalla(x, y, 26, e.C, 90, 20); Sonido.toca('funde'); }
    if (u >= 1) { o.fin = true; return o.choca ? encuentro(o) : impacto(o); }
    // vuela, cada una a su manera
    if (o.k === 0) { mota(x, y, azar(-14, 14), azar(-14, 6), .34, [c1, c2, c3], 30); U.luz(c2, x, y, 7, .5); U.bola(c2, x, y, 2.6); U.F(c0, x - 1, y - 1, 2, 2); }
    if (o.k === 1) { for (let i = 0; i < 2; i++) mota(x + azar(-4, 4), y + azar(-4, 4), azar(-16, 16), azar(-20, 0), .5, [c1, c2, c3, '#5a2030'], -30, i + 1); const r = 6 + .7 * sin(T * 22); U.luz(c2, x, y, 19, .5); U.esfera(['#8a2a1c', c3, c2, c1, c0], x, y, r, (p, q, k) => U.nube(p * 3 + T * 5, q * 3) > .74 ? c1 : 0); }
    if (o.k === 2) { const on = floor(T * 26) % 2, b = T * 17; for (const s of [0, PI]) { U.L(al(c2, on ? .75 : .35), x, y, x + cos(b + s) * 21, y + sin(b + s) * 21, on ? 2 : 1); U.L(al(c0, on ? .9 : .4), x, y, x + cos(b + s) * 13, y + sin(b + s) * 13); } U.luz(c2, x, y, on ? 15 : 9, .55); for (let i = 1; i < 6; i++) { const [p, q] = dondeva(o, a - i * .035); U.aro(al(c2, .5 - i * .08), p, q, 2 + i * 2.1, 2 + i * 2.1); } U.bola(c1, x, y, 3.4); U.bola(c0, x, y, 2); }
    if (o.k === 3) { U.luz(c2, x, y, 20, .55); const b = T * 5 * -f.s; for (const [p, q] of [[17, 6], [12, 9], [8, 11]]) for (let i = 0; i < 30; i++) { const h = i / 30 * TAU, m = cos(h) * p, n = sin(h) * q; if ((i + floor(T * 30)) % 5 > 1) U.F(i % 3 ? c2 : c1, x + m * cos(b) - n * sin(b), y + m * sin(b) + n * cos(b)); } if (floor(T * 24) % 2) { const h = hash(floor(T * 24), 1) * TAU; U.rayo(x, y, x + cos(h) * 24, y + abs(sin(h)) * 26, { c: c2, a: .9 }); } U.esfera([c3, '#8a4ae0', c2, c1, c0], x, y, 5); }
    if (o.k === 4) { for (let i = 34; i > 0; i--) { const [p, q] = dondeva(o, a - i * .0055), r = 7.5 * (1 - i / 36); U.F(al(i > 22 ? c3 : i > 11 ? c2 : c1, 1 - i / 40), p, q - r, 2, r * 2); } for (let i = 0; i < 5; i++) mota(x + azar(-5, 5), y + azar(-6, 6), -cos(w) * azar(10, 90), azar(-40, 40), .6, e.C, 30, 1 + i % 2); U.luz(c1, x, y, 34, .7); for (let i = 1; i < 4; i++) { const [p, q] = dondeva(o, a - i * .05); U.aro(al(c1, .8 - i * .2), p, q, 3 + i * 1.5, 7 + i * 5); } U.bola(c1, x, y, 7.5); U.bola(c0, x, y, 5.5); }
  }
  function impacto(o) {
    const k = o.k, e = ESTRELLA[k], f = F[otro(o.de)], [x, y] = pecho(f); f.v += f.s * FUERZA[k]; f.blanco = t + .06 + k * .025; gesto(f, 'chasco', .3 + k * .17); if (k > 1) { f.w = -40 - k * 26; f.y = -.1; } temblor = max(temblor, TIEMBLA[k]); P.hielo = PARA[k]; P.ondas.push({ x, y, t0: P.T, k, c: e.C }); estalla(x, y, CHISPAS[k], e.C, 56 + k * 22); if (k > 2) zum = .02 + .035 * (k - 3); P.da(o);
    if (k === 3) P.rayos = P.T + .42; if (k === 4) { luz = { c: '#fff6d0', a: .95, v: 2.6 }; toro = -62; for (let i = 0; i < 46; i++) mota(azar(0, W), azar(-20, pie - 40), azar(-8, 8), azar(6, 22), azar(1.2, 2.4), ['#ffffff', '#ffe9a8', '#ffce4a', '#f0a03c'], 14); chorro(W / 2 - 36, .5); chorro(W / 2 + 36, .5); P.asusta = t; }
  }
  // la misma respuesta: chocan encima del toro y no le hacen daño a nadie. El segundo en llegar es el que estalla
  function encuentro(o) { if (!P.L.some(q => q !== o && q.par === o.par && q.fin)) return; const x = W / 2, y = pie - 38, c = ['#ffffff', '#dfe8ff', '#a9c4ff', '#6f8ce0']; estalla(x, y, 26 + o.k * 6, c, 92); P.ondas.push({ x, y, t0: P.T, k: 2, c }); temblor = max(temblor, 1.6); P.hielo = .05; for (const l of 'AB') { F[l].v += F[l].s * 30; gesto(F[l], 'chasco', .22); } P.choca(o); }
  const chorro = (x, q = 1) => { for (let i = 0; i < 70 * q; i++) mota(x + azar(-7, 7) * q, pie + AGUA, azar(-34, 34) * q, -azar(40, 175) * sqrt(q), azar(.5, 1.25), ['#ffffff', '#d8f0ff', '#8fc4e8', '#4a86c0', '#2c5a98'], 210, 1 + (i % 3 === 0)); };

  // ---- el combate entero, apuntado de antemano: P.G son los golpes con su hora y P.Q lo demás que tiene hora
  // asaltos = [[{ A: rareza, B: rareza, … }]], con choca si es la misma. cb = { asalto(n), lanza(o), da(o), choca(o) }
  function combate(asaltos, cb) {
    return new Promise(ok => {
      P = { T: 0, L: [], Q: [], ondas: [], hielo: 0, ventaja: 0, rayos: 0, lanza: cb.lanza, da: cb.da, choca: cb.choca, fin: () => { if (!P || P.ya) return; P.ya = true; ok(); } }; let T = 1.7; P.Q.push([1.05, () => cb.guardia?.()]);
      asaltos.forEach((L, n) => {
        P.Q.push([T, () => cb.asalto(n)]); T += 1.25; const paso = lim((asaltos.length > 1 ? 13 : 19) / max(1, L.length), .62, 1.2);
        L.forEach((q, j) => { const k = max(q.A ?? 0, q.B ?? 0); for (const l of 'AB') if (q[l] !== undefined) P.L.push({ de: l, k: q[l], choca: q.choca, par: `${n}-${j}`, n, j, t0: T + (l === 'B' && !q.choca ? .09 : 0) }); T += paso + (k === 4 ? .55 : k === 3 ? .15 : 0); }); T += .95;
      }); P.Q.push([T, P.fin]);
    });
  }
  // el remate: quien gana suelta su poder y quien pierde sale volando. Con empate, al río los dos
  async function remate(gana, alCaer) {
    const vez = serie, L = gana ? [otro(gana)] : ['A', 'B'], fuera = l => { const f = F[l]; if (!f || f.cae || f.dentro) return; const [x, y] = pecho(f); f.cae = { t0: t, x: f.x, y: f.y, x1: f.s * (W < 200 ? 36 : 108) }; f.blanco = t + .1; estalla(x, y, 40, ['#ffffff', '#ffe9a8', PODERES[gana ? F[gana].sab : f.sab].c, '#3a2a70'], 120); temblor = 5; luz = { c: '#ffffff', a: .8, v: 3.4 }; Sonido.toca('vuela'); };
    P ??= { T: 0, L: [], Q: [], ondas: [], hielo: 0, ventaja: 0, da() {}, lanza() {}, choca() {} }; if (calma.matches) { L.forEach(l => { F[l].dentro = t; F[l].x = F[l].s * (W < 200 ? 36 : 108); }); if (gana) F[gana].fijo = 'celebra'; quieta(); return alCaer?.(); }
    if (gana) {
      const q = F[gana], v = F[L[0]]; q.fijo = 'numero'; q.t0 = t; const r = cv.getBoundingClientRect(), R_ = f => ({ x: r.left + X_(f) * z, y: r.top + (pie - 15) * z, R: 17 * z }); const golpea = () => { v.blanco = t + .12; v.fijo = 'chasco'; v.v += v.s * 90; temblor = max(temblor, 4); };          // el poder le da; sale volando en cuanto se levanta el velo
      await Efecto.lanza(q.sab, { O: [], T: [R_(v)], Q: R_(v), I: R_(v), da: golpea }); if (!cv || vez !== serie) return; fuera(L[0]);
    } else { for (const l of L) { const f = F[l]; f.t0 = t; gesto(f, 'numero', .6); } await new Promise(s => setTimeout(s, 520)); if (!cv || vez !== serie) return; L.forEach(fuera); } if (gana) F[gana].fijo = 'celebra'; await new Promise(s => { P.moja = s; setTimeout(s, 2600); }); if (!cv || vez !== serie) return; alCaer?.(); if (gana) gloria = t;
  }
  function vuelo(f) {
    const c = f.cae, u = (t - c.t0) / 1.05, s = f.s; if (u < 1) { f.x = mez(c.x, c.x1, u); f.y = c.y * (1 - u) - 190 * u * (1 - u) * (1 - .35 * u) + (AGUA + 22) * u * u; f.giro = s * floor((t - c.t0) / .085); if (hash(floor(t * 40)) < .6) mota(X_(f), Y_(f) - 14, azar(-10, 10), azar(-10, 10), .4, ['#ffffff', '#ffe9a8', '#b0748f'], 0); return; }
    f.cae = null; f.giro = 0; f.dentro = t; f.x = c.x1; f.y = 0; chorro(X_(f)); temblor = max(temblor, 3.5); Sonido.toca('chapuzon'); P?.moja?.();
  }
  // en el agua, con el agua al cuello
  function remojo(U, f) {
    const a = t - f.dentro, x = round(X_(f)), y = pie + AGUA, s = calma.matches ? 1 : U.ease((a - .45) / .5); for (let i = 0; i < 3; i++) { const u = calma.matches ? .3 + i * .25 : ((a * .55 + i / 3) % 1); g.globalAlpha = 1 - u; U.aro(i % 2 ? '#d8f0ff' : '#8fc4e8', x, y + 1, 9 + 21 * u, 2 + 4.5 * u); } g.globalAlpha = 1; if (s <= 0) return;
    const b = calma.matches ? 0 : round(sin(t * 2.3 + f.ini) * 1.3); g.save(); g.beginPath(); g.rect(0, 0, W, y + 1); g.clip(); Arte.sabio(g, f.sab, 11, x - 20, y - round(20 * s) - b + 2); g.restore(); U.F('#d8f0ff', x - 11, y + 1, 22); U.F('#8fc4e8', x - 14, y + 2, 28);
  }

  // ---- todo junto
  function pinta(dt) {
    const U = Efecto.U, x0 = C - W / 2, y0 = round(pie) - PIE; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = '#0c1440'; g.fillRect(0, 0, W, H); if (temblor > .3 && !calma.matches) g.translate(round(azar(-temblor, temblor)), round(azar(-temblor, temblor) * .7));
    ancho(g, 'alba', x0, y0 - 294, W); for (const s of S) { const a = .5 + .5 * sin(t * s.v * 2 + s.f), y = s.y; if (a < .4 || y > y0 - 150) continue; g.globalAlpha = a * .9; U.F('#ffffff', s.x, y); if (a > .93) { g.globalAlpha = .4; U.F('#ffffff', s.x - 1, y, 3); U.F('#ffffff', s.x, y - 1, 1, 3); } } g.globalAlpha = 1;
    if (gloria) { const a = min(1, (t - gloria) / 1.4), sx = W / 2 + SOL, sy = y0 - 38; for (let i = 0; i < 12; i++) { const w = i * TAU / 12 + t * .07, q = .1 + .05 * sin(i * 2.4 + t * .6), L_ = 400; U.poli(al(i % 2 ? '#fff0b8' : '#ffd48e', .17 * a), [[sx, sy], [sx + cos(w - q) * L_, sy + sin(w - q) * L_], [sx + cos(w + q) * L_, sy + sin(w + q) * L_]]); } }
    { const s = P?.asusta ? (t - P.asusta) * 46 : 0, y = y0 - 104; for (const [i, d, h, q] of [[0, 0, 0, 0], [1, 34, 13, .4], [2, 27, -14, .9]]) { const u = ((t * 9 + s + W * .62 - d) % (W + 190)) - 50, b = (t * 1.1 + q) % 5, k = b < 2.4 || s ? [0, 1, 2, 3, 2, 1][floor(t * (s ? 9 : 5) + i) % 6] : 1; Arte.tira(g, 'ciguena', k * 32, 0, 31, 18, u, y + h - s * .12 * (i + 1) % 200); } }
    ancho(g, 'ribera', x0, y0 - 164, W);
    // jirones de niebla que cruzan despacio por delante de las casas
    for (let i = 0; i < 16; i++) { const l = 26 + hash(i, 21) * 60, u = (hash(i, 22) * (W + 90) + t * (2 + hash(i, 23) * 4)) % (W + 90) - 90; g.fillStyle = al(['#f3c9a4', '#d5a8a8', '#ffe0ac'][i % 3], .16 + .14 * hash(i, 24)); g.fillRect(round(u), y0 - 19 + floor(hash(i, 25) * 17), round(l), 1 + (i % 4 === 0)); }
    for (let k = 0, y = y0 + PIE + 8; y < H && k < 300; k++, y++) { const d = 12 - round(sin(t * .9 + k * .5) * (.7 + k * .022) + sin(t * .37 + k * .21) * (.6 + k * .02)); g.drawImage(capa.agua, d, k, W, 1, 0, y, W, 1); }
    const yw = y0 + PIE + AGUA; for (const o of R) { const u = (t * o.v * .5 + o.f) % 3; if (u > 1.4) continue; const l = max(1, round(o.l * sin(u / 1.4 * PI))), y = y0 + PIE + 10 + o.y * o.y * 130, q = abs(o.x - W / 2 - SOL + 20) < 44 + o.y * 40; if (y < H) U.F(q ? ['#ffedc0', '#ffd79c', '#eac49c'][floor(o.q * 3)] : ['#7f9fb0', '#5580a4', '#385f94'][floor(o.q * 3)], o.x - l / 2, y, l); }
    ancho(g, 'puente', x0, y0, W); for (let x = W / 2 - 72 * 4; x < W; x += 72) { if (x < -14) continue; for (let i = 0; i < 3; i++) { const w = 12 + i * 3 + sin(t * 1.6 + i * 2 + x) * 2; U.F(['#e8f4ff', '#a9cce0', '#5f8fb8'][i], x - w, yw + i, w * 2); } }
    for (const s of [-1, 1]) for (let i = 1; i < 4; i++) { const x = W / 2 + s * 72 * i; if (x < -20 || x > W + 20) break; const m = .5 + .5 * sin(t * 1.3 + x) * sin(t * .77 + x * 2), y = y0 + PIE - 46; for (const [a, b, q] of [[9, 6, .10], [6, 9, .10], [4, 4, .16]]) U.F(`rgba(255,214,140,${q + .05 * m})`, x - a, y - b, a * 2 + 1, b * 2 + 1); Arte.pon(g, 'farol', x - 7, y0 + PIE - 54); }
    if (toro || P?.toroY) { P.toroY = (P.toroY || 0) + toro * dt; toro += 420 * dt; if (P.toroY > 0) { P.toroY = 0; toro = 0; temblor = max(temblor, 2.4); polvo(W / 2, pie - 2, 20); } } Arte.pon(g, 'toro', W / 2 - 29, y0 + PIE - 47 + (P?.toroY || 0));
    const T = P?.T || 0, L = P ? P.L.filter(o => !o.fin && o.t0 <= T) : [], gordo = max(0, ...L.map(o => o.k > 2 ? min(1, (T - o.t0) * 5) * (o.k - 2) * .24 : 0)); if (gordo) { g.fillStyle = al('#0a0830', gordo); g.fillRect(-9, -9, W + 18, H + 18); }
    for (const l of 'AB') { const f = F[l]; if (f && !f.cae) f.dentro ? remojo(U, f) : pintaSabio(f); }
    if (P) { for (const o of L) golpe(U, o, T); P.ondas = P.ondas.filter(o => { const a = T - o.t0, r = [12, 20, 26, 38, W * .8][o.k]; U.onda(o.x, o.y, a, o.c[1], r, .34 + o.k * .08, o.k === 4 ? .7 : 1); if (o.k > 1) U.onda(o.x, o.y, a - .06, o.c[2], r * .7, .36 + o.k * .08, o.k === 4 ? .7 : 1); return a < 1; }); if (P.rayos > T) for (const l of 'AB') { const f = F[l]; if (f && f.hasta > t && f.modo === 'chasco') { const [x, y] = pecho(f), h = floor(T * 22); U.rayo(W / 2 + f.s * 72, y0 + PIE - 46, x, y, { c: '#b878ff', r: dado(h) }); U.rayo(x, y, x + azar(-22, 22), pie, { c: '#b878ff', r: dado(h + 9) }); } } }
    motas(dt); for (const l of 'AB') if (F[l]?.cae) pintaSabio(F[l]); if (luz) { luz.a -= luz.v * dt * max(.25, luz.a); if (luz.a > .02) { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = al(luz.c, luz.a); g.fillRect(0, 0, W, H); } else luz = null; }
  }
  function paso(dt) {
    let d = dt; t += dt; if (pie !== meta) { pie += (meta - pie) * (1 - exp(-dt * 6)); if (abs(meta - pie) < .4) pie = meta; } temblor *= exp(-dt * 7); if (zum) { cv.style.transform = zum > .002 ? `scale(${(1 + zum).toFixed(4)})` : ''; zum = zum > .002 ? zum * exp(-dt * 6) : 0; }
    if (P) { if (P.hielo > 0) { P.hielo -= dt; d = 0; } P.T += d; for (const q of P.Q) if (!q.ya && q[0] <= P.T) { q.ya = true; q[1](); if (!P) return; } } for (const l of 'AB') { const f = F[l]; if (!f) continue; if (f.cae) vuelo(f); else if (!f.dentro) mueve(f, d); }
    Efecto.en(g, W, H, z, () => pinta(d));
  }
  const quieta = () => { if (cv && W) { t = t || 1; Efecto.en(g, W, H, z, () => pinta(0)); } };
  const anda = ms => { if (!cv) return; id = requestAnimationFrame(anda); const e = P || pie !== meta || N.length; if (ms - prev < (e ? 14 : 31)) return; const dt = lim((ms - prev) / 1000, 0, .05); prev = ms; paso(dt); };
  async function pon(c) { cv = c; await Arte.carga('alba', 'ribera', 'puente', 'tormes', 'duelo', 'viaje', 'elenco'); if (cv !== c || !mide()) return; pie = pie || meta || round(H * .5); meta = meta || pie; cancelAnimationFrame(id); prev = performance.now(); if (calma.matches) quieta(); else id = requestAnimationFrame(anda); }
  function para() { cancelAnimationFrame(id); cv = null; P = null; pie = meta = 0; N = []; }
  addEventListener('resize', () => { if (cv && capa.agua && mide()) quieta(); });
  return { pon, para, marco, quienes, combate, remate, get z() { return z; }, get P() { return P; }, salta() { if (P) { P.L = []; P.Q = []; P.hielo = 0; P.fin?.(); } }, ventaja: v => { if (P) P.ventaja = v; }, _: { F, paso, quieta, ESTRELLA, get alto() { return H; }, get pie() { return pie; } } };
})();
