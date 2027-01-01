from pinta import *
@carta
def c0408(c):                                                   # el frío que borra la resistencia
    F, M, D = c.F, c.M, c.D; cielo(F, ['#0e1a44', '#142a5c', '#1c3c74', '#28528c', '#3468a0', '#4a86b8'], 0, H, 7, 2.5); halo(F, 45, 44, 38, ['#1c4a84', '#2c6ca4', '#4a96c4'], 4, .25)
    for i in range(70): r = RNG(i + 3); F.px(r.integers(0, 90), r.integers(0, 84), ['#8fd0f0', '#c8ecfc', '#5aa0d0'][i % 3])
    for a in (-1, 1): [M.px(45 + a * (6 + 20 * math.sin(t)), 44 - 24 * math.cos(t) * 1.0 + 4, '#8fe0ff') for t in np.arange(0, 3.14, .035)]; [M.px(45 + a * (4 + 31 * math.sin(t)), 46 - 34 * math.cos(t), '#4aa4d8') for t in np.arange(0, 3.14, .06)]
    bloque(D, 30, 34, 15, 11, ['#4a1428', '#8a2438', '#c83c40', '#e8604c', '#ffb090'], 3); bloque(D, 45, 34, 15, 11, ['#1a2a5c', '#3a5490', '#8aa4d4', '#c0d4f0', '#ffffff'], 4); letras(D, 36, 37, 'N', '#ffe8d0'); letras(D, 51, 37, 'S', '#1a2a5c') if 'S' in LET else None
    cilindro(D, 24, 58, 42, 7, ['#10122c', '#22264c', '#3a4070', '#6a74a4', '#aab6dc'], 5, 4); cilindro(D, 17, 70, 56, 24, ['#2a3a68', '#5474a4', '#8ab0d0', '#d0ecf8', '#ffffff'], 6, 6); q = ((D.X - 45) / 25) ** 2 + ((D.Y - 70) / 4) ** 2 < 1; D.pon(q, '#d8f4ff'); D.trazos(q, 40, (3, 8), 0., ['#ffffff', '#b0e0f4', '#8ac8e8'], 3); cilindro(D, 24, 62, 42, 6, ['#10122c', '#22264c', '#3a4070', '#6a74a4'], 5)
    for x, y, r in ((12, 76, 9), (80, 78, 10), (22, 90, 12), (66, 92, 13), (45, 97, 12)): copa(D, x, y, r, r * .5, ['#8ac0dc', '#b8e0f0', '#e4f6fc', '#ffffff'], x)
@carta
def c0410(c):                                                   # la primera foto de un agujero negro
    F, M, D = c.F, c.M, c.D; cielo(F, ['#080614', '#0c0818', '#120a1c', '#0e081a'], 0, H, 6, 3); estrellas(F, 40, 12, 70, ('#6a5a8a', '#a898c0', '#ffffff'), .03)
    x, y = 45, 36; d = np.hypot(M.X - x, M.Y - y); a = np.arctan2(M.Y - y, M.X - x); n = eq(campo(W, H, 7, 5, 6, 3)); v = np.exp(-((d - 17) / (6.2 + 2 * np.sin(a))) ** 2) * (.62 + .48 * np.sin(a + .25)) + (n - .5) * .12
    for q, k in ((.10, '#2a0e18'), (.2, '#54161c'), (.32, '#8a2a1c'), (.45, '#c8501e'), (.58, '#f07f28'), (.72, '#ffb040'), (.86, '#ffe07a'), (.97, '#fffbd8')): M.pon(v > q, k)
    masa(D, [(0, 102), (0, 88), (22, 82), (48, 88), (72, 80), (90, 86), (90, 102)], ['#0e0a24', '#161032', '#1e1640'], 7, filo='#8a3a2c')
    for X, Y, s in ((18, 80, 1), (46, 84, .8), (73, 78, 1)):
        m = ((D.X - X + (D.Y - Y + 10) * .5) / (11 * s)) ** 2 + ((D.Y - Y + 10 - (D.X - X) * .35) / (4.5 * s)) ** 2 < 1; linea(D, X, Y - 8 * s, X - 4 * s, Y + 6, '#4a4070', 2); linea(D, X, Y - 8 * s, X + 4 * s, Y + 6, '#2e2850', 2); D.pon(m, '#8a80b8'); D.trazos(m, 24, (2, 6), .3, ['#b8aee0', '#6a60a0', '#8a80b8'], X); D.filo(m, 0, -1, '#ffe0b0', .95); linea(D, X, Y - 11 * s, X + 4 * s, Y - 20 * s, '#b8aee0'); D.px(X + 4 * s, Y - 20 * s, '#ff8a5a')
@carta
def c0412(c):                                                   # Gagarin: 108 minutos
    F, M, D = c.F, c.M, c.D; cielo(F, ESPACIO, 0, H, 5, 3); estrellas(F, 90, 17, 72)
    d = np.hypot(F.X - 30, F.Y - 165); 
    for r, k in ((100, '#101c5c'), (97, '#1c3c8c'), (94, '#3a78c8'), (92, '#8ad0f4'), (90.6, '#e8faff')): F.pon(d < r + (racha(W, H, 3, 6) - .5) * 1.5, k)
    m = d < 89.5; F.tonos(m, np.floor(np.clip(campo(W, H, 18, 6, 9, 4) * 1.7 - .35, 0, .99) * 6), ['#123a78', '#1a4c94', '#2460ac', '#3a80c0', '#4a8a5a', '#8aa860']); n = campo(W, H, 16, 3, 21, 4); F.pon(m & (n > .6), '#dceaf6'); F.pon(m & (n > .67), '#ffffff'); halo(F, 84, 74, 12, ['#ffb870', '#ffe0a0', '#ffffff'], 3, .2)
    linea(M, 44, 40, 58, 52, '#6a74a4', 2); cilindro(D, 47, 42, 3, 14, HIERRO, 2); m = D.poli([(46, 36), (60, 50), (52, 60), (37, 45)]); D.pon(m, '#8a96c4'); D.trazos(m, 70, (2, 6), .8, ['#aab6dc', '#6a74a4', '#c8d2f0', '#454c78'], 4); D.filo(m, 1, 1, '#2a2f52', .95, 2); m = D.poli([(56, 47), (61, 51), (54, 61), (49, 57)]); D.pon(m, '#454c78'); D.trazos(m, 12, (2, 5), .8, ['#6a74a4', '#2a2f52'], 4); D.pon(D.poli([(58, 55), (64, 61), (60, 65), (54, 60)]), '#8f5038')
    bola(D, 35, 35, 14, ['#3a3c58', '#6a7096', '#a4abcc', '#d4daee', '#ffffff'], sem=8, man=.22, borde='#23264a'); aro(D, 35, 35, 4.5, 4.5, '#4a4e7a', g=1); D.pon(np.hypot(D.X - 35.5, D.Y - 35.5) < 3.6, '#ffcf7a'); D.pon(np.hypot(D.X - 35.5, D.Y - 35.5) < 2, '#fff2c8'); linea(D, 26, 24, 16, 8, '#c8d2f0'); linea(D, 46, 26, 62, 14, '#c8d2f0'); linea(D, 23, 43, 8, 52, '#8a96c4')
    for i, (x, y) in enumerate(((49, 39), (53, 43), (46, 47))): bola(D, x, y, 2.6, ['#6a3a2c', '#cf8b3e', '#fff0b0'])
    letras(D, 24, 45, 'CCCP', '#d84a3a') if 'P' in LET else None
@carta
def c0421(c):                                                   # la brújula de Ørsted
    F, M, D = c.F, c.M, c.D; cielo(F, MADO + ['#74424a', '#5c3038'], 0, H, 9, 3, 14); [F.b(0, y, 90, 1, '#1c1026') for y in (30, 64)]
    x, y = 45, 56; M.pon(np.hypot(M.X - x - 2, M.Y - y - 3) < 34, '#160a1c'); bola(M, x, y, 33, LAT, sem=5, man=.2, amb=.1, borde='#4a2436'); M.pon(np.hypot(M.X - x, M.Y - y) < 28, '#8f5038'); q = np.hypot(M.X - x, M.Y - y) < 27; M.pon(q, '#f4e6c4'); M.trazos(q, 300, (3, 10), 0., PAPEL[1:], 7)
    for i in range(36): a = math.radians(i * 10); l = 5 if i % 9 == 0 else 3 if i % 3 == 0 else 1; linea(M, x + 25 * math.cos(a), y + 25 * math.sin(a), x + (25 - l) * math.cos(a), y + (25 - l) * math.sin(a), '#74302e' if i % 9 == 0 else '#a8765a')
    letras(M, x - 1, y - 19, 'N', '#8a2438')
    for s, k, l in ((1, '#c8303a', '#ff7a5a'), (-1, '#2c3c78', '#6a8ad0')):
        a = math.radians(-52); ux, uy = math.cos(a) * s, math.sin(a) * s; m = D.poli([(x + ux * 22, y + uy * 22), (x - uy * 4.5, y + ux * 4.5), (x + uy * 4.5, y - ux * 4.5)]); D.pon(m, k); D.filo(m, -1, -1, l, .95)
    bola(D, x, y, 3, LAT); aro(M, x, y, 27, 27, '#ffffff', 190, 255, .8)
    linea(D, 0, 20, 24, 17, '#3a1626', 4); linea(D, 24, 17, 66, 17, '#3a1626', 4); linea(D, 66, 17, 90, 21, '#3a1626', 4); linea(D, 0, 20, 24, 17, '#b0552f', 2); linea(D, 24, 17, 66, 17, '#de8a4a', 2); linea(D, 66, 17, 90, 21, '#b0552f', 2); [D.px(i, 18 if 24 < i < 66 else 20, '#ffc890') for i in range(0, 90, 3)]
    for i in range(8, 86, 13): D.px(i, 12, '#ffe08a'); D.px(i + 1, 11, '#fff6c0'); D.px(i - 1, 13, '#e0a04a')
@carta
def c0430(c):                                                   # el electrón, en un tubo de rayos catódicos
    F, M, D = c.F, c.M, c.D; cielo(F, ['#0c1028', '#121834', '#1a2042', '#222a50', '#161c3a'], 0, H, 8, 3); [bloque(F, 0, 14, 90, 3, MADO, 4), bloque(F, 0, 84, 90, 18, MADO, 6)]; halo(F, 58, 46, 40, ['#14303c', '#1c4a4c', '#2a6a5c'], 5, .25, F.Y < 84)
    for i, xx in enumerate((6, 16, 70, 81)): cilindro(F, xx, 5, 6, 9, [['#2a1f4a', '#3e3468', '#5a5090'], ['#3a1f34', '#5c3040', '#8a4a4a']][i % 2], i)
    g = (((M.X - 63) / 19) ** 2 + ((M.Y - 46) / 19) ** 2 < 1) | M.poli([(2, 40), (24, 40), (48, 33), (48, 59), (24, 52), (2, 52)]); M.pon(g, '#1a3c4c'); M.trazos(g, 220, (3, 9), 0., ['#20485a', '#163442', '#285664'], 4); M.filo(g, -1, -1, '#c8f4f0', .95, 2); M.filo(g, 1, 1, '#4a8a94', .95, 3)
    for i in range(160): u = i / 159; x = 12 + 66 * u; y = 46 + (0 if u < .42 else 20 * (u - .42) ** 2 * 2.2); [D.px(x, y + j, k) for j, k in ((-2, '#2a8a5a'), (-1, '#7af08a'), (0, '#e8ffd0'), (1, '#7af08a'), (2, '#2a8a5a'))]
    halo(D, 79, 54, 7, ['#2a8a5a', '#7af08a', '#f4ffe0'], 3, .2); D.b(8, 41, 3, 11, '#aab6dc'); D.b(20, 38, 2, 6, '#aab6dc'); D.b(20, 49, 2, 6, '#aab6dc'); linea(D, 0, 46, 8, 46, '#de8a4a', 2)
    [bloque(D, 30, y, 34, 4, HIERRO, y) for y in (22, 67)]; [letras(D, x, 27, '-', '#8fd8ff') for x in (34, 44, 54)]; [letras(D, x, 61, '+', '#ffb870') for x in (34, 44, 54)]; bloque(D, 30, 76, 36, 9, MAD, 4); linea(D, 47, 71, 47, 76, '#454c78', 4); linea(D, 48, 0, 48, 21, '#454c78', 3)
    bloque(D, 2, 60, 14, 24, MAD, 9); linea(D, 8, 52, 8, 60, '#454c78', 2)
