# La mesa de cartas: la rana cae encima, la onda del golpe las va girando, la cámara sube hasta verlas de frente y se mete en una, y en la de dentro, y en la de dentro…
import sys, os, math, numpy as np, cv2
from cine import *
from pincel import *
TOMA = os.environ.get('TOMAS_', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tomas/')); PRE = 18; N_ = G['baraja'][1] - G['baraja'][0]   # PRE: cuadros que ya se ven antes del compás, mientras cae
CW, CH = 62, 86; HUE = (3, 3, 56, 62); FOC = 1500.
MAZ = ['mecanica', 'ecuaciones-diferenciales', 'electromagnetismo', 'laboratorio', 'termodinamica', 'ecuaciones', 'electronica']
ORD = [[0, 2, 1, 4, 0, 3, 5, 1, 2, 0, 3, 6], [3, 0, 2, 1, 5, 0, 4, 2, 0, 1, 3, 5], [1, 2, 0, 3, 0, 1, 2, 5, 0, 4, 1, 6]]                      # de qué baraja es cada carta de las tres láminas
sube = lambda S, k: cv2.resize(S, None, fx=k, fy=k, interpolation=cv2.INTER_NEAREST)
DORSO = [sube(lee(os.path.join(JUEGO, 'arte', f'naipe-{m}.png')), 6) for m in MAZ]
class Pista:                                                                  # una toma grabada, leída hacia delante
    def __init__(s, f): s.v = cv2.VideoCapture(TOMA + f + '.mkv'); s.n = -1; s.a = None; s.tot = int(s.v.get(cv2.CAP_PROP_FRAME_COUNT))
    def __call__(s, k):
        k = max(0, min(int(k), s.tot - 1))
        if k < s.n: s.v.set(cv2.CAP_PROP_POS_FRAMES, 0); s.n = -1
        while s.n < k:
            if s.n < k - 1: s.v.grab(); s.n += 1; continue
            ok, a = s.v.read(); s.n += 1
            if ok: s.a = cv2.cvtColor(a, cv2.COLOR_BGR2RGB)
        return s.a
# ---- las cartas: la 0, en el centro, es en la que cae la rana y en la que nos metemos
r_ = RNG(8); PASO_X, PASO_Y = 71, 96; CARTAS = []
for j in range(-5, 17):
    for i in range(-4 - max(0, j - 2) // 2, 5 + max(0, j - 2) // 2): CARTAS.append(dict(x=i * PASO_X + r_.uniform(-2, 2), y=j * PASO_Y + r_.uniform(-2, 2), g=r_.uniform(-.045, .045), i=i, j=j))
CARTAS.sort(key=lambda c: math.hypot(c['x'], c['y'] * .74)); CARTAS[0].update(x=0., y=0., g=0.)
usa = [q for q in r_.permutation(36)]
for k, c in enumerate(CARTAS):
    if k == 0: c['t'] = None; c['b'] = 0; continue
    q = int(usa[(k - 1) % 36]); vec = [o['t'] for o in CARTAS[:k] if o['t'] is not None and abs(o['i'] - c['i']) <= 1 and abs(o['j'] - c['j']) <= 1]; ban = [o['b'] for o in CARTAS[:k] if abs(o['i'] - c['i']) + abs(o['j'] - c['j']) == 1]
    for w in range(36):
        q = int(usa[(k - 1 + w * 7) % 36])
        if q not in vec and ORD[q // 12][q % 12] not in ban: break
    c['t'] = q; c['b'] = ORD[q // 12][q % 12]
T_SALTA = 30 / FPS                                                             # la rana se va y su carta se gira con el empujón
for c in CARTAS: d = math.hypot(c['x'], c['y'] * .8); c['t0'] = T_SALTA if c['t'] is None else .04 + d / 760 + r_.uniform(0, .05); c['alto'] = 34 + 26 * math.exp(-d / 170) + r_.uniform(-5, 5); c['s'] = 1 if c['x'] >= 0 else -1; c['bal'] = r_.uniform(-.25, .25)
def cara_base(col, N, mesa):                                                  # la misma cara que pinta escena.js, para la carta en grande
    S = np.zeros((86, 62, 4), np.uint8); q = lambda x, y, w, h, c: S.__setitem__((slice(y, y + h), slice(x, x + w)), (*rgb(c), 255)); cl = '#%02x%02x%02x' % tuple(int(a + (255 - a) * .12) for a in rgb(col)); q(0, 0, 62, 86, '#1a1030'); q(1, 1, 60, 84, '#fff1d0'); q(1, 83, 60, 2, '#e0b890'); q(60, 1, 1, 84, '#e0b890'); q(2, 2, 58, 81, cl); q(3, 3, 56, 79, N); q(3, 65, 56, 1, cl); q(3, 66, 56, 16, mesa)
    r = RNG(3); mz = lambda a, b, k: tuple(int(x + (y - x) * k) for x, y in zip(rgb(a), rgb(b)))
    for _ in range(46): l = 3 + int(r.random() ** 2 * 16); x = 3 + int(r.integers(0, 57 - l)); y = 66 + int(r.integers(0, 16)); S[y, x:x + l] = (*[mz(mesa, col, .35), mz(mesa, '#000000', .12), mz(mesa, col, .2)][r.integers(3)], 255)
    for x, y in ((0, 0), (61, 0), (0, 85), (61, 85)): S[y, x] = 0
    return S
HONDAS = [('hondo-pdoble', cara_base('#2c49ad', '#0e1740', '#14235c'), 'pd'), ('hondo-kam-110', cara_base('#2c49ad', '#0e1740', '#14235c'), 'kam'), ('hondo-laurent-110', cara_base('#8a3f9e', '#260f2b', '#3d1650'), 'lau')]
# ---- la mesa: tapete a pinceladas con conchas bordadas
def tapete(n=560):
    a, b = racha(n, n, 24, 3), campo(n, n, 60, 40, 3, 3); q = a * .75 + b * .5; P = np.array([rgb(c) for c in ('#0c1033', '#10153f', '#141b4b', '#192158', '#1f2866')], np.float32); T = P[np.clip((q * 4.4).astype(int), 0, 4)]
    return T.astype(np.uint8)
TAP = tapete(); TAPX = np.concatenate([sube(TAP, 4), np.full((TAP.shape[0] * 4, TAP.shape[1] * 4, 1), 255, np.uint8)], 2); TN = TAP.shape[0]

# ---- cámara
Z_VER = 3.62; T_ZOOM = 84 / FPS                                               # casillas a píxel cuando se ve de frente; cuándo empieza a meterse
K = 5.2; ZLLENA = H / HUE[3]                                                  # cada carta de dentro es K veces más pequeña que el modelo que la contiene
FIN_LOG = math.log(ZLLENA * K * K * K / Z_VER)                                # al acabar, lo que llena la pantalla es la página del examen
def zoom(t):                                                                   # logaritmo del aumento: arranca suave, va a velocidad constante y frena suave
    T = N_ / FPS - T_ZOOM; u = lim((t - T_ZOOM) / T); a, b = .24, .22; v = 1 / (1 - a / 2 - b / 2)
    s = v * u * u / (2 * a) if u < a else v * (u - a / 2) if u < 1 - b else 1 - v * (1 - u) ** 2 / (2 * b); return s * FIN_LOG
def camara(t):
    u = suave((t - .30) / .95); p = mez(.74, math.pi / 2, u); g = mez(-.20, 0, suave((t - .1) / 1.2)); dist = mez(430, FOC / Z_VER, u); cae = max(0, -t); dist *= 1 + 0 * cae; q = lim(1 - suave((t - T_ZOOM + .1) / .7)); dx, dy = 14 * math.sin(t * .8 + .3) * q * u, 10 * math.cos(t * .7) * q * u
    alto = 5200 * cae ** 1.7; return dict(p=p, g=g, d=dist, x=dx, y=dy - 18 * (1 - u), alto=alto, cy=mez(1130, 960, u))
def proyecta(P, C):                                                           # P: (n, 3) en casillas
    x, y, z = P[:, 0] - C['x'], P[:, 1] - C['y'], P[:, 2] - C['alto'] * 0; c, s = math.cos(C['g']), math.sin(C['g']); x, y = x * c - y * s, x * s + y * c; sp, cp = math.sin(C['p']), math.cos(C['p'])
    yu, zf = y * sp + (z - C['alto']) * cp, C['d'] + y * cp - (z - C['alto']) * sp; zf = np.maximum(zf, 1.); return np.stack([540 + FOC * x / zf, C['cy'] - FOC * yu / zf], 1), zf
NIEBLA = np.float32(rgb('#0b0f33'))
def tela(D, T, Q, luz=1., al=1., niebla=0.):                               # cose una textura RGBA a cuatro esquinas (sup izq, sup der, inf der, inf izq)
    x0, y0 = np.floor(Q.min(0)).astype(int) - 1; x1, y1 = np.ceil(Q.max(0)).astype(int) + 2; x0, y0 = max(0, x0), max(0, y0); x1, y1 = min(W, x1), min(H, y1)
    if x1 <= x0 or y1 <= y0: return
    h, w = T.shape[:2]; lado = max(np.hypot(*(Q[1] - Q[0])), np.hypot(*(Q[2] - Q[3]))) / w; alto = max(np.hypot(*(Q[3] - Q[0])), np.hypot(*(Q[2] - Q[1]))) / h; esc = max(lado, alto)
    while esc < .56 and min(T.shape[:2]) > 16: T = cv2.resize(T, (T.shape[1] // 2, T.shape[0] // 2), interpolation=cv2.INTER_AREA); esc *= 2
    h, w = T.shape[:2]; M = cv2.getPerspectiveTransform(np.float32([[0, 0], [w, 0], [w, h], [0, h]]), np.float32(Q - [x0, y0])); O = cv2.warpPerspective(T, M, (x1 - x0, y1 - y0), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=(0, 0, 0, 0)).astype(np.float32); a = O[..., 3:] / 255 * al; R = D[y0:y1, x0:x1]; k = O[..., :3] * luz
    if niebla: k = k * (1 - niebla) + NIEBLA * niebla * a
    R *= 1 - a; R += np.minimum(k, 255) * (a if T.shape[2] == 4 else 1)
PIS = {}
def pista(f):
    if f not in PIS: PIS[f] = Pista(f)
    return PIS[f]
def rgba(a): return np.dstack([a, np.full(a.shape[:2], 255, np.uint8)])
def textura(q, k): return rgba(pista(f'naipes-{q // 12}')(k)[(q % 12 // 3) * 480 + 10:(q % 12 // 3) * 480 + 468, q % 12 % 3 * 360 + 15:q % 12 % 3 * 360 + 345])
R62 = {k: arte('rana62' + k) for k in 'abcde'}
LETRAS = {}
def letra(k):                                                                 # nombre de cada carta grande, pintado por el navegador
    if k not in LETRAS: f = TOMA + f'nombre-{k}.png'; LETRAS[k] = cv2.cvtColor(cv2.imread(f, -1), cv2.COLOR_BGRA2RGBA) if os.path.exists(f) else None
    return LETRAS[k]
def honda(k, f):                                                              # la carta entera, en grande: cara a 12 píxeles por casilla, modelo y nombre
    nom, base, le = HONDAS[k]; return base, pista(nom)(f), letra(le)
def cuadro(f, examen=None):                                                   # f: respecto al compás; examen: la página que hay al fondo de todo
    t = f / FPS; C = camara(t); D = lona(rgb('#0a0d2c')); L = zoom(t); solo = L > math.log(1.9 * ZLLENA / Z_VER * .62)
    if not solo:
        E = math.exp(L); ce = np.array([0, HUE[1] + HUE[3] / 2 - CH / 2]) if True else 0; CC = dict(C); CC['d'] = C['d'] / E; dir_ = lim(L / 1.1); CC['x'] = C['x'] * (1 - dir_); CC['y'] = C['y'] * (1 - dir_) - ce[1] * suave(L / 1.4)
        v = max(0, camara(t - 1 / 60)['alto'] - C['alto'])
        # mesa
        R = 1500; Q, z = proyecta(np.array([[-R, 900, 0], [R, 900, 0], [R, -470 / E - 60, 0], [-R, -470 / E - 60, 0]], float), CC); lejos = lambda y: np.exp(-np.maximum(0, y - 150) / 420)
        Hm = cv2.getPerspectiveTransform(np.float32([[-R, 900], [R, 900], [R, -470 / E - 60], [-R, -470 / E - 60]]), np.float32(Q)); iH = np.linalg.inv(Hm); Y, X = np.mgrid[0:H:2, 0:W:2].astype(np.float32); den = iH[2, 0] * X + iH[2, 1] * Y + iH[2, 2]; U, V = (iH[0, 0] * X + iH[0, 1] * Y + iH[0, 2]) / den, (iH[1, 0] * X + iH[1, 1] * Y + iH[1, 2]) / den
        M = cv2.remap(TAPX[..., :3].copy(), (np.mod(U * 1.6, TN) * 4).astype(np.float32), (np.mod(-V * 1.6, TN) * 4).astype(np.float32), cv2.INTER_NEAREST, borderMode=cv2.BORDER_REPLICATE).astype(np.float32); luz = 1.25 * np.exp(-(U * U + (V * .8) ** 2) / (2 * 250 ** 2)) + .35; ok = (den > 0) & (V < 3000); nb = (lejos(V) * ok)[..., None].astype(np.float32); M = (M * luz[..., None] - NIEBLA) * nb + NIEBLA; D[:] = cv2.resize(M, (W, H), interpolation=cv2.INTER_LINEAR)
        # onda del golpe
        if 0 <= t < .7: rr = 620 * t + 12; d = np.abs(np.hypot(U, V * .8) - rr); g = np.clip(1 - d / 26, 0, 1) ** 1.5 * (1 - t / .7) * 150 * ok; D += cv2.resize(g.astype(np.float32), (W, H))[..., None] * np.float32([1, .86, .55])
        # cartas: primero las sombras, luego de lejos a cerca
        L_ = []
        for k, c in enumerate(CARTAS):
            u = (t - c['t0']) / .46; bota = 0
            if u < 0 and t > 0 and c['t'] is not None: bota = 0
            e = lim(u); th = math.pi * (e * e * (3 - 2 * e)) if u > 0 else 0; zc = c['alto'] * 4 * e * (1 - e) + abs(math.sin(th)) * CW / 2 + 1; reb = 5 * math.exp(-(u - 1) * 5) * abs(math.sin((u - 1) * 9)) if u > 1 else 0; L_.append((k, c, th, zc + reb, u))
        Sm = np.zeros((H // 2, W // 2), np.float32)
        for k, c, th, zc, u in L_:
            ct, st = abs(math.cos(th)), math.sin(th); a = .55 - .3 * lim((zc - 1) / 70); w, h = CW / 2 * max(ct, .08) + 1, CH / 2 + 1; ox, oy = zc * .32 + 2, -zc * .22 - 3; Q, z = proyecta(np.array([[c['x'] + ox - w, c['y'] + oy + h, 0], [c['x'] + ox + w, c['y'] + oy + h, 0], [c['x'] + ox + w, c['y'] + oy - h, 0], [c['x'] + ox - w, c['y'] + oy - h, 0]], float), CC)
            if (Q[:, 0].max() < 0) or (Q[:, 0].min() > W) or (Q[:, 1].max() < 0) or (Q[:, 1].min() > H) or z.min() < 5: continue
            S2 = np.zeros_like(Sm, np.uint8); cv2.fillConvexPoly(S2, np.round(Q / 2).astype(np.int32), 255); Sm = np.maximum(Sm, S2.astype(np.float32) / 255 * a)
        D *= 1 - cv2.resize(cv2.GaussianBlur(Sm, (0, 0), 3), (W, H))[..., None]
        for k, c, th, zc, u in sorted(L_, key=lambda q: (-q[1]['y'] + (0 if q[3] < 3 else -40), q[3])):
            g = c['g'] + c['bal'] * math.sin(math.pi * lim(u)); cg, sg = math.cos(g), math.sin(g); ct, st = math.cos(th), math.sin(th); P = []
            for a, b in ((-CW / 2, CH / 2), (CW / 2, CH / 2), (CW / 2, -CH / 2), (-CW / 2, -CH / 2)): x, z = a * ct * 1., a * st * c['s']; P.append((c['x'] + x * cg - b * sg, c['y'] + x * sg + b * cg, zc + z))
            Q, z = proyecta(np.array(P), CC)
            if (Q[:, 0].max() < -4) or (Q[:, 0].min() > W + 4) or (Q[:, 1].max() < -4) or (Q[:, 1].min() > H + 4) or z.min() < 5: continue
            ar = (Q[1][0] - Q[0][0]) * (Q[3][1] - Q[0][1]) - (Q[1][1] - Q[0][1]) * (Q[3][0] - Q[0][0]); luz = .72 + .30 * abs(ct) + .5 * math.exp(-((th - 2.45) / .22) ** 2) * (0 < u < 1); luz *= .62 + .5 * math.exp(-(c['x'] ** 2 + (c['y'] * .8) ** 2) / (2 * 260 ** 2)) + .16 * suave((t - .5) / .8); nb = float(lejos(c['y'])); fog = 1 - nb * lim(1.5 - .0 * L)
            fog = lim(1 - nb) * (1 - suave((C['p'] - 1.1) / .4))
            if ar >= 0: tela(D, DORSO[c['b']], Q, luz, 1, fog)
            elif c['t'] is not None: tela(D, textura(c['t'], max(0, f)), Q[[1, 0, 3, 2]], luz, 1, fog)
            else: pinta_honda(D, 0, Q[[1, 0, 3, 2]], f, luz, L, examen)
        if v * FOC / C['d'] > 2: D = barrido(D, min(90, v * FOC / C['d'] * .5))
    else:
        z = Z_VER * math.exp(L); cx, cy = 540, 960; x0, y0 = cx - (HUE[0] + HUE[2] / 2) * z, cy - (HUE[1] + HUE[3] / 2) * z; pinta_honda(D, 0, np.array([[x0, y0], [x0 + CW * z, y0], [x0 + CW * z, y0 + CH * z], [x0, y0 + CH * z]]), f, 1., L, examen)
    rana(D, t, C)
    if t >= 0: a = 20 * math.exp(-t * 8); D = sacude(D, a * math.sin(f * 2.2), a * math.cos(f * 1.8))
    return D
INI = {1: 78, 2: 104}                                                         # cuándo empieza a correr la simulación de cada carta de dentro
def pinta_honda(D, k, Q, f, luz, L, examen):                                  # una carta grande y, en su centro, la siguiente
    ancho = np.hypot(*(Q[1] - Q[0])); z = ancho / CW; Hm = cv2.getPerspectiveTransform(np.float32([[0, 0], [CW, 0], [CW, CH], [0, CH]]), np.float32(Q)); pr = lambda x, y, w, h: cv2.perspectiveTransform(np.float32([[[x, y], [x + w, y], [x + w, y + h], [x, y + h]]]), Hm)[0].astype(float)
    base, S, le = honda(k, max(0, f - INI.get(k, 0)))
    if HUE[3] * z < H * 1.02 + 60 or True:
        if ancho < W * 2.2: tela(D, sube(base, 12 if z > 9 else 6), Q, luz)
        if le is not None and ancho < W * 2.2: tela(D, le, pr(4, 66, 54, 16), luz)
    tela(D, rgba(S), pr(*HUE), luz)
    e = suave((L - (.25 if k == 0 else 0)) / .5) if k == 0 else 1.
    if e <= 0 or ancho < 60: return
    if k < 2: h = HUE[3] / K; s = h / HUE[3] * e; cx, cy = HUE[0] + HUE[2] / 2, HUE[1] + HUE[3] / 2; pinta_honda(D, k + 1, pr(cx - (HUE[0] + HUE[2] / 2) * s, cy - (HUE[1] + HUE[3] / 2) * s, CW * s, CH * s), f, luz, L, examen)
    elif examen is not None: h = HUE[3] / K; w = h * 9 / 16; cx, cy = HUE[0] + HUE[2] / 2, HUE[1] + HUE[3] / 2; b = h / 150 * max(0, 1 - suave((z * h / H - .55) / .4)); q = pr(cx - w / 2 - b, cy - h / 2 - b, w + 2 * b, h + 2 * b); tela(D, np.full((8, 8, 4), (*rgb('#fff1d0'), 255), np.uint8), q); tela(D, examen, pr(cx - w / 2, cy - h / 2, w, h))
def rana(D, t, C):                                                            # cae, se aplasta un poco, croa y sale disparada hacia arriba
    if t < 0: u = -t; y = 0; z = 0; esc = 1
    elif t > T_SALTA + .5: return
    P, zf = proyecta(np.array([[0., -8, 2]]), C); s = FOC / zf[0]; s = max(s, FOC / 430.) if t <= 0 else FOC / 430.
    if t <= 0: P[0] = proyecta(np.array([[0., -8, 2]]), camara(0))[0][0]; P[0][1] -= 0
    x, y = P[0]
    if t > T_SALTA: q = t - T_SALTA; y -= 2300 * q + 5200 * q * q; s *= 1 + 1.4 * q
    zy = 1. if t < 0 else 1 - .17 * math.exp(-t * 13) * math.cos(t * 34) if t < T_SALTA - .1 else 1 - .12 * suave((t - T_SALTA + .1) / .08) if t < T_SALTA else 1.06
    c = 'd' if t < -.02 else 'b' if t < .1 else 'c' if .2 < t < .26 else 'd' if .26 <= t < .40 else 'c' if t < .44 and t > .4 else 'a' if t < T_SALTA else 'd'; S = R62[c]
    if t <= T_SALTA + .02: g = np.zeros((14, 70, 4), np.uint8); Y, X = np.mgrid[0:14, 0:70]; m = ((X - 35) / 33) ** 2 + ((Y - 7) / 6.5) ** 2 < 1; g[m] = (4, 4, 20, 120); a = lim(1 + t * 8); pega(D, g, x - 35 * s, y - 9 * s, s, a)
    if t > T_SALTA:
        for j in range(4): pega(D, S, x - 32 * s, y - 98 * s + 60 * (j + 1), s, .2 * (1 - j / 4), True)
    pega(D, S, x - 32 * s, y - 98 * s * zy, s, 1, False, s * zy)
if __name__ == '__main__':
    if sys.argv[1] == 'hoja':
        ex = cv2.cvtColor(cv2.imread(os.environ['EXAMEN'], -1), cv2.COLOR_BGR2RGBA) if os.environ.get('EXAMEN') else None; L = [cuadro(int(q), ex)[::4, ::4] for q in sys.argv[3:]]; n = 8; L += [np.zeros_like(L[0])] * (-len(L) % n); guarda(np.concatenate([np.concatenate(L[i:i + n], 1) for i in range(0, len(L), n)], 0), sys.argv[2])
    elif sys.argv[1] == 'uno': guarda(cuadro(int(sys.argv[3])), sys.argv[2])
