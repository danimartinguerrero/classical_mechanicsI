# Sesenta y cuatro científicos de cuerpo entero, y detrás los de las colaboraciones, casilla a casilla: pelazo, cara pequeña, cuerpo delgado, colores lisos y contorno.
# Cada figura ocupa 41 × 32 casillas (centro en x = 20). Doce cuadros:
# 0-1 respira, 2 parpadea, 3-8 su número, 9-10 celebra, 11 le explota el experimento.
import math, sys
from pix import *
W, HH, CX, PIE = 41, 32, 20, 30          # PIE: última fila de los zapatos
K, BL = '#16203a', '#f8f7f5'
OJ, BO, LE = '#18213c', '#a5323f', '#e8606a'
CI, MA = '#8df0ff', '#24407e'
PI = dict(venda='#f3efe4', sirio='#cdd6ff', moreno='#a8683f', claro='#fbd0a6', rosado='#ffd5bb', medio='#eeb684', palido='#ffe3cc')
SO = dict(venda='#e88f8a', sirio='#93a2e6', moreno='#7d482a', claro='#dd9f74', rosado='#eaa188', medio='#c98855', palido='#ecb799')
AZ, VE, RJ, ORO, LI, NA = '#8df0ff', '#74e07f', '#ea4f52', '#ffcb45', '#a99bff', '#ff9a4d'
M = {}
for b in open(__file__.replace('cientificos.py', 'cabezas.txt')).read().split('@')[1:]:
    f = b.strip('\n').split('\n'); n, c = f[0].split(); M[n] = (int(c), f[1:])
class F(Pix):
    def __init__(s): super().__init__(W, HH)
    def p(s, L, c): s.px([(int(x), int(y)) for x, y in L], c)
    def r(s, x0, y0, x1, y1, c): s.p([(x, y) for x in range(int(x0), int(x1) + 1) for y in range(int(y0), int(y1) + 1)], c)
    def mueve(s, dx=0, dy=0):
        a = np.zeros_like(s.a); h, w = s.h, s.w; a[max(dy, 0):h + min(dy, 0), max(dx, 0):w + min(dx, 0)] = s.a[max(-dy, 0):h + min(-dy, 0), max(-dx, 0):w + min(-dx, 0)]; s.a = a; return s
# ---- medidas: la barbilla está en la fila B; la bata va de B+1 a B+7, el bajo en B+8 y las piernas hasta PIE
B = PIE - 11
def rostro(p, d, e, dy):
    """ojos en B-4 y B-3, boca en B-2 y B-1, cejas en B-6 y B-5"""
    y = B + dy; o = y - 4; m = y - 2; s = d.get('sep', 2); I, D = CX - s, CX + s; so = SO[d['piel']]; ce = d.get('ceja', d['H'])
    cej, oj, bo = (e.get(k, d.get(k)) for k in ('cejas', 'ojos', 'boca')); g = d.get('gafas')
    if d.get('nariz'): p.p({'punta': [(CX, o + 1)], 'larga': [(CX, o), (CX, o + 1)], 'gancho': [(CX, o), (CX + 1, o + 1)], 'bola': [(CX - 1, o + 1), (CX, o + 1), (CX + 1, o + 1)]}[d['nariz']], so)
    if d.get('col'): p.p([(I - 1, m), (D + 1, m)], '#ff9c92')
    if d.get('corte'): p.p([(I - 1, m), (D + 2, o - 2), (D + 1, m + 1), (I, o - 3)], d['corte'])      # tiznajos
    if d.get('lunar'): p.p([(D + 1, m + 1)], OJ)
    if d.get('pecas'): p.p([(I - 1, m), (I + 1, m), (D - 1, m), (D + 1, m)], so)
    if g:
        t = e.get('torcidas', 0); a, b = g; q = e.get('brillo', 0)
        for X, yy in ((I, o + (1 if t else 0)), (D, o)): p.r(X - 1, yy, X + 1, yy, a); p.r(X - 1, yy + 1, X + 1, yy + 1, b)
        p.p([(CX, o + (1 if t else 0)), (I - 2, o + (1 if t else 0)), (D + 2, o)], b)
        if q: p.p([(I - 1 + q % 3, o), (D - 1 + q % 3, o)], '#ffffff')
        if oj == 'feliz': pass
    else:
        O = oj if isinstance(oj, tuple) else (oj, oj)
        for X, k, l in ((I, O[0], -1), (D, O[1], 1)):
            if k == 'punto': p.p([(X, o), (X, o + 1)], OJ)
            elif k == 'iris': p.p([(X, o)], OJ); p.p([(X, o + 1)], d['iris'])
            elif k == 'gordo': x0 = min(X, X + l); p.r(x0, o, x0 + 1, o + 1, OJ); p.p([(x0, o)], '#ffffff')
            elif k == 'pestana': p.p([(X, o), (X, o + 1), (X + l, o - 1 + 0)], OJ)
            elif k == 'lado': p.p([(X, o), (X, o + 1), (X + 1, o), (X + 1, o + 1)], '#ffffff'); p.p([(X + 1, o), (X + 1, o + 1)], OJ)
            elif k == 'ladoi': p.p([(X, o), (X, o + 1), (X - 1, o), (X - 1, o + 1)], '#ffffff'); p.p([(X - 1, o), (X - 1, o + 1)], OJ)
            elif k == 'arriba': p.p([(X, o), (X, o + 1), (X + l, o), (X + l, o + 1)], '#ffffff'); p.p([(X, o)], OJ)
            elif k == 'medio': p.p([(X - 1, o), (X, o), (X + 1, o)], so); p.p([(X, o + 1)], OJ)
            elif k == 'raya': p.p([(X, o + 1), (X + l, o + 1)], OJ)
            elif k == 'cierra': p.p([(X, o + 1), (X + l, o + 1)], OJ)
            elif k == 'feliz': x = X + (l if d.get('ancha', 9) >= 9 else 0); p.p([(x - 1, o + 1), (x, o), (x + 1, o + 1)], OJ)
            elif k == 'susto': x0 = min(X, X + l); p.r(x0, o - 1, x0 + 1, o + 1, '#ffffff'); p.p([(X, o), (X, o + 1)], OJ)
            elif k == 'mareo': p.p([(X + l, o - 1), (X, o), (X + l, o + 1)], OJ)
    v = o - 2 + d.get('cejaY', 0)
    if cej: p.p({'planas': [(I - 1, v), (I, v), (D, v), (D + 1, v)], 'altas': [(I - 1, v), (I, v - 1), (D, v - 1), (D + 1, v)], 'enfado': [(I - 1, v - 1), (I, v), (D, v), (D + 1, v - 1)], 'pena': [(I - 1, v), (I, v - 1), (I + 0, v - 1), (D, v - 1), (D + 1, v)], 'gordas': [(I - 1, v), (I, v), (I + 1, v), (D - 1, v), (D, v), (D + 1, v)], 'una': [(I - 1, v), (I, v), (D, v - 1), (D + 1, v - 1)]}[cej], ce)
    c = d.get('labios', BO)
    if d.get('bigote'):
        h = d.get('Bi', d.get('B', d['H'])); k = d['bigote']; p.p({'fino': [(x, m) for x in range(CX - 1, CX + 2)], 'puntas': [(CX - 2, m - 0), (CX - 1, m), (CX, m), (CX + 1, m), (CX + 2, m)], 'poblado': [(x, m) for x in range(CX - 2, CX + 3)] + [(CX - 2, m + 1), (CX + 2, m + 1)]}[k], h); m += 1
    if bo and not d.get('vendado'): 
        L = {'linea': [(CX - 1, m), (CX, m), (CX + 1, m)], 'sonrisa': [(CX - 1, m), (CX, m + 1), (CX + 1, m)], 'sonrisita': [(CX - 1, m + 1), (CX, m + 1), (CX + 1, m)], 'media': [(CX - 1, m + 1), (CX, m + 1), (CX + 1, m + 1), (CX + 2, m)], 'triste': [(CX - 1, m + 1), (CX, m), (CX + 1, m + 1)], 'labios': [(CX - 1, m), (CX, m)], 'o': [(CX, m), (CX, m + 1)], 'punto': [(CX, m + 1)], 'onda': [(CX - 2, m + 1), (CX - 1, m), (CX, m + 1), (CX + 1, m), (CX + 2, m + 1)]}
        if bo in L: p.p(L[bo], c)
        elif bo == 'abierta': p.r(CX - 1, m, CX + 1, m, BO); p.p([(CX, m + 1)], LE)
        elif bo == 'risa': p.r(CX - 2, m, CX + 2, m, BO); p.r(CX - 1, m + 1, CX + 1, m + 1, LE)
        elif bo == 'dientes': p.r(CX - 1, m, CX + 1, m, '#ffffff'); p.r(CX - 1, m + 1, CX + 1, m + 1, BO)
        elif bo == 'lengua': p.p([(CX - 1, m), (CX, m), (CX + 1, m)], BO); p.r(CX, m + 1, CX, m + 2, LE)
def cabeza(d, e, dy=0):
    p = F(); c, f = M[d['id']]; q = e.get('quem'); H = '#322c33' if q else d['H']; h = '#211d24' if q else d.get('h', H); bb = '#322c33' if q else d.get('B', d['H'])
    C = dict(H=H, h=h, S=PI[d['piel']], B=bb, b='#211d24' if q else d.get('b', bb), T='#3a343b' if q else d.get('T', K), t='#211d24' if q else d.get('t', K), R=d.get('R', RJ)); bajo = F()
    for j, l in enumerate(f):
        for i, k in enumerate(l):
            if k != '.': p.p([(CX - 9 + i, B - c + j + dy)], C[k])
    rostro(p, {**d, **({'ceja': '#211d24'} if q else {})}, e, dy)
    if q: p.p([(CX - 3, B - 6 + dy), (CX + 4, B - 3 + dy), (CX + 3, B - 1 + dy)], '#5b545c')
    s = p.solido(); piel = np.all(p.a[..., :3] == rgb(PI[d['piel']]), -1) & s; p.borde(K)
    if B + 1 + dy < HH:                                       # la barbilla se apoya en la bata sin línea negra
        for x in range(W):
            y = B + 1 + dy
            if piel[y - 1, x] and not s[y, x]: p.a[y, x] = 0
    return p
def cuerpo(d, salto=0, abre=False):
    p = F(); y = B + 1; bata = d.get('bata', BL); n = d.get('ropa'); c = d.get('co', RJ); k = d.get('cuello', 'corbata'); pt = d.get('pant', '#34415f'); za = d.get('zapato', '#262f49')
    if d.get('falda'): p.r(CX - 3, y + 8, CX + 3, y + 8, pt); p.r(CX - 3, y + 9, CX + 3, y + 9, pt); [p.r(x, y + 10, x + 1, y + 10, '#3b2a2a') for x in ((CX - 3, CX + 2) if abre else (CX - 2, CX + 1))]
    elif abre: p.r(CX - 3, y + 8, CX + 3, y + 8, pt); p.r(CX - 4, y + 9, CX - 2, y + 9, pt); p.r(CX + 2, y + 9, CX + 4, y + 9, pt); p.r(CX - 5, y + 10, CX - 3, y + 10, za); p.r(CX + 3, y + 10, CX + 5, y + 10, za)
    else:
        for x in (CX - 2, CX + 1): p.r(x, y + 7, x + 1, y + 9, pt); p.r(x, y + 10, x + 1, y + 10, za); d.get('medias') and p.r(x, y + 8, x + 1, y + 9, '#e9ecf7')
        p.r(CX, y + 7, CX, y + 10, K)
    p.r(CX - 2, y, CX + 2, y + 6, bata); p.r(CX - 3, y + 1, CX + 3, y + 1, bata); p.r(CX - 3, y + 5, CX + 3, y + 6, bata)
    if n: p.r(CX - 1, y, CX + 1, y + 4, n)
    if k == 'corbata': p.r(CX, y, CX, y + 2, c)
    elif k == 'pajarita': p.p([(CX - 1, y), (CX + 1, y), (CX - 1, y + 1), (CX + 1, y + 1), (CX, y)], c) if False else p.p([(CX - 1, y), (CX, y), (CX + 1, y)], c)
    elif k == 'chorrera': p.p([(CX, y), (CX - 1, y), (CX + 1, y), (CX, y + 1), (CX, y + 2)], '#ffffff' if n else '#c9d1ec'); n or p.p([(CX - 1, y + 1), (CX + 1, y + 1)], '#c9d1ec')
    elif k == 'gorguera': p.r(CX - 3, y, CX + 3, y, '#ffffff'); p.p([(CX - 3, y), (CX - 1, y), (CX + 1, y), (CX + 3, y)], '#c9d1ec')
    elif k == 'broche': p.r(CX - 1, y, CX + 1, y, c); p.p([(CX, y + 1)], ORO)
    elif k == 'cuello': p.p([(CX - 1, y), (CX + 1, y)], '#ffffff'); p.p([(CX, y)], c)
    elif k == 'valona': p.r(CX - 2, y, CX + 2, y, '#ffffff'); p.p([(CX - 2, y + 1), (CX - 1, y + 1), (CX + 1, y + 1), (CX + 2, y + 1)], '#ffffff'); p.p([(CX, y)], '#c9d1ec')
    elif k == 'alto': p.r(CX - 1, y, CX + 1, y, c)
    elif k == 'bufanda': p.r(CX - 3, y, CX + 3, y + 1, c); p.r(CX + 1, y + 2, CX + 2, y + 6, c); p.p([(CX - 2, y + 1), (CX + 1, y + 3), (CX + 2, y + 3), (CX + 1, y + 5), (CX + 2, y + 5)], '#cfe8ff')
    if d.get('solapas'): p.p([(CX - 2, y + 1), (CX - 2, y + 2), (CX - 1, y + 3), (CX + 2, y + 1), (CX + 2, y + 2), (CX + 1, y + 3)], d['solapas'])
    if d.get('botones'): p.p([(CX - 1, y + 2), (CX + 1, y + 2), (CX - 1, y + 4), (CX + 1, y + 4)], d['botones'])
    if d.get('medalla'): p.p([(CX - 2, y + 1), (CX - 2, y + 2)], RJ); p.p([(CX - 2, y + 3)], ORO)
    if d.get('banda'): p.p([(CX - 2, y + 1), (CX - 1, y + 2), (CX, y + 3), (CX + 1, y + 4), (CX + 2, y + 5)], c); p.p([(CX - 2, y + 2), (CX - 1, y + 3), (CX, y + 4), (CX + 1, y + 5)], c)
    p.borde(K); p.r(CX - 3, y + 7, CX + 3, y + 7, K) if not d.get('falda') else p.r(CX - 3, y + 7, CX + 3, y + 7, K); return p
def sentado(d, k=0):
    """Hawking en su silla: respaldo, ruedas, reposabrazos con mando y la pantalla con la que hablaba"""
    p = F(); y = B + 1; G1, G2, G3 = '#4a5578', '#2f3856', '#8b97bd'; pt = d['pant']
    p.r(CX - 5, y - 1, CX + 5, y + 5, G1); p.r(CX - 5, y - 1, CX + 5, y - 1, G3)
    p.r(CX - 2, y, CX + 2, y + 5, d['bata']); p.r(CX - 3, y + 1, CX + 3, y + 1, d['bata']); p.r(CX - 1, y, CX + 1, y + 3, d['ropa']); p.p([(CX, y)], PI[d['piel']])
    p.p([(CX - 2, y + 1), (CX - 2, y + 2), (CX - 1, y + 3), (CX + 2, y + 1), (CX + 2, y + 2), (CX + 1, y + 3)], d['solapas'])
    p.r(CX - 4, y + 6, CX + 4, y + 7, G2); [p.r(x, y + 5, x + 2, y + 8, pt) for x in (CX - 3, CX + 1)]; p.r(CX, y + 5, CX, y + 9, G2); [p.r(x, y + 9, x + 2, y + 9, '#262f49') for x in (CX - 3, CX + 1)]; p.r(CX - 4, y + 10, CX + 4, y + 10, G3)
    for s in (-1, 1): p.r(min(CX + s * 5, CX + s * 7), y + 5, max(CX + s * 5, CX + s * 7), y + 10, G2); p.r(CX + s * 6, y + 6, CX + s * 6, y + 9, G3); p.r(min(CX + s * 5, CX + s * 7), y + 4, max(CX + s * 5, CX + s * 7), y + 4, G1)
    p.p([(CX + 7, y + 3)], RJ); p.r(CX + 8, y + 2, CX + 9, y + 2, G3); p.r(CX + 9, y - 3, CX + 15, y + 1, '#dfe5f3'); p.r(CX + 10, y - 2, CX + 14, y, '#12224d')
    [p.r(CX + 10, y - 2 + j, CX + 10 + ((k * 2 + j * 3) % 5), y - 2 + j, AZ if j % 2 else VE) for j in range(3)]
    p.borde(K); return p
def brazo(d, s, q):
    a = F(); y = B + 1; X = lambda v: CX + s * v; bata, S = d.get('bata', BL), PI[d['piel']]; C, Hh = {
        'abajo': ([(4, y + 2), (4, y + 3)], [(4, y + 4), (5, y + 4)]), 'cadera': ([(4, y + 2), (5, y + 3)], [(4, y + 4)]), 'lado': ([(4, y + 1), (5, y + 2)], [(6, y + 2), (7, y + 2)]), 'sujeta': ([(4, y + 2), (5, y + 3)], [(6, y + 3), (7, y + 3), (8, y + 3)]),
        'alza': ([(4, y + 1), (5, y), (6, y)], [(7, y - 1), (7, y - 2)]), 'alto': ([(4, y + 1), (5, y)], [(6, y - 1), (7, y - 1)]), 'arriba': ([(4, y + 1), (5, y), (6, y - 1)], [(7, y - 2), (7, y - 3)]), 'hombro': ([(4, y + 2), (5, y + 1)], [(5, y), (6, y)])}[q]
    a.p([(X(x), v) for x, v in C], bata); a.p([(X(x), v) for x, v in Hh], '#dfe5f3' if s < 0 and d.get('garfio') else S); a.borde(K); return a
# ---- los números: cada uno dibuja su objeto (mano derecha en x = 26-28, y = B+4) y devuelve (objeto delante, brazos, gesto)
y0 = B + 1
def sinc(k, n=6): return math.sin(2 * math.pi * k / n)
def chisp(p, x, y, c, g=1): SB.p([(x, y)] + ([(x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)] if g else []), c)
def disco(p, x, y, R, c, ry=None): p.p([(x + i, y + j) for i in range(-9, 10) for j in range(-9, 10) if (i / (R + .35)) ** 2 + (j / ((ry or R) + .35)) ** 2 <= 1], c)
def linea(p, x0, y0_, x1, y1, c, q=1):
    n = max(abs(x1 - x0), abs(y1 - y0_), 1); p.p([(round(x0 + (x1 - x0) * i / n), round(y0_ + (y1 - y0_) * i / n)) for i in range(int(n) + 1) if i % q == 0], c)
SU = ('abajo', 'sujeta')
def n_carnot(k, p, s):
    h = (0, 1, 3, 4, 3, 1)[k]; a = 2 * math.pi * k / 6; X, Y = CX + 15, y0 + 2; disco(p, X, Y, 4, '#dfe5f3'); disco(p, X, Y, 3, '#5d6a92'); [linea(p, X, Y, X + 3 * math.cos(a + t), Y + 3 * math.sin(a + t), '#dfe5f3') for t in (0, 1.57, 3.14, 4.71)]; p.p([(X, Y)], ORO)
    p.r(CX + 7, y0, CX + 10, y0 + 6, '#c9743a'); p.r(CX + 7, y0, CX + 7, y0 + 6, '#efa76a'); p.r(CX + 8, y0 - 1 - h, CX + 9, y0, '#dfe5f3'); p.r(CX + 7, y0 - 2 - h, CX + 10, y0 - 2 - h, ORO); p.r(CX + 6, y0 + 7, CX + 19, y0 + 8, '#8a4b2a')
    s([[(CX + 8, y0 - 8), (CX + 9, y0 - 8)], [(CX + 8, y0 - 9), (CX + 10, y0 - 10)], [(CX + 7, y0 - 11), (CX + 8, y0 - 11), (CX + 10, y0 - 10)], [(CX + 9, y0 - 12), (CX + 11, y0 - 12)], [(CX + 10, y0 - 11)], [(CX + 8, y0 - 7)]][k], '#eef3ff'); return SU, dict(boca='sonrisa', cejas='altas') if k in (2, 3, 4) else {}
def n_joule(k, p, s):
    X = CX + 14; p.r(X - 4, y0 + 1, X + 4, y0 + 8, '#dfe5f3'); p.r(X - 3, y0 + 1, X + 3, y0 + 7, ['#4f8cff', '#6a84ea', '#8b7bd2', '#b071b0', '#d4668a', '#f05a5a'][k]); w = (3, 2, 0, 3, 2, 0)[k]; p.r(X, y0 - 4, X, y0 + 6, '#5e3b1c'); [p.r(X - w, y0 + j, X + w, y0 + j, '#5e3b1c') for j in (3, 5)]
    p.r(CX + 7, y0 - 5, X, y0 - 5, '#8a4b2a'); h = 2 * k; p.r(CX + 8, y0 - 4, CX + 8, y0 - 3 + h, '#8f98b8'); p.r(CX + 7, y0 - 3 + h, CX + 9, y0 - 1 + h, ORO)
    k > 3 and s([(X - 2, y0 - 2 - k % 2), (X + 2, y0 - 3 + k % 2), (X + 4, y0 - 5)], '#ffd7c9'); return ('abajo', 'cadera'), dict(ojos='lado', boca='o' if k < 4 else 'risa', cejas='altas')
def n_clairaut(k, p, s):
    X, Y = CX + 10, y0 - 4; disco(p, X, Y, 2, ORO); p.p([(X - 1, Y - 1)], '#fff1b5')          # el Halley rodea el Sol, con la cola siempre hacia fuera
    a, r = ((-78, 8), (-48, 7), (-18, 6), (16, 6), (46, 7), (76, 8))[k]; a = math.radians(a); u, v = math.cos(a), math.sin(a); x, y = X + r * u, Y + r * v
    for i in range(1, 7): s([(round(x + i * u), round(y + i * v))], '#ffffff' if i < 3 else AZ); i < 5 and s([(round(x + i * u - v), round(y + i * v + u))], AZ if i < 3 else LI)
    p.r(round(x) - 1, round(y) - 1, round(x), round(y), '#ffffff'); return SU, dict(boca='sonrisa', cejas='altas') if k > 3 else dict(ojos='lado')
def n_pascal(k, p, s):
    f = [[1]]
    for r in range(5): f.append([1] + [f[-1][i] + f[-1][i + 1] for i in range(r)] + [1])
    for r in range(min(k + 1, 5)):
        for i, v in enumerate(f[r]): x = CX + 12 - round(1.5 * r) + 3 * i; p.r(x, y0 - 11 + 3 * r, x + 1, y0 - 10 + 3 * r, (ORO if i in (0, r) else '#ff8fb8') if v % 2 else AZ)
    return SU, dict(boca='sonrisita', cejas='altas') if k > 3 else dict(ojos='lado')
def n_meitner(k, p, s):
    X, Y = CX + 13, y0 - 4; C = lambda i, j: RJ if (i * 3 + j) % 4 in (0, 1) else '#7fa0ff'
    R = {0: [(0, 3.4, 3.4)], 1: [(0, 4.2, 3)], 2: [(-2.4, 2.8, 2.6), (2.4, 2.8, 2.6)], 3: [(-3.4, 2.4, 2.4), (3.4, 2.4, 2.4)], 4: [(-4.6, 2.3, 2.3), (4.6, 2.3, 2.3)], 5: [(-5.2, 2.2, 2.2), (5.2, 2.2, 2.2)]}[k]
    for cx, a, b in R: [p.p([(X + i, Y + j)], C(i, j)) for i in range(-8, 9) for j in range(-5, 6) if ((i - cx) / (a + .2)) ** 2 + (j / (b + .2)) ** 2 <= 1]
    k > 2 and s([(X, Y - 1 - 2 * (k - 2)), (X - 1, Y + 2 * (k - 2)), (X + 1, Y - 2 * (k - 3))], '#ffffff'); return SU, dict(boca='o', cejas='altas') if k in (2, 3) else {}
def n_fermi(k, p, s):
    P = [[(8, -4)], [(11, -7), (11, -1)], [(14, -10), (14, -6), (14, -3), (14, 1)], [(18, -12), (18, -10), (18, -7), (18, -5), (18, -2), (18, 0), (18, 3), (18, 5)]]
    for g in range(min(k, 3)):
        for i, (x, y) in enumerate(P[g + 1]): x0, y1 = P[g][i // 2]; linea(p, CX + x0, y0 + y1, CX + x, y0 + y, '#ff9a4d')
    for g in range(min(k, 3) + 1): [p.r(CX + x, y0 + y, CX + x + (g < 3), y0 + y + (g < 3), '#ffffff' if g == min(k, 3) and k % 2 else ORO) for x, y in P[g]]
    return SU, dict(boca='risa', cejas='altas') if k > 2 else dict(ojos='lado')
def n_oppenheimer(k, p, s):
    X, Y = CX + 13, y0 - 4
    if k < 4: disco(p, X, Y, 5 - k, ['#ff7a45', '#ff9a4d', ORO, '#fff1b5'][k]); disco(p, X, Y, max(1, 3 - k), ORO if k < 2 else '#ffffff'); s([(X - 7 + k, Y - 5 + k), (X + 7 - k, Y + 5 - k), (X + 7 - k, Y - 5 + k), (X - 7 + k, Y + 5 - k)], '#ff9a4d')
    else: disco(p, X, Y, 6, ORO, 1); disco(p, X, Y, 3, '#fff1b5'); disco(p, X, Y, 2, '#0b0f24'); p.r(X - 6 + k % 2, Y + 1, X + 6 - k % 2, Y + 1, ORO)
    return SU, dict(boca='o', cejas='altas') if k > 3 else dict(ojos='ladod') if False else {}
def n_feynman(k, p, s):
    y = y0 + 4
    for x, c, d in ((CX - 6, '#d2473f', '#8f2a34'), (CX + 1, '#3f74d9', '#284b9b')): p.r(x, y, x + 5, y, '#fff3d6'); p.r(x, y + 1, x + 5, y + 5, c); p.r(x + 4, y + 1, x + 5, y + 5, d); p.r(x, y + 3, x + 5, y + 3, ORO)
    i = k % 2; X = CX + (3 if i else -4); s([(X + (6 if i else -6), y - 5), (X + (8 if i else -8), y - 8), (CX + (12 if i else -12), y - 12 - k % 3)], ORO); s([(X + (9 if i else -9), y - 3)], AZ); return (('lado', 'abajo') if i else ('abajo', 'lado')), dict(ojos='feliz' if k in (2, 3) else 'gordo', boca='risa', cejas='altas')
def n_rubin(k, p, s):
    X, Y = CX + 13, y0 - 4; G = {}
    for m in (0, 1):
        for t in range(0, 34):
            u = t / 34; R = 1.6 + 5.6 * u; A = 3.3 * u + m * math.pi + k * math.pi / 6; q = (round(X + R * math.cos(A)), round(Y + R * math.sin(A) * .66)); G[q] = '#ffffff' if u < .25 else AZ if u < .62 else LI
            if u < .72: G[(q[0], q[1] + 1)] = G.get((q[0], q[1] + 1), '#5f7bd6')
    [p.p([q], c) for q, c in G.items()]; p.r(X - 1, Y - 1, X + 1, Y + 1, ORO); p.p([(X, Y)], '#ffffff'); return SU, dict(brillo=k + 1, boca='sonrisa' if k in (3, 4) else 'sonrisita')
def n_rutherford(k, p, s):
    X = CX + 15; [p.p([(X, y0 - 11 + j), (X + 1, y0 - 11 + j)], ORO if j % 3 else '#c98a2b') for j in range(16)]; P = [(8, -4), (11, -4), (13, -4), (11, -7), (9, -9), (8, -11)][k]; p.r(CX + P[0], y0 + P[1], CX + P[0] + 1, y0 + P[1] + 1, RJ); a = [(8, 2), (12, 2), (17, 2), (19, 2), (8, 2), (12, 2)][k]; p.r(CX + a[0], y0 + a[1], CX + a[0] + 1, y0 + a[1] + 1, AZ)
    k == 2 and s([(X - 1, y0 - 7), (X - 3, y0 - 6), (X - 3, y0 - 1), (X - 1, y0)], '#ffffff'); return SU, dict(ojos='susto', cejas='altas') if k in (2, 3, 4) else dict(ojos='lado')
def n_planck(k, p, s):
    X, Y = CX + 12, y0 - 3; disco(p, X, Y, 3, ['#7a2436', '#d8432f', '#ff8a3d', '#ffd84d', '#ffffff', '#bfe6ff'][k]); p.p([(X - 1, Y - 1)], '#ffffff' if k > 2 else '#ff9d8f'); c = [RJ, RJ, NA, ORO, '#ffffff', AZ][k]
    k and s([(X + 5 + (k % 2), Y - 1), (X + 6 + (k % 2), Y), (X - 1, Y - 6 - k % 2), (X, Y - 5 - k % 2)] + ([(X + 5, Y + 4), (X + 6, Y + 5), (X + 5, Y - 5), (X - 5, Y - 5)] if k > 2 else []), c); return SU, dict(brillo=k + 1, cejas='altas' if k > 2 else None)
def n_arquimedes(k, p, s):
    t = (2, 1, 0, -1, -2, -1)[k]; X, Y = CX + 12, y0 + 4; linea(p, X - 6, Y - t, X + 6, Y + t, '#8a4b2a'); linea(p, X - 6, Y - t + 1, X + 6, Y + t + 1, '#c9743a'); [p.r(X - j, Y + 2 + j, X + j, Y + 2 + j, '#dfe5f3') for j in range(4)]; x, y = X + 5, Y + t - 4; disco(p, x, y, 3, '#3f8cff'); p.p([(x - 1, y - 2), (x, y - 1), (x - 2, y), (x - 1, y), (x + 1, y + 1), (x + 2, y + 1), (x + 1, y + 2)], VE); return ('abajo', 'sujeta'), dict(boca='risa', cejas='altas') if k in (3, 4) else dict(cejas='enfado')
_g = np.random.default_rng(7); _pt = [(round(v * (3.6 + 1.2 * _g.normal() * .7)), round(1.5 * _g.normal())) for v in [-1, 1] * 24]
def n_born(k, p, s):
    X, Y = CX + 13, y0 - 4; [s([(X + y, Y + x)], (AZ if i % 3 else '#ffffff') if x < 0 else (LI if i % 3 else '#ffffff')) for i, (x, y) in enumerate(_pt[:8 * (k + 1)])]; return SU, dict(boca='sonrisa', cejas='altas') if k > 3 else {}
def n_bohr(k, p, s):
    X, Y = CX + 13, y0 - 4; [s([(round(X + R * math.cos(t * math.pi / n)), round(Y + R * math.sin(t * math.pi / n)))], LI if (R > 3) == (k < 3) else '#6d7fd0') for R, n in ((3, 6), (6, 10)) for t in range(2 * n)]; p.r(X - 1, Y - 1, X, Y, RJ); a, R = [(-2.6, 6), (-1.9, 6), (-1.2, 6), (-.9, 3), (.2, 3), (1.4, 3)][k]; x, y = round(X + R * math.cos(a)), round(Y + R * math.sin(a)); p.r(x - (R > 3), y, x, y + (R > 3), AZ)
    if k > 2: q = 3 * (k - 3); s([(X + 5 + i + q // 2, Y - 6 - q // 2 - i + (i % 2) * 2) for i in range(4)], ORO)
    return SU, dict(boca='o', cejas='altas') if k in (3, 4) else {}
def n_higgs(k, p, s):
    X, Y = CX + 13, y0 + 1; f = lambda x: 5 * ((x / 3.6) ** 2 - 1) ** 2; P = [(X + x / 4, Y - f(x / 4)) for x in range(-22, 23) if f(x / 4) < 11]; s([(round(a), round(b)) for a, b in P], LI); s([(round(a), round(b) + 1) for a, b in P], '#7a6bd0')
    x = (0, .5, 1.6, 2.8, 4, 3.6)[k]; a, b = round(X + x), round(Y - f(x)) - 1; p.r(a - 1, b - 1, a, b, ORO); p.p([(a - 1, b - 1)], '#fff1b5'); return SU, dict(brillo=k + 1, boca='sonrisa') if k > 2 else dict(brillo=k + 1)
def n_copernico(k, p, s):
    X, Y = CX + 13, y0 - 4; [s([(round(X + R * math.cos(t * math.pi / n)), round(Y + R * math.sin(t * math.pi / n)))], '#8f9ef0') for R, n in ((4, 7), (7, 12)) for t in range(2 * n)]; disco(p, X, Y, 2, ORO); p.p([(X - 1, Y - 1)], '#fff1b5'); a = 2 * math.pi * k / 6; x, y = round(X + 4 * math.cos(-a)), round(Y + 4 * math.sin(-a)); p.p([(x, y)], NA); x, y = round(X + 7 * math.cos(-a / 2 - 1)), round(Y + 7 * math.sin(-a / 2 - 1)); p.r(x - 1, y - 1, x, y, AZ); p.p([(x, y)], VE); return SU, dict(ojos='arriba', boca='sonrisa' if k in (3, 4) else 'linea')
def n_hawking(k, p, s):
    X, Y = CX + 12, y0 - 12; disco(p, X, Y, 6, ORO, 1); disco(p, X, Y, 3, '#fff1b5'); disco(p, X, Y, 2, '#0b0f24'); p.r(X - 5 - k % 2, Y + 1, X + 5 + k % 2, Y + 1, ORO); d = 4 + k; q = (k + 1) % 6; s([(X + round(d * .8), Y - round(d * .55)), (X - round((4 + q) * .85), Y - round((4 + q) * .4))], AZ); s([(X + round(d * .5) + 1, Y + d - 1)], VE); return ('abajo', 'abajo'), dict(brillo=k + 1, boca='sonrisa' if k > 2 else 'media', cejas='altas' if k > 2 else None)
def n_clausius(k, p, s):
    X, Y = CX + 6, y0 - 5; A, Z = ['#ff4b45', '#ee4d5c', '#d84f78', '#c05296', '#ab57ab', '#ab57ab'][k], ['#3f8cff', '#4d80f0', '#6673dc', '#8367c8', '#a05cb4', '#ab57ab'][k]; p.r(X, Y, X + 4, Y + 7, A); p.r(X + 8, Y, X + 12, Y + 7, Z); p.r(X, Y, X + 4, Y, '#ffffff'); p.r(X + 8, Y, X + 12, Y, '#ffffff'); p.r(X + 5, Y + 3, X + 7, Y + 4, '#8f98b8')
    k < 5 and p.p([(X + 5 + k % 3, Y + 3), (X + 5 + (k + 1) % 3, Y + 4)], '#ffe27a'); s([[(X + 1, Y - 3), (X + 3, Y - 5)], [(X + 2, Y - 4), (X + 4, Y - 2)], [(X + 1, Y - 5), (X + 3, Y - 3)], [(X + 2, Y - 2)], [], []][k], '#ff9d8f'); return SU, dict(boca='linea', cejas='una') if k > 3 else {}
def n_kelvin(k, p, s):
    X, Y = CX + 11, y0 - 11; h = (0, 3, 6, 8, 10, 10)[k]; p.r(X, Y, X + 2, Y + 12, '#eef3ff'); disco(p, X + 1, Y + 14, 2, '#eef3ff'); disco(p, X + 1, Y + 14, 1, RJ if k < 4 else AZ); k < 5 and p.r(X + 1, Y + 1 + h, X + 1, Y + 13, RJ if k < 4 else AZ); [p.p([(X + 3, Y + 2 + 3 * j)], '#8f98b8') for j in range(4)]
    f = [[], [], [(7, 3)], [(7, 3), (-3, 8)], [(7, 3), (-3, 8), (8, 10)], [(7, 3), (-3, 8), (8, 10), (-3, 1)]][k]; [s([(X + x, Y + y), (X + x - 1, Y + y), (X + x + 1, Y + y), (X + x, Y + y - 1), (X + x, Y + y + 1)], AZ) or s([(X + x, Y + y)], '#ffffff') for x, y in f]; return SU, dict(boca='onda', cejas='pena') if k > 3 else {}
def n_gibbs(k, p, s):
    X, Y = CX + 12, y0 - 3
    if k < 2: p.r(X - 3, Y - 3, X + 3, Y + 3, '#a9e4ff'); p.r(X - 3, Y - 3, X + 3, Y - 3, '#ffffff'); p.p([(X - 2, Y - 1), (X - 1, Y - 2), (X + 1, Y + 1), (X + 2, Y), (X, Y + 2)], '#ffffff'); k and p.p([(X - 2, Y + 4), (X + 2, Y + 4), (X + 2, Y + 5)], '#4f9dff')
    elif k < 4: disco(p, X, Y + 1, 3, '#4f9dff'); p.p([(X, Y - 3), (X, Y - 4), (X - 1, Y - 3), (X + 1, Y - 3)], '#4f9dff'); p.p([(X - 2, Y), (X - 2, Y + 1), (X - 1, Y + 2)], '#d8f2ff')
    else: [disco(p, X + x, Y + y - (k - 4), R, '#f3f7ff') for x, y, R in ((-3, 0, 2), (0, -2, 3), (4, 0, 2), (1, 1, 2))]; p.r(X - 4, Y + 2 - (k - 4), X + 5, Y + 2 - (k - 4), '#c3cdf0'); s([(X - 2, Y + 5 - k % 2), (X + 2, Y + 6 - k % 2)], '#f3f7ff')
    return SU, dict(boca='sonrisa') if k > 3 else dict(ojos='lado') if k > 1 else {}
def n_coulomb(k, p, s):
    d = (0, 1, 3, 4, 4, 3)[k]; X, Y = CX + 13, y0 - 11; p.r(X - 5, Y, X + 5, Y, '#b86f35'); [linea(p, X + t, Y + 1, X + t * 2 + t * d, Y + 11 - d // 2, '#dfe5f3') for t in (-1, 1)]
    for t in (-1, 1): x, y = X + t * 2 + t * d, Y + 12 - d // 2; disco(p, x, y, 1, ORO); p.p([(x, y)], '#ffffff'); 
    k in (2, 3, 4) and s([(X, Y + 9), (X - 1, Y + 11), (X + 1, Y + 12), (X, Y + 14)], AZ); return ('abajo', 'alto'), dict(ojos='lado', boca='sonrisita' if k > 1 else 'linea')
def n_poincare(k, p, s):
    X, Y = CX + 13, y0 - 4; L = lambda t: (round(X + 6.4 * math.sin(t)), round(Y + 4.6 * math.sin(t) * math.cos(t) * 1.5)); s([L(2 * math.pi * i / 44) for i in range(44)], '#8f9ef0')
    for j, c in enumerate((RJ, AZ, ORO)): x, y = L(2 * math.pi * (j / 3 + k / 18)); p.r(x, y, x + 1, y + 1, c)
    return SU, dict(brillo=k + 1, cejas='altas' if k % 2 else None, ojos='lado')
def n_wu(k, p, s):
    X, Y = CX + 13, y0 - 4; p.r(X, Y - 7, X, Y + 7, '#dfe5f3'); p.p([(X, Y - 7 + (k * 3) % 14), (X, Y - 6 + (k * 3) % 14)], '#ffffff'); d = 1 + k % 3 * 2
    for t, v in ((-4, 1), (4, -1)): disco(p, X + t, Y, 1, RJ if t < 0 else LI); p.p([(X + t, Y)], '#ffffff'); s([(X + t, Y + v * (2 + d)), (X + t - 1, Y + v * (1 + (d + 2) % 6)), (X + t + 1, Y + v * (3 + (d + 4) % 5))], AZ)
    k > 3 and s([(X + 7, Y - 6), (X + 9, Y - 8), (X + 9, Y - 6), (X + 7, Y - 8), (X + 8, Y - 7)], RJ); return SU, dict(cejas='altas', boca='o') if k > 3 else dict(ojos='lado')
def n_payne(k, p, s):
    X, Y = CX + 13, y0 - 7; r = 1 + (k % 2); p.p([(X + i, Y + j) for i in range(-4, 5) for j in range(-4, 5) if abs(i) + abs(j) < 3 or (i * j == 0 and abs(i + j) < 4 + r - 1)], ORO); p.p([(X, Y), (X - 1, Y)], '#fff8d8'); C = ['#8a5bd6', '#5b6cf0', '#3f9cff', '#35c9d6', '#5fd77c', '#b8e05a', '#ffd84d', '#ffab45', '#ff7a45', '#f04f52', '#c23a5a']
    [p.r(X - 5 + i, Y + 6, X - 5 + i, Y + 9, c) for i, c in enumerate(C)]; [p.r(X - 5 + i, Y + 6, X - 5 + i, Y + 9, '#141a3c') for i in (1, 3, 8)[:max(0, k - 1)]]; return SU, dict(boca='sonrisa', cejas='altas') if k > 3 else dict(ojos='pestana')
def n_leibniz(k, p, s):
    X, Y = CX + 15, y0 - 4                                      # las barras se juntan hasta que la suma se vuelve una S muy larga
    if k < 4: [p.r(X - 5 + 11 * i // (2 * k + 2), Y + 5 - round(9 * math.sin(math.pi * (i + .7) / (2 * k + 2.4))), X - 5 + 11 * (i + 1) // (2 * k + 2) - (2 if k < 3 else 1), Y + 5, ORO if i % 2 else NA) for i in range(2 * k + 2)]
    else: P = [(4, -8), (3, -9), (2, -9), (1, -8), (1, -7), (1, -6), (0, -5), (0, -4), (0, -3), (0, -2), (0, -1), (0, 0), (0, 1), (0, 2), (0, 3), (-1, 4), (-1, 5), (-1, 6), (-2, 7), (-3, 7), (-4, 6)]; p.p([(X + a, Y + b) for a, b in P] + [(X + a + 1, Y + b) for a, b in P[3:18]], ORO); s([(X - 5, Y - 6 + k), (X + 5, Y - 2 + k), (X + 6, Y - 8 + k)], '#ffffff')
    return SU, dict(boca='sonrisa', cejas='altas') if k > 3 else dict(ojos='lado')
def n_cauchy(k, p, s):
    X, Y = CX + 7, y0 - 3; e = (6, 5, 4, 3, 2, 1)[k]; p.r(X, Y, X + 12, Y, '#8f98b8'); [s([(X + i, Y - e), (X + i, Y + e)], AZ) for i in range(0, 13, 2)]          # la franja se cierra y los términos no se salen
    [p.r(X + 1 + 2 * i, Y + round((-1) ** i * 6 * .66 ** i), X + 1 + 2 * i, Y + round((-1) ** i * 6 * .66 ** i), ORO if i <= k else '#8a6a3a') for i in range(6)]; return SU, dict(cejas='enfado', boca='linea') if k > 3 else dict(ojos='lado')
def n_riemann(k, p, s):
    X, Y = CX + 7, y0 + 3; n = (2, 3, 4, 6, 12, 12)[k]; f = lambda x: 4 + 5 * math.sin(math.pi * (x / 12) ** .8) + 2 * x / 12
    for i in range(n): a, b = 12 * i // n, 12 * (i + 1) // n - 1; p.r(X + a, Y - round(f((a + b + 1) / 2)), X + b, Y, ('#5fc8a8' if i % 2 else '#3f9f86') if k < 5 else '#7fe0c0')
    s([(X + x, Y - round(f(x + .5)) - 1) for x in range(12)], '#ffffff'); return SU, dict(brillo=k + 1, boca='sonrisa') if k > 3 else dict(brillo=k + 1)
def n_cantor(k, p, s):
    X, Y = CX + 7, y0 - 9; p.r(X - 1, Y - 1, X + 12, Y + 12, '#2b2350'); [p.r(X + 3 * i - (i > 3), Y + 3 * j - (j > 3), X + 3 * i + 1 - (i > 3), Y + 3 * j + 1 - (j > 3), (ORO if i <= k else '#8a6a3a') if i == j else ('#8f80d8' if (i * 7 + j * 3) % 4 < 2 else '#5a4d9a')) for i in range(5) for j in range(5)]
    k == 5 and s([(X + 13, Y + 13), (X + 14, Y + 14), (X + 13, Y - 2), (X - 2, Y + 13)], '#fff1b5'); return SU, dict(boca='sonrisita', cejas='altas') if k > 3 else dict(ojos='lado')
def n_fourier(k, p, s):
    X, Y = CX + 8, y0 - 4; n = (1, 1, 2, 3, 5, 9)[k]; f = lambda x: sum(math.sin((2 * j + 1) * 2 * math.pi * x / 13) / (2 * j + 1) for j in range(n)) * 5; v = [Y - round(f(x + .5)) for x in range(13)]
    s([(X + i, Y) for i in range(0, 13, 2)], '#8f9ef0'); [p.r(X + i, min(v[i], v[i - 1] if i else v[i]), X + i, max(v[i], v[i - 1] if i else v[i]), NA if i % 13 < 7 else AZ) for i in range(13)]; return SU, dict(boca='risa', cejas='altas') if k > 3 else dict(boca='sonrisita')
def n_taylor(k, p, s):
    X, Y = CX + 15, y0 - 4; S = lambda x: 5 * math.sin(x * .7); g = (0, 1, 1, 3, 5, 7)[k]; T = lambda x: 5 * sum((-1) ** ((j - 1) // 2) * (x * .7) ** j / math.factorial(j) for j in range(1, g + 1, 2))
    s([(X + x, Y - round(S(x))) for x in range(-5, 6)], '#8f9ef0'); [p.p([(X + x, Y - round(T(x)))], ORO) for x in range(-5, 6) if abs(T(x)) < 7]; p.r(X, Y, X, Y, RJ); return SU, dict(boca='sonrisa', cejas='altas') if k > 3 else dict(ojos='lado')
def n_agnesi(k, p, s):
    X, Y = CX + 13, y0 + 4; p.r(X - 4, Y, X + 4, Y + 4, '#3a3558'); p.r(X - 5, Y + 1, X + 5, Y + 3, '#3a3558'); p.r(X - 5, Y - 1, X + 5, Y - 1, '#6a6290'); p.r(X - 4, Y, X + 4, Y, VE); p.r(X - 4, Y + 2, X - 4, Y + 3, '#7d74a8'); p.r(X - 4, Y + 5, X - 3, Y + 5, '#25213f'); p.r(X + 3, Y + 5, X + 4, Y + 5, '#25213f')
    n = (2, 5, 8, 11, 13, 13)[k]; [s([(X - 6 + i, Y - 3 - round(9 / (1 + ((i - 6) / 2.2) ** 2)))], ['#c9b0ff', '#b98cff', '#ffffff'][(i + k) % 3]) for i in range(n)]; s([((X - 2, Y - 2), (X + 2, Y - 3), (X, Y - 2))[k % 3]], VE); return SU, dict(boca='sonrisita', cejas='altas') if k > 3 else {}
def n_green(k, p, s):
    X, Y = CX + 13, y0 - 3; [p.r(X - 2 - j // 4, Y + j, X + 2 + j // 4, Y + j, '#e9dcc3' if j % 3 else '#cdb98f') for j in range(1, 11)]; p.r(X - 2, Y - 1, X + 2, Y, '#a3543a'); p.r(X - 1, Y - 2, X + 1, Y - 2, '#a3543a'); p.r(X, Y + 7, X + 1, Y + 10, '#6b4a2a'); a = math.pi / 2 * k / 6
    for t in range(4): u, v = math.cos(a + t * math.pi / 2), math.sin(a + t * math.pi / 2); linea(p, X, Y, X + 7 * u, Y + 7 * v, '#8a4b2a'); [p.p([(round(X + r * u - v), round(Y + r * v + u))], '#ffffff') for r in (3, 4, 5, 6, 7)]
    p.p([(X, Y)], ORO); return SU, dict(boca='dientes', ojos='feliz') if k in (3, 4) else {}
def n_stokes(k, p, s):
    X, Y = CX + 11, y0 - 10; p.r(X - 2, Y, X + 3, Y + 17, '#bfe6f2'); p.r(X - 1, Y + 2, X + 2, Y + 16, '#4fb0c8'); p.r(X - 1, Y + 2, X - 1, Y + 16, '#8fdcec'); p.r(X - 3, Y + 18, X + 4, Y + 18, '#8f98b8'); [p.p([(X + 3, Y + 4 + 3 * j)], '#ffffff') for j in range(4)]; y = Y + (0, 4, 6, 8, 10, 12)[k]; p.r(X, y, X + 1, y + 1, RJ); p.p([(X, y)], '#ffd0c4'); k and s([(X, y - 2), (X + 1, y - 3)], '#ffffff')
    return SU, dict(ojos='lado', boca='linea') if k < 5 else dict(boca='sonrisita', cejas='altas')
def n_euclides(k, p, s):
    X, Y = CX + 13, y0 - 3; a = 2 * math.pi * (k + 1) / 6; n = 4 * (k + 1); [p.p([(round(X + 6 * math.cos(2 * math.pi * i / 24)), round(Y + 6 * math.sin(2 * math.pi * i / 24)))], AZ) for i in range(n)]; x, y = round(X + 6 * math.cos(a)), round(Y + 6 * math.sin(a)); u, v = round((X + x) / 2), min(Y, y) - 7
    linea(p, u, v, X, Y, ORO); linea(p, u, v, x, y, '#c98a2b'); p.r(u - 1, v - 1, u, v, '#dfe5f3'); p.p([(X, Y)], RJ); return SU, dict(boca='sonrisa', cejas='altas') if k > 3 else dict(ojos='lado')
def n_hipatia(k, p, s):
    X, Y = CX + 13, y0 - 10; [p.r(X - j // 2, Y + j, X + j // 2, Y + j, '#f0c48a') for j in range(15)]; [p.r(X - j // 2, Y + j, X - j // 2 + j // 5, Y + j, '#ffe6b8') for j in range(3, 15)]; t = (0, .25, .5, .9, 1.6, 2.6)[k]; c = (AZ, VE, VE, ORO, '#ff8fb0', '#ff8fb0')[k]
    linea(p, X - 6 / max(1, t), Y + 9 + 6 * t / max(1, t), X + 6 / max(1, t), Y + 9 - 6 * t / max(1, t), c); linea(p, X - 6 / max(1, t), Y + 10 + 6 * t / max(1, t), X + 6 / max(1, t), Y + 10 - 6 * t / max(1, t), '#ffffff', 2); return SU, dict(boca='sonrisa', cejas='altas') if k in (3, 4) else {}
def n_grassmann(k, p, s):
    X, Y = CX + 9, y0 + 2; a = math.radians((8, 14, 22, 30, 22, 14)[k]); b = math.radians((94, 80, 66, 58, 66, 80)[k]); U, V = (8 * math.cos(a), -8 * math.sin(a)), (9 * math.cos(b), -9 * math.sin(b))
    [p.p([(round(X + i / 12 * U[0] + j / 12 * V[0]), round(Y + i / 12 * U[1] + j / 12 * V[1]))], '#4f6fd0' if (i // 4 + j // 4) % 2 else '#6f8fe8') for i in range(13) for j in range(13)]; linea(p, X, Y, X + U[0], Y + U[1], RJ); linea(p, X, Y, X + V[0], Y + V[1], ORO); p.r(round(X + U[0]), round(Y + U[1]) - 1, round(X + U[0]), round(Y + U[1]) + 1, RJ); p.r(round(X + V[0]) - 1, round(Y + V[1]), round(X + V[0]) + 1, round(Y + V[1]), ORO); p.p([(X, Y)], '#ffffff')
    return SU, dict(brillo=k + 1, boca='sonrisa', cejas='altas') if k in (2, 3, 4) else dict(brillo=k + 1)
def n_galois(k, p, s):
    X, Y = CX + 13, y0 - 4; V = [(0, -6), (6, 4), (-6, 4)]; u = (k % 2) / 2; t = k // 2; [linea(p, X + V[i][0], Y + V[i][1], X + V[(i + 1) % 3][0], Y + V[(i + 1) % 3][1], '#8f98b8') for i in range(3)]
    for i, c in enumerate((RJ, AZ, ORO)): a, b = V[(i + t) % 3], V[(i + t + 1) % 3]; x, y = round(X + a[0] + (b[0] - a[0]) * u), round(Y + a[1] + (b[1] - a[1]) * u); p.r(x - 1, y - 1, x + 1, y + 1, c); p.p([(x - 1, y - 1)], '#ffffff')
    return SU, dict(boca='abierta', cejas='altas') if k % 2 else dict(boca='media')
def n_hooke(k, p, s):
    X, Y = CX + 11, y0 - 11; h = (6, 8, 11, 13, 11, 8)[k]; p.r(X - 4, Y, X + 4, Y, '#b86f35'); [p.p([(X + round(2 * math.sin(j * math.pi / 2 * 6 / h * 1.7)), Y + 1 + j), (X + round(2 * math.sin(j * math.pi / 2 * 6 / h * 1.7)) + 1, Y + 1 + j)], '#dfe5f3' if j % 2 else '#aab4d0') for j in range(h)]; p.r(X - 2, Y + h + 1, X + 3, Y + h + 4, ORO); p.r(X - 2, Y + h + 1, X + 3, Y + h + 1, '#fff1b5'); return ('abajo', 'alto'), dict(boca='o', cejas='altas') if k in (2, 3, 4) else dict(ojos='lado')
def n_germain(k, p, s):
    X, Y = CX + 13, y0 - 5; p.r(X - 5, Y - 5, X + 5, Y + 5, '#3f3a6a'); p.r(X, Y + 6, X, Y + 11, '#8f98b8'); p.r(X - 2, Y + 11, X + 2, Y + 11, '#8f98b8'); n, m = ((1, 2), (1, 2), (1, 3), (1, 3), (2, 3), (2, 3))[k]; r = _g if False else np.random.default_rng(k + 3)
    for i in range(-5, 6):
        for j in range(-5, 6):
            x, y = i / 5, j / 5; z = abs(math.cos(n * math.pi * x) * math.cos(m * math.pi * y) - math.cos(m * math.pi * x) * math.cos(n * math.pi * y))
            if z < (.34 if k % 2 else .8) and (k % 2 or r.random() < .55): p.p([(X + i, Y + j)], '#ffe6a8' if (i + j) % 2 else '#f0c068')
    k % 2 == 0 and s([(X - 7, Y - 2), (X - 7, Y + 2), (X + 7, Y - 2), (X + 7, Y + 2), (X - 8, Y), (X + 8, Y)], LI); return SU, dict(boca='sonrisa', cejas='altas') if k % 2 else {}
def n_avogadro(k, p, s):
    X, Y = CX + 13, y0 + 5; [p.r(X - w, Y - 12 + j, X + w, Y - 12 + j, '#dff3fb') for j, w in enumerate((3, 2, 2, 2, 3, 4, 5, 5, 6, 6, 6, 6, 5))]; [p.r(X - w + 1, Y - 12 + j, X + w - 1, Y - 12 + j, '#2f6f7a') for j, w in enumerate((3, 2, 2, 2, 3, 4, 5, 5, 6, 6, 6, 6)) if j > 3]
    G = [(-3, -2), (2, -3), (0, -5), (-4, -4), (4, -2), (1, -1), (-1, -7), (-2, -1), (3, -5), (-1, -3)]; [p.r(X + x, Y + y + (i + k) % 2 * -1, X + x + 1, Y + y + (i + k) % 2 * -1, (ORO if k == 5 else (AZ, RJ, VE)[i % 3])) for i, (x, y) in enumerate(G[:2 * k + 1 if k < 5 else 10])]
    k == 5 and s([(X - 8, Y - 9), (X + 8, Y - 10), (X + 5, Y - 14), (X - 5, Y - 14)], ORO); return SU, dict(boca='risa', cejas='altas') if k > 3 else dict(ojos='lado')
# ---- los de las novelas, para «El gran apagón»: todos existen en un libro, y el libro ya es de todos
def n_nemo(k, p, s):                                        # el submarino se hunde, con su foco y sus burbujas
    X, Y = CX + 13, y0 - 9 + (0, 2, 4, 6, 7, 7)[k]; s([(x, y0 - 10 + (x + k) % 3 // 2) for x in range(CX + 6, CX + 21)], '#8df0ff')
    p.r(X - 4, Y - 1, X + 4, Y + 1, '#7f8fb8'); p.r(X - 5, Y, X + 6, Y, '#5a6a98'); p.r(X - 4, Y - 1, X + 3, Y - 1, '#c3cdf5'); p.r(X - 1, Y - 2, X + 1, Y - 2, '#7f8fb8'); p.p([(X - 6, Y - 1), (X - 6, Y + 1)], ORO); p.p([(X, Y - 2)], ORO); p.p([(X + 2, Y), (X - 1, Y)], ORO)
    k > 1 and s([(X + 7 + i, Y + j) for i in range(0, 5) for j in range(-(i // 2), i // 2 + 1) if X + 7 + i < W], '#fff1b5'); s([(X - 3 + 3 * (i % 2), Y - 4 - 2 * i - k % 2) for i in range(3) if k > 0 and Y - 4 - 2 * i > y0 - 10], '#ffffff'); return SU, dict(cejas='planas', boca='sonrisita') if k > 3 else dict(ojos='lado')
def n_smith(k, p, s):                                       # dos cristales de reloj se juntan, hacen de lente y prenden la yesca
    X, Y = CX + 13, y0 - 5; d = (3, 2, 1, 0, 0, 0)[k]
    for q in (-1, 1): p.p([(X + i, Y + q * (d + (1 if abs(i) < 3 else 0))) for i in range(-5, 6)], '#8fd0f0' if q > 0 else '#dff6ff')
    if k > 2: p.r(X - 5, Y, X + 5, Y, '#dff6ff'); [linea(SB, X + 4 * q, Y - 7, X + 4 * q, Y - 2, ORO, 2) for q in (-1, 0, 1)]; [linea(SB, X + 4 * q, Y + 2, X, Y + 10, '#fff1b5') for q in (-1, 0, 1)]
    p.r(X - 3, Y + 12, X + 3, Y + 13, '#a8683a'); p.p([(X - 4, Y + 13), (X + 4, Y + 13)], '#8a4b2a'); k == 4 and s([(X, Y + 11), (X + 1, Y + 9), (X, Y + 7)], '#dfe5f3'); k == 5 and (p.p([(X - 1, Y + 11), (X, Y + 11), (X + 1, Y + 11), (X, Y + 10), (X, Y + 9)], NA), p.p([(X, Y + 11)], ORO)); return SU, dict(ojos='feliz') if k == 5 else dict(ojos='lado', cejas='una')
def n_lidenbrock(k, p, s):                                  # el cronómetro en la mano: la voz va por la galería, da en la roca y vuelve
    X, Y = CX + 9, y0 + 1; disco(p, X, Y, 3, ORO); disco(p, X, Y, 2, '#ffffff'); p.p([(X, Y - 4)], ORO); a = -math.pi / 2 + 2 * math.pi * k / 6; linea(p, X, Y, X + 2 * math.cos(a), Y + 2 * math.sin(a), RJ)
    [p.p([(CX + 19 + (j * 5) % 3 // 2 + i, y0 - 14 + j) for i in range(3)], ('#8a6a78', '#6a4f60', '#a98a92')[j % 3]) for j in range(24)]; x = (7, 10, 13, 13, 10, 7)[k]; q = 1 if k < 3 else -1; s([(CX + x + q * (1 if abs(j) < 2 else 0), y0 - 9 + j) for j in range(-2, 3)], AZ if q > 0 else NA); s([(CX + x - 3 * q + q * (1 if abs(j) < 1 else 0), y0 - 9 + j) for j in range(-1, 2)], AZ if q > 0 else NA); return SU, dict(brillo=k + 1, boca='o' if k < 2 else 'linea' if k < 5 else 'risa', cejas='altas')
def n_maston(k, p, s):                                   # el cañón enterrado, el disparo y la bala camino de la Luna
    X, Y = CX + 11, y0 + 5; x, y = CX + 17, y0 - 14; disco(p, x, y, 3, '#fff1b5'); p.p([(x - 1, y - 1), (x + 1, y + 1), (x + 1, y)], '#d9b96a'); p.r(X - 4, Y, X + 4, Y + 4, '#5a6484'); p.r(X - 3, Y, X + 3, Y, '#aeb8d6'); p.r(X - 1, Y, X + 1, Y + 1, K)
    a, b = ((X, Y - 1), (X, Y - 5), (X + 1, Y - 9), (X + 2, Y - 13), (X + 4, Y - 16), None)[k] or (None, None)
    if a: p.r(a - 1, b - 1, a + 1, b + 2, '#dfe5f3'); p.p([(a, b - 2)], '#ffffff'); p.r(a - 1, b + 1, a + 1, b + 1, RJ)
    k == 1 and s([(X + i, Y - 1 - j) for i in range(-3, 4) for j in range(3) if abs(i) + j < 4], ORO); k in (1, 2, 3) and s([(X + i, Y - 3 - (i * i) % 3) for i in (-4, -2, 2, 4)], '#c8cde0'); k == 5 and s([(x + round(5 * math.cos(t)), y + round(5 * math.sin(t))) for t in (0, 1.05, 2.1, 3.14, 4.2, 5.2)], '#ffffff'); return (('cadera', 'alto') if k < 2 else ('abajo', 'alza')), dict(boca='sonrisa', ojos='arriba') if k > 1 else dict(ojos='lado')
def n_fausto(k, p, s):                                     # mueve el candil, y su sombra hace lo que le da la gana
    X, Y = CX + 8, y0 + 1; p.r(X - 1, Y, X + 1, Y + 1, ORO); p.p([(X + 2, Y)], ORO); s([(X, Y - 2), (X, Y - 1), (X, Y - 3 - k % 2)], NA); s([(X, Y - 2)], '#ffffff'); x, y = CX + 15, y0; C = '#2a2350'; q = [(0, 0), (1, 0), (1, -1), (2, -2), (1, -1), (0, 0)][k]
    x += q[0]; y += q[1]; disco(SB, x, y - 5, 3, C); s([(x - 3, y - 8), (x + 3, y - 8), (x + 4, y - 7), (x + 5, y - 6), (x + 5, y - 4)], C); SB.r(x - 2, y - 1, x + 2, y + 6, C); SB.r(x - 3, y + 5, x + 3, y + 6, C); SB.r(x - 2, y + 7, x - 1, B + 11, C); SB.r(x + 1, y + 7, x + 2, B + 11, C)
    A = ([(-3, 1), (-4, 2), (3, 1), (4, 2)], [(-3, 0), (-4, -1), (3, 1), (4, 2)], [(-3, 0), (-4, -1), (-5, -2), (3, 0), (4, -1), (5, -2)], [(-3, 0), (-4, -1), (-5, -3), (3, 0), (4, -1), (5, -3)], [(-3, 0), (-4, 0), (-5, 0), (3, 0), (4, 0), (5, 0)], [(-3, 1), (-4, 2), (3, 1), (4, 2)])[k]; s([(x + a, y + b) for a, b in A], C); s([(x - 1, y - 6), (x + 1, y - 6)] + ([(x - 1, y - 4), (x, y - 3), (x + 1, y - 4)] if k in (2, 3, 4) else []), '#8f7ae0'); return SU, dict(ojos='lado' if k < 4 else 'ladoi', boca='linea', cejas='una')
def n_emperatriz(k, p, s):                                  # el telescopio de los hombres-oso: enfoca, y donde había una estrella salen dos
    x, y = CX + 6, y0 - 1; [p.p([(x + i, y - (i + 1) // 2 + j) for j in ((0, 1) if i < 5 else (-1, 0, 1, 2))], '#c9743a' if i < 5 else '#e8b84a') for i in range(9)]; p.p([(x + 8, y - 4 + j) for j in range(4)], '#d8f6ff'); linea(p, x + 3, y + 1, x + 2, y + 9, '#8a4b2a'); linea(p, x + 5, y, x + 8, y + 9, '#8a4b2a')
    X, Y = CX + 17, y0 - 13; d = (0, 0, 1, 2, 3, 3)[k]; [chisp(p, X + q * d, Y + (q > 0) * d // 2, c, k % 2 or k > 3) for q, c in ((-1, '#fff1b5'), (1, AZ))][:2]; return SU, dict(ojos=('punto', 'cierra'), boca='sonrisa' if k > 3 else 'punto', cejas='una')
def n_lagado(k, p, s):                                      # del pepino tiene que salir un rayo de sol. A la quinta, casi
    X, Y = CX + 12, y0 + 2; p.r(X - 4, Y + 3, X + 4, Y + 7, '#dff6ff'); p.r(X - 3, Y + 4, X + 3, Y + 6, '#bfe6c8'); p.r(X - 1, Y + 1, X + 1, Y + 3, '#dff6ff'); [p.r(X - 3 + j, Y + 4 + (j + 1) // 3, X - 1 + j, Y + 5 + (j + 1) // 3, '#3f8a4a' if j % 2 else '#5fb85f') for j in range(5)]
    if k == 1: s([(X, Y - 1), (X + 1, Y - 3)], '#8d93ad')
    if k == 2: s([(X - 1, Y - 1), (X + 1, Y - 2), (X, Y - 4), (X + 2, Y - 5)], '#8d93ad')
    if k > 2: q = k - 2; disco(SB, X, Y - 3 - q, 1 + q // 2, ORO); s([(X + round((3 + q) * math.cos(t)), Y - 3 - q + round((3 + q) * math.sin(t))) for t in [i * math.pi / 4 for i in range(8)]], '#fff1b5' if k % 2 else ORO)
    return SU, dict(ojos='susto', boca='risa', cejas='altas') if k > 3 else dict(ojos='lado', boca='linea')
def n_micromegas(k, p, s):                                  # en la mano le cabe la Tierra, con la Luna dando vueltas
    X, Y = CX + 13, y0 - 3; disco(p, X, Y, 4, '#4f8cff'); T = [(-2, -2), (-1, -2), (-2, -1), (0, 0), (1, 0), (1, 1), (0, 1), (3, -1), (3, 0), (-3, 1), (2, 3), (-1, 3)]; p.p([(X + (a + k + 4) % 8 - 4, Y + b) for a, b in T if ((a + k + 4) % 8 - 4) ** 2 + b * b <= 16], '#5fcf7a'); p.p([(X - 2, Y - 3), (X - 1, Y - 3)], '#ffffff')
    a = 2 * math.pi * k / 6 - .5; x, y = X + round(6.6 * math.cos(a)), Y + round(3 * math.sin(a)); (p.r if math.sin(a) > -.2 or abs(math.cos(a)) > .7 else SB.r)(x, y, x + 1, y + 1, '#f3f0e0'); s([(CX + 6, y0 - 14), (CX + 18, y0 - 15), (CX + 12, y0 - 13)], '#ffffff' if k % 2 else AZ); return SU, dict(ojos='abajo' and 'lado', boca='o' if k in (1, 2) else 'sonrisita', cejas='altas')
def n_frankenstein(k, p, s):                                # la pila de Volta, la chispa y las ancas de una rana
    X, Y = CX + 8, y0 + 8; [p.r(X - 2, Y - i, X + 2, Y - i, ('#c9743a', '#dfe5f3', '#5a6484')[i % 3]) for i in range(11)]; p.r(X - 3, Y + 1, X + 3, Y + 1, '#8a4b2a'); p.p([(X, Y - 11)], ORO); x, y = CX + 16, y0 + 7; j = (0, 0, 2, 4, 3, 0)[k]; on = k in (1, 2, 3, 4)
    p.r(x - 3, Y + 1, x + 3, Y + 1, '#8a4b2a'); p.r(x - 2, y - 2 - j, x + 2, y - j, VE); p.p([(x - 2, y - 3 - j), (x + 2, y - 3 - j)], VE); p.p([(x - 2, y - 3 - j), (x + 2, y - 3 - j)], '#ffffff' if on else '#3f8a4a'); p.p([(x - 3, y + (1 if j else 0) - j), (x + 3, y + (1 if j else 0) - j)], '#3f8a4a'); j and p.p([(x - 3, y + 2 - j), (x + 3, y + 2 - j)], '#3f8a4a')
    if on: Z = [(X + 1, Y - 12), (X + 2, Y - 14 + k % 2), (X + 4, Y - 13), (X + 5, Y - 15 + k % 2), (X + 7, Y - 13), (x, Y - 11), (x + k % 2, Y - 9), (x, y - 5 - j)]; [linea(SB, *Z[i], *Z[i + 1], AZ) for i in range(7)]; s([Z[1], Z[3], Z[5]], '#ffffff')
    return SU, dict(ojos='susto', boca='abierta', cejas='altas') if k in (2, 3, 4) else dict(ojos='lado', boca='linea')
def n_griffin(k, p, s):                                     # la gata del experimento: se va borrando hasta que solo quedan los ojos
    X, Y = CX + 12, y0 + 4; G = [(-3, -5), (3, -5), (-3, -4), (-2, -4), (2, -4), (3, -4)] + [(i, j) for j in range(-3, 0) for i in range(-3, 4)] + [(i, j) for j in range(0, 6) for i in range(-2 - (j > 1), 3 + (j > 1))] + [(4, 5), (5, 5), (6, 4), (6, 3), (6, 2)]
    if k < 2: (p.p if k == 0 else s)([(X + a, Y + b) for a, b in G], '#f8f7f5' if k == 0 else '#b9c6ee')
    elif k < 4: s([(X + a, Y + b) for a, b in G if (a + b * 3 + 40) % (2 if k == 2 else 4) == 0], '#8fa4e0' if k == 2 else '#7388cc')
    (p.p if k == 0 else s)([(X - 1, Y - 2), (X + 1, Y - 2)] if k != 4 else [(X - 2, Y - 2), (X - 1, Y - 2), (X + 1, Y - 2), (X + 2, Y - 2)], '#3f8a4a' if k < 2 else VE); k < 2 and (p.p if k == 0 else s)([(X, Y - 1)], '#ff8fb8'); return SU, dict(brillo=k + 1)
def n_jekyll(k, p, s):                                      # la copa cambia de color, como en la novela: roja, morada y verde. Y cambia algo más
    X, Y = CX + 12, y0 - 3; [p.r(X - w, Y + j, X + w, Y + j, '#dff6ff') for j, w in enumerate((4, 4, 4, 4, 3, 2, 0, 0, 0, 2))]; h = (1, 1, 1, 1, 3, 4)[k]; C = ('#d8404f', '#c03a6a', '#8a3fb8', '#7a4fd0', '#4fd07a', '#4fd07a')[k]; [p.r(X - w + 1, Y + j, X + w - 1, Y + j, C) for j, w in enumerate((4, 4, 4, 4, 3, 2)) if j >= h]; h < 4 and p.p([(X - 2, Y + h), (X, Y + h)], '#ffffff')
    s([(X - 2 + (i * 3 + k) % 5, Y - 2 - (i * 2 + k) % 5) for i in range(4)], C); k == 5 and s([(CX - 9, 6), (CX - 10, 9), (CX + 10, 6), (CX + 9, 3), (CX - 7, 3)], VE)
    return SU, dict(ojos='susto', cejas='enfado', boca='dientes') if k == 5 else dict(ojos='mareo', cejas='pena', boca='onda') if k == 4 else dict(ojos='lado', boca='punto')
def n_rappaccini(k, p, s):                                  # la planta morada del jardín, que solo le hace caso a ella
    X, Y = CX + 12, y0 + 8; p.r(X - 3, Y, X + 3, Y + 1, '#c9743a'); p.r(X - 2, Y - 1, X + 2, Y - 1, '#ffb27a'); t = (4, 7, 9, 11, 11, 11)[k]; linea(p, X, Y - 2, X, Y - 1 - t, '#3f8a4a'); [p.p([(X + q * 1, Y - 3 - j), (X + q * 2, Y - 4 - j), (X + q * 3, Y - 4 - j)], VE) for j, q in ((0, 1), (2, -1), (5, 1), (6, -1)) if j + 4 < t]
    x, y = X, Y - 2 - t; r_ = (1, 1, 2, 3, 3, 3)[k]; [p.p([(x + i, y + j)], '#c46bff' if (i + j) % 2 else '#8a3fd0') for i in range(-r_, r_ + 1) for j in range(-r_, r_ + 1) if abs(i) + abs(j) <= r_ + (k > 3)]; p.p([(x, y)], ORO); k > 2 and s([(x - 6 + (i * 5 + k) % 13, y - 5 + (i * 7 + k * 2) % 10) for i in range(4)], '#e8c2ff'); return SU, dict(ojos='feliz', boca='sonrisa') if k > 3 else dict(ojos='lado')
def n_cavor(k, p, s):                                       # la esfera cierra las persianas, deja de pesar y sube hacia la Luna
    X, Y = CX + 12, y0 + 4 - (0, 0, 2, 6, 10, 13)[k]; x, y = CX + 18, y0 - 15; k < 5 and (disco(p, x, y, 2, '#fff1b5'), p.p([(x, y)], '#d9b96a')); disco(p, X, Y, 4, '#aeb8d6'); disco(p, X, Y, 3, '#5f7cf0'); [p.r(X - w, Y + j, X + w, Y + j, '#dfe5f3') for j, w in ((-3, 2), (-1, 3), (1, 3), (3, 2))[:min(4, k + 1)]]; p.p([(X - 2, Y - 2)], '#ffffff')
    if 1 < k: s([(X + i, Y + 6 + (i * i + k) % 3) for i in (-3, -1, 1, 3)], AZ)
    k == 5 and s([(X + q * (6 + d), Y + j) for q in (-1, 1) for d in (0, 2) for j in (-1, 0, 1)], VE); return ('cadera', 'sujeta') if k < 2 else ('abajo', 'alza'), dict(boca='risa', ojos='arriba', cejas='altas') if k > 1 else dict(boca='punto')
def n_viajero(k, p, s):                                     # la maqueta: palanca, y en un momento ya no está
    X, Y = CX + 12, y0 + 5; T_ = (p, p, p, SB, SB, SB)[k]; c1, c2, c3 = ((ORO, '#dff6ff', '#c9743a'), (ORO, '#dff6ff', '#c9743a'), (ORO, '#dff6ff', '#c9743a'), ('#d8b86a', '#a8c4e8', '#8f7a9a'), ('#7a80b8', '#8fa4e0', '#5f6cb0'), ('#5f6cb0', '#5f6cb0', '#4f5ca0'))[k]; q = lambda L, c: T_.p([(a, b) for a, b in L if k < 4 or (a * 3 + b * 5 + k) % (3 if k == 4 else 7) == 0], c)
    q([(X + i, Y + 3) for i in range(-6, 7)] + [(X - 7, Y + 2), (X + 7, Y + 2)], c1); q([(X + i, Y) for i in range(-3, 3)] + [(X - 3, Y + j) for j in (-3, -2, -1, 1, 2)] + [(X + 3, Y + 1), (X + 3, Y + 2)], c3); q([(X + 4, Y - j) for j in range(5)] + [(X + 5, Y - 4)], c2)
    a = k * 1.05; q([(X - 5 + round(4 * math.cos(t + a) * .6), Y - 3 + round(4 * math.sin(t + a))) for t in [i * math.pi / 6 for i in range(12)]], c1); q([(X - 5, Y - 3)], c2); k in (2, 3, 4) and s([(X - 9 + (i * 5 + k * 3) % 19, Y - 7 + (i * 7) % 11) for i in range(6)], AZ); k > 0 and s([(CX + 6 + 3 * k, y0 - 13 + abs(3 - k))], ORO); return SU, dict(ojos='susto', boca='o', cejas='altas') if k > 3 else dict(ojos='lado', boca='sonrisita')
def n_moriarty(k, p, s):                                    # una red con mil hilos, y él en el centro
    X, Y = CX + 13, y0 - 2; [linea(SB, X, Y, X + 8 * math.cos(t), Y + 9 * math.sin(t), '#aab4dc') for t in [i * math.pi / 4 + .2 for i in range(8)][:min(8, 3 + 2 * k)]]
    for R in range(1, min(k, 4) + 1): Q = [(X + 2 * R * math.cos(t), Y + 2.2 * R * math.sin(t)) for t in [i * math.pi / 4 + .2 for i in range(9)]]; [linea(SB, *Q[i], *Q[i + 1], '#dfe5f3') for i in range(8)]
    x, y = X + (0, 1, -1, 2, 1, 0)[k], Y + (0, 0, 1, 1, 0, 0)[k]; p.r(x - 1, y - 1, x, y, '#2a2038'); p.p([(x - 1, y - 1)], RJ); s([(x - 3, y - 2), (x + 2, y - 2), (x - 3, y + 1), (x + 2, y + 1)], '#2a2038'); k == 5 and s([(X + 6, Y - 6), (X - 6, Y + 6), (X + 7, Y + 5)], RJ); return SU, dict(ojos='lado', cejas='una', boca='sonrisita') if k > 3 else dict(ojos='medio')
def n_sara(k, p, s):                                        # el espejo recoge el sol y lo manda todo al mismo punto
    X, Y = CX + 9, y0 + 3; [p.p([(X + round(j * j / 7), Y + j), (X + round(j * j / 7) - 1, Y + j)], '#dfe5f3' if (j + k) % 3 else '#ffffff') for j in range(-6, 7)]; p.r(X - 1, Y + 1, X, Y + 6, '#8a4b2a'); f = (X + 6, Y - 1); n = (1, 2, 4, 5, 6, 6)[k]
    for j in ((-5, 5, -3, 3, -1, 1)[:n]): x = X + round(j * j / 7) + 1; linea(SB, CX + 20, Y + j, x, Y + j, ORO, 2); k > 0 and linea(SB, x, Y + j, *f, '#fff1b5')
    chisp(p, *f, '#ffffff' if k > 3 else ORO, k > 1); k > 3 and s([(f[0] + a, f[1] + b) for a, b in ((2, -2), (-2, -2), (2, 2), (0, -3), (3, 0))], ORO); return SU, dict(ojos='feliz', boca='risa') if k > 3 else dict(ojos='lado')
NUM = {f[2:]: g for f, g in list(globals().items()) if f.startswith('n_')}
def num(n, k):
    global SB
    p = F(); SB = F(); s_ = SB.p; q, r = p.p, p.r; b = ('abajo', 'sujeta'); e = {}
    if n == 'newton':
        x, y, sq = ((CX, 2, 0), (CX, 4, 0), (CX, 6, 1), (CX + 5, 3, 0), (CX + 8, 9, 0), (CX + 7, B + 2, 0))[k]
        if sq: r(x - 2, y - 1, x + 2, y, RJ)
        else: r(x - 1, y - 1, x + 1, y + 1, RJ); r(x - 2, y, x + 2, y, RJ) if False else None; q([(x - 1, y - 1)], '#ff9d8f'); q([(x, y - 2)], '#6b4a2a'); q([(x + 1, y - 2)], VE)
        b = (('abajo', 'abajo'), ('abajo', 'abajo'), ('lado', 'lado'), ('lado', 'lado'), ('abajo', 'sujeta'), ('abajo', 'sujeta'))[k]; e = ({}, {}, dict(ojos='cierra', boca='o', cejas='enfado'), dict(ojos='susto', boca='o', cejas='altas'), dict(ojos='punto', boca='o', cejas='altas'), dict(ojos='punto', boca='sonrisa', cejas='altas'))[k]
    elif n == 'einstein':
        [chisp(p, x, y, ORO, g) for x, y, g in (((31, 9, 1), (9, 14, 0)), ((32, 11, 0), (8, 11, 1)), ((30, 7, 0), (10, 8, 0)), ((31, 13, 1), (9, 6, 1)), ((33, 8, 0), (8, 13, 0)), ((30, 5, 1), (10, 10, 1)))[k]]; b = ('lado', 'lado') if k in (0, 5) else ('cadera', 'alto'); e = {} if k in (0, 5) else dict(ojos=('punto', 'cierra') if k in (2, 3) else 'susto', boca='lengua', cejas='altas')
    elif n == 'curie':
        x, y = CX + 8, y0 + 2; r(x - 1, y - 6, x, y - 4, '#dff6ff'); r(x - 2, y - 3, x + 1, y - 3, VE); r(x - 3, y - 2, x + 2, y, VE); q([(x - 2, y - 2)], '#d8ffd9'); q([(x - 1, y - 7), (x, y - 7)], '#e2a35b'); z = [[(x + 1, y - 9)], [(x - 1, y - 10), (x + 3, y - 6)], [(x, y - 11), (x + 2, y - 8)], [(x + 1, y - 12), (x - 3, y - 7)], [(x - 2, y - 9), (x + 3, y - 5)], [(x - 1, y - 11)]][k]; s_(z, VE)
        b = ('cadera', 'sujeta'); e = dict(cejas='altas', boca='sonrisita') if k in (2, 3, 4) else {}
    elif n == 'galileo':
        d = (0, 0, 1, 1, 0, 0)[k]; q([(CX + 4 + i, B - 3 - (i + d) // 2) for i in range(9)] + [(CX + 4 + i, B - 4 - (i + d) // 2) for i in range(9)], '#b86f35'); q([(CX + 11 + i, B - 3 - (11 - 4 + i + d) // 2 + j) for i in range(2) for j in (-2, -1, 0, 1)], ORO); a = (CX + 14, 3), (CX + 9, 5), (CX + 17, 8); [chisp(p, x, y, ORO if i else '#ffffff', (k // 2 + i) % 3 == 0) for i, (x, y) in enumerate(a)]
        b = ('abajo', 'alto'); e = dict(ojos=('cierra', 'punto'), boca='o' if k in (2, 3) else 'linea', cejas='una')
    elif n == 'noether':
        x, y = CX + 9, y0 - 4; f = k % 3
        if f == 0: r(x - 2, y - 2, x + 2, y + 2, '#ff8fb8')
        elif f == 1: q([(x + i, y + j) for i in range(-3, 4) for j in range(-3, 4) if abs(i * 2 + j) <= 6 and abs(j * 2 - i) <= 6], '#ff8fb8')
        else: q([(x + i, y + j) for i in range(-3, 4) for j in range(-3, 4) if abs(i) + abs(j) <= 3], '#ff8fb8')
        a = [(-2, -2), (0, -3), (2, -2), (2, 2), (0, 3), (-2, 2)][k]; q([(x + a[0], y + a[1])], '#ffffff'); q([(x, y)], K); b = ('cadera', 'sujeta'); e = dict(brillo=k + 1, boca='risa' if k in (3, 4) else 'sonrisa')
    elif n == 'tesla':
        L = [[(8, 1), (9, 0), (9, -1), (10, -2), (9, -3), (10, -4), (10, -5), (11, -6)], [(8, 1), (8, 0), (9, -1), (8, -2), (9, -3), (10, -3), (9, -5), (9, -4)], [(8, 1), (9, 1), (10, 0), (10, -1), (9, -2), (10, -3), (11, -4), (11, -5)]][k % 3]; R = [[(8, 1), (9, 1), (9, 0), (10, -1), (11, -2), (10, -3), (10, -4)], [(8, 1), (9, 0), (10, 0), (10, -1), (9, -2), (9, -3), (10, -4), (10, -5), (9, -6)], [(8, 1), (8, 0), (9, -1), (9, -2), (10, -3), (11, -3), (10, -4), (11, -5)]][(k + 1) % 3]
        for S, V in ((-1, L), (1, R)): q([(CX + S * x, y0 + y) for x, y in V], AZ); q([(CX + S * V[i][0], y0 + V[i][1]) for i in (0, 3, 6)], '#ffffff')
        b = ('lado', 'lado'); e = dict(ojos='punto', cejas='enfado' if k % 2 else 'altas', boca='media' if k < 3 else 'risa')
    elif n == 'maxwell':
        x, y = CX + 9, y0 - 3; [q([(x + i, y + j)], [RJ, VE, '#5b8cff'][int(((math.atan2(j, i) + math.pi) / (2 * math.pi) * 3 + k * .5) % 3)]) for i in range(-3, 4) for j in range(-3, 4) if i * i + j * j <= 11]; q([(x, y)], '#ffffff'); r(x, y + 4, x, y + 5, '#b86f35'); b = ('abajo', 'sujeta'); e = dict(ojos='feliz' if k in (3, 4, 5) else 'punto', boca='punto')
    elif n == 'faraday':
        d = (0, 1, 2, 3, 2, 1)[k]; s = k in (2, 3, 4); x = CX + 6 + d; r(x, y0 + 1, x + 2, y0 + 3, RJ); r(x + 3, y0 + 1, x + 4, y0 + 3, '#dfe5f3'); X, Y = CX + 13, y0 - 7; q([(X + i, Y + j) for i in range(-2, 3) for j in range(-2, 3) if abs(i) + abs(j) < 4], ORO if s else '#b9c2dc'); r(X - 1, Y + 3, X + 1, Y + 4, '#7f89ab'); q([(X - 1, Y - 1)], '#ffffff'); s and s_([(X, Y - 4), (X, Y - 5), (X - 4, Y), (X - 5, Y), (X + 4, Y), (X + 5, Y), (X - 4, Y - 4), (X + 4, Y - 4)], ORO); b = ('abajo', 'abajo' if d < 0 else 'cadera'); e = dict(boca='risa', ojos='susto', cejas='altas') if s else dict(boca='o', ojos='punto')
    elif n == 'schrodinger':
        v = k < 3; h = (0, 1, 2, 2, 1, 0)[k]; X = CX + 11; c = NA if v else '#c3cdf5'; q([(X - 2, y0 + 3 - h), (X + 2, y0 + 3 - h)], c); r(X - 2, y0 + 4 - h, X + 2, y0 + 7, c); h and q([(X - 1, y0 + 5 - h), (X + 1, y0 + 5 - h)], OJ if v else RJ); h > 1 and q([(X, y0 + 6 - h)], '#ff8a94'); r(X - 4, y0 + 6, X + 4, y0 + 6, '#d79a5b'); r(X - 3, y0 + 7, X + 3, y0 + 10, '#b87a41'); q([(X, y0 + 8)], '#8a5528'); b = ('abajo', 'lado'); e = dict(boca='media' if v else 'o', cejas='una' if v else 'altas')
    elif n == 'dirac':
        x, y = CX + 11, y0 - 4; a = min(k, 4); [q([(x - 4 + abs(j), y + j), (x - 3 + abs(j), y + j)], AZ) for j in range(-3, 4)]; [q([(x + 6 - abs(j), y + j), (x + 5 - abs(j), y + j)], AZ) for j in range(-3, 4)]; a and r(x + 1, y + 4 - 2 * a, x + 1, y + 3, ORO); b = ('abajo', 'sujeta'); e = dict(cejas='una') if k > 3 else {}
    elif n == 'heisenberg':
        P = [(9, -8), (13, -3), (9, -1), (14, -9), (11, -5), (7, -4)]; [s_([(CX + x, y0 + y)], LI) for x, y in P]; x, y = P[k]; r(CX + x - 1, y0 + y - 1, CX + x + 1, y0 + y + 1, '#28b9cf'); q([(CX + x - 1, y0 + y - 1)], '#ffffff'); b = ('abajo', 'lado'); e = dict(ojos='lado', boca='o' if k % 2 else 'sonrisa', cejas='altas')
    elif n == 'pauli':
        f = (0, 0, 1, 3, 3, 1)[k]
        for x, c, s in ((CX + 8, RJ, 1), (CX + 13, '#5b8cff', -1)):
            y = y0 - 4; t = s * (2 - f) if f != 1 else 0
            if t > 0: r(x, y - 3, x, y + 3, c); q([(x - 1, y - 2), (x + 1, y - 2), (x - 2, y - 1), (x + 2, y - 1)], c)
            elif t < 0: r(x, y - 3, x, y + 3, c); q([(x - 1, y + 2), (x + 1, y + 2), (x - 2, y + 1), (x + 2, y + 1)], c)
            else: r(x - 1, y - 1, x + 1, y + 1, c)
        b = ('cadera', 'sujeta'); e = dict(boca='sonrisita') if k in (3, 4) else {}
    elif n == 'euler':
        x, y = CX + 11, y0 - 4; q([(x + i, y + j) for i in range(-4, 5) for j in range(-4, 5) if 12 <= i * i + j * j <= 18], AZ); a = -2 * math.pi * k / 6; [q([(round(x + t * math.cos(a)), round(y + t * math.sin(a)))], ORO) for t in (0, 1, 2, 3)]; X, Y = round(x + 4 * math.cos(a)), round(y + 4 * math.sin(a)); q([(X, Y)], RJ); b = ('abajo', 'sujeta'); e = dict(boca='risa' if k in (2, 3) else 'sonrisa')
    elif n == 'gauss':
        h = [1, 2, 4, 7, 8, 7, 4, 2, 1]; m = min(k + 1, 5); [r(CX + 7 + i, y0 + 2 - h[i], CX + 7 + i, y0 + 2, '#5b8cff' if i % 2 else AZ) for i in range(9) if abs(i - 4) < m]; b = ('abajo', 'sujeta'); e = dict(boca='sonrisita', cejas='altas') if k > 3 else {}
    elif n == 'lagrange':
        a = .56 * math.cos(2 * math.pi * k / 6); X, Y = CX + 12, y0 - 3; [q([(round(X + t * math.sin(a)), round(Y + t * math.cos(a)))], '#dfe5f3') for t in range(0, 9)]; x, y = round(X + 9.6 * math.sin(a)), round(Y + 9.6 * math.cos(a)); q([(x + i, y + j) for i in range(-2, 3) for j in range(-2, 3) if abs(i) + abs(j) < 4], ORO); q([(x - 1, y - 1)], '#fff1b5'); q([(CX + 8, y0 - 3), (CX + 9, y0 - 3), (CX + 10, y0 - 3), (CX + 11, y0 - 3)], '#b86f35'); b = ('abajo', 'alto'); e = dict(ojos='lado', boca='sonrisita')
    elif n in ('laplace', 'kepler'):
        x, y = CX + 11, y0 - 5; a = 2 * math.pi * k / 6; f = 2 if n == 'kepler' else 0; X, Y = round(x + 6 * math.cos(a)), round(y + 3.4 * math.sin(a)); q([(x + f + i, y + j) for i in range(-2, 3) for j in range(-2, 3) if abs(i) + abs(j) < (4 if n == 'laplace' else 3)], ORO); q([(x + f - 1, y - 1)], '#fff1b5'); r(X, Y, X + 1, Y + 1, AZ if n == 'laplace' else VE)
        if n == 'laplace': q([(round(x + 4 * math.cos(-a * 1 + 2.4)), round(y + 4.4 * math.sin(-a + 2.4)))], RJ)
        b = ('cadera' if n == 'laplace' else 'abajo', 'sujeta'); e = dict(boca='media') if n == 'laplace' else dict(boca='sonrisa' if k in (2, 3, 4) else 'linea')
    elif n == 'bernoulli':
        d = (0, -1, -2, -2, -1, 0)[k]; x, y = CX + 11, y0 - 5 + d; q([(x + i, y + j) for i in range(-2, 3) for j in range(-2, 3) if abs(i) + abs(j) < 4], NA); q([(x - 1, y - 1)], '#ffe0b8'); [s_([(CX + 7 + i, B - 1 - i // 2 + s)], '#d8f6ff') for i in range(0, 5) for s in (0, 2) if (i + k) % 3]; b = ('cadera', 'cadera'); e = dict(ojos='lado', boca='o', col=1, cejas='altas')
    elif n == 'hamilton':
        X, Y = CX + 7, y0 - 11; r(X, Y, X + 9, Y + 8, '#d9b27a'); r(X, Y, X + 9, Y, '#f3d8a8'); z = [(1, 2), (1, 4), (1, 5), (1, 6), (3, 2), (3, 4), (3, 5), (3, 6), (2, 7), (5, 2), (5, 3), (5, 4), (5, 5), (5, 6), (6, 4), (7, 3), (7, 5), (7, 6)]; q([(X + a + 1, Y + c - 0) for a, c in z[:(3, 6, 9, 12, 15, 18)[k]]], '#5e3b1c'); b = ('abajo', 'alto'); e = dict(ojos='punto' if k < 4 else 'feliz', boca='sonrisa' if k < 4 else 'risa')
    elif n == 'hilbert':
        X, Y = CX + 7, y0 - 9; r(X, Y, X + 7, Y + 19, '#c7566a'); r(X - 1, Y - 1, X + 8, Y - 1, '#8a2f45'); [r(X + 1 + 3 * i, Y + 1 + 3 * j, X + 1 + 3 * i + (1 if i < 2 else 0), Y + 2 + 3 * j, ORO if (j * 3 + i + k) % 6 else '#5a2536') for i in range(3) for j in range(5)]; r(X + 3, Y + 16, X + 4, Y + 19, '#5a2536'); b = ('abajo', 'lado'); e = dict(brillo=k + 1, boca='sonrisita')
    elif n == 'lorentz':
        w = (4, 3, 2, 1, 2, 3)[k]; x, y = CX + 11, y0 - 4; [q([(x + i, y + j)], '#ffffff') for i in range(-w, w + 1) for j in range(-4, 5) if (i / (w + .4)) ** 2 + (j / 4.4) ** 2 <= 1]; [q([(x + i, y + j)], ORO) for i in range(-w, w + 1) for j in range(-4, 5) if (i / (w + .4)) ** 2 + (j / 4.4) ** 2 <= 1 and ((abs(i) + 1) / (w + .4)) ** 2 + (j / 4.4) ** 2 > 1 or (abs(j) == 4 and abs(i) <= w // 2)]; r(x, y - 2, x, y, OJ); w > 1 and q([(x + 1, y)], OJ); b = ('abajo', 'sujeta'); e = dict(ojos='susto' if k == 3 else 'feliz', boca='o' if k == 3 else 'punto')
    elif n == 'boltzmann':
        X, Y = CX + 8, y0 - 9; r(X, Y, X + 9, Y + 9, '#dfe5f3'); r(X + 1, Y + 1, X + 8, Y + 8, '#26335e'); T = [[(0, 0), (2, 1), (4, 3), (6, 4), (4, 6), (2, 3)], [(6, 0), (5, 2), (3, 5), (1, 6), (0, 4), (3, 1)], [(0, 6), (1, 4), (0, 2), (2, 0), (4, 1), (2, 5)], [(5, 6), (6, 5), (6, 1), (4, 0), (6, 3), (6, 6)]]
        for t, c in zip(T, (RJ, AZ, ORO, VE)): r(X + 1 + t[k][0], Y + 1 + t[k][1], X + 2 + t[k][0], Y + 2 + t[k][1], c)
        b = ('abajo', 'sujeta'); e = dict(brillo=k + 1, cejas='altas' if k % 2 else 'pena')
    elif n == 'kovalevskaya':
        t = (-1, 0, 1, 1, 0, -1)[k]; X, Y = CX + 9, y0 - 6; r(X + t, Y, X + t, Y + 2, '#dfe5f3'); r(X - 3, Y + 3 + (t < 0) * 0, X + 3, Y + 4, '#28b9cf'); r(X - 2, Y + 5, X + 2, Y + 5, '#28b9cf'); r(X - 1, Y + 6, X + 1, Y + 6, '#1b8fa8'); q([(X, Y + 7)], '#dfe5f3'); q([(X - 3 + k, Y + 3), (X - 2 + k, Y + 3)], ORO); q([(X - 3 + k, Y + 4)], ORO); b = ('cadera', 'sujeta'); e = dict(boca='sonrisa' if k in (2, 3) else 'sonrisita', cejas='altas' if k in (2, 3) else None)
    elif n == 'chatelet':
        y = (y0 - 7, y0 - 4, y0 + 1, y0 + 6, y0 + 6, y0 + 6)[k]; X = CX + 11; q([(X + i, y + j) for i in range(-2, 3) for j in range(-2, 3) if abs(i) + abs(j) < 4], '#a565e0'); q([(X - 1, y - 1)], '#e6c9ff'); r(X - 5, y0 + 8, X + 5, y0 + 10, '#d79a5b'); r(X - 5, y0 + 8, X + 5, y0 + 8, '#f0bd80'); k == 3 and s_([(X - 4, y0 + 5), (X + 4, y0 + 5), (X - 5, y0 + 3), (X + 5, y0 + 3)], '#f0bd80'); b = ('cadera', 'alto' if k < 2 else 'lado'); e = dict(ojos='pestana' if k < 3 else ('pestana', 'cierra'), boca=('labios', 'labios', 'o', 'sonrisa', 'sonrisa', 'labios')[k])
    elif n in NUM: b, e = NUM[n](k, p, s_)
    return p, b, {x: v for x, v in e.items() if v}, SB
C = dict
D = {
 'einstein': C(n='Albert Einstein', H='#f2f2f6', h='#cfd3e3', piel='claro', ojos='punto', cejas='pena', ceja='#a9aec6', bigote='poblado', Bi='#b4b8cc', boca=None, cuello='corbata', co='#6b4a2a', pant='#5b4a3e'),
 'newton': C(n='Isaac Newton', H='#c4c8da', h='#8f95b3', piel='palido', ojos='punto', cejas='enfado', ceja='#8f95b3', nariz='larga', boca='linea', cuello='chorrera', ropa='#c23a48', pant='#7a2436', medias=1),
 'curie': C(n='Marie Curie', H='#c49355', h='#94683a', piel='palido', ojos='pestana', boca='labios', labios='#cf3f55', cuello='broche', co='#2f3350', ropa='#2f3350', pant='#2f3350', falda=1),
 'galileo': C(n='Galileo Galilei', H='#9599ad', B='#d3d6e2', b='#aeb3c7', piel='medio', ojos='arriba', cejas='gordas', ceja='#9599ad', boca='linea', cuello='cuello', co='#6b4a2a', pant='#5b3a28'),
 'noether': C(n='Emmy Noether', H='#5c3b30', h='#402820', piel='rosado', gafas=(CI, '#6a3fa0'), boca='sonrisa', cuello='broche', co='#4f6fd0', ropa='#4f6fd0', pant='#2f4b9b', falda=1),
 'tesla': C(n='Nikola Tesla', H='#2c2a3d', h='#4b4862', ancha=7, piel='palido', ojos='punto', cejas='planas', bigote='fino', boca=None, co='#3f63c9', pant='#34415f'),
 'maxwell': C(n='James Clerk Maxwell', H='#54382b', B='#54382b', piel='rosado', ojos='punto', cejas=None, col=1, boca='punto', cuello='pajarita', co='#2a8a68'),
 'faraday': C(n='Michael Faraday', H='#80553a', h='#5d3b27', piel='claro', ojos='gordo', cejas=None, boca='abierta', cuello='pajarita', co='#3f63c9'),
 'schrodinger': C(n='Erwin Schrödinger', H='#6d5a50', piel='claro', gafas=(CI, MA), cejas='una', boca='media', cuello='pajarita', co=RJ),
 'dirac': C(n='Paul Dirac', H='#39333f', h='#575062', ancha=7, piel='claro', ojos='medio', cejas=None, bigote='fino', boca=None, co='#2a8a68'),
 'heisenberg': C(n='Werner Heisenberg', H='#f3cd62', h='#cf9f3a', piel='rosado', ojos='punto', pecas=1, boca='abierta', co='#28a0b9'),
 'pauli': C(n='Wolfgang Pauli', H='#2d2b3b', piel='medio', ojos='medio', sep=3, cejas=None, boca='triste', cuello='pajarita', co='#d58a2e'),
 'euler': C(n='Leonhard Euler', H='#9a6a45', T='#e4e9f6', t='#a9b4d6', piel='rosado', ojos=('cierra', 'gordo'), nariz=None, col=1, boca='sonrisa', cuello='chorrera', ropa='#3f63c9', pant='#2f4b9b', medias=1),
 'gauss': C(n='Carl Friedrich Gauss', H='#e6e8f0', T='#2f3552', t='#1f2440', piel='claro', ojos='raya', cejas=None, boca='triste', cuello='cuello', co='#2f3552'),
 'lagrange': C(n='Joseph-Louis Lagrange', H='#eef0f7', h='#b4bbd6', piel='palido', ojos='ladoi', cejas='pena', ceja='#a9aec6', boca='punto', cuello='chorrera', ropa='#2a8a68', pant='#1f6450', medias=1),
 'laplace': C(n='Pierre-Simon Laplace', H='#dcdfea', h='#aeb4cc', piel='rosado', ojos='punto', nariz='larga', cejas='una', ceja='#a9aec6', boca='media', cuello='chorrera', banda=1, co=RJ, medias=1, pant='#34415f'),
 'bernoulli': C(n='Daniel Bernoulli', H='#a47a58', h='#7a563b', piel='rosado', ojos='punto', cejas=None, col=1, boca='sonrisita', cuello='chorrera', ropa='#28a0b9', pant='#1b6f86', medias=1),
 'hamilton': C(n='William Rowan Hamilton', H='#8f8b9c', piel='rosado', ojos='feliz', nariz='bola', cejas='gordas', boca='abierta', cuello='pajarita', co='#8a4fc0'),
 'hilbert': C(n='David Hilbert', H='#b9bccb', B='#dfe1ea', T='#f4e0b0', t='#3c4a72', piel='claro', gafas=('#e8f7ff', '#b8893a'), boca='punto', co=RJ, pant='#6a6f8a'),
 'lorentz': C(n='Hendrik Lorentz', H='#a3a4b4', h='#7d7f95', B='#c9cbd8', piel='claro', ojos='feliz', cejas=None, boca='punto', cuello='pajarita', co='#2f3552'),
 'kepler': C(n='Johannes Kepler', H='#453230', piel='medio', ojos='lado', cejas='una', bigote='fino', boca=None, cuello='gorguera', ropa='#c23a48', pant='#7a2436'),
 'boltzmann': C(n='Ludwig Boltzmann', H='#7a4c33', h='#5a3522', B='#7a4c33', b='#5a3522', piel='rosado', gafas=('#f2fbff', '#a9b4d6'), cejas='pena', ceja='#5a3522', boca='punto', co='#2f3552'),
 'kovalevskaya': C(n='Sofia Kovalévskaya', H='#6f4636', h='#4e2f24', piel='claro', ojos='pestana', boca='sonrisita', labios='#cf3f55', cuello='broche', co='#8a4fc0', ropa='#8a4fc0', pant='#5e3390', falda=1),
 'chatelet': C(n='Émilie du Châtelet', H='#f1eff7', h='#c3c0d8', piel='palido', ojos='pestana', col=1, lunar=1, boca='labios', labios='#cf3f55', R='#f0668f', cuello='broche', co='#e0669b', ropa='#e0669b', pant='#c04f85', falda=1),
 'carnot': C(n='Sadi Carnot', H='#4a332c', h='#6b4a3f', piel='rosado', ojos='gordo', cejas=None, boca='sonrisita', bata='#34509f', cuello='alto', co=RJ, botones=ORO, pant='#e6e9f4', zapato='#2a2533'),
 'joule': C(n='James Prescott Joule', H='#a07850', h='#7f5c3a', B='#c29a6c', b='#9c764c', piel='rosado', ojos='punto', cejas='gordas', ceja='#7f5c3a', col=1, boca='sonrisa', cuello='pajarita', co='#7a2436', pant='#5b4a3e'),
 'clairaut': C(n='Alexis Clairaut', H='#f0e4d2', h='#c9b498', T='#2f2a4a', piel='rosado', ojos='arriba', cejas='altas', ceja='#b99c78', pecas=1, boca='media', cuello='chorrera', ropa='#5a63c8', pant='#3d4596', medias=1),
 'pascal': C(n='Blaise Pascal', H='#3d2b2a', h='#5e4540', piel='palido', ojos='medio', cejas='pena', nariz='gancho', bigote='fino', boca='punto', cuello='valona', ropa='#2f3352', pant='#2f3352', medias=1),
 'meitner': C(n='Lise Meitner', H='#38303c', h='#5c5062', piel='palido', ojos='pestana', cejas='pena', boca='labios', labios='#b8475c', cuello='valona', ropa='#3c5a7a', pant='#2e4560', falda=1),
 'fermi': C(n='Enrico Fermi', H='#2f2a33', piel='medio', ojos='punto', cejas='planas', boca='dientes', cuello='corbata', co='#c9743a', pant='#4b4f63'),
 'oppenheimer': C(n='Robert Oppenheimer', H='#3a302e', T='#9a7650', t='#4c382a', piel='palido', ojos='iris', iris='#4fa3ff', cejas='planas', boca='linea', bata='#8c93a8', solapas='#6d7489', ropa='#f8f7f5', co='#38456e', pant='#6d7489'),
 'feynman': C(n='Richard Feynman', H='#4b3a38', h='#6e5751', piel='claro', ojos='gordo', cejas='una', boca='dientes', cuello='cuello', co=PI['claro'], pant='#7a6a55'),
 'rubin': C(n='Vera Rubin', H='#eceaf0', h='#c3bfce', piel='claro', gafas=('#dff6ff', '#c2455f'), boca='sonrisa', cuello='broche', co='#2a8a8a', ropa='#2a8a8a', pant='#1f6466', falda=1),
 'rutherford': C(n='Ernest Rutherford', H='#b08a5a', h='#8a6840', piel='rosado', ojos='punto', cejas='enfado', ceja='#8a6840', col=1, bigote='poblado', Bi='#8a6840', boca=None, cuello='pajarita', co='#34415f', pant='#4b4f63'),
 'planck': C(n='Max Planck', H='#8d8a99', piel='claro', gafas=('#f2fbff', '#59607e'), bigote='poblado', Bi='#77748a', boca=None, cuello='pajarita', co='#2f3352', pant='#34415f'),
 'arquimedes': C(n='Arquímedes', H='#d6cfc2', h='#aaa08f', B='#e6e0d4', b='#b9af9d', R='#5fa85a', piel='medio', ojos='punto', cejas='altas', ceja='#aaa08f', boca='abierta', bata='#f6efdf', cuello='no', banda=1, co='#3f7fc9', pant=PI['medio'], zapato='#8a5528'),
 'born': C(n='Max Born', H='#98908c', h='#7a726f', piel='rosado', ojos='feliz', cejas='pena', ceja='#7a726f', boca='sonrisita', cuello='pajarita', co='#3f74d9', pant='#5a5f7a'),
 'bohr': C(n='Niels Bohr', H='#574a4c', h='#786767', piel='claro', ojos='medio', cejas='gordas', ceja='#453a3c', boca='labios', labios='#b8565c', cuello='corbata', co='#7a2436', pant='#4b4f63'),
 'higgs': C(n='Peter Higgs', H='#eef0f5', h='#c0c6d8', piel='rosado', gafas=('#dff3ff', '#3a3f55'), boca='sonrisita', bata='#93805e', solapas='#75643f', ropa='#dfe8fb', cuello='no', pant='#4b4f63'),
 'copernico': C(n='Nicolás Copérnico', H='#2d2734', h='#4d4457', piel='medio', ojos='lado', cejas='planas', nariz='larga', boca='linea', bata='#b8323f', solapas='#e9e2d2', ropa='#2a2533', cuello='no', pant='#2a2533'),
 'hawking': C(n='Stephen Hawking', H='#a5784f', h='#7f5a38', piel='rosado', gafas=('#e8f7ff', '#4a3a35'), boca='media', bata='#3f4a78', solapas='#2f3860', ropa='#dfe8fb', pant='#5a5f7a', silla=1),
 'clausius': C(n='Rudolf Clausius', H='#aeabb6', h='#8a8796', B='#d5d3dc', piel='rosado', ojos='punto', cejas='enfado', ceja='#8a8796', boca='triste', cuello='pajarita', co='#7a2436', pant='#34415f'),
 'kelvin': C(n='Lord Kelvin', H='#dbe6f2', h='#a9bcd4', B='#edf4fb', b='#b9cbe0', piel='palido', ojos='punto', cejas='planas', ceja='#a9bcd4', col=1, boca='punto', cuello='bufanda', co='#3f8fd9', pant='#34415f'),
 'gibbs': C(n='Josiah Willard Gibbs', H='#6f5a4a', h='#927a66', B='#8a725e', piel='claro', ojos='iris', iris='#3f8a8a', cejas='planas', bigote='puntas', boca='punto', cuello='corbata', co='#2a8a68', pant='#5b4a3e'),
 'coulomb': C(n='Charles-Augustin de Coulomb', H='#e4e0ee', h='#b3adc9', piel='rosado', ojos='ladoi', cejas='una', ceja='#a39cbd', nariz='punta', boca='sonrisita', cuello='chorrera', medalla=1, pant='#8a5a3a', medias=1),
 'poincare': C(n='Henri Poincaré', H='#6a5142', h='#8c705c', B='#7d6250', piel='claro', gafas=('#fff8dc', '#d9a23a'), cejas='pena', boca='punto', cuello='pajarita', co='#8a4fc0', pant='#4b4f63'),
 'wu': C(n='Chien-Shiung Wu', H='#25212e', h='#464056', piel='claro', ojos='pestana', cejas=None, boca='labios', labios='#d0384f', cuello='broche', co='#c8324a', ropa='#c8324a', pant='#93203a', falda=1),
 'payne': C(n='Cecilia Payne-Gaposchkin', H='#a57d4e', h='#7d5a34', piel='palido', ojos='arriba', pecas=1, boca='sonrisa', cuello='broche', co='#4a4fb0', ropa='#4a4fb0', pant='#34388a', falda=1),
 'leibniz': C(n='Gottfried Leibniz', H='#2b2533', h='#554a62', piel='rosado', ojos='punto', cejas='altas', ceja='#2b2533', nariz='larga', boca='sonrisita', cuello='chorrera', ropa='#b8862f', pant='#7a5a24', medias=1),
 'cauchy': C(n='Augustin-Louis Cauchy', H='#8b8794', h='#b9b5c2', piel='claro', ojos='ladoi', cejas='una', ceja='#6f6b79', nariz='larga', boca='linea', bata='#2f3352', solapas='#454b74', ropa='#f8f7f5', cuello='alto', co='#f8f7f5', pant='#5a5f7a'),
 'riemann': C(n='Bernhard Riemann', H='#45332e', h='#5f4840', B='#553f38', b='#3a2a26', piel='palido', gafas=('#dff6ff', '#7f89ab'), cejas='pena', ceja='#45332e', boca='labios', labios='#b8565c', cuello='pajarita', co='#2a8a68', pant='#34415f'),
 'cantor': C(n='Georg Cantor', H='#7d6a5e', h='#5f4f46', B='#9a8576', b='#7d6a5e', piel='rosado', ojos='iris', iris='#3f8cff', cejas='gordas', ceja='#7d6a5e', boca='punto', cuello='cuello', co='#5a3390', pant='#3d2f63'),
 'fourier': C(n='Joseph Fourier', H='#d9cfc2', h='#b0a392', piel='rosado', ojos='punto', cejas=None, col=1, nariz='punta', boca='sonrisita', cuello='bufanda', co='#e8703a', pant='#7a4a34', medias=1),
 'taylor': C(n='Brook Taylor', H='#b0592f', h='#d98350', piel='claro', ojos='medio', cejas='planas', ceja='#8a4222', boca='sonrisita', cuello='chorrera', ropa='#3f8fc4', pant='#2a6a96', medias=1),
 'agnesi': C(n='Maria Gaetana Agnesi', H='#4a3128', h='#6b493c', T='#f4f1ea', t='#cfc6d8', R='#b98cff', piel='claro', ojos='pestana', cejas=None, boca='labios', labios='#c2455f', cuello='broche', co='#7a4fb0', ropa='#7a4fb0', pant='#58368a', falda=1),
 'green': C(n='George Green', H='#b98a52', T='#efe6d2', t='#cbb994', piel='rosado', ojos='gordo', cejas='gordas', ceja='#b98a52', pecas=1, boca='sonrisa', cuello='pajarita', co='#4f9a4a', bata='#e9dcc3', solapas='#b89a68', ropa='#7fae6a', pant='#6b4a2a'),
 'stokes': C(n='George Gabriel Stokes', H='#dfe3ec', h='#b4bbcc', B='#f2f4f9', b='#c3cad9', piel='rosado', ojos='feliz', cejas='planas', ceja='#aab2c4', nariz='larga', boca='linea', bata='#3a4668', solapas='#56648f', ropa='#f8f7f5', cuello='pajarita', co='#1f8fa8', pant='#2f3856'),
 'euclides': C(n='Euclides', H='#4a332c', h='#6b4a3f', B='#5a3f35', b='#7a5a4a', T='#f0ead8', t='#c9bb98', piel='medio', ojos='arriba', cejas='gordas', ceja='#4a332c', boca='punto', bata='#e9dfc8', cuello='no', banda=1, co='#c9913a', pant=PI['medio'], zapato='#8a5528'),
 'hipatia': C(n='Hipatia de Alejandría', H='#3a2622', h='#5e4038', R=ORO, piel='medio', ojos='pestana', cejas=None, boca='labios', labios='#c2455f', bata='#f6efdf', cuello='no', banda=1, co='#8a4fc0', pant='#e4d8c0', falda=1),
 'grassmann': C(n='Hermann Grassmann', H='#b39f84', h='#8c7a62', B='#a08c72', piel='claro', gafas=('#e8f7ff', '#5a5f7a'), cejas='altas', ceja='#8c7a62', boca='sonrisita', cuello='corbata', co='#3f63c9', pant='#4b4f63'),
 'galois': C(n='Évariste Galois', H='#33211d', h='#5a3b32', piel='palido', ojos='gordo', cejas='una', ceja='#33211d', boca='media', bata='#34354f', solapas='#50527a', ropa='#f8f7f5', cuello='alto', co='#d8404f', pant='#5a5f7a'),
 'hooke': C(n='Robert Hooke', H='#9a7d62', h='#75593f', ancha=7, piel='palido', ojos='iris', iris='#93a0b8', cejas='pena', ceja='#75593f', nariz='punta', boca='triste', cuello='valona', ropa='#5e6a4a', pant='#454f36', medias=1),
 'germain': C(n='Sophie Germain', H='#8a5232', h='#b87a4a', R='#5fa8ff', piel='rosado', ojos='pestana', pecas=1, boca='sonrisa', cuello='broche', co='#3a8a72', ropa='#3a8a72', pant='#256352', falda=1),
 'avogadro': C(n='Amedeo Avogadro', H='#3b2f2c', h='#5c4a44', piel='medio', ojos='punto', cejas='gordas', ceja='#3b2f2c', nariz='gancho', boca='media', cuello='alto', co='#f8f7f5', bata='#5a3a3a', solapas='#7a5450', ropa='#2f9a8c', pant='#3f3a46'),
 'frankenstein': C(n='Victor Frankenstein', H='#4a2f28', h='#7a5244', piel='palido', ojos='medio', cejas='pena', ceja='#4a2f28', boca='triste', bata='#3f5a4e', solapas='#7fa892', ropa='#f8f7f5', cuello='chorrera', pant='#4a4038', zapato='#2a2420'),
 'griffin': C(n='Griffin', H='#d5ccb8', h='#bdb29c', T='#6a4a3a', t='#4a3226', R='#2f2430', piel='venda', gafas=('#3f63d8', '#1c2a66'), nariz='punta', vendado=1, cejas=None, boca=None, bata='#6f5a48', solapas='#a08a70', ropa='#f3efe4', cuello='bufanda', co='#4f8a9a', pant='#3f3a46', zapato='#2a2420'),
 'jekyll': C(n='Henry Jekyll', H='#3a3038', h='#8a8a98', piel='claro', ojos='punto', cejas='planas', ceja='#3a3038', boca='sonrisita', bata='#2f3448', solapas='#5a6284', ropa='#f8f7f5', cuello='pajarita', co='#4fae6a', botones='#5a6284', pant='#5f6478', zapato='#1f2030'),
 'rappaccini': C(n='Beatrice Rappaccini', H='#5a2432', h='#8a3f50', R='#c46bff', T='#ffcb45', piel='medio', ojos='pestana', cejas='altas', ceja='#5a2432', boca='labios', labios='#b8305a', bata='#2f8a5f', solapas='#8fe0a8', ropa='#2f8a5f', cuello='broche', co='#c46bff', pant='#256f4c', falda=1),
 'nemo': C(n='Capitán Nemo', H='#1f2233', h='#3a4060', B='#1f2233', b='#3a4060', T='#6a4a36', t='#4a3226', R='#ffcb45', piel='moreno', ojos='punto', cejas='planas', ceja='#1f2233', cejaY=1, boca='linea', labios='#e0909a', bata='#22386e', solapas='#4f6cb0', ropa='#dfe5f3', cuello='alto', co='#ffcb45', botones='#ffcb45', pant='#1c2a50', zapato='#4a3226'),
 'smith': C(n='Cyrus Smith', H='#8f939f', h='#6a6e7c', piel='medio', ojos='iris', iris='#4f7ae0', cejas='gordas', ceja='#6a6e7c', bigote='poblado', Bi='#6a6e7c', boca='linea', bata='#3f63a8', solapas='#7f9ad8', ropa='#f1e4c8', cuello='bufanda', co='#e8583f', pant='#7a6a50', zapato='#4a3020'),
 'lidenbrock': C(n='Otto Lidenbrock', H='#ffd766', h='#e0a83a', piel='rosado', gafas=('#dff6ff', '#3f4a78'), cejas='una', ceja='#c98a2b', cejaY=1, nariz='larga', boca='abierta', bata='#8a5a34', solapas='#c08a54', ropa='#4f8a6a', cuello='pajarita', co='#ffd766', pant='#5a4634', zapato='#3a2a20'),
 'maston': C(n='J. T. Maston', H='#c9cdd8', h='#969cb0', B='#c9cdd8', b='#969cb0', T='#a8683a', t='#7a4526', piel='rosado', ojos='gordo', cejas='gordas', ceja='#969cb0', bigote='puntas', Bi='#c9cdd8', boca='risa', bata='#33416e', solapas='#6a7cb8', ropa='#f8f7f5', cuello='pajarita', co='#d8404f', botones='#ffcb45', pant='#7a7f9a', zapato='#22243a', garfio=1),
 'fausto': C(n='Fausto', H='#2b2230', h='#4a3a50', B='#2b2230', T='#a3324a', t='#6f1f34', R='#ffcb45', piel='palido', ojos='lado', cejas='una', ceja='#2b2230', bigote='fino', Bi='#2b2230', boca='sonrisita', labios='#e0909a', bata='#4a2f7a', solapas='#8f6ad0', ropa='#ffcb45', cuello='alto', co='#ffcb45', pant='#332052', zapato='#2a1a3a'),
 'emperatriz': C(n='La Emperatriz', H='#a8683f', h='#d08f5a', T='#f3f0ff', t='#c3c9f0', R='#ffb53d', piel='rosado', ojos='pestana', cejas='altas', ceja='#a8683f', boca='labios', labios='#c0394a', bata='#e9ecff', solapas='#b9c2f5', ropa='#ffffff', cuello='gorguera', banda=0, pant='#2f9a72', falda=1),
 'lagado': C(n='Académico de Lagado', H='#8a7a66', h='#5f5244', B='#8a7a66', b='#5f5244', piel='medio', ojos='gordo', cejas='una', ceja='#5f5244', corte='#8a6248', boca='abierta', bata='#a8906e', solapas='#7f6a4e', ropa='#c0a884', cuello='no', pant='#8f7a5c', zapato='#5f4a34'),
 'micromegas': C(n='Micromegas', H='#ffffff', h='#b9d4ff', piel='sirio', ojos='iris', iris='#3f6fff', cejas='altas', ceja='#8fa4f0', boca='sonrisita', labios='#5f6cd0', bata='#5a3fb0', solapas='#a99bff', ropa='#ffcb45', cuello='chorrera', botones='#ffcb45', pant='#3a2a7a', medias=1, zapato='#ffcb45'),
 'cavor': C(n='Cavor', H='#a86a3a', h='#7f4c26', T='#f3e4bc', t='#c03a44', R='#c03a44', piel='rosado', ojos='gordo', cejas='altas', ceja='#7f4c26', col=1, nariz='bola', boca='punto', bata='#7a7f9a', solapas='#b0b6cc', ropa='#e8c24a', cuello='pajarita', co='#c03a44', pant='#8a6a44', medias=1, zapato='#4a3020'),
 'viajero': C(n='El Viajero del Tiempo', H='#7a5230', h='#a8743f', piel='claro', ojos='iris', iris='#8fa0b8', cejas='una', ceja='#7a5230', bigote='fino', Bi='#7a5230', boca='sonrisita', bata='#8a2f3f', solapas='#c9606a', ropa='#e8c98a', cuello='alto', co='#f8f7f5', botones='#ffcb45', pant='#4a4454', zapato='#2f2630'),
 'moriarty': C(n='James Moriarty', H='#b0b4c4', h='#7f849c', piel='palido', ojos='medio', cejas='enfado', ceja='#7f849c', cejaY=1, nariz='larga', boca='linea', bata='#26283c', solapas='#4c5074', ropa='#f8f7f5', cuello='corbata', co='#6a3f9a', pant='#3a3c54', zapato='#16182a'),
 'sara': C(n='Hermana Sara', H='#1f1a26', h='#4a3f5a', R='#ffcb45', piel='moreno', ojos='pestana', cejas='altas', ceja='#1f1a26', boca='sonrisa', labios='#8f2438', bata='#ff9a3d', solapas='#ffd08a', ropa='#e0456a', cuello='broche', co='#ffcb45', banda=1, pant='#ff9a3d', falda=1),
}
def cuadros(i, d):
    d = {**d, 'id': i}
    def una(b=('abajo', 'abajo'), e={}, ob=None, dc=0, sube=0, abre=False, detras=None, q=0):
        cu = sentado(d, q) if d.get('silla') else cuerpo(d, abre=abre); ca = cabeza(d, e, dc); br = [brazo(d, -1, b[0]), brazo(d, 1, b[1])]; o = F()
        if ob is not None: ob.borde(K)
        larga = len(M[i][1]) - 1 > M[i][0]; altos = [x in ('alza', 'alto', 'arriba') for x in b]
        L = [cu] + [z for z, a in zip(br, altos) if not a] + [ca] + [z for z, a in zip(br, altos) if a] if larga else [cu, *br, ca] if not any(altos) else [cu, ca, *br]
        if ob is not None: L.append(ob) if i not in ('newton',) else L.append(ob)
        for z in ([detras] if detras is not None else []) + L: o.pega(z, 0, 0)
        return o.mueve(0, -sube) if sube else o
    o = [una(), una(dc=1), una(e=dict(ojos='cierra', brillo=2))]
    for k in range(6): p, b, e, sb = num(i, k); o.append(una(b, e, p, detras=sb, q=k + 1, dc=1 if k in (2, 3) and i not in ('newton', 'galileo', 'chatelet') else 0))
    fe = dict(ojos='feliz', boca='risa', cejas='altas' if d.get('cejas') else None)
    if d.get('silla'):                                         # Hawking celebra flotando, como en su vuelo sin gravedad de 2007
        E = [F(), F()]; [E[j].p([(x, y + j) for x, y in ((8, 12), (33, 9), (6, 22), (31, 14))], ORO if j else '#ffffff') for j in (0, 1)]; o += [una(('abajo', 'abajo'), fe, sube=2, detras=E[0], q=2), una(('abajo', 'abajo'), fe, sube=4, detras=E[1], q=4)]
    else: o += [una(('alza', 'alza'), fe, dc=0, abre=False), una(('arriba', 'arriba'), fe, sube=2, abre=True)]
    h = F(); h.p([(CX - 4, 3), (CX - 5, 2), (CX + 3, 2), (CX + 4, 1), (CX, 1)], '#8d93ad'); q = una(('lado', 'lado'), dict(ojos='mareo', boca='onda', cejas='altas' if d.get('cejas') else None, quem=1, torcidas=1))
    for x, y in ((CX - 2, y0 + 3), (CX + 2, y0 + 1), (CX + 1, y0 + 4), (CX - 3, y0 + 6), (CX - 2, y0 + 6), (CX + 3, y0 + 5)):
        if tuple(q.a[y, x][:3]) == rgb(d.get('bata', BL)): q.a[y, x] = (*rgb('#7d7a86'), 255)
    return o + [q]
if __name__ == '__main__':
    L = {n: cuadros(n, d) for n, d in D.items()}; N = 12; X = Image.new('RGBA', (W * N, HH * len(L)))
    for j, v in enumerate(L.values()):
        for i, f in enumerate(v): X.paste(f.img(), (i * W, j * HH))
    q = np.asarray(X).reshape(-1, 4).copy(); q[q[:, 3] == 0] = 0; U, I, N = np.unique(q, axis=0, return_inverse=True, return_counts=True); I = I.ravel(); U = U.astype(int); peor = 0
    while (N > 0).sum() > 256:                                  # junta los colores casi iguales hasta que quepan en una paleta
        V = np.flatnonzero(N); d = np.abs(U[V][:, None] - U[V][None]).max(-1) + 999 * np.eye(len(V), dtype=int); a, b = np.unravel_index(d.argmin(), d.shape); a, b = (V[a], V[b]) if N[V[a]] < N[V[b]] else (V[b], V[a]); peor = max(peor, d.min()); I[I == a] = b; N[b] += N[a]; N[a] = 0
    V = np.flatnonzero(N); T = np.zeros(len(U), int); T[V] = range(len(V)); U, I = U[V], T[I]; print(len(L), 'personajes,', len(U), 'colores; el que más cambia,', peor, 'de 255')
    P = Image.fromarray(I.reshape(X.height, X.width).astype(np.uint8), 'P'); P.putpalette(U[:, :3].astype(np.uint8).tobytes()); P.save(sys.argv[1], optimize=True, transparency=bytes(U[:, 3].tolist()))
    if len(sys.argv) > 2:
        n0 = list(L); z = sys.argv[2]; g = n0[int(sys.argv[3]):] if len(sys.argv) > 3 else n0
        muestra([L[n][0].img().crop((9, 0, 32, HH)) for n in g], z.replace('.png', '1.png'), 9, '#f4f2ee', col=8)
        muestra([L[n][5] for n in g], z.replace('.png', '2.png'), 6, '#3a4a9a', col=6)
        for t in range(0, len(g), 8): muestra([f.img() for n in g[t:t + 8] for f in L[n]], z.replace('.png', f'{3 + t // 8}.png'), 4, '#3a4a9a', col=12)
