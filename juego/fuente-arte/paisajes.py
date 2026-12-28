# Paisajes en pixel art: Salamanca de noche con la Vía Láctea, y el ascenso del Tormes al borde del universo
import sys; from pix import *
from PIL import ImageFilter
def ruido(w, h, e, s, oct=5, per=False):                   # ruido de valor fractal
    r = np.random.default_rng(s); o = np.zeros((h, w)); a = 1; t = 0
    for k in range(oct):
        n = max(1, e / 2 ** k); gw, gh = int(w / n) + 3, int(h / n) + 3; g = r.random((gh, gw)); y, x = np.mgrid[0:h, 0:w]; x = x / n; y = y / n; i, j = x.astype(int), y.astype(int); u, v = x - i, y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v)
        o += a * ((g[j, i] * (1 - u) + g[j, i + 1] * u) * (1 - v) + (g[j + 1, i] * (1 - u) + g[j + 1, i + 1] * u) * v); t += a; a *= .5
    return o / t
mez = lambda a, b, t: a + (b - a) * np.clip(t, 0, 1)[..., None]
C = lambda h: np.array(rgb(h), float)
class Lz:                                                   # lienzo en coma flotante; la paleta y la trama, al final
    def __init__(s, w, h): s.w, s.h = w, h; s.c = np.zeros((h, w, 3)); s.y, s.x = np.mgrid[0:h, 0:w].astype(float); s.x += .5; s.y += .5
    def grad(s, P):                                         # P: [(y, color)]
        Y = [p[0] for p in P]; V = np.array([C(p[1]) for p in P])
        for k in range(3): s.c[..., k] = np.interp(s.y, Y, V[:, k])
    def suma(s, m, col): s.c += np.clip(m, 0, None)[..., None] * C(col)
    def cubre(s, m, col): s.c = mez(s.c, C(col), np.asarray(m, float))
    def astros(s, n, sem, y0=0, y1=None, pot=3., tam=True, lim=None):
        r = np.random.default_rng(sem); y1 = y1 or s.h; K = ['#ffffff', '#cfe0ff', '#ffe9c4', '#ffd0b0', '#a9c4ff']
        for _ in range(n):
            x, y = int(r.integers(s.w)), int(r.integers(y0, y1)); b = r.random() ** pot
            if lim is not None and not lim[y, x]: continue
            q = C(K[r.integers(5)]); s.c[y, x] = mez(s.c[y, x], q, np.array(.18 + .82 * b))
            if tam and b > .82:
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    if 0 <= x + dx < s.w and 0 <= y + dy < s.h: s.c[y + dy, x + dx] = mez(s.c[y + dy, x + dx], q, np.array(.42))
    def final(s, n=64, trama=16):
        b = np.tile(B4, (s.h // 4 + 1, s.w // 4 + 1))[:s.h, :s.w]; im = Image.fromarray(np.clip(s.c + (b[..., None] - .5) * trama, 0, 255).astype(np.uint8)); return im.quantize(n, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
PAL = ['#070b26', '#0b1338', '#101c4e', '#172865', '#22357c', '#33458f', '#4a55aa', '#676bc6', '#8a86dd', '#b0a6f0', '#d6cdfb', '#f8f3ff', '#2f2f73', '#47357f', '#643d88', '#87498c', '#ab5786', '#cf6d7e', '#ffe3ae', '#c98fd8', '#7a4fa0', '#41306b']
def pixela(L, pal=PAL, amp=30):                               # color más cercano de una paleta corta, con trama de Bayer a la vista
    b = np.tile(B4, (L.h // 4 + 1, L.w // 4 + 1))[:L.h, :L.w]; V = np.array([rgb(k) for k in pal], float); X = L.c + (b[..., None] - .5) * amp; w = np.array([.9, 1.2, .8]); d = ((X[:, :, None, :] - V[None, None]) ** 2 * w).sum(-1); k = d.argmin(-1).astype(np.uint8)
    im = Image.fromarray(k, 'P'); im.putpalette([v for q in pal for v in rgb(q)]); return im
def galaxia(L, cx, cy, R, inc=.42, giro=-24, brazos=2, sem=5, k=1.):   # espiral logarítmica con polvo y cúmulos
    a = np.radians(giro); x, y = L.x - cx, L.y - cy; u = x * np.cos(a) + y * np.sin(a); v = (-x * np.sin(a) + y * np.cos(a)) / inc; r = np.hypot(u, v) / R; t = np.arctan2(v, u); n = ruido(L.w, L.h, max(6, R / 5), sem); f = brazos * (t - 3.1 * np.log(r + .06)) + 2.2 * (n - .5)
    arm = (.5 + .5 * np.cos(f)) ** 2.2; dis = np.exp(-r * 2.6) * (r < 1.6); L.suma(k * dis * (.35 + 1.15 * arm) * np.clip(1.25 - r * .75, 0, 1), '#8fa8ff'); L.suma(k * .75 * dis * arm * (n > .52) * (r > .16), '#ff8fc4'); L.suma(k * 1.05 * np.exp(-(r / .17) ** 2) + k * .5 * np.exp(-r * 7), '#ffe3ae')
    pol = (.5 + .5 * np.cos(f + 1.25)) ** 5 * np.exp(-r * 1.6) * (r > .1) * (r < 1); L.c *= 1 - .5 * k * np.clip(pol, 0, 1)[..., None]
def via(L, x0, y0, g, anc, k=1., sem=3, y1=1e9):               # banda de la Vía Láctea
    a = np.radians(g); u = (L.x - x0) * np.cos(a) + (L.y - y0) * np.sin(a); v = -(L.x - x0) * np.sin(a) + (L.y - y0) * np.cos(a); n = ruido(L.w, L.h, 46, sem, 6); m = ruido(L.w, L.h, 20, sem + 1, 5); v = v + (n - .5) * anc * .9; w = anc * (1 + .5 * np.exp(-(u / (anc * 2.2)) ** 2)); b = np.exp(-(v / w) ** 2)
    L.suma(k * .62 * b * (.45 + n), '#5f74d8'); L.suma(k * .55 * np.exp(-(v / (w * .55)) ** 2) * (.3 + 1.1 * m), '#c79be8'); L.suma(k * .8 * np.exp(-(v / (w * .34)) ** 2 - (u / (anc * 3)) ** 2) * (.4 + m), '#ffd9a8')
    gr = np.exp(-((v + (m - .5) * w * .8) / (w * .17)) ** 2) * np.clip((n - .36) * 4, 0, 1); L.c *= 1 - .72 * k * np.clip(gr, 0, 1)[..., None]; return b
# ---- la ciudad, en siluetas de piedra iluminada
P = dict(o='#5d3413', s='#8f5420', m='#c27f32', c='#e6ae58', l='#ffd98c', t='#7d3a22', T='#a3512c', v='#2a160f')
class Ciudad:
    def __init__(s, w, h): s.p = Pix(w, h); s.w, s.h = w, h
    def r(s, x, y, w, h, c): s.p.pon((s.p.X > x) & (s.p.X < x + w) & (s.p.Y > y) & (s.p.Y < y + h), P.get(c, c))
    def muro(s, x, y, w, h):                                  # luz desde abajo a la izquierda, como los focos
        m = (s.p.X > x) & (s.p.X < x + w) & (s.p.Y > y) & (s.p.Y < y + h); v = .28 + .5 * (s.p.Y - y) / h + .3 * (1 - (s.p.X - x) / w) ** 2; s.p.rampa(m, v, [P[k] for k in 'osmcl'], .55)
    def pinac(s, x, y, h=5): s.r(x, y - h, 1, h, 'c'); s.r(x - .1, y - h - 1, 1, 1, 'l')
    def tejado(s, x, y, w, h): s.p.rampa(s.p.poli([(x - 1, y), (x + w + 1, y), (x + w - h, y - h), (x + h, y - h)]), .35 + .5 * (1 - (s.p.X - x) / w), [P['v'], P['t'], P['T'], '#c26a38'], .6)
    def cupula(s, x, y, r, h, tam=True):
        if tam:
            s.muro(x - r, y - h * .55, 2 * r, h * .55 + 1)
            for i in range(int(-r) + 1, int(r), 3): s.r(x + i, y - h * .45, 1, h * .34, 'v')
            y -= h * .55
        m = s.p.eli(x, y, r, r * 1.12) & (s.p.Y < y + .5); s.p.bola(m, x, y, r, r * 1.2, [P[k] for k in 'osmcl'], (-.7, -.2, .6)); 
        for i in (-.5, 0, .5): s.p.pon(m & (np.abs(s.p.X - x - i * r * np.sqrt(np.clip(1 - ((s.p.Y - y) / (r * 1.12)) ** 2, 0, 1))) < .5), P['s'])
        s.muro(x - 2, y - r * 1.12 - 4, 4, 5); s.p.pon(s.p.eli(x, y - r * 1.12 - 4, 2, 2.4), P['c']); s.r(x - .5, y - r * 1.12 - 11, 1, 6, 'l')
    def torre(s, x, y, w, h):                                 # la torre de las campanas
        s.muro(x, y - h, w, h)
        for k, f in enumerate((.1, .3, .55)): s.r(x - 1, y - h * (1 - f) - 1, w + 2, 1, 'l' if k else 'c')
        for i in range(3): s.r(x + 2 + i * (w - 4) / 3 + .4, y - h * .88, 2, h * .13, 'v'); s.r(x + 2 + i * (w - 4) / 3 + .4, y - h * .64, 2, h * .15, 'v')
        s.r(x + w / 2 - 1, y - h * .3, 2, 4, 'v')
        for i in range(0, int(w) + 1, 3): s.pinac(x + i, y - h, 3)
        s.muro(x + 3, y - h - 9, w - 6, 9); s.r(x + 5, y - h - 7, 2, 5, 'v'); s.r(x + w - 7, y - h - 7, 2, 5, 'v'); s.cupula(x + w / 2, y - h - 9, (w - 6) / 2, 0, False)
    def casa(s, x, y, w, h, sem=0):
        s.muro(x, y - h, w, h); s.tejado(x, y - h, w, 3); r = np.random.default_rng(sem)
        for i in range(int(x) + 2, int(x + w) - 2, 4):
            for j in range(int(y - h) + 3, int(y) - 3, 6):
                if r.random() < .7: s.r(i, j, 2, 3, '#ffe9a0' if r.random() < .35 else 'v')
def catedral(c, x, y):                                       # perfil visto desde el río
    c.muro(x, y - 26, 104, 26); c.tejado(x, y - 26, 104, 4)
    for i in range(6): c.r(x + 8 + i * 16, y - 19, 3, 11, 'v'); c.r(x + 8.5 + i * 16, y - 20, 2, 1, 'v'); c.muro(x + 15 + i * 16, y - 31, 3, 31); c.pinac(x + 16 + i * 16, y - 31, 6)
    c.muro(x + 20, y - 42, 70, 16); c.tejado(x + 20, y - 42, 70, 3)
    for i in range(9): c.pinac(x + 21 + i * 8.5, y - 44, 4)
    for i in range(7): c.r(x + 25 + i * 9, y - 39, 3, 7, 'v')
    c.cupula(x + 60, y - 43, 12, 17); c.torre(x - 17, y, 19, 74); c.muro(x + 104, y - 18, 22, 18); c.tejado(x + 104, y - 18, 22, 3); c.cupula(x + 114, y - 19, 7, 9)   # la cúpula nueva, la torre y la torre del Gallo
def clerecia(c, x, y):
    c.muro(x, y - 34, 40, 34); c.tejado(x, y - 34, 40, 3)
    for k in (2, 27): c.torre(x + k, y, 11, 50)
    c.cupula(x + 20, y - 37, 7, 10)
def cielo(w=480, h=400, sem=1):                              # solo el cielo: la ciudad, el agua y lo que se mueve van en otras capas
    L = Lz(w, h); L.grad([(0, '#060920'), (h * .36, '#0a1237'), (h * .62, '#141f5a'), (h * .8, '#2b327f'), (h * .92, '#5b3f8c'), (h, '#b8597a')])
    via(L, 292, 226, -40, 41, .9, sem + 2); galaxia(L, w * .815, h * .665, 38, .46, -26, 2, 7, 1.05); return L       # las estrellas se pintan en vivo
HOJA = ['.hl..', 'hllm.', 'lmmmd', '.mdd.']                  # racimo de hojas; el árbol se teje con racimos, de arriba abajo
TV = ['#8fc06a', '#4f9158', '#2c6b4c', '#1a4a44', '#12333c']
def teje(p, F, cx, y, luz=0):                                 # F: anchos (en racimos) de cada fila
    q = Pix(p.w, p.h); n = len(F)
    for j, k in enumerate(F):
        for i in range(k):
            X = int(cx - 2 + (i - (k - 1) / 2) * 3.4 + (j % 2) * .5); Y = int(y + j * 2.6); s = luz + (1 if i > k * .55 else 0) + (1 if j > n * .55 else 0) + (1 if j > n * .82 else 0)
            for v, f in enumerate(HOJA):
                for u, t in enumerate(f):
                    if t != '.': q.px([(X + u, Y + v)], TV[min(4, 'hlmd'.index(t) + s)])
    return q
def arbol(p, x, y, k=0, luz=0):                               # tres portes: redondo, ancho y mata
    F = ([1, 3, 4, 4, 3, 2], [2, 4, 5, 5, 4], [2, 3, 3])[k]; h = int(len(F) * 2.6) + 2; t = (5, 4, 0)[k]; q = teje(p, F, x, y - t - h, luz)
    if t: q.px([(int(x) + i, int(y) - j) for i in (0, 1) for j in range(1, t + 1)], '#6b4133'); q.px([(int(x) + 1, int(y) - j) for j in range(1, t + 1)], '#3d2630')
    q.borde('#0b1730'); p.pega(q, 0, 0)
def chopo(p, x, y, n=8, luz=0):                               # los chopos del Tormes
    F = [1, 1, 2, 2, 2, 2, 2, 1] if n >= 8 else [1, 2, 2, 2, 1]; h = int(len(F) * 2.6) + 2; q = teje(p, F, x, y - 4 - h, luz); q.px([(int(x), int(y) - j) for j in range(1, 6)], '#6b4133'); q.borde('#0b1730'); p.pega(q, 0, 0)
def ciudad(w=480, h=150):                                    # silueta con el puente; y = h - 11 es la línea del agua
    c = Ciudad(w, h); y = h - 14
    for i, (x, a, b) in enumerate([(-4, 24, 12), (17, 20, 9), (34, 26, 11), (57, 22, 15), (76, 24, 12), (97, 20, 17), (114, 24, 13)]): c.casa(x, y, a, b, i)
    clerecia(c, 148, y - 5); [c.casa(x, y, a, b, 20 + i) for i, (x, a, b) in enumerate([(134, 24, 12), (155, 22, 9), (174, 26, 13), (198, 22, 10), (218, 20, 14)])]
    catedral(c, 262, y - 6); [c.casa(x, y, a, b, 40 + i) for i, (x, a, b) in enumerate([(236, 24, 9), (258, 26, 7), (282, 22, 10), (302, 30, 7), (330, 24, 9), (352, 26, 8), (376, 22, 12), (396, 26, 9), (420, 24, 13), (442, 22, 10), (462, 24, 14)])]
    p = c.p; y0 = h - 14; n = 11; e = 25.4; an = n * e         # puente romano
    pt = (p.X < an) & (p.Y > y0 - 4) & (p.Y < y0 + 14)
    for i in range(n): pt &= ~p.eli(e * (i + .5), y0 + 14, e * .36, 13)
    ojo = (p.X < an) & (p.Y > y0 - 4) & ~pt; p.a[ojo] = 0; p.rampa(pt, .74 - (p.Y - y0) / 26 + .1 * ((p.X // 3 + p.Y // 2) % 2), [P['o'], P['s'], P['m'], P['c']], .5); p.pon((p.X < an + 2) & (p.Y > y0 - 5) & (p.Y < y0 - 4), P['l'])
    for i in range(1, n): x = e * i; m = (np.abs(p.X - x) < 3.2 - np.clip(y0 + 3 - p.Y, 0, 9) * .4) & (p.Y > y0 + 1); p.rampa(m, .45 + .25 * (p.X < x), [P['s'], P['m'], P['c']], .4)
    m = (p.X > an) & (p.Y > y0 - 2); p.rampa(m, .5 - (p.Y - y0) / 30, ['#2a1c33', '#4a2c37', '#6b4133', '#8f5420'], .6); r = np.random.default_rng(8)   # muralla de la orilla y arboleda
    for x in range(int(an) + 4, w, 9): p.pon((np.abs(p.X - x - r.integers(3)) < .6) & (p.Y > y0) & (p.Y < y0 + 5), '#3a2430')
    for x, n in ((an + 9, 8), (an + 17, 5), (an + 58, 5), (an + 79, 8), (an + 87, 8), (an + 131, 5), (an + 158, 8), (an + 192, 5), (an + 200, 8)): chopo(p, x, h - 3, n, 1)
    for x, k in ((an + 32, 1), (an + 47, 0), (an + 69, 0), (an + 104, 1), (an + 119, 0), (an + 144, 0), (an + 175, 1)): arbol(p, x, h - 2, k)
    for x in (an + 24, an + 62, an + 97, an + 137, an + 151, an + 187): arbol(p, x, h - 1, 2, 1)
    for x in (an + 40, an + 92, an + 125, an + 166):         # farolas
        q = Pix(w, h); q.px([(int(x), h - 3 - j) for j in range(11)], '#46507e'); q.px([(int(x) - 1, h - 3), (int(x) + 1, h - 3)], '#46507e'); q.px([(int(x) + i, h - 15 + j) for i in (-1, 0, 1) for j in range(3)], '#ffe08a'); q.px([(int(x), h - 14)], '#fff8dc'); q.px([(int(x) + i, h - 16) for i in (-1, 0, 1)], '#46507e'); q.borde('#0b1730'); p.pega(q, 0, 0)
    chopo(p, 124, y0 - 3, 5, 1); arbol(p, 133, y0 - 3, 2, 1)
    return p
def orilla(w=480, h=64, sem=4):                               # hierba de primer plano, con juncos y flores
    p = Pix(w, h); n = ruido(w, 1, 60, sem)[0]; b = 13 + (n - .5) * 9; r = np.random.default_rng(sem); m = p.Y > b[None, :]
    p.rampa(m, .92 - (p.Y - b[None, :]) / 26, ['#070d22', '#0b1730', '#10273b', '#173d45', '#2a5c4b'], .9)
    for x in range(0, w):
        if r.random() < .62: k = int(r.integers(1, 5)); y = int(b[x]); p.px([(x + (1 if j > 2 and r.random() < .5 else 0), y - j) for j in range(k)], '#2f6650' if r.random() < .3 else '#173d45')
    for _ in range(26): x = int(r.integers(w)); y = int(b[x]) + int(r.integers(3, 12)); q = ['#ffd98c', '#ff9fb9', '#c9b6ff', '#fff4df'][r.integers(4)]; p.px([(x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)], q); p.px([(x, y)], '#e6ae58')
    return p
def loma(L, y0, x1, sem=2):                                    # primer plano, con hierba
    b = y0 + 10 * (L.x[0] / x1) ** 2 * 2 + (ruido(L.w, 1, 30, sem)[0] - .5) * 6; r = np.random.default_rng(sem); b = b - (r.random(L.w) < .35) * r.integers(1, 4, L.w); m = L.y > b[None, :]; d = np.clip((L.y - b[None, :]) / 26, 0, 1); L.c[m] = mez(np.broadcast_to(C('#1c2a3a'), L.c.shape), C('#060a18'), d)[m]
if __name__ == '__main__':
    d = sys.argv[1]; pixela(cielo()).save(d + 'cielo.png', optimize=True); ciudad().img().quantize(48, method=Image.Quantize.FASTOCTREE).save(d + 'ciudad.png', optimize=True); orilla().guarda(d + 'orilla.png')
