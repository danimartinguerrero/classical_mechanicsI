from pinta import *
@carta
def c1207(c):                                                   # Cantor: los reales no caben en una lista
    F, M, D = c.F, c.M, c.D; cielo(F, ['#1a1240', '#22184e', '#2c205e', '#38286c', '#241a50'], 0, H, 6, 3); estrellas(F, 40, 61, 100, C=('#5a4a9a', '#8a78c8', '#ffe08a'), cruz=.03); m = M.poli([(8, 7), (80, 7), (80, 78), (8, 78)]); velo(M, corre(m, 2, 2), '#0e0828', 1); M.pon(m, '#f6e8ca'); M.trazos(m, 380, (4, 14), 0., PAPEL, 4); M.filo(m, -1, -1, '#ffffff', .9, 2); M.filo(m, 1, 1, '#b88a62', .95, 2); r = RNG(12)
    for j in range(8):
        letras(M, 12, 12 + j * 8, '0,', '#8a6a6a'); N = '' if j == 0 else N
        for i in range(8):
            X, Y = 19 + i * 7, 12 + j * 8; d = i == j; d and (M.b(X - 1, Y - 1, 5, 7, '#8a2438'), M.b(X - 1, Y - 1, 5, 1, '#c8485a')); v = int(r.integers(0, 10)); letras(M, X, Y, str(v), '#fff0b0' if d else '#4a3450'); N += str(v + 1 if v < 8 else v - 1) if d else ''
        [M.px(76 + q, 16 + j * 8, '#8a6a6a') for q in (0, 2)]
    bloque(D, 0, 84, 90, 18, MADO + ['#8f5038'], 5); sabio(D, 'cantor', 0, 66, 98); m = D.poli([(8, 82), (54, 82), (54, 95), (8, 95)]); D.pon(m, '#ffe08a'); D.trazos(m, 40, (4, 12), 0., ['#fff0b0', '#f2bd58', '#ffe9a8'], 4); D.filo(m, 1, 1, '#a8643a', .95, 2); letras(D, 11, 86, '0,', '#8a2438'); [letras(D, 19 + i * 4, 86, q, '#8a2438') for i, q in enumerate(N)]; filete(D, '#100a2c', D.solido() & (D.Y < 99))
@carta
def c1214(c):                                                   # Planck: la energía, a escalones
    F, M, D = c.F, c.M, c.D; cielo(F, ['#1a1024', '#24142a', '#301a30', '#3e2234'], 0, H, 6, 2.5); halo(F, 16, 66, 50, ['#3e2234', '#6a2c34', '#a8442c', '#e87a30'], 5, .14)
    bloque(M, 2, 48, 26, 44, ['#0c0a18', '#1a1626', '#2a2434', '#3a3244', '#5a4e60'], 5); m = M.rec(8, 62, 14, 13); M.tonos(m, np.floor(np.clip(campo(W, H, 3, 3, 5, 2), 0, .99) * 5), ['#ff8a3c', '#ffb850', '#ffe08a', '#fff6c8', '#ffffff']); aro(M, 15, 68, 8.5, 8, '#8a7a88', g=2)
    for i in range(6): X = 30 + i * 9.4; Y = 84 - i * 11; bloque(D, X, Y, 11, 102 - Y, [['#4a1420', '#7a2028', '#a83030', '#c84a3c', '#ff9a7a'], ['#4a2414', '#8a4420', '#c86a28', '#e8903c', '#ffc88a'], ['#4a3c14', '#8a7020', '#c8a82c', '#e8cc4c', '#fff6a8'], ['#143c20', '#1e6a38', '#2c9a50', '#50c070', '#b0ffb8'], ['#142a5c', '#1e4aa0', '#3070d0', '#5a9af0', '#c0e0ff'], ['#2c1458', '#4a2498', '#6e3cc8', '#9a68e8', '#e0c8ff']][i], i + 4, True)
    for i in range(6): X = 35 + i * 9.4; Y = 84 - i * 11 - 7; k = ['#ff7a6a', '#ffb060', '#ffe870', '#8af090', '#8ac4ff', '#c8a0ff'][i]; halo(D, X, Y, 4, [k], 3, .1); D.pon(np.hypot(D.X - X, D.Y - Y) < 1.8, '#ffffff')
    for i in range(5): X = 30 + i * 9.4; Y = 84 - i * 11; [D.px(X + 5 + 9.4 * u, Y - 7 - 11 * u - 7 * math.sin(math.pi * u) * .7, '#ffffff') for u in np.arange(.2, .85, .11)]
    sabio(D, 'planck', 1, 16, 47); filete(D, '#14081c')
@carta
def c1222(c):                                                   # el Gordo, o uno entre cien mil
    F, M, D = c.F, c.M, c.D; cielo(F, ['#4a1428', '#5c1a30', '#702238', '#842c40'], 0, H, 5, 3); [F.pon((F.X % 15 < 2), '#3a1024')]; [halo(F, x, 6, 9, ['#a84a44', '#f0a050', '#fff0b0'], 3, .2) for x in (14, 45, 76)]; suelo(F, 84, ['#5c2a20', '#7a3a28', '#94502e', '#4a2020'], 6, '#e0a060')
    for s in (-1, 1): linea(D, 45 + s * 31, 42, 45 + s * 36, 90, '#8f5038', 4); linea(D, 45 + s * 31 - 1, 42, 45 + s * 36 - 1, 90, '#f2bd58', 1); bola(D, 45 + s * 31, 41, 3.4, LAT)
    x, y, r = 45, 42, 28; m = np.hypot(M.X - x, M.Y - y) < r; M.pon(m, '#3a1a30'); M.trazos(m, 60, (4, 10), .5, ['#4a2238', '#2c1428'], 4)
    for i in range(190):
        g = RNG(i + 7); a = g.random() * 3.3 - .08; q = math.sqrt(g.random()) * 25; X, Y = x + q * math.cos(a), y + 3 + abs(q * math.sin(a)) * .9; M.pon(np.hypot(M.X - X, M.Y - Y) < 2, '#a8683c'); M.pon(np.hypot(M.X - X + .4, M.Y - Y + .4) < 1.3, '#e8b878'); M.px(X - 1, Y - 1, '#fff0d0')
    for q in (-.92, -.7, -.38, 0, .38, .7, .92): [D.px(x + r * q * math.cos(t), y + r * math.sin(t), '#ffe08a' if t < -.2 else '#c88a3c') for t in np.arange(-1.57, 1.58, .03)]
    for q in (-.75, -.45, -.1, .28, .6, .85): w = math.sqrt(1 - q * q); [D.px(x + r * w * math.cos(t), y + r * q + 2.5 * w * math.sin(t), '#f2bd58' if math.sin(t) > 0 else '#8f5038') for t in np.arange(0, 6.3, .03)]
    aro(D, x, y, r, r, '#ffe08a', g=2); aro(D, x, y, r + 1, r + 1, '#8f5038', 10, 100); D.pon(D.poli([(39, 68), (51, 68), (48, 77), (42, 77)]), '#cf8b3e'); D.pon(D.poli([(35, 88), (55, 88), (60, 79), (30, 79)]), '#8f5038'); D.b(30, 78, 31, 2, '#ffe08a')
    bola(D, 45, 84, 6.4, ['#a8683c', '#d89c5c', '#f0c890', '#fff0d0'], man=.16, amb=.2, borde='#4a2436'); [D.px(41 + i, 84, '#4a2436') for i in (0, 2, 4, 6, 8)]; [D.b(41 + i * 2, 83, 1, 3, '#4a2436') for i in range(5)]; filete(D, '#2a0c1c', D.solido() & (D.Y > 66))
@carta
def c1224(c):                                                   # la salida de la Tierra
    F, M, D = c.F, c.M, c.D; cielo(F, ['#02030c', '#04061a', '#030514'], 0, H, 5, 3); [F.px(RNG(i).integers(0, 90), RNG(i + 300).integers(0, 60), ['#6a78b0', '#ffffff', '#3a4470'][i % 3]) for i in range(34)]; x, y, r = 46, 34, 21; n = campo(W, H, 12, 7, 15, 5); m = np.hypot(M.X - x, M.Y - y) < r; L = ((M.X - x) * .25 - (M.Y - y) * .97) / r; luz = L > -.12 + (racha(W, H, 3, 6) - .5) * .14
    halo(M, x, y - 1, 24, ['#0c1a50', '#1c3c8c'], 3, .05, (M.Y - y < 2)); M.pon(m, '#04061a'); M.tonos(m & luz, np.floor(np.clip(.3 + L * .5 + (n - .5) * .5, 0, .99) * 5), ['#123a90', '#1c58b8', '#2c7ad4', '#4a98e8', '#7abcf4']); M.pon(m & luz & (eq(campo(W, H, 11, 8, 4, 3)) > .74), '#a87848'); M.pon(m & luz & (eq(campo(W, H, 11, 8, 4, 3)) > .86), '#c89c60'); u = eq(campo(W, H, 15, 4, 22, 4)); M.pon(m & luz & (u > .62), '#dcecfa'); M.pon(m & luz & (u > .74), '#ffffff')
    K = ['#4a4440', '#6a625a', '#8c8274', '#aaa08e', '#cec4b0']; h = 74 + (racha(W, H, 30, 5)[0] - .5) * 2 + 2 * np.sin(np.arange(W) * .09) + np.sin(np.arange(W) * .31); m = D.Y > h[None, :].repeat(H, 0); D.pon(m, K[2]); D.trazos(m, 420, (3, 12), (-.06, .06), K[1:], 6); D.filo(m, 0, -1, '#fff6e0', .95)
    for X, Y, q in ((18, 84, 8), (58, 82, 6), (76, 92, 11), (38, 95, 10), (6, 96, 6), (46, 79, 3), (84, 80, 3)): v = ((D.X - X) / q) ** 2 + ((D.Y - Y) / (q * .34)) ** 2; D.pon(v < 1, K[1]); D.pon((v < 1) & (D.Y < Y - q * .08), K[0]); D.pon((v < 1.25) & (v > .9) & (D.Y > Y), K[4])
@carta
def c1231(c):                                                   # 23:59:60
    F, M, D = c.F, c.M, c.D; cielo(F, NOCHE, 0, H, 5, 2); estrellas(F, 60, 67, 50); r = RNG(5)
    for X, Y, R, C in ((16, 20, 15, ['#ff6a8a', '#ffc8d0']), (74, 14, 17, ['#ffd060', '#fff6c8']), (64, 42, 11, ['#6ad0ff', '#e0f8ff'])): [F.px(X + q * math.cos(a), Y + q * math.sin(a) + (q / R) ** 2 * 3, C[1] if q > R * .7 else C[0]) for a in np.arange(0, 6.28, .42) for q in np.arange(R * .3, R, 1.5)]
    bloque(M, 0, 76, 90, 26, PIEDRA, 5); [M.b(0, y, 90, 1, '#a8643a') for y in (84, 92)]; m = M.poli([(20, 76), (20, 34), (26, 24), (45, 16), (64, 24), (70, 34), (70, 76)]); M.pon(m, PIEDRA[2]); M.trazos(m, 190, (3, 10), 0., PIEDRA[1:], 6); M.filo(m, -1, -1, '#fff0c8', .95, 2); M.filo(m, 1, 0, PIEDRA[0], .95, 2)
    for x in (10, 80): bloque(M, x - 4, 56, 8, 20, PIEDRA, x); M.pon(M.poli([(x - 4, 56), (x + 4, 56), (x, 42)]), PIEDRA[2]); M.filo(M.poli([(x - 4, 56), (x + 4, 56), (x, 42)]), -1, 0, '#fff0c8', .9); bola(M, x, 41, 2.4, PIEDRA)
    for s in (-1, 1): linea(M, 45 + s * 12, 16, 45 + s * 12, 4, '#3a2440'); M.b(45, 2, 1, 14, '#3a2440')
    M.b(33, 5, 25, 1, '#3a2440'); M.b(41, 7, 9, 7, '#cf8b3e'); M.b(40, 13, 11, 2, '#8f5038'); M.b(42, 7, 2, 6, '#ffe08a')
    x, y = 45, 48; bola(D, x, y, 21, LAT, sem=5, man=.2, amb=.1, borde='#4a2436'); D.pon(np.hypot(D.X - x, D.Y - y) < 18, '#8f5038'); m = np.hypot(D.X - x, D.Y - y) < 17; D.pon(m, '#fff6de'); D.trazos(m, 80, (3, 9), 0., PAPEL[1:], 5)
    for i in range(60): a = math.radians(i * 6 - 90); l = 4 if i % 15 == 0 else 2.6 if i % 5 == 0 else 0; l and linea(D, x + 16 * math.cos(a), y + 16 * math.sin(a), x + (16 - l) * math.cos(a), y + (16 - l) * math.sin(a), '#3a2440', 2 if i % 15 == 0 else 1)
    linea(D, x, y, x - .8, y - 9, '#1c1a3c', 2); linea(D, x, y, x - .6, y - 14, '#1c1a3c', 2); linea(D, x, y + 4, x, y - 15, '#c8303a'); bola(D, x, y, 2, LAT)
    D.b(22, 79, 46, 15, '#14122c'); D.filo(D.rec(22, 79, 46, 15), -1, -1, '#cf8b3e', 1); D.filo(D.rec(22, 79, 46, 15), 1, 1, '#8f5038', 1); X = 26
    for q in '23:59:60': [D.b(X + i, 82 + j * 2, 1, 2, '#ffd060') for j, f in enumerate(LET[q]) for i, v in enumerate(f) if v == '#'] if q == ':' else [D.b(X + i * 1.7, 82 + j * 1.8, 2, 2, '#ffd060') for j, f in enumerate(LET[q]) for i, v in enumerate(f) if v == '#']; X += 2.4 if q == ':' else 5.9
