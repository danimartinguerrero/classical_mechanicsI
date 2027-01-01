from pinta import *
@carta
def c1004(c):                                                   # el Sputnik
    F, M, D = c.F, c.M, c.D; cielo(F, NOCHE[:5] + ['#2a3a84', '#3a5aa0', '#5a8ab8'], 0, H, 5, 2); estrellas(F, 120, 47, 84); d = np.hypot(F.X - 20, F.Y - 190)
    for r, k in ((114, '#2c5ca0'), (111, '#4a8ad0'), (109, '#a8e0ff')): F.pon(d < r, k)
    m = d < 108; F.tonos(m, np.floor(np.clip(campo(W, H, 16, 5, 9, 4) * 1.5 - .2, 0, .99) * 5), ['#0c2050', '#143068', '#1c4480', '#2a5a5c', '#3a6a54']); [F.px(RNG(i).integers(0, 90), RNG(i + 200).integers(86, 102), '#ffd080') for i in range(26)]
    for s in (1, 2, 3): aro(M, 60, 30, 16 + s * 10, 16 + s * 10, ['#ffe08a', '#c89a6a', '#7a6a7a'][s - 1], 105, 165, 1, s)
    for X, Y in ((6, 66), (16, 76), (22, 56), (2, 84)): linea(D, 54, 36, X + 10, Y, '#8a96c4'); linea(D, 53, 36, X + 10, Y, '#e8eef8', 1, .6, X)
    bola(D, 60, 29, 15, ['#3a4070', '#7a86b4', '#b8c4e4', '#e8eef8', '#ffffff'], sem=6, man=.14, amb=.16, borde='#1a1c40'); [D.px(60 + 14.4 * math.cos(t), 29 + 14.4 * math.sin(t) * .18 + 1, '#3a4070') for t in np.arange(.1, 3.1, .07)]; [D.px(60 + i, 31 + (1 - (i / 15) ** 2) * 2.5, '#4a5488') for i in range(-14, 15)]; D.b(54, 21, 4, 3, '#ffffff'); bola(D, 53, 36, 2.2, HIERRO)
@carta
def c1005(c):                                                   # el día que no existió
    F, M, D = c.F, c.M, c.D; cielo(F, PIEDRA[:3], 0, H, 5, 2.5); [F.b(0, y, 90, 1, '#8f5038') for y in range(6, 102, 12)]; [F.b(x + (j % 2) * 11, 6 + j * 12, 1, 12, '#8f5038') for j in range(-1, 8) for x in range(4, 90, 22)]; halo(F, 14, 70, 40, ['#d8945c', '#f0b070', '#ffd090'], 4, .1)
    def hoja_(t, P, n, sem, c='#3a2440', e=6):                     # una hoja del taco, con su número en grande
        m = t.poli(P); velo(t, corre(m, 1, 2), '#4a2436', 1); t.pon(m, '#f6e8ca'); t.trazos(m, int(m.sum() * .1), (3, 12), 0., PAPEL, sem); t.filo(m, -1, -1, '#ffffff', .9); t.filo(m, 1, 1, '#b88a62', .95)
        if n: x = sum(p[0] for p in P) / len(P); y = sum(p[1] for p in P) / len(P) + 3; x -= (len(n) * 4 - 1) * e / 2; y -= 5 if e == 6 else 0; [t.b(x + (k * 4 + i) * e, y - 2.5 * e + j * e, e, e, c) for k, q in enumerate(n) for j, f in enumerate(LET[q]) for i, v in enumerate(f) if v == '#']
    for i in range(4): hoja_(M, [(15 - i * .5, 17 - i), (75 - i, 17 - i), (75 - i, 84 - i * 2), (15 - i * .5, 84 - i * 2)], '15' if i == 3 else '', i + 3, '#b8303a', 6)
    M.b(13, 9, 61, 13, '#8a2438'); M.trazos(M.rec(13, 9, 61, 13), 40, (4, 12), 0., ['#a8303e', '#6a1a30'], 4); M.filo(M.rec(13, 9, 61, 13), -1, -1, '#d8605a', .9); letras(M, 29, 13, 'OCTUBRE', '#ffe0b0')
    hoja_(D, [(52, 69), (74, 63), (81, 89), (59, 95)], '4', 9, '#3a2440', 4); [hoja_(D, [(x, y), (x + 11, y - 4), (x + 15, y + 9), (x + 4, y + 13)], '', x) for x, y in ((3, 42), (72, 34), (26, 78))]
    bloque(D, 0, 90, 90, 12, MADO + ['#8f5038'], 4); cilindro(D, 8, 78, 8, 12, ['#b88a62', '#f0dcb2', '#fffaea'], 3); m = D.poli([(12, 64), (15, 72), (12, 78), (9, 72)]); D.tonos(m, np.floor(np.clip((D.Y - 64) / 14 * 4, 0, 3.9)), ['#ff8a3c', '#ffc257', '#fff0a0', '#ffffff']); cilindro(D, 5, 90, 15, 3, LAT, 3)
    filete(D, '#4a2436')
@carta
def c1014(c):                                                   # Yeager rompe la barrera del sonido
    F, M, D = c.F, c.M, c.D; cielo(F, ['#16307c', '#2450a0', '#3c74c0', '#6098d8', '#90bce8', '#c8dcf0', '#f0e0d0'], 0, H, 5, 1.5); [copa(F, x, y, r, r * .3, ['#a8c8ec', '#d8e8f8', '#ffffff'], x) for x, y, r in ((18, 66, 20), (70, 58, 18), (50, 74, 24))]; masa(F, [(0, 102), (0, 86), (20, 82), (46, 87), (70, 81), (90, 85), (90, 102)], ['#a87860', '#c08c6c', '#d8a47c', '#8f6254'], 7, filo='#f0c8a0')
    for i, k in enumerate(('#ffffff', '#c8e0f8', '#8ab4e4')): u = i * 5; [M.px(18 + u * .4 + q * .55 + 3 * (q / 40) ** 2, 42 - s * q - s * u * .2, k) for s in (-1, 1) for q in np.arange(3, 46 - u * 2, .5) if RNG(int(q * 10) + i).random() < .9 - i * .2]
    n = campo(W, H, 4, 4, 5, 3); d = ((M.X - 46) / (10 + n * 4)) ** 2 + ((M.Y - 42) / (27 + n * 8)) ** 2; velo(M, (d < 1) & (M.X > 42), '#ffffff', .8); velo(M, (d < .8) & (M.X > 44), '#d0e4f8', .8)
    K = ['#8a2a18', '#c8481c', '#f07828', '#ffa048', '#ffd890']; m = D.poli([(10, 42), (18, 38), (34, 35.5), (62, 36), (74, 39), (74, 45), (62, 48), (34, 48.5), (18, 46)]); D.tonos(m, np.floor(np.clip(1 - (D.Y - 35.5) / 13 + (racha(W, H, 5, 6) - .5) * .4, 0, .99) * 5), K); D.filo(m, 0, -1, '#ffe8b8', .9); linea(D, 3, 42, 10, 42, '#e8eef8')
    D.pon(D.poli([(36, 43), (56, 43), (62, 62), (54, 62)]), '#c8481c'); D.trazos(D.poli([(36, 43), (56, 43), (62, 62), (54, 62)]), 20, (3, 9), 1.1, K[:4], 4); D.pon(D.poli([(60, 37), (72, 38), (80, 22), (73, 22)]), '#f07828'); D.filo(D.poli([(60, 37), (72, 38), (80, 22), (73, 22)]), -1, 0, '#ffd890', .9); D.pon(D.poli([(70, 31), (84, 30), (84, 32), (72, 34)]), '#c8481c'); D.pon(D.poli([(20, 38), (28, 36), (28, 39), (21, 40)]), '#1c2c54'); D.px(22, 38, '#c8ecff')
    halo(D, 79, 42, 9, ['#ffb850', '#ffe89a', '#ffffff'], 4, .2, D.X > 74); filete(D, '#3a1626', D.solido() & (D.X < 75))
@carta
def c1016(c):                                                   # Hamilton y el puente
    F, M, D = c.F, c.M, c.D; cielo(F, ['#8aa0b8', '#a4b6c4', '#c0ccd0', '#dcdcd0', '#f0e4c8'], 0, 50, 5, 1.6); [copa(F, x, y, r, r * .8, ['#4a5a48', '#6a7a4c', '#a89450', '#d8b860'], x) for x, y, r in ((6, 40, 13), (26, 36, 11), (66, 36, 13), (86, 40, 12), (46, 42, 9))]
    m = M.rec(0, 42, 90, 42); M.pon(m, '#8a8478'); M.trazos(m, 300, (3, 9), 0., ['#a09a8c', '#78726a', '#b4ae9c', '#686460'], 4); [M.b(0, y, 90, 1, '#54504e') for y in range(48, 84, 7)]; [M.b(x + (j % 2) * 7, 42 + j * 7, 1, 7, '#54504e') for j in range(6) for x in range(2, 90, 14)]; bloque(M, 0, 38, 90, 5, ['#686460', '#8a8478', '#a09a8c', '#b4ae9c', '#e8e0cc'], 5)
    q = ((M.X - 45) / 30) ** 2 + ((M.Y - 92) / 30) ** 2; M.pon(q < 1.16, '#54504e'); M.pon((q < 1.13) & (q > 1), '#b4ae9c'); [linea(M, 45 + 30 * math.cos(a), 92 - 30 * math.sin(a), 45 + 32 * math.cos(a), 92 - 32 * math.sin(a), '#54504e') for a in np.arange(.3, 2.9, .16)]; m = q < 1; M.pon(m, '#2a3a40'); M.trazos(m & (M.Y < 86), 50, (4, 12), 0., ['#1e2c34', '#34484c'], 6); m &= M.Y > 84; M.pon(m, '#4a7a80'); M.trazos(m, 40, (4, 12), 0., ['#6a9a98', '#3a646c', '#a8c8b8'], 7); M.pon((M.Y > 84) & (q >= 1), '#5a7448'); M.trazos((M.Y > 84) & (q >= 1), 60, (2, 6), 1.57, ['#6a8a4c', '#4a6440', '#90a858'], 8)
    bloque(M, 6, 48, 78, 13, ['#78726a', '#a09a8c', '#d8d0b8', '#e8e0cc', '#fffaea'], 9); x = 11
    for q in 'i²=j²=k²=ijk=-1': letras(M, x, 52, q, '#3a2440'); x += len(LET[q][0]) + 1 + (q in '²=')
    sabio(D, 'hamilton', 1, 12, 40); filete(D, '#2a2436', D.solido() & (D.Y < 42))
@carta
def c1029(c):                                                   # Leibniz escribe ∫
    F, M, D = c.F, c.M, c.D; cielo(F, ['#241436', '#301a44', '#3c2250', '#4c2c58'], 0, 74, 5, 2.5); halo(F, 74, 30, 46, ['#4c2c58', '#7a4454', '#b86a4c', '#e89a58'], 5, .12, F.Y < 74); bloque(F, 0, 72, 90, 30, MAD, 6)
    m = M.poli([(6, 20), (60, 12), (70, 84), (14, 92)]); velo(M, corre(m, 2, 3), '#1a0c22', 1); M.pon(m, '#f6e8ca'); M.trazos(m, 340, (4, 12), -.14, PAPEL, 4); M.filo(m, -1, -1, '#ffffff', .9); M.filo(m, 1, 1, '#b88a62', .95, 2)
    for i in range(5): linea(M, 12 + i * .6, 26 + i * 3.6, 24 + i * .5, 24.4 + i * 3.6, '#a88a7a', 1, .7, i); linea(M, 48 + i * .5, 58 + i * 4.4, 62 + i * .5, 56 + i * 4.4, '#a88a7a', 1, .7, i + 9)
    for t in np.arange(0, 1.001, .004):
        u = t * 2 - 1; X = 37 - 11 * u ** 3 - 3 * u; Y = 51 + 29 * u; e = 3.4 * (1 - u * u) + 1.4; M.b(X - e / 2, Y, e, 1, '#1c2466')
    for s in (-1, 1): X, Y = 37 - s * 14, 51 + s * 29; [M.b(X + (-s) * (1 + 3.2 * math.sin(t)) - 1, Y - s * (4.6 * (1 - math.cos(t))) * .5, 2, 2, '#1c2466') for t in np.arange(0, 3.1, .1)]; M.pon(np.hypot(M.X - X - s * .5, M.Y - Y + s * 5) < 2.1, '#1c2466')
    [M.px(38 - 11 * u ** 3 - 3 * u - 1, 51 + 29 * u, '#5a6ad0') for u in np.arange(-.6, .6, .05)]; letras(M, 50, 44, 'dx', '#1c2466') if 'd' in LET else None
    cilindro(D, 72, 64, 12, 12, ['#101434', '#2a2f5c', '#5a68a4', '#b0bce4'], 4, 2); linea(D, 48, 74, 84, 30, '#e8d8c0', 2); [linea(D, 64 + i * 1.5, 54 - i * 1.9, 69 + i * 1.5, 53 - i * 1.9, '#ffffff' if i % 2 else '#d8c8d8') for i in range(13)]; linea(D, 46, 77, 49, 73, '#2a1426', 2); filete(D, '#1a0c22')
