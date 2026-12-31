# Quince cartas pintadas, 56 × 80: cada baraja es un cuadrito con lo suyo dentro. Con --nuevas=a,b solo guarda esas.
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
# ---- las de primero
@carta
def numeros():                                                 # un claustro que mengua arco a arco y nunca llega a la luz
    vx, vy = 28, 37; r = RNG(8); t = lienzo(['#d8903c', '#f4c05c', '#ffe08c', '#fff6cc'], 6, 1., 5, .9, (vx, vy, 13, 1.)); O = ['#22121c', '#3c2020', '#603420', '#8c5226', '#b87830', '#dca444']; C = ['#3a2020', '#5a3020', '#84501f', '#b0722c', '#d8993c', '#f0c060']; L = ['#a8662c', '#d08a38', '#eeae4c', '#ffcc70', '#ffe49c', '#fff6cc']
    for k in range(5, -1, -1):
        e = .66 ** k; A = 23. * e; B = 16. * e; c = vy - 6 * e; y0 = vy + 40 * e; hueco = np.where(t.Y < c, np.hypot((t.X - vx) / A, (t.Y - c) / (A * 1.12)) < 1, np.abs(t.X - vx) < A) & (t.Y < y0); fuera = (np.abs(t.X - vx) < A / .66 + 1.5) & (t.Y > c - A * 1.12 / .66 - 3) & (t.Y < y0) if k else np.ones((H, W), bool); M = fuera & ~hueco
        ra = racha(W, H, 20 + k, 3); t.pon(M, O[k]); t.pon(M & (ra > .74), C[k]); an = M & (corre(hueco, 1, 0) | corre(hueco, -1, 0) | corre(hueco, 0, -1) | corre(hueco, 0, 1)); t.pon(an, L[k])
        if k < 3:
            for a in np.linspace(.12, 3.02, 11 if k < 2 else 7): linea(t, [(vx + math.cos(a) * (A + 1), c - math.sin(a) * (A * 1.12 + 1)), (vx + math.cos(a) * (A + 5 * e), c - math.sin(a) * (A * 1.12 + 5 * e))], '#1a0e18' if not k else O[k - 1])
            for s in (-1, 1): t.b(vx + s * (A + 2.6 * e) - 3.4 * e, c, 6.8 * e, max(1, 2.4 * e), L[k]); t.b(vx + s * (A + 2.6 * e) - 3.4 * e, y0 - 4 * e, 6.8 * e, max(1, 2 * e), L[k]); [t.px(vx + s * (A + 2 * e), y, C[k] if y % 3 else L[k]) for y in range(int(c + 3), int(y0 - 4 * e))]
    u = np.clip((t.Y - vy - 3) / 37, 0, 1); S = (t.Y > vy + 40 * .66 ** 5) & (np.abs(t.X - vx) < 23 * (t.Y - vy) / 40 + .4); t.tonos(S, np.floor((1 - u) * 4.4 + (racha(W, H, 9, 5) - .5) * 1.6), ['#4a2a20', '#84501f', '#c8843a', '#f4c05c', '#fff0b0']); [t.b(vx - 23 * .66 ** k, vy + 40 * .66 ** k, 46 * .66 ** k, 1, '#5a3020' if k < 2 else '#a8662c') for k in range(1, 4)]
    D = np.hypot(t.X - vx, t.Y - vy); t.pon(D < 2.5, '#ffffff'); destello(t, vx, vy, '#ffffff', 4); [t.px(vx + r.normal(0, 6), vy + r.normal(0, 9), '#ffffff') for _ in range(14)]
    for a, b, w, h, c in ((20, 73, 17, 2, '#22121c'), (22, 68, 12, 5, '#2f7046'), (21, 70, 2, 3, '#25583c'), (33, 70, 2, 3, '#25583c'), (23, 65, 4, 4, '#3f8a50'), (29, 65, 4, 4, '#3f8a50'), (25, 67, 6, 5, '#25583c')): t.b(a, b, w, h, c)
    [t.px(x, y, '#d8f49a') for x, y in ((23, 64), (24, 64), (25, 64), (30, 64), (31, 64), (32, 64), (22, 67), (33, 67), (26, 66), (27, 66), (28, 66))]; return t
@carta
def calculo():                                                 # la ciudad de Riemann: cada torre sube hasta la curva
    t = lienzo(['#0a2c58', '#0f4078', '#17609c', '#2888bc', '#58b4d4', '#a8e0e4'], 9, .92); estrellas(t, 26, 4, 24); f = lambda x: 45 - 17 * math.exp(-((x - 17) / 9.5) ** 2) - 25 * math.exp(-((x - 43) / 8.5) ** 2) + 5 * math.sin(x / 9); r = RNG(5)
    n = bulto(W, H, 17, 6, 3); M = (np.abs(t.Y - 50) < 6 + 9 * (n - .5)) & (n > .42); t.pon(M, '#84cadc'); t.filo(M, 0, -1, '#e4fbf4', .8, 4)
    monte(t, 60, 4, 15, 3, '#1d6c9c', '#7cc8dc')
    for i in range(8):
        x = i * 7; y = min(f(x + .5), f(x + 6.5), f(x + 3.5)); y = max(f(x + .5), f(x + 6.5)); O = ['#0a2348', '#0d2b56'][i % 2]; t.b(x, y, 7, 80 - y, O); t.b(x, y, 7, 1, '#5cb0dc'); t.b(x, y, 1, 80 - y, '#1c5a94')
        for j in range(int(y) + 3, 76, 4):
            for a in (2, 4): r.random() < .62 and t.b(x + a, j, 1, 2, ['#ffd98a', '#ffe9b0', '#ffb45c', '#2f7fb4'][int(r.integers(4))])
    Q = [(x / 4, f(x / 4)) for x in range(-2, 226)]; linea(t, [(a, b - 1) for a, b in Q], '#bfeef4'); linea(t, Q, '#ffffff'); linea(t, [(a, b + 1) for a, b in Q], '#ffd98a'); x0 = 29; [t.px(x, f(x) - 2, '#ffffff') for x in range(0, 56, 5)]
    x0 = 9.5; d = (f(x0 + .1) - f(x0 - .1)) / .2; linea(t, [(x0 - 9, f(x0) - 9 * d), (x0 + 15, f(x0) + 15 * d)], '#ff9a6c'); destello(t, x0, f(x0), '#ffffff', 2); t.b(x0 - 1, f(x0) - 1, 3, 3, '#ff7f5c'); t.px(x0, f(x0), '#fff3d0'); t.pon(np.hypot(t.X - 28, t.Y - 11) < 4.6, '#fff6d8'); t.pon(np.hypot(t.X - 30, t.Y - 9.6) < 4, '#0a2c58'); return t
@carta
def varias():                                                  # un mapa de curvas de nivel que se ha puesto de pie
    t = lienzo(['#3c5a1c', '#6c8a2c', '#a8b840', '#e4d868', '#fff0a0'], 7, .42); D = np.hypot(t.X - 40, t.Y - 17); t.pon(D < 5.4, '#fffbe0'); t.trazos(t.Y < 24, 22, (4, 12), 0., ['#fff6c0', '#c8cc58', '#e4d868'], 5); monte(t, 27, 5, 15, 6, '#6f8c34', '#e8e084'); h = lambda x, y: 20 * np.exp(-((x - 15) / 13) ** 2 - ((y - 20) / 19) ** 2) + 13 * np.exp(-((x - 45) / 11) ** 2 - ((y - 31) / 16) ** 2) + 2.2 * np.sin(x / 7 + y / 9)
    R = ['#1c3414', '#2c4c18', '#43681e', '#648628', '#8fa636', '#c0c44c', '#ece078']; top = np.full(W, 999.); ra = racha(W, H, 4, 4); Z = np.full((H, W), -99.)
    for v in np.arange(66, -1, -.15):
        x = np.arange(W) + .5; a = h(x, v); y = 26 + v * .86 - a
        for i in range(W):
            if y[i] < top[i]:
                for j in range(int(max(0, math.ceil(y[i]))), int(min(H, math.ceil(top[i] if top[i] < 900 else H)))): g = h(x[i] + .6, v) - h(x[i] - .6, v); Z[j, i] = a[i]; t.px(i, j, R[int(np.clip(a[i] / 3.6 + .8 - g * .9 + (ra[j, i] - .5) * 1., 0, 6))])
                top[i] = y[i]
    q = np.floor(Z / 2.9); V = Z > -90; K = V & ((q != corre(q, 0, -1)) & corre(V, 0, -1) | (q != corre(q, -1, 0)) & corre(V, -1, 0) & (np.abs(Z - corre(Z, -1, 0)) < 3)); t.pon(K, '#e8e48c'); t.pon(K & (Z > 9), '#fffbd0'); t.pon(K & (Z < 2.5), '#8fa636'); C_ = V & ~corre(V, 0, 1); t.pon(C_, '#fffbd0')
    Q = []; x, y = 19., 25.
    for _ in range(420): gx, gy = (h(x + .1, y) - h(x - .1, y)) / .2, (h(x, y + .1) - h(x, y - .1)) / .2; n = math.hypot(gx, gy) + .02; x -= gx / n * .16; y -= gy / n * .16 - .05; Q.append((x, 26 + y * .86 - h(x, y)))
    Q = [q for q in Q if q[1] < H + 4]; linea(t, Q, '#ff8a5c'); destello(t, *Q[0], '#ffd0a0', 1); t.b(Q[0][0] - 1, Q[0][1] - 1, 3, 3, '#ff6a4c'); r = RNG(2)
    for _ in range(13): x, y = r.uniform(0, 56), r.uniform(70, 80); [t.px(x + a, y - b, c) for a, b, c in ((0, 0, '#12240e'), (0, 1, '#1c3414'), (0, 2, '#43681e'), (1, 1, '#8fa636'))]
    return t
@carta
def algebra():                                                 # un campo plantado en filas y columnas: una matriz al atardecer
    t = lienzo(['#3c1250', '#6c1e6c', '#a83484', '#e05a90', '#ff9a94', '#ffd8a8'], 5, .46); estrellas(t, 18, 6, 14, ('#ffffff', '#ffd0ec')); hy = 34; D = np.hypot(t.X - 20, t.Y - 29); t.pon(D < 6, '#fff4cc'); n = bulto(W, H, 15, 8, 3)
    for y0, c, l in ((14, '#8c2c7c', '#ff9ab0'), (22, '#c8488c', '#ffd0b8')): M = (np.abs(t.Y - y0) < 3 + 8 * (n - .55)) & (corre(n, 3, 0) > .5); t.pon(M, c); t.filo(M, 0, 1, l, .8, 3)
    monte(t, 32, 3, 12, 4, '#7a2470', '#ffb0a0'); S = t.Y > hy; u = (t.Y - hy) / (H - hy); t.tonos(S, np.floor(u * 4 + (racha(W, H, 6, 4) - .5) * 1.4), ['#8c2c78', '#6a2068', '#4c1658', '#301046']); r = RNG(4); vx = 33
    for i in range(20, -1, -1):
        e = 1 / (1 + .27 * i); y = hy + 43 * e
        for j in range(-22, 23):
            x = vx + j * 13.5 * e; a = max(1, 7.4 * e); luz = np.hypot(x - 20, y - 40) < 13
            if e > .24: t.b(x - a / 2 - .5, y + a * .2, a + 1, a * .45, '#22093a'); t.pon(np.hypot(t.X - x, (t.Y - y + a * .3) * 1.1) < a * .56, '#d8408c' if (i + j) % 3 else '#a8348c'); t.pon(np.hypot(t.X - x + a * .14, (t.Y - y + a * .45) * 1.1) < a * .33, '#ff8ab0' if (i + j) % 3 else '#d878c8'); t.px(x - a * .2, y - a * .5, '#ffe4d8')
            else: t.px(x, y, '#ffd0b0' if luz else '#e8609c' if r.random() < .75 else '#a8348c')
    b = Tela(W, H); b.b(44, 25, 2, 10, '#2a0c3c'); b.b(41, 23, 8, 3, '#2a0c3c'); b.pon(np.hypot(b.X - 45, (b.Y - 20) * 1.1) < 5.4, '#4c1658'); b.pon(np.hypot(b.X - 43.4, (b.Y - 18.6) * 1.1) < 3.4, '#8c2c78'); t.pega(b, 0, 4); [t.px(a, c + 4, '#ff9ab0') for a, c in ((41, 17), (42, 16), (43, 16), (40, 19), (44, 17))]; return t
@carta
def geometria():                                               # una pirámide, su sombra y un compás de estrellas
    t = lienzo(['#1c1638', '#3a2648', '#6c4050', '#a46450', '#d89860', '#f8d090'], 6, .62); estrellas(t, 44, 8, 30); cx, cy = 28, 48
    for R_, c, q in ((41, '#c8a8c0', .34), (33, '#e8d0b0', .5)): [t.px(cx + R_ * math.cos(a), cy - R_ * math.sin(a), c) for a in np.arange(.35, 2.8, .7 / R_) if (a * 20) % 2 < 1.5]; [destello(t, cx + R_ * math.cos(a), cy - R_ * math.sin(a), '#ffe9b0', 1) for a in np.linspace(.7, 2.45, 6 if R_ > 40 else 4)]
    monte(t, 48, 3, 20, 3, '#8a5444', '#f0b878'); n = campo(W, H, 5, 2, 7, 3); ap = (25, 19); L = t.poli([ap, (2, 58), (33, 62)]); S = t.poli([ap, (33, 62), (54, 55)]); y = t.Y
    t.tonos(L, np.floor(3.4 + (n - .5) * 5 - (y - 20) * .02), ['#a87048', '#c89058', '#e4b070', '#f8d090', '#ffe9b8']); t.tonos(S, np.floor(1.6 + (n - .5) * 4), ['#3c2438', '#523040', '#6c4048', '#84504c'])
    for k in range(1, 14): v = k / 14; a, b_, c = (25 - 23 * v, 19 + 39 * v), (25 + 8 * v, 19 + 43 * v), (25 + 29 * v, 19 + 36 * v); r = RNG(k); [t.px(a[0] + (b_[0] - a[0]) * q, a[1] + (b_[1] - a[1]) * q, '#a87048') for q in np.linspace(0, 1, 40) if r.random() < .7]; [t.px(b_[0] + (c[0] - b_[0]) * q, b_[1] + (c[1] - b_[1]) * q, '#34203a') for q in np.linspace(0, 1, 34) if r.random() < .7]
    linea(t, [ap, (33, 62)], '#ffe9b8'); destello(t, *ap, '#fff6d8', 3); A = y > 55; A &= ~(L | S); ra = racha(W, H, 5, 6); t.tonos(A, np.floor((y - 55) / 25 * 3 + (ra - .5) * 1.8), ['#f0b878', '#d89860', '#b87850', '#905848', '#6c4048']); M = t.poli([(33, 62), (54, 55), (62, 61), (62, 72)]); t.pon(M & ~S, '#54304a'); t.pon(M & ~S & (ra > .7), '#6c4058')
    _, q = monte(t, 71, 4, 26, 8, '#8a5444', '#f8d090'); monte(t, 76, 3, 17, 12, '#4c2c40', '#c88858'); r = RNG(3)
    for i in range(3): x, y0 = 9 + i * 6, 70 - i; b = Tela(W, H); b.b(x, y0, 4, 2, '#2a1830'); b.b(x + 1, y0 - 1, 1, 1, '#2a1830'); b.b(x + 4, y0 - 2, 1, 2, '#2a1830'); b.b(x + 4, y0 - 2, 2, 1, '#2a1830'); b.b(x, y0 + 2, 1, 2, '#2a1830'); b.b(x + 3, y0 + 2, 1, 2, '#2a1830'); t.pega(b)
    return t
@carta
def fisica1():                                                 # la manzana y la luna, que caen las dos
    t = lienzo(['#0c1c2c', '#14304a', '#214a68', '#3a6c88', '#6c9cac', '#b0ccc8'], 8, .95); estrellas(t, 30, 7, 40); D = np.hypot(t.X - 41, t.Y - 15); n = campo(W, H, 6, 5, 4, 3); t.pon((D < 12) & (n > .4), '#2c5a78'); t.pon(D < 9, '#c8dcd8'); t.pon(D < 8, '#f0f6e4'); t.pon((D < 8) & (n < .42), '#bcd0cc'); t.pon((D < 8) & (np.hypot(t.X - 39, t.Y - 13) > 8), '#a4bcc0')
    [t.px(41 + 33 * math.cos(a) * 1.0, 15 + 33 * math.sin(a), '#8fb4c0') for a in np.arange(1.75, 3.2, .024) if (a * 30) % 2 < 1.1]; monte(t, 58, 4, 16, 5, '#2c5870', '#a0c4c4'); monte(t, 64, 3, 12, 9, '#1a3c54', '#5c8ca0'); r = RNG(6)
    b = Tela(W, H); T_ = '#101c28'; b.pon(b.poli([(4, 76), (8, 60), (8, 38), (5, 26), (10, 26), (13, 40), (13, 62), (19, 77)]), T_); linea(b, [(11, 42), (20, 31), (29, 27)], T_, 3); linea(b, [(9, 36), (3, 26), (0, 18)], T_, 3); linea(b, [(20, 32), (21, 22), (26, 16)], T_, 2); t.pega(b); [t.px(12 + (y - 40) * .02, y, '#5c8ca0') for y in range(40, 72) if r.random() < .75]
    H_ = np.zeros((H, W), bool)
    for x, y, a in ((6, 12, 12), (19, 10, 10), (28, 21, 8), (3, 26, 7), (13, 22, 9), (25, 29, 5)): H_ |= np.hypot(t.X - x, (t.Y - y) * 1.15) < a
    H_ = hoja_borde(H_, 4, .5); g = eq(campo(W, H, 5, 4, 12, 3)); d = hasta(H_, .7, -.4, 14); t.pon(H_, '#123038'); t.pon(H_ & (g > .4), '#1c4844'); t.pon(H_ & (g > .62) & (d < 9), '#2f6c54'); t.pon(H_ & (g > .74) & (d < 5), '#5c9c68'); t.pon(H_ & (d <= 1.2) & (g > .3), '#b0d8a0'); t.pon(H_ & (g < .1), '#0a1c28')
    for x, y in ((8, 17), (22, 14), (15, 27), (27, 24), (3, 9)): t.pon(np.hypot(t.X - x, t.Y - y) < 1.9, '#d8483c'); t.px(x - 1, y - 1, '#ffb090')
    for k, y in enumerate((36, 39, 43, 48)): t.b(33, y, 1, 1 + k // 2, '#a0c4c4'); t.b(36, y - 1, 1, 1 + k // 2, '#6c9cac')
    t.pon(np.hypot(t.X - 35, t.Y - 54) < 4.4, '#101c28'); t.pon(np.hypot(t.X - 35, t.Y - 54) < 3.6, '#d8483c'); t.pon(np.hypot(t.X - 34, t.Y - 53) < 2.2, '#ff7a5c'); t.px(33, 52, '#ffe0c8'); linea(t, [(35, 50), (36, 48)], '#101c28'); t.b(37, 49, 2, 1, '#7cc865')
    M = t.Y > 72 + 2 * campo(W, 1, 9, 1, 3, 2)[0][None]; t.pon(M, '#0c1a24'); [[t.px(x + .1 * j * s, 74 - j, c) for j in range(int(r.integers(2, 6)))] for x, s, c in ((r.uniform(0, 56), r.choice([-1, 1]), ['#0c1a24', '#1c4844', '#2f6c54'][int(r.integers(3))]) for _ in range(46))]; [t.b(x, y, 3, 2, '#b83c38') or t.px(x, y, '#ff9a7c') for x, y in ((26, 74), (45, 75))]; return t
@carta
def fisica2():                                                 # un globo: aire caliente que pesa menos que el frío
    t = lienzo(['#5c2048', '#98344c', '#d85c40', '#f89048', '#ffc468', '#ffeaa4'], 3, .78); n = bulto(W, H, 18, 9, 3); r = RNG(9); f = eq(campo(W, H, 7, 4, 6, 3))
    for y0, a, O, C, L, k in ((49, 14, '#d8643c', '#f08c4c', '#ffe4a0', 0), (59, 13, '#a43c48', '#c85444', '#ffb068', 5)): M = (t.Y > y0 - (corre(n, k, 0) - .5) * a * 1.6) & (t.Y < 72); d = hasta(M, .2, -1, 9); t.pon(M, O); t.pon(M & (f > .5), C); t.pon(M & (d < 1.4 + 3 * f ** 2), L)
    A = t.Y > 67; t.tonos(A, np.floor((t.Y - 67) / 13 * 3 + (racha(W, H, 4, 6) - .5) * 2), ['#c04c48', '#8c3450', '#5c2048', '#38163c']); t.trazos(A, 24, (3, 9), 0., ['#ffc468', '#f08c4c', '#ffeaa4'], 7); cx, cy = 28, 25; v = np.clip((t.Y - cy) / 20, -1, 1); an = np.where(t.Y < cy + 3, 17 * np.sqrt(np.clip(1 - ((t.Y - cy - 3) / 19) ** 2, 0, 1)), 17 * np.cos(np.clip((t.Y - cy - 3) / 17.5, 0, 1) * 1.18)); M = (np.abs(t.X - cx) < an) & (t.Y > cy - 16) & (t.Y < cy + 20); u = np.arcsin(np.clip((t.X - cx) / np.maximum(an, .1), -1, 1)); g = np.floor((u + math.pi / 2) / math.pi * 7)
    for k in range(7): c = ['#fff0c0', '#e8503c'][k % 2]; o = ['#e8b888', '#9c2c40'][k % 2]; q = M & (g == k); t.pon(q, c); t.pon(q & (u + (campo(W, H, 5, 7, 5, 2) - .5) * .9 > .55), o); t.pon(q & (k % 2 == 1) & (u + (f - .5) * .5 < -.5), '#ff8054')
    F_ = M & (np.abs(t.Y - cy - 4) < 2.4); t.pon(F_, '#3c4c8c'); t.pon(F_ & (u > .5), '#28305c'); t.pon(F_ & (np.abs(t.Y - cy - 4) < .8) & (np.floor(t.X) % 4 < 2), '#ffd98a'); t.pon((corre(M, 1, 0) | corre(M, -1, 0) | corre(M, 0, 1) | corre(M, 0, -1)) & ~M, '#4c1838'); t.b(24, 46, 8, 1, '#4c1838'); [linea(t, [(cx + s * 4, 46), (cx + s * 3, 53)], '#4c1838') for s in (-1, 1)]
    t.b(27, 47, 2, 4, '#ffc040'); t.b(27, 48, 2, 2, '#ffffff'); t.b(24, 53, 9, 6, '#4c1838'); t.b(25, 54, 7, 4, '#b8763c'); t.b(25, 55, 7, 1, '#e8a85c'); t.b(26, 51, 4, 3, '#3f8a50'); t.px(26, 50, '#7cc865'); t.px(29, 50, '#7cc865'); t.px(28, 52, '#25583c')
    [t.px(x, y, '#4c1838') for x, y in ((8, 34), (9, 35), (10, 34), (7, 33), (11, 33), (47, 40), (48, 41), (49, 40), (50, 39), (46, 39))]; return t
@carta
def apagon():                                                  # la ciudad a oscuras, la aurora que lo ha fundido todo y la única bombilla que queda
    t = lienzo(['#070b22', '#0c1436', '#13204e', '#1d3168', '#2c4a84', '#4470a0'], 31, .74); estrellas(t, 60, 32, 46); n = campo(W, H, 9, 26, 33, 3); r = RNG(34)
    for k, (y0, a, R) in enumerate(((20, 17, ['#0e3a4a', '#14606a', '#2c9a88', '#7fe0b0']), (31, 13, ['#2a1e58', '#5a2c80', '#a83c90', '#f07fa8']))):
        for x in range(W):
            y = y0 + 5 * math.sin(x * .13 + k * 2.1) + 2.4 * math.sin(x * .31 + k); al = a * (.55 + .75 * n[8 + 20 * k, x])
            for j in range(int(al)): u = 1 - j / al; (r.random() < .35 + .65 * u) and t.px(x, y - j, R[min(3, int(u * u * 3.2 + r.random() * .9))])
    monte(t, 58, 3, 14, 35, '#101a40', '#5a8cb0'); b = Tela(W, H); T_ = '#060919'; L_ = '#1c2a52'
    b.b(0, 62, W, 18, T_); [b.b(x, 62 - h, w, h + 2, T_) for x, w, h in ((0, 6, 5), (6, 5, 3), (11, 7, 7), (18, 4, 4), (36, 6, 5), (42, 5, 8), (47, 5, 4), (52, 4, 6))]          # los tejados y la catedral
    b.b(22, 46, 13, 18, T_); b.pon((np.hypot((b.X - 28.5) * 1., b.Y - 46) < 6.4) & (b.Y < 47), T_); b.b(27, 34, 3, 7, T_); b.b(28, 30, 1, 5, T_); b.b(14, 40, 5, 24, T_); b.pon(b.poli([(13, 41), (16.5, 30), (20, 41)]), T_); b.b(16, 27, 1, 4, T_); t.pega(b)
    [t.px(28.5 + 6 * math.cos(a), 46 - 6 * math.sin(a), '#2f6a78') for a in np.arange(1.7, 3.0, .12)]; [t.px(14, y, '#2f5a70') for y in range(42, 62) if r.random() < .6]; [t.px(x, y, L_) for x, y in ((3, 60), (8, 62), (39, 59), (44, 57), (49, 61), (54, 59), (25, 52), (32, 52), (28, 56))]
    D = np.hypot(t.X - 41, t.Y - 66); m = campo(W, H, 5, 3, 36, 2)                                                                       # la bombilla y el charco de luz que deja
    for q, c in ((15, '#1a1836'), (11.5, '#3a2440'), (8.8, '#6a3a40'), (6.8, '#a8603c')): t.pon((D + (m - .5) * 6 < q) & (t.Y > 50), c)
    t.pon(np.hypot(t.X - 41, t.Y - 65) < 5.4, '#ffb53d'); t.pon(np.hypot(t.X - 41, t.Y - 65) < 4.4, '#ffd873'); t.pon(np.hypot(t.X - 40, t.Y - 64) < 2.7, '#fff6d0'); linea(t, [(39, 67), (40, 64), (41, 66), (42, 64), (43, 67)], '#f08a2c'); t.px(38, 62, '#ffffff'); t.b(39, 70, 5, 1, '#aeb8d6'); t.b(39, 71, 5, 1, '#6d7aa6'); t.b(39, 72, 5, 1, '#aeb8d6'); t.b(40, 73, 3, 2, '#3a4468')
    linea(t, [(41, 75), (40, 77), (34, 78), (22, 77), (12, 78), (0, 76)], '#2a1c30'); return t
def marco(t, tono, claro):                                      # canto de cartulina con las esquinas mordidas
    o = Tela(W + 6, H + 6); o.b(0, 0, W + 6, H + 6, '#1a1030'); o.b(1, 1, W + 4, H + 4, '#fff1d0'); o.b(1, H + 3, W + 4, 2, '#e0b890'); o.b(W + 4, 1, 1, H + 4, '#e0b890'); o.b(2, 2, W + 2, H + 2, tono); o.pega(t, 3, 3)
    for x in (0, W + 5):
        for y in (0, H + 5): o.a[y, x] = 0
    for x in (0, 1):
        for a, b in ((x, 0), (0, x)): [o.a.__setitem__((yy, xx), (0, 0, 0, 0)) for xx, yy in ((a, b), (W + 5 - a, b), (a, H + 5 - b), (W + 5 - a, H + 5 - b))]
    for x, y in ((3, 3), (W + 2, 3), (3, H + 2), (W + 2, H + 2)): o.px(x, y, tono)
    for x, y in ((1, 1), (W + 4, 1), (1, H + 4), (W + 4, H + 4)): o.px(x, y, '#1a1030')
    return o
TONOS = dict(mecanica='#1f3a94', ecuaciones_diferenciales='#6a2f84', electromagnetismo='#0f6268', laboratorio='#a03c34', termodinamica='#821f32', electronica='#124a35', ecuaciones='#403868', numeros='#8a5a20', calculo='#17609c', varias='#4c6c20', algebra='#8c2c78', geometria='#84543c', fisica1='#2c5670', fisica2='#a84428', apagon='#1d2a5e')
hechas = lambda solo=None: {n.replace('_', '-'): marco(f(), TONOS[n], None) for n, f in P.items() if not solo or n in solo}
if __name__ == '__main__':
    solo = next((a[9:].split(',') for a in sys.argv if a.startswith('--nuevas=')), None)
    if sys.argv[1].endswith('/'): [c.guarda(sys.argv[1] + ('naipe-' if solo else '') + n + '.png', 64 if solo else None) for n, c in hechas(solo).items()]
    else:
        L = list(hechas(solo).values()); M = Tela(66 * 4 + 4, 92 * -(-len(L) // 4), '#141230'); [M.pega(c, 4 + 66 * (i % 4), 4 + 90 * (i // 4)) for i, c in enumerate(L)]; i = M.img().convert('RGB'); i.resize((i.width * 6, i.height * 6), 0).save(sys.argv[1])
