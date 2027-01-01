from pinta import *
@carta
def c0310(c):                                                   # «Señor Watson, venga»
    F, M, D = c.F, c.M, c.D; cielo(F, ['#3a2440', '#4a2e4a', '#5c3a52', '#6e4658', '#523450'], 0, H, 4, 3, 12); [F.b(x, 0, 1, H, '#341f3a') for x in range(7, 90, 15)]; bloque(F, 0, 82, 90, 20, MAD, 5); halo(F, 45, 40, 40, ['#6e4658', '#8a5a5c', '#a87262'], 6, .2, F.Y < 82)
    bloque(M, 24, 12, 42, 62, ['#3a1626', '#5c2a2e', '#8a4630', '#b0663a', '#f0a868'], 7, True); bloque(M, 21, 9, 48, 5, MAD[1:] + ['#ffc890'], 8); bloque(M, 21, 72, 48, 6, MAD[1:] + ['#ffc890'], 9); bloque(M, 30, 54, 30, 15, ['#3a1626', '#4a2030', '#74382e', '#94523a', '#d08a54'], 3, True)
    for x in (35, 55): bola(D, x, 24, 7.5, LAT, sem=x, amb=.1, borde='#3a1a2c'); bola(D, x, 24, 2.4, ['#8f5038', '#f2bd58', '#fffbe0'], sem=3)
    linea(D, 45, 20, 45, 28, '#3a1a2c', 1); bola(D, 45, 29, 2.6, ['#4a2436', '#cf8b3e', '#fff0b0'])
    cilindro(D, 41, 40, 8, 8, HIERRO, 4); m = D.poli([(36, 54), (54, 54), (50, 46), (40, 46)]); D.pon(m, '#2a2f52'); q = ((D.X - 45) / 11) ** 2 + ((D.Y - 54) / 5) ** 2 < 1; D.pon(q, '#aab6dc'); q = ((D.X - 45) / 9) ** 2 + ((D.Y - 54) / 3.6) ** 2 < 1; D.pon(q, '#141630'); q = ((D.X - 45) / 5) ** 2 + ((D.Y - 54) / 1.8) ** 2 < 1; D.pon(q, '#454c78')
    bloque(D, 13, 30, 8, 6, HIERRO, 4); linea(D, 17, 36, 17, 50, '#141630', 2); cilindro(D, 12, 44, 11, 9, ['#1a1426', '#3a2f48', '#6a5a78', '#b8a8c0'], 8); cilindro(D, 10, 53, 15, 4, ['#1a1426', '#3a2f48', '#6a5a78', '#e0d0e4'], 8); [D.px(17 + 3 * math.sin(i * .8), 57 + i, '#1a1426') for i in range(20)]; linea(D, 21, 33, 25, 33, '#454c78', 2)
    for i in range(0, 22): D.px(68 + i, 40 + 7 * math.sin(i * .75) * math.exp(-i / 22), '#ffe08a'); D.px(68 + i, 41 + 7 * math.sin(i * .75) * math.exp(-i / 22), '#e08a4a')
    sabio(D, 'tesla', 0, -60, 99); filete(D, '#1a0c22')
@carta
def c0314(c):                                                   # el día de π
    F, M, D = c.F, c.M, c.D; cielo(F, ['#0f1a4c', '#16245e', '#1f3272', '#2a4286', '#385498'], 0, H, 6, 2.5); estrellas(F, 46, 14, 84, cruz=.04)
    for y in range(8, 84, 12): [F.px(x, y, '#3a5496') for x in range(0, 90, 2)]
    for x in range(6, 90, 12): [F.px(x, y, '#3a5496') for y in range(0, 84, 2)]
    m = (M.poli([(20, 14), (72, 14), (72, 21), (20, 21)]) | M.poli([(32, 20), (40, 20), (36, 50), (33, 57), (25, 57), (29, 50)]) | M.poli([(54, 20), (62, 20), (60, 48), (63, 52), (69, 48), (70, 53), (62, 58), (55, 55), (53, 48)]) | M.poli([(20, 14), (20, 21), (15, 27), (12, 25)])); halo(F, 44, 34, 44, ['#1f3272', '#2c4690', '#3d5ca6'], 6, .2); M.tonos(m, np.floor(np.clip((M.Y - 12) / 46 + (racha(W, H, 3, 5) - .5) * .5, 0, .99) * 5), ['#fff6c8', '#ffe08a', '#ffc257', '#e8963e', '#b8602e']); M.filo(m, -1, -1, '#ffffff', .9, 2); filete(M, '#0a1136')
    suelo(D, 90, MAD[:4], 8, '#ffc890'); bloque(D, 4, 90, 82, 5, LAT, 3, luz=True); [D.b(4 + i * 6.3, 90, 1, 3 if i % 4 else 5, '#4a2436') for i in range(14)]
    for r, k in ((11.5, '#2a1426'), (10.5, '#c4835a'), (8.5, '#6b3634')): D.pon(np.hypot(D.X - 66, D.Y - 78.5) < r, k)
    D.pon(np.hypot(D.X - 66, D.Y - 78.5) < 7.6, '#16245e'); [linea(D, 66, 78, 66 + 9 * math.cos(a), 78 + 9 * math.sin(a), '#de8a4a') for a in np.arange(0, 6.3, .785)]; D.pon(np.hypot(D.X - 66, D.Y - 78.5) < 2, '#ffe08a'); D.b(65, 88, 3, 2, '#ff5a4a'); sabio(D, 'einstein', 0, 28, 90)
@carta
def c0316(c):                                                   # el cohete de la tía Effie
    F, M, D = c.F, c.M, c.D; cielo(F, ['#5a78b4', '#7a96c8', '#9cb4d8', '#bccce4', '#d8dfec', '#ece6e6'], 0, 72, 6, 1.8); copa(F, 20, 14, 20, 6, ['#a4b8d8', '#c8d4e8', '#e4eaf4'], 5); copa(F, 72, 26, 17, 5, ['#a4b8d8', '#c8d4e8', '#e4eaf4'], 9)
    masa(F, [(0, 76), (0, 64), (18, 60), (44, 66), (72, 59), (90, 64), (90, 76)], ['#6a7ca4', '#8494b8', '#9cabc8'], 7); r = RNG(4); [linea(F, x, 66 - h, x, 66, '#4a5680') for x, h in zip(range(0, 90, 3), r.integers(3, 9, 30))]
    bloque(M, 58, 56, 26, 20, ['#4a1c34', '#7a2c38', '#a84440', '#c86450', '#f0a080'], 5); m = M.poli([(54, 57), (62, 44), (80, 44), (88, 57)]); M.pon(m, '#e8eef8'); M.trazos(m, 40, (3, 9), 0., NIEVE, 3); M.b(66, 64, 8, 12, '#3a1c38'); linea(M, 66, 64, 73, 75, '#c86450'); M.b(69, 49, 4, 4, '#3a1c38')
    suelo(M, 75, NIEVE, 8, '#ffffff'); [copa(M, x, y, 5, 3, ['#2a5048', '#4a7a50', '#8ab060', '#e8f0f8'], x) for x, y in ((62, 90), (76, 86), (72, 97), (85, 94))]
    for a, b in ((16, 24), (40, 32)): linea(D, a, 92, 26, 22, '#3a2c54', 2); 
    linea(D, 12, 92, 24, 24, '#54406c', 1); linea(D, 44, 92, 32, 24, '#54406c', 1); [linea(D, 26 - (y - 20) * .17, y, 30 + (y - 20) * .17, y, '#54406c') for y in (38, 56, 74)]
    linea(D, 24, 20, 24, 66, '#aab6dc'); linea(D, 32, 20, 32, 66, '#6a74a4'); cilindro(D, 25, 14, 7, 11, HIERRO, 3); D.pon(D.poli([(25, 14), (32, 14), (28.5, 7)]), '#aab6dc'); cilindro(D, 25, 46, 7, 12, HIERRO, 4); cilindro(D, 24, 60, 9, 9, ['#4a2436', '#cf8b3e', '#fff0b0'], 5)
    m = D.poli([(26, 25), (31, 25), (35, 42), (28, 46), (21, 42)]); D.tonos(m, np.floor(np.clip(np.abs(D.X - 28.5) / 7 + (D.Y - 25) / 40 + (campo(W, H, 2, 5, 3, 2) - .5) * .5, 0, .99) * 4), ['#ffffff', '#fff0a0', '#ffb050', '#f0703a'])
@carta
def c0320(c):                                                   # la pila de Volta
    F, M, D = c.F, c.M, c.D; cielo(F, ['#1a2050', '#242a62', '#303674', '#3e4284', '#2a2e68'], 0, H, 8, 3); halo(F, 45, 38, 42, ['#303674', '#45509a', '#6478bc'], 5, .2); [F.b(x, 0, 2, 82, '#1e2454') for x in (10, 78)]
    suelo(M, 84, MAD, 5, '#ffc890')
    for i in range(7): y = 76 - i * 8; cilindro(D, 31, y, 28, 3, COBRE, i + 2); cilindro(D, 31, y + 3, 28, 3, ['#4a4e7a', '#767ca6', '#a4abcc', '#d4daee', '#ffffff'], i + 12); cilindro(D, 32, y + 6, 26, 2, ['#8a5a4a', '#d8b890', '#f6e4c0'], i + 30)
    for x in (27, 62): linea(D, x, 22, x, 84, '#7ab0c8', 1); linea(D, x + 1, 22, x + 1, 84, '#d8f2f8', 1)
    cilindro(D, 23, 83, 44, 5, MAD[1:] + ['#ffc890'], 7); cilindro(D, 25, 17, 40, 5, MAD[1:] + ['#ffc890'], 8); linea(D, 59, 26, 72, 30, '#de8a4a', 2); linea(D, 72, 30, 75, 50, '#de8a4a', 2); linea(D, 31, 81, 16, 76, '#de8a4a', 2); linea(D, 16, 76, 15, 54, '#de8a4a', 2); linea(D, 15, 54, 40, 10, '#de8a4a', 1); linea(D, 75, 50, 78, 20, '#de8a4a', 1); linea(D, 78, 20, 50, 9, '#de8a4a', 1)
    for x, y, k in ((45, 9, '#ffffff'), (44, 9, '#fff6c0'), (46, 9, '#fff6c0'), (45, 8, '#fff6c0'), (45, 10, '#fff6c0'), (42, 7, '#8fd8ff'), (48, 11, '#8fd8ff'), (48, 6, '#8fd8ff'), (42, 12, '#8fd8ff'), (45, 5, '#8fd8ff'), (45, 13, '#8fd8ff'), (40, 10, '#8fd8ff')): D.px(x, y, k)
    filete(D, '#12143a')
@carta
def c0330(c):                                                   # diecisiete lados con regla y compás
    F, M, D = c.F, c.M, c.D; cielo(F, MADO + ['#6b3634'], 0, H, 5, 3, 14); [F.b(0, y, 90, 1, '#1c1026') for y in (24, 50, 77)]
    m = M.poli([(8, 12), (80, 6), (85, 72), (14, 78)]); velo(F, corre(m, 2, 3), '#0c0618', .6); M.pon(m, '#f6e8ca'); M.trazos(m, 380, (3, 12), (-.15, 0), PAPEL, 4); M.filo(m, -1, -1, '#ffffff', .9); M.filo(m, 1, 1, '#b88a62', .95)
    x, y, r = 47, 42, 27; aro(M, x, y, r, r, '#8aa0d0', 0, 360, .7, 4); P = [(x + r * math.cos(2 * math.pi * i / 17 - math.pi / 2), y + r * math.sin(2 * math.pi * i / 17 - math.pi / 2)) for i in range(17)]
    for i in range(17): linea(M, x, y, *P[i], '#e8c8a8', 1, .5, i)
    for i in range(17): linea(M, *P[i], *P[(i + 1) % 17], '#2c49ad', 1)
    for p in P: M.b(p[0] - 1, p[1] - 1, 3, 3, '#b8303a'); M.px(p[0] - 1, p[1] - 1, '#ff8a6a')
    M.b(x, y, 2, 2, '#2a1b3e'); aro(M, x, y, r * .25, r * .25, '#c87a5a', 0, 360, .6, 2); aro(M, x - 7, y, r * .55, r * .55, '#c87a5a', 200, 330, .7, 3)
    linea(D, 47, 42, 62, 8, LAT[2], 3); linea(D, 47, 42, 62, 8, LAT[4], 1); linea(D, 74, 46, 63, 8, LAT[1], 3); linea(D, 74, 46, 64, 8, LAT[3], 1); bola(D, 63, 8, 4, LAT); sabio(D, 'gauss', 0, 20, 98); filete(D, '#1a0c22')
