# Los efectos: los de los clips del hilo, en la misma sala que la música, y el sonido de cada científico.
#   python3 efectos.py <carpeta de salida>      → efectos.wav, sabios.wav y la tabla de cortes
from orquesta import *
S = clips(); import musica as M
MAR = .050                                                                  # la marca con la que la página ajusta los cortes, por si el descodificador añade un retraso


def toma(dur, f, nivel, sala=1.1, nave=2.8, eco=None, largo=None, brillo=8500, cola=-30, techo=-3., **q):   # una toma: se graba en la mesa, se recorta la cola y se pone a su nivel (LUFS del momento más fuerte)
    p = Pieza(dur + 4.5); f(p); y = p.mezcla(sala=sala, nave=nave, eco=eco, cinta=None, sopla=None, crudo=True, **q); y = np.stack([filtro(c, 'low', brillo) for c in y])[:, :int((dur + 4.2) * SR)]      # el final del bucle guarda el eco previo de los filtros: fuera
    u = np.sqrt(np.convolve((y ** 2).sum(0), np.ones(2400) / 2400, 'same')); k = np.flatnonzero(u > u.max() * dB(cola)); n = min(y.shape[1], int(k[-1] + .10 * SR)) if largo is None else int(largo * SR); y = y[:, :n]; m = min(n // 2, int(.45 * SR)); y[:, -m:] *= .5 + .5 * np.cos(np.linspace(0, np.pi, m))
    y *= dB(nivel - momento(y)); p = np.abs(resample_poly(y, 4, 1, axis=1)).max(0).reshape(-1, 4).max(1) / dB(techo); g = _limita_(p); return y * g


def _limita_(p):
    from orquesta import _limita
    g = _limita(np.pad(p, (0, 2400)), 240, 1 - np.exp(-1 / (.10 * SR)))[:p.size]; return np.minimum(1, np.convolve(np.pad(g, 48, 'edge'), np.ones(97) / 97, 'valid'))
def momento(y):                                                             # lo más fuerte que suena en 0,4 s
    y = np.pad(y, ((0, 0), (0, max(0, int(.45 * SR) - y.shape[1])))); h = int(.05 * SR); w = int(.4 * SR); return max(sonoridad(y[:, i:i + w]) for i in range(0, max(1, y.shape[1] - w), h))


# ---- piezas sueltas
R = dict(sala=.30, nave=.30)
def caja(p, t, L, v=.24, paso=.07, pan=.2, **q): [p.pon(t + i * paso, S.cajita(w, v=.7), v, pan * (1 - .35 * i), **{**dict(sala=.1, nave=.45, eco=.15), **q}) for i, w in enumerate(L.split())]
def toca(p, t, L, ins, v=.5, paso=.12, dur=.6, pan=0., gan=1., **q):         # una frase por segundos: «D4 F4+A4 - A4!»
    for i, w in enumerate(L.split()):
        if w != '-': a = 1.15 if w[-1] == '!' else 1; [p.pon(t + i * paso + .006 * j, inst(ins).nota(x, min(1, v * a), dur), gan, pan, **{**R, **q}) for j, x in enumerate(w.rstrip('!').split('+'))]
def acorde(p, t, L, dur, v=.3, ins=None, **q): [p.pon(t, inst(ins or ('chelos_s' if midi(w) < 55 else 'violas' if midi(w) < 67 else 'violines_s')).nota(w, v, dur, atq=.06, rel=1.4, brillo=2200), 1., -.4 + .8 * i / max(1, len(L.split()) - 1), **{**dict(sala=.2, nave=.5), **q}) for i, w in enumerate(L.split())]
def desliza(d, puntos, forma=np.sin, vol=None):                              # un tono que se mueve: puntos (0–1, nota)
    n = int(d * SR); u = np.arange(n) / n; f = 440 * 2 ** ((np.interp(u, *zip(*[(a, midi(b)) for a, b in puntos])) - 69) / 12); return forma(2 * np.pi * np.cumsum(f) / SR) * (np.sin(np.pi * u) ** .5 if vol is None else np.interp(u, *zip(*vol))) * np.minimum(1, np.minimum(u, 1 - u) * d / .008)
def golpe(p, t, v=1., grave='D2'): p.pon(t, subgrave(grave, 1., .5, .006, .9, [(0, 9), (.07, 0)], .5), 2.6 * v); p.pon(t, S.bombo(), .5 * v, sala=.2, nave=.15)
def palmada(p, t, v=.2, pan=.2): p.pon(t, M.palma(), v, pan, sala=.35, nave=.15)
def tiza(k=0): t = _tt(.05); g = np.random.default_rng(k); return (filtro(g.standard_normal(t.size), 'band', [1200, 3400]) * np.exp(-t / .009) + .8 * np.sin(2 * np.pi * (620 + 60 * k % 200) * t) * np.exp(-t / .012)) * np.minimum(1, t / .002)
def chispa(d, tono=5200): return filtro(filtro(M.chispazo(d), 'low', tono), 'low', tono)
def _tt(d): return np.arange(int(d * SR)) / SR
def timbre(f=2093., d=2.4): t = _tt(d); return sum(a * np.sin(2 * np.pi * f * r * t + k) * np.exp(-t / T) for k, (r, a, T) in enumerate(((1, 1, .75), (1.0035, .6, .7), (2.71, .30, .28), (5.15, .12, .09)))) * np.minimum(1, t / .001) * np.minimum(1, (d - t) / .1) * .4   # el timbre de una recepción
def burbuja(f): t = _tt(.09); return np.sin(2 * np.pi * np.cumsum(f * (1 + 1.1 * (t / .09) ** 1.6)) / SR) * np.sin(np.pi * t / .09) ** 1.3
def plof(v=1.): t = _tt(.34); g = np.random.default_rng(2); return np.sin(2 * np.pi * np.cumsum(150 * np.exp(-t / .06) + 52) / SR) * np.exp(-t / .07) * np.minimum(1, t / .003) + filtro(g.standard_normal(t.size), 'low', 700) * np.exp(-t / .03) * .7 * np.minimum(1, t / .003)
def gato(): n = int(.46 * SR); u = np.arange(n) / n; f = hz('A5') * 2 ** ((3.2 * np.sin(np.pi * u ** .7) - 2.5 * u) / 12); return filtro(filtro(S.osc('p30', f), 'band', [650, 2600]), 'low', 2400) * np.sin(np.pi * u) ** .6


# ---- el juego
def croa(p): p.pon(.02, S.croac('A3'), .5, -.3, sala=.35, nave=.25); p.pon(1.02, S.croac('G3'), .30, .25, sala=.3, nave=.7, eco=.2)
def despierta(p): p.pon(.02, S.croac('A3'), .42, 0, sala=.35, nave=.35); toca(p, .30, 'D3 A3 D4 F#4', 'laud', .62, .055, 1.2); caja(p, .52, 'A5 D6 F#6 A6', .20)
def fugaz(p): caja(p, .02, 'A5 D6 E6 F#6 A6 D7', .13, .055, .5, nave=.7, eco=.35)
def carta(p): p.pon(0, S.soplo(.44, 500, 4200, 1.3), .13, -.1, sala=.25, nave=.1); p.pon(.44, S.soplo(.24, 700, 5200, .9), .15, .1, sala=.25, nave=.1); toca(p, .72, 'D4 A4', 'laud', .5, .06, .9); caja(p, .80, 'D5 A5', .13)
def abre_(p): toca(p, .01, 'D4 A4 E5', 'laud', .5, .05, 1.2); caja(p, .06, 'A5 D6', .17)
def bien(p): toca(p, .0, 'D3 A3 D4 F#4', 'laud', .55, .028, 1.3); caja(p, .02, 'A5 D6 F#6 A6', .24)
def medias(p): toca(p, .0, 'D3 A3 E4', 'laud', .5, .03, 1.1); caja(p, .02, 'A5 B5', .20, .11)
def mal(p): toca(p, .0, 'F4 D4', 'pizz', .55, .15, .5); toca(p, .15, 'D3', 'fieltro', .4, .1, 1.1)
def taco(p): p.pon(.002, S.madera(1500), .5, sala=.25)
def para(p): p.pon(.002, S.madera(700), .5, sala=.3); p.pon(.004, S.tamboril(), .30, sala=.3, nave=.1); toca(p, .03, 'D3 A3 D4 F#4', 'guitarra', .6, .03, 1.2); caja(p, .06, 'A5 D6 F#6', .22)
def lanza(p): p.pon(0, S.soplo(.6, 300, 4800, .9), .22, sala=.25, nave=.1); [p.pon(.05 + i * .034, S.pandereta(), .10 + .2 * (i / 12) ** 1.5, .2, sala=.25) for i in range(13)]; p.pon(.5, S.pandereta(), .42, .2, sala=.3)
def silba(p): n = int(.44 * SR); u = np.arange(n) / n; p.pon(0, np.sin(2 * np.pi * np.cumsum(620 * 3.4 ** u) / SR) * u ** 1.7 * np.minimum(1, (1 - u) / .06), .08, nave=.4)
def estalla(p):
    n = int(1.0 * SR); k = np.arange(n) / SR; g = np.random.default_rng(5); x = g.standard_normal(n); p.pon(0, (filtro(x, 'low', 420) * np.exp(-k / .11) * 2.2 + filtro(x, 'band', [600, 4600]) * np.exp(-k / .05) * .45) * np.minimum(1, k / .002), .30, sala=.35, nave=.35); y = np.zeros(n)
    for i in (g.beta(1.2, 2.4, 52) * (n - 600)).astype(int): y[i:i + 200] += g.standard_normal(200) * np.exp(-np.arange(200) / 40) * g.uniform(.2, 1)
    p.pon(.05, filtro(filtro(y, 'high', 2600), 'low', 8000), .15, .2, nave=.35)
def tic(p): p.pon(.002, S.madera(1180), .5, .1, sala=.3); p.pon(.004, subgrave('D2', .9, .10, .008, .22, [(0, 5), (.05, 0)], .6), 1.5)
def tecla(p): p.pon(0, S.pizca('D5', .05, 25, 3200), .4, .05, sala=.25, eco=.1)
def rana(p): p.pon(.01, S.croac('C4'), .5, .1, sala=.35, nave=.2); p.pon(.42, S.croac('A3', corto=True), .3, .1, sala=.35, nave=.3); caja(p, .30, 'E5 G5 C6 E6 G6', .17)
def rayo(p):                                                                # chisporrotea, salta y truena
    p.pon(0, chispa(.55), .75, .1, sala=.3); p.pon(.55, M.trueno(3.), .75, sala=.3, nave=.35); p.pon(.55, S.choque(1.4), .30, sala=.2, nave=.2); golpe(p, .55, .5, 'A1')


# ---- El gran salto: lo que en los clips era el tráiler
def salta(p):                                                               # un instante de nada, «croa», el golpe y la carrera hacia arriba; dura más que el salto más largo y se corta al posarse
    p.pon(.02, S.croac('B3'), .55, 0, sala=.35, nave=.2); p.pon(.08, S.soplo(1.3, 220, 5600, 1.1), .32, sala=.2, nave=.25); golpe(p, .20, 1., 'D2'); p.pon(.20, S.choque(1.2), .20, sala=.2, nave=.15); T = .1575
    L = 'D4 E4 F4 A4 E4 G4 C5 A4 F4 A4 C5 D5 G4 B4 D5 G5 A4 C5 E5 A5 Bb4 D5 F5 A5'.split()
    for i, w in enumerate(L): t = .20 + i * T; u = i / 23; [p.pon(t, inst(k).nota(midi(w) + o, a * (1.12 if i % 4 == 0 else .92), T * d), g, .3 * (-1) ** i * q, sala=.2, nave=.18 + .2 * u, eco=.15) for k, o, a, d, g, q in (('consola', 12, .62, .95, 1., .2), ('laud', 0, .72, 3., 1.3, .8), ('fieltro', 12, .55, 2.5, 1.2, -.6))]
    for i, (a, g) in enumerate((('D3 A3 F4 A4', 'D2'), ('E3 G3 C5 G4', 'E2'), ('F3 A3 C5 A4', 'F2'), ('G3 B3 D5 B4', 'G2'), ('A3 E4 C5 E5', 'A1'), ('Bb3 F4 D5 F5', 'Bb1'))): t = .20 + 4 * i * T; acorde(p, t - .03, a, 4 * T + .05, .22 + .03 * i); p.pon(t, subgrave(g, .9, 4 * T, .02, .2, calor=.55), .9); p.pon(t, S.bombo(), .42 + .04 * i, sala=.15); p.pon(t + 2 * T, S.tamboril(), .22 + .05 * i, -.1, sala=.25, nave=.1)
    for i in range(48): p.pon(.20 + i * T / 2, S.maraca(), .06 + .10 * i / 47, .35 * (-1) ** i, sala=.2)
def cae(k):                                                                 # posarse: más arriba, más luz
    def f(p):
        golpe(p, .0, (.35, .45, .55, .7, .85, 1.)[k]); caja(p, .03, ('A5 D6', 'A5 D6 E6', 'A5 D6 F#6', 'A5 D6 F#6 A6', 'A5 D6 E6 F#6 A6', 'A5 D6 F#6 A6 D7 F#7')[k], .22 + .01 * k); toca(p, 0, 'D3 A3 D4 F#4', 'laud', .55 + .03 * k, .03, 1.5)
        if k > 1: p.pon(0, S.choque(1.2 + .2 * k), .10 + .06 * k, sala=.2, nave=.2); acorde(p, 0, 'D3 A3 E4 F#4 A4', 1.0 + .35 * k, .16 + .05 * k)
        if k > 2: [p.pon(.02, inst('coro' if midi(w) < 62 else 'uh').nota(w, .3 + .06 * k, 1.2 + .3 * k, atq=.12, rel=1.6, brillo=2600), 1., q, nave=.9) for w, q in (('D4', -.4), ('A4', .4), ('F#5', 0))]
        if k > 3: toca(p, .32, 'D5 E5 F#5 A5 D6', 'cola', .5, .11, 1.6, .1, nave=.5); p.pon(0, campana(587.3, 5., 1.), .8, nave=.6)
        if k > 4: p.pon(1.3, S.croac('A3'), .30, 0, nave=.8, eco=.4); toca(p, .32, 'D5 E5 F#5 A5 D6', 'consola', .4, .11, .3, -.1, nave=.6, eco=.3)
    return f
def nada(p): toca(p, .0, 'A4 F4 D4', 'pizz', .5, .16, .5); toca(p, .32, 'D3+A3', 'fieltro', .38, .1, 1.6); p.pon(.75, S.croac('G3', corto=True), .22, 0, sala=.3, nave=.4)
def cumbre(p):                                                              # el final del día: el tema, en mayor, y la rana a lo lejos
    acorde(p, 0, 'D3 A3 E4 F#4 A4', 3.4, .34); golpe(p, 0, .8); p.pon(0, S.choque(2.2), .30, sala=.2, nave=.3); [p.pon(.02, inst('uh').nota(w, .4, 3.2, atq=.4, rel=2.), 1., q, nave=.9) for w, q in (('D4', -.4), ('A4', .4), ('F#5', 0))]; p.pon(0, campana(293.7, 6., 1.), .8, nave=.6)
    for i, (t, w, d) in enumerate(((0., 'D5', .5), (.5, 'E5', .2), (.68, 'F#5', .34), (1.02, 'A5', .7), (1.70, 'G5', .3), (2.04, 'F#5', .2), (2.2, 'E5', .3), (2.55, 'D5', 1.8))): [p.pon(t, inst(k).nota(midi(w) + o, a, d), 1., q, sala=.2, nave=.4, eco=.2) for k, o, a, q in (('fieltro', 0, .62, .1), ('flauta', 0, .5, -.2), ('cajita', 12, .5, .3))]
    toca(p, 0, 'D3 A3 D4 F#4 A4 F#4 D4 A3 D3 A3 D4 F#4 A4 D5', 'laud', .55, .17, .9, -.25); p.pon(3.5, S.croac('A3'), .30, -.1, nave=.8, eco=.4)


# ---- el examen: la cadencia del «Gaudeamus», según la nota
def vitor(p):
    q = .44; t = 0.
    for w, d in (('C5', .75), ('B4', .25), ('A4', 1), ('F5', .5), ('D5', .5), ('C5', 1), ('B4', 1), ('C5', 3.2)):
        [p.pon(t * q, inst(k).nota(midi(w) + o, a, d * q * l), 1., x, sala=.25, nave=.35) for k, o, a, l, x in (('fieltro', 0, .72, 1.3, 0), ('laud', 0, .72, 1.4, .3), ('flauta', 12, .46, .96, -.25), ('violines', 12, .22, 1., .1))]; t += d
    for b, a, g, d in ((0, 'C3 G3 E4', 'C2', 1), (1, 'F3 A3 C4', 'F2', 1), (2, 'D3 A3 F4', 'D2', 1), (3, 'G2 E4 G4', 'G1', 1), (4, 'G2 D4 F4', 'G1', 1), (5, 'C3 G3 E4 G4', 'C2', 3.2)): acorde(p, b * q - .02, a, d * q, .30); p.pon(b * q, subgrave(g, .9, d * q * .9, .02, .3, calor=.55), .9); p.pon(b * q, S.tamboril(), .22, -.1, sala=.3)
    e = 5 * q; [p.pon(e, inst('coro' if midi(w) < 62 else 'uh').nota(w, .5, 1.6, atq=.08, rel=1.6), 1., x, nave=.8) for w, x in (('C4', -.4), ('G4', .4), ('E5', 0))]; p.pon(e, S.choque(2.), .34, sala=.2, nave=.2); golpe(p, e, .8, 'C2'); p.pon(e, campana(261.6, 6., 1.), .8, nave=.5); caja(p, e + .05, 'G5 C6 E6 G6 C7', .22); [palmada(p, e + .5 + i * .105 + .02 * np.sin(9 * i), .10 + .02 * (i % 3), .5 * np.sin(5 * i)) for i in range(18)]
def aprueba(p):
    q = .46
    for t, w, d in ((0, 'F5', .5), (.5, 'D5', .5), (1, 'C5', 1), (2, 'B4', 1), (3, 'C5', 2.4)): [p.pon(t * q, inst(k).nota(w, a, d * q * 1.25), 1., x, sala=.25, nave=.35) for k, a, x in (('fieltro', .62, 0), ('laud', .62, .3))]
    for b, a, g, d in ((0, 'D3 A3 F4', 'D2', 1), (1, 'G2 E4 G4', 'G1', 1), (2, 'G2 D4 F4', 'G1', 1), (3, 'C3 G3 E4', 'C2', 2.2)): acorde(p, b * q - .02, a, d * q, .22); p.pon(b * q, subgrave(g, .8, d * q * .9, .03, .3, calor=.5), .7)
    caja(p, 3 * q + .06, 'G5 C6 E6', .20)
def suspende(p):
    q = .52
    for t, w, d in ((0, 'F5', .5), (.5, 'D5', .5), (1, 'C5', 1), (2, 'B4', 1), (3, 'A4', 2.4)): p.pon(t * q, inst('fieltro').nota(w, .48, d * q * 1.25), 1., 0, sala=.25, nave=.4)
    for b, a, g, d in ((0, 'D3 A3 F4', 'D2', 1), (1, 'E3 G3 C4', 'E2', 1), (2, 'E3 G#3 D4', 'E2', 1), (3, 'A2 E3 C4', 'A1', 2.2)): acorde(p, b * q - .02, a, d * q, .18); p.pon(b * q, subgrave(g, .8, d * q * .9, .03, .3, calor=.5), .6)
    p.pon(3 * q + .75, S.croac('G3', corto=True), .30, .1, sala=.3, nave=.4)


# ---- la ruleta: gana alguien y toca la tuna entera
def victoria(p):
    s = .5; R1 = 'D5:.667 E5:.333 F#5:.667 A5!:.333 G5:.667 F#5:.333 E5:.667 D5:.333 B5:.667 A5:.333 G5:.667 B5:.333 A5:.333 B5:.333 C#6!:.334 D6!:2.6'; t = 0.
    for x in R1.split():
        w, d = x.split(':'); d = float(d) * s; a = 1.12 if '!' in w else 1; w = w.rstrip('!'); [p.pon(t, inst(k).nota(midi(w) + o, min(1, v * a), d * l), g, q, sala=.35, nave=.14) for k, o, v, l, g, q in (('tremolo', 0, .72, .96, 1.2, .2), ('violines', 0, .34, .98, 1., -.1), ('acordeon', 0, .20, .95, 1., .1), ('consola', 0, .34, .92, 1., 0))]; t += d
    CH = {'D': ('D3 A2', 'F#3 A3 D4 F#4'), 'Em': ('E3 B2', 'G3 B3 E4'), 'G': ('G2 D3', 'G3 B3 D4'), 'A': ('A2 E3', 'G3 C#4 E4')}; b = 0
    for c, n in (('D', 2), ('Em', 2), ('G', 2), ('A', 1)):
        for i in range(n):
            lo, hi = CH[c]; g = lo.split()[i % 2]; p.pon(b * s, inst('guitarra').nota(g, .62, .5), 1., -.2, sala=.3); p.pon(b * s, inst('contrabajo').nota(midi(g) - 12 if midi(g) > 43 else g, .72, .42), 1.3)
            for k in (1, 2): [p.pon((b + k / 3) * s + .008 * m, inst('guitarra').nota(y, .46, .16), 1., -.25, sala=.3) for m, y in enumerate(hi.split())]
            for k, v in ((0, .30), (1, .18), (2, .30)): p.pon((b + k / 3) * s, S.pandereta(), v, .3, sala=.3)
            p.pon(b * s, S.tamboril(), .34, -.1, sala=.3); b % 2 and palmada(p, b * s, .30); b += 1
    e = 7 * s; toca(p, e, 'D3+A3+D4+F#4+A4+D5', 'guitarra', .66, .1, 2.2, -.2); acorde(p, e, 'D3 A3 D4 F#4', 1.4, .3); golpe(p, e, .9); p.pon(e, S.choque(2.), .40, sala=.2, nave=.2); caja(p, e + .05, 'A5 D6 F#6 A6', .22); [palmada(p, e + .4 + i * .098 + .02 * np.sin(9 * i), .12 + .03 * (i % 3), .6 * np.sin(5 * i)) for i in range(20)]


# ---- cada científico, con lo suyo
def einstein(p): toca(p, 0, 'D3+A3 - F#3+D4', 'pizz', .55, .24, .4, -.2); [p.pon(t, inst('violines').nota(w, .42, d, atq=.03, rel=.25), 1., .15, sala=.35, nave=.25) for t, w, d in ((0, 'A5', .30), (.30, 'F#5', .14), (.44, 'G5', .14), (.58, 'A5', .60))]                    # su violín, al que llamaba Lina
def newton(p):                                                              # cae la manzana, le da en la cabeza y rebota
    p.pon(0, desliza(.42, ((0, 'D6'), (1, 'D5'))), .10, .1, sala=.3); p.pon(.42, S.madera(520), .75, sala=.35); p.pon(.425, S.madera(780), .30, sala=.35); p.pon(.70, S.madera(640), .28, .2, sala=.35); p.pon(.86, S.madera(700), .14, .25, sala=.35); toca(p, .50, 'D5 A4 D4', 'laud', .62, .10, .7, -.1)
def curie(p):                                                               # el contador salta y el matraz brilla
    g = np.random.default_rng(3); t = 0.
    while t < 1.15: k = _tt(.005); p.pon(t, np.sin(2 * np.pi * 2100 * k) * np.exp(-k / .0012), .26 * g.uniform(.6, 1), .3, sala=.2); t += g.exponential(.052)
    [p.pon(.08 + .16 * i, burbuja(f), .10, -.2 + .1 * i, sala=.3, nave=.1) for i, f in enumerate((420, 560, 480, 640, 760))]; toca(p, .30, 'E5 B5 F#6', 'celesta', .62, .14, 1.4, .1, nave=.7, eco=.2)
def galileo(p): toca(p, 0, 'D3+D4 A4 D5 F5 E5 - D5+A4+D4', 'laud', .70, .13, 1.0, -.1, gan=1.3); caja(p, .80, 'A6 D7', .10, .10, .5)                                               # hijo de laudista, y laudista él
def noether(p):                                                             # simétrica: se lee igual del derecho que del revés
    L = 'D5 F5 A5 C6 A5 F5 D5'.split(); [p.pon(i * .15, S.cajita(w, v=.6), .24, -.6 + .2 * i, sala=.1, nave=.4) for i, w in enumerate(L)]; [p.pon(i * .15, inst('laud').nota(w, .55, .5), 1., .6 - .2 * i, sala=.3, nave=.15) for i, w in enumerate('A4 F4 D4 A3 D4 F4 A4'.split())]
def tesla(p): p.pon(0, chispa(.42), .62, -.4, sala=.3, nave=.1); p.pon(.40, chispa(.55), .75, .4, sala=.3, nave=.15); t = _tt(1.1); p.pon(0, sum(np.sin(2 * np.pi * 60 * k * t) / k for k in (2, 3, 4, 6)) * np.sin(np.pi * t / 1.1) ** .7, .018); [p.pon(.10 + i * .075, S.pizca(w, .06, brillo=3800), .24, .4 - .13 * i, sala=.2, eco=.2) for i, w in enumerate('D5 F5 A5 D6 F6 A6'.split())]
def maxwell(p): [p.pon(i * .20, inst(k).nota(w, v, 1.5 - .2 * i, atq=.03), 1., q, sala=.2, nave=.4) for i, (k, w, v, q) in enumerate((('clarinete', 'D4', .30, -.5), ('flauta', 'A4', .60, .5), ('violas', 'F#4', .30, 0)))]; toca(p, .62, 'D6', 'glock', .5, .1, 1.2, 0, nave=.5)              # tres colores que juntos dan el blanco
def faraday(p): [p.pon(t, desliza(.46, ((0, 'D3'), (.5, 'D4'), (1, 'D3')), lambda x: np.sin(x) + .35 * np.sin(2 * x) + .2 * np.sin(3 * x)), .13, q, sala=.25) for t, q in ((0, -.3), (.52, .3))]; [p.pon(t, S.cajita('A6', v=.6), .15, q, nave=.5) for t, q in ((.23, -.2), (.75, .2))]                       # entra el imán, sale el imán, y la bombilla
def schrodinger(p): p.pon(0, S.madera(430), .45, -.1, sala=.35); p.pon(.10, S.madera(360), .30, -.1, sala=.35); p.pon(.30, gato(), .52, .1, sala=.35, nave=.15); toca(p, .92, 'D4+F4 - D4+F#4', 'pizz', .5, .16, .4, -.1)                                        # menor y mayor a la vez
def dirac(p): p.pon(.05, S.madera(1900), .10, sala=.25); toca(p, .05, 'A6', 'cajita', .9, .1, 1.6, 0, nave=.6)                                                                         # una sola nota: hablaba poquísimo
def heisenberg(p): g = np.random.default_rng(12); [p.pon(t, inst('vibrafono').nota(w, .55, .5, brillo=3000), 1., q, sala=.25, nave=.3, eco=.2) for t, w, q in zip(np.sort(g.uniform(0, .9, 6)), ('D5', 'A5', 'E5', 'C6', 'F5', 'G5'), g.uniform(-.8, .8, 6))]; p.pon(.1, sierra([(0, 'A4', 0), (.25, 'C5', .12), (.5, 'G4', .15), (.8, 'A4', .12), (1.1, None, 0)], .5, vib=1.1, vel=6.5), .7, nave=.5)
def pauli(p): [p.pon(t, desliza(.34, z, lambda x: np.sin(x) + .2 * np.sin(2 * x)), .15, q, sala=.3, nave=.2) for t, z, q in ((0, ((0, 'D4'), (1, 'A5')), -.5), (.30, ((0, 'A5'), (1, 'D4')), .5))]; g = np.random.default_rng(6); [p.pon(.78 + x, S.cajita(int(m), v=.9), .10 * g.uniform(.4, 1), g.uniform(-.5, .5), sala=.3) for x, m in zip(np.sort(g.exponential(.10, 11)), g.integers(92, 103, 11))]     # arriba, abajo… y algo que se rompe al pasar él
def euler(p): [p.pon(i * .115, inst('celesta').nota(w, .62, .8), 1.2, .8 * np.sin(2 * np.pi * i / 8), sala=.2, nave=.35) for i, w in enumerate('A4 D5 F#5 A5 D6 A5 F#5 D5 A4'.split())]; toca(p, 9 * .115, 'D4+A4+D5', 'laud', .6, .1, 1.0)
def gauss(p): p.pon(0, campana(440, 3.4, 1.), 1.1, nave=.5); [p.pon(.10 + i * .11, inst('fieltro').nota(w, .30 + .5 * np.exp(-((i - 4) / 2.) ** 2 / 2), .6), 1., -.6 + .15 * i, sala=.2, nave=.2) for i, w in enumerate('D4 E4 G4 A4 B4 A4 G4 E4 D4'.split())]                                             # su campana
def lagrange(p): [p.pon(t, S.madera(f), .30, q, sala=.35) for t, f, q in ((0, 900, -.5), (.5, 720, .5), (1.0, 900, -.5))]; p.pon(0, inst('chelos').nota('A3', .42, 1.25, atq=.12, rel=.6, tono=[(0, 0), (.5, 5), (1.0, 0), (1.3, 0)]), 1., 0, sala=.25, nave=.4)
def laplace(p): [p.pon(i * .09, S.madera((1500, 1180)[i % 2]), .15, .3, sala=.2) for i in range(14)]; caja(p, 0, 'D5 A5 F5 A5 D5 A5 F5 D6', .18, .18, -.2)                                          # todo previsto, como un reloj
def kepler(p):                                                              # áreas iguales en tiempos iguales: cerca del Sol corre
    e = .55; L = 'D4 E4 G4 A4 D5 E5 G5 A5 G5 E5 D5 A4 G4 E4'.split()
    for i, w in enumerate(L): f = 2 * np.pi * i / len(L) + np.pi; E_ = 2 * np.arctan(np.sqrt((1 - e) / (1 + e)) * np.tan(f / 2)); m = (E_ - e * np.sin(E_)) % (2 * np.pi); t = ((m - np.pi) % (2 * np.pi)) / (2 * np.pi) * 1.7; p.pon(t, inst('laud').nota(w, .62, .9), 1.2, -.7 * np.cos(f), sala=.2, nave=.35)
def bernoulli(p): p.pon(0, inst('flauta').nota('A5', .6, 1.05, tono=lambda t: 1.6 * np.sin(2 * np.pi * 1.9 * t) * np.exp(-t / .8)), 1.4, .1, sala=.3, nave=.3); n = int(1.2 * SR); u = np.arange(n) / n; p.pon(0, filtro(np.random.default_rng(4).standard_normal(n), 'band', [700, 3000]) * np.sin(np.pi * u) ** .8 * (1 + .4 * np.sin(2 * np.pi * 2.3 * u)), .05, -.1, sala=.2)
def hamilton(p): [p.pon(t, tiza(k), .30, .3, sala=.35) for k, t in enumerate((0, .09, .17, .30, .38, .52, .60, .68))]; toca(p, .10, 'D4 F4 A4 D5', 'laud', .62, .17, .9, -.2)               # la tiza, y cuatro notas para el cuaternión
def hilbert(p): p.pon(0, timbre(), .42, .1, sala=.3, nave=.2); [p.pon(.34 + .30 * (1 - .74 ** i) / .26, timbre(1568 * 2 ** (i / 12 * 2), 1.2), .30 * .80 ** i, -.5 + .14 * i, sala=.3, nave=.3) for i in range(9)]             # el timbre de su hotel, que siempre tiene otra habitación
def lorentz(p): t = 0.; [(p.pon(sum(.24 * .80 ** j for j in range(i)), S.pizca(69 + (0, 5, 7, 12, 17, 19, 24, 29, 31, 36)[i] - 12, .05, 25, 3600), .30, .5 - .1 * i, sala=.25, eco=.12)) for i in range(10)]; toca(p, 1.12, 'D4+A4+D5', 'laud', .55, .1, .9)       # cuanto más deprisa, más corto
def boltzmann(p): g = np.random.default_rng(9); [p.pon(t, inst('pizz').nota(w, .3 + .4 * g.random(), .25), 1., g.uniform(-.9, .9), sala=.3, nave=.1) for t, w in zip(np.sort(g.uniform(0, 1.25, 26)), g.choice(['D3', 'A3', 'D4', 'E4', 'G4', 'A4', 'D5', 'E5'], 26))]
def kovalevskaya(p): t = _tt(1.5); w = 2 * np.pi * np.cumsum(17 - 5 * t / 1.5) / SR; p.pon(0, (np.sin(2 * np.pi * 147 * t) + .4 * np.sin(2 * np.pi * 294 * t)) * (.55 + .45 * np.sin(w)) * np.sin(np.pi * t / 1.5) ** .5, .07, 0, sala=.2); [p.pon(x, inst('tremolo').nota(q, .72, d), 1.2, .1, sala=.35, nave=.15) for x, q, d in ((0, 'A4', .36), (.38, 'D5', .36), (.76, 'F5', .15), (.92, 'E5', .15), (1.08, 'D5', .6))]     # la peonza, y una balalaika
def chatelet(p):                                                            # el doble de rápida, cuatro veces más hondo
    p.pon(0, desliza(.24, ((0, 'A5'), (1, 'D5'))), .07, -.2, sala=.3); p.pon(.24, plof(), .22, -.2, sala=.25); p.pon(.50, desliza(.30, ((0, 'D6'), (1, 'D5'))), .09, .2, sala=.3); p.pon(.80, plof(), .80, .2, sala=.3, nave=.1); toca(p, .92, 'D4+A4 F#5', 'laud', .60, .13, .8)


JUEGO = dict(croa=(3, croa, -21), despierta=(2, despierta, -18), fugaz=(2, fugaz, -29), carta=(2, carta, -24), abre=(2, abre_, -22), bien=(2, bien, -18), medias=(2, medias, -20), mal=(2, mal, -21), taco=(.6, taco, -24), para=(2, para, -17), lanza=(1.2, lanza, -21), silba=(1, silba, -30), estalla=(2, estalla, -20), tic=(1, tic, -22), tecla=(.6, tecla, -29), rana=(2, rana, -18), rayo=(4, rayo, -15),
             salta=(4.4, salta, -14.5), cae0=(3, cae(0), -19), cae1=(3, cae(1), -18), cae2=(3, cae(2), -17), cae3=(4, cae(3), -16), cae4=(5, cae(5), -14), nada=(2.4, nada, -20), cumbre=(6, cumbre, -16), vitor=(6, vitor, -15), aprueba=(4, aprueba, -17), suspende=(4, suspende, -19), victoria=(7, victoria, -15))
SABIOS = dict(einstein=einstein, newton=newton, curie=curie, galileo=galileo, noether=noether, tesla=tesla, maxwell=maxwell, faraday=faraday, schrodinger=schrodinger, dirac=dirac, heisenberg=heisenberg, pauli=pauli, euler=euler, gauss=gauss, lagrange=lagrange, laplace=laplace, bernoulli=bernoulli, hamilton=hamilton, hilbert=hilbert, lorentz=lorentz, kepler=kepler, boltzmann=boltzmann, kovalevskaya=kovalevskaya, chatelet=chatelet)


def tira(L, hueco=.12):                                                     # todas las tomas en fila, con una marca al principio; devuelve [inicio, duración] de cada una
    y = [np.zeros((2, int(.25 * SR)))]; y[0][:, int(MAR * SR)] = .9; t = y[0].shape[1]; tabla = {}; h = int(hueco * SR)
    for k, x in L.items(): tabla[k] = [round(t / SR, 4), round(x.shape[1] / SR, 3)]; y += [x, np.zeros((2, h))]; t += x.shape[1] + h
    return np.concatenate(y, 1), tabla


def tomas(): return (('efectos', {k: toma(a, g, n, eco=.24, largo=4.0 if k == 'salta' else None) for k, (a, g, n) in JUEGO.items()}), ('sabios', {k: toma(2.2, g, -22 if k == 'tesla' else -18, eco=.24, techo=-9. if k in ('tesla', 'hamilton') else -4.) for k, g in SABIOS.items()}))


if __name__ == '__main__':
    import sys, json; d = sys.argv[1]; T = {}
    for f, L in tomas(): y, T[f] = tira(L); guarda(y, f'{d}/{f}.wav'); print(f, f'{y.shape[1] / SR:.1f} s', ' '.join(f'{k}:{v[1]}' for k, v in T[f].items()))
    json.dump(T, open(f'{d}/tabla.json', 'w'))
