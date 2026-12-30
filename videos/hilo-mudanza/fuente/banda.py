# La música de los dos vídeos de instalar. La toca la misma orquesta que la web, los clips y el tráiler.
#   MUESTRAS=<carpeta de muestras.sh> python3 banda.py <iphone|android> <salida.wav>
# Un robo con sigilo en re menor: cada lengüetazo da una nota más alta que el anterior, y cuando el icono cae en su sitio la escala llega a re mayor.
import os, sys, json, importlib.util
AQ = os.path.dirname(os.path.abspath(__file__)); _s = importlib.util.spec_from_file_location('banda_trailer', os.path.join(AQ, '../../trailer/fuente/banda.py')); BT = importlib.util.module_from_spec(_s); _s.loader.exec_module(BT)
globals().update({k: v for k, v in vars(BT).items() if not k.startswith('__')})
from efectos import M as MU
AQ = os.path.dirname(os.path.abspath(__file__)); GU = json.load(open(f'{AQ}/guion.json')); Q = GU['PULSO'] / 60; LE = GU['LETRA'] / 60; DOM = 'eppursicroa.github.io'
def sucesos(t): return json.load(open(f'{AQ}/sucesos/{t}.json'))['sones']


# ---------------------------------------------------------------- ruidos de la casa
def guiro(d, n, f=820):                                                     # la rana de madera que se rasca con un palito
    y = np.zeros(int((d + .12) * SR)); g = az(n * 7)
    for i in range(n): u = i / max(1, n - 1); x = S.madera(f * (1 + .24 * u)) * (.35 + .65 * np.sin(np.pi * (.12 + .7 * u))) * g.uniform(.86, 1.1); a = int((u ** .9) * d * SR); y[a:a + x.size] += x[:y.size - a]
    return filtro(y, 'band', [480, 5600])
def chirrido(d=.22, f=310): t = _tt(d); return filtro(S.osc('sierra', f * (1 + .22 * np.sin(np.pi * t / d) + .02 * np.sin(2 * np.pi * 37 * t))), 'band', [900, 3600]) * np.sin(np.pi * t / d) ** 1.5 * (.6 + .4 * np.sin(2 * np.pi * 61 * t))
def eslabon(k): t = _tt(.16); return sum(np.sin(2 * np.pi * f * (1 + .03 * k) * t + j) * np.exp(-t / T) for j, (f, T) in enumerate(((3140, .030), (4720, .020), (6890, .012)))) * np.minimum(1, t / .0006) * .3
def avioneta(d=1.5):                                                        # pasa de largo: el tono cae al cruzar, y va de un oído al otro
    n = int(d * SR); u = np.arange(n) / n; w = 1 / np.cosh((u - .48) * 6.5); f = 150 * 2 ** (-(np.tanh((u - .48) * 7) * 3.2) / 12); x = sum(np.sin(2 * np.pi * np.cumsum(f * k) / SR + k) / k ** .8 for k in (1, 2, 3, 4, 6)) * (.8 + .2 * np.sin(2 * np.pi * 23 * u * d)) * .30 + filtro(az(3).standard_normal(n), 'band', [500, 4200]) * .40; a = (np.clip(-1 + 2.1 * u, -1, 1) * .8 + 1) * np.pi / 4; return np.stack([x * np.cos(a), x * np.sin(a)]) * 1.414 * w ** 1.3


# ---------------------------------------------------------------- la partitura
AC = {'Dm': 'D3 A3 D4 F4', 'Gm': 'G2 D3 Bb3 G4', 'Dm/A': 'A2 D3 A3 F4', 'A7': 'A2 E3 G3 C#4', 'Bb': 'Bb2 F3 Bb3 D4', 'C': 'C3 G3 C4 E4', 'D': 'D3 A3 D4 F#4'}
def sw(b): q = round((b % 1) * 4) / 4; return b + (.05 if abs(b % 1 - q) < .01 and q in (.25, .75) else 0)      # las semicorcheas, un pelo perezosas
def monta(so):
    GS = GU[so]; ios = so == 'iphone'; FIN = GS['fin'] * Q; p = Clip(FIN, 0., Q); T = p.t; e = p
    def frase(b, L, *I):                                                    # la misma melodía para varios; lo corto se liga y lo largo se pica
        for x in L.split():
            w, d = x.split(':'); d = float(d)
            if w != '-':
                for k, o, v, g, pan, pista, q in I: t0, t1 = T(sw(b)), T(sw(b + d)); una(p, t0, k, nubes(w, o), v * (1.08 if b % 1 == 0 else .96), (t1 - t0) * (q.get('liga') or (.92 if d < .3 else .58)), pan, g, pista, **{y: z for y, z in q.items() if y != 'liga'})
            b += d
    CLA = ('clarinete', 0, .62, 1.3, -.12, 'melodía', dict(atq=.018, rel=.07, sala=.3, nave=.14)); PIZ = ('pizz', 0, .58, .9, .22, 'melodía', dict(sala=.3, nave=.1)); VIB = ('vibrafono', 12, .34, .55, .3, 'melodía', dict(brillo=2600, nave=.3, eco=.08))
    def bajo(b, L):
        for x in L.split():
            w, d = x.split(':'); d = float(d); w != '-' and (una(p, T(sw(b)), 'contrabajo', w, .78, d * Q * .72, 0, 1.2, 'bajo', sala=.18, nave=0), una(p, T(sw(b)), 'pizz', nubes(w, 12), .50, .3, -.1, .8, 'bajo', sala=.25, nave=.05)); b += d
    def rasca(b, dib):                                                      # dibujo por corcheas: G, la rana de madera larga; g, corta; p, un chasquido de dedos; a, guitarra al aire
        for i, c in enumerate(dib):
            t = T(sw(b + i / 2)) if len(dib) <= 8 else T(sw(b + i / 4))
            if c in 'Gg': p.pon(t, guiro(.17 if c == 'G' else .055, 11 if c == 'G' else 4, 760 if c == 'G' else 930), .5 if c == 'G' else .42, .34, sala=.3, nave=.05, pista='madera')
            if c == 'p': p.pon(t, MU.palma(), .32, -.3, sala=.4, nave=.1, pista='madera')
    def guitarra(b, ac, v=.42): [una(p, T(sw(b)) + .009 * i, 'guitarra', w, v, .13, -.38, .9, 'guitarra', sala=.25, nave=.05, rel=.08) for i, w in enumerate([nubes(x, 12) if midi(x) < 55 else x for x in AC[ac].split()[1:]])]
    def compas(b, ac, L, B, n=0, ac2=None):                                # medio compás de sigilo; n: cuántas capas se han ido sumando
        frase(b, L, CLA, PIZ, *([VIB] if n else [])); bajo(b, B); rasca(b, 'G-pg'); guitarra(b + .5, ac, .40 + .03 * n); guitarra(b + 1.5, ac2 or ac, .40 + .03 * n)
        if n >= 2: [arcos(p, T(sw(b + q)), w, .32 + .05 * n, .09, x, pista='arcos') for q in (.5, .75, 1.5, 1.75) for w, x in zip(AC[ac].split()[2:], (-.4, .4))]
        if n >= 3: tenido(p, T(b), ' '.join(nubes(w, 12) for w in AC[ac].split()[2:]), 2 * Q, .26 + .05 * n, .10, 2600, rel=.35, din=((0, .6), (1, 1.15)))
        if n >= 4: [una(p, T(b), 'trompa', w, .5 + .04 * n, 1.9 * Q, x, .9, 'cuerdas', atq=.05, rel=.3, brillo=1900, nave=.4) for w, x in zip(AC[ac].split()[1:3], (-.25, .25))]

    # -- un golpe de tráiler… y croa
    golpazo(p, .02, 'D2 A2 D3', .62, 1.1, .34); p.pon(T(.5), web('croa', dura=.8), 1.5, .35, pista='rana')
    frase(1.5, 'D4:.25 E4:.25 F4:.25 G#4:.25 A4:.5', ('pizz', 0, .60, 1.1, -.15, 'melodía', dict(sala=.3, nave=.15)), ('clarinete', 0, .42, .8, .15, 'melodía', dict(atq=.02, rel=.06, sala=.3, nave=.15, liga=.6))); bajo(1.5, 'D2:.5 -:.5 A1:.5'); p.pon(T(2.5), guiro(.2, 12, 760), .5, .3, sala=.3, pista='madera')

    # -- los lengüetazos: sale silbando, pega y vuelve; la nota sube en cada uno
    N = dict(nav='A4', ir='D5', maquinita='F5', puntos='G5', compartir='A5', anadir='Bb5', listo='C6', instalar='Bb5', icono='D6')
    for k in ('nav', 'ir', 'maquinita') + (('puntos', 'compartir', 'anadir', 'listo') if ios else ('instalar',)) + ('icono',):
        t = T(GS[k]); w = N[k]; p.pon(t - .105, desliza(.105, ((0, 'A4'), (1, 'E6')), np.sin, ((0, 0), (.7, 1), (1, .4))), .13, .3, sala=.2, pista='lengua'); p.pon(t - .10, S.soplo(.10, 900, 6500, 1.2), .20, .3, pista='lengua')
        p.pon(t - .004, burbuja(430), .55, .05, sala=.25, pista='lengua'); p.pon(t, S.madera(1050), .42, 0, sala=.3, pista='lengua'); p.pon(t, plof(), .42, 0, sala=.15, pista='lengua'); p.pon(t + .05, desliza(.15, ((0, 'C6'), (1, 'A4')), np.sin, ((0, .5), (1, 0))), .07, .3, sala=.2, pista='lengua'); p.pon(t + .19, burbuja(210), .20, .35, sala=.2, pista='lengua')
        una(p, t, 'glock', nubes(w, 12) if midi(w) < 82 else w, .5, 1.2, .1, 1., 'campanas', nave=.4, eco=.15); una(p, t, 'celesta', w, .8, 1.0, -.1, 1.2, 'campanas', nave=.35); p.pon(t, S.cajita(w, v=.8), .5, .1, nave=.35, eco=.12, pista='campanas'); una(p, t, 'vibrafono', w, .5, 1.1, 0, .8, 'campanas', nave=.3, brillo=3200)

    # -- los letreros giran: madera, cadena y un quejido
    for b in [GS['nav'] + .25, GS['pagina'] + 1.] + ([GS['puntos'] - 1.45, GS['compartir'] + .7, GS['anadir'] + .7] if ios else [GS['maquinita'] + 1.]) + [GS['casa'] + .5, GS['app'] + 2.75]:
        t = T(b - .25); p.pon(t, chirrido(.24, 290), .16, -.1, sala=.3, pista='letrero'); [p.pon(t + .03 + .045 * i, eslabon(i), .16, (-.5, .5)[i % 2], sala=.3, pista='letrero') for i in range(5)]; p.pon(T(b + .25), web('madera'), .8, 0, pista='letrero')

    # -- la dirección: cada letra tiene su nota, la misma que en el tráiler; debajo, un la que no se resuelve hasta que pega la lengua
    e0 = GS['escribe'] * Q
    for i, c in enumerate(DOM):
        t = e0 + i * LE; w = 'D5 E5 F#5 A5 B5'.split()[ord(c) % 5]; x = -.55 + 1.1 * i / 20; v = .62 if i % 8 == 0 else .5
        p.pon(t, S.cajita(w, v=.9), v, x, nave=.35, eco=.12, pista='teclas'); una(p, t, 'celesta', nubes(w, 12), v * .7, .5, x, .8, pista='teclas', nave=.35); p.pon(t, web('tecla', tono=[1, 1.122, 1.26, 1.498, 1.682][ord(c) % 5], dura=.10), .34, x, pista='pulsa')
    tenido(p, T(3.5), 'A2 E3 A3 E4', T(8) - T(3.5) - .05, .30, .8, 1900, rel=.25, din=((0, .4), (.6, .8), (1, 1.3))); bajo(4, 'A1:1 -:.5 A1:.5 A1:1 -:.5 A1:.25 A1:.25'); [p.pon(T(b), guiro(d, n, f), .46, .34, sala=.3, pista='madera') for b, d, n, f in ((4, .17, 11, 760), (5, .17, 11, 760), (6, .17, 11, 760), (7, .30, 20, 760))]
    for i, w in enumerate('A3 C#4 E4 G4 A4 C#5 E5 G5'.split()): una(p, T(7 + i / 8), 'arpa', w, .42 + .03 * i, .5, -.5 + .13 * i, 1., 'brillos', nave=.35)
    retira(p, T(8) - .11, .7, .26, 5200, 2.4)

    # -- se abre el juego: re mayor y el motivo de la portada
    tenido(p, T(8), 'D3 A3 D4 F#4 A4 E5', 3.6 * Q, .40, .05, 3200, rel=.7, din=((0, 1), (.4, .8), (1, .5))); p.pon(T(8), subgrave('D2', .8, 1.4, .01, .7, [(0, 5), (.06, 0)], .5), 1., pista='grave'); coros(p, T(8), 'D4 F#4 A4', 3.2 * Q, .34, atq=.10, rel=.8, brillo=2200)
    for i, w in enumerate('D3 A3 D4 F#4 A4 D5 F#5 A5 D6'.split()): una(p, T(8) + .026 * i, 'arpa', w, .62, 1.2, -.6 + .14 * i, 1.1, 'brillos', nave=.45)
    frase(8.5, 'D5:.5 A5:.5 D6:.5 F#6:.5 E6:1 D6:.5', ('cajita', 0, .80, 1.15, .1, 'melodía', dict(nave=.4, eco=.14, liga=1.6)), ('celesta', 0, .6, 1., 0, 'melodía', dict(nave=.35, liga=1.4)), ('flauta', -12, .6, 2.0, -.15, 'melodía', dict(sala=.3, nave=.3, liga=.95)), ('laud', -12, .56, .8, .3, 'melodía', dict(sala=.3, nave=.2, liga=1.2)))
    bajo(8, 'D2:1 A1:1 D2:1 A1:.5 C#2:.5'); [p.pon(T(b), guiro(.15, 10, 760), .36, .34, sala=.3, pista='madera') for b in (9, 11)]; suena_web(p, T(GS['pagina']), [x for x in sucesos(so) if x[0] < 2], .8)

    # -- el robo
    compas(12, 'Dm', '-:.5 D4:.25 E4:.25 F4:.5 A4:.5', 'D2:1 A1:1', 0); compas(14, 'Dm', 'G#4:.25 A4:.25 -:.25 F4:.25 E4:.5 C#4:.25 E4:.25', 'D2:1 A1:.5 C#2:.5', 1, 'A7'); p.pon(T(12.12), web('abre'), .55, pista='web')
    if ios:
        compas(16, 'Gm', 'D4:.5 G4:.25 A4:.25 Bb4:.5 D5:.5', 'G1:1 D2:1', 1); compas(18, 'Dm/A', 'C#5:.25 D5:.25 -:.25 A4:.25 F4:.5 E4:.25 D4:.25', 'A1:1 D2:1', 2); compas(20, 'A7', 'E4:.25 F4:.25 G4:.5 F4:.25 E4:.25 C#4:.5', 'A1:1 C#2:1', 2)
        compas(22, 'Bb', 'D4:.5 F4:.25 G4:.25 Bb4:.5 D5:.5', 'Bb1:1 F2:1', 3); compas(24, 'A7', 'C#5:.25 D5:.25 A4:.5 G4:.25 F4:.25 E4:.5', 'A1:1 C#2:1', 3)
        p.pon(T(16.06), burbuja(620), .30, .2, sala=.2, pista='web'); p.pon(T(18.2), S.soplo(.30, 400, 2600, .8), .20, 0, sala=.2, pista='web'); p.pon(T(22.55), S.soplo(.34, 400, 2600, .8), .20, 0, sala=.2, pista='web')
        for i in range(9): u = i / 8; p.pon(T(18 + 1.25 + .9 * (.12 + .76 * (np.arcsin(2 * u - 1) / np.pi + .5))), S.madera(2300 - 60 * i), .10, .1, sala=.2, pista='web')   # la hoja que se desliza bajo el dedo
    else: p.pon(T(12.15), S.soplo(.32, 400, 2600, .8), .20, 0, sala=.2, pista='web')
    c = GS['cae'] + 7 / GU['PULSO']; h = T(c)                                 # el pulso en que el icono toca su sitio
    if not ios: compas(16, 'Bb', 'D4:.5 F4:.25 G4:.25 Bb4:.5 D5:.5', 'Bb1:1 F2:1', 3)
    compas(c - 2, 'C', 'E4:.5 G4:.5 C5:.5 E5:.5', 'C2:1 G2:.5 A2:.25 B2:.25', 4); redoble(p, T(c - 1), h, .04, .26, Q / 8, 'redoble')
    [una(p, T(c - 1 + i / 8), 'arpa', w, .42 + .03 * i, .5, -.5 + .13 * i, 1., 'brillos', nave=.35) for i, w in enumerate('C4 E4 G4 C5 E5 G5 B5 C6'.split())]
    p.pon(T(GS['casa']), S.soplo(.26, 2600, 500, .5), .16, 0, sala=.2, pista='web'); p.pon(h - .20, desliza(.20, ((0, 'A6'), (1, 'D5')), np.sin, ((0, 0), (.2, 1), (1, .8))), .10, 0, sala=.25, pista='lengua')

    # -- cae en su sitio: re mayor
    golpazo(p, h, 'D2 A2 D3 F#3', .55, 1.0, .26, n=3); p.pon(h, plof(), .6, 0, sala=.2, pista='lengua'); p.pon(h, S.madera(760), .3, 0, sala=.3, pista='lengua'); tenido(p, h, 'D3 A3 D4 F#4 A4 D5', 1.95 * Q, .46, .03, 3600, rel=.22, din=((0, 1), (.5, .85), (1, .8)))
    for i, w in enumerate('D5 F#5 A5 D6'.split()): p.pon(h + .055 * i, S.cajita(w, v=.9), .34, -.3 + .2 * i, nave=.4, eco=.15, pista='campanas'); una(p, h + .055 * i, 'celesta', w, .62, 1.2, -.3 + .2 * i, .62, 'campanas', nave=.35); una(p, h + .055 * i, 'glock', nubes(w, 0 if midi(w) > 80 else 12), .36, 1.2, .3 - .2 * i, .48, 'campanas', nave=.4)
    frase(c, 'F#5:.5 -:.5 D4:.25 E4:.25 F#4:.25 A4:.25', CLA, PIZ, VIB); bajo(c, 'D2:1 A1:1'); rasca(c, 'G-pg'); [guitarra(c + q, 'D', .5) for q in (.5, 1.5)]
    # -- modo avión: pasa la avioneta, se lleva a la orquesta y la rana sigue a lo suyo
    a = GS['avion']; p.pon(T(a) - .45, avioneta(1.55), .60, 0, sala=.3, nave=.1, pista='avión'); p.pon(T(a), web('tic'), .5, pista='web')
    frase(a, 'B4:.25 A4:.25 -:.25 F#4:.25 E4:.5 F#4:.25 A4:.25', ('cajita', 12, .74, .9, .1, 'melodía', dict(nave=.4, eco=.14, liga=1.6)), ('pizz', 0, .62, 1.1, -.2, 'melodía', dict(sala=.3, nave=.1))); bajo(a, 'D2:1 A1:1'); rasca(a, 'G-pg')
    for i, w in enumerate('A4 B4 C#5 E5 F#5 A5 B5 C#6'.split()): una(p, T(a + 1 + i / 8), 'arpa', w, .44 + .035 * i, .5, -.5 + .13 * i, 1., 'brillos', nave=.35)

    # -- se abre la app: el tema del juego, como al final del tráiler. Sol, mi menor, si menor, la, y a casa
    b0 = GS['icono']; t0 = T(b0); retira(p, t0 - .11, .8, .34, 6200, 2.4); golpazo(p, t0, 'G2 D3 G3 B3', .62, 1.1, .34, 'G1')
    M = 'D6:1 B5:.75 A5:.25 G5:.5 F#5:.5 E5:.5 F#5:.5'
    for k, o, v, g, x, q in (('violines', 0, .66, 1.35, -.1, dict(brillo=5600)), ('trompa', -12, .72, 1.4, .15, dict(brillo=2300)), ('flauta', 0, .5, .7, .25, {}), ('laud', 0, .66, 1.1, -.3, dict(liga=1.2)), ('vertical', 0, .6, .9, .1, dict(liga=1.2))): p.canta(b0, M, k, v, q.pop('liga', .98), tr=o, pista='himno', pan=x, gan=g, hum=.005, sala=.25, nave=.42, **q)
    for b, d, L, sb, ar in ((0, 1, 'G2 D3 B3 G4', 'G1', 'G3 B3 D4 G4 B4 D5 G5 B5'), (1, 1, 'E3 B3 D4 G4', 'E1', 'E3 G3 B3 D4 G4 B4 D5 G5'), (2, 1, 'B2 F#3 D4 F#4', 'B0', 'B3 D4 F#4 A4 B4 D5 F#5 A5'), (3, .98, 'A2 E3 C#4 G4', 'A0', 'A3 C#4 E4 G4 A4 C#5 E5 G5')):
        [una(p, T(b0 + b), 'chelos_s' if midi(w) < 55 else 'violas', w, .46 + .05 * b, d * Q, -.5 + .33 * i, 1., 'colchón', atq=.07, rel=.4, brillo=2700, nave=.45) for i, w in enumerate(L.split())]; p.pon(T(b0 + b), subgrave(sb, .8, d * Q, .02, .35, calor=.5), 1., pista='grave'); coros(p, T(b0 + b), ' '.join(L.split()[1:]), d * Q, .38 + .06 * b, atq=.10, rel=.6, brillo=2300)
        for i, w in enumerate(ar.split()): una(p, T(b0 + b + i / 8), 'arpa', w, .46 + .02 * i + .04 * b, .5, -.6 + .17 * i, 1.1, 'brillos', nave=.4, eco=.1)
    [tambores(p, T(b0 + b), v, 2) for b, v in ((1, .3), (2, .45), (3, .5), (3.5, .55), (3.75, .62))]; redoble(p, T(b0 + 3), T(b0 + 4), .03, .22, Q / 8); retira(p, T(b0 + 4) - .01, .8, .32, 6500, 2.4)
    suena_web(p, T(GS['app']), sucesos('app' + so), .8, menos=('croa',))

    [p.pon(T(GS[k]) + q / 60, filtro(S.croac('A4'), 'band', [650, 4200]), .20, -.35, sala=.2, pista='rana') for k, q in (('pagina', 67), ('app', 63))]        # la rana de la portada, por el altavoz del teléfono

    # -- croa: la de la calavera y la del teléfono, a una octava
    h = T(GS['croa']); golpazo(p, h, 'D2 A2 D3 F#3', .60, 1.4, .36, 'D1'); p.pon(h, web('croa', dura=.8), 1.5, .35, pista='rana'); p.pon(h, filtro(S.croac('A4'), 'band', [650, 4200]), .34, -.35, sala=.25, pista='rana')
    for k, o, v, g, x in (('violines', 0, .64, 1.3, -.1), ('trompa', -12, .72, 1.4, .15), ('laud', 0, .7, 1.1, -.3), ('vertical', 0, .66, .9, .1)): una(p, h, k, nubes('D5', o), v, 2. * Q, x, g, 'himno', nave=.45, sala=.25, rel=1.0)
    [una(p, h, 'chelos_s' if midi(w) < 55 else 'violas' if midi(w) < 67 else 'violines_s', w, .46, 2.6 * Q, -.6 + .2 * i, 1., 'colchón', atq=.02, rel=1.1, brillo=4200, nave=.5, din=((0, 1), (.5, .7), (1, .35))) for i, w in enumerate('D3 A3 D4 F#4 A4 D5 E5'.split())]; coros(p, h, 'D4 F#4 A4', 2.2 * Q, .5, atq=.03, rel=1.1, brillo=2600)
    for i, w in enumerate('D3 A3 D4 F#4 A4 D5 F#5 A5 D6 F#6'.split()): una(p, h + .028 * i, 'arpa', w, .66, 1.2, -.6 + .13 * i, 1.2, 'brillos', nave=.45)
    # la dirección otra vez, en voz baja, y dos pasos de puntillas para acabar
    for i, c in enumerate(DOM): w = 'D5 E5 F#5 A5 B5'.split()[ord(c) % 5]; t = T(GS['croa'] + 1.25 + i / 8); x = -.5 + i / 20; p.pon(t, S.cajita(w, v=.7), .40, x, nave=.45, eco=.15, pista='eco'); una(p, t, 'celesta', nubes(w, 12), .34, .5, x, .7, 'eco', nave=.4)
    f = GS['fin']; [(una(p, T(b), 'contrabajo', w, .8, .3, 0, 1.2, 'bajo', sala=.2), una(p, T(b), 'pizz', nubes(w, 12), .62, .3, -.15, 1., 'bajo', sala=.3, nave=.15), una(p, T(b), 'pizz', nubes(w, 24), .5, .3, .15, .8, 'bajo', sala=.3, nave=.15)) for b, w in ((f - 1, 'A1'), (f - .5, 'D2'))]; p.pon(T(f - .5), S.croac('A3', corto=True), .36, .35, sala=.35, nave=.1, pista='rana')
    return p, FIN


CANTA = {'melodía': 0, 'bajo': -3, 'guitarra': -9, 'madera': -9, 'arcos': -10, 'cuerdas': -8, 'coro': -10, 'brillos': -9, 'himno': 2.5, 'colchón': -7}
PEGA = {'tambores': 0, 'bronces': -4, 'grave': -6, 'platos': -11, 'redoble': -12, 'aire': -12}
ENCIMA = {'rana': 0, 'lengua': -6, 'campanas': -5, 'teclas': -1.5, 'pulsa': -11, 'letrero': -10, 'web': -10, 'avión': -8, 'eco': -7}
EQ = [(30, -6), (55, -2), (120, 0), (260, -2), (480, -1), (900, 0), (1600, 2), (3200, 5), (6000, 7), (10000, 7), (16000, 2)]
PARTES = {}
_P = []
def _bus(q): k, a = q; return bus(_P[0], a.pop('pistas'), **a)
def mezcla(so):
    from multiprocessing import get_context
    p, FIN = monta(so); GS = GU[so]; falta = set(p.pistas) - {*CANTA, *PEGA, *ENCIMA}; assert not falta, falta; _P[:] = [p]
    with get_context('fork').Pool(2) as P: canta, pega, encima = P.map(_bus, [('c', dict(pistas=dict(CANTA), sala=1.0, nave=2.8, eco=Q / 2, oscuro=1.7, curva=EQ)), ('p', dict(pistas=dict(PEGA), sala=1.1, nave=3.2, oscuro=1.8, curva=[(30, -5), (55, -1), (120, 1), (260, -1), (600, 0), (1500, 3), (4000, 4), (9000, 3), (16000, 0)])), ('e', dict(pistas=dict(ENCIMA), sala=.9, nave=3.0, eco=Q / 2, oscuro=1.8, curva=[(30, -4), (55, -1), (120, 0), (600, 0), (1500, 2), (4000, 3.5), (9000, 4), (16000, 1)]))], 1)
    c = GS['cae'] + 7 / GU['PULSO']; canta = respira(canta, [(p.t(b), k) for b, k in [(GS[x], .30) for x in ('nav', 'ir', 'maquinita', 'puntos', 'compartir', 'anadir', 'listo', 'instalar') if x in GS] + [(c, .6), (GS['icono'], .7), (GS['croa'], .8)]])
    PARTES.update(canta=canta, pega=pega, encima=encima); return remata(suma2(canta, pega, encima), FIN, -14.5, .22), p


if __name__ == '__main__':
    so = sys.argv[1]; y, p = mezcla(so); guarda(y, sys.argv[2]); print(f'{so}: {y.shape[1] / SR:.3f} s, {sonoridad(y):.1f} LUFS, pico {20 * np.log10(np.abs(y).max()):.1f} dB')
    if os.environ.get('MIDE'):
        G_ = GU[so]; B = sorted({0, 3, 4, 7, 8, 12, 14, 16, *([18, 20, 22, 24, 26] if so == 'iphone' else [18]), round(G_['cae'] + .22), G_['avion'], G_['icono'], G_['icono'] + 2, G_['croa'], G_['croa'] + 1.25, G_['fin'] - 1, G_['fin']})
        for a, b in zip(B, B[1:]): i, j = int(a * Q * SR), int(b * Q * SR); print(f'{a:6.2f}–{b:<6.2f}', ' '.join(f'{n} {sonoridad(x[:, i:j]) if j - i > .45 * SR else 20 * np.log10(np.sqrt((x[:, i:j] ** 2).mean()) + 1e-9):6.1f}' for n, x in (('total', y), *PARTES.items())))
    if os.environ.get('GUARDA'): np.savez_compressed(os.environ['GUARDA'], **{k: v.astype(np.float32) for k, v in PARTES.items()})
