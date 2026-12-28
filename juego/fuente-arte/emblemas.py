# Emblemas de las siete asignaturas y de la rana (24 × 24), astros de El gran salto y el naipe del azar.
import sys; from pincel import *; from logo import R as RANA_, NEG, BLA
N = 24; OSC = '#1a0f33'; X_, Y_ = lambda t: t.X - 12, lambda t: t.Y - 12
def disco(t, x, y, r): return np.hypot(t.X - x, t.Y - y) < r
def orla(t, c=OSC):                                             # contorno de una casilla
    S = t.solido(); V = np.zeros_like(S)
    for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)): V |= corre(S, dx, dy)
    t.pon(V & ~S, c); return t
def raya(t, P, c, g=1):
    for (x0, y0), (x1, y1) in zip(P, P[1:]):
        n = int(max(abs(x1 - x0), abs(y1 - y0)) * 2) + 1
        for k in range(n + 1): x, y = x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n; [t.px(x + a, y + b, c) for a in range(g) for b in range(g)]
E = {}
def em(f): E[f.__name__.replace('_', '-')] = f; return f
@em
def mecanica():
    t = Tela(N, N); w = math.radians(-24)
    for a in np.arange(0, 6.283, .04): e, o = 10.4 * math.cos(a), 5.2 * math.sin(a); t.px(12 + e * math.cos(w) - o * math.sin(w), 12 + e * math.sin(w) + o * math.cos(w), '#ffe9b0' if a < 3.3 else '#c98a4a')
    t.pon(disco(t, 12, 12, 4.6), '#e8663c'); t.pon(disco(t, 11.6, 11.6, 3.7), '#ffb04a'); t.pon(disco(t, 11, 11, 2.2), '#ffeeb0'); t.pon(disco(t, 20, 8.6, 2.7), '#3f63c8'); t.pon(disco(t, 19.4, 8, 1.7), '#8fd0ff'); return orla(t)
@em
def ecuaciones_diferenciales():
    t = Tela(N, N); C = ['#ffffff', '#fff0c0', '#ffd27a', '#ff9d6a', '#ff6f8a', '#d852a0']; q = np.full((N, N), 99.); k = np.zeros((N, N))
    for a in np.arange(0, 13.6, .02): x, y = 12 + (.5 + .77 * a) * math.cos(a - .9), 12 + (.5 + .77 * a) * math.sin(a - .9); D = np.hypot(t.X - x, t.Y - y); k = np.where(D < q, a, k); q = np.minimum(q, D)
    t.tonos(q < 1.12, k / 13.6 * 6, C); return orla(t)
@em
def electromagnetismo():
    t = Tela(N, N); P = [(14.5, .5), (4.5, 13.2), (10.6, 13.2), (7.2, 23.2), (19.6, 8.8), (13.2, 8.8), (18.4, .5)]; M = t.poli(P); t.pon(M, '#ffd34f'); t.pon(M & ~corre(M, 1, 0), '#fff7cf'); t.pon(M & ~corre(M, 0, 1), '#fff7cf'); t.pon(M & ~corre(M, -1, 0), '#ff9a3c'); t.pon(M & ~corre(M, -1, -1) & (t.Y > 12), '#ff9a3c'); return orla(t)
@em
def laboratorio():
    t = Tela(N, N); t.b(10, 1, 4, 2, '#ffd98c'); t.b(11, 3, 2, 2, '#c98a4a'); t.b(18, 4, 2, 2, '#ffd98c'); t.px(17, 6, '#c98a4a'); t.pon(disco(t, 12, 14, 9.2), '#b8643c'); t.pon(disco(t, 11.6, 13.6, 8.6), '#ffc56a'); t.pon(disco(t, 12, 14, 7), '#6a2f3a'); t.pon(disco(t, 12, 14, 6.4), '#fff6dc'); t.pon(disco(t, 12, 14, 6.4) & ~disco(t, 11, 13, 6.2), '#f0d8a8')
    [t.px(12 + 5.2 * math.sin(a), 14 - 5.2 * math.cos(a), '#8f4742') for a in np.arange(12) * math.pi / 6]; raya(t, [(12, 14), (12, 10)], '#3a1c33'); raya(t, [(12, 14), (15, 15.6)], '#e0483c'); t.px(12, 14, '#3a1c33'); return orla(t)
@em
def termodinamica():
    t = Tela(N, N); n = campo(N, N, 4, 5, 3, 2)
    def ll(k, dy, c): y = (t.Y - 2 - dy) / (20.5 - dy); an = np.where(y < 0, -1, np.sin(np.clip(y, 0, 1) ** 1.35 * math.pi * .93) * 9.4 * k + .2); cx = 12 + 2.2 * np.sin(y * 5 + .6) * (1 - y); t.pon((np.abs(t.X - cx) < an) & (y < 1), c)
    ll(1, 0, '#d8402f'); ll(.84, 3, '#ff7a34'); ll(.62, 7, '#ffb63f'); ll(.36, 12, '#fff0b0'); t.px(17, 4, '#ff7a34'); t.px(18, 3, '#ffb63f'); t.px(6, 6, '#ff7a34'); return orla(t)
@em
def electronica():
    t = Tela(N, N)
    for q in (6, 11, 16): t.b(1, q, 22, 2, '#e8b45a'); t.b(q, 1, 2, 22, '#e8b45a'); t.b(1, q, 22, 1, '#ffe3a0'); t.b(q, 1, 1, 22, '#ffe3a0')
    t.b(4, 4, 16, 16, OSC); t.b(5, 5, 14, 14, '#1f5a4c'); t.b(5, 5, 14, 1, '#4fa07c'); t.b(5, 5, 1, 14, '#3a8468'); t.b(5, 18, 14, 1, '#123a34'); raya(t, [(6, 12), (8, 12), (10, 8), (13, 16), (15, 12), (17, 12)], '#a6ffb4'); return orla(t)
@em
def ecuaciones():
    t = Tela(N, N); M = t.poli([(4.5, 2.5), (19.5, 2.5), (19.5, 7.5), (17, 7.5), (16, 5.8), (10.2, 5.8), (15, 12), (9.6, 18.2), (16.4, 18.2), (17.6, 16.2), (20, 16.2), (19.5, 21.5), (4, 21.5), (4, 19.6), (10.2, 12), (4.5, 4.6)]); t.pon(M, '#d8a8ff'); t.pon(M & ~corre(M, 0, 1), '#ffffff'); t.pon(M & ~corre(M, 1, 0), '#f3e4ff'); t.pon(M & ~corre(M, 0, -1), '#8f6ae0'); t.pon(M & ~corre(M, -1, 0), '#a67ae8'); return orla(t)
def rana(f):                                                    # la rana del logo sin la calavera
    r = np.array(Image.open(f).convert('RGBA')); V = {rgb(c) for c in RANA_.values()} | {rgb(NEG), rgb(BLA)}; m = np.array([[tuple(int(v) for v in p[:3]) in V and p[3] > 0 for p in q] for q in r]); y1 = 22; m[y1:] = False; ve = np.array([[tuple(int(v) for v in p[:3]) in {rgb(c) for c in RANA_.values()} for p in q] for q in r]) & m; ce = ve | corre(ve, 1, 0) | corre(ve, -1, 0) | corre(ve, 0, 1) | corre(ve, 0, -1); m &= ce
    ys, xs = np.nonzero(m); r[~m] = 0; o = r[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; t = Tela(N, N); x, y = (N - o.shape[1]) // 2, (N - o.shape[0]) // 2 + 1; q = t.a[y:y + o.shape[0], x:x + o.shape[1]]; q[o[..., 3] > 0] = o[o[..., 3] > 0]; return orla(t)
# ---- astros: lo que vale cada respuesta
def rugoso(t, x, y, r, R, sem): n = campo(N, N, 4, 2.6, sem, 2); M = disco(t, x, y, r); k = np.clip((t.X - x + t.Y - y) / r * .9 + 1.6 + (n - .5) * 3, 0, len(R) - 1); t.tonos(M, k, R); return M
def enana(): t = Tela(N, N); n = campo(N, N, 5, 3, 4, 2); t.pon(disco(t, 12, 12, 8.4) & (n > .36), '#3a1536'); t.pon(np.hypot(t.X - 12, t.Y - 12) < 6 + n * 3, '#5a1a38'); rugoso(t, 12, 12, 5.4, ['#ffc08a', '#ff8a5a', '#e8503f', '#b82f3c', '#7a1f38'], 3); return t
def gigante():
    t = Tela(N, N); n = campo(N, N, 5, 5, 4, 2); A = np.arctan2(t.Y - 12, t.X - 12); D = np.hypot(t.X - 12, t.Y - 12); t.pon(D < 11.2 + (n - .5) * 3, '#7a1f38'); rugoso(t, 12, 12, 10, ['#ffe0a0', '#ffb45a', '#ff8248', '#e8503f', '#b82f3c'], 5); return t
def pulsar():
    t = Tela(N, N); w = math.radians(-58); u, v = X_(t) * math.cos(w) + Y_(t) * math.sin(w), -X_(t) * math.sin(w) + Y_(t) * math.cos(w); q = np.abs(v) - np.abs(u) * .26; M = np.hypot(X_(t), Y_(t)) < 12.6; t.pon(M & (q < .7), '#3f63c8'); t.pon(M & (q < -.2), '#79a8f0'); t.pon(M & (q < -1.1), '#d4ecff')
    for a in np.arange(0, 6.283, .05): e, o = 8.6 * math.cos(a), 3 * math.sin(a); t.px(12 - o * math.sin(w - 1.57) + e * math.cos(w - 1.57), 12 + e * math.sin(w - 1.57) + o * math.cos(w - 1.57), '#8d92e2') if a < 3.14 else None
    t.pon(disco(t, 12, 12, 4.1), OSC); t.pon(disco(t, 12, 12, 3.4), '#a9d4ff'); t.pon(disco(t, 11.6, 11.6, 2.2), '#ffffff'); return t
def magnetar():
    t = Tela(N, N)
    for L, c in ((11.4, '#7a4fd0'), (8.2, '#a67ae8'), (5.6, '#dcb8ff')):
        for a in np.arange(.12, 3.02, .02): r = L * math.sin(a) ** 2; [t.px(12 + s * r * math.sin(a) * 1.02, 12 - r * math.cos(a) * 1.7, c) for s in (-1, 1)]
    raya(t, [(11.5, 1), (11.5, 23)], '#dcb8ff'); t.pon(disco(t, 12, 12, 4), OSC); t.pon(disco(t, 12, 12, 3.4), '#e8b8ff'); t.pon(disco(t, 11.5, 11.5, 2.2), '#ffffff'); return t
def kilonova():
    t = Tela(N, N); A = np.arctan2(Y_(t), X_(t)); D = np.hypot(X_(t), Y_(t)); n = campo(N, N, 5, 5, 6, 2); e = np.abs(np.cos(A * 4 + .3)) ** 3
    for k, c in ((12.2, '#b8408f'), (10.2, '#ff7a5a'), (8, '#ffc04f'), (5.6, '#fff0b0'), (3, '#ffffff')): t.pon(D < k * (.52 + .5 * e) + (n - .5) * 2, c)
    for a in np.arange(0, 6.283, .04): x, y = 11.4 * math.cos(a), 4 * math.sin(a); (a % .5 < .36) and t.px(12 + x * .92 - y * .38, 12 + x * .38 + y * .92, '#8fd0ff' if a < 3.3 else '#6a7ae0')
    return t
def oscura():
    t = Tela(N, N); D = np.hypot(X_(t), Y_(t)); n = campo(N, N, 6, 4, 9, 3); t.pon(D < 9 + (n - .5) * 5, '#141a45'); t.pon(D < 6 + (n - .5) * 5, '#0a0d28')
    for r, c in ((10.6, '#6f7fd0'), (8, '#4a5cae')): [t.px(12 + r * math.cos(a), 12 + r * math.sin(a), c) for a in np.arange(0, 6.283, .05) if a % .9 < .5]
    return t
ASTROS = [enana, gigante, pulsar, magnetar, kilonova, oscura]
def azar(f):                                                    # octavo naipe: la mezcla de todas las barajas
    import naipes as Z; w, h = Z.W, Z.H; t = Tela(w, h, '#0f1642'); n1, n2, ra = campo(w, h, 20, 20, 3, 3), campo(w, h, 7, 7, 4, 2), racha(w, h, 5, 6); t.tonos(np.ones((h, w), bool), np.floor(np.clip(t.Y / h * 5 + (ra - .5) * 1.6 + (n1 - .5) * 2, 0, 4)), ['#0c1238', '#121a4c', '#1b2763', '#2c3a80', '#4b478e'])
    v = (t.X - 31) * .8 + (t.Y - 34) * .6; b = np.exp(-((v + (n1 - .5) * 16) / 12) ** 2) + (n2 - .5) * .5 + (ra - .5) * .2; q = np.digitize(b, [.4, .6, .8, .98, 1.12]); t.tonos(q > 0, q - 1, ['#3f4f9e', '#5f6cc2', '#8d92e2', '#c2bff8', '#f3eeff']); Z.estrellas(t, 60, 5, 60); r = np.array(Image.open(f).convert('RGBA')); o = Tela(r.shape[1], r.shape[0]); o.a[:] = r
    M = t.Y > 70 + 3 * np.sin(t.X / 9) + (n2 - .5) * 6; t.pon(M, '#0b0a20'); t.trazos(M, 50, (3, 9), 0., ['#16203e', '#1f3350', '#120f2c'], 4); t.pega(o, (w - o.w) // 2, 32); return Z.marco(t, '#2a2f78', None)
if __name__ == '__main__':
    d, s = sys.argv[1:3]; L = [f() for f in E.values()] + [rana(s + '/a-26.png')]; A = [f() for f in ASTROS]; M = Tela(N * 8, N * 2)
    [M.pega(e, i * N, 0) for i, e in enumerate(L)]; [M.pega(e, i * N, N) for i, e in enumerate(A)]; M.guarda(d + 'emblemas.png'); azar(s + '/a-26.png').guarda(d + 'azar.png')
