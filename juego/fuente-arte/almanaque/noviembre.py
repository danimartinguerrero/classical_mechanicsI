from pinta import *
@carta
def c1107(c):                                                   # Marie Curie y el radio
    F, M, D = c.F, c.M, c.D; cielo(F, ['#141c30', '#1a2638', '#20303e', '#283a46', '#1c2a36'], 0, H, 7, 2.5); bloque(F, 6, 8, 24, 30, MADO, 5); m = F.rec(9, 11, 18, 24); F.pon(m, '#101a4c'); F.trazos(m, 30, (3, 8), 0., ['#16225c', '#0c1440'], 6); [F.px(x, y, '#ffffff') for x, y in ((13, 16), (23, 20), (16, 28))]; F.b(17, 11, 2, 24, MADO[3]); F.b(9, 22, 18, 2, MADO[3]); halo(F, 52, 60, 44, ['#1c3a44', '#22585a', '#2c8272', '#48b88c'], 5, .16)
    bloque(M, 52, 16, 38, 3, MAD, 4); [cilindro(M, x, 16 - h, w, h, [['#12304a', '#2a6088', '#7ab8d8'], ['#2a1f4a', '#5a4488', '#b098d8'], ['#3a2418', '#8a5a34', '#d8a870']][i % 3], i) for i, (x, h, w) in enumerate(((55, 8, 5), (62, 11, 4), (68, 7, 6), (76, 10, 5), (83, 8, 5)))]
    bloque(D, 0, 78, 90, 24, MAD, 6); [D.b(0, y, 90, 1, '#2a1426') for y in (88, 96)]
    for x, y, r in ((44, 72, 11), (68, 74, 9)):
        halo(D, x, y, r + 5, ['#2c8272', '#48b88c', '#8af0b0'], 4, .14, D.Y < 84); q = ((D.X - x) / r) ** 2 + ((D.Y - y) / (r * .4)) ** 2 < 1; m = (((D.X - x) / r) ** 2 + ((D.Y - y) / (r * .85)) ** 2 < 1) & (D.Y >= y); D.pon(m, '#c8dce4'); D.trazos(m, 24, (2, 6), 0., ['#ffffff', '#98b4c4', '#7090a8'], int(x)); D.pon(q, '#ffffff'); q = ((D.X - x) / (r - 1.5)) ** 2 + ((D.Y - y) / (r * .4 - 1)) ** 2 < 1; D.pon(q, '#5af0a0'); D.trazos(q, 12, (2, 5), 0., ['#d0ffe0', '#a0ffc8'], 3)
    for i in range(36): r = RNG(i); X = 56 + r.normal() * 17; Y = 66 - abs(r.normal()) * 24; D.px(X, Y, ['#8af0b0', '#d0ffe0', '#48b88c'][i % 3])
    sabio(D, 'curie', 1, 15, 80); filete(D, '#0c1420', D.solido() & (D.X < 28) & (D.Y < 79))
@carta
def c1108(c):                                                   # la mano de Anna Bertha
    F, M, D = c.F, c.M, c.D; cielo(F, ['#060a14', '#0a1020', '#0e1628', '#0a1020'], 0, H, 7, 2.5); bloque(M, 9, 7, 72, 88, ['#1a2434', '#2a3a50', '#33475e', '#425a74', '#6a86a0'], 4); m = M.rec(12, 10, 66, 82); M.pon(m, '#101c2c'); M.trazos(m, 300, (3, 12), 0., ['#162638', '#0c1624', '#1c3046'], 5)
    DE = [([(38, 66), (33, 46), (30, 30), (28, 19)], 4.6), ([(45, 64), (44, 42), (44, 25), (44, 13)], 4.8), ([(52, 65), (55, 45), (57, 29), (59, 18)], 4.5), ([(58, 68), (64, 53), (68, 41), (71, 32)], 3.9), ([(36, 76), (24, 66), (17, 55), (14, 47)], 4.8)]; g = Tela(W, H); g.pon(g.poli([(33, 62), (61, 64), (60, 82), (56, 94), (36, 94), (34, 82)]), '#ffffff')
    for P, e in DE:
        for (x0, y0), (x1, y1) in zip(P, P[1:]): [g.pon(np.hypot(g.X - x0 - (x1 - x0) * u, g.Y - y0 - (y1 - y0) * u) < e, '#ffffff') for u in np.arange(0, 1.01, .08)]
    m = g.solido() & (M.Y < 92); M.pon(m, '#3c5a72'); M.trazos(m, 220, (3, 10), 0., ['#456880', '#34506a', '#507890'], 6); M.filo(m, -1, 0, '#5a86a0', .9); K = ['#8ab0c4', '#b8d8e4', '#e8faff']
    def hueso(x0, y0, x1, y1, e):
        L = math.hypot(x1 - x0, y1 - y0)
        for u in np.arange(0, 1.001, .5 / L): r = e * (.62 + .5 * abs(2 * u - 1) ** 2.2); q = np.hypot(D.X - x0 - (x1 - x0) * u, D.Y - y0 - (y1 - y0) * u) < r; D.pon(q, K[1])
        for u in np.arange(.05, .95, .5 / L): D.px(x0 + (x1 - x0) * u - .6, y0 + (y1 - y0) * u, K[2])
    for P, e in DE:
        for (x0, y0), (x1, y1) in zip(P, P[1:]): hueso(x0 + (x1 - x0) * .08, y0 + (y1 - y0) * .08, x0 + (x1 - x0) * .9, y0 + (y1 - y0) * .9, e * .46)
    for x, y, r in ((39, 72, 2.6), (45, 71, 2.8), (51, 72, 2.6), (56, 74, 2.4), (42, 78, 2.8), (48, 78, 2.8), (53, 80, 2.4)): bola(D, x, y, r, K, sem=x)
    hueso(42, 84, 41, 94, 2.6); hueso(51, 85, 52, 94, 2.8); D.pon(D.Y > 91.5, '#2a3a50'); D.a[92:] = 0; D.pon(((D.X - 54.6) / 5) ** 2 + ((D.Y - 47) / 3.4) ** 2 < 1, '#ffffff'); D.pon(((D.X - 54.6) / 5) ** 2 + ((D.Y - 47) / 3.4) ** 2 < .3, '#04080e')
@carta
def c1111(c):                                                   # la estrella nueva de Tycho
    F, M, D = c.F, c.M, c.D; cielo(F, NOCHE + ['#3a3f88'], 0, H, 5, 1.8); n = campo(W, H, 8, 9, 12, 4); d = np.abs((F.X - 50) * .7 - (F.Y - 30) * .6) / 18 + (n - .5); velo(F, d < .8, '#4a5ab0', .35); velo(F, d < .4, '#8a80c0', .3); estrellas(F, 120, 53, 76); W_ = ((10, 24), (23, 38), (36, 26), (50, 40), (64, 24))
    for (a, b), (e, f) in zip(W_, W_[1:]): [F.px(a + (e - a) * u, b + (f - b) * u, '#5a6ab4') for u in np.arange(0, 1, .07)]
    for X, Y in W_: [F.px(X + i, Y + j, k) for i, j, k in ((0, 0, '#ffffff'), (1, 0, '#c8d8ff'), (-1, 0, '#c8d8ff'), (0, 1, '#c8d8ff'), (0, -1, '#c8d8ff'))]
    X, Y = 47, 15; halo(M, X, Y, 15, ['#4a5ab0', '#8a9ae0', '#e0e8ff'], 4, .2); [[M.px(X + i, Y, '#ffffff'), M.px(X, Y + i, '#ffffff'), abs(i) < 6 and M.px(X + i, Y + i, '#fff0b0'), abs(i) < 6 and M.px(X + i, Y - i, '#fff0b0')] for i in range(-12, 13)]; M.pon(np.hypot(M.X - X, M.Y - Y) < 3.4, '#ffffff'); M.pon(np.hypot(M.X - X, M.Y - Y) < 2, '#fff6c0')
    masa(M, [(0, 102), (0, 82), (30, 76), (60, 80), (90, 74), (90, 102)], ['#12183a', '#182048', '#1e2856'], 7, filo='#4a5ab0'); bloque(M, 62, 52, 20, 32, ['#1a1438', '#2c2450', '#3c3066', '#4c3c78', '#8a78b4'], 4); M.pon(M.poli([(60, 52), (72, 38), (84, 52)]), '#4a2a44'); M.trazos(M.poli([(60, 52), (72, 38), (84, 52)]), 20, (3, 8), 0., ['#5c3650', '#3a2038'], 4); [M.b(x, y, 3, 5, '#ffcf7a') for x, y in ((67, 58), (75, 58), (71, 70))]
    A = ['...fff....', '..fffff...', '.hhhhhhh..', '..sssss...', '..sesess..', '..ssnss...', '..bbmbb...', '.wwbbbww..', 'wwwwbwwww.', '.cccccccc.', 'ccccgccccs', 'ccccgccccs', 'ccccgcccc.', '.cccgcccc.', '.cccgccc..', '.cccgccc..', '..kk.kk...', '..kk.kk...', '..kk.kk...', '.kkk.kkk..']
    dib(D, 20, 72, A, dict(f='#8a2a3c', h='#3a1428', s='#f0c8a0', e='#2a1426', n='#f2c860', b='#b8643a', m='#8a3a34', w='#f0ecf4', c='#2c3468', g='#e8b850', k='#1c1a3c')); linea(D, 29, 81, 37, 68, '#f0c8a0', 2); linea(D, 29, 82, 33, 76, '#2c3468', 3)
    for i, x in enumerate((40, 48)): dib(D, x, 78 + i, ['.hhh.', 'hsssh', '.sss.', 'vvvvv', 'vvvvv', 'vvvvv', '.vvv.', '.k.k.', '.k.k.', '.k.k.'], dict(h=['#6b3634', '#2a1426'][i], s='#f0c8a0', v=['#8a6a4a', '#4a6a5c'][i], k='#1c1a3c'))
    filete(D, '#0a0c28')
@carta
def c1123(c):                                                   # 1, 1, 2, 3: el día de Fibonacci
    F, M, D = c.F, c.M, c.D; cielo(F, DIA, 0, H, 5, 2); [copa(F, x, y, r, r * .36, ['#b2d0ec', '#dbe9f8', '#ffffff'], x) for x, y, r in ((12, 16, 16), (80, 26, 16), (70, 78, 20), (8, 70, 16))]
    for i in range(34): D.b(45 + 4 * math.sin(i * .12) - 1, 74 + i, 4, 1, ['#3c7a4c', '#4a8a50', '#2c6248'][i % 3])
    for s in (-1, 1): m = D.poli([(46, 92), (46 + s * 14, 80), (46 + s * 27, 82), (46 + s * 16, 92), (46 + s * 4, 96)]); D.pon(m, '#3c7a4c'); D.trazos(m, 24, (3, 9), .4 * s, ['#5a9a54', '#2c6248', '#7ab85c'], 4 + s); D.filo(m, 0, -1, '#a8d870', .8)
    x, y = 45, 46
    for cap, (n, r0, L, K) in enumerate(((21, 20, 20, ['#a8541c', '#d8841c', '#f0a82c', '#ffd050']), (21, 19, 16, ['#c8701c', '#f0a82c', '#ffcc48', '#fff09a']))):
        for i in range(n):
            a = 2 * math.pi * (i + cap * .5) / n + .08; dx, dy = M.X - x, M.Y - y; u = (dx * math.cos(a) + dy * math.sin(a) - r0) / L; v = (-dx * math.sin(a) + dy * math.cos(a)) / (L * .19); m = (u > -.3) & (u < 1) & (np.abs(v) < np.sqrt(np.maximum(0, 1 - ((u - .35) / .65) ** 2))); M.tonos(m, np.floor(np.clip(.35 + u * .5 + v * .16 + (RNG(i).random() - .5) * .25, 0, .99) * 4), K); M.filo(m, .6 * math.sin(a), .6 * math.cos(a), K[0], .6)
    M.pon(np.hypot(M.X - x, M.Y - y) < 21, '#4a2418')
    for i in range(210): r = 20 * math.sqrt((i + .5) / 210); a = i * 2.399963; k = ['#ffe08a', '#e8a840', '#b86a2c', '#8a4a24'][min(3, int(r / 20 * 3.2 + (i % 3 == 0) * .6))]; M.px(x + r * math.cos(a), y + r * math.sin(a), k); r > 9 and M.px(x + r * math.cos(a) + 1, y + r * math.sin(a), mezc(k, '#2a1426', .45))
    filete(M, '#5c2c1c')
@carta
def c1128(c):                                                   # el primer púlsar
    F, M, D = c.F, c.M, c.D; cielo(F, ESPACIO, 0, H, 5, 3); estrellas(F, 90, 57, 66); x, y = 50, 26
    for s in (1, -1): a = -.62; u = ((F.X - x) * math.cos(a) + (F.Y - y) * math.sin(a)) * s; v = np.abs(-(F.X - x) * math.sin(a) + (F.Y - y) * math.cos(a)); [F.pon((u > 0) & (v < u * w + .8) & ((racha(W, H, 4, 5) - .5) * 26 + u < L), k) for w, L, k in ((.24, 62, '#1e2c78'), (.17, 50, '#3a5ac8'), (.1, 40, '#8ab4ff'), (.045, 32, '#f0f8ff'))]
    for i in range(3): R = 9 + i * 6; [F.px(x + s * R * math.sin(t) * math.sin(t) * 1.5 * .8, y - R * 1.5 * math.cos(t) * math.sin(t) * .9, '#5a4ab0') for s in (-1, 1) for t in np.arange(.1, 3.1, .06)]
    bola(M, x, y, 5.6, ['#5a8ae0', '#a8d0ff', '#e8f6ff', '#ffffff'], man=.3, amb=.4, borde='#2c4aa8')
    suelo(M, 66, ['#16283c', '#1c3444', '#244250', '#122234'], 7, '#4a7a70')
    for j, yy in enumerate((70, 77, 86)): h = 10 + j * 3; [[D.b(X, yy - h, 1 + (j > 1), h + 2, '#6b4a4a'), D.b(X, yy - h, 1, h + 2, '#a87a60')] for X in range(4 + j * 3, 92, 11 + j * 3)]; [D.px(X, yy - h + 2 + 1.4 * math.sin((X - 4 - j * 3) / (11 + j * 3) * math.pi) ** 2, '#c8b0a0') for X in range(90)]; [D.px(X, yy - h + 5 + 1.4 * math.sin((X - 4 - j * 3) / (11 + j * 3) * math.pi) ** 2, '#8a7a80') for X in range(90)]
    m = D.poli([(0, 88), (90, 82), (90, 102), (0, 102)]); D.pon(m, '#f6e8ca'); D.trazos(m, 70, (5, 16), -.06, PAPEL, 4); D.filo(m, 0, -1, '#ffffff', .95); [D.px(X, 97 - X * .066 + .3, '#c8a078') for X in range(0, 90, 2)]
    P = [94.5 - X * .066 - (6 if (X % 18) in (9,) else 3 if (X % 18) in (8, 10) else 0) + (RNG(X).random() - .5) * 1.2 for X in range(91)]; [linea(D, X, P[X], X + 1, P[X + 1], '#b8303a') for X in range(90)]
