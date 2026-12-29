# La leyenda: de noche, una luciérnaga va alumbrando la fachada de la Universidad hasta dar con la rana.
# La piedra es un mapa de alturas de una casilla por píxel: la luz, las sombras y el brillo se calculan en cada cuadro.
import sys, math, numpy as np, cv2
from cine import *
from pincel import campo, eq, RNG
import relieve
from relieve import Rel
from scipy.ndimage import distance_transform_edt, gaussian_filter
from numba import njit, prange
NC, NF, PX, PY = 9, 17, 37, 40                                                # módulos a lo ancho y a lo alto; lado de cada uno en casillas
WW, WH = NC * PX, NF * PY
SITIO = {(2, 10): 'concha', (4, 9): 'astronauta', (3, 7): 'saturno', (5, 7): 'atomo', (4, 5): 'calavera'}     # por dónde pasa la luz
RANA = (5, 4)                                                                 # columna y fila donde espera
rx, ry = RANA[0] * PX + 9, RANA[1] * PY + 10 - 12                             # esquina de la rana de piedra, 28 × 42

# ---- piezas que en la web están dibujadas a mano y aquí necesitan volumen
def pilastra(k):
    r = Rel(9, 30); r.m(np.ones((30, 9), bool), 1.1); r.m((r.p.X < 1) | (r.p.X > 8), 3.0); r.linea([(4.5, 29), (4.5, 2)], .9, 2.2)
    if k == 0:
        r.e(4.5, 26, 2.9, 2.6, 3.8); r.e(4.5, 22.6, 1.7, .9, 3.2)
        for y in (19, 12.4): r.e(2.6, y, 2, 1.1, 3.2, 32); r.e(6.4, y, 2, 1.1, 3.2, -32); r.e(4.5, y - 2.6, 1.5, 1.6, 3.7)
        r.e(4.5, 5, 2.3, 2.5, 3.9)
    elif k == 1:
        for i in range(4): r.linea([(2, 28 - 7 * i), (7, 24.5 - 7 * i), (2, 21 - 7 * i)], 1.1, 3.1); r.e(4.5, 24.5 - 7 * i, 1.2, 1.2, 3.8)
    else:
        for y in (25.5, 15, 4.5): r.e(4.5, y, 2.7, 3, 3.7); r.e(4.5, y, 1.2, 1.4, 1.6, modo='menos')
        for y in (20.2, 9.8): r.e(4.5, y, 3, 1.1, 3); r.e(4.5, y - 1.6, 1.1, 1.3, 3.4)
    return r.z
def friso(k):
    r = Rel(37, 10); r.m(np.ones((10, 37), bool), .9); r.m(r.p.Y < 1.2, 3.8); r.m((r.p.Y > 1.2) & (r.p.Y < 2.2), 2.4); r.m(r.p.Y > 8.8, 3.2)
    if k == 0:
        for x in np.arange(3, 38, 6.2): r.aro(x, 5.6, 2.1, 1, 2.9); r.e(x, 5.6, 1, 1, 3.4); r.linea([(x + 2, 6.6), (x + 4.2, 4.6)], .8, 2.5)
    elif k == 1:
        r.linea([(x, 5.6 + 1.5 * math.sin(x * .85)) for x in np.arange(-1, 39, .8)], .95, 2.8)
        for x in np.arange(1.8, 38, 3.7): r.e(x, 5.6 - 1.7 * math.sin(x * .85), 1.4, 1, 3.2, 30)
    else:
        for x in np.arange(4.6, 38, 9.25): r.e(x, 5.6, 2.3, 2.5, 3.6); r.e(x - .9, 5.2, .7, .7, 1.8, modo='menos'); r.e(x + .9, 5.2, .7, .7, 1.8, modo='menos'); r.linea([(x + 2.7, 6.8), (x + 4.6, 4.2), (x + 6.5, 6.8)], .9, 2.6)
    return r.z
CLASE = {'#12102c': 'o', '#1c1548': 'h', '#3b2678': 'h', '#7b4bb0': 'h'}
def petrea(k='rana26e'):                                                      # la rana de siempre, tallada: el volumen sale de su silueta y los detalles, de sus colores
    S = arte(k); m = S[..., 3] > 0; lum = (S[..., 0] * .3 + S[..., 1] * .59 + S[..., 2] * .11) / 255.; hexa = lambda p: '#%02x%02x%02x' % tuple(p[:3])
    cl = np.array([[CLASE.get(hexa(S[y, x]), 'p') if m[y, x] else '.' for x in range(28)] for y in range(42)]); rana = np.zeros_like(m); rana[:18] = m[:18]; Y = np.arange(42)[:, None]; verde = m & (S[..., 1].astype(int) > S[..., 0].astype(int) + 14); rana |= verde
    d = distance_transform_edt(np.pad(m, 1))[1:-1, 1:-1]; dr = distance_transform_edt(np.pad(rana, 1))[1:-1, 1:-1]
    z = 3.6 * (1 - np.exp(-d / 3.)) + 1.6 * (1 - np.exp(-dr / 2.)) + 1.5 * (lum - .5) * m; z = np.where(cl == 'h', z - 2.6, z); z = np.where((cl == 'o') & (d > 1.5), z - 1.4, z)
    z = gaussian_filter(z, .42) * m; al = np.where(cl == 'h', .13, np.where(cl == 'o', .17, np.where(verde, .30 + .95 * lum ** 1.2, .20 + .92 * lum ** 1.6))); return z, al, m
# ---- la fachada entera
def muro():
    Z = np.zeros((WH, WW), np.float32); A = np.ones((WH, WW), np.float32); B = np.ones((WH, WW), np.float32); r = RNG(11); L = list(relieve.E); antes = {}
    for f in range(NF):
        for c in range(NC):
            x, y = c * PX, f * PY; Z[y:y + 10, x:x + PX] = friso((f * 2 + c // 3) % 3); Z[y + 10:y + 40, x:x + 9] = pilastra((f + c) % 3); n = SITIO.get((c, f))
            if n is None:
                O = [q for q in L if q not in (antes.get((c - 1, f)), antes.get((c, f - 1)), antes.get((c - 1, f - 1)), antes.get((c + 1, f - 1))) and q != 'calavera']; n = O[int(r.integers(len(O)))]
            antes[c, f] = n; R = Rel()
            if (c, f) != RANA: relieve.E[n](R)
            relieve.marco(R); q = np.zeros((30, 28)); q[1:29] = R.z * 1.12 + .5; q[0] = q[29] = 2.6; Z[y + 10:y + 40, x + 9:x + 37] = q
    z, al, m = petrea(); U = Z[ry:ry + 42, rx:rx + 28]; U[:] = np.where(m, z + 2.2, U); A[ry:ry + 42, rx:rx + 28] = np.where(m, al, 1); B[ry:ry + 42, rx:rx + 28] = np.where(m, 0, 1)      # B: cuánto manda el volumen frente al dibujo
    Z += (campo(WW, WH, 4, 3, 21, 3) - .5) * .7                                # piedra vieja
    Z -= 1.5 * (np.abs(campo(WW, WH, 60, 50, 8, 4) - .5) < .0028)              # y alguna grieta
    return Z.astype(np.float32), A.astype(np.float32), B
RC = np.array([rgb(c) for c in ('#07061a', '#0d0824', '#170d31', '#241233', '#381b3c', '#4f2943', '#6e3744', '#944c42', '#b9653f', '#dc8a45', '#f3ab55', '#fdca78', '#ffe3a0', '#fff6d2')], np.float32)   # a la luz de la luciérnaga
RF = np.array([rgb(c) for c in ('#060718', '#0a0d26', '#0f1436', '#161d4a', '#1f2960', '#2c3a7c', '#3f5199')], np.float32)                  # solo con la luna

@njit(cache=True, fastmath=True, parallel=True)
def alumbra(Z, A, B, N, x0, y0, w, h, lx, ly, lz, fz, R, luna, RC, RF):          # fz: fuerza de la luciérnaga
    O = np.zeros((h, w, 4), np.uint8); T = np.zeros((h, w), np.float32); HH, WW = Z.shape
    for j in prange(h):
        y = min(max(y0 + j, 1), HH - 2)
        for i in range(w):
            x = min(max(x0 + i, 1), WW - 2); z = Z[y, x]; gx = (Z[y, x + 1] - Z[y, x - 1]) * .5; gy = (Z[y + 1, x] - Z[y - 1, x]) * .5; k = 1 / math.sqrt(1 + .8 * (gx * gx + gy * gy)); nx, ny, nz = -.894 * gx * k, -.894 * gy * k, k
            m = max(0., nx * -.52 + ny * -.66 + nz * .54); s = 0.                 # luna: arriba a la izquierda
            for t in range(1, 5): s = max(s, Z[max(y - t, 0), max(x - t, 0)] - z - t * .95)
            m = luna * (m * (1 - .75 * min(1., s)) * 1.25 + .06) * A[y, x]; c = 0.
            if fz > 0:
                dx, dy, dz = lx - x - .5, ly - y - .5, lz - z; q = math.sqrt(dx * dx + dy * dy) + 1e-6; r = math.sqrt(q * q + dz * dz); l = max(0., (nx * dx + ny * dy + nz * dz) / r); so = 1.; n = int(min(q, 15.)); ux, uy, uz = dx / q, dy / q, dz / q
                for t in range(1, n + 1):
                    X, Y = int(x + .5 + ux * t), int(y + .5 + uy * t)
                    if X < 0 or Y < 0 or X >= WW or Y >= HH: break
                    e = Z[Y, X] - (z + uz * t)
                    if e > .25: so = min(so, max(.12, 1 - (e - .25) * .9))
                a = 1 / (1 + (q / R) ** 2) ** 1.7; p = max(0., dz / r); c = fz * a * A[y, x] * max(.03, (.52 * p ** .5 * (.35 + .65 * so) + 1.25 * (l - p) * so) if B[y, x] > 0 else .92 + .55 * (l - p) * (.4 + .6 * so))
            f = N[y % N.shape[0], x % N.shape[1]]
            if c * 1.05 > m * .8:
                k = int((min(c, .999) ** .62) * 14 + f * .9); k = min(13, max(0, k)); C = RC[k]
            else:
                k = int(min(m, .999) * 7 + f * .8); k = min(6, max(0, k)); C = RF[k]
            O[j, i, 0], O[j, i, 1], O[j, i, 2], O[j, i, 3] = C[0], C[1], C[2], 255
    return O
Z, A, B = muro(); N = ((eq(campo(256, 256, 4.5, 2.6, 5, 3)) - .5) * 1.0 + (RNG(6).random((256, 256)) - .5) * .35).astype(np.float32)

# ---- la luciérnaga: vuela de relieve en relieve, se entretiene en cada uno y no para quieta del todo
PASOS = [(-.3, 84, 440, 17), (.42, 95, 414, 16), (1.02, 186, 374, 15), (1.62, 118, 300, 16), (2.22, 180, 214, 16), (2.92, rx - 9, ry + 5.5, 17)]
PARA = .16                                                                    # lo que se queda en cada relieve
T_OJOS, T_MIRA, T_LENGUA, T_TRAGA = 3.42, 3.74, 4.17, 4.27
def vuelo(t):
    p = PASOS[0][1:]
    for a, b in zip(PASOS, PASOS[1:]):
        if t >= a[0]: u = jerk((t - a[0] - PARA) / (b[0] - a[0] - PARA)); p = [mez(a[k], b[k], u) for k in (1, 2, 3)]
    k = 1 if t < 2.9 else mez(1, .5, suave((t - 2.9) / .5)); return p[0] + k * (1.5 * math.sin(7.1 * t + .4) + .9 * math.sin(12.7 * t)), p[1] + k * (1.9 * math.sin(8.3 * t + 1.9) + .8 * math.cos(14.9 * t)), p[2] + 1.6 * math.sin(5.3 * t)
N_ = G['leyenda'][1]; FOCO = (rx + 11.5, ry + 20.)
def camara():                                                                 # sigue a la luz con retraso, como quien mira
    L = []; x, y = vuelo(0)[:2]; vx = vy = 0; w = 5.6
    for f in range(N_ + 1):
        t = f / FPS; lx, ly, _ = vuelo(t + .10); k = jerk((t - 2.55) / 1.05); tx, ty = mez(lx, FOCO[0], k), mez(ly, FOCO[1], k)
        for _ in range(4): dt = 1 / FPS / 4; vx += (w * w * (tx - x) - 2 * w * vx) * dt; vy += (w * w * (ty - y) - 2 * w * vy) * dt; x += vx * dt; y += vy * dt
        L.append((x, y, mez(6.2, 17.5, jerk((t - 2.5) / 1.25)) * (1 + .028 * suave((t - 3.7) / 1.2)), mez(1070, 1075, k)))
    return L
CAM = camara()
def disco_luz(r, C):                                                          # resplandor en anillos, sin degradado
    n = 2 * r + 1; Y, X = np.mgrid[0:n, 0:n] - r; d = np.hypot(X, Y) / r; S = np.zeros((n, n, 4), np.uint8); S[..., :3] = C; S[..., 3] = np.where(d < .22, 74, np.where(d < .42, 44, np.where(d < .68, 24, np.where(d < 1, 11, 0)))); return S
HALO = disco_luz(20, (255, 196, 104)); BICHO = np.zeros((5, 5, 4), np.uint8)
for x, y, c in ((2, 2, '#ffffff'), (2, 1, '#fff6c8'), (2, 3, '#ffe07a'), (1, 2, '#fff6c8'), (3, 2, '#fff6c8'), (2, 0, '#ffc95c'), (2, 4, '#ffb347'), (0, 2, '#ffc95c'), (4, 2, '#ffc95c')): BICHO[y, x] = (*rgb(c), 255)
BLANCO, NEGRO = (255, 255, 255), rgb('#12102c')
OJO = [(1, 0), (2, 0), (0, 1), (1, 1), (2, 1), (3, 1), (0, 2), (1, 2), (2, 2), (3, 2), (1, 3), (2, 3)]
def ojos(P, x, y, mira):                                                      # P: ventana en casillas; mira: 'i' a la luz, 'd' al frente, 'c' cerrados
    if mira == 'c': return
    for X0, Y0 in ((7, 2), (15, 2)):
        for i, j in OJO: _px(P, x + X0 + i, y + Y0 + j, BLANCO)
        a = 0 if mira == 'i' else 1
        for j in range(2):
            for i in range(2): _px(P, x + X0 + a + i, y + Y0 + 1 + j, NEGRO)
def _px(P, x, y, c):
    if 0 <= y < P.shape[0] and 0 <= x < P.shape[1]: P[y, x, :3] = c; P[y, x, 3] = 255
CUENCAS = [(5, 22), (6, 22), (4, 23), (5, 23), (6, 23), (4, 24), (5, 24), (6, 24), (4, 25), (5, 25), (6, 25), (5, 26), (6, 26)] + [(x, y) for y in range(22, 27) for x in range(12, 17) if not (y == 22 and x in (12, 16))]
T_CRECE = 4.62
def grietas():                                                                # la cáscara de piedra que va a saltar: trozos de Voronoi
    M = cv2.dilate((petrea()[2]).astype(np.uint8), None, iterations=1); M = np.pad(M, 6); M = cv2.dilate(M, np.ones((3, 3), np.uint8), iterations=2) > 0; h, w = M.shape; r = RNG(4); P = np.stack([r.uniform(0, w, 74), r.uniform(0, h, 74)], 1); Y, X = np.mgrid[0:h, 0:w]
    V = np.argmin((X[..., None] - P[:, 0]) ** 2 + (Y[..., None] - P[:, 1]) ** 2 + r.uniform(-8, 8, (h, w, 1)), -1); L = np.zeros_like(M); L[:-1] |= V[:-1] != V[1:]; L[:, :-1] |= V[:, :-1] != V[:, 1:]; return M, V, L & M
GM, GV, GL = grietas(); GO = 6                                                # GO: margen de la cáscara alrededor de la rana
def mirada(t):
    if t < T_OJOS or T_OJOS + .07 < t < T_OJOS + .13: return 'c'
    if t < T_MIRA: return 'd'
    if t < T_TRAGA + .10: return 'i'
    if t < 4.56: return 'c'                                                   # se relame
    return 'c' if 4.72 < t < 4.78 else 'd'
def cuadro(f):
    t = f / FPS; cx, cy, z, sy = CAM[f]; w, h = int(W / z) + 3, int(H / z) + 3; x0, y0 = int(math.floor(cx - 540 / z)) - 1, int(math.floor(cy - sy / z)) - 1; lx, ly, lz = vuelo(t); chupa = 0.
    par = 1 + .07 * math.sin(31 * t) + .05 * math.sin(47 * t + 1)             # parpadea como una llama
    if t > T_LENGUA + .05: k = suave((t - T_LENGUA - .06) / (T_TRAGA - T_LENGUA - .02)); mx, my = rx + 9.5, ry + 8.5; lx, ly = mez(lx, mx, k), mez(ly, my, k); chupa = k
    u = lim((t - T_CRECE) / (5 - T_CRECE)); crece = u ** 2.4
    fz = .92 * par * suave((t + .22) / .3) * (1 - suave((t - T_TRAGA) / .07)); O = alumbra(Z, A, B, N, x0, y0, w, h, *((lx, ly, lz * (1 - .5 * chupa), fz, 46.) if u <= 0 else (rx + 10.5, ry + 25., 11 + 14 * crece, 1.25 * crece, 30 + 60 * crece)), .5, RC, RF); X, Y = rx - x0, ry - y0
    if t > T_OJOS - .05: ojos(O, X, Y, mirada(t))
    if T_LENGUA <= t < T_TRAGA + .05:                                         # la lengua
        k = lim((t - T_LENGUA) / .05) if t < T_LENGUA + .06 else 1 - chupa; bx, by, _ = vuelo(t); ax, ay = 9.5, 8.6; ex, ey = mez(ax, bx - rx, k), mez(ay, by - ry, k); n = int(max(abs(ex - ax), abs(ey - ay)) * 2) + 1
        for i in range(n + 1): u = i / n; px, py = mez(ax, ex, u), mez(ay, ey, u) - 1.6 * math.sin(math.pi * u) * k; _px(O, int(X + px), int(Y + py), rgb('#ff8fa3')); _px(O, int(X + px), int(Y + py) + 1, rgb('#d9506e'))
    if t > T_TRAGA:                                                           # y la luz sigue encendida dentro de la calavera
        if crece > .02:
            Y_, X_ = np.nonzero(GL); q = np.hypot(X_ - GO - 11, Y_ - GO - 25) < 44 * crece ** .8
            for i, j in zip(X_[q], Y_[q]): _px(O, X + i - GO, Y + j - GO, rgb('#ffe7a6' if (i * 7 + j * 3) % 5 else '#ffb24d'))
        u = t - T_TRAGA; a = max(math.exp(-u * 3.4) * (.8 + .3 * math.sin(38 * u)) if u > .10 else 0, 1.6 * crece ** .6)
        for i, j in CUENCAS:
            v = a * (1.25 - .16 * math.hypot(i - (5 if i < 9 else 14), j - 24.5)); C = '#fff6d2' if v > .86 else '#ffd36e' if v > .62 else '#f09a3c' if v > .42 else '#a8483a' if v > .24 else None
            if C: _px(O, X + i, Y + j, rgb(C))
    D = lona(); pega(D, O, 540 + (x0 - cx) * z, sy + (y0 - cy) * z, z)
    if fz > .02:
        sx, sY = 540 + (lx - cx) * z, sy + (ly - cy) * z; r = HALO.shape[0] / 2; pega(D, HALO, sx - r * z, sY - r * z, z, min(1, fz), True)
        g = BICHO.copy()
        if math.sin(47 * t) < -.2: g[0, 2, 3] = g[4, 2, 3] = g[2, 0, 3] = g[2, 4, 3] = 0
        pega(D, g, sx - 2.5 * z, sY - 2.5 * z, z)
    if crece > .05: D = sacude(D, 9 * crece * math.sin(f * 2.1), 9 * crece * math.cos(f * 2.7))
    return D
if __name__ == '__main__':
    if sys.argv[1] == 'hoja':
        L = [cuadro(int(round(float(q) * FPS)))[::4, ::4] for q in sys.argv[3:]]; n = 8; L += [np.zeros_like(L[0])] * (-len(L) % n); guarda(np.concatenate([np.concatenate(L[i:i + n], 1) for i in range(0, len(L), n)], 0), sys.argv[2])
    elif sys.argv[1] == 'uno': guarda(cuadro(int(sys.argv[3])), sys.argv[2])
    else:
        g = Graba(sys.argv[2])
        for f in range(N_): g.pon(cuadro(f))
        g.fin()
