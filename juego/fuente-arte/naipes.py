# Siete cartas pintadas, 56 × 80: cada asignatura es un cuadrito con su física dentro.
import sys; from pincel import *
W, H = 56, 80; P = {}
def carta(f): P[f.__name__] = f; return f
def lienzo(R, sem, tope=1., lon=6, amp=.9, foco=None):        # cielo a pinceladas en la gama de la baraja, más claro hacia abajo o hacia un foco
    t = Tela(W, H); n = campo(W, H, 40, 8, sem, 3); u = t.Y / (H * tope) if foco is None else 1 - np.hypot(t.X - foco[0], (t.Y - foco[1]) * foco[3]) / foco[2]; t.tonos(np.ones((H, W), bool), np.floor(np.clip(u, 0, 1) * (len(R) - 1) + (n - .5) * 1.6 + (racha(W, H, sem + 1, lon) - .5) * amp), R); return t
def linea(t, P_, c, gr=1, cerr=False, m=None):
    P_ = list(P_) + ([P_[0]] if cerr else [])
    for (a, b), (e, f) in zip(P_, P_[1:]):
        n = max(1, int(max(abs(e - a), abs(f - b)) + 1))
        for i in range(n + 1): x, y = a + (e - a) * i / n, b + (f - b) * i / n; [(m is None or (0 <= int(x) < W and 0 <= int(y + g) < H and m[int(y + g), int(x)])) and t.px(x, y + g, c) for g in range(gr)]
def estrellas(t, n, sem, y1=H, C=('#ffffff', '#cfe0ff', '#ffe6b0')): r = RNG(sem); [t.px(r.integers(W), r.integers(y1), C[int(r.integers(len(C)))]) for _ in range(n)]
def destello(t, x, y, c, l=2): [t.px(x + a * k, y + b * k, c if k else '#ffffff') for k in range(l + 1) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))]
def monte(t, base, amp, esc, sem, c, filo=None, k=.6):
    n = campo(W, 1, esc, 1, sem, 3)[0]; y = base - (n - .5) * 2 * amp; M = t.Y > y[None]; t.pon(M, c); filo and t.filo(M, 0, -1, filo, k, sem, 1, 6); return M, y
@carta
def mecanica():                                                # una órbita que no se cierra, sobre un observatorio
    t = lienzo(['#0a1140', '#0f1a58', '#152670', '#1f3a94', '#2f56b8', '#4a7bd6'], 3); estrellas(t, 40, 5, 58); cx, cy = 28, 32; Q = []
    for a in np.linspace(0, 2 * math.pi * 7, 900): R_ = 23 * .46 / (1 + .56 * math.cos(a * 8 / 7)) ; Q.append((cx + R_ * math.cos(a), cy + R_ * math.sin(a)))
    r = RNG(2)
    for i, (x, y) in enumerate(Q): u = np.hypot(x - cx, y - cy) / 25; t.px(x, y, '#fff0c0' if u < .42 else '#ffd98a' if r.random() < .75 else '#f0a868')
    D = np.hypot(t.X - cx, t.Y - cy); t.pon(D < 4.4, '#ff9a5c'); t.pon(D < 3.4, '#ffd98a'); t.pon(D < 2, '#ffffff'); [t.px(cx + a, cy + b, '#ff9a5c') for a, b in ((-6, 0), (5, 0), (0, -6), (0, 5))]; x, y = Q[70]; D = np.hypot(t.X - x, t.Y - y); t.pon(D < 3.3, '#0f1a58'); t.pon(D < 2.5, '#ff7f70'); t.px(x - 1, y - 1, '#ffd0b8')
    monte(t, 68, 4, 18, 8, '#16246a', '#5f86e0'); M, y_ = monte(t, 73, 3, 12, 4, '#0b1038', '#2f4fae'); b = Tela(W, H); b.pon((np.hypot(b.X - 40, b.Y - 66) < 6) & (b.Y < 66), '#0b1038'); b.b(34, 66, 12, 9, '#0b1038'); t.pega(b); [t.px(40 + 5.6 * math.cos(a), 66 - 5.6 * math.sin(a), '#8fb0ff') for a in np.linspace(.3, 1.5, 10)]; t.b(38, 60, 2, 5, '#ffd98a'); t.b(42, 69, 2, 2, '#ffd66f'); return t
@carta
def ecuaciones_diferenciales():                                # el retrato de fases del péndulo hecho cielo: cada trazo sigue el flujo
    ax, ay, cx, cy = 1.35 * math.pi / 28, 2.0 / 14.5, 28, 27; R = ['#fff6d0', '#ffd98a', '#ffa87e', '#f0788c', '#c9559c', '#9a439c', '#74348e', '#54267a', '#3b1a60', '#281048']; t = Tela(W, H, R[8]); r = RNG(6); E = lambda x, y: ((y - cy) * ay) ** 2 / 2 - math.cos((x - cx) * ax)
    def tono(e): return float(np.interp(e, [-1, -.7, -.35, .05, .5, 1.02, 1.8, 3, 4.6, 7], range(10)))
    for y in range(62):
        for x in range(W): t.px(x, y, R[int(np.clip(tono(E(x, y)) + .5, 0, 9))])
    for _ in range(620):
        x, y = r.uniform(0, W), r.uniform(0, 62); c = R[int(np.clip(tono(E(x, y)) + r.choice([-1.1, -.6, .3, .9, 1.5]) + .5, 0, 9))]
        for _ in range(int(r.integers(6, 20))): q, p = (x - cx) * ax, -(y - cy) * ay; dx, dy = p / ax, math.sin(q) / ay; n = math.hypot(dx, dy) + 1e-6; x += dx / n * .7; y += dy / n * .7; y < 62 and t.px(x, y, c)
    for s in (-1, 1):
        for i in range(0, 560): x = i / 10; q = (x - cx) * ax; t.px(x, cy + s * math.sqrt(2 * (1 + math.cos(q))) / ay, '#fff6d0' if (i // 10) % 7 < 5 else '#ffd98a')
    destello(t, cx, cy, '#ffffff', 2); estrellas(t, 12, 9, 8, ('#ffffff', '#ffe0f0')); monte(t, 60, 3, 13, 5, '#34195a', '#f0788c'); A = t.Y > 64; t.pon(A, '#3a1c66'); t.trazos(A, 74, (3, 11), 0., ['#f0788c', '#ffa87e', '#74348e', '#281048', '#281048', '#9a439c'], 9); [t.b(28 - w / 2 + r.uniform(-1, 1), y, w, 1, '#ffd98a' if y % 2 else '#ffa87e') for y, w in zip(range(65, 76, 2), (10, 8, 9, 6, 7, 4))]; monte(t, 77, 2, 9, 11, '#160a30', '#54267a'); return t
@carta
def electromagnetismo():                                       # tormenta: el rayo busca la punta
    t = lienzo(['#052c33', '#083f46', '#0c555b', '#137075', '#2a9490', '#6cc4ae'], 5, 1.0); n = bulto(W, H, 19, 14, 3); r = RNG(12); f = eq(campo(W, H, 8, 5, 6, 3))
    for y0, a, R in ((24, 26, ['#0d4a52', '#12616a', '#0a3a42', '#3f9f9c', '#a8ecd8']), (13, 24, ['#07303a', '#0b404a', '#052630', '#1f7078', '#5cbcb0'])):
        M = t.Y < y0 + (n - .55) * a + 3 * np.sin(t.X * .23 + y0); d = hasta(M, .15, 1, 12); t.pon(M, R[0]); t.pon(M & (f > .62), R[1]); t.pon(M & (f < .2), R[2]); t.pon(M & (d < 1.5 + 5 * f ** 2), R[3]); t.pon(M & (d <= 1.01) & (f > .25), R[4])
    monte(t, 65, 5, 22, 5, '#0a4850', '#4fb8ac'); monte(t, 72, 3, 14, 7, '#031a20', '#1f8080'); tx, ty = 34, 47; b = Tela(W, H); b.b(tx - 3, ty + 9, 7, 24, '#031a20'); b.pon(b.poli([(tx - 4, ty + 9), (tx + .5, ty), (tx + 5, ty + 9)]), '#031a20'); b.b(tx, ty - 4, 1, 5, '#031a20'); t.pega(b); [t.px(tx + 4, ty + 10 + i, '#6cc4ae') for i in range(14)]; [t.px(tx + 1 + i * .45, ty + 1 + i, '#6cc4ae') for i in range(8)]; t.b(tx - 1, ty + 13, 3, 4, '#ffd66f'); t.b(tx - 1, ty + 21, 1, 2, '#ffd66f')
    def rama(Q, c, halo=None, g=1):
        halo and [linea(t, [(a + d, b_) for a, b_ in Q], halo) for d in (-1, g)]
        for d in range(g): linea(t, [(a + d, b_) for a, b_ in Q], c)
    rama([(26, 24), (22, 28), (24, 31), (17, 36), (18, 39), (12, 44)], '#9fe8d4'); rama([(29, 32), (35, 34), (37, 38), (43, 40), (45, 45)], '#9fe8d4'); rama([(17, 36), (13, 36), (9, 39)], '#5cbcb0'); rama([(43, 40), (48, 39)], '#5cbcb0'); rama([(23, 12), (20, 16), (27, 20), (24, 25), (31, 29), (28, 34), (35, 37), (tx, ty - 5)], '#ffffff', '#ffe08a', 2); destello(t, tx, ty - 5, '#ffe08a', 4)
    for _ in range(15): x, y = r.integers(W), r.integers(48, 72); [t.px(x - j * .4, y + j, '#3a9a98') for j in range(3)]
    return t
@carta
def laboratorio():                                             # dos ranas croan en la charca y sus ondas se cruzan
    t = lienzo(['#3a1430', '#6a2436', '#a03c34', '#d0603a', '#f08a48', '#ffb868', '#ffe0a0'], 4, .34); D = np.hypot(t.X - 28, t.Y - 20); t.pon(D < 7.2, '#fff4cc'); t.pon((D < 7.2) & (t.Y > 18) & (racha(W, H, 3, 6) > .72), '#ffb868'); monte(t, 26, 3, 14, 6, '#5a1f38', '#ffb868'); A = t.Y > 28; u = (t.Y - 28) / 52; t.tonos(A, np.floor(u * 3.6 + (campo(W, H, 18, 3, 7, 3) - .5) * 1.8 + (racha(W, H, 5, 7) - .5) * .8), ['#c8583a', '#a04038', '#742c3c', '#4c1c38', '#34122e']); t.trazos(A & (np.abs(t.X - 28) < 4 + 7 * u), 46, (2, 8), 0., ['#ffd98a', '#fff4cc', '#ffa85c'], 8); r = RNG(3); S = ((12, 51), (44, 51)); N = np.zeros((H, W), int)
    for x, y in S:
        for k, R_ in enumerate((7, 12.5, 18, 23.5, 29, 34.5)):
            for a in np.arange(0, 6.283, .5 / R_): X, Y = x + R_ * math.cos(a), y + R_ * .42 * math.sin(a); X, Y = int(math.floor(X)), int(math.floor(Y)); 0 <= X < W and 29 < Y < H and N.__setitem__((Y, X), N[Y, X] | (1 if x < 28 else 2)); 0 <= X < W and 29 < Y < H and (r.random() < .93 - .1 * k) and t.px(X, Y, ['#ffe6a8', '#ffc478', '#f89858', '#e07848', '#c86444', '#a84c40'][k])
    [t.b(x, y, 2, 1, '#fff8dc') for y, x in zip(*np.nonzero(N == 3))]
    for x, y in S: [t.b(x + a - 1, y + b, w, h, c) for a, b, w, h, c in ((-4, 2, 11, 2, '#22102a'), (-3, -2, 9, 4, '#3f8a50'), (-2, -4, 7, 3, '#3f8a50'), (-2, -6, 3, 3, '#7cc865'), (2, -6, 3, 3, '#7cc865'), (-3, 1, 9, 1, '#25583c'), (-1, 0, 5, 1, '#f0dc9a'))]; t.px(x - 2, y - 5, '#160a18'); t.px(x + 2, y - 5, '#160a18')
    for i in range(22):
        x = r.choice([r.uniform(-1, 8), r.uniform(48, 57)]); l = int(r.integers(8, 27)); c = r.uniform(-.01, .01); k = ['#1c0a1c', '#2e1226', '#4a1f30'][int(r.integers(3))]; [t.px(x + c * j * j, 79 - j, k) for j in range(l)]; r.random() < .5 and [t.px(x + c * l * l + b, 79 - l - j, '#8a3c2c') for j in range(4) for b in (0, 1)]
    return t
@carta
def termodinamica():                                           # la hoguera: calor, trabajo y chispas que no vuelven
    t = lienzo(['#6a1c30', '#54162c', '#3c1024', '#280b1e', '#1a0818'], 6, 1., 6, .9, (28, 60, 58, 1.0)); t.a[:] = lienzo(['#1a0818', '#260a1e', '#3a0f26', '#58172e', '#7e2234', '#a8343a'], 6, 1., 6, .9, (28, 62, 56, .95)).a; estrellas(t, 30, 6, 40, ('#ffd9c0', '#ff9a80', '#ffffff')); r = RNG(4)
    for x, a, c, f in ((2, 66, '#12060f', '#c0482c'), (54, 70, '#12060f', '#c0482c'), (14, 42, '#240c1e', '#7e2234'), (44, 46, '#240c1e', '#7e2234')):
        for y in range(74 - a, 73):
            u = (y - 74 + a) / a; w_ = u * a * .17 * (.55 + .45 * (((y * 7 + int(x)) % 6) / 5)) + .5; t.b(x - w_, y, 2 * w_ + 1, 1, c); y > 34 and r.random() < .5 and t.px(x + (w_ if x < 28 else -w_), y, f)
    t.pon(t.Y > 69 + 2 * campo(W, 1, 9, 1, 3, 2)[0][None], '#12060f'); q = t.Y > 69; D = np.hypot((t.X - 28) / 1.3, (t.Y - 72) * 1.7); ra = racha(W, H, 7, 5); t.pon(q & (D < 21) & (ra < .8), '#4a1420'); t.pon(q & (D < 15) & (ra < .75), '#8a2428'); t.pon(q & (D < 10) & (ra < .7), '#d0502c'); n = campo(W, H, 5, 7, 8, 3)
    for e, a, c in ((13, 40, '#8f1f30'), (11, 35, '#cc3a2c'), (8.6, 28, '#ff7434'), (6.2, 20, '#ffb040'), (3.8, 12, '#ffe080'), (2.2, 6, '#fffbe0')):
        y = 71 - t.Y; u = np.clip(y / a, 0, 1); an = e * np.sin(math.pi * np.clip(u, 0, 1) ** .55) ** .8 * (1.08 - .3 * u); x = 28 + 3.4 * np.sin(u * 5.2 + .6) * u; t.pon((np.abs(t.X - x + (n - .5) * 9 * u) < an) & (y > 0) & (y < a), c)
    for x, y, a, c in ((23, 38, 6, '#ff7434'), (33, 31, 5, '#cc3a2c'), (26, 28, 3, '#ff7434')): [t.b(x - (1 if j < a * .6 else 0), y - j, 2 if j < a * .6 else 1, 1, c) for j in range(a)]
    linea(t, [(15, 73), (39, 68)], '#2a0f14', 3); linea(t, [(17, 68), (41, 73)], '#3a1418', 3); linea(t, [(16, 72), (38, 67)], '#ff9a48'); linea(t, [(19, 68), (40, 73)], '#d0502c'); [t.px(28 + r.normal(0, 2 + (66 - y) * .2), y, ['#ffc850', '#ff8a3c', '#ff6a3c', '#fff3c0'][int(r.integers(4))]) for y in r.uniform(6, 44, 52)]
    for a, b, w, h, c in ((4, 71, 11, 3, '#1c4030'), (5, 67, 9, 5, '#25583c'), (6, 64, 9, 4, '#2f7046'), (6, 62, 3, 3, '#3f8a50'), (11, 62, 3, 3, '#3f8a50'), (12, 67, 2, 4, '#f0dc9a')): t.b(a, b, w, h, c)
    [t.px(x, y, '#a4e07a') for x, y in ((14, 64), (14, 65), (13, 62), (13, 61), (8, 61), (14, 71), (14, 72))]; t.px(12, 63, '#12060f'); t.px(7, 63, '#12060f'); t.b(9, 66, 5, 1, '#12060f'); return t
@carta
def electronica():                                             # ciudad de noche: las calles son pistas de cobre
    t = Tela(W, H, '#0a2e22'); f = eq(campo(W, H, 14, 9, 3, 3)); t.pon(f > .55, '#0d3a2a'); t.pon(f > .82, '#124a35'); t.pon(f < .15, '#07231a'); t.trazos(np.ones((H, W), bool), 60, (3, 8), 0., ['#0d3a2a', '#07231a', '#124a35'], 4); r = RNG(11); Cx, Cy = 28, 40; oc = np.zeros((H, W), bool); oc[26:55, 14:43] = True
    for s in (0, 1, 2, 3):
        for i in range(6):
            v = s in (0, 2); o = -10 + i * 4; x, y = (Cx + o, 27 if s == 0 else 53) if v else (15 if s == 3 else 41, Cy + o); dx, dy = [(0, -1), (1, 0), (0, 1), (-1, 0)][s]; Q = [(x, y)]; L = int(r.integers(4, 12)) + abs(o) // 2; x += dx * L; y += dy * L; Q.append((x, y)); k = 1 if o > 0 else -1; D_ = int(r.integers(3, 8)); x += (k if v else dx) * D_; y += (dy if v else k) * D_; Q.append((x, y)); L = int(r.integers(4, 26)); x += dx * L; y += dy * L; Q.append((x, y)); linea(t, [(a, b + 1) for a, b in Q], '#04180f'); linea(t, Q, ['#c98a3c', '#e8b058', '#8fd070'][int(r.integers(3))])
            for q in np.linspace(0, 1, 3): r.random() < .6 and t.px(Q[0][0] + (Q[1][0] - Q[0][0]) * q, Q[0][1] + (Q[1][1] - Q[0][1]) * q, '#fff6c8')
            if 1 < x < W - 2 and 1 < y < H - 2: t.b(x - 1, y - 1, 3, 3, '#e8b058'); t.px(x, y, '#fff6c8')
    for i in range(6): o = -10 + i * 4; [t.b(a, b, 2, 2, '#ffe0a0') or t.px(a + 1, b + 1, '#c98a3c') for a, b in ((Cx + o, 25), (Cx + o, 53), (13, Cy + o), (41, Cy + o))]
    t.b(15, 27, 26, 26, '#050f16'); t.b(16, 28, 24, 24, '#132836'); t.pon((t.X > 16) & (t.X < 40) & (t.Y > 28) & (t.Y < 52) & (f > .6), '#1a3848'); [t.px(16 + i, 28, '#4f88a0') for i in range(24) if r.random() < .8]; [t.px(16, 28 + i, '#4f88a0') for i in range(24) if r.random() < .6]; t.px(18, 30, '#8fe0f0'); Q = [(18, 40), (22, 40), (23, 34), (26, 46), (29, 33), (32, 46), (34, 40), (38, 40)]; linea(t, [(a, b + 1) for a, b in Q], '#0a5a4a'); linea(t, Q, '#8fffb8'); return t
@carta
def ecuaciones():                                              # constelaciones con forma de símbolo
    t = lienzo(['#0c0e24', '#12152f', '#1b1e40', '#2a2a54', '#403868', '#6a4a7a'], 8, 1.05); estrellas(t, 90, 7, 66, ('#8a90c8', '#c8ccf0', '#ffffff', '#ffe0b0')); O = '#ffd98a'; L_ = '#8a86c0'; r = RNG(3)
    def fig(Q, cerr=False): linea(t, Q, L_, 1, cerr); [destello(t, x, y, O, 1) for x, y in Q]
    fig([(8, 9), (24, 8), (16, 23)], True); fig([(48, 8), (43, 6), (40, 11), (39, 20), (38, 29), (35, 33), (31, 31)]); fig([(23, 32), (8, 32), (17, 41), (8, 51), (24, 51)]); fig([(36, 42), (49, 41)]); fig([(40, 42), (38, 56)]); fig([(46, 42), (46, 54), (49, 56)])
    monte(t, 70, 4, 16, 6, '#241f4a', '#8a78b8'); monte(t, 75, 2, 10, 9, '#0c0a20', '#4a3f78'); b = Tela(W, H); b.pon(b.poli([(19, 66), (31, 59), (33, 62), (21, 69)]), '#0c0a20'); linea(b, [(25, 66), (20, 76)], '#0c0a20'); linea(b, [(25, 66), (30, 76)], '#0c0a20'); linea(b, [(25, 66), (25, 77)], '#0c0a20'); t.pega(b); linea(t, [(20, 65), (30, 59)], '#b8a0e0'); b = Tela(W, H); b.b(14, 68, 3, 6, '#0c0a20'); b.b(14, 65, 3, 3, '#0c0a20'); t.pega(b); t.px(17, 65, '#b8a0e0'); t.px(17, 69, '#b8a0e0'); return t
def marco(t, tono, claro):                                      # canto de cartulina con las esquinas mordidas
    o = Tela(W + 6, H + 6); o.b(0, 0, W + 6, H + 6, '#1a1030'); o.b(1, 1, W + 4, H + 4, '#fff1d0'); o.b(1, H + 3, W + 4, 2, '#e0b890'); o.b(W + 4, 1, 1, H + 4, '#e0b890'); o.b(2, 2, W + 2, H + 2, tono); o.pega(t, 3, 3)
    for x in (0, W + 5):
        for y in (0, H + 5): o.a[y, x] = 0
    for x in (0, 1):
        for a, b in ((x, 0), (0, x)): [o.a.__setitem__((yy, xx), (0, 0, 0, 0)) for xx, yy in ((a, b), (W + 5 - a, b), (a, H + 5 - b), (W + 5 - a, H + 5 - b))]
    for x, y in ((3, 3), (W + 2, 3), (3, H + 2), (W + 2, H + 2)): o.px(x, y, tono)
    for x, y in ((1, 1), (W + 4, 1), (1, H + 4), (W + 4, H + 4)): o.px(x, y, '#1a1030')
    return o
TONOS = dict(mecanica='#1f3a94', ecuaciones_diferenciales='#6a2f84', electromagnetismo='#0f6268', laboratorio='#a03c34', termodinamica='#821f32', electronica='#124a35', ecuaciones='#403868')
hechas = lambda: {n.replace('_', '-'): marco(f(), TONOS[n], None) for n, f in P.items()}
if __name__ == '__main__':
    if sys.argv[1].endswith('/'): [c.guarda(sys.argv[1] + n + '.png') for n, c in hechas().items()]
    else:
        L = list(hechas().values()); M = Tela(66 * 4 + 4, 92 * 2, '#141230'); [M.pega(c, 4 + 66 * (i % 4), 4 + 90 * (i // 4)) for i, c in enumerate(L)]; i = M.img().convert('RGB'); i.resize((i.width * 6, i.height * 6), 0).save(sys.argv[1])
