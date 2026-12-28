# Lo que la rana se va encontrando al subir: nubes, avión, estación, Luna, Sol, Saturno, Próxima, Orión, el centro de la galaxia, Andrómeda y el borde. Mismo pincel: manchas y trazos.
import sys; from pincel import *
P = {}
def pieza(f): P[f.__name__] = f; return f
def disco(t, cx, cy, r): return np.hypot(t.X - cx, t.Y - cy) < r
@pieza
def nubes(w=300, h=96):
    t = Tela(w, h); g = lambda c, a: np.exp(-((t.X - c) / a) ** 2)
    for c_, (al, R) in enumerate((((70 * g(70, 34) + 52 * g(132, 30) + 60 * g(236, 32)), ['#3a4a94', '#4b5ea8', '#2f3c80', '#6f7fc4', '#a4aee6', '#cdd2fb']), ((46 * g(40, 30) + 50 * g(104, 30) + 30 * g(170, 26) + 44 * g(258, 26)), ['#4a5aa4', '#5f70b8', '#3d4a90', '#8391d2', '#bcc4f2', '#eceeff']))):
        n, f = bulto(w, h, 30, 5 + c_, 4), campo(w, h, 8, 8, 9 + c_, 3); M = (t.Y - (h - 8 - al) + (n - .6) * 44 + (f - .5) * 8 > 0) & (t.Y < h - 4) & (al > 5); M &= ~((t.Y > h - 26) & (racha(w, h, 3 + c_, 11) < (t.Y - h + 26) / 24)); d = hasta(M, -.4, -1, 24); p, z = eq(campo(w, h, 15, 12, 21 + c_, 3)), eq(campo(w, h, 5, 5, 22 + c_, 2)); fr = 8 * (.3 + 1.8 * (p * .7 + z * .3) ** 2)
        t.pon(M, R[0]); t.pon(M & (p > .62), R[1]); t.pon(M & (p < .25), R[2]); t.pon(M & (d < fr + 2) & (z > .3), R[3]); t.pon(M & (d < fr) & ~((z < .16) & (d > 3)), R[4]); t.pon(M & (d <= 1.01) & (z > .25), R[5])
    return t
@pieza
def avion(w=52, h=20):
    t = Tela(w, h); K, L, G = '#1a2150', '#dfe5ff', '#8b97d6'; t.pon(t.poli([(4, 12), (8, 8), (40, 7), (48, 10), (44, 13), (8, 14)]), L); t.pon(t.poli([(6, 12), (46, 11), (44, 13), (8, 14)]), G); t.pon(t.poli([(2, 2), (7, 2), (13, 9), (6, 9)]), '#ff7f70'); t.pon(t.poli([(20, 12), (29, 12), (17, 19), (13, 19)]), G); t.pon(t.poli([(22, 8), (29, 8), (21, 3), (18, 3)]), '#5b68b0'); [t.b(x, 9, 2, 1, '#ffd66f') for x in range(12, 40, 3)]; t.b(42, 8, 3, 1, K); return t
@pieza
def estacion(w=96, h=44):
    t = Tela(w, h); G, L, K = '#8b97c8', '#e8ecff', '#4a5590'; t.b(8, 20, 80, 2, G); t.b(8, 20, 80, 1, L)
    for x in (6, 22, 62, 78):
        for y in (2, 24): t.b(x, y, 12, 17, '#c76f40'); t.b(x + 1, y + 1, 10, 15, '#f3a14f'); [t.b(x + 1, y + j, 10, 1, '#8f4742') for j in range(3, 16, 3)]; t.b(x + 5, y, 1, 17, '#5c2b47'); t.trazos((t.X > x) & (t.X < x + 11) & (t.Y > y) & (t.Y < y + 16), 5, (2, 4), 0., ['#ffd07c', '#ffe9b0'], x + y)
    t.b(38, 16, 20, 10, L); t.b(38, 22, 20, 4, G); t.b(44, 8, 8, 27, L); t.b(49, 8, 3, 27, G); t.b(46, 5, 4, 3, K); t.b(45, 12, 2, 2, '#ffd66f'); t.b(45, 28, 2, 2, '#ffd66f'); t.b(40, 18, 2, 2, K); t.b(52, 18, 2, 2, K); return t
@pieza
def tierra(w=640, h=120):                                      # el limbo de la Tierra, enorme, con las luces de las ciudades
    t = Tela(w, h); cx, cy, R_ = 320, 760, 720; d = R_ - np.hypot(t.X - cx, t.Y - cy); n, m = eq(campo(w, h, 60, 16, 5, 4)), eq(campo(w, h, 16, 6, 6, 3)); ra = racha(w, h, 3, 8)
    for a, c in ((-15, '#141c56'), (-9, '#23389a'), (-5, '#3f74d8'), (-2.4, '#86c8ff'), (-.8, '#e6fbff')): t.pon((d > a + (ra - .5) * 3) & (d < 60), c)
    M = d > 0; t.pon(M, '#0c1a4c'); t.pon(M & (n > .42), '#122a63'); t.pon(M & (n > .66), '#1d4a78'); t.pon(M & (n > .82) & (m > .3), '#2f6f80'); t.pon(M & (m > .80), '#5f86c8'); t.pon(M & (m > .90), '#b8d2f8'); t.trazos(M & (d < 8), 260, (4, 14), (-.1, .1), ['#4f8fe0', '#8fd0ff', '#2c56b0'], 4); r = RNG(6)
    for _ in range(26):
        x, y = r.uniform(20, 620), r.uniform(20, 116)
        for _ in range(int(r.integers(4, 16))): X_, Y_ = x + r.normal(0, 5), y + r.normal(0, 2.4); 0 < X_ < w and 0 < Y_ < h and M[int(Y_), int(X_)] and t.px(X_, Y_, ['#ffd66f', '#ff9d4f', '#fff3b8'][int(r.integers(3))])
    return t
@pieza
def luna(w=120, h=120):
    t = Tela(w, h); M = disco(t, 60, 60, 56); n, m = eq(campo(w, h, 34, 30, 8, 4)), eq(campo(w, h, 7, 6, 9, 3)); lx = (t.X - 60) / 56 * .8 + (t.Y - 60) / 56 * .45; s = lx + (m - .5) * .34; t.pon(M, '#d8dcf6'); t.pon(M & (n > .60), '#aeb6e0'); t.pon(M & (n > .80), '#8f99cc'); t.pon(M & (m > .86) & (n < .6), '#f6f6ff'); r = RNG(5)
    for _ in range(34):
        a, q = r.random() * 6.283, 52 * r.random() ** .6; x, y, g = 60 + q * math.cos(a), 60 + q * math.sin(a), r.choice([1.6, 2.2, 3, 4.4, 6.4], p=[.35, .28, .2, .12, .05]); D = np.hypot((t.X - x) * (1 + .5 * abs(math.cos(a)) * q / 56), (t.Y - y) * (1 + .5 * abs(math.sin(a)) * q / 56)); t.pon(M & (D < g), '#9aa3d2'); t.pon(M & (D < g) & (D > g - 1.2) & (t.X + t.Y > x + y), '#ffffff'); t.pon(M & (D < g - .6) & (t.X + t.Y < x + y - g * .4), '#6f79b4')
    t.pon(M & (s > .30), '#7680bb'); t.pon(M & (s > .30) & (n > .66), '#626ca8'); t.pon(M & (s > .52), '#3f4886'); t.pon(M & (s > .72), '#262e66'); t.pon(M & (s > .90), '#171e4a'); t.filo(M, -1, -1, '#ffffff', .6, 4, 1, 8); return t
@pieza
def sol(w=190, h=190):
    t = Tela(w, h); c = 95; D = np.hypot(t.X - c, t.Y - c); A = np.arctan2(t.Y - c, t.X - c); n = campo(w, h, 9, 9, 3, 3); an = np.array([RNG(4).random(73)]).ravel(); k = np.interp((A + math.pi) / (2 * math.pi) * 72, np.arange(73), an); ra = racha(w, h, 8, 4)
    for e, col in ((40, '#5a2460'), (29, '#8f2f5e'), (19, '#cf4b50'), (9, '#ff8a4a')): t.pon((D < 50 + e * (.35 + 1.0 * k) + (n - .5) * 14 + (ra - .5) * 5), col)
    M = D < 50; p, m = eq(campo(w, h, 18, 15, 5, 3)), eq(campo(w, h, 6, 5, 6, 3)); t.pon(M, '#ffc24d'); t.pon(M & (p > .5), '#ffd86e'); t.pon(M & (p > .74), '#fff0a8'); t.pon(M & (m > .82), '#ff9f42'); t.pon(M & (m > .93), '#e8663c'); t.pon(M & (D > 43 + 6 * m), '#ff9a42'); t.trazos(M, 300, (2, 6), (-.5, .5), ['#ffe48c', '#fff3bc', '#ffb347'], 7)
    for a0, L in ((-.7, 26), (2.3, 22), (.9, 16)):             # protuberancias
        for u in np.linspace(0, math.pi, 60): r_ = 49 + L * math.sin(u) * .8; a = a0 + (u / math.pi - .5) * .5; [t.px(c + (r_ + g) * math.cos(a), c + (r_ + g) * math.sin(a), '#ff7a48' if g else '#ffd07c') for g in (0, 1)]
    return t
@pieza
def saturno(w=190, h=110):
    t = Tela(w, h); cx, cy = 95, 55; g = math.radians(-17); u, v = (t.X - cx) * math.cos(g) + (t.Y - cy) * math.sin(g), -(t.X - cx) * math.sin(g) + (t.Y - cy) * math.cos(g); D = np.hypot(u, v / .28); n = eq(campo(w, h, 24, 3, 4, 3)); ani = [(48, 56, '#8a5a6e'), (56, 66, '#e0a878'), (66, 71, '#f6d9a0'), (71, 74, '#5a3a66'), (74, 84, '#c98a72'), (84, 88, '#7a4f74')]
    def anillos(m): [t.pon(m & (D > a + (n - .5) * 1.4) & (D < b), c) for a, b, c in ani]
    anillos(v < 0); M = np.hypot(u, v / .93) < 34; ny = v / 32 + (n - .5) * .10; t.tonos(M, np.floor((ny + 1) * 5.5), ['#c98a5e', '#e6b070', '#f8d490', '#e6b070', '#ffe6ae', '#f8d490', '#d89a64', '#f0c07c', '#c98a5e', '#a86a58', '#8a5058', '#6a3c58']); s = u / 34 + (eq(campo(w, h, 5, 4, 6, 2)) - .5) * .3; t.pon(M & (s > .5), '#7a4660'); t.pon(M & (s > .78), '#3c2550'); t.pon(M & (np.abs(v - 5) < 2.2), '#8f5a5c'); anillos(v > 0); t.pon((v > 0) & (D > 48) & (D < 88) & (u > 24) & (u < 40) & (n > .3), '#3c2550') if False else None; t.filo(M, -1, -1, '#fff3cf', .5, 3); return t
@pieza
def proxima(w=110, h=110):
    t = Tela(w, h); c = 55; D = np.hypot(t.X - c, t.Y - c); A = np.arctan2(t.Y - c, t.X - c); k = np.interp((A + math.pi) / (2 * math.pi) * 40, np.arange(41), RNG(9).random(41)); n = campo(w, h, 7, 7, 3, 3); ra = racha(w, h, 5, 4)
    for e, col in ((30, '#3d1238'), (20, '#6b1c42'), (10, '#a82f44')): t.pon(D < 21 + e * (.3 + k) + (n - .5) * 9 + (ra - .5) * 4, col)
    M = D < 21; p = eq(campo(w, h, 9, 8, 4, 3)); t.pon(M, '#e84c3d'); t.pon(M & (p > .55), '#ff7a4d'); t.pon(M & (p > .82), '#ffb070'); t.pon(M & (p < .16), '#a82f3c'); t.filo(M, 1, 1, '#a82f3c', .8, 3, 2)
    for u in np.linspace(0, math.pi, 60): r_ = 20 + 17 * math.sin(u); a = -.9 + (u / math.pi - .5) * .7; [t.px(c + (r_ + g) * math.cos(a), c + (r_ + g) * math.sin(a), '#ff9a5e' if g else '#ffd9a0') for g in (0, 1)]
    return t
def nebu(t, m, R, ra): q = np.digitize(m + (ra - .5) * .12 * (m < .5), np.linspace(.26, .92, len(R))); t.tonos(q > 0, q - 1, R)
@pieza
def orion(w=330, h=230):
    t = Tela(w, h); X, Y = (t.X - 165) / 150, (t.Y - 115) / 100; n1, n2, n3 = eq(campo(w, h, 60, 50, 3, 4)), eq(campo(w, h, 20, 18, 4, 3)), eq(campo(w, h, 6, 5, 5, 2)); r = np.hypot(X + (n1 - .5) * .9, Y + (n2 - .5) * .7); ra = racha(w, h, 7, 4); m = 1.12 - r * 1.05 + (n2 - .5) * .34 + (n3 - .5) * .14; nebu(t, m, ['#1c1546', '#2f1f62', '#4c2a78', '#743684', '#a84488', '#dc5c84', '#ff8a84', '#ffc0a0', '#ffeccf'], ra)
    z = np.hypot(X - .35 + (n1 - .5) * .6, Y + .3 + (n2 - .5) * .5); b = .9 - z * 1.6 + (n3 - .5) * .2; q = np.digitize(b, [.35, .5, .66, .8]); t.tonos((q > 0) & t.solido(), q - 1, ['#3c3a9c', '#5468cc', '#86a8f2', '#cfe4ff']); os = (np.abs(Y - .25 * np.sin(X * 3) + .15 + (n2 - .5) * .5) < .10 * n1 + .02) & (X < .3) & (m > .3); t.pon(os, '#2a1850'); t.pon(os & (n3 > .6), '#4a2466'); s = RNG(3)
    for _ in range(130): x, y = s.normal(165, 74), s.normal(115, 50); t.px(x, y, ['#ffffff', '#cfe4ff', '#ffe0c0', '#ffb0c0'][int(s.integers(4))])
    for x, y in ((150, 104), (157, 99), (163, 107), (155, 111)): [t.px(x + a * k, y + b_ * k, '#ffffff' if k < 3 else '#bcd4ff') for k in range(5) for a, b_ in ((1, 0), (-1, 0), (0, 1), (0, -1))]
    return t
@pieza
def centro(w=300, h=190):                                      # el agujero negro del centro de la galaxia, con el disco curvado por la gravedad
    t = Tela(w, h); cx, cy = 150, 95; x, y = t.X - cx, t.Y - cy; n1, n2 = eq(campo(w, h, 26, 5, 3, 3)), eq(campo(w, h, 9, 3, 4, 2)); ra = racha(w, h, 6, 6); RA = ['#3a1440', '#6b1f48', '#a83248', '#e0603c', '#ff9d42', '#ffd06a', '#fff2c0']
    D = np.hypot(x, y / .20); e = np.interp(D, [26, 34, 60, 100, 146], [1, .95, .7, .38, .0]) * (1 + (n1 - .5) * .9 + (n2 - .5) * .4 - .2 * np.clip(x / 120, -1, 1)); q = np.digitize(e, np.linspace(.12, .98, 7)); a = (D > 27) & (D < 148); H_ = np.hypot(x, y); arc = np.interp(np.abs(H_ - 37), [0, 5, 11, 17], [1., .75, .35, 0]) + (n2 - .5) * .3 - .2 * np.clip(x / 60, -1, 1); q2 = np.digitize(arc, np.linspace(.18, .95, 7)); t.tonos(a & (q > 0) & (y < 0), q - 1, RA); t.tonos((q2 > 0) & (H_ > 28), q2 - 1, RA); t.pon(H_ < 28.5, '#05030c'); t.pon((H_ < 28.5) & (H_ > 26.6), '#ffe6a0'); t.pon((H_ < 26.6) & (H_ > 25.8) & (n2 > .4), '#a83248'); f = np.interp(np.abs(y - 3 - 0 * x), [0, 3, 7, 11], [1.02, .86, .5, 0]) * np.interp(np.abs(x), [0, 60, 146], [1, .85, .0]); f = f * (1 + (n1 - .5) * .9 - .2 * np.clip(x / 120, -1, 1)); q3 = np.digitize(f, np.linspace(.16, .95, 7)); t.tonos((q3 > 0) & (np.abs(x) < 148), q3 - 1, RA); s = RNG(5)
    for _ in range(120): X_, Y_ = s.uniform(0, w), s.uniform(0, h); t.a[int(Y_), int(X_), 3] == 0 and t.px(X_, Y_, ['#ffd9a8', '#ffffff', '#ff9d6a', '#8a7ad0'][int(s.integers(4))])
    return t
@pieza
def andromeda(w=380, h=220):
    t = Tela(w, h); g = math.radians(-27); x, y = t.X - 190, t.Y - 110; u, v = x * math.cos(g) + y * math.sin(g), (-x * math.sin(g) + y * math.cos(g)) / .30; r = np.hypot(u, v) / 165; A = np.arctan2(v, u); n1, n2, n3 = eq(campo(w, h, 30, 26, 3, 3)), eq(campo(w, h, 9, 8, 4, 3)), eq(campo(w, h, 4, 3, 5, 2)); ra = racha(w, h, 7, 4); f = 2 * (A - 3.0 * np.log(r + .05)) + 2 * (n1 - .5); br = (.5 + .5 * np.cos(f)); m = np.exp(-r * 1.7) * .9 + br * .36 * np.exp(-r * .9) * (r < 1.1) + (n2 - .5) * .22 + (n3 - .5) * .16 - np.clip(r - .85, 0, 1) * 1.4; nebu(t, m, ['#141a50', '#22307a', '#3b4a9e', '#6370c6', '#959fe8', '#cdd0fb', '#fff0dc', '#ffe0a0', '#ffffff'], ra)
    t.pon((br < .22) & (r > .16) & (r < .9) & (n2 > .35) & t.solido(), '#2a1f58'); t.pon((br < .12) & (r > .16) & (r < .8) & (n2 > .5) & t.solido(), '#4a2a5c'); k = (br > .8) & (r > .2) & (r < .95) & (n3 > .86); t.pon(k, '#ff9ab8'); t.pon((br > .7) & (r > .2) & (n3 < .08) & t.solido(), '#dff0ff'); s = RNG(8)
    for x_, y_, a in ((300, 160, 9), (110, 52, 6)): D = np.hypot((t.X - x_), (t.Y - y_) * 1.4) + (n3 - .5) * 3; t.pon(D < a, '#6370c6'); t.pon(D < a * .6, '#cdd0fb'); t.pon(D < a * .3, '#ffffff')
    for _ in range(150): X_, Y_ = s.uniform(0, w), s.uniform(0, h); t.px(X_, Y_, ['#ffffff', '#a9b8f4', '#ffd9a8', '#7384d2'][int(s.integers(4))])
    return t
@pieza
def borde(w=640, h=300):                                       # la red cósmica y, al fondo, la luz más antigua
    t = Tela(w, h); n = eq(campo(w, h, 26, 15, 3, 3)); m = eq(campo(w, h, 8, 5, 4, 2)); f = np.clip((150 - t.Y) / 110, 0, 1); ra = racha(w, h, 5, 8); q = np.floor((n * .75 + m * .25) * 7.99); M = ra < f * 1.15; t.tonos(M, q, ['#16307e', '#2358a8', '#2f8fb0', '#6fc09a', '#f0d070', '#f49a4e', '#d8543f', '#8f2a4a']); r = RNG(7); P_ = np.stack([r.uniform(-20, w + 20, 90), r.uniform(110, h + 10, 90)], 1)
    for i, p in enumerate(P_):
        for j in np.argsort(((P_ - p) ** 2).sum(1))[1:4]:
            a, L = P_[j], np.hypot(*(P_[j] - p)); c = r.normal(0, L * .13, 2); N = int(L * 1.3)
            for u in np.linspace(0, 1, N): x, y = p + (a - p) * u + 4 * u * (1 - u) * c + r.normal(0, .8, 2); 0 <= x < w and 0 <= y < h and r.random() < .75 and t.px(x, y, ['#4a3a9a', '#6b4cb4', '#9a6acc', '#d29ae0'][int(r.integers(4))])
    for x, y in P_:
        for _ in range(int(r.integers(4, 13))): t.px(x + r.normal(0, 2.2), y + r.normal(0, 1.8), ['#ffd9f0', '#ffffff', '#ffb0d8', '#d29ae0'][int(r.integers(4))])
    return t
@pieza
def cometa(w=150, h=64):
    t = Tela(w, h); r = RNG(3); cx, cy = 20, 50
    for c, an, L, g in (('#26408f', .05, 128, 9), ('#3f68c8', .04, 104, 6), ('#79a8f0', .03, 78, 3.6), ('#c8e6ff', .02, 48, 2)):
        for _ in range(int(L * g * 1.1)): u = r.random() ** .75; a = -.34 + r.normal(0, an) - u * .06; x, y = cx + L * u * math.cos(a), cy + L * u * math.sin(a) + r.normal(0, g * (.25 + .75 * u) * .5); [t.px(x + j, y - j * .3, c) for j in range(int(r.integers(2, 6)))]
    D = np.hypot(t.X - cx, t.Y - cy); t.pon(D < 6.4, '#79a8f0'); t.pon(D < 4.6, '#c8e6ff'); t.pon(D < 3, '#ffffff'); return t
if __name__ == '__main__':                                    # python3 cosmos.py carpeta/ pieza…
    d = sys.argv[1]
    for q in (sys.argv[2:] or P): P[q]().guarda(d + q + '.png')
