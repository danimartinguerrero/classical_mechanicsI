# Lo que comparten las sesenta cartas del almanaque. Cada una son tres telas de 90 × 102 (fondo, medio y delante), para que al inclinarla se vea que tiene fondo. Se ven 84 × 96: lo demás es margen.
import os, sys, json, re; AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(AQUI, '..'))
from pincel import *
W, H = 90, 102; ARTE = os.path.join(AQUI, '..', '..', 'arte') + '/'; _h = {}
def hoja(n):
    if n not in _h: _h[n] = np.array(Image.open(ARTE + n + '.png').convert('RGBA'))
    return _h[n]
_t = open(os.path.join(AQUI, '..', '..', 'arte.js')).read(); PZ = json.loads(_t[_t.index('{'):_t.index('};') + 1])
_n = open(os.path.join(AQUI, '..', '..', 'nucleo.js')).read(); SAB = [l.split('|')[0] for l in re.search(r'const SABIOS = Object\.fromEntries\(String\.raw`\n(.*?)`', _n, re.S).group(1).split('\n')]
def _rec(s, x, y, w, h): return (s.X > x) & (s.X < x + w) & (s.Y > y) & (s.Y < y + h)
Tela.rec = _rec
class Carta:
    def __init__(s): s.F, s.M, s.D = Tela(W, H), Tela(W, H), Tela(W, H)
CARTAS = {}
def carta(f): CARTAS[f.__name__[1:]] = f; return f
mezc = lambda a, b, k: '#%02x%02x%02x' % tuple(int(round(x + (y - x) * k)) for x, y in zip(rgb(a), rgb(b)))
# ---- superficies: ninguna queda lisa
def cielo(t, R, y0=0, y1=H, sem=1, k=1.5, lon=9):              # de arriba abajo, a pinceladas horizontales
    v = (t.Y - y0) / (y1 - y0) * len(R) + (racha(W, H, sem, lon) - .5) * k; m = (t.Y > y0) & (t.Y < y1); t.tonos(m, np.floor(v), R)
def estrellas(t, n, sem=2, y1=H, C=('#ffffff', '#cfe0ff', '#ffe6b0', '#8f9fe8', '#8f9fe8'), cruz=.08, y0=0):
    r = RNG(sem)
    for _ in range(n):
        x, y = int(r.integers(0, W)), int(y0 + r.random() ** 1.2 * (y1 - y0)); c = C[int(r.integers(0, len(C)))]; t.px(x, y, c)
        if r.random() < cruz: [t.px(x + a, y + b, mezc(c, '#1a2360', .45)) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))]; t.px(x, y, '#ffffff')
def halo(t, x, y, r, C, sem=3, k=.16, m=None, ach=1):           # resplandor a manchas: C va de fuera adentro
    n = eq(campo(W, H, 6, 2.6, sem, 3)); d = np.hypot(t.X - x, (t.Y - y) / ach) / r + (n - .5) * k * 2
    for i, c in enumerate(C): q = d < 1 - i / len(C); t.pon(q if m is None else q & m, c)
def bola(t, x, y, r, R, luz=(-.55, -.6), sem=4, amb=.16, man=.3, e=5, ach=1, borde=None):        # R va de la sombra a la luz
    X, Y = (t.X - x) / r, (t.Y - y) / r / ach; m = X * X + Y * Y < 1; z = np.sqrt(np.clip(1 - X * X - Y * Y, 0, 1)); l = np.array([*luz, .58]); l = l / np.linalg.norm(l); n = eq(campo(W, H, e, e * .6, sem, 3)); v = amb + (1 - amb) * np.clip(X * l[0] + Y * l[1] + z * l[2], 0, 1) + (n - .5) * man
    t.tonos(m, np.floor(np.clip(v, 0, .999) * len(R)), R); borde and t.pon(m & ~corre(m, -1, -1) | m & ~corre(m, -1, 0) & (t.X > x), borde); return m
def bloque(t, x, y, w, h, R, sem=1, v=False, luz=True, den=.16):   # R: sombra, oscuro, medio, claro, luz
    R = list(R) + [R[-1]] * (5 - len(R)); x, y, w, h = int(x), int(y), int(w), int(h); m = t.rec(x, y, w, h); t.pon(m, R[2]); t.trazos(m, max(3, int(w * h * den)), (2, 8) if not v else (2, 9), math.pi / 2 if v else 0., [R[1], R[2], R[3], R[2]], sem)
    if luz: r = RNG(sem + 50); [r.random() < .9 and t.px(x + i, y, R[4]) for i in range(w)]; [r.random() < .85 and t.px(x, y + j, R[3]) for j in range(1, h)]; [r.random() < .92 and t.px(x + i, y + h - 1, R[0]) for i in range(w)]; [r.random() < .9 and t.px(x + w - 1, y + j, R[1]) for j in range(1, h)]
    return m
def cilindro(t, x, y, w, h, R, sem=1, tapa=0):                   # de pie, con la luz a la izquierda
    X = (t.X - x) / w; m = t.rec(x, y, w, h); n = eq(campo(W, H, 2, 9, sem, 2)); v = np.exp(-((X - .28) / .26) ** 2) * .86 + .10 + (n - .5) * .2 - .18 * (X > .86); t.tonos(m, np.floor(np.clip(v, 0, .999) * len(R)), R)
    if tapa: e = ((t.X - x - w / 2) / (w / 2)) ** 2 + ((t.Y - y) / tapa) ** 2 < 1; t.pon(e, R[-2]); t.trazos(e, w, (2, 5), 0., [R[-1], R[-2], R[-3]], sem + 3)
    return m
def suelo(t, y, R, sem=5, filo=None, y1=H, den=.15):
    m = (t.Y > y) & (t.Y < y1); t.pon(m, R[1]); t.trazos(m, int(W * (y1 - y) * den), (3, 14), 0., R, sem); filo and [RNG(sem + x).random() < .88 and t.px(x, y, filo) for x in range(W)]; return m
def masa(t, P, R, sem=6, ang=(-.5, .5), den=.2, filo=None, lado=(-1, -1)):      # una forma cualquiera, a trazos
    m = P if isinstance(P, np.ndarray) else t.poli(P); t.pon(m, R[len(R) // 2]); t.trazos(m, int(m.sum() * den), (2, 7), ang, R, sem); filo and t.filo(m, *lado, filo, .8, sem); return m
def copa(t, x, y, rx, ry, R, sem=7, luz=(-1, -1)):                # follaje: trazos cortos por capas, de la sombra a la luz
    b = bulto(W, H, 11, sem); m = ((t.X - x) / rx) ** 2 + ((t.Y - y) / ry) ** 2 < .62 + b * .55; m = hoja_borde(m, sem, .5, 2); t.pon(m, R[0]); l = np.clip(.5 + ((t.X - x) / rx * luz[0] + (t.Y - y) / ry * luz[1]) * .42 + (campo(W, H, 6, 4, sem + 1, 3) - .5) * 1.1, 0, .999); t.trazos(m, int(m.sum() * .42), (1, 4), (-.9, .9), R, sem, pref=l); return m
# ---- trazos sueltos
def linea(t, x0, y0, x1, y1, c, g=1, k=1., sem=1):
    n = int(max(abs(x1 - x0), abs(y1 - y0))) + 1; r = RNG(sem)
    for i in range(n + 1):
        if r.random() <= k: [t.px(x0 + (x1 - x0) * i / n + (j if abs(y1 - y0) > abs(x1 - x0) else 0), y0 + (y1 - y0) * i / n + (0 if abs(y1 - y0) > abs(x1 - x0) else j), c) for j in range(g)]
def aro(t, x, y, rx, ry, c, a0=0, a1=360, k=1., sem=1, g=1):
    n = int(7 * max(rx, ry)); r = RNG(sem)
    for i in range(n + 1): a = math.radians(a0 + (a1 - a0) * i / n); r.random() <= k and [t.px(x + (rx - j) * math.cos(a), y + (ry - j) * math.sin(a), c) for j in range(g)]
def velo(t, m, c, a):                                          # tiñe lo que ya hay
    q = m & t.solido(); t.a[q, :3] = np.round(t.a[q, :3] * (1 - a) + np.array(rgb(c)) * a).astype(np.uint8)
def dib(t, x, y, F, C): [t.px(x + i, y + j, C[k]) for j, f in enumerate(F) for i, k in enumerate(f) if k in C]
def filete(t, c='#0c0a24', m=None):                            # contorno oscuro por fuera, para separar del fondo
    o = t.solido() if m is None else m; v = corre(o, 1, 0) | corre(o, -1, 0) | corre(o, 0, 1) | corre(o, 0, -1); t.pon(v & ~o, c)
def sabio(t, id, cuadro, x, y, rev=False):                     # (x, y): donde pisa
    i = SAB.index(id) * 32; a = hoja('elenco')[i:i + 32, cuadro * 41:cuadro * 41 + 41]; a = a[:, ::-1] if rev else a; o = Tela(41, 32); o.a = a.copy(); t.pega(o, x - 20, y - 30)
def pieza(t, n, x, y, k=1, rev=False):
    p = PZ[n]; a = hoja(p[0])[p[2]:p[2] + p[4], p[1]:p[1] + p[3]]; a = a[:, ::-1] if rev else a
    if k != 1: h, w = int(a.shape[0] * k), int(a.shape[1] * k); a = a[(np.arange(h) / k).astype(int)][:, (np.arange(w) / k).astype(int)]
    o = Tela(a.shape[1], a.shape[0]); o.a = a.copy(); o.a[o.a[..., 3] < 128] = 0; t.pega(o, x, y)
LET = {k: v.split('/') for k, v in {'d': '..#/..#/.##/#.#/.##', '?': '###/..#/.##/.../.#.', '0': '###/#.#/#.#/#.#/###', '1': '.#./##./.#./.#./###', '2': '###/..#/###/#../###', '3': '###/..#/.##/..#/###', '4': '#.#/#.#/###/..#/..#', '5': '###/#../###/..#/###', '6': '###/#../###/#.#/###', '7': '###/..#/..#/.#./.#.', '8': '###/#.#/###/#.#/###', '9': '###/#.#/###/..#/###', 'x': '.../#.#/.#./#.#/...', 'y': '.../#.#/#.#/.#./#..', 'z': '.../###/.#./#../###', 'n': '.../##./#.#/#.#/...', 'i': '#/./#/#/#', 'j': '.#/../.#/.#/##', 'k': '#../#.#/##./#.#/#.#', '=': '.../###/.../###/...', '+': '.../.#./###/.#./...', '-': '.../.../###/.../...', '/': '..#/..#/.#./#../#..', ':': './#/./#/.', 'T': '###/.#./.#./.#./.#.', 'a': '.../.##/#.#/#.#/.##', 'E': '###/#../##./#../###', 'm': '...../####./#.#.#/#.#.#/#.#.#', 'c': '.../.##/#../#../.##', 'O': '###/#.#/#.#/#.#/###', 'C': '###/#../#../#../###', 'U': '#.#/#.#/#.#/#.#/###', 'B': '##./#.#/##./#.#/##.', 'R': '##./#.#/##./#.#/#.#', 'A': '.#./#.#/###/#.#/#.#', 'L': '#../#../#../#../###', 'N': '#.#/###/###/###/#.#', 'Q': '###/#.#/#.#/###/..#', 'D': '##./#.#/#.#/#.#/##.', 'X': '#.#/#.#/.#./#.#/#.#', 'V': '#.#/#.#/#.#/#.#/.#.', 'I': '#/#/#/#/#', 'K': '#.#/#.#/##./#.#/#.#', ',': '././././#', '.': '././././#', 'M': '#.#/###/###/#.#/#.#', 'S': '###/#../###/..#/###', 'P': '###/#.#/###/#../#..', '²': '##/.#/#./##/..', 'π': '.../###/#.#/#.#/#.#'}.items()}
def letras(t, x, y, s, c):
    for q in s:
        if q == ' ': x += 2; continue
        L = LET[q]; [t.px(x + i, y + j, c) for j, f in enumerate(L) for i, k in enumerate(f) if k == '#']; x += len(L[0]) + 1
    return x
# ---- gamas que se repiten
NOCHE = ['#0a1030', '#0d1540', '#121c52', '#1a2866', '#243578', '#33478e']; ESPACIO = ['#05061c', '#080a28', '#0c0f34', '#0a0c2c', '#060820']; ALBA = ['#16204f', '#2a2c66', '#4a3a78', '#7d4a80', '#b8607c', '#ea8a72', '#ffbe84', '#ffe0a4']; OCASO = ['#1a1c54', '#33286a', '#5c357a', '#93467c', '#cc5f6c', '#f48a5c', '#ffb866', '#ffe08e']; DIA = ['#3f78c8', '#5490d8', '#6fa8e4', '#8fc0ee', '#b2d8f4', '#d4ecf6']
MAD = ['#2a1426', '#4a2430', '#6b3634', '#8a4d3e', '#c4835a']; MADO = ['#160c22', '#2a1630', '#3d2038', '#542e40', '#7a4a4c']; LAT = ['#4a2436', '#8f5038', '#cf8b3e', '#f2bd58', '#fff0b0']; COBRE = ['#3a1626', '#74302e', '#b0552f', '#de8a4a', '#ffc890']; HIERRO = ['#141630', '#2a2f52', '#454c78', '#6a74a4', '#aab6dc']; PIEDRA = ['#4a2642', '#8f5038', '#c47c48', '#dc9a5c', '#ffd098']; PAPEL = ['#b88a62', '#dcb988', '#f0dcb2', '#f9eed0', '#fffaea']; HIERBA = ['#0e1a30', '#15283a', '#1d3a40', '#2a5048', '#4a7a50']; GRIS = ['#23264a', '#4a4e7a', '#767ca6', '#a4abcc', '#d4daee', '#ffffff']; AGUA = ['#14204e', '#1c3068', '#284684', '#3d64a8', '#6f9cd8']; NIEVE = ['#6a7cb4', '#93a6d4', '#b8c8ea', '#dbe6f8', '#ffffff']
