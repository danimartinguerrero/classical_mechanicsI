# Salamanca al anochecer desde la orilla del Tormes, a manchas y trazos. Capas de 640 casillas de ancho.
import sys; from pincel import *
W, H, FOCO = 640, 400, 372
g_ = lambda x, c, a: np.exp(-((x - c) / a) ** 2)
CIELO = ['#070920', '#0b0f30', '#111844', '#182459', '#22326d', '#323f80', '#4b478e', '#6b4c96', '#8e5298', '#b05b94', '#cf678b', '#e97b80', '#fb9779', '#ffb97e', '#ffdc96']
def cielo(sem=1, cumulos=False):
    t = Tela(W, H); y = t.Y; x0 = FOCO + 66; d = np.abs(t.X - x0) / W; u = (y - 66 * d ** 1.1 + 52) / H        # la luz se queda detrás de la catedral
    k = np.interp(u, [0, .16, .32, .46, .56, .64, .71, .77, .82, .865, .905, .94, .97, .99, 1.02], range(15)); inc = np.clip(np.arange(H)[:, None] + (np.arange(W)[None] - 320) * -.10, 0, H - 1).astype(int); N = campo(W, H, 190, 26, sem, 4); N = N[inc, np.arange(W)[None]]
    t.tonos(np.ones((H, W), bool), np.floor(k + (N - .5) * 3.4 + (racha(W, H, 5, 9) - .5) * .95), CIELO)
    # la Vía Láctea: manchas planas que se encienden hacia el centro
    a = math.radians(-46); X, Y = t.X - FOCO - 4, t.Y - H * .40; uu, v = X * math.cos(a) + Y * math.sin(a), -X * math.sin(a) + Y * math.cos(a); n1, n2, n3 = eq(campo(W, H, 44, 44, 21, 3)), eq(campo(W, H, 15, 15, 22, 3)), eq(campo(W, H, 5, 5, 23, 2)); v = v + (n1 - .5) * 34; an = 34 + 12 * np.cos(uu / 60); b = np.exp(-(v / an) ** 2); m = b * .92 + (n2 - .5) * .5 * b ** .5 + (n3 - .5) * .2 * b ** .4 + .10 * np.exp(-((uu + 60) / 90) ** 2) * b
    ra = racha(W, H, 77, 3); ho = np.clip((t.Y / H - .60) / .22, 0, 1); m = m - ho * .8 - (racha(W, H, 78, 7) < ho * 1.5) * .6; te = np.clip((96 - t.Y) / 84, 0, 1); m = m - te * .75 - (racha(W, H, 79, 6) < te * 1.35) * .6; m = m + (ra - .5) * .20 * (m < .62); q = np.digitize(m, [.30, .40, .50, .61, .72, .84, .96]); t.tonos(q > 0, q - 1, ['#222f6c', '#2c3a80', '#3f4f9e', '#5f6cc2', '#8d92e2', '#c2bff8', '#f3eeff'])
    po = np.exp(-((v + (n2 - .5) * 30 + 3) / (an * .24)) ** 2) * (n1 * .5 + n3 * .5) + (ra - .5) * .1; t.tonos((q > 1) & (po > .34), np.digitize(po, [.46, .60]), ['#5457a8', '#41438f', '#333474'])
    ce = np.exp(-(v / (an * .36)) ** 2) * (n2 * .7 + n3 * .3); t.pon((ce > .66) & (q > 4), '#fff6e6')
    r = RNG(4)                                               # estrellas menudas: más donde pasa la Vía Láctea
    for _ in range(2300):
        x, y = int(r.integers(W)), int(H * .80 * r.random() ** 1.25)
        if r.random() < .34 + .66 * b[y, x]: t.px(x, y, ['#4a5cae', '#7384d2', '#a9b8f4', '#e8ecff', '#ffffff', '#ffd9a8', '#ffb3a0'][min(6, int(r.random() ** 1.5 * 7))])
    # nubes: capas de silueta lobulada, cuerpo malva y una franja de luz ancha con dedos hacia dentro
    def nube(alto, base, sem, luz, R, ancho=13, am=30, e=46, capas=1, baja=.24):
        for c_ in range(capas):
            sm = sem + 11 * c_; on = campo(W, 1, 30, 1, sm + 8, 3)[0][None]; A = alto(t.X) * (1 - baja * c_) * (1 if c_ == 0 else .62 + .76 * on) - c_ * 4; n = bulto(W, H, e * (1 - .1 * c_), sm, 4); f = campo(W, H, 9, 9, sm + 3, 3); M = (t.Y - (base - A) + (n - .60) * am * 2.4 + (f - .5) * 9 > 0) & (t.Y < base) & (A > 5); M &= ~((t.Y > base - 26) & (racha(W, H, sem + 1, 10) < (t.Y - base + 26) / 26))
            d = hasta(M, luz[0], luz[1], 40); p, z = eq(campo(W, H, 17, 15, sm + 5, 3)), eq(campo(W, H, 6, 5, sm + 6, 2)); fr = ancho * (.28 + 2.0 * (p * .7 + z * .3) ** 2); k = R[min(c_, 2)]
            t.pon(M, k[0]); t.pon(M & (p * .7 + z * .3 > .66), k[1]); t.pon(M & (p * .75 + z * .25 < .22), k[2]); t.pon(M & (d < fr + 2.2) & (z > .3), k[3]); L_ = M & (d < fr) & ~((z < .16) & (d > 4) & (p < .8)); t.pon(L_, k[4]); t.pon(L_ & (d < fr * .42) & (p + z > .95), k[5]); t.pon(M & (d <= 1.01) & (z > .25), k[6])
    F1 = [['#61438f', '#724a98', '#523b87', '#9a5596', '#d06a8c', '#ee8583', '#ffb08c']]
    F2 = [['#3a2b70', '#47327a', '#2f2463', '#6f3f8a', '#c2577f', '#e87479', '#ffab86'], ['#4a357e', '#5a3d88', '#3d2d72', '#8a478d', '#e0657c', '#fb8876', '#ffc394'], ['#5d4089', '#6f4993', '#4e377e', '#a35290', '#f0777a', '#ff9a7a', '#ffd3a0']]
    on = campo(W, 1, 40, 1, 31, 3)[0]; ON = np.broadcast_to(on, (H, W))
    # cirros: haces de pinceladas finas que se abren por la cola, sin cuerpo
    g = RNG(17)
    for X0, Y0, L_, a_, n_ in ((40, 262, 120, 15, 60), (168, 290, 96, 10, 44), (330, 276, 80, 9, 34), (520, 254, 130, 14, 60), (612, 284, 84, 10, 36), (86, 306, 130, 8, 40), (470, 300, 110, 8, 38)):
        for _ in range(n_):
            u_, w_ = g.random(), g.normal(0, 1); x, y = X0 + (u_ - .5) * L_ * 1.5, Y0 + w_ * a_ * (.25 + .75 * u_) - (u_ - .5) * 9; l = int(g.integers(7, 34) * (1.25 - u_ * .6)); q0 = int(np.clip((y / H - .60) * 21 + (w_ < -.2) * 1.4, 0, 5)); co = ['#5b4594', '#7f4d98', '#a95896', '#d4688a', '#f08480', '#ffa980'][q0]
            for q_ in range(max(int(x), 0), min(int(x + l), W)):
                yy = int(y - (q_ - x) * .06)
                if 0 <= yy < H and g.random() < .93 and t.a[yy, q_][2] < 190: t.px(q_, yy, co)
    if cumulos: nube(lambda x: 196 * g_(x, 22, 56) + 136 * g_(x, 108, 40) + 84 * g_(x, 172, 30) + 44 * g_(x, 222, 28) + 20 * g_(x, 266, 26), H - 42, 52, (1, .22), F2, 13, 22, 40, 4)
    if cumulos: nube(lambda x: 150 * g_(x, 640, 40) + 96 * g_(x, 588, 28) + 52 * g_(x, 546, 24) + 22 * g_(x, 508, 24), H - 42, 63, (-1, .22), F2, 11, 18, 34, 4)
    # estratos: pinceladas largas, una por una, con la cola afilada
    for _ in range(64):
        y = int(H * r.uniform(.56, .87)); x = int(r.integers(-20, W)); l = int(r.integers(26, 120)); al = int(r.integers(1, 4)); u_ = y / H; c = ['#5b4594', '#7b4c97', '#a25796', '#c9638b', '#ea7c80', '#ffa07c'][int(np.clip((u_ - .56) * 19, 0, 5))]
        for j in range(al):
            i0 = x + int(j * r.uniform(3, 9)); i1 = x + l - int(j * r.uniform(4, 14))
            for q_ in range(max(i0, 0), min(i1, W)):
                yy = y + j - int((q_ - x) * .07)
                if 0 <= yy < H and t.a[yy, q_][0] < 250 and abs(int(t.a[yy, q_][0]) - rgb(c)[0]) < 46 and t.a[yy, q_][2] < 175: t.px(q_, yy, c)
    return t
def galaxia():                                                 # galaxia lejana, a trazos que siguen los brazos
    t = Tela(62, 46); r = RNG(4); cx, cy = 31, 23
    for th in np.arange(0, 10.5, .05):
        for b_ in (0, math.pi):
            R_ = 1.5 * math.exp(.27 * th) * (1 + r.normal(0, .07))
            if R_ > 27: continue
            e, o = R_ * math.cos(th + b_), R_ * math.sin(th + b_) * .42; w = math.radians(-24); xx, yy = cx + e * math.cos(w) - o * math.sin(w), cy + e * math.sin(w) + o * math.cos(w); t.px(xx, yy, ['#ffffff', '#e4deff', '#b4b2f4', '#8a86dd', '#7a5fb4'][min(4, int(R_ / 5.6 + r.random()))])
    for e, o in ((0, 0), (1, 0), (-1, 0), (0, 1), (1, -1), (-1, 1), (2, -1), (-2, 1), (2, 0), (-2, 0)): t.px(cx + e, cy + o, '#fff6dc')
    return t
def sierra(h=92, sem=3):                                       # picos a dos planos, con la sombra en zigzag, y niebla al pie
    t = Tela(W, h); r = RNG(sem); PI = [(52, 58, 80), (118, 40, 62), (176, 66, 92), (238, 46, 70), (292, 34, 60), (470, 44, 64), (520, 70, 90), (588, 52, 78), (640, 62, 80), (8, 40, 60)]; cap = [('#5a4a94', '#c5668f', '#f08a83'), ('#443a82', '#8f519a', '#c9658d')]
    for s, (esc, dx, y0) in enumerate(((1., 0, h - 12), (.55, 38, h - 4))):
        som, luz, bri = cap[s]
        for i, (x, a, w) in enumerate(sorted(PI, key=lambda p: -p[1])):
            x += dx; a *= esc; w *= .8 if s else 1; T_ = np.clip((t.Y - (y0 - a)) / a, 0, 3); e1, e2 = campo(1, h, 1, 7, i * 5 + s, 3)[:, 0:1], campo(1, h, 1, 7, i * 5 + s + 50, 3)[:, 0:1]; iz, de = x - w * (T_ ** 1.1 * .8 + (e1 - .5) * .22 * T_ ** .3), x + w * (T_ ** 1.05 * .85 + (e2 - .5) * .22 * T_ ** .3); M = (t.X > iz) & (t.X < de) & (t.Y > y0 - a); zz = np.zeros(h); c = 0.
            for j in range(int(max(y0 - a, 0)), h): c += r.choice([-1.4, -.6, .3, 1.1, 2.1]); zz[j] = c
            t.pon(M, luz); t.pon(M & (t.X < x + zz[:, None]), som)
            for _ in range(int(a / 3.2)):                     # espolones: picos de sombra que se clavan en la ladera iluminada
                y = int(y0 - a + r.random() ** .8 * a * .95); xx = x + zz[min(max(y, 0), h - 1)]; L = r.uniform(5, 17) * (.4 + (y - y0 + a) / a)
                for j in range(int(L)): g = max(1, int((1 - j / L) * 3.4)); [M[min(y + int(j * .72), h - 1), int(np.clip(xx + j + q, 0, W - 1))] and t.px(xx + j + q, min(y + int(j * .72), h - 1), som) for q in range(g)]
            t.pon(M & (t.X > de - 2.2 - 3 * e2) & (t.Y < y0 - a * .25), bri); t.trazos(M & (t.X > x + zz[:, None] + 3), int(a * .5), (2, 6), .72, [bri, luz], i)
    f = np.clip((t.Y - (h - 34)) / 30, 0, 1); T_ = racha(W, h, 8, 12); m = t.solido() & (T_ < f * 1.05); t.tonos(m, np.digitize(T_ + (1 - f) * .3, [.3, .62]), ['#8a5a9e', '#73509a', '#5c4590']); return t
# ---- la ciudad: planos oscuros, piedra encendida en el canto que mira a la luz
ST = ['#1d1233', '#35193f', '#5c2b47', '#8f4742', '#c76f40', '#f3a14f', '#ffd07c', '#fff0bf']; TJ = ['#2c1537', '#55233f', '#8b364a', '#c4505a', '#f07a64', '#ffb07e']; NE = '#120b22'; VE = '#ffd66f'; VC = '#fff3b8'; VO = '#ff9f4d'
class Obra(Tela):
    def __init__(s, w, h, sem=1):
        super().__init__(w, h); s.r = RNG(sem); s.nv, s.nh, s.nf = eq(campo(w, h, 3, 13, 5, 3)), eq(campo(w, h, 9, 2, 6, 3)), eq(campo(w, h, 4, 4, 7, 2))
    def t(s, x, y, w, h, k, R=ST): s.b(x, y, w, h, R[max(0, min(len(R) - 1, k))])
    def ven(s, x, y, w, h): f = math.floor; return np.s_[max(f(y + .5), 0):max(f(y + h + .5), 0), max(f(x + .5), 0):max(f(x + w + .5), 0)]
    def muro(s, x, y, w, h, k=3, bajo=.35):                    # plano: tono base, vetas verticales, canto encendido a la derecha
        q = s.ven(x, y, w, h); X, Y, v, n, f = s.X[q], s.Y[q], s.nv[q], s.nh[q], s.nf[q]; t = np.full(X.shape, k); t += (v > .76); t -= (v < .24); t += (n > .86); de, iz = x + w - X, X - x
        t = np.where(de < 1.2 + min(w * .22, 5) * f ** 1.5, t + 2, t); t = np.where(de < 1, np.maximum(t, k + 2), t); t = np.where(iz < 1 + min(w * .2, 4) * f, t - 1, t); t = np.where((y + h - Y) < h * bajo * f, t + 1, t); s.a[q] = np.array([(*rgb(c), 255) for c in ST], np.uint8)[np.clip(t, 0, 7)]
    def tejas(s, x, y, w, h, i=3, d=3):
        m = s.poli([(x - 1, y), (x + w + 1, y), (x + w - d, y - h), (x + i, y - h)]); u = (s.X - x) / max(w, 1); k = 2 + (s.nh > .62) - (s.nh < .3) + (u > .62 + .3 * s.nf) + (u > .9 - .1 * s.nf); s.tonos(m, k, TJ)
        for a in range(int(x + i), int(x + w - d)): s.nf[max(int(y - h), 0), min(a, s.w - 1)] < .75 and s.px(a, y - h, TJ[4 if a > x + w * .4 else 3])
        s.b(x - 1, y, w + 2, 1, ST[0])
    def ojiva(s, x, y, w, h, luz=False):
        m = ((s.X > x) & (s.X < x + w) & (s.Y > y + w * .7) & (s.Y < y + h)) | ((((s.X - x - w * .5) / (w * .5)) ** 2 + ((s.Y - y - w * .9) / (w * .95)) ** 2 < 1) & (s.Y < y + w)); s.pon(m, NE)
        if luz: s.pon(m & (s.Y > y + h * .28), VO); s.pon(m & (s.Y > y + h * .42), VE); s.pon(m & (s.Y > y + h * .66) & (s.nf > .35), VC)
        s.t(x + w, y + w * .7, 1, h - w * .7, 6 if s.r.random() < .7 else 5)
        if w >= 4: s.b(x + w // 2, y + w * .6, 1, h - w * .6, ST[2] if luz else ST[1])
    def pinaculo(s, x, y, h=9): s.t(x - 1, y - h * .45, 2, h * .45, 3); s.t(x + 1, y - h * .45, 1, h * .45, 6); s.t(x, y - h, 1, h * .6, 5); s.px(x, y - h - 1, ST[7]); s.px(x + 1, y - h * .45 - 1, ST[5])
    def cresteria(s, x, y, w): [s.b(x + i, y - 3 + (i % 4 == 2), 1, 3, ST[5 if i > w * .6 else 4 if i % 4 else 3]) for i in range(0, int(w), 2)]; s.t(x, y, w, 1, 2)
    def imposta(s, x, y, w):
        for i in range(int(w) + 2): z = s.r.random(); s.px(x - 1 + i, y - 1, ST[7 if i > w * .55 and z < .7 else 6 if z < .8 else 5])
        s.t(x, y, w, 1, 1)
    def cupula(s, x, y, r, tam, lin=9, k=1.12):
        if tam:
            s.muro(x - r - 1, y - tam, 2 * r + 2, tam, 3, .2); s.imposta(x - r - 1, y - tam, 2 * r + 2)
            for i in range(-int(r) + 1, int(r), 4): on = (i // 4) % 3 == 0; s.b(x + i, y - tam + 3, 2, tam - 5, NE); on and s.b(x + i, y - tam + 5, 2, tam - 8, VE); s.t(x + i + 2, y - tam + 3, 1, tam - 5, 6 if i > 0 else 4)
        yc = y - tam - 1; m = (((s.X - x - .5) / r) ** 2 + ((s.Y - yc) / (r * k)) ** 2 < 1) & (s.Y < yc); nx, ny = (s.X - x - .5) / r, (yc - s.Y) / (r * k); f = nx / np.sqrt(np.clip(1 - ny ** 2, .03, 1)); t = 2 + (f > -.45 + (s.nv - .5) * .5) + (f > .05 + (s.nv - .5) * .5) + (f > .5 + (s.nf - .5) * .4) + (f > .82); an = np.arcsin(np.clip(f, -1, 1)) * 4; t = np.where(np.abs(np.sin(an)) < .17, t - 1, t); s.tonos(m, t, ST)
        u = yc - r * k; s.t(x - 3, u - 1, 7, 2, 5); s.t(x - 2, u - lin * .6, 5, lin * .6, 3); s.b(x - 1, u - lin * .5, 1, lin * .4, VE); s.b(x + 1, u - lin * .5, 1, lin * .4, VE); s.t(x + 2, u - lin * .6, 1, lin * .6, 6); [s.t(x - a + (0 if a else 0), u - lin * .6 - 3 + a, 2 * a + 1, 1, 5) for a in (0, 1, 2)]; s.t(x + 1, u - lin * .6 - 2, 1, 2, 7); s.t(x, u - lin * .6 - 9, 1, 7, 6); s.t(x - 1, u - lin * .6 - 7, 3, 1, 6)
    def casa(s, x, y, w, h, k=2, tej=5):
        s.muro(x, y - h, w, h, k, .2); s.tejas(x, y - h, w, tej)
        if s.r.random() < .6: c = x + s.r.integers(4, max(5, int(w) - 5)); s.t(c, y - h - tej - 4, 2, 5, 2); s.t(c + 1, y - h - tej - 4, 1, 4, 5)
        for j in range(int(y - h) + 3, int(y) - 4, 7):
            for i in range(int(x) + 2, int(x + w) - 3, 5):
                q = s.r.random()
                if q < .84: s.b(i, j, 2, 4, VC if q < .13 else VE if q < .30 else VO if q < .38 else NE); q >= .38 and s.r.random() < .5 and s.px(i + 2, j, ST[5]); q < .1 and s.t(i - 1, j + 4, 4, 1, 1)
def torre(o, x, y, w, h):                                       # torre de las Campanas
    o.muro(x, y - h, w, h, 3, .2)
    for k in (.30, .56, .80): o.imposta(x, y - h * k, w)
    for k, a in ((.985, .15), (.775, .16)):
        for i in range(3): o.ojiva(x + 3 + i * (w - 5) / 3, y - h * k + 3, 4, h * a + 2, k > .9 and i == 1)
    o.ojiva(x + w / 2 - 2, y - h * .5, 4, 12, True); o.b(x + w / 2 - 1, y - h * .2, 2, 5, NE); o.imposta(x - 1, y - h, w + 2); o.cresteria(x - 1, y - h - 1, w + 2); [o.pinaculo(x + i, y - h - 2, 12) for i in (0, w - 1)]
    o.muro(x + 5, y - h - 15, w - 10, 13, 3); [o.ojiva(x + 7 + i * 5, y - h - 13, 3, 10, i == 1) for i in range(3)]; o.imposta(x + 5, y - h - 15, w - 10); [o.pinaculo(x + i, y - h - 16, 7) for i in (5, w - 6)]; o.cupula(x + w / 2, y - h - 16, (w - 12) / 2, 0, 9, 1.25)
def catedral(o, x, y):
    o.muro(x + 26, y - 62, 118, 40, 2, .2); o.cresteria(x + 26, y - 62, 118); o.tejas(x + 28, y - 65, 114, 3)
    for i in range(9): X = x + 31 + i * 13; o.ojiva(X, y - 57, 5, 14, i in (1, 4, 6)); o.t(X + 8, y - 62, 2, 20, 3); o.t(X + 10, y - 62, 1, 20, 6); o.pinaculo(X + 9, y - 64, 11)
    for i in range(9): X = x + 40 + i * 13; [o.px(X + j * .5, y - 48 + j, ST[6 if j % 3 else 4]) for j in range(12)]          # arbotantes
    o.muro(x + 20, y - 36, 134, 36, 3, .3); o.cresteria(x + 20, y - 36, 134); o.imposta(x + 20, y - 12, 134)
    for i in range(10): X = x + 26 + i * 13; i != 5 and o.ojiva(X, y - 31, 6, 17, i in (2, 7)); o.muro(X + 8, y - 40, 4, 40, 3, .1); o.imposta(X + 8, y - 25, 3); o.pinaculo(X + 9, y - 40, 13)
    o.muro(x + 76, y - 80, 45, 18, 2, .1); o.cresteria(x + 76, y - 80, 45); [o.pinaculo(x + 98 + s * 22, y - 82, 13) for s in (-1, 1)]; o.cupula(x + 98, y - 80, 17, 16, 12)
    X = x + 88; o.muro(X, y - 74, 20, 74, 3, .3); g = o.poli([(X - 1, y - 74), (X + 10, y - 86), (X + 21, y - 74)]); o.pon(g, ST[3]); o.pon(g & (o.X > X + 10 + 4 * o.nf), ST[5]); [o.px(X + 10 + s * i, y - 86 + i, ST[7 if s > 0 else 5]) for i in range(11) for s in (-1, 1)]; D = np.hypot(o.X - X - 10, o.Y - y + 60); o.pon(D < 6, ST[5]); o.pon(D < 5, NE); [o.px(X + 10 + 3 * math.cos(a), y - 60 + 3 * math.sin(a), VE) for a in np.linspace(0, 5.5, 8)]; o.px(X + 10, y - 60, VC)
    a = (np.abs(o.X - X - 10) < 7) & ((o.Y > y - 34) | (((o.X - X - 10) / 7) ** 2 + ((o.Y - y + 34) / 9) ** 2 < 1)) & (o.Y < y); o.pon(a, ST[5]); a = (np.abs(o.X - X - 10) < 5) & ((o.Y > y - 32) | (((o.X - X - 10) / 5) ** 2 + ((o.Y - y + 32) / 7) ** 2 < 1)) & (o.Y < y); o.pon(a, ST[2]); o.b(X + 7, y - 18, 6, 18, NE); [o.px(X + 6 + i, y - 27 + 4 * j, ST[6]) for i in range(0, 9, 2) for j in range(2)]; o.pinaculo(X, y - 74, 12); o.pinaculo(X + 19, y - 74, 12); o.imposta(X, y - 44, 20)
    X = x + 152; o.muro(X, y - 24, 32, 24, 3); o.tejas(X, y - 24, 32, 3); [o.ojiva(X + 3 + i * 9, y - 17, 4, 11, i == 1) for i in range(3)]; o.muro(X + 6, y - 38, 19, 14, 3); [o.ojiva(X + 8 + i * 5, y - 36, 3, 9, i == 1) for i in range(3)]; o.muro(X + 5, y - 42, 4, 18, 3); o.muro(X + 22, y - 42, 4, 18, 4); o.imposta(X + 6, y - 38, 19)     # torre del Gallo
    m = o.poli([(X + 6, y - 39), (X + 8, y - 48), (X + 15.5, y - 60), (X + 23, y - 48), (X + 25, y - 39)]); f = (o.X - X - 15.5) / 9; k = 2 + (f > -.3 + (o.nv - .5) * .5) + (f > .15 + (o.nf - .5) * .5) + (f > .6); k = np.where((np.floor(o.X + 2 * (np.floor(o.Y / 2) % 2)) % 3 == 0) & (np.floor(o.Y) % 2 == 0), k - 1, k); o.tonos(m, k, ST); [o.pinaculo(X + i, y - 41, 7) for i in (6, 24)]; o.t(X + 15, y - 67, 1, 8, 6); [o.px(X + 14 + i, y - 68, ST[7]) for i in range(3)]
    torre(o, x - 6, y, 29, 118)
def clerecia(o, x, y):
    o.muro(x, y - 46, 58, 46, 3); o.tejas(x + 14, y - 46, 30, 4); o.cresteria(x, y - 46, 58); [o.t(x + 16 + i * 6, y - 42, 1, 38, 4) for i in range(5)]; [o.t(x + 17 + i * 6, y - 42, 1, 38, 6) for i in range(5)]; o.imposta(x, y - 23, 58); [o.ojiva(x + 19 + i * 6, y - 38 + 22 * j, 3, 11, (i + j) % 3 == 0) for i in range(4) for j in range(2)]; o.cupula(x + 29, y - 50, 11, 12, 9)
    for k in (-1, 43):
        o.muro(x + k, y - 72, 16, 72, 3); [o.imposta(x + k, y - f, 16) for f in (72, 52, 34)]; [o.ojiva(x + k + 2 + i * 7, y - 69, 5, 15, i == 0 and k < 0) for i in range(2)]; [o.ojiva(x + k + 2 + i * 7, y - 49, 5, 12, i == 1 and k > 0) for i in range(2)]; o.b(x + k + 6, y - 24, 4, 7, NE); [o.pinaculo(x + k + i, y - 73, 11) for i in (0, 15)]; o.muro(x + k + 3, y - 84, 10, 11, 3); [o.ojiva(x + k + 4 + i * 5, y - 82, 3, 8, True) for i in range(2)]; o.imposta(x + k + 3, y - 84, 10); o.cupula(x + k + 7.5, y - 85, 5, 0, 7, 1.3)
AN = 318
HO = ['#0a0d22', '#0f1a33', '#152a42', '#1d3f50', '#2f5c5a', '#5b7d58']      # follaje: casi todo silueta, pocos trazos claros
def arbol(o, M, sem, R=HO, luz=1, n=1.):                        # mancha oscura, hojas a trazos en racimos y filo encendido
    M = hoja_borde(M, sem, .55, 2); q = Tela(o.w, o.h); q.pon(M, R[0]); a, b = eq(campo(o.w, o.h, 9, 6, sem + 1, 3)), eq(campo(o.w, o.h, 4, 3, sem + 2, 2)); d = hasta(M, luz * .8, -.6, 12); q.pon(M & (a * .7 + b * .3 > .55), R[1]); q.pon(M & (a * .6 + b * .4 > .70), R[2]); s = int(M.sum() * .05 * n)
    q.trazos(M & (a > .5), s, (2, 4), (-.9, .5), [R[2], R[3]], sem + 3); q.trazos(M & (d < 7) & (a > .4), int(s * .8), (1, 4), (-.9, .3), [R[3], R[4]], sem + 4); q.trazos(M & (d < 3), int(s * .5), (1, 3), (-.6, .2), [R[4], R[5], '#e8736f'], sem + 5); o.pega(q); return M
def copaM(t, x, y, rx, ry, sem): n, f = bulto(t.w, t.h, 13, sem, 3), campo(t.w, t.h, 5, 5, sem + 2, 2); return ((t.X - x) / rx) ** 2 + ((t.Y - y) / ry) ** 2 + (.62 - n) * 1.7 + (f - .5) * .5 < .9
def chopoM(t, x, yb, a, sem): n = campo(t.w, t.h, 4, 5, sem, 3); u = np.clip((yb - t.Y) / a, 0, 1); return (np.abs(t.X - x) < a * .13 * np.sin(u ** .8 * math.pi) ** .6 * (1.15 - .5 * u) + (n - .5) * 5) & (t.Y < yb) & (t.Y > yb - a)
def ciudad(h=190):
    o = Obra(W, h, 4); y = h - 30; L = Tela(W, h); r = RNG(9); x = -6; LE = ['#2b1c4e', '#3f2759', '#5b3563', '#8a4a6c']      # tejados del fondo: silueta violeta
    while x < W: w, a, z = int(r.integers(16, 32)), int(r.integers(12, 27)), int(r.integers(4, 7)); L.b(x, y - 2 - a, w, a + 2, LE[0]); L.pon(L.poli([(x - 1, y - 2 - a), (x + w + 1, y - 2 - a), (x + w - 4, y - 2 - a - z), (x + 4, y - 2 - a - z)]), LE[1]); L.b(x + 4, y - 2 - a - z, w - 8, 1, LE[3]); L.b(x + w - 1, y - 2 - a, 1, a, LE[2]); [r.random() < .22 and L.b(x + i, y - a + 2 + j * 7, 2, 3, VO) for i in range(3, w - 3, 5) for j in range(2)]; x += w - 2
    o.pega(L); clerecia(o, 196, y - 6); catedral(o, 300, y - 2)
    for (x0, x1, s) in ((-4, 300, 2), (482, W + 6, 3)):
        x = x0; g = RNG(s)
        while x < x1 - 8: w = int(min(g.integers(17, 31), x1 - x)); o.casa(x, y + 2, w, int(g.integers(11, 21)), int(g.integers(1, 4)), int(g.integers(4, 7))); x += w - 1
    x = 300; g = RNG(12)
    while x < 484: w = int(g.integers(18, 28)); o.casa(x, y + 2, w, int(g.integers(6, 11)), int(g.integers(1, 3)), 4); x += w - 1
    X = 512; o.muro(X, y - 26, 46, 28, 2); o.cresteria(X, y - 26, 46); g = RNG(5)                                             # Casa Lis y sus vidrieras
    for i in range(9):
        for j in range(4): o.b(X + 2 + i * 5, y - 22 + j * 6, 3, 4, ['#4fc9bd', VE, '#ff8d55', '#86d58a', '#6fb4ff', '#ff7f9e'][g.integers(6)]); g.random() < .5 and o.px(X + 3 + i * 5, y - 22 + j * 6, '#ffffff')
    # puente romano
    y0 = h - 22; n = 13; e = AN / n; pt = (o.X < AN) & (o.Y > y0 - 1); ar = np.zeros_like(pt)
    for i in range(n): c = e * (i + .5); ar |= ((((o.X - c) / 9) ** 2 + ((o.Y - h + 4) / 12.5) ** 2 < 1) & (o.Y < h - 4)) | ((np.abs(o.X - c) < 9) & (o.Y >= h - 4))
    o.tonos(pt & ar, np.floor((o.Y - y0) / 6 + racha(W, h, 12, 6)), ['#8a4f96', '#704499', '#543685', '#3d2a70', '#2b1f58']); k = 3 + (o.nh > .74).astype(int) - (o.nh < .3) + (o.Y < y0 + 3 + 3 * o.nf); o.tonos(pt & ~ar, k, ST)
    for i in range(n):
        c = e * (i + .5)
        for a in range(-88, 89, 7): r.random() < .85 and o.px(c + 9.7 * math.sin(math.radians(a)), h - 4 - 13.3 * math.cos(math.radians(a)), ST[4 if a > 20 else 6 if a > -50 else 7])
    for i in range(n + 1): x = e * i; m = (np.abs(o.X - x) < np.clip((o.Y - y0 - 6) * .45, 0, 4)) & (o.Y > y0 + 6) & (o.X < AN + 4); o.pon(m, ST[2]); o.pon(m & (o.X > x + .6 + 1.5 * o.nf), ST[5]); o.pon(m & (o.X > x + 2.4), ST[6])
    [o.px(i, y0 - 5, ST[7 if o.nh[y0 - 5, i] > .35 else 6]) for i in range(AN)]; o.b(0, y0 - 4, AN, 3, ST[4]); o.b(0, y0 - 1, AN, 1, ST[1]); [o.b(i, y0 - 4, 1, 3, ST[2]) for i in range(3, AN, 7)]
    far = lambda x, y, a: (o.b(x, y - a, 1, a, '#4b4f86'), o.b(x - 1, y - a - 3, 3, 3, '#ffe39a'), o.px(x, y - a - 2, '#ffffff'), o.b(x - 1, y - a - 4, 3, 1, '#4b4f86'))
    [far(x, y0 - 5, 12) for x in range(20, AN, 49)]
    # la otra orilla
    M = (o.X > AN) & (o.Y > y0 - 2); o.pon(M, '#1a1334'); o.trazos(M, 420, (3, 9), 0., ['#2b1b40', '#43264b', '#6a3650'], 3); yb = h - 3; g = RNG(3)
    at = Tela(W, h)                                          # detrás, una fila de siluetas azuladas
    for x, r_, ry in [(AN + 18, 13, 12), (AN + 46, 12, 15), (AN + 84, 15, 13), (AN + 122, 13, 15), (AN + 160, 14, 12), (AN + 200, 14, 15), (AN + 236, 13, 12), (AN + 276, 15, 14), (AN + 314, 13, 13)]: M = hoja_borde(copaM(at, x, yb - 13 - ry * .7, r_, ry, x), x, .5); at.pon(M, '#1c2850'); at.filo(M, 1, -1, '#4a4684', .6, x)
    o.pega(at)
    for x, a in [(AN + 28, 42), (AN + 72, 50), (AN + 138, 46), (AN + 186, 52), (AN + 194, 38), (AN + 254, 45), (AN + 304, 48)]: o.b(x, yb - 8, 1, 8, '#1a1026'); arbol(o, chopoM(o, x + .5, yb - 4, a, x), x)
    for x, r_, ry in [(AN + 9, 11, 9), (AN + 50, 12, 9), (AN + 99, 13, 10), (AN + 117, 9, 8), (AN + 160, 13, 9), (AN + 218, 13, 10), (AN + 236, 9, 8), (AN + 282, 13, 10)]:
        o.b(x - 1, yb - 11, 2, 11, '#150d22'); o.b(x + 1, yb - 11, 1, 11, '#a3525a'); arbol(o, copaM(o, x, yb - 9 - ry, r_, ry, x + 7), x + 7)
    [far(x, h - 4, 16) for x in (AN + 40, AN + 88, AN + 149, AN + 206, AN + 268)]
    M = (o.X > AN) & (o.Y > h - 3 - 4 * campo(W, h, 14, 1000, 5, 3)); o.pon(M, '#0c1730')
    for x in range(AN + 1, W): g.random() < .55 and o.b(x, h - 3 - g.integers(1, 6), 1, 7, ['#0c1730', '#132b42', '#1d3f50', '#2f5c5a'][int(g.integers(4))])
    return o
# ---- primer plano: silueta casi negra, trazos fríos y el canto encendido en coral
FR = ['#090817', '#0d1226', '#13213a', '#1b3547', '#2f5355', '#c4566c']; CO, CO2 = '#ff7f70', '#8f3a62'
def curva(P, n=60):                                            # curva suave por los puntos dados (x, y, grosor)
    P = np.array([P[0]] + list(P) + [P[-1]], float); o = []
    for i in range(1, len(P) - 2):
        for u in np.linspace(0, 1, n, endpoint=False): a, b, c, d = P[i - 1:i + 3]; o.append(.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3))
    return np.array(o)
def rama(t, M, P, sem=1, nudo=.8):
    r = RNG(sem)
    for x, y, g in curva(P): g = max(.5, g + r.normal(0, .12) * nudo * min(g, 4)); k = np.s_[max(int(y - g - 1), 0):max(int(y + g + 2), 0), max(int(x - g - 1), 0):max(int(x + g + 2), 0)]; M[k] |= (t.X[k] - x) ** 2 + (t.Y[k] - y) ** 2 < g * g + .3
def cuelga(t, M, sem, n, R=FR):                                # hojas que cuelgan del borde de abajo, en ristras de puntos
    r = RNG(sem); yy, xx = np.nonzero(M & ~corre(M, 0, -1))
    for i in r.integers(0, len(yy), n):
        x, y = int(xx[i]), int(yy[i])
        for j in range(int(r.integers(3, 12))): r.random() < .8 and [t.px(x + a, y + b, R[int(r.integers(1, 3))]) for a, b in ((0, 0), (int(r.integers(-1, 2)), 0))]; y += 1; x += int(r.choice([-1, 0, 0, 1]))
def fronda(t, M, sem, luz=(1, .5), R=FR, n=1., filo=True):      # follaje de cerca: manchas, hojas a trazos y puntas encendidas
    M = hoja_borde(M, sem, .7, 3); t.pon(M, R[0]); w, h = t.w, t.h; a, b = eq(campo(w, h, 20, 11, sem + 1, 3)), eq(campo(w, h, 6, 4, sem + 2, 2)); m = a * .6 + b * .4; t.pon(M & (m > .52), R[1]); t.pon(M & (m > .68), R[2]); A = int(M.sum() * .034 * n); d = hasta(M, luz[0], luz[1], 16)
    t.trazos(M & (m > .45), A * 2, (2, 5), (-.7, .9), [R[1], R[2], R[2], R[3]], sem + 3); t.trazos(M & (m > .62), A, (2, 4), (-.7, .9), [R[3], R[3], R[4]], sem + 4)
    if filo: t.trazos(M & (d < 11) & (a > .42), A, (1, 4), (-.6, .9), [CO2, '#5b2a52', R[3]], sem + 5); t.trazos(M & (d < 5) & (a > .38), A, (1, 3), (-.6, .9), [CO, '#e0606a', CO2], sem + 6)
    return M
def encina(w=260, h=400):                                      # encina que enmarca por la izquierda; la luz le llega de la derecha
    t = Tela(w, h); T_ = np.zeros((h, w), bool); r = RNG(5); at = np.zeros((h, w), bool)
    for x, y, rx, ry, s in ((60, 14, 58, 22, 1), (140, 6, 54, 15, 2), (16, 60, 34, 34, 3), (206, 20, 34, 13, 4), (96, 40, 30, 15, 6)): at |= copaM(t, x, y, rx, ry, s)
    at &= eq(campo(w, h, 10, 8, 9, 3)) > .16; fronda(t, at, 11, n=.7)
    rama(t, T_, [(-14, 408, 26), (4, 350, 19), (16, 290, 14), (24, 230, 12.5), (30, 178, 11.5), (36, 138, 10)], 1); rama(t, T_, [(-20, 404, 12), (14, 392, 8), (40, 402, 3)], 2); rama(t, T_, [(34, 150, 8.5), (58, 112, 6.5), (96, 86, 5), (146, 68, 3.6), (196, 56, 2.2), (232, 60, .9)], 3); rama(t, T_, [(34, 146, 8), (26, 100, 6.5), (40, 58, 5), (70, 22, 3.4), (92, -4, 2)], 4); rama(t, T_, [(30, 104, 5), (8, 76, 4), (-8, 40, 3)], 5)
    rama(t, T_, [(92, 88, 3.6), (112, 56, 2.8), (140, 26, 2), (152, 4, 1.2)], 6); rama(t, T_, [(122, 76, 2.6), (150, 88, 1.8), (172, 92, .9)], 7); rama(t, T_, [(168, 63, 2.2), (186, 38, 1.5), (196, 16, .9)], 8); rama(t, T_, [(26, 226, 5), (46, 206, 3), (58, 182, 1.7), (56, 168, .8)], 9); rama(t, T_, [(47, 205, 2), (66, 200, 1.2), (74, 190, .6)], 10)
    t.pon(T_, FR[0]); n = eq(campo(w, h, 3, 16, 31, 3)); t.pon(T_ & (n > .72), FR[1]); t.trazos(T_, 260, (4, 14), (-1.75, -1.35), [FR[1], FR[2], '#241a3c', FR[0]], 7); d = hasta(T_, 1, .15, 9); t.trazos(T_ & (d < 6) & (d > 1), 230, (3, 10), (-1.7, -1.4), ['#3a1f45', CO2, '#5b2a52'], 8); t.filo(T_, 1, 0, CO, .62, 9, 1, 9); t.filo(T_, 1, 1, '#ffb08a', .2, 10, 1, 6)
    de = np.zeros((h, w), bool)
    for x, y, rx, ry, s in ((28, 18, 42, 24, 21), (112, 16, 38, 13, 22), (166, 26, 26, 10, 23), (216, 52, 25, 10, 24), (74, 56, 20, 9, 25), (176, 96, 14, 7, 26), (4, 96, 20, 22, 27), (128, 50, 15, 7, 28), (66, 166, 11, 7, 29), (238, 66, 13, 6, 30)): de |= copaM(t, x, y, rx, ry, s)
    de &= eq(campo(w, h, 9, 7, 19, 3)) > .12; M = fronda(t, de, 41, n=1.2); cuelga(t, M | at, 51, 74); return t
def coni(t, x, yb, a, sem, R, luz=-1, an=.21, br=1.):           # conífera: pisos de ramas caídas, borde dentado, claros de cielo
    r = RNG(sem); M = np.zeros((t.h, t.w), bool); y = yb - a; pi = 0; L = 5.
    while y < yb:
        u = (y - yb + a) / a; am = 1.5 + a * an * u ** .92
        for s in (-1, 1):
            l = am * r.uniform(.72, 1.12)
            for q in np.arange(0, l, .5):                     # cada rama cae y se deshilacha
                Y = y + q * .42 * br + r.normal(0, .35); g = 1 + (1 - q / l) * (1.6 + 2.2 * u)
                for b in range(int(-1), int(g + 1)): X_, Y_ = int(x + s * q), int(Y + b); 0 <= X_ < t.w and 0 <= Y_ < t.h and M.__setitem__((Y_, X_), True)
                if r.random() < .16 and q > 2: [0 <= int(x + s * q) < t.w and 0 <= int(Y + g + b) < t.h and M.__setitem__((int(Y + g + b), int(x + s * q)), True) for b in range(int(r.integers(1, 4)))]
        y += 2.2 + 3.4 * u + r.random() * 1.5
    M |= (np.abs(t.X - x) < .6 + 1.6 * np.clip((t.Y - yb + a) / a, 0, 1)) & (t.Y > yb - a - 4) & (t.Y < yb); t.pon(M, R[0]); d = hasta(M, luz, -.25, 14); n = eq(campo(t.w, t.h, 7, 5, sem + 2, 3)); A = int(M.sum() * .05)
    t.trazos(M & (n > .4), A, (3, 6), (.25, .6) if luz > 0 else (2.55, 2.9), [R[1], R[1], R[2]], sem + 3); t.trazos(M & (d < 9) & (n > .35), A, (2, 6), (.25, .6) if luz > 0 else (2.55, 2.9), [R[2], R[3]], sem + 4); t.trazos(M & (d < 4) & (n > .45), int(A * .6), (2, 4), (.25, .6) if luz > 0 else (2.55, 2.9), [R[4], R[3]], sem + 5); return M
def pinos(w=120, h=240): t = Tela(w, h); coni(t, 38, h - 6, 168, 3, ['#1b2147', '#232c58', '#2c3a68', '#5a4a80', '#a85680'], -1, .17); coni(t, 78, h, 218, 5, ['#10132e', '#171f40', '#1e2f50', '#4a2f56', '#b8506c'], -1, .18); return t       # los de detrás
def pino(w=130, h=330): t = Tela(w, h); coni(t, 88, h + 6, 316, 8, ['#090817', '#0e1428', '#15253b', '#5b2a52', CO], -1, .20); return t       # el que cierra el cuadro por la derecha
def roca(t, cx, y1, w, a, sem, hierba=True):                    # piedra a tres planos con el canto derecho encendido
    r = RNG(sem); n = 11; P = [(cx - w / 2, y1)]
    for i in range(n): u = (i + .5) / n; P.append((cx - w / 2 + w * u + r.normal(0, w * .015), y1 - a * (math.sin(math.pi * min(1, u * 1.02)) ** .55) * r.uniform(.86, 1.06)))
    P.append((cx + w / 2, y1)); M = t.poli(P); f, v = eq(campo(t.w, t.h, w * .22, a * .3, sem, 3)), eq(campo(t.w, t.h, 5, 4, sem + 1, 2)); lx, ly = (t.X - cx) / (w / 2), (y1 - t.Y) / a; z = ly * .75 + lx * .1 + (f - .5) * .9; t.pon(M, '#0c1022'); t.pon(M & (z > .30), '#141d38'); t.pon(M & (z > .52), '#1f2e50'); t.pon(M & (z > .74), '#31466f'); t.pon(M & (z > .95) & (v > .3), '#5068a0')
    t.trazos(M, int(w * a * .05), (3, 9), (-.25, .35), ['#0c1022', '#141d38', None, '#243660'], sem + 2); d = hasta(M, 1, -.15, 8); t.trazos(M & (d < 5) & (v > .3), int(a * 1.6), (2, 5), (1.2, 1.9), [CO2, '#5b2a52', '#c4566c'], sem + 3); t.filo(M, 1, 0, CO, .7, sem + 4, 1, 6); t.filo(M, 0, -1, '#7f93cc', .45, sem + 5, 1, 7)
    for _ in range(int(w * .16) if hierba else 0): x = cx + r.uniform(-.45, .4) * w; y = y1 - a * r.uniform(.05, .8); [t.px(x + i, y + r.integers(0, 2), ['#1b3547', '#2f5355', '#13213a'][r.integers(3)]) for i in range(int(r.integers(2, 6)))]
    return M
def penasco(): t = Tela(104, 46); roca(t, 52, 46, 100, 40, 7); return t        # donde se sienta la rana
def suelo(w=640, h=150):                                       # la orilla: hojas y piedras a pinceladas horizontales, brasas y flores
    t = Tela(w, h); n = campo(w, 1, 90, 1, 3, 4)[0]; y0 = 16 + (n - .5) * 26 - 8 * g_(np.arange(w), 250, 60) + 7 * g_(np.arange(w), FOCO + 20, 50); M = t.Y > (y0 + 2 * campo(w, 1, 5, 1, 6, 2)[0])[None]; t.pon(M, FR[0]); a, b = eq(campo(w, h, 46, 7, 11, 4)), eq(campo(w, h, 12, 3, 12, 3)); m = a * .6 + b * .4; f = np.clip((t.Y - y0[None]) / 60, 0, 1); t.pon(M & (m > .46 + .3 * f), FR[1]); t.pon(M & (m > .62 + .34 * f), FR[2]); t.pon(M & (m > .78 + .34 * f), FR[3]); t.trazos(M & (m > .4 + .3 * f), 2600, (3, 9), (-.16, .16), [FR[1], FR[2], FR[2], FR[3]], 13); t.trazos(M & (m > .7 + .3 * f), 500, (2, 6), (-.16, .16), [FR[3], FR[4]], 14)
    c_ = M & (t.Y < (y0 + 9)[None]) & (a > .45); t.trazos(c_, 420, (2, 6), (-.1, .1), ['#5b2a52', CO2, '#c4566c', None], 15); t.filo(M, 0, -1, CO, .5, 16, 1, 9); t.filo(M, 0, -1, '#ffc08e', .16, 17, 1, 5); r = RNG(8)
    for x, w_, a_, s in ((22, 46, 20, 1), (62, 26, 12, 2), (214, 34, 14, 3), (243, 18, 8, 4), (318, 30, 12, 5), (446, 24, 10, 6), (505, 48, 20, 7), (548, 30, 13, 8), (604, 40, 17, 9)): roca(t, x, y0[x] + 9 + a_ * .3, w_, a_, s + 20)
    for x in range(w):                                         # hierba: briznas sueltas, más altas en matas
        if r.random() < .55 * (.4 + campo(1, 1, 1, 1, 1, 1)[0, 0]) + .35 * (n[x] > .5): l = int(r.integers(2, 6) + 7 * max(0, math.sin(x * .13 + 2 * math.sin(x * .031))) * r.random()); k = [FR[1], FR[2], FR[3], FR[4]][int(r.integers(4))]; d = r.choice([-1, 0, 1]); [t.px(x + (d if j > l * .55 else 0), y0[x] + 3 - j, k if j < l - 1 or r.random() < .7 else CO2) for j in range(l)]
    for x in (96, 148, 288, 352, 398, 470, 532, 580, 30, 200):   # matas de flores y brasas
        for _ in range(int(r.integers(14, 30))): X_, Y_ = x + r.normal(0, 9), y0[x] + 8 + abs(r.normal(0, 7)); t.px(X_, Y_, [CO, '#e0506a', '#b33a5e', '#ffb08a', CO2][int(r.integers(5))]); r.random() < .3 and t.px(X_ + 1, Y_, CO2)
    for _ in range(70): x = int(r.integers(w)); Y_ = y0[x] + r.integers(6, 50); t.px(x, Y_, ['#9fb4ff', '#ffe0b0', '#ffffff', '#c9a0ff'][int(r.integers(4))])
    return t
def juncos(w=54, h=78, sem=3, n=30):                             # espadañas
    t = Tela(w, h); r = RNG(sem)
    for i in range(n):
        x = w / 2 + r.normal(0, w * .16); a = r.uniform(.35, 1) * h * .86; c = r.uniform(-.0045, .0045); k = [FR[0], FR[1], FR[2], FR[3]][int(r.integers(4))]; cab = r.random() < .3 and a > h * .5
        for j in range(int(a)): X_ = x + c * j * j; t.px(X_, h - 1 - j, k); j < a * .4 and t.px(X_ + 1, h - 1 - j, k); r.random() < .10 and i % 3 == 0 and t.px(X_ + 1, h - 1 - j, CO2 if j < a * .8 else CO)
        if cab: Y_ = h - 1 - int(a); [t.px(X_ + b, Y_ + j, '#3b1c2c' if b == 0 else '#8a3f4a') for j in range(7) for b in (0, 1)]; [t.px(X_ + 1, Y_ + j, CO) for j in (1, 2, 4)]; [t.px(X_, Y_ - j, FR[3]) for j in (1, 2, 3)]
    return t
def compon(d, w, h, agua):                                     # montaje: así se ve en una pantalla de w × h casillas
    A, S_, U, E_, P_, Q_, G_, J_, K_ = [Image.open(d + n + '.png').convert('RGBA') for n in ('cielo', 'sierra', 'ciudad', 'encina', 'pinos', 'pino', 'suelo', 'juncos', 'penasco')]; x0 = max(0, min(W - w, FOCO - w // 2)); M = Image.new('RGBA', (W, h)); M.alpha_composite(A, (0, 0), (0, H - agua)) if agua < H else M.paste(A, (0, agua - H)); M.alpha_composite(S_, (0, agua - S_.height - 34)); M.alpha_composite(U, (0, agua - 190)); a = np.array(M)[:, :, :3].astype(float); T_ = racha(W, h, 9, 9); O_ = campo(W, h, 60, 3, 4, 3); r = RNG(2)
    PA = np.array([rgb(c) for c in ('#0a1030', '#111b48', '#1b2c62', '#2c4080', '#473f86', '#6b4888', '#94527f', '#c0647a', '#e8826e', '#ffab6e', '#ffd58c', '#3b2352', '#5a2e58', '#8a4a50')], float)
    for y in range(agua, h):
        k = y - agua; f = a[max(agua - 1 - int(k * 1.25), 0)]; s = np.clip(np.arange(W) + ((O_[y] - .5) * (4 + k * .5)).astype(int) + np.where(T_[y] > .8, 3, 0), 0, W - 1); c = f[s] * np.array([.62, .56, .74]) + np.array([4, 6, 20]); a[y] = PA[((c[:, None] - PA[None]) ** 2).sum(-1).argmin(-1)]
    for _ in range(int(w * 1.5)):
        y = agua + int((h - agua) * r.random() ** 1.3); x = int(r.integers(W)); l = int(r.integers(2, 12)); q = abs(x - FOCO - 66) < 70 * (1 + (y - agua) / 60); a[min(y, h - 1), x:x + l] = rgb(['#ffd58c', '#ffab6e', '#e8826e'][r.integers(3)] if q and r.random() < .6 else ['#3d5aa8', '#2c4080', '#6f8ce0', '#111b48'][r.integers(4)])
    M = Image.fromarray(a.astype(np.uint8)).convert('RGBA').crop((x0, 0, x0 + w, h)); g = agua + 34; an = w > 300
    def pega(im, x, y): x, y = int(x), int(y); M.alpha_composite(im.crop((max(-x, 0), max(-y, 0), min(im.width, w - x), min(im.height, h - y))), (max(x, 0), max(y, 0)))
    an and pega(P_, w - 168, g - P_.height + 26); pega(J_, w - (96 if an else 62), g - 48); pega(Q_, w - (92 if an else 52), h - Q_.height + (0 if an else -96)); pega(G_, -x0, g); pega(K_, w * .16 if an else 2, g - 8); pega(E_, -6 if an else -44, -52); return M
if __name__ == '__main__':                                    # python3 escena.py carpeta/ capa…
    d = sys.argv[1]; F_ = dict(galaxia=galaxia, cielo=cielo, sierra=sierra, ciudad=ciudad, encina=encina, pinos=pinos, pino=pino, suelo=suelo, juncos=juncos, penasco=penasco)
    for q in sys.argv[2:]: F_[q]().guarda(d + q + '.png', 128 if q == 'cielo' else None)
