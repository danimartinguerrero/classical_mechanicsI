// Modelos de Mecánica
def('canon', [['v', 'Velocidad de disparo', .5, 1.6, 1, .01, 1]], (L, v) => {
  const est = estrellas(L); let y, P, fin = 0, r = 1; const lanza = () => { y = [0, 1.16, v.v / sqrt(1.16), 0]; P = [[0, 1.16]]; fin = 0; }; lanza();
  return dt => {
    const k = L.s * .21, q = z => [L.cx + z[0] * k, L.cy - z[1] * k]; est();
    if (!fin) { for (let i = 0; i < 5; i++) y = rk(q => { const c = hypot(q[0], q[1]) ** 3; return [q[2], q[3], -q[0] / c, -q[1] / c]; }, y, dt * .28); r = hypot(y[0], y[1]); guarda(P, [y[0], y[1]], 420); if (r < 1 || r > 7) fin = .01; }
    else if ((fin += dt) > 1.3) lanza();
    L.p(L.cx, L.cy, k * 1.09, al(L.A, .13)); L.bola(L.cx, L.cy, k, L.A); L.cola(P.map(q), L.C, 2.6);
    L.rec(L.cx - 5, L.cy - k * 1.17, 10, k * .18, al(L.T, .8), 2); if (r < 7) L.p(...q(y), 6, L.C, 2.6);
    L.dato(v.v < .93 ? 'Cae al suelo' : v.v < 1.414 ? 'Cae sin llegar nunca: órbita' : 'Se escapa para siempre');
  };
}, 'Un cañón en una montaña altísima. Cambia la velocidad: la bala cae, orbita o se escapa.');

def('kepler', [['e', 'Excentricidad', 0, .85, .55, .01]], (L, v, p) => {
  let M = 0; const est = estrellas(L);
  return dt => {
    est(); M += dt * TAU / 7; const e = v.e, b = sqrt(1 - e * e), a = min(L.W * .42, L.H * .41 / b), o = E => [L.cx + a * cos(E), L.cy - a * b * sin(E)];
    const f = [o(0)[0] - a * (1 - e), L.cy], n = 10, act = floor(((M / TAU) % 1) * n);
    if (p.areas) for (let i = 0; i < n; i++) L.rell([f, ...muestra(kep(TAU * i / n, e), i === n - 1 ? TAU : kep(TAU * (i + 1) / n, e), 16, o)], i === act ? al(L.C, .5) : al(L.A, i % 2 ? .1 : .22));
    L.l(muestra(0, TAU, 160, o), al(L.A, .55), 1.6); const E = kep(M % TAU, e), q = o(E), q2 = o(E + .01), u = hypot(q2[0] - q[0], q2[1] - q[1]) || 1, vel = sqrt((1 + e * cos(E)) / (1 - e * cos(E)));
    if (!p.areas) L.cola(muestra(E - 2.2, E, 50, o), L.A, 4); L.l([f, q], al(L.T, .4), 1.2); L.p(...f, 13, L.C, 3); L.bola(...f, 13, L.C);
    L.f(...q, q[0] + (q2[0] - q[0]) / u * vel * L.s * .14, q[1] + (q2[1] - q[1]) / u * vel * L.s * .14, L.B, 2.5); L.bola(...q, 9, L.A);
    if (p.areas) L.dato('Cada sector: misma área, mismo tiempo');
  };
}, 'La flecha es la velocidad: el planeta acelera al acercarse a la estrella y se frena al alejarse.');

def('pendulo', [['a', 'Amplitud (grados)', 5, 170, 60, 1, 1]], (L, v) => {
  let y = [v.a * PI / 180, 0], T = 0; const w = 2.2, P = [], H = [];
  return dt => {
    for (let i = 0; i < 6; i++) y = rk(q => [q[1], -w * w * sin(q[0])], y, dt / 6); T += dt;
    const [q, g] = L.dos(.46, 18), c = [q[0] + q[2] / 2, q[1] + q[3] * (v.a > 95 ? .5 : .16)], l = min(q[2] * .46, q[3] * (v.a > 95 ? .44 : .74)), h = v.a * PI / 180 * cos(w * T), pos = a => [c[0] + l * sin(a), c[1] + l * cos(a)];
    guarda(P, pos(y[0]), 70); L.cola(P, L.A, 5); L.l([c, pos(h)], al(L.T, .25), 1.2); L.p(...pos(h), 8, al(L.T, .3)); L.l([c, pos(y[0])], L.T, 2); L.p(...c, 4, L.T); L.bola(...pos(y[0]), 15, L.A);
    guarda(H, [T, y[0], h], 700); g[1] += 26; g[3] -= 26; const E = L.ejes(g, [max(0, T - 9), max(9, T)], [-3.1, 3.1], 't', 'θ', true); L.recorta(g, () => { L.l(H.map(h => [E.X(h[0]), E.Y(h[2])]), al(L.T, .35), 1.6); L.luz(H.map(h => [E.X(h[0]), E.Y(h[1])]), L.A, 2.4); });
    L.dato('Periodo real: ' + num(1 / agm(1, cos(v.a * PI / 360)), 3) + ' veces el de oscilaciones pequeñas');
  };
}, 'En color, el péndulo real; en gris, el ideal de los libros. Con poca amplitud van a la par; con mucha, se separan.');

def('cm', [['m', 'Masa de la cabeza', 1, 8, 4, .1]], (L, v) => {
  let t = 0;
  return dt => {
    t += dt; const D = 2.7, u = (t % (D + .7)) / D, l = L.s * .3, f = v.m / (v.m + 1), pos = u => { const x = L.W * mez(-.02, 1.02, u), y = L.H * (.86 - 2.7 * u * (1 - u)) , a = -1 + 11 * u, c = [cos(a), sin(a)]; return { c: [x, y], a: [x + c[0] * l * (1 - f), y + c[1] * l * (1 - f)], b: [x - c[0] * l * f, y - c[1] * l * f] }; }, w = min(u, 1), S = muestra(0, w, 90, pos), q = pos(u);
    L.l(muestra(0, 1, 60, u => pos(u).c), al(L.C, .25), 1.5, false, [4, 7]); L.cola(S.map(s => s.b), al(L.B, .7), 2); L.cola(S.map(s => s.a), al(L.A, .7), 2); L.luz(S.map(s => s.c), L.C, 2.4);
    L.l([q.a, q.b], L.T, 6); L.bola(...q.b, 7, L.B); L.bola(...q.a, 10 + v.m * 1.7, L.A); L.p(...q.c, 5, L.C, 2.6); L.dato('Centro de masas', 0, L.C); L.dato('Cabeza', 1, L.A); L.dato('Mango', 2, L.B);
  };
}, 'El martillo da vueltas sin orden aparente, pero un punto suyo dibuja una parábola perfecta.');

def('patinador', [['r', 'Brazos (cerca o lejos)', .3, 1, 1, .01]], (L, v) => {
  let a = 0, r = 1; const P = []; L.el = .3;
  return dt => {
    r += (v.r - r) * min(1, dt * 4); const I = .12 + r * r, w = 1.7 / I; a += w * dt; L.gira(dt, 0); const k = L.s * .34, cy = L.H * .56, cx = L.cx - L.W * .1, V = (x, y, z) => L.v3(x, y, z, k, cy, cx);
    L.rell(muestra(0, TAU, 50, t => V(1.15 * cos(t), 1.15 * sin(t), -.95)), al(L.A, .1)); L.l(muestra(0, TAU, 60, t => V(1.15 * cos(t), 1.15 * sin(t), -.95)), al(L.A, .5), 1.4);
    const m = s => V(s * r * cos(a), s * r * sin(a), .12); guarda(P, [a, r], 26); for (const s of [1, -1]) L.cola(P.map(q => V(s * q[1] * cos(q[0]), s * q[1] * sin(q[0]), .12)), L.B, 6);
    L.l([V(0, 0, -.95), V(0, 0, -.25)], L.T, 7); L.l([V(0, 0, -.3), V(0, 0, .16)], L.A, 20); L.bola(...V(0, 0, .5).slice(0, 2), k * .15, L.T);
    for (const s of [1, -1].sort((x, y) => m(y)[2] - m(x)[2])) { L.l([V(0, 0, .12), m(s)], L.T, 5); L.bola(m(s)[0], m(s)[1], 13 * m(s)[3], L.B); }
    const h = L.H * .56, y = L.H * .22, x = L.W - 142; L.barra(x, y, 22, h, I / 1.2, L.B, 'I', num(I)); L.barra(x + 46, y, 22, h, w / 9, L.A, 'ω', num(w, 1)); L.barra(x + 92, y, 22, h, .5, L.C, 'L', num(1.7));
  };
}, 'Encoge los brazos: el momento de inercia I baja, el giro ω sube y su producto L no cambia.', true);

def('pozo', [['E', 'Energía', .1, 1.5, .85, .01, 1], ['g', 'Rozamiento', 0, .6, .05, .01]], (L, v, p) => {
  const U = x => (.32 * (x * x - 2) ** 2 + .16 * x + .28) / 1.5, dU = x => (U(x + 1e-3) - U(x - 1e-3)) / 2e-3; let y = [-1.45, sqrt(max(0, 2 * (v.E - U(-1.45))))];
  return dt => {
    for (let i = 0; i < 6; i++) y = rk(q => [q[1], -dU(q[0]) * 2.2 - v.g * q[1]], y, dt / 6 * 1.5);
    const q = [14, L.H * .12, L.W - 90, L.H * .82], X = x => q[0] + (x + 2.35) / 4.7 * q[2], Y = u => q[1] + q[3] * (1 - u / 1.75), c = muestra(-2.35, 2.35, 160, x => [X(x), Y(U(x))]), T = y[1] ** 2 / 4.4, e = T + U(y[0]);
    L.recorta(q, () => { L.rell([...c, [X(2.35), Y(0)], [X(-2.35), Y(0)]], al(L.A, .16)); L.luz(c, L.A, 2.6); }); L.l([[X(-2.35), Y(e)], [X(2.35), Y(e)]], L.C, 1.6, false, [6, 7]); L.t('energía total', X(0.55), Y(e) + 14, L.C, 13, 'center');
    L.bola(X(y[0]), Y(U(y[0])) - 13, 13, L.B); const h = L.H * .6; L.barra(L.W - 62, L.H * .18, 18, h, T / 1.6, L.B, 'T'); L.barra(L.W - 32, L.H * .18, 18, h, U(y[0]) / 1.6, L.A, 'U');
  };
}, 'La altura del paisaje es la energía potencial U. Lo que la bola baja en U lo gana en movimiento, T.');

def('choque', [['m', 'Masa de la bola roja', .3, 6, 2.5, .1, 1], ['e', 'Rebote (restitución)', 0, 1, 1, .01, 1]], (L, v) => {
  let x = [.22, .7], w = [.42, -.16], fl = 0, q = [0, 0], t = 0; const m = [1, v.m], ini = [...w];
  return dt => {
    const r = [18, 18 * cbrt(v.m)], y0 = L.H * .46, W = L.W - 32; t += dt; fl = max(0, fl - dt * 2.4);
    for (let i = 0; i < 2; i++) { x[i] += w[i] * dt; const R = r[i] / W; if (x[i] < R) { x[i] = R; w[i] = abs(w[i]); } if (x[i] > 1 - R) { x[i] = 1 - R; w[i] = -abs(w[i]); } }
    if (x[1] - x[0] < (r[0] + r[1]) / W && w[0] > w[1]) { const V = (m[0] * w[0] + m[1] * w[1]) / (m[0] + m[1]), d = w[0] - w[1]; w = [V - v.e * d * m[1] / (m[0] + m[1]), V + v.e * d * m[0] / (m[0] + m[1])]; fl = 1; q = [16 + x[0] * W + r[0], y0]; }
    L.l([[16, y0 + r[1] + 2], [L.W - 16, y0 + r[1] + 2]], al(L.T, .3), 2); if (fl > 0) L.aro(q[0], q[1], 14 + (1 - fl) * 60, al(L.C, fl * .8), 2.5);
    x.forEach((a, i) => { const X = 16 + a * W, Y = y0 + r[1] - r[i]; L.bola(X, Y, r[i], i ? L.B : L.A); L.f(X, Y - r[i] - 14, X + w[i] * L.W * .42, Y - r[i] - 14, i ? L.B : L.A, 3); });
    const K = m[0] * w[0] ** 2 + m[1] * w[1] ** 2, K0 = m[0] * ini[0] ** 2 + m[1] * ini[1] ** 2; L.t('Energía cinética que queda', 16, L.H - 48, L.T, 14, 'left'); L.rec(16, L.H - 32, L.W - 32, 12, al(L.T, .12), 6); L.rec(16, L.H - 32, max(12, (L.W - 32) * K / K0), 12, L.C, 6);
    if (v.e < 1 && K / K0 < .02 || t > 40) { x = [.22, .7]; w = [...ini]; t = 0; }
  };
}, 'Con rebote 1 el choque es elástico y la energía cinética no se pierde. Bájalo y verás cómo se gasta.');

def('embudo', [['w', 'Empujón lateral', .35, 1.05, .72, .01, 1]], (L, v) => {
  const U = r => -.95 / sqrt(r * r + .1), P = []; let y = [1.25, 0, 0, v.w]; L.el = .75;
  return dt => {
    L.gira(dt, .1); for (let i = 0; i < 5; i++) y = rk(q => { const r2 = q[0] ** 2 + q[1] ** 2 + .1, c = -.95 / r2 ** 1.5; return [q[2], q[3], c * q[0], c * q[1]]; }, y, dt * .32);
    const k = L.s * .29, cy = L.H * .32, z = (a, b) => max(-2.6, U(hypot(a, b))) * .75; guarda(P, [y[0], y[1]], 340);
    L.malla(z, [-1.6, 1.6], [-1.6, 1.6], 22, u => mixc(L.B, L.N, lim(.25 + (u + 2) / 1.9, 0, .86)), k, cy, .13); L.cola(P.map(q => L.v3(q[0], q[1], z(q[0], q[1]) + .05, k, cy)), L.C, 3); const b = L.v3(y[0], y[1], z(y[0], y[1]) + .08, k, cy); L.bola(b[0], b[1], 9, L.C);
  };
}, 'La bola siempre tira hacia el centro del embudo; el empujón lateral hace que dé vueltas en vez de caer. Arrastra para girar.', true);

def('pdoble', [['n', 'Número de copias', 1, 90, 45, 1, 1], ['a', 'Ángulo inicial', 60, 175, 128, 1, 1]], (L, v) => {
  const g = 9.8, S = rango(v.n, i => [v.a * PI / 180, v.a * PI / 180 + .25 + i * 4e-4, 0, 0]), P = [];
  const f = q => { const d = q[0] - q[1], D = 3 - cos(2 * d); return [q[2], q[3], (-3 * g * sin(q[0]) - g * sin(q[0] - 2 * q[1]) - 2 * sin(d) * (q[3] ** 2 + q[2] ** 2 * cos(d))) / D, 2 * sin(d) * (2 * q[2] ** 2 + 2 * g * cos(q[0]) + q[3] ** 2 * cos(d)) / D]; };
  let t = 0;
  return dt => {
    t += dt; const l = L.s * .225, c = [L.cx, L.H * .47]; for (let i = 0; i < S.length; i++) for (let k = 0; k < 4; k++) S[i] = rk(f, S[i], dt / 4);
    const X = S.map(q => { const a = [c[0] + l * sin(q[0]), c[1] + l * cos(q[0])]; return [a, [a[0] + l * sin(q[1]), a[1] + l * cos(q[1])]]; });
    guarda(P, X[0][1], 80); L.g.globalAlpha = v.n > 1 ? .55 : 1; X.forEach((q, i) => L.l([c, q[0], q[1]], iris(i / v.n), 1.5)); L.g.globalAlpha = 1; if (v.n < 4) L.cola(P, L.A, 4); X.forEach((q, i) => L.p(...q[1], v.n > 3 ? 3.5 : 10, iris(i / v.n))); L.p(...c, 4, L.T);
    if (v.n > 1) L.dato('Diferencia inicial entre vecinos: 0,02°'); if (t > 26) { t = 0; S.forEach((q, i) => S[i] = [v.a * PI / 180, v.a * PI / 180 + .25 + i * 4e-4, 0, 0]); }
  };
}, 'Cada color es un péndulo doble que empieza casi igual que su vecino. En unos segundos no se parecen en nada.');

def('lagrange3', [['m', 'Masa del planeta (%)', .3, 8, 2, .1, 1]], (L, v) => {
  const mu = v.m / 100, W = (x, y) => (x * x + y * y) / 2 + (1 - mu) / hypot(x + mu, y) + mu / hypot(x - 1 + mu, y), h = 1e-4, gx = (x, y) => (W(x + h, y) - W(x - h, y)) / 2 / h, gy = (x, y) => (W(x, y + h) - W(x, y - h)) / 2 / h;
  const bis = (a, b) => { const s = sign(gx(a, 0)); for (let i = 0; i < 50; i++) { const m = (a + b) / 2; if (sign(gx(m, 0)) === s) a = m; else b = m; } return a; };
  const Q = [[bis(.3, 1 - mu - .02), 0], [bis(1 - mu + .02, 2), 0], [bis(-1.8, -.6), 0], [.5 - mu, sqrt(3) / 2], [.5 - mu, -sqrt(3) / 2]];
  const A = [54, -65, 68, -51].map(g => [cos(g * PI / 180) - mu, sin(g * PI / 180)]).map((q, i) => ({ y: [...q, 0, 0], P: [], c: i % 2 }));
  return dt => {
    const k = L.s * .335, X = q => [L.cx + q[0] * k, L.cy - q[1] * k];
    L.capa('niv', () => { const F = (a, b) => W((a * L.W - L.cx) / k, -(b * L.H - L.cy) / k); L.nivel([0, 0, L.W, L.H], 130, 110, F, [1.505, 1.53, 1.56, 1.6, 1.66, 1.75, 1.9, 2.15].map(z => z + mu * .4), (z, i) => al(L.A, .2 + i * .07), 1.2); });
    if (L.m.clic && A.length < 12) A.push({ y: [(L.m.x - L.cx) / k, -(L.m.y - L.cy) / k, 0, 0], P: [], c: 2 });
    A.forEach(a => { for (let i = 0; i < 6; i++) { a.y = rk(q => [q[2], q[3], 2 * q[3] + gx(q[0], q[1]), -2 * q[2] + gy(q[0], q[1])], a.y, dt * .5); if (hypot(a.y[0] + mu, a.y[1]) < .08 || hypot(a.y[0] - 1 + mu, a.y[1]) < .02 || hypot(...a.y) > 6) a.fin = 1; } guarda(a.P, X(a.y), 260); });
    for (let i = A.length; i--;) if (A[i].fin) A.splice(i, 1);
    A.forEach(a => { const c = [L.C, L.C, L.T][a.c]; L.cola(a.P, c, 2); L.p(...X(a.y), 4, c, 2.4); }); L.bola(...X([-mu, 0]), 17, L.C); L.bola(...X([1 - mu, 0]), 5 + v.m * .6, L.A);
    Q.forEach((q, i) => { const p = X(q); L.l([[p[0] - 5, p[1]], [p[0] + 5, p[1]]], L.B, 2.2); L.l([[p[0], p[1] - 5], [p[0], p[1] + 5]], L.B, 2.2); L.t('L' + '₁₂₃₄₅'[i], p[0] + (i < 1 ? -14 : 15), p[1] - 14, L.B, 14); });
  };
}, 'Visto desde un sistema que gira con el planeta. Toca el dibujo para soltar un asteroide.', true);

def('cohete', [['u', 'Velocidad de los gases (km/s)', 1.5, 4.5, 3, .1, 1]], (L, v) => {
  const est = estrellas(L, 90), H = []; let t = 0, y = 0; const G = [];
  return dt => {
    t += dt; const T = 7.5, c = t % (T + 2.4), q = c < T, m = 1 - .85 * min(c / T, 1), V = v.u * log(1 / m); if (c < dt * 1.5) H.length = 0; y += V * dt * .06; est(y);
    const x = L.cx - L.W * .2, b = L.H * .2 , h = L.H * .4, w = h * .2, Y = b + h + sin(t * 9) * .6; if (q) for (let i = 0; i < 4; i++) G.push([x + azar(-w * .16, w * .16), Y + h * .07, azar(-26, 26), azar(170, 260) * v.u / 3, 0]);
    for (let i = G.length; i--;) { const g = G[i]; g[4] += dt * 1.5; g[0] += g[2] * dt; g[1] += g[3] * dt; if (g[4] > 1) G.splice(i, 1); }
    L.suma(() => G.forEach(g => L.p(g[0], g[1], 2 + g[4] * 9, al(mezc2(L.C, L.B, g[4]), .32 * (1 - g[4])))));
    const F = [[x - w * .3, Y], [x - w * .42, Y + h * .06], [x + w * .42, Y + h * .06], [x + w * .3, Y]]; L.rell(F, '#8a93a3'); for (const s of [1, -1]) L.rell([[x + s * w * .5, Y - h * .2], [x + s * w * 1.05, Y + h * .03], [x + s * w * .5, Y]], L.B);
    const cu = [...muestra(0, 1, 16, u => [x - w * .5 * sin(u * PI / 2), b + h * .26 * (1 - cos(u * PI / 2))]), [x - w * .5, Y], [x + w * .5, Y], ...muestra(1, 0, 16, u => [x + w * .5 * sin(u * PI / 2), b + h * .26 * (1 - cos(u * PI / 2))])];
    L.rell(cu, '#f4f6fa'); L.g.save(); L.ruta(cu, true); L.g.clip(); L.rec(x + w * .18, b, w, h + 9, 'rgba(20,30,50,.14)'); L.g.restore(); L.l(cu, '#1c2433', 2, true); L.p(x, b + h * .25, w * .18, '#1c2433'); L.p(x, b + h * .25, w * .12, L.A); const d = h * .52; L.rec(x - w * .24, Y - d - h * .06, w * .48, d, '#d5dae4', 5); L.rec(x - w * .24, Y - h * .06 - d * (m - .15) / .85, w * .48, max(.1, d * (m - .15) / .85), L.C, 5);
    if (q) H.push([c, m, V]); const e = L.ejes([L.W * .54, L.H * .16, L.W * .4, L.H * .66], [0, T], [0, 9], 't', '', false); L.luz(H.map(h => [e.X(h[0]), e.Y(h[1] * 8.4)]), L.C, 2.2); L.luz(H.map(h => [e.X(h[0]), e.Y(h[2])]), L.A, 2.2);
    L.t('masa', e.X(T) , e.Y(1.9), L.C, 14, 'right'); L.t('velocidad ' + num(V, 1) + ' km/s', L.W * .94, L.H * .1, L.A, 14, 'right');
  };
}, 'El depósito se vacía a ritmo constante, pero la velocidad crece cada vez más deprisa: queda menos cohete que empujar.');

def('binaria', [['m', 'Masa menor / masa mayor', .08, 1, .4, .01]], (L, v) => {
  let M = 0; const est = estrellas(L, 40);
  return dt => {
    est(); M += dt * 1.3; const [q, g] = L.dos(.5, 14), e = .42, b = sqrt(1 - e * e), o = E => [cos(E) - e, -b * sin(E)], E = kep(M % TAU, e), r = o(E), f2 = 1 / (1 + v.m), f1 = v.m / (1 + v.m), k = min(q[2], q[3] * 1.05) * .33;
    [[q, 1], [g, 0]].forEach(([c, d]) => {
      const x = c[0] + c[2] / 2 + k * e * .6, y = c[1] + c[3] / 2 + 8, P = (s, E) => { const r = o(E); return [x + r[0] * k * s, y + r[1] * k * s]; };
      if (d) { L.l(muestra(0, TAU, 90, E => P(f2, E)), al(L.B, .4), 1.4); L.l(muestra(0, TAU, 90, E => P(-f1, E)), al(L.A, .4), 1.4); L.cola(muestra(E - 1.6, E, 30, E => P(f2, E)), L.B, 3); L.cola(muestra(E - 1.6, E, 30, E => P(-f1, E)), L.A, 3); L.l([P(f2, E), P(-f1, E)], al(L.T, .4), 1.3); L.p(x, y, 3.5, L.C, 2.4); L.bola(...P(f2, E), 5 + 9 * cbrt(v.m), L.B); L.bola(...P(-f1, E), 14, L.A); }
      else { L.l(muestra(0, TAU, 90, E => P(1, E)), al(L.C, .4), 1.4); L.cola(muestra(E - 1.6, E, 30, E => P(1, E)), L.C, 3); L.l([[x, y], P(1, E)], al(L.T, .4), 1.3); L.l([[x - 5, y - 5], [x + 5, y + 5]], L.T, 2); L.l([[x - 5, y + 5], [x + 5, y - 5]], L.T, 2); L.bola(...P(1, E), 4 + 10 * cbrt(v.m / (1 + v.m)), L.C); }
      L.t(d ? 'Dos cuerpos' : 'Uno solo, de masa μ', c[0] + c[2] / 2, c[1] + 8, L.T, 14);
    });
  };
}, 'A un lado, dos estrellas que giran en torno a su centro de masas; al otro, el problema equivalente con un solo cuerpo.');

def('tmenosv', [['a', 'Amplitud (grados)', 20, 170, 100, 1, 1]], (L, v) => {
  let y = [v.a * PI / 180, 0], T = 0; const H = [], g = 4;
  return dt => {
    for (let i = 0; i < 6; i++) y = rk(q => [q[1], -g * sin(q[0])], y, dt / 6); T += dt; const K = y[1] ** 2 / 2, U = g * (1 - cos(y[0])); guarda(H, [T, K, U], 520);
    const [q, e] = L.dos(.42, 18), c = [q[0] + q[2] / 2, q[1] + q[3] * .5], l = min(q[2] * .42, q[3] * .4), b = [c[0] + l * sin(y[0]), c[1] + l * cos(y[0])]; L.l(muestra(-v.a, v.a, 50, d => [c[0] + l * sin(d * PI / 180), c[1] + l * cos(d * PI / 180)]), al(L.T, .25), 1.2, false, [3, 6]); L.l([c, b], L.T, 2); L.p(...c, 4, L.T); L.bola(...b, 14, L.A);
    const E = L.ejes(e, [max(0, T - 7), max(7, T)], [-8.4, 8.4], 't', '', true), D = (i, c, w) => L.recorta(e, () => L.luz(H.map(h => [E.X(h[0]), E.Y(i === 3 ? h[1] - h[2] : h[i])]), c, w));
    L.recorta(e, () => L.rell([[E.X(H[0][0]), E.Y(0)], ...H.map(h => [E.X(h[0]), E.Y(h[1] - h[2])]), [E.X(T), E.Y(0)]], al(L.C, .16))); D(1, L.B, 1.7); D(2, L.A, 1.7); D(3, L.C, 3); L.t('T', e[0] + 26, e[1] + 6, L.B, 15, 'left', true); L.t('V', e[0] + 52, e[1] + 6, L.A, 15, 'left', true); L.t('L = T − V', e[0] + 80, e[1] + 6, L.C, 15, 'left', true);
  };
}, 'La energía cinética T y la potencial V se turnan. El lagrangiano es su resta, y el área que barre es la acción.');

def('accion', [['k', 'Forma de la desviación', 1, 5, 1, 1], ['a', 'Tamaño de la desviación', 0, 1, .7, .01]], (L, v) => (dt, t) => {
  const [q, g] = L.dos(.58, 20), E = L.ejes(q, [0, 1], [-.35, 1.5], 't', 'x'), y = (u, a) => 4 * .95 * u * (1 - u) + a * .5 * sin(v.k * PI * u), a = v.a * sin(t * .9), S = a => (a * .5 * v.k * PI) ** 2 / 4;
  L.recorta(q, () => { for (let i = -6; i <= 6; i++) if (i) L.l(muestra(0, 1, 60, u => [E.X(u), E.Y(y(u, i / 6 * v.a))]), al(L.T, .15), 1.2); L.luz(muestra(0, 1, 80, u => [E.X(u), E.Y(y(u, a))]), L.B, 2.2); L.luz(muestra(0, 1, 80, u => [E.X(u), E.Y(y(u, 0))]), L.A, 3); });
  const u = (t * .35) % 1; L.bola(E.X(u), E.Y(y(u, 0)), 9, L.A); L.bola(E.X(u), E.Y(y(u, a)), 7, L.B); for (const x of [0, 1]) L.p(E.X(x), E.Y(0), 5, L.T);
  const m = max(S(1) * 1.1, .5), F = L.ejes(g, [-1.1, 1.1], [-.3 * m, m], 'desviación', 'acción S'); L.fn(F, S, -1.1, 1.1, al(L.T, .6), 1.8, 80, false); L.p(F.X(0), F.Y(0), 6, L.A, 2.6); L.bola(F.X(a), F.Y(S(a)), 8, L.B);
}, 'Entre salida y llegada hay infinitos caminos. La naturaleza toma el azul, donde la acción no varía si lo tuerces un poco.');

def('apsidal', [['f', 'Ángulo apsidal (grados)', 95, 260, 200, 1, 1]], (L, v) => {
  let f = 0; const P = [], K = 180 / v.f, e = .52, est = estrellas(L, 40), rm = 1 / (1 + e), rM = 1 / (1 - e);
  return dt => {
    est(); const k = L.s * .4 / rM, c = [L.cx, L.cy + 14], X = (r, f) => [c[0] + r * k * cos(f), c[1] - r * k * sin(f)], R = f => 1 / (1 + e * cos(K * f)); for (let i = 0; i < 8; i++) { f += dt / 8 * 2.1 / R(f) ** 2; guarda(P, X(R(f), f), 2600); }
    const F = v.f * PI / 180; L.rell([c, ...muestra(0, F, 60, a => X(R(a), a))], al(L.C, .16)); L.aro(...c, k * rm, al(L.T, .28), 1.2); L.aro(...c, k * rM, al(L.T, .28), 1.2); L.cola(P, L.A, 2, 30);
    L.l([c, X(rm, 0)], L.B, 2.4); L.l([c, X(rM, F)], L.B, 2.4); L.l(muestra(0, F, 40, a => X(.36, a)), L.C, 2.4); L.t('Φ', ...X(.55, F / 2), L.C, 18, 'center', true); L.bola(...c, 9, L.C); L.bola(...X(R(f), f), 8, L.A);
    const n = 360 / v.f, cer = abs(n * 12 / 2 - round(n * 12 / 2)) < 1e-6; L.dato('Φ = ' + v.f + '°'); L.dato(v.f === 180 ? 'Elipse de Kepler' : v.f === 90 ? 'Elipse centrada' : 'La órbita gira ' + (v.f * 2 - 360 > 0 ? '+' : '−') + abs(v.f * 2 - 360) + '° por vuelta', 1);
  };
}, 'El sector va del punto más cercano al más lejano. Si ese ángulo no es una fracción de vuelta, la órbita nunca se cierra.');

def('bertrand', [['n', 'Exponente n de la fuerza F ∝ rⁿ', -2.5, 1.5, -1.2, .05, 1]], (L, v) => {
  let y = [1, 0, 0, .6]; const P = [];
  return dt => {
    const k = L.s * .44, X = q => [L.cx + q[0] * k, L.cy + 4 - q[1] * k]; for (let i = 0; i < 10; i++) { y = rk(q => { const r = hypot(q[0], q[1]), c = -(r ** (v.n - 1)); return [q[2], q[3], c * q[0], c * q[1]]; }, y, dt * .22); guarda(P, X(y), 3200); }
    const b = abs(v.n + 2) < .01 || abs(v.n - 1) < .01; L.aro(L.cx, L.cy + 4, k, al(L.T, .2), 1.2); L.cola(P, b ? L.C : L.A, b ? 3 : 1.8, 30); L.p(L.cx, L.cy + 4, 6, L.B, 2.6); L.bola(...X(y), 8, b ? L.C : L.A); L.dato('n = ' + num(v.n)); L.dato(abs(v.n + 2) < .01 ? 'Gravedad: se cierra siempre' : abs(v.n - 1) < .01 ? 'Muelle: se cierra siempre' : 'No se cierra', 1, b ? L.C : L.T);
  };
}, 'Prueba todos los exponentes. Solo con n = −2 y n = 1 la órbita vuelve exactamente al punto de partida.');

def('braquis', [], (L, v) => {
  const th = 3.6, a = 1 / (1 - cos(th)), x1 = a * (th - sin(th)), W = x1, r0 = (W * W + 1) / 2, C = [
    { n: 'Recta', c: L.T, P: muestra(0, 1, 300, u => [W * u, u]) }, { n: 'Parábola', c: L.B, P: muestra(0, 1, 300, u => [W * u * u, u]) },
    { n: 'Por abajo', c: L.C, P: muestra(0, 1, 400, u => { const s = 1.6; return u < .5 ? [W * .02 * u * 2 + W * .16 * (2 * u) ** 3, 1.15 * (1 - (1 - 2 * u) ** 2)] : [W * .18 + W * .82 * (2 * u - 1), 1.15 - .15 * suave(u, .5, 1)]; }) }, { n: 'Cicloide', c: L.A, P: muestra(0, th, 300, t => [a * (t - sin(t)), a * (1 - cos(t))]) }];
  C.forEach(c => { let t = 0; c.T = [0]; for (let i = 1; i < c.P.length; i++) { const p = c.P[i - 1], q = c.P[i]; t += 2 * hypot(q[0] - p[0], q[1] - p[1]) / (sqrt(2 * max(p[1], 0)) + sqrt(2 * q[1])); c.T.push(t); } c.t = t; });
  const M = max(...C.map(c => c.t)); let t = 0;
  return dt => {
    t += dt * .95; const u = t % (M + 1.8), q = [26, 46, L.W - 60, L.H - 120], k = min(q[2] / W, q[3] / 1.35), x0 = (L.W - W * k) / 2, X = p => [x0 + p[0] * k, 44 + p[1] * k];
    C.forEach(c => L.luz(c.P.map(X), c.c, 1.8)); L.p(...X([0, 0]), 5, L.T); L.p(...X([W, 1]), 5, L.T);
    C.forEach((c, j) => { let i = c.T.findIndex(z => z > u); if (i < 0) i = c.P.length - 1; const f = i && u < c.t ? (u - c.T[i - 1]) / (c.T[i] - c.T[i - 1]) : 1, p = c.P[max(i - 1, 0)], z = c.P[i]; L.bola(...X([mez(p[0], z[0], f), mez(p[1], z[1], f)]), 9, c.c); const w = (L.W - 32) / 4; L.t(c.n, 16 + w * (j + .5), L.H - 40, c.c, 14); L.t(num(min(u, c.t), 2) + (u > c.t ? ' ✓' : ''), 16 + w * (j + .5), L.H - 20, L.T, 14); });
  };
}, 'Cuatro toboganes sin rozamiento y una carrera. El camino más corto llega el último; la cicloide gana siempre.');

def('aro', [['w', 'Velocidad de giro del aro', 0, 4.5, 2.6, .05]], (L, v) => {
  let y = [.5, 0], a = 0; L.el = .28;
  return dt => {
    a += v.w * dt; L.gira(dt, 0); for (let i = 0; i < 5; i++) y = rk(q => [q[1], sin(q[0]) * (v.w ** 2 * cos(q[0]) - 4) - .7 * q[1]], y, dt / 5); if (abs(y[0]) < .004 && v.w > 2) y[0] = .01;
    const k = L.s * .36, V = (x, y, z) => L.v3(x, y, z, k, L.cy + 6), H = b => V(sin(b) * cos(a), sin(b) * sin(a), -cos(b)); L.l(muestra(0, TAU, 60, t => V(.9 * cos(t), .9 * sin(t), -1.08)), al(L.T, .22), 1.2);
    L.l([V(0, 0, -1.18), V(0, 0, 1.18)], al(L.T, .5), 1.4, false, [4, 6]); L.luz(muestra(0, TAU, 90, H), L.A, 4); const e = v.w > 2 ? Math.acos(4 / v.w ** 2) : 0; L.p(...H(e).slice(0, 2), 4, L.C, 2.4); if (e) L.p(...H(-e).slice(0, 2), 4, L.C, 2.4); const b = H(y[0]); L.bola(b[0], b[1], 13 * b[3], L.B);
    L.dato('Ángulo de equilibrio: ' + num(e * 180 / PI, 0) + '°'); L.dato(v.w > 2 ? 'El aro la obliga a subir' : 'Gira despacio: se queda abajo', 1);
  };
}, 'La cuenta solo puede moverse por el aro: eso es una ligadura. Haz girar el aro más rápido y verás dónde se queda.', true);

def('efectivo', [['e', 'Energía', 0, .88, .55, .01], ['l', 'Momento angular', .75, 1.25, 1, .01]], (L, v) => {
  let M = 0;
  return dt => {
    const l2 = v.l ** 2, e = v.e, a = l2 / (1 - e * e), [q, g] = L.dos(.46, 18); M += dt * 1.9 / max(a, .6) ** 1; const E = kep(M % TAU, e), r = a * (1 - e * cos(E)), f = atan2(sqrt(1 - e * e) * sin(E), cos(E) - e), k = min(q[2], q[3]) * .47 / 4.6, c = [q[0] + q[2] / 2, q[1] + q[3] / 2], K = k * (4.6 / max(a * (1 + e), 1.6)), o = (r, f) => [c[0] + r * K * cos(f), c[1] - r * K * sin(f)];
    L.aro(...c, a * (1 - e) * K, al(L.T, .3), 1.2); L.aro(...c, a * (1 + e) * K, al(L.T, .3), 1.2); L.l(muestra(0, TAU, 120, f => o(l2 / (1 + e * cos(f)), f)), al(L.A, .55), 1.8); L.l([c, o(r, f)], L.B, 2.2); L.bola(...c, 9, L.C); L.bola(...o(r, f), 9, L.A);
    const m = max(5, a * (1 + e) * 1.15), F = L.ejes(g, [0, m], [-.95, .7], 'r', ''), U = r => l2 / 2 / r / r - 1 / r, En = -1 / 2 / a; L.fn(F, r => l2 / 2 / r / r, .2, m, al(L.T, .4), 1.4, 120, false); L.fn(F, r => -1 / r, .2, m, al(L.T, .4), 1.4, 120, false); L.fn(F, U, .2, m, L.A, 2.8); L.t('U efectivo', g[0] + g[2], g[1] + 8, L.A, 14, 'right');
    L.l([[F.X(a * (1 - e)), F.Y(En)], [F.X(a * (1 + e)), F.Y(En)]], L.C, 2.2); L.l([[F.X(0), F.Y(En)], [F.X(m), F.Y(En)]], al(L.C, .4), 1.2, false, [4, 6]); L.l([[F.X(r), F.Y(U(r))], [F.X(r), F.Y(En)]], al(L.B, .7), 1.6); L.bola(F.X(r), F.Y(En), 8, L.B);
  };
}, 'La distancia r va y viene como una bola en un valle: rebota entre las dos paredes de la curva.');

const dispersa = (k, b, n = 420) => { let y = [-3.2, b, 1, 0]; const P = [[y[0], y[1]]]; for (let i = 0; i < n && hypot(y[0], y[1]) < 4.6; i++) { for (let j = 0; j < 2; j++) y = rk(q => { const c = k / max(hypot(q[0], q[1]), .02) ** 3; return [q[2], q[3], c * q[0], c * q[1]]; }, y, .012); P.push([y[0], y[1]]); } return { P, a: abs(atan2(y[3], y[2])), b }; };
def('rutherford', [['k', 'Carga del núcleo', .03, .6, .1, .01, 1]], (L, v) => {
  const n = L.chico ? 23 : 31, C = rango(n, i => dispersa(v.k, (i - (n - 1) / 2) / (n - 1) * 2.7)), f = C.map(() => azar()), k = max(L.W / 5.6, L.H / 4.4); let t = 0;
  return dt => {
    t += dt; const X = p => [L.cx + p[0] * k, L.cy - p[1] * k]; C.forEach(c => L.l(c.P.map(X), iris(c.a / PI, 62, .3), 1.3));
    C.forEach((c, i) => { for (let j = 0; j < 2; j++) { const u = floor(((t * .28 + f[i] + j / 2) % 1) * (c.P.length + 26)), a = max(0, u - 22), Q = c.P.slice(a, min(u + 1, c.P.length)).map(X); if (Q.length > 1) { L.cola(Q, iris(c.a / PI), 3, 7); if (u < c.P.length) L.p(...Q[Q.length - 1], 3.4, iris(c.a / PI, 75), 2.2); } } });
    L.p(L.cx, L.cy, 8, L.C, 4); L.dato('Casi todas pasan de largo; unas pocas vuelven');
  };
}, 'Cada color es un ángulo de desvío: del violeta, apenas nada, al rojo, media vuelta.');

def('seccion', [['b', 'Puntería: parámetro de impacto', .04, 1.2, .35, .01]], (L, v) => (dt, t) => {
  const k = max(L.W / 5.4, L.H / 4.2), K = .3, X = p => [L.cx + p[0] * k, L.cy - p[1] * k], d = .09, A = dispersa(K, v.b), B = dispersa(K, v.b + d); for (const s of [1, -1]) { const z = p => X([p[0], s * p[1]]); L.rell([...A.P.map(z), ...B.P.map(z).reverse()], al(L.B, .3)); L.l(A.P.map(z), L.B, 1.8); L.l(B.P.map(z), L.B, 1.8); const u = floor((t * .3 % 1) * A.P.length); L.p(...z(A.P[u]), 4, L.C, 2.4); }
  const e = X([-2.2, 0]); L.elip(e[0], e[1], k * .1, k * (v.b + d), L.A, 2, al(L.A, .16)); L.elip(e[0], e[1], k * .1 * v.b / (v.b + d), k * v.b, L.A, 1.6); L.l([X([-3.4, 0]), X([3.4, 0])], al(L.T, .3), 1.2, false, [4, 6]); L.p(L.cx, L.cy, 8, L.C, 4);
  const r = 1.75, z = P => { for (let i = P.length; i--;) if (hypot(...P[i]) < r) return atan2(P[i][1], P[i][0]); }, za = z(A.P), zb = z(B.P); for (const s of [1, -1]) { L.l(muestra(0, PI, 40, a => X([r * cos(a), s * r * sin(a)])), al(L.T, .25), 1.2); L.l(muestra(zb, za, 12, a => X([r * cos(a), s * r * sin(a)])), L.C, 5); } L.dato('Ángulo de salida: ' + num(A.a * 180 / PI, 0) + '°'); L.dato('dσ/dΩ ∝ ' + num(1 / sin(A.a / 2) ** 4, 1), 1);
}, 'Las partículas que entran por el anillo dσ salen por la franja dΩ. Cuanto más centrado apuntas, más se desvían.');

def('fases', [['g', 'Rozamiento', 0, .5, 0, .01]], (L, v) => {
  const n = 520, nace = () => [azar(-4.4, 4.4), azar(-2.5, 2.5), azar(0, 9)], S = rango(n, nace); let y = [2.2, 0];
  return dt => {
    const q = [16, 16, L.W - 32, L.H - 32], X = a => q[0] + (a + 4.6) / 9.2 * q[2], Y = p => q[1] + q[3] / 2 - p / 2.7 * q[3] / 2, F = q => [q[1], -sin(q[0]) - v.g * q[1]];
    L.capa('n', () => { L.nivel(q, 120, 80, (a, b) => { const x = a * 9.2 - 4.6, p = (1 - 2 * b) * 2.7; return p * p / 2 - cos(x); }, [-.8, -.4, 0, .5, 1.5, 2.2], al(L.T, .15), 1.1); L.nivel(q, 160, 120, (a, b) => { const x = a * 9.2 - 4.6, p = (1 - 2 * b) * 2.7; return p * p / 2 - cos(x); }, [1], L.C, 2); });
    S.forEach((s, i) => { const k = dt * 1.4, a = F(s), b = F([s[0] + a[0] * k / 2, s[1] + a[1] * k / 2]), e = s[1] ** 2 / 2 - cos(s[0]), o = [X(s[0]), Y(s[1])]; s[0] += b[0] * k; s[1] += b[1] * k; s[2] += dt; const f = suave(s[2], 0, .8) * (1 - suave(s[2], 8.4, 9.2)); L.l([[X(s[0] - b[0] * .07), Y(s[1] - b[1] * .07)], [X(s[0]), Y(s[1])]], iris((e + 1) / 3.4, 68, .85 * f), 2); if (abs(s[0]) > 4.6 || s[2] > 9.2) S[i] = [...nace().slice(0, 2), 0]; });
    if (L.m.on) y = [(L.m.x - q[0]) / q[2] * 9.2 - 4.6, (q[1] + q[3] / 2 - L.m.y) / q[3] * 2 * 2.7]; else y = rk(F, y, dt * 1.4); if (y[0] > 4.6) y[0] -= TAU; if (y[0] < -4.6) y[0] += TAU; L.p(X(y[0]), Y(y[1]), 7, L.B, 2.6);
    const r = L.s * .1, c = [L.W - r - 26, r + 24]; L.p(...c, r + 12, al(L.N, .82)); L.aro(...c, r + 12, al(L.T, .3), 1.2); const b = [c[0] + r * sin(y[0]) * .9, c[1] + r * cos(y[0]) * .9]; L.l([c, b], L.T, 2); L.p(...b, 6, L.B); L.t('posición', L.W - 20, Y(0) + 14, al(L.T, .75), 13, 'right'); L.t('velocidad', 22, 22, al(L.T, .75), 13, 'left');
  };
}, 'Cada punto es un péndulo entero: dónde está y a qué velocidad va. Arrastra para colocar el rojo y mira el de la esquina.', true);

def('hamilton', [['E', 'Energía', .15, 2.8, 1.2, .01, 1]], (L, v) => {
  let y = [0, sqrt(2 * v.E)]; const P = [], f = (q, p) => p * p / 2 + 1 - cos(q); L.el = .62; L.az = .5;
  return dt => {
    L.gira(dt, .1); for (let i = 0; i < 4; i++) y = rk(q => [q[1], -sin(q[0])], y, dt * .4); if (y[0] > PI) { y[0] -= TAU; P.length = 0; } guarda(P, [y[0], y[1]], 420);
    const k = L.s * .3, cy = L.H * .76,  z = (a, b) => min(f(a * 2.6, b * 1.8), 3.2) * .42; for (const [w, n] of [[[1.55, 0, 0], 'q'], [[0, 1.6, 0], 'p']]) { L.f3(w.map(x => -x), w, al(L.T, .5), 1.6, k, cy); const e = L.v3(...w.map(x => x * 1.1), k, cy); L.t(n, e[0], e[1], L.T, 15, 'center', true); } L.malla(z, [-1.25, 1.25], [-1.3, 1.3], 22, u => mixc(L.A, L.C, lim(u / 1.3, 0, 1)).map(x => x * .62), k, cy, .12);
    L.cola(P.map(q => L.v3(q[0] / 2.6, q[1] / 1.8, z(q[0] / 2.6, q[1] / 1.8) + .03, k, cy)), '#ffffff', 3); const b = L.v3(y[0] / 2.6, y[1] / 1.8, z(y[0] / 2.6, y[1] / 1.8) + .06, k, cy); L.bola(b[0], b[1], 9, L.B);
    L.dato('H = E = ' + num(f(...y)));
  };
}, 'La superficie es H(q, p). El sistema la recorre sin subir ni bajar: siempre a la misma altura, su energía. Arrastra para girar.', true);

def('liouville', [], (L) => {
  let t = 0, B; const nace = () => { B = muestra(0, TAU, 700, a => [-.9 + .5 * cos(a), .9 + .5 * sin(a)]); t = 0; }; nace(); const D = 15;
  const ar = P => { let s = 0; for (let i = 0; i < P.length - 1; i++) s += P[i][0] * P[i + 1][1] - P[i + 1][0] * P[i][1]; return abs(s) / 2; }, A0 = ar(B);
  return dt => {
    t += dt; const q = [12, 12, L.W - 24, L.H - 24], X = a => q[0] + (a + 3.3) / 6.6 * q[2], Y = p => q[1] + q[3] / 2 - p / 2.5 * q[3] / 2, h = dt * .9;
    L.capa('n', () => L.nivel(q, 120, 90, (a, b) => { const x = a * 6.6 - 3.3, p = (1 - 2 * b) * 2.5; return p * p / 2 - cos(x); }, [-.8, -.4, 0, .5, 1, 1.6, 2.3], al(L.T, .17), 1.1));
    for (const s of B) for (let i = 0; i < 2; i++) { s[1] -= sin(s[0]) * h / 4; s[0] += s[1] * h / 2; s[1] -= sin(s[0]) * h / 4; } const a = 1 - suave(t, D - .8, D); L.g.globalAlpha = a; L.rell(B.map(s => [X(s[0]), Y(s[1])]), al(L.B, .55)); L.l(B.map(s => [X(s[0]), Y(s[1])]), L.C, 1.6, true); L.g.globalAlpha = 1; if (t > D) nace();
    L.dato('Área: ' + num(ar(B) / A0 * 100, 1) + ' %');
  };
}, 'Una mancha de estados posibles del péndulo. Se estira y se enrosca sin parar, pero su área no cambia.');

def('poisson', [['a', 'Ángulo de cada giro (grados)', 10, 90, 55, 1]], (L, v) => {
  L.el = .38; L.az = -2.3; const rx = (p, a) => [p[0], p[1] * cos(a) - p[2] * sin(a), p[1] * sin(a) + p[2] * cos(a)], ry = (p, a) => [p[0] * cos(a) + p[2] * sin(a), p[1], -p[0] * sin(a) + p[2] * cos(a)];
  return (dt, t) => {
    L.gira(dt, .06); const k = L.s * .34, cy = L.H * .59, V = p => L.v3(...p, k, cy), a = v.a * PI / 180, u = min((t % 6.5) / 4, 1) * 2, p0 = [.25, -.3, sqrt(1 - .0625 - .09)]; L.p(L.cx, cy, k, al(L.A, .08));
    const g = (f, al0) => { for (let i = 0; i < 40; i++) { const p = V(f(i / 40 * TAU)), q = V(f((i + 1) / 40 * TAU)); L.l([p, q], al(L.T, p[2] < 0 ? al0 : al0 * .3), 1); } }; for (const z of [-.6, -.3, 0, .3, .6]) g(b => [sqrt(1 - z * z) * cos(b), sqrt(1 - z * z) * sin(b), z], .28); for (let j = 0; j < 4; j++) g(b => [sin(b) * cos(j * PI / 4), sin(b) * sin(j * PI / 4), cos(b)], .28);
    const via = (A, B, c) => { const P = [], m = A(p0, a), z = u => u < 1 ? A(p0, a * u) : B(m, a * (u - 1)); for (let i = 0; i <= 60 && i / 30 <= u; i++) P.push(V(z(i / 30))); P.push(V(z(u))); L.luz(P, c, 3); L.p(...P[P.length - 1].slice(0, 2), 8, c, 2); return z(2); };
    const e1 = via(rx, ry, L.A), e2 = via(ry, rx, L.B); L.p(...V(p0).slice(0, 2), 6, L.T); if (u >= 2) L.l([V(e1), V(e2)], L.C, 3, false, [5, 6]); L.dato('Girar en x y luego en y', 0, L.A); L.dato('Girar en y y luego en x', 1, L.B); if (u >= 2) L.dato('No acaban igual: la diferencia es un giro en z', 2, L.C);
  };
}, 'Dos giros en distinto orden llevan a sitios distintos. El corchete de Poisson mide justo ese desajuste.', true);

def('kam', [['K', 'Fuerza del golpe K', 0, 2.6, .97, .01, 1]], (L, v) => {
  const n = 130, S = rango(n, i => [i % 2 ? PI : azar(TAU), (i + .5) / n * TAU]), c = S.map(s => iris(s[1] / TAU, 66, .55)); let F = 0; L.fondo(); L.capas = {};
  const q = min(L.W, L.H) - 24, w = L.W > L.H * 1.25 ? min(L.W - 24, q * 1.35) : q, x0 = (L.W - w) / 2, y0 = (L.H - q) / 2;
  const f = dt => {
    if (F++ > 1500) return; const g = L.g; for (let j = 0; j < n; j++) { g.fillStyle = c[j]; const s = S[j]; for (let i = 0; i < 26; i++) { s[1] = (s[1] + v.K * sin(s[0]) + TAU * 4) % TAU; s[0] = (s[0] + s[1]) % TAU; g.fillRect(x0 + s[0] / TAU * w, y0 + q - ((s[1] + PI) % TAU) / TAU * q, .9, .9); } }
  }; f.acumula = true; return f;
}, 'Cada color es una órbita del mismo sistema. Las curvas son orden; el polvo es caos. Sube K y mira romperse la última barrera.');

def('legendre', [], (L) => (dt, t) => {
  const [q, g] = L.dos(.5, 22), f = x => .5 * x * x + .1 * x ** 4, d = x => x + .4 * x ** 3, x = L.m.dentro && L.m.x < q[0] + q[2] && L.m.y < q[1] + q[3] ? lim((L.m.x - q[0]) / q[2] * 4 - 2, -1.6, 1.6) : 1.45 * sin(t * .7), p = d(x), h = p * x - f(x), E = L.ejes(q, [-2, 2], [-2.4, 2.6], 'v', '', true), F = L.ejes(g, [-3.4, 3.4], [-2.4, 2.6], 'p', '', true); L.t('L(v)', E.X(0), q[1] - 6, L.A, 14, 'center', true); L.t('H(p)', F.X(0), g[1] - 6, L.B, 14, 'center', true);
  L.l([[E.X(0), q[1]], [E.X(0), q[1] + q[3]]], al(L.T, .2), 1); L.l([[F.X(0), g[1]], [F.X(0), g[1] + g[3]]], al(L.T, .2), 1); L.recorta(q, () => { for (let u = -1.6; u < 1.7; u += .2) L.l([-2, 2].map(z => [E.X(z), E.Y(f(u) + d(u) * (z - u))]), al(L.A, .16), 1); L.l([-2, 2].map(z => [E.X(z), E.Y(f(x) + p * (z - x))]), L.C, 2.2); }); L.fn(E, f, -2, 2, L.A, 2.8);
  L.l([[E.X(0), E.Y(0)], [E.X(0), E.Y(-h)]], L.B, 4); L.p(E.X(0), E.Y(-h), 5, L.B); L.bola(E.X(x), E.Y(f(x)), 8, L.C); L.l(muestra(-1.6, 1.6, 80, u => [F.X(d(u)), F.Y(d(u) * u - f(u))]), al(L.T, .3), 1.6); L.l([[F.X(p), F.Y(0)], [F.X(p), F.Y(h)]], L.B, 4); L.bola(F.X(p), F.Y(h), 8, L.B); L.t('pendiente p = ' + num(p), q[0] + q[2], q[1] + q[3] - 6, L.C, 14, 'right', false, true, true);
}, 'Cada tangente a L se describe con su pendiente p y el punto donde corta el eje. Con esos dos datos se construye H.');

def('lrl', [['d', 'Perturbación de la gravedad', 0, 1, 0, .01]], (L, v) => {
  let M = 0, g = 0; const e = .6, b = .8, est = estrellas(L, 40), P = [];
  return dt => {
    est(); M += dt * 1.05; g += dt * v.d * .35; const E = kep(M % TAU, e), a = L.s * .3, c = [L.cx, L.cy], R = q => [c[0] + a * (q[0] * cos(g) - q[1] * sin(g)), c[1] - a * (q[0] * sin(g) + q[1] * cos(g))], o = E => [cos(E) - e, b * sin(E)], r = o(E), n = hypot(...r), u = [r[0] / n, r[1] / n], w = 1 - e * cos(E), V = [-sin(E) / w, b * cos(E) / w], pl = [V[1] * b, -V[0] * b], q = R(r); guarda(P, q, 900); if (v.d) L.cola(P, al(L.A, .5), 1.4); L.l(muestra(0, TAU, 100, E => R(o(E))), al(L.A, .6), 1.8);
    const s = .8, F = (o, w, c, k = 3) => { const p = R(o), z = R([o[0] + w[0] * s, o[1] + w[1] * s]); L.f(...p, ...z, c, k); return z; }; F(r, pl, L.C, 2.2); F([r[0] + pl[0] * s, r[1] + pl[1] * s], [-u[0], -u[1]], L.B, 2.2); F(r, [pl[0] - u[0], pl[1] - u[1]], L.A, 4); F([0, 0], [e * 1.2, 0], L.A, 4); L.bola(...c, 11, L.C); L.bola(...q, 9, L.T);
    L.dato('p × L', 0, L.C); L.dato('−mk r̂', 1, L.B); L.dato('A, la suma: siempre igual', 2, L.A);
  };
}, 'En cada punto de la órbita, dos flechas que cambian suman siempre la misma. Perturba la gravedad y la flecha empieza a girar.');

def('noether', [['b', 'Romper la simetría', 0, 1, 0, .01]], (L, v) => {
  let y = [-1.5, .75, .75, 0]; L.el = .7; L.az = .5; const P = [], U = (x, z) => .55 * z * z + v.b * .16 * (1 + sin(x * PI * 1.333)) * exp(-z * z * .6);
  return dt => {
    L.gira(dt, 0); const h = 1e-3; for (let i = 0; i < 4; i++) y = rk(q => [q[2], q[3], -(U(q[0] + h, q[1]) - U(q[0] - h, q[1])) / 2 / h, -(U(q[0], q[1] + h) - U(q[0], q[1] - h)) / 2 / h * 2], y, dt / 4); if (y[0] > 1.5) { y[0] -= 3; P.length = 0; } if (y[0] < -1.5) { y[0] += 3; P.length = 0; }
    const k = L.s * .25, cy = L.H * .6, cx = L.cx - 46, V = (a, b, c) => L.v3(a, b, c, k, cy, cx); L.malla(U, [-1.5, 1.5], [-1.15, 1.15], 22, u => mixc(L.A, L.N, .72 - u * .4), k, cy, .14, cx);
    guarda(P, [y[0], y[1]], 260); L.cola(P.map(q => V(q[0], q[1], U(q[0], q[1]) + .03)), L.C, 3); const b = V(y[0], y[1], U(y[0], y[1]) + .08); L.bola(b[0], b[1], 10, L.C); const H = L.H * .54, Y = L.H * .22; L.barra(L.W - 84, Y, 22, H, abs(y[2]) / 1.3, L.C, 'pₓ', num(y[2])); L.barra(L.W - 42, Y, 22, H, abs(y[3]) / 1.3, L.B, 'pᵧ');
  };
}, 'El canal es igual a todo lo largo: por eso pₓ no cambia. Ponle bultos, rompe la simetría, y pₓ deja de conservarse.', true);

def('geodesica', [['b', 'Latitud del destino', -40, 75, 36, 1]], (L, v) => {
  L.el = .62; L.az = -2.74; const r = PI / 180, S = (la, lo) => [cos(la * r) * cos(lo * r), cos(la * r) * sin(lo * r), sin(la * r)];
  return (dt, t) => {
    L.gira(dt, 0); const k = L.s * .37, cy = L.H * .56, V = p => { const q = L.v3(...p, k, cy), ca = cos(L.az), sa = sin(L.az), w = (p[0] * sa + p[1] * ca) * cos(L.el) - p[2] * sin(L.el); return [L.cx + (p[0] * ca - p[1] * sa) * k, cy - (p[2] * cos(L.el) + (p[0] * sa + p[1] * ca) * sin(L.el)) * k, w]; };
    L.bola(L.cx, cy, k, css2(mixc(L.N, L.A, .34))); const tr = (f, a, b, n, c, w, luz) => { let q = []; for (let i = 0; i <= n; i++) { const p = V(f(mez(a, b, i / n))); if (p[2] < .02) q.push(p); else if (q.length) { luz ? L.luz(q, c, w) : L.l(q, c, w); q = []; } } if (q.length > 1) luz ? L.luz(q, c, w) : L.l(q, c, w); };
    for (let a = -60; a < 90; a += 30) tr(o => S(a, o), 0, 360, 72, al(L.T, .22), 1); for (let o = 0; o < 360; o += 30) tr(a => S(a, o), -90, 90, 36, al(L.T, .22), 1);
    const A = [41, -5.7], B = [v.b, 139.7], a = S(...A), b = S(...B), w = Math.acos(a[0] * b[0] + a[1] * b[1] + a[2] * b[2]), gc = u => a.map((x, i) => (sin((1 - u) * w) * x + sin(u * w) * b[i]) / sin(w)), rh = u => S(mez(A[0], B[0], u), mez(A[1], B[1], u)); tr(rh, 0, 1, 80, L.B, 2.4, 1); tr(gc, 0, 1, 80, L.C, 3.2, 1);
    let d = 0; const Q = muestra(0, 1, 200, rh); for (let i = 1; i < Q.length; i++) d += hypot(...Q[i].map((x, j) => x - Q[i - 1][j])); const u = (t * .16) % 1; [[gc, L.C], [rh, L.B]].forEach(([f, c]) => { const p = V(f(u)); if (p[2] < .02) L.p(p[0], p[1], 6, c, 2.2); }); [a, b].forEach((p, i) => { const q = V(p); if (q[2] < .02) { L.p(q[0], q[1], 5, L.T); L.t(i ? 'destino' : 'Salamanca', q[0], q[1] + 17, L.T, 13); } });
    L.dato('Geodésica: ' + (w * 6371).toFixed(0) + ' km', 0, L.C); L.dato('Recta en el mapa: ' + (d * 6371).toFixed(0) + ' km', 1, L.B);
  };
}, 'El camino más corto sobre una esfera parece un rodeo en el mapa plano. Arrastra para girar el globo.', true);

def('frenet', [], (L) => {
  L.el = .5; const f = t => [(2 + cos(3 * t)) * cos(2 * t) / 2.7, (2 + cos(3 * t)) * sin(2 * t) / 2.7, sin(3 * t) / 2.1], r = (a, b, k = 1) => a.map((x, i) => (x - b[i]) * k), n = a => { const m = hypot(...a); return a.map(x => x / m); }, x = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], h = .01, d1 = t => r(f(t + h), f(t - h), 50), d2 = t => r(d1(t + h), d1(t - h), 50), d3 = t => r(d2(t + h), d2(t - h), 50);
  return (dt, t) => {
    L.gira(dt, .12); const k = L.s * .36, V = p => L.v3(...p, k, L.cy + 8), P = muestra(0, TAU, 220, f).map(V), I = rango(220).sort((a, b) => P[b][2] - P[a][2]); for (const i of I) { const z = lim(.6 - P[i][2] * .45, .15, 1); L.l([P[i], P[i + 1]], css(mixc(L.N, L.T, z * .8)), 2 + 3 * z); }
    const u = t * .42, p = f(u), a = d1(u), b = d2(u), T = n(a), B = n(x(a, b)), N = x(B, T), c = x(a, b), ka = hypot(...c) / hypot(...a) ** 3, ta = c.reduce((s, q, i) => s + q * d3(u)[i], 0) / hypot(...c) ** 2, fl = (w, c, s) => { const q = V(p), z = V(p.map((q, i) => q + w[i] * .55)); L.f(...q.slice(0, 2), ...z.slice(0, 2), c, 4); L.t(s, z[0] + (z[0] - q[0]) * .16, z[1] + (z[1] - q[1]) * .16, c, 17, 'center', true); }; L.rell([p, p.map((q, i) => q + T[i] * .5), p.map((q, i) => q + (T[i] + N[i]) * .5), p.map((q, i) => q + N[i] * .5)].map(V), al(L.A, .2)); fl(T, L.A, 'T'); fl(N, L.B, 'N'); fl(B, L.C, 'B'); L.bola(...V(p).slice(0, 2), 8, L.T); L.dato('Curvatura κ = ' + num(ka)); L.dato('Torsión τ = ' + num(ta), 1);
  };
}, 'Tres flechas viajan pegadas a la curva: T hacia delante, N hacia donde gira y B perpendicular a las dos. Arrastra para girar.', true);
