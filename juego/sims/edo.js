// Modelos de Ecuaciones Diferenciales
const CAMPOS = {
  onda: { f: (x, y) => sin(x) * 1.1 - y * .55 + .3, n: "y' = 1,1 sen x − 0,55 y + 0,3" },
  mar: { f: (x, y) => cos(1.3 * x + y) * 1.2, n: "y' = 1,2 cos(1,3 x + y)" }
};
def('direcciones', [['y', 'Condición inicial y(0)', -2.6, 2.6, 1.2, .01]], (L, v, p) => {
  const F = CAMPOS[p.f || 'onda'], n = p.pocas ? 0 : 260, X0 = 0, X1 = 9, nace = () => [azar(X0, X1), azar(-3, 3), azar(0, 5)], S = rango(n, nace); let u = 0, prev = v.y;
  return dt => {
    const q = [12, 12, L.W - 24, L.H - 24], X = x => q[0] + (x - X0) / (X1 - X0) * q[2], Y = y => q[1] + q[3] * (.5 - y / 6), kx = q[2] / 9, ky = q[3] / 6;
    L.capa('c', () => { const nx = L.chico ? 18 : 25, ny = L.chico ? 13 : 16; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const x = X0 + (i + .5) / nx * 9, y = -3 + (j + .5) / ny * 6, a = atan2(-F.f(x, y) * ky, kx), l = q[2] / nx * .34; L.l([[X(x) - l * cos(a), Y(y) - l * sin(a)], [X(x) + l * cos(a), Y(y) + l * sin(a)]], iris(.5 + atan2(F.f(x, y), 1) / PI, 68, .6), 1.6); } });
    S.forEach((s, i) => { const x = s[0], y = s[1]; s[0] += dt * .9; s[1] += F.f(x, y) * dt * .9; s[2] += dt; const a = suave(s[2], 0, .6) * (1 - suave(s[2], 4.4, 5)); L.l([[X(s[0] - .14), Y(s[1] - F.f(x, y) * .14)], [X(s[0]), Y(s[1])]], al(L.T, .7 * a), 1.8); if (s[2] > 5 || s[0] > X1 || abs(s[1]) > 3) S[i] = [...nace().slice(0, 2), 0]; });
    let y0 = v.y; if (L.m.on) { y0 = lim((.5 - (L.m.y - q[1]) / q[3]) * 6, -2.8, 2.8); v.y = y0; } if (prev !== y0) { u = min(u, 3); prev = y0; } u = u > X1 + 2.5 ? 0 : u + dt * 2.2;
    const P = [[X(0), Y(y0)]]; let y = y0; for (let x = 0; x < min(u, X1); x += .03) { y += .03 * F.f(x + .015, y + .015 * F.f(x, y)); P.push([X(x + .03), Y(y)]); } L.recorta(q, () => L.luz(P, L.C, 3.2)); L.bola(X(0) + 2, Y(y0), 9, L.B); L.p(...P[P.length - 1], 5, L.C, 2.6); L.t(F.n, L.W - 18, L.H - 20, L.T, 15, 'right', true, true, true);
  };
}, 'Cada rayita dice hacia dónde seguir desde ese punto. Arrastra arriba o abajo para elegir la salida: el resto del camino queda decidido.', true);

def('familia', [['C', 'Constante C', -3, 3, 1.4, .01]], (L, v) => (dt, t) => {
  const E = L.ejes([20, 40, L.W - 40, L.H - 60], [0, 7], [-3.2, 3.2], 'x', 'y', true), f = (x, C) => C * exp(-.6 * x) * 1.1 + .9 * sin(1.5 * x); for (let C = -3; C <= 3.01; C += .3) L.fn(E, x => f(x, C), 0, 7, iris((C + 3) / 6, 66, .45), 1.4, 120, false); L.fn(E, x => f(x, v.C), 0, 7, L.C, 3.4); const x = (t * .9) % 7; L.bola(E.X(x), E.Y(f(x, v.C)), 8, L.C); L.dato('Una ecuación, infinitas soluciones: una por cada C');
}, 'Mueve C para pasar de una solución a otra. Todas cumplen la misma ecuación.');

def('poblacion', [['r', 'Ritmo de crecimiento', .2, 1.4, .7, .01, 1], ['K', 'Capacidad del medio', 40, 400, 260, 5, 1]], (L, v, p) => {
  let t = 0; const T = p.exp ? 5.6 / v.r + .4 : 11 / v.r, f = t => p.exp ? 6 * exp(v.r * t) : v.K / (1 + (v.K / 6 - 1) * exp(-v.r * t)), D = [], G = PI * (3 - sqrt(5));
  return dt => {
    t += dt * 1.1; if (t > T + 1.6) { t = 0; D.length = 0; } const [q, g] = L.dos(.47, 18), N = f(min(t, T)), R = min(q[2], q[3]) / 2, c = [q[0] + q[2] / 2, q[1] + q[3] / 2]; while (D.length < min(N, 1600)) D.push(t); L.p(...c, R, al(L.A, .08)); L.aro(...c, R, al(L.A, .5), 1.6);
    const M = p.exp ? 330 : 420; D.forEach((b, i) => { const a = i * G, r = R * .95 * sqrt((i + .5) / M), s = suave(t - b, 0, .5); if (r < R * (p.exp ? 1.0 : .97)) L.p(c[0] + r * cos(a), c[1] + r * sin(a), (R * .038) * s, mezc2(L.A, L.B, lim(r / R, 0, 1))); });
    const E = L.ejes(g, [0, T], [0, p.exp ? 330 : v.K * 1.18], 't', 'N(t)'); if (!p.exp) { L.l([[E.X(0), E.Y(v.K)], [E.X(T), E.Y(v.K)]], al(L.C, .7), 1.6, false, [6, 6]); L.t('K', E.X(0) + 14, E.Y(v.K) + 14, L.C, 15, 'center', true); } L.fn(E, f, 0, T, al(L.T, .22), 1.4, 100, false); L.fn(E, f, 0, min(t, T), L.B, 3); L.bola(E.X(min(t, T)), E.Y(min(N, 330 * 1.02)), 7, L.B); L.t(N.toFixed(0) + ' individuos', g[0] + g[2], g[1] + g[3] - 34, L.T, 14, 'right');
  };
}, 'Una colonia que crece. Lo que añade cada instante depende de cuántos hay ya.');
def('crecimiento', [['r', 'Ritmo de crecimiento', .2, 1.4, .7, .01, 1]], (L, v) => SIM.poblacion.f(L, v, { exp: 1 }), 'Cuantos más hay, más nacen: el tiempo que tarda en doblarse es siempre el mismo.');

def('enfria', [['a', 'Temperatura del aire (°C)', 0, 40, 20, 1], ['k', 'Ritmo de enfriamiento', .1, .8, .3, .01, 1]], (L, v) => {
  let T = 92, t = 0; const H = [], V = rango(26, () => [azar(-1, 1), azar(), azar(TAU)]);
  return dt => {
    t += dt; T += -v.k * (T - v.a) * dt; if (t > 14) { t = 0; T = 92; H.length = 0; } H.push([t, T]); const [q, g] = L.dos(.42, 18), x = q[0] + q[2] / 2, y = q[1] + q[3] * .62, w = min(q[2], q[3]) * .3, c = css2(mixc('#5b8fd6', '#ff7a45', lim((T - 5) / 85, 0, 1)));
    V.forEach(s => { s[1] = (s[1] + dt * .28) % 1; const a = max(0, (T - v.a) / 72); L.p(x + s[0] * w * .7 + sin(s[1] * 7 + s[2]) * w * .18, y - w * .55 - s[1] * w * 2, w * (.1 + .16 * s[1]), al(L.T, .16 * a * sin(PI * s[1]))); });
    L.aro(x + w * 1.05, y + w * .1, w * .36, '#f2f4f8', w * .15); const cu = [[x - w, y - w * .55], ...muestra(PI, 0, 24, a => [x + w * cos(a) * (.72 + .28 * abs(cos(a))), y + w * .1 + w * .75 * sin(a)]), [x + w, y - w * .55]]; L.rell(cu, '#f2f4f8'); L.elip(x, y - w * .55, w, w * .2, '#c9cfda', 2, '#dfe4ec'); L.elip(x, y - w * .53, w * .88, w * .15, null, 0, c); L.t(num(T, 0) + ' °C', x, y + w * .2, '#16202e', 17, 'center', false, false);
    const E = L.ejes(g, [0, 14], [-5, 100], 't', 'T'); L.l([[E.X(0), E.Y(v.a)], [E.X(14), E.Y(v.a)]], al(L.A, .8), 1.6, false, [6, 6]); L.t('aire', E.X(14), E.Y(v.a) + (v.a > 12 ? 14 : -13), L.A, 13, 'right'); L.luz(H.map(h => [E.X(h[0]), E.Y(h[1])]), L.B, 3); L.p(E.X(t), E.Y(T), 6, L.B, 2.4);
  };
}, 'Se enfría deprisa al principio y cada vez más despacio: la rapidez depende de cuánto le falta para igualarse con el aire.');

def('atractor', [], (L) => {
  const f = y => y * (1 - y * y) * 1.1; let t = 0, S; const nace = () => { S = rango(26, i => ({ y: -2.1 + 4.2 * i / 25 + .013, P: [] })); t = 0; }; nace();
  return dt => {
    t += dt * .9; const T = 5, E = L.ejes([62, 20, L.W - 84, L.H - 40], [0, T], [-2.2, 2.2], 't', '', true), w = 1 - suave(t, T + 1.2, T + 2); for (const y of [1, -1]) L.l([[E.X(0), E.Y(y)], [E.X(T), E.Y(y)]], al(L.C, .5), 1.4, false, [5, 6]);
    S.forEach((s, i) => { if (t < T) { s.y += f(s.y) * dt * .9; s.P.push([t, s.y]); } L.g.globalAlpha = w; L.l(s.P.map(p => [E.X(p[0]), E.Y(p[1])]), s.y > 0 ? al(L.A, .75) : al(L.B, .75), 1.7); L.p(34, E.Y(s.y), 5, s.y > 0 ? L.A : L.B); L.g.globalAlpha = 1; });
    L.l([[34, E.Y(-2.2)], [34, E.Y(2.2)]], al(L.T, .4), 1.4); for (const y of [1, -1]) L.p(34, E.Y(y), 7, L.C, 2.2); L.aro(34, E.Y(0), 6, L.T, 2.2); L.t('estable', L.W - 24, E.Y(1) - 14, L.C, 14, 'right'); L.t('inestable', E.X(.12), E.Y(0) - 14, L.T, 14, 'left'); L.t('estable', L.W - 24, E.Y(-1) + 15, L.C, 14, 'right'); if (t > T + 2) nace();
  };
}, 'Salgan de donde salgan, todas las soluciones acaban en uno de los dos equilibrios estables. Del central huyen.');

def('lotka', [['x', 'Conejos al empezar', .3, 3, 2, .01, 1], ['y', 'Zorros al empezar', .2, 2.4, .6, .01, 1]], (L, v) => {
  const f = q => [q[0] * (1 - q[1]) * 1.1, q[1] * (q[0] - 1) * .8]; let y = [v.x, v.y], t = 0; const H = [];
  const orb = (a, b) => { let q = [a, b], P = [q]; for (let i = 0; i < 1400; i++) { q = rk(f, q, .012); P.push(q); } return P; }, O = [1.3, 1.7, 2.2, 2.8, 3.5].map(a => orb(a, 1)), G = orb(v.x, v.y), m = max(4.1, ...G.map(q => max(...q))) * 1.05;
  return dt => {
    t += dt * 1.1; y = rk(f, y, dt * 1.1); guarda(H, [t, ...y], 900); const [q, g] = L.dos(.5, 18), E = L.ejes(q, [0, m], [0, m], 'conejos', 'zorros'), F = L.ejes(g, [max(0, t - 14), max(14, t)], [0, m], 't', ''); L.recorta(q, () => { O.forEach(P => L.l(P.map(p => [E.X(p[0]), E.Y(p[1])]), al(L.T, .16), 1.2)); L.luz(G.map(p => [E.X(p[0]), E.Y(p[1])]), L.C, 2.2); }); L.p(E.X(1), E.Y(1), 4, L.T); L.bola(E.X(y[0]), E.Y(y[1]), 9, L.C);
    L.recorta(g, () => { L.luz(H.map(h => [F.X(h[0]), F.Y(h[1])]), L.A, 2.6); L.luz(H.map(h => [F.X(h[0]), F.Y(h[2])]), L.B, 2.6); }); L.t('conejos', g[0] + g[2], g[1] + 8, L.A, 14, 'right'); L.t('zorros', g[0] + g[2] - 66, g[1] + 8, L.B, 14, 'right');
  };
}, 'Más conejos alimentan más zorros, que dejan menos conejos, que dejan menos zorros… y vuelta a empezar.');

def('sir', [['b', 'Facilidad de contagio', .1, 1, .55, .01], ['g', 'Duración de la enfermedad (s)', 1, 8, 3.5, .1]], (L, v) => {
  const n = 230; let S, H, t; const nace = () => { S = rango(n, i => ({ x: azar(), y: azar(), a: azar(TAU), e: i < 3 ? 1 : 0, t: 0 })); H = []; t = 0; }; nace();
  return dt => {
    const [q, g] = L.dos(.56, 16), k = q[2] / q[3]; t += dt; const I = S.filter(s => s.e === 1);
    S.forEach(s => { s.a += azar(-1, 1) * dt * 5; s.x += cos(s.a) * dt * .1 / k; s.y += sin(s.a) * dt * .1; if (s.x < 0 || s.x > 1) { s.a = PI - s.a; s.x = lim(s.x, 0, 1); } if (s.y < 0 || s.y > 1) { s.a = -s.a; s.y = lim(s.y, 0, 1); } if (s.e === 1) { s.t += dt; if (s.t > v.g) s.e = 2; } if (!s.e) for (const o of I) if ((s.x - o.x) ** 2 * k * k + (s.y - o.y) ** 2 < .0036 && Math.random() < v.b * dt * 4) { s.e = 1; break; } });
    L.rec(...q, al(L.T, .05), 10); const c = [L.A, L.B, al(L.T, .45)], N = [0, 0, 0]; S.forEach(s => { N[s.e]++; const x = q[0] + 6 + s.x * (q[2] - 12), y = q[1] + 6 + s.y * (q[3] - 12); s.e === 1 ? L.p(x, y, 4.2, c[1], 2.6) : L.p(x, y, 3.6, c[s.e]); }); H.push([t, ...N]); const T = max(16, t), E = L.ejes(g, [0, T], [0, n], 't', '');
    [0, 1, 2].forEach(i => L.luz(H.filter((h, j) => j % 4 === 0).map(h => [E.X(h[0]), E.Y(h[i + 1])]), i === 2 ? L.C : c[i], 2.4)); ['sanos', 'contagiados', 'recuperados'].forEach((s, i) => L.t(s, g[0] + g[2], g[1] + 8 + 19 * i, i === 2 ? L.C : c[i], 13, 'right')); if (!N[1] && t > 5 && (S.fin = (S.fin || 0) + dt) > 3) nace();
  };
}, 'Cada punto es una persona que pasea. La curva de contagiados sale sola del azar, y las ecuaciones SIR la predicen.');

def('amortig', [['g', 'Rozamiento γ', 0, 3, .22, .01, 1]], (L, v) => {
  let y = [1, 0], t = 0; const H = [], w = 2.6;
  return dt => {
    for (let i = 0; i < 4; i++) y = rk(q => [q[1], -w * w * q[0] - v.g * w * q[1]], y, dt / 4); t += dt; H.push([t, y[0]]); const [q, g] = L.dos(.34, 18), x = q[0] + q[2] / 2, a = min(q[3] * .24, 90), y0 = q[1] + q[3] * .56, Y = y0 - y[0] * a, b = min(q[2] * .2, 26), D = 10; if (t > D + 1) { t = 0; y = [1, 0]; H.length = 0; }
    L.l([[x - 40, q[1] + 4], [x + 40, q[1] + 4]], L.T, 3); L.muelle(x, q[1] + 4, x, Y - b, 9, b * .5, L.T, 2.2); L.rec(x - b, Y - b, b * 2, b * 2, L.A, 7); L.l([[x - 46, y0], [x + 46, y0]], al(L.T, .3), 1.2, false, [4, 5]);
    const E = L.ejes(g, [0, D], [-1.15, 1.15], 't', 'x', true), f = v.g / 2 * w; if (v.g < 2) for (const s of [1, -1]) L.fn(E, u => s * exp(-f * u), 0, D, al(L.C, .55), 1.5, 80, false); L.luz(H.map(h => [E.X(h[0]), E.Y(h[1])]), L.B, 2.8); L.p(E.X(t), E.Y(y[0]), 6, L.B, 2.2); L.t(v.g === 0 ? 'Sin rozamiento' : v.g < 1.95 ? 'Subamortiguado' : v.g > 2.05 ? 'Sobreamortiguado' : 'Amortiguamiento crítico', g[0] + g[2], g[1] + 8, L.C, 14, 'right');
  };
}, 'Sube el rozamiento: primero oscila cada vez menos, en γ = 2 vuelve lo más rápido posible y luego se arrastra.');

def('zorro', [['k', 'Velocidad del zorro / del conejo', .7, 2.2, 1.25, .01, 1]], (L, v) => {
  let c, z, P, t, fin; const nace = () => { c = [.08, .82]; z = [.62, .06]; P = [[...z]]; t = 0; fin = 0; }; nace(); const Q = [];
  return dt => {
    const q = [20, 24, L.W - 40, L.H - 54], X = p => [q[0] + p[0] * q[2], q[1] + p[1] * q[3]], k = q[2] / q[3]; t += dt; if (!fin) { c[0] += dt * .13; const d = [(c[0] - z[0]) * k, c[1] - z[1]], n = hypot(...d); if (n < .02 || c[0] > .97) { fin = t; Q.ok = n < .05; } else { z[0] += d[0] / n * dt * .13 * v.k; z[1] += d[1] / n * dt * .13 * k * v.k; P.push([...z]); } } else if (t > fin + 1.8) nace();
    L.l([X([.02, .82]), X([.98, .82])], al(L.A, .5), 2, false, [3, 7]); for (let i = 0; i < P.length; i += 26) { const T = P[i], u = [.08 + .13 * (i + 1) / 60, .82]; L.l([X(T), X(u)], al(L.T, .13), 1); } L.luz(P.map(X), L.B, 3); L.l([X(z), X(c)], al(L.C, .8), 1.5, false, [5, 6]); L.bola(...X(c), 9, L.A); L.bola(...X(z), 11, L.B); L.t('conejo', X(c)[0], X(c)[1] + 22, L.A, 14); L.dato(fin ? Q.ok ? 'Alcanzado' : 'El conejo llega a su madriguera' : 'El zorro corre siempre hacia donde está el conejo');
  };
}, 'El conejo huye en línea recta. El zorro apunta hacia él en cada instante, y su camino resulta ser esta curva.');

def('resonancia', [['w', 'Frecuencia con la que empujas', .5, 2.6, 1.55, .01], ['g', 'Rozamiento', .02, .5, .08, .01]], (L, v) => {
  const n = 9, W = rango(n, i => mez(.7, 2.4, i / (n - 1))), S = W.map(() => [0, 0]); let f = 0;
  return dt => {
    f += v.w * dt * 2.6; const h = dt * 2.6 / 3, y0 = 30 + 5 * cos(f), m = L.W - 40, x = i => 20 + m * (i + .5) / n, u = L.H * .085; for (let k = 0; k < 3; k++) S.forEach((s, i) => { S[i] = rk(q => [q[1], -(W[i] ** 2) * q[0] - 2 * v.g * q[1] + .32 * W[i] ** 2 * cos(f)], s, h); });
    L.rec(14, y0 - 5, L.W - 28, 10, L.T, 5); const Y0 = L.H * .44, A = W.map(w => .32 * w * w / sqrt((w * w - v.w ** 2) ** 2 + (2 * v.g * v.w) ** 2)); S.forEach((s, i) => { const y = Y0 + lim(-s[0], -4, 4) * u, c = mezc2(L.A, L.B, lim(A[i] / 2.4, 0, 1)), r = min(m / n * .3, 17); L.muelle(x(i), y0 + 5, x(i), y - r, 8, r * .55, al(L.T, .7), 1.8); L.bola(x(i), y, r, c); });
    const q = [20, L.H * .7, L.W - 40, L.H * .21], E = (w) => 20 + m * ((w - .7) / (2.4 - .7) * (n - 1) + .5) / n; const R = w => .32 * w * w / sqrt((w * w - v.w ** 2) ** 2 + (2 * v.g * v.w) ** 2); L.l([[q[0], q[1] + q[3]], [q[0] + q[2], q[1] + q[3]]], al(L.T, .35), 1.2); L.luz(muestra(.63, 2.48, 160, w => [E(w), q[1] + q[3] - min(R(w), 4) / 4 * q[3]]), L.C, 2.4); L.t('rápidos', L.W - 22, q[1] + q[3] + 13, al(L.T, .7), 13, 'right'); L.t('lentos', 22, q[1] + q[3] + 13, al(L.T, .7), 13, 'left');
  };
}, 'La misma sacudida para todos, pero solo responde el muelle cuyo ritmo propio coincide con el tuyo.');

def('retrato', [['T', 'Traza de A', -2, 2, -.4, .01], ['D', 'Determinante de A', -1.6, 2.4, 1.4, .01]], (L, v) => {
  const n = 480, nace = () => [azar(-2.4, 2.4), azar(-1.9, 1.9), azar(0, 4)], S = rango(n, nace);
  return dt => {
    const k = min(L.W / 4.8, L.H / 3.6), X = x => L.cx + x * k, Y = y => L.cy - y * k, { T, D } = v, F = (x, y) => [T / 2 * x + (T * T / 4 - D) * y * .8, x * 1.25 + T / 2 * y]; L.l([[0, L.cy], [L.W, L.cy]], al(L.T, .22), 1); L.l([[L.cx, 0], [L.cx, L.H]], al(L.T, .22), 1);
    S.forEach((s, i) => { const h = dt * .9, a = F(s[0], s[1]), b = F(s[0] + a[0] * h / 2, s[1] + a[1] * h / 2), m = hypot(...b); s[0] += b[0] * h; s[1] += b[1] * h; s[2] += dt; const o = suave(s[2], 0, .5) * (1 - suave(s[2], 3.5, 4)); L.l([[X(s[0] - b[0] * .09), Y(s[1] - b[1] * .09)], [X(s[0]), Y(s[1])]], iris(lim(m / 3, 0, 1), 68, .85 * o), 2); if (s[2] > 4 || abs(s[0]) > 3.4 || abs(s[1]) > 2.6) S[i] = [...nace().slice(0, 2), 0]; });
    const d = T * T / 4 - D; if (d > 0) for (const s of [1, -1]) { const w = [s * sqrt(d), 1.25], m = hypot(...w); L.l([[X(-4 * w[0] / m), Y(-4 * w[1] / m)], [X(4 * w[0] / m), Y(4 * w[1] / m)]], al(L.C, .8), 1.8); }
    L.p(L.cx, L.cy, 5, L.T, 2.2); L.dato(D < 0 ? 'Punto de silla' : (abs(T) < .03 ? 'Centro' : (d < 0 ? 'Foco ' : 'Nodo ') + (T < 0 ? 'estable' : 'inestable')), 0, L.C);
    const g = [L.W - 104, L.H - 88, 90, 74]; L.rec(g[0] - 6, g[1] - 6, g[2] + 12, g[3] + 12, al(L.N, .85), 8, al(L.T, .25), 1); const E = L.ejes(g, [-2, 2], [-1.6, 2.4], 'T', '', true); L.l([[E.X(0), g[1]], [E.X(0), g[1] + g[3]]], al(L.T, .3), 1); L.fn(E, x => x * x / 4, -2, 2, L.A, 1.6, 40, false); L.p(E.X(T), E.Y(D), 5, L.C, 2); L.t('D', E.X(0) - 10, g[1] + 6, al(L.T, .8), 14, 'center', true);
  };
}, 'Con solo dos números, la traza y el determinante, cambia por completo el destino de todos los puntos.');

def('delta', [['e', 'Anchura del golpe', .02, .8, .5, .01]], (L, v) => (dt, t) => {
  const [q, g] = L.dos(.5, 20), e = v.e, E = L.ejes(q, [-1.5, 1.5], [0, 5.2], 't', '', false), f = x => exp(-x * x / e / e / 2) / e / sqrt(TAU); L.recorta(q, () => { L.rell([[E.X(-1.5), E.Y(0)], ...muestra(-1.5, 1.5, 400, x => [E.X(x), E.Y(min(f(x), 40))]), [E.X(1.5), E.Y(0)]], al(L.C, .3)); }); L.fn(E, f, -1.5, 1.5, L.C, 2.6, 400); L.t('área = 1', E.X(.75), q[1] + 10, L.C, 14);
  const w = 3, F = L.ejes(g, [-1.5, 6], [-1.2, 1.2], 't', '', true), r = u => { let s = 0; for (let i = 0; i <= 40; i++) { const z = mez(-3.5 * e, 3.5 * e, i / 40), a = u - z; if (a > 0) s += f(z) * exp(-.35 * a) * sin(w * a) * 7 * e / 40; } return s; }; L.fn(F, r, -1.5, 6, L.A, 2.6, 160); L.fn(F, u => u < 0 ? 0 : exp(-.35 * u) * sin(w * u), -1.5, 6, al(L.T, .3), 1.3, 160, false); const u = -1.5 + (t * 1.3) % 7.5; L.bola(F.X(u), F.Y(r(u)), 8, L.A); L.t('respuesta del oscilador', g[0] + g[2], g[1] + 8, L.A, 13, 'right');
}, 'Estrecha el golpe: se hace más alto, pero su área sigue siendo 1. En el límite es una delta, y el oscilador casi no nota la diferencia.');

def('laplace', [['g', 'Amortiguamiento', .15, 1.2, .4, .01], ['w', 'Frecuencia propia', .5, 2.6, 1.6, .01]], (L, v, p) => {
  L.el = .55; L.az = -.5;
  return dt => {
    L.gira(dt, .08); const { g, w } = v, H = (a, b) => 1 / (hypot(a + g, b - w) * hypot(a + g, b + w)), k = L.s * .27, cy = L.H * .7, z = (x, y) => min(H((x - .35) * 1.5, y * 2.2) * .4, 1.7), V = (x, y, zz) => L.v3(x, y, zz, k, cy);
    L.malla(z, [-1.1, 1.1], [-1.5, 1.5], 27, u => mixc(mixc(L.N, L.A, .55), L.B, lim(u / 1.3, 0, 1)), k, cy, .1); const P = muestra(-1.5, 1.5, 90, y => V(.35, y, z(.35, y) + .02)); L.luz(P, L.C, 2.6); L.dato(p.h ? '|H(s)|: los picos son los polos' : '|F(s)|: los picos son los polos'); L.dato('Corte en s = iω: ' + (p.h ? 'respuesta en frecuencia' : 'espectro de la señal'), 1, L.C);
    const q = L.chico ? [16, L.H - 62, 104, 46] : [18, L.H - 92, 170, 74]; L.rec(q[0] - 6, q[1] - 6, q[2] + 12, q[3] + 12, al(L.N, .85), 8, al(L.T, .25), 1); const E = L.ejes(q, [0, 9], [-1, 1], '', '', true); L.fn(E, t => exp(-g * t) * sin(w * 2 * t), 0, 9, L.A, 1.8, 120, false); L.t(p.h ? 'h(t)' : 'f(t)', q[0] + q[2], q[1] + 6, L.A, 14, 'right', true);
  };
}, 'La señal de la esquina, vista a través de la transformada, es un paisaje con dos montañas infinitas: sus polos. Arrastra para girar.', true);

def('envolv', [['n', 'Número de rectas', 4, 60, 34, 1]], (L, v) => (dt, t) => {
  const a = L.s * .43, x0 = L.cx, y0 = L.cy + 4, u = (1 - cos(t * .45)) / 2; for (let s = 0; s < 4; s++) for (let i = 0; i <= v.n; i++) { const b = i / v.n * PI / 2, p = b / (PI / 2); if (p > u * 1.02) continue; const c = [[1, 1], [-1, 1], [-1, -1], [1, -1]][s]; L.l([[x0 + c[0] * a * cos(b), y0], [x0, y0 - c[1] * a * sin(b)]], iris(s % 2 ? 1 - p : p, 68, .55), 1.3); }
  const b = u * PI / 2; L.l(muestra(0, TAU, 200, b => [x0 + a * cos(b) ** 3, y0 - a * sin(b) ** 3]), al(L.T, .35), 1.4); L.luz(muestra(0, b, 90, b => [x0 + a * cos(b) ** 3, y0 - a * sin(b) ** 3]), L.C, 3); L.l([[x0 + a * cos(b), y0], [x0, y0 - a * sin(b)]], L.T, 3); L.p(x0 + a * cos(b) ** 3, y0 - a * sin(b) ** 3, 6, L.C, 2.6);
}, 'Una escalera que resbala por la pared. Ninguna de sus posiciones es curva, pero todas juntas rozan esta estrella.');

def('superpos', [['a', 'Peso de la primera', -1.5, 1.5, 1, .01], ['b', 'Peso de la segunda', -1.5, 1.5, .8, .01]], (L, v) => (dt, t) => {
  const h = L.H / 3, f = [x => v.a * sin(1.6 * x - t * 1.5), x => v.b * sin(3.1 * x + t * 1.1)], c = [L.A, L.B, L.C]; [f[0], f[1], x => f[0](x) + f[1](x)].forEach((g, i) => { const y = h * (i + .5) + 4, s = h * (i === 2 ? .155 : .27); L.l([[16, y], [L.W - 16, y]], al(L.T, .2), 1); L.luz(muestra(0, 9, 220, x => [16 + x / 9 * (L.W - 32), y - g(x) * s]), c[i], i === 2 ? 3.4 : 2.4); L.t(['a·y₁', 'b·y₂', 'a·y₁ + b·y₂'][i], 18, h * i + 14, c[i], 15, 'left', true); });
}, 'Si las dos de arriba son soluciones, su mezcla también lo es, con los pesos que quieras. Solo pasa en ecuaciones lineales.');

def('wronsk', [['g', 'Rozamiento', 0, .4, .1, .01, 1]], (L, v) => {
  let a = [1, 0], b = [.35, .9], t = 0; const H = [], w0 = .9;
  return dt => {
    const f = q => [q[1], -q[0] - 2 * v.g * q[1]]; a = rk(f, a, dt * .9); b = rk(f, b, dt * .9); t += dt * .9; const [q, g] = L.dos(.54, 16), k = min(q[2], q[3]) * .4, c = [q[0] + q[2] / 2, q[1] + q[3] / 2 + 6], X = p => [c[0] + p[0] * k, c[1] - p[1] * k], W = a[0] * b[1] - a[1] * b[0]; H.push([t, W]); if (t > 14) { a = [1, 0]; b = [.35, .9]; t = 0; H.length = 0; }
    L.l([[c[0] - k * 1.2, c[1]], [c[0] + k * 1.2, c[1]]], al(L.T, .25), 1); L.l([[c[0], c[1] - k * 1.2], [c[0], c[1] + k * 1.2]], al(L.T, .25), 1); L.t('y', c[0] + k * 1.15, c[1] - 12, L.T, 14, 'center', true); L.t("y'", c[0] + 14, c[1] - k * 1.12, L.T, 14, 'center', true); L.rell([c, X(a), X([a[0] + b[0], a[1] + b[1]]), X(b)], al(L.C, .35)); L.l([X(a), X([a[0] + b[0], a[1] + b[1]]), X(b)], al(L.C, .6), 1.4); L.f(...c, ...X(a), L.A, 4); L.f(...c, ...X(b), L.B, 4);
    const E = L.ejes(g, [0, 14], [0, 1.1], 't', ''); L.fn(E, u => w0 * exp(-2 * v.g * u), 0, 14, al(L.T, .3), 1.4, 80, false); L.luz(H.map(h => [E.X(h[0]), E.Y(h[1])]), L.C, 3); L.t('área = W(t)', g[0] + g[2], g[1] + 8, L.C, 15, 'right', true);
  };
}, 'Cada flecha es una solución. El área entre ambas es el wronskiano: mientras no sea cero, son independientes de verdad.');

def('green', [['n', 'Golpes en que se trocea la fuerza', 1, 40, 8, 1]], (L, v) => {
  const F = t => t > 0 && t < 5 ? 1.3 * sin(PI * t / 5) ** 2 * (1 + .5 * sin(3 * t)) : 0, G = t => t < 0 ? 0 : exp(-.25 * t) * sin(1.9 * t) / 1.9;
  return (dt, t) => {
    const q = [20, 26, L.W - 40, L.H * .3], g = [20, L.H * .46, L.W - 40, L.H * .48], T = 10, E = L.ejes(q, [0, T], [0, 2.1], '', ''), H = L.ejes(g, [0, T], [-.9, 1.5], 't', '', true), n = v.n, h = 5 / n, u = (t * 1.4) % (T + 2); L.t('fuerza, hecha de golpes', L.W - 20, 24, L.B, 14, 'right'); L.t('respuesta = suma de ecos', L.W - 20, g[1] + 4, L.C, 14, 'right');
    const y = z => { let s = 0; for (let i = 0; i < n; i++) s += F((i + .5) * h) * h * G(z - (i + .5) * h); return s; }; for (let i = 0; i < n; i++) { const s = (i + .5) * h, a = F(s), on = u > s, c = iris(i / max(n - 1, 1)); L.rec(E.X(i * h) + 1, E.Y(a), max(E.X(h) - E.X(0) - 2, 1.5), E.Y(0) - E.Y(a), on ? c : al(L.T, .15)); if (on) L.fn(H, z => a * h * G(z - s), s, min(u, T), iris(i / max(n - 1, 1), 66, .6), 1.4, 70, false); }
    L.fn(E, F, 0, 5, al(L.T, .6), 1.5, 80, false); L.fn(H, y, 0, min(u, T), L.C, 3.4, 150); if (u < T) L.bola(H.X(u), H.Y(y(u)), 7, L.C);
  };
}, 'Cada golpe deja su propio eco, la función de Green. Sumando todos los ecos sale la respuesta a cualquier fuerza.');

def('convol', [['w', 'Anchura del pulso', .3, 1.6, 1, .01]], (L, v) => (dt, t) => {
  const f = x => abs(x) < v.w ? 1 : 0, g = x => x > 0 && x < 3 ? exp(-1.1 * x) * 1.15 : 0, s = -2.4 + 6.8 * (1 - cos(t * .42)) / 2, C = x => { const a = max(0, x - v.w), b = min(3, x + v.w); return b > a ? 1.15 / 1.1 * (exp(-1.1 * a) - exp(-1.1 * b)) : 0; };
  const q = [20, 22, L.W - 40, L.H * .42], h = [20, L.H * .56, L.W - 40, L.H * .38], E = L.ejes(q, [-3.2, 4.6], [0, 1.35], 'u', ''), H = L.ejes(h, [-3.2, 4.6], [0, 1.25], 't', ''); L.rell([[E.X(-v.w), E.Y(0)], [E.X(-v.w), E.Y(1)], [E.X(v.w), E.Y(1)], [E.X(v.w), E.Y(0)]], al(L.A, .16)); L.l([[E.X(-v.w), E.Y(0)], [E.X(-v.w), E.Y(1)], [E.X(v.w), E.Y(1)], [E.X(v.w), E.Y(0)]], L.A, 2.4); const G = muestra(-3.2, 4.6, 400, u => [E.X(u), E.Y(g(s - u))]); L.l(G, L.B, 2.4);
  L.rell([[E.X(-3.2), E.Y(0)], ...muestra(-3.2, 4.6, 400, u => [E.X(u), E.Y(f(u) * g(s - u))]), [E.X(4.6), E.Y(0)]], al(L.C, .6)); L.fn(H, C, -3.2, 4.6, al(L.T, .22), 1.4, 120, false); L.fn(H, C, -3.2, s, L.C, 3.2, 120); L.bola(H.X(s), H.Y(C(s)), 8, L.C); L.t('zona común: su área…', L.W - 20, 18, L.C, 14, 'right'); L.t('…es la altura de la convolución', L.W - 20, h[1] + 2, L.C, 14, 'right');
}, 'Una función resbala sobre la otra. En cada posición se mide el área que comparten, y con esas áreas se dibuja una nueva.');

def('autov', [['b', 'Mezcla entre ejes', -1, 1, .6, .01], ['d', 'Estirón vertical', .2, 2, 1, .01]], (L, v) => (dt, t) => {
  const a = 1.3, { b, d } = v, k = L.s * .19, c = [L.cx, L.cy], X = (x, y) => [c[0] + x * k, c[1] - y * k], M = (x, y) => [a * x + b * y, b * x + d * y]; for (let i = -9; i <= 9; i++) { const z = 9; L.l([X(...M(i * .5, -z)), X(...M(i * .5, z))], al(L.T, .1), 1); L.l([X(...M(-z, i * .5)), X(...M(z, i * .5))], al(L.T, .1), 1); }
  const m = (a + d) / 2, r = sqrt((a - d) ** 2 / 4 + b * b), l = [m + r, m - r], th = .5 * atan2(2 * b, a - d); [[th, L.C], [th + PI / 2, L.B]].forEach(([z, q], i) => { const u = [cos(z), sin(z)]; L.l([X(-9 * u[0], -9 * u[1]), X(9 * u[0], 9 * u[1])], al(q, .55), 1.6, false, [7, 6]); for (const s of [1, -1]) L.f(...c, ...X(s * u[0] * l[i], s * u[1] * l[i]), q, 4); });
  L.l(muestra(0, TAU, 90, z => X(cos(z), sin(z))), al(L.T, .35), 1.4); L.luz(muestra(0, TAU, 90, z => X(...M(cos(z), sin(z)))), L.A, 2.4); for (let i = 0; i < 24; i++) { const z = i / 24 * TAU; L.l([X(cos(z), sin(z)), X(...M(cos(z), sin(z)))], al(L.A, .3), 1.2); } const z = t * .5, u = [cos(z), sin(z)]; L.f(...c, ...X(...u), al(L.T, .7), 2.4); L.f(...c, ...X(...M(...u)), L.T, 3.4); L.dato('λ₁ = ' + num(l[0]), 0, L.C); L.dato('λ₂ = ' + num(l[1]), 1, L.B);
}, 'La matriz convierte el círculo en la elipse. Casi todas las flechas cambian de dirección; las de color, los autovectores, solo se estiran.');

def('expm', [['a', 'Giro', -2, 2, 1.1, .01], ['s', 'Estirón', -.6, .6, .25, .01]], (L, v) => (dt, t) => {
  const u = (1 - cos(t * .55)) / 2 * 1.9, A = [[v.s, -v.a], [v.a * .55, -v.s]], de = -(v.s ** 2) + v.a ** 2 * .55, w = sqrt(abs(de)), C = de > 0 ? cos(w * u) : Math.cosh(w * u), S = w < 1e-4 ? u : de > 0 ? sin(w * u) / w : Math.sinh(w * u) / w, X = (x, y) => { const p = C * x + S * (A[0][0] * x + A[0][1] * y), q = C * y + S * (A[1][0] * x + A[1][1] * y); return [L.cx + p * k, L.cy - q * k]; }, k = L.s * .17;
  for (let i = -8; i <= 8; i++) { const z = i * .5; L.l([X(z, -4), X(z, 4)], al(L.A, i ? .3 : .8), i ? 1.1 : 2); L.l([X(-4, z), X(4, z)], al(L.B, i ? .3 : .8), i ? 1.1 : 2); } const F = [[-.8, -1], [-.8, 1], [.7, 1], [.7, .62], [-.35, .62], [-.35, .2], [.4, .2], [.4, -.18], [-.35, -.18], [-.35, -1]]; L.rell(F.flatMap((p, i) => { const q = F[(i + 1) % F.length]; return muestra(0, 1, 5, s => X(mez(p[0], q[0], s), mez(p[1], q[1], s))); }), al(L.C, .85)); L.p(L.cx, L.cy, 4, L.T); L.dato('t = ' + num(u)); L.dato('Área: ×1,00 (traza nula)', 1);
}, 'La exponencial arrastra todo el plano a la vez: cada punto de la cuadrícula sigue la ecuación x′ = Ax.');

def('picard', [['n', 'Iteraciones', 0, 12, 3, 1]], (L, v) => {
  const N = 300, T = 5, h = T / N, f = (t, y) => sin(y + t) + .4 * cos(2 * t) + .25 * y, It = [Array(N + 1).fill(.6)]; for (let k = 0; k < 12; k++) { const p = It[k], y = [.6]; for (let i = 0; i < N; i++) y.push(y[i] + h / 2 * (f(i * h, p[i]) + f((i + 1) * h, p[i + 1]))); It.push(y); } let y = .6; const E0 = [y]; for (let i = 0; i < N; i++) { [y] = rk(q => [f(i * h + h / 2, q[0])], [y], h); E0.push(y); } let z = v.n;
  return dt => { z += (v.n - z) * min(1, dt * 5); const E = L.ejes([20, 36, L.W - 40, L.H - 56], [0, T], [-1.2, 5], 't', 'y'), P = y => y.map((q, i) => [E.X(i * h), E.Y(q)]); L.recorta(E.q, () => { L.l(P(E0), al(L.T, .5), 5); for (let k = 0; k < v.n; k++) L.l(P(It[k]), iris(k / 12, 66, .4), 1.4); const a = floor(z), b = min(a + 1, 12); L.luz(P(It[a].map((q, i) => mez(q, It[b][i], z - a))), L.C, 3); }); L.p(E.X(0), E.Y(.6), 6, L.B, 2.4); L.dato('Aproximación número ' + v.n); };
}, 'Se empieza con una recta cualquiera y se corrige una y otra vez. Las correcciones siempre acaban en la misma curva: la solución (en gris).');

def('sturm', [['n', 'Modos que se suman', 1, 24, 5, 1], ['h', 'Forma a imitar', 0, 2, 0, 1]], (L, v) => (dt, t) => {
  const F = [x => x < .35 ? x / .35 : (1 - x) / .65, x => x > .25 && x < .6 ? .8 : 0, x => sin(PI * x) ** 6 + .45 * sin(2 * PI * x)][v.h], c = rango(v.n, k => { let s = 0; for (let i = 0; i < 200; i++) { const x = (i + .5) / 200; s += F(x) * sin((k + 1) * PI * x); } return s / 100; }), W = [20, 24, L.W - 40, L.H * .5], g = [20, L.H * .62, L.W - 40, L.H * .34], E = L.ejes(W, [0, 1], [-.7, 1.35], '', '', true);
  L.fn(E, F, 0, 1, al(L.T, .4), 4, 240, false); L.fn(E, x => c.reduce((s, q, k) => s + q * sin((k + 1) * PI * x), 0), 0, 1, L.C, 3, 240); const m = min(v.n, L.chico ? 6 : 10), w = g[2] / m; for (let k = 0; k < m; k++) { const x0 = g[0] + w * k + 4, y0 = g[1] + g[3] * .45; L.l([[x0, y0], [x0 + w - 8, y0]], al(L.T, .2), 1); L.l(muestra(0, 1, 60, x => [x0 + x * (w - 8), y0 - lim(c[k], -1, 1) * sin((k + 1) * PI * x) * g[3] * .42 * cos(t * .8 * (k + 1) * .35)]), iris(k / m), 2.4); L.t(num(c[k]), x0 + w / 2 - 4, g[1] + g[3] - 4, L.T, 13); } L.t('modos propios y cuánto entra de cada uno', 20, g[1] - 12, al(L.T, .8), 13, 'left');
}, 'En gris, la forma que queremos imitar. Sumando modos propios, cada uno con su peso, se reconstruye cualquier función.');

const besselJ = (m, x) => { let s = 0; const n = 48; for (let i = 0; i < n; i++) { const t = (i + .5) / n * PI; s += cos(m * t - x * sin(t)); } return s / n; };
const CEROS = [[2.4048, 5.5201, 8.6537], [3.8317, 7.0156, 10.1735], [5.1356, 8.4172, 11.6198], [6.3802, 9.761, 13.0152]];
def('bessel', [['m', 'Diámetros quietos', 0, 3, 1, 1, 1], ['n', 'Círculos quietos', 1, 3, 2, 1, 1]], (L, v) => {
  L.el = .6; const z0 = CEROS[v.m][v.n - 1], J = muestra(0, 1, 60, r => besselJ(v.m, z0 * r)), M = max(...J.map(abs)), nr = 14, na = 44;
  return (dt, t) => {
    L.gira(dt, .1); const k = L.s * .4, cy = L.H * .54, A = cos(t * 2.4) * .4 / M, Q = [], P = rango(nr + 1, i => rango(na + 1, j => { const r = i / nr, a = j / na * TAU, z = J[round(r * 60)] * cos(v.m * a) * A; return [...L.v3(r * cos(a), r * sin(a), z, k, cy), z]; }));
    for (let i = 0; i < nr; i++) for (let j = 0; j < na; j++) { const a = P[i][j], b = P[i + 1][j], c = P[i + 1][j + 1], d = P[i][j + 1]; Q.push([a[2] + b[2] + c[2] + d[2], a, b, c, d, (a[4] + b[4] + c[4] + d[4]) / 4]); } Q.sort((a, b) => b[0] - a[0]); for (const q of Q) { const z = q[5] / .4, c = css(z > 0 ? mixc(mezc2(L.N, L.T, .32), L.C, min(z * 1.3, 1)) : mixc(mezc2(L.N, L.T, .32), L.B, min(-z * 1.3, 1))); L.rell(q.slice(1, 5), c); L.l(q.slice(1, 5), al(L.N, .35), .7, true); } L.l(muestra(0, TAU, 90, a => L.v3(cos(a), sin(a), 0, k, cy)), L.T, 3); L.dato('Frecuencia: ' + num(z0 / CEROS[0][0]) + ' veces la más grave');
  };
}, 'Un tambor vibrando en uno de sus modos. Los radios de los círculos quietos son ceros de funciones de Bessel. Arrastra para girar.', true);

def('riccati', [['y', 'Valor inicial y(0)', -2.5, 2.5, 0, .01]], (L, v) => (dt, t) => {
  const E = L.ejes([20, 34, L.W - 40, L.H - 54], [0, 7], [-5, 5], 't', 'y', true), c0 = a => Math.atan(a), D = (a, c, w, luz) => { const s = c0(a); for (let k = 0; k < 4; k++) { const x0 = max(0, (k - .5) * PI - s + 1e-3), x1 = min(7, (k + .5) * PI - s - 1e-3); if (x1 > x0) L.fn(E, x => tan(x + s), x0, x1, c, w, 160, luz); } }; for (let a = -2.4; a <= 2.5; a += .8) D(a, al(L.T, .14), 1.2, false); D(v.y, L.B, 3, true);
  for (let k = 0; k < 4; k++) { const x = (k + .5) * PI - c0(v.y); if (x < 7) L.l([[E.X(x), E.q[1]], [E.X(x), E.q[1] + E.q[3]]], L.C, 1.6, false, [5, 6]); } const x = (t * .8) % 7, y = tan(x + c0(v.y)); if (abs(y) < 5) L.bola(E.X(x), E.Y(y), 8, L.B); L.p(E.X(0), E.Y(v.y), 6, L.A, 2.4); L.dato('Primera explosión en t = ' + num(PI / 2 - c0(v.y)), 0, L.C);
}, "La ecuación y′ = 1 + y² no tiene nada raro, pero sus soluciones se disparan al infinito. Y el instante cambia con el punto de salida.");

def('soliton', [['a', 'Ola grande (velocidad)', 1.2, 2.4, 1.9, .01], ['b', 'Ola pequeña (velocidad)', .5, 1.1, .9, .01]], (L, v) => {
  let t = -5; const lnF = (x, t, a, b) => { const A = ((a - b) / (a + b)) ** 2, e1 = a * (x - a * a * t), e2 = b * (x - b * b * t), m = max(0, e1, e2, e1 + e2); return m + log(exp(-m) + exp(e1 - m) + exp(e2 - m) + A * exp(e1 + e2 - m)); };
  return dt => {
    const { a, b } = v; t += dt * .95; const V = (a * a + b * b) / 2, D = a * a - b * b; if (t * D / 2 > 13) t = -26 / D; const h = .04, u = x => 2 * (lnF(x + h, t, a, b) - 2 * lnF(x, t, a, b) + lnF(x - h, t, a, b)) / h / h, X = x => L.W * (x + 15) / 30, y0 = L.H * .8, k = L.H * .56 / 3, P = muestra(-15, 15, 260, x => [X(x), y0 - u(x + V * t) * k]);
    const g = L.g.createLinearGradient(0, L.H * .15, 0, L.H); g.addColorStop(0, L.B); g.addColorStop(.6, L.A); g.addColorStop(1, L.N); L.g.globalAlpha = .8; L.rell([...P, [L.W, L.H], [0, L.H]], g); L.g.globalAlpha = 1; L.luz(P, L.T, 2.6); L.dato('La ola alta adelanta a la baja y ninguna se rompe');
  };
}, 'Dos olas solitarias se cruzan y salen intactas, como si fueran partículas. Lo normal sería que se deshicieran.');

def('kovalev', [['n', 'Energía inicial del giro', .4, 3, 1.6, .01, 1]], (L, v) => {
  let y = [v.n * .5, .2, v.n, .5, 0, sqrt(.75)]; const E = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].map(a => [...a]), P = [], n = a => { const m = hypot(...a); return a.map(x => x / m); }, x = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; let e1 = [cos(.5), 0, -sin(.5)], e3 = [sin(.5), 0, cos(.5)], e2 = x(e3, e1); L.el = .35;
  const g0 = () => [e1[2], e2[2], e3[2]];
  return dt => {
    L.gira(dt, .05); const N = 6, h = dt * 1.5 / N; for (let i = 0; i < N; i++) { const g = g0(); let [p, q, r] = y; const F = w => { const [p, q, r] = w; return [q * r / 2, -(p * r) / 2 - g[2] * 1.4 / 2, g[1] * 1.4]; }; const w = rk(F, [p, q, r], h), o = w.map((z, i) => (z + y[i]) / 2); y = w; const W = [0, 1, 2].map(i => o[0] * e1[i] + o[1] * e2[i] + o[2] * e3[i]); e1 = n(e1.map((z, i) => z + x(W, e1)[i] * h)); e3 = e3.map((z, i) => z + x(W, e3)[i] * h); const d = e1.reduce((s, z, i) => s + z * e3[i], 0); e3 = n(e3.map((z, i) => z - d * e1[i])); e2 = x(e3, e1); }
    const k = L.s * .33, V = (a, b, c) => L.v3(...[0, 1, 2].map(i => a * e1[i] + b * e2[i] + c * e3[i]), k, L.cy); guarda(P, e1.map((z, i) => z * .55 + e3[i] * .95), 700); L.cola(P.map(p => L.v3(...p, k, L.cy)), L.A, 1.8, 26);
    const R = rango(41, i => i / 40 * TAU); L.rell(R.map(a => V(.8 * cos(a), .8 * sin(a), 0)), al(L.B, .5)); L.l(R.map(a => V(.8 * cos(a), .8 * sin(a), 0)), L.B, 3); for (let i = 0; i < 8; i++) L.l([V(0, 0, 0), V(.8 * cos(i * PI / 4), .8 * sin(i * PI / 4), 0)], al(L.T, .3), 1.2); L.l([V(0, 0, -.6), V(0, 0, .95)], L.T, 5); const m = V(.55, 0, 0); L.bola(m[0], m[1], 11, L.C); L.p(L.cx, L.cy, 5, L.T, 2); L.p(...V(.55, 0, .95).slice(0, 2), 4, L.A);
  };
}, 'Una peonza sujeta por su centro y con el peso (la bola dorada) a un lado. Parece caótica, pero es exactamente resoluble. Arrastra para girar.', true);

const hermite = (n, x) => { let a = exp(-x * x / 2) / PI ** .25, b = sqrt(2) * x * a; if (!n) return a; for (let k = 1; k < n; k++) [a, b] = [b, sqrt(2 / (k + 1)) * x * b - sqrt(k / (k + 1)) * a]; return b; };
def('escalera', [['n', 'Peldaño n', 0, 7, 2, 1]], (L, v) => {
  let z = v.n;
  return (dt, t) => {
    z += (v.n - z) * min(1, dt * 4); const q = [20, 16, L.W - 40, L.H - 32], X = x => q[0] + (x + 5.2) / 10.4 * q[2], Y = e => q[1] + q[3] - e / 8.9 * q[3]; L.luz(muestra(-4.2, 4.2, 100, x => [X(x), Y(x * x / 2)]), al(L.T, .7), 1.8);
    for (let n = 0; n < 8; n++) { const e = n + .5, a = n === v.n, w = sqrt(2 * e); L.l([[X(-w), Y(e)], [X(w), Y(e)]], al(L.A, a ? .9 : .3), a ? 2 : 1.2); if (!a) L.l(muestra(-4.2, 4.2, 160, x => [X(x), Y(e + .5 * hermite(n, x))]), al(L.A, .22), 1.2); L.t('n = ' + n, X(5.15) + 6, Y(e) - 10, a ? L.C : al(L.T, .5), 13, 'right'); }
    const a = floor(z), b = min(a + 1, 7), f = z - a, psi = x => mez(hermite(a, x), hermite(b, x), f), e = z + .5, c = cos(t * 2.2); L.rell([[X(-4.3), Y(e)], ...muestra(-4.3, 4.3, 200, x => [X(x), Y(e + .62 * psi(x) * c)]), [X(4.3), Y(e)]], al(L.C, .35)); L.luz(muestra(-4.3, 4.3, 200, x => [X(x), Y(e + .62 * psi(x) * c)]), L.C, 2.6); L.f(X(-4.7), Y(e + .1), X(-4.7), Y(e + .95), L.B, 2.6); L.t('A₊', X(-4.7) + 18, Y(e + .6), L.B, 15, 'center', true);
  };
}, 'Los estados del oscilador forman una escalera de peldaños iguales. Un operador te sube uno; el otro te baja.');
