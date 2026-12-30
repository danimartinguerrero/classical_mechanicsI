# Dónde pasa: la Casa de las Conchas (iPhone) y la Plaza Mayor (Android), el letrero de madera que dice los pasos, la rana y su lengua.
# El cuadro son 270 × 338 casillas de cuatro píxeles; sobran dos píxeles por abajo.
from pixel import *
from pincel import RNG, Tela
W, H = 1080, 1350; WC, HC = 270, 338; SUELO = 322; RX, RY = 204, SUELO - 90     # la esquina de la rana (la calavera apoya en el suelo)
R62 = {k: arte('rana62' + k) for k in 'abcd'}
def est(M, S, x, y, esp=False):
    if esp: S = S[:, ::-1]
    x, y = int(round(x)), int(round(y)); h, w = S.shape[:2]; x0, y0, x1, y1 = max(0, x), max(0, y), min(M.shape[1], x + w), min(M.shape[0], y + h)
    if x1 > x0 and y1 > y0: q = S[y0 - y:y1 - y, x0 - x:x1 - x].astype(np.float32); a = q[..., 3:] / 255; M[y0:y1, x0:x1] = M[y0:y1, x0:x1] * (1 - a) + q[..., :3] * a
def rec(M, x, y, w, h, c, a=1.):
    x0, y0, x1, y1 = max(0, int(x)), max(0, int(y)), min(M.shape[1], int(x + w)), min(M.shape[0], int(y + h))
    if x1 > x0 and y1 > y0: M[y0:y1, x0:x1] = M[y0:y1, x0:x1] * (1 - a) + np.float32(rgb(c) if isinstance(c, str) else c) * a
def enlosado(M, y, C, luz, sem=3):
    r = RNG(sem); rec(M, 0, y, WC, HC - y, C[0])
    for _ in range(int(WC * (HC - y) / 8)): rec(M, int(r.integers(-4, WC)), y + 1 + int(r.random() ** 1.3 * (HC - y - 1)), 3 + int(r.integers(14)), 1, C[int(r.integers(len(C)))])
    x = 0
    while x < WC: l = 2 + int(r.integers(12)); r.random() < .86 and rec(M, x, y, l, 1, luz); x += l + int(r.integers(0, 2))
def penumbra(M, foco, r, k=(.50, .44, .66), sem=2):                           # la pared se apaga hacia fuera, a trazos y no en degradado
    y, x = np.mgrid[0:HC, 0:WC]; d = np.min([np.hypot((x - a) / b, (y - c) / b) for a, c, b in foco], 0); g = RNG(sem); n = np.kron(g.random((HC, WC // 6 + 1)), np.ones((1, 6)))[:, :WC]; q = np.clip(np.floor((d * r + (n - .5) * .5) * 4) / 4, 0, 1)[..., None]; M *= (1 - q) + np.float32(k) * q
def conchas():
    M = np.zeros((HC, WC, 3), np.float32); c = lee(os.path.join(JUEGO, 'arte/conchas.png'))
    for x in range(-52, WC, 160): [est(M, c, x, y) for y in range(SUELO - 96 * 4, HC, 96)]
    est(M, arte('ventana'), 217, 96); est(M, arte('farol'), 207, 176); penumbra(M, [(236, 124, 78), (212, 186, 58)], 1.); enlosado(M, SUELO, ['#4a2642', '#5b2f4a', '#6e3b4c', '#3a1c38'], '#c07a5a'); return M
def plaza():
    M = np.zeros((HC, WC, 3), np.float32); M[:] = rgb('#131a52'); est(M, arte('cielo'), -230, SUELO - 132 - 296); y0 = SUELO - 132
    for i, x in enumerate(range(204 - 48 * 5, WC, 48)): est(M, arte(('tramo', 'tramo2', 'tramo3')[(i * 2 + 1) % 3]), x, y0)
    est(M, arte('pabellon'), 204 - 48 + 24, y0 - 52); penumbra(M, [(228, 150, 120)], 1., (.52, .46, .70), 5); enlosado(M, SUELO, ['#432750', '#352046', '#4d2d54', '#2f1b40', '#573350'], '#ffcf9a', 12); return M
FONDOS = {}
def fondo(so):
    if so not in FONDOS: FONDOS[so] = conchas() if so == 'iphone' else plaza()
    return FONDOS[so]
def vivo(M, so, t):                                                           # lo que se mueve en la pared: el farol, las ventanas y un bicho que ronda la luz
    p = .5 + .5 * math.sin(t * 1.3 + 1) * math.sin(t * .77 + 2)
    if so == 'iphone':
        x, y = 212, 186; [rec(M, x + a, y + b, w, h, (255, 206, 120), k) for a, b, w, h, k in ((-9, -6, 18, 12, .10 + .05 * p), (-6, -9, 12, 18, .10 + .05 * p), (-5, -3, 10, 6, .14 + .06 * p), (-3, -5, 6, 10, .14 + .06 * p))]
        if .5 + .5 * math.sin(t * 1.04 + 4) * math.sin(t * .62 + 5) > .72: rec(M, 222, 116, 13, 27, (255, 248, 214), .26); rec(M, 238, 116, 13, 27, (255, 248, 214), .26)
        for k in range(2): a, b = x + 11 * math.sin(t * (2.1 + k) + k * 2) * math.cos(t * .9), y - 2 + 8 * math.sin(t * (2.7 - .5 * k) + k); rec(M, a, b, 1, 1, '#fff3c8' if math.sin(t * 9 + k) > 0 else '#c98a4a')
    else:
        r = RNG(5)
        for _ in range(16):
            x, y, v, f = int(r.integers(WC)), int(r.integers(60, 134)), .8 + r.random(), r.random() * 9
            if abs(x - 228) < 52 and y > 84: continue
            a = .5 + .5 * math.sin(t * v * 1.6 + f); a > .45 and rec(M, x, y, 1, 1, '#ffffff' if r.random() < .7 else '#ffe6b0', a)
        x, y = 228, SUELO - 132 + 87; [rec(M, x + a, y + b, w, h, (255, 214, 140), k) for a, b, w, h, k in ((-7, -5, 14, 10, .10 + .05 * p), (-5, -7, 10, 14, .10 + .05 * p))]

# ---- el letrero: una tabla colgada de dos cadenas, que gira para decir lo siguiente
SW, SH, SX, SY = 252, 58, 9, 9
def tabla():
    r = RNG(14); t = Lienzo(SW, SH + 2); C = ['#7a4138', '#6b3634', '#8a4d3e', '#74403a', '#5f3032']; t.r(0, 0, SW, SH, C[0]); t.r(1, SH, SW - 2, 2, '#1c0f26')
    for _ in range(int(SW * SH / 11)): t.r(int(r.integers(-6, SW)), 1 + int(r.integers(SH - 3)), 6 + int(r.integers(30)), 1, C[int(r.integers(5))])
    for _ in range(70): t.r(int(r.integers(-6, SW)), 1 + int(r.integers(SH - 3)), 8 + int(r.integers(34)), 1, ('#4a2430', '#9c5a46')[int(r.integers(2))])
    for x, y in ((56, 44), (170, 12), (214, 40)): t.r(x, y, 6, 1, '#4a2430'); t.r(x + 1, y + 2, 5, 1, '#4a2430'); t.r(x - 1, y + 1, 1, 1, '#4a2430'); t.r(x + 6, y + 1, 1, 1, '#4a2430'); t.r(x + 1, y + 1, 4, 1, '#9c5a46')
    def canto(x, y, l, c, k, v=False):
        i = 0
        while i < l: n = 3 + int(r.integers(12)); r.random() < k and t.r(*((x, y + i, 1, min(n, l - i)) if v else (x + i, y, min(n, l - i), 1)), c); i += n
    canto(0, SH - 1, SW, '#3a1c2e', .95); canto(0, SH - 2, SW, '#54283a', .5); canto(0, 1, SW, '#c4735a', .6); canto(0, 0, SW, '#ffb58a', .95); canto(0, 1, SH - 2, '#c4735a', .7, True); canto(SW - 1, 1, SH - 2, '#ffc48a', .8, True)
    for x in (5, SW - 7):
        for y in (5, SH - 8): t.r(x, y + 1, 2, 2, '#2a1426'); t.r(x, y, 2, 1, '#ffd9a8'); t.r(x, y + 1, 1, 1, '#b8887a')
    for x, y in ((0, 0), (SW - 1, 0), (0, SH), (SW - 1, SH), (0, SH + 1), (SW - 1, SH + 1)): t.a[y, x] = 0
    return t.a
TABLA = tabla(); MED = arte('medalla'); _l = {}
def rotulado(num, filas):                                                     # filas: [(texto, color, píxeles por punto de letra)]; deja la tabla ya escrita, a 2 píxeles por casilla
    k = (num, filas)
    if k in _l: return _l[k]
    L = Lienzo(SW * 2, (SH + 2) * 2); L.pega(crece(TABLA, 2), 0, 0); P = np.array(crece(L.a, 2)); D = Lienzo(P.shape[1], P.shape[0]); D.a[:] = P; x0 = 0
    if num: x0 = 108; q = crece(MED, 4); D.pega(q, 28, (SH * 4 - 76) // 2); m = letra(str(num), 3); j = np.nonzero(m.any(1))[0]; m = m[j[0]:j[-1] + 1]; X = 28 + 38 - m.shape[1] / 2; Y = SH * 2 - m.shape[0] / 2; D._pon(X, Y + 3, m, '#3a1c2e'); D._pon(X, Y, m, '#ffe2a0')
    M = [letra(s, z) for s, _, z in filas]; paso = [0]                          # se centra la tinta, no la caja de la letra
    for a, b in zip(filas, filas[1:]): paso.append(paso[-1] + round((25 if set(a[0]) & set('gjpqy') else 23.5) * a[2] + 10 - 4 * b[2]))
    j0 = np.nonzero(M[0].any(1))[0][0]; j1 = paso[-1] + np.nonzero(M[-1].any(1))[0][-1] + 1; y = (SH * 4 - (j1 - j0)) / 2 - j0 - 2
    for (s, c, z), m, d_ in zip(filas, M, paso):
        x = x0 + (SW * 4 - x0 - (16 if num else 0) - m.shape[1]) / 2; q = round(y + d_)
        if m.shape[1] > SW * 4 - x0 - 34: print('ANCHO', s, m.shape[1], SW * 4 - x0 - 34)
        for d in (z, 2 * z - 1): D._pon(x, q + d, m, '#2e1428')
        D._pon(x, q, m, c)
    _l[k] = D.a; return D.a
def cadenas(D, dy=0):
    for x in (SX + 24, SX + SW - 26):
        for j in range(-1, 4): y = j * 6 + dy / 4 - 2; trazos(D, [(x, y, 4, 5, *rgb('#1c0f26'), 1), (x + 1, y + 1, 2, 3, *rgb('#120a1e'), 1), (x, y, 4, 1, *rgb('#d8b48a'), 1), (x, y, 1, 5, *rgb('#8a6a5a'), 1)], 4)
def letrero(D, S, giro=1., dy=0.):                                            # giro: 1 de frente, 0 de canto
    cadenas(D, dy); h = max(.055, abs(giro)); y = SY * 4 + dy; m = SH * 2; B = S
    if giro < .999: B = S.copy(); B[..., :3] = (B[..., :3] * (.55 + .45 * h)).astype(np.uint8); B = np.array(Image.fromarray(B).resize((S.shape[1], max(3, round(S.shape[0] * h))), Image.NEAREST))
    pega(D, B, SX * 4, y + m - m * h, 1.)

# ---- la rana y su lengua
def boca(u): return 0 if u < 0 else 1 if u < .10 else 2 if u < .62 else 1 if u < .74 else 0 if u < .9 else 1 if u < 1. else 2 if u < 1.5 else 1 if u < 1.62 else 0
BX, BY = RX + 24, RY + 18                                                     # el centro de la boca, en casillas
def rana(M, t, croa=-9., come=0., dy=0):                                      # croa: segundos desde que croa; come: cuánta boca abre, de 0 a 1
    b = boca(croa); k = 'acd'[b] if b else 'b' if (t + 1.3) % 4.3 < .13 else 'a'; x, y = RX, RY + dy; rec(M, x + 3, SUELO + 7, 56, 3, '#170a20', .55); rec(M, x + 8, SUELO + 6, 44, 5, '#170a20', .45); est(M, R62[k], x, y)
    if come > 0: h = 1 + round(3 * come); rec(M, x + 18, y + 18, 13, h, '#4a1030'); rec(M, x + 19, y + 18 + h, 11, 1, '#120d24'); rec(M, x + 20, y + 17 + h, 9, 1, '#a83a5c') if h > 2 else None
def lengua(D, x, y, u):                                                       # u: 0 dentro, 1 llega a (x, y), en píxeles del cuadro
    if u <= 0: return
    a, b = BX + .5, BY + 1.5; X, Y = x / 4, y / 4; cx, cy = a + (X - a) * .45, b + (Y - b) * .16 - 4; n = max(8, int(math.hypot(X - a, Y - b) * 1.3)); L = []; P = [(a, b)]
    for i in range(1, n + 1): q = i / n * u; P.append(((1 - q) ** 2 * a + 2 * q * (1 - q) * cx + q * q * X, (1 - q) ** 2 * b + 2 * q * (1 - q) * cy + q * q * Y))
    P = [(math.floor(p), math.floor(q)) for p, q in P]; e = P[-1]
    for d, c in (((-1, 4), '#4a0f2e'), ((0, 2), '#f0587a')): L += [(p + d[0], q + d[0], d[1], d[1], *rgb(c), 1) for p, q in dict.fromkeys(P)]
    L += [(p, q, 1, 1, *rgb('#ffa8b8'), 1) for i, (p, q) in enumerate(dict.fromkeys(P)) if i % 5 < 3]
    for x0, y0, w, h, c in ((-3, -2, 8, 6, '#4a0f2e'), (-2, -3, 6, 8, '#4a0f2e'), (-2, -2, 6, 6, '#f0587a'), (-2, -2, 4, 2, '#ffa8b8'), (2, 3, 2, 1, '#c03a62')): L.append((e[0] + x0, e[1] + y0, w, h, *rgb(c), 1))
    trazos(D, L, 4)
def salpica(D, x, y, u, c=('#ffd98c', '#fff3c8', '#ff9db4', '#c9b6ff')):      # las chispas del lengüetazo
    if not 0 <= u < 1: return
    r = RNG(int(x * 7 + y)); L = []
    for i in range(14): a = i / 14 * math.tau + r.random() * .3; d = (4 + 13 * sale(u, 3)) * r.uniform(.7, 1.15); g = 2 if i % 3 == 0 and u < .6 else 1; L.append((math.floor(x / 4 + math.cos(a) * d), math.floor(y / 4 + math.sin(a) * d + 5 * u * u), g, g, *rgb(c[i % 4]), 1 if u < .55 else (1 - u) / .45))
    trazos(D, L, 4)
