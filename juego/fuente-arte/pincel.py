# Pincel de pixel art: manchas planas de borde irregular, trazos sueltos y filo de luz. Nada de degradados ni volúmenes.
import math, numpy as np
from PIL import Image
rgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
RNG = np.random.default_rng
def campo(w, h, ex, ey, s, oct=4, f=.5):                      # ruido de valor, con escala distinta a lo ancho y a lo alto
    r = RNG(s); o = np.zeros((h, w)); a = 1; t = 0; Y, X = np.mgrid[0:h, 0:w]
    for k in range(oct):
        nx, ny = max(1., ex / 2 ** k), max(1., ey / 2 ** k); g = r.random((int(h / ny) + 3, int(w / nx) + 3)); x, y = X / nx, Y / ny; i, j = x.astype(int), y.astype(int); u, v = x - i, y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v)
        o += a * ((g[j, i] * (1 - u) + g[j, i + 1] * u) * (1 - v) + (g[j + 1, i] * (1 - u) + g[j + 1, i + 1] * u) * v); t += a; a *= f
    return o / t
def eq(n): r = np.empty(n.size); r[np.argsort(n, None)] = np.arange(n.size); return (r / n.size).reshape(n.shape)       # reparte: el umbral pasa a ser la fracción cubierta
def bulto(w, h, e, s, oct=4): o = 0; t = 0; a = 1                # contorno de coliflor: lóbulos hacia fuera
def bulto(w, h, e, s, oct=4):
    o = np.zeros((h, w)); t = 0; a = 1.
    for k in range(oct): o += a * np.abs(2 * campo(w, h, e / 2 ** k, e / 2 ** k, s + 7 * k, 1) - 1); t += a; a *= .55
    return 1 - o / t
def racha(w, h, sem, lon=8):                                   # umbral a pinceladas horizontales
    r = RNG(sem); T = np.zeros((h, w))
    for y in range(h):
        x = -int(r.integers(0, lon + 1))
        while x < w: l = int(2 + r.exponential(lon)); T[y, max(x, 0):max(x + l, 0)] = r.random(); x += l
    return T
def corre(M, dx, dy, v=False):                                 # desplaza una máscara sin dar la vuelta
    dx, dy = int(round(dx)), int(round(dy)); N = np.full_like(M, v); h, w = M.shape
    if abs(dx) < w and abs(dy) < h: N[max(dy, 0):h + min(dy, 0), max(dx, 0):w + min(dx, 0)] = M[max(-dy, 0):h + min(-dy, 0), max(-dx, 0):w + min(-dx, 0)]
    return N
def hasta(M, dx, dy, n=30):                                    # a cuántos pasos está el borde yendo hacia la luz
    D = np.full(M.shape, float(n)); 
    for k in range(n, 0, -1): D[~corre(M, -dx * k, -dy * k, True)] = k
    D[~M] = 0; return D
class Tela:
    def __init__(s, w, h, fondo=None):
        s.w, s.h = w, h; s.a = np.zeros((h, w, 4), np.uint8); s.Y, s.X = np.mgrid[0:h, 0:w].astype(float); s.X += .5; s.Y += .5
        if fondo: s.a[:] = (*rgb(fondo), 255)
    def pon(s, m, c): s.a[m] = (*rgb(c), 255)
    def tonos(s, m, k, R): s.a[m] = np.array([(*rgb(c), 255) for c in R], np.uint8)[np.clip(k, 0, len(R) - 1).astype(int)][m]
    def solido(s): return s.a[..., 3] > 0
    def px(s, x, y, c):
        x, y = int(math.floor(x)), int(math.floor(y))
        if 0 <= x < s.w and 0 <= y < s.h: s.a[y, x] = (*rgb(c), 255)
    def b(s, x, y, w, h, c): f = math.floor; s.a[max(f(y + .5), 0):max(f(y + h + .5), 0), max(f(x + .5), 0):max(f(x + w + .5), 0)] = (*rgb(c), 255)
    def poli(s, P):
        d = np.zeros((s.h, s.w), bool)
        for (x1, y1), (x2, y2) in zip(P, P[1:] + P[:1]):
            if y1 != y2: d ^= ((y1 > s.Y) != (y2 > s.Y)) & (s.X < (x2 - x1) * (s.Y - y1) / (y2 - y1) + x1)
        return d
    def trazos(s, m, n, lon, ang, R, sem=1, gr=1, pref=None):  # n pinceladas dentro de m; ang y lon admiten (mín, máx); pref elige el color
        r = RNG(sem); yy, xx = np.nonzero(m)
        if not len(yy): return
        for i in r.integers(0, len(yy), n):
            x, y = float(xx[i]), float(yy[i]); g = r.uniform(*ang) if isinstance(ang, tuple) else ang; l = r.uniform(*lon) if isinstance(lon, tuple) else lon; q = pref[yy[i], xx[i]] if pref is not None else r.random(); c = R[int(min(max(q, 0), .9999) * len(R))]
            if c is None: continue
            c = (*rgb(c), 255); dx, dy = math.cos(g), math.sin(g); k = max(abs(dx), abs(dy)); dx /= k; dy /= k
            for j in range(max(1, int(l * k))):
                X, Y = int(x + dx * j + .5), int(y + dy * j + .5)
                if 0 <= X < s.w and 0 <= Y < s.h and m[Y, X]:
                    s.a[Y, X] = c
                    if gr > 1 and 0 < j < l * k - 1 and Y + 1 < s.h and m[Y + 1, X]: s.a[Y + 1, X] = c
    def filo(s, M, dx, dy, c, k=.7, sem=5, gr=1, e=7):          # filo de luz roto en el canto que mira al resplandor
        n = eq(campo(s.w, s.h, e, e, sem, 3)); b = np.zeros_like(M)
        for g in range(1, gr + 1): b |= M & ~corre(M, -dx * g, -dy * g, False)
        s.pon(b & (n < k), c)
    def pega(s, o, x=0, y=0):
        x, y = int(x), int(y); h, w = o.a.shape[:2]; x0, y0, x1, y1 = max(x, 0), max(y, 0), min(x + w, s.w), min(y + h, s.h)
        if x1 > x0 and y1 > y0: q = o.a[y0 - y:y1 - y, x0 - x:x1 - x]; m = q[..., 3] > 0; s.a[y0:y1, x0:x1][m] = q[m]
    def img(s): return Image.fromarray(s.a, 'RGBA')
    def guarda(s, f, n=None): i = s.img(); (i.quantize(n, method=Image.Quantize.FASTOCTREE, dither=0) if n else i).save(f, optimize=True)
def hoja_borde(M, sem, k=.5, e=2):                              # deshilacha un contorno en hojas de uno o dos píxeles
    r = RNG(sem); N = M.copy(); F = np.zeros_like(M)
    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)): F |= corre(M, dx, dy) & ~M
    yy, xx = np.nonzero(F)
    for x, y in zip(xx, yy):
        if r.random() < k:
            dx, dy = r.integers(-e, e + 1), r.integers(-e, e + 2)
            for a, b in ((0, 0), (1, 0), (0, 1)) if r.random() < .5 else ((0, 0),):
                X, Y = x + dx + a, y + dy + b
                if 0 <= X < M.shape[1] and 0 <= Y < M.shape[0]: N[Y, X] = True
    I = M & (corre(~M, 1, 0) | corre(~M, -1, 0) | corre(~M, 0, 1) | corre(~M, 0, -1)); N[I & (r.random(M.shape) < k * .55)] = False; return N
