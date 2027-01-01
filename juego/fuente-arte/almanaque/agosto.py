from pinta import *
@carta
def c0802(c):                                                   # el eclipse de 2027, desde Cádiz
    F, M, D = c.F, c.M, c.D; cielo(F, ['#0a0e34', '#101646', '#1a2058', '#2c2c6a', '#4a3a74', '#8a5470', '#d88a68', '#ffc080'], 0, 70, 6, 1.4); estrellas(F, 54, 19, 46); x, y = 45, 27; n = campo(W, H, 4, 4, 8, 3); a = np.arctan2(F.Y - y, F.X - x); d = np.hypot(F.X - x, F.Y - y); r = 17 + 12 * np.abs(np.cos(a * 1.0)) ** 3 + 4 * np.sin(a * 7) * .6 + (n - .5) * 9
    for k, q in (('#3a3a8a', 1.3), ('#6c6cc0', 1.08), ('#b8b8ea', .86), ('#f4f0ff', .7)): F.pon(d < r * q, k)
    F.pon(d < 13.5, '#ffffff'); F.pon(d < 12.4, '#04041a'); halo(F, x + 11, y - 7, 5, ['#fff0c8', '#ffffff'], 3, .1); [F.px(x + 11 + i, y - 7, '#ffffff') for i in range(-8, 9)]; [F.px(x + 11, y - 7 + i, '#ffffff') for i in range(-8, 9)]
    suelo(M, 69, ['#1a2a5c', '#243a74', '#14204c', '#30508c'], 5, '#ffb880'); [M.px(45 + RNG(i).normal() * (3 + i * .12), 70 + i * .28, '#ffd8b0' if i % 2 else '#b8b8ea') for i in range(90)]
    bloque(D, 0, 72, 34, 6, ['#1a1438', '#2c2450', '#3c3066', '#4c3c78', '#c87a6a'], 4)
    for X, h, w in ((1, 12, 7), (9, 9, 6), (25, 10, 8)): bloque(D, X, 74 - h, w, h, ['#1a1438', '#2c2450', '#3c3066', '#54447e', '#c87a6a'], X); D.b(X + 2, 77 - h, 1, 2, '#ffcf7a')
    for X in (14, 24): bloque(D, X, 54, 4, 20, ['#1a1438', '#2c2450', '#4c3c78', '#64508c', '#e09a7a'], X); D.pon(((D.X - X - 2) / 2.5) ** 2 + ((D.Y - 54) / 3.5) ** 2 < 1, '#e0a050'); D.px(X + 1.5, 49, '#ffe08a')
    m = (((D.X - 21) / 5.5) ** 2 + ((D.Y - 60) / 6.5) ** 2 < 1) & (D.Y < 60.5); D.pon(m, '#d8943e'); D.filo(m, -1, -1, '#ffe08a', .9); bloque(D, 16, 60, 10, 14, ['#1a1438', '#2c2450', '#4c3c78', '#64508c', '#e09a7a'], 3); D.b(20, 50, 2, 4, '#ffe08a')
    masa(D, [(0, 102), (0, 88), (30, 84), (60, 90), (90, 86), (90, 102)], ['#120e30', '#1c1640', '#261e50'], 7, filo='#8a5470')
    for i, X in enumerate((46, 53, 62, 70, 77)): h = 12 + (i * 5) % 5; k = '#0c0a28'; D.b(X, 91 - h, 5, h, k); D.pon(np.hypot(D.X - X - 2.5, D.Y - 89 + h) < 2.8, k); D.b(X, 88 - h, 5, 1, '#e0604c'); D.px(X + 1, 88 - h, '#ffe08a'); D.filo(D.rec(X, 86 - h, 6, 8) & D.solido(), 0, -1, '#c87a6a', .5)
@carta
def c0807(c):                                                   # Hess sube a buscar la radiación
    F, M, D = c.F, c.M, c.D; cielo(F, ['#0e1a4c', '#182c6c', '#264690', '#3a68b4', '#5c90cc', '#8ab8e0'], 0, H, 5, 2); estrellas(F, 30, 21, 26)
    for i in range(13): r = RNG(i + 3); X = r.integers(-20, 86); L = 26 + r.integers(0, 50); [F.px(X + q * .42, q, mezc('#9ad8ff', '#264690', q / L)) for q in range(L)]; F.px(X + L * .42, L, '#ffffff')
    for x, y, r in ((10, 92, 22), (44, 98, 26), (80, 90, 22), (62, 84, 13)): copa(F, x, y, r, r * .4, ['#a8c4e8', '#d0e0f4', '#f0f6fc', '#ffffff'], x)
    bola(M, 46, 32, 24, ['#7a3a1e', '#b8642c', '#e8963c', '#ffc05c', '#ffe49a'], sem=4, man=.16, amb=.1); m = np.hypot(M.X - 46, M.Y - 32) < 24; [M.pon(m & (np.abs((M.X - 46) / np.sqrt(np.maximum(1, 576 - (M.Y - 32) ** 2)) - q) < .035), '#a8582a') for q in (-.8, -.45, 0, .45, .8)]; M.pon(m & (np.abs(M.Y - 33 - ((M.X - 46) / 24) ** 2 * -3) < 1), '#7a3a1e')
    for a in (-20, -11, 0, 11, 20): linea(M, 46 + a, 32 + math.sqrt(576 - a * a), 46 + a * .32, 74, '#4a2430')
    bloque(D, 38, 74, 17, 12, ['#4a2430', '#8a5a34', '#b8823e', '#d8a85a', '#ffe0a0'], 6); [D.b(38, y, 17, 1, '#6b4028') for y in (78, 82)]; D.b(37, 73, 19, 2, '#ffe0a0'); D.b(44, 66, 5, 7, '#3a2c54'); D.b(44, 62, 5, 5, '#f0c8a0'); D.b(43, 60, 7, 2, '#3a2440'); [cilindro(D, x, 69, 3, 4, HIERRO, x) for x in (39, 51)]; [D.b(x, 82, 3, 6, '#dcb988') for x in (35, 55)]; filete(D, '#1a1438')
@carta
def c0812(c):                                                   # las perseidas, sobre Salamanca
    F, M, D = c.F, c.M, c.D; cielo(F, NOCHE + ['#3a3f88', '#5a4a8c'], 0, 88, 4, 1.6); n = campo(W, H, 9, 9, 12, 4); d = np.abs((F.X - 62) * .8 + (F.Y - 34) * .55) / 20; velo(F, d < 1 + (n - .5) * 1.4, '#4a5ab0', .4); velo(F, d < .55 + (n - .5) * 1.2, '#9a8ac8', .34); velo(F, d < .22 + (n - .5) * .8, '#ffe0d0', .3); estrellas(F, 150, 23, 82)
    for x, y, L, a in ((84, 6, 40, 2.5), (60, 2, 26, 2.35), (88, 36, 30, 2.72), (34, 8, 18, 2.2), (70, 52, 18, 2.75)):
        for i in range(L): u = i / L; X, Y = x + math.cos(a) * i, y + math.sin(a) * i; M.px(X, Y, '#ffffff' if u > .85 else '#ffe9a8' if u > .55 else '#c8b0e0' if u > .25 else '#6a68b8'); u > .8 and M.px(X, Y + 1, '#ffd070')
        X, Y = x + math.cos(a) * L, y + math.sin(a) * L; [M.px(X + i, Y + j, k) for i, j, k in ((0, 0, '#ffffff'), (1, 0, '#ffffff'), (-1, 0, '#fff0b0'), (0, 1, '#ffffff'), (0, -1, '#fff0b0'), (2, 0, '#fff0b0'), (0, 2, '#ffd070'))]
    a = hoja('ciudad')[60:190, 300:480]; a = a[::2, ::2]; o = Tela(90, 65); o.a = a.copy(); o.a[o.a[..., 3] < 128] = 0; D.pega(o, 0, 37)
@carta
def c0817(c):                                                   # dos estrellas de neutrones se encuentran
    F, M, D = c.F, c.M, c.D; cielo(F, ESPACIO, 0, H, 5, 3); estrellas(F, 100, 27, 100); x, y = 45, 47; n = campo(W, H, 10, 10, 31, 4); d = np.hypot(F.X - x, (F.Y - y) * 1.3) / 44 + (n - .5) * .7
    for q, k in ((.95, '#1e1246'), (.78, '#3a1a5c'), (.62, '#6a2a6a'), (.48, '#a8446a'), (.36, '#e0785a'), (.26, '#ffb85a')): F.pon(d < q, k)
    for s in (-1, 1): m = np.abs(M.X - x - s * (y - M.Y) * .12 * s) < 1.5 + np.abs(M.Y - y) * .15; m &= (M.Y < y) if s > 0 else (M.Y > y); q = np.abs(M.Y - y) / 47 + (racha(W, H, 5, 3).astype(float) - .5) * .5; [M.pon(m & (q < v) & (np.abs(M.X - x - (y - M.Y) * .12) < (1.5 + np.abs(M.Y - y) * .15) * w), k) for v, w, k in ((.98, 1, '#3a5ac8'), (.8, .7, '#7ab0ff'), (.62, .4, '#e8f4ff'))]
    for i in range(210): r = RNG(i); a0, q = r.random() * 6.28, 12 + r.random() * 32; D.px(x + q * math.cos(a0), y + q * .62 * math.sin(a0), ['#ffe08a', '#f2bd58', '#fff6c8', '#cf8b3e'][i % 4])
    for k in range(3): aro(D, x, y, 17 + k * 11, 7 + k * 4.8, ['#ffffff', '#c8b0ff', '#8a78d8'][k], k * 40, 300 + k * 40, .8 - k * .2, k)
    halo(D, x, y, 15, ['#ffd070', '#fff0b0', '#ffffff'], 3, .14); bola(D, x - 6, y - 1, 4.6, ['#5a8ae0', '#a8d0ff', '#ffffff'], borde='#3a5ac8'); bola(D, x + 6, y + 2, 4.6, ['#5a8ae0', '#a8d0ff', '#ffffff'], luz=(.5, .6), borde='#3a5ac8')
@carta
def c0826(c):                                                   # los siete puentes de Königsberg
    F, M, D = c.F, c.M, c.D; F.pon(np.ones((H, W), bool), '#4a7a50'); F.trazos(F.Y > -1, 900, (2, 8), (-.3, .3), ['#5c8c54', '#3c6a4c', '#74a05c', '#4a7a50'], 5)
    n = campo(W, H, 12, 6, 7, 3) * 7 - 3.5; R = ((np.abs(F.Y - 50 + n) < 27) & (((F.X - 36) / 23) ** 2 + ((F.Y - 50) / 15) ** 2 > 1)) & ~((F.X > 62) & (np.abs(F.Y - 50 + n * .6) < 12)); F.pon(corre(R, 0, -1) | corre(R, 1, 0) | corre(R, -1, 0) | R, '#d8c080'); F.pon(R, '#2c64a0'); F.trazos(R, 420, (4, 13), 0., ['#3a78b8', '#245488', '#5a98d0', '#2c64a0'], 6)
    def casa(X, Y, s, k): M.b(X + 1, Y + 1, s + 1, s + 1, '#1c3a3c'); M.b(X, Y, s, s, k); M.b(X, Y, s, 1, mezc(k, '#ffffff', .45)); M.b(X, Y + s // 2, s, 1, mezc(k, '#2a1426', .35))
    r = RNG(8)
    for X, Y in [(x, y) for x in range(2, 88, 8) for y in (3, 10, 88, 95)] + [(24, 42), (33, 40), (42, 44), (26, 52), (36, 54), (45, 52), (74, 44), (82, 46), (76, 52), (83, 54)]: r.random() < .9 and casa(X + int(r.integers(0, 3)), Y + int(r.integers(0, 2)), int(r.integers(4, 7)), ['#c8503a', '#a8443c', '#d8704a', '#8a3a40'][int(r.integers(0, 4))])
    for a in ((25, 20, 25, 39), (46, 20, 46, 39), (25, 61, 25, 82), (46, 61, 46, 82), (57, 50, 66, 50), (76, 20, 76, 41), (76, 61, 76, 82)):
        v = a[0] == a[2]; L = (a[3] - a[1]) if v else (a[2] - a[0]); D.b(a[0] - (3 if v else 1), a[1] - (1 if v else 3), 7 if v else L + 3, L + 3 if v else 7, '#3a2030'); D.b(a[0] - (2 if v else 1), a[1] - (1 if v else 2), 5 if v else L + 3, L + 3 if v else 5, '#dc9a5c'); [D.b(a[0] - 2 if v else a[0] + i, a[1] + i if v else a[1] - 2, 5 if v else 1, 1 if v else 5, '#a8683e') for i in range(0, L + 1, 3)]
    P = [(10, 92), (25, 82), (25, 39), (36, 48), (46, 39), (46, 20), (60, 12), (76, 20), (76, 41)]; [linea(D, *P[i], *P[i + 1], '#fff0a0', 1, .55, i) for i in range(len(P) - 1)]; D.b(9, 91, 3, 3, '#ff5a4a'); letras(D, 79, 34, '7', '#ffffff') if 0 else None
