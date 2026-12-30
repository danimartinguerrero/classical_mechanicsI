# La máquina de «El cielo de Salamanca»: base de piedra de Villamayor y, bajo el cristal, la bóveda que se pintó para la Universidad, con sus constelaciones.
# Los sacados: la máquina, el cristal que va por encima de las cápsulas, la manivela en dieciséis posturas, las cápsulas rodando y las dos mitades de la grande.
#   python3 deseos.py muestra.png        la monta junta; arma.py se queda con las piezas
import sys; from pincel import *
from escena import Obra, ST, NE
import lugares as L
ORO = ['#3a1a2c', '#6b2f3e', '#94473c', '#c06a3a', '#e8963e', '#ffc257', '#ffe08a', '#fff4c4']; AZ = ['#0b1038', '#101850', '#172467', '#20337f', '#2c4797', '#3f62b0']; PI_ = ['#5a3a4a', '#a8683a', '#d9a05a', '#f3cf8a', '#fff0c8']
W, H, CX = 124, 190, 62; CY, R = 60, 46                             # el centro y el radio de la cúpula
LET = dict(E='###/#../##./#../###', L='#../#../#../#../###', C='###/#../#../#../###', I='###/.#./.#./.#./###', O='###/#.#/#.#/#.#/###', D='##./#.#/#.#/#.#/##.', S='###/#../###/..#/###', A='###/#.#/###/#.#/#.#', M='#.#/###/###/#.#/#.#', N='##./#.#/#.#/#.#/#.#')
def letras(t, x, y, s, c, o=None):
    for q in s:
        if q == ' ': x += 3; continue
        for j, f in enumerate(LET[q].split('/')): [(o and t.px(x + i + 1, y + j + 1, o)) or t.px(x + i, y + j, c) for i, k in enumerate(f) if k == '#']
        x += 4
    return x
def dib(t, x, y, F, C): [t.px(x + i, y + j, C[k]) for j, f in enumerate(F) for i, k in enumerate(f) if k in C]
def dentro(t, r=R): return (np.hypot(t.X - CX, t.Y - CY) < r) & (t.Y <= CY) | (np.abs(t.X - CX) < r) & (t.Y > CY) & (t.Y < 88)
P4 = dict(o=PI_[1], m=PI_[2], c=PI_[3], l=PI_[4], s=PI_[0])
LEON = ['......omm.............', '....omcccm............', '...omclscco......mo...', '..mccccccmo.......om..', '...osmcccco........mo.', '....mcccccmoooommo.co.', '....occcccccccccccmco.', '.....omcccccccccccccm.', '......mccccmcccccccco.', '......mccmo.oommmccco.', '.....mcco......omccmo.', '....mco.........mcom..', '...mmo..........co.mo.', '..................omo.']
ESCOR = ['..............mcm.....', '.............mo.om....', '............co...m....', '............co.omo....', '............mc..o.....', '..omo........mco......', '.mo.om......omcm......', '.m...o..mccccccco.....', '.om....mccccccco......', '...mmommcccccco.......', '.....mccccccmo........', '..omo.ococo.o.........', '.mo.om.m.m.m..........', '.m...o................']
CENTAURO = ['.....om.........m', '....mcco.......mo', '....occo......m.o', '..ommccmmmmmmmccc', '...occco......m.o', '...mccm........mo', 'o..mcccmmmmo....m', '.omccccccccco....', '..mcccccccccm....', '..cmoccoomccm....', '.mo..mo....mc....', '.m...m......m....', 'o....o.....o.....']
def fresco(t):
    M = dentro(t); d = np.hypot(t.X - CX, (t.Y - 92) * 1.0); n, f = eq(campo(W, H, 9, 2.2, 5, 3)), eq(campo(W, H, 3, 3, 8, 2)); k = 1.3 + (n > .7) - (n < .25) + (d < 58) * .9 + (d < 34) * .8 + (f > .85) * .7; t.tonos(M, np.clip(k, 0, 5), AZ)
    t.trazos(M, 210, (3, 10), (-.25, .25), [AZ[1], AZ[2], AZ[3], AZ[2]], 6); r = RNG(4)
    for a in np.linspace(-1.35, 1.35, 7): [r.random() < .55 and t.px(CX + math.sin(a) * q, 92 - math.cos(a) * q, AZ[4]) for q in range(30, 80) if dentro(t)[min(H - 1, max(0, int(92 - math.cos(a) * q))), min(W - 1, max(0, int(CX + math.sin(a) * q)))]]      # los nervios de la bóveda
    # el Sol en su carro, arriba, y tres constelaciones con sus estrellas
    X, Y = CX, 24; [t.px(X + math.cos(a) * q, Y + math.sin(a) * q, ORO[5 if q < 7.5 else 4]) for a in np.arange(12) * math.pi / 6 + .1 for q in (6, 7, 8, 8.8)]; D = np.hypot(t.X - X, t.Y - Y); t.pon(D < 4.8, ORO[4]); t.pon(D < 4.0, ORO[6]); t.pon((D < 4.) & (t.X + t.Y < X + Y - 2), ORO[7]); [t.px(X + i, Y + j, ORO[2]) for i, j in ((-2, -1), (1, -1), (-1, 1), (0, 1))]
    for F, x, y, S in ((LEON, 23, 34, [(6, 1), (3, 3), (9, 6), (18, 7), (14, 10), (20, 3)]), (ESCOR, 80, 34, [(15, 0), (12, 4), (14, 7), (9, 9), (3, 5), (3, 11)]), (CENTAURO, 53, 36, [(6, 1), (15, 3), (8, 7), (2, 11), (12, 9)])):
        dib(t, x + 1, y + 1, F, dict.fromkeys('omcls', AZ[0])); dib(t, x, y, F, P4)
        for i, j in S: t.px(x + i, y + j, '#ffffff'); [t.px(x + i + a, y + j + b, ORO[6]) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))]
    r = RNG(9); q = 0
    while q < 34:
        x, y = r.uniform(CX - R + 4, CX + R - 4), r.uniform(16, 86)
        if np.hypot(x - CX, min(0, y - CY)) > R - 4: continue
        t.px(x, y, ORO[6]); q += 1; r.random() < .45 and [t.px(x + a, y + b, ORO[4]) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))]
def aro(t, x0, x1, y, h, sem=1):                                    # moldura de latón vista de frente: brilla a la izquierda y muere a la derecha
    r = RNG(sem)
    for j in range(h):
        for x in range(x0, x1): u = (x - x0) / (x1 - x0); k = 3.4 + 2.3 * math.exp(-((u - .24) / .12) ** 2) - 1.9 * u + (1.2 if j == 0 else -1.4 if j == h - 1 else 0) + r.normal(0, .35); t.px(x, y + j, ORO[int(np.clip(round(k), 0, 7))])
def maquina():
    t = Obra(W, H, 3); fresco(t)
    # la estrella de arriba, con su cola: una perseida clavada en la cúpula
    for i in range(15): [t.px(CX + 5 + i, 7 - i * .42 + j, ['#ffffff', '#d8e8ff', '#8fa8f0', '#5f78d0'][min(3, i // 4)]) for j in range(max(1, 3 - i // 5))]
    D = np.abs(t.X - CX) + np.abs(t.Y - 8); m = (np.minimum(np.abs(t.X - CX), np.abs(t.Y - 8)) * 1.5 + np.maximum(np.abs(t.X - CX), np.abs(t.Y - 8)) < 8.2); t.pon(m, ORO[5]); t.pon(m & (t.X < CX) & (D < 7), ORO[6]); t.pon(np.hypot(t.X - CX, t.Y - 8) < 2.4, ORO[7]); t.pon(m & (t.Y > 12), ORO[4])
    # cornisa de latón, banda con el nombre y moldura
    aro(t, 11, 113, 87, 3, 2); aro(t, 8, 116, 90, 4, 3); t.b(12, 94, 100, 13, ST[2]); t.b(13, 95, 98, 11, AZ[1]); t.trazos((t.X > 13) & (t.X < 111) & (t.Y > 95) & (t.Y < 106), 60, (3, 12), 0., [AZ[0], AZ[2], AZ[1]], 7); letras(t, 22, 98, 'EL CIELO DE SALAMANCA', ORO[6], AZ[0]); [dib(t, x, 98, ['..#..', '..#..', '#####', '..#..', '..#..'], {'#': ORO[4]}) for x in (15, 105)]
    aro(t, 9, 115, 107, 3, 4)
    # el cuerpo: sillares, pilastras, la placa de la manivela y los relieves
    L.bloques(t, 13, 110, 111, 172, 8, 17, 3, 6); p = L.pilastra(62); t.pega(p, 14, 110); t.pega(p, 101, 110); t.b(23, 110, 1, 62, ST[1]); t.b(100, 110, 1, 62, ST[6]); t.b(24, 110, 77, 1, ST[1])
    q = np.hypot(t.X - CX, t.Y - 129) ; t.pon(q < 18.5, ST[1]); t.pon(q < 17.6, ORO[2]); t.pon((q < 17.6) & (t.X + t.Y < CX + 129 - 5), ORO[4]); t.pon((q < 17.6) & (q > 16.4) & (t.X + t.Y < CX + 129), ORO[6]); t.pon(q < 15.4, ORO[1]); t.tonos(q < 14.6, 2 + (t.nh > .5) + (t.nh > .85), ORO); [t.px(CX + 16 * math.cos(a), 129 + 16 * math.sin(a), ORO[7 if a > 3 else 1]) for a in np.arange(12) * math.pi / 6]
    # izquierda, la ranura con forma de estrella. Derecha, la ventanilla con las que quedan
    for x in (26, 82): t.b(x, 117, 16, 24, ST[1]); t.b(x, 117, 15, 23, ORO[3]); t.b(x, 117, 15, 1, ORO[6]); t.b(x, 117, 1, 23, ORO[5]); t.b(x + 1, 139, 14, 1, ORO[2]); [t.px(x + a, 117 + b, ORO[7]) for a in (2, 12) for b in (2, 20)]
    a, b = np.abs(t.X - 33.5), np.abs(t.Y - 128.5); t.pon(np.minimum(a, b) * 2.4 + np.maximum(a, b) < 7.2, ORO[1]); t.pon(np.minimum(a, b) * 2.4 + np.maximum(a, b) < 6., NE); t.b(84, 123, 11, 11, NE); t.b(85, 124, 9, 9, AZ[0]); t.b(84, 134, 11, 1, ORO[6])
    # abajo, la boca por donde sale y dos relieves
    m = (np.abs(t.X - CX) < 17) & (t.Y > 160) & (t.Y < 173) | (((t.X - CX) / 17) ** 2 + ((t.Y - 160.5) / 10) ** 2 < 1) & (t.Y <= 161); m2 = (np.abs(t.X - CX) < 14) & (t.Y > 161) & (t.Y < 173) | (((t.X - CX) / 14) ** 2 + ((t.Y - 161.5) / 8) ** 2 < 1) & (t.Y <= 162); t.pon(m, ORO[3]); t.pon(m & (t.X < CX - 4), ORO[5]); t.pon(m & ~corre(m, 0, 1), ORO[6]); t.pon(m2, NE); t.pon(m2 & (t.Y > 166 + 3 * t.nf), '#241238'); t.trazos(m2 & (t.Y > 164), 12, (3, 8), 0., ['#35193f', '#1d1233'], 4)
    for x in (27, 84): L.sombra(t, x + 1, 150, 13, 12, 1, x); L.dib(t, x, 148, L.CONCHA)
    # el zócalo: dos escalones
    t.b(8, 172, 108, 7, ST[4]); L.bloques(t, 8, 174, 116, 179, 5, 26, 4, 3); t.b(8, 172, 108, 1, ST[7]); t.b(8, 173, 108, 1, ST[5]); L.bloques(t, 3, 181, 121, 190, 9, 30, 3, 8); t.b(3, 179, 118, 1, ST[7]); t.b(3, 180, 118, 1, ST[5]); t.b(3, 189, 118, 1, ST[0])
    return t
def cristal():                                                      # lo que va por delante de las cápsulas: reflejos, el aro y dos nervios de latón
    t = Obra(W, H, 5); q = np.hypot(t.X - CX, t.Y - CY); al = lambda m, c, a: t.a.__setitem__(m, (*rgb(c), a)); D = dentro(t); th = np.arctan2(CY - t.Y, t.X - CX); n = eq(campo(W, H, 4, 2, 3, 2)); arr = t.Y <= CY
    al(D & arr & (q > 34) & (q < 40) & (th > 2.05) & (th < 2.85) & (n > .16), '#ffffff', 92); al(D & arr & (q > 41) & (q < 43) & (th > 1.9) & (th < 3.0), '#ffffff', 60); al(D & arr & (q > 37) & (q < 39) & (th > 1.72) & (th < 1.92), '#ffffff', 92); al(D & (t.X < CX - 33) & (t.X > CX - 39) & (t.Y > CY + 1) & (t.Y < 78) & (n > .2), '#ffffff', 48)
    al(D & arr & (q > 40) & (q < 44) & (th < .75) & (th > .1) & (n > .3), '#9fc0ff', 70); al(D & (t.X > CX + 38) & (t.X < CX + 43) & ~arr, '#9fc0ff', 46); al(D & (t.Y > 80), '#0b1038', 70)
    B = dentro(t, R + 1.6) & ~dentro(t, R - .4) & (t.Y < 88); u = (t.X - CX) / R; t.tonos(B, np.clip(3.6 - 2 * u + 2 * (np.abs(th - 2.3) < .35) * arr, 0, 7), ORO); t.pon(B & (q > R + .9) & (th < 1.2), ORO[1]); return t
def manivela(k):                                                    # un brazo de latón con dos pomos, visto de frente
    t = Tela(35, 35); a = k * math.pi / 8 - math.pi / 2; c, s = math.cos(a), math.sin(a); X, Y = t.X - 17.5, t.Y - 17.5; u, v = X * c + Y * s, -X * s + Y * c; luz = -(X * .5 + Y * .8) / 10
    m = (np.abs(v) < 2.6 - np.abs(u) * .06) & (np.abs(u) < 13); so = corre(m, 1, 2); t.a[so] = (*rgb('#2a1024'), 150); t.pon(m, ORO[2]); m = (np.abs(v) < 1.7) & (np.abs(u) < 12.5); t.pon(m, ORO[5]); t.pon(m & (v * (1 if c > 0 else -1) < -.4), ORO[7]); t.pon(m & (v * (1 if c > 0 else -1) > .9), ORO[3])
    q = np.hypot(X, Y); t.pon(q < 5.6, ORO[1]); t.pon(q < 4.8, ORO[4]); t.pon((q < 4.8) & (X + Y < -1), ORO[6]); t.pon(q < 1.7, ORO[2])
    for d, C in ((1, ['#5a1430', '#c8323a', '#ff7a5e', '#ffd0b0']), (-1, ['#3a2a10', '#b0722a', '#ffc257', '#fff4c4'])): x, y = 12.6 * c * d, 12.6 * s * d; q = np.hypot(X - x, Y - y); t.pon(q < 4.6, C[0]); t.pon(q < 3.8, C[1]); t.pon((q < 3.6) & (X - x + Y - y < .6), C[2]); t.px(17.5 + x - 1.5, 17.5 + y - 1.8, C[3]); t.px(17.5 + x - .5, 17.5 + y - 1.8, C[3])
    return t
CAPS = [['#0f2c6a', '#2458b8', '#4f8ef0', '#a8d4ff'], ['#6a1230', '#c02f45', '#ff6f5e', '#ffc4a8'], ['#7a4408', '#d98a1e', '#ffc94d', '#fff2b8'], ['#0f4a3c', '#1f8f68', '#5fd09a', '#ccffe0'], ['#3a1868', '#7a3fc0', '#b98cff', '#ecd8ff']]
def capsula(k, a, r=7):                                             # media de color y media de nácar, con la junta en medio
    t = Tela(2 * r + 1, 2 * r + 1); C = CAPS[k]; X, Y = t.X - r - .5, t.Y - r - .5; q = np.hypot(X, Y); v = -X * math.sin(a) + Y * math.cos(a); luz = -(X * .6 + Y * .8) / r; m = q < r + .1; t.pon(m, '#160c2c'); m = q < r - .7
    t.tonos(m & (v < 0), np.clip(1.4 + luz * 1.7, 0, 3), C); t.tonos(m & (v >= 0), np.clip(1.7 + luz * 1.8, 0, 3), ['#8a6a7a', '#d8bca8', '#fff0d8', '#ffffff']); t.pon(m & (np.abs(v) < .75), C[0]); t.pon((np.hypot(X + r * .38, Y + r * .45) < r * .17 + .3), '#ffffff'); x, y = math.sin(a) * r * .5, -math.cos(a) * r * .5; t.px(r + x, r + y, '#ffffff') ; return t
def mitad(k, arriba, r=30):                                         # la grande, partida: por dentro se ve el hueco
    t = Obra(2 * r + 3, r + 12, 4 + k); C = CAPS[k]; X, Y = t.X - r - 1.5, (t.Y - r - 1) if arriba else (t.Y - 10); q = np.hypot(X, Y); luz = -(X * .6 + Y * .8) / r + (t.nh - .5) * .34; m = (q < r) & (Y < 0 if arriba else Y > 0); P = C if arriba else ['#8a6a7a', '#d8bca8', '#fff0d8', '#ffffff']; e = (X / r) ** 2 + (Y / 8) ** 2 < 1; t.pon((q < r + 1) & (Y < 1 if arriba else Y > -1), '#160c2c')
    t.pon((X / (r + 1)) ** 2 + (Y / 9) ** 2 < 1, '#160c2c'); t.tonos(m, np.clip((1.3 if arriba else 1.9) + luz * 1.7, 0, 3), P)
    if arriba: t.tonos(e & (Y >= 0), 0 * X, [C[0]]); t.pon(e & (Y >= 0) & ((X / (r - 3)) ** 2 + (Y / 6) ** 2 < 1), '#160c2c'); [dib(t, r + 1 + x, 1 + y, F, {'#': '#ffffff', '+': C[3]}) for x, y, F in ((-12, 9, ['..+..', '..#..', '+###+', '..#..', '..+..']), (8, 16, ['.+.', '+#+', '.+.']), (2, 6, ['#']), (-3, 21, ['#']), (15, 8, ['#']))]
    else: t.tonos(e, 0 * X, [P[0]]); t.pon((X / (r - 3)) ** 2 + (Y / 6) ** 2 < 1, C[0]); t.pon(((X / (r - 3)) ** 2 + (Y / 6) ** 2 < 1) & (Y > -1), '#160c2c'); t.pon((X / (r - 9)) ** 2 + ((Y - 1) / 3.6) ** 2 < 1, C[1])
    return t
def piezas():
    m = Image.new('RGBA', (35 * 8 + 7, 71)); [m.paste(manivela(k).img(), (k % 8 * 36, k // 8 * 36)) for k in range(16)]; c = Image.new('RGBA', (8 * 16, 5 * 16)); [c.paste(capsula(k, a * math.pi / 4).img(), (a * 16, k * 16)) for k in range(5) for a in range(8)]
    g = Image.new('RGBA', (5 * 64, 2 * 43)); [g.paste(mitad(k, not j).img(), (k * 64, j * 43)) for k in range(5) for j in range(2)]
    return [('maquina', maquina().img()), ('vidrio', cristal().img()), ('manivela', m), ('capsulas', c), ('mitades', g)]
if __name__ == '__main__':
    P = dict(piezas()); o = Image.new('RGBA', (470, 200), '#141a4c'); o.alpha_composite(P['maquina'], (6, 4)); r = RNG(3)
    for i in range(16): x, y = 6 + 22 + (i % 6) * 14 + (i // 6 % 2) * 5, 4 + 74 - (i // 6) * 12; o.alpha_composite(P['capsulas'].crop((int(r.integers(0, 8)) * 16, i % 5 * 16, 0, 0)) if 0 else P['capsulas'].crop((a := int(r.integers(0, 8)) * 16, i % 5 * 16, a + 15, i % 5 * 16 + 15)), (x, y))
    o.alpha_composite(P['vidrio'], (6, 4)); o.alpha_composite(P['manivela'].crop((36, 0, 71, 35)), (6 + CX - 17, 4 + 129 - 17)); o.alpha_composite(P['manivela'].resize((287, 71), 0), (140, 4)); o.alpha_composite(P['capsulas'], (140, 80)); o.alpha_composite(P['mitades'].crop((0, 0, 192, 86)), (274, 80)); o = o.resize((o.width * 4, o.height * 4), 0); o.save(sys.argv[1])
