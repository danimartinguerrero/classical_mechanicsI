// Modelos del Laboratorio de Mecánica y Ondas
def('onda', [['l', 'Longitud de onda', .8, 4, 2, .01], ['f', 'Frecuencia', .1, 1.2, .45, .01]], (L, v) => {
  let F = 0; return dt => {
    F += v.f * dt * TAU; const n = L.chico ? 36 : 56, a = L.H * .13, X = i => 24 + (L.W - 48) * i / (n - 1), k = i => TAU * i / (n - 1) * 6 / v.l - F, y1 = L.H * .3, y2 = L.H * .76, m = floor(n * .4);
    L.t('Transversal: vibra de lado', 16, 20, L.A, 14, 'left'); L.t('Longitudinal: vibra adelante y atrás', 16, L.H * .56, L.B, 14, 'left'); L.l(rango(n, i => [X(i), y1 - a * sin(k(i))]), al(L.A, .4), 2); L.l([[X(m), y1 - a], [X(m), y1 + a]], al(L.C, .4), 2);
    for (let i = 0; i < n; i++) { L.p(X(i), y1 - a * sin(k(i)), i === m ? 8 : 4.2, i === m ? L.C : L.A, i === m ? 2.2 : 0); const d = (L.W - 48) / n * 1.5 * sin(k(i)); for (let j = -3; j <= 3; j++) L.p(X(i) + d, y2 + j * L.H * .032, i === m && !j ? 8 : 2.8, i === m && !j ? L.C : al(L.B, .85), i === m && !j ? 2.2 : 0); }
  };
}, 'La onda avanza, pero cada punto se queda donde está: sigue a los amarillos, que solo van y vienen.');

def('galton', [['n', 'Filas de clavos', 5, 14, 10, 1, 1]], (L, v) => {
  const n = v.n, B = []; let C = Array(n + 1).fill(0), tot = 0, cd = 0; const bin = k => { let c = 1; for (let i = 0; i < k; i++) c = c * (n - i) / (i + 1); return c / 2 ** n; }, M = bin(floor(n / 2)), LIM = 420;
  return dt => {
    const w = min((L.W - 30) / (n + 2), L.H * .5 / n * 1.35), dy = L.H * .5 / n, X = (r, k) => L.cx + (k - r / 2) * w, Y = r => 26 + r * dy, base = L.H - 14, H = L.H * .34, m = max(LIM * M, ...C); cd -= dt; if (cd < 0 && tot + B.length < LIM) { cd = .035; B.push({ u: 0, k: 0, d: rango(n, () => Math.random() < .5 ? 0 : 1) }); } if (tot >= LIM && (C.f = (C.f || 0) + dt) > 4) { C = Array(n + 1).fill(0); tot = 0; }
    for (let r = 0; r < n; r++) for (let k = 0; k <= r; k++) L.p(X(r, k), Y(r), 2.8, al(L.T, .55)); C.forEach((c, k) => { const h = c / m * H; if (h) L.rec(X(n, k) - w * .4, base - h, w * .8, h, iris(k / n), 3); }); L.luz(muestra(0, n, 90, x => [X(n, x), base - H * LIM * M / m * exp(-((x - n / 2) ** 2) / (n / 2)) * min(1, tot / LIM)]), L.C, 2.6);
    for (let i = B.length; i--;) { const b = B[i]; b.u += dt * 7; const r = floor(b.u); if (r >= n) { const k = b.d.reduce((s, x) => s + x, 0); C[k]++; tot++; B.splice(i, 1); continue; } let k = 0; for (let j = 0; j < r; j++) k += b.d[j]; const f = b.u - r; L.bola(mez(X(r, k), X(r + 1, k + b.d[r]), f), Y(r) - 5 + dy * (f * f * 1.6 - f * .6), min(w * .2, 5.5), L.B); } L.dato(tot + ' bolas');
  };
}, 'Cada clavo desvía la bola al azar a un lado u otro. De mil casualidades pequeñas sale siempre la misma campana.');

def('sonar', [['d', 'Distancia al objeto (m)', .5, 4, 2.4, .01]], (L, v) => {
  let t = 0; return dt => {
    t += dt; const x0 = 54, y = L.H * .46, m = (L.W - 120) / 4, X = d => x0 + d * m, c = 1.9, T = 2 * v.d / c, P = T + 1, s = t % P, d = c * s; L.rec(x0 - 40, y - 34, 30, 68, L.T, 6); L.p(x0 - 10, y - 16, 10, L.A); L.p(x0 - 10, y + 16, 10, L.B); L.bola(X(v.d) + 22, y, 22, L.C);
    const arco = (x, r, dir, c, a) => { for (let i = 0; i < 5; i++) { const R = r - i * 7; if (R > 3) L.aro(x, y, R, al(c, a * (1 - i * .16)), 2.4, dir ? PI - .55 : -.42, dir ? PI + .55 : .42); } }; if (d < v.d) arco(x0, d * m, 0, L.A, .95); else if (d < 2 * v.d) arco(X(v.d), (d - v.d) * m, 1, L.B, .85); const te = 2 * v.d / 343 * 1000, u = min(s / T, 1); L.l([[x0, y + 66], [X(v.d), y + 66]], al(L.T, .5), 1.6); for (const x of [x0, X(v.d)]) L.l([[x, y + 60], [x, y + 72]], L.T, 2); L.t(num(v.d) + ' m', (x0 + X(v.d)) / 2, y + 84, L.T, 15);
    L.rec(x0 - 40, L.H - 34, (L.W - 28) * 1, 10, al(L.T, .12), 5); L.rec(x0 - 40, L.H - 34, max(10, (L.W - 28) * u * v.d / 4), 10, L.C, 5); L.t('ida y vuelta: ' + num(te * u, 1) + ' ms', x0 - 40, L.H - 50, L.C, 15, 'left'); L.dato('Emisor', 0, L.A); L.dato('Receptor', 1, L.B);
  };
}, 'Sale un chasquido demasiado agudo para el oído, rebota y vuelve. El tiempo que tarda da la distancia.');

def('peonza', [['s', 'Velocidad de giro del disco', 1.2, 9, 5, .01, 1], ['f', 'Empujón inicial', -1, 2, 0, .01, 1]], (L, v, p) => {
  const G = 1.7, th0 = p.th || 1.25, ps = v.s, ini = p.f ? G / ps : v.f * G / ps; let y = [th0, 0, .4, ini], sp = 0; const P = []; L.el = .3; L.az = .4;
  return dt => {
    L.gira(dt, 0); const N = 8, h = dt * 1.3 / N; for (let i = 0; i < N; i++) y = rk(q => { const s = sin(q[0]), c = cos(q[0]); return [q[1], q[3] ** 2 * s * c - ps * q[3] * s + G * s, q[3], (-2 * s * c * q[1] * q[3] + ps * s * q[1]) / (s * s)]; }, y, h); sp += ps * 1.6 * dt; const [t, , f] = y, u = [sin(t) * cos(f), sin(t) * sin(f), cos(t)], a = [cos(t) * cos(f), cos(t) * sin(f), -sin(t)], b = [-sin(f), cos(f), 0], k = L.s * .34, cy = L.H * .52, V = q => L.v3(...q, k, cy), W = (l, r, w) => V(u.map((x, i) => x * l + r * (a[i] * cos(w) + b[i] * sin(w))));
    L.l([V([0, 0, 0]), V([0, 0, -1.25])], al(L.T, .75), 6); L.l(muestra(0, TAU, 40, w => V([.45 * cos(w), .45 * sin(w), -1.25])), al(L.T, .6), 3); guarda(P, u.map(x => x * 1.22), 520); L.cola(P.map(V), L.C, 2.6, 26); L.l(muestra(0, TAU, 60, w => V([1.22 * sin(t) * cos(w), 1.22 * sin(t) * sin(w), 1.22 * cos(t)])), al(L.T, .13), 1.2);
    const R = .52, l = .74, D = muestra(0, TAU, 50, w => W(l, R, w)); L.l([V([0, 0, 0]), W(l, 0, 0)], L.T, 5); L.rell(D, al(L.A, .55)); L.l(D, L.A, 5); for (let i = 0; i < 6; i++) L.l([W(l, 0, 0), W(l, R, sp + i * PI / 3)], i ? al(L.T, .5) : L.B, i ? 2 : 4); L.l([W(l, 0, 0), W(1.22, 0, 0)], L.T, 5); L.p(...W(1.22, 0, 0).slice(0, 2), 6, L.C, 2.4); L.bola(...V([0, 0, 0]).slice(0, 2), 7, L.T);
  };
}, 'El peso intenta tumbarlo, pero como gira, en vez de caer da la vuelta. Arrastra para mirar alrededor.', true);

def('hooke', [['m', 'Peso colgado', .2, 3, 1.4, .01], ['k', 'Dureza del muelle', .6, 2.5, 1.2, .01]], (L, v) => {
  let x = .3, w = 0; return dt => {
    for (let i = 0; i < 4; i++) { w += (v.m - v.k * x - .22 * w) / max(v.m, .4) * 22 * dt / 4; x += w * dt / 4; } const [q, g] = L.dos(.42, 18), X = q[0] + q[2] / 2, y0 = q[1] + 6, u = q[3] * .17, l = q[3] * .26 + lim(x, -.6, 3.6) * u, r = 13 + v.m * 6; L.l([[X - 44, y0], [X + 44, y0]], L.T, 4); L.muelle(X, y0, X, y0 + l, 11, 13 , L.T, 1.4 + v.k * 1.1); L.rec(X - r, y0 + l, 2 * r, 2 * r * .85, L.B, 6);
    const E = L.ejes(g, [0, 4], [0, 4], 'alargamiento x', 'fuerza F'); L.fn(E, x => v.k * x, 0, 4, L.A, 3); const xe = v.m / v.k; L.l([[E.X(xe), E.Y(0)], [E.X(xe), E.Y(v.m)], [E.X(0), E.Y(v.m)]], al(L.C, .7), 1.4, false, [5, 6]); L.p(E.X(xe), E.Y(v.m), 6, L.C, 2.4); L.bola(E.X(max(x, 0)), E.Y(v.k * max(x, 0)), 8, L.B);
  };
}, 'Doble de peso, doble de alargamiento. Cambia el peso y el muelle oscila hasta encontrar su sitio.');

def('interf', [['d', 'Separación entre focos', .2, 3, 1.5, .01], ['l', 'Longitud de onda', .25, 1, .45, .01]], (L, v) => {
  let F = 0; return dt => {
    F += dt * 7; const nx = L.chico ? 100 : 140, ny = round(nx * L.H / L.W), u = 5 / nx, k = TAU / v.l, yS = ny * .12, x1 = nx / 2 - v.d / 2 / u, x2 = nx / 2 + v.d / 2 / u; L.mapa([0, 0, L.W, L.H], nx, ny, (i, j) => { const a = hypot(i - x1, j - yS) * u, b = hypot(i - x2, j - yS) * u; return L.signo((sin(k * a - F) / sqrt(1 + a) + sin(k * b - F) / sqrt(1 + b)) * .85); });
    const e = L.W / 5; for (const s of [-1, 1]) L.bola(L.cx + s * v.d / 2 * e, L.H * .12, 9, L.T); const y = L.H - 8; L.rell([[0, y], ...muestra(0, L.W, 160, x => { const a = hypot(x - L.cx + v.d / 2 * e, L.H * .86) / e, b = hypot(x - L.cx - v.d / 2 * e, L.H * .86) / e; return [x, y - 34 * cos(k * (a - b) / 2) ** 2]; }), [L.W, y]], al(L.T, .8));
  };
}, 'Dos focos emiten a la vez. Donde las olas llegan juntas se refuerzan; donde llegan al revés, calma total.');

def('doppler', [['b', 'Velocidad de la fuente / del sonido', 0, 1.5, .55, .01]], (L, v) => {
  let x = .12, F = [], e = 0; return dt => {
    const c = L.W * .2, y = L.H * .5; x += v.b * .2 * dt; if (x > 1.12 || v.b < .02 && x !== .5 && F.length > 26) { x = v.b < .02 ? .5 : -.05; F = []; } e += dt; if (e > .24) { e -= .24; F.push([x * L.W, 0]); } F.forEach(f => f[1] += c * dt); F = F.filter(f => f[1] < L.W * 1.2); F.forEach(f => L.aro(f[0], y, f[1], al(L.A, .85 * (1 - f[1] / L.W / 1.2)), 2)); const X = x * L.W; if (v.b > 1.01) { const a = Math.asin(1 / v.b), l = L.W; for (const s of [1, -1]) L.luz([[X, y], [X - l * cos(a), y + s * l * sin(a)]], L.B, 3); }
    L.rec(X - 22, y - 9, 40, 17, L.C, 5); L.rec(X - 12, y - 17, 20, 9, L.C, 3); L.p(X - 12, y + 9, 5, L.T); L.p(X + 8, y + 9, 5, L.T); L.p(X - 2, y - 20, 4, L.B, 3); L.dato('Delante se oye: ' + (v.b < .99 ? num(1 / (1 - v.b)) + ' f' : 'nada hasta el estampido'), 0, L.B); L.dato('Detrás se oye: ' + num(1 / (1 + v.b)) + ' f', 1, L.A);
  };
}, 'Delante, las ondas se amontonan y el sonido es más agudo; detrás se estiran y es más grave. Pasa de 1 y romperás la barrera del sonido.');

def('estac', [['n', 'Armónico', 1, 8, 3, 1], ['a', 'Amplitud', .2, 1, .8, .01]], (L, v) => {
  let F = 0; return dt => {
    F += dt * (2.2 + v.n * .9); const x0 = 30, w = L.W - 60, y = L.H * .5, A = L.H * .3 * v.a, f = x => sin(v.n * PI * x); for (let i = 0; i < 9; i++) L.l(muestra(0, 1, 160, x => [x0 + x * w, y - A * f(x) * cos(i / 8 * PI)]), al(L.A, .13), 1.4); L.luz(muestra(0, 1, 200, x => [x0 + x * w, y - A * f(x) * cos(F)]), L.A, 3.4); for (const x of [x0, x0 + w]) L.rec(x - 7, y - 26, 14, 52, L.T, 4);
    for (let i = 0; i <= v.n; i++) { L.p(x0 + i / v.n * w, y, 6, L.C, 2); if (i < v.n) { const X = x0 + (i + .5) / v.n * w; L.l([[X, y - A - 8], [X, y + A + 8]], al(L.B, .45), 1.4, false, [3, 5]); } } L.dato(v.n + 1 + ' nodos', 0, L.C); L.dato(v.n + (v.n > 1 ? ' vientres' : ' vientre'), 1, L.B); L.t('f = ' + v.n + ' f₁     λ = 2L/' + v.n, L.cx, L.H - 20, L.T, 16, 'center', true);
  };
}, 'Una cuerda fija por los extremos solo admite vibrar a trozos enteros: un tramo, dos, tres…');

def('chladni', [['m', 'Modo m', 1, 7, 2, 1], ['n', 'Modo n', 1, 7, 5, 1]], (L, v) => {
  const N = L.chico ? 2200 : 3200, S = rango(N, () => [azar(), azar()]); let pm = 0; return dt => {
    const q = min(L.W, L.H) - 28, x0 = (L.W - q) / 2, y0 = (L.H - q) / 2, m = v.m, n = v.n === v.m ? v.m + 1 : v.n, f = (x, y) => cos(m * PI * x) * cos(n * PI * y) - cos(n * PI * x) * cos(m * PI * y); if (pm !== m * 9 + n) { pm = m * 9 + n; S.forEach(s => { s[0] = lim(s[0] + azar(-.06, .06), 0, 1); s[1] = lim(s[1] + azar(-.06, .06), 0, 1); }); }
    L.rec(x0 - 6, y0 - 6, q + 12, q + 12, mezc2(L.N, L.A, .16), 6, al(L.A, .5), 2); L.g.fillStyle = L.C; for (const s of S) { const a = abs(f(...s)) * .045 * sqrt(dt * 60); s[0] = lim(s[0] + azar(-a, a), 0, 1); s[1] = lim(s[1] + azar(-a, a), 0, 1); L.g.fillRect(x0 + s[0] * q, y0 + s[1] * q, 1.9, 1.9); }
  };
}, 'Arena sobre una placa que vibra. Los granos saltan de donde se mueve mucho y se acumulan en los nodos, donde nada vibra.');

def('rodadura', [['a', 'Inclinación (grados)', 5, 35, 16, 1, 1]], (L, v) => {
  let t = 0; const O = [['Esfera maciza', .4, 'A'], ['Disco', .5, 'C'], ['Esfera hueca', 2 / 3, 'B'], ['Aro', 1, 'T']], g = v.a * PI / 180; return dt => {
    t += dt; const h = (L.H - 44) / 4, r = min(h * .26, 21), l = L.W - 150, al2 = min(g, .35), H = min(tan(al2) * l, h * .5); O.forEach(([n, b, c], i) => { const y0 = 26 + h * i + r, s = min(.5 * .42 * sin(g) / (1 + b) * 1.4 * t * t / .9, 1), x = 118 + r + s * (l - r), A = atan2(H, l), X = x, Y = y0 + (x - 118) / l * H - 2, col = L[c], w = s * l / r; L.l([[118, y0 + r - 2], [118 + l + 20, y0 + r - 2 + H * (l + 20) / l]], al(L.T, .4), 2.4); if (n === 'Aro') L.aro(X, Y, r - 3, col, 6); else if (n === 'Esfera hueca') { L.p(X, Y, r, al(col, .35)); L.aro(X, Y, r - 2, col, 4); } else if (n === 'Disco') L.p(X, Y, r, col); else L.bola(X, Y, r, col); L.l([[X, Y], [X + r * .82 * cos(w), Y + r * .82 * sin(w)]], n === 'Aro' || n === 'Esfera hueca' ? col : L.N, 3); L.t(n, 14, y0 + 4, col, 14, 'left'); }); if (t > sqrt(2 * .9 * 2 / (.42 * 1.4 * sin(g))) + 1.6) t = 0;
  };
}, 'Misma masa, mismo radio, misma cuesta. Gana quien tiene la masa más cerca del centro: menos momento de inercia.');

def('acopl', [['k', 'Fuerza del muelle', .02, .8, .14, .01, 1]], (L, v) => {
  let y = [.42, 0, 0, 0], T = 0; const H = [], w = 3.6 ** 2; return dt => {
    for (let i = 0; i < 4; i++) y = rk(q => [q[1], -w * q[0] - v.k * w * (q[0] - q[2]), q[3], -w * q[2] - v.k * w * (q[2] - q[0])], y, dt / 4); T += dt; guarda(H, [T, y[0], y[2]], 1500); const l = L.H * .4, d = min(L.W * .17, 90), y0 = 18, B = (s, a) => [L.cx + s * d + l * sin(a), y0 + l * cos(a)], a = B(-1, y[0]), b = B(1, y[2]), m = .55; L.rec(L.cx - d - 40, y0 - 8, 2 * d + 80, 8, L.T, 3); const p = [mez(L.cx - d, a[0], m), mez(y0, a[1], m)], q = [mez(L.cx + d, b[0], m), mez(y0, b[1], m)]; L.muelle(...p, ...q, 12, 6 + 5 * v.k, L.C, 1.8); L.l([[L.cx - d, y0], a], L.T, 3); L.l([[L.cx + d, y0], b], L.T, 3); L.bola(...a, 16, L.A); L.bola(...b, 16, L.B);
    const D = 22, x = [max(0, T - D), max(D, T)]; [[1, L.A], [2, L.B]].forEach(([i, c], j) => { const E = L.ejes([20, L.H * (.56 + .22 * j), L.W - 40, L.H * .18], x, [-.46, .46], j ? 't' : '', '', true); L.recorta(E.q, () => L.l(H.map(h => [E.X(h[0]), E.Y(h[i])]), c, 2.2)); });
  };
}, 'Solo empujas el azul, pero el muelle va pasando toda la energía al rojo… y luego se la devuelve.');

def('batidos', [['a', 'Frecuencia 1', 3, 7, 5, .01], ['b', 'Frecuencia 2', 3, 7, 5.6, .01]], (L, v) => {
  let F = 0, G = 0; return dt => {
    F += dt * v.a * 1.1; G += dt * v.b * 1.1; const S = 9, y = [L.H * .17, L.H * .37, L.H * .72], A = L.H * .075, f1 = x => sin(v.a * x + F), f2 = x => sin(v.b * x + G), P = (f, y, a) => muestra(0, S, 460, x => [L.W * x / S, y - a * f(x)]); L.l(P(f1, y[0], A), L.A, 2); L.l(P(f2, y[1], A), L.B, 2); const e = x => 2 * abs(cos(((v.a - v.b) * x + F - G) / 2)); L.rell([...P(e, y[2], A * 1.3), ...P(x => -e(x), y[2], A * 1.3).reverse()], al(L.C, .16)); L.luz(P(x => f1(x) + f2(x), y[2], A * 1.3), L.C, 2.4); L.t('suma', 16, L.H * .52, L.C, 14, 'left'); L.t('f₁', 16, 16, L.A, 15, 'left', true); L.t('f₂', 16, L.H * .28, L.B, 15, 'left', true); L.t('batidos por segundo ∝ |f₁ − f₂| = ' + num(abs(v.a - v.b)), L.W - 16, L.H - 16, L.T, 14, 'right');
  };
}, 'Dos notas casi iguales a la vez. El volumen sube y baja al ritmo de su diferencia: así se afina una guitarra.');

def('nonio', [['x', 'Abertura (mm)', 2, 34, 17.35, .05]], (L, v) => {
  let x = 10; return dt => {
    x += (v.x - x) * min(1, dt * 7); const m = (L.W - 60) / 62, x0 = 34, y = L.H * .5, X = u => x0 + u * m, a = X(x), H = L.H * .32; L.rec(x0 - 18, y - 34, L.W - x0 + 4, 34, mezc2(L.N, L.T, .28), 4); L.rell([[x0 - 18, y - 34], [x0, y - 34], [x0, y + H], [x0 - 18, y + H * .72]], mezc2(L.N, L.T, .42)); for (let i = 0; i <= 60; i++) { const h = i % 10 ? i % 5 ? 9 : 13 : 18; L.l([[X(i), y], [X(i), y - h]], L.T, i % 10 ? 1.2 : 2); if (i % 10 === 0 && X(i) < L.W - 10) L.t(i / 10, X(i), y - 25, L.T, 13); }
    L.rec(a, y, m * 21.4, 34, mezc2(L.N, L.A, .42), 4); L.rell([[a, y + 30], [a + 18, y + 34], [a + 18, y + H * .72], [a, y + H]], mezc2(L.N, L.A, .55)); const r = v.x % 1, k = round(r * 20) % 20; for (let i = 0; i <= 20; i++) { const u = X(x + i * .95), on = i === k; L.l([[u, y], [u, y + (i % 2 ? 9 : 15)]], on ? L.C : L.T, on ? 3.4 : 1.2); if (on || (i % 4 === 0 && abs(i - k) > 3)) L.t(i % 2 ? num(i / 2, 1) : i / 2, u, y + 25, on ? L.C : L.T, on ? 15 : 13); } const R = x * m / 2; L.bola((x0 + a) / 2, y + H * .62, min(R, 400), L.B); L.l([[X(x + k * .95), y - 20], [X(x + k * .95), y + 17]], al(L.C, .8), 2.4); L.dato('Regla: ' + floor(v.x + 1e-9) + ' mm'); L.dato('Nonio: ' + num(k * .05) + ' mm', 1, L.C); L.t(num(v.x) + ' mm', L.W - 18, 22, L.T, 20, 'right');
  };
}, 'Fíjate en la raya que coincide con otra de arriba (la amarilla): esa da las centésimas que la regla no puede dar.');

def('pohl', [['w', 'Frecuencia del motor / la propia', .3, 1.8, .92, .01], ['b', 'Freno magnético', .03, .5, .1, .01]], (L, v) => {
  let y = [0, 0], F = 0; const w0 = 3; return dt => {
    F += v.w * w0 * dt; for (let i = 0; i < 4; i++) y = rk(q => [q[1], -w0 * w0 * q[0] - 2 * v.b * w0 * q[1] + .17 * w0 * w0 * cos(F)], y, dt / 4); const [q, g] = L.dos(.5, 18), c = [q[0] + q[2] / 2, q[1] + q[3] / 2], r = min(q[2], q[3]) * .4, a = lim(y[0], -3, 3) * .8; L.aro(...c, r, '#c98a55', r * .15); L.aro(...c, r * 1.075, al(L.T, .4), 1.4); for (let i = 0; i < 4; i++) { const z = a + i * PI / 2; L.l([c, [c[0] + r * .93 * sin(z), c[1] - r * .93 * cos(z)]], i ? al('#c98a55', .6) : L.T, i ? 4 : 3); } L.p(c[0] + r * sin(a), c[1] - r * cos(a), 7, L.B, 2.4);
    L.l(muestra(0, 1, 100, u => { const z = a * u ** 1.5 + u * 5 * TAU, R = r * (.08 + .42 * u); return [c[0] + R * sin(z), c[1] - R * cos(z)]; }), al(L.T, .6), 1.4); L.p(...c, 6, L.T); const m = .3 * cos(F); L.l([[c[0], c[1] - r * 1.24], [c[0] + r * 1.18 * sin(m) , c[1] - r * 1.18 * cos(m)]], L.C, 2.4); L.p(c[0] + r * 1.18 * sin(m), c[1] - r * 1.18 * cos(m), 5, L.C); L.rec(c[0] - 13, c[1] + r * .8, 26, r * .36, al(L.A, .3 + v.b), 3);
    const R = (w, b) => .17 / sqrt((1 - w * w) ** 2 + (2 * b * w) ** 2), E = L.ejes(g, [.3, 1.8], [-.3, 2.4], 'ω/ω₀', 'amplitud'); for (const b of [.05, .1, .2, .4]) L.fn(E, w => R(w, b), .3, 1.8, al(L.T, .2), 1.3, 140, false); L.fn(E, w => R(w, v.b), .3, 1.8, L.A, 2.8); L.p(E.X(v.w), E.Y(min(R(v.w, v.b), 2.4)), 7, L.B, 2.4);
  };
}, 'Una rueda con un muelle en espiral, un motor que la empuja y un freno. Busca la frecuencia que la hace volverse loca.');

const DATOS = (n, f, s, sem = 3) => { let z = sem * 1000 + 7; const r = () => (z = z * 16807 % 2147483647) / 2147483647, g = () => sqrt(-2 * log(1 - r())) * cos(TAU * r()); return rango(n, i => { const x = (i + .5) / n, u = typeof s === 'function' ? s(i) : s; return [x, f(x) + u * g(), u]; }); };
const recta = (D, w) => { let S = 0, X = 0, Y = 0, XX = 0, XY = 0; D.forEach(d => { const p = w ? 1 / d[2] ** 2 : 1; S += p; X += p * d[0]; Y += p * d[1]; XX += p * d[0] ** 2; XY += p * d[0] * d[1]; }); const D0 = S * XX - X * X, a = (S * XY - X * Y) / D0; return [a, (Y - a * X) / S]; };
def('minimos', [], (L, v, p) => {
  const D = p.pesos ? DATOS(9, x => .2 + .55 * x, i => [.02, .03, .02, .03, .13, .16, .2, .17, .2][i], 5) : DATOS(8, x => .22 + .5 * x, .09, 4); if (p.pesos) { D[6][1] = .3; D[8][1] = .42; } let R = recta(D, p.pesos), Q = recta(D); return dt => {
    const E = L.ejes([22, p.pesos ? 58 : 34, L.W - 44, L.H - (p.pesos ? 80 : 56)], [0, 1], [0, 1], 'x', 'y'), X = d => [E.X(d[0]), E.Y(d[1])], i = L.agarra(D.map(X), 40); if (i >= 0) { D[i][1] = lim(1 - (L.m.y - E.q[1]) / E.q[3], .02, .98); D[i][0] = lim((L.m.x - E.q[0]) / E.q[2], .01, .99); } const a = recta(D, p.pesos), b = recta(D), k = min(1, dt * 9); R = R.map((x, i) => x + (a[i] - x) * k); Q = Q.map((x, i) => x + (b[i] - x) * k); let S = 0;
    if (p.pesos) L.l([[E.X(0), E.Y(Q[1])], [E.X(1), E.Y(Q[0] + Q[1])]], L.B, 2.4, false, [8, 7]); D.forEach(d => { const y = R[0] * d[0] + R[1], e = E.Y(y) - E.Y(d[1]); S += (d[1] - y) ** 2; const o = X(d); if (!p.pesos) { L.rec(e > 0 ? o[0] : o[0], min(o[1], E.Y(y)), abs(e), abs(e), al(L.B, .25), 0, al(L.B, .7), 1.4); } else { const h = d[2] * E.q[3]; L.l([[o[0], o[1] - h], [o[0], o[1] + h]], L.T, 2); for (const s of [1, -1]) L.l([[o[0] - 6, o[1] + s * h], [o[0] + 6, o[1] + s * h]], L.T, 2); } }); L.luz([[E.X(0), E.Y(R[1])], [E.X(1), E.Y(R[0] + R[1])]], L.C, 3.2); D.forEach(d => L.bola(...X(d), 8, L.A)); if (p.pesos) { L.dato('Con pesos: manda quien mide mejor', 0, L.C); L.dato('Sin pesos: todos votan igual', 1, L.B); } else L.dato('Suma de los cuadrados: ' + num(S, 3));
  };
}, 'Arrastra los puntos. La recta se recoloca para que el área total de los cuadrados rojos sea la mínima posible.', true);
def('ponderado', [], (L, v) => SIM.minimos.f(L, v, { pesos: 1 }), 'Arrastra los puntos. Los de barra corta tiran mucho de la recta; los de barra larga, casi nada.', true);

def('steiner', [['d', 'Distancia del eje al centro', .05, 1, .5, .01]], (L, v) => {
  let y = [.5, 0]; const K = .5 * .55 ** 2; return dt => {
    const I = K + v.d ** 2; for (let i = 0; i < 4; i++) y = rk(q => [q[1], -11 * v.d / I * sin(q[0]) * .55], y, dt / 4); const [q, g] = L.dos(.48, 18), k = min(q[2] / 1.7, q[3] / 2), c = [q[0] + q[2] / 2, q[1] + q[3] * .14 + (1 - v.d) * k * .28], o = [c[0] + v.d * k * sin(y[0]), c[1] + v.d * k * cos(y[0])], r = .55 * k; L.p(...o, r, al(L.A, .4)); L.aro(...o, r, L.A, 4); for (let i = 0; i < 6; i++) { const a = -y[0] + i * PI / 3; L.p(o[0] + r * .62 * cos(a), o[1] + r * .62 * sin(a), r * .13, L.N); } L.l([c, o], L.C, 3.4); L.p(...o, 5, L.C, 2); L.p(...c, 7, L.B, 2.4);
    const E = L.ejes(g, [0, 1], [0, 1.25], 'd', 'I'); L.rell([[E.X(0), E.Y(0)], [E.X(0), E.Y(K)], [E.X(1), E.Y(K)], [E.X(1), E.Y(0)]], al(L.A, .2)); L.fn(E, d => K + d * d, 0, 1, L.C, 3); L.l([[E.X(v.d), E.Y(K)], [E.X(v.d), E.Y(I)]], L.B, 3.4); L.p(E.X(v.d), E.Y(I), 7, L.B, 2.2); L.t('I del centro', g[0] + g[2], E.Y(K) - 13, L.A, 13, 'right'); L.t('M d²', E.X(v.d) + (v.d > .7 ? -30 : 30), E.Y(K + v.d ** 2 / 2), L.B, 15, 'center', true); L.t('periodo ' + num(sqrt(I / v.d) * 2.55), g[0] + g[2], g[1] + 6, L.T, 14, 'right');
  };
}, 'Cuanto más lejos del centro pones el eje, más cuesta hacerlo girar: el extra crece con el cuadrado de la distancia.');

def('quincke', [['d', 'Diferencia de caminos (en λ)', 0, 2, .3, .01]], (L, v) => {
  let F = 0; return dt => {
    F += dt * 6; const xi = L.W * .2, xd = L.W * .62, y1 = L.H * .32, h = L.H * .16, s = v.d * L.W * .075, l = L.W * .075 * 2, k = TAU / l, seg = (P, f0, w) => { let d = 0; const Q = []; for (let i = 1; i < P.length; i++) { const D = hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]), n = max(2, round(D / 5)); for (let j = 0; j < n; j++) Q.push([mez(P[i - 1][0], P[i][0], j / n), mez(P[i - 1][1], P[i][1], j / n), d + D * j / n]); d += D; } L.l(P, al(L.T, .5), w + 6); L.l(P, L.N, w); Q.forEach(q => { const a = sin(k * (q[2] + f0) - F); L.p(q[0], q[1], w * .34 * (.5 + .5 * abs(a)), css2(L.signo(a * .95))); }); return d; }, y = L.H * .34, cxm = L.W * .41;
    const base = L.W * .12, A = [[cxm, 30 + 14], [cxm, y], [cxm - base, y], [cxm - base, y + h], [cxm, y + h]], B = [[cxm, y], [cxm + base + s, y], [cxm + base + s, y + h], [cxm, y + h]], w = 15; seg([[cxm, 14], [cxm, y]], 0, w); const f0 = y - 14, a1 = seg([[cxm, y], [cxm - base, y], [cxm - base, y + h], [cxm, y + h]], f0, w), a2 = seg(B, f0, w); const am = cos(k * (a2 - a1) / 2), fm = k * (f0 + (a1 + a2) / 2), P = [[cxm, y + h], [cxm, L.H * .66]]; L.l(P, al(L.T, .5), w + 6); L.l(P, L.N, w); for (let u = 0; u < L.H * .16; u += 5) { const a = am * sin(fm + k * u - F); L.p(cxm, y + h + u, w * .34 * (.5 + .5 * abs(a)), css2(L.signo(a * .95))); }
    L.t('altavoz', cxm + 16, 20, L.T, 13, 'left'); L.t('esta rama se alarga', cxm + base + s + 16, y + h / 2, L.B, 13, cxm + base + s + 150 > L.W ? 'right' : 'left'); const y2 = L.H * .82, H = L.H * .1; L.l([[20, y2], [L.W - 20, y2]], al(L.T, .25), 1); L.luz(muestra(0, 1, 260, u => [20 + u * (L.W - 40), y2 - H * am * sin(u * 34 - F)]), L.C, 2.6); L.t('sonido a la salida: ' + (abs(am) * 100).toFixed(0) + ' %', L.W - 18, L.H * .82 - H - 12, L.C, 14, 'right', false, true, true);
  };
}, 'Un sonido se parte en dos caminos y se vuelve a juntar. Si uno es media onda más largo, llegan opuestos y se hace el silencio.');

def('modos', [['N', 'Número de masas', 1, 12, 5, 1], ['n', 'Modo', 1, 12, 2, 1]], (L, v) => {
  let F = 0; return dt => {
    const N = v.N, n = min(v.n, N), w = m => 2 * sin(m * PI / 2 / (N + 1)); F += dt * w(n) * 3.2; const x0 = 24, W = L.W - 48, y = L.H * .36, A = L.H * .2, X = i => x0 + W * i / (N + 1), Y = i => y - A * sin(i * n * PI / (N + 1)) * cos(F); L.l(muestra(0, N + 1, 160, i => [X(i), y - A * sin(i * n * PI / (N + 1)) * cos(F)]), al(L.C, .4), 1.6, false, [4, 6]); L.l([[x0, y], [x0 + W, y]], al(L.T, .2), 1); for (let i = 0; i <= N; i++) L.muelle(X(i), Y(i), X(i + 1), Y(i + 1), max(4, round(14 / sqrt(N))), 6, al(L.T, .65), 1.6); for (const x of [x0, x0 + W]) L.rec(x - 6, y - 24, 12, 48, L.T, 3); const r = min(W / (N + 1) * .26, 17); for (let i = 1; i <= N; i++) L.bola(X(i), Y(i), r, L.A);
    const g = [24, L.H * .68, W, L.H * .22]; L.t('frecuencias posibles', 24, L.H * .64, al(L.T, .8), 13, 'left'); L.l([[24, g[1] + g[3]], [24 + W, g[1] + g[3]]], al(L.T, .4), 1.2); for (let m = 1; m <= N; m++) { const x = 24 + w(m) / 2.05 * W, h = g[3] * (m === n ? 1 : .55); L.l([[x, g[1] + g[3]], [x, g[1] + g[3] - h]], m === n ? L.C : L.B, m === n ? 5 : 3); if (m === n) L.t('ω' + n, x + 16, g[1] + 4, L.C, 15, 'center', true); }
  };
}, 'Tantas masas, tantos modos: formas de vibrar en las que todas se mueven al mismo ritmo.');

def('calidad', [['Q', 'Factor de calidad Q', 1, 60, 12, .5]], (L, v) => {
  let t = 0; return dt => {
    t += dt; const D = 9, u = t % (D + .8), w = 5, [q, g] = L.H > L.W * .9 ? [L.caja(0, 0, 1, .5, 18), L.caja(0, .5, 1, 1, 18)] : L.dos(.56, 18), E = L.ejes(q, [0, D], [-1.15, 1.15], 't', '', true), f = t => exp(-w * t / 2 / v.Q); for (const s of [1, -1]) L.fn(E, t => s * f(t), 0, D, al(L.C, .6), 1.5, 80, false); L.fn(E, t => f(t) * cos(w * t), 0, min(u, D), L.B, 2.2, 320); L.t('oscila unas ' + num(v.Q, 0) + ' / π veces', q[0] + q[2], q[1] + 6, L.T, 14, 'right');
    const F = L.ejes(g, [.5, 1.5], [-.16, 1.12], 'ω/ω₀', ''), R = x => 1 / sqrt((1 - x * x) ** 2 * v.Q ** 2 + x * x); L.fn(F, R, .5, 1.5, L.A, 2.8, 300); const d = min(.5 / v.Q, .5); L.l([[F.X(1 - d), F.Y(.707)], [F.X(1 + d), F.Y(.707)]], L.C, 2.6); L.t('respuesta', g[0] + g[2], g[1] + 6, L.A, 13, 'right'); L.t('Δω', F.X(1 + d) + 18, F.Y(.707), L.C, 14, 'center', true);
  };
}, 'Q alto: el sistema suena mucho rato y responde solo a una frecuencia muy concreta. Una campana frente a un cojín.');

def('foucault', [['s', 'Conductividad del tubo derecho', 0, 1, .7, .01, 1]], (L, v) => {
  let a = [0, 0], b = [0, 0], t = 0; return dt => {
    const y0 = 34, H = L.H - 70, d = min(L.W * .2, 110), w = 46; t += dt; for (const [z, k] of [[a, 0], [b, v.s * 9]]) { z[1] += (1.5 - k * z[1]) * dt; z[0] = min(z[0] + z[1] * dt, 1.06); } if (b[0] > 1.05 && (b.f = (b.f || 0) + dt) > .8) { a = [0, 0]; b = [0, 0]; t = 0; } [[a, -1, 'Plástico', al(L.T, .16), 0], [b, 1, 'Cobre', al('#d08a52', .15 + .4 * v.s), v.s]].forEach(([z, s, n, c, k]) => { const x = L.cx + s * d, y = y0 + z[0] * H; L.rec(x - w / 2, y0, w, H, c, 4, al(L.T, .4), 1.6); if (k && z[0] < 1.02) for (let i = -4; i <= 4; i++) { const Y = y + 14 + i * 13, I = z[1] * k * 5.5 * exp(-((i - (i > 0 ? 1 : -1)) ** 2) / 5) * (i ? 1 : 0); if (Y > y0 && Y < y0 + H) { L.elip(x, Y, w / 2, 6, al(i > 0 ? L.A : L.C, lim(I, 0, 1)), 3); const f = t * 5 * sign(i); L.p(x + w / 2 * cos(f), Y + 6 * sin(f), 3 * lim(I * 2, 0, 1), L.T); } } if (z[0] < 1.05) { L.rec(x - 14, y, 28, 14, L.B, 3); L.rec(x - 14, y + 14, 28, 14, '#dfe5f2', 3); } L.t(n, x, 18, L.T, 14); }); L.t('mismo imán, misma altura', L.cx, L.H - 16, al(L.T, .8), 13);
  };
}, 'Dos imanes iguales caen a la vez. En el tubo de cobre nacen corrientes en anillo que lo frenan sin tocarlo.');

def('piezo', [['F', 'Fuerza', 0, 1, .7, .01]], (L, v) => {
  const H = []; let T = 0; return dt => {
    T += dt; const s = v.F * sin(T * 2.2) * .2, [q, g] = L.dos(.56, 16), k = min(q[2] / 6.2, q[3] / 6), c = [q[0] + q[2] / 2, q[1] + q[3] / 2]; let P = 0; const h = min(q[3] * .5, k * 2.75); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const o = [i * 1.72, j * 1.72]; const V = rango(6, a => { const z = PI / 2 + a * PI / 3, x = .72 * cos(z), y = .72 * sin(z); return [c[0] + (o[0] * (1 + s * .3) + x * (1 + s * .9)) * k, c[1] - (o[1] * (1 - s) + y * (1 - s * 1.5)) * k, a % 2]; }); L.l(V, al(L.T, .4), 2, true); const m = z => V.filter(p => p[2] === z).reduce((s, p) => [s[0] + p[0] / 3, s[1] + p[1] / 3], [0, 0]); V.forEach(p => L.bola(p[0], p[1], k * .19, p[2] ? L.B : L.C)); const y = s * 2.4 * k; L.f(V[0][0], c[1] - o[1] * (1 - s) * k + y, V[0][0], c[1] - o[1] * (1 - s) * k - y, L.A, 3.4); }
    const Y = 2.72 * k * (1 - s); for (const z of [1, -1]) { L.rec(c[0] - 2.8 * k, c[1] + z * Y - (z < 0 ? 8 : 0), 5.6 * k, 8, L.T, 3); const n = abs(s) * 40; for (let i = 0; i < n; i++) L.t(z * s < 0 ? '+' : '−', c[0] + ((i + .5) / n - .5) * 5 * k, c[1] + z * (Y + 16), z * s < 0 ? L.C : L.B, 14); } guarda(H, [T, s * 5], 400); const E = L.ejes(g, [max(0, T - 6), max(6, T)], [-1.2, 1.2], 't', 'voltaje', true); L.recorta(g, () => L.luz(H.map(z => [E.X(z[0]), E.Y(z[1])]), L.A, 2.8)); L.p(E.X(T), E.Y(s * 5), 6, L.A, 2.2);
  };
}, 'Al apretar el cristal, las cargas + y − se desplazan y aparece un voltaje. Y al revés: con voltaje, el cristal vibra.');

def('propaga', [['x', 'Medida x', .6, 2.6, 1.8, .01], ['s', 'Incertidumbre de x', .03, .35, .16, .01]], (L, v) => {
  const N = []; return dt => {
    const q = [60, 16, L.W - 80, L.H - 74], f = x => .32 * x * x + .12 * x, d = x => .64 * x + .12, E = L.ejes(q, [0, 3.2], [0, 3.4], '', ''), y = f(v.x), sy = d(v.x) * v.s; for (let i = 0; i < 3; i++) N.push([v.x + v.s * gauss(), 0]); for (const n of N) n[1] += dt * 1.1; while (N.length && N[0][1] > 1) N.shift(); L.fn(E, f, 0, 3.2, L.A, 3); L.rell([[E.X(v.x - v.s), E.Y(0)], [E.X(v.x - v.s), E.Y(f(v.x - v.s))], [E.X(v.x + v.s), E.Y(f(v.x + v.s))], [E.X(v.x + v.s), E.Y(0)]], al(L.B, .16)); L.rell([[E.X(0), E.Y(f(v.x - v.s))], [E.X(v.x - v.s), E.Y(f(v.x - v.s))], [E.X(v.x + v.s), E.Y(f(v.x + v.s))], [E.X(0), E.Y(f(v.x + v.s))]], al(L.C, .16));
    N.forEach(n => { const u = n[1], a = f(n[0]); u < .5 ? L.p(E.X(n[0]), mez(E.Y(0), E.Y(a), u * 2), 2, al(L.B, .8)) : L.p(mez(E.X(n[0]), E.X(0), u * 2 - 1), E.Y(a), 2, al(L.C, .8)); }); L.rell(muestra(0, 3.2, 200, x => [E.X(x), E.Y(0) + 40 * exp(-((x - v.x) ** 2) / 2 / v.s ** 2) + 1]), al(L.B, .75)); L.rell(muestra(0, 3.4, 200, z => [E.X(0) - 1 - 44 * exp(-((z - y) ** 2) / 2 / sy ** 2), E.Y(z)]), al(L.C, .75)); L.t('u(x) = ' + num(v.s), L.W - 20, E.Y(0) + 20, L.B, 15, 'right', true); L.t('u(y) = ' + num(sy), E.X(0) + 14, 26, L.C, 15, 'left', true);
  };
}, 'La duda en x entra por abajo, rebota en la curva y sale por la izquierda. Donde la curva es empinada, la duda se agranda.');

def('chi2', [], (L) => {
  const D = DATOS(9, x => .18 + .6 * x, .05, 8), C = (a, b) => D.reduce((s, d) => s + ((d[1] - a * d[0] - b) / .06) ** 2, 0); let p = [-.4, .85], P = [], q = 0; return dt => {
    const [u, g] = L.dos(.5, 18), A = [-1, 1.7], B = [-.2, 1.1], E = { X: a => u[0] + (a - A[0]) / (A[1] - A[0]) * u[2], Y: b => u[1] + u[3] * (1 - (b - B[0]) / (B[1] - B[0])) }; L.capa('c', () => { L.nivel(u, 70, 60, (i, j) => log(C(mez(A[0], A[1], i), mez(B[1], B[0], j))), rango(13, i => log(9) + .25 + i * .42), (z, i) => iris(i / 12, 62, .85), 1.8); L.rec(...u, null, 4, al(L.T, .3), 1.2); });
    if (L.m.on && L.m.x > u[0] && L.m.x < u[0] + u[2] && L.m.y > u[1] && L.m.y < u[1] + u[3]) { p = [mez(A[0], A[1], (L.m.x - u[0]) / u[2]), mez(B[1], B[0], (L.m.y - u[1]) / u[3])]; P = []; q = 0; } else { for (let i = 0; i < 3; i++) { const h = 1e-3, G = [(C(p[0] + h, p[1]) - C(p[0] - h, p[1])) / 2 / h, (C(p[0], p[1] + h) - C(p[0], p[1] - h)) / 2 / h], m = hypot(...G), s = min(2.2e-4 * m, .35 * dt) / (m || 1); p = [p[0] - G[0] * s, p[1] - G[1] * s]; } if ((q += dt) > 9) { p = [azar(-.8, 1.4), azar(0, 1)]; P = []; q = 0; } } P.push([E.X(p[0]), E.Y(p[1])]); L.cola(P, L.T, 2.6, 10); L.bola(E.X(p[0]), E.Y(p[1]), 8, L.B); L.t('pendiente', u[0] + u[2] - 6, u[1] + u[3] - 12, al(L.T, .8), 13, 'right'); L.t('ordenada', u[0] + 8, u[1] + 12, al(L.T, .8), 13, 'left');
    const F = L.ejes(g, [0, 1], [0, 1], 'x', 'y'); D.forEach(d => { const h = .06 * g[3]; L.l([[F.X(d[0]), F.Y(d[1]) - h], [F.X(d[0]), F.Y(d[1]) + h]], al(L.T, .7), 1.8); L.p(F.X(d[0]), F.Y(d[1]), 5, L.A); }); L.recorta(g, () => L.luz([[F.X(0), F.Y(p[1])], [F.X(1), F.Y(p[0] + p[1])]], L.B, 3)); L.t('χ² = ' + num(C(...p), 1), g[0] + g[2], g[1] + 8, L.C, 15, 'right');
  };
}, 'Cada punto del mapa es una recta posible. La bola baja hasta el fondo del valle: la recta que mejor encaja. Toca el mapa para soltarla.', true);

const lgam = z => { const c = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, .001208650973866179, -.000005395239384953]; let x = z, y = z, t = x + 5.5; t -= (x + .5) * log(t); let s = 1.000000000190015; for (const q of c) s += q / ++y; return -t + log(2.5066282746310005 * s / x); }, tpdf = (t, n) => exp(lgam((n + 1) / 2) - lgam(n / 2)) / sqrt(n * PI) * (1 + t * t / n) ** (-(n + 1) / 2), t95 = n => { let s = 0, t = 0; const h = .002; while (s < .475 && t < 14) { s += tpdf(t + h / 2, n) * h; t += h; } return t; };
def('student', [['n', 'Grados de libertad ν', 1, 30, 3, 1]], (L, v) => {
  let n = v.n, m = {}, k; return dt => {
    n += (v.n - n) * min(1, dt * 6); k = m[v.n] ??= t95(v.n); const E = L.ejes([20, 44, L.W - 40, L.H - 70], [-6, 6], [0, .43], 't', ''), f = t => tpdf(t, n); L.rell([[E.X(-min(k, 6)), E.Y(0)], ...muestra(-min(k, 6), min(k, 6), 120, t => [E.X(t), E.Y(f(t))]), [E.X(min(k, 6)), E.Y(0)]], al(L.A, .28)); L.fn(E, t => exp(-t * t / 2) / sqrt(TAU), -6, 6, al(L.T, .5), 1.8, 160, false); L.fn(E, f, -6, 6, L.C, 3.2, 200); for (const s of [1, -1]) if (k < 6) L.l([[E.X(s * k), E.Y(0)], [E.X(s * k), E.Y(f(k)) - 26]], L.B, 2.4); L.dato('Para acertar el 95 %: ± ' + num(k) + ' desviaciones', 0, L.B); L.dato('Con infinitas medidas: ± 1,96', 1, al(L.T, .8));
  };
}, 'Con pocas medidas (ν pequeño) las colas engordan: hay que dar un margen mayor. En gris, la campana de Gauss.');

def('residuos', [['a', 'Efecto escondido', 0, 1, .55, .01], ['z', 'Ampliación', 1, 30, 16, 1]], (L, v) => {
  const D = DATOS(26, x => .12 + .72 * x, .006, 6); return () => {
    const Q = D.map(d => [d[0], d[1] + v.a * .024 * sin(d[0] * 11), d[2]]), R = recta(Q), a = [22, 34, L.W - 44, L.H * .42], b = [22, L.H * .62, L.W - 44, L.H * .32], E = L.ejes(a, [0, 1], [0, 1], 'x', 'y'), F = L.ejes(b, [0, 1], [-1, 1], '', '', true); L.luz([[E.X(0), E.Y(R[1])], [E.X(1), E.Y(R[0] + R[1])]], L.C, 2.4); const P = Q.map(d => [F.X(d[0]), F.Y(lim((d[1] - R[0] * d[0] - R[1]) * v.z * 1.6, -1.05, 1.05))]); L.l(P, al(L.B, .35), 1.6); Q.forEach((d, i) => { L.p(E.X(d[0]), E.Y(d[1]), 4.4, L.A); L.l([[P[i][0], F.Y(0)], P[i]], al(L.B, .6), 1.6); L.p(...P[i], 5, L.B); }); L.dato('Los datos parecen una recta perfecta…'); L.t('…pero los residuos, ampliados ×' + v.z + ', no son azar', 16, b[1] - 14, L.B, 14, 'left');
  };
}, 'Lo que sobra al restar la recta. Si queda un dibujo, el modelo se deja algo; si queda ruido, todo va bien.');

def('tipoab', [['s', 'Dispersión de las medidas', .1, 1.5, .8, .01], ['r', 'Resolución del aparato', .1, 2, 1, .01]], (L, v) => {
  const S = rango(12, () => gauss()); return () => {
    const n = S.length, a = v.s / sqrt(n) * 2.2, b = v.r / sqrt(12) * 2.2, u = hypot(a, b), [q, g] = L.dos(.55, 18), k = min(q[2] / 2.4, q[3] / 2.5) , x0 = q[0] + (q[2] - b * k) / 2 , y0 = q[1] + q[3] / 2 + a * k / 2 , A = [x0, y0 - a * k], B = [x0 + b * k, y0], C = [x0, y0]; L.rell([[x0, y0], A, [x0 - a * k, y0 - a * k], [x0 - a * k, y0]], al(L.A, .3)); L.rell([[x0, y0], B, [x0 + b * k, y0 + b * k], [x0, y0 + b * k]], al(L.B, .3)); L.l([C, A], L.A, 4); L.l([C, B], L.B, 4); L.luz([A, B], L.C, 4); L.t('uᴬ', x0 - 14, y0 - a * k / 2, L.A, 16, 'right', true); L.t('uᴮ', x0 + b * k / 2, y0 + 18, L.B, 16, 'center', true); L.t('u total = ' + num(u / 2.2), (A[0] + B[0]) / 2 + 14, (A[1] + B[1]) / 2 - 14, L.C, 16, 'left', true);
    const E = L.ejes([g[0], g[1], g[2], g[3] * .4], [-3, 3], [0, 1.1], '', ''), F = L.ejes([g[0], g[1] + g[3] * .56, g[2], g[3] * .4], [-3, 3], [0, 1.1], '', ''); L.fn(E, x => exp(-x * x / 2 / v.s ** 2) * .9, -3, 3, L.A, 2.6); S.forEach(s => L.p(E.X(lim(s * v.s, -3, 3)), E.Y(0) - 5, 3.4, L.T)); const r = v.r / 2; L.rell([[F.X(-r), F.Y(0)], [F.X(-r), F.Y(.8)], [F.X(r), F.Y(.8)], [F.X(r), F.Y(0)]], al(L.B, .3)); L.l([[F.X(-r), F.Y(0)], [F.X(-r), F.Y(.8)], [F.X(r), F.Y(.8)], [F.X(r), F.Y(0)]], L.B, 2.6); L.t('A: repetir', g[0] + g[2], g[1] + 8, L.A, 13, 'right'); L.t('B: el aparato', g[0] + g[2], g[1] + g[3] * .56 + 2, L.B, 13, 'right');
  };
}, 'Las dos dudas se combinan como los catetos de un triángulo rectángulo: la incertidumbre total es la hipotenusa.');
