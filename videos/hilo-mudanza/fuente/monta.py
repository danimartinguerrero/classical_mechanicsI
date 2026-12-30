# Monta los dos vídeos: cómo encontrar el juego en el navegador y ponerlo como app, en iPhone y en Android. 1080 × 1350 a 60.
#   python3 monta.py hoja <iphone|android> <salida.png> pulso…   ·   python3 monta.py tramo <iphone|android> desde hasta <salida.mkv>
# TOMAS=<carpeta de lo grabado con tomas.js>
import sys, json
from telefono import *
from lugar import *
from numba import njit
AQ = os.path.dirname(os.path.abspath(__file__)); GU = json.load(open(f'{AQ}/guion.json')); PU, LE = GU['PULSO'], GU['LETRA']; SB = PU / 60; TOMAS = os.environ.get('TOMAS', AQ + '/tomas')
BW, BH, MG = 764, 1604, 22                                                    # el teléfono entero, en píxeles, y el grueso del marco

# ---- el teléfono por fuera
def carcasa(so):
    ios = so == 'iphone'; L = Lienzo(BW // 2, BH // 2); r = 34 if ios else 27; A, B, C, D_ = ('#39335c', '#141029', '#8f86c4', '#ffcf9a') if ios else ('#2c4a4a', '#0c1c20', '#7fb8a8', '#ffcf9a')
    L.caja(0, 0, BW // 2, BH // 2, r, B); L.caja(2, 2, BW // 2 - 4, BH // 2 - 4, r - 1, A); L.caja(2, 4, BW // 2 - 6, BH // 2 - 6, r - 1, C); L.caja(4, 4, BW // 2 - 6, BH // 2 - 6, r - 1, D_); L.caja(4, 4, BW // 2 - 8, BH // 2 - 8, r - 2, A); L.caja(6, 6, BW // 2 - 12, BH // 2 - 12, r - 3, '#05060f')
    m = np.zeros((BH // 2, BW // 2), bool); m[MG // 2:-MG // 2, MG // 2:-MG // 2] = redonda(ANCHO, ALTO, r - 9); return crece(L.a, 2), crece(m, 2)[MG:-MG, MG:-MG]
SOMBRA = None
@njit(cache=True, fastmath=True)
def _chica(D, S, x, y, z):                                                    # reduce promediando lo que cae en cada píxel, para que el teléfono pequeño no baile
    h, w = S.shape[0], S.shape[1]; k = z * z / 255.
    for Y in range(max(0, int(math.floor(y))), min(D.shape[0], int(math.ceil(y + h * z)))):
        a, b = max(0., (Y - y) / z), min(float(h), (Y + 1 - y) / z)
        if b <= a: continue
        for X in range(max(0, int(math.floor(x))), min(D.shape[1], int(math.ceil(x + w * z)))):
            c, d = max(0., (X - x) / z), min(float(w), (X + 1 - x) / z)
            if d <= c: continue
            r = g = t = q = 0.
            for j in range(int(a), min(h, int(math.ceil(b)))):
                v = min(b, j + 1.) - max(a, float(j))
                for i in range(int(c), min(w, int(math.ceil(d)))):
                    s = S[j, i]; m = v * (min(d, i + 1.) - max(c, float(i))) * s[3] * k; r += m * s[0]; g += m * s[1]; t += m * s[2]; q += m
            e = D[Y, X]; e[0] = r + e[0] * (1 - q); e[1] = g + e[1] * (1 - q); e[2] = t + e[2] * (1 - q)
def pon_tel(D, S, p):
    global SOMBRA
    if SOMBRA is None: m = redonda(BW // 4, BH // 4, 17, 1); SOMBRA = np.zeros((*m.shape, 4), np.uint8); SOMBRA[m] = (6, 3, 20, 255)
    x, y, z = p; D = D[152:]; y -= 152; pega(D, SOMBRA, x + 16 * z, y + 20 * z, 4 * z, .5)                 # por arriba se esconde detrás del letrero
    if z > .999: pega(D, S, x, y, 1.) if (x % 1 or y % 1) else pega(D, S, int(x), int(y), 1.)
    else: _chica(D, S, float(x), float(y), float(z))

# ---- lo grabado de la web
class Toma:                                                                   # se lee hacia delante; hacia atrás, vuelve a empezar
    def __init__(s, n): s.f = f'{TOMAS}/{n}.mkv'; s.c = None; s.i = -1; s.u = None
    def __getitem__(s, k):
        k = max(0, k)
        if s.c is None or k < s.i: s.c = cv2.VideoCapture(s.f); s.i = -1
        while s.i < k:
            ok, q = s.c.read()
            if not ok: break
            s.i += 1; s.u = q
        return s.u[:, :, ::-1]
_o = {}
def toma(n): return _o.setdefault(n, Toma(n))
_antes = {}
def grabado(so, k, c):                                                        # en la web, el cuadro de los pasos sale de golpe al fotograma c: aquí, con un fundido de un instante
    if so != 'iphone' or not c <= k < c + 9: return toma(so)[k]
    if so not in _antes: _antes[so] = toma(so)[c - 1].astype(np.float32)
    a = jerk((k - c + 1) / 10); return (_antes[so] * (1 - a) + toma(so)[k] * a + .5).astype(np.uint8)

# ---- dónde está el teléfono en cada momento: (x, y, tamaño)
def pose(z, arriba=None, x=None):                                             # arriba: la casilla de la pantalla que queda justo debajo del letrero
    w = BW * z; return (x if x is not None else round(422 - w / 2), 292 - (MG + 2 * arriba) * z if arriba is not None else 300., z)
LEJOS = pose(.64); ABAJO = (40, 1350 - BH - 12, 1.)
def camino(so):                                                               # (pulso en que llega, cuánto tarda, pose)
    S = GU[so]
    if so == 'iphone': return [(0, 0, LEJOS), (S['nav'] - .15, 1.5, ABAJO), (S['pagina'] + .85, 1., LEJOS), (S['maquinita'] - .4, 1.3, pose(1., 132)), (S['puntos'] - .4, 1.2, ABAJO), (S['anadir'] + 1.35, 1.2, pose(1., 50)), (S['casa'] + .9, 1.2, LEJOS)]
    return [(0, 0, LEJOS), (S['nav'] + 1.35, 1.25, pose(.78, 40)), (S['pagina'] + .85, 1., LEJOS), (S['maquinita'] - .4, 1.3, ABAJO), (S['casa'] + .9, 1.2, LEJOS)]
def donde(so, b):
    P = camino(so); a = P[0][2]
    for t, d, p in P[1:]:
        q = jerk((b - t + d) / d) if d else 1
        if q <= 0: break
        z = math.exp(mez(math.log(a[2]), math.log(p[2]), q)); a = (mez(a[0], p[0], q), mez(a[1], p[1], q), z)
    return a
def en(p, x, y): return p[0] + (MG + 2 * x) * p[2], p[1] + (MG + 2 * y) * p[2]      # de casilla de la pantalla a píxel del cuadro

# ---- los toques: (pulso, nombre, caja de lo que se toca, punto al que va la lengua)
def toques(so):
    S = GU[so]; ios = so == 'iphone'; y0 = 44 if ios else 88; i = SITIOS[so]; r = 14 if ios else 30; L = [('nav', (*i['nav'], 60, 60, r)), ('ir', (*tecla('ir'), 7) if ios else SI['propuesta']), ('maquinita', (223, y0 + 486, 44, 44, 8))] + [(n, SI[n]) for n in (('puntos', 'compartir', 'anadir', 'listo') if ios else ('instalar',))] + [('icono', (*i['app'], 60, 60, r))]
    return [(S[n], n, q, (q[0] + (q[2] - 30 if n in ('compartir', 'anadir') or q[2] > 340 else q[2] / 2), q[1] + q[3] / 2)) for n, q in L]

# ---- lo que hay en la pantalla
DOM = letra(WEB)
def encima(A, B):                                                             # B, RGBA a casillas de 2 px, sobre A
    m = B[..., 3] > 0
    if not m.any(): return
    ys = np.nonzero(m.any(1))[0]; y0, y1 = ys[0], ys[-1] + 1; b = crece(B[y0:y1], 2); a = A[2 * y0:2 * y1]; k = b[..., 3]; o = k == 255; a[o] = b[..., :3][o]; q = (k > 0) & ~o
    if q.any(): e = k[q][:, None] / 255.; a[q] = (a[q] * (1 - e) + b[..., :3][q] * e + .5).astype(np.uint8)
def direccion(A, x, y, z, n, cursor=None):                                    # las n primeras letras, a z casillas por punto
    k = 2 * z
    if n: w = CORTES[n - 1]; q = DOM[:, :w]; B = np.zeros((*q.shape, 4), np.uint8); B[q] = (*rgb(T), 255); F = A[int(y * 2) - 2:int(y * 2 + 27 * k) + 4].astype(np.float32); pega(F, B, x * 2, y * 2 - int(y * 2) + 2, k); A[int(y * 2) - 2:int(y * 2 + 27 * k) + 4] = np.clip(F + .5, 0, 255).astype(np.uint8)
    if cursor: X = round(x * 2 + (CORTES[n - 1] if n else 0) * k + 4); A[round(y * 2 + 2 * k):round(y * 2 + 20 * k), X:X + 5] = rgb(cursor)
CORTES = [ancho(WEB[:i + 1]) for i in range(len(WEB))]
def ventana(A, B, r, s):                                                      # B crece desde el icono r = (x, y) hasta llenar la pantalla; s de 0 a 1
    if s >= 1: A[:] = B; return
    x, y = mez(r[0], 0, s) * 2, mez(r[1], 0, s) * 2; w, h = round(mez(60, ANCHO, s) * 2), round(mez(60, ALTO, s) * 2); q = cv2.resize(B[:max(1, round(ANCHO * 2 * h / w))], (w, h), interpolation=cv2.INTER_AREA); x, y = round(x), round(y); m = crece(redonda(math.ceil(w / 2), math.ceil(h / 2), mez(14, 30, s)), 2)[:h, :w]; D = A[y:y + h, x:x + w]; m = m[:D.shape[0], :D.shape[1]]; D[m] = q[:D.shape[0], :D.shape[1]][m]
def base(c): A = np.empty((ALTO * 2, ANCHO * 2, 3), np.uint8); A[:] = rgb(c); return A
def plano(L): A = base('#0b1033'); encima(A, L.a); return A
def navega(so, f):                                                            # el navegador, desde que se abre hasta que se vuelve a la pantalla de inicio
    S = GU[so]; b = f / PU; ios = so == 'iphone'; y0 = 44 if ios else 88; kb = jerk((b - S['nav'] - .75) / .55) * (1 - jerk((b - S['ir'] - .05) / .4)); s = jerk((b - S['ir'] - .05) / .5); e0 = S['escribe'] * PU; n = max(0, min(len(WEB), int((f - e0) // LE) + 1)) if f >= e0 else 0; aw = lim((f - S['pagina'] * PU) / 9)
    if aw < 1: L = Lienzo(ANCHO, ALTO); vacia(L, so, 0); A = plano(L)
    if aw > 0:
        W_ = base('#0b1033'); k0 = round(S['maquinita'] * PU); q = grabado(so, f - round(S['pagina'] * PU), k0 - round(S['pagina'] * PU)); W_[y0 * 2:y0 * 2 + 1344] = q; A = W_ if aw >= 1 else (A * (1 - aw) + W_ * aw + .5).astype(np.uint8)
    L = Lienzo(ANCHO, ALTO); not ios and L.r(0, 0, 360, 34, '#dfeedd'); k = WEB[n - 1] if 0 < n and f < e0 + LE * len(WEB) else None
    if not ios and s < 1 and n > 7: propuesta(L, jerk((f - e0 - 30) / 14) * (1 - s), (f - S['ir'] * PU) / 12 if f >= S['ir'] * PU else 9)
    kb > 0 and teclado(L, so, round(290 * (1 - kb)), k, (f - e0) % LE / LE * .99)
    if ios and 0 <= f - S['ir'] * PU < 8: x, y, w, h = tecla('ir'); L.caja(x, y + round(290 * (1 - kb)), w, h, 7, '#ffcf66%02x' % round(200 * (1 - (f - S['ir'] * PU) / 8)))
    if not ios and s >= 1: L.r(0, 760, 360, 20, '#0b1033'); L.caja(130, 768, 100, 4, 2, '#ffffff')
    x, y, z = barra(L, so, s); u = b - S['ir']
    if 0 < u < .55: L.r(0, 716 if ios else 86, round(360 * jerk(u / .5)), 4, '#4f8fe0' if ios else '#2f8f5b')
    estado(L, so, T if not ios or aw < .5 else '#ffffff'); D = lambda q: (f - S[q] * PU) / 12 if f >= S[q] * PU else 9
    if ios:
        a = muelle((b - S['puntos'] - .06) * SB, 15, .72) if b > S['puntos'] + .06 else 0; a *= 1 - jerk((b - S['compartir'] - .12) / .25); a > .02 and b < S['compartir'] + .4 and menu(L, min(a, 1), D('compartir')); 0 <= D('puntos') < 1 and L.caja(302, 720, 46, 46, 23, '#ffcf66%02x' % round(200 * (1 - D('puntos'))))
        a = jerk((b - S['compartir'] - .2) / .7) * (1 - jerk((b - S['anadir'] - .15) / .45)); a > 0 and comparte(L, a, jerk((b - S['compartir'] - 1.25) / .9), D('anadir')); a = jerk((b - S['anadir'] - .55) / .8); a > 0 and anade(L, a, D('listo'))
    else: a = jerk((b - S['maquinita'] - .12) / .6) * (1 - jerk((b - S['instalar'] - 1.) / .5)); a > 0 and instala(L, a, D('instalar'), (b - S['instalar'] - .15) * SB if b > S['instalar'] + .15 else -1.)
    ios and isla(L); not ios and L.caja(172, 9, 16, 16, 8, '#05060f')
    if ios or not (b > S['maquinita'] + .12 and b < S['casa']): encima(A, L.a); direccion(A, x, y, z, n, T if s <= 0 and S['nav'] + 1 < b and (n and f < e0 + LE * 22 or int(b * 2.2) % 2 == 0) else None) if not ios or b < S['compartir'] + .2 else None
    else: encima(A, L.a)
    return A
def lanza(so, n): L = Lienzo(ANCHO, ALTO, '#0b1033'); q = redondea(RANA, 120, 28); L.pega(q, 120, 330); return plano(L)
_z = {}
def pantalla(so, f):
    S = GU[so]; b = f / PU; i = SITIOS[so]
    def casa(): L = inicio(so, f / 60, nueva=(f - S['cae'] * PU) / 30 + .01 if f >= S['cae'] * PU else 0, avion=1 if b >= S['avion'] + .2 else 0); aviso(L, so, muelle((b - S['avion']) * SB, 13, .62) * (1 - jerk((b - S['avion'] - 1.6) / .4))); return plano(L)
    if b < S['nav'] + .02: return casa()
    if b < S['casa']:
        q = jerk((b - S['nav'] - .02) / .5)
        if q >= 1: return navega(so, f)
        A = casa(); ventana(A, navega(so, f), i['nav'], q); return A
    if b < S['casa'] + .5: A = casa(); B = navega(so, min(f, round(S['lista'] * PU) - 1)); q = 1 - jerk((b - S['casa']) / .5); q > 0 and ventana(A, B, i['app'], q); return A
    if b < S['app'] - .2: return casa()
    q = jerk((b - S['app'] + .2) / .5); aw = lim((b - S['app'] - .15) / .3); y0 = 44 if so == 'iphone' else 34; B = lanza(so, 0) if aw < 1 else None
    if aw > 0: C = base('#0b1033'); t = toma('app' + so)[f - round(S['app'] * PU)]; C[y0 * 2:y0 * 2 + t.shape[0]] = t; L = Lienzo(ANCHO, ALTO); estado(L, so, avion=1); isla(L) if so == 'iphone' else L.caja(172, 9, 16, 16, 8, '#05060f'); L.caja(120, 771, 120, 4, 2, '#ffffffb0'); encima(C, L.a); B = C if aw >= 1 else (B * (1 - aw) + C * aw + .5).astype(np.uint8)
    if q >= 1: return B
    A = casa(); ventana(A, B, i['app'], q); return A

# ---- los letreros: (pulso en que gira, número, renglones)
BL_, OR = '#fff6e2', '#ffd06e'
def letreros(so):
    S = GU[so]; ios = so == 'iphone'; L = [(-9, None, (('Llévate la rana', BL_, 5), ('en el iPhone' if ios else 'en Android', OR, 5))), (S['nav'] + .25, 1, (('Abre Safari y escribe' if ios else 'Abre Chrome y escribe', BL_, 4), (WEB, OR, 4))), (S['pagina'] + 1., 2, (('Toca la maquinita', BL_, 5),))]
    if ios: L += [(S['puntos'] - 1.45, 3, (('Toca ··· y luego', BL_, 4), ('Compartir', OR, 4))), (S['compartir'] + .7, 4, (('Baja un poco y elige', BL_, 4), ('Añadir a pantalla de inicio', OR, 3))), (S['anadir'] + .7, 5, (('Toca Añadir', BL_, 5),))]
    else: L += [(S['maquinita'] + 1., 3, (('Toca Instalar', BL_, 5),))]
    return L + [(S['casa'] + .5, None, (('Y ya es una app.', BL_, 4), ('También sin conexión.', OR, 4))), (S['app'] + 2.75, None, (('Gratis, en tu navegador:', BL_, 4), (WEB, OR, 4)))]
def pon_letrero(D, so, b):
    L = letreros(so); i = max(k for k, l in enumerate(L) if b >= l[0] - .25); t = (b - L[i][0]) / .5 + .5; v = (b - L[i][0] - .25) * SB; dy = 5 * math.exp(-v * 7) * math.sin(v * 21) if v > 0 and i else 0
    if t < 1 and i: giro = math.cos(math.pi * jerk(t)); q = L[i - 1] if giro > 0 else L[i]
    else: giro, q = 1, L[i]
    letrero(D, rotulado(*q[1:]), giro, round(dy))

LETRAS = ['.##', '#..', '#..', '.##', '', '#.#', '##.', '#..', '#..', '', '.#.', '#.#', '#.#', '.#.', '', '.##', '#.#', '#.#', '.##']
def globo(M, x, y):                                                           # «croa»
    o, c, w, h = '#1a0f33', '#fff6e2', 37, 17; [rec(M, *q, o) for q in ((x + 1, y, w - 2, h), (x, y + 1, w, h - 2))]; rec(M, x + 1, y + 1, w - 2, h - 2, c); [rec(M, *q, o) for q in ((x + 8, y + h, 6, 1), (x + 9, y + h + 1, 5, 1), (x + 11, y + h + 2, 3, 1))]; [rec(M, *q, c) for q in ((x + 9, y + h - 1, 4, 1), (x + 10, y + h, 3, 1), (x + 12, y + h + 1, 1, 1))]
    for i in range(4):
        for j in range(4): f = LETRAS[i * 5 + j]; [rec(M, x + 4 + i * 8 + q * 2, y + 5 + j * 2, 2, 2, T) for q in range(3) if f[q:q + 1] == '#']
def marco(D, P, q, u):                                                         # lo que se va a tocar: un marco que se cierra a su alrededor
    if not 0 <= u < 1: return
    g = mez(5 if q[2] > 300 else 13, 1.2, jerk(u * 1.5)); al = lim(u * 6); (x0, y0), (x1, y1) = en(P, q[0], q[1]), en(P, q[0] + q[2], q[1] + q[3]); x0, y0, x1, y1 = (round(v / 4) for v in (x0, y0, x1, y1)); g = round(g); r = q[4] * 2 * P[2] / 4 + g; w, h = x1 - x0 + 2 * g, y1 - y0 + 2 * g; S = np.zeros((h + 4, w + 4, 4), np.uint8); f = lambda k: np.pad(redonda(w + 2 * k, h + 2 * k, r + k, 1), 2 - k)
    a, b, c, d = f(2), f(1), f(0), f(-1); S[a & ~d] = (*rgb('#2a1426'), 255); S[b & ~c] = (*rgb('#ffc24f'), 255); S[c & ~d] = (*rgb('#ffe9ae'), 255); e = f(-2); S[d & ~e] = (*rgb('#2a1426'), 150); pega(D, S, (x0 - g - 2) * 4, (y0 - g - 2) * 4, 4, al)
def cuadro(so, f):
    S = GU[so]; b = f / PU; t = f / 60; P = donde(so, b); Q = toques(so); M = fondo(so).copy(); vivo(M, so, t); come = 0.; L = None
    for p, n, _, (x, y) in Q:
        d = f - round(p * PU)
        if -6 <= d < 11: u = lim((d + 6) / 6) if d < 0 else 1 if d < 3 else 1 - jerk((d - 2) / 9); come = max(come, lim((d + 9) / 3)); L = (*en(P, x, y), sale(u, 2) if d < 0 else u)
        elif -9 <= d < -6: come = lim((d + 9) / 3)
    q = b - S['cae'] - 7 / PU; dy = -round(7 * math.sin(math.pi * lim(q * SB / .36))) if 0 < q < .7 else 0; croa = max((t - k * PU / 60 for k in (.5, S['croa']) if t >= k * PU / 60), default=-9) if True else -9; croa = min((t - k * PU / 60 for k in (.5, S['croa']) if t >= k * PU / 60), default=-9); rana(M, t, croa, come, dy)
    if 0 <= croa < 1.9: globo(M, RX + 4, RY - 21 - (0 if croa < .12 else 2))
    D = np.empty((H, W, 3), np.float32); D[:] = np.repeat(np.repeat(M, 4, 0), 4, 1)[:H, :W]
    if so not in _z: _z[so] = carcasa(so)
    C, m = _z[so]; X = C.copy(); A = pantalla(so, f); X[MG:-MG, MG:-MG, :3][m] = A[m]; pon_tel(D, X, P); pon_letrero(D, so, b)
    for p, n, q, (x, y) in Q: d = f - round(p * PU); z = dict(ir=32, icono=40).get(n, 48); marco(D, P, q, (d + z) / z if d < 0 else 2); salpica(D, *en(P, x, y), d / 24)
    d = f - round(S['cae'] * PU) - 7; salpica(D, *en(P, SITIOS[so]['app'][0] + 30, SITIOS[so]['app'][1] + 30), d / 34); L and lengua(D, *L); return D
def largo(so): return round(GU[so]['fin'] * PU)
if __name__ == '__main__':
    k, so = sys.argv[1:3]
    if k == 'hoja':
        L = [cuadro(so, round(float(v) * PU))[::2, ::2] for v in sys.argv[4:]]; n = int(os.environ.get('COL', 6)); L += [np.zeros_like(L[0])] * (-len(L) % n); guarda(np.concatenate([np.concatenate(L[i:i + n], 1) for i in range(0, len(L), n)], 0), sys.argv[3])
    elif k == 'uno': guarda(cuadro(so, round(float(sys.argv[4]) * PU)), sys.argv[3])
    else:
        a, b = int(sys.argv[3]), min(largo(so), int(sys.argv[4])); g = Graba(sys.argv[5], W, H); [g.pon(cuadro(so, f)) for f in range(a, b)]; g.fin(); print(so, a, b)
