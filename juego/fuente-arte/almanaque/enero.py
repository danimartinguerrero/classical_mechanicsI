from pinta import *
@carta
def c0101(c):                                                   # Ceres, sobre el observatorio de Palermo
    F, M, D = c.F, c.M, c.D; cielo(F, NOCHE + ['#4a4f9a', '#7a6aa8'], 0, 84, 3); suelo(F, 82, ['#16204a', '#1c2a5c', '#24356c'], 4); estrellas(F, 90, 5, 74)
    masa(F, [(0, 84), (0, 74), (14, 66), (26, 72), (40, 62), (58, 70), (72, 64), (90, 74), (90, 84)], ['#141a48', '#1a2156', '#222c66'], 8, filo='#4a5aa4')
    halo(M, 58, 27, 24, ['#1a2866', '#2c3f86'], 5); bola(M, 58, 27, 18, ['#2a2c50', '#454870', '#686c94', '#8f94b6', '#b8bcd4', '#dcdff0'], sem=9, man=.34, e=5)
    for x, y, r in ((51, 20, 3.4), (64, 32, 4), (55, 36, 2.6), (66, 19, 2.2), (48, 30, 2)): q = np.hypot(M.X - x, M.Y - y); M.pon(q < r, '#5a5e88'); M.pon((q < r) & (M.X + M.Y > x + y + r * .7), '#c8cce2'); M.pon((q < r - 1.1), '#767ba2')
    for x, y in ((57, 27), (58, 27), (58, 28), (60, 25)): M.px(x, y, '#ffffff')
    bloque(D, 8, 64, 26, 40, ['#3a1f3c', '#6a3a48', '#94584e', '#b8765a', '#ffc890'], 3); [D.b(x, y, 4, 7, '#1a1236') for x in (13, 24) for y in (74, 88)]; D.b(13, 74, 4, 7, '#ffcf7a'); D.b(14, 76, 2, 4, '#fff0b8'); bloque(D, 6, 61, 30, 4, PIEDRA, 5)
    m = ((D.X - 21) / 13) ** 2 + ((D.Y - 61) / 13) ** 2 < 1; m &= D.Y < 61.5; D.tonos(m, np.floor(np.clip(.75 - (D.X - 9) / 30 + campo(W, H, 3, 6, 2, 2) * .45, 0, .99) * 5), ['#26335e', '#3a5480', '#5a80a4', '#8ab0c8', '#d0e8ee']); D.pon(m & (np.abs(D.X - 22 - (61 - D.Y) * .5) < 2.2), '#120e2c'); linea(D, 23, 56, 34, 41, '#c89048', 3); linea(D, 23, 56, 34, 41, '#ffe08a', 1)
    copa(D, 86, 98, 20, 13, HIERBA[:4], 11); copa(D, 50, 103, 24, 9, HIERBA[:4], 12)
@carta
def c0104(c):                                                   # el manzano de Woolsthorpe
    F, M, D = c.F, c.M, c.D; cielo(F, OCASO, 0, 78, 7); estrellas(F, 22, 8, 26); halo(F, 20, 27, 15, ['#8a5a9a', '#b57aa4'], 4); bola(F, 20, 27, 9, ['#b79ac0', '#e0c4cc', '#f7e4d4', '#fff8e6'], sem=5, man=.3, amb=.4)
    masa(F, [(0, 80), (0, 66), (20, 58), (44, 65), (70, 56), (90, 63), (90, 80)], ['#4a3a78', '#5c4484', '#70508a'], 9, filo='#ffb07a'); suelo(F, 76, ['#2c3a4c', '#3a4a4c', '#4a5a4a', '#24304a'], 10, '#d89a5c')
    masa(M, [(53, 90), (57, 60), (54, 44), (59, 44), (62, 54), (67, 42), (71, 44), (65, 62), (68, 90)], ['#2a1430', '#3e2034', '#5c3238', '#7a4640'], 11, (1.2, 1.9), filo='#ffa870', lado=(-1, 0)); m = copa(M, 62, 30, 33, 23, ['#14203a', '#1d3340', '#2b4c44', '#42704a', '#6c9a50', '#b8c860'], 13)
    for x, y in ((40, 34), (52, 22), (50, 42), (70, 18), (78, 38), (62, 32), (84, 26), (69, 46)): M.b(x, y, 3, 3, '#b8303a'); M.px(x, y, '#ff8a6a'); M.px(x + 1, y, '#f05a4a'); M.px(x + 2, y + 2, '#701c34')
    sabio(D, 'newton', 0, 31, 91); suelo(D, 91, ['#16283a', '#1f3a40', '#2c5046', '#3f6a48'], 12, '#8aa050')
    for i in range(46): x = RNG(i).integers(0, 90); D.px(x, 90 - RNG(i + 9).integers(0, 2), ['#3f6a48', '#6c8a48', '#2c5046'][i % 3])
    for x, y in ((46, 92), (78, 94), (60, 96)): D.b(x, y, 3, 3, '#b8303a'); D.px(x, y, '#ff8a6a'); D.px(x + 1, y, '#f05a4a')
@carta
def c0107(c):                                                   # Júpiter y sus cuatro lunas, desde Padua
    F, M, D = c.F, c.M, c.D; cielo(F, NOCHE[:5] + ['#3a3f88', '#5c4a8c'], 0, 90, 4); estrellas(F, 110, 15, 80); halo(F, 45, 29, 27, ['#16225c', '#22306e', '#3a3f80'], 6)
    X, Y = (M.X - 45) / 18, (M.Y - 29) / 17; m = X * X + Y * Y < 1; n = campo(W, H, 9, 1.8, 7, 3); v = (Y + 1) / 2 * 11 + (n - .5) * 2.2; R = ['#9a6a58', '#e8c49a', '#b87850', '#f6dfb4', '#fbeecb', '#c0764a', '#e0a06c', '#f9e6c0', '#a8644c', '#e2b88c', '#8a5a54']; M.tonos(m, np.floor(v), R); q = (((M.X - 53) / 5) ** 2 + ((M.Y - 36) / 2.6) ** 2 < 1) & m; M.pon(q, '#c8482e'); M.trazos(q, 6, (2, 4), 0., ['#e8704a', '#a83428'], 2); velo(M, m & (X * .7 + Y * .5 > .42), '#1c1440', .45); velo(M, m & (X * .7 + Y * .5 > .66), '#120c30', .5); M.filo(m, -1, -1, '#fff8e0', .8, 4)
    suelo(D, 90, ['#3a1f3c', '#5a3044', '#74424a', '#4a2842'], 3, '#e0a06c'); bloque(D, 0, 84, 90, 7, PIEDRA, 9); [bloque(D, x, 91, 5, 12, ['#3a1f3c', '#6a3a48', '#94584e', '#b8765a', '#dc9a5c'], x) for x in range(2, 90, 11)]
    sabio(D, 'galileo', 4, 62, 85, True); linea(D, 50, 69, 34, 55, '#8a3f34', 4); linea(D, 50, 69, 34, 55, '#d88a50', 1); linea(D, 36, 55, 33, 53, LAT[3], 5); linea(D, 51, 69, 53, 71, LAT[2], 3); linea(D, 43, 64, 39, 84, '#3a1f34', 2); linea(D, 43, 64, 48, 84, '#54283a', 2); linea(D, 43, 64, 43, 84, '#74424a')
@carta
def c0110(c):                                                   # el radar que tocó la Luna
    F, M, D = c.F, c.M, c.D; cielo(F, NOCHE + ['#45579c'], 0, 88, 9); estrellas(F, 80, 21, 76); halo(F, 24, 25, 24, ['#1a2866', '#2c3f86', '#4058a0'], 7); pieza(M, 'luna', 6, 7, .31)
    masa(F, [(0, 92), (0, 82), (30, 78), (60, 83), (90, 77), (90, 92)], ['#121a44', '#182254', '#20306a'], 6, filo='#4a5aa4'); suelo(M, 88, ['#14203c', '#1a2c48', '#223a52', '#101a34'], 7, '#4a6a84')
    for a, b in ((60, 56), (76, 80), (60, 76), (76, 60)): linea(D, a, 58, b, 91, '#6a74a4')
    linea(D, 60, 56, 60, 91, '#aab6dc', 2); linea(D, 75, 56, 75, 91, '#454c78', 2); [linea(D, 60, y, 76, y, '#8a96c4') for y in (64, 73, 82)]
    P = [(46, 26), (78, 40), (84, 62), (52, 48)]; m = D.poli(P); D.pon(m, '#1a2148')
    for i in range(9): u = i / 8; linea(D, 46 + 32 * u, 26 + 14 * u, 52 + 32 * u, 48 + 14 * u, '#aab6dc' if i % 8 == 0 else '#6a74a4')
    for i in range(7): u = i / 6; linea(D, 46 + 6 * u, 26 + 22 * u, 78 + 6 * u, 40 + 22 * u, '#e4ecff' if i % 6 == 0 else '#8a96c4')
    bloque(D, 20, 80, 22, 13, ['#1c1a38', '#3a3454', '#564c6c', '#786a86', '#b8a8b8'], 4); D.b(24, 84, 5, 5, '#ffd27a'); D.b(25, 85, 2, 3, '#fff2c0'); D.b(33, 84, 5, 9, '#2a1f40'); linea(D, 42, 84, 60, 72, '#2a2f52')
@carta
def c0127(c):                                                   # la bombilla de Edison
    F, M, D = c.F, c.M, c.D; cielo(F, ['#1c1230', '#26183a', '#321f40', '#3d2642', '#2c1a38'], 0, H, 5, 2.5); [bloque(F, 2, y, 86, 3, MADO, y) for y in (26, 56)]
    for i, x in enumerate((6, 15, 24, 63, 72, 80)):
        for y in (26, 56): h = 9 + (i * 5 + y) % 7; cilindro(F, x, y - h, 6, h, [['#2a1f4a', '#3e3468', '#5a5090'], ['#3a1f34', '#5c3040', '#8a4a4a'], ['#1c3044', '#2a4a5c', '#47748a']][(i + y) % 3], i + y); F.b(x + 2, y - h - 2, 2, 2, '#7a5a5a')
    halo(M, 45, 41, 37, ['#4a2a40', '#744040', '#a86244', '#dc9a52', '#ffcf7a'], 6, .1); M.a[~M.solido()] = 0
    b = Tela(W, H); m = (((b.X - 45) / 17) ** 2 + ((b.Y - 37) / 20) ** 2 < 1) | (b.poli([(34, 52), (56, 52), (50, 68), (40, 68)])); M.a[m] = 0; M.pon(m, '#ffdf8e'); d = np.hypot(M.X - 45, (M.Y - 38) * .9); n = campo(W, H, 5, 3, 3, 3) * 5; M.pon(m & (d < 15 + n - 2.5), '#ffeeb0'); M.pon(m & (d < 9 + n - 2.5), '#fffbe6'); M.filo(m, -1, -1, '#ffffff', .9, 2); M.filo(m, 1, 1, '#c87a44', .95, 3); linea(M, 45, 15, 45, 12, '#ffeeb0', 2)
    for a in range(0, 181, 2): x = 45 - 7 * math.cos(math.radians(a)); M.px(x, 40 - 16 * math.sin(math.radians(a)), '#d8643a'); M.px(x, 39 - 16 * math.sin(math.radians(a)), '#ff9a4a')
    linea(M, 38, 40, 42, 62, '#8a5040'); linea(M, 52, 40, 48, 62, '#8a5040'); cilindro(M, 42, 56, 6, 12, ['#c88a5a', '#ffe8b8', '#fffbe6'], 3)
    cilindro(D, 38, 67, 14, 13, LAT, 4); [linea(D, 38, y, 51, y - 1, '#8f5038') for y in (70, 73, 76)]; cilindro(D, 33, 80, 24, 6, MAD, 5, 2); suelo(D, 85, MAD[:4], 8, '#ffb870'); linea(D, 57, 83, 76, 88, '#2a1426', 2); linea(D, 76, 88, 90, 85, '#2a1426', 2); linea(D, 33, 83, 14, 89, '#2a1426', 2); linea(D, 14, 89, 0, 87, '#2a1426', 2)
