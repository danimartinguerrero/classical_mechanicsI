# El final: unas estrellas en la oscuridad que resultan estar dentro de la calavera, y Salamanca entera alrededor.
# El mundo son 270 × 480 casillas (las capas y las cuentas de juego/portada.js, sin los postes de los botones); la cámara solo se aleja.
import sys, math, re, numpy as np, cv2
from cine import *
from pincel import RNG
from elenco import estampa, ELE, DONDE, cual
WC, HC, Z1 = 270, 480, 4.; AG = 326; GR = AG + 34; X0 = 378 - WC // 2; RX, RY = 26, GR - 100                    # RX, RY: esquina de la rana
r_ = RNG(21); A = {k: arte(k) for k in ('cielo', 'sierra', 'ciudad', 'reflejo', 'suelo', 'penasco', 'encina', 'pino', 'juncos', 'espacio', 'cometa', 'galaxia', 'rotulo')}; R62 = {k: arte('rana62' + k) for k in 'abcd'}; R26 = {k: arte('rana26' + k) for k in 'abcd'}
_p = open(os.path.join(JUEGO, 'nucleo.js'), encoding='utf8').read() + open(os.path.join(JUEGO, 'arte.js'), encoding='utf8').read() + open(os.path.join(JUEGO, 'portada.js'), encoding='utf8').read()
def lista(n): i = _p.index(n + ' = ['); j = _p.index(']]', i); return json.loads(_p[i + len(n) + 3:j + 2])
FAR, VEN = lista('FAROLAS'), [v for v in lista('VENTANAS') if v[1] > 20]; VEN = [(v, r_.random() * 40, r_.random()) for v in VEN]; VEN = [v for v in VEN if v[2] < .55]
EST = [(int(r_.random() * WC), int(r_.random() ** 1.2 * (AG - 120)), r_.random() * 9, .5 + r_.random() * 1.3, rgb(['#ffffff', '#cfe0ff', '#ffe6b0', '#ffc9b0', '#b8b4ff'][r_.integers(5)]), r_.random() < .3) for _ in range(74)]
OLA = [(int(r_.random() * WC), int(r_.random() ** 1.3 * 36), 2 + int(r_.random() * 9), r_.random() * 9, .5 + r_.random(), r_.random()) for _ in range(80)]
LUC = [(r_.random() * WC, GR - 30 + r_.random() * 62, r_.random() * 6.3, .5 + r_.random() * .6, r_.random() * 6.3) for _ in range(13)]
OJOS = [(28, 57), (33, 56), (35, 62), (30, 64), (13, 56), (16, 60), (14, 62)]; ORDEN = [3, 5, 1, 0, 6, 2, 4]                                          # las estrellas de las cuencas y en qué orden se encienden
GENTE = [('newton', 112, 8), ('curie', 142, 5), ('einstein', 172, 9), ('noether', 201, 6), ('tesla', 229, 9)]
def quieto():                                                                 # lo que no se mueve
    M = np.zeros((HC, WC, 3), np.float32); M[:] = rgb('#0a1030')
    for y in range(AG - 720, AG - 400, 320): estampa(M, A['espacio'], -100, y)
    estampa(M, A['espacio'], -100, AG - 720); estampa(M, A['cielo'], -X0, AG - 400); estampa(M, A['galaxia'], WC - 78, AG - 190); C = np.zeros((HC, WC, 4), np.float32)
    def capa(S, x, y): B = np.zeros((HC, WC, 3), np.float32); N = np.zeros((HC, WC, 3), np.float32); estampa(B, S, x, y); W1 = S.copy(); W1[..., :3] = 255; estampa(N, W1, x, y); a = N[..., :1] / 255; C[..., :3] = C[..., :3] * (1 - a) + B; C[..., 3:] = C[..., 3:] * (1 - a) + a
    capa(A['sierra'], -X0, AG - 126); capa(A['ciudad'], -X0, AG - 190); ciu = C.copy(); C[:] = 0
    capa(A['pino'], WC - 52, HC - 330 - max(0, HC - GR - 60)); capa(A['suelo'], -X0, GR); C[GR + 150:] = (*rgb('#090817'), 1); capa(A['penasco'], -2, GR - 14); return M, ciu, C
CIELO, CIUDAD, ORILLA = quieto()
def sobre(M, C): a = C[..., 3:]; M[:] = M * (1 - a) + C[..., :3]              # C ya viene multiplicada por su opacidad
def rect(M, x, y, w, h, c, a=1.):
    x, y, w, h = int(round(x)), int(round(y)), int(round(w)), int(round(h)); x0, y0, x1, y1 = max(0, x), max(0, y), min(WC, x + w), min(HC, y + h)
    if x1 > x0 and y1 > y0: M[y0:y1, x0:x1] = M[y0:y1, x0:x1] * (1 - a) + np.float32(c) * a
def boca(u): return 0 if u < 0 else 1 if u < .10 else 2 if u < .62 else 1 if u < .74 else 0 if u < .9 else 1 if u < 1. else 2 if u < 1.5 else 1 if u < 1.62 else 0
LETRAS = ['.##', '#..', '#..', '.##', '', '#.#', '##.', '#..', '#..', '', '.#.', '#.#', '#.#', '.#.', '', '.##', '#.#', '#.#', '.##']
def globo(M, x, y):
    o, b, w, h = rgb('#1a0f33'), rgb('#fff6e2'), 37, 17
    for q in ((x + 1, y, w - 2, h), (x, y + 1, w, h - 2)): rect(M, *q, o)
    rect(M, x + 1, y + 1, w - 2, h - 2, b); [rect(M, *q, o) for q in ((x + 5, y + h, 6, 1), (x + 4, y + h + 1, 5, 1), (x + 3, y + h + 2, 3, 1))]; [rect(M, *q, b) for q in ((x + 6, y + h - 1, 4, 1), (x + 5, y + h, 4, 1), (x + 4, y + h + 1, 2, 1))]
    for i in range(4):
        for j in range(4):
            f = LETRAS[i * 5 + j]; [rect(M, x + 4 + i * 8 + q * 2, y + 5 + j * 2, 2, 2, rgb('#2a1b4e')) for q in range(3) if f[q:q + 1] == '#']
T_LUZ, T_PLANO, T_TIT, T_CROA, T_OTRA = 112 / FPS, 196 / FPS, 190 / FPS, 224 / FPS, 392 / FPS      # empieza a alejarse · se ve todo · cae el título · croa · y vuelve a croar
def mundo(t, f):
    M = CIELO.copy()
    for x, y, p, v, c, g in EST:
        a = .5 + .5 * math.sin(t * v * 2 + p)
        if a < .25: continue
        rect(M, x, y, 1, 1, c, 1 if a > .8 else .7 if a > .5 else .4)
        if g and a > .72: k = .85 if a > .93 else .4; rect(M, x - 1, y, 3, 1, c, k); rect(M, x, y - 1, 1, 3, c, k)
    u = (t + 40) % 95; estampa(M, A['cometa'], int(WC + 30 - u * (WC + 220) / 95), int(6 + u * (AG - 150) / 95 - 10)); q = t - (T_PLANO + .55)
    if 0 < q < .62:                                                            # una fugaz cuando ya se ve todo
        for i in range(int(min(q * 190, 30) * (1 if q < .42 else (.62 - q) / .2))): rect(M, 214 - (q * 190 - i), 132 + (q * 190 - i) * .42, 2 if i < 2 else 1, 1, rgb('#ffffff' if i < 3 else '#d8e8ff' if i < 10 else '#8fa8f0'), 1 if i < 10 else .5)
    sobre(M, CIUDAD)
    for (x, y, w, h), p, k in VEN:
        X = x - X0; m = math.sin(t * 1.7 + p) + math.sin(t * 2.9 + p * 3)
        if k < .16 and (t + p) % 40 < 13: rect(M, X, AG - 190 + y, w, h, rgb('#1f1238'))
        elif m > 1.25: rect(M, X, AG - 190 + y, w, h, (255, 248, 214), .38)
    for x, y in FAR: X, Y = x - X0, AG - 190 + y; a = .22 if .5 + .5 * math.sin(t * 1.3 + x) * math.sin(t * .77 + x * 2) > .6 else .15; [rect(M, X + dx, Y + dy, w, h, (255, 214, 140), k) for dx, dy, w, h, k in ((-3, -2, 7, 5, a), (-2, -3, 5, 7, a), (-5, -3, 11, 7, .1), (-3, -5, 7, 11, .1))]
    for k in range(46): d = X0 - int(round(math.sin(t * .9 + k * .55) * (.7 + k * .03) + math.sin(t * .37 + k * .21) * (.6 + k * .05))); s = A['reflejo'][k, d:d + WC]; a = s[:, 3:] / 255.; M[AG + k] = M[AG + k] * (1 - a) + s[:, :3] * a
    for x, y, l, p, v, q in OLA:
        u = (t * v * .5 + p) % 3
        if u > 1.4: continue
        l = max(1, round(l * math.sin(u / 1.4 * math.pi))); c = abs(x + X0 - 438) < 72 * (1 + y / 60) and q < .62; rect(M, x - (l >> 1), AG + y, l, 1, rgb(('#ffd58c', '#ffab6e', '#e8826e')[min(2, int(q * 4.8))] if c else ('#3d5aa8', '#6f8ce0', '#4a68c0', '#2c4080')[int(q * 3.99)]))
    for k in range(0, 78, 2): estampa(M, A['juncos'][k:k + 2], WC - 62 + round(math.sin(t * .8 + k * .02) * 2.4 * (1 - k / 78) ** 2), GR - 48 + k)
    sobre(M, ORILLA)
    for i, (id_, x, y) in enumerate(GENTE):
        q = t - T_CROA - .06 * i; al = round(9 * max(0, math.sin(q * 9.5))) if 0 < q < .66 else 0; c = cual('celebra', q) if 0 < q < 1.6 else cual('', t, i * 2.1 + .4); rect(M, x - 9, GR + y - 1, 18, 2, rgb('#05060f'), .5); estampa(M, ELE[DONDE[id_]['i'] * 32:DONDE[id_]['i'] * 32 + 32, c * 41:c * 41 + 41], x - 20, GR + y - 32 - al)
    b = boca(t - T_CROA) or boca(t - T_OTRA); k = 'acd'[b] if b else 'b' if (t + 1.3) % 4.6 < .13 or .5 < t - T_PLANO < .62 else 'a'; estampa(M, R62[k], RX, RY)
    dentro(M, t)
    estampa(M, A['encina'], -62, -46)
    for x, y, p, v, w in LUC:
        m = math.sin(t * v * 1.6 + p); X, Y = x + 9 * math.sin(t * .5 * v + w), y + 5 * math.sin(t * .8 * v + p)
        if m > .1: a = .22 if m > .7 else .1; rect(M, X - 2, Y - 1, 6, 4, (214, 255, 140), a); rect(M, X - 1, Y - 2, 4, 6, (214, 255, 140), a); rect(M, X, Y, 2, 2, rgb('#f4ffb8' if m > .5 else '#a8d86a'))
    if t > T_TIT: titulo(M, t - T_TIT, t)
    for q in (t - T_CROA, t - T_OTRA):
        if 0 < q < 1.9: globo(M, RX + 44, RY - 15 - (0 if q < .12 else 2))
    return M
def dentro(M, t):                                                             # las estrellas de dentro de la calavera
    for n, i in enumerate(ORDEN):
        x, y, u, k = RX + OJOS[i][0], RY + OJOS[i][1], t - enciende(n), rgb(('#ffd98c', '#c9b6ff', '#cfe0ff')[n % 3])
        if u < 0: continue
        m = .62 + .38 * math.sin(u * (2.1 + .4 * n) + 1.6); w = .85 * max(0, 1 - u / .55) if u < .55 else .5 * max(0, (m - .9) / .1); rect(M, x - 1, y, 3, 1, k, w); rect(M, x, y - 1, 1, 3, k, w); rect(M, x, y, 1, 1, rgb('#ffffff'), max(m, 1 - u * 2))
def enciende(n): return (22 + 14 * n) / FPS                                    # cada estrella, a su nota
TIT = (10, 36)
def titulo(M, u, t):                                                          # cae en ola, letra tras letra, con un brillo que lo recorre
    S = A['rotulo']; w = S.shape[1]; b = boca(t - T_CROA - .05) or boca(t - T_OTRA - .05); S = S.copy()
    if b:
        q = R26['acd'[b]]; m = q[..., 3] > 0; S[4:46, 199:227][m] = q[m]
    for x in range(0, w, 1):
        q = u - x / w * .34
        if q <= 0: continue
        y = round(-64 * (1 - muelle(q, 13, .58))); C = S[:, x:x + 1].copy(); s = abs(x - (u - .62) * 520)
        if s < 9: m = C[..., 3] > 0; C[..., :3][m] = (C[..., :3][m] * .35 + np.float32([255, 250, 230]) * .65).astype(np.uint8)
        estampa(M, C, TIT[0] + x, TIT[1] + y)
Z0 = 30.; WX, WY = RX + 23.5, RY + 60.; P0, P1 = (540., 1130.), (WX * Z1, WY * Z1)   # al principio, el punto medio entre los ojos está en P0
def cuadro(f):
    t = f / FPS; M = mundo(t, f); s = jerk((t - T_LUZ) / (T_PLANO - T_LUZ)); z = math.exp(mez(math.log(Z0), math.log(Z1), s)); q = (Z0 - z) / (Z0 - Z1); ax = mez(P0[0] - Z0 * WX, P1[0] - Z1 * WX, q); ay = mez(P0[1] - Z0 * WY, P1[1] - Z1 * WY, q); luz = suave((t - T_LUZ + .12) / .62)
    if luz < 1:                                                               # a oscuras solo se ven las estrellas de dentro
        O = np.zeros_like(M)
        dentro(O, t)
        d = np.hypot(np.arange(WC)[None, :] + .5 - WX, np.arange(HC)[:, None] + .5 - WY); w = np.clip(luz * 2.1 - d / 190, 0, 1)[..., None].astype(np.float32); w = w * w * (3 - 2 * w); M = np.maximum(O, M * w)
    if s >= 1: return cv2.resize(M, (W, H), interpolation=cv2.INTER_NEAREST)
    D = lona(); pega(D, np.dstack([M, np.full((HC, WC), 255, np.float32)]).clip(0, 255).astype(np.uint8), ax, ay, z); return D
if __name__ == '__main__':
    if sys.argv[1] == 'uno': guarda(cuadro(int(sys.argv[3])), sys.argv[2])
    else: L = [cuadro(int(v))[::3, ::3] for v in sys.argv[3:]]; n = 7; L += [np.zeros_like(L[0])] * (-len(L) % n); guarda(np.concatenate([np.concatenate(L[i:i + n], 1) for i in range(0, len(L), n)], 0), sys.argv[2])
