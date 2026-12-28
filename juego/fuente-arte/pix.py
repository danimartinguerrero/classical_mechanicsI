# Lienzo de pixel art: máscaras, volúmenes con rampas de color y trama, contornos y guardado.
import numpy as np
from PIL import Image
B4 = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16 + 1 / 32
rgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))

class Pix:
    def __init__(s, w, h):
        s.w, s.h = w, h; s.a = np.zeros((h, w, 4), np.uint8); s.Y, s.X = np.mgrid[0:h, 0:w].astype(float); s.X += .5; s.Y += .5
    # máscaras
    def eli(s, cx, cy, rx, ry, g=0):
        c, n = np.cos(np.radians(g)), np.sin(np.radians(g)); x, y = s.X - cx, s.Y - cy
        return ((x * c + y * n) / rx) ** 2 + ((-x * n + y * c) / ry) ** 2 <= 1
    def rec(s, x0, y0, x1, y1): return (s.X > x0) & (s.X < x1) & (s.Y > y0) & (s.Y < y1)
    def poli(s, P):
        d = np.zeros((s.h, s.w), bool); n = len(P)
        for i in range(n):
            (x1, y1), (x2, y2) = P[i], P[(i + 1) % n]
            if y1 == y2: continue
            c = ((y1 > s.Y) != (y2 > s.Y)) & (s.X < (x2 - x1) * (s.Y - y1) / (y2 - y1) + x1); d ^= c
        return d
    # color
    def pon(s, m, c): s.a[m] = (*rgb(c), 255)
    def quita(s, m): s.a[m] = 0
    def px(s, L, c):
        for x, y in L:
            if 0 <= x < s.w and 0 <= y < s.h: s.a[y, x] = (*rgb(c), 255)
    def rampa(s, m, v, R, trama=.5):           # v en [0, 1]: oscuro → claro
        n = len(R); t = np.clip(v, 0, .9999) * n; b = np.tile(B4, (s.h // 4 + 1, s.w // 4 + 1))[:s.h, :s.w]
        k = np.clip(np.floor(t + (b - .5) * trama), 0, n - 1).astype(int)
        for i, c in enumerate(R): s.a[m & (k == i)] = (*rgb(c), 255)
    def bola(s, m, cx, cy, rx, ry, R, luz=(-.5, -.65, .58), trama=.5, amb=.12, g=0):   # sombreado de elipsoide
        c, n = np.cos(np.radians(g)), np.sin(np.radians(g)); X, Y = s.X - cx, s.Y - cy; x, y = (X * c + Y * n) / rx, (-X * n + Y * c) / ry
        z = np.sqrt(np.clip(1 - x * x - y * y, 0, 1)); nx, ny = x * c - y * n, x * n + y * c; L = np.array(luz) / np.linalg.norm(luz)
        s.rampa(m, amb + (1 - amb) * np.clip(nx * L[0] + ny * L[1] + z * L[2], 0, 1), R, trama)
    def solido(s): return s.a[..., 3] > 0
    def borde(s, c, fuera=True, m=None):
        o = s.solido() if m is None else m; v = np.zeros_like(o); v[1:] |= o[:-1]; v[:-1] |= o[1:]; v[:, 1:] |= o[:, :-1]; v[:, :-1] |= o[:, 1:]
        s.pon(v & ~o if fuera else o & ~(np.pad(o, 1)[2:, 1:-1] & np.pad(o, 1)[:-2, 1:-1] & np.pad(o, 1)[1:-1, 2:] & np.pad(o, 1)[1:-1, :-2]), c)
    def pega(s, o, x, y):
        for j in range(o.h):
            for i in range(o.w):
                if o.a[j, i, 3] and 0 <= y + j < s.h and 0 <= x + i < s.w: s.a[y + j, x + i] = o.a[j, i]
    def espejo(s): s.a = s.a[:, ::-1].copy(); return s
    def img(s): return Image.fromarray(s.a, 'RGBA')
    def guarda(s, f): s.img().save(f, optimize=True)

def muestra(L, f, z=8, fondo='#dfa64a', col=None):
    col = col or len(L); im = [p.img() if isinstance(p, Pix) else p for p in L]; w = max(i.width for i in im) + 2; h = max(i.height for i in im) + 2; r = -(-len(im) // col)
    M = Image.new('RGB', (w * col, h * r), rgb(fondo))
    for k, i in enumerate(im): M.paste(i, ((k % col) * w + 1, (k // col) * h + 1), i)
    M.resize((M.width * z, M.height * z), 0).save(f)
