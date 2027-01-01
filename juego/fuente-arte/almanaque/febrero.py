from pinta import *
@carta
def c0203(c):                                                   # el péndulo de Foucault
    F, M, D = c.F, c.M, c.D; cielo(F, ['#2a2048', '#3a2c5a', '#4e3c6c', '#6a5078', '#846480', '#9a7484'], 0, 82, 4, 2)
    for x in (5, 31, 57, 83): cilindro(F, x - 6, 8, 11, 74, ['#3a2c54', '#5a4468', '#86687c', '#b8948c', '#e8c8a0'], x); bloque(F, x - 9, 4, 17, 5, ['#3a2c54', '#86687c', '#b8948c', '#dcb89a', '#fff0c8'], x); bloque(F, x - 8, 78, 15, 5, ['#3a2c54', '#6a5078', '#9a7484', '#c8a090', '#f0d4a8'], x + 1)
    for x in (18, 44, 70): m = ((F.X - x) / 6) ** 2 + ((F.Y - 32) / 9) ** 2 < 1; m = (m & (F.Y < 32)) | F.rec(x - 6, 31, 12, 40); F.pon(m, '#ffdca0'); F.trazos(m, 46, (2, 6), 1.57, ['#ffc888', '#fff0c8', '#ffe4b0'], x); F.b(x - .5, 23, 1, 48, '#86687c'); [F.b(x - 6, y, 12, 1, '#86687c') for y in (38, 50, 62)]
    suelo(M, 82, ['#4a3450', '#5e4458', '#785860', '#94706a'], 6, '#e0b890')
    for r, k in ((36, '#3a1f3c'), (35, '#c88a54'), (33, '#e8c088'), (30, '#f0d4a0')): q = ((M.X - 45) / r) ** 2 + ((M.Y - 91) / (r * .24)) ** 2 < 1; M.pon(q, k); M.trazos(q, r * 4, (3, 9), 0., [k, mezc(k, '#ffffff', .18), mezc(k, '#3a1f3c', .16)], r)
    for a in range(0, 360, 15): M.px(45 + 33.5 * math.cos(math.radians(a)), 91 + 8 * math.sin(math.radians(a)), '#74302e')
@carta
def c0206(c):                                                   # un golpe de golf en la Luna
    F, M, D = c.F, c.M, c.D; cielo(F, ESPACIO, 0, H, 5, 3); estrellas(F, 90, 31, 70); halo(F, 68, 22, 20, ['#0c1444', '#142258'], 3); pieza(F, 'casa', 53, 8)
    L = ['#3a3d60', '#585c84', '#7f84a8', '#a6abc8', '#d0d4e6']; masa(F, [(0, 82), (0, 66), (16, 58), (34, 67), (56, 62), (74, 68), (90, 60), (90, 82)], ['#4a4e74', '#63688e', '#7f84a8'], 8, filo='#c4c8de'); suelo(M, 74, L[1:], 9, '#eef0fa')
    for x, y, r in ((14, 84, 7), (70, 82, 9), (46, 94, 8), (84, 95, 6), (26, 97, 5)): q = ((M.X - x) / r) ** 2 + ((M.Y - y) / (r * .34)) ** 2; M.pon(q < 1, '#4a4e74'); M.pon((q < 1) & (M.Y > y + .5), '#c8cce2'); M.pon(q < .45, '#6a6f96')
    A = ['....wwwww.....', '...wWWWWww....', '..wWggggwwd...', '..wgyYggGwd...', '..wgYggGGwd...', '..wwggGGwwd...', '...wwwwwwd....', '..WWwwwwwdd...', '.WWwwwwwwwdd..', '.WwwrwwbwwddT.', '.wwwwwwwwwdTTT', '..wwWwwwwddTTT', '...wWwwwwddTT.', '...wwwwwwdd...', '...wwwdwwdd...', '..wwwd.wwwd...', '..wwwd.wwwd...', '..wwd...wwd...', '..wwd...wwd...', '.ggGG..ggGG...']
    K = dict(w='#dfe5f4', W='#ffffff', d='#98a2c6', g='#d89a3a', G='#8f5038', y='#fff0b0', Y='#ffd060', r='#e05a4a', b='#4a78d0', T='#b4bdd8'); dib(D, 24, 62, A, K); linea(D, 26, 72, 40, 86, '#dfe5f4', 2); linea(D, 34, 73, 41, 79, '#dfe5f4', 2); linea(D, 41, 78, 49, 89, '#c8cce2'); D.b(48, 88, 4, 2, '#8a96c4'); filete(D, '#14163a'); velo(M, M.rec(12, 81, 20, 2), '#23264a', .6)
@carta
def c0214(c):                                                   # un punto azul pálido
    F, M, D = c.F, c.M, c.D; cielo(F, ['#0e0a20', '#140e28', '#1a1230', '#160e26', '#0c081c'], 0, H, 6, 3)
    n = campo(W, H, 3, 12, 8, 3)
    for x, w, k in ((20, 7, '#3a2a4a'), (38, 5, '#2e3a5a'), (52, 9, '#5a4a4a'), (70, 6, '#3c4a42'), (82, 5, '#4a2a42')):
        d = np.abs((F.X - x) + (F.Y - 50) * .22) / w; velo(F, d < 1 + (n - .5), k, .5); velo(F, d < .55 + (n - .5), mezc(k, '#ffe0b0', .35), .42); velo(F, d < .2 + (n - .5) * .5, mezc(k, '#fff0d0', .6), .35)
    estrellas(F, 26, 41, 60, ('#8a7aa0', '#b8a8c8'), 0); [F.px(50 + a, 33 + b, k) for a, b, k in ((0, 0, '#e8f6ff'), (1, 0, '#8fc8ff'), (0, 1, '#6aa8f0'), (-1, 0, '#6aa8f0'), (0, -1, '#8fc8ff'))]; aro(M, 50.5, 33.5, 7, 7, '#8fc8ff', 0, 360, .5, 3)
    pieza(D, 'voyager', 2, 52, .88)
@carta
def c0223(c):                                                   # la supernova de 1987 y los neutrinos
    F, M, D = c.F, c.M, c.D; cielo(F, ESPACIO, 0, H, 7, 3); n = campo(W, H, 16, 7, 23, 4)
    for k, q in (('#2a1446', .50), ('#4e1e5c', .56), ('#8a2f6a', .62), ('#d0587a', .68), ('#ff9a8a', .74)): F.pon((n + (.28 - np.hypot((F.X - 34) / 90, (F.Y - 24) / 60)) * .5 > q) & (F.Y < 62), k)
    estrellas(F, 120, 33, 64, cruz=.05); x, y = 55, 25; halo(M, x, y, 15, ['#7a3a8a', '#d86a9a', '#ffb4a0'], 4, .22)
    for a in range(0, 360, 30): l = 23 if a % 90 == 0 else 11 if a % 60 else 14; [M.px(x + math.cos(math.radians(a)) * i, y + math.sin(math.radians(a)) * i, '#ffffff' if i < l * .55 else '#ffd0c0') for i in range(l)]
    bola(M, x, y, 5.5, ['#ffe8b8', '#fffbe6', '#ffffff'], man=.1)
    bloque(D, 8, 60, 74, 42, ['#1a1a3a', '#2e2c50', '#433e66', '#5c5480', '#8a80a8'], 7); q = (((D.X - 45) / 31) ** 2 + ((D.Y - 68) / 5.5) ** 2 < 1) | ((np.abs(D.X - 45) < 31) & (D.Y > 68)); D.pon(q, '#12305e'); D.trazos(q, 260, (3, 11), 0., ['#123a6c', '#0f2a56', '#1a4a80', '#163f74'], 9)
    for j in range(5):
        for i in range(-4, 5): a = i / 4.6; X, Y = 45 + 30 * math.sin(a * 1.35), 72 + j * 7 + 4.5 * math.cos(a * 1.35); D.b(X - 1, Y - 1, 3, 3, '#a8643a'); D.px(X, Y, '#ffe08a'); D.px(X - 1, Y - 1, '#ffc257')
    aro(D, 45, 68, 31, 5.5, '#8a80a8', 180, 360); aro(D, 45, 68, 31, 5.5, '#4f86c8', 0, 180, .8)
@carta
def c0228(c):                                                   # la luz que sale de otro color
    F, M, D = c.F, c.M, c.D; cielo(F, DIA, 0, 46, 8); suelo(F, 45, ['#1c4a8a', '#2660a4', '#3578bc', '#4a92d0', '#2a6ab0'], 9, '#bfe4f6', 80)
    for x, y, r in ((16, 16, 9), (28, 19, 7), (74, 28, 8), (84, 31, 6)): copa(F, x, y, r * 1.6, r * .7, ['#a8c8e8', '#cfe2f4', '#eef6fc', '#ffffff'], x)
    m = F.poli([(58, 45), (80, 45), (77, 50), (61, 50)]); F.pon(m, '#3a2440'); F.b(58, 44, 23, 1, '#f0dcc0'); F.b(63, 39, 11, 5, '#f4ecdc'); F.b(66, 32, 4, 8, '#d8543e'); F.b(66, 32, 4, 2, '#2a1c38'); [F.px(70 + i, 30 - i * .6 + math.sin(i), '#7c86a8') for i in range(9)]
    suelo(M, 78, MAD, 6, '#ffc890')
    v = Tela(W, H); m = (np.hypot(v.X - 45, v.Y - 64) < 17) | v.rec(40, 32, 10, 20); D.pon(m, '#bfe6f0'); D.trazos(m, 90, (2, 6), 1.57, ['#d8f2f8', '#a8d8e8', '#c8ecf4'], 3); q = m & (D.Y > 57); D.pon(q, '#2f9ab0'); D.trazos(q, 120, (2, 8), 0., ['#3ab0c0', '#2488a4', '#56c8cc', '#2f9ab0'], 4); D.b(29, 57, 32, 1, '#a8f0e8'); D.filo(m, -1, -1, '#ffffff', .95, 2, 2); D.filo(m, 1, 1, '#4a7a9a', .95, 3); D.b(38, 30, 14, 3, '#e8fafc'); D.b(38, 32, 14, 1, '#6a9ab4')
