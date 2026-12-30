# La banda sonora de los dos clips del duelo: la charrada del puente (juego/fuente-sonido/piezas.py, «duelo»), en versión tráiler.
# Compás de cuatro partido en 3 + 3 + 2, a 120. Sigue el guion (guion.js) y los sucesos que apuntó el grabador, así que cada golpe cae con lo suyo.
#   MUESTRAS=<carpeta de muestras.sh> python3 banda.py <salida> [duelo combate]
import os, sys, json, subprocess, importlib.util
AQ = os.path.dirname(os.path.abspath(__file__)); _s = importlib.util.spec_from_file_location('banda_primero', os.path.join(AQ, '../../hilo-primero/fuente/banda.py')); B = importlib.util.module_from_spec(_s); _s.loader.exec_module(B)
globals().update({k: v for k, v in vars(B).items() if not k.startswith('__') and k not in ('AQ', 'G', 'PARTES', 'CLIPS', 'sucesos', 'marca', 'web_en')})      # las funciones, no su guion ni su carpeta
import piezas; from piezas import tamboril, aro, bombo, rio
G = json.loads(subprocess.run(['node', os.path.join(AQ, 'guion.js')], capture_output=True, text=True, check=True).stdout)
def sucesos(t): return json.load(open(f'{AQ}/sucesos/{t}.json'))
def cuando(t, k): return next(a for a, n, *_ in sucesos(t)['sones'] if n == k)
def web_en(e, a, s, dura, t, v=1., menos=()): suena_web(e, a - s, [z for z in sucesos(t)['sones'] if s - .02 <= z[0] < s + dura - .03], v, menos=menos)

Q = .5; AC = {'D': ('D1 D2 A2 D3', 'D4 F#4 A4', 'D3 A3 D4 F#4'), 'Cm': ('C1 C2 G2 C3', 'C4 Eb4 G4', 'C3 G3 C4 Eb4'), 'Gm': ('G1 D2 G2', 'D4 G4 Bb4', 'D3 G3 Bb3 D4'), 'Eb': ('Eb1 Eb2 Bb2', 'Eb4 G4 Bb4', 'Bb2 G3 Bb3 Eb4'), 'F': ('F1 F2 C3', 'C4 F4 A4', 'C3 F3 A3 C4')}
A1, A1b = 'A4!:1 Bb4:.5 A4:.5 G4:.5 A4:.5 F#4:1', 'G4:.75 A4?:.25 G4:.5 F#4:.5 Eb4:.5 F#4:.5 D4:1'
A3, A3b = 'A4:.5 Bb4:.5 C5:.5 D5!:.5 C5:.5 Bb4:.5 A4:1', 'Bb4:.5 A4:.5 G4:.5 A4:.5 Bb4:.5 C5:.5 D5:1'
def rasga(p, t, L, v=.5, d=.7): [una(p, t + .013 * j, 'guitarra', w, v, d, -.35 + .14 * j, 1.05, pista='guitarra') for j, w in enumerate(L.split())]
def tambor(p, t, v=1., seco=False): p.pon(t, tamboril(v + .001 * (t % 1)), 1, -.1, sala=.3, nave=.12, pista='tamboril'); seco or p.pon(t, bombo(.8 * v), 1, sala=.2, nave=.1, pista='tamboril')
def cojo(p, t, v=1., n=1, aros=True):                                       # n compases de tamboril: 3 + 3 + 2, con el palo en el aro por dentro
    for k in range(n):
        for o, a in ((0, 1.), (.75, .72), (1.5, .86)): tambor(p, t + 2 * k + o, a * v)
        if aros: [p.pon(t + 2 * k + o, aro((.5 if o in (.5, 1.25) else .34) * v), 1, .25, sala=.3, pista='aro') for o in (.25, .5, 1., 1.25, 1.75)]
def corre_(p, t, L, n, v=.5, paso=.125, oct_=False):                        # el hormigueo de los arcos, acentuado de tres en tres
    L = L.split()
    for i in range(n): a = v * (1, .62, .7, 1, .62, .7, 1, .7)[i % 8]; w = L[(0, 2, 1, 2, 0, 2, 1, 3)[i % 8] % len(L)]; arcos(p, t + i * paso, w, a, .085, .35 * (-1) ** i); oct_ and arcos(p, t + i * paso, midi(w) + 12, a * .7, .08, -.35 * (-1) ** i)
GAITA = dict(pista='gaita', pan=.06, sala=.3, nave=.3, eco=.06)
def canta_(p, b, L, voces, u=1.):                                           # la melodía, con las voces que le toquen
    V = {'laud': ('laud', 0, .66, 1.1, dict(pan=.25)), 'chelos': ('chelos', -12, .5, 1., dict(pan=.15)), 'gaita': ('flauta', 12, .62, 1., GAITA), 'violines': ('violines', 0, .62, 1.25, dict(brillo=5400, rel=.3)), 'agudos': ('violines', 12, .52, .85, dict(brillo=6000, rel=.3)), 'trompa': ('trompa', -12, .70, 1.35, dict(pan=-.2, brillo=2800)), 'piano': ('fieltro', 0, .62, 1.2, dict(pan=-.1)), 'consola': ('consola', 0, .55, .85, dict(brillo=5600))}
    for k in voces.split(): ins, tr, v, gan, q = V[k]; frase(p, b, L if ins in ('laud', 'flauta', 'fieltro') else L.replace('!', '').replace('?', ''), ins, v * u, tr=tr, gan=gan, **q)
CRUZA = dict(tema=0, gaita=1, guitarra=-3, piano=-6, arcos=-3, cuerdas=-11, coro=-10, brillos=-11); PEGAN = dict(tambores=0, tamboril=-5, aro=-13, bronces=-4, grave=-5, platos=-11, redoble=-11, aire=-12, caja=-13)
def mezcla(p, dur, GO, e, v=0., nombre='', **sobre): canta = bus(p, {**CRUZA, **sobre}, sala=1.1, nave=3.3, eco=.375, oscuro=1.8, curva=CANTA); pega = bus(p, {**PEGAN, **{k: x for k, x in sobre.items() if k in PEGAN}}, sala=1.1, nave=3.6, oscuro=1.8, curva=PEGA); encima = bus(e, dict(web=v), sala=1., nave=3., oscuro=1.8, curva=LIMPIO); y = respira(canta, GO) + pega; PARTES[nombre] = y, encima; return y, encima


# ================================================================ 1. El duelo
# Empieza con un golpe y se queda en nada. Con cada respuesta entra gente nueva: a la quinta está la orquesta entera.
def duelo_():
    F = G['FIN1']; H, TI, J, Y, R0, C, PR, SU, VU, LL, AP, CI, GU = (G[k] for k in ('HIT1', 'TITULO1', 'JUEGA1', 'YA1', 'RESP1', 'CADA1', 'PRISA1', 'SUENA1', 'VUELA1', 'LLEGA1', 'ACEPTA1', 'CITA1', 'GUARDIA1')); p = Clip(F, 0., Q); b_ = lambda t: t / Q
    # la kilonova y el título
    tenido(p, .02, 'D3 A3 Eb4', H - .12, .34, .5, 2200, rel=.05, din=((0, .3), (1, 1))); redoble(p, .5, H, .03, .5, Q / 8); retira(p, H - .02, 1.3, .8); p.pon(.02, subgrave('D2', .7, 1.3, .05, .1, calor=.5), .8, pista='grave')
    golpe_(p, H, 'D1 D2 A2', .5, .95, 'D1', 4, .4); golpe_(p, TI, 'D1 A1 D2 A2 D3', 1.7, .95, 'D1', 4, .3); coro(p, TI, 'D4 F#4 A4', 1.6, .40, .03, .6); tenido(p, TI, 'D4 F#4 A4 D5', 1.7, .34, .05, 3000, rel=.3); canta_(p, b_(TI), A1, 'gaita laud trompa violines'); [rasga(p, TI + o, AC['D'][2], v) for o, v in ((0, .7), (.75, .6), (1.5, .65))]; cojo(p, TI, .9)
    for i in range(12): t = J + .25 + i * .0625; tambor(p, t, .2 + .045 * i, True)
    retira(p, Y - .02, .7, .5)
    # arranca el minuto: el reloj en la madera y las cuerdas pellizcadas
    golpe_(p, Y, 'D2 A2', .9, .55, 'D1', 2, .12)
    for i in range(int((PR - Y) / Q)): p.pon(Y + i * Q, S.madera(1350 if i % 2 else 1700), .20 + .005 * i, .35 * (-1) ** i, sala=.3, pista='caja')
    AR = 'D3 A3 D4 F#4 D4 A3 D4 F#4'.split(); [p.uno(b_(Y) + i / 2, w, .58, .3, 'pizz', pista='arcos', pan=.3 * (-1) ** i, sala=.3) for i, w in enumerate(AR)]; [una(p, Y + i * .25, 'laud', w, .46, .4, .25, .9, pista='tema') for i, w in enumerate(AR)]; cojo(p, Y, .5, aros=False); tenido(p, Y, 'D2 A2 D3', 6., .42, .2, 1500, rel=.4); [p.pon(Y + 2 * j, subgrave('D2', .6, 1.7, .02, .3, calor=.6), .7, pista='grave') for j in range(1)]
    COM = ((A1, 'D', 'laud'), (A1b, 'Cm D', 'laud chelos'), (A3, 'D', 'laud chelos gaita'), (A3b, 'Gm Eb', 'laud chelos gaita trompa violines'), ('Eb5:1 D5:.5 C5:.5 D5:.5 Eb5:.5 F#5:1', 'Eb D', 'laud gaita trompa violines agudos consola'))
    for k, (me, ac, vo) in enumerate(COM):
        t = R0 + C * k; u = k / 4; ac = ac.split(); X = [AC[ac[int(o >= 1.) * (len(ac) - 1)]] for o in (0, .75, 1.5)]
        tambores(p, t, .45 + .5 * u, 2 + (k > 2)); p.pon(t, subgrave(midi(X[0][0].split()[0]) + (12 if midi(X[0][0].split()[0]) < 26 else 0), .7, 1.4, .01, .5, calor=.5), .7 + .5 * u, pista='grave'); platillo(p, t, .08 + .20 * u, 1.3, .3 * (-1) ** k); cojo(p, t, .62 + .36 * u, aros=k > 0); canta_(p, b_(t), me, vo, .98 + .04 * u)
        [p.uno(b_(t) + i / 2, X[min(2, i // 3)][2].split()[(0, 2, 1, 3)[i % 4]], .56 + .06 * u, .3, 'pizz', pista='arcos', pan=.3 * (-1) ** i, sala=.3) for i in range(8)]; [rasga(p, t + o, X[j][2], .42 + .24 * u) for j, o in enumerate((0, .75, 1.5)) if k > 0]
        if k > 1: [corre_(p, t + j, X[2 * j][2], 8, .42 + .2 * u, oct_=k > 3) for j in range(2)]
        if k > 2: tenido(p, t, X[0][1], 1. if len(ac) > 1 else 1.9, .3, .06, 2800, rel=.2); len(ac) > 1 and tenido(p, t + 1, X[2][1], .95, .3, .06, 2800, rel=.2); bramido(p, t, X[0][0], .9, .5 + .3 * (k - 3)); bramido(p, t + 1., X[2][0], .8, .45 + .25 * (k - 3))
        if k > 3: coro(p, t, X[0][1], .9, .42, .04, .2); coro(p, t + 1, X[2][1], .9, .46, .04, .2); golpe_(p, t + .76, 'Eb1 Eb2 Bb2', .3, .5, None, 3, .3)
        k and retira(p, t - .02, .4, .25 + .1 * k)
    # quedan tres segundos: un latido por cada uno y las cuerdas subiendo de medio en medio tono
    for i in range(3): t = PR + i; tambores(p, t, .6 + .16 * i, 3); p.pon(t, subgrave('D2', .7, .5, .006, .3, [(0, 5), (.08, 0)], .5), .9 + .15 * i, pista='grave'); tambores(p, t + .25, .35 + .1 * i, 2); tenido(p, t, ('D4 A4 Eb5', 'Eb4 Bb4 E5', 'E4 B4 F#5')[i], 1. if i < 2 else .9, .28 + .07 * i, .05, 3400, rel=.08)
    for i in range(24): p.pon(PR + i * .125, S.madera(1500 + 25 * i), .10 + .012 * i, .3 * (-1) ** i, sala=.3, pista='caja'); arcos(p, PR + i * .125, ('D4', 'Eb4', 'D4', 'A3', 'Eb4', 'E4', 'Eb4', 'Bb3', 'E4', 'F#4', 'E4', 'B3')[(i // 8 * 4 + i % 4)], .4 + .012 * i, .08, .35 * (-1) ** i)
    redoble(p, PR + 2, SU, .05, .5, Q / 8); retira(p, SU - .02, .9, .65)
    # campana, y a mandarlo: el laúd solo
    golpe_(p, SU, 'D1 D2 A2 D3', 1.6, .8, 'D1', 3, .25); tenido(p, SU, 'D3 A3 D4', 2.6, .22, .3, 1700, rel=.6); canta_(p, b_(SU) + 1, A1b.replace('D4:1', 'D4:1.4'), 'laud piano', .92); [p.uno(b_(SU) + 1 + i, w, .4, .5, 'pizz', pista='arcos', pan=.3 * (-1) ** i, sala=.3) for i, w in enumerate('G2 D3 Eb3 A2 D3'.split())]; cop = G['MANDA1']; brillo_(p, cop + .02, 'A5 D6 F#6 A6', .16)
    # la cigüeña: el tema largo, a lo ancho. Y las de la torre, crotorando
    retira(p, VU - .02, .8, .45); platillo(p, VU, .22, 3., .2); tambores(p, VU, .5, 2)
    BB = ('G4:1.5 A4:.5 Bb4:1 D5:1 C5:1.5 Bb4:.5 A4:1 F4:1', 'G4:1.5 F4:.5 Eb4:1 G4:1 F#4:1 A4:1 D5:1.8')
    for j, me in enumerate(BB): t0 = VU + 4 * j; canta_(p, b_(t0), me, 'violines chelos gaita' if j == 0 else 'laud chelos trompa', .9 if j == 0 else .8); j == 0 and canta_(p, b_(t0), me, 'agudos', .8)
    for t, a in ((VU, 'Gm'), (VU + 2, 'F'), (LL, 'Eb'), (AP, 'D')):
        ba, vo, gu = AC[a]; tenido(p, t, vo, 2.1, .30, .25, 2300, rel=.5); coro(p, t, vo, 1.9, .30 if t < LL else .18, .15, .6); p.pon(t, subgrave(midi(ba.split()[1]), .6, 1.7, .03, .5, calor=.5), .8, pista='grave'); L = gu.split(); L = L + [str_ for str_ in vo.split()]
        [una(p, t + i * .125, 'arpa', midi(L[(i if i < 7 else 14 - i) % 7]) + (12 if t < LL else 0), .42, 1.2, -.5 + i / 15, .9, nave=.4, eco=.15, pista='brillos') for i in range(16)]; [tambor(p, t + o, v * (.45 if t < LL else .55), True) for o, v in ((0, 1), (.75, .7), (1.5, .85))]
    for t0, n, pan in ((VU + 1.1, 11, .6), (VU + 2.55, 14, .75)): [p.pon(t0 + .060 * i - .0012 * i * i, S.madera(1150 + 260 * np.sin(i * .5)), .16 * np.sin(np.pi * (i + 1) / (n + 1)) ** .5, pan, sala=.3, nave=.45, pista='caja') for i in range(n)]
    golpe_(p, AP, 'D1 D2 A2', 1.3, .7, 'D1', 3, .18); redoble(p, CI - .75, CI, .03, .2, Q / 8)
    # llegan los dos andando: tambor y bordón. En guardia, y cae todo
    cojo(p, CI, .85); tambores(p, CI, .7, 2); tenido(p, CI, 'D2 A2 D3', 2., .34, .1, 1300, rel=.2); [p.uno(b_(CI) + i / 2, w, .5, .3, 'pizz', pista='arcos', pan=.3 * (-1) ** i, sala=.3) for i, w in enumerate('D3 A3 D4 A3 Eb3 Bb3 D3 A3'.split())]; [rasga(p, CI + o, 'D3 A3 D4', .5) for o in (0, .75, 1.5)]; canta_(p, b_(CI), 'D4:1.5 A3:1.5 D4:1', 'laud chelos', .9); redoble(p, GU - 1., GU, .03, .5, Q / 8); retira(p, GU - .02, 1., .7)
    golpe_(p, GU, 'D1 D2 A2 D3', 1.6, 1., 'D1', 4, .4); canta_(p, b_(GU), A1, 'gaita laud trompa violines agudos consola'); coro(p, GU, 'D4 F#4 A4 D5', 1.6, .44, .03, .3); tenido(p, GU, 'D4 F#4 A4 D5', 1.8, .36, .05, 3400, rel=.2); cojo(p, GU, 1.05); [rasga(p, GU + o, AC['D'][2], .72) for o in (0, .75, 1.5)]; [corre_(p, GU + j, 'D4 F#4 A4 D5', 8, .6, oct_=True) for j in range(2)]
    t = GU + 2; retira(p, t - .02, .4, .5); golpe_(p, t, 'D1 A1 D2 A2 D3', 1.6, 1., 'D1', 4, .35); tenido(p, t, 'D4 A4 D5', 1.4, .4, .04, 3200, rel=1.); rasga(p, t, 'D3 A3 D4 F#4 A4', .8, 1.6); canta_(p, b_(t), 'D5:2.6', 'gaita violines trompa'); coro(p, t, 'D4 F#4 A4', 1.3, .4, .03, 1.2)
    GO = [(H, 1.), (TI, .7), (Y, .5), *((R0 + C * k, .2 + .12 * k) for k in range(5)), (SU, .9), (VU, .4), (GU, .9), (t, .6)]
    e = Clip(F, 0., 1.)
    for (n, a, s, d), v in zip(G['PLANO1'], (.9, .95, .95, 1., .9, .9)): web_en(e, a, s, d, n, v)
    y, x = mezcla(p, F, GO, e, 0., 'duelo'); n = int((F + .5) * SR); return remata(junta(F, y, x, rio(n, -44, 9) * np.interp(np.arange(n) / SR, (0, J - .2, J, CI, CI + .3, 99), (1, 1, 0, 0, 1, 1))), F, -14.5, 1.)


# ================================================================ 2. El combate
# La charrada entera, con un golpe de la orquesta en cada golpe del puente. Los cuatro duelos pendientes van en compás de doce: 3 + 3 + 3 y el agua.
def combate_():
    F = G['FIN2']; GR, YA, CA, PE, C, Z, MO = (G[k] for k in ('GRITO2', 'ASALTO2', 'CAE2', 'PEND2', 'C2', 'FINAL2', 'MOJA2')); p = Clip(F, 0., Q); b_ = lambda t: t / Q
    golpe_(p, GR, 'D1 D2 A2', .9, .6, 'D1', 3, .15); [rasga(p, GR + o, 'D3 A3 D4 Eb4', .6) for o in (0, .5)]; canta_(p, b_(GR), 'A4!:1 Bb4:.5 A4:.75', 'gaita'); redoble(p, .7, YA, .04, .5, Q / 8); retira(p, YA - .02, .8, .7)
    golpe_(p, YA, 'D1 D2 A2 D3', .9, .95, 'D1', 4, .35); coro(p, YA, 'D4 F#4 A4', .5, .4, .03, .2); rasga(p, YA, AC['D'][2], .7)
    K = (([A1, 'D'], 'laud gaita', .75), ([A1b, 'Cm D'], 'laud gaita chelos violines', .85), ([A3, 'D'], 'laud gaita trompa violines', .92), ([A3b, 'Gm Eb'], 'laud gaita trompa violines agudos consola', 1.))
    for k, ((me, ac), vo, u) in enumerate(K):                               # de los 2 a los 10 s, cuatro compases
        t = 2. + 2 * k; ac = ac.split(); X = [AC[ac[int(o >= 1.) * (len(ac) - 1)]] for o in (0, .75, 1.5)]; canta_(p, b_(t), me, vo, u); cojo(p, t, .6 + .3 * u); [rasga(p, t + o, X[j][2], .42 + .25 * u) for j, o in enumerate((0, .75, 1.5))]; [corre_(p, t + j, X[2 * j][2], 8, .38 + .25 * u, oct_=k > 1) for j in range(2)]
        for j in range(len(ac)): d = 2. / len(ac); q = X[2 * j]; tenido(p, t + j * d, q[1], d - .05, .22 + .1 * u, .08, 2600, rel=.15); k and coro(p, t + j * d, q[1], d - .1, .22 + .08 * k, .05, .2); p.pon(t + j * d, subgrave(midi(q[0].split()[1]), .7, d * .8, .01, .3, calor=.5), .9, pista='grave')
    KK = (0, 1, 1, 1, 2, 2, 3, 3, 3, 4); BR = ('D2 A2', 'D2 A2', 'C2 G2', 'D2 A2', 'D2 A2 D3', 'D2 A2 D3', 'G1 D2 G2', 'G1 D2 G2', 'Eb2 Bb2 Eb3', 'D1 D2 A2 D3 F#3')
    for (de, t), k, br in zip(G['GOLPES2'], KK, BR): f = .42 + .13 * k; pan = .3 if de == 'A' else -.3 if de == 'B' else 0; tambores(p, t, f, 2 + (k > 1) + (k > 3)); bramido(p, t, br, .4 + .12 * k if k < 4 else 1.6, .30 + .16 * k); platillo(p, t, .07 + .06 * k, .6 + .4 * k, pan)
    h = G['GOLPES2'][-1][1]; retira(p, h - .02, .9, .75); coro(p, h, 'D4 F#4 A4 D5', 1.2, .5, .03, .7); tenido(p, h, 'D4 F#4 A4 D5', 1.2, .4, .04, 3400, rel=.4); canta_(p, b_(h), 'D5:2.2', 'gaita violines trompa'); tambor(p, h, 1.1)
    # el poder: se para el compás, y una sola nota que sube hasta que sale volando
    P0 = cuando('combate', 'poder'); V = cuando('combate', 'vuela'); golpe_(p, P0 + .02, 'D1 Eb2 Bb2', 1.4, .75, 'D1', 3, .2); p.pon(P0 + .3, desliza(V - P0 - .3, ((0, 'D3'), (1, 'D5')), lambda x: np.sin(x) + .3 * np.sin(2 * x), ((0, 0), (.4, .35), (1, 1))), .12, nave=.3, pista='aire')
    n = int((V - P0 - .6) / .125); E = 'D3 Eb3 F#3 G3 A3 Bb3 C4 D4 Eb4 F#4 G4 A4 Bb4 C5 D5 Eb5 F#5 G5 A5 Bb5 C6 D6 Eb6 F#6'.split(); [arcos(p, V - (n - i) * .125, E[min(len(E) - 1, int(i * len(E) / n))], .34 + .3 * i / n, .08, .35 * (-1) ** i) for i in range(n)]; tenido(p, P0 + .4, 'D3 A3 Eb4', V - P0 - .5, .34, .8, 2600, rel=.05, din=((0, .3), (1, 1))); redoble(p, V - 1.2, V, .04, .55, Q / 8); retira(p, V - .02, 1.1, .8)
    golpe_(p, V, 'D1 D2 A2 D3', .5, .95, 'D1', 4, .4); una(p, V + .1, 'laud', 'D5', .6, .4, .3, 1.1, pista='tema'); golpe_(p, CA, 'D1 D2 A2', 1., .8, 'D1', 3, .2); canta_(p, b_(CA), 'G4:.5 F#4:.5 Eb4:.5 F#4:.5 D4:.9', 'gaita laud trompa'); [tambor(p, CA + o, v) for o, v in ((0, .9), (.25, .4), (.5, .7), (.75, .4), (1., .9), (1.25, .5), (1.375, .55))]; [rasga(p, CA + o, 'D3 A3 D4 F#4', .6) for o in (0, 1.)]
    # los cuatro pendientes: sol menor, fa, mi bemol, re
    ME = (('G4:1.5 A4:1.5 Bb4:1.5 D5:1.4', 'Gm'), ('C5:1.5 Bb4:1.5 A4:1.5 C5:1.4', 'F'), ('Bb4:1.5 C5:1.5 Eb5:1.5 G5:1.4', 'Eb'), ('F#5:1.5 G5:1.5 A5:1.5 D6:1.4', 'D'))
    for k, (me, a) in enumerate(ME):
        t = PE + C * k; u = k / 3; ba, vo, gu = AC[a]; retira(p, t - .02, .4, .5); golpe_(p, t, ba, 1.6, .78 + .22 * u, None, 3 + (k > 1), .2 + .1 * u); coro(p, t, vo, 1.9, .34 + .1 * u, .04, .2); tenido(p, t, vo, 2.1, .30 + .08 * u, .06, 2800 + 300 * k, rel=.1); canta_(p, b_(t), me, 'gaita laud violines trompa' + (' agudos consola' if k > 1 else ''), .9 + .1 * u)
        for o, v in ((0, .9), (.25, .35), (.5, .4), (.75, .75), (1., .35), (1.25, .4), (1.5, .8), (1.75, .4), (2., .5), (2.25, 1.)): tambor(p, t + o, v * (.8 + .25 * u), v < .5)
        [rasga(p, t + o, gu, .5 + .2 * u) for o in (0, .75, 1.5, 2.25)]; corre_(p, t, gu, 17, .5 + .14 * u, oct_=k > 0); m = t + MO; golpe_(p, m, ba, .6, .72 + .2 * u, None, 3, .22 + .1 * u); coro(p, m, vo, .5, .4 + .1 * u, .02, .3); retira(p, m - .02, .3, .4)
    redoble(p, Z - .75, Z, .04, .55, Q / 8)
    # y los demás, a remojo: el tema una vez, un acorde y la rana
    t = Z; golpe_(p, t, 'D1 D2 A2 D3', 1.6, 1., 'D1', 4, .4); canta_(p, b_(t), A1, 'gaita laud trompa violines agudos consola'); coro(p, t, 'D4 F#4 A4 D5', 1.7, .44, .03, .3); tenido(p, t, 'D4 F#4 A4 D5', 1.85, .36, .05, 3400, rel=.2); cojo(p, t, 1.05); [rasga(p, t + o, AC['D'][2], .72) for o in (0, .75, 1.5)]; [corre_(p, t + j, 'D4 F#4 A4 D5', 8, .6, oct_=True) for j in range(2)]
    t = Z + 2; retira(p, t - .02, .4, .5); golpe_(p, t, 'D1 A1 D2 A2 D3', 1.2, 1., 'D1', 4, .35); rasga(p, t, 'D3 A3 D4 F#4 A4', .8, 1.6); canta_(p, b_(t), 'D5:1', 'gaita violines trompa'); tenido(p, t, 'D3 A3 D4', 3., .20, .04, 1700, rel=1.2); t2 = Z + 4; [(tambor(p, t2 + o, v), rasga(p, t2 + o, 'D3 A3 D4', .55, .5)) for o, v in ((0, .7), (.25, .5), (.75, .9))]; [una(p, t2 + o, 'pizz', w, .6, .4, 0, 1.2, pista='arcos') for o, w in ((0, 'A3'), (.25, 'A3'), (.75, 'D3'))]
    GO = [(YA, .7), *((t, .16 + .09 * k) for (_, t), k in zip(G['GOLPES2'], KK)), (h, 1.), (V, .9), (CA, .5), *((PE + C * k, .6) for k in range(4)), *((PE + C * k + MO, .5) for k in range(4)), (Z, .9), (Z + 2, .6)]
    e = Clip(F, 0., 1.)
    for i, (n_, a, s, d) in enumerate(G['PLANO2'][:-1]): web_en(e, a, s, d, n_, .85 if i == 0 else .8, menos=() if i == 0 else ('poder',))
    e.pon(Z + G['CROA2'], web('croa', dura=.95), 2., 0, pista='web'); y, x = mezcla(p, F, GO, e, 0., 'combate'); n = int((F + .5) * SR); return remata(junta(F, y, x, rio(n, -44, 9) * np.interp(np.arange(n) / SR, (0, Z, Z + 1, 99), (.6, .6, 1.3, 1.3))), F, -14.5, .5)


PARTES = {}
CLIPS = {'duelo': duelo_, 'combate': combate_}
if __name__ == '__main__':
    os.makedirs(sys.argv[1], exist_ok=True)
    for k in sys.argv[2:] or CLIPS: y = CLIPS[k](); guarda(y, f'{sys.argv[1]}/{k}.wav'); print(f'{k}: {y.shape[1] / SR:.2f} s, {sonoridad(y):.1f} LUFS, pico {20 * np.log10(np.abs(y).max()):.1f} dB', flush=True)
    if os.environ.get('MIDE'):
        for k, (a, b) in PARTES.items(): print(k, 'música / juego, por segundos:', ' '.join(f'{i}:{sonoridad(a[:, i * SR:(i + 1) * SR]):.0f}/{sonoridad(b[:, i * SR:(i + 1) * SR]):.0f}' for i in range(int(min(a.shape[1], b.shape[1]) / SR) - 1)))
