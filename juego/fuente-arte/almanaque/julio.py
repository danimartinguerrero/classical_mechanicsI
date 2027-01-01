from pinta import *
@carta
def c0704(c):                                                   # el bosón de Higgs, en el detector
    F, M, D = c.F, c.M, c.D; cielo(F, ['#0a0c24', '#0e1130', '#12163a', '#0c0e2a'], 0, H, 5, 3); x, y = 45, 46; d = np.hypot(F.X - x, F.Y - y); a = np.arctan2(F.Y - y, F.X - x); s = np.floor((a + math.pi) / (2 * math.pi) * 24).astype(int); u = ((a + math.pi) / (2 * math.pi) * 24) % 1
    for r0, r1, P in ((36, 44, ['#5c2030', '#7a2c38', '#4a1828']), (27, 34, ['#1e4a5c', '#2a6074', '#163a4a']), (19, 25, ['#3a3474', '#4a4490', '#2c285c']), (11, 17, ['#1c4038', '#2a5a4c', '#143028'])):
        m = (d > r0) & (d < r1) & (u > .07) & (u < .93); [F.pon(m & (s % 3 == k), P[k]) for k in range(3)]; F.trazos(m, int(m.sum() * .1), (2, 5), 0., [mezc(P[1], '#ffffff', .2), P[2]], int(r0))
    F.pon(d < 10, '#090a20'); aro(F, x, y, 10, 10, '#4a5aa4')
    for i in range(34): a0 = RNG(i).random() * 6.28; k = (RNG(i + 50).random() - .5) * .09; L = 12 + RNG(i + 9).random() * 14; [M.px(x + q * math.cos(a0 + k * q), y + q * math.sin(a0 + k * q), ['#ffe08a', '#f2a04a', '#8fd8ff'][i % 3]) for q in np.arange(2, L, .6)]
    for a0, k in ((.5, '#7af08a'), (2.5, '#7af08a'), (3.9, '#ff6a7a'), (5.6, '#ff6a7a')): [D.b(x + q * math.cos(a0) - .5, y + q * math.sin(a0) - .5, 2, 2, k) for q in np.arange(3, 47, .7)]; [D.px(x + q * math.cos(a0), y + q * math.sin(a0), '#ffffff') for q in np.arange(3, 47, 1.1)]
    halo(D, x, y, 7, ['#ffb050', '#ffe08a', '#ffffff'], 3, .2); bloque(D, 0, 92, 90, 10, HIERRO[:4] + ['#8a96c4'], 6)
@carta
def c0705(c):                                                   # los Principia
    F, M, D = c.F, c.M, c.D; cielo(F, ['#1c1028', '#2a1630', '#3a2038', '#4e2c3e', '#2e1a34'], 0, H, 6, 2.5); halo(F, 45, 34, 44, ['#3a2038', '#5c3040', '#86483e'], 5, .2)
    for j, y in enumerate((20, 46)): bloque(F, 0, y, 90, 3, MADO, y); [cilindro(F, x, y - 9 - (x * 7 + j) % 7, 5, 9 + (x * 7 + j) % 7, [['#4a1828', '#8a2c38', '#c8605a'], ['#1c3044', '#2a5068', '#5a90a0'], ['#4a3418', '#8a6430', '#d8b060'], ['#2a1f4a', '#4a3c78', '#8a7ab4']][(x + j) % 4], x + y) for x in range(1, 90, 6)]
    suelo(M, 76, MAD, 5, '#ffc890')
    for s in (-1, 1):
        q = D.poli([(45, 52), (45 + s * 20, 46), (45 + s * 38, 50), (45 + s * 40, 88), (45 + s * 20, 84), (45, 91)]); D.pon(corre(q, 0, 3), '#6b2c34'); D.pon(q, '#f6e8ca'); D.trazos(q, 120, (4, 12), -.08 * s, PAPEL, 4 + s); D.filo(q, 0, 1, '#b88a62', .95, 2); D.filo(q, 0, -1, '#fffaea', .95)
    linea(D, 45, 53, 45, 90, '#c8a078', 2)
    for i, w in enumerate((18, 22, 20, 23, 16, 21, 22, 12)): y = 57 + i * 3.6; [RNG(i * 40 + k).random() < .84 and D.px(13 + k, y - k * .08 + 1, '#6a4a50') for k in range(w)]
    aro(D, 65, 66, 13, 9, '#2c49ad', 0, 360, 1); D.b(72, 65, 3, 3, '#e0862a'); [linea(D, 73, 66, 65 + 13 * math.cos(a), 66 + 9 * math.sin(a), '#b8503a') for a in (2.5, 3.1, 3.9)]; D.b(52, 62, 2, 2, '#2c49ad'); [D.px(54 + k, 82 - k * -.05, '#6a4a50') for k in range(20)]
    halo(D, 45, 22, 9, ['#dc8a4a', '#ffcf7a', '#fffbe0'], 3, .2); m = D.poli([(45, 12), (48, 21), (45, 27), (42, 21)]); D.pon(m, '#fffbe6'); cilindro(D, 42, 28, 7, 15, ['#b88a62', '#f0dcb2', '#fffaea'], 3); cilindro(D, 38, 42, 15, 3, LAT, 4)
@carta
def c0717(c):                                                   # el frío que inventó una imprenta
    F, M, D = c.F, c.M, c.D; cielo(F, ['#5c3038', '#743e40', '#8a4c46', '#a05c4c'], 0, H, 5, 3, 9); [F.b(0, y, 90, 1, '#4a2430') for y in range(5, 84, 6)]; [F.b(x + (j % 2) * 7, 6 + j * 6, 1, 5, '#4a2430') for j in range(13) for x in range(2, 90, 14)]
    suelo(F, 82, MAD, 5, '#c4835a'); n = campo(W, H, 12, 8, 6, 3); q = np.clip(1.25 - np.hypot((F.X - 60) / 46, (F.Y - 62) / 34), 0, 1) + (n - .5) * .6
    for v, k, a in ((.3, '#8ab0e0', .3), (.5, '#b8dcf4', .34), (.75, '#e8f8ff', .4)): velo(F, q > v, k, a)
    bloque(M, 6, 14, 38, 50, HIERRO, 6); bloque(M, 10, 18, 30, 30, ['#0e1028', '#1a1e40', '#262c56', '#343c6c', '#4a5490'], 7); bola(M, 25, 33, 13, ['#1a1e40', '#343c6c', '#5a68a4'], man=.1, amb=.4, borde='#8a96c4')
    for i in range(4): a = math.radians(i * 90 + 24); M.pon(M.poli([(25, 33), (25 + 12 * math.cos(a), 33 + 12 * math.sin(a)), (25 + 11 * math.cos(a + .75), 33 + 11 * math.sin(a + .75))]), '#aab6dc')
    M.b(23, 31, 5, 5, '#ffe08a'); [M.b(11, y, 28, 1, '#8a96c4') for y in range(20, 48, 5)]; D.pon(np.hypot(D.X - 15, D.Y - 56) < 4.5, '#f6e8ca'); aro(D, 15, 56, 4.5, 4.5, '#2a1426'); linea(D, 15, 56, 12, 53, '#c8303a'); [D.b(x, 54, 3, 4, k) for x, k in ((24, '#e0604c'), (30, '#8fd06c'), (36, '#8ab0e0'))]
    for i in range(5): y = 16 + i * 9; linea(D, 50, y, 80, y, '#b0552f', 4); linea(D, 50, y, 80, y, '#ffc890'); aro(D, 80 if i % 2 == 0 else 50, y + 5, 5, 5, '#b0552f', -90 if i % 2 == 0 else 90, 90 if i % 2 == 0 else 270, g=3) if i < 4 else None; [D.b(x, y + 3, 2, 2 + (x * 5 + i) % 4, '#e8f8ff') for x in range(52, 80, 5)]
    linea(D, 44, 52, 50, 52, '#b0552f', 4)
    for i in range(6): D.pon(D.poli([(52 - i * .4, 90 - i * 2), (82 - i, 88 - i * 2), (86 - i, 92 - i * 2), (55 - i * .4, 94 - i * 2)]), ['#f6e8ca', '#dcb988'][i % 2])
    for i, k in enumerate(('#2c49ad', '#c8303a', '#e0a030')): D.b(58 + i * 8, 79, 6, 2, k)
    for i in range(22): r = RNG(i + 5); X, Y = r.integers(46, 88), r.integers(8, 78); D.px(X, Y, '#ffffff'); i % 3 == 0 and [D.px(X + a, Y + b, '#cfeaff') for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))]
@carta
def c0720(c):                                                   # un pequeño paso
    F, M, D = c.F, c.M, c.D; cielo(F, ESPACIO, 0, H, 5, 3); estrellas(F, 80, 27, 62); halo(F, 21, 18, 17, ['#0c1444', '#142258'], 3); pieza(F, 'casa', 9, 6, .8)
    L = ['#3a3d60', '#585c84', '#7f84a8', '#a6abc8', '#d0d4e6']; masa(F, [(0, 76), (0, 64), (20, 58), (46, 63), (70, 57), (90, 62), (90, 76)], ['#4a4e74', '#63688e', '#7f84a8'], 8, filo='#c4c8de'); suelo(M, 68, L[1:], 9, '#eef0fa')
    for x, y, r in ((76, 84, 9), (10, 82, 7), (50, 98, 8)): q = ((M.X - x) / r) ** 2 + ((M.Y - y) / (r * .32)) ** 2; M.pon(q < 1, '#4a4e74'); M.pon((q < 1) & (M.Y > y + .5), '#c8cce2'); M.pon(q < .45, '#6a6f96')
    for a, b in ((52, 74), (88, 74)): linea(M, 70, 58, a, b, '#cf8b3e', 2); M.b(a - 3, b, 7, 2, '#8f5038')
    bloque(M, 58, 48, 25, 15, LAT, 5); M.trazos(M.rec(58, 48, 25, 15), 40, (2, 6), .6, ['#fff0b0', '#8f5038', '#f2bd58', '#cf8b3e'], 7); m = M.poli([(60, 48), (62, 32), (78, 30), (82, 40), (80, 48)]); M.pon(m, '#b8bcd4'); M.trazos(m, 60, (2, 7), .2, GRIS[1:], 5); M.filo(m, -1, -1, '#ffffff', .9); M.pon(M.poli([(64, 36), (69, 35), (68, 41)]), '#141630'); M.pon(M.poli([(73, 35), (78, 36), (75, 41)]), '#141630'); linea(M, 72, 30, 78, 20, '#aab6dc'); M.b(76, 18, 5, 3, '#d4daee'); linea(M, 70, 63, 70, 74, '#aab6dc'); linea(M, 74, 63, 74, 74, '#aab6dc'); [M.b(70, y, 5, 1, '#aab6dc') for y in (65, 68, 71)]
    A = ['....wwwww.....', '...wWWWWww....', '..wWggggwwd...', '..wgyYggGwd...', '..wgYggGGwd...', '..wwggGGwwd...', '...wwwwwwd....', '..WWwwwwwdd...', '.WWwwwwwwwdd..', '.WwwrwwbwwddT.', 'wwwwwwwwwwdTTT', 'wwwwwwwwwwdTTT', 'ww.wwwwwwddTT.', '...wwwwwwdd...', '...wwwdwwdd...', '..wwwd.wwwd...', '..wwwd.wwwd...', '..wwd...wwd...', '..wwd...wwd...', '.ggGG..ggGG...']
    dib(D, 28, 60, A, dict(w='#dfe5f4', W='#ffffff', d='#98a2c6', g='#d89a3a', G='#8f5038', y='#fff0b0', Y='#ffd060', r='#e05a4a', b='#4a78d0', T='#b4bdd8')); filete(D, '#14163a'); [D.b(x, y, 3, 2, '#4a4e74') for x, y in ((24, 82), (18, 85), (26, 88), (16, 92), (24, 95))]; velo(M, M.rec(20, 79, 22, 2), '#23264a', .6)
@carta
def c0722(c):                                                   # 22/7, en la arena de Siracusa
    F, M, D = c.F, c.M, c.D; cielo(F, ['#3a78b8', '#5c98d0', '#88b8e0', '#b8d8ec', '#f0e4c8'], 0, 30, 5, 1.4); suelo(F, 28, ['#1c6a8a', '#2a84a0', '#1a5c7c', '#4aa8b8'], 6, '#e0f4ec', 40); suelo(F, 38, ['#dcb070', '#ecc484', '#f4d498', '#cca060'], 7, '#fff4d0'); F.pon(F.poli([(66, 29), (80, 29), (77, 33), (69, 33)]), '#5a2a3c'); F.pon(F.poli([(73, 29), (73, 14), (82, 26)]), '#f6ecd8'); F.b(72, 12, 1, 17, '#4a2436')
    x, y, r = 50, 66, 24; K = '#8a5a34'
    aro(M, x, y, r, r * .94, K, 0, 360, .95, 3, 2)
    for n, R, k in ((6, r, '#a8703c'), (12, r, '#74442c')):
        P = [(x + R * math.cos(2 * math.pi * i / n + .26), y + R * .94 * math.sin(2 * math.pi * i / n + .26)) for i in range(n)]; [linea(M, *P[i], *P[(i + 1) % n], k, 1, .92, i) for i in range(n)]
    P = [(x + 27.6 * math.cos(2 * math.pi * i / 6 + .26), y + 27.6 * .94 * math.sin(2 * math.pi * i / 6 + .26)) for i in range(6)]; [linea(M, *P[i], *P[(i + 1) % 6], '#b8884c', 1, .9, i) for i in range(6)]; linea(M, x - r, y, x + r, y, K)
    T = lambda X, Y, s, k: letras(M, X, Y, s, k); T(47, 57, '22', K); M.b(46, 64, 9, 1, K) ; M.b(46, 63, 9, 1, '#f4d498'); T(49, 69, '7', K); sabio(D, 'arquimedes', 1, 20, 96); filete(D, '#4a2436'); linea(D, 31, 82, 38, 75, '#6b3634', 2)
