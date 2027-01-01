from pinta import *
CAB = ['.......hH......', '......HHHh.....', '.....HHeHHh....', '....mHHHHHHh...', '...mmHHh.HHn...', '..mHHHHh.......', 'HHHHHHHh.......', 'HHHHHHHHh......', 'HHHHHHHHh......', 'dHHHHHHHd......', '.dHHhhHHd......', '.Hd...dHh......', '.Hd....Hh......', 'Hd.....HHh.....', 'Hd......Hh.....', 'hh......hh.....']
@carta
def c0508(c):                                                   # los hemisferios de Magdeburgo
    F, M, D = c.F, c.M, c.D; cielo(F, DIA[1:] + ['#f4e6c8'], 0, 68, 6, 1.8); copa(F, 22, 16, 22, 6, ['#b2c8e8', '#dbe6f6', '#ffffff'], 5); copa(F, 76, 30, 16, 5, ['#b2c8e8', '#dbe6f6', '#ffffff'], 9)
    for x, h, w in ((4, 20, 9), (16, 13, 12), (30, 26, 6), (39, 12, 14), (56, 30, 6), (64, 14, 12), (78, 20, 10)): bloque(F, x, 66 - h, w, h, ['#4a3a68', '#665286', '#8268a0', '#9a80b4', '#f0c8a8'], x); F.pon(F.poli([(x - 1, 67 - h), (x + w / 2, 58 - h - (w < 8) * 9), (x + w + 1, 67 - h)]), '#5a3a5c')
    suelo(M, 66, ['#4a7a50', '#5c8c54', '#74a05c', '#3c6a4c'], 5, '#c8d880'); suelo(M, 90, ['#8a6a4a', '#a07c54', '#745640'], 8, '#d8b880')
    for s in (1, -1):
        for j, (x, y) in enumerate(((66, 62), (78, 66))):
            A = CAB if s > 0 else [f[::-1] for f in CAB]; C = [dict(H='#6b3634', h='#8a4d3e', m='#2a1426', d='#4a2430', e='#ffe0b0', n='#2a1426'), dict(H='#8a90b8', h='#b8c0e0', m='#454c78', d='#5a608c', e='#141630', n='#454c78')][(j + (s < 0)) % 2]; dib(D, x if s > 0 else 89 - x - 14, y + 7, A, C)
        linea(D, 45 + s * 16, 74, 45 + s * 30, 76, '#3a2440', 2); linea(D, 45 + s * 16, 74, 45 + s * 42, 82, '#3a2440')
    for s in (-1, 1): bola(D, 45, 70, 15, COBRE + ['#fff0c8'], sem=5, man=.24, amb=.12, borde='#2a1020')
    D.b(44, 54, 3, 32, '#3a1626'); D.b(45, 54, 1, 32, '#de8a4a'); aro(D, 29, 71, 3, 3, '#2a2f52', g=2); aro(D, 61, 71, 3, 3, '#2a2f52', g=2); D.b(43, 82, 5, 4, '#8f5038'); D.b(44, 86, 3, 3, '#f2bd58')
@carta
def c0515(c):                                                   # Kepler y la música de los planetas
    F, M, D = c.F, c.M, c.D; cielo(F, NOCHE[:5] + ['#33478e', '#4a4f9a'], 0, H, 4); estrellas(F, 100, 15, 88); x, y = 32, 38
    halo(M, x, y, 13, ['#3a3a7a', '#7a5a80', '#e0a060'], 3, .16); bola(M, x, y, 7, ['#ff9a3c', '#ffc257', '#ffe89a', '#fffbe0'], man=.35, amb=.5)
    for a, b, f, C, r, k in ((15, 9, 200, ['#6a4a4a', '#b08878', '#e8c8b0'], 1.8, '#5a6ab4'), (25, 15, 320, ['#8a5a30', '#e0a85a', '#fff0c0'], 2.8, '#5a6ab4'), (37, 23, 70, ['#1c3c8c', '#3a8ad0', '#c8f0ff'], 3.2, '#6a7ac4'), (52, 32, 12, ['#6a2430', '#c8503a', '#ffa870'], 2.6, '#5a6ab4'), (72, 45, 48, ['#8a5a48', '#d8a070', '#ffe8c0'], 6, '#4a5aa4')):
        aro(M, x + a * .12, y, a, b, k, 0, 360, .62, a); q = math.radians(f); bola(M, x + a * .12 + a * math.cos(q), y + b * math.sin(q), r, C, man=.3)
    bloque(D, 50, 88, 40, 14, MAD, 7); m = D.poli([(56, 86), (80, 84), (84, 90), (58, 92)]); D.pon(m, '#f6e8ca'); D.trazos(m, 18, (3, 8), 0., ['#8a6a5a', '#fffaea', '#dcb988'], 3); sabio(D, 'kepler', 0, 22, 100); filete(D, '#0a1030')
@carta
def c0516(c):                                                   # el primer láser, de rubí
    F, M, D = c.F, c.M, c.D; cielo(F, ['#120a1c', '#1a0e24', '#24122c', '#180c20'], 0, H, 7, 3); halo(F, 34, 46, 46, ['#2a1028', '#4a1430', '#7a1c38'], 5, .2); [F.px(RNG(i).integers(0, 90), RNG(i + 99).integers(0, 90), ['#ff8a9a', '#8a2a44', '#c83c50'][i % 3]) for i in range(60)]
    bloque(M, 0, 84, 90, 18, HIERRO[:4] + ['#8a96c4'], 5); [bloque(M, x, 72, 6, 12, HIERRO, x) for x in (12, 46)]
    for y, k in ((41, '#8a1430'), (42, '#e0304a'), (43, '#ff6a70'), (44, '#ffd0c8'), (45, '#ffffff'), (46, '#ffffff'), (47, '#ffd0c8'), (48, '#ff6a70'), (49, '#e0304a'), (50, '#8a1430')): [RNG(y * 100 + x).random() < .96 and D.px(x, y, k) for x in range(56, 90)]
    m = D.rec(10, 38, 46, 15); v = (D.Y - 38) / 15; D.tonos(m, np.floor(np.clip(v * 5 + (racha(W, H, 3, 6) - .5) * 1.6, 0, 4.9)), ['#ffc8c0', '#ff6a6a', '#e02a48', '#a8143a', '#5c0a2c']); D.b(10, 38, 2, 15, '#ffe8e0'); D.b(54, 38, 2, 15, '#ffb0a8')
    for i in range(7):
        x0 = 9 + i * 7; [D.b(x0 + 3.5 + 3.4 * math.sin(t) + t * 1.1, 45.5 - 16 * math.cos(t), 3, 3, '#e8f4ff' if t < 1.7 else '#a8c0e8') for t in np.arange(0, 3.15, .05)]
        [M.b(x0 + 3.5 + 3.4 * math.sin(t) + t * 1.1, 45.5 - 16 * math.cos(t), 3, 3, '#4a5490') for t in np.arange(3.15, 6.3, .05)]
    for x in (16, 30, 44): D.px(x, 30, '#ffffff'); D.px(x + 1, 29, '#ffffff')
    filete(D, '#14081c', D.rec(0, 20, 58, 50) & D.solido()); linea(M, 12, 62, 12, 72, '#454c78', 3); linea(M, 50, 62, 50, 72, '#454c78', 3)
@carta
def c0529(c):                                                   # el eclipse que le dio la razón a Einstein
    F, M, D = c.F, c.M, c.D; cielo(F, ['#0c1038', '#141848', '#22205c', '#3a2c6c', '#64406e', '#a05c68', '#e09060'], 0, 78, 6, 1.6); estrellas(F, 60, 15, 58); x, y = 48, 30; n = campo(W, H, 5, 5, 8, 3); a = np.arctan2(F.Y - y, F.X - x); d = np.hypot(F.X - x, F.Y - y); r = 15 + 9 * np.abs(np.sin(a * 2 + .5)) ** 2 + 5 * np.sin(a * 5) * .6 + (n - .5) * 9
    for k, q in (('#3a3a80', 1.35), ('#6a6ab0', 1.1), ('#b0b0dc', .88), ('#f0ecff', .68)): F.pon(d < r * q, k)
    F.pon(d < 13, '#ffffff'); F.pon(d < 12, '#05051a'); F.px(x + 11, y - 6, '#ff6a8a'); F.px(x + 12, y - 5, '#ff6a8a'); F.px(x - 11, y + 6, '#ff6a8a')
    for X, Y in ((20, 20), (76, 18), (70, 50), (26, 48)): u = np.hypot(X - x, Y - y); ux, uy = (X - x) / u, (Y - y) / u; M.px(X, Y, '#ffffff'); [M.px(X + i, Y + j, '#8fb0ff') for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1))]; [M.px(X - ux * q, Y - uy * q, '#ffb870') for q in (4, 6)]
    suelo(M, 76, ['#1c3a5c', '#244a6c', '#163050'], 5, '#e0a080', 88); [M.px(40 + RNG(i).integers(-8, 24), 78 + i % 9, '#f0c0a0') for i in range(24)]; suelo(D, 86, ['#0e1a30', '#142640', '#1c3444'], 8, '#4a7a50')
    for px, py, h, s in ((10, 90, 46, 1), (82, 92, 36, -1)):
        [D.b(px + s * 6 * (i / h) ** 2 - 1, py - i, 3 if i < h * .5 else 2, 1, ['#2a1a34', '#3e2838'][i % 3 == 0]) for i in range(h)]; tx, ty = px + s * 6, py - h
        for q in range(0, 360, 40): [D.px(tx + 16 * u * math.cos(math.radians(q)), ty - 5 * math.sin(math.radians(q)) * u * 1.4 + 11 * u * u + j, ['#16323c', '#24504a'][j]) for u in np.arange(0, 1, .05) for j in (0, 1)]
    linea(D, 40, 82, 54, 66, '#c89048', 4); linea(D, 40, 82, 54, 66, '#ffe08a'); linea(D, 48, 74, 42, 92, '#3a1f34', 2); linea(D, 48, 74, 54, 92, '#3a1f34', 2); linea(D, 52, 69, 56, 64, '#f2bd58', 5)
@carta
def c0530(c):                                                   # la última noche de Galois
    F, M, D = c.F, c.M, c.D; cielo(F, ['#161024', '#201430', '#2c1a38', '#241630', '#1a1028'], 0, H, 7, 2.5); bloque(F, 8, 10, 26, 36, MADO, 5); m = F.rec(11, 13, 20, 30); F.pon(m, '#16225c'); F.trazos(m, 46, (3, 9), 0., ['#1c2a6c', '#121a4c', '#243578'], 6); [F.px(x, y, '#ffffff') for x, y in ((15, 18), (27, 22), (20, 30), (25, 37), (14, 36))]; F.b(20, 13, 2, 30, MADO[3]); F.b(11, 27, 20, 2, MADO[3]); bola(F, 26, 18, 2.6, ['#c8c0d8', '#fff8e0'])
    halo(M, 66, 46, 44, ['#3a2036', '#5c3038', '#8a4a3c', '#c07a48'], 5, .16); M.a[~M.solido()] = 0
    sabio(D, 'galois', 0, 38, 81); bloque(D, 0, 76, 90, 26, MAD, 8); [D.b(x, 84, 12, 1, '#2a1426') for x in (8, 40, 70)]
    for P in ([(8, 77), (30, 75), (34, 82), (10, 84)], [(36, 78), (56, 76), (60, 83), (38, 85)]): q = D.poli(P); D.pon(q, '#f6e8ca'); D.trazos(q, 16, (3, 8), -.05, ['#7a5a6a', '#9a7a7a', '#fffaea'], int(P[0][0]))
    cilindro(D, 63, 60, 7, 17, ['#b88a62', '#f0dcb2', '#fffaea'], 4); cilindro(D, 58, 76, 17, 3, LAT, 3); q = D.poli([(66.5, 44), (70, 53), (66.5, 59), (63, 53)]); D.tonos(q, np.floor(np.clip((D.Y - 44) / 15 * 4, 0, 3.9)), ['#ff8a3c', '#ffc257', '#fff0a0', '#ffffff']); D.b(66, 58, 1, 3, '#3a1626')
    linea(D, 50, 78, 58, 62, '#e8e8f8', 2); linea(D, 48, 80, 50, 78, '#3a2440')
