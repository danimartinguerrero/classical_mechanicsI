# La banda sonora del tráiler. La toca la misma orquesta que la web y que los clips de los poderes.
#   MUESTRAS=<carpeta de muestras.sh> python3 banda.py <salida.wav>
# Un pulso son 28 fotogramas, y el pulso 0 cae cuando revienta la piedra (guion.json): las escenas cambian en los pulsos 8, 16, 24, 32, 44, 56 y 60.
import os, sys, json, math, importlib.util
AQ = os.path.dirname(os.path.abspath(__file__)); _s = importlib.util.spec_from_file_location('banda_poderes', os.path.join(AQ, '../../hilo-poderes/fuente/banda.py')); BP = importlib.util.module_from_spec(_s); _s.loader.exec_module(BP)
globals().update({k: v for k, v in vars(BP).items() if not k.startswith('__')})
import piezas
AQ = os.path.dirname(os.path.abspath(__file__)); GU = json.load(open(f'{AQ}/guion.json')); Q = GU['PULSO'] / GU['FPS']; U = GU['vuelo'][0] / 60; FIN = GU['final'][1] / 60
def f_(q): return q / 60                                                    # de fotograma a segundo
class Trozo(Clip):                                                          # un tramo de la pieza, para componerlo en su propio proceso: se le habla en segundos y pulsos del vídeo entero
    def __init__(s, a, b): super().__init__(b - a + 1, U, Q, 6.); s.a = a - 1
    def pon(s, seg, *x, **k): super().pon(seg - s.a, *x, **k)
def _hace(q):
    os.environ['OMP_NUM_THREADS'] = '1'; g, a, b = q; p = Trozo(f_(a), f_(b)); globals()[g](p); return g, p.a, {k: {z: x.astype(np.float32) for z, x in d.items()} for k, d in p.pistas.items()}
def junta(L):
    p = Clip(FIN, U, Q)
    for g, a, D in L:
        i = int(round(a * SR))
        for k, d in D.items():
            for z, x in d.items(): y = p.pistas.setdefault(k, {}).setdefault(z, np.zeros((2, p.n), np.float32)); j = max(0, -i); m = min(x.shape[1], p.n - i); y[:, i + j:i + m] += x[:, j:m]
    return p
def _mesa(q): k, a = q; return bus(_MESAS[k], a.pop('pistas'), **a)
def sucesos(t): return json.load(open(f'{AQ}/sucesos/{t}.json'))
def az(k): return np.random.default_rng(k)
def nubes(w, o): return nota_(midi(w) + o)


# ---------------------------------------------------------------- ruidos de la casa
def aleteo(k):                                                              # un naipe que se da la vuelta
    t = _tt(.075); g = az(k); return (filtro(g.standard_normal(t.size), 'band', [1500, 7600]) * np.exp(-((t - .016) / .009) ** 2) * .8 + filtro(g.standard_normal(t.size), 'band', [900, 4200]) * np.exp(-np.maximum(0, t - .034) / .008) * (t > .034)) * np.minimum(1, (.075 - t) / .01)
def piedra(g):                                                              # un trozo de piedra que cae y rueda
    t = _tt(g.uniform(.07, .20)); f = g.uniform(170, 720); return (np.sin(2 * np.pi * f * t * (1 - .12 * t / t[-1])) * np.exp(-t / g.uniform(.012, .04)) + filtro(g.standard_normal(t.size), 'band', [f * 1.6, min(9000, f * 7)]) * np.exp(-t / g.uniform(.006, .02)) * .7) * np.minimum(1, t / .0008) * np.minimum(1, (t[-1] - t) / .01)
def shepard(d, sube, vol):                                                  # sube siempre y no llega nunca, como el zum de las cartas
    n = int(d * SR); u = np.arange(n) / n; P = sube * u ** 1.35; y = np.zeros((2, n)); K = 8
    for k in range(K):
        q = (k + P) % K; a = np.exp(-((q - 4.0) / 1.45) ** 2) * np.minimum(1, np.minimum(q, K - q) / .3); f = 41.2 * 2 ** q; x = np.sin(2 * np.pi * np.cumsum(f) / SR + k); z = x + .25 * np.sin(2 * np.pi * np.cumsum(f * 2.003) / SR); y += np.stack([z * (1 + .5 * (-1) ** k), z * (1 - .5 * (-1) ** k)]) * a * .5
    return y * np.interp(u, *zip(*vol)) * np.minimum(1, np.minimum(u, 1 - u) * d / .01)
def trago():                                                                # se traga la luciérnaga
    d = .20; return desliza(d, ((0, 'F4'), (.22, 'C5'), (1, 'D3')), lambda x: np.sin(x) + .4 * np.sin(2 * x), ((0, 0), (.08, 1), (.6, .8), (1, 0)))


# ---------------------------------------------------------------- lo que canta y lo que pega: todo esto se lo acaba tragando el agujero
def coros(p, t, L, d, v, pista='coro', atq=.04, rel=1.2, brillo=2600, din=None): [una(p, t, 'coro' if midi(w) < 64 else 'uh', w, v, d, (-.5, .5, 0, -.25, .25, .1)[i % 6], 1., pista=pista, nave=.8, atq=atq, rel=rel, brillo=brillo, din=din) for i, w in enumerate(L.split())]
def voces(p, b, L, pista, *I):                                              # una melodía para varios: (instrumento, octava, fuerza, ganancia, dónde, ajustes)
    for k, o, v, g, pan, q in I: p.canta(b, L, k, v, q.pop('liga', .98), tr=o, pista=pista, pan=pan, gan=g, hum=.004, **{**dict(sala=.25, nave=.32), **q})
def golpazo(p, t, notas, v=1., d=1.3, plato=.3, sub=None, n=4): bramido(p, t, notas, d, v, sub); tambores(p, t, 1.1 * v, n); plato and platillo(p, t, plato, 1.2 + 1.6 * plato, .15)


def leyenda(p):                                                             # la fachada, de noche: el «Gaudeamus igitur» muy despacio, como si lo cantara la piedra
    b, t0 = .525, .15
    for w, x, d in (('D4', 0, .75), ('A3', .75, .25), ('A3', 1, 1), ('D4', 2, 1), ('B3', 3, .75), ('B3', 3.75, .25), ('B3', 4, 2.3)):
        for k, o, v, g, pan in (('coro', 0, .56, 1.1, -.3), ('coro', -12, .50, .9, .3), ('uh', 12, .30, .8, .05)): una(p, t0 + x * b, k, midi(w) + o, v, d * b, pan, g, pista='leyenda', sala=.15, nave=1.0, atq=.06, rel=.8, brillo=2000)
        p.pon(t0 + x * b + .01, S.cajita(midi(w) + 24, v=.7), .30, .35, sala=.1, nave=.6, eco=.25, pista='leyenda')
    for w, x, d in (('D2', 0, 3.05), ('A2', 0, 3.05), ('G2', 3, 3.3), ('D3', 3, 3.3), ('G3', 4, 2.3)): una(p, t0 + x * b - .05, 'chelos_s', w, .34, d * b, .1, 1., pista='leyenda', sala=.2, nave=.6, atq=.25, rel=.9, brillo=1500)
    tambores(p, .15, .8, 3, 'umbral'); p.pon(.15, subgrave('D1', .9, 1.2, .008, .9, [(0, 12), (.09, 0)], .55), 1.2, pista='umbral'); [una(p, .15, 'trompa', w, .5, 1.1, x, .8, pista='umbral', atq=.02, rel=1., brillo=900, nave=.6) for w, x in (('D3', -.2), ('A3', .2))]
    # los ojos: se abren, parpadean y se van detrás de la luz
    for f, w, v, m in ((206, 'A5', .62, 1700), (212, 'E5', .34, 1250), (220, 'A5', .7, 1700), (224, 'D6', .62, 2100)): una(p, f_(f), 'arpa', w, v, .14, 0, 1.3, pista='guiño', nave=.2, rel=.12); p.pon(f_(f), S.madera(m), .30 * v, 0, sala=.35, pista='guiño')
    tenido(p, f_(200), 'D3 Eb3', .82, .34, .5, 2200, pista='guiño', rel=.05, nave=.5)
    # la lengua, el trago y, de pronto, nada
    p.pon(f_(250), S.soplo(.075, 900, 7600, .8), .55, -.2, sala=.2, pista='guiño'); p.pon(f_(250.5), desliza(.06, ((0, 'D5'), (1, 'D6')), np.sin), .22, -.2, sala=.2, pista='guiño'); p.pon(f_(253.5), S.madera(2500), .5, -.4, sala=.3, pista='guiño'); p.pon(f_(255), desliza(.05, ((0, 'D6'), (1, 'A4')), np.sin), .16, -.2, sala=.2, pista='guiño'); p.pon(f_(258.5), trago(), .34, 0, sala=.3, pista='guiño')
    # por dentro se enciende: el corazón, y la piedra que se raja
    for f, v in ((264, .55), (274, .7), (282, .85)): tambores(p, f_(f), v * .62, 1, 'latido'); p.pon(f_(f), subgrave('D1', .9, .16, .006, .25, [(0, 9), (.05, 0)], .55), 1.2 * v, pista='latido')
    g = az(77)
    for i in range(30): u = (i + g.random() * .7) / 30; p.pon(f_(283) + (U - f_(283) - .03) * u ** .72, crujido(g, g.uniform(900, 3600), g.uniform(.008, .03)) * g.uniform(.5, 1), .22 + .62 * u, g.uniform(-.7, .7), sala=.35, nave=.25, pista='grietas')
    retira(p, U - .010, .64, .8, 7200, 2.6); p.pon(f_(266), desliza(U - f_(266) - .012, ((0, 'D3'), (.5, 'A3'), (1, 'D5')), lambda x: np.sin(x) + .35 * np.sin(2 * x) + .2 * np.sin(3 * x), ((0, 0), (.45, .22), (1, 1))), .13, nave=.25, pista='aire')
    x = inst('uh').nota('D4', .7, .5, atq=.02, rel=.35)[:, ::-1]; m = int(.6 * SR); p.pon(U - .012 - .6, x[:, -m:] * np.linspace(0, 1, m) ** 1.6, 1.1, 0, nave=.3, pista='aire')


def vuelo(p):                                                               # revienta, sube, se queda un momento sin peso delante de la Luna, y cae
    T = p.t; t = T(0); golpazo(p, t, 'D1 D2 A2 D3 F3', 1.2, 2.2, .55); p.pon(t, subgrave('D1', 1., 1.5, .004, .9, [(0, 19), (.10, 7), (.5, 0)], .55), 1.9, pista='grave'); coros(p, t, 'D4 F4 A4 D5', 1.1, .66, atq=.02)
    g = az(5); [p.pon(t + .03 + 1.25 * g.beta(1.1, 2.7), piedra(g), .42 * g.uniform(.25, 1), g.uniform(-.8, .8), sala=.35, nave=.3, pista='grietas') for _ in range(44)]
    p.pon(t + .06, aire(.62, ((0, 420), (.65, 5200), (1, 7600)), 1., ((0, .3), (.4, 1), (1, 0)), 5), .75, sala=.2, nave=.3, pista='aire')
    M = 'D5:1.5 E5:.5 F5:1 A5:1 D6:1.7 C6:.9'
    voces(p, 0, M, 'tema', ('violines', 0, .66, 1.3, -.1, dict(brillo=6000)), ('trompa', -12, .80, 1.5, .15, dict(brillo=2800)), ('violines', -12, .5, .8, .2, dict(brillo=4200)), ('consola', 0, .62, .75, .05, dict(brillo=5600, eco=.12)), ('flauta', 0, .62, .9, .3, {}))
    for b, d, L, sb, v in ((0, 2, 'D3 A3 D4 F4', None, .36), (2, 1, 'Bb2 F3 D4 F4', 'Bb0', .36), (3, 1, 'C3 F3 A3 F4', 'F1', .38), (4, 1.6, 'G2 D3 B3 D4 A4', 'G1', .46), (5.6, 1., 'Bb2 F3 D4 G4', 'Bb0', .44), (6.6, 1.35, 'A2 E3 C#4 G4 Bb4', 'A0', .5)):
        tenido(p, T(b), L, d * Q, v, .10, 2600, rel=.5); sb and p.pon(T(b), subgrave(sb, .8, d * Q, .03, .5, calor=.5), 1.0, pista='grave')
    coros(p, T(3.7), 'B3 D4 G4 B4 D5', 1.85 * Q, .66, atq=.45, rel=.16, brillo=3000); coros(p, T(5.55), 'Bb3 D4 F4 D5', 1.0 * Q, .52, atq=.12, rel=.3)                # arriba del todo, sol mayor: la nota que no se espera en re menor
    AR = 'D3 A3 D4 F4 A4 D5 F5 A5|Bb3 D4 F4 Bb4 D5 F5 Bb5 D6|A3 C4 F4 A4 C5 F5 A5 C6|G3 D4 A4 B4 D5 A5 B5 D6|Bb3 F4 D5 G5 A5 D6 G5 D5'.split('|')
    for i in range(24): b = .6 + i / 4; k = 0 if b < 2 else 1 if b < 3 else 2 if b < 4 else 3 if b < 5.6 else 4; una(p, T(b), 'arpa', AR[k].split()[i % 8], .50 + .012 * i, .5, .6 * math.sin(i * .8), 1.1, pista='arpegios', nave=.4, eco=.15); i > 12 and una(p, T(b) + .5 * Q / 4, 'celesta', nubes(AR[k].split()[(i * 3) % 8], 12) if midi(AR[k].split()[(i * 3) % 8]) < 84 else AR[k].split()[(i * 3) % 8], .42, .4, -.6 * math.sin(i * .8), .8, pista='arpegios', nave=.55, eco=.2)
    # la caída: la escala de re menor armónica, cada vez más deprisa, hasta la mesa
    for i, w in enumerate('D6 C#6 Bb5 A5 G5 F5 E5 D5 C#5 Bb4 A4 G4 F4 E4 D4 C#4'.split()): u = i / 16; t = T(6.6 + 1.37 * u ** .88); arcos(p, t, w, .55 + .3 * u, .07, .5 * (1 - 2 * u)); una(p, t, 'celesta', w, .6 + .2 * u, .2, .4 * (1 - 2 * u), 1., pista='arpegios', nave=.3); p.pon(t, inst('consola').nota(w, .6 + .2 * u, .06, brillo=6000), .8, .3 * (1 - 2 * u), pista='consola')
    p.pon(T(6.6), desliza(1.36 * Q, ((0, 'A6'), (1, 'D4')), np.sin, ((0, 0), (.3, .6), (1, 1))), .06, nave=.3, pista='aire')
    for b, v in ((6.6, .3), (7, .42), (7.25, .46), (7.5, .55), (7.625, .58), (7.75, .66), (7.875, .72)): tambores(p, T(b), v, 2)
    retira(p, T(8) - .012, .66, .7)


def cartas(p):                                                              # siete péndulos que se sueltan a la vez y se desfasan: dan 8, 9, 10… 14 vueltas y vuelven a coincidir justo al acabar
    T = p.t; golpazo(p, T(8), 'D2 A2 D3', .85, 1.2, .25, 'D1')
    for i, (t, x) in enumerate(json.load(open(f'{AQ}/sucesos/cartas.json'))): p.pon(T(8) + t + .015, aleteo(i), .55 * (1 - .35 * abs(x)), .8 * x, sala=.35, nave=.12, pista='naipes')
    for i, w in enumerate('D4 E4 F4 A4 C5 D5 E5 F5 A5 C6 D6 E6 F6 A6'.split()): una(p, T(8) + .12 + .040 * i, 'arpa', w, .42 + .02 * i, .5, -.7 + .1 * i, 1., pista='arpegios', nave=.45)
    for j, (w, N) in enumerate(zip('D3 A3 D4 F4 A4 C5 E5'.split(), range(8, 15))):
        for i in range(N): b = 8 + 8 * i / N; u = i / N; q = -.8 + .27 * j; una(p, T(b), 'pizz' if j < 4 else 'arpa', w, .52 + .30 * u, .22, q, 1.2, pista='péndulos', sala=.3, nave=.22); p.pon(T(b), S.cajita(midi(w) + 12, v=.7), .13 + .10 * u, q, nave=.35, eco=.12, pista='péndulos')
    voces(p, 8, 'D4:1.5 E4:.5 F4:1 A4:1 C5:1.5 Bb4:.5 A4:1 G4:.5 E4:.45', 'tema', ('chelos', 0, .62, 1.3, .1, dict(brillo=3400)), ('violas', 0, .5, .9, -.2, dict(brillo=3000)), ('trompa', 0, .5, .9, .2, dict(brillo=1900)))
    for b, L, sb in ((8, 'D3 A3 E4 F4', 'D1'), (10, 'D3 F3 A3 D4', 'Bb0'), (12, 'D3 G3 Bb3 D4', 'G1'), (14, 'E3 G3 A3 D4', 'A0')): tenido(p, T(b), L, 1.95 * Q, .30 + .02 * (b - 8), .15, 2000, rel=.4); b > 8 and p.pon(T(b), subgrave(sb, .8, 1.9 * Q, .02, .3, calor=.5), .95, pista='grave')
    for b, v in ((10, .42), (11, .42), (12, .52), (12.75, .4), (13, .5), (13.5, .45), (14, .62), (14.5, .5), (15, .66), (15.25, .5), (15.5, .7), (15.75, .66)): tambores(p, T(b), v, 1 if b < 12 else 2)
    # el zum: una carta dentro de otra, y otra dentro, y otra
    p.pon(f_(600), shepard(f_(748) - f_(600) - .015, 2.1, ((0, 0), (.3, .35), (1, 1))), .30, nave=.25, pista='zum')
    for f, w in ((657, 'D3'), (682, 'G3'), (708, 'A3')): p.pon(f_(f) - .20, aire(.40, ((0, 380), (.5, 3800), (1, 620)), 1.1, ((0, 0), (.5, 1), (1, 0)), f), .62, .3 * (-1) ** f, sala=.2, nave=.2, pista='aire'); una(p, f_(f) - .10, 'trompa', w, .72, .34, 0, 1.2, pista='tema', atq=.09, rel=.3, brillo=2300)
    redoble(p, T(14.5), T(16), .05, .30, Q / 8); retira(p, T(16) - .012, .95, .6)


def examen(p):                                                              # el «Gaudeamus» del examen, en menor; cuando la rana sopla la respuesta, pasa a mayor
    T = p.t; golpazo(p, T(16), 'D2 A2 D3', .8, .8, .22, 'D1'); p.pon(T(16), campana(hz('D5'), 3.2, 1.), .8, .1, nave=.4, pista='arpegios')
    for i in range(14): p.pon(T(16 + i / 2), S.madera((1180, 900)[i % 2]), .50 * (1, .8)[i % 2], .3 * (-1) ** i, sala=.35, pista='reloj')
    A = 'D4:.5 A3:.5 A3:.5 D4:.5 Bb3:.5 Bb3:.5 Bb3:.5 B3:.5'; B = 'C#4:.5 D4:.5 E4:.5 C#4:.5 D4:.5 F#4:.5 D4:.9'; C = dict(liga=.55, nave=.18)
    voces(p, 16, A, 'escolar', ('pizz', 0, .72, 1.3, -.15, dict(C)), ('clarinete', 0, .62, 1.2, .1, dict(C, liga=.7, brillo=3600)), ('clarinete', -12, .5, .8, -.1, dict(C, liga=.7, brillo=2600)), ('laud', 12, .62, 1.0, .3, dict(C)))
    voces(p, 20, B, 'escolar', ('violines', 12, .62, 1.3, -.1, dict(C, liga=.75, brillo=6000)), ('flauta', 12, .6, 1.0, .25, dict(C, liga=.8)), ('laud', 12, .72, 1.2, .3, dict(C)), ('pizz', 0, .8, 1.2, -.2, dict(C)), ('trompa', 0, .74, 1.3, .1, dict(C, liga=.8, brillo=2600)), ('glock', 24, .5, .5, .4, dict(C)))
    for i, x in enumerate('D2 F3+A3 A2 F3+A3 G2 G3+Bb3 D2 B1+G3+B3 A1 G3+C#4 E2 G3+C#4 D2 F#3+A3 A2'.split()): [una(p, T(16 + i / 2), 'pizz', w, (.6 if i % 2 == 0 else .46) + .012 * i, .16, -.25 if i % 2 == 0 else .2, 1.1, pista='escolar', nave=.12) for w in x.split('+')]
    for b, sb, d in ((17, 'A0', .4), (18, 'G1', .4), (19.5, 'B0', .3), (20, 'A0', .9), (22, 'D1', .8)): p.pon(T(b), subgrave(sb, .8, d, .008, .2, [(0, 5), (.05, 0)], .55), 1., pista='grave')
    for b, v in ((18, .5), (19.5, .62), (20, .75), (20.75, .4), (21, .55), (21.5, .45), (22, .8), (22.5, .5), (23, .6), (23.25, .55), (23.5, .7), (23.625, .6), (23.75, .74), (23.875, .7)): tambores(p, T(b), v, 1 if v < .5 else 2)
    tenido(p, T(20), 'G3 C#4 E4 A4', 1.9 * Q, .30, .1, 2600, rel=.3); tenido(p, T(22), 'F#3 A3 D4 A4', 1.7 * Q, .36, .06, 3200, rel=.3)
    for i, w in enumerate('A4 C#5 E5 G5'.split()): arcos(p, T(23 + i / 4), w, .55 + .06 * i, .08, .3 * (-1) ** i)
    p.pon(f_(940), aire(.52, ((0, 500), (.55, 5200), (1, 1200)), 1., ((0, 0), (.55, 1), (1, .2)), 6), .7, sala=.2, nave=.2, pista='aire')


def rasgueo(p, t, L, v, d=.5, arriba=False, pista='tuna'): X = L.split()[::-1] if arriba else L.split(); [una(p, t + .011 * i, 'guitarra', w, v * (.92 if arriba else 1), d, -.2, 1., pista=pista, sala=.35, nave=.08) for i, w in enumerate(X)]
def ruleta(p):                                                              # la rueda toca la tuna con sus clavos: una nota por clavo, cada vez más despacio. La última pide el re… y no llega hasta que se para
    T = p.t; golpazo(p, T(24), 'D2 A2 D3 F#3', .8, .8, .25, 'D1', 3)
    CL = [f_(942) + t for t, n, _ in sucesos('ruleta')['sones'] if n == 'taco']; CL = [t for t in CL if t > T(24)]; ME = 'D5 E5 F#5 A5 G5 F#5 E5 D5 F#5 E5'.split(); AC = 'D3 A3 D4 F#4|A3 D4 F#4|A3 D4 F#4|A3 D4 F#4|E3 B3 E4 G4|D3 A3 D4 F#4|A2 E3 C#4 G4|D3 A3 D4 F#4|D3 A3 D4 F#4|A2 E3 G3 C#4 E4'.split('|'); PA = f_(1127)
    for i, (t, w, a) in enumerate(zip(CL, ME, AC)):
        d = (CL[i + 1] if i < 9 else PA) - t
        for k, o, v, g, x in (('tremolo', 0, .74, 1.4, .15), ('laud', 0, .74, 1.2, -.2), ('violines', 0, .5, .9, .05)): i < 9 and una(p, t, k, midi(w) + o, v, d * .95, x, g, pista='tuna', sala=.4, nave=.14)
        rasgueo(p, t, a, .5 + .02 * i, min(.6, d), i % 2 == 1); p.pon(t, piezas.pandereta(.5 + .001 * i), .45 + .03 * i, .35, sala=.35, pista='pandereta')
    # todos en vilo: la séptima de dominante, que crece
    t = CL[9]; d = PA - t - .03; din = ((0, .35), (.35, .5), (1, 1.15))
    for w, x, k, v, g in (('E5', .15, 'tremolo', .8, 1.5), ('C#5', -.25, 'tremolo', .66, 1.2), ('E5', .05, 'violines', .62, 1.2), ('G4', -.1, 'violines', .5, .9)): n = inst(k).nota(w, v, d, **({'rel': .04} if k == 'violines' else {})); p.pon(t, n * np.interp(np.arange(n.shape[-1]) / SR / d, *zip(*din)), g, x, sala=.4, nave=.16, pista='tuna')
    coros(p, t, 'A3 C#4 E4 G4', d, .62, atq=.5, rel=.05, din=((0, .15), (1, 1.1)), brillo=2600)
    a = np.linspace(0, 1, 15) ** .8
    for i, u in enumerate(a[1:-1]): rasgueo(p, t + d * u, 'A2 E3 G3 C#4 E4', .26 + .34 * u, .16, i % 2 == 0)
    for i in range(26): u = (i / 26) ** .9; p.pon(t + d * u, piezas.pandereta(.3 + .001 * i), .12 + .42 * u ** 1.5, .35, sala=.35, pista='pandereta')
    for b, v in ((27, .5), (28, .6), (28.98, .7)): tambores(p, T(b), v, 1); p.pon(T(b), subgrave('A0', .9, .2, .006, .25, [(0, 7), (.05, 0)], .55), 1. * v, pista='grave')
    # y sale la rana: chan, ta-chán
    for b, L, me, v in ((PA, 'D3 A3 D4 F#4 A4 D5', 'D5 F#5 A5', 1.), (T(30), 'A2 E3 A3 C#4 G4', 'C#5 E5 A5', .82), (T(30.5), 'D3 A3 D4 F#4 A4 D5', 'D5 F#5 D6', 1.05)):
        rasgueo(p, b, L, .8 * v, .26 if v != 1.05 else .5); [una(p, b, k, w, .8 * v, .20 if v != 1.05 else .42, x, g, pista='tuna', sala=.4, nave=.18) for j, w in enumerate(me.split()) for k, x, g in (('laud', .3 - .3 * j, 1.3), ('violines', -.3 + .3 * j, .9), ('trompa', 0, .5))]; tambores(p, b, .85 * v, 3); p.pon(b, piezas.pandereta(.9 + v * .01), .9, .35, sala=.35, pista='pandereta'); platillo(p, b, .20 * v, .9)
    p.pon(PA, subgrave('D1', .9, .4, .006, .4, [(0, 9), (.06, 0)], .55), 1.2, pista='grave'); p.pon(T(30.5), subgrave('D1', .9, .4, .006, .3, [(0, 9), (.06, 0)], .55), 1.2, pista='grave')
    for i, w in enumerate('A4 B4 C#5 D5 E5 F#5 G5 A5'.split()): t = T(30.98) + 1.0 * Q * (i / 8) ** .92; una(p, t, 'laud', w, .6 + .03 * i, .12, -.4 + .1 * i, 1.2, pista='tuna', sala=.3, nave=.2)
    p.pon(f_(1164), aire(.54, ((0, 500), (.5, 5200), (1, 1000)), 1., ((0, 0), (.5, 1), (1, .15)), 8), .7, sala=.2, nave=.2, pista='aire')


# de los tejados al borde del universo: el bajo sube la escala entera, y cada sitio entra con su acorde
SUBE = ((36.5, 1.75, 'D2 A2 D3', 'D1', 'F3 A3 D4 F4', 'D5', 'D4 F4 A4 D5 F5 A5 D6'), (38.25, .75, 'E2 G2 C3', 'E1', 'G3 C4 E4 G4', 'E5', 'E5 G5 C6'), (39, .75, 'F2 C3 F3', 'F1', 'A3 C4 F4 A4', 'F5', 'F5 A5 C6'), (39.75, .75, 'G2 D3 G3', 'G1', 'B3 D4 G4 B4', 'G5', 'G5 B5 D6'),
        (40.5, .75, 'A1 A2 E3', 'A0', 'C4 E4 A4 C5', 'A5', 'A5 C6 E6'), (41.25, .75, 'Bb1 Bb2 F3', 'Bb0', 'D4 F4 Bb4 D5', 'Bb5', 'Bb5 D6 F6'), (42, 1., 'C2 C3 G3', 'C1', 'E4 G4 C5 E5', 'C6', 'C6 E6 G6 C6'), (43, .90, 'C#2 A2 E3', 'C#1', 'E4 G4 A4 C#5 E5', 'C#6', 'C#6 E6 G6 A6'))
def salto(p):
    T = p.t; tambores(p, T(32), .8, 3); p.pon(T(32), subgrave('D1', .9, .8, .006, .8, [(0, 9), (.07, 0)], .5), 1.1, pista='grave'); p.pon(T(32) + .01, campana(hz('D4'), 6., 1.), 1.5, -.1, sala=.2, nave=.5, pista='campana')                       # la campana de la torre
    tenido(p, T(32) + .1, 'D3 A3 E4 F4', 4.2 * Q, .30, .6, 1500, rel=.5); coros(p, T(32.4), 'A3 D4 E4', 3.6 * Q, .30, atq=.8, rel=.8, brillo=1700)
    LE = [r for r in sucesos('salto')['REG'] if r[1] == 'letra']; NO = iter('D4 E4 F4 A4 D5 E5 F5 A5 E4 A4 A4 D5 E5 F5 A5 D6'.split()); k = 0
    for t, _, c in LE:
        if c != ' ': w = next(NO); una(p, f_(1166) + t, 'arpa', w, .62, .3, -.5 + k * .06, 1.2, pista='letras', nave=.4, eco=.2); p.pon(f_(1166) + t, S.cajita(midi(w) + 12, v=.7), .22, .5 - k * .06, nave=.45, eco=.2, pista='letras'); k += 1
    for i, w in enumerate('D5 A5 E6'.split()): una(p, f_(1274) + .055 * i, 'celesta', w, .72, .8, -.2 + .2 * i, 1.2, pista='letras', nave=.45, eco=.2)
    # da con ella: coge aire, y arriba
    for i, w in enumerate('D6 F6 A6 D7'.split()): p.pon(f_(1309) + .045 * i, S.cajita(w, v=.9), .30, .3 - .2 * i, nave=.5, eco=.2, pista='letras')
    retira(p, T(36.5) - .012, .30, .6)
    golpazo(p, T(36.5), 'D2 A2 D3 F3', 1.05, 1.1, .35, 'D1'); p.pon(T(36.5) + .02, S.soplo(1.1, 240, 6000, 1.1), .55, sala=.2, nave=.25, pista='aire')
    for j, (b, d, br, sb, ac, so, mo) in enumerate(SUBE):
        u = j / 7
        if j: bramido(p, T(b), br, .5 + .3 * (d >= .9), .62 + .32 * u, sb); tambores(p, T(b), .72 + .33 * u, 3); platillo(p, T(b), .14 + .12 * u, .8 + .6 * u, .35 * (-1) ** j)
        voces(p, b, f'{so}:{d}', 'tema', ('violines', 0, .62 + .2 * u, 1.3, -.1, dict(brillo=6500, rel=.12)), ('trompa', -12, .74 + .2 * u, 1.5, .15, dict(brillo=2600 + 700 * u, rel=.15)), ('violines', -12, .5 + .2 * u, .8, .2, dict(brillo=5000, rel=.12)))
        coros(p, T(b), ac, d * Q, .40 + .26 * u, atq=.03, rel=.12, brillo=2400 + 900 * u); tenido(p, T(b), ac, d * Q, .36 + .2 * u, .03, 3600 + 2200 * u, rel=.10)
        n = int(round(d * 4)); AL = ac.split()
        for i in range(n):
            t = T(b + i / 4); a = (1, .64, .74)[i % 3]; w = AL[(0, 2, 1)[i % 3]]; arcos(p, t, w, (.56 + .24 * u) * a, .085, -.4); arcos(p, t, nubes(w, 12), (.46 + .24 * u) * a, .08, .4); x = mo.split()[i % len(mo.split())]
            p.pon(t, inst('consola').nota(x, .62 + .2 * u, .10, brillo=5600 + 1500 * u), 1., .1, eco=.12, nave=.1, pista='consola'); una(p, t, 'laud', x, .66 + .2 * u, .3, .5 * (-1) ** i, 1.1, pista='tema', nave=.25); una(p, t, 'celesta', x, .55 + .2 * u, .3, -.5 * (-1) ** i, .8, pista='arpegios', nave=.45, eco=.15)
    for b, v in ((37.25, .5), (37.5, .42), (37.75, .55), (38, .6), (38.75, .45), (39.5, .5), (40.25, .54), (41, .58), (41.75, .62), (42.25, .55), (42.5, .72), (42.75, .62), (43.25, .66), (43.5, .82), (43.625, .7), (43.75, .86)): tambores(p, T(b), v, 1 if v < .5 else 2)
    redoble(p, T(41.25), T(43.9), .06, .62, Q / 8); retira(p, T(43.93), 1.9, .85, 8400, 2.0); p.pon(T(42), desliza(1.93 * Q, ((0, 'C5'), (1, 'D7')), lambda x: np.sin(x) + .25 * np.sin(2 * x), ((0, 0), (.4, .4), (1, 1))), .09, nave=.3, pista='aire')


def elenco(p):                                                              # los 48, en re mayor: salta cada diagonal del muro con su nota
    T = p.t; golpazo(p, T(44), 'D1 D2 A2 D3 F#3', 1.25, 2.1, .65); p.pon(T(44), subgrave('D1', 1., 1.4, .004, .9, [(0, 16), (.10, 5), (.4, 0)], .55), 1.7, pista='grave')
    voces(p, 44, 'D5:1.5 E5:.5 F#5:1 A5:.95', 'tema', ('violines', 0, .74, 1.45, -.1, dict(brillo=7000)), ('violines', 12, .6, .8, .1, dict(brillo=7000)), ('trompa', -12, .9, 1.7, .15, dict(brillo=3400)), ('trompa', 0, .6, .8, -.2, dict(brillo=3000)), ('consola', 0, .66, .6, .05, dict(brillo=6200, eco=.1)), ('laud', 0, .8, 1.2, .35, dict(liga=1.3)))
    for b, d, br, sb, vo, L in ((44, 1.5, None, None, 'F#4 A4 D5', 'D4 F#4 A4 D5 F#5'), (45.5, .5, 'C#2 C#3 A3', 'C#1', 'E4 A4 C#5', 'C#4 E4 A4 E5'), (46, 1, 'B1 B2 F#3', 'B0', 'F#4 B4 D5', 'D4 F#4 B4 F#5'), (47, .95, 'A1 A2 E3 G3', 'A0', 'G4 C#5 E5', 'C#4 G4 A4 E5')):
        if br: bramido(p, T(b), br, d * Q + .25, .85, sb); tambores(p, T(b), .95, 3); platillo(p, T(b), .22, 1.1, -.2)
        coros(p, T(b), vo, d * Q, .60, atq=.02, rel=.3, brillo=3300); tenido(p, T(b), L, d * Q, .52, .03, 6000, rel=.25)
    for i, w in enumerate('D4 F#4 A4 B4 D5 F#5 A5 B5 D6 E6 F#6 A6 D7'.split()):                    # la ola
        t = f_(1532) + .045 + .055 * i; una(p, t, 'glock' if midi(w) > 76 else 'laud', w, .72, .3, -.8 + .13 * i, 1.2, pista='ola', nave=.4); p.pon(t, S.cajita(w, v=.9), .30, -.8 + .13 * i, nave=.4, eco=.12, pista='ola'); arcos(p, t, w if midi(w) < 86 else nubes(w, -12), .6, .07, -.8 + .13 * i, 'ola')
    for i in range(12): b = 45 + i / 4; b < 47.9 and arcos(p, T(b), (('D3', 'A3', 'F#3', 'D4') if b < 45.5 else ('C#3', 'A3', 'E3', 'C#4') if b < 46 else ('B2', 'F#3', 'D3', 'B3') if b < 47 else ('A2', 'E3', 'G3', 'C#4'))[i % 4], .55 + .02 * i, .09, .4 * (-1) ** i)
    for b, v in ((44.75, .6), (45, .75), (45.75, .6), (46.5, .7), (46.75, .55), (47.25, .6), (47.5, .78), (47.625, .6), (47.75, .8), (47.875, .72)): tambores(p, T(b), v, 2)
    p.pon(f_(1535), aire(.34, ((0, 700), (.6, 4600), (1, 2400)), 1.1, ((0, 0), (.6, 1), (1, 0)), 14), .6, -.4, sala=.2, nave=.15, pista='aire'); p.pon(f_(1602), aire(.30, ((0, 2600), (.5, 4400), (1, 800)), 1.1, None, 15), .5, .4, sala=.2, nave=.15, pista='aire')
    retira(p, T(48) - .012, .46, .8, 7600, 2.2); redoble(p, T(47), T(47.95), .10, .40, Q / 8)


CORTES = ((48, 'D1 D2 A2 F3', 'D4 F4 A4', 'D5'), (48.5, 'D2 A2 D3', 'D4 F4 A4', 'F5'), (49.5, 'D2 A2 D3', 'D4 F4 A4', 'E5'), (50, 'Bb0 Bb1 F2 D3', 'D4 F4 Bb4', 'F5'), (51, 'G1 G2 D3 Bb3', 'D4 G4 Bb4', 'G5'), (52, 'E1 E2 G2 C3', 'E4 G4 C5', 'G5'), (53, 'F1 F2 C3 A3', 'F4 A4 C5', 'A5'), (53.5, 'F#1 F#2 C3 A3', 'F#4 A4 C5', 'A5'),
          (54, 'G1 G2 D3 Bb3', 'G4 Bb4 D5', 'Bb5'), (54.5, 'G#1 G#2 D3 B3', 'G#4 B4 D5', 'B5'), (55, 'A1 A2 E3 C#4', 'A4 C#5 E5', 'C#6'), (55.25, 'Bb1 Bb2 F3 D4', 'Bb4 D5 F5', 'D6'), (55.5, 'B1 B2 F3 D4', 'B4 D5 F5', 'D6'), (55.75, 'C#2 C#3 G3 E4', 'C#5 E5 G5', 'E6'))
def poderes(p):                                                             # doce poderes: un golpe por corte, y el bajo que sube de semitono en semitono cuando se aprietan
    T = p.t; F = [c[0] for c in CORTES] + [56]
    for j, (b, br, vo, to) in enumerate(CORTES):
        d = F[j + 1] - b; u = j / 13; bramido(p, T(b), br, d * Q + .22, (1.05 if j == 0 else .80) + .22 * u); tambores(p, T(b), (1.25 if j == 0 else 1.02) + .22 * u, 4); platillo(p, T(b), .20 + .06 * u, .5 + .5 * d, .35 * (-1) ** j)
        coros(p, T(b), vo, d * Q * .95, .36 + .20 * u, atq=.02, rel=.14, brillo=2600); tenido(p, T(b), vo, d * Q * .95, .36 + .16 * u, .02, 4200, rel=.10)
    AC3 = (1, .62, .7, 1, .62, .7, 1, .7)
    for i in range(32):                                                     # semicorcheas acentuadas de tres en tres
        b = 48 + i / 4; j = max(k for k in range(14) if F[k] <= b); N = CORTES[j][1].split()[-3:] + CORTES[j][2].split()[:1]; w = N[(0, 2, 1, 0, 3, 1, 0, 2)[i % 8]]; w = nubes(w, 12) if midi(w) < 43 else w; u = i / 31; v = (.60 + .22 * u) * AC3[i % 8]; arcos(p, T(b), w, v, .085, -.35 + .1 * (i % 8)); arcos(p, T(b), nubes(w, 12), v * .8, .08, .35 - .1 * (i % 8))
    M = 'D5:.75 E5:.25 F5:.5 A5:.5 Bb5:.75 A5:.25 G5:.5 F5:.5 E5:.5 F5:.25 G5:.25 A5:.5 C6:.5 Bb5:.5 B5:.5 C#6:.25 D6:.25 F6:.25 E6:.22'
    voces(p, 48, M, 'tema', ('violines', 0, .76, 1.4, -.1, dict(brillo=7000, rel=.12)), ('trompa', -12, .9, 1.6, .15, dict(brillo=3300, rel=.12)), ('consola', 0, .78, 1.15, .05, dict(brillo=6500, eco=.08)), ('laud', 0, .8, 1.3, .3, dict(liga=1.3)), ('violines', 12, .62, 1.0, .1, dict(brillo=8000, rel=.1)), ('laud', 12, .7, .9, -.3, dict(liga=1.2)))
    for b, v in ((48.75, .5), (49, .72), (49.25, .5), (50.5, .7), (50.75, .5), (51.5, .72), (51.75, .55), (52.5, .74), (52.75, .6), (53.25, .6), (53.75, .64), (54.25, .66), (54.75, .72), (55.125, .7), (55.375, .74), (55.625, .78), (55.875, .84)): tambores(p, T(b), v * .72, 1)
    redoble(p, T(53), T(55.95), .08, .62, Q / 8); retira(p, T(56) - .012, 1.6, .7, 8200, 2.)
    # vuelve el muro, la orquesta entera… y se la traga
    golpazo(p, T(56), 'D1 D2 A2 D3 F3', 1.3, 2.2, .6); coros(p, T(56), 'D4 F4 A4 D5', 3.4 * Q, .7, atq=.02); tenido(p, T(56), 'D4 F4 A4 D5 F5 A5', 3.4 * Q, .56, .02, 6000)
    voces(p, 56, 'D6:1.5 C6:.5 A5:1 F5:1', 'tema', ('violines', 0, .76, 1.4, -.1, dict(brillo=7000)), ('trompa', -12, .9, 1.6, .15, dict(brillo=3300)), ('consola', 0, .7, .7, .05, dict(brillo=6200)), ('laud', 0, .8, 1.2, .3, {}))
    for i in range(16): v = .72 * AC3[i % 8]; w = ('D3', 'A3', 'F3', 'D3', 'D4', 'A3', 'D3', 'F3')[i % 8]; arcos(p, T(56 + i / 4), w, v, .085, .4 * (-1) ** i); arcos(p, T(56 + i / 4), nubes(w, 12), v * .8, .08, -.4 * (-1) ** i)
    [tambores(p, T(56 + b), .8, 3) for b in (.75, 1.5, 2, 2.75, 3.5)]; redoble(p, T(56.5), T(59.5), .3, .3, Q / 8)


# ---------------------------------------------------------------- los sonidos del juego, y lo que no se traga nadie
def juego(e):
    T = e.t; suena_web(e, f_(700), sucesos('examen')['sones'], 1.); [e.pon(f_(f), S.madera(620), .5, .1, sala=.3, pista='web') for f in (832, 888)]; e.pon(f_(926), web('despierta', dura=.8), .85, pista='web')
    suena_web(e, f_(942), [z for z in sucesos('ruleta')['sones'] if z[1] == 'taco'], 1.); e.pon(f_(1127), web('para', dura=1.), .9, pista='web'); e.pon(f_(1130), web('croa', dura=.95), 1.15, .1, pista='rana'); e.pon(f_(1154), desliza(.13, ((0, 'A4'), (1, 'D4')), np.sin), .16, sala=.25, pista='web')
    suena_web(e, f_(1166), [z for z in sucesos('salto')['sones'] if z[1] == 'tecla'], .8); e.pon(f_(1308), S.croac('B3'), .55, 0, sala=.35, nave=.25, pista='rana')
    # las firmas de los poderes: cada cual, lo que dura su plano
    e.pon(f_(1644), web('tesla', dura=.25), .9, pista='firmas'); e.pon(f_(1659), web('rayo', desde=.545, dura=.62), 1.25, .1, pista='trueno'); e.pon(f_(1659), chispa(.34), .8, -.3, sala=.3, nave=.1, pista='trueno'); e.pon(f_(1674), chispa(.26), .8, .4, sala=.3, nave=.1, pista='trueno')
    e.pon(f_(1686), web('schrodinger', dura=.24), 1.1, pista='firmas'); e.pon(f_(1701), web('schrodinger', desde=.27, dura=.50), 1.5, pista='firmas'); e.pon(f_(1700), web('polvo', dura=.5), .8, pista='firmas')
    for f, h, k, v in ((1728, 1756, 'hamilton', 1.1), (1756, 1784, 'hilbert', 1.), (1784, 1798, 'rubin', 1.), (1798, 1812, 'fermi', 1.1), (1812, 1826, 'higgs', 1.1), (1826, 1840, 'euler', 1.1), (1840, 1847, 'planck', 1.1), (1847, 1854, 'laplace', 1.1), (1854, 1861, 'dirac', 1.2), (1861, 1868, 'meitner', 1.1)): x = web(k)[:, :int(f_(h - f + 5) * SR)]; m = int(.07 * SR); x[:, -m:] *= np.linspace(1, 0, m); e.pon(f_(f) + .015, x, v * (1.45 if f > 1750 else 1), pista='firmas')
    e.pon(f_(1728), aire(.46, ((0, 500), (.5, 1900), (1, 700)), 2.4, None, 21), .5, .2, sala=.2, nave=.3, pista='firmas')
    # el agujero: el fondo que se hunde y, al cerrarse, un anillo
    e.pon(f_(1868), web('abismo'), 1., pista='abismo'); e.pon(f_(1873), subgrave('D1', 1., 1.5, .03, .15, [(0, 12), (.2, 0), (1.5, -12)], .6), 1.3, pista='abismo'); e.pon(f_(1950), aire(.30, ((0, 500), (1, 4200)), 2., ((0, 0), (.95, 1), (1, 0)), 31), .22, sala=.1, pista='abismo')
    for w, v, x in (('D6', .5, 0), ('A6', .24, .3), ('E7', .14, -.3)): e.pon(f_(1967), vidrio(hz(w), 1.9), v, x, sala=.1, nave=.8, pista='anillo')


ESTR = 'D5 E5 F#5 A5 B5 D6 E6'.split()
def final(e):                                                               # a oscuras, una nota por estrella: re, mi, fa sostenido, la… Luego se abre la noche
    q = Q; L0 = f_(2092); T = lambda b: L0 + b * q                          # el pulso 0, cuando entra la luz; el 4, cuando croa
    for i, w in enumerate(ESTR):
        t = f_(2002 + 14 * i); v = .50 + .05 * i; x = (-.6, .45, .5, -.35, .1, .6, -.5)[i]
        una(e, t, 'celesta', w, v + .1, 1.6, x, 1.4, pista='estrellas', nave=.7, eco=.35); e.pon(t, S.cajita(w, v=.8), .30, x, nave=.6, eco=.3, pista='estrellas'); una(e, t, 'vibrafono', nubes(w, -12), v, 1.4, -x, .8, pista='estrellas', nave=.6, brillo=2600)
        una(e, t, 'violines_s' if midi(w) > 74 else 'violas', w if i < 5 else nubes(w, -12), .20 + .02 * i, L0 - t + .1, x, .8, pista='velo', atq=.35, rel=.5, brillo=2600, nave=.7, din=((0, .5), (1, 1.2)))
    x = inst('uh').nota('B4', .6, .7, atq=.02, rel=.5)[:, ::-1]; m = int(.8 * SR); e.pon(L0 - .8, x[:, -m:] * np.linspace(0, 1, m) ** 1.8, 1., 0, nave=.5, pista='velo'); retira(e, L0 + .02, .8, .30, 5200, 2.4)
    # sol, mi menor, si menor, la, y a casa
    M = 'D6:1 B5:.75 A5:.25 G5:.5 F#5:.5 E5:.5 F#5:.5'
    for k, o, v, g, x, c in (('violines', 0, .66, 1.35, -.1, dict(brillo=5600)), ('trompa', -12, .72, 1.4, .15, dict(brillo=2300)), ('flauta', 0, .5, .7, .25, {}), ('laud', 0, .66, 1.1, -.3, dict(liga=1.2)), ('vertical', 0, .6, .9, .1, dict(liga=1.2))): e.canta(64, M, k, v, c.pop('liga', .98), tr=o, pista='himno', pan=x, gan=g, hum=.005, sala=.25, nave=.42, **c)
    for b, d, L, sb, ar in ((0, 1, 'G2 D3 B3 G4', 'G1', 'G3 B3 D4 G4 B4 D5 G5 B5'), (1, 1, 'E3 B3 D4 G4', 'E1', 'E3 G3 B3 D4 G4 B4 D5 G5'), (2, 1, 'B2 F#3 D4 F#4', 'B0', 'B3 D4 F#4 A4 B4 D5 F#5 A5'), (3, .98, 'A2 E3 C#4 G4', 'A0', 'A3 C#4 E4 G4 A4 C#5 E5 G5')):
        [una(e, T(b), 'chelos_s' if midi(w) < 55 else 'violas', w, .44 + .05 * b, d * q, -.5 + .33 * i, 1., pista='colchón', atq=.10, rel=.5, brillo=2600, nave=.5) for i, w in enumerate(L.split())]; e.pon(T(b), subgrave(sb, .8, d * q, .03, .4, calor=.5), 1., pista='hondo'); coros(e, T(b), ' '.join(L.split()[1:]), d * q, .36 + .06 * b, 'aves', .12, .6, 2300)
        for i, w in enumerate(ar.split()): una(e, T(b + i / 8), 'arpa', w, .46 + .02 * i + .04 * b, .5, -.6 + .17 * i, 1.1, pista='brillos', nave=.4, eco=.1)
    for i, w in enumerate('D5 E5 F#5 A5 B5 D6 E6 F#6 A6 B6 D7'.split()): e.pon(f_(2170) + .036 * i, S.cajita(w, v=.8), .34, -.6 + .12 * i, nave=.45, eco=.2, pista='brillos')      # las once letras que caen
    [tambores(e, T(b), v, 2, 'timbal') for b, v in ((2, .3), (3, .42), (3.5, .5), (3.75, .6))]; redoble(e, T(3), T(4), .03, .22, q / 8, 'timbal'); retira(e, T(4) - .01, .8, .4, 6500, 2.4)
    # croa
    h = T(4); tambores(e, h, .95, 4, 'timbal'); e.pon(h, subgrave('D1', .9, 1.7, .006, 1.2, [(0, 9), (.07, 0)], .5), 1.3, pista='hondo'); platillo(e, h, .42, 2.8); bramido(e, h, 'D2 A2 D3 F#3', 1.5, .55, 'D1', 'metal')
    for k, o, v, g, x in (('violines', 0, .64, 1.3, -.1), ('trompa', -12, .72, 1.4, .15), ('laud', 0, .7, 1.1, -.3), ('vertical', 0, .66, .9, .1)): una(e, h, k, midi('D5') + o, v, 2.2 * q, x, g, pista='himno', nave=.45, sala=.25, rel=1.0)
    [una(e, h, 'chelos_s' if midi(w) < 55 else 'violas' if midi(w) < 67 else 'violines_s', w, .46, 2.4 * q, -.6 + .2 * i, 1., pista='colchón', atq=.02, rel=1.2, brillo=4200, nave=.5) for i, w in enumerate('D3 A3 D4 F#4 A4 D5 E5'.split())]; coros(e, h, 'D4 F#4 A4', 2.2 * q, .54, 'aves', .03, 1.2, 2800)
    for i, w in enumerate('D3 A3 D4 F#4 A4 D5 F#5 A5 D6 F#6'.split()): una(e, h + .028 * i, 'arpa', w, .66, 1.2, -.6 + .13 * i, 1.2, pista='brillos', nave=.45)
    for i, w in enumerate('A5 D6 F#6 A6 D7'.split()): e.pon(h + .42 + .12 * i, S.cajita(w, v=.6), .20, .6 - .3 * i, nave=.6, eco=.3, pista='brillos')
    e.pon(f_(2230), web('fugaz', dura=1.1), .40, .3, pista='brillos'); e.pon(h, web('croa'), 1.5, -.35, pista='rana')
    # la dirección: como en El gran salto, cada letra tiene su nota. Suenan a fusas, con la tecla debajo; al pulsar «intro» se resuelve, y la rana contesta
    for i, c in enumerate('eppursicroa.github.io'):
        t = T(5 + i / 8); w = 'D5 E5 F#5 A5 B5'.split()[ord(c) % 5]; x = -.55 + 1.1 * i / 20; v = .62 if i % 8 == 0 else .5
        e.pon(t, S.cajita(w, v=.9), v, x, nave=.35, eco=.12, pista='teclas'); una(e, t, 'celesta', nubes(w, 12), v * .7, .5, x, .8, pista='teclas', nave=.35); e.pon(t, web('tecla', tono=[1, 1.122, 1.26, 1.498, 1.682][ord(c) % 5], dura=.10), .30, x, pista='pulsa')
    for a, d, L, v in ((6, 2, 'D3 G3 B3 D4 A4', .30), (8, 2.9, 'D3 A3 D4 F#4 E5', .34)): [una(e, T(a), 'chelos_s' if midi(w) < 55 else 'violas' if midi(w) < 67 else 'violines_s', w, v, d * q, -.5 + .25 * i, 1., pista='colchón', atq=.22 if a == 6 else .05, rel=1.0, brillo=2600, nave=.6) for i, w in enumerate(L.split())]
    for i, w in enumerate('D4 A4 D5 F#5 A5 D6'.split()): una(e, T(8) + .022 * i, 'arpa', w, .60, 1.4, -.5 + .2 * i, 1.1, pista='brillos', nave=.5); una(e, T(8) + .022 * i, 'vibrafono', w, .42, 1.6, .5 - .2 * i, .8, pista='brillos', nave=.6, brillo=3000)
    for i, w in enumerate('D6 F#6 A6 D7'.split()): e.pon(T(9) + .11 * i, S.cajita(w, v=.6), .20, -.5 + .33 * i, nave=.6, eco=.3, pista='brillos')
    e.pon(T(10), web('croa'), 1.05, -.35, pista='rana')


def suma2(*L): n = max(x.shape[1] for x in L); y = np.zeros((2, n)); [y.__setitem__((slice(None), slice(0, x.shape[1])), y[:, :x.shape[1]] + x) for x in L]; return y
EQ = [(30, -6), (55, -2), (120, 0), (260, -2), (480, -2), (900, 0), (1600, 3), (3200, 6), (6000, 7), (10000, 5), (16000, 0)]
EP = [(30, -5), (55, -1), (120, 1), (260, -1), (600, 0), (1500, 3), (4000, 5), (9000, 4), (16000, 0)]
CANTA = {'leyenda': -4, 'tema': 0, 'consola': -5, 'arcos': -4, 'cuerdas': -12, 'coro': -8, 'arpegios': -7, 'ola': -6, 'péndulos': -4, 'escolar': 0, 'reloj': -11, 'tuna': 1, 'pandereta': -11, 'letras': -6, 'campana': -9}
PEGA = {'latido': -8, 'umbral': -6, 'tambores': 2, 'bronces': -2, 'grave': -5, 'platos': -9, 'redoble': -10, 'aire': -9, 'grietas': -8, 'zum': -7, 'naipes': -10, 'guiño': -5}
ENCIMA = {'web': -8, 'rana': -1, 'firmas': -5, 'trueno': -2, 'abismo': -5, 'anillo': -17, 'estrellas': -6, 'velo': -12, 'himno': 0, 'colchón': -6, 'hondo': -5, 'aves': -7, 'brillos': -8, 'teclas': -5, 'pulsa': -12, 'timbal': -2, 'platos': -10, 'metal': -6, 'grave': -7, 'aire': -12}
GOLPES = [(U, 1), *((U + b * Q, k) for b, k in ((8, 1), (16, .9), (24, .9), (29.5, .7), (32, .4), (36.5, .9), (38.25, .45), (39, .45), (39.75, .45), (40.5, .45), (41.25, .45), (42, .5), (43, .5), (44, 1), (46, .3), (47, .3), (48, 1), (48.5, .7), (49.5, .75), (50, .75), (51, .8), (52, .85), (53, .7), (53.5, .65), (54, .65), (54.5, .65), (55, .6), (55.25, .4), (55.5, .4), (55.75, .4), (56, 1)))]
PARTES = {}


ESCENAS = [(k, *GU[g]) for k, g in (('leyenda', 'leyenda'), ('vuelo', 'vuelo'), ('cartas', 'baraja'), ('examen', 'examen'), ('ruleta', 'ruleta'), ('salto', 'gran'), ('elenco', 'elenco'), ('poderes', 'elenco'))]; ESCENAS[6] = ('elenco', 1532, 1644); ESCENAS[7] = ('poderes', 1644, 1980)
_MESAS = {}
def monta():
    from multiprocessing import get_context
    C = get_context('fork')
    with C.Pool(4) as P: R = P.map(_hace, sorted(ESCENAS, key=lambda x: x[1] - x[2]) + [('juego', 700, 1980), ('final', *GU['final'])], 1)
    p = junta([r for r in R if r[0] not in ('juego', 'final')]); e = junta([r for r in R if r[0] in ('juego', 'final')]); del R
    for q, L in ((p, {**CANTA, **PEGA}), (e, ENCIMA)): falta = set(q.pistas) - set(L); assert not falta, falta
    _MESAS.update(p=p, e=e)
    with C.Pool(3) as P: canta, pega, encima = P.map(_mesa, [('p', dict(pistas=CANTA, sala=1.0, nave=3.0, eco=Q / 2, oscuro=1.7, curva=EQ)), ('p', dict(pistas=PEGA, sala=1.1, nave=3.4, oscuro=1.8, curva=EP)), ('e', dict(pistas=ENCIMA, sala=1.1, nave=3.6, eco=Q / 2, oscuro=1.8, curva=[(30, -4), (55, -1), (120, 0), (600, 0), (1500, 2), (4000, 4), (9000, 3), (16000, 0)]))], 1)
    canta = respira(canta, GOLPES); musica = canta + pega
    # el agujero negro se lleva la orquesta: el disco se frena y se apaga
    a = int(f_(1874) * SR); m = int(f_(1969 - 1874) * SR); u = np.arange(m) / m; pos = a + np.cumsum((1 - u) ** 1.2); z = np.stack([np.interp(pos, np.arange(musica.shape[1]), c) for c in musica]); o = u ** 1.2; z = (z * (1 - o) + filtro(z, 'low', 700, 2) * 1.3 * o) * (1 - u) ** .6; musica = np.concatenate([musica[:, :a], z, np.zeros((2, musica.shape[1] - a - m))], 1)
    # la noche: los grillos se callan cuando la rana traga, y vuelven al final con el volumen del principio, para que el vídeo empalme consigo mismo
    n = encima.shape[1]; t = np.arange(n) / SR; noche = (piezas.grillos(n, -38) + piezas.rio(n, -44)) * np.interp(t, (0, .10, f_(256), f_(258), f_(2092), f_(2180), FIN - .17, FIN), (0, 1, 1, 0, 0, 1, 1, 0))
    PARTES.update(musica=musica, encima=encima, noche=noche); return remata(suma2(musica, encima, noche), FIN, -14.5, .17), p, e


if __name__ == '__main__':
    y, p, e = monta(); guarda(y, sys.argv[1]); print(f'{y.shape[1] / SR:.3f} s, {sonoridad(y):.1f} LUFS, pico {20 * np.log10(np.abs(y).max()):.1f} dB')
    if os.environ.get('MIDE'):
        E = [('leyenda', 0, 250), ('piedra', 262, 299), ('boom', 300, 356), ('sin peso', 380, 480), ('caída', 485, 523), ('cartas', 524, 636), ('zum', 636, 747), ('examen menor', 748, 846), ('examen mayor', 846, 942), ('ruleta', 972, 1041), ('en vilo', 1041, 1126), ('rana', 1127, 1190), ('torre', 1196, 1308), ('subida 1', 1322, 1413), ('subida 2', 1413, 1531), ('elenco', 1532, 1643), ('poderes 1', 1644, 1755), ('poderes 2', 1756, 1867), ('agujero', 1868, 1968), ('nada', 1978, 2001), ('estrellas', 2002, 2091), ('luz', 2092, 2203), ('croa', 2204, 2231), ('escribe', 2232, 2315), ('intro', 2316, 2371), ('croa 2', 2372, 2410)]
        for k, a, b in E: i, j = int(f_(a) * SR), int(f_(b) * SR); print(f'{k:14s}', ' '.join(f'{nm} {sonoridad(x[:, i:j]):6.1f}' for nm, x in (('total', y), *PARTES.items())))
