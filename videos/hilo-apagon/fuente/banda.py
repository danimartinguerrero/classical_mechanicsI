# La banda sonora de los cinco clips del apagón: la orquesta de la web y los instrumentos de tráiler de los hilos anteriores, con el tema de la portada (re, mi, fa, la) en todos.
# Sigue el guion (guion.js) y los sucesos que apuntó el grabador, así que cada golpe cae con lo suyo.
#   MUESTRAS=<carpeta de muestras.sh> python3 banda.py <salida> [apagon dinamo novelas espectro monedas]
import os, sys, json, subprocess, importlib.util
AQ = os.path.dirname(os.path.abspath(__file__)); _s = importlib.util.spec_from_file_location('banda_duelo', os.path.join(AQ, '../../hilo-duelo/fuente/banda.py')); B = importlib.util.module_from_spec(_s); _s.loader.exec_module(B)
globals().update({k: v for k, v in vars(B).items() if not k.startswith('__') and k not in ('AQ', 'G', 'PARTES', 'CLIPS', 'AC', 'Q', 'sucesos', 'marca', 'cuando', 'web_en', 'mezcla')})      # las funciones, no su guion ni su carpeta
import piezas
G = json.loads(subprocess.run(['node', os.path.join(AQ, 'guion.js')], capture_output=True, text=True, check=True).stdout)
def sucesos(t): return json.load(open(f'{AQ}/sucesos/{t}.json'))
def marca(t, k): return next(a for a, n, *_ in sucesos(t)['REG'] if n == k)
def cuando(t, k): return next(a for a, n, *_ in sucesos(t)['sones'] if n == k)
def web_en(e, a, s, dura, t, v=1., menos=()): suena_web(e, a - s, [z for z in sucesos(t)['sones'] if s - .02 <= z[0] < s + dura - .03], v, menos=menos)
def planos(e, k, v=1., menos=()): [web_en(e, a, s, d, t, v, menos) for t, a, s, d in G[f'PLANO{k}']]

Q = .5
AC = {'Dm': ('D1 D2 A2 D3', 'D4 F4 A4'), 'Bb': ('Bb0 Bb1 F2 Bb2', 'D4 F4 Bb4'), 'F': ('F1 C2 F2 A2', 'C4 F4 A4'), 'C': ('C1 C2 G2 C3', 'C4 E4 G4'), 'Gm': ('G1 D2 G2 Bb2', 'D4 G4 Bb4'), 'A': ('A0 A1 E2 A2', 'C#4 E4 A4'), 'A7': ('A0 A1 E2 G2', 'C#4 G4 A4'), 'Eb': ('Eb1 Eb2 Bb2 Eb3', 'Eb4 G4 Bb4'), 'D': ('D1 D2 A2 D3', 'D4 F#4 A4'), 'G': ('G1 D2 G2 B2', 'D4 G4 B4'), 'Bm': ('B0 B1 F#2 B2', 'D4 F#4 B4')}
VOCES = {'laud': ('laud', 0, .66, 1.1, dict(pan=.25)), 'piano': ('fieltro', 0, .62, 1.25, dict(pan=-.1)), 'chelos': ('chelos', -12, .5, 1.05, dict(pan=.15)), 'trompa': ('trompa', -12, .70, 1.4, dict(pan=-.2, brillo=2800)), 'violines': ('violines', 0, .62, 1.3, dict(brillo=5400, rel=.3)), 'agudos': ('violines', 12, .5, .8, dict(brillo=6000, rel=.3)), 'consola': ('consola', 0, .55, .85, dict(brillo=5600)), 'clarinete': ('clarinete', 0, .5, 1., dict(pan=-.3)), 'vibrafono': ('vibrafono', 0, .55, .95, dict(pan=-.35)), 'celesta': ('celesta', 0, .5, .9, dict(pan=.35, eco=.2)), 'cajita': ('cajita', 0, .6, .5, dict(pan=.3, eco=.2)), 'grave': ('chelos', -24, .55, 1.1, dict(pan=.1))}
def dice(p, b, L, voces, u=1., tr=0): [frase(p, b, L, VOCES[k][0], min(1., VOCES[k][2] * u), tr=VOCES[k][1] + tr, gan=VOCES[k][3], **VOCES[k][4]) for k in voces.split()]      # la melodía, con las voces que le toquen
def hondo(m): m = midi(m); return m + 12 if m < 26 else m
def suelo(p, t, w, d, v=.8): p.pon(t, subgrave(hondo(w), .7, d, .01, .4, calor=.5), v, pista='grave')
def compas(p, t, ac, n, u, me='', vo='', q=Q, tam=((0, 1.), (1.5, .5), (3, .7)), trina=False):   # n pulsos de acompañamiento, con más o menos gente según u
    ba, vs = AC[ac]; Ba, V = ba.split(), vs.split(); suelo(p, t, Ba[0], n * q * .85, .6 + .4 * u); fi = [Ba[2], V[0], V[1], V[2], V[1], V[0]] if trina else [Ba[2], V[0], V[1], V[0], V[2], V[0], V[1], V[0]]
    for i in range(n * 2): w = fi[i % len(fi)]; p.uno((t - p.cero) / p.q + i * q / 2 / p.q, w, .42 + .16 * u, .3, 'pizz', pista='arcos', pan=.3 * (-1) ** i, sala=.3)
    if u > .35: corre_(p, t, f'{V[0]} {V[1]} {V[2]} {V[1]}', n * 4, .26 + .30 * u, q / 4, oct_=u > .85)
    tenido(p, t, vs, n * q - .04, .16 + .14 * u, .15, 1900 + 1400 * u, rel=.25); u > .7 and coro(p, t, vs, n * q - .1, .14 + .22 * u, .06, .3)
    [tambores(p, t + o * q, v * (.3 + .6 * u), 2 + (u > .8)) for o, v in tam if o < n]; me and dice(p, (t - p.cero) / p.q, me, vo, .88 + .16 * u)
def cae_(p, t, ac, d, v=1., n=4, plato=.35, voz=.42, ti=None):              # un golpe con toda la orquesta encima
    ba, vs = AC[ac]; golpe_(p, t, ba, d, v, None if midi(ba.split()[0]) >= 26 else midi(ba.split()[0]) + 12, n, plato); coro(p, t, vs, ti or d, voz * v, .03, .5); tenido(p, t, vs + ' ' + str_(midi(vs.split()[0]) + 12), (ti or d) + .2, .36 * v, .04, 3300, rel=.4)
def str_(m): return 'C C# D Eb E F F# G Ab A Bb B'.split()[m % 12] + str(m // 12 - 1)
def sube(p, t0, t1, L, v0=.35, v1=.62, forma=1.): L = L.split(); n = len(L); [arcos(p, t0 + (t1 - t0) * (i / n) ** forma, w, v0 + (v1 - v0) * i / n, .085, .35 * (-1) ** i) for i, w in enumerate(L)]
def pinchos(p, t, w, k, u=.5): una(p, t, 'laud', w, .55 + .25 * u, .9, .4 * (-1) ** k, 1.15, pista='tema'); una(p, t, 'pizz', midi(w) - 12, .65, .3, .2 * (-1) ** k, 1., pista='arcos'); p.pon(t, S.cajita(midi(w) + 12, v=.7), .13, .4 * (-1) ** k, nave=.5, eco=.2, pista='brillos')
CRUZA = dict(tema=0, organo=-4, guitarra=-4, piano=-6, arcos=-4, cuerdas=-11, coro=-10, brillos=-11, cajita=-7); PEGAN = dict(tambores=0, bronces=-4, grave=-5, platos=-11, redoble=-11, aire=-12, caja=-14)
def mezcla(p, GO, e, v, nombre, lento=.375, mas=None, funde=1.2, fondo=None):    # lo que canta deja sitio a los golpes; el juego, por encima
    F, m = p.fin, mas or {}; c = bus(p, {k: x + m.get(k, 0) for k, x in CRUZA.items()}, sala=1.1, nave=3.3, eco=lento, oscuro=1.8, curva=CANTA); g = bus(p, {k: x + m.get(k, 0) for k, x in PEGAN.items()}, sala=1.1, nave=3.6, oscuro=1.8, curva=PEGA); y = respira(c, GO) + g; L = [y]
    if e.pistas: L.append(bus(e, dict(web=v), sala=1., nave=3., oscuro=1.8, curva=LIMPIO))
    if fondo is not None: L.append(fondo)
    PARTES[nombre] = y, L[1] if e.pistas else y * 0; return remata(junta(F, *L), F, -14.5, funde)


# ================================================================ 1. El gran apagón
# El Sol aprieta, la ciudad canta y se va quedando sin notas, casa a casa. Un rato de nada, una vela y un piano. Y con el libro abierto, otra vez todos.
def apagon_():
    F = G['FIN1']; H, TI, CI, AP, NA, LI, NO, PA, EX, SA, CR = (G[k] for k in ('HIT1', 'TITULO1', 'CIUDAD1', 'APAGA1', 'NADA1', 'LIBRO1', 'NOMBRE1', 'PAGINA1', 'EXAMEN1', 'SALTO1', 'CIERRE1')); p = Clip(F, 0., Q); b_ = lambda t: t / Q
    tenido(p, .02, 'D2 A2 D3', H - .12, .42, .5, 1500, rel=.06, din=((0, .3), (1, 1))); tenido(p, .3, 'Eb4 A4', H - .4, .26, .5, 2600, rel=.05, din=((0, .2), (1, 1))); redoble(p, .5, H, .03, .5, Q / 8); retira(p, H - .02, 1.3, .8)
    golpe_(p, H, 'D1 D2 A2', .5, .95, 'D1', 4, .4); cae_(p, TI, 'Dm', 1.7, 1., ti=1.6); dice(p, b_(TI), 'D5:1.5 E5:.5 F5:1 A5:1', 'trompa violines agudos laud consola'); corre_(p, TI, 'D4 F4 A4 D5', 16, .5, oct_=True); [tambores(p, TI + o, v, 2) for o, v in ((.75, .5), (1.5, .65), (1.75, .55))]; retira(p, CI - .02, .3, .3)
    # la ciudad encendida: piano y laúd. Y luego, una luz menos en cada nota
    compas(p, CI, 'Bb', 4, .3, 'Bb5:1.5 A5:.5 F5:1 D5:1', 'piano laud celesta', tam=((0, .6),)); tenido(p, AP, 'C#4 E4 G4 A4', NA - AP - .06, .30, .1, 2600, rel=.04, din=((0, 1), (.8, .45), (1, .2)))
    for k, w in enumerate('A5 G5 F5 E5 D5 C#5 Bb4 A4'.split()): t = AP + .25 * k; pinchos(p, t, w, k, .5 - .05 * k); tambores(p, t, .42 + .06 * k, 2); p.pon(t, S.madera(760 - 55 * k), .30, .4 * (-1) ** k, sala=.4, nave=.2, pista='caja'); p.pon(t, web('taco') * .5, .25, .4 * (-1) ** k, pista='caja')
    d = 1.25; n = int(d * SR); u = np.arange(n) / n; f = 155 * 2 ** (-3.2 * u ** .8); p.pon(NA - .12, filtro(S.osc('sierra', f) * .6 + S.osc('p50', f * 2.004) * .3, 'low', 900, 2) * (1 - u) ** 1.3, .22, nave=.35, pista='aire'); tambores(p, NA, .8, 3); suelo(p, NA, 'D2', .9, 1.1)      # la central, que se para
    # la vela: prende una cerilla y el piano se queda solo
    p.pon(LI - .30, ruido(.34, .10, 1800, 7600, 21), .20, .15, sala=.3, nave=.1, pista='aire'); p.pon(LI - .02, S.soplo(.5, 300, 2400, .7), .12, .1, sala=.3, pista='aire'); tenido(p, LI, 'D3 A3', 3.9, .16, .6, 1200, rel=.5); dice(p, b_(LI), 'D5:1 E5:.5 F5:.5 A5:1', 'piano', .95); [p.uno(b_(LI) + i / 2, w, .34, 1.2, 'fieltro', pista='piano', pan=-.2, sala=.2, nave=.35) for i, w in enumerate('D3 A3 D4 F4 A3 D4'.split())]
    for k, (t, w) in enumerate(zip(G['SALTAN1'], 'F5 G5 Bb5 A5'.split())): pinchos(p, t, w, k, .4 + .15 * k); p.pon(t - .17, S.soplo(.2, 600, 5200, 1.2), .16, .3 * (-1) ** k, sala=.25, pista='aire'); una(p, t, 'fieltro', ('Bb2', 'C3', 'G2', 'A2')[k], .5, 1.1, -.2, 1.1, pista='piano'); tambores(p, t, .22 + .08 * k, 1)
    sube(p, NO - .5, NO, 'A4 C#5 E5 G5', .4, .6); redoble(p, NO - .75, NO, .03, .30, Q / 8); retira(p, NO - .02, .8, .5)
    cae_(p, NO, 'Dm', 1.7, .85, 3, .28, ti=1.8); compas(p, NO, 'Dm', 4, .7, 'D5:1.5 E5:.5 F5:1 A5:1', 'violines laud trompa piano'); compas(p, NO + 2, 'C', 2, .7, 'G5:1 E5:1', 'violines laud trompa piano')
    # el juego: tres compases para la página, y cuatro acordes hasta el salto
    for k, (t, ac, n, me, u) in enumerate(((PA, 'Bb', 4, 'F5:1.5 D5:.5 Bb5:1 A5:1', .62), (PA + 2, 'F', 4, 'A5:1.5 G5:.5 F5:1 C5:1', .55), (PA + 4, 'C', 4, 'G5:1.5 F5:.5 E5:1 G5:1', .7), (EX, 'Gm', 4, 'Bb5:1.5 A5:.5 G5:1 D5:1', .62), (EX + 2, 'A', 2, 'C#5:1 E5:1', .75))): compas(p, t, ac, n, u, me, 'laud violines clarinete' if k < 3 else 'laud violines trompa'); platillo(p, t, .12, 1.2, .3 * (-1) ** k)
    j = SA + cuando('saltoap', 'salta') + .03; [p.uno(b_(SA) + i / 2, w, .42, .4, 'pizz', pista='arcos', pan=.4 * (-1) ** i, sala=.3) for i, w in enumerate('D3 A3 D4'.split())]; tenido(p, SA, 'D3 A3 E4', j - SA - .06, .22, .2, 1700, rel=.05); retira(p, j - .02, .6, .6)
    cae_(p, j, 'Bb', 1.2, .85, 3, .3); sube(p, j, CR, 'Bb3 D4 F4 Bb4 D4 F4 Bb4 D5 E4 G4 C5 E5'); dice(p, b_(j), 'F5:.75 G5:.25 Bb5:.75 C6:.9', 'violines trompa laud')
    # la rana y su vela
    compas(p, CR, 'A', 2, .75, 'C#5:1 E5:1', 'violines trompa laud'); redoble(p, CR, CR + 1, .05, .5, Q / 8); retira(p, CR + .98, .7, .6); t = CR + 1; cae_(p, t, 'D', 1.9, 1.); compas(p, t, 'D', 4, 1., 'D5:1.5 E5:.5 F#5:1 A5:1', 'violines agudos trompa laud consola piano')
    t = CR + 3; retira(p, t - .02, .35, .45); golpe_(p, t, 'D1 A1 D2 A2', 1.6, .9, 'D1', 3, .3); tenido(p, t, 'D3 A3 D4 F#4', 1.9, .30, .05, 2400, rel=1.); coro(p, t, 'D4 F#4 A4', 1.5, .32, .05, 1.2); dice(p, b_(t), 'D6:3', 'piano laud violines', .9, -12); brillo_(p, t + .12, 'A5 D6 F#6 A6', .15, .09)
    e = Clip(F, 0., 1.); planos(e, 1, .95, ('fugaz',)); e.pon(CR + 3, web('croa', dura=.95), 1.5, 0, pista='web'); n = int((F + .5) * SR); noche = piezas.grillos(n, -41) * np.interp(np.arange(n) / SR, (0, NA + .5, NA + 1.1, LI + 3, NO, CR + 2.6, CR + 3.6, 99), (0, 0, 1, .8, 0, 0, 1, 1))
    return mezcla(p, [(H, 1.), (TI, .8), (NO, .7), (j, .8), (CR + 1, .8), (CR + 3, .6)], e, -2, 'apagon', fondo=noche)


# ================================================================ 2. La dinamo
# Al tema le faltan notas: re, mi; re, mi, fa; re, mi, fa, la. Cada pieza trae la suya y más notas por pulso. Al darse la luz, entero y en mayor.
def dinamo_():
    F = G['FIN2']; P1, P2, P3 = G['PIEZA2']; PG, PI, LU, PO, TO = (G[k] for k in ('PAG2', 'PIDE2', 'LUZ2', 'PODER2', 'TODOS2')); p = Clip(F, 0., Q); b_ = lambda t: t / Q
    tenido(p, .02, 'D2 A2 D3', 3.7, .30, .5, 1200, rel=.3); [p.uno(b_(0) + i, w, .5, .4, 'pizz', pista='arcos', pan=.3 * (-1) ** i, sala=.35, nave=.2) for i, w in enumerate('D3 A2 D3 F3 E3 A2 C#3'.split())]
    for t, v in ((1.02, .85), (2.55, .65)): tambores(p, t, v, 4); p.pon(t, web('rayo', dura=1.5), .55 * v, .3 if t < 2 else -.4, pista='aire'); suelo(p, t, 'D2', .8, v); platillo(p, t, .18 * v, 1.4)
    dice(p, 3, 'D4:1 E4:2.5', 'clarinete grave', .9); retira(p, P1 - .02, .7, .4)
    TR = (('Dm', 'Bb', 2, 'D5:1 E5:3', 'laud clarinete', .32), ('Gm', 'F', 3, 'D5:1 E5:1 F5:2', 'laud clarinete violines', .52), ('Bb', 'Dm', 4, 'D5:1 E5:.5 F5:.5 A5:2', 'laud violines trompa', .74))
    for k, (t, (a1, a2, por, me, vo, u)) in enumerate(zip((P1, P2, P3), TR)):
        for o, n, ac in ((0, 2, a1), (1., 4, a2 if k else a1)):
            ba, vs = AC[ac]; Ba, V = ba.split(), vs.split(); fi = [Ba[2], V[0], V[1], V[2]]; suelo(p, t + o, Ba[0], n * Q * .85, .7 + .15 * k); tenido(p, t + o, vs, n * Q - .05, .18 + .05 * k, .1, 2000 + 400 * k, rel=.2); m = n * por
            for i in range(m): arcos(p, t + o + i * Q / por, midi(fi[i % 4]) + (12 if k == 2 and i % 8 > 3 else 0), (.36 + .10 * k) * (1 if i % por == 0 else .66), .10, .35 * (-1) ** i); una(p, t + o + i * Q / por, 'laud', fi[i % 4], .34 + .05 * k, .3, .3 * (-1) ** i, .8, pista='guitarra') if i % 2 == 0 else None
        tambores(p, t, .45 + .15 * k, 2); golpe_(p, t + 1, AC[a2 if k else a1][0], .8, .5 + .15 * k, None, 2 + k // 2, .14 + .06 * k); dice(p, b_(t + 1), me, vo, .9 + .06 * k); brillo_(p, t + 1.02, ('A5 D6 F6', 'C6 F6 A6', 'A5 D6 F6 A6')[k], .13)
        [tambores(p, t + 1 + o * Q, v * (.6 + .2 * k), 1 + k // 2) for o, v in ((1.5, .4), (3, .55))]; [p.pon(t + i * Q, S.madera(1150 + 180 * k), .16 + .04 * k, .35 * (-1) ** i, sala=.3, pista='caja') for i in range(6)]
    redoble(p, PG - .75, PG, .03, .35, Q / 8); retira(p, PG - .02, .8, .5)
    # las tres puestas. Un respiro, y a la manivela, que arranca pesada y se va embalando
    golpe_(p, PG, 'D1 D2 A2', 1.4, .7, 'D1', 3, .2); tenido(p, PG, 'D3 A3 D4', PI - PG, .22, .1, 1500, rel=.3); [p.uno(b_(PG) + i, w, .5, .5, 'pizz', pista='arcos', pan=.3 * (-1) ** i, sala=.35) for i, w in enumerate('D3 A2 D3 A2'.split())]; dice(p, b_(PG) + 1, 'D5:1 E5:.5 F5:.5', 'piano', .8)
    NO = 'A2 E3 A3 C#4 E3 A3 C#4 E4 A3 C#4 E4 G4 A3 C#4 E4 A4 C#4 E4 G4 A4 E4 G4 A4 C#5 E4 A4 C#5 E5 G4 A4 C#5 E5 A4 C#5 E5 G5 A4 C#5 E5 A5'.split(); n = len(NO); D = LU - PI
    for i, w in enumerate(NO): t = PI + .06 + (D - .1) * (i / n) ** .62; arcos(p, t, w, .36 + .32 * i / n, .085, .35 * (-1) ** i); i % 4 == 0 and tambores(p, t, .28 + .5 * i / n, 1 + i // 14); i % 2 == 0 and p.pon(t, S.madera(800 + 14 * i), .14 + .12 * i / n, -.3, sala=.3, pista='caja')
    tenido(p, PI + .2, 'A2 E3 G3', D - .3, .30, .8, 1700, rel=.05, din=((0, .2), (1, 1))); tenido(p, PI + 1.4, 'C#4 G4 A4', D - 1.5, .32, .8, 3000, rel=.05, din=((0, .2), (1, 1))); suelo(p, PI, 'A1', D - .15, .8); redoble(p, LU - 1.25, LU, .03, .55, Q / 8); retira(p, LU - .02, 1.2, .8)
    cae_(p, LU, 'D', 2., 1.1, 4, .42, .48); compas(p, LU, 'D', 4, 1., 'D5:1.5 E5:.5 F#5:1 A5:2', 'violines agudos trompa laud consola piano'); compas(p, LU + 2, 'G', 1, .6); brillo_(p, LU + .1, 'A5 D6 F#6 A6 D7', .18); retira(p, PO - .02, .4, .4)
    # su poder: la cuerda tensa hasta que baja la palanca, y un corazón que arranca
    s0 = next(a - s for t, a, s, _ in G['PLANO2'] if t == 'enciende'); PA = s0 + cuando('enciende', 'estalla'); RA = G['RAYO2']; PO = s0 + cuando('enciende', 'poder'); golpe_(p, PO + .05, 'Eb1 Eb2 Bb2', .9, .7, None, 3, .2); tenido(p, PO + .05, 'Eb4 G4 Bb4', .9, .26, .05, 2600, rel=.3)
    tenido(p, PO + 1., 'A3 C#4 G4', RA - PO - 1.08, .30, .5, 2800, rel=.04, din=((0, .25), (1, 1))); suelo(p, PO + 1., 'A1', RA - PO - 1.1, .7); k = 0; t = PO + 1.; paso = .25
    while t < RA - .05: arcos(p, t, ('A3', 'C#4', 'A3', 'G3', 'A3', 'C#4', 'E4', 'C#4')[k % 8], .34 + .02 * k, .08, .3 * (-1) ** k); k += 1; t += paso if t < PA else .125
    redoble(p, PA, RA, .04, .5, Q / 8); retira(p, RA - .02, .7, .7); golpe_(p, RA, 'D1 D2 A2 D3', 1., 1.05, 'D1', 4, .4); coro(p, RA, 'D4 F4 A4', 1., .4, .03, .4)
    for k, t in enumerate(sorted({s0 + a for a, n, *_ in sucesos('enciende')['sones'] if n == 'taco'})):      # el corazón late cuando late en la imagen
        if RA + .3 < t < TO - .1: tambores(p, t, .75 + .06 * k, 3); tambores(p, t + .18, .45 + .05 * k, 2); suelo(p, t, 'D2', .3, .9)
    tenido(p, RA + .1, 'D3 A3 D4', TO - RA - .15, .24, .2, 1700, rel=.15); retira(p, TO - .02, .5, .5)
    # y los cuatro con luz
    cae_(p, TO, 'G', .9, .85, 3, .3); compas(p, TO, 'G', 2, .85, 'B4:.5 D5:.5 G5:1', 'violines trompa laud'); cae_(p, TO + 1, 'A', .9, .9, 3, .3); compas(p, TO + 1, 'A', 2, .95, 'C#5:.5 E5:.5 A5:1', 'violines agudos trompa laud'); redoble(p, TO + 1.25, TO + 2, .05, .5, Q / 8); retira(p, TO + 1.98, .5, .5)
    t = TO + 2; cae_(p, t, 'D', 2., 1.05, 4, .4, ti=2.); dice(p, b_(t), 'D5:.75 E5:.25 F#5:.5 A5:3', 'violines agudos trompa laud piano consola'); brillo_(p, t + .8, 'A5 D6 F#6 A6 D7', .16, .07); [p.uno(b_(t) + 1.5 + i / 2, w, .42, 1.4, 'fieltro', pista='piano', sala=.2, nave=.35) for i, w in enumerate('D3 A3 D4 F#4 A4 D5'.split())]
    e = Clip(F, 0., 1.); planos(e, 2, .95); return mezcla(p, [(1.02, .5), (P1 + 1, .4), (P2 + 1, .5), (P3 + 1, .6), (LU, 1.), (PO + .05, .5), (RA, 1.), (TO, .6), (TO + 1, .5), (TO + 2, .8)], e, -1, 'dinamo')


# ================================================================ 3. Sacados de sus novelas
# A seis por ocho y con un órgano de iglesia: un compás para cada uno. Los de Verne traen a los marineros; los más antiguos, el laúd; y los inventores, todo lo que quede.
def tubo(m, d, v=.5, desvia=0.):                                            # un tubo por cada registro, y el soplo con el que arrancan
    n = int((d + .22) * SR); t = np.arange(n) / SR; f = hz(m) * 2 ** (desvia / 1200); x = sum(a * np.sin(2 * np.pi * f * r * t + r * 1.7) * np.minimum(1, t / (.05 / r ** .4)) for r, a in ((.5, .45), (1, 1.), (2, .75), (3, .26), (4, .42), (6, .10), (8, .16)) if f * r < 9000)
    g = np.random.default_rng(int(midi(m) * 10)); x += filtro(g.standard_normal(n), 'band', [min(6000, f * 2), min(9000, f * 5)]) * np.exp(-t / .03) * .5; return x * .16 * v * np.where(t < d, 1, np.exp(-(t - d) / .05)) * np.minimum(1, t / .006)
def organo(p, t, L, d, v=.5): [(p.pon(t, tubo(w, d, v, -4), 1., -.4, sala=.2, nave=.55, pista='organo'), p.pon(t, tubo(w, d, v, 4), 1., .4, sala=.2, nave=.55, pista='organo')) for w in L.split()]
def novelas_():
    F = G['FIN3']; q = .25; P0, C, TI, VU, EN = (G[k] for k in ('POD3', 'C3', 'TITULO3', 'VUELVE3', 'ENCIENDE3')); p = Clip(F, P0, q); b_ = lambda t: (t - P0) / q
    organo(p, .05, 'D2 A2', TI - .4, .55); suelo(p, .05, 'D2', TI - .4, .8); tenido(p, .1, 'D3 A3', TI - .4, .22, .6, 1400, rel=.2)
    for i, (t, w) in enumerate(zip(G['ASOMAN3'], 'D4 F4 A4 D5 D4 G4 Bb4 D5 E4 G4 C#5 E5 A4 C#5 E5 A5'.split())): u = i / 15; pinchos(p, t, w, i, u); organo(p, t, w, .13, .5 + .3 * u); tambores(p, t, .2 + .4 * u, 1 + (i % 4 == 0))
    redoble(p, TI - 1.1, TI, .03, .5, .0625); retira(p, TI - .02, 1., .7); cae_(p, TI, 'Dm', 1.2, 1., ti=1.2); organo(p, TI, 'D2 A2 D3 F3 A3 D4', 1.15, .9); redoble(p, P0 - .5, P0, .06, .5, .0625); retira(p, P0 - .02, .35, .5)
    CO = (('Dm', 'D5:2 A4:1 D5:2 F5:1'), ('Bb', 'F5:2 D5:1 Bb4:2 D5:1'), ('Gm', 'G5:2 D5:1 Bb5:2 A5:1'), ('A', 'G5:2 E5:1 C#5:2 E5:1'), ('F', 'F5:2 C5:1 A5:2 F5:1'), ('C', 'G5:2 E5:1 C5:2 E5:1'), ('Dm', 'F5:2 D5:1 A5:2 F5:1'), ('A', 'E5:2 C#5:1 A5:2 G5:1'), ('Dm', 'F5:1 E5:1 D5:1 A5:2 D5:1'), ('Gm', 'Bb5:1 A5:1 G5:1 D5:2 G5:1'), ('C', 'E5:1 F5:1 G5:1 C6:2 G5:1'), ('F', 'A5:1 G5:1 F5:1 C5:2 F5:1'), ('Bb', 'D6:2 Bb5:1 F5:2 Bb5:1'), ('Gm', 'Bb5:2 D6:1 G5:2 Bb5:1'), ('Eb', 'G5:2 Bb5:1 Eb6:2 Bb5:1'), ('A', 'C#6:2 A5:1 E6:2 C#6:1'))
    VO = ('laud violines clarinete', 'laud trompa violines', 'laud celesta violines', 'laud violines agudos trompa consola')
    for k, (ac, me) in enumerate(CO):
        t = P0 + C * k; s, u = k // 4, k / 15; ba, vs = AC[ac]; Ba, V = ba.split(), vs.split(); v = .62 + .34 * u; bramido(p, t, ba, 1.1 if s == 3 else .8, v * (.8 if s in (0, 2) else 1.)); tambores(p, t, .62 + .34 * u, 2 + (s > 0) + (s > 2)); platillo(p, t, .12 + .14 * u, 1.2, .3 * (-1) ** k); k and retira(p, t - .02, .3, .28 + .1 * u)
        organo(p, t, f'{Ba[1]} {Ba[2]} {vs}', .42 if s in (1, 3) else 1.3, (.75, .5, .45, .8)[s]); s in (1, 3) and organo(p, t + .75, vs, .42, (.0, .45, 0, .7)[s]); [tambores(p, t + o * q, x * (.7 + .4 * u), 1 + (s > 1)) for o, x in ((3, .55), (5, .42), *(((2, .3),) if s else ()))]
        for i in range(6): p.uno(6 * k + i, (Ba[1], V[0], V[1], Ba[2], V[1], V[2])[i], .5 + .1 * u, .8, 'pizz', pista='arcos', pan=.3 * (-1) ** i, sala=.3); i % 3 and [una(p, t + i * q + .012 * j, 'guitarra', w, .36 + .12 * u, .2, .35, 1., pista='guitarra') for j, w in enumerate(V)]
        corre_(p, t, f'{V[0]} {V[1]} {V[2]} {V[1]}', 12, (.30, .42, .34, .56)[s], q / 2, oct_=s == 3); tenido(p, t, vs, C - .06, .18 + .14 * u, .08, 2200 + 900 * u, rel=.15); s in (0, 3) and coro(p, t, vs, 1.2, (.30, 0, 0, .44)[s], .04, .25); dice(p, 6 * k, me, VO[s], .9 + .12 * u)
    # la ciudad se vuelve a encender, ventana a ventana, y sale el sol en la tonalidad
    redoble(p, VU - .75, VU, .06, .6, .0625); retira(p, VU - .02, .9, .7); cae_(p, VU, 'G', .7, .95, 4, .35); organo(p, VU, 'G2 D3 G3 B3 D4', .7, .8); dice(p, b_(VU), 'B4:1 D5:1 G5:1', 'violines trompa laud'); ON = VU + 2.25
    for i, w in enumerate('A4 C#5 E5 A5 C#5 E5 A5 C#6'.split()): t = EN + i * .1875; pinchos(p, t, w, i, .5 + .06 * i); arcos(p, t, w, .5, .09, .3 * (-1) ** i); organo(p, t, w, .12, .5)
    golpe_(p, EN, AC['A'][0], 1.3, .8, None, 3, .25); tenido(p, EN, 'C#4 E4 A4', 1.4, .32, .1, 2800, rel=.1); redoble(p, ON - .75, ON, .05, .6, .0625); retira(p, ON - .02, .8, .7)
    cae_(p, ON, 'D', 2.6, 1.1, 4, .42, .48, ti=2.4); organo(p, ON, 'D2 A2 D3 F#3 A3 D4 F#4', 2.4, .9); dice(p, b_(ON), 'D5:2 E5:1 F#5:2 A5:7', 'violines agudos trompa laud consola'); corre_(p, ON, 'D4 F#4 A4 D5', 12, .55, .125, True); [tambores(p, ON + o, v, 3) for o, v in ((.75, .7), (1.25, .55), (1.5, .9))]; brillo_(p, ON + 1.52, 'A5 D6 F#6 A6 D7', .16, .07)
    e = Clip(F, 0., 1.)
    for i, k in enumerate(G['SALEN3']): a = P0 + i * C; x = web(k)[:, :int((C + .1) * SR)]; m = int(.09 * SR); x[:, -m:] *= np.linspace(1, 0, m); e.pon(a + .03, x, .9, pista='web'); web_en(e, a, 0, C, 'po-' + k, .8, menos=('poder', k))
    e.pon(ON + 1.5, web('croa', dura=.95), 1.3, .2, pista='web'); return mezcla(p, [(TI, .9), *((P0 + C * k, .4) for k in range(16)), (VU, .8), (ON, 1.)], e, 0, 'novelas', .375)


# ================================================================ 4. El espectro
# Cada banda, más notas en cada pulso y una octava más arriba. La que no es luz va por debajo de todas: dos masas que chirrían hasta fundirse.
def espectro_():
    F = G['FIN4']; TI, B0, D, RE, GR, FU = (G[k] for k in ('TITULO4', 'BANDAS4', 'C4', 'REV4', 'GRAVI4', 'FUNDE4')); p = Clip(F, 0., Q); b_ = lambda t: t / Q; LZ = RE + G['LUZ4']
    p.pon(.02, desliza(TI - .02, ((0, 'D2'), (.35, 'D3'), (1, 'D6')), lambda x: np.sin(x) + .3 * np.sin(2 * x) + .12 * np.sin(3 * x), ((0, .3), (.8, .8), (1, 1))), .22, nave=.3, pista='aire'); sube(p, 0, TI, 'D3 A3 D4 F4 A4 D5 F5 A5 D6', .3, .55, .8); redoble(p, .25, TI, .03, .5, Q / 8); retira(p, TI - .02, .8, .7)
    cae_(p, TI, 'Dm', 1.4, .95, ti=1.3); dice(p, b_(TI), 'D5:.75 E5:.25 F5:.5 A5:1.5', 'trompa violines laud consola'); brillo_(p, TI + .5, 'A5 D6 F6 A6', .15); retira(p, B0 - .02, .8, .6)
    # las seis bandas: acorde, notas por pulso, quién hormiguea y en qué octava, la melodía y quién la dice
    BA = (('Dm', 1, 'chelos', -24, 'D5:1.5 E5:.5 F5:1 A5:2.8', 'grave chelos', .30), ('Bb', 2, 'guitarra', -12, 'D5:1.5 F5:.5 Bb5:1 A5:2.8', 'chelos trompa', .42), ('F', 3, 'arpa', 0, 'C5:1.5 F5:.5 G5:1 A5:2.8', 'laud violines vibrafono', .55), ('Gm', 4, 'violas', 0, 'Bb5:1.5 A5:.5 G5:1 D6:2.8', 'violines trompa laud', .7), ('Eb', 6, 'celesta', 12, 'Bb5:1.5 G5:.5 Eb6:1 D6:2.8', 'violines celesta agudos', .82), ('A', 8, 'consola', 12, 'C#6:1.5 E6:.5 G6:1 E6:2.8', 'violines consola trompa agudos', 1.))
    for k, (ac, por, ins, tr, me, vo, u) in enumerate(BA):
        t = B0 + D * k; ba, vs = AC[ac]; Ba, V = ba.split(), vs.split(); golpe_(p, t, ba, 1.3, .55 + .4 * u, None, 2 + (k > 1) + (k > 3), .12 + .2 * u); tenido(p, t, vs, D - .08, .16 + .14 * u, .15, 1600 + 450 * k, rel=.2); k > 2 and coro(p, t, vs, D - .2, .16 + .22 * u, .06, .3); suelo(p, t + 1.5, Ba[0], 1.2, .6 + .3 * u); tambores(p, t + 1.5, .4 + .45 * u, 2 + (k > 3)); [tambores(p, t + o * Q, v * (.5 + .4 * u), 1) for o, v in ((1.5, .5), (4.5, .5), (5.5, .6)) if k > 1]
        L = [V[0], V[1], V[2], str_(midi(V[0]) + 12), V[2], V[1]] if por in (3, 6) else [V[0], V[1], V[2], str_(midi(V[0]) + 12)]; n = 6 * por; vv = {'chelos': .7, 'guitarra': .62, 'arpa': .55, 'violas': .5, 'celesta': .42, 'consola': .34}[ins]
        for i in range(n):
            w = midi(L[i % len(L)]) + tr; s = t + i * Q / por; pan = .5 * np.sin(2 * np.pi * i / max(4, por * 2)); ac_ = 1. if i % por == 0 else .72
            if ins == 'violas': arcos(p, s, w, vv * ac_, .085, pan)
            else: una(p, s, ins, w, vv * ac_, Q / por * (1.6 if ins != 'consola' else .8), pan, 1.15 if ins != 'consola' else .7, nave=.35, pista={'chelos': 'arcos', 'guitarra': 'guitarra', 'consola': 'brillos'}.get(ins, 'brillos'), **({'atq': .02, 'rel': .3} if ins == 'chelos' else {}))
            if k == 5 and i % 2 == 0: arcos(p, s, w - 12, .5 * ac_, .07, -pan)
        dice(p, b_(t), me, vo, .9 + .1 * u); brillo_(p, t + 1.55, ' '.join(str_(midi(w) + 24) for w in V), .07 + .06 * u, .05); retira(p, t + D - .02, .45, .3 + .06 * k)
    redoble(p, RE - 1., RE, .05, .5, Q / 8)
    # Newton: la cápsula, conteniendo el aliento, y la luz
    tambores(p, RE, .6, 2); tenido(p, RE + .02, 'A3 C#4 G4', LZ - RE - .1, .32, .1, 2600, rel=.04, din=((0, .3), (1, 1))); suelo(p, RE, 'A1', LZ - RE - .1, .8); sube(p, RE + .1, LZ, 'A3 C#4 E4 G4 A4 C#5 E5 G5 A5 C#6 E6 G6', .3, .6, .75); redoble(p, LZ - 1., LZ, .03, .6, Q / 8); retira(p, LZ - .02, 1.1, .8)
    cae_(p, LZ, 'D', 2.2, 1.1, 4, .42, .48, ti=2.3); dice(p, b_(LZ), 'D5:1.5 E5:.5 F#5:1 A5:2', 'violines agudos trompa laud consola'); corre_(p, LZ, 'D4 F#4 A4 D5', 20, .52, oct_=True); [tambores(p, LZ + o, v, 2) for o, v in ((.75, .5), (1.25, .7), (2., .7), (2.25, .5))]; brillo_(p, LZ + .1, 'A5 D6 F#6 A6 D7', .18); r = LZ + 2.5; tenido(p, r, 'D4 G4 B4', GR - r - .05, .28, .1, 2400, rel=.4); suelo(p, r, 'G1', GR - r - .1, .8); dice(p, b_(r), 'B5:1 A5:.5 G5:1.5 F#5:2', 'violines laud piano', .85); [p.uno(b_(r) + i / 2, w, .4, 1.2, 'fieltro', pista='piano', sala=.2, nave=.35) for i, w in enumerate('G2 D3 G3 B3 D4 B3 G3 D3'.split())]; retira(p, GR - .02, .9, .5)
    # las ondas gravitacionales: el mismo chirrido que las de verdad, con la frecuencia como el tiempo que falta elevado a menos tres octavos
    n = int((FU - GR) * SR); s = 1 - np.arange(n) / n; f = np.minimum(40 * np.maximum(s, 1e-4) ** -.375, 420); x = 2 * np.pi * np.cumsum(f) / SR; a = (.25 + .75 * (1 - s) ** 1.6) * np.minimum(1, np.arange(n) / 2400) * np.minimum(1, s / .004); p.pon(GR, (np.sin(x) + .5 * np.sin(2 * x) + .3 * np.sin(3 * x) + .16 * np.sin(5 * x)) * a, .5, nave=.25, pista='grave'); p.pon(GR, np.sin(2 * x) * a, .10, nave=.5, pista='aire')
    tenido(p, GR + .1, 'D2 A2 Eb3', FU - GR - .2, .30, 1., 1300, rel=.04, din=((0, .3), (1, 1))); ph = np.cumsum(f) / SR; k0 = 0
    for k in range(1, int(ph[-1]) + 1):                                     # un golpe por vuelta, mientras se puedan contar
        i = int(np.searchsorted(ph, k * 8)); t = i / SR
        if i >= n or t - k0 < .055: break
        tambores(p, GR + t, .3 + .5 * t / (FU - GR), 1 + (t > 1.5)); k0 = t
    redoble(p, FU - .9, FU, .03, .6, Q / 8); retira(p, FU - .02, 1.4, .9)
    golpe_(p, FU, 'D1 D2 A2 D3', 2.6, 1.15, 'D1', 4, .45); coro(p, FU, 'D4 F4 A4', 1.9, .5, .03, .6); tenido(p, FU, 'D4 F4 A4 D5', 1.95, .40, .04, 3200, rel=.4); dice(p, b_(FU), 'D5:1.5 E5:.5 F5:1 A5:1', 'violines trompa laud consola agudos'); [tambores(p, FU + o, v, 3) for o, v in ((.42, .5), (.9, .38), (1.45, .28))]; t = FU + 2; golpe_(p, t, 'D1 A1 D2 A2', 1.6, .75, 'D1', 3, .25); tenido(p, t, 'D3 A3 D4 F#4', 1.7, .32, .05, 2500, rel=.8); coro(p, t, 'D4 F#4 A4', 1.5, .32, .05, 1.); dice(p, b_(t), 'D6:3', 'piano laud violines', .9, -12); brillo_(p, t + .1, 'A5 D6 F#6 A6', .15, .09)
    e = Clip(F, 0., 1.); planos(e, 4, 1.); return mezcla(p, [(TI, .8), *((B0 + D * k, .4) for k in range(6)), (LZ, 1.), (FU, 1.), (FU + 2, .5)], e, -2, 'espectro', mas=dict(grave=1))


# ================================================================ 5. Las tres monedas
# Un vals de caja de música. La perseida lo toca en la feria; el prisma lo abre en arpegios; el eclipse lo deja a oscuras y lo devuelve entero.
def vals(p, t, ac, u, me='', vo='', caja=True, n=3):                        # un compás de tres por cuatro
    ba, vs = AC[ac]; Ba, V = ba.split(), vs.split(); suelo(p, t, Ba[0], 1.1, .5 + .4 * u); una(p, t, 'pizz', Ba[1], .62 + .1 * u, .5, -.1, 1.2, pista='arcos'); tambores(p, t, .24 + .5 * u, 1 + (u > .4) + (u > .8))
    for o in (1, 2)[:n - 1]: [una(p, t + o * Q + .012 * j, 'guitarra', w, .36 + .16 * u, .28, .3, 1., pista='guitarra') for j, w in enumerate(V)]; [una(p, t + o * Q, 'pizz', w, .40 + .1 * u, .2, -.3, .8, pista='arcos') for w in V[:2]]; u > .5 and tambores(p, t + o * Q, .3 * u, 1)
    if caja: [p.pon(t + i * Q / 2, S.cajita(midi((V + [V[1], V[2], V[1]])[i]) + 12, v=.7), .15, .3 * (-1) ** i, nave=.4, eco=.2, pista='cajita') for i in range(2 * n)]
    tenido(p, t, vs, n * Q - .05, .14 + .16 * u, .12, 1800 + 1300 * u, rel=.25); u > .6 and corre_(p, t, f'{V[0]} {V[1]} {V[2]} {V[1]}', 4 * n, .24 + .28 * u, Q / 4, u > .85); u > .7 and coro(p, t, vs, n * Q - .1, .14 + .22 * u, .05, .3); me and dice(p, t / Q, me, vo, .88 + .16 * u)
def monedas_():
    F = G['FIN5']; C, TI, PE, PR, EC, CR = G['CAEN5'], *(G[k] for k in ('TITULO5', 'PER5', 'PRI5', 'ECL5', 'CIERRE5')); p = Clip(F, 0., Q); LUZ = {m: a + G['PIDE5'][m]['abre'] + .75 + x for m, a, x in (('perseida', PE, 0), ('prisma', PR, .3), ('eclipse', EC, 1.1))}
    for k, (t, w, ac) in enumerate(zip(C, 'D5 F#5 A5'.split(), ('D1 D2 A2', 'B0 B1 F#2', 'G1 D2 G2'))): t = max(t, .02); golpe_(p, t, ac, .45, .62 + .1 * k, None, 2 + k // 2, .16); pinchos(p, t, w, k, .8); una(p, t, 'glock', midi(w) + 12, .5, 1., .3 * (k - 1), 1., nave=.5, pista='brillos')
    retira(p, TI - .02, .4, .5); cae_(p, TI, 'D', 1.3, .95, ti=1.4); vals(p, TI, 'D', .9, 'A5:2 F#5:1', 'violines trompa laud piano'); vals(p, TI + 1.5, 'A', .7, 'G5:1 E5:1 C#5:1', 'violines laud piano')
    def espera(m, t0, t1, L, u0, u1): sube(p, t0, t1, L, .3, .6, .85); redoble(p, t1 - 1., t1, .03, .5, Q / 8); retira(p, t1 - .02, 1., .75)
    # la perseida: la caja de música, a su aire
    for k, (ac, me) in enumerate((('D', 'D5:1 E5:.5 F#5:.5 A5:1'), ('G', 'B5:1 A5:.5 G5:.5 D5:1'), ('A7', 'E5:1 F#5:.5 G5:.5 C#5:1'))): vals(p, PE + 1.5 * k, ac, .25 + .1 * k, me, 'laud piano cajita' if k else 'laud piano cajita clarinete')
    t = LUZ['perseida']; vals(p, t - 1, 'A7', .4, '', '', n=2); espera('perseida', t - 1, t, 'A3 C#4 E4 G4 A4 C#5 E5 G5', .3, .6); cae_(p, t, 'D', 1.3, .9, 3, .3); vals(p, t, 'D', .85, 'D5:1 F#5:.5 A5:1.5', 'violines trompa laud piano'); vals(p, t + 1.5, 'G', .6, 'B5:1 A5:.5 G5:.5 B5:1', 'violines laud piano'); vals(p, t + 3, 'A', .45, 'A5:1', 'violines laud', n=1); retira(p, PR - .02, .4, .4)
    # el prisma: un arpegio que se abre, y luego todos los colores
    for k, (ac, me) in enumerate((('Bm', 'F#5:1 E5:.5 D5:.5 B4:1'), ('G', 'D5:1 E5:.5 G5:.5 B5:1'), ('D', 'A5:1 F#5:.5 E5:.5 D5:1'), ('G', 'B5:1 G5:.5 A5:.5 B5:1'))):
        s = PR + 1.5 * k; vals(p, s, ac, .38 + .08 * k, me, 'laud violines vibrafono' if k < 2 else 'laud violines celesta trompa'); V = AC[ac][1].split(); [una(p, s + i * .125, 'arpa', midi(V[(i if i < 6 else 12 - i) % 3]) + 12 * ((i if i < 6 else 12 - i) // 3), .46, .9, -.6 + .1 * i, 1., nave=.45, eco=.15, pista='brillos') for i in range(12)]
    t = LUZ['prisma']; vals(p, t - 1.5, 'A7', .6, 'C#6:1 A5:.5 G5:.5 E5:1', 'violines trompa'); espera('prisma', t - 1.5, t, 'A3 C#4 E4 A4 C#4 E4 A4 C#5 E4 A4 C#5 E5', .3, .6); cae_(p, t, 'D', 1.4, .95, 4, .36); vals(p, t, 'D', .95, 'D5:1 F#5:.5 A5:1.5', 'violines agudos trompa laud consola'); [p.pon(t + .05 + i * .07, S.cajita(w, v=.7), .15, -.6 + .2 * i, nave=.6, eco=.3, pista='brillos') for i, w in enumerate('D6 E6 F#6 A6 B6 D7 E7'.split())]; vals(p, t + 1.5, 'Bm', .8, 'F#5:1 D5:.5 E5:.5 F#5:1', 'violines trompa laud'); retira(p, EC - .02, .5, .5)
    # el eclipse: el vals en menor, cada vez más hondo y con menos gente, hasta que no queda más que el corazón
    for k, (ac, me, vo) in enumerate((('Dm', 'D5:1 E5:.5 F5:.5 A5:1', 'laud piano cajita'), ('Bb', 'F5:1 E5:.5 D5:.5 Bb4:1', 'chelos piano'), ('Gm', 'D5:1.5 Bb4:1.5', 'grave clarinete'))): vals(p, EC + 1.5 * k, ac, .42 - .1 * k, me, vo, caja=k < 2)
    t = LUZ['eclipse']; a = EC + 4.5; tenido(p, a, 'D2 A2 Eb3', t - a - .1, .34, .8, 1500, rel=.04, din=((0, .4), (.6, .7), (1, 1))); coro(p, a, 'D4 Eb4 A4', 1.6, .24, .6, .8); [tambores(p, a + .75 * i, .4 + .07 * i, 2 + (i > 3)) for i in range(int((t - a - .1) / .75) + 1)]; tenido(p, t - 1.9, 'C#4 G4 A4', 1.8, .34, .8, 3000, rel=.04, din=((0, .2), (1, 1))); suelo(p, a, 'D2', 2., .8); suelo(p, t - 1.9, 'A1', 1.75, .9)
    sube(p, t - 1.5, t, 'A3 C#4 E4 G4 C#4 E4 G4 A4 E4 G4 A4 C#5 G4 A4 C#5 E5 A4 C#5 E5 G5', .32, .66, .85); redoble(p, t - 1.5, t, .03, .62, Q / 8); retira(p, t - .02, 1.4, .9); cae_(p, t, 'D', 1.4, 1.15, 4, .45, .5); vals(p, t, 'D', 1., 'D5:1 E5:.5 F#5:.5 A5:1', 'violines agudos trompa laud consola piano', caja=False); cae_(p, t + 1.5, 'G', 1.3, .85, 3, .3); vals(p, t + 1.5, 'G', 1., 'B5:1 A5:.5 G5:.5 B5:1', 'violines agudos trompa laud consola', caja=False); redoble(p, CR - .5, CR, .05, .5, Q / 8); retira(p, CR - .02, .5, .5)
    # las tres, dando vueltas alrededor de la rana
    cae_(p, CR, 'A', 1.3, .85, 3, .3); vals(p, CR, 'A', .95, 'C#6:1 B5:.5 A5:.5 E5:1', 'violines trompa laud piano'); cae_(p, CR + 1.5, 'D', 1.4, 1., 4, .38); vals(p, CR + 1.5, 'D', 1., 'F#5:1 A5:1 D6:1', 'violines agudos trompa laud consola piano'); t = CR + 3; retira(p, t - .02, .35, .45); golpe_(p, t, 'D1 A1 D2 A2', 2., .9, 'D1', 3, .32); tenido(p, t, 'D3 A3 D4 F#4', 2.2, .30, .05, 2400, rel=1.); coro(p, t, 'D4 F#4 A4', 1.8, .32, .05, 1.2); dice(p, t / Q, 'D6:4', 'violines laud', .85, -12); [p.pon(t + .25 + i * .25, S.cajita(w, v=.7), .17, .3 * (-1) ** i, nave=.5, eco=.25, pista='cajita') for i, w in enumerate('D6 A5 F#5 A5 D6 A5 F#5 D5 A4 D5'.split())]
    e = Clip(F, 0., 1.); planos(e, 5, 1., ('croa',)); e.pon(CR + 3, web('croa', dura=.95), 1.5, 0, pista='web'); return mezcla(p, [(TI, .7), (LUZ['perseida'], .8), (LUZ['prisma'], .9), (LUZ['eclipse'], 1.), (LUZ['eclipse'] + 1.5, .5), (CR, .5), (CR + 1.5, .7), (CR + 3, .6)], e, -1, 'monedas')


PARTES = {}
CLIPS = {'apagon': apagon_, 'dinamo': dinamo_, 'novelas': novelas_, 'espectro': espectro_, 'monedas': monedas_}
if __name__ == '__main__':
    os.makedirs(sys.argv[1], exist_ok=True)
    for k in sys.argv[2:] or CLIPS: y = CLIPS[k](); guarda(y, f'{sys.argv[1]}/{k}.wav'); print(f'{k}: {y.shape[1] / SR:.2f} s, {sonoridad(y):.1f} LUFS, pico {20 * np.log10(np.abs(y).max()):.1f} dB', flush=True)
    if os.environ.get('MIDE'):
        for k, (a, b) in PARTES.items(): print(k, 'música / juego, por segundos:', ' '.join(f'{i}:{sonoridad(a[:, i * SR:(i + 1) * SR]):.0f}/{sonoridad(b[:, i * SR:(i + 1) * SR]):.0f}' for i in range(int(min(a.shape[1], b.shape[1]) / SR) - 1)))
