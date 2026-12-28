# Veinticuatro científicos de cuerpo entero, casilla a casilla: pelazo, cara pequeña, cuerpo delgado, colores lisos y contorno.
# Cada figura ocupa 41 × 32 casillas (centro en x = 20). Doce cuadros:
# 0-1 respira, 2 parpadea, 3-8 su número, 9-10 celebra, 11 le explota el experimento.
import math, sys
from pix import *
W, HH, CX, PIE = 41, 32, 20, 30          # PIE: última fila de los zapatos
K, BL = '#16203a', '#f8f7f5'
OJ, BO, LE = '#18213c', '#a5323f', '#e8606a'
CI, MA = '#8df0ff', '#24407e'
PI = dict(claro='#fbd0a6', rosado='#ffd5bb', medio='#eeb684', palido='#ffe3cc')
SO = dict(claro='#dd9f74', rosado='#eaa188', medio='#c98855', palido='#ecb799')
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
    if bo: 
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
    p = F(); y = B + 1; bata = d.get('bata', BL); n = d.get('ropa'); c = d.get('co', RJ); k = d.get('cuello', 'corbata'); pt = d.get('pant', '#34415f')
    if d.get('falda'): p.r(CX - 3, y + 8, CX + 3, y + 8, pt); p.r(CX - 3, y + 9, CX + 3, y + 9, pt); [p.r(x, y + 10, x + 1, y + 10, '#3b2a2a') for x in ((CX - 3, CX + 2) if abre else (CX - 2, CX + 1))]
    elif abre: p.r(CX - 3, y + 8, CX + 3, y + 8, pt); p.r(CX - 4, y + 9, CX - 2, y + 9, pt); p.r(CX + 2, y + 9, CX + 4, y + 9, pt); p.r(CX - 5, y + 10, CX - 3, y + 10, '#262f49'); p.r(CX + 3, y + 10, CX + 5, y + 10, '#262f49')
    else:
        for x in (CX - 2, CX + 1): p.r(x, y + 7, x + 1, y + 9, pt); p.r(x, y + 10, x + 1, y + 10, '#262f49'); d.get('medias') and p.r(x, y + 8, x + 1, y + 9, '#e9ecf7')
        p.r(CX, y + 7, CX, y + 10, K)
    p.r(CX - 2, y, CX + 2, y + 6, bata); p.r(CX - 3, y + 1, CX + 3, y + 1, bata); p.r(CX - 3, y + 5, CX + 3, y + 6, bata)
    if n: p.r(CX - 1, y, CX + 1, y + 4, n)
    if k == 'corbata': p.r(CX, y, CX, y + 2, c)
    elif k == 'pajarita': p.p([(CX - 1, y), (CX + 1, y), (CX - 1, y + 1), (CX + 1, y + 1), (CX, y)], c) if False else p.p([(CX - 1, y), (CX, y), (CX + 1, y)], c)
    elif k == 'chorrera': p.p([(CX, y), (CX - 1, y), (CX + 1, y), (CX, y + 1), (CX, y + 2)], '#ffffff' if n else '#c9d1ec'); n or p.p([(CX - 1, y + 1), (CX + 1, y + 1)], '#c9d1ec')
    elif k == 'gorguera': p.r(CX - 3, y, CX + 3, y, '#ffffff'); p.p([(CX - 3, y), (CX - 1, y), (CX + 1, y), (CX + 3, y)], '#c9d1ec')
    elif k == 'broche': p.r(CX - 1, y, CX + 1, y, c); p.p([(CX, y + 1)], ORO)
    elif k == 'cuello': p.p([(CX - 1, y), (CX + 1, y)], '#ffffff'); p.p([(CX, y)], c)
    if d.get('banda'): p.p([(CX - 2, y + 1), (CX - 1, y + 2), (CX, y + 3), (CX + 1, y + 4), (CX + 2, y + 5)], c); p.p([(CX - 2, y + 2), (CX - 1, y + 3), (CX, y + 4), (CX + 1, y + 5)], c)
    p.borde(K); p.r(CX - 3, y + 7, CX + 3, y + 7, K) if not d.get('falda') else p.r(CX - 3, y + 7, CX + 3, y + 7, K); return p
def brazo(d, s, q):
    a = F(); y = B + 1; X = lambda v: CX + s * v; bata, S = d.get('bata', BL), PI[d['piel']]; C, Hh = {
        'abajo': ([(4, y + 2), (4, y + 3)], [(4, y + 4), (5, y + 4)]), 'cadera': ([(4, y + 2), (5, y + 3)], [(4, y + 4)]), 'lado': ([(4, y + 1), (5, y + 2)], [(6, y + 2), (7, y + 2)]), 'sujeta': ([(4, y + 2), (5, y + 3)], [(6, y + 3), (7, y + 3), (8, y + 3)]),
        'alza': ([(4, y + 1), (5, y), (6, y)], [(7, y - 1), (7, y - 2)]), 'alto': ([(4, y + 1), (5, y)], [(6, y - 1), (7, y - 1)]), 'arriba': ([(4, y + 1), (5, y), (6, y - 1)], [(7, y - 2), (7, y - 3)]), 'hombro': ([(4, y + 2), (5, y + 1)], [(5, y), (6, y)])}[q]
    a.p([(X(x), v) for x, v in C], bata); a.p([(X(x), v) for x, v in Hh], S); a.borde(K); return a
# ---- los números: cada uno dibuja su objeto (mano derecha en x = 26-28, y = B+4) y devuelve (objeto delante, brazos, gesto)
y0 = B + 1
def sinc(k, n=6): return math.sin(2 * math.pi * k / n)
def chisp(p, x, y, c, g=1): SB.p([(x, y)] + ([(x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)] if g else []), c)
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
}
def cuadros(i, d):
    d = {**d, 'id': i}
    def una(b=('abajo', 'abajo'), e={}, ob=None, dc=0, sube=0, abre=False, detras=None):
        cu = cuerpo(d, abre=abre); ca = cabeza(d, e, dc); br = [brazo(d, -1, b[0]), brazo(d, 1, b[1])]; o = F()
        if ob is not None: ob.borde(K)
        larga = len(M[i][1]) - 1 > M[i][0]; altos = [x in ('alza', 'alto', 'arriba') for x in b]
        L = [cu] + [z for z, a in zip(br, altos) if not a] + [ca] + [z for z, a in zip(br, altos) if a] if larga else [cu, *br, ca] if not any(altos) else [cu, ca, *br]
        if ob is not None: L.append(ob) if i not in ('newton',) else L.append(ob)
        for z in ([detras] if detras is not None else []) + L: o.pega(z, 0, 0)
        return o.mueve(0, -sube) if sube else o
    o = [una(), una(dc=1), una(e=dict(ojos='cierra', brillo=2))]
    for k in range(6): p, b, e, sb = num(i, k); o.append(una(b, e, p, detras=sb, dc=1 if k in (2, 3) and i not in ('newton', 'galileo', 'chatelet') else 0))
    fe = dict(ojos='feliz', boca='risa', cejas='altas' if d.get('cejas') else None)
    o += [una(('alza', 'alza'), fe, dc=0, abre=False), una(('arriba', 'arriba'), fe, sube=2, abre=True)]
    h = F(); h.p([(CX - 4, 3), (CX - 5, 2), (CX + 3, 2), (CX + 4, 1), (CX, 1)], '#8d93ad'); q = una(('lado', 'lado'), dict(ojos='mareo', boca='onda', cejas='altas' if d.get('cejas') else None, quem=1, torcidas=1))
    for x, y in ((CX - 2, y0 + 3), (CX + 2, y0 + 1), (CX + 1, y0 + 4), (CX - 3, y0 + 6), (CX - 2, y0 + 6), (CX + 3, y0 + 5)):
        if tuple(q.a[y, x][:3]) == rgb(d.get('bata', BL)): q.a[y, x] = (*rgb('#7d7a86'), 255)
    return o + [q]
if __name__ == '__main__':
    L = {n: cuadros(n, d) for n, d in D.items()}; N = 12; X = Image.new('RGBA', (W * N, HH * len(L)))
    for j, v in enumerate(L.values()):
        for i, f in enumerate(v): X.paste(f.img(), (i * W, j * HH))
    X.quantize(200, method=Image.Quantize.FASTOCTREE).save(sys.argv[1], optimize=True)
    if len(sys.argv) > 2:
        rec = lambda f, a=9, b=32: f.img().crop((a, 0, b, HH)); z = sys.argv[2]
        muestra([rec(L[n][0]) for n in L], z.replace('.png', '1.png'), 9, '#f4f2ee', col=8)
        muestra([L[n][k] for n in L for k in (5,)], z.replace('.png', '2.png'), 6, '#3a4a9a', col=6)
        muestra([f.img() for n in list(L)[:8] for f in L[n]], z.replace('.png', '3.png'), 4, '#3a4a9a', col=12)
        muestra([f.img() for n in list(L)[8:16] for f in L[n]], z.replace('.png', '4.png'), 4, '#3a4a9a', col=12)
        muestra([f.img() for n in list(L)[16:] for f in L[n]], z.replace('.png', '5.png'), 4, '#3a4a9a', col=12)
