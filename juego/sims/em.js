// Modelos de Electromagnetismo
const campo = (Q, x, y, d = 3) => { let a = 0, b = 0; for (const q of Q) { const u = x - q[0], w = y - q[1], r = max(u * u + w * w, 1e-3) ** (d / 2); a += q[2] * u / r; b += q[2] * w / r; } return [a, b]; };
const pot = (Q, x, y) => { let s = 0; for (const q of Q) s += q[2] / sqrt((x - q[0]) ** 2 + (y - q[1]) ** 2 + .004); return s; };
// líneas de campo desde cada carga; ext: campo uniforme; dentro(x, y) dice hasta dónde seguir
const lineasDe = (Q, n = 14, { d = 3, ext = [0, 0], dentro = (x, y) => abs(x) < 4.5 && abs(y) < 3.4, semillas = [], paso = .045, max: M = 420 } = {}) => {
  const S = [], pos = Q.some(q => q[2] > 0); for (const q of Q) if (pos ? q[2] > .05 : q[2] < -.05) { const m = max(4, round(n * abs(q[2]) / 2)); for (let i = 0; i < m; i++) { const a = (i + .5) / m * TAU; S.push([q[0] + .1 * cos(a), q[1] + .1 * sin(a), sign(q[2])]); } } S.push(...semillas);
  return S.map(([x, y, s = 1]) => { const P = [[x, y]]; for (let i = 0; i < M; i++) { const F = (x, y) => { const e = campo(Q, x, y, d), a = e[0] + ext[0], b = e[1] + ext[1], m = hypot(a, b) || 1; return [a / m * s, b / m * s]; }; const a = F(x, y), b = F(x + a[0] * paso / 2, y + a[1] * paso / 2); x += b[0] * paso; y += b[1] * paso; P.push([x, y]); if (!dentro(x, y) || Q.some(q => q[2] * s < 0 && (x - q[0]) ** 2 + (y - q[1]) ** 2 < .008)) break; } if (s < 0) P.reverse(); return P; });
};
const pintaLineas = (L, P, X, c, t, w = 1.6, flujo = true) => P.forEach((p, j) => { L.l(p.map(X), c, w); if (flujo && p.length > 12) for (let i = floor((t * 22 + j * 13) % 46); i < p.length - 1; i += 46) L.p(...X(p[i]), 2.3, L.T); });
const pintaCarga = (L, x, y, q, r = 15) => { L.p(x, y, r, q > 0 ? L.C : q < 0 ? L.B : L.T, 2.2); L.bola(x, y, r, q > 0 ? L.C : q < 0 ? L.B : '#9aa3b5'); L.t(q > 0 ? '+' : q < 0 ? '−' : '', x, y + 1, '#1b1420', r * 1.3, 'center', false, false); };

def('cargas', [['a', 'Carga de un lado', -3, 3, 2, .1], ['b', 'Carga del otro', -3, 3, -2, .1]], (L, v, p) => {
  const Q = [[-1.15, 0, 0], [1.15, 0, 0]], S = rango(170, () => [azar(-3, 3), azar(-2.2, 2.2), azar(0, 3)]);
  return (dt, t) => {
    const k = min(L.W / 5.6, L.H / 4.2), X = q => [L.cx + q[0] * k, L.cy - q[1] * k], ax = L.W / 2 / k, ay = L.H / 2 / k; Q[0][2] = v.a; Q[1][2] = v.b; const i = L.agarra(Q.map(X)); if (i >= 0) { Q[i][0] = lim((L.m.x - L.cx) / k, -ax + .2, ax - .2); Q[i][1] = lim(-(L.m.y - L.cy) / k, -ay + .2, ay - .2); }
    if (p.modo === 'equi') { const nx = 80, ny = 60, V = (a, b) => pot(Q, (a - .5) * 2 * ax, (.5 - b) * 2 * ay); L.mapa([0, 0, L.W, L.H], nx, ny, (i, j) => { const u = V((i + .5) / nx, (j + .5) / ny); return L.signo(Math.tanh(u * .38) * .62); }); L.nivel([0, 0, L.W, L.H], 84, 64, V, [-6, -4, -2.8, -2, -1.4, -.9, -.5, -.2, 0.001, .2, .5, .9, 1.4, 2, 2.8, 4, 6], (z) => al(L.T, abs(z) < .01 ? .9 : .42), 1.4); }
    else if (p.modo === 'vec') {
      const n = L.chico ? 15 : 21, m = round(n * L.H / L.W); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const x = ((i + .5) / n - .5) * 2 * ax, y = ((j + .5) / m - .5) * 2 * ay, e = campo(Q, x, y), h = hypot(...e), l = L.W / n * .36, o = X([x, y]), a = lim(log(1 + h * 2) / 2.6, .08, 1); L.f(o[0] - e[0] / h * l, o[1] + e[1] / h * l, o[0] + e[0] / h * l, o[1] - e[1] / h * l, mezc2(L.N, L.A, .25 + .75 * a), 1.4 + a); }
      S.forEach((s, i) => { const e = campo(Q, s[0], s[1]), h = hypot(...e), u = min(h, 2.4) / h * dt * .9; s[0] += e[0] * u; s[1] += e[1] * u; s[2] += dt; if (s[2] > 3 || abs(s[0]) > ax || abs(s[1]) > ay || Q.some(q => (s[0] - q[0]) ** 2 + (s[1] - q[1]) ** 2 < .02)) S[i] = [azar(-ax, ax), azar(-ay, ay), 0]; else L.p(...X(s), 2.4, al(L.T, suave(s[2], 0, .4) * (1 - suave(s[2], 2.6, 3)))); });
    } else pintaLineas(L, lineasDe(Q, L.chico ? 14 : 18, { dentro: (x, y) => abs(x) < ax + .1 && abs(y) < ay + .1 }), X, al(L.A, .8), t);
    Q.forEach(q => pintaCarga(L, ...X(q), q[2], 11 + 2.4 * abs(q[2])));
  };
}, 'Arrastra las dos cargas y cambia su valor: el campo se reorganiza al instante.', true);

def('sal', [['T', 'Agitación', 0, 1, .06, .01]], (L, v) => {
  const n = 42, S = rango(n, i => [azar(-3, 3), azar(-2, 2), 0, 0, i % 2 ? 1 : -1]);
  return dt => {
    const k = min(L.W / 7.4, L.H / 5.6), h = min(dt, .02) * 1.6; for (let z = 0; z < 3; z++) { const F = S.map(() => [0, 0]); for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) { const x = S[i][0] - S[j][0], y = S[i][1] - S[j][1], r2 = max(x * x + y * y, .16), r = sqrt(r2), f = (S[i][4] * S[j][4] * 1.6 / r2 + .16 / r2 ** 4) / r; F[i][0] += f * x; F[i][1] += f * y; F[j][0] -= f * x; F[j][1] -= f * y; } S.forEach((s, i) => { s[2] += (F[i][0] - .12 * s[0] - 1.1 * s[2]) * h + gauss() * sqrt(h) * v.T * 2.6; s[3] += (F[i][1] - .2 * s[1] - 1.1 * s[3]) * h + gauss() * sqrt(h) * v.T * 2.6; s[0] += lim(s[2], -4, 4) * h; s[1] += lim(s[3], -4, 4) * h; }); }
    for (let i = 0; i < n; i++) for (let j = 0; j < i; j++) { const d = hypot(S[i][0] - S[j][0], S[i][1] - S[j][1]); if (S[i][4] !== S[j][4] && d < 1.1) L.l([[L.cx + S[i][0] * k, L.cy + S[i][1] * k], [L.cx + S[j][0] * k, L.cy + S[j][1] * k]], al(L.T, .4 * (1.1 - d) / .5), 2.4); } S.forEach(s => pintaCarga(L, L.cx + s[0] * k, L.cy + s[1] * k, s[4], k * (s[4] > 0 ? .26 : .34)));
  };
}, 'Cargas sueltas que solo se atraen o se repelen. Ellas solas se ordenan, + junto a −, como en un grano de sal.');

def('relieve', [['a', 'Carga de un lado', -2, 2, 1.4, .1], ['b', 'Carga del otro', -2, 2, -1.4, .1]], (L, v) => {
  L.el = .62; L.az = .5; const nace = () => [azar(-1.5, 1.5), azar(-1.2, 1.2), 0, 0, 0], S = rango(26, nace);
  return dt => {
    L.gira(dt, .1); const Q = [[-.7, 0, v.a], [.7, 0, v.b]], V = (x, y) => lim(Q.reduce((s, q) => s + q[2] / sqrt((x - q[0]) ** 2 + y * y + .06), 0) * .24, -1.25, 1.25), k = L.s * .29, cy = L.H * .55; L.malla(V, [-1.6, 1.6], [-1.3, 1.3], 25, z => z > 0 ? mixc(mezc2(L.N, L.A, .4), L.C, min(z * 1.2, 1)) : mixc(mezc2(L.N, L.A, .4), L.B, min(-z * 1.2, 1)), k, cy, .12);
    S.forEach((s, i) => { const h = .01; s[2] += (-(V(s[0] + h, s[1]) - V(s[0] - h, s[1])) / 2 / h * 1.4 - s[2] * .5) * dt; s[3] += (-(V(s[0], s[1] + h) - V(s[0], s[1] - h)) / 2 / h * 1.4 - s[3] * .5) * dt; s[0] += s[2] * dt; s[1] += s[3] * dt; s[4] += dt; const p = L.v3(s[0], s[1], V(s[0], s[1]) + .05, k, cy); if (s[4] > 7 || abs(s[0]) > 1.6 || abs(s[1]) > 1.3 || V(s[0], s[1]) < -1.1) S[i] = nace(); else L.p(p[0], p[1], 4 * p[3], L.T); }); L.dato('Colina: carga +   Pozo: carga −');
  };
}, 'El potencial es una altura. Las cargas positivas de prueba (en blanco) ruedan cuesta abajo. Arrastra para girar.', true);

def('conductor', [['E', 'Campo exterior', -1.5, 1.5, 1, .01]], (L, v) => {
  let Ei = 0; const S = rango(120, () => { const a = azar(TAU), r = sqrt(azar()); return [r * cos(a), r * sin(a)]; });
  return (dt, t) => {
    Ei += (v.E - Ei) * min(1, dt * 1.1); const R = L.s * .27, c = [L.cx, L.cy], q = [0, 0, L.W, L.H], F = (a, b) => { const x = (a * L.W - c[0]) / R, y = (b * L.H - c[1]) / R, r2 = x * x + y * y; return r2 < 1 ? y * (v.E - Ei) : y * (v.E + Ei / r2); }, n = rango(17, i => (i - 8) * .42 * max(abs(v.E), .05)); if (abs(v.E) > .03) L.nivel(q, 90, 70, F, n.map(z => z + 1e-4), al(L.A, .75), 1.6);
    L.p(...c, R * 1.025, L.N); L.p(...c, R, mezc2(L.N, L.T, .22)); L.aro(...c, R, al(L.T, .7), 2.4); S.forEach(s => { s[0] += gauss() * .012; s[1] += gauss() * .012; const m = hypot(...s); if (m > .93) { s[0] *= .93 / m; s[1] *= .93 / m; } L.p(c[0] + s[0] * R, c[1] + s[1] * R, 1.7, al(L.B, .7)); });
    const m = 13; for (let i = 0; i < m; i++) { const u = (i + .5) / m * 2 - 1, y = Math.asin(u), z = abs(Ei) / 1.5; for (const s of [1, -1]) { const x = c[0] + s * R * cos(y) * 1.0, w = c[1] + R * sin(y), g = s * sign(Ei); L.p(x, w, 3 + 7 * z, g > 0 ? L.C : L.B); if (z > .3) L.t(g > 0 ? '+' : '−', x, w + .5, '#1b1420', 13, 'center', false, false); } }
    const En = v.E - Ei; if (abs(En) > .04) L.f(c[0] - En * R * .5, c[1], c[0] + En * R * .5, c[1], L.A, 4); L.dato('Campo dentro del metal: ' + num(abs(En)), 0, abs(En) < .03 ? L.C : L.T);
  };
}, 'Las cargas del metal se recolocan hasta anular el campo dentro. Cambia el campo exterior y mira cómo reaccionan.');

def('faraday', [['h', 'Hueco entre barrotes', .05, 1, .15, .01]], (L, v) => {
  let ray = null, t0 = 1.2; const rayo = (a, b, n = 6, d = .22) => { let P = [a, b]; for (let i = 0; i < n; i++) { P = P.flatMap((p, j) => { if (!j) return [p]; const q = P[j - 1], l = hypot(p[0] - q[0], p[1] - q[1]) * d; return [[(p[0] + q[0]) / 2 + azar(-l, l), (p[1] + q[1]) / 2 + azar(-l, l)], p]; }); } return P; };
  return (dt, t) => {
    const r = min(L.W * .26, L.H * .34), cx = L.cx, b = L.H * .9, y0 = b - r * 1.25, n = max(3, round(17 - 13 * v.h)); L.rec(0, b, L.W, L.H - b, al(L.T, .1)); t0 -= dt; if (t0 < 0) { t0 = azar(1.5, 3.2); const a = azar(-2.4, -.75), h = [cx + r * cos(a), y0 + r * sin(a)], s = cos(a) < 0 ? -1 : 1; ray = { P: rayo([cx + azar(-.3, .3) * L.W, -10], h), Q: rayo([cx + azar(-.5, .5) * r, 0], h, 5), a, s, h, l: 1 }; }
    const nx = 13, ny = 8, E = sin(t * 2.6); for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const x = (i + .5) / nx * L.W, y = (j + .5) / ny * b, D = abs(x - cx) < r * .98 && y > y0 ? true : hypot(x - cx, y - y0) < r * .98 && y <= y0, l = 13 * E * (D ? v.h ** 2 * .8 : 1); if (abs(l) > .8) L.f(x - l, y, x + l, y, al(L.A, D ? .6 : .35), 1.8); }
    L.p(cx, b - r * .52, r * .17, L.B); L.rec(cx - r * .2, b - r * .36, r * .4, r * .36, L.B, r * .12); const hx = cx + r * .42, hy = b - r * .55; L.rec(hx - 17, hy - 27, 34, 54, '#11151f', 6, L.T, 2); for (let i = 0; i < 4; i++) L.rec(hx - 12 + i * 6.4, hy + 6 - 5 * (i + 1), 4.6, 5 * (i + 1), i < round(v.h * 4) ? L.C : al(L.T, .22), 1);
    for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1, x = cx + r * u, yt = y0 - r * sqrt(max(0, 1 - u * u)); L.l([[x, b], [x, y0], ...muestra(0, 1, 10, s => [cx + r * u * cos(s * PI / 2 * .999), y0 - r * sin(s * PI / 2)])], al(L.T, .75), 2.2); } L.l(muestra(PI, TAU, 40, a => [cx + r * cos(a), y0 + r * sin(a)]), L.T, 3); for (const y of [y0, y0 + r * .6, b]) L.l([[cx - r, y], [cx + r, y]], al(L.T, .8), 2.6);
    if (ray && ray.l > 0) { const o = ray.l; ray.l -= dt * 2.2; L.g.globalAlpha = o; L.luz(ray.P, L.C, 3); L.l(ray.Q, al(L.C, .7), 1.6); L.luz([...muestra(ray.a, ray.s > 0 ? 0 : -PI, 24, a => [cx + r * cos(a), y0 + r * sin(a)]), [cx + ray.s * r, b]], L.C, 4); L.p(...ray.h, 9, L.T, 4); L.g.globalAlpha = 1; } L.dato(v.h < .4 ? 'Dentro: ni rayos ni cobertura' : 'Con huecos grandes, las ondas se cuelan');
  };
}, 'El rayo corre por fuera de los barrotes y el campo no entra. Abre los huecos y al móvil le vuelve la cobertura.');

def('condensador', [['V', 'Voltaje de la pila', 0, 2, 1.2, .01], ['d', 'Separación de las placas', .4, 1.6, 1, .01]], (L, v, p) => {
  let q = 0, f = 0, x = 0;
  return (dt, t) => {
    const di = p.diel, kap = di ? v.k : 1, w = min(L.W * .46, 300), h = min(L.H * .3, 130) * (di ? 1 : v.d), cx = L.cx + L.W * .08, cy = L.H * .52, V = di ? 1 : v.V, meta = V * (di ? 1 + (kap - 1) * v.x : 1 / v.d); const i0 = (meta - q) * 2.2; q += i0 * dt; f += i0 * dt * 60; const a = [cx - w / 2, cy - h / 2], b = [cx - w / 2, cy + h / 2], xp = 38;
    L.cable([[xp, cy - 16], [xp, a[1] - 34], [cx, a[1] - 34], [cx, a[1]]], f, L.C, 26, abs(i0) > .02); L.cable([[cx, b[1]], [cx, b[1] + 34], [xp, b[1] + 34], [xp, cy + 16]], f, L.C, 26, abs(i0) > .02); L.l([[xp - 16, cy - 8], [xp + 16, cy - 8]], L.T, 3); L.l([[xp - 9, cy + 8], [xp + 9, cy + 8]], L.T, 5); L.t('+', xp + 24, cy - 14, L.C, 15);
    if (di) { const xw = cx - w / 2 + (1 - v.x) * w * 1.02, wd = min(w, L.W - xw); L.recorta([0, 0, L.W, L.H], () => { L.rec(xw, a[1] + 7, w, h - 14, al(L.A, .22), 6, L.A, 2); const E = 1; for (let i = 0; i < 11; i++) for (let j = 0; j < 4; j++) { const X = xw + (i + .5) / 11 * w, Y = a[1] + 7 + (j + .5) / 4 * (h - 14), D = X < cx + w / 2, g = D ? min((kap - 1) * .9, 5) : 0, s = 4 + g; L.p(X, Y - s * .7, 3.6, L.B); L.p(X, Y + s * .7, 3.6, L.C); } }); }
    const n = di ? 12 : round(4 + 7 * V / v.d); if (V > .02) for (let i = 0; i < n; i++) { const X = cx - w / 2 + (i + .5) / n * w; if (di && X > cx - w / 2 + (1 - v.x) * w) { if (i % max(1, round(kap / 1.6))) continue; } L.f(X, a[1] + 6, X, b[1] - 6, al(L.A, .75), 1.8); }
    L.rec(cx - w / 2, a[1] - 9, w, 9, L.T, 3); L.rec(cx - w / 2, b[1], w, 9, L.T, 3); const Z = (di && v.x > 0 ? 1 - v.x : 1), m = 26; for (let i = 0; i < m; i++) { const u = (i + .5) / m, dn = di ? (u > Z ? kap : 1) : 1 / v.d, on = V * dn * .22 > ((i * 7) % 11) / 11; if (on) { const X = cx - w / 2 + u * w; L.t('+', X, a[1] - 17, L.C, 17); L.t('−', X, b[1] + 18, L.B, 17); } }
    L.dato('Carga almacenada: ' + num(q) + (di ? ' (sin material: 1,00)' : '')); L.dato('Capacidad: ' + num(di ? 1 + (kap - 1) * v.x : 1 / v.d), 1, L.C);
  };
}, 'La pila empuja carga hasta que las placas igualan su voltaje. Acércalas y cabrá más.');
def('dielectrico', [['x', 'Introducir el material', 0, 1, .6, .01], ['k', 'Permitividad relativa κ', 1, 8, 4, .1]], (L, v) => SIM.condensador.f(L, v, { diel: 1 }), 'Al meter el material entre las placas, sus moléculas se estiran y el condensador admite más carga con la misma pila.');

def('flujo', [['a', 'Inclinación del aro (grados)', 0, 180, 35, 1], ['E', 'Intensidad del campo', .2, 1.5, 1, .01]], (L, v) => {
  L.el = .3; L.az = .55; const S = rango(80, () => [azar(-1.7, 1.7), azar(-1.05, 1.05), azar(-.95, .95)]);
  return dt => {
    L.gira(dt, 0); const k = L.s * .34, cy = L.cy, cx = L.cx - 26, V = (x, y, z) => L.v3(x, y, z, k, cy, cx), a = v.a * PI / 180, n = [cos(a), sin(a), 0], R = .8, C = muestra(0, TAU, 60, b => V(-sin(a) * R * cos(b), cos(a) * R * cos(b), R * sin(b))), F = cos(a) * v.E; let q = [];
    S.forEach(s => { s[0] += dt * .7 * v.E; if (s[0] > 1.7) { s[0] = -1.7; s[1] = azar(-1.05, 1.05); s[2] = azar(-.95, .95); } const d = s[0] * n[0] + s[1] * n[1], x = -(s[1] * n[1]) / (n[0] || 1e-6), dentro = hypot(hypot(x, s[1]), s[2]) < R, p = V(s[0] - .2 * v.E, s[1], s[2]), z = V(s[0], s[1], s[2]); q.push([p, z, dentro, d]); }); const dib = f => q.filter(f).forEach(([p, z, i]) => L.f(p[0], p[1], z[0], z[1], i ? L.C : al(L.A, .5), i ? 2.4 : 1.6));
    const de = n[0] * sin(L.az) + n[1] * cos(L.az) > 0 ? 1 : -1; dib(z => z[3] * de > 0); L.rell(C, al(L.B, .28)); L.l(C, L.B, 4); const o = V(0, 0, 0), m = V(n[0] * .75, n[1] * .75, 0); L.f(o[0], o[1], m[0], m[1], L.B, 3.4); L.t('n', m[0] + 10, m[1] - 10, L.B, 16, 'center', true); dib(z => z[3] * de <= 0);
    const x = L.W - 48, y = L.H * .18, h = L.H * .6; L.rec(x, y, 22, h, al(L.T, .1), 5); const m0 = y + h / 2, u = F / 1.5 * h / 2; L.rec(x, min(m0, m0 - u), 22, max(abs(u), 1), F >= 0 ? L.C : L.B, 4); L.l([[x - 5, m0], [x + 27, m0]], L.T, 1.6); L.t('Φ', x + 11, y + h + 16, L.T, 16, 'center', true); L.t(num(F), x + 11, y - 13, L.T, 14);
  };
}, 'El flujo cuenta cuánto campo atraviesa el aro. De frente pasa todo; de canto, nada. Arrastra para girar la vista.', true);

def('punta', [['b', 'Redondez', .12, .98, .3, .01]], (L, v) => {
  let ch = [];
  return (dt, t) => {
    const a = 1, b = v.b, c = sqrt(1 - b * b), m0 = Math.atanh(b), k = L.s * .27, X = (m, n) => [L.cx + k * c * Math.cosh(m) * cos(n), L.cy - k * c * Math.sinh(m) * sin(n)], N = 32; for (let i = 1; i < 7; i++) L.l(muestra(0, TAU, 90, n => X(m0 + i * .24, n)), al(L.T, .13), 1.2, true);
    for (let i = 0; i < N; i++) { const n = (i + .5) / N * TAU, s = 1 / sqrt(sin(n) ** 2 + (b * cos(n)) ** 2), P = muestra(m0, m0 + 2.1, 30, m => X(m, n)); L.l(P, al(L.A, .55), 1.5); const u = (t * .35 + i * .37) % 1; L.p(...P[floor(u * 30)], 2.2, al(L.T, 1 - u)); }
    const cu = muestra(0, TAU, 120, n => X(m0, n)); L.rell(cu, mezc2(L.N, L.T, .25)); L.l(cu, L.T, 2.4, true); for (let i = 0; i < N; i++) { const p = X(m0, (i + .5) / N * TAU); L.p(...p, 6, L.C); L.t('+', p[0], p[1] + .5, '#1b1420', 12, 'center', false, false); }
    if (b < .32) { if (Math.random() < dt * 9 * (.4 - b) * 4) ch.push({ s: Math.random() < .5 ? 1 : -1, l: 1, P: rango(7, i => [i * 9, i ? azar(-6, 6) * sqrt(i) : 0]) }); } ch.forEach(z => { z.l -= dt * 5; const p = X(m0, z.s > 0 ? 0 : PI); L.g.globalAlpha = max(z.l, 0); L.luz(z.P.map(q => [p[0] + z.s * (q[0] + 6), p[1] + q[1]]), L.B, 2); L.g.globalAlpha = 1; }); ch = ch.filter(z => z.l > 0);
    L.dato('Campo en la punta: ' + num(1 / b, 1) + ' veces el de los costados');
  };
}, 'Las cargas se aprietan donde el metal es más picudo. Afila la pieza y acabarán saltando chispas.');

def('gauss', [['R', 'Tamaño de la superficie', .4, 1.5, .85, .01]], (L, v) => {
  const Q = [[-.55, .25, 2], [1.35, .6, -2], [1.1, -.95, 1]], o = [-.6, 0]; let n = 0;
  return (dt, t) => {
    const k = min(L.W / 5.4, L.H / 4), X = q => [L.cx + q[0] * k, L.cy - q[1] * k], ax = L.W / 2 / k, ay = L.H / 2 / k, i = L.agarra([...Q.map(X), X(o)], 40), g = i < 0 ? null : i < 3 ? Q[i] : o; if (g) { g[0] = lim((L.m.x - L.cx) / k, -ax, ax); g[1] = lim(-(L.m.y - L.cy) / k, -ay, ay); }
    pintaLineas(L, lineasDe(Q, 14, { d: 2, dentro: (x, y) => abs(x) < ax + .1 && abs(y) < ay + .1 }), X, al(L.A, .6), t, 1.4); const r = a => v.R * (1 + .13 * sin(3 * a + t * .5) + .06 * cos(5 * a - t * .3)), S = muestra(0, TAU, 220, a => [o[0] + r(a) * cos(a), o[1] + r(a) * sin(a)]); L.rell(S.map(X), al(L.T, .07)); let F = 0; for (let j = 0; j < 220; j++) { const p = S[j], q = S[j + 1], m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], e = campo(Q, ...m, 2), f = e[0] * (q[1] - p[1]) - e[1] * (q[0] - p[0]); F += f; L.l([X(p), X(q)], f > 0 ? L.C : L.B, 3.6); }
    Q.forEach(q => pintaCarga(L, ...X(q), q[2], 10 + 2.5 * abs(q[2]))); L.p(...X(o), 5, L.T, 2); L.dato('Flujo total: ' + num(F / TAU, 1).replace('−0,0', '0,0')); L.dato('Carga encerrada: ' + Q.reduce((s, q) => { const x = q[0] - o[0], y = q[1] - o[1]; return s + (hypot(x, y) < r(atan2(y, x)) ? q[2] : 0); }, 0), 1);
  };
}, 'Arrastra la superficie por su centro, o las cargas. El flujo solo depende de la carga que queda dentro, no de la forma.', true);

def('dipolo', [['E', 'Campo exterior', 0, 2, 1, .01]], (L, v) => {
  let a = 2.3, w = 0;
  return (dt, t) => {
    const k = min(L.W / 5.2, L.H / 4), X = q => [L.cx + q[0] * k, L.cy - q[1] * k], ax = L.W / 2 / k, ay = L.H / 2 / k; if (L.m.on) { a = atan2(-(L.m.y - L.cy), L.m.x - L.cx); w = 0; } else { w += (-v.E * 6 * sin(a) - .7 * w) * dt; a += w * dt; }
    const d = .42, Q = [[d * cos(a), d * sin(a), 2], [-d * cos(a), -d * sin(a), -2]], n = 13; pintaLineas(L, lineasDe(Q, 14, { ext: [v.E * .55, 0], dentro: (x, y) => abs(x) < ax + .15 && abs(y) < ay + .1, semillas: v.E > .1 ? rango(n, i => [-ax, ((i + .5) / n - .5) * 2 * ay, 1]) : [] }), X, al(L.A, .65), t, 1.5);
    L.l([X(Q[0]), X(Q[1])], L.T, 7); pintaCarga(L, ...X(Q[0]), 1, 16); pintaCarga(L, ...X(Q[1]), -1, 16); if (v.E > .05) for (const [q, s] of [[Q[0], 1], [Q[1], -1]]) { const p = X(q); L.f(p[0] + s * 20, p[1], p[0] + s * (20 + 34 * v.E), p[1], L.T, 3); } L.dato('Dos fuerzas opuestas: no lo mueven, lo giran');
  };
}, 'Una carga + y otra − unidas. Arrastra para girarlo y suéltalo: el campo exterior lo alinea como a una brújula.', true);

const cimas = [[-.55, .35, 1, .45], [.75, .55, .75, .5], [.35, -.6, .9, .4], [-.9, -.65, .45, .45]], monte = (x, y) => cimas.reduce((s, c) => s + c[2] * exp(-((x - c[0]) ** 2 + (y - c[1]) ** 2) / 2 / c[3] ** 2), 0);
def('gradiente', [], (L) => {
  const nace = () => ({ p: [azar(-1.5, 1.5), azar(-1.1, 1.1)], P: [], t: 0 }), S = rango(16, nace); let f = [.1, .9];
  return dt => {
    const ax = 1.65, ay = ax * L.H / L.W, X = q => [L.cx + q[0] / ax * L.W / 2, L.cy - q[1] / ay * L.H / 2], G = (x, y) => { const h = .005; return [(monte(x + h, y) - monte(x - h, y)) / 2 / h, (monte(x, y + h) - monte(x, y - h)) / 2 / h]; }, F = (a, b) => monte((a - .5) * 2 * ax, (.5 - b) * 2 * ay);
    L.capa('m', () => { L.mapa([0, 0, L.W, L.H], 110, 84, (i, j) => { const z = F((i + .5) / 110, (j + .5) / 84); return z < .55 ? mixc(L.N, L.A, z / .55 * .55) : mixc(mezc2(L.N, L.A, .55), L.C, lim((z - .55) / .65, 0, 1) * .85); }); L.nivel([0, 0, L.W, L.H], 120, 90, F, rango(13, i => .06 + i * .085), al(L.T, .4), 1.2); });
    S.forEach((s, i) => { s.t += dt; const g = G(...s.p), m = hypot(...g), v = min(m, .9) / (m || 1); s.p[0] += g[0] * v * dt * .55; s.p[1] += g[1] * v * dt * .55; guarda(s.P, X(s.p), 160); L.cola(s.P, L.T, 2.2, 8); L.p(...X(s.p), 4, L.T); if (s.t > 6 || (m < .03 && s.t > 2)) S[i] = nace(); });
    if (L.m.dentro) f = [(L.m.x - L.cx) / L.W * 2 * ax, -(L.m.y - L.cy) / L.H * 2 * ay]; const g = G(...f), o = X(f); L.f(...o, o[0] + g[0] * L.s * .16, o[1] - g[1] * L.s * .16, L.B, 5); L.p(...o, 6, L.B, 2.4); L.dato('Pendiente aquí: ' + num(hypot(...g)));
  };
}, 'Un mapa de montañas visto desde arriba. Pasa el dedo o el ratón: la flecha señala siempre la subida más empinada.', true);

def('divrot', [['d', 'Divergencia', -1.5, 1.5, .5, .01], ['r', 'Rotacional', -2, 2, 1, .01]], (L, v) => {
  const n = 420, nace = () => [azar(-2.2, 2.2), azar(-1.7, 1.7), azar(0, 3)], S = rango(n, nace); let a = 0, b = 0;
  return dt => {
    const k = min(L.W / 4.4, L.H / 3.4), X = q => [L.cx + q[0] * k, L.cy - q[1] * k], F = (x, y) => [v.d * x / 2 - v.r * y / 2, v.r * x / 2 + v.d * y / 2]; a += v.r / 2 * dt; b += dt; if (b > 3.2) b = 0;
    S.forEach((s, i) => { const f = F(s[0], s[1]); s[0] += f[0] * dt; s[1] += f[1] * dt; s[2] += dt; const o = suave(s[2], 0, .5) * (1 - suave(s[2], 2.5, 3)); L.l([X([s[0] - f[0] * .13, s[1] - f[1] * .13]), X(s)], iris(lim(hypot(...f) / 1.6, 0, 1), 68, .85 * o), 2); if (s[2] > 3 || abs(s[0]) > 2.6 || abs(s[1]) > 2.1) S[i] = [...nace().slice(0, 2), 0]; });
    const R = .42 * exp(v.d / 2 * b), o = 1 - suave(b, 2.6, 3.2); L.aro(L.cx, L.cy, R * k, al(L.C, o), 3); L.p(L.cx, L.cy, R * k, al(L.C, .14 * o)); for (let i = 0; i < 4; i++) { const c = a + i * PI / 2; L.l([X([0, 0]), X([.36 * cos(c), .36 * sin(c)])], i ? L.T : L.B, 5); L.p(...X([.36 * cos(c), .36 * sin(c)]), 6, i ? L.T : L.B); } L.p(L.cx, L.cy, 6, L.T); L.dato('Divergencia: el círculo ' + (v.d > .02 ? 'crece' : v.d < -.02 ? 'encoge' : 'no cambia'), 0, L.C); L.dato('Rotacional: el molinillo ' + (abs(v.r) < .02 ? 'no gira' : 'gira'), 1, L.B);
  };
}, 'El círculo amarillo mide si el flujo nace o muere; el molinillo, si hace remolino.');

def('angsol', [['a', 'Abertura del cono (grados)', 5, 90, 28, 1]], (L, v) => {
  L.el = .35; L.az = -.9; return dt => {
    L.gira(dt, .12); const k = L.s * .24, cy = L.H * .56, V = (r, t, f) => { const u = [r * cos(t), r * sin(t) * cos(f), r * sin(t) * sin(f)]; return L.v3(...u, k, cy); }, a = v.a * PI / 180, om = TAU * (1 - cos(a)); for (const r of [1, 1.62]) { for (let i = 1; i < 8; i++) L.l(muestra(0, TAU, 50, f => V(r, i * PI / 8, f)), al(L.A, .15), 1); for (let j = 0; j < 8; j++) L.l(muestra(0, PI, 40, t => V(r, t, j * PI / 4)), al(L.A, .15), 1); }
    const o = V(0, 0, 0); for (let j = 0; j < 40; j++) L.l([o, V(1.62, a, j / 40 * TAU)], al(L.C, .22), 1.3); for (const [r, c] of [[1, L.B], [1.62, L.C]]) { const P = muestra(0, TAU, 60, f => V(r, a, f)); L.rell(P, al(c, .28)); for (let i = 1; i <= 4; i++) L.l(muestra(0, TAU, 60, f => V(r, a * i / 4, f)), al(c, i === 4 ? 1 : .4), i === 4 ? 3 : 1); } L.p(o[0], o[1], 6, L.T, 2.6); L.dato('Ω = ' + num(om) + ' sr, el ' + num(om / 4 / PI * 100, 1) + ' % del cielo', 0, L.C); L.dato('Áreas: ' + num(om) + ' y ' + num(om * 1.62 ** 2) + ' (∝ r²)', 1);
  };
}, 'El mismo cono recorta trozos distintos en esferas distintas, pero área entre r² da siempre lo mismo: el ángulo sólido. Arrastra para girar.', true);

def('imagenes', [['q', 'Carga', -3, 3, 2, .1]], (L, v) => {
  const p = [1.1, .25]; return (dt, t) => {
    const k = min(L.W / 5, L.H / 3.8), X = q => [L.cx + q[0] * k, L.cy - q[1] * k], ax = L.W / 2 / k, ay = L.H / 2 / k; if (L.m.on) { p[0] = lim(abs(L.m.x - L.cx) / k, .22, ax - .2); p[1] = lim(-(L.m.y - L.cy) / k, -ay + .2, ay - .2); }
    const Q = [[p[0], p[1], v.q], [-p[0], p[1], -v.q]]; L.rec(0, 0, L.cx, L.H, al(L.T, .07)); if (abs(v.q) > .05) { const P = lineasDe([Q[0], Q[1]], 22, { dentro: (x, y) => x > 0 && x < ax + .1 && abs(y) < ay + .1 }).filter(z => z[floor(z.length / 2)][0] > 0), P2 = P.map(z => z.map(q => [-q[0], q[1]])); P2.forEach(z => L.l(z.map(X), al(L.T, .22), 1.2, false, [3, 6])); pintaLineas(L, P, X, al(L.A, .8), t); }
    L.l([[L.cx, 0], [L.cx, L.H]], L.T, 5); for (let y = -ay; y < ay; y += .22) { const s = p[0] / (p[0] ** 2 + (y - p[1]) ** 2) ** 1.5 * abs(v.q) * .13; if (s > .03) L.p(L.cx, L.cy - y * k, lim(2 + s * 9, 2, 9), v.q > 0 ? L.B : L.C); }
    const f = min(v.q ** 2 / 4 / p[0] ** 2 * 20, 90), o = X(p); L.f(o[0] - 18, o[1], o[0] - 18 - f, o[1], L.T, 3.4); L.g.globalAlpha = .4; pintaCarga(L, ...X(Q[1]), -v.q, 15); L.g.globalAlpha = 1; pintaCarga(L, ...o, v.q, 15); L.t('metal', L.cx - 12, L.H - 18, L.T, 14, 'right'); L.t('carga imagen (no existe)', X(Q[1])[0], X(Q[1])[1] + 30, al(L.T, .8), 13);
  };
}, 'Arrastra la carga. El metal responde como si detrás hubiera otra carga opuesta, reflejada en un espejo.', true);

const relaja = (U, n, F) => { for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) if (!i || !j || i === n || j === n) U[i][j] = F(i / n, j / n); for (let i = 1; i < n; i++) for (let j = 1; j < n; j++) U[i][j] += 1.0 * ((U[i - 1][j] + U[i + 1][j] + U[i][j - 1] + U[i][j + 1]) / 4 - U[i][j]); };
def('laplaceq', [['a', 'Ondas del borde', 1, 4, 2, 1, 1], ['h', 'Altura del borde', -.8, .8, .5, .01]], (L, v, p) => {
  const n = 22, B = p.dos ? [1, -1] : [0], G = B.map(s => rango(n + 1, () => rango(n + 1, () => s ? s * .9 + azar(-.2, .2) : azar(-.8, .8)))); L.el = .62; L.az = .6; let w = 0;
  const borde = (x, y) => { const s = atan2(y - .5, x - .5); return v.h * cos(v.a * s); };
  return dt => {
    L.gira(dt, .1); w += dt; for (const U of G) if (w > .5) for (let i = 0; i < (w < 3 ? 1 : 3); i++) relaja(U, n, borde); else relaja(U, n, borde); const ancho = L.W > L.H; let D = 0; if (p.dos) for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) D = max(D, abs(G[0][i][j] - G[1][i][j]));
    G.forEach((U, i) => { const f = (x, y) => U[round((x + 1) / 2 * n)][round((y + 1) / 2 * n)], c = p.dos ? (ancho ? [L.W * (i ? .75 : .25), L.H * .56, L.s * .2] : [L.cx, L.H * (i ? .76 : .34), L.s * .2]) : [L.cx, L.H * .55, L.s * .33]; L.malla(f, [-1, 1], [-1, 1], n, z => z > 0 ? mixc(mezc2(L.N, L.A, .5), L.C, min(z * 1.5, 1)) : mixc(mezc2(L.N, L.A, .5), L.B, min(-z * 1.5, 1)), c[2], c[1], .12, c[0]); }); L.dato(p.dos ? 'Diferencia máxima: ' + num(D, 3) : 'Cada punto acaba siendo la media de sus vecinos');
  };
}, 'Una membrana sujeta por el borde. Empieza arrugada y se alisa hasta que no le queda ni un pico: eso es resolver Laplace.', true);
def('unicidad', [['a', 'Ondas del borde', 1, 4, 3, 1, 1], ['h', 'Altura del borde', -.8, .8, .5, .01]], (L, v) => SIM.laplaceq.f(L, v, { dos: 1 }), 'Dos membranas con el mismo borde y comienzos opuestos. Se relajan por caminos distintos y acaban idénticas.', true);

def('desplaz', [['k', 'Permitividad relativa κ', 1, 8, 3, .1]], (L, v) => (dt, t) => {
  const x0 = L.W * .12, x1 = L.W * .88, a = L.W * .36, b = L.W * .64, k = v.k, F = [['D', L.C, () => 1], ['ε₀E', L.A, x => x > a && x < b ? 1 / k : 1], ['P', L.B, x => x > a && x < b ? 1 - 1 / k : 0]]; L.rec(a, 14, b - a, L.H - 28, al(L.T, .12), 6, al(L.T, .4), 1.5); L.rec(x0 - 12, 14, 10, L.H - 28, L.C, 3); L.rec(x1 + 2, 14, 10, L.H - 28, L.B, 3); L.t('dieléctrico', (a + b) / 2, 28, L.T, 13);
  F.forEach(([n, c, f], i) => { const y0 = L.H * (.2 + .27 * i), h = L.H * .2; L.t(n, x0 + 6, y0 - 1, c, 16, 'left', true); [[x0, a], [a, b], [b, x1]].forEach(([u, w]) => { const z = f((u + w) / 2), m = round(9 * z); for (let j = 0; j < m; j++) { const y = y0 + 14 + (j + .5) / max(m, 1) * (h - 8); L.f(u + 5, y, w - 5, y, al(c, .85), 1.8); } }); });
}, 'D no se entera del material; el campo E se debilita dentro y la polarización P cubre justo la diferencia.');

def('refrac', [['a', 'Ángulo de llegada (grados)', 0, 75, 30, 1], ['k', 'κ₂ / κ₁', .3, 5, 2.5, .05]], (L, v) => (dt, t) => {
  const y = L.cy, a = v.a * PI / 180, b = Math.atan(tan(a) * v.k), n = L.chico ? 7 : 9; L.rec(0, y, L.W, L.H - y, al(L.A, .16)); L.l([[0, y], [L.W, y]], L.T, 2); for (let i = -4; i < n + 5; i++) { const x = (i + .5) / n * L.W, H = L.H / 2, P = [[x - tan(a) * H, 0], [x, y], [x + tan(b) * H, L.H]], c = i === (n >> 1); L.l(P, c ? L.C : al(L.A, .6), c ? 3 : 1.6); const l1 = H / cos(a), l2 = H / cos(b), s = (t * 60 + i * 23) % 90; for (let d = s; d < l1 + min(l2, 900); d += 90) { const p = d < l1 ? [mez(P[0][0], x, d / l1), d / l1 * y] : [x + sin(b) * (d - l1), y + cos(b) * (d - l1)]; if (p[1] < L.H) L.p(...p, c ? 4 : 2.4, L.T); } }
  const x = ((n >> 1) + .5) / n * L.W; L.l([[x, y - L.H * .36], [x, y + L.H * .36]], al(L.T, .5), 1.4, false, [5, 6]); L.aro(x, y, 46, L.B, 2.6, -PI / 2 - a, -PI / 2); L.aro(x, y, 46, L.B, 2.6, PI / 2 - b, PI / 2); L.t('θ₁ = ' + v.a + '°', x + 14, y - 58, L.B, 15, 'left'); L.t('θ₂ = ' + num(b * 180 / PI, 0) + '°', x - 14, y + 60, L.B, 15, 'right'); L.t('κ₁', 18, 20, L.T, 16, 'left', true); L.t('κ₂', 18, L.H - 20, L.T, 16, 'left', true);
}, 'Al pasar de un material a otro, el campo se quiebra, como la luz al entrar en el agua, aunque con otra ley.');

def('presion', [['Q', 'Carga del globo', 0, 1.6, .8, .01]], (L, v) => {
  let r = .6, w = 0; return (dt, t) => {
    const R = .62 + .3 * v.Q ** 2 / (1 + .3 * v.Q ** 2); w += ((R - r) * 60 - w * 5) * dt; r += w * dt; const k = L.s * .42, n = 26, X = a => { const q = r * (1 + .012 * sin(3 * a + t * 2)); return [L.cx + k * q * cos(a), L.cy - k * q * sin(a)]; }, C = muestra(0, TAU, 90, X); const g = L.g.createRadialGradient(L.cx - k * r * .4, L.cy - k * r * .45, 4, L.cx, L.cy, k * r); g.addColorStop(0, al(L.B, .75)); g.addColorStop(1, al(L.B, .22)); L.rell(C, g); L.l(C, L.B, 3, true); L.aro(L.cx, L.cy, k * .62, al(L.T, .3), 1.3);
    const s = (v.Q / r / r) ** 2; for (let i = 0; i < n; i++) { const a = i / n * TAU, p = X(a), l = min(s * 17, 46); if (v.Q > .05) { if (l > 3) L.f(p[0] + cos(a) * 9, p[1] - sin(a) * 9, p[0] + cos(a) * (9 + l), p[1] - sin(a) * (9 + l), L.A, 2.4); L.p(...p, 4 + 3.4 * min(v.Q, 1.2), L.C); if (v.Q > .4) L.t('+', p[0], p[1] + .5, '#1b1420', 11, 'center', false, false); } } L.dato('Presión hacia fuera: ' + num(s));
  };
}, 'Las cargas del globo se repelen entre sí y lo empujan hacia fuera desde todos los puntos. El círculo fino es su tamaño sin carga.');

def('cuadrupolo', [['d', 'Separación', .25, 1.2, .75, .01], ['g', 'Giro (grados)', 0, 180, 0, 1]], (L, v) => (dt, t) => {
  const k = min(L.W / 5, L.H / 3.8), X = q => [L.cx + q[0] * k, L.cy - q[1] * k], ax = L.W / 2 / k, ay = L.H / 2 / k, Q = rango(4, i => { const a = v.g * PI / 180 + PI / 4 + i * PI / 2; return [v.d * cos(a), v.d * sin(a), i % 2 ? -2 : 2]; }), V = (a, b) => pot(Q, (a - .5) * 2 * ax, (.5 - b) * 2 * ay); L.mapa([0, 0, L.W, L.H], 80, 60, (i, j) => L.signo(Math.tanh(V((i + .5) / 80, (j + .5) / 60) * .5) * .55)); pintaLineas(L, lineasDe(Q, 16, { dentro: (x, y) => abs(x) < ax + .1 && abs(y) < ay + .1 }), X, al(L.T, .5), t, 1.4); Q.forEach(q => pintaCarga(L, ...X(q), q[2], 14));
}, 'Dos dipolos opuestos pegados. La carga total es cero y el dipolo también, pero el campo no desaparece.');

const legP = [x => 1, x => x, x => (3 * x * x - 1) / 2, x => (5 * x ** 3 - 3 * x) / 2];
def('multipolar', [['a', 'Monopolo', -1, 1, 0, .01], ['b', 'Dipolo', -1, 1, .25, .01], ['c', 'Cuadrupolo', -1, 1, .8, .01], ['d', 'Octupolo', -1, 1, .3, .01]], (L, v) => {
  L.el = .25; return dt => {
    L.gira(dt, .3); const A = [v.a, v.b, v.c, v.d], f = c => A.reduce((s, a, l) => s + a * legP[l](c), 0), nt = 26, nf = 34, k = L.s * .4 / max(.7, ...muestra(-1, 1, 60, c => abs(f(c)))), cy = L.H * .5, P = rango(nt + 1, i => { const t = i / nt * PI, r = f(cos(t)), a = abs(r); return rango(nf + 1, j => { const q = j / nf * TAU; return [...L.v3(a * sin(t) * cos(q), a * sin(t) * sin(q), a * cos(t), k, cy), r]; }); }), Q = [];
    for (let i = 0; i < nt; i++) for (let j = 0; j < nf; j++) { const a = P[i][j], b = P[i + 1][j], c = P[i + 1][j + 1], d = P[i][j + 1], n = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]); Q.push([a[2] + c[2], a, b, c, d, a[4] + b[4], n]); } Q.sort((a, b) => b[0] - a[0]); for (const q of Q) { const l = lim(.75 - (q[1][1] - cy) / L.H * .7 - q[0] * .1, .35, 1.1), c = css(rgb(q[5] > 0 ? L.C : L.B).map(x => min(255, x * l))); L.rell(q.slice(1, 5), c); L.l(q.slice(1, 5), al(L.N, .28), .7, true); } L.dato('Positivo', 0, L.C); L.dato('Negativo', 1, L.B);
  };
}, 'Cualquier reparto de cargas, visto de lejos, es una mezcla de estas formas. Mueve los pesos. Arrastra para girar.', true);

def('coefcap', [['a', 'Voltaje de la esfera 1', -1.5, 1.5, 1.2, .01], ['b', 'Voltaje de la esfera 2', -1.5, 1.5, 0, .01]], (L, v) => {
  const P = [[-1.2, .3], [.9, .55], [.35, -.85]], r = [.42, .34, .28]; return (dt, t) => {
    const k = min(L.W / 5, L.H / 3.9), X = q => [L.cx + q[0] * k, L.cy + 6 - q[1] * k], ax = L.W / 2 / k, ay = L.H / 2 / k, i = L.agarra(P.map(X), 50); if (i >= 0) { P[i][0] = lim((L.m.x - L.cx) / k, -ax + .4, ax - .4); P[i][1] = lim(-(L.m.y - L.cy) / k, -ay + .4, ay - .4); for (let j = 0; j < 3; j++) if (j !== i) { const x = P[i][0] - P[j][0], y = P[i][1] - P[j][1], d = hypot(x, y) || .01, m = r[i] + r[j] + .08; if (d < m) { P[i][0] = P[j][0] + x / d * m; P[i][1] = P[j][1] + y / d * m; } } }
    const M = P.map((p, i) => P.map((q, j) => i === j ? 1 / r[i] : 1 / hypot(p[0] - q[0], p[1] - q[1]))), Q = resuelve(M, [v.a, v.b, 0]), C = P.map((p, i) => [...p, Q[i] * 5]); if (max(...Q.map(abs)) > .02) pintaLineas(L, lineasDe(C, 16, { dentro: (x, y) => abs(x) < ax + .1 && abs(y) < ay + .1 }), X, al(L.A, .55), t, 1.4);
    P.forEach((p, i) => { const o = X(p), c = css2(Q[i] > 0 ? mixc('#7b8498', L.C, min(Q[i] * 2.2, 1)) : mixc('#7b8498', L.B, min(-Q[i] * 2.2, 1))); L.bola(...o, r[i] * k, c); L.t('Q' + '₁₂₃'[i] + ' = ' + num(Q[i]), o[0], o[1] - r[i] * k - 14, L.T, 15); if (i === 2) { L.l([[o[0], o[1] + r[i] * k], [o[0], o[1] + r[i] * k + 14]], L.T, 2); [12, 8, 4].forEach((w, z) => L.l([[o[0] - w, o[1] + r[i] * k + 14 + z * 5], [o[0] + w, o[1] + r[i] * k + 14 + z * 5]], L.T, 2)); } });
  };
}, 'Aunque la esfera 2 esté a voltaje cero y la 3 a tierra, la esfera 1 les induce carga. Arrástralas para ver cuánto.', true);

def('earnshaw', [['w', 'Girar la silla', 0, 5, 0, .01]], (L, v) => {
  let y, P, a = 0, f; const nace = () => { y = [.05, .035, 0, 0]; P = []; f = 0; }; nace(); L.el = .55; L.az = .7;
  return dt => {
    L.gira(dt, 0); for (let i = 0; i < 6; i++) { const h = dt / 6 * 1.6; a += v.w * h; const c = cos(2 * a), s = sin(2 * a); y = rk(q => [q[2], q[3], -(c * q[0] + s * q[1]) * 3, -(s * q[0] - c * q[1]) * 3], y, h); } const z = (x, u) => .42 * (cos(2 * a) * (x * x - u * u) + 2 * sin(2 * a) * x * u), k = L.s * .34, cy = L.H * .55, r = hypot(y[0], y[1]); L.malla(z, [-1.1, 1.1], [-1.1, 1.1], 20, u => mixc(L.B, L.A, lim(.5 + u, 0, 1)).map(x => x * .72), k, cy, .16);
    if (r < 1.15) { guarda(P, [y[0], y[1], z(y[0], y[1]) + .03], 260); L.cola(P.map(p => L.v3(...p, k, cy)), L.C, 2.6); const b = L.v3(y[0], y[1], z(y[0], y[1]) + .09, k, cy); L.bola(b[0], b[1], 11, L.C); } else if ((f += dt) > .8) nace(); L.dato(v.w < 1.75 ? 'Siempre hay una cuesta por donde caer' : 'Girando deprisa, queda atrapada');
  };
}, 'El potencial de unas cargas quietas nunca tiene un hoyo: solo sillas de montar. Pero prueba a girarla…', true);

def('separ', [['n', 'Términos de la serie', 1, 25, 3, 1]], (L, v) => {
  L.el = .6; L.az = .75; return dt => { L.gira(dt, .08); const N = v.n, f = (x, y) => { let s = 0; const X = (x + 1) / 2, Y = (y + 1) / 2; for (let k = 0; k < N; k++) { const n = 2 * k + 1; s += 4 / PI / n * sin(n * PI * X) * exp(n * PI * (Y - 1)) * (1 - exp(-2 * n * PI * Y)) / (1 - exp(-2 * n * PI)); } return s * .8 - .3; }; L.malla(f, [-1, 1], [-1, 1], 28, z => L.calor((z + .3) / .85).map(x => x * .92), L.s * .33, L.H * .6, .1); L.dato('Suma de ' + N + (N > 1 ? ' soluciones' : ' solución')); };
}, 'Una caja con tres paredes a cero y una a voltaje fijo. Con pocos términos el borde sale ondulado; con muchos, recto.', true);

def('polariza', [['E', 'Campo eléctrico', -1.5, 1.5, .8, .01]], (L, v) => {
  let e = 0; return (dt, t) => {
    e += (v.E - e) * min(1, dt * 5); const nx = L.chico ? 7 : 9, ny = 5, w = min(L.W * .72, L.H * 1.25), h = w * ny / nx, x0 = L.cx - w / 2, y0 = L.cy - h / 2 + 6, d = w / nx, r = d * .4; L.rec(x0 - 4, y0 - 4, w + 8, h + 8, al(L.T, .05), 8, al(L.T, .25), 1.4);
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const x = x0 + (i + .5) * d + sin(t * 3 + i * 5 + j * 3) * .7, y = y0 + (j + .5) * d + cos(t * 2.7 + i * 2 + j * 7) * .7, s = e * r * .32; L.p(x - s, y, r, al(L.B, .32)); L.aro(x - s, y, r, al(L.B, .75), 1.4); L.p(x + s * .5, y, 4.6, L.C, 2); }
    const n = abs(e); if (n > .1) for (let j = 0; j < ny * 2; j++) { const y = y0 + (j + .5) / ny / 2 * h; for (const s of [1, -1]) L.t(s * sign(e) > 0 ? '+' : '−', L.cx + s * (w / 2 + 14), y, s * sign(e) > 0 ? L.C : L.B, 12 + 6 * min(n, 1)); } if (n > .05) { L.f(L.cx - 60 * e, 18, L.cx + 60 * e, 18, L.A, 3.4); L.t('E', L.cx + sign(e) * (60 * n + 14), 18, L.A, 16, 'center', true); L.f(L.cx - 45 * e, L.H - 16, L.cx + 45 * e, L.H - 16, L.T, 3.4); L.t('P', L.cx + sign(e) * (45 * n + 14), L.H - 16, L.T, 16, 'center', true); }
  };
}, 'El campo empuja las nubes de electrones hacia un lado. Dentro se compensa todo; en los bordes asoma carga.');

def('electrete', [['E', 'Campo aplicado', -2, 2, 1.8, .01]], (L, v) => {
  const nx = 9, ny = 5, A = rango(nx * ny, () => azar(TAU)); let P = 0, m = 0; return (dt, t) => {
    if (abs(v.E) > 1) m += (sign(v.E) - m) * min(1, dt * 1.1 * (abs(v.E) - .9)); const d = min(L.W * .6 / nx, L.H * .56 / ny), x0 = L.cx - d * nx / 2, y0 = L.cy - d * ny / 2; let c = 0; A.forEach((a, i) => { const f = m >= 0 ? 0 : PI, D = atan2(sin(f - a), cos(f - a)); A[i] += D * abs(m) * (abs(v.E) > 1 ? 1.6 : 0) * dt + gauss() * .012; c += cos(A[i]); }); P = c / A.length;
    if (abs(P) > .12) for (let i = 0; i < 9; i++) for (const s of [1, -1]) { const y = L.cy + ((i + .5) / 9 - .5) * d * ny * .9, x = L.cx + s * (d * nx / 2 + 12), b = (y - L.cy) / (d * ny / 2), Q = muestra(0, 1, 24, u => [x + s * u * L.W * .16 * (1 - .3 * abs(b)), y + b * u * u * L.H * .22]); L.l(Q, al(L.A, .7 * abs(P)), 1.7); L.p(...Q[floor(((t * .5 + i * .3) % 1 * (s * P > 0 ? 1 : -1) + 1) % 1 * 24)], 2.4, L.T); }
    L.rec(x0 - 8, y0 - 8, d * nx + 16, d * ny + 16, mezc2(L.N, L.T, .1), 8, al(L.T, .5), 1.6); A.forEach((a, i) => { const x = x0 + (i % nx + .5) * d, y = y0 + (floor(i / nx) + .5) * d, r = d * .3; L.l([[x - r * cos(a), y + r * sin(a)], [x + r * cos(a), y - r * sin(a)]], al(L.T, .5), 3); L.p(x + r * cos(a), y - r * sin(a), d * .15, L.C); L.p(x - r * cos(a), y + r * sin(a), d * .15, L.B); }); L.dato('Polarización: ' + num(P)); L.dato(abs(v.E) > 1 ? 'Campo fuerte: las moléculas se alinean' : abs(P) > .5 ? 'Sin campo fuerte, sigue polarizado' : 'Campo débil: no basta', 1);
  };
}, 'Alinéalo con un campo fuerte y luego baja el campo a cero. No lo olvida: es el equivalente eléctrico de un imán.');

def('coulomb', [['a', 'Primera carga', -3, 3, 2, .1], ['b', 'Segunda carga', -3, 3, -2, .1], ['r', 'Distancia', .6, 4, 1.8, .01]], (L, v) => (dt, t) => {
  const F = v.a * v.b / v.r ** 2, k = (L.W - 90) / 4.6, y = L.H * .27, x = [L.cx - v.r * k / 2, L.cx + v.r * k / 2], c = q => q > 0 ? L.C : q < 0 ? L.B : '#8d97ab', l = min(sqrt(abs(F)) * 26, v.r * k * (F < 0 ? .44 : 1) + 40, F < 0 ? 999 : x[0] - 10) + 1.5 * sin(t * 6) * (F ? 1 : 0), s = F < 0 ? 1 : -1; L.l([[x[0], y], [x[1], y]], al(L.T, .3), 1.4, false, [5, 6]); if (abs(F) > .02) { const R = 15; L.f(x[0] + s * R * .6, y, x[0] + s * (R + l), y, L.A, 5); L.f(x[1] - s * R * .6, y, x[1] - s * (R + l), y, L.A, 5); } [v.a, v.b].forEach((q, i) => { const r = 11 + 4.4 * sqrt(abs(q)); L.p(x[i], y, r, al(c(q), .25), 1.9); L.bola(x[i], y, r, c(q)); L.t(q > 0 ? '+' : q < 0 ? '−' : '0', x[i], y, '#16131c', 20, 'center', false, false); }); L.t(abs(F) < .02 ? 'sin fuerza' : F < 0 ? 'se atraen' : 'se repelen', L.cx, y + 44, L.T, 15);
  const E = L.ejes([24, L.H * .5, L.W - 48, L.H * .43], [0, 4.2], [0, 9], 'r', 'F'), q = abs(v.a * v.b); L.fn(E, u => q / u / u, .2, 4.2, L.A, 3, 200); L.l([[E.X(v.r), E.Y(0)], [E.X(v.r), E.Y(q / v.r ** 2)], [E.X(0), E.Y(q / v.r ** 2)]], al(L.C, .7), 1.4, false, [5, 5]); L.recorta(E.q, () => L.bola(E.X(v.r), E.Y(q / v.r ** 2), 8, L.C)); L.t('al doble de distancia, cuatro veces menos', L.W - 24, L.H * .5 + 6, al(L.T, .85), 13, 'right');
}, 'Signos iguales se repelen y opuestos se atraen. Sepáralas y mira cómo se desploma la fuerza.');
