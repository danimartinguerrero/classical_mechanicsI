# La rana rompe la piedra, sube por la fachada y pasa, a cámara lenta, delante de la Luna y encima de la catedral.
import sys, math, numpy as np, cv2
import fachada as F
from cine import *
from pincel import *
N_ = G['vuelo'][1] - G['vuelo'][0]

def lunaG(R=88):                                                              # la misma luna del ascenso, llena y más grande: mares en su sitio, cráteres y rayos
    n = 2 * R + 8; c = n / 2; q = R / 56; t = Tela(n, n); M = np.hypot(t.X - c, t.Y - c) < R; f, m, r1 = campo(n, n, 13, 12, 8, 4), eq(campo(n, n, 7, 4, 9, 3)), racha(n, n, 12, 7); x, y = (t.X - c) / R, (t.Y - c) / R
    t.pon(M, '#dfe2f7'); t.pon(M & (m > .74), '#eff0fd'); t.pon(M & (m < .16), '#cfd4f0'); mar = np.full((n, n), 9.)
    for a, b, p, k in ((-.36, -.46, .30, .24), (.10, -.42, .20, .17), (.36, -.16, .24, .20), (.62, .02, .13, .17), (-.62, -.08, .24, .40), (-.24, -.02, .24, .13), (-.30, .32, .24, .16), (.44, .20, .15, .13), (.70, -.34, .11, .08), (-.02, -.70, .42, .055)): mar = np.minimum(mar, ((x - a) / p) ** 2 + ((y - b) / k) ** 2)
    N = mar + (f - .5) * 1.6; t.pon(M & (N < 1.12), '#bcc3e8'); t.pon(M & (N < .86), '#abb4df'); t.pon(M & (N < .8) & (m > .7), '#b7bfe6'); t.pon(M & (N < .55) & (m < .3), '#9ba5d4'); r = RNG(5)
    for a, b, g, k in ((-.10, .70, 4.6, 22), (-.34, -.12, 2.6, 15), (-.66, -.24, 2.2, 11)):
        for i in range(k):
            u = i / k * 6.283 + r.random() * .3; L = g * q * r.uniform(2, 5.5)
            for j in np.arange(g * q, L, .7): t.px(c + a * R + j * math.cos(u), c + b * R + j * math.sin(u) * .9, '#f7f8ff') if r.random() < 1.15 - j / L else None
    for a, b, g in [(-.10, .70, 4.6), (-.34, -.12, 2.6), (-.66, -.24, 2.2), (.20, .52, 3.4), (.02, .40, 2.2), (.34, .66, 2.6), (.52, .46, 2), (-.44, .62, 2), (.12, .12, 1.8), (.24, -.74, 2.2), (.5, -.62, 1.8), (-.5, -.74, 1.8)] + [(k * math.cos(u), k * math.sin(u), g) for k, u, g in zip(.94 * r.random(70) ** .5, r.random(70) * 6.283, r.choice([.8, 1.1, 1.5], 70))]:
        g *= q; D = np.hypot(t.X - c - a * R, (t.Y - c - b * R) * 1.08); o = t.X - c - a * R + t.Y - c - b * R; t.pon(M & (D < g), '#c3c9ea'); t.pon(M & (D < g) & (o < -g * .25), '#8d97c9'); t.pon(M & (D < g + .8) & (D > g - .8) & (o > g * .5), '#ffffff')
    d = np.hypot(x + .10, y + .08); [t.a.__setitem__((M & (d + (r1 - .5) * .05 > k), slice(0, 3)), (t.a[M & (d + (r1 - .5) * .05 > k)][:, :3] * np.array([v - .05, v - .03, v + .05])).astype(np.uint8)) for k, v in ((.93, .90), (1.01, .88))]      # el canto, un poco más apagado
    t.filo(M, -1, -.6, '#ffffff', .8, 4, 1, 8); return t.a
def anillo(r, C, A):                                                          # halo de la Luna, en bandas
    n = 2 * r; Y, X = np.mgrid[0:n, 0:n] - r + .5; d = np.hypot(X, Y) / r + (racha(n, n, 3, 12) - .5) * .05; S = np.zeros((n, n, 4), np.uint8); S[..., :3] = C
    for k, a in A: S[..., 3] = np.where(d < k, a, S[..., 3])
    return S
LUNA = lunaG(); HALO = anillo(150, (120, 140, 235), ((1, 14), (.86, 26), (.74, 42), (.655, 62)))
CIELO, CIUDAD, SIERRA, NUBES, ESP, TEJ = arte('cielo'), arte('ciudad'), arte('sierra'), arte('nubes'), arte('espacio'), arte('tejados'); PAJ = [arte('ciguena')[:, 32 * k:32 * k + 31] for k in range(4)]
R62 = {k: arte('rana62' + k) for k in 'abcde'}; R26 = {k: arte('rana26' + k) for k in 'abcde'}
Z5 = 5.; X0 = 262                                                             # casillas de la ciudad que quedan a la izquierda del cuadro
rng = RNG(12)

# ---- trozos de piedra que saltan
def trozos():
    O = F.alumbra(F.Z, F.A, F.B, F.N, F.rx - F.GO, F.ry - F.GO, F.GM.shape[1], F.GM.shape[0], F.rx + 10.5, F.ry + 25., 30., 1.0, 90., .5, F.RC, F.RF); L = []
    for k in range(F.GV.max() + 1):
        m = F.GM & (F.GV == k)
        if m.sum() < 3: continue
        yy, xx = np.nonzero(m); S = O[yy.min():yy.max() + 1, xx.min():xx.max() + 1].copy(); S[~m[yy.min():yy.max() + 1, xx.min():xx.max() + 1], 3] = 0
        b = m & ~(cv2.erode(m.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0) & (np.roll(~m, 1, 0) | np.roll(~m, 1, 1)); S[b[yy.min():yy.max() + 1, xx.min():xx.max() + 1], :3] = rgb('#5a2f42')
        cx, cy = xx.mean() - F.GO - 11, yy.mean() - F.GO - 24; d = math.hypot(cx, cy) + 1e-6; v = rng.uniform(70, 190) * (1.15 - d / 60); L.append((S, xx.min() - F.GO, yy.min() - F.GO, cx / d * v + rng.uniform(-24, 24), cy / d * v - rng.uniform(20, 85)))
    return L
TROZOS = trozos()
POLVO = [(rng.uniform(-14, 34), rng.uniform(-6, 48), rng.uniform(-90, 90), rng.uniform(-110, 40), rng.uniform(.25, .8), int(rng.integers(4))) for _ in range(150)]
CP = ['#ffe3a0', '#f3ab55', '#fff6d2', '#dc8a45']
T_CAM, T_B0, T_B1 = .10, .36, .50                                             # la cámara arranca; se funden la fachada y el cielo
def camA(t): return -3300 * max(0, t - T_CAM) ** 2.25
def y_rana(t): return camA(t) - 34 * sale((t - .035) / .26, 2.2) * (1 + .35 * suave((t - .2) / .3))      # casillas que lleva subidas desde la piedra: nunca se sale del cuadro
def faseA(f):
    t = f / FPS; cx, cy, z0, sy = F.CAM[-1]; z = mez(z0, 10.5, suave(t / .5)); cy = cy + camA(t); w, h = int(W / z) + 3, int(H / z) + 3; x0, y0 = int(math.floor(cx - 540 / z)) - 1, int(math.floor(cy - sy / z)) - 1; b = math.exp(-t * 4.2)
    O = F.alumbra(F.Z, F.A, F.B, F.N, x0, y0, w, h, F.rx + 10.5, F.ry + 24 + .8 * y_rana(t), 26., 1.5 * b + .30, 92., .5, F.RC, F.RF)
    hx, hy = F.rx - x0, F.ry - y0; Y, X = np.mgrid[0:h, 0:w]; j, i = Y - hy + F.GO, X - hx + F.GO; m = (j >= 0) & (i >= 0) & (j < F.GM.shape[0]) & (i < F.GM.shape[1]); m[m] = F.GM[j[m], i[m]]; O[m] = (*rgb('#170d31'), 255); e = m & ~np.roll(m, 1, 0); O[e] = (*rgb('#07061a'), 255)
    if y0 < 0: O[:min(h, -y0)] = (*rgb('#131a52'), 255)
    D = lona(); P = lambda x, y: (540 + (x - cx) * z, sy + (y - cy) * z); pega(D, O, *P(x0, y0), z)
    ry = F.ry + y_rana(t); S = R26['d' if t > .03 else 'c'].copy(); q = 1.6 * max(0, 1 - t / .09); [S.__setitem__((yy, xx), (*rgb('#ffffff'), 255)) for xx, yy in ((5, 23), (4, 24), (5, 24), (6, 24), (5, 25), (14, 23), (13, 24), (14, 24), (15, 24), (14, 25))]
    for k in range(5):                                                       # estela de la salida
        yk = F.ry + y_rana(max(0, t - .012 * (k + 1)))
        if yk - ry > 2: pega(D, S, *P(F.rx, yk), z, .16 * (1 - k / 5), True)
    pega(D, S, *P(F.rx, ry), z)
    for S2, x, y, vx, vy in TROZOS: a = lim((.75 - t) / .2); pega(D, S2, *P(F.rx + x + vx * t, F.ry + y + vy * t + 210 * t * t), z, a)
    for x, y, vx, vy, T, c in POLVO:
        if t < T: u = np.zeros((1, 1, 4), np.uint8); u[0, 0] = (*rgb(CP[c]), 255); pega(D, u, *P(F.rx + x + vx * t * (1 - t), F.ry + y + vy * t + 90 * t * t), z * (1 if t / T < .5 else .7), 1 - (t / T) ** 2)
    r = 26 * t ** .45 * 6                                                     # onda de choque
    if t < .3: Yy, Xx = np.mgrid[0:H:4, 0:W:4]; px, py = P(F.rx + 11, F.ry + 24); d = np.abs(np.hypot(Xx - px, Yy - py) / z - r); g = np.clip(1 - d / 5, 0, 1) * (1 - t / .3) * 120; D += cv2.resize(g.astype(np.float32), (W, H))[..., None] * np.float32([1, .82, .5])
    v = -(camA(t + 1 / 60) - camA(t)) * z; D = barrido(D, v * .55); k = max(0, 1 - f / 7) ** 1.6; D = D * (1 - .92 * k) + 255 * .92 * k * np.float32([1, .97, .88]); a = 16 * math.exp(-t * 7); return sacude(D, a * math.sin(f * 2.3), a * math.cos(f * 1.9))

# ---- la escena grande
ESTRELLAS = [(rng.uniform(0, 216), rng.uniform(0, 250), rng.uniform(1, 3), rng.uniform(0, 6.3), rng.random() < .3) for _ in range(46)]
CHISPAS = [(rng.uniform(-24, 24), rng.uniform(0, 1), rng.uniform(.7, 1.6), rng.uniform(-8, 8), int(rng.integers(5)), rng.random() < .35) for _ in range(90)]
PC = ['#ffd98c', '#fff3c8', '#c9b6ff', '#8fa8f0', '#ff9d8a']
def pixel(c, cruz=False):
    if not cruz: S = np.zeros((1, 1, 4), np.uint8); S[0, 0] = (*rgb(c), 255); return S
    S = np.zeros((3, 3, 4), np.uint8); S[1, :] = S[:, 1] = (*rgb(c), 255); S[1, 1] = (255, 255, 255, 255); return S
def llega(t, tau=.17): return math.exp(-t / tau) * (1 + t / tau * .35)        # lo que falta para que la cámara se quede flotando
U1 = N_ / FPS - .66                                                           # se acaba el salto: empieza a caer hacia la mesa de cartas
CAE = lambda q: 5400 * max(0, q) ** 2.15                                      # casillas que lleva caídas
MESA = (540., 1085., 3.4884)                                                  # dónde y a qué tamaño la recoge cartas.py
def faseB(f):
    t = f / FPS; b = t - T_B0; z = Z5 * (1 + .035 * suave(b / 3.2)); k = llega(max(0, b)); imp = max(0, t - U1); lento = 7.0 * b; sube = -CAE(imp)     # casillas que ha bajado la cámara
    D = lona(rgb('#0a0f33')); cx = 108; P = lambda x, y: (540 + (x - cx) * z, 960 + (y - 192) * z); base = 432                              # suelo de la ciudad, en casillas del cuadro
    yc = base - 400 - 205 * k + lento * .55 + sube * .55
    pega(D, ESP, *P(-X0, yc - 320), z); pega(D, ESP, *P(-X0, yc - 640), z); pega(D, CIELO, *P(-X0, yc), z)
    for x, y, v, p, g in ESTRELLAS:
        a = .5 + .5 * math.sin(b * v * 2 + p)
        if a > .35: pega(D, pixel('#ffe6b0' if g else '#ffffff', a > .86), *P(x - (a > .86), y - 40 * k + lento * .4 + sube * .4), z, a)
    if 1.35 < b < 2.0:                                                        # estrella fugaz
        u = (b - 1.35) / .65; q = u * 210
        for i in range(int(min(q, 46) * (1 if u < .7 else (1 - u) / .3))): pega(D, pixel('#ffffff' if i < 3 else '#d8e8ff' if i < 16 else '#8fa8f0'), *P(round(206 - q + i), round(66 + (q - i) * .36)), z, 1 if i < 16 else .55)
    ml = 186 - 150 * k + lento * .36 + sube * .3; n = LUNA.shape[0] / 2; pega(D, HALO, *P(cx - 150, ml - 150), z, 1, True); pega(D, LUNA, *P(cx - n, ml - n), z)
    pega(D, NUBES, *P(-250 - b * 5, ml + 34 - 40 * k + lento * .3 + sube * .4), z, .92)
    ys = base - 190 - 200 * k + lento * .95 + sube * .95; pega(D, SIERRA, *P(-X0, ys + 38), z); pega(D, CIUDAD, *P(-X0, ys), z)
    pega(D, TEJ, *P(-X0, ys + 172), z); pega(D, TEJ, *P(-X0 + 60, ys + 172 + 118), z)
    for i, dx, dy, s0 in ((0, 0, 0, 0), (1, 27, 11, .4), (2, 30, -12, .9)):    # tres cigüeñas de vuelta al campanario
        u = (b * 1.25 + s0) % 4.2; pega(D, PAJ[[0, 1, 2, 3, 2, 1][int(u * 6.2) % 6] if u < 2.1 else 1], *P(246 - 52 * b + dx, 236 + dy + (0 if u < 2.1 else (u - 2.1) * 1.4) - 200 * k * .9 + lento * .8 + sube * .8), z)
    # la rana: la cámara la alcanza y se queda con ella, casi parada en lo alto del salto
    ry = 137 - 90 * math.exp(-(b / .27) ** 1.6) - 9 * math.sin(lim(b / 3.) * math.pi) + 5 * b
    c = 'd' if b < .42 else 'c' if b < .5 else 'b' if (1.55 < b < 1.62 or 2.3 < b < 2.36) else 'd' if imp > .05 else 'a'
    for x, p, T, w, q, g in CHISPAS:
        u = ((b + p * T * 2) % (T * 1.4)) / T
        if u < 1 and b + p * 2 > .1: pega(D, pixel(PC[q], g and u < .5), *P(cx + x * (1 + .3 * u) + w * u, ry + 80 + 14 * u + 70 * u * u * (.4 + p)), z, 1 if u < .5 else 2 * (1 - u))
    S = R62[c].copy()
    for i, (x, y) in enumerate(((28, 57), (33, 56), (35, 62), (30, 64), (13, 56), (16, 60), (14, 62), (31, 60))):
        if math.sin(b * (2.1 + .5 * i) + 2 * i) > -.2: S[y, x] = (*rgb(('#ffffff', '#ffd98c', '#c9b6ff')[i % 3]), 255)
    a, b_ = P(cx, ry + 98); q = suave(imp / .42); zr = mez(z, MESA[2], q); xr, yr = mez(a, MESA[0], q), mez(b_, MESA[1], q); velo = CAE(imp) - CAE(imp - 1 / 60)
    if velo > 4: [pega(D, S, xr - 32 * zr, yr - 98 * zr - min(70, velo * 1.6) * (j + 1), zr, .16 * (1 - j / 4), True) for j in range(4)]
    RANA = (S, xr - 32 * zr, yr - 98 * zr, zr)
    if velo <= 4: pega(D, *RANA)
    pega(D, NUBES, *P(-120 + b * 9, 250 + 150 * 0 - 330 * k * 1.3 + lento * 1.5 + sube * 1.4 + 92), z, .96)
    v = (205 * (llega(max(0, b)) - llega(max(0, b) + 1 / 60)) + velo) * z; D = barrido(D, min(150, v * .6))
    if velo > 4: pega(D, *RANA)
    return D
def cuadro(f):
    t = f / FPS
    if t < T_B0: return faseA(f)
    if t < T_B1: a = suave((t - T_B0) / (T_B1 - T_B0)); return faseA(f) * (1 - a) + faseB(f) * a
    return faseB(f)
if __name__ == '__main__':
    if sys.argv[1] == 'hoja':
        L = [cuadro(int(q))[::4, ::4] for q in sys.argv[3:]]; n = 8; L += [np.zeros_like(L[0])] * (-len(L) % n); guarda(np.concatenate([np.concatenate(L[i:i + n], 1) for i in range(0, len(L), n)], 0), sys.argv[2])
    elif sys.argv[1] == 'uno': guarda(cuadro(int(sys.argv[3])), sys.argv[2])
    else:
        g = Graba(sys.argv[2])
        for f in range(N_): g.pon(cuadro(f))
        g.fin()
