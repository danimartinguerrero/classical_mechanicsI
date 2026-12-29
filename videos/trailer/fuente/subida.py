# El gran salto: sigue justo donde lo deja la toma del juego y sube, sin cortes, hasta la luz más antigua del universo.
# c son las casillas que lleva subidas la cámara, como en juego/subida.js; todo se coloca con las mismas cuentas, pero con los sitios más juntos.
import sys, json, math, numpy as np, cv2
from cine import *
from pincel import RNG
TOMA = os.environ.get('TOMAS_', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tomas/'))
PRE = 30; N_ = G['gran'][1] - G['gran'][0]; K0, K1 = 178, 190; KF = PRE + N_                   # k: cuadro de la toma; entre K0 y K1 se funden la toma y esto; en KF, todo es luz
Z = 5.; WC, HC = 216, 384; FX = 108.; F = 262.9
_L = [(round(r[0] * 60), *map(float, r[2].split(','))) for r in json.load(open(os.path.join(AQUI, 'sucesos/salto.json')))['REG'] if r[1] == 'espia']
def _camino():                                                                # la subida del juego hasta K1, y a partir de ahí la nuestra, con la misma velocidad en el empalme
    q = np.interp(np.arange(0, 199), [a for a, _, _ in _L], [b for _, b, _ in _L]); C = list(q[:187]); v0 = q[186] - q[185]; V = 11.6; A, B = 215, KF - 46
    for k in range(187, KF + 40): v = mez(v0, V, suave((k - 186) / (A - 186))) if k < A else V if k < B else mez(V, 3.4, suave((k - B) / 46)); C.append(C[-1] + v)
    return np.array(C)
CAM = _camino()
def cam(k): return float(np.interp(k, np.arange(len(CAM)), CAM))
def vel(k): return (cam(k + .5) - cam(k - .5))
CF = cam(KF); FONDO = CF - 118                                                # a qué altura está el fondo de microondas
# dibujo, altura, x desde la rana, profundidad
COSAS = [('estacion', 392, -56, 1.), ('luna', 604, -46, .95), ('marte', 742, 66, 1.), ('saturno', 876, 34, .92), ('cometa', 1006, -44, 1.), ('orion', 1150, 6, .84), ('centro', 1362, -2, .87), ('andromeda', 1582, 0, .84)]
SITIOS = [392, 604, 876, 1150, 1362, 1582, FONDO + 130]                        # cuándo sale cada letrero
P_ = {k: arte(k) for k, *_ in COSAS}; ESP, CIE, SIE, TEJ, AZO, NUB, TIE, BOR = (arte(k) for k in ('espacio', 'cielo', 'sierra', 'tejados', 'azotea', 'nubes', 'tierra', 'borde')); BOR2 = BOR[::-1].copy()
R40 = {k: arte('rana40' + k) for k in 'abcde'}; ELE = lee(os.path.join(JUEGO, 'arte', 'elenco.png'))
import re
_ids = re.findall(r"^(\w+)\|", open(os.path.join(JUEGO, 'nucleo.js'), encoding='utf8').read().split('SABIOS = Object.fromEntries(String.raw`')[1].split('`')[0].strip(), re.M)
def sab(i, c): return ELE[i * 32:i * 32 + 32, c * 41:c * 41 + 41].copy()
r = RNG(5); f8 = lambda c, a=1.: (*rgb(c), a)
EST = []
for _ in range(round(WC * HC / 520)): p = [.10, .10, .22, .22, .42][r.integers(5)]; EST.append((int(r.random() * WC), r.random() * (HC + 80), p, .4 + r.random() * 1.5, r.random() * 9, rgb(['#ffffff', '#cfe0ff', '#a9b8f4', '#ffe6b0', '#ffc9b0', '#b8b4ff'][r.integers(6)]), r.random() < p * .5))
GAL = [(int(r.random() * WC), r.random() * (HC + 80), .14 + r.random() * .3, 2 + int(r.random() ** 2 * 6), 1 + int(r.random() * 2), rgb(['#7f94ee', '#ffcf9a', '#c0a8f4', '#ffb0a0', '#a8d0ff'][r.integers(5)]), r.random(), 1 if r.random() < .5 else -1) for _ in range(round(WC * HC / 1300))]
VEL = []                                                                      # pinceladas de color que tiñen cada región
for p, a, n, C in ((760, 70, 300, ['#1f1640', '#2c1a44', '#33204a']), (900, 60, 260, ['#1d1a48', '#281f4c', '#2f2450']), (1150, 110, 760, ['#1b1450', '#281758', '#371a5c', '#2a1a62']), (1362, 90, 640, ['#24123c', '#351740', '#471c42', '#1c1140']), (1582, 110, 660, ['#101c56', '#152566', '#1c2c74', '#1a1c58']), (FONDO - 60, 90, 420, ['#1a1548', '#241a50', '#2a2360'])):
    for _ in range(n): z = (r.random() + r.random() + r.random() - 1.5) / 1.5; VEL.append((int(r.random() * (WC + 60)) - 60, p + z * a * 1.3, 5 + int(r.random() * r.random() * 58), rgb(C[r.integers(len(C))])))
VEL = np.array([(x, y, l, *c) for x, y, l, c in VEL], np.float32)
CHI = [(r.random() * math.tau, 2 + r.random() * 4, r.random() * 9, 44 + r.random() * 90, .25 + .2 * r.random()) for _ in range(34)]
ESTELA = [(r.uniform(-15, 15), r.uniform(-3, 6), r.uniform(.5, 1.3), r.uniform(-9, 9), rgb(['#ffd98c', '#fff3c8', '#c9b6ff', '#8fa8f0', '#ff9d8a'][r.integers(5)]), r.random() < .24) for _ in range(900)]
RAYAS = [(r.uniform(0, WC), r.uniform(8, 30), r.uniform(1.5, 2.3), r.random()) for _ in range(22)]

def capa(D, S, x, y, al=1.):
    if y > HC or y + S.shape[0] < 0: return
    x = x % 640 - 640
    while x < WC: pega(D, S, x * Z, y * Z, Z, al); x += 640
def burbuja(D, x, y, rr, a):
    L = []
    for i in range(72): u = i / 72 * math.tau; b = 1 if 3.5 < u < 4.4 else .8 if .5 < u < 1.3 else .42; L.append((x + rr * math.cos(u) - .5, y + rr * math.sin(u) - .5, 1, 1, *(rgb('#ffffff') if 3.5 < u < 4.4 else rgb('#bfdcff')), a * b))
    for i, j in ((-.62, -.44), (-.56, -.54), (-.46, -.62), (-.70, -.30)): L.append((x + i * rr, y + j * rr, 1, 1, 255, 255, 255, a * .9))
    for j in range(-int(rr) + 1, int(rr)): l = math.floor(math.sqrt(max(0, rr * rr - j * j))); L.append((x - l, y + j, 2 * l, 1, *rgb('#9fd0ff'), a * .08))
    trazos(D, L, Z)
_sy = {}
def cuelga(k):                                                                # quien va colgado de la cuerda se queda atrás cuando la rana acelera
    if not _sy:
        s = 0.
        for q in range(150, KF + 40): s += (min(26, vel(q) * 60 * .06) - s) * (1 - math.exp(-6 / 60)); _sy[q] = s
    q = int(math.floor(k)); return mez(_sy[q], _sy[q + 1], k - q)

def cuadro(k):
    t = k / 60 + 6.; c = cam(k); v = vel(k); D = lona(rgb('#0a0f30')); lejos = suave((c - 1440) / 120); atm = lim((c - 24) / 160)
    y0 = c * .16 % 320
    for y in (y0 - 320, y0, y0 + 320): capa(D, ESP, 0, y)
    y = F - 34 - (VEL[:, 1] - c) * .55; m = (y > -2) & (y < HC + 2); V = VEL[m]; trazos(D, np.stack([V[:, 0], y[m], V[:, 2], np.ones(len(V)), V[:, 3], V[:, 4], V[:, 5], np.full(len(V), .92)], 1), Z)
    al = max(1., v * .72); L = []
    for x, y, p, w, a, col, g in EST:
        if ((x * 7 + int(a * 100)) % 97) / 97 < lejos * .9: continue
        b = .5 + .5 * math.sin(t * w * 2 + a); y = (y + c * p) % (HC + 80) - 40
        if b < .22 and al < 3: continue
        o = (1 if b > .8 else .7 if b > .5 else .42) * (.3 + .7 * atm); q = max(1., al * p * 1.3); L.append((x, y - q + 1, 1, q, *col, o))
        if g and b > .72 and q < 3: L += [(x - 1, y, 3, 1, *col, o * .5), (x, y - 1, 1, 3, *col, o * .5)]
    if lejos:
        for x, y, p, l, h, col, q, d in GAL:
            if q > lejos: continue
            y = (y + c * p) % (HC + 80) - 40; L += [(x + i, y + int(d * i * .4), 1, h, *col, .85) for i in range(l)]
            if l > 3: L.append((x + (l >> 1), y + int(d * (l >> 1) * .4), 1, 1, 255, 255, 255, .85))
    trazos(D, L, Z)
    y = F - 340 - (FONDO - c) * .9                                            # el fondo de microondas, con los filamentos por delante
    if y + 510 > 0:
        capa(D, BOR, 0, y)
        if y > 0: capa(D, BOR2, 0, y - 510)
    if F - 409 + c * .8 < HC: capa(D, CIE, -(336 - FX), F - 409 + c * .8); capa(D, SIE, -(336 - FX), F - 89 + c * .86)
    for n, Y, x, p in COSAS:
        S = P_[n]; h, w = S.shape[:2]; y = F - 34 - (Y - c) * p
        if y - h > HC or y + h < 0: continue
        if n in ('estacion', 'cometa'): x += 2.4 * math.sin(t * .23 + Y); y += 2 * math.sin(t * .31 + Y * 2)
        pega(D, S, (FX + x - w / 2) * Z, (y - h / 2) * Z, Z)
        if n == 'centro':
            L = []
            for i, (a0, T, u0, q, s) in enumerate(CHI):
                a = a0 + t * s
                if math.sin(a) < 0 and q < 60: continue
                L.append((FX + x + q * math.cos(a), y + q * .2 * math.sin(a), 2, 1, *rgb(('#fff2c0', '#ffd06a', '#ff9d42')[i % 3]), 1))
            trazos(D, L, Z)
    if c < 620: x0 = 320 - FX; capa(D, NUB, -x0 - 170 + t * 1.2, F - 52 - (152 - c) * 2.7); capa(D, TEJ, -x0, F - 41 + c * .95)
    s = suave((c - 215) / 120) * 112 if c < 380 else 112 * (1 - suave((c - 430) / 300))                 # el limbo de la Tierra
    if s > 1: pega(D, TIE, (FX - 320) * Z, (HC - s) * Z, Z)
    if c < 420: capa(D, AZO, FX - 320, F - 75 + c * 1.12)
    if c < 400: capa(D, NUB, FX - 260 - t * 2.1, F + 2 - (104 - c) * 3.4)
    D = barrido(D, min(26, max(0, v * Z - 10) * .42))
    # la estela y las rayas de la velocidad
    L = []; w = lim((v - 1.5) / 5)
    for i, (x, dy, T, vx, col, g) in enumerate(ESTELA):
        kn = 150 + i * (KF + 20 - 150) / len(ESTELA); u = (k - kn) / 60 / T
        if u < 0 or u > 1: continue
        y = F + dy + (c - cam(kn)); a = 1 - u
        if y > HC: continue
        L.append((FX + x + vx * u, y, 1, 2 if a > .7 else 1, *col, 1 if a > .6 else .6 if a > .3 else .3))
        if g and a > .4: L += [(FX + x + vx * u - 1, y, 3, 1, *col, .8), (FX + x + vx * u, y - 1, 1, 3, *col, .8)]
    for x, l, q, u in RAYAS: y = (u * 700 + (c - 60) * q) % 700 - 60; L.append((x, y, 1, l * (.5 + w), 207, 224, 255, .24 * w))
    trazos(D, L, Z)
    # la rana y quien va con ella
    b = 2.2 * math.sin(t * .95); y = F + b; qx, qy = FX + 34, y - 7 + cuelga(k) + 1.8 * math.sin(t * .8 + 2); L = []
    for i in range(29):
        u = i / 28; X = FX + 15 + (qx - 4 - FX - 15) * u; Y = y - 14 + (qy - 13 - y + 14) * u + 7 * math.sin(u * math.pi) + math.sin(t * 1.1 + u * 5) * .8
        if i % 3 != 2: L.append((X, Y, 1, 1, *rgb('#8b97c8'), 1))
    trazos(D, L, Z); S = R40['d'].copy()
    for j, (a, d) in enumerate(((18, 37), (21, 36), (22, 40), (19, 41), (8, 36), (10, 39))):
        m = math.sin(t * (1.1 + j * .23) * 2 + j * 2)
        if m > .1: S[d, a] = (*rgb('#ffffff' if m > .8 else ('#ffd98c', '#c9b6ff', '#cfe0ff')[j % 3]), 255)
    pega(D, S, (FX - 21) * Z, (y - 64) * Z, Z); pega(D, sab(_ids.index('kovalevskaya'), 9 + int(t * 5) % 2), (qx - 20) * Z, (qy - 31) * Z, Z); cas = lim((c - 240) / 40)
    if cas > 0: burbuja(D, FX - 1, y - 49, 18, cas); burbuja(D, qx + .5, qy - 21, 11, cas)
    # la luz del final
    q = entra((k - (KF - 30)) / 30, 2.4)
    if q > 0: g = np.linspace(1.25, .75, H, dtype=np.float32)[:, None, None]; D += (np.float32([255, 250, 236]) - D) * np.clip(q * g * 1.02, 0, 1)
    return D
ROT = {}; ENTRA = [q - 1166 for q in (1371, 1392, 1413, 1434, 1455, 1476, 1504, 1540)]            # cada sitio, con su acorde: semicorcheas de tres en tres
def letreros(D, k):                                                           # por dónde va: cada sitio empuja hacia arriba al anterior
    if not ROT: ROT.update({i: (lee(TOMA + f'hito{i}n.png'), lee(TOMA + f'hito{i}d.png')) for i in range(7)})
    for i, Y in enumerate(SITIOS):
        a, b = k - ENTRA[i], k - ENTRA[i + 1]
        if a < 0 or b > 0: continue
        e = sale(a / 9); s = suave((b + 4) / 4) if b > -4 else 0; al = lim((a + 1) / 3) * (1 - s); dy = 40 * (1 - e) - 26 * s; pon_rotulo(D, ROT[i][0], 540, 560 + dy, al); pon_rotulo(D, ROT[i][1], 540, 644 + dy * 1.25, al)
if __name__ == '__main__':
    if sys.argv[1] == 'hoja':
        L = []
        for q in sys.argv[3:]: D = cuadro(float(q)); letreros(D, float(q)); L.append(D[::3, ::3])
        n = 9; L += [np.zeros_like(L[0])] * (-len(L) % n); guarda(np.concatenate([np.concatenate(L[i:i + n], 1) for i in range(0, len(L), n)], 0), sys.argv[2])
    elif sys.argv[1] == 'uno': D = cuadro(float(sys.argv[3])); letreros(D, float(sys.argv[3])); guarda(D, sys.argv[2])
