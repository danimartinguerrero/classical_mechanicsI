# Relieves de piedra de Villamayor a partir de mapas de altura: 28 × 28
from pix import *
S = ['#6e4015', '#8f5a20', '#b27a32', '#cf9843', '#e2b05a', '#f0c87c', '#fbe3a6']
N = 28
class Rel:
    def __init__(s, w=N, h=N): s.p = Pix(w, h); s.z = np.zeros((h, w)); s.w, s.h = w, h
    def e(s, cx, cy, rx, ry, a=3., g=0, modo='max', base=0.):          # cúpula
        c, n = np.cos(np.radians(g)), np.sin(np.radians(g)); x, y = s.p.X - cx, s.p.Y - cy; q = 1 - ((x * c + y * n) / rx) ** 2 - ((-x * n + y * c) / ry) ** 2; d = np.where(q > 0, base + a * np.sqrt(np.clip(q, 0, 1)), 0)
        if modo == 'max': s.z = np.maximum(s.z, d)
        elif modo == 'mas': s.z += d
        else: s.z -= np.where(q > 0, a * np.sqrt(np.clip(q, 0, 1)), 0)
    def m(s, mask, a, modo='max'): s.z = np.where(mask, np.maximum(s.z, a) if modo == 'max' else s.z + a, s.z)
    def aro(s, cx, cy, r, g, a, ry=None):                              # toro
        ry = ry or r; d = np.hypot((s.p.X - cx) / r, (s.p.Y - cy) / ry); t = 1 - ((d - 1) * min(r, ry) / g) ** 2; s.z = np.maximum(s.z, np.where(t > 0, a * np.sqrt(np.clip(t, 0, 1)), 0))
    def linea(s, P, g, a):                                              # cordón
        d = np.full((s.h, s.w), 1e9)
        for (x1, y1), (x2, y2) in zip(P, P[1:]):
            L = max((x2 - x1) ** 2 + (y2 - y1) ** 2, 1e-6); t = np.clip(((s.p.X - x1) * (x2 - x1) + (s.p.Y - y1) * (y2 - y1)) / L, 0, 1); d = np.minimum(d, np.hypot(s.p.X - x1 - t * (x2 - x1), s.p.Y - y1 - t * (y2 - y1)))
        t = 1 - (d / g) ** 2; s.z = np.maximum(s.z, np.where(t > 0, a * np.sqrt(np.clip(t, 0, 1)), 0))
    def pinta(s, trama=.35, base=.46, k=.34, R=S):
        gy, gx = np.gradient(s.z); L = base + k * (gx * .62 + gy * .78); so = np.zeros_like(s.z)
        for d in (1, 2): so = np.maximum(so, np.pad(s.z, d)[d - 1 if d == 1 else 0:, d - 1 if d == 1 else 0:][:s.h, :s.w] - s.z - d * .9)   # sombra arrojada
        L = L - .16 * np.clip(so, 0, 1.6) + .035 * np.clip(s.z, 0, 4); s.p.rampa(np.ones_like(s.z, bool), L, R, trama); return s.p
def marco(r):
    w, h = r.w, r.h; X, Y = r.p.X, r.p.Y; d = np.minimum(np.minimum(X, w - X), np.minimum(Y, h - Y)); r.z = np.maximum(r.z, np.where(d < 1.2, 1.6, np.where(d < 2.2, .9, 0)))
E = {}
def rel(f): E[f.__name__] = f; return f
@rel
def concha(r):
    import math
    r.e(14, 13.5, 11, 9.8, 2.2)
    for i in range(-3, 4): a = math.radians(i * 21); r.linea([(14 + 2 * math.sin(a), 21.5), (14 + 11 * math.sin(a), 22 - 17 * math.cos(a))], 1.5, 3.6)
    for i in range(-3, 3): a = math.radians((i + .5) * 21); r.m(np.hypot(r.p.X - 14 - 12 * math.sin(a), r.p.Y - 22 + 17.6 * math.cos(a)) < 1.3, -2.2, 'mas')
    r.linea([(9.5, 23), (18.5, 23)], 1.9, 3.4)
@rel
def medallon(r):
    r.aro(14, 14, 11.2, 1.6, 2.4); r.z = np.where(np.hypot(r.p.X - 14, r.p.Y - 14) < 9.4, 0, r.z)
    r.e(13, 24.5, 6.6, 4.6, 2.4); r.linea([(13, 15), (13, 21)], 2.4, 2.8); r.e(12.6, 11, 4.4, 5, 3.6); r.linea([(16.4, 10.4), (18.4, 12.6), (16.4, 13.4)], 1, 3.2); r.linea([(8.4, 7.2), (12.6, 5.6), (17, 7.6)], 1.5, 4.4); r.z = np.where(np.hypot(r.p.X - 14, r.p.Y - 14) > 12.6, 0, r.z)
@rel
def calavera(r, rana=False):
    y = 2.5 if rana else 0
    r.e(14, 12 + y, 8.8, 7.8, 4); r.m(r.p.rec(9.5, 17 + y, 18.5, 22.6 + min(y, 1.4)), 2.2)
    for s in (-1, 1): r.e(14 + s * 3.7, 13.4 + y, 2.6, 2.6, 5.4, modo='menos')
    r.m(r.p.poli([(14, 15.4 + y), (15.8, 18.4 + y), (12.2, 18.4 + y)]), -2.4, 'mas')
    for x in (11, 13.5, 16): r.m(r.p.rec(x, 20 + y, x + 1, 23 + y), -1.3, 'mas')
    if rana:
        r.z = np.where(r.p.Y < 8.2, np.minimum(r.z, 2), r.z)
        for s in (-1, 1): r.e(14 + s * 4, 8.2, 2.9, 1.9, 4.6); r.e(14 + s * 2.4, 3.6, 1.7, 1.7, 5.4)
        r.e(14, 5.6, 4, 2.7, 4.8); r.e(14, 8, 3.6, 2.4, 4.2)
@rel
def flor(r):
    import math
    for i in range(8): a = i * math.pi / 4; r.e(14 + 6.6 * math.cos(a), 14 + 6.6 * math.sin(a), 4.2, 2.7, 2.6, math.degrees(a))
    r.e(14, 14, 3.4, 3.4, 3.6)
@rel
def jarron(r):
    for s in (-1, 1): r.linea([(14 + s * 3, 11), (14 + s * 8, 11.4), (14 + s * 8.4, 15), (14 + s * 4.6, 17)], 1.05, 2.2); r.linea([(14 + s, 8), (14 + s * 4, 4.6), (14 + s * 7.6, 5.8)], 1.2, 2.2)
    r.e(14, 16.4, 5.4, 6, 4); r.m(r.p.rec(12, 8.6, 16, 11.6), 2.4); r.m(r.p.rec(10.4, 8, 17.6, 9.4), 3); r.m(r.p.rec(10, 22.6, 18, 24.6), 2.6); r.e(14, 5, 2, 2.6, 2.8)
@rel
def grifo(r):
    r.e(15, 17, 6.4, 3.6, 3.4); r.linea([(10.6, 15), (9.4, 9.6)], 2.4, 3.4); r.e(8.8, 8, 2.9, 2.6, 3.8); r.linea([(6.4, 8.4), (4.6, 10)], 1, 2.4)
    for k in range(3): r.linea([(13.6 + k * 1.6, 14), (15 + k * 3, 8 - k * .4), (18.6 + k * 2.4, 5.4 + k * 2.2)], 1.05, 3)
    for x in (11, 19): r.linea([(x, 18.6), (x - .6, 23.6), (x - 2.4, 24)], 1.2, 2.8)
    r.linea([(20.6, 17), (24, 15), (23.4, 10.8)], 1, 2.4)
@rel
def atomo(r):
    import math
    for g in (30, 150):
        c, n = math.cos(math.radians(g)), math.sin(math.radians(g)); r.linea([(14 + 12 * math.cos(t) * c - 4.4 * math.sin(t) * n, 14 + 12 * math.cos(t) * n + 4.4 * math.sin(t) * c) for t in np.linspace(0, 2 * math.pi, 48)], .95, 2.4)
    r.e(14, 14, 3.4, 3.4, 5); r.e(23.6, 8.4, 1.7, 1.7, 4); r.e(4.6, 8.6, 1.7, 1.7, 4)
@rel
def saturno(r):
    import math
    r.e(14, 14, 6.6, 6.6, 4.2); r.linea([(14 + 11.4 * math.cos(t) - 1.2 * math.sin(t), 14 - 4.4 * math.cos(t) + 2.6 * math.sin(t)) for t in np.linspace(-.35, math.pi + .35, 30)], 1.25, 5.2)
@rel
def onda(r):
    import math
    for k in (0, 1, 2): r.linea([(x, 8 + 6 * k + 2.6 * math.sin(x * .62 + k)) for x in np.linspace(3, 25, 40)], 1.5, 2.6)
@rel
def pendulo(r):
    r.m(r.p.rec(6, 4, 22, 6.4), 2.6); r.linea([(14, 6), (9, 17)], .9, 2); r.e(8.4, 18.6, 3.9, 3.9, 4)
    import math; r.linea([(14 + 15 * math.sin(a), 6 + 15 * math.cos(a) + 2.4) for a in np.linspace(-.05, .62, 14)], .8, 1.1)
@rel
def iman(r):
    r.linea([(8, 22), (8, 12), (10, 8), (14, 6.4), (18, 8), (20, 12), (20, 22)], 3, 3.2); r.m(r.p.rec(4, 18, 12, 19), -1.6, 'mas'); r.m(r.p.rec(16, 18, 24, 19), -1.6, 'mas')
@rel
def astronauta(r):
    r.e(14, 18.4, 5.2, 5, 3.4)
    for s in (-1, 1): r.linea([(14 + s * 4.4, 16), (14 + s * 8, 13.4 if s > 0 else 20.4)], 1.8, 3); r.linea([(14 + s * 2.6, 22), (14 + s * 3.8, 25.4)], 1.9, 3)
    r.z = np.where(np.hypot(r.p.X - 14, r.p.Y - 9) < 7.2, 0, r.z); r.e(14, 9, 6.2, 6, 4.6); r.m(r.p.eli(14.4, 9.4, 4.1, 3.2), -2.4, 'mas'); r.m(r.p.rec(12, 17, 16, 19.4), 1.4, 'mas')
@rel
def manzana(r):
    r.e(11.4, 16, 6, 7, 3.6); r.e(16.6, 16, 6, 7, 3.6); r.linea([(14, 10), (15.4, 5.4)], .9, 2.6); r.e(18.6, 6.4, 3.2, 1.6, 2.6, -24)
def hecho(n, **k): r = Rel(); E[n](r, **k); marco(r); return r.pinta()
if __name__ == '__main__':
    import sys
    muestra([hecho(n) for n in E] + [hecho('calavera', rana=True)], sys.argv[1], 8, col=7)
