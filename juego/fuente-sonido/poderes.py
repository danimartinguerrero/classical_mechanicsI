# El sonido de los poderes: el golpe de tráiler con el que se lanzan, las texturas de sus efectos y la firma de los cuarenta personajes que llegaron después.
from efectos import *
from efectos import _tt
from numba import njit


# ---- materiales
@njit(cache=True)
def _ventana(x, f, k):                                                      # filtro de banda que se puede mover muestra a muestra
    y = np.empty(x.size); a = b = 0.
    for i in range(x.size): g = np.tan(np.pi * min(f[i], 21000.) / 48000); q = 1 / (1 + g * (g + k)); v = x[i] - b; u = q * a + g * q * v; w = b + g * q * a + g * g * q * v; a = 2 * u - a; b = 2 * w - b; y[i] = k * u
    return y


def aire(d, F, q=1.2, vol=None, k=0):                                       # viento, vapor o agua: ruido por una ventana que se mueve. F: puntos (0–1, Hz)
    n = int(d * SR); u = np.arange(n) / n; f = np.exp(np.interp(u, *zip(*[(a, np.log(b)) for a, b in F]))); return _ventana(np.random.default_rng(k).standard_normal(n), f, 1 / q) * (np.sin(np.pi * u) ** .8 if vol is None else np.interp(u, *zip(*vol))) * np.minimum(1, np.minimum(u, 1 - u) * d / .008)
def metal(m, d, brillo=1900):                                               # metal grave de tráiler: se abre de golpe y se cierra
    n = int(d * SR); u = np.arange(n) / n; f = hz(m); x = sum(S.osc('sierra', f * r, n) for r in (.9965, 1., 1.0042)) / 3; return (filtro(x, 'low', 420, 3) * np.exp(-u * 2.2) + filtro(x, 'low', brillo) * np.exp(-u * 7) * .9) * np.minimum(1, u * d / .006) * np.minimum(1, (1 - u) * d / .1)
def crujido(g, f, d=.02):                                                   # una grieta: chasquido y un tono de cristal que se apaga
    t = _tt(d * 7); return (filtro(g.standard_normal(t.size), 'band', [1400, 7000]) * np.exp(-t / .004) * .9 + np.sin(2 * np.pi * f * t) * np.exp(-t / d) * .5) * np.minimum(1, t / .0004)
def bongo(f): t = _tt(.34); return (np.sin(2 * np.pi * (f * t + f * .10 * .02 * (1 - np.exp(-t / .02)))) * np.exp(-t / .065) + .35 * np.sin(2 * np.pi * f * 2.14 * t) * np.exp(-t / .03) + filtro(np.random.default_rng(int(f)).standard_normal(t.size), 'band', [900, 5000]) * np.exp(-t / .006) * .5) * np.minimum(1, t / .0008)
def vidrio(f, d=1.6): t = _tt(d); return sum(a * np.sin(2 * np.pi * f * r * t + k) * np.exp(-t / T) for k, (r, a, T) in enumerate(((1, 1, .55), (1.002, .7, .6), (2.76, .16, .16), (4.07, .07, .07)))) * np.minimum(1, t / .012) * np.minimum(1, (d - t) / .1) * .4
def nieve(k): t = _tt(.26); g = np.random.default_rng(k); x = np.zeros(t.size); [x.__setitem__(slice(i, i + 150), x[i:i + 150] + g.standard_normal(150) * np.exp(-np.arange(150) / 34) * g.uniform(.3, 1)) for i in (g.beta(1.6, 2.2, 46) * (t.size - 200)).astype(int)]; return filtro(filtro(x, 'high', 900), 'low', 5200)
def suena(p, t, k, w, v, d, pan=0., g=1., **q): e = {x: q.pop(x) for x in ('sala', 'nave', 'eco') if x in q}; p.pon(t, inst(k).nota(w, v, d, **q), g, pan, **{**R, **e})   # una nota, con sus ajustes


# ---- el poder: se lanza, se carga y lo que suena mientras dura
def poder(p):                                                               # el aire se retira, golpe de metales y subgrave, y una estela
    t = .16; p.pon(0, S.soplo(.16, 260, 5600, 2.4), .50, sala=.2); golpe(p, t, 1.05, 'D2'); p.pon(t, S.choque(1.2), .22, sala=.2, nave=.2); p.pon(t, metal('D2', 1.1), .34, 0, sala=.2, nave=.2); p.pon(t, metal('A2', .9, 1500), .16, .2, sala=.2, nave=.2)
    for w, v, q in (('D3', .95, .15), ('A3', .75, -.3), ('D4', .5, .3)): suena(p, t, 'trompa', w, v, .40, q, 1.1, atq=.012, rel=.6, brillo=2600, nave=.35)
    p.pon(t + .05, desliza(1.25, ((0, 'D3'), (.25, 'D2'), (1, 'A0')), np.sin, ((0, 0), (.08, 1), (1, 0))), .30); caja(p, t + .06, 'D5 A5 D6 F#6', .13, .045)
def listo(p): [p.pon(i * .05, inst('celesta').nota(w, .7, .9), 1.1, -.2 + .15 * i, sala=.2, nave=.35) for i, w in enumerate('D5 F#5 A5 D6'.split())]; toca(p, .15, 'D6', 'glock', .5, .1, 1.1, .1, nave=.5)
def madera(p): p.pon(.002, S.madera(410), .60, -.05, sala=.35); p.pon(.004, S.madera(640), .25, .05, sala=.35); p.pon(.003, S.tamboril(), .22, sala=.3, nave=.05)
def abismo(p):                                                              # algo muy grande se lo va tragando todo
    x = inst('uh').nota('D3', .6, 1.1, atq=.02, rel=.5)[:, ::-1]; p.pon(0, x[:, -int(.75 * SR):] * np.linspace(0, 1, int(.75 * SR)) ** 1.5, 1., nave=.5); t = .55
    p.pon(t, desliza(2.1, ((0, 'D3'), (.18, 'D2'), (1, 'D1')), lambda x: np.sin(x) + .35 * np.sin(2 * x) + .16 * np.sin(3 * x), ((0, 0), (.05, 1), (.4, .8), (1, 0))), .46); p.pon(t, metal('D2', 1.6, 900), .20, sala=.2, nave=.4); p.pon(.1, aire(2.3, ((0, 900), (.25, 420), (1, 70)), 1., ((0, 0), (.22, 1), (1, 0)), 3), .40, nave=.3); [suena(p, t + .1, 'chelos_s', w, .42, 1.3, q, atq=.3, rel=1.2, brillo=1300, nave=.6) for w, q in (('D2', -.3), ('A2', .3), ('Eb3', 0))]
def viento(p):                                                              # una racha, con su silbido
    p.pon(0, aire(1.9, ((0, 260), (.38, 1250), (.6, 800), (1, 300)), 1.3, k=1), .50, -.55, sala=.2, nave=.2); p.pon(.12, aire(1.9, ((0, 300), (.42, 1700), (1, 380)), 1.6, k=2), .42, .55, sala=.2, nave=.2); p.pon(.1, aire(1.7, ((0, 620), (.4, 1180), (.62, 940), (1, 560)), 26, k=3), 2.1, .1, sala=.2, nave=.4)
def zumbe(p):                                                               # la corriente que entra y sale de una bobina
    n = int(1.9 * SR); u = np.arange(n) / n; f = 98 * 2 ** (np.interp(u, (0, .5, 1), (0, 12, 12)) / 12); x = S.osc('sierra', f) * .6 + S.osc('p50', f * 1.003) * .4; a = np.sin(np.pi * u) ** .6 * (.55 + .45 * np.sin(2 * np.pi * np.cumsum(4 + 9 * u) / SR)); p.pon(0, (filtro(x, 'low', 700, 3) + .35 * filtro(x, 'low', 2400) * u) * a, .30, 0, sala=.25, nave=.1); [p.pon(t, chispa(.07), .30 * v, q, sala=.3) for t, v, q in ((.62, .6, -.4), (.95, .8, .3), (1.3, 1, -.1))]
def hielo(p):                                                               # grietas que corren, y el frío
    g = np.random.default_rng(21); [p.pon(t, crujido(g, g.uniform(1700, 4200), g.uniform(.01, .035)), .34 * g.uniform(.25, 1) ** 1.4, g.uniform(-.8, .8), sala=.3, nave=.25) for t in np.sort(np.concatenate([g.beta(1.3, 1.6, 34) * 1.25, .05 + g.exponential(.05, 7)]))]
    p.pon(0, aire(2.0, ((0, 2600), (.5, 5200), (1, 6800)), .9, k=4), .07, nave=.4); [p.pon(.35 + i * .13, vidrio(hz(w)), .13, .5 - .25 * i, sala=.1, nave=.6) for i, w in enumerate('E7 D7 B6 A6 E6'.split())]
def vapor(p):                                                               # la máquina da tres golpes y silba
    for i, t in enumerate((0., .46, .86)): v = .8 + .1 * i; p.pon(t, S.madera(300), .45 * v, -.1, sala=.35); p.pon(t + .01, S.tamboril(), .45 * v, sala=.25); p.pon(t + .05, aire(.38, ((0, 2600), (.15, 1500), (1, 500)), .8, ((0, 0), (.04, 1), (.3, .45), (1, 0)), 5 + i), .42 * v, .35 * (-1) ** i, sala=.3, nave=.15); p.pon(t + .23, S.madera(210), .25 * v, .15, sala=.35)
    for w, q in (('F#5', -.3), ('A5', .3), ('D6', 0)): p.pon(1.24, inst('flauta').nota(w, .55, .55, tono=lambda t: -1.2 * np.exp(-t / .05), atq=.05, rel=.25), 1., q, sala=.3, nave=.45)
    p.pon(1.22, aire(.75, ((0, 3000), (1, 3600)), .8, k=9), .12, sala=.3, nave=.2)
def brasa(p):                                                               # el hilo se va poniendo al rojo
    p.pon(0, aire(2.1, ((0, 160), (.7, 760), (1, 420)), 1., ((0, 0), (.7, 1), (1, 0)), 11), .60, sala=.2, nave=.1); g = np.random.default_rng(12); [p.pon(t, crujido(g, g.uniform(500, 1500), .006), .26 * g.uniform(.2, 1) * min(1, .3 + t), g.uniform(-.6, .6), sala=.3) for t in np.sort(g.beta(2.2, 1.6, 40) * 1.9)]; [suena(p, 0, k, w, .5, 1.5, q, atq=1., rel=.6, brillo=1700, nave=.5) for k, w, q in (('chelos_s', 'D3', -.3), ('chelos_s', 'A3', .3), ('violas', 'F#4', 0))]
def polvo(p):                                                               # polvo de estrellas: notas sueltas que suben
    g = np.random.default_rng(31); E = [midi(w) for w in 'D5 E5 F#5 A5 B5 D6 E6 F#6 A6 B6 D7 F#7'.split()]; T = np.sort(g.beta(1.1, 1.5, 26)) * 1.5
    for i, t in enumerate(T): m = E[int(np.clip(round(i / 25 * 9 + g.normal(0, 1.4)), 0, 11))]; q = g.uniform(-.85, .85); v = .5 + .5 * g.random(); p.pon(t, S.cajita(m, v=.6) * .16 * v if i % 3 else inst('celesta').nota(m, .4 + .25 * v, .7) * .8, 1., q, nave=.6, eco=.18)
def contador(p):                                                            # el contador Geiger, de muchos a pocos
    g = np.random.default_rng(41); t = .02; k = _tt(.006)
    while t < 2.: p.pon(t, (np.sin(2 * np.pi * 2050 * k) + .4 * np.sin(2 * np.pi * 3300 * k)) * np.exp(-k / .0011), .30 * g.uniform(.45, 1), g.uniform(-.25, .35), sala=.25); t += g.exponential(.026 + .06 * t)
    p.pon(0, desliza(2., ((0, 'D4'), (.5, 'E4'), (1, 'D4')), lambda x: np.sin(x) + .3 * np.sin(2.01 * x)), .009, nave=.4)
def cadena(p):                                                              # uno, tres, nueve, veintisiete…
    g = np.random.default_rng(51); t = 0.
    for j, n in enumerate((1, 3, 9, 22, 34)):
        for i in range(n): a = t + (g.uniform(0, .17) if j else 0); w = ('D3', 'A3', 'D4', 'F#4', 'A4', 'D5')[min(5, int(g.integers(0, 2)) + j)]; p.pon(a, inst('pizz').nota(w, .5 + .1 * j, .2), .9 / n ** .35, g.uniform(-.9, .9) * min(1, j / 2), sala=.3, nave=.1); j > 1 and p.pon(a, burbuja(300 + 700 * g.random()), .07, g.uniform(-.8, .8), sala=.3)
        t += .24 - .012 * j
    p.pon(t - .06, desliza(1.1, ((0, 'D3'), (.2, 'D2'), (1, 'A0')), np.sin, ((0, 0), (.03, 1), (1, 0))), .5); p.pon(t - .06, filtro(np.random.default_rng(8).standard_normal(int(.9 * SR)), 'low', 620) * np.exp(-_tt(.9) / .16), .32, sala=.3, nave=.3)
def cristal(p):                                                             # se rompe
    g = np.random.default_rng(61); t = _tt(.3); p.pon(0, filtro(g.standard_normal(t.size), 'band', [2200, 9500]) * np.exp(-t / .03) * np.minimum(1, t / .0006), .42, sala=.35, nave=.2); p.pon(0, S.madera(260), .35, sala=.3)
    for x in np.concatenate([g.uniform(0, .05, 9), .05 + g.beta(1.1, 2.4, 26) * .95]): d = g.uniform(.03, .16); k = _tt(d * 6); f = g.uniform(2300, 6800); p.pon(x, (np.sin(2 * np.pi * f * k) + .5 * np.sin(2 * np.pi * f * 1.47 * k)) * np.exp(-k / d) * np.minimum(1, k / .0008), .085 * g.uniform(.3, 1), g.uniform(-.8, .8), sala=.3, nave=.3)
def granos(p):                                                              # cien bolas que caen y se reparten
    g = np.random.default_rng(71); [p.pon(t, S.madera(f), .20 * g.uniform(.4, 1), g.uniform(-.7, .7), sala=.3, nave=.05) for t, f in zip(np.sort(g.beta(1.5, 1.9, 74)) * 1.75, g.choice((880, 990, 1175, 1320, 1480, 1760), 74, p=(.34, .24, .17, .12, .08, .05)))]
def mecanismo(p):                                                           # ruedas dentadas
    for i in range(21): t = .02 + i * .085; p.pon(t, S.madera((1700, 1350)[i % 2]), .20, .35 * (-1) ** i, sala=.3); i % 3 == 0 and p.pon(t, S.madera(620), .24, -.3, sala=.35); i % 6 == 0 and p.pon(t, S.madera(330), .34, .2, sala=.35)
    p.pon(0, aire(1.8, ((0, 420), (.5, 560), (1, 430)), 3., k=15), .16, sala=.3); p.pon(1.80, timbre(1174.7, 1.2), .26, .1, sala=.3, nave=.35)
def destello(p): p.pon(0, desliza(.42, ((0, 'D7'), (.12, 'A6'), (1, 'D5')), np.sin, ((0, 0), (.04, 1), (1, 0))), .14, -.4, sala=.2, nave=.4); p.pon(.03, vidrio(hz('D6'), 1.1), .24, .1, nave=.5); p.pon(.10, vidrio(hz('A6'), 1.1), .16, .4, nave=.6); p.pon(0, aire(.4, ((0, 7000), (1, 2200)), 1.4, ((0, 1), (1, 0)), 6), .12, .2, nave=.3)


# ---- los personajes nuevos, cada uno con lo suyo
def carnot(p):                                                              # la máquina de vapor, y París
    for i, t in enumerate((0., .34)): p.pon(t, S.tamboril(), .30, sala=.25); p.pon(t + .03, aire(.24, ((0, 2300), (1, 600)), .8, ((0, 0), (.05, 1), (1, 0)), i), .32, .3 * (-1) ** i, sala=.3); p.pon(t + .17, S.madera(240), .22, sala=.35)
    for t, w, d in ((.62, 'A4', .16), (.80, 'D5', .16), (.98, 'F#5', .30), (1.30, 'E5', .55)): suena(p, t, 'acordeon', w, .5, d, .15, 1.1)
    suena(p, .62, 'acordeon', 'D4', .32, .62, -.2); suena(p, 1.30, 'acordeon', 'A3', .32, .55, -.2)
def joule(p):                                                               # hijo de cerveceros: el tapón, el chorro y la espuma
    p.pon(.02, plof(), .55, -.1, sala=.3); p.pon(.02, desliza(.07, ((0, 'D4'), (1, 'D5'))), .20, -.1, sala=.3); [p.pon(.28 + i * .062, burbuja(300 + 26 * i + 60 * (i % 3)), .16, -.2 + .04 * i, sala=.3) for i in range(13)]; p.pon(.30, aire(1.15, ((0, 1500), (1, 3600)), .9, ((0, 0), (.3, .6), (.8, 1), (1, 0)), 7), .10, .2, sala=.25); toca(p, 1.16, 'D4+A4+F#5', 'laud', .62, .1, .8, .1); p.pon(1.16, vidrio(hz('A6'), .8), .16, .3, nave=.3)
def clairaut(p):                                                            # el cometa: llega, pasa y se va, de un oído al otro
    n = int(1.7 * SR); u = np.arange(n) / n; f = hz('A5') * 2 ** (np.interp(u, (0, .42, .58, 1), (0, .8, -4.2, -5)) / 12); a = np.exp(-((u - .5) / .23) ** 2); x = (np.sin(2 * np.pi * np.cumsum(f * (1 + .004 * np.sin(2 * np.pi * 6 * u * 1.7))) / SR) + .16 * np.sin(4 * np.pi * np.cumsum(f) / SR)) * a; q = (np.interp(u, (0, .35, .65, 1), (-.9, -.6, .6, .9)) + 1) * np.pi / 4; p.pon(0, np.stack([x * np.cos(q), x * np.sin(q)]) * 1.4, .13, nave=.35)
    p.pon(.35, aire(1.1, ((0, 1300), (.45, 5000), (1, 1500)), 1.1, k=8), .13, .1, nave=.2); caja(p, .95, 'D7 A6 F#6 E6 D6 A5', .11, .10, .7); toca(p, .50, 'D4+A4 - F#4+D5', 'laud', .5, .16, .7, -.2)
def pascal(p):                                                              # la moneda baja rebotando por los clavos
    t = 0.; g = np.random.default_rng(2)
    for i, w in enumerate('D7 B6 A6 F#6 E6 D6 B5 A5 F#5'.split()): p.pon(t, S.cajita(w, v=.8), .20, .5 * (g.random() * 2 - 1), sala=.15, nave=.3); p.pon(t, S.madera(1500 - 90 * i), .16, 0, sala=.3); t += .15 - .007 * i
    p.pon(t + .02, S.madera(520), .40, sala=.35); toca(p, t + .02, 'D4+A4+D5', 'laud', .6, .1, 1.)
def meitner(p):                                                             # el paseo por la nieve, y una gota que se parte en dos
    p.pon(.0, nieve(1), .62, -.35, sala=.3); p.pon(.40, nieve(2), .62, .30, sala=.3); suena(p, .72, 'cola', 'D5', .55, .5, 0, 1.1, nave=.35); [suena(p, 1.06, 'cola', w, .62, 1.2, q, 1.1, nave=.4) for w, q in (('A4', -.55), ('F#5', .55))]; caja(p, 1.08, 'A6 D7', .10, .08, .2)
def fermi(p):                                                               # una, dos, cuatro, ocho
    g = np.random.default_rng(3); t = 0.
    for j, n in enumerate((1, 2, 4, 8, 16)):
        for i in range(n): p.pon(t + .26 * i / n, inst('pizz').nota(('D4', 'F#4', 'A4', 'D5', 'E5')[j], .5 + .08 * j, .2), .95 / n ** .3, (0 if n == 1 else -.8 + 1.6 * i / (n - 1)), sala=.3); j > 2 and p.pon(t + .26 * i / n, S.madera(1300 + 200 * (i % 3)), .10, g.uniform(-.8, .8), sala=.3)
        t += .28
    toca(p, t, 'D3+A3+D4+F#4', 'laud', .66, .1, 1.); p.pon(t, S.tamboril(), .30, sala=.25, nave=.1)
def oppenheimer(p):                                                         # sobrio: un chelo que baja y una campana lejos
    p.pon(0, inst('chelos').nota('A3', .5, 1.9, atq=.12, rel=.8, tono=[(0, 0), (.55, 0), (.72, -4), (1.2, -4), (1.4, -7), (2.4, -7)]), 1.1, -.1, sala=.25, nave=.45); p.pon(0, subgrave('D2', .8, 1.7, .25, .5, calor=.5), .8); p.pon(.62, campana(293.7, 3.2, 1.), .7, .3, nave=.7)
def feynman(p):                                                             # sus bongós
    for t, f, v in ((0, 392, 1.), (.125, 392, .5), (.25, 294, .9), (.375, 392, .55), (.50, 392, .95), (.6875, 294, .6), (.75, 392, .8), (.875, 294, .95), (1.0, 392, 1.), (1.125, 392, .5), (1.1875, 392, .6), (1.25, 294, 1.)): p.pon(t * 1.02, bongo(f), .42 * v, -.25 if f > 300 else .25, sala=.35, nave=.05)
    toca(p, 1.30, 'D4+F#4+A4+D5', 'laud', .62, .1, .8)
def rubin(p):                                                               # gira igual de rápido por dentro que por fuera
    [p.pon(.02 + i * .11, inst('arpa').nota(w, .62, .9), 1.1, .85 * np.sin(2 * np.pi * i / 8), sala=.2, nave=.35) for i, w in enumerate('D4 A4 D5 F#5 A5 F#5 D5 A4 D4 A4 D5 F#5 A5 D6'.split())]; [suena(p, 0, 'uh', w, .26, 1.6, q, atq=.4, rel=.8, nave=.8) for w, q in (('D3', -.4), ('A3', .4))]
def rutherford(p):                                                          # pasan, pasan, pasan… y una vuelve
    for t, q in ((0, -.6), (.22, .1), (.40, .6)): p.pon(t, desliza(.17, ((0, 'D6'), (1, 'A6')), np.sin, ((0, 0), (.2, 1), (1, 0))), .09, q, sala=.3, nave=.2)
    p.pon(.62, desliza(.20, ((0, 'D6'), (1, 'A6')), np.sin, ((0, 0), (.8, 1), (1, .4))), .11, 0, sala=.3); p.pon(.82, crujido(np.random.default_rng(4), 1480, .05), .55, 0, sala=.35, nave=.15); p.pon(.82, S.tamboril(), .42, sala=.3); p.pon(.86, desliza(.34, ((0, 'A6'), (1, 'D5')), np.sin, ((0, 1), (1, 0))), .11, -.3, sala=.3, nave=.25); toca(p, 1.16, 'D3+D4+A4', 'laud', .62, .1, .9)
def planck(p): [suena(p, i * .17, 'cola', w, .58 + .03 * i, .13, -.35 + .1 * i, 1.15, rel=.12, sala=.3, nave=.2) for i, w in enumerate('D4 F#4 A4 D5 F#5 A5'.split())]; [suena(p, 6 * .17, 'cola', w, .72, 1.1, q, 1.1, nave=.35) for w, q in (('D3', -.4), ('A3', -.1), ('F#4', .1), ('D6', .4))]   # a saltos iguales, y al piano: lo tocaba muy bien
def arquimedes(p):                                                          # se mete en la bañera y… ¡eureka!
    p.pon(0, plof(), .80, 0, sala=.35); p.pon(.03, aire(.62, ((0, 2600), (.2, 1300), (1, 480)), .8, ((0, 0), (.05, 1), (.35, .4), (1, 0)), 3), .42, sala=.3, nave=.1); [p.pon(.30 + i * .09, burbuja(f), .17, q, sala=.3) for i, (f, q) in enumerate(((420, -.3), (610, .2), (520, .4), (760, -.1)))]; [p.pon(.76 + i * .055, inst('arpa').nota(w, .7, 1.), 1.15, -.6 + .17 * i, sala=.2, nave=.35) for i, w in enumerate('D4 F#4 A4 D5 F#5 A5 D6 F#6'.split())]
def born(p):                                                                # los dados
    t = 0.; g = np.random.default_rng(14)
    for i in range(15): p.pon(t, S.madera(g.uniform(700, 1500)), .42 * (1 - i / 22), g.uniform(-.4, .4), sala=.35); t += .028 + .0085 * i
    [suena(p, t + .06 + .03 * i, 'vibrafono', w, .6, 1., -.4 + .27 * i, 1., brillo=3200, nave=.35, eco=.15) for i, w in enumerate('D4 A4 E5 F#5'.split())]
def bohr(p):                                                                # sin pasar por en medio: de una órbita a otra, y sale la luz
    suena(p, 0, 'cola', 'D5', .6, .30, .3, 1.1); suena(p, .20, 'cola', 'D5', .45, .30, .3); p.pon(.44, S.madera(1500), .10, sala=.3); suena(p, .44, 'cola', 'D3', .75, 1.3, -.3, 1.15, nave=.25); suena(p, .44, 'cola', 'A3', .5, 1.3, -.2, 1., nave=.25); p.pon(.47, desliza(.5, ((0, 'D6'), (1, 'A6')), np.sin, ((0, 0), (.08, 1), (1, 0))), .10, .5, sala=.2, nave=.5); p.pon(.50, vidrio(hz('A6'), 1.2), .20, .5, nave=.5)
def higgs(p):                                                               # la misma nota, cada vez con más masa
    t = 0.
    for i, w in enumerate('A5 F#5 D5 A4 F#4 D4 A3 D3'.split()): v = i / 7; suena(p, t, 'cola' if i > 3 else 'celesta', w, .42 + .36 * v, .25 + .9 * v ** 2, -.5 + .5 * v, 1.1, sala=.2, nave=.2 + .15 * v); i > 5 and p.pon(t, S.tamboril(), .18 * (i - 5), sala=.25); t += .075 + .032 * i
def copernico(p):                                                           # una danza del Renacimiento, con el Sol en medio
    for t, w, d in ((0, 'D5', .34), (.36, 'F#5', .16), (.54, 'E5', .16), (.72, 'A5', .34), (1.08, 'F#5', .16), (1.26, 'D5', .7)): p.pon(t, inst('flauta').nota(w, .62, d, atq=.035), 1.2, .2, sala=.3, nave=.25)
    toca(p, 0, 'D3+D4 A3 F#4 D3+A3 A3 F#4 D3+A3+D4', 'laud', .58, .18, .7, -.25); [p.pon(t, S.tamboril(), .20, -.1, sala=.3) for t in (0, .72, 1.26)]
def hawking(p):                                                             # del borde se va escapando la luz
    p.pon(0, desliza(1.9, ((0, 'D2'), (.3, 'A1'), (1, 'D1')), lambda x: np.sin(x) + .4 * np.sin(2 * x) + .2 * np.sin(3 * x), ((0, 0), (.15, 1), (1, 0))), .34, nave=.2); suena(p, 0, 'uh', 'D3', .40, 1.3, 0, atq=.3, rel=.8, nave=.7); g = np.random.default_rng(17); [p.pon(.35 + i * .105 + g.uniform(-.02, .02), S.cajita(w, v=.6), .15, (-1) ** i * (.2 + .06 * i), sala=.1, nave=.55, eco=.2) for i, w in enumerate('D5 A5 F#5 D6 A5 E6 F#6 A6 D7 F#7'.split())]
def clausius(p):                                                            # empieza en orden y acaba por todas partes
    g = np.random.default_rng(18); L = 'D5 E5 F#5 A5 B5 A5 F#5 E5 D5 F#5 A5 E5 B5 D5'.split(); [p.pon(max(0, i * .115 + g.normal(0, .004 * i)), inst('vibrafono' if i % 2 else 'celesta').nota(midi(w) - (12 if i % 2 else 0) + int(round(g.normal(0, .12 * i) / 12)) * 12, .62 - .02 * i, .5), 1.1, g.uniform(-1, 1) * min(1, i / 9), sala=.25, nave=.15 + .04 * i) for i, w in enumerate(L)]; p.pon(.2, aire(1.5, ((0, 900), (1, 300)), .8, ((0, 0), (1, 1)), 6) * np.linspace(1, 0, int(1.5 * SR)) ** .5, .10, nave=.3)
def kelvin(p):                                                              # el cable del Atlántico: raya, punto, raya, que es su K, y el frío
    for t, d in ((0, .24), (.34, .08), (.52, .24)): k = _tt(d); p.pon(t, (np.sin(2 * np.pi * 740 * k) + .25 * np.sin(2 * np.pi * 1480 * k)) * np.minimum(1, np.minimum(k, d - k) / .006), .085, -.2, sala=.3, nave=.1); p.pon(t, S.madera(1900), .10, -.2, sala=.25)
    [suena(p, .84 + i * .10, 'vibrafono', w, .6 - .04 * i, .6, -.3 + .15 * i, 1., brillo=3600, nave=.4) for i, w in enumerate('A5 F#5 D5 A4 E4'.split())]; g = np.random.default_rng(6); [p.pon(1.05 + x, crujido(g, g.uniform(2000, 4200), .02), .16 * g.uniform(.3, 1), g.uniform(-.7, .7), sala=.3, nave=.2) for x in np.sort(g.uniform(0, .6, 9))]
def gibbs(p):                                                               # pasa la página, que casi nadie leyó, y al fondo hay un acorde
    p.pon(0, S.soplo(.34, 700, 4600, 1.2), .20, -.3, sala=.3); p.pon(.33, S.soplo(.20, 900, 5200, .8), .22, .2, sala=.3); p.pon(.52, plof(), .16, .2, sala=.3); [suena(p, .60 + t, 'fieltro', w, v, 1.4, q, 1.1, nave=.35) for t, w, v, q in ((0, 'D3', .5, -.4), (.02, 'A3', .45, -.1), (.16, 'E4', .45, 0), (.30, 'F#4', .48, .1), (.46, 'B4', .5, .3), (.64, 'A4', .52, .2))]
def coulomb(p):                                                             # dos iguales se separan, y el hilo cruje
    [p.pon(0, desliza(1.25, ((0, 'D5'), (.12, 'D5'), (1, w)), lambda x: np.sin(x) + .25 * np.sin(2 * x), ((0, 0), (.06, 1), (.6, .6), (1, 0))) * 1., .12, q, sala=.25, nave=.25) for w, q in (('F#5', .85), ('A4', -.85))]; g = np.random.default_rng(5); [p.pon(t, crujido(g, 700 + 260 * i, .012), .26, 0, sala=.35) for i, t in enumerate((.18, .34, .47, .58, .67, .74))]; toca(p, 1.02, 'D4+A4+D5', 'laud', .62, .1, 1., 0)
def poincare(p):                                                            # tres veces lo mismo, empezando casi igual
    L = 'D5 F#5 A5 E5 B5 D6 A5 F#5'.split(); g = np.random.default_rng(19)
    for j, (k, q) in enumerate((('celesta', 0), ('laud', -.7), ('vibrafono', .7))):
        e = .006 * (j - 1)
        for i, w in enumerate(L): p.pon(max(0, i * .17 + e * 1.75 ** i), inst(k).nota(midi(w) + (0 if i < 5 or not j else (-1) ** j * (2, 5, 7)[i - 5]), .58, .5), 1.05, q * min(1, i / 4), sala=.2, nave=.3)
def wu(p):                                                                  # una melodía y su espejo, que no es igual
    L = 'D5 E5 F#5 A5 B5 A5'.split(); [p.pon(i * .125, inst('arpa').nota(w, .66, .3), 1.1, -.7 + .1 * i, sala=.25, nave=.2) for i, w in enumerate(L)]; p.pon(.80, S.madera(1200), .22, 0, sala=.35); [p.pon(.88 + i * .125, inst('arpa').nota(w, .66, .8), 1.1, .7 - .1 * i, sala=.25, nave=.25) for i, w in enumerate('A5 B5 A5 F#5 E5 C5'.split())]
def payne(p):                                                               # las cuatro rayas visibles del hidrógeno, bajadas al oído con sus proporciones
    for i, l in enumerate((656.3, 486.1, 434.0, 410.2)): f = 440 * 656.3 / l; [p.pon(t, vidrio(f * o, 1.9), a, -.6 + .4 * i, sala=.1, nave=.5) for t, o, a in ((i * .20, 2, .26), (.95, 2, .15), (.95, 1, .13))]
    [suena(p, .95, 'uh', w, .20, .9, q, atq=.2, rel=.7, nave=.8) for w, q in (('A3', -.4), ('E4', .4))]


# ---- los dieciséis de «El cielo de Salamanca»
def cuerda(f, d, T=.5, P=5): t = _tt(d); return sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * k / T) / k ** 1.3 for k in range(1, P)) * np.minimum(1, t / .002) * np.minimum(1, (d - t) / .04)      # una cuerda sola, sin caja
def leibniz(p):                                                             # la misma suma, cada vez con pasos más pequeños, hasta que son un deslizamiento
    t = 0.
    for j, n in enumerate((2, 4, 8, 16)): [suena(p, t + i * .34 / n, 'pizz', midi('D4') + round(12 * (i + 1) / n), .5 + .08 * j, .15, -.5 + .25 * j + .2 * i / n, 1. / (1 + .22 * j)) for i in range(n)]; t += .36
    p.pon(t, desliza(.8, ((0, 'D4'), (.75, 'D5'), (1, 'D5')), lambda x: np.sin(x) + .3 * np.sin(2 * x) + .12 * np.sin(3 * x), ((0, 0), (.1, .8), (.8, 1), (1, 0))), .16, .1, sala=.2, nave=.45); toca(p, t + .62, 'D5+A5', 'celesta', .6, .1, 1.1, .2, nave=.5)
def cauchy(p):                                                              # cada vez más cerca de la nota, por arriba y por abajo, y nunca se aparta más
    A = midi('A4'); [suena(p, i * .115 + .004 * i, 'arpa', A + d, .72 - .02 * i, .3, (-1) ** i * .7 * .78 ** i, 1.1) for i, d in enumerate((-12, 10, -7, 5, -4, 3, -2, 1, -1, 0, 0))]; [suena(p, 1.36, 'vibrafono', w, .5, 1.1, q, 1., brillo=3200, nave=.45) for w, q in (('A4', 0), ('D4', -.3), ('F#5', .3))]
def riemann(p):                                                             # tiras cada vez más finas, y la guillotina
    g = np.random.default_rng(61); t = 0.
    for j, n in enumerate((3, 6, 12)): [p.pon(t + i * .33 / n, S.madera(520 * 1.5 ** j * (1 + .5 * np.sin(3 * i / n))), .34 / (1 + .35 * j), -.6 + 1.2 * i / n, sala=.35) for i in range(n)]; t += .36
    p.pon(t, S.soplo(.12, 1800, 7000, .8), .30, sala=.3); p.pon(t + .10, crujido(g, 1900, .02), .55, sala=.4, nave=.2); p.pon(t + .10, plof(), .5, sala=.35); [suena(p, t + .16 + .02 * i, 'cola', w, .55, 1.2, q, 1., nave=.35) for i, (w, q) in enumerate((('D3', -.7), ('A3', -.5), ('F#4', .5), ('D5', .7)))]
def cantor(p):                                                              # tres por dos y dos por tres: dos filas que nunca se acaban, y una nota que no estaba en ninguna
    [suena(p, i * .15, 'celesta', w, .5, .3, -.6, 1.) for i, w in enumerate('D5 E5 F#5 A5 B5 D6 E6 F#6'.split())]; [suena(p, i * .225, 'vibrafono', w, .5, .4, .6, .95, brillo=3000) for i, w in enumerate('D4 A4 E5 B4 F#5'.split())]
    suena(p, 1.28, 'cola', 'C6', .5, 1.2, 0, 1., nave=.6, eco=.3); suena(p, 1.28, 'uh', 'C5', .22, .8, 0, 1., atq=.1, rel=.7, nave=.8)
def fourier(p):                                                             # los armónicos de una nota, uno a uno, y al juntarlos suena la nota
    f = hz('D3')
    for i, k in enumerate((1, 3, 5, 7, 9, 11)): t0 = i * .16; d = 1.95 - t0; t = _tt(d); p.pon(t0, np.sin(2 * np.pi * f * k * t) * np.minimum(1, t / .02) * np.minimum(1, (d - t) / .35) * (.75 + .25 * np.sin(2 * np.pi * (1 + .3 * i) * t)), .20 / k ** .72, (-1) ** i * .16 * i, sala=.2, nave=.3)
    suena(p, 1.05, 'chelos_s', 'D3', .55, .7, -.2, 1., atq=.12, rel=.6, brillo=2400, nave=.35); suena(p, 1.05, 'chelos_s', 'A3', .45, .7, .2, 1., atq=.12, rel=.6, brillo=2400, nave=.35)
def taylor(p):                                                              # se va acercando a la melodía: primero una nota fija, luego la cuesta, luego casi, y luego ella
    M_ = 'D4 F#4 A4 B4 A4 F#4'.split(); V = ([midi('F#4')] * 6, [midi('D4') + x for x in (0, 2, 4, 5, 7, 9)], [midi(w) + e for w, e in zip(M_, (0, 0, 0, -1, 0, 2))], [midi(w) for w in M_]); t = 0.
    for j, L in enumerate(V): [suena(p, t + i * .072, 'pizz' if j < 3 else 'arpa', m + (12 if j == 3 else 0), .42 + .1 * j, .2 if j < 3 else .6, -.6 + .4 * j, .8 + .1 * j) for i, m in enumerate(L)]; t += .475
def agnesi(p):                                                              # el caldero, y la campana de su curva
    g = np.random.default_rng(66); [p.pon(t, burbuja(g.uniform(240, 700)), .16 * g.uniform(.4, 1), g.uniform(-.6, .6), sala=.35) for t in np.sort(g.uniform(0, 1.7, 26))]; p.pon(0, aire(1.9, ((0, 300), (.5, 900), (1, 340)), 1.1, k=7), .14, sala=.2, nave=.2)
    [suena(p, .12 + i * .118, 'celesta', w, .35 + .4 * np.exp(-((i - 5) / 2.2) ** 2), .5, -.7 + .14 * i, 1.05, nave=.4) for i, w in enumerate('D5 E5 F5 A5 C6 D6 C6 A5 F5 E5 D5'.split())]; p.pon(1.5, plof(), .30, 0, sala=.35)
def green(p):                                                               # el molino: las aspas, la rueda de piedra y una giga
    for i in range(6): t = i * .29; p.pon(t, aire(.30, ((0, 320), (.5, 900), (1, 360)), 1.1, k=30 + i), .30, .5 * (-1) ** i, sala=.25, nave=.15); p.pon(t + .04, S.madera(260), .28, -.2, sala=.35); p.pon(t + .185, S.madera(390), .15, .2, sala=.35)
    toca(p, .04, 'D4+A4 - F#4 A4 - D5 B4 - A4 F#4 - A4 D5+D4', 'laud', .55, .097, .5, .1); [suena(p, t, 'chelos_s', 'D3', .35, .5, -.3, .9, atq=.06, rel=.3, brillo=1800) for t in (.04, .62, 1.2)]
def stokes(p):                                                              # la bolita entra, baja cada vez más despacio y toca fondo
    p.pon(0, plof(), .60, 0, sala=.35); p.pon(.02, desliza(1.55, ((0, 'D4'), (.2, 'B3'), (.5, 'A3'), (1, 'G3')), lambda x: np.sin(x) + .2 * np.sin(2 * x), ((0, 0), (.06, 1), (.7, .6), (1, 0))), .13, nave=.35); [p.pon(t, burbuja(f), a, q, sala=.35, nave=.1) for t, f, a, q in ((.10, 520, .16, -.2), (.24, 430, .14, .3), (.44, 360, .13, -.4), (.72, 300, .12, .2), (1.08, 260, .11, -.1))]
    p.pon(1.50, S.madera(900), .22, 0, sala=.35, nave=.1); [suena(p, 1.52, 'arpa', w, .5, 1., q, 1., nave=.4) for w, q in (('G3', -.3), ('D4', 0), ('B4', .3))]
def euclides(p):                                                            # el compás rasca dos veces y salen tres lados iguales
    for t, q in ((0., -.4), (.44, .4)): p.pon(t, S.madera(1700), .16, q, sala=.3); p.pon(t + .03, aire(.36, ((0, 1500), (.5, 2600), (1, 1700)), 2.2, k=int(t * 10) + 3), .12, q, sala=.3, nave=.1); p.pon(t + .03, desliza(.36, ((0, 'D5'), (1, 'A5' if t else 'F#5')), np.sin), .05, q, nave=.4)
    [suena(p, .92 + i * .15, 'laud', w, .62, 1., -.4 + .4 * i, 1.05) for i, w in enumerate('D4 F#4 A4'.split())]; [suena(p, 1.40, 'arpa', w, .55, 1.2, q, 1., nave=.4) for w, q in (('D3', -.4), ('A3', -.1), ('D4', .1), ('F#4', .3), ('A4', .5))]
def hipatia(p):                                                             # un aulós sobre la arena y un corte limpio
    for t, w, d in ((0, 'E5', .30), (.32, 'F5', .13), (.46, 'E5', .13), (.60, 'D5', .24), (.86, 'B4', .5)): p.pon(t, inst('flauta').nota(w, .62, d, atq=.03, tono=lambda x: -.5 * np.exp(-x / .05)), 1.2, .15, sala=.25, nave=.45)
    toca(p, 0, 'E3+B3 - - B3 E3+B3 - - B3', 'laud', .5, .108, .5, -.3); [p.pon(t, S.tamboril(), .16, -.1, sala=.3) for t in (0, .43, .86)]; p.pon(1.24, S.soplo(.14, 1600, 7200, .8), .26, .2, sala=.3); p.pon(1.38, vidrio(hz('E6'), 1.4), .22, .1, nave=.5); p.pon(1.38, vidrio(hz('B5'), 1.4), .14, -.2, nave=.5)
def grassmann(p):                                                           # la misma melodía, contada desde otro sitio
    L = (0, 4, 7, 12, 7, 4); [suena(p, i * .115, 'cola', midi('D4') + d, .6, .25, -.5, 1.) for i, d in enumerate(L)]; p.pon(.72, S.soplo(.22, 500, 3600, 1.1), .18, sala=.3, nave=.1); [suena(p, .92 + i * .115, 'cola', midi('F4') + d, .62, .25 if i < 5 else 1., .5, 1., nave=.2) for i, d in enumerate(L)]
    suena(p, .92, 'chelos_s', 'F3', .35, .8, .3, .9, atq=.06, rel=.6, brillo=2000); suena(p, .0, 'chelos_s', 'D3', .35, .6, -.3, .9, atq=.04, rel=.3, brillo=2000)
def galois(p):                                                              # la pluma corre toda la noche, y al amanecer, un disparo lejano
    g = np.random.default_rng(73); t = .02
    while t < 1.12: d = g.uniform(.03, .09); p.pon(t, aire(d, ((0, 2600), (1, g.uniform(3000, 5200))), 1.6, k=int(t * 1000)), .13 * g.uniform(.5, 1), g.uniform(-.2, .4), sala=.3); t += d + g.uniform(.01, .05)
    N = [midi(w) for w in 'D4 F4 A4 C5 E5'.split()]; [suena(p, i * .11, 'cola', N[k], .42 + .02 * i, .3, -.4 + .2 * k, 1., sala=.25, nave=.25) for i, k in enumerate((0, 1, 2, 3, 4, 2, 0, 4, 1, 3))]
    n = int(.9 * SR); k = _tt(.9); x = g.standard_normal(k.size); p.pon(1.28, (filtro(x, 'low', 900) * np.exp(-k / .05) + .5 * filtro(x, 'low', 260) * np.exp(-k / .22)) * np.minimum(1, k / .002), .42, .5, sala=.2, nave=.9, eco=.3)
def hooke(p):                                                               # se estira, se suelta y tiembla
    p.pon(0, desliza(.42, ((0, 'D3'), (1, 'A3')), lambda x: np.sin(x) + .5 * np.sin(2 * x) + .3 * np.sin(3 * x), ((0, 0), (.2, .5), (1, 1))), .10, sala=.25); g = np.random.default_rng(74); [p.pon(t, crujido(g, 900 + 1400 * t, .008), .16, 0, sala=.3) for t in np.linspace(.03, .4, 9)]
    d = 1.4; t = _tt(d); f = 168 * (1 + .55 * np.exp(-t * 2.6) * np.sin(2 * np.pi * 9.5 * t)); a = 2 * np.pi * np.cumsum(f) / SR; p.pon(.46, (np.sin(a) + .6 * np.sin(2.01 * a) + .4 * np.sin(3.02 * a) + .25 * np.sin(5.03 * a)) * np.exp(-t / .38) * np.minimum(1, t / .002), .26, .1, sala=.35, nave=.2); p.pon(.46, S.madera(620), .3, 0, sala=.3); toca(p, .98, 'D4 A4 D5', 'laud', .55, .10, .8, .1)
def germain(p):                                                             # la placa canta tres notas y la arena corre
    n = int(1.95 * SR); g = np.random.default_rng(75); s = filtro(filtro(g.standard_normal(n), 'high', 3800), 'low', 8200); u = np.arange(n) / SR; p.pon(0, s * sum(np.where(u > t, np.exp(-np.maximum(0, u - t) / .11), 0) for t in (0, .5, 1.)) * np.minimum(1, u / .01), .11, sala=.2, nave=.1)
    for i, (w, d) in enumerate((('D4', .7), ('A4', .7), ('F#5', 1.2))): t = _tt(d); f = hz(w); p.pon(i * .5, sum(a * np.sin(2 * np.pi * f * r * t) for r, a in ((1, 1), (1.003, .7), (2.76, .3), (5.4, .1))) * np.minimum(1, t / .09) * np.exp(-t / .5) * np.minimum(1, (d - t) / .1), .13, -.4 + .4 * i, sala=.2, nave=.45)
    p.pon(1.0, inst('celesta').nota('F#6', .5, 1.), .9, .3, nave=.5)
def avogadro(p):                                                            # una, dos, cuatro, ocho… hasta que ya no se pueden contar
    g = np.random.default_rng(76); E = [midi(w) for w in 'D5 F#5 A5 B5 D6 E6 F#6 A6'.split()]; t = 0.
    for j in range(7): n = 2 ** j; [p.pon(t + (0 if n == 1 else g.uniform(0, .20)), S.cajita(E[int(g.integers(0, min(8, 2 + j)))], v=.6), .30 / n ** .62, g.uniform(-.9, .9) * min(1, j / 3), sala=.15, nave=.35) for _ in range(n)]; t += .215
    p.pon(0, desliza(1.6, ((0, 'D2'), (1, 'D3')), lambda x: np.sin(x) + .4 * np.sin(2 * x), ((0, 0), (1, 1))), .12, nave=.2); golpe(p, 1.56, .5); [suena(p, 1.56, 'vibrafono', w, .6, 1.2, q, 1., brillo=3600, nave=.45) for w, q in (('D4', -.4), ('A4', -.1), ('D5', .1), ('F#5', .4))]


# ---- la máquina de «El cielo de Salamanca»
def pide(p):                                                                # las perseidas suben a la cúpula, una detrás de otra
    g = np.random.default_rng(81); E = [midi(w) for w in 'D5 E5 F#5 A5 B5 D6 E6 F#6 A6 B6 D7'.split()]
    for i in range(22): u = i / 21; p.pon(.02 + .95 * u ** .85, S.cajita(E[int(np.clip(round(u * 9 + g.normal(0, .8)), 0, 10))], v=.6), .11 + .05 * u, g.uniform(-.7, .7), sala=.15, nave=.5, eco=.15)
    p.pon(0, S.soplo(1.0, 600, 5200, 1.6), .10, sala=.2, nave=.3)
def manivela(p):                                                            # el trinquete, la rueda y las cápsulas que se revuelven dentro
    g = np.random.default_rng(82); T = .02 + np.cumsum(np.r_[0, np.interp(np.linspace(0, 1, 15), (0, .3, .8, 1), (.13, .075, .075, .14))])
    for i, t in enumerate(T): p.pon(t, S.madera(980 + 120 * (i % 2)), .24, -.15, sala=.3); p.pon(t + .006, crujido(g, 1500 + 90 * i, .006), .12, -.1, sala=.3); i % 4 or p.pon(t, S.tamboril(), .16, .1, sala=.3)
    [p.pon(t, S.madera(g.uniform(520, 1250)), .13 * g.uniform(.4, 1), g.uniform(-.7, .7), sala=.4, nave=.08) for t in np.sort(g.uniform(.1, 1.35, 34))]; p.pon(0, desliza(1.4, ((0, 'D2'), (.5, 'A2'), (1, 'D2')), lambda x: np.sin(x) + .5 * np.sin(2 * x) + .3 * np.sin(3 * x)), .10, sala=.2)
def rueda_(p):                                                              # baja rodando, bota tres veces y se queda quieta
    t = 0.
    for i in range(9): p.pon(t, S.madera(760 - 25 * i), .20 + .02 * i, -.5 + .09 * i, sala=.35); t += .062 - .002 * i
    for v, d in ((1., .24), (.6, .16), (.34, .10), (.18, .06), (.09, 0)): p.pon(t, S.madera(430), .52 * v, .1, sala=.35, nave=.1); p.pon(t, plof(), .42 * v, .1, sala=.3); t += d
def desvela(p):                                                             # se abre, y sale el cielo entero
    p.pon(.0, crujido(np.random.default_rng(84), 1500, .02), .40, 0, sala=.4); p.pon(.01, plof(), .5, 0, sala=.35); p.pon(.02, S.soplo(.55, 500, 7000, .8), .26, sala=.2, nave=.4); golpe(p, .06, .8, 'D2')
    [suena(p, .06 + i * .042, 'arpa', w, .62 + .02 * i, 1.4, -.7 + .12 * i, 1.1, nave=.45) for i, w in enumerate('D3 A3 D4 F#4 A4 B4 D5 E5 F#5 A5 D6 F#6'.split())]; caja(p, .50, 'A5 D6 E6 F#6 A6 D7', .20, .06, .5, nave=.7, eco=.3)
    [suena(p, .10, k, w, v, 1.5, q, 1., atq=.05, rel=1.1, nave=.6) for k, w, v, q in (('uh', 'D4', .40, -.4), ('uh', 'A4', .36, .1), ('uh', 'F#5', .34, .4), ('trompa', 'D3', .55, 0), ('trompa', 'A3', .5, .2))]; toca(p, .56, 'D6+F#6', 'glock', .5, .1, 1.2, .2, nave=.6)
def prisma(p):                                                              # baja el cristal, le entra un rayo, sale el arcoíris y se queda un solo color
    p.pon(0, aire(.5, ((0, 5200), (1, 1500)), 1.3, k=86), .14, -.4, nave=.3); p.pon(.40, vidrio(hz('D6'), 1.2), .30, -.4, sala=.2, nave=.5); p.pon(.45, aire(.30, ((0, 900), (1, 6800)), 1.6, ((0, 0), (.8, 1), (1, 0)), 87), .30, -.5, sala=.2, nave=.2); p.pon(.72, crujido(np.random.default_rng(88), 3600, .02), .30, -.2, sala=.3, nave=.2)
    for i, w in enumerate('D5 E5 F#5 A5 B5 D6 E6 F#6'.split()): t = .74 + .058 * i; p.pon(t, vidrio(hz(w), .85), .17, -.6 + .17 * i, nave=.55); suena(p, t, 'arpa', w, .55, .9, -.6 + .17 * i, .9, nave=.4)
    p.pon(1.50, vidrio(hz('A5'), .95), .34, .15, sala=.2, nave=.6, eco=.2); [suena(p, 1.46, 'violas', w, .40, .7, q, atq=.18, rel=.7, nave=.5) for w, q in (('D4', -.3), ('A4', .3))]
def eclipse(p):                                                             # se hace de día, la Luna va tapando el Sol, cantan los grillos y aparece la corona
    [suena(p, .02, 'violines_s', w, .42, 1.1, q, atq=.35, rel=.8, brillo=3200, nave=.5) for w, q in (('D4', -.4), ('F#4', .1), ('A4', .4))]; caja(p, .10, 'A5 D6 F#6', .12, .09, .4, nave=.5)
    p.pon(.45, desliza(1.4, ((0, 'D3'), (1, 'A1')), lambda x: np.sin(x) + .35 * np.sin(2 * x) + .15 * np.sin(3 * x), ((0, 0), (.3, .7), (.92, 1), (1, 0))), .30, sala=.2, nave=.2); p.pon(.5, aire(1.35, ((0, 2600), (1, 240)), 1., ((0, 0), (.6, 1), (1, 0)), 89), .34, nave=.3); g = np.random.default_rng(90)
    for t, f, q in [(t, f, q) for f, q, L in ((4300, -.7, (1.20, 1.62, 2.5, 2.92)), (4750, .7, (1.36, 1.80, 2.7, 3.1))) for t in L]: [p.pon(t + .028 * j, np.sin(2 * np.pi * f * _tt(.02)) * np.sin(np.pi * np.arange(_tt(.02).size) / _tt(.02).size), .045, q, sala=.3, nave=.15) for j in range(4)]
    t = 1.78; golpe(p, t, .75, 'D2'); p.pon(t, vidrio(hz('D7'), 1.4), .30, .1, nave=.6, eco=.2); toca(p, t, 'A5+D6', 'glock', .55, .1, 1.3, .1, nave=.6)
    [suena(p, t + .02, k, w, v, 1.7, q, 1., atq=.10, rel=1.2, nave=.65) for k, w, v, q in (('uh', 'D4', .42, -.4), ('uh', 'A4', .40, .4), ('uh', 'E5', .34, 0), ('chelos_s', 'D2', .5, 0))]; [p.pon(t + .12 + .11 * i, vidrio(hz(w), 1.), .07, g.uniform(-.7, .7), nave=.7) for i, w in enumerate('A6 E7 D7 B6 F#6 A6'.split())]
def brote(p):                                                               # dos chorros a la vez: el fogonazo, el golpe y lo que se va apagando
    golpe(p, 0, 1., 'D1'); p.pon(0, S.choque(1.6), .24, sala=.2, nave=.3); p.pon(0, aire(1.9, ((0, 7200), (.2, 3000), (1, 260)), .9, ((0, 0), (.02, 1), (.35, .5), (1, 0)), 91), .55, -.6, sala=.2, nave=.3); p.pon(.015, aire(1.9, ((0, 6400), (.2, 2600), (1, 220)), .9, ((0, 0), (.02, 1), (.35, .5), (1, 0)), 92), .55, .6, sala=.2, nave=.3)
    p.pon(.02, desliza(1.7, ((0, 'D7'), (.12, 'D5'), (1, 'D2')), lambda x: np.sin(x) + .25 * np.sin(2 * x), ((0, 0), (.02, 1), (.3, .45), (1, 0))), .12, sala=.2, nave=.4); p.pon(0, metal('D2', 1.5, 2600), .30, sala=.2, nave=.3); [p.pon(.05 + .05 * i, vidrio(hz(w), 1.3), .11, -.6 + .3 * i, nave=.6) for i, w in enumerate('D6 A6 D7 F#7 A7'.split())]
MAQUINA = dict(pide=(2, pide, -22), manivela=(2, manivela, -20), rueda=(1.6, rueda_, -19), desvela=(3, desvela, -15), prisma=(2.6, prisma, -21), eclipse=(3.6, eclipse, -18), brote=(2.6, brote, -15.5), dinamo=(3, lambda p: dinamo(p), -16))

# ---- el duelo: acertar, lanzar y dar. Cada rareza pesa más que la anterior
def ruido(d, T, lo, hi, k=1): t = _tt(d); return filtro(np.random.default_rng(k).standard_normal(t.size), 'band', [lo, hi]) * np.exp(-t / T) * np.minimum(1, t / .002) * np.minimum(1, (d - t) / .05)
def acero(f, d=1.1): t = _tt(d); return sum(a * np.sin(2 * np.pi * f * r * t + k) * np.exp(-t / T) for k, (r, a, T) in enumerate(((1, 1, .30), (1.49, .8, .24), (2.23, .7, .16), (3.11, .5, .10), (4.37, .35, .06), (5.9, .2, .04)))) * np.minimum(1, t / .0008) * np.minimum(1, (d - t) / .1) * .3   # dos hojas que se tocan
def suma(k):
    def f(p): p.pon(.002, S.madera((620, 700, 780, 860, 940)[k]), .28, sala=.25); caja(p, .01, ('D5', 'D5 A5', 'D5 F#5 A5', 'D5 F#5 A5 D6', 'D5 A5 D6 F#6 A6 D7')[k], .22, .042, .1, eco=.08); toca(p, .0, ('D4', 'D4 A4', 'D4 F#4 A4', 'D4 F#4 A4 D5', 'D3 A3 D4 F#4 A4 D5')[k], 'laud', .42 + .05 * k, .04, .9); k > 2 and toca(p, .10, 'A5 D6' if k == 3 else 'A5 D6 F#6', 'glock', .4, .07, .9, .2, nave=.4); k > 3 and acorde(p, .02, 'D4 F#4 A4', .7, .30)
    return f
def tiro(p): p.pon(0, aire(.34, ((0, 500), (.35, 2600), (1, 900)), 1.4, k=61), .42, sala=.2, nave=.1); p.pon(0, desliza(.26, ((0, 'A3'), (1, 'A4'))), .10, sala=.2)
def carga(p):                                                               # el chirrido de dos estrellas que caen en espiral, cada vez más agudo y más fuerte, como el que midió LIGO
    n = int(.72 * SR); u = np.arange(n) / n; f = 62 * (1 - .985 * u) ** -.55; x = np.sin(2 * np.pi * np.cumsum(f) / SR) + .5 * np.sin(4 * np.pi * np.cumsum(f) / SR) + .3 * np.sin(6 * np.pi * np.cumsum(f) / SR); p.pon(0, x * (.15 + .85 * u ** 2.2) * np.minimum(1, (1 - u) / .01), .34, sala=.2, nave=.25); p.pon(0, aire(.74, ((0, 300), (1, 5200)), 1.2, ((0, 0), (.95, 1), (1, 0)), 62), .22, sala=.2, nave=.2); [p.pon(.70 * (1 - .8 ** i), S.cajita(74 + i, v=.5), .05 + .008 * i, .6 * (-1) ** i, nave=.4) for i in range(13)]
def funde(p): p.pon(0, ruido(.6, .10, 1500, 9000, 63), .22, sala=.2, nave=.4); [p.pon(i * .012, vidrio(hz(w), .9), .16, -.5 + .33 * i, nave=.5) for i, w in enumerate('D6 F#6 A6 D7'.split())]; golpe(p, 0, .35, 'D2')
def golpe0(p): golpe(p, 0, .30, 'D3'); p.pon(0, ruido(.25, .045, 300, 2600, 64), .42, sala=.3); g = np.random.default_rng(65); [p.pon(t, crujido(g, g.uniform(600, 1600), .004), .13, g.uniform(-.4, .4), sala=.3) for t in g.uniform(.02, .24, 9)]
def golpe1(p): golpe(p, 0, .60, 'A2'); p.pon(0, ruido(.5, .10, 120, 1500, 66), .85, sala=.3, nave=.1); p.pon(.01, aire(.55, ((0, 1400), (1, 260)), .9, ((0, 1), (1, 0)), 67), .35, sala=.3, nave=.15); g = np.random.default_rng(68); [p.pon(t, crujido(g, g.uniform(500, 1400), .006), .15, g.uniform(-.6, .6), sala=.3) for t in g.exponential(.14, 16)]
def golpe2(p):                                                              # el púlsar: pulsos muy seguidos que se apagan
    golpe(p, 0, .55, 'D2'); p.pon(0, chispa(.22, 7000), .60, sala=.3, nave=.1); [p.pon(.036 * i, ruido(.03, .006, 900, 5200, 70 + i), .55 * .82 ** i, .5 * (-1) ** i, sala=.3) for i in range(14)]; p.pon(0, desliza(.5, ((0, 'D6'), (1, 'D4')), np.sin, ((0, 1), (1, 0))), .13, sala=.2, nave=.3); p.pon(.01, vidrio(hz('A5'), .8), .16, nave=.4)
def golpe3(p):                                                              # el magnetar: zumba, salta el arco y retumba
    golpe(p, 0, .85, 'D2'); p.pon(0, metal('D2', .9, 1700), .32, sala=.2, nave=.2); p.pon(0, chispa(.5), .80, -.2, sala=.3, nave=.1); p.pon(.12, chispa(.3), .55, .35, sala=.3); p.pon(0, M.trueno(1.3), .36, sala=.3, nave=.25); t = _tt(.8); p.pon(0, np.sign(np.sin(2 * np.pi * 49 * t)) * np.sin(2 * np.pi * 98 * t) * np.exp(-t / .22) * np.minimum(1, t / .004), .13, sala=.2); suena(p, 0, 'trompa', 'D3', .7, .4, .1, 1., atq=.02, rel=.4, nave=.3)
def golpe4(p):                                                              # la kilonova: el estallido, la onda y el oro que cae
    golpe(p, 0, 1.25, 'D2'); golpe(p, .15, .6, 'A1'); p.pon(0, S.choque(1.8), .38, sala=.2, nave=.3); p.pon(0, metal('D2', 1.6), .42, sala=.2, nave=.3); p.pon(0, ruido(1.8, .32, 60, 2400, 90), .95, sala=.3, nave=.4); p.pon(.02, aire(1.9, ((0, 5200), (.3, 1400), (1, 260)), .8, ((0, 1), (.3, .6), (1, 0)), 91), .55, sala=.2, nave=.4)
    [suena(p, .01, k, w, v, 1.0, q, 1., atq=.02, rel=.9, nave=.5) for k, w, v, q in (('trompa', 'D3', .95, .1), ('trompa', 'A3', .85, -.3), ('trompa', 'F#4', .6, .3), ('coro', 'D4', .55, -.2), ('coro', 'A4', .5, .2))]; g = np.random.default_rng(92); E = [midi(w) for w in 'D7 A6 F#6 E6 D6 B5 A5 F#5'.split()]; [p.pon(.22 + 1.7 * (i / 25) ** 1.2, S.cajita(E[min(7, int(i / 26 * 8 + g.uniform(0, 1.4)))], v=.6), .15 * (1 - i / 34), g.uniform(-.8, .8), nave=.7, eco=.2) for i in range(26)]
def choca(p): p.pon(0, acero(1240), .80, -.15, sala=.35, nave=.25); p.pon(.012, acero(1655, .9), .55, .25, sala=.35, nave=.25); p.pon(0, ruido(.14, .02, 2400, 9000, 94), .30, sala=.3); golpe(p, 0, .35, 'D3'); g = np.random.default_rng(95); [p.pon(t, crujido(g, g.uniform(2400, 5200), .006), .10, g.uniform(-.6, .6), sala=.3) for t in g.exponential(.09, 12)]
def vuela(p): golpe(p, 0, .8, 'D2'); p.pon(0, ruido(.4, .07, 200, 3200, 96), .6, sala=.3, nave=.1); p.pon(.02, desliza(1.0, ((0, 'D5'), (.28, 'A5'), (1, 'D4')), lambda x: np.sin(x) + .12 * np.sin(2 * x), ((0, 0), (.06, 1), (.85, .8), (1, 0))) * (1 + .25 * np.sin(2 * np.pi * 9 * _tt(1.0))), .13, .1, sala=.2, nave=.35); p.pon(.02, aire(1.0, ((0, 900), (.3, 2400), (1, 700)), 1.3, k=97), .26, sala=.2, nave=.2)
def chapuzon(p):                                                            # el golpe contra el agua, la columna que cae y las burbujas
    golpe(p, 0, .7, 'A1'); p.pon(0, ruido(.7, .12, 180, 3400, 98), 1.1, sala=.3, nave=.2); p.pon(.03, aire(1.2, ((0, 3600), (.25, 2200), (1, 900)), .7, ((0, 0), (.06, 1), (.4, .5), (1, 0)), 99), .55, sala=.3, nave=.3); g = np.random.default_rng(100); [p.pon(t, burbuja(g.uniform(260, 1100)), .22 * g.uniform(.3, 1), g.uniform(-.7, .7), sala=.3, nave=.1) for t in np.sort(np.r_[g.uniform(.25, .7, 12), g.uniform(.6, 1.5, 15)])]; [p.pon(t, nieve(int(t * 100)), .30, q, sala=.3, nave=.2) for t, q in ((.45, -.4), (.62, .4), (.8, 0))]
def campana_(p): p.pon(.002, filtro(campana(hz('D4'), 3.4, .6, 5), 'low', 4200), 1.0, -.1, sala=.2, nave=.5); p.pon(.002, filtro(campana(hz('A3'), 3.2, .5, 6), 'low', 2400), .5, .2, nave=.5)
DUELO = dict(**{f'suma{k}': (1 + .15 * k, suma(k), -23 + .8 * k) for k in range(5)}, tiro=(.5, tiro, -26), carga=(.9, carga, -20), funde=(1, funde, -20), golpe0=(.6, golpe0, -20.5), golpe1=(.9, golpe1, -19), golpe2=(.9, golpe2, -18), golpe3=(1.4, golpe3, -16.5), golpe4=(2.6, golpe4, -14), choca=(1.1, choca, -18.5), vuela=(1.2, vuela, -17), chapuzon=(1.9, chapuzon, -16.5), campana=(2.8, campana_, -19))

# ---- la biblioteca: el papel, el lacre y lo que brilla según el periodo de la lámina
def hoja_(d, f0, f1, v=1., k=1): n = int(d * SR); u = np.arange(n) / n; g = np.random.default_rng(k); return aire(d, ((0, f0), (1, f1)), 1.1, ((0, 0), (.15, 1), (.7, .5), (1, 0)), k) * (.55 + .45 * np.interp(u * d, np.arange(0, d + .02, .011), g.uniform(0, 1, int(np.ceil((d + .02) / .011)) + 1)[:np.arange(0, d + .02, .011).size])) * v
def sobre_(p): p.pon(0, hoja_(.26, 900, 2600, k=201), .34, -.1, sala=.3, nave=.1); golpe(p, .27, .22, 'D3'); p.pon(.27, ruido(.16, .025, 260, 2600, 202), .46, sala=.3, nave=.1); p.pon(.35, hoja_(.16, 2400, 1500, k=203), .12, .2, sala=.3)
def lacre(p):                                                               # se parte y saltan migas
    g = np.random.default_rng(204); p.pon(0, S.madera(520), .50, sala=.3, nave=.1); p.pon(0, ruido(.12, .014, 900, 6400, 205), .75, sala=.3, nave=.1); golpe(p, 0, .30, 'A2'); [p.pon(t, crujido(g, g.uniform(1200, 4200), .005), .17, g.uniform(-.6, .6), sala=.3) for t in np.r_[g.uniform(.02, .12, 7), g.uniform(.25, .7, 8)]]
def solapa(p): p.pon(0, hoja_(.36, 700, 3200, k=206), .40, .1, sala=.3, nave=.1); p.pon(.36, hoja_(.85, 1100, 4200, k=207), .34, 0, sala=.3, nave=.15); caja(p, .48, 'D5 F5 A5 D6 F6 A6', .12, .085, .1, nave=.5, eco=.2)
def papel(p): p.pon(0, hoja_(.20, 1100, 4600, k=208), .36, -.1, sala=.3, nave=.08); p.pon(.19, ruido(.06, .010, 500, 3600, 209), .30, .1, sala=.3)
def lunar(p): [p.pon(.02 + .09 * i, vidrio(hz(w), 1.3), .17, -.5 + .33 * i, nave=.6, eco=.1) for i, w in enumerate('A5 D6 F6 A6'.split())]; toca(p, 0, 'D3 A3 D4', 'arpa', .5, .05, 1.2, -.2, nave=.4)
def anual(p):                                                               # el sol que da la vuelta: arpa, metales suaves y campanitas
    golpe(p, 0, .5, 'D2'); toca(p, 0, 'D3 F#3 A3 D4 F#4 A4 D5 F#5 A5 D6', 'arpa', .62, .038, 1.3, -.2, 1.05, nave=.45); [suena(p, .04, k, w, v, 1.25, q, 1., atq=.05, rel=1., nave=.55) for k, w, v, q in (('trompa', 'D3', .55, .1), ('trompa', 'A3', .5, -.3), ('uh', 'F#4', .42, .3), ('uh', 'D5', .36, -.2))]; caja(p, .30, 'D6 F#6 A6 D7', .17, .07, .2, nave=.6, eco=.3)
def secular(p):                                                             # lo que pasa una vez: se abre el cielo entero
    golpe(p, 0, 1., 'D1'); p.pon(0, S.choque(1.9), .26, sala=.2, nave=.4); p.pon(0, aire(2.2, ((0, 5600), (.3, 2200), (1, 400)), .9, ((0, 0), (.02, 1), (.35, .45), (1, 0)), 211), .34, sala=.2, nave=.4); toca(p, 0, 'D2 A2 D3 F#3 A3 D4 F#4 A4 D5 F#5 A5 D6', 'arpa', .7, .036, 1.8, -.2, 1.1, nave=.5)
    [suena(p, .03, k, w, v, 2.1, q, 1., atq=.07, rel=1.5, nave=.6) for k, w, v, q in (('trompa', 'D3', .75, .1), ('trompa', 'A3', .68, -.3), ('trompa', 'F#4', .5, .3), ('coro', 'D4', .55, -.25), ('coro', 'A4', .52, .25), ('coro', 'F#5', .42, 0))]; E = 'D6 F#6 A6 D7 F#7 A6 D7 E7 F#7 A7'.split(); [p.pon(.34 + .13 * i, vidrio(hz(w), 1.3), .11, .7 * (-1) ** i, nave=.7, eco=.2) for i, w in enumerate(E)]
def crece(p): n = int(1.3 * SR); u = np.arange(n) / n; p.pon(0, desliza(1.3, ((0, 'D2'), (1, 'A3')), lambda x: np.sin(x) + .4 * np.sin(2 * x) + .2 * np.sin(3 * x), ((0, 0), (.92, 1), (1, 0))) * (.7 + .3 * np.sin(2 * np.pi * np.cumsum(7 + 15 * u) / SR)), .34, sala=.2, nave=.2); p.pon(0, aire(1.3, ((0, 300), (1, 5200)), 1.2, ((0, 0), (.92, 1), (1, 0)), 212), .22, sala=.2, nave=.25)
def globo(p): p.pon(0, aire(1.1, ((0, 1500), (1, 420)), 1.2, ((0, 0), (.06, 1), (1, 0)), 213), .15, -.3, sala=.3); tictac(p, np.cumsum(np.r_[0, .045 * 1.17 ** np.arange(13)]), 780, .17, -.3); p.pon(.02, desliza(.5, ((0, 'A3'), (.5, 'C4'), (1, 'G3')), lambda x: np.sin(x) + .5 * np.sin(2.01 * x) + .3 * np.sin(3.02 * x)), .035, -.3, sala=.35)
def estante(p): [(golpe(p, t, .24 * v, 'A2'), p.pon(t, S.madera(f), .34 * v, q, sala=.3, nave=.1), p.pon(t - .05 if t else 0, hoja_(.09, 900, 1900, k=214 + i), .2, q, sala=.3)) for i, (t, v, f, q) in enumerate(((0, .8, 420, -.3), (.17, .9, 380, 0), (.34, 1, 340, .3)))]; toca(p, .44, 'D4 A4 D5', 'laud', .46, .05, 1.1, nave=.3); caja(p, .48, 'F#5 A5 D6', .16)
LAMINAS = dict(sobre=(1, sobre_, -20), lacre=(1.1, lacre, -18), solapa=(1.5, solapa, -21), papel=(.5, papel, -23), lunar=(1.8, lunar, -21), anual=(2.2, anual, -17), secular=(3.4, secular, -14.5), crece=(1.5, crece, -20), globo=(1.6, globo, -25), estante=(1.4, estante, -20))

# ---- los de «El gran apagón», que vienen de sus novelas
def tictac(p, T, f=1900, v=.26, q=0.): [p.pon(t, S.madera(f * (1 if i % 2 else 1.22)), v, q, sala=.3, nave=.08) for i, t in enumerate(T)]
def termen(d, puntos, vib=5.6, hondo=.32, vol=None):                        # el instrumento que se toca sin tocarlo: casi un seno, con temblor
    n = int(d * SR); u = np.arange(n) / n; m = np.interp(u, *zip(*[(a, midi(b)) for a, b in puntos])) + hondo * np.sin(2 * np.pi * vib * u * d) * np.clip(u * d / .25, 0, 1); x = 2 * np.pi * np.cumsum(440 * 2 ** ((m - 69) / 12)) / SR; return (np.sin(x) + .22 * np.sin(2 * x) + .07 * np.sin(3 * x)) * np.interp(u, *zip(*(vol or ((0, 0), (.06, 1), (.85, .9), (1, 0)))))
def tubo(m, d, v=1.):                                                       # un registro de órgano: octavas y quintas, y el soplo al abrirse
    t = _tt(d); f = hz(m); e = np.minimum(1, t / .018) * np.minimum(1, (d - t) / .09); return (sum(a * np.sin(2 * np.pi * f * r * t + k) for k, (r, a) in enumerate(((.5, .55), (1, 1), (2, .62), (3, .26), (4, .34), (6, .12), (8, .10)))) + .5 * filtro(np.random.default_rng(int(f)).standard_normal(t.size), 'band', [900, 3200]) * np.exp(-t / .02)) * e * .30 * v
def frankenstein(p):                                                        # cae el rayo, y algo empieza a latir
    p.pon(0, chispa(.30), .46, .3, sala=.3, nave=.2); golpe(p, .04, .4, 'D2'); p.pon(.05, ruido(.8, .22, 110, 1300, 131), .60, .1, sala=.3, nave=.35)
    for t, v in ((.72, .55), (1.18, .75), (1.58, .95)): golpe(p, t, .24 * v, 'A2'); golpe(p, t + .15, .16 * v, 'G2'); [p.pon(t + e, filtro(plof(), 'high', 160), .95 * v * w, 0, sala=.3, nave=.1) for e, w in ((0, 1), (.15, .7))]; suena(p, t, 'chelos_s', 'D3', .4 * v, .3, -.3, .9, atq=.03, rel=.25, brillo=1500)
    [suena(p, .74 + .1 * i, 'violines_s', w, .22 + .05 * i, 1.1 - .1 * i, .4, .9, atq=.25, rel=.5, brillo=2600, nave=.4) for i, w in enumerate(('F4', 'G#4', 'A4'))]
def griffin(p):                                                             # pasos en la nieve, una tos y un silbido, y no hay nadie
    [p.pon(t, nieve(140 + i), .62 - .09 * i, -.7 + .28 * i, sala=.25, nave=.1) for i, t in enumerate((0, .30, .60, .90, 1.20))]
    for i, (t, w, d) in enumerate(((.12, 'D5', .22), (.36, 'F5', .12), (.50, 'A5', .32), (.88, 'G#5', .12), (1.02, 'A5', .55))): p.pon(t, termen(d + .08, ((0, w), (1, w)), 6.2, .18), .20 * .80 ** i, -.45 + .24 * i, sala=.2, nave=.5)
    p.pon(1.45, vidrio(hz('A6'), .8), .09, .7, nave=.7)
def jekyll(p):                                                              # un vals de salón, un trago y el mismo vals, torcido
    toca(p, 0, 'D3 A3+F4 A3+F4', 'cola', .44, .14, .2, -.3); toca(p, 0, 'A4 - D5', 'cola', .58, .14, .3, .2); [p.pon(t, burbuja(f), .24, q, sala=.35) for t, f, q in ((.46, 330, -.1), (.55, 420, .1), (.63, 560, 0))]
    p.pon(.70, desliza(.34, ((0, 'A4'), (1, 'D#3')), lambda x: np.sin(x) + .4 * np.sin(2 * x) + .25 * np.sin(3 * x)), .16, sala=.2, nave=.3); golpe(p, 1.0, .5, 'D2'); toca(p, 1.02, 'D2 G#2+C3 G#2+C3', 'cola', .66, .19, .24, -.3); [suena(p, t, 'chelos_s', w, .62, .34, .25, 1., atq=.02, rel=.3, brillo=2400) for t, w in ((1.02, 'G#3'), (1.40, 'C#4'))]
def rappaccini(p):                                                          # el jardín de Padua: una flor que se abre a medio tono de donde debería
    [suena(p, .02 + i * .075, 'arpa', w, .42 + .02 * i, 1., -.6 + .15 * i, 1., nave=.45) for i, w in enumerate('D3 A3 D4 Eb4 F#4 A4 C5 Eb5 F#5'.split())]; [suena(p, t, 'clarinete', w, .46, d, .2, 1.05, nave=.4) for t, w, d in ((.30, 'A4', .26), (.58, 'Bb4', .13), (.72, 'A4', .13), (.86, 'F#4', .20), (1.08, 'Eb4', .22), (1.32, 'D4', .55))]
    [p.pon(t, vidrio(hz(w), 1.), .10, q, nave=.6) for t, w, q in ((.78, 'D6', -.4), (.98, 'Eb6', .3), (1.34, 'A5', 0))]
def nemo(p):                                                                # el órgano del salón, el casco y un eco en el agua
    for t, L, d in ((0, 'A4+A3', .16), (.17, 'G4+G3', .10), (.28, 'A4+A3', .30), (.66, 'D4+F4+A4+D3', 1.05)): [p.pon(t, tubo(w, d), .30, q, sala=.2, nave=.55) for w, q in zip(L.split('+'), (-.2, .2, .4, 0))]
    p.pon(.66, tubo('D2', 1.05), .30, 0, sala=.2, nave=.4); [p.pon(t, burbuja(f), .12, q, sala=.3, nave=.15) for t, f, q in ((.92, 300, -.6), (1.04, 380, -.5), (1.13, 510, -.45), (1.22, 640, -.4))]; ping(p, 1.28, .5)
def ping(p, t=0., v=1.): d = 1.5; x = _tt(d); p.pon(t, (np.sin(2 * np.pi * 1180 * x) + .3 * np.sin(2 * np.pi * 1183 * x)) * np.exp(-x / .16) * np.minimum(1, x / .004), .30 * v, 0, sala=.1, nave=.75, eco=.35)
def smith(p):                                                               # dos relojes que no van a la vez, hasta que se juntan, y prende
    tictac(p, np.arange(0, 1.0, .25), 1700, .24, -.6); tictac(p, .07 + np.arange(0, .95, .232), 2150, .20, .6); p.pon(1.0, S.madera(1900), .34, 0, sala=.3); p.pon(.72, aire(.95, ((0, 240), (.6, 900), (1, 620)), 1., ((0, 0), (.4, 1), (1, 0)), 133), .34, sala=.2, nave=.15)
    g = np.random.default_rng(134); [p.pon(t, crujido(g, g.uniform(700, 1900), .006), .22 * g.uniform(.3, 1), g.uniform(-.4, .4), sala=.3) for t in np.sort(1.02 + g.beta(1.2, 1.8, 18) * .75)]; [suena(p, 1.02 + .06 * i, 'trompa', w, .60, .62, q, 1., atq=.02, rel=.4, nave=.35) for i, (w, q) in enumerate((('D3', -.3), ('A3', 0), ('F#4', .3)))]
def lidenbrock(p):                                                          # una voz en la galería: va, vuelve, y vuelve otra vez
    for i, (t, v) in enumerate(((0, 1.), (.62, .42), (1.20, .19))): [suena(p, t + a, 'trompa', w, .72 * (1 - .12 * i), d, (-.3, .55, -.55)[i], v * 1.25, atq=.015, rel=.3 + .2 * i, brillo=3000 - 900 * i, sala=.2, nave=.25 + .3 * i) for a, w, d in ((0, 'A3', .13), (.15, 'D4', .30))]
    [p.pon(t, S.madera(f), .16 * v, q, sala=.4, nave=.4) for t, f, v, q in ((.42, 620, 1, .7), (.47, 540, .7, .72), (.95, 480, .8, -.6), (1.02, 420, .6, -.62), (1.5, 700, .5, .4))]; p.pon(.1, desliza(1.6, ((0, 'D2'), (1, 'D2'))), .10, nave=.4)
def maston(p):                                                              # tres, dos, uno: el cañón, la bala y una marcha que se ha quedado corta
    [p.pon(t, S.tamboril(), .34, 0, sala=.3) for t in (0, .22, .44)]; [p.pon(t, S.madera(900), .30, .1, sala=.3) for t in (0, .22, .44)]; golpe(p, .66, 1.05, 'D1'); p.pon(.66, S.choque(1.1), .16, sala=.2, nave=.25); p.pon(.66, ruido(.7, .13, 90, 1800, 135), .75, sala=.3, nave=.25)
    p.pon(.72, termen(1.05, ((0, 'D5'), (1, 'D7')), 1., 0., ((0, 0), (.1, 1), (1, 0))), .13, .3, nave=.55); toca(p, 1.12, 'D4+A3 - A4+D4 D5+F#4', 'trompa', .62, .11, .22, -.2, 1.1, nave=.3)
def fausto(p):                                                              # la vela, el caniche que gruñe y el diablo, que toca el violín
    p.pon(0, aire(.5, ((0, 2200), (.4, 900), (1, 400)), 1., ((0, 0), (.08, 1), (1, 0)), 136), .22, -.4, sala=.2); t = _tt(.62); p.pon(.24, filtro(S.osc('sierra', 62 + 9 * np.sin(2 * np.pi * 1.4 * t)) * (.6 + .4 * np.sin(2 * np.pi * 27 * t)), 'low', 620, 3) * np.sin(np.pi * t / .62) ** .7, .34, .2, sala=.3, nave=.2)
    [suena(p, .86 + a, 'violines', w, .60, d, .25, 1.1, atq=.02, rel=.2, nave=.35) for a, w, d in ((0, 'D5', .10), (.11, 'G#5', .10), (.22, 'D5', .10), (.33, 'A5', .10), (.44, 'G#5', .12), (.58, 'D6', .55))]; [suena(p, t, 'pizz', w, .62, .2, -.3, 1.) for t, w in ((.86, 'D3'), (1.08, 'G#3'), (1.30, 'D3'))]; suena(p, 1.44, 'chelos_s', 'D3', .5, .6, -.2, 1., atq=.02, rel=.5, brillo=2200)
def emperatriz(p):                                                          # una fanfarria de corte, y las estrellas
    for t, L, d in ((0, 'D4+A4', .16), (.18, 'D4+A4', .08), (.28, 'F#4+D5', .30), (.62, 'A4+F#5', .60)): [suena(p, t, 'trompa', w, .72, d, -.25 + .5 * i, 1., atq=.012, rel=.3, brillo=3600, nave=.4) for i, w in enumerate(L.split('+'))]
    toca(p, 0, 'D3 - D3 F#3 - - A3', 'laud', .6, .094, .7, -.3); [p.pon(.70 + .10 * i, vidrio(hz(w), 1.1), .13, -.6 + .2 * i, nave=.6) for i, w in enumerate('D6 A6 F#6 D7 B6 A6 D7'.split())]; suena(p, .64, 'uh', 'D5', .26, .9, 0, 1., atq=.2, rel=.7, nave=.7)
def lagado(p):                                                              # el alambique, un fagot que duda y, por fin, un rayo de sol
    g = np.random.default_rng(137); [p.pon(t, burbuja(g.uniform(260, 620)), .15 * g.uniform(.4, 1), g.uniform(-.5, .5), sala=.35) for t in np.sort(g.uniform(0, 1.2, 20))]; [suena(p, t, 'clarinete', w, .55, .10, -.2, 1.05, rel=.08) for t, w in ((0, 'D3'), (.17, 'F#3'), (.34, 'A3'), (.51, 'G#3'), (.78, 'D3'), (.95, 'F#3'), (1.12, 'A3'))]
    p.pon(1.28, vidrio(hz('D6'), 1.2), .26, .1, nave=.5); toca(p, 1.28, 'D5+F#5+A5', 'celesta', .62, .1, 1.0, .1, nave=.5); toca(p, 1.36, 'D6', 'glock', .5, .1, 1., .2, nave=.5)
def micromegas(p):                                                          # pisa un gigante, y otro más grande, y algo muy pequeño les contesta
    for i, t in enumerate((0, .36, .72)): golpe(p, t, .45 + .28 * i, ('A2', 'E2', 'D2')[i]); suena(p, t, 'contrabajo', ('A2', 'E2', 'D2')[i], .7, .3, -.2 + .2 * i, 1.1); p.pon(t, ruido(.3, .05, 80, 500 + 300 * i, 138 + i), .3 + .12 * i, sala=.3, nave=.1)
    [p.pon(1.14 + .062 * i, S.cajita(w, v=.6), .13, .5 - .1 * i, nave=.5, eco=.15) for i, w in enumerate('D7 A6 B6 F#7 D7 A7'.split())]; suena(p, 1.12, 'uh', 'D4', .3, .7, 0, 1., atq=.1, rel=.6, nave=.6)
def cavor(p):                                                               # pesa cada vez menos, y desde la Luna llega un mensaje que no se entiende bien
    p.pon(0, termen(1.15, ((0, 'D4'), (.12, 'D4'), (.55, 'A4'), (.8, 'F#5'), (1, 'A5')), 5.4, .35), .22, -.1, sala=.2, nave=.55); suena(p, 0, 'chelos_s', 'D3', .36, .35, -.3, .9, atq=.04, rel=.8, brillo=1500)
    for t, d in ((1.02, .05), (1.12, .05), (1.22, .14), (1.42, .05), (1.52, .14), (1.72, .05)): x = _tt(d); p.pon(t, np.sin(2 * np.pi * 880 * x) * np.minimum(1, np.minimum(x, d - x) / .004), .12, .55, sala=.1, nave=.35)
    p.pon(.95, filtro(np.random.default_rng(141).standard_normal(int(.95 * SR)), 'band', [1500, 4200]) * np.sin(np.pi * np.linspace(0, 1, int(.95 * SR))), .045, .5, nave=.2)
def viajero(p):                                                             # el reloj se embala, los días pasan volando y, de golpe, silencio
    T = np.cumsum(np.r_[0, .30 * .80 ** np.arange(16)]); tictac(p, T[:-1], 1750, .28, -.1); p.pon(.1, aire(1.25, ((0, 180), (.8, 2400), (1, 5200)), 1.2, ((0, 0), (.9, 1), (1, 0)), 142), .42, sala=.2, nave=.2); p.pon(.15, desliza(1.2, ((0, 'D3'), (1, 'D6')), lambda x: np.sin(x) + .25 * np.sin(2 * x), ((0, 0), (.85, 1), (1, 0))), .10, nave=.4)
    golpe(p, 1.36, .5, 'D2'); [suena(p, 1.38 + .03 * i, 'arpa', w, .5, 1.1, q, 1., nave=.5) for i, (w, q) in enumerate((('D4', -.3), ('E4', 0), ('B4', .3)))]; p.pon(1.80, S.madera(1750), .20, -.1, sala=.3, nave=.3)
def moriarty(p):                                                            # uno, dos, uno; uno, tres, tres, uno: la telaraña se teje sola
    K = 'D3 F3 G#3 B3 D4 F4'.split(); t = 0.
    for i, F in enumerate(((1,), (1, 1), (1, 2, 1), (1, 3, 3, 1))):
        for k, c in enumerate(F): [suena(p, t + .028 * j, 'pizz', midi(K[k + (i > 1)]) + 12 * (j % 2), .50 + .06 * i, .2, -.6 + 1.2 * (k + .5) / len(F), 1.) for j in range(c)]; t += .118
    [suena(p, t, 'chelos_s', w, .55, .75, q, 1., atq=.03, rel=.6, brillo=1900, nave=.35) for w, q in (('D2', -.3), ('G#3', .3))]; p.pon(t + .02, vidrio(hz('F6'), 1.), .10, .2, nave=.6); suena(p, t + .34, 'pizz', 'D3', .66, .2, 0, 1.1)
def sara(p):                                                                # una flauta de caña sobre un bordón, y el sol en los espejos
    [p.pon(t, cuerda(hz(w), 1.4, .9, 9), .11, q, sala=.2, nave=.35) for t, w, q in ((0, 'A3', -.5), (.22, 'D4', .3), (.44, 'D4', .4), (.66, 'D3', -.2), (1.0, 'A3', -.5), (1.22, 'D4', .3))]
    for t, w, d, b in ((.10, 'A4', .22, -2.), (.34, 'B4', .14, -1.), (.50, 'D5', .34, -3.), (.88, 'E5', .14, -1.), (1.04, 'F#5', .16, -2.), (1.22, 'E5', .12, 1.), (1.36, 'D5', .55, 2.)): p.pon(t, inst('flauta').nota(w, .62, d, atq=.03, tono=lambda x, b=b: b * np.exp(-x / .045)), 1.15, .15, sala=.25, nave=.5)
    [p.pon(.92 + .09 * i, vidrio(hz(w), .9), .09, -.6 + .2 * i, nave=.6) for i, w in enumerate('A5 D6 E6 F#6 A6 D7'.split())]
def ping_(p): ping(p)
def burbujas(p): g = np.random.default_rng(143); [p.pon(t, burbuja(f * g.uniform(.94, 1.06)), .30 * a, q, sala=.3, nave=.1) for t, f, a, q in ((0, 300, 1, -.1), (.075, 390, .8, .15), (.14, 520, .7, -.2), (.22, 470, .5, .25), (.28, 680, .45, 0))]
def zambulle(p): p.pon(0, plof(), .7, sala=.3); p.pon(0, ruido(.5, .11, 200, 2600, 144), .55, sala=.3, nave=.15); p.pon(.10, desliza(1.0, ((0, 'D3'), (1, 'D2')), lambda x: np.sin(x) + .2 * np.sin(2 * x)), .16, nave=.3); g = np.random.default_rng(145); [p.pon(t, burbuja(g.uniform(240, 800)), .15 * g.uniform(.3, 1), g.uniform(-.6, .6), sala=.3, nave=.1) for t in np.sort(g.uniform(.18, 1.1, 18))]
def dinamo(p):                                                              # arranca despacio, coge vueltas y se hace la luz
    n = int(1.15 * SR); u = np.arange(n) / n; f = 55 * 2 ** (1.6 * u ** 1.3); x = S.osc('sierra', f) * .5 + S.osc('p50', f * 2.004) * .3; p.pon(0, filtro(x, 'low', 1500, 3) * np.interp(u, (0, .1, .9, 1), (0, .5, 1, 0)) * (.7 + .3 * np.sin(2 * np.pi * np.cumsum(5 + 22 * u) / SR)), .30, sala=.25, nave=.15); tictac(p, np.cumsum(np.r_[0, .15 * .87 ** np.arange(13)]), 900, .16, -.2)
    t = 1.12; golpe(p, t, .65, 'D2'); p.pon(t, vidrio(hz('D6'), 1.4), .30, .1, nave=.6, eco=.2); [suena(p, t + .02, k, w, v, 1.3, q, 1.05, atq=.05, rel=1.1, nave=.6) for k, w, v, q in (('uh', 'D4', .42, -.4), ('uh', 'A4', .40, .2), ('uh', 'F#5', .36, .4), ('trompa', 'D3', .5, 0))]; [suena(p, t + .04 * i, 'arpa', w, .6, 1.2, -.5 + .15 * i, 1.05, nave=.45) for i, w in enumerate('D4 F#4 A4 D5 F#5 A5 D6'.split())]
APAGON = dict(frankenstein=frankenstein, griffin=griffin, jekyll=jekyll, rappaccini=rappaccini, nemo=nemo, smith=smith, lidenbrock=lidenbrock, maston=maston, fausto=fausto, emperatriz=emperatriz, lagado=lagado, micromegas=micromegas, cavor=cavor, viajero=viajero, moriarty=moriarty, sara=sara)

TEXTURAS = dict(poder=(3, poder, -14.5), listo=(2, listo, -21), madera=(1, madera, -22), abismo=(3.2, abismo, -17), viento=(2.6, viento, -20), zumbe=(2.4, zumbe, -21), hielo=(2.8, hielo, -20), vapor=(2.6, vapor, -19), brasa=(2.8, brasa, -21), polvo=(2.8, polvo, -21), contador=(2.4, contador, -23), cadena=(2.6, cadena, -17.5), cristal=(2., cristal, -18), granos=(2.2, granos, -22), mecanismo=(3, mecanismo, -22), destello=(1.8, destello, -21), ping=(1.6, ping_, -23), burbuja=(.8, burbujas, -24), zambulle=(1.8, zambulle, -19))
NUEVOS = dict(carnot=carnot, joule=joule, clairaut=clairaut, pascal=pascal, meitner=meitner, fermi=fermi, oppenheimer=oppenheimer, feynman=feynman, rubin=rubin, rutherford=rutherford, planck=planck, arquimedes=arquimedes, born=born, bohr=bohr, higgs=higgs, copernico=copernico, hawking=hawking, clausius=clausius, kelvin=kelvin, gibbs=gibbs, coulomb=coulomb, poincare=poincare, wu=wu, payne=payne)
DESEOS = dict(leibniz=leibniz, cauchy=cauchy, riemann=riemann, cantor=cantor, fourier=fourier, taylor=taylor, agnesi=agnesi, green=green, stokes=stokes, euclides=euclides, hipatia=hipatia, grassmann=grassmann, galois=galois, hooke=hooke, germain=germain, avogadro=avogadro)


# ---- las tiras: la página carga la de los efectos siempre, la de los poderes al empezar a jugar y las de los personajes de doce en doce, según quién juegue. Los de las colaboraciones van aparte, de ocho en ocho
TODOS = {**SABIOS, **NUEVOS, **DESEOS}
def _voz(k): return toma(2.2, {**TODOS, **APAGON}[k], -22 if k == 'tesla' else -18, eco=.24, techo=-9. if k in ('tesla', 'hamilton') else -4.)
TIRAS = dict(efectos=lambda: {k: toma(a, g, n, eco=.24, largo=4.0 if k == 'salta' else None) for k, (a, g, n) in JUEGO.items()}, poderes=lambda: {k: toma(a, g, n, eco=.24, techo=-3. if n > -16 else -4.) for k, (a, g, n) in TEXTURAS.items()}, cielo=lambda: {k: toma(a, g, n, eco=.24, techo=-3. if n > -16 else -4.) for k, (a, g, n) in MAQUINA.items()}, golpes=lambda: {k: toma(a, g, n, eco=.24, techo=-3. if n > -16 else -4.) for k, (a, g, n) in DUELO.items()}, laminas=lambda: {k: toma(a, g, n, eco=.24, techo=-3. if n > -16 else -4.) for k, (a, g, n) in LAMINAS.items()},
             **{f'sabios{i + 1}': (lambda L: lambda: {k: _voz(k) for k in L})(list(TODOS)[12 * i:12 * i + 12]) for i in range(-(-len(TODOS) // 12))},
             **{f'sabios{i + 7}': (lambda L: lambda: {k: _voz(k) for k in L})(list(APAGON)[8 * i:8 * i + 8]) for i in range(2)})
