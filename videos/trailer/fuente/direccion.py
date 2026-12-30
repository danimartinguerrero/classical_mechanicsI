# La dirección, al final del tráiler: un buscador donde se escribe letra a letra eppursicroa.github.io.
import json, math, os, numpy as np
from cine import *
from pincel import RNG
SALE, ESCRIBE, CADA, INTRO = 2218, 2232, 3.5, 2316                            # sale la caja · primera letra · fotogramas por letra (una fusa) · se pulsa «intro»
X, Y, WB, HB, Z = 18, 106, 234, 30, 4                                         # la caja, en casillas de cuatro píxeles
LUPA = ['..####...', '.#....#..', '#..##..#.', '#.#....#.', '#......#.', '#......#.', '.#....#..', '..#####..', '......###', '.......##']
def caja():
    M = np.zeros((HB + 4, WB, 4), np.uint8)
    def f(x, y, w, h, c, a=255): M[y:y + h, x:x + w] = (*rgb(c), a)
    for x, y, w, h in ((3, 0, WB - 6, HB), (1, 1, WB - 2, HB - 2), (0, 3, WB, HB - 6)): f(x, y + 2, w, h, '#0a0636')
    for x, y, w, h in ((3, 0, WB - 6, HB), (1, 1, WB - 2, HB - 2), (0, 3, WB, HB - 6)): f(x, y, w, h, '#1a0f33')
    for x, y, w, h in ((4, 2, WB - 8, HB - 4), (3, 3, WB - 6, HB - 6), (2, 4, WB - 4, HB - 8)): f(x, y, w, h, '#fff6e2')
    f(4, HB - 3, WB - 8, 1, '#e8cfa6'); f(4, 2, WB - 8, 1, '#ffffff')
    for j, l in enumerate(LUPA): [f(10 + i, 10 + j, 1, 1, '#c9683f') for i, c in enumerate(l) if c == '#']
    return M
CAJA = caja(); _t = None
def texto():
    global _t
    if _t is None: d = os.environ.get('TOMAS_', os.path.join(AQUI, 'tomas/')); _t = lee(d + 'dir.png'), json.load(open(d + 'dir.json'))
    return _t
def letras(f): return max(0, min(21, int((f - ESCRIBE) // CADA) + 1))
def pinta(D, f):
    if f < SALE: return
    u = (f - SALE) / FPS; k = .72 + .28 * muelle(u + 1 / 60, 20, .5); al = lim((f - SALE + 1) / 4); cx, cy = 540, (Y + HB / 2) * Z; v = f - INTRO; k *= 1 - .045 * math.exp(-v / 5) * math.cos(v * .55) if v >= 0 else 1; pega(D, CAJA, cx - WB * Z * k / 2, cy - HB * Z * k / 2, Z * k, al)
    S, P = texto(); n = letras(f); x0 = (X + 25) * Z; y0 = Y * Z + 11; e = x0 + (P['x'][n - 1] if n else 0) + 7
    if n: T = S[:, :60 + math.ceil(P['x'][n - 1])]; b = k if v >= 0 else 1; pega(D, T, cx + (x0 - 60 - cx) * b, cy + (y0 - 60 - cy) * b, b)
    if SALE + 5 < f < INTRO and (n or (f - SALE) % 60 < 40): D[int(cy - 38):int(cy + 38), int(e):int(e) + 8] = rgb('#c9683f')
    if 0 <= v < 26:                                                            # al pulsar «intro» saltan chispas de los bordes
        r = RNG(9); L = []
        for i in range(54): a = i / 54 * math.tau; x1, y1 = cx / 4 + math.cos(a) * WB * .52, cy / 4 + math.sin(a) * HB * .62; q = sale(v / 26, 2) * r.uniform(6, 26); g = 1 + int(r.random() < .3); L.append((math.floor(x1 + math.cos(a) * q * .7), math.floor(y1 + math.sin(a) * q + 9 * (v / 26) ** 2), g, g, *rgb(('#ffd98c', '#fff3c8', '#c9b6ff', '#69c46a')[i % 4]), (1 - v / 26) ** 1.2))
        trazos(D, L, 4)
