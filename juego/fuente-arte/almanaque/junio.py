from pinta import *
@carta
def c0604(c):                                                   # el globo de los Montgolfier
    F, M, D = c.F, c.M, c.D; cielo(F, DIA + ['#f8ecd0'], 0, 76, 6, 1.8); [copa(F, x, y, r, r * .35, ['#b2d0ec', '#dbe9f8', '#ffffff'], x) for x, y, r in ((14, 22, 20), (78, 14, 17), (72, 50, 15), (12, 56, 13))]
    masa(F, [(0, 82), (0, 72), (22, 66), (50, 71), (74, 64), (90, 70), (90, 82)], ['#5a8ab0', '#6c9abc', '#82acc8'], 7); pieza(M, 'globo', 22, 2, 1)
    suelo(D, 86, ['#3c6a4c', '#4a7a50', '#5c8c54', '#2c5648'], 5, '#a8c870'); copa(D, 8, 84, 11, 9, ['#1d3a40', '#2b5448', '#48784c', '#7aa458'], 4); copa(D, 84, 86, 12, 10, ['#1d3a40', '#2b5448', '#48784c', '#7aa458'], 6)
    for i, x in enumerate(range(20, 74, 5)): h = 6 + (i * 7) % 3; k = ['#8a2438', '#2c3c78', '#5a3a6c', '#a8643a', '#2a5048'][i % 5]; D.b(x, 92 - h, 4, h + 4, k); D.b(x, 92 - h, 1, h + 4, mezc(k, '#ffffff', .25)); D.b(x + .5, 89 - h, 3, 3, '#f0c8a0'); D.b(x, 88 - h, 4, 1, '#2a1426'); i % 3 == 0 and linea(D, x + 4, 90 - h, x + 6, 86 - h, k)
@carta
def c0606(c):                                                   # Venus pasa por delante del Sol
    F, M, D = c.F, c.M, c.D; cielo(F, ['#1a0a14', '#240e18', '#2e121c', '#1e0c16'], 0, H, 5, 3); x, y, r = 50, 52, 42; halo(F, x, y, 54, ['#5c1c1e', '#8a2c20', '#c04a24'], 4, .1)
    n = eq(campo(W, H, 5, 4, 9, 4)); d = np.hypot(F.X - x, F.Y - y) / r; F.tonos(d < 1, np.floor(np.clip((1 - d ** 3) * .8 + (n - .5) * .42 + .08, 0, .99) * 7), ['#d8541e', '#f07a28', '#ff9a34', '#ffb444', '#ffcc5c', '#ffe084', '#fff2b4'])
    for X, Y, q in ((34, 66, 3), (40, 69, 2), (70, 34, 2.4), (66, 74, 1.6)): F.pon(((F.X - X) / q) ** 2 + ((F.Y - Y) / q * 1.3) ** 2 < 2.2, '#c8501e'); F.pon(((F.X - X) / q) ** 2 + ((F.Y - Y) / q * 1.3) ** 2 < 1, '#5c1a1c')
    for a in (200, 232, 300, 20, 74): u = math.radians(a); [F.px(x + (r + 1 + 4 * math.sin(t)) * math.cos(u + (t - 1.57) * .09), y + (r + 1 + 4 * math.sin(t)) * math.sin(u + (t - 1.57) * .09), '#ff8a3c') for t in np.arange(0, 3.15, .1)]
    for i in range(0, 9): X, Y = 12 + i * 9.4, 46 - i * 2.2; i != 4 and abs(i - 4) > 0 and M.px(X, Y, '#5c1a1c') or M.px(X + 1, Y, '#8a2c20')
    D.pon(np.hypot(D.X - 45, D.Y - 37) < 5.6, '#3a0e18'); D.pon(np.hypot(D.X - 45, D.Y - 37) < 4.8, '#0a0410'); [D.px(45 + 5.2 * math.cos(a), 37 + 5.2 * math.sin(a), '#ffe8b0') for a in np.arange(3.5, 5, .12)]
@carta
def c0621(c):                                                   # Eratóstenes: un pozo, una sombra y el tamaño del mundo
    F, M, D = c.F, c.M, c.D; cielo(F, ['#4a90d8', '#68a8e4', '#8cc0ee', '#b4d8f4', '#dcecec', '#f8ecc8'], 0, 62, 5, 1.6); halo(F, 45, 11, 20, ['#a8d4f2', '#f0ecc0', '#fff6d0'], 4); bola(F, 45, 11, 8, ['#ffd060', '#ffe89a', '#fffbe0'], man=.2, amb=.6)
    for x, w in ((10, 15), (30, 9)): m = F.poli([(x - w, 62), (x, 62 - w * 1.1), (x + w, 62)]); F.pon(m, '#e8b870'); F.trazos(m, w * 5, (3, 8), 0., ['#f4cc88', '#d8a058', '#e8b870'], x); F.pon(m & (F.X > x + (62 - F.Y) * 0), '#c08a50'); F.trazos(m & (F.X > x), w * 3, (2, 6), 0., ['#b07a48', '#cc9858'], x)
    suelo(M, 60, ['#d8a860', '#e8bc74', '#f4d090', '#c89450'], 7, '#fff0c0'); m = M.poli([(0, 76), (40, 70), (90, 74), (90, 80), (40, 76), (0, 82)]); M.pon(m, '#3a78b0'); M.trazos(m, 60, (4, 12), 0., ['#4a90c8', '#2c6298', '#7ab8e0'], 3)
    m = D.poli([(70, 20), (76, 20), (79, 68), (67, 68)]); D.pon(m, '#e0a860'); D.trazos(m, 60, (2, 7), 1.57, ['#f4cc88', '#d09050', '#e8b870'], 4); D.pon(m & (D.X > 73.5), '#b87848'); D.pon(D.poli([(69.6, 20), (73, 13), (76.4, 20)]), '#ffe08a'); [D.b(71, y, 2, 2, '#8f5038') for y in range(27, 64, 6)]; D.pon(D.poli([(67, 68), (79, 68), (84, 72), (74, 72)]), '#8a6048'); bloque(D, 65, 66, 16, 4, PIEDRA, 3)
    for r, k in ((14, '#8f5038'), (13, '#dc9a5c'), (10.5, '#4a2436')): D.pon(((D.X - 24) / r) ** 2 + ((D.Y - 86) / (r * .42)) ** 2 < 1, k)
    bloque(D, 10, 86, 28, 12, PIEDRA, 5); [D.b(x, 86 + (j * 4), 1, 4, '#8f5038') for j in range(3) for x in range(12 + j % 2 * 3, 38, 7)]; q = ((D.X - 24) / 10.5) ** 2 + ((D.Y - 86) / 4.4) ** 2 < 1; D.pon(q, '#1c2c54'); D.pon(((D.X - 24) / 5) ** 2 + ((D.Y - 87) / 2) ** 2 < 1, '#ffd060'); D.pon(((D.X - 24) / 3) ** 2 + ((D.Y - 87) / 1.1) ** 2 < 1, '#fffbe0')
@carta
def c0622(c):                                                   # eppur si muove
    F, M, D = c.F, c.M, c.D; cielo(F, NOCHE + ['#4a4f9a', '#7a6aa8', '#c08a90'], 0, 84, 7); estrellas(F, 110, 5, 66); halo(F, 45, 34, 36, ['#16225c', '#22347c', '#365ca4'], 6, .12); pieza(F, 'casa', 15, 4, 2)
    for a in np.arange(.35, 2.5, .02): F.px(45 + 37 * math.cos(a), 34 + 13 * math.sin(a), '#ffe08a')
    for i in range(5): F.px(45 - 29 - i, 41 + i * .6 - 3, '#ffe08a'); F.px(45 - 30 + i * .5, 44 + i - 1, '#ffe08a')
    bloque(M, 0, 84, 90, 18, PIEDRA, 6); [M.b(x, y, 1, 6, '#8f5038') for y, o in ((86, 0), (92, 9), (98, 4)) for x in range(o + 6, 90, 20)]; [M.b(0, y, 90, 1, '#8f5038') for y in (91, 97)]
    sabio(D, 'galileo', 0, 27, 85); pieza(D, 'rana26a', 53, 44, 1); filete(D, '#0a1030')
@carta
def c0623(c):                                                   # Wiles y el margen de Fermat
    F, M, D = c.F, c.M, c.D; cielo(F, ['#3a2a4c', '#46325a', '#543c66'], 0, H, 5, 2); bloque(M, 4, 8, 82, 58, MAD, 4); m = M.rec(7, 11, 76, 52); M.pon(m, '#1c4038'); M.trazos(m, 420, (4, 16), 0., ['#204a40', '#183830', '#265448', '#1c4038'], 5); M.trazos(m, 26, (8, 20), -.1, ['#3a6a5c', '#2c5a4c'], 9)
    T = lambda x, y, s, k, z=2: [M.b(x + sum(len(LET[q][0]) + 1 if q != ' ' else 2 for q in s[:p]) * z + i * z, y + j * z, z, z, k) for p, ch in enumerate(s) if ch != ' ' for j, f in enumerate(LET[ch]) for i, kk in enumerate(f) if kk == '#']
    T(11, 22, 'x', '#f4f8f0'); letras(M, 18, 19, 'n', '#ffe08a'); T(25, 22, '+', '#f4f8f0'); T(34, 22, 'y', '#f4f8f0'); letras(M, 41, 19, 'n', '#ffe08a'); T(48, 22, '=', '#f4f8f0'); T(57, 22, 'z', '#f4f8f0'); letras(M, 64, 19, 'n', '#ffe08a'); letras(M, 14, 42, 'n', '#ffe08a'); linea(M, 19, 42, 22, 44, '#f4f8f0'); linea(M, 22, 44, 19, 46, '#f4f8f0'); letras(M, 25, 42, '2', '#f4f8f0'); M.trazos(M.rec(40, 40, 36, 16), 22, (5, 14), 0., ['#8ab0a0', '#c8dcd0'], 8); bloque(M, 8, 63, 70, 3, ['#4a2430', '#6b3634', '#8a4d3e', '#c4835a', '#ffc890'], 2); [M.b(x, 62, 5, 2, '#ffffff') for x in (20, 52)]
    suelo(M, 82, MAD, 7, '#c4835a'); bloque(D, 4, 84, 82, 18, MAD[1:] + ['#ffd8a0'], 3)
    for s in (-1, 1): q = D.poli([(45, 74), (45 + s * 30, 70), (45 + s * 33, 89), (45, 93)]); D.pon(q, '#f6e8ca'); D.trazos(q, 60, (4, 11), -.1 * s, ['#8a6a6a', '#fffaea', '#a88a7a', '#dcb988'], 4 + s); D.filo(q, 0, 1, '#b88a62', .95, 2)
    D.pon(D.poli([(45, 74), (48, 74), (48, 93), (45, 93)]), '#c8a078'); [D.px(73 + i % 3, 74 + i, '#b8303a') for i in range(12)]; linea(D, 62, 84, 80, 68, '#e8e8f8', 2); linea(D, 60, 86, 62, 84, '#2a1426')
