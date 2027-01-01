from pinta import *
@carta
def c0901(c):                                                   # la tormenta de Carrington
    F, M, D = c.F, c.M, c.D; cielo(F, ['#0c0c30', '#121440', '#1a1c50', '#241f58', '#32245c'], 0, 78, 5, 2); estrellas(F, 70, 29, 60)
    for k, (y0, am, C, h) in enumerate(((34, 7, ('#8a1e4a', '#c83458', '#ff7a6a'), 34), (46, 6, ('#1c5a5c', '#2a9a6c', '#8af0a0'), 26), (52, 4, ('#1c4a5c', '#2a7a6c', '#5ad08a'), 18))):
        for x in range(90):
            yb = y0 + am * math.sin(x * .07 + k * 1.9) + 3 * math.sin(x * .19 + k); L = h * (.6 + .4 * math.sin(x * .9 + k * 3) * math.sin(x * .31)); r = RNG(x * 3 + k)
            for j in range(int(L)):
                u = j / L; r.random() < (1 - u) * .95 and F.px(x, yb - j, C[2] if u < .1 else C[1] if u < .42 else C[0])
    masa(F, [(0, 84), (0, 74), (24, 70), (50, 75), (74, 69), (90, 73), (90, 84)], ['#141238', '#1c1844', '#241e50'], 7, filo='#3a8a6c'); suelo(M, 80, ['#16142c', '#1e1a38', '#282244', '#332a50'], 6, '#4a6a6c')
    for x, h, w in ((14, 60, 3), (52, 46, 2), (78, 36, 2)):
        y = 92 - (60 - h) * .2; D.b(x, y - h, w, h, '#2a1626'); D.b(x, y - h, 1, h, '#a8643a'); [D.b(x - w * 2, y - h + 5 + i * 6, w * 5, 1 + (w > 2), '#4a2a34') for i in (0, 1)]; [D.b(x - w * 2 + q, y - h + 3 + i * 6, 1, 2, '#8fd8e8') for i in (0, 1) for q in (0, w * 5 - 1)]
    P = [(-4, 33), (14, 37), (52, 47), (78, 53), (94, 52)]
    for d in (0, 6):
        for (x0, y0), (x1, y1) in zip(P, P[1:]): [D.px(x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + 9 * u * (1 - u) * (1 if x1 - x0 > 20 else .5) + d * (1 - min(1, (x0 + (x1 - x0) * u) / 130)), '#c8a0a8') for u in np.arange(0, 1, .012)]
    for X, Y in ((20, 38), (52, 48), (36, 46)): [D.px(X + a, Y + b, k) for a, b, k in ((0, 0, '#ffffff'), (1, -1, '#ffe08a'), (-1, 1, '#ffe08a'), (2, 1, '#ffe08a'), (-2, -1, '#ffe08a'), (1, 2, '#8fd8ff'), (-1, -3, '#8fd8ff'), (3, 0, '#8fd8ff'))]
@carta
def c0905(c):                                                   # el disco de las Voyager
    F, M, D = c.F, c.M, c.D; cielo(F, ESPACIO, 0, H, 5, 3); estrellas(F, 90, 35, 100); n = campo(W, H, 12, 9, 6, 4); d = np.abs(F.X * .7 + F.Y * .7 - 70) / 34 + (n - .5); velo(F, d < .7, '#2a2468', .5); velo(F, d < .35, '#5a3a78', .4)
    x, y, r = 45, 47, 34; d = np.hypot(M.X - x, M.Y - y); a = np.degrees(np.arctan2(M.Y - y, M.X - x)); M.pon(np.hypot(M.X - x - 2, M.Y - y - 2) < r, '#080618'); m = d < r
    v = .5 + .5 * np.cos(np.radians(2 * (a + 50))); v = np.clip(v * .7 + .2 + (np.sin(d * 3.1) * .09) + (racha(W, H, 3, 4) - .5) * .12, 0, .99); M.tonos(m, np.floor(v * 6), ['#5c3018', '#8f5a24', '#c08430', '#e6b04a', '#ffd878', '#fff6c8']); M.pon((d < r) & (d > r - 1.4), '#8f5a24'); M.pon(np.abs(d - 27) < .5, '#7a4a20'); M.pon(np.abs(d - 20) < .5, '#8f5a24')
    bola(M, x, y, 10.5, ['#c8b890', '#ece0c0', '#fffaea'], man=.1, amb=.6, borde='#5c3018'); M.trazos(np.hypot(M.X - x, M.Y - y) < 9, 16, (3, 7), 0., ['#8a6a5a', '#b89a7a'], 4); M.pon(np.hypot(M.X - x, M.Y - y) < 1.8, '#100c24')
    linea(D, 84, 8, 66, 34, HIERRO[3], 3); linea(D, 84, 8, 66, 34, HIERRO[4]); bloque(D, 60, 32, 9, 6, HIERRO, 4); D.b(60, 38, 1, 4, '#ffffff'); bola(D, 84, 8, 5, HIERRO)
    for i, (X, Y, k) in enumerate(((10, 20, '#8fd8ff'), (19, 11, '#ffe08a'), (80, 78, '#ffb0c0'), (71, 88, '#8fe0a0'), (8, 80, '#ffe08a'))): D.b(X, Y, 3, 2, k); D.b(X + 2, Y - 6, 1, 6, k); i % 2 == 0 and (D.b(X + 2, Y - 6, 4, 1, k), D.b(X + 5, Y - 6, 1, 6, k), D.b(X + 3, Y - 1, 3, 2, k)) or D.b(X + 3, Y - 5, 2, 1, k)
    filete(D, '#0a0820')
@carta
def c0914(c):                                                   # la primera onda gravitacional
    F, M, D = c.F, c.M, c.D; cielo(F, ESPACIO, 0, H, 5, 3); estrellas(F, 70, 37, 46); x, y = 45, 50
    for i in range(12000): r = RNG(0) if i == 0 else r; q = r.random() ** .7 * 62; a = r.random() * 6.283; v = math.sin(q * .46 - 2 * a + 1.2); X, Y = x + q * math.cos(a), y + 9 + q * .52 * math.sin(a) - v * 5 * math.exp(-q / 70); k = ['#1c2c7a', '#2c4aa8', '#4a78d8', '#8fb8ff', '#e0f0ff'][int(min(4, (v * .5 + .5) * 5))]; Y > 20 and F.px(X, Y, k) if r.random() < .55 else None
    for s, (X, Y, R) in enumerate(((34, 45, 9), (58, 51, 7.5))):
        d = np.hypot(D.X - X, D.Y - Y); aro(D, X, Y, R + 2.5, R + 2.5, '#ff9a4a', 0, 360, .7, s); aro(D, X, Y, R + 1.4, R + 1.4, '#ffd890', 150 + s * 180, 330 + s * 180, 1, s, 2); D.pon(d < R + .6, '#fff6d8'); D.pon(d < R, '#04030e')
        for i in range(26): a = (150 + i * 7 + s * 180) * math.pi / 180; q = R + 3 + i * .34; D.px(X + q * math.cos(a) * 1.1, Y + q * math.sin(a) * .8, '#ff8a5a' if i % 2 else '#8a3a6a')
    bloque(D, 0, 86, 90, 16, ['#0c0a24', '#141238', '#1c1a4a', '#1a1844'], 4); P = [94 - (5.4 * math.exp(-((u - 60) / 24) ** 2) * math.sin(u * u * .0052 + 1) if u < 66 else 5 * math.exp(-(u - 66) / 4) * math.sin(u * 1.1)) for u in range(90)]; [linea(D, i, P[i], i + 1, P[i + 1], '#8af0c0') for i in range(89)]
@carta
def c0923(c):                                                   # Neptuno, donde decían las cuentas
    F, M, D = c.F, c.M, c.D; cielo(F, ESPACIO, 0, H, 5, 3); estrellas(F, 90, 41, 100); x, y, r = 40, 46, 33; halo(F, x, y, 41, ['#0c1658', '#142a80', '#2448a8'], 4, .08)
    n = campo(W, H, 26, 5, 8, 4); d = np.hypot(M.X - x, M.Y - y); m = d < r; u, v = (M.X - x) / r, (M.Y - y) / r; z = np.sqrt(np.maximum(0, 1 - u * u - v * v)); lu = np.clip(-.5 * u - .42 * v + .76 * z, 0, 1); M.tonos(m, np.floor(np.clip(.08 + lu * .8 + (n - .5) * .34 + .05 * np.sin(v * 15), 0, .99) * 7), ['#0a1450', '#12247a', '#1c3ca4', '#2c5cd0', '#4a84ec', '#7ab4fc', '#c0e4ff'])
    q = ((M.X - 33) / 8) ** 2 + ((M.Y - 53) / 4) ** 2; M.pon(m & (q < 1), '#12247a'); M.pon(m & (q < .5), '#0c1a60'); M.trazos(m & (np.abs(M.Y - 58) < 2) & (np.abs(M.X - 34) < 10), 9, (3, 8), 0., ['#ffffff', '#d0ecff'], 3); M.trazos(m & (np.abs(M.Y - 34) < 3) & (np.abs(M.X - 36) < 15), 8, (3, 10), 0., ['#d0ecff', '#8ac4ff'], 5)
    aro(M, x, y, 47, 9, '#8a8ac8', -22, 202, .5, 6); bola(M, 76, 22, 3, ['#5a5068', '#b8a8b8', '#fff0e8'])
    bloque(D, 54, 72, 36, 30, ['#c8a070', '#e8cc9c', '#f6e8ca', '#f6e8ca', '#fffaea'], 4); D.trazos(D.rec(57, 76, 31, 24), 26, (4, 14), 0., ['#8a6a6a', '#6a4a50', '#b8947a'], 7); aro(D, 76, 91, 5, 5, '#c8303a', g=1); D.px(76, 91, '#2c49ad'); letras(D, 58, 76, '?', '#c8303a') if '?' in LET else None; D.filo(D.rec(54, 72, 36, 30), -1, 0, '#8a6a6a', .9); filete(D, '#0a0820')
@carta
def c0927(c):                                                   # E = mc²
    F, M, D = c.F, c.M, c.D; cielo(F, ['#1a1038', '#261448', '#361a54', '#4e2458', '#6e3058'], 0, H, 6, 2.5); x, y = 45, 104; halo(F, x, y, 62, ['#8a3c54', '#c05a48', '#f08a40', '#ffb850'], 5, .1); n = eq(campo(W, H, 5, 4, 9, 4)); d = np.hypot(F.X - x, F.Y - y) / 42; F.tonos(d < 1, np.floor(np.clip((1 - d ** 3) + (n - .5) * .5 + .1, 0, .99) * 6), ['#f07a28', '#ff9a34', '#ffb444', '#ffd05c', '#ffe88c', '#fffbd0']); estrellas(F, 40, 43, 50)
    for i in range(18): a = -math.pi * (i + .5) / 18; L = 50 + (i * 7 % 5) * 5; [F.px(x + q * math.cos(a), y + q * math.sin(a), '#ffe08a' if q < 52 else '#ff9a4a') for q in np.arange(46, L, 1.3)]
    K = ['#fffbe0', '#ffe89a', '#ffc85a', '#f09a3c', '#b85a3a']; g = Tela(W, H)
    def L(P): g.pon(g.poli(P), '#ffffff')
    L([(6, 20), (20, 20), (20, 25), (12, 25), (12, 31), (18, 31), (18, 36), (12, 36), (12, 43), (20, 43), (20, 48), (6, 48)]); L([(25, 29), (36, 29), (36, 33), (25, 33)]); L([(25, 37), (36, 37), (36, 41), (25, 41)])
    L([(41, 30), (46, 30), (46, 32), (49, 29.5), (52, 32.5), (56, 29.5), (60, 32), (60, 48), (55, 48), (55, 35.5), (53, 35.5), (53, 48), (48, 48), (48, 35.5), (46, 35.5), (46, 48), (41, 48)])
    q = np.hypot((g.X - 72) / 1.0, (g.Y - 39) / 1.15); an = np.degrees(np.arctan2(g.Y - 39, g.X - 72)); g.pon((q < 8.6) & (q > 4) & (np.abs(an) > 42), '#ffffff'); [g.b(78 + X, 15 + Y, 2, 2, '#ffffff') for X, Y in ((0, 0), (2, 0), (4, 0), (6, 2), (4, 4), (2, 6), (0, 8), (2, 8), (4, 8), (6, 8))]
    m = g.solido(); velo(M, corre(m, 1, 2), '#14082c', 1); M.tonos(m, np.floor(np.clip((M.Y - 15) / 33 + (racha(W, H, 3, 5) - .5) * .5, 0, .99) * 5), K); M.filo(m, -1, -1, '#ffffff', .9, 2)
    sabio(D, 'einstein', 2, 33, 90)
