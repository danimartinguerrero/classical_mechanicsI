# Cámara de pixel art: pega dibujos hechos a casillas en cualquier sitio y a cualquier escala, con el canto de cada
# casilla nítido y sin saltos aunque el movimiento sea de menos de una casilla.
import os, sys, math, json, subprocess, numpy as np, cv2
from numba import njit, prange
from PIL import Image
AQUI = os.path.dirname(os.path.abspath(__file__)); JUEGO = os.path.normpath(os.path.join(AQUI, '../../../juego'))
sys.path.insert(0, os.path.join(JUEGO, 'fuente-arte'))
W, H, FPS = 1080, 1920, 60
G = json.load(open(os.path.join(AQUI, 'guion.json')))
rgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
lim = lambda x, a=0., b=1.: a if x < a else b if x > b else x
mez = lambda a, b, t: a + (b - a) * t
def suave(t): t = lim(t); return t * t * (3 - 2 * t)
def jerk(t): t = lim(t); return t * t * t * (10 - 15 * t + 6 * t * t)          # el movimiento natural de una mano: arranca y para sin tirones
def sale(t, n=3): return 1 - (1 - lim(t)) ** n                                # rápido al principio
def entra(t, n=3): return lim(t) ** n
def muelle(t, w=9., z=.55):                                                   # llega, se pasa un poco y vuelve
    if t <= 0: return 0.
    q = w * math.sqrt(1 - z * z); return 1 - math.exp(-z * w * t) * (math.cos(q * t) + z * w / q * math.sin(q * t))

@njit(cache=True, fastmath=True, parallel=True)
def _pega(D, S, x, y, zx, zy, al, mas):
    h, w = S.shape[0], S.shape[1]; Hd, Wd = D.shape[0], D.shape[1]
    y0, y1 = max(0, int(math.floor(y - 1))), min(Hd, int(math.ceil(y + h * zy + 1))); x0, x1 = max(0, int(math.floor(x - 1))), min(Wd, int(math.ceil(x + w * zx + 1)))
    for Y in prange(y0, y1):
        v = (Y + .5 - y) / zy - .5; j = math.floor(v); f = v - j; f = (f - .5) * zy + .5; f = 0. if f < 0 else 1. if f > 1 else f; j = int(j)
        for X in range(x0, x1):
            u = (X + .5 - x) / zx - .5; i = math.floor(u); e = u - i; e = (e - .5) * zx + .5; e = 0. if e < 0 else 1. if e > 1 else e; i = int(i)
            r = g = b = a = 0.
            for jj in range(2):
                q = j + jj
                if q < 0 or q >= h: continue
                wj = f if jj else 1 - f
                if wj <= 0: continue
                for ii in range(2):
                    p = i + ii
                    if p < 0 or p >= w: continue
                    k = wj * (e if ii else 1 - e)
                    if k <= 0: continue
                    s = S[q, p]; m = k * s[3] * 0.00392156862745098
                    r += m * s[0]; g += m * s[1]; b += m * s[2]; a += m
            if a <= 0: continue
            a *= al; r *= al; g *= al; b *= al; d = D[Y, X]
            if mas: d[0] = min(255., d[0] + r); d[1] = min(255., d[1] + g); d[2] = min(255., d[2] + b)
            else: d[0] = r + d[0] * (1 - a); d[1] = g + d[1] * (1 - a); d[2] = b + d[2] * (1 - a)
def pega(D, S, x, y, z=1., al=1., mas=False, zy=None):                        # S: dibujo RGBA; x, y: su esquina en píxeles; z: píxeles por casilla
    if al > 0: _pega(D, S, float(x), float(y), float(z), float(zy or z), float(al), mas)
@njit(cache=True, fastmath=True)
def _trazos(D, R, mas):
    Hd, Wd = D.shape[0], D.shape[1]
    for n in range(R.shape[0]):
        x, y, w, h, r, g, b, a = R[n]
        if a <= 0: continue
        x1, y1 = x + w, y + h
        for Y in range(max(0, int(math.floor(y))), min(Hd, int(math.ceil(y1)))):
            cy = min(y1, Y + 1) - max(y, Y)
            for X in range(max(0, int(math.floor(x))), min(Wd, int(math.ceil(x1)))):
                q = a * cy * (min(x1, X + 1) - max(x, X)); d = D[Y, X]
                if mas: d[0] = min(255., d[0] + q * r); d[1] = min(255., d[1] + q * g); d[2] = min(255., d[2] + q * b)
                else: d[0] += q * (r - d[0]); d[1] += q * (g - d[1]); d[2] += q * (b - d[2])
def trazos(D, L, z=1., x0=0., y0=0., mas=False):                              # L: filas (x, y, ancho, alto, r, g, b, opacidad) en casillas; z: píxeles por casilla
    R = np.array(L, np.float32).reshape(-1, 8)
    if len(R): R[:, 0] = x0 + R[:, 0] * z; R[:, 1] = y0 + R[:, 1] * z; R[:, 2:4] *= z; _trazos(D, R, mas)
def pon_rotulo(D, S, cx, y, al=1., k=1.):                                     # un rótulo de letras.js centrado en cx, con su renglón arriba en y
    if al <= .003: return
    h, w = S.shape[:2]; pega(D, S, cx - w * k / 2, y - 60 * k, k, al)
def lona(c=(0, 0, 0)): D = np.empty((H, W, 3), np.float32); D[:] = c; return D

_a = {}
def lee(f):
    if f not in _a: _a[f] = np.array(Image.open(f).convert('RGBA'))
    return _a[f]
def _pz():
    import re; s = open(os.path.join(JUEGO, 'arte.js'), encoding='utf8').read(); i = s.index('const PZ = ') + 11; return json.loads(s[i:s.index('};', i) + 1])
PZ = _pz()
def arte(k): f, x, y, w, h = PZ[k]; return lee(os.path.join(JUEGO, 'arte', f + '.png'))[y:y + h, x:x + w].copy()
def sabio(k, i=0):                                                            # un personaje del elenco, 40 × 32
    raise NotImplementedError

def sacude(D, dx, dy):                                                        # temblor de cámara
    if abs(dx) + abs(dy) < .05: return D
    return cv2.warpAffine(D, np.float32([[1, 0, dx], [0, 1, dy]]), (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
def barrido(D, k):                                                            # desenfoque vertical de un movimiento de k píxeles por cuadro
    k = int(abs(k)) | 1
    return D if k < 4 else cv2.blur(D, (1, k), borderType=cv2.BORDER_REPLICATE)
class Graba:                                                                  # sin pérdidas, para montar después
    def __init__(s, f, w=W, h=H): s.p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{w}x{h}', '-r', str(FPS), '-i', '-', '-c:v', 'libx264rgb', '-qp', '0', '-preset', 'ultrafast', '-g', '60', f], stdin=subprocess.PIPE)
    def pon(s, D): s.p.stdin.write(np.clip(D + .5, 0, 255).astype(np.uint8).tobytes())
    def fin(s): s.p.stdin.close(); s.p.wait()
def guarda(D, f): Image.fromarray(np.clip(D + .5, 0, 255).astype(np.uint8)).save(f)
