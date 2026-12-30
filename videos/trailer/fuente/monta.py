# El montaje: qué se ve en cada cuadro, los brincos de la rana entre escena y escena, los cortes de los poderes y los rótulos.
#   python3 monta.py hoja <png> <cuadro>…     python3 monta.py uno <png> <cuadro>     python3 monta.py tramo <de> <hasta> <mkv>
import sys, os, math, numpy as np, cv2
from cine import *
from pincel import RNG
import fachada, vuelo, cartas, subida, elenco, final, direccion
TOMA = os.environ.get('TOMAS_', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tomas/')); _pi = {}
def pista(n, k):                                                              # un cuadro de una toma, a 1080 × 1920
    if n not in _pi: _pi[n] = cartas.Pista(n)
    a = _pi[n](k); return a if a.shape[1] == W else cv2.resize(a, (W, H), interpolation=cv2.INTER_AREA)
def toma(n, k): return pista(n, k).astype(np.float32)
def rgba(a): return np.dstack([a, np.full(a.shape[:2], 255, np.uint8)])

# ---- los brincos: la rana salta, la cámara sube tras ella por encima de las nubes y baja con ella en la escena siguiente
R = {n: {k: arte(f'rana{n}{k}') for k in 'abcd'} for n in (26, 40, 62)}; EMB = arte('emblemas')[:, 24 * 7:24 * 8]; NB = 30; HM = 2700.
_c = np.convolve([4 * (k - 2) / (NB - 4) * (1 - (k - 2) / (NB - 4)) if 2 <= k <= NB - 2 else 0. for k in range(-8, NB + 9)], np.array([1, 2, 3, 2, 1]) / 9, 'same')
def alto(k): return HM * float(np.interp(k + 8, np.arange(len(_c)), _c))       # altura de la cámara, en píxeles
_e = arte('espacio'); CIELO = np.concatenate([_e, _e[::-1]], 0)[:, 40:40 + 220, :3]; NUBE = arte('nubes')[:, 180:180 + 220]; r_ = RNG(5); POL = [(r_.uniform(0, NB * .8), r_.uniform(-1, 1), r_.uniform(.3, 1), int(r_.integers(4)), r_.random() < .3) for _ in range(64)]; TINTA = [rgb(c) for c in ('#ffd98c', '#fff3c8', '#c9b6ff', '#69c46a')]
AST = [(int(r_.integers(216)), r_.uniform(0, 520), rgb(['#ffffff', '#cfe0ff', '#ffe6b0', '#ffc9b0', '#b8b4ff'][r_.integers(5)]), r_.uniform(.35, 1), r_.random() < .16) for _ in range(150)]
def cielo(h, v):
    y = np.floor((h * .55 - np.arange(H)) / 5).astype(int) % CIELO.shape[0]; F = np.repeat(CIELO[y], 5, 1)[:, :W].astype(np.float32); L = []; e = max(1., abs(v) * .42 / 5)      # las estrellas se estiran con la velocidad
    for x, y0, c, a, g in AST:
        y = (y0 + h * .42 / 5) % 520 - 60; a = a / e ** .45
        if e < 1.6: y = math.floor(y)
        L.append((x, y, 1, e, *c, a))
        if g and e < 4: L.append((x - 1, y, 3, 1, *c, a * .5 / e)); L.append((x, y - 1, 1, e + 2, *c, a * .4 / e))
    trazos(F, L, 5); return F
def talla(alt): n = 62 if alt > 380 else 40 if alt > 235 else 26; return n, alt / R[n]['a'].shape[0]
def bicho(D, x, pie, alt, c='a', zy=1., al=1., hueso=1., mas=False):           # la rana con su calavera: centro, pies y alto en píxeles
    n, z = talla(alt); S = R[n][c]
    if hueso < 1: S = S.copy(); j = round(S.shape[0] * .575); S[j:, :, 3] = (S[j:, :, 3] * hueso).astype(np.uint8)
    pega(D, S, x - S.shape[1] * z / 2, pie - alt * zy, z, al, mas, z * zy)
def aro(D, x, y, u, r, c='#fff3c8'):                                            # el golpe: un aro de casillas y chispas
    if not 0 <= u < 1: return
    q = r * sale(u, 2.6); a = (1 - u) ** 1.3; L = []; C = rgb(c)
    for i in range(72): w = i / 72 * math.tau; L.append((math.floor((x + math.cos(w) * q) / 5), math.floor((y + math.sin(w) * q) / 5), 1 + (u < .4), 1 + (u < .4), *C, a))
    for i, (_, b, v, t, g) in enumerate(POL[:34]): w = i / 34 * math.tau + b; d = r * 1.5 * v * sale(u, 2); L.append((math.floor((x + math.cos(w) * d) / 5), math.floor((y + math.sin(w) * d + 130 * u * u) / 5), 1 + g, 1 + g, *TINTA[t], a))
    trazos(D, L, 5)
def brinco(k, A, B, pa, pb):                                                    # k: 0…NB; A y B: las dos escenas; pa y pb: (x, pies, alto) de la rana en cada una
    h = alto(k); v = (alto(k + .5) - alto(k - .5)); D = cielo(h, v); d = h
    S = A if k < NB / 2 else B
    ny = h - 1150; bl = min(210, abs(v) * .75)
    if -760 < ny < H: C = np.zeros((H, W, 4), np.float32); N_ = NUBE.astype(np.float32); y0, x0 = int(round(ny)), -10; T = cv2.resize(NUBE, None, fx=5, fy=5, interpolation=cv2.INTER_NEAREST)[:, 10:10 + W].astype(np.float32); T[..., :3] *= T[..., 3:] / 255; a0, a1 = max(0, y0), min(H, y0 + T.shape[0]); C[a0:a1] = T[a0 - y0:a1 - y0]; C = barrido(C, bl); D[:] = D * (1 - C[..., 3:] / 255) + C[..., :3]
    if d < H: y0 = int(round(d)); T = S[:H - y0]; m = np.clip(np.arange(T.shape[0]) / 150., 0, 1)[:, None, None].astype(np.float32); m = m * m * (3 - 2 * m) if y0 > 0 else 1.; E_ = np.zeros((H, W, 4), np.float32); E_[y0:, :, :3] = T * m; E_[y0:, :, 3:] = m; E_ = barrido(E_, bl) if y0 > 0 else E_; D[:] = D * (1 - E_[..., 3:]) + E_[..., :3]
    u = k / NB; ap = (540., 1120., 600.); q = lambda i, f=lambda z: z, g=lambda z: z: g((1 - u) ** 2 * f(pa[i]) + 2 * u * (1 - u) * (2 * f(ap[i]) - (f(pa[i]) + f(pb[i])) / 2) + u * u * f(pb[i])); x, y, a = q(0), q(1), q(2, math.log, math.exp)
    L = []                                                                    # el rastro se queda en el aire mientras la cámara sigue
    for t0, b, w, t, g in POL:
        e = (k - t0) / 16.
        if 0 <= e < 1: L.append((math.floor((x + b * a * .30) / 5), math.floor((y - a * .1 + (alto(k) - alto(t0)) * .8 + 60 * e) / 5), 1 + g, 1 + g, *TINTA[t], (1 - e) * w))
    trazos(D, L, 5); s = 1 if v > 0 else -1; j_ = min(1, abs(v) / 120)
    for j in range(4): bicho(D, x, y + s * 46 * (j + 1) * j_, a, 'd', 1, .17 * (1 - j / 4) * j_, 1, True)
    hueso = 1.
    if len(pa) > 3: hueso = min(hueso, u / .16)
    if len(pb) > 3: hueso = min(hueso, (1 - u) / .12)
    bicho(D, x, y, a, 'd' if u < .42 else 'c' if u < .5 else 'a' if u < .84 else 'd', 1 + .10 * j_, 1, lim(hueso)); return D
PEX = (791., 698., 150.)                                                       # la rana del relieve, en la página del examen
BX, BY, BZ = 542., 973., 4.5; PRU = (BX - 3, BY - 54 + 42 * BZ - 1, 42 * BZ, 'emblema')      # la del buje de la ruleta (solo el bicho, sin calavera)
PSA = (435 + 21 * 5., 279.7 * 5, 64 * 5.)                                      # y la de la torre
def sin_emblema(A):                                                           # el buje vacío, para cuando la rana aún no ha llegado o ya se ha ido
    A = A.copy(); y0, x0 = int(BY) - 85, int(BX) - 85; P = A[y0:y0 + 170, x0:x0 + 170]; m = np.zeros(P.shape[:2], np.uint8); m[22:158, 18:152] = ((P.astype(int).max(2) > 112) | (P[..., 1].astype(int) > P[..., 2].astype(int) - 8) | (P.astype(int).sum(2) < 95))[22:158, 18:152] * 255; m = cv2.dilate(m, np.ones((7, 7), np.uint8)); A[y0:y0 + 170, x0:x0 + 170] = cv2.inpaint(P, m, 5, cv2.INPAINT_TELEA); return A
def emblema(D, zy=1., al=1., dy=0.): pega(D, EMB, BX - 12 * BZ + EX, BY + 12 * BZ + EY - 24 * BZ * zy + dy, BZ, al, False, BZ * zy)
EX, EY = -3., 3.

# ---- los poderes: cada uno entra empujado por el anterior
CORTES = [(1644, 'fx-tesla-24-150', 8), (1658, 'fx-tesla-24-150', 71), (1686, 'fx-schrodinger-24-170', 10), (1700, 'fx-schrodinger-24-170', 86), (1728, 'fx-hamilton-84-130', 10), (1756, 'fx-hilbert-84-130', 8), (1784, 'fx-rubin-128-160', 3), (1798, 'fx-fermi-108-140', 10), (1812, 'fx-higgs-104-130', 1), (1826, 'fx-euler-130-160', 12), (1840, 'fx-planck-125-145', 6), (1847, 'fx-laplace-130-150', 8), (1854, 'fx-dirac-84-100', 3), (1861, 'fx-meitner-140-160', 5), (1868, None, 0)]
def escala(D, s, cy=930.):
    if abs(s - 1) < .0015: return D
    return cv2.warpAffine(D, np.float32([[s, 0, 540 * (1 - s)], [0, s, cy * (1 - s)]]), (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT_101)
def poder(f):
    i = max(j for j in range(len(CORTES) - 1) if CORTES[j][0] <= f); a, n, k0 = CORTES[i]; b = CORTES[i + 1][0]; k = f - a; D = toma(n, k0 + k); mismo = i and CORTES[i - 1][1] == n
    def z(q): e = .15 * math.exp(-max(0, q) / 2.1); s = max(0, q - (b - a - 3)) / 3; return (1 + e) * (1 + .16 * s * s)      # nunca por debajo de 1: no hay borde que rellenar
    s0, s1 = z(k), z(k + .9)
    if abs(s1 / s0 - 1) > .006: D = sum(escala(D, mez(s0, s1, j / 5)) for j in range(6)) / 6
    else: D = escala(D, s0 if abs(s0 - 1) > .004 else 1)
    w = .30 * math.exp(-k / 1.6); D += (255 - D) * w
    if 'tesla' in n and k0 > 40: q = 14 * (math.exp(-k / 5) + (math.exp(-(k - 18) / 5) if k >= 18 else 0)); D = sacude(D, q * math.sin(f * 2.3), q * math.cos(f * 1.9))
    return D

# ---- los rótulos. (dibujo, entra, sale, y, clase)
ROT = [('ley1', 9, 258, 205, 'v'), ('ley2', 57, 258, 312, 'v'), ('ley3', 135, 258, 408, 'v'),
       ('vue1', 330, 424, 128, 'p'), ('vue2', 344, 424, 282, 'p'), ('vue3', 430, 486, 190, 'p'),
       ('bar1', 538, 626, 150, 'p'), ('bar2', 566, 626, 345, 'p'), ('exa1', 756, 824, 140, 'p'), ('exa2', 836, 926, 168, 'p'),
       ('rul1', 980, 1042, 122, 'p'), ('rul2', 1050, 1152, 188, 'p'), ('sal1', 1204, 1304, 185, 'p'), ('sal2', 1322, 1402, 150, 'p'), ('sal3', 1350, 1418, 285, 'p'),
       ('ele1', 1542, 1600, 0, 'b'), ('ele2', 1651, 1734, 150, 'p'), ('fin1', 2022, 2105, 330, 'p'), ('fin2', 2036, 2105, 482, 'p'), ('fin3', 2192, 9999, 350, 'p')]
def sombra(D, a, hasta=700):                                                   # oscurece un poco el cielo para que se lea
    if a <= 0: return
    y = np.clip(np.arange(hasta) / hasta, 0, 1).astype(np.float32); D[:hasta] *= (1 - a * (1 - y * y * (3 - 2 * y)))[:, None, None]
_g = {}
def girado(S, g=-4.86):
    h, w = S.shape[:2]; c = math.hypot(w, h); n = int(c) + 2; M = cv2.getRotationMatrix2D((w / 2, h / 2), -g, 1); M[:, 2] += (n / 2 - w / 2, n / 2 - h / 2); P = S.astype(np.float32); P[..., :3] *= P[..., 3:] / 255; P = cv2.warpAffine(P, M, (n, n), flags=cv2.INTER_LINEAR); P[..., :3] = P[..., :3] * 255 / np.maximum(P[..., 3:], 1); return np.clip(P, 0, 255).astype(np.uint8)
def rotulos(D, f):
    for n, a, b, y, c in ROT:
        if f < a or f > b + 10: continue
        S = lee(TOMA + n + '.png'); s = suave((f - b) / 9) if f > b else 0.; u = (f - a) / FPS
        if c == 'v': pon_rotulo(D, S, 540, y + 16 * (1 - sale(u / .7)), suave(u / .5) * (1 - s))
        elif c == 'b':
            if n not in _g: _g[n] = girado(S)
            G_ = _g[n]; e = sale(u / .28); m = G_.shape[0] / 2; pega(D, G_, 540 - m - 420 * (1 - e) + 700 * entra(s, 2), 445 - m + 36 * (1 - e) - 60 * entra(s, 2), 1, lim(u / .09) * (1 - s))
        else: k = .80 + .20 * muelle(u + 1 / 60, 21, .52); px = S.shape[0] - 120; pon_rotulo(D, S, 540, y + (1 - k) * px * .55 - 22 * s, lim((f - a + 1) / 4) * (1 - s), k)
    if f >= G['gran'][0]: subida.letreros(D, f - 1166) if f < G['gran'][1] else None

def imagen(f):
    g = lambda k: G[k][0]
    if f < g('vuelo'): D = fachada.cuadro(f); sombra(D, .62 * suave(f / 30) * (1 - suave((f - 250) / 24)))
    elif f < 506: D = vuelo.cuadro(f - 300)
    elif f < 514: a = suave((f - 505.5) / 8); D = vuelo.cuadro(f - 300) * (1 - a) + cartas.cuadro(f - 524) * a
    elif f < g('examen'): D = cartas.cuadro(f - 524, rgba(pista('examen', f - 700)) if f >= 700 else None); sombra(D, .55 * suave((f - 534) / 12) * (1 - suave((f - 622) / 16)), 640)
    elif f < 942:
        D = toma('examen', f - 700)
        if f >= 928:                                                          # la rana de piedra cobra vida
            u = (f - 928) / 60; x, y, a = PEX; aro(D, x, y - 75, (f - 928) / 16, 150); bicho(D, x, y, a * (.8 + .2 * muelle(u, 34, .4)), 'b' if u < .05 else 'a' if f < 938 else 'c', 1 - .20 * suave((f - 936) / 4))
    elif f < g('ruleta'): D = brinco(f - 942, toma('examen', f - 700), sin_emblema(pista('ruleta', f - 942)).astype(np.float32), PEX, PRU)
    elif f < 1166:
        D = toma('ruleta', f - 942); k = f - 972
        if k < 26: aro(D, BX, BY, k / 26, 330); D = sacude(D, 13 * math.exp(-k / 6) * math.sin(k * 2.2), 13 * math.exp(-k / 6) * math.cos(k * 1.9))
        if k < 22: D = sin_emblema(np.clip(D, 0, 255).astype(np.uint8)).astype(np.float32); emblema(D, 1 - .26 * math.exp(-k / 5.5) * math.cos(k * .62))
        if f >= 1154: D = sin_emblema(np.clip(D, 0, 255).astype(np.uint8)).astype(np.float32); emblema(D, 1 - .24 * suave((f - 1154) / 8) + .06 * suave((f - 1163) / 3))
    elif f < g('gran'): D = brinco(f - 1166, sin_emblema(pista('ruleta', f - 942)).astype(np.float32), toma('salto', f - 1166), PRU, PSA)
    elif f < 1532:
        k = f - 1166; a = suave((k - subida.K0) / (subida.K1 - subida.K0)); D = toma('salto', k) if a < 1 else None
        if k < 47: q = (k - 30) / 60; x, y, al = PSA; bicho(D, x, y, al, 'd' if q < .1 else 'a', 1 - .24 * math.exp(-q * 13) * math.cos(q * 36))
        if k < 56: aro(D, PSA[0], PSA[1] - 10, (k - 30) / 26, 260); D = sacude(D, 11 * math.exp(-(k - 30) / 5) * math.sin(k * 2.2), 11 * math.exp(-(k - 30) / 5) * math.cos(k * 1.9))
        if a > 0: S = subida.cuadro(k); D = S if D is None else D * (1 - a) + S * a
    elif f < 1644: D = elenco.muro(f - 1532)
    elif f < g('agujero'): D = poder(f); sombra(D, .5 * (f < 1744), 520)
    elif f < g('final'): D = elenco.agujero(f - 1868)
    else: D = final.cuadro(f - 1980)
    rotulos(D, f); direccion.pinta(D, f)
    if f > G['final'][1] - 11: D *= 1 - suave((f - (G['final'][1] - 11)) / 10)     # y vuelta a la oscuridad del principio: el bucle no se nota
    return D
if __name__ == '__main__':
    q = sys.argv[1]
    if q == 'uno': guarda(imagen(int(sys.argv[3])), sys.argv[2])
    elif q == 'hoja':
        e = int(os.environ.get('ESC', 4)); n = int(os.environ.get('COL', 9)); L = [np.ascontiguousarray(cv2.resize(imagen(int(v)), (W // e, H // e), interpolation=cv2.INTER_AREA)) for v in sys.argv[3:]]; L += [np.zeros_like(L[0])] * (-len(L) % n); guarda(np.concatenate([np.concatenate(L[i:i + n], 1) for i in range(0, len(L), n)], 0), sys.argv[2])
    else:
        a, b = int(sys.argv[2]), int(sys.argv[3]); g = Graba(sys.argv[4]); [g.pon(imagen(f)) for f in range(a, b)]; g.fin()
