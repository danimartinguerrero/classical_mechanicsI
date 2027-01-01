# La música de «Eppur si croa»: los temas de los clips del hilo, más lentos y tocados con piano, cuerdas y coro.
#   python3 piezas.py <carpeta de salida> [lugar …]
from orquesta import *; from orquesta import _t

def ambiente(p, x): p.ambiente = getattr(p, 'ambiente', []) + [(x, 1.)]


def rio(n, nivel, semilla=4):                                              # agua que corre lejos: ruido que se mece, en vueltas enteras
    g = np.random.default_rng(semilla); F = np.fft.rfftfreq(n, 1 / SR); T = n / SR; t = np.arange(n) / SR; y = np.zeros((2, n))
    for a, b, q in ((160, 420, 1.), (420, 1100, .8), (1100, 2600, .42), (2600, 5200, .15)):
        for c in (0, 1): z = np.fft.irfft(((F > a) & (F < b)) * np.exp(1j * g.uniform(0, 2 * np.pi, F.size)), n); z /= np.sqrt((z ** 2).mean()); m = sum(np.sin(2 * np.pi * max(1, round(f * T)) / T * t + g.uniform(0, 6.3)) for f in (.07, .13, .31, .77)) / 4; y[c] += q * z * (1 + .55 * m)
    return y * dB(nivel) / np.sqrt((y ** 2).mean())


def grillos(n, nivel, semilla=2, cuantos=3):                               # cada grillo, a su aire: tres golpes y una pausa
    g = np.random.default_rng(semilla); y = np.zeros((2, n)); T = n / SR
    for q in range(cuantos):
        f = 4250 * g.uniform(.93, 1.09); t = g.uniform(0, 1); pan = g.uniform(-.8, .8); l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4); fuerte = g.uniform(.5, 1)
        while t < T:
            for k in range(3): u = _t(.022 * SR); x = np.sin(2 * np.pi * f * u) * np.sin(np.pi * u / .022) ** 2 * (.7 + .3 * (k == 1)) * fuerte; i = (np.arange(u.size) + int((t + k * .034) * SR)) % n; y[0, i] += x * l; y[1, i] += x * r
            t += g.uniform(.55, .95) + (g.random() < .22) * g.uniform(1.2, 4.5)
    return y * dB(nivel)


def cuerdas(p, b, d, voces, v=.3, din=((0, .25), (.45, 1), (.8, .8), (1, .55)), brillo=1500, nave=.5, sala=.2, gan=1., atq=.9):   # un acorde tenido, repartido entre las secciones según la altura
    for w in voces.split():
        m = midi(w); q = 'contrabajos' if m < 43 else 'chelos_s' if m < 57 else 'violas' if m < 69 else 'violines_s'; p.uno(b, m, v, d, q, pista='cuerdas', pan={'c': -.05, 'h': .25}.get(q[1], -.2) if q != 'violines_s' else -.3, gan=gan * (.8 if m > 66 else 1), hum=.02, din=din, brillo=brillo, nave=nave, sala=sala, atq=atq, rel=1.8)


def arpegio(p, b, dib, v=.24, paso=.5, pedal=4., ins='fieltro', pista='izquierda', gan=1., acento=(1.35, .92, .98, 1.02, 1.1, .94, .9, .84), hum=.008, **q):   # mano izquierda: cada nota queda sonando hasta que cambia el pedal
    for i, w in enumerate(dib.split()):
        if w != '-': [p.uno(b + i * paso, x, v * acento[i % len(acento)], max(.6, pedal - i * paso), ins, pista=pista, gan=gan, hum=hum, **q) for x in w.split('+')]


# el tema, en re dórico: el si natural le da el aire antiguo
T1 = 'D5:1.5 E5?:.5 F5:1 A5!:1'; T2 = 'G5:1.5 F5?:.5 E5:1 D5:1'; T3 = 'F5:1.5 E5?:.5 D5:1 A4:1'; T4 = 'C5:1 D5:1 E5:2'; T6 = 'B5:1.5 A5?:.5 G5:1 D5:1'; T7 = 'F5:1 E5?:.5 D5:.5 E5:1 C5:1'
IZQ = {'Dm': 'D2 A2 F3 A3 C4 A3 F3 A2', 'Dm9': 'D2 A2 F3 A3 E4 A3 F3 A2', 'Dm+': 'D2 A2 F3 A3 D4 C4 A3 F3', 'G/B': 'B1 G2 D3 G3 A3 G3 D3 G2', 'Bb': 'Bb1 F2 D3 F3 A3 F3 D3 F2', 'Bb+': 'Bb1 F2 D3 F3 C4 F3 D3 F2', 'Am': 'A1 E2 C3 E3 G3 E3 C3 E2', 'C': 'C2 G2 D3 E3 G3 E3 D3 G2', 'D': 'D2 A2 E3 F#3 A3 E4 A3 F#3', 'D5': 'D2 A2 E3 A3 D4 - A3 E3'}
CUE = {'Dm': 'D3 A3 F4', 'Dm9': 'D3 A3 C4 E4', 'Dm+': 'D2 A2 F3 C4 A4', 'G/B': 'B2 G3 D4 G4', 'Bb': 'Bb2 F3 D4 F4', 'Bb+': 'Bb2 F3 D4 A4', 'Am': 'A2 E3 C4 E4', 'C': 'C3 G3 D4 E4', 'D': 'D3 A3 E4 F#4', 'D5': 'D3 A3 E4'}


# ---------------------------------------------------------------- la portada: de noche junto al Tormes
def portada():
    p = Pieza(64., mapa=[(0, 0.), (36, 31.6), (40, 35.6), (52, 46.1), (56, 50.0), (68, 60.2), (72, 64.)])
    AC = 'Dm9 Dm9 Dm G/B Bb Am Dm+ G/B Bb+ D Am Bb C Dm+ Bb C D D5'.split()
    for k, c in enumerate(AC): b = 4 * k; arpegio(p, b, IZQ[c], (.27, .27, .25, .25, .25, .25, .29, .29, .29, .26, .29, .30, .32, .33, .28, .27, .25, .22)[k], sala=.22, nave=.2, pan=-.12)
    p.canta(8, f'{T1} {T2} {T3} {T4}', 'fieltro', .50, 1.12, pista='melodía', sala=.24, nave=.34, eco=.10, pan=.1, hum=.012)
    p.canta(24, f'{T1} {T2} {T7} D5:3.6', 'fieltro', .47, 1.12, pista='melodía', sala=.24, nave=.34, eco=.10, pan=.1, hum=.012); p.canta(24, f'{T1} {T2} {T7} D5:3', 'flauta', .42, .98, pista='flauta', nave=.5, sala=.15, eco=.08, pan=-.15, hum=.014)
    S = 'C5:1.5 B4:.5 A4:1 ~E5:1 D5:1.5 E5:.5 F5:1 ~D5:1 E5:1.5 D5:.5 C5:1 ~G5:1 F5:1.5 G5:.5 ~A5:2'; onda = ((0, .65), (.4, 1), (1, .8))
    p.desliza(40, S, 'violines', .34, .20, .14, 5.1, pista='violines', pan=-.15, sala=.25, nave=.42, brillo=3000, din=onda, cola=1.4); p.canta(40, S.replace('~', ''), 'fieltro', .40, 1.1, tr=-12, pista='melodía', sala=.2, nave=.3, pan=.06, hum=.012)
    p.canta(56, f'{T3} {T4} D5:4.5', 'fieltro', .46, 1.12, pista='melodía', sala=.24, nave=.36, eco=.10, pan=.1, hum=.012)
    p.desliza(24, 'A3:4 ~B3:4 F3:2 ~G3:2 F#3:3.4 -:.6 C4:4 ~D4:4 E4:4 ~F4:2 E4:2 D4:4 ~C4:2 G3:2 A3:4 -:4', 'chelos', .30, .24, .10, 5., pista='chelo', pan=.25, sala=.2, nave=.45, brillo=1500, cola=1.5)      # la voz de dentro
    for b, g in ((37, .8), (65, 1.)): p.canta(b, 'A5:.5 D6:.5 E6:1 F#6:2 A5?:1', 'cajita', .5 * g, 1, pista='caja', nave=.6, eco=.45, pan=.35, hum=.008)       # la cajita del final, en mayor
    for b, q in ((0, 'D3 A3 D4 F4 A4 F4 D4 A3 D3 A3 D4 E4 A4 E4 C4 A3'), (68, 'D3 A3 D4 E4 A4 E4 D4 A3')): arpegio(p, b, q, .42, pedal=1.6, ins='laud', pista='laud', nave=.22, sala=.25, eco=.14, pan=.3)
    b = 0
    for k, c in enumerate(AC):
        v = (.14, .16, .16, .18, .18, .18, .26, .28, .28, .24, .32, .36, .40, .40, .28, .26, .24, .18)[k]; cuerdas(p, 4 * k - .3, 4.6, CUE[c], v)
        if 10 <= k < 17: [p.uno(4 * k - .3, w, .3, 4.6, 'coro' if midi(w) < 60 else 'uh', pista='coro', nave=.9, din=((0, .3), (.5, 1), (1, .3)), atq=1., rel=2., brillo=1200, hum=.03) for w in CUE[c].split()[1:]]
        r = midi(IZQ[c].split()[0]); p.pon(p.t(4 * k), subgrave(r, .8, p.t(4 * k + 4) - p.t(4 * k) - .1, .1, .7, calor=.42), 1, pista='sub')
    for t, v in ((.05, 1.), (4.3, .7)): p.pon(t, filtro(campana(294), 'low', 1300), v, -.5, nave=1.6, pista='campana')
    ambiente(p, rio(p.n, -46)); ambiente(p, grillos(p.n, -47))
    return p, dict(sala=1.5, nave=5.2, eco=.667, oscuro=2.0, cinta=(5., 1.1), lufs=-20, balance={'melodía': 0, 'izquierda': -5, 'violines': 0, 'flauta': -6, 'chelo': -8, 'cuerdas': -9, 'coro': -13, 'laud': -4, 'caja': -3, 'sub': -1, 'campana': -13},
                   curva=[(30, -3), (70, 1), (150, 2), (300, 0), (520, -2), (900, 0), (1600, 1), (3200, 0), (7000, -3), (14000, -8)])


# ---------------------------------------------------------------- la baraja: siete péndulos. El más largo da 12 vaivenes por vuelta y el más corto, 18.
def baraja():                                                              # se sueltan a la vez, se desfasan, y al acabar la vuelta coinciden otra vez: el dibujo entero sale de ahí
    p = Pieza(64., 64); N = range(12, 19)
    AC = [('Bb1', 'Bb2 F3 D4', 'D4 F4 A4 C5 D5 F5 A5', 'F4 D5'), ('C2', 'C3 G3 E4', 'D4 E4 G4 C5 D5 E5 G5', 'G4 C5'), ('D2', 'D3 A3 F4', 'D4 F4 A4 C5 D5 E5 A5', 'A4 D5'), ('B1', 'B2 G3 D4', 'D4 G4 A4 B4 D5 G5 A5', 'G4 D5'), ('Bb1', 'Bb2 F3 D4', 'D4 F4 A4 C5 D5 F5 A5', 'F4 D5'), ('A1', 'A2 E3 C4', 'D4 E4 G4 C5 D5 E5 G5', 'E4 C5'), ('G1', 'G2 D3 Bb3', 'D4 F4 G4 Bb4 D5 F5 A5', 'F4 D5'), ('A1', 'A2 E3 D4', 'D4 E4 G4 B4 D5 E5 G5', 'E4 D5')]
    for k, n in enumerate(N):
        for j in range(n):
            t = 64. * j / n; w = AC[int(t // 8) % 8][2].split()[k]; v = (.34 if j == 0 else .28) + .03 * np.sin(2 * np.pi * j / n * 3 + k); x = -.6 + 1.2 * k / 6; t0 = t + (.02 * k if j == 0 else 0); i = int(t // 8) % 8; sig = {midi(q) % 12 for q in (AC[(i + 1) % 8][1] + ' ' + AC[(i + 1) % 8][2]).split()}; D = 4.6 if midi(w) % 12 in sig else min(4.6, max(.9, 8 * (t // 8 + 1) - t0 + .15))
            p.uno(t0, w, v * (1 - .03 * k), D, 'fieltro', pista='péndulos', pan=x * .8, sala=.2, nave=.34, eco=.14, hum=.005)
            if k >= 3: p.uno(t0, w, .30, min(D, 3.), 'vibrafono', pista='vibráfono', pan=-x * .7, nave=.55, hum=.005, brillo=2600)
            elif k == 0: p.uno(t0, w, .40, 1.4, 'laud', pista='laúd', pan=-.4, nave=.3, sala=.2, hum=.005)
    for k, (s, v, _, h) in enumerate(AC):
        b = 8 * k; r = midi(s); p.pon(b + .02, subgrave(r, .8, 7.2, .25, 1.6, calor=.42), 1, pista='sub'); p.uno(b, r, .34, 7.5, 'fieltro', pista='bajo', sala=.2, nave=.2); p.uno(b + 4, r + (7 if k != 3 else 8), .24, 3.6, 'fieltro', pista='bajo', sala=.2, nave=.2)
        cuerdas(p, b - .6, 9.0, v, .24, ((0, 0), (.3, .85), (.6, 1), (.85, .5), (1, .15)), 1100, .6, .1)
        for w in h.split(): p.uno(b, w, .24, 7.2, 'uh', pista='coro', nave=.9, din=((0, 0), (.45, 1), (1, .2)), atq=1.6, rel=2.5, brillo=900, hum=.03)
    p.desliza(17, 'D4:2.4 E4:.8 F4:1.6 ~A4:2.2 G4:2.4 F4:.8 E4:1.6 ~D4:3', 'chelos', .30, .24, .12, 4.9, pista='chelo', pan=.25, nave=.7, brillo=1500, cola=1.8)      # el tema, lejos y sin prisa: lo empieza un chelo…
    p.canta(33, 'F5:2.4 E5:.8 D5:1.6 A4:2.6 C5:1.6 D5:1.6 E5:3.6', 'flauta', .34, .98, pista='flauta', pan=-.3, nave=.8, eco=.1, rel=.4)                                  # …y lo acaba una flauta
    return p, dict(sala=1.3, nave=5.6, eco=.8, vuelve=.36, oscuro=2.4, cinta=(4., .8), lufs=-22, balance={'péndulos': 0, 'vibráfono': -9, 'laúd': -10, 'bajo': -5, 'sub': -1, 'cuerdas': -9, 'coro': -14, 'chelo': -5, 'flauta': -6}, curva=[(30, -4), (80, 1), (170, 2), (300, 0), (520, -2), (900, 0), (1800, 0), (3500, -2), (8000, -6), (14000, -12)])


# ---------------------------------------------------------------- el examen: el «Gaudeamus igitur» (tradicional), a un pulso por segundo
def reloj(n, nivel):                                                       # un reloj de pared: tic y tac, cada uno con su madera
    y = np.zeros((2, n)); g = np.random.default_rng(8)
    for k in range(n // SR):
        t = _t(.11 * SR); f = (1180, 900)[k % 2]; x = sum(a * np.sin(2 * np.pi * f * r * t + k) * np.exp(-t / d) for r, a, d in ((1, 1, .012), (1.51, .6, .009), (2.63, .3, .004), (.34, .8, .018))) + filtro(g.standard_normal(t.size), 'band', [1500, 5200]) * np.exp(-t / .0022) * .5
        x = x * np.minimum(1, t / .0008) * g.uniform(.85, 1.1) * (1, .8)[k % 2]; i = (np.arange(t.size) + k * SR + int(g.normal(0, 40))) % n; y[0, i] += x * .75; y[1, i] += x * 1.05
    return y * dB(nivel)


def examen():
    p = Pieza(60., 60)
    G1 = 'C5:.75 G4?:.25 G4:1 C5:1 A4:.75 A4?:.25 A4:2 B4:.5 C5:.5 D5!:1 B4:1 C5:.5 E5:.5 C5:1.6 -:.4'; G2 = 'B4:.75 C5?:.25 D5:1 D5:1 E5!:.5 C5:.5 D5:1 D5:1 B4:.75 C5?:.25 D5:1 D5:1 E5!:.5 C5:.5 D5:1.8 -:.2'; G3 = 'C5:.75 B4?:.25 A4:1 F5!:.5 D5:.5 C5:1 B4:1 C5:1'
    IZ = [('C2+G2', 'D3+G3', 'E3'), ('F2+C3', 'A3+E4', 'G3'), ('E2+B2', 'G3+D4', 'B3'), ('A1+E2', 'G3+C4', 'E3'), ('F2+C3', 'A3+E4', 'C4'), ('D2+A2', 'F3+C4', 'A3'), ('G1+D2', 'F3+B3', 'A3'), ('C2+G2', 'E3+D4', 'G3'),
          ('E2+B2', 'G3+D4', 'B3'), ('F2+C3', 'A3+E4', 'G3'), ('B1+G2', 'D3+G3', 'A3'), ('C2+G2', 'E3+D4', 'G3'), ('D2+A2', 'F3+C4', 'A3'), ('A1+E2', 'G3+C4', 'E3'), ('F2+C3', 'A3+E4', 'C4'), ('G1+D2', 'F3+C4', 'C3+G3'),
          ('D2+A2', 'F3+A3', 'C4'), ('B1+G2', 'D3+A3', 'G3'), ('F2+C3', 'G3+C4', 'A3'), ('G1+D2', 'F3+C4', 'D3+A3')]
    for k, z in enumerate(IZ):
        for i, w in enumerate(z): [p.uno(3 * k + i, x, (.32, .22, .20)[i], 3.0 - i + .02, 'fieltro', pista='izquierda', sala=.2, nave=.26, pan=-.1, hum=.012) for x in w.split('+')]
    for b, L, v in ((0, G1, .44), (12, G1, .46), (24, G2, .50), (36, G3 + ' ' + G3, .48)): p.canta(b, L, 'fieltro', v, 1.15, pista='melodía', sala=.24, nave=.36, eco=.08, pan=.08, hum=.012)
    p.canta(12, G1, 'laud', .46, 1.3, pista='laúd', sala=.3, nave=.3, pan=.35, hum=.014); p.canta(36, G3 + ' ' + G3, 'laud', .46, 1.3, pista='laúd', sala=.3, nave=.3, pan=.35, hum=.014); p.canta(24, G2, 'flauta', .4, .96, pista='flauta', sala=.15, nave=.5, pan=-.2, hum=.014)
    T = 'D5:1 E5?:.5 F5?:.5 A5:1 G5:1 F5?:.5 E5?:.5 D5:1 F5:.5 E5?:.5 D5:1 C5:1 E5?:1 D5:2'; p.canta(48, T, 'celesta', .60, 1.4, pista='celesta', sala=.1, nave=.5, eco=.3, pan=.25, brillo=4200); p.canta(48, T, 'fieltro', .46, 1.2, pista='celesta', sala=.2, nave=.3, pan=-.1, hum=.012)      # entre vuelta y vuelta, el tema de la rana
    AC = ['C3 G3 D4 E4', 'F2 C3 A3 E4', 'E2 B2 G3 D4', 'A2 E3 G3 C4', 'F2 C3 A3 E4', 'D3 A3 C4 F4', 'G2 D3 F3 B3', 'C3 G3 D4 E4', 'E2 B2 G3 D4', 'F2 C3 A3 E4', 'B2 G3 D4 G4', 'C3 G3 D4 E4', 'D3 A3 C4 F4', 'A2 E3 G3 C4', 'F2 C3 A3 E4', 'G2 D3 F3 C4', 'D3 A3 F4', 'B2 G3 D4', 'F2 C3 G3 A3', 'G2 D3 F3 C4']
    for k, a in enumerate(AC):
        cuerdas(p, 3 * k - .2, 3.3, a, (.16, .24, .32, .38, .26)[k // 4], ((0, .35), (.4, 1), (1, .35)), 1250, .6, .15)
        if 8 <= k < 16: [p.uno(3 * k - .15, w, .3, 3.2, 'coro' if midi(w) < 60 else 'uh', pista='coro', nave=.9, din=((0, .3), (.5, 1), (1, .3)), atq=.6, rel=1.2, brillo=1100, hum=.03) for w in a.split()[1:]]
        p.pon(3 * k, subgrave(midi(IZ[k][0].split('+')[0]), .8, 2.7, .1, .6, calor=.42), 1, pista='sub')
    ambiente(p, reloj(p.n, -46))
    return p, dict(sala=1.6, nave=5.6, eco=.75, vuelve=.4, oscuro=2.3, cinta=(5., 1.), lufs=-21, balance={'melodía': 0, 'izquierda': -6, 'laúd': -9, 'flauta': -9, 'celesta': -1, 'cuerdas': -9, 'coro': -12, 'sub': -1}, curva=[(30, -3), (70, 1), (150, 2), (300, 0), (520, -2), (900, 0), (1600, .5), (3200, -1), (7000, -4), (14000, -10)])


# ---------------------------------------------------------------- la ruleta: la tuna de ronda por la Plaza Mayor, en un disco viejo
def chasquidos(n, nivel, vuelta=1.8):                                      # el surco: motas al azar y un arañazo que pasa a cada vuelta del plato
    g = np.random.default_rng(21); y = np.zeros((2, n)); T = n / SR
    def mota(t, a, d): u = _t(.006 * SR); x = np.sin(2 * np.pi * g.uniform(900, 3400) * u) * np.exp(-u / d) * a * g.choice([-1, 1]); i = (np.arange(u.size) + int(t * SR)) % n; y[0, i] += x; y[1, i] += x * .9
    for t in np.sort(g.uniform(0, T, int(T * 8))): mota(t, .25 * g.exponential(), .0004)
    q = round(T / vuelta); [(mota(k * T / q + .41, .5, .0009), mota(k * T / q + .447, .28, .0006)) for k in range(q)]
    return y * dB(nivel)


def pandereta(v=1.): t = _t(.3 * SR); g = np.random.default_rng(int(v * 1e6) % 9973); x = sum(np.sin(2 * np.pi * f * t + k) for k, f in enumerate((5320, 6740, 7910, 9130))) * .10 + filtro(g.standard_normal(t.size), 'high', 5200, 2) * .5; return x * (np.exp(-t / .03) + .25 * np.exp(-t / .10)) * np.minimum(1, t / .002) * v * .3
def parche(v=1.): t = _t(.5 * SR); g = np.random.default_rng(int(v * 1e6) % 9973); return (np.sin(2 * np.pi * (104 * t + 30 * .03 * (1 - np.exp(-t / .03)))) * np.exp(-t / .13) + filtro(g.standard_normal(t.size), 'band', [250, 1500]) * np.exp(-t / .02) * .22) * np.minimum(1, t / .003) * v * .5


def ruleta():                                                              # seis por ocho: el pulso es la negra con puntillo, a 0,75 s
    p = Pieza(60., 80); s3 = 1 / 3
    R1 = 'D5:.667 E5:.333 F#5:.667 A5!:.333 G5:.667 F#5:.333 E5:.667 D5:.333'; R2 = 'F#5:.667 E5:.333 D5:.667 A4:.333 B4:.333 C#5:.333 D5:.334 E5:1'; R3 = 'D5:.667 E5:.333 F#5:.667 A5:.333 B5!:.667 A5:.333 G5:.667 D5:.333'; R4 = 'F#5:.333 G5:.333 F#5:.334 E5:.667 C#5:.333 D5:1.667 -:.333'; R5 = 'F#5:.667 D5:.333 B4:1 G5:.667 E5:.333 B4:1 A4:.333 C#5:.333 E5:.334 G5!:1 E5:1.667 -:.333'
    R6 = 'B4:.667 D5:.333 G5!:1 F#5:.667 E5:.333 D5:1 E5:.667 F#5:.333 G5:.667 B5!:.333 A5:.667 G5:.333 E5:1 B5:.667 A5:.333 Bb5:.667 A5:.333 A5:.667 F#5:.333 D5:.667 F#5:.333 G5:.667 E5:.333 C#5:.667 E5:.333 D5:1.667 -:.333'; R7 = R1 + ' B5:.667 A5:.333 G5:.667 B5:.333 A5:.333 B5:.333 C#6!:.334 E6:.667 C#6:.333 D6:3 A5:1 F#5:1 D5:2.6 -:.4'
    CH = {'D': ('D3 A2', 'F#3 A3 D4'), 'Dmaj': ('D3 A2', 'F#3 A3 C#4'), 'Em': ('E3 B2', 'G3 B3 D4'), 'A': ('A2 E3', 'G3 C#4 E4'), 'G': ('G2 D3', 'G3 B3 F#4'), 'Gm': ('G2 D3', 'G3 Bb3 E4'), 'Bm': ('B2 F#3', 'F#3 A3 D4')}
    PR = 'Dmaj:2 Em:2 D:2 A:2 Dmaj:2 G:2 D:1 A:1 D:2 Bm:2 Em:2 A:4 Dmaj:2 Em:2 Bm:2 A:2 Dmaj:2 G:1 Gm:1 D:1 A:1 D:2 G:2 D:2 Em:2 A:2 G:1 Gm:1 D:1 Bm:1 Em:1 A:1 D:2 Bm:2 Em:2 A:4 Dmaj:2 Em:2 G:2 A:2 D:2 G:1 Gm:1 D:4'; b = 0
    for x in PR.split():
        c, d = x.split(':'); d = int(d); lo, hi = CH[c]
        for i in range(d):                                                  # la guitarra: bajo, y dos acordes rasgados al aire
            w = lo.split()[i % 2]; p.uno(b + i, w, .42 if i % 2 == 0 else .36, 1.1, 'guitarra', pista='guitarra', pan=-.2, sala=.3, nave=.06, hum=.008); p.uno(b + i, midi(w) - 12 if midi(w) > 43 else w, .50 if i % 2 == 0 else .40, .85, 'contrabajo', pista='bajo', sala=.12, hum=.006)
            for k, q in ((1, .24), (2, .28)): [p.uno(b + i + k * s3 + .012 * m, y, q, .34, 'guitarra', pista='guitarra', pan=-.2, sala=.3, nave=.06, hum=.004) for m, y in enumerate(hi.split())]
            p.pon(p.t(b + i + 2 * s3), pandereta(.30 + .001 * (b + i)), 1, .3, sala=.35, pista='pandereta'); i % 2 == 0 and p.pon(p.t(b + i), pandereta(.5 + .001 * (b + i)), 1, .3, sala=.35, pista='pandereta'); i % 2 == 0 and p.pon(p.t(b + i), parche(.5 + .001 * (b + i)), 1, -.05, sala=.25, pista='parche')
        b += d
    assert b == 80
    onda = ((0, .75), (.35, 1), (1, .85)); q = dict(sala=.4, nave=.14, hum=.008); viol = lambda b, L, v=.42: (p.desliza(b, _liga(L), 'violines', v, .16, .2, 5.5, pista='violines', pan=-.05, sala=.4, nave=.16, brillo=4200, din=onda, cola=.7), p.desliza(b, _liga(L), 'violas', v * .5, .16, .16, 5.1, -12, pista='violines', pan=.1, sala=.4, nave=.16, brillo=3000, din=onda, cola=.7))
    p.canta(0, f'{R1} {R2} {R3} {R4} {R5}', 'tremolo', .52, .96, pista='bandurria', pan=.15, **q); viol(24, f'{R1} {R2} {R3} {R4}'); p.canta(24, f'{R1} {R2} {R3} {R4}', 'tremolo', .30, .96, tr=-12, pista='bandurria', pan=.2, **q)
    p.canta(40, R6, 'acordeon', .34, .95, pista='acordeón', pan=.12, brillo=3000, din=((0, .8), (.4, 1), (1, .75)), **q); p.canta(40, R6, 'acordeon', .13, .95, tr=12, pista='acordeón', pan=.12, brillo=3000, **q)
    p.canta(56, R5, 'tremolo', .52, .96, pista='bandurria', pan=.15, **q); viol(64, R7, .44); p.canta(64, R7, 'tremolo', .44, .96, pista='bandurria', pan=.15, **q)
    for b0, d, v in ((16, 2, 'B3 D4'), (18, 2, 'B3 E4'), (20, 4, 'C#4 G4'), (40, 2, 'B3 D4'), (42, 2, 'A3 F#4'), (44, 2, 'B3 E4'), (46, 2, 'C#4 G4'), (48, 1, 'B3 G4'), (49, 1, 'Bb3 G4'), (50, 2, 'A3 F#4'), (52, 2, 'C#4 G4'), (54, 2, 'A3 F#4'), (56, 2, 'B3 D4'), (58, 2, 'B3 E4'), (60, 4, 'C#4 G4'), (72, 2, 'A3 F#4'), (74, 1, 'B3 G4'), (75, 1, 'Bb3 G4'), (76, 4, 'A3 F#4')): cuerdas(p, b0, d, v, .24, brillo=1800, nave=.2, sala=.35, atq=.3)
    p.canta(77, ' '.join(f'{x}:.3333' for x in 'D4 F#4 A4 D5 E5 F#5 A4 B4 C#5'.split()), 'guitarra', .44, 2., pista='punteo', pan=-.1, **q)          # el punteo que devuelve al principio
    ambiente(p, chasquidos(p.n, -38))
    return p, dict(sala=1.1, nave=3.0, oscuro=1.8, cinta=(7., 1.6), lufs=-20, sopla=-62., disco=True, balance={'bandurria': -1, 'violines': 0, 'acordeón': 0, 'guitarra': -5, 'bajo': -6, 'cuerdas': -13, 'pandereta': -19, 'parche': -14, 'punteo': -6}, curva=[(40, -14), (90, -3), (160, 0), (500, 1), (1200, 2), (2600, 1), (4200, -3), (7000, -12), (12000, -24)])


def _liga(L):                                                               # portamento en los saltos de más de una tercera
    o, a = [], None
    for x in L.replace('!', '').replace('?', '').split(): w, d = x.split(':'); o.append(('~' if a and w != '-' and a != '-' and abs(midi(w) - midi(a)) > 4 else '') + x); a = w
    return ' '.join(o)


# ---------------------------------------------------------------- el gran salto: una escalera que siempre sube y nunca llega
def salto():                                                                # tonos de Shepard: cada nota suena en todas las octavas y las de los extremos se desvanecen; al dar la vuelta, sigue subiendo
    p = Pieza(64., 56); GR = [('D', 'D F A C'), ('E', 'E G C D'), ('F', 'F A C G'), ('G', 'G B D A'), ('A', 'A C E G'), ('Bb', 'Bb D F C'), ('C', 'C E G D'), ('D', 'D F A C'), ('E', 'E G C D'), ('F', 'F A C G'), ('G', 'G Bb D F'), ('A', 'A D E G'), ('Bb', 'Bb D F C'), ('C', 'C E G D')]
    campana_ = lambda m, c, s: float(np.exp(-((m - c) / s) ** 2 / 2)); toda = lambda n: [midi(n + str(o)) for o in range(0, 8)]
    for k, (r, a) in enumerate(GR):
        b = 4 * k; u = (k % 7) / 7
        for m in toda(r):
            v = campana_(m, 36, 6.5)
            if v > .06 and m > 23: p.pon(p.t(b) - .3, subgrave(m, .8 * v, p.t(b + 4) - p.t(b) + .25, .5, .9, calor=.42), 1, pista='sub')
        for w in a.split():
            for m in toda(w):
                v = campana_(m, 57, 9.5) * (.62 if w == a.split()[3] else 1)
                if v > .08 and 38 <= m <= 84: cuerdas(p, b - .35, 4.75, nota(m), .34 * v, ((0, 0), (.3, .9), (.6, 1), (1, .1)), 1000, .8, .05, atq=1.3)
                v = campana_(m, 66, 7.5) * (.6 if w == a.split()[3] else 1)
                if v > .15: p.uno(b - .3, m, .32 * v, 4.7, 'coro' if m < 72 else 'uh', pista='coro', nave=1.1, din=((0, 0), (.35, .9), (.6, 1), (1, .1)), atq=1.4, rel=2.6, brillo=1300, hum=.05)
        A = [midi(a.split()[j] + str(o)) for j, o in ((0, 3), (2, 3), (1, 4), (3, 4))]; A = sorted(m if m > 48 else m + 12 for m in A)
        for i, j in enumerate((0, 2, 1, 3, 2, 1, 3, 2)): p.uno(b + i / 2, A[j], .34 - .02 * (i % 4), 1.4, 'sordo' if i % 2 else 'fieltro', pista='pasos', pan=-.35 + .7 * (i % 2), sala=.25, nave=.3, eco=.2, hum=.008)
    M = ['D4:1.5 E4:.5 F4:1 A4:1', 'G4:1.5 F4:.5 E4:1 C4:1', 'F4:1.5 G4:.5 A4:1 C5:1', 'B4:1.5 A4:.5 G4:1 D5:1', 'C5:1.5 B4:.5 A4:1 E5:1', 'D5:1.5 E5:.5 F5:1 D5:1', 'E5:1.5 D5:.5 C5:1 G5:1', 'F5:1.5 G5:.5 A5:2', 'G5:1.5 A5:.5 G5:1 E5:1', 'A5:1.5 G5:.5 C6:1 A5:1', 'Bb5:1.5 C6:.5 D6:1 Bb5:1', 'A5:1.5 G5:.5 D6:1 E6:1', 'D6:1.5 E6:.5 F6:2', 'E6:1.5 F6:.5 G6:2']
    b = 0
    for x in ' '.join(M).split():
        w, d = x.split(':'); d = float(d)
        for o in (-24, 0, 24):
            m = midi(w) + o; v = campana_(m, 74, 8.5)
            if v > .12: p.uno(b, m, .30 + .24 * v, d * 1.4, 'celesta', pista='estrellas', gan=v, pan=.22 * (-1) ** int(b), sala=.1, nave=.6, eco=.42, brillo=3600, hum=.01); m < 84 and p.uno(b, m, .24 + .18 * v, d * 1.2, 'fieltro', pista='estrellas', gan=v, pan=.1, sala=.2, nave=.4, eco=.15, hum=.01)
        b += d
    n = p.n; g = np.random.default_rng(31); tt = np.arange(n) / SR; F = np.fft.rfftfreq(n, 1 / SR); viento = np.zeros((2, n))
    for c in (0, 1):
        for f0, fase in ((380, 0), (620, 2.1), (980, 4.2)): z = np.fft.irfft(np.exp(-((F - f0) / (f0 * .16)) ** 2) * np.exp(1j * g.uniform(0, 2 * np.pi, F.size)), n); viento[c] += z / np.sqrt((z ** 2).mean()) * (.5 + .5 * np.sin(2 * np.pi * 3 * tt / p.dur + fase + .5 * c)) ** 2
    ambiente(p, viento * dB(-52))
    return p, dict(sala=1.8, nave=7., eco=.8571, vuelve=.48, ecos=7, oscuro=1.9, cinta=(4., .5), lufs=-22, balance={'estrellas': 0, 'pasos': -6, 'cuerdas': -4, 'coro': -8, 'sub': 0}, curva=[(30, -3), (70, 1), (150, 2), (300, 0), (520, -2), (900, 0), (1600, 1), (3200, 0), (7000, -3), (14000, -8)])
def nota(m): return 'C C# D Eb E F F# G Ab A Bb B'.split()[m % 12] + str(m // 12 - 1)


# ---------------------------------------------------------------- el elenco: un cuarteto de madrugada; cada científico pone su número encima
def escobilla(d, v, semilla, golpe=False):                                 # escobilla sobre el parche: barrida o golpeada
    g = np.random.default_rng(semilla); t = _t(d * SR); x = filtro(g.standard_normal(t.size), 'band', [900, 5200] if golpe else [1800, 6000]); return x * (np.exp(-t / .07) * np.minimum(1, t / .003) if golpe else np.sin(np.pi * np.minimum(t / d, 1)) ** 1.5) * v
def bombo(v=1.): t = _t(.34 * SR); return (np.sin(2 * np.pi * (52 * t + 60 * .026 * (1 - np.exp(-t / .026)))) * np.exp(-t / .10)) * np.minimum(1, t / .004) * np.minimum(1, (.34 - t) / .02) * v


def elenco():
    p = Pieza(48., 64, swing=.22); BA = 'D2:.9 -:.6 D2:.5 F2:.5 G2:.5 A2:1'; BB = 'G2:.9 -:.6 G2:.5 B2:.5 D3:.5 C3:.5 A2:.5'; BC = 'Bb1:.9 -:.6 Bb1:.5 C2:.9 -:.6 C#2:.5'; q = dict(sala=.25, nave=.16)
    for k in range(16):
        b = 4 * k; r = 'C' if k == 15 else 'AB'[k % 2]; p.canta(b, {'A': BA, 'B': BB, 'C': BC}[r], 'contrabajo', .56, .9, pista='bajo', sala=.12, hum=.006)
        for o in (1.5, 3.5): [p.uno(b + o, w, .30, .5, 'vertical', pista='piano', pan=-.25, hum=.008, **q) for w in ({'A': 'F3 A3 C4 E4', 'B': 'F3 A3 B3 D4', 'C': 'D3 F3 A3 D4' if o < 2 else 'E3 G3 B3 D4'}[r]).split()]
        cuerdas(p, b - .2, 4.3, {'A': 'D3 A3 C4 F4', 'B': 'G2 D3 F3 B3', 'C': 'Bb2 F3 D4'}[r], .2 if k < 12 else .3, brillo=1100, nave=.45)
        for i in range(4): p.pon(p.t(b + i), escobilla(.42, .05, 40 + 4 * k + i), 1, .2, sala=.3, pista='batería'); p.pon(p.t(b + i + .5), escobilla(.10, .030, 900 + 4 * k + i, True), 1, .25, sala=.3, pista='batería')
        for i in (1, 3): p.pon(p.t(b + i), escobilla(.26, .10, 300 + 4 * k + i, True), 1, .1, sala=.3, pista='batería')
        for o in (0, 1.5, 2.5): p.pon(p.t(b + o), bombo(.16 if o else .22), 1, sala=.1, pista='batería')
    A = 'D5:.5 -:.5 F5:.5 D5:.5 A5!:1 G5:1 F5:.5 G5:.5 F5:.5 D5:.5 B4:1 D5:1'; C = 'A5:1.5 G5:.5 F5:1 D5:1 B5!:1.5 A5:.5 G5:1 F5:1'; C2 = 'F5:1.5 E5:.5 D5:1 A4:1 G5:1.5 F5:.5 D5:1 B4:1'; G = 'D4:.5 E4:.5 F4:.5 F#4:.5 G4:.5 -:.5 A4:.5 -:.5 B4:.5 Bb4:.5 A4:.5 G4:.5 F4:.5 -:.5 D4:.5 -:.5'
    p.canta(0, A, 'vibrafono', .50, 1.4, pista='vibráfono', pan=.2, eco=.12, brillo=3400, **q); p.canta(8, 'D5:.5 -:.5 F5:.5 D5:.5 C6!:1 A5:1 G5:.5 A5:.5 G5:.5 F5:.5 D5:1 -:1', 'vibrafono', .50, 1.4, pista='vibráfono', pan=.2, eco=.12, brillo=3400, **q)
    p.canta(16, f'{C} {C}', 'cajita', .54, 1, pista='caja', pan=.1, nave=.4, eco=.14); p.canta(16, f'{C2} {C2}', 'flauta', .34, .96, pista='flauta', pan=-.2, nave=.35, sala=.2)
    p.canta(32, G, 'pizz', .52, .9, pista='pizz', pan=.1, eco=.1, **q); p.canta(40, 'D4:.5 E4:.5 F4:.5 F#4:.5 G4:.5 -:.5 C5:.5 -:.5 B4:.5 Bb4:.5 A4:.5 F4:.5 D4:.5 -:1.5', 'pizz', .52, .9, pista='pizz', pan=.1, eco=.1, **q); p.canta(32, 'A4:3 -:1 G4:3 -:1 A4:3 -:1 B4:3 -:1', 'clarinete', .24, 1, pista='clarinete', pan=-.25, brillo=1600, din=((0, .3), (.5, 1), (1, .3)), **q)
    p.canta(48, f'{T1} {T6}', 'fieltro', .52, 1.1, pista='melodía', pan=.05, nave=.3, sala=.2, eco=.1); p.canta(56, 'F5:1.5 E5:.5 D5:1 A4:1 C5:1 D5:1 E5:1.6 -:.4', 'fieltro', .50, 1.1, pista='melodía', pan=.05, nave=.3, sala=.2, eco=.1); p.canta(48, f'{T1} {T6} F5:1.5 E5:.5 D5:1 A4:1 C5:1 D5:1 E5:1.6 -:.4', 'consola', .5, .94, pista='consola', pan=-.2, nave=.45, sala=.25, eco=.2)
    return p, dict(sala=1.1, nave=3.2, eco=.5, vuelve=.34, oscuro=1.8, cinta=(6., 1.4), lufs=-21, sopla=-64., balance={'vibráfono': 0, 'caja': 0, 'melodía': 0, 'pizz': -1, 'flauta': -7, 'clarinete': -8, 'consola': -6, 'bajo': -4, 'piano': -9, 'cuerdas': -13, 'batería': -13}, curva=[(30, -6), (80, -1), (160, 0), (400, 0), (1200, 1), (2600, 1), (5000, -1), (9000, -5), (14000, -10)])


# ---------------------------------------------------------------- el duelo: una charrada en el Puente Romano, con gaita y tamboril, en el modo de mi de la música de Salamanca (aquí, sobre re)
def tamboril(v=1.): t = _t(.42 * SR); g = np.random.default_rng(int(v * 1e6) % 9973); return (np.sin(2 * np.pi * (148 * t + 40 * .02 * (1 - np.exp(-t / .02)))) * np.exp(-t / .09) + .5 * np.sin(2 * np.pi * 236 * t) * np.exp(-t / .05) + filtro(g.standard_normal(t.size), 'band', [700, 3600]) * (np.exp(-t / .012) * .5 + np.exp(-t / .07) * .16)) * np.minimum(1, t / .0015) * v * .5   # parche con bordón
def aro(v=1.): t = _t(.09 * SR); return (np.sin(2 * np.pi * 1130 * t) * np.exp(-t / .010) + .6 * np.sin(2 * np.pi * 1790 * t) * np.exp(-t / .006)) * np.minimum(1, t / .0006) * v * .5


def duelo():                                                                # compás de cuatro partido en 3 + 3 + 2, que es lo que la hace cojear
    p = Pieza(60., 128); A1 = 'A4!:1 Bb4:.5 A4:.5 G4:.5 A4:.5 F#4:1 G4:.75 A4?:.25 G4:.5 F#4:.5 Eb4:.5 F#4:.5 D4:1'; A2 = 'A4:.5 C5!:.5 Bb4:.5 A4:.5 G4:.5 Bb4:.5 A4:1 G4:.5 F#4:.5 Eb4:.5 F#4?:.25 Eb4?:.25 D4:1.7 -:.3'; A3 = 'A4:.5 Bb4:.5 C5:.5 D5!:.5 C5:.5 Bb4:.5 A4:1 Bb4:.5 A4:.5 G4:.5 F#4:.5 G4:.5 A4:.5 D4:.7 -:.3'
    B = 'G4:1.5 A4:.5 Bb4:1 D5!:1 C5:1.5 Bb4:.5 A4:1 F4:1 G4:1.5 F4:.5 Eb4:1 G4:1 F#4:1 A4:1 D5:1.7 -:.3'; q = dict(sala=.35, nave=.2, hum=.007)
    AC = {'D': ('D2', 'D3 A3 D4 F#4'), 'Cm': ('C2', 'C3 G3 C4 Eb4'), 'Gm': ('G1', 'D3 G3 Bb3 D4'), 'Eb': ('Eb2', 'Bb2 G3 Bb3 Eb4'), 'F': ('F2', 'C3 F3 A3 C4'), 'D5': ('D2', 'D3 A3 D4')}
    VA = 'D:4 Cm:2 D:2 D:2 Gm:2 Eb:2 D:2'; VB = 'Gm:4 F:4 Eb:4 D:4'; PR = f'D5:16 {VA} {VA} {VB} {VA} {VA} {VB} {VA.replace("D:4", "D5:4")}'; fuerte = lambda b: .55 if b < 16 else .75 if b < 48 else .6 if b < 64 else 1. if b < 112 else .5
    b = 0
    for x in PR.split():
        c, d = x.split(':'); d = int(d); bajo, hi = AC[c]; H = hi.split(); f = fuerte(b)
        for i in range(d // 2):                                             # el bajo camina a golpes; la guitarra rasga en los tiempos cojos
            t = b + 2 * i; p.uno(t, bajo, .60 * f + .12, 1.3, 'contrabajo', pista='bajo', sala=.15, hum=.006); p.uno(t + 1.5, midi(bajo) + (12 if midi(bajo) < 34 else 7), .42 * f + .1, .45, 'contrabajo', pista='bajo', sala=.15, hum=.006)
            if 16 <= t < 112: [p.uno(t + o + .014 * m, w, v * f, l, 'guitarra', pista='guitarra', pan=-.25, hum=.004, sala=.3, nave=.08) for o, v, l in ((0, .46, .9), (1.5, .52, .4)) for m, w in enumerate(H)]
        for i in range(d * 2):                                              # el hormigueo de las cuerdas pellizcadas, nota pedal arriba y abajo
            t = b + i / 2; w = H[(0, 2, 1, 2, 0, 2, 1, 3)[i % 8] % len(H)]; (t < 48 or 64 <= t) and p.uno(t, w, (.40 if i % 3 == 0 else .26) * (.6 + .4 * f), .3, 'pizz', pista='pizz', pan=.25, hum=.005, sala=.3, nave=.12)
        cuerdas(p, b - .15, d + .25, ' '.join(H[-3:]) if b >= 64 and b < 112 else ' '.join(H[:2]), (.20 if b < 48 else .34 if b < 64 else .38 if b < 112 else .2), din=((0, .5), (.3, .8), (1, 1)) if b < 16 else ((0, .8), (.3, 1), (1, .7)), brillo=1300 if b < 48 else 2100, nave=.4, atq=.35)
        r = midi(bajo); r = r + 12 if r < 28 else r; p.pon(p.t(b), subgrave(r, .55 * f + .15, p.t(b + d) - p.t(b) - .06, .03, .25, calor=.5), 1, pista='sub'); b += d
    assert b == 128, b
    for k in range(32):                                                     # el tamboril: 3 + 3 + 2, con el palo en el aro por dentro y un redoble cada cuatro compases
        t = 4 * k; f = fuerte(t); e = .001 * k
        for o, v in ((0, 1.), (1.5, .7), (3, .85)): p.pon(p.t(t + o), tamboril(v * f + e), 1, -.1, sala=.3, nave=.1, pista='tamboril')
        for o in (.5, 1, 2, 2.5, 3.5): p.pon(p.t(t + o) + .004, aro((.5 if o in (1, 2.5) else .32) * f + e), 1, .2, sala=.3, pista='aro')
        if k % 4 == 3: [p.pon(p.t(t + 3.5 + i / 8), tamboril((.35 + .12 * i) * f + e), 1, -.1, sala=.3, nave=.1, pista='tamboril') for i in range(4)]
        if 64 <= t < 112: p.pon(p.t(t), bombo(.9), 1, sala=.2, nave=.1, pista='bombo'); p.pon(p.t(t + 1.5), bombo(.55), 1, sala=.2, pista='bombo'); [p.pon(p.t(t + 2 + i / 6), aro(.4 + .02 * i), 1, .35, sala=.35, pista='aro') for i in range(3)]
    gaita = dict(pista='gaita', pan=.08, sala=.3, nave=.3, eco=.06, hum=.009); viol = lambda b, L, v, tr=0: (p.desliza(b, L, 'violines', v, .05, .12, 5.6, tr, pista='violines', pan=-.12, brillo=4600, sala=.3, nave=.25, cola=.5), p.desliza(b, L, 'violas', v * .7, .05, .10, 5.2, tr - 12, pista='violines', pan=.18, brillo=2600, sala=.3, nave=.25, cola=.5))
    p.canta(8, 'D4:1.5 A3:1.5 D4:1 Eb4:.5 D4:1 C4:.5 D4:2', 'laud', .5, 1.6, pista='laud', pan=-.3, eco=.1, **q)                                   # se miden
    p.canta(16, f'{A1} {A2} {A1} {A3}', 'flauta', .62, .90, tr=12, **gaita); p.canta(32, f'{A1} {A3}', 'laud', .46, 1.4, pista='laud', pan=-.3, **q)
    p.desliza(48, B.replace('!', ''), 'chelos', .46, .10, .16, 5.2, -12, pista='chelo', pan=.2, sala=.25, nave=.35, brillo=2400, cola=.9); p.canta(48, 'D5:4 C5:4 Bb4:4 A4:2 F#4:1.7 -:.3', 'uh', .34, 1, pista='coro', nave=.7, sala=.1)
    viol(64, f'{A1} {A2} {A1} {A3}'.replace('!', '').replace('?', ''), .52); p.canta(64, f'{A1} {A2} {A1} {A3}', 'flauta', .58, .90, tr=12, **gaita)
    viol(96, B.replace('!', ''), .60, 12); p.canta(96, B, 'flauta', .5, .95, tr=12, **gaita); p.canta(96, 'G3:4 F3:4 Eb3:4 D3:3.7 -:.3', 'trompa', .6, 1, pista='trompa', nave=.4, sala=.2, pan=.25); p.canta(96, 'D4+G4:4 C4+F4:4 Bb3+Eb4:4 A3+D4:3.7 -:.3', 'coro', .42, 1, pista='coro', nave=.8, brillo=1700)
    p.canta(112, f'{A1} {A2}', 'fieltro', .46, 1.1, pista='melodía', pan=.05, nave=.35, sala=.2, eco=.1); p.canta(120, A2, 'flauta', .40, .92, tr=12, **gaita)
    ambiente(p, rio(p.n, -47, 9))
    return p, dict(sala=1.2, nave=3.4, eco=.703, vuelve=.32, oscuro=2.0, cinta=(4., 1.0), lufs=-20, sopla=-68., balance={'gaita': 1, 'violines': 1, 'chelo': 1, 'melodía': 3, 'laud': 1, 'guitarra': -4, 'pizz': -3, 'bajo': -4, 'cuerdas': -12, 'coro': -14, 'trompa': -9, 'tamboril': -8, 'aro': -15, 'bombo': -13, 'sub': -6}, curva=[(30, -7), (70, -1), (150, 0), (320, 0), (600, 1), (1500, 3), (3000, 4), (5200, 2), (9000, -3), (14000, -9)])


# ---------------------------------------------------------------- la biblioteca: unas diferencias sobre la folía, el bajo que tocaba media España cuando llegaron los «libros redondos»
def hojas(n, nivel, semilla=6):                                             # alguien pasa una página, de cuando en cuando
    g = np.random.default_rng(semilla); y = np.zeros((2, n))
    for t0 in (7.4, 21.9, 38.6, 55.3):
        d = g.uniform(.5, .75); t = _t(d * SR); u = t / d; x = filtro(g.standard_normal(t.size), 'band', [900, 5200]) * (np.sin(np.pi * u) ** 2 * (.5 + .5 * np.sin(2 * np.pi * (9 + 8 * u) * t) ** 2)); q = g.uniform(.3, .7); i = (np.arange(t.size) + int(t0 * SR)) % n; y[0, i] += x * q; y[1, i] += x * (1 - q)
    return y * dB(nivel)


def biblioteca():                                                           # tres por cuatro, a zarabanda: el peso cae en el segundo tiempo. Dos vueltas de dieciséis compases
    p = Pieza(64., 96); q = dict(sala=.25, nave=.28, hum=.007)
    AC = {'Dm': ('D2', 'D3 A3 D4 F4'), 'A': ('A1', 'C#3 E3 A3 E4'), 'C': ('C2', 'C3 G3 C4 E4'), 'F': ('F2', 'C3 F3 A3 C4'), 'Bb': ('Bb1', 'D3 F3 Bb3 D4'), 'Gm': ('G1', 'D3 G3 Bb3 D4')}
    VU = ['Dm A Dm C F C Dm A'.split(), 'Dm A Dm C F C Dm/A Dm'.split(), 'Dm A Dm C F C Gm A'.split(), 'Dm A Bb C F C Dm/A Dm'.split()]; AN = [0, 0, 0]
    for k in range(32):
        b = 3 * k; v, c = divmod(k, 8); L = VU[v][c].split('/'); f = (.72, .86, .8, 1.)[v]
        for j, x in enumerate(L):
            bajo, hi = AC[x]; H = hi.split(); t = b + (1.5 if j else 0); d = 1.5 if len(L) > 1 else 3; r = midi(bajo)
            p.uno(t, r + 12 if r < 35 else r, .46 * f, d * .8, 'clave', pista='clave', pan=-.15, **q); p.pon(p.t(t) + .01, subgrave(r + 12 if r < 31 else r, .5 * f, p.t(t + d) - p.t(t) - .1, .05, .5, calor=.5), 1, pista='sub')
            if v < 2: [p.uno(t + (1 if d > 2 else .75) + .045 * m, w, (.42 - .03 * m) * f, d * .5, 'clave', pista='clave', pan=-.15, **q) for m, w in enumerate(H)]; c % 2 == 0 and d > 2 and p.uno(t + 2.5, H[2], .26 * f, .5, 'clave', pista='clave', pan=-.15, **q)
            else: [p.uno(t + .5 * m, H[(0, 2, 3, 1, 2, 3)[(m + (3 if j else 0)) % 6]], (.34 if m == 2 else .24) * f, .9, 'clave', pista='clave', pan=-.15, **q) for m in range(1, int(d * 2))]
            cuerdas(p, t - .2, d + .5, ' '.join(H[:3]), (.18, .22, .2, .3)[v], ((0, .2), (.4, 1), (.8, .8), (1, .4)), 1300 if v < 3 else 1900, .55, gan=1, atq=.6)
            if v in (1, 3): [p.uno(t + o, w, a * f, .5, 'pizz', pista='pizz', pan=.3, sala=.3, nave=.2, hum=.006) for o, w, a in (((0, r + 12, .46), (1, H[1], .34), (2, H[2], .30)) if d > 2 else ((0, r + 12, .44), (.75, H[2], .30)))]
    F = 'D4:1 D4:1.5 E4:.5 C#4:1 C#4:2 D4:1 D4:1.5 E4:.5 E4:1 E4:2 F4:1 F4:1.5 G4:.5 E4:1 E4:1.5 F4:.5 D4:1 E4:.5 D4:.5 C#4:1 C#4:1 A3:2'      # la folía, como la cantaría un chelo
    G = 'D4:1 D4:1.5 E4:.5 C#4:1 C#4:1.5 D4:.5 D4:.5 E4:.5 F4:1.5 E4:.5 E4:1 C4:2 F4:1 F4:.5 G4:.5 A4:1 G4:1 E4:1.5 F4:.5 D4:1 E4:.5 F4:.5 E4:.5 C#4:.5 D4:3'
    p.desliza(0, F, 'chelos', .44, .10, .14, 5.0, pista='chelo', pan=.15, nave=.5, sala=.2, brillo=2100, cola=1.2); p.desliza(24, G, 'chelos', .44, .10, .14, 5.0, pista='chelo', pan=.15, nave=.5, sala=.2, brillo=2100, cola=1.2)
    p.canta(24, 'A4:3 A4:3 A4:2 G4:1 G4:3 C5:3 C5:2 B4:1 A4:1.5 G4:1.5 F4:2.6 -:.4', 'flauta', .34, .97, tr=12, pista='flauta', pan=-.25, nave=.5, sala=.2, eco=.08, rel=.3)
    D1 = 'D5:.5 F5:.5 A5!:.5 F5:.5 E5:.5 D5:.5 C#5:.5 E5:.5 A5:.5 E5:.5 D5:.5 C#5:.5 D5:.5 A4:.5 D5:.5 E5:.5 F5!:.5 D5:.5 E5:.5 G5:.5 C6!:.5 G5:.5 F5:.5 E5:.5 F5:.5 A5:.5 C6:.5 A5:.5 G5:.5 F5:.5 E5:.5 G5:.5 E5:.5 D5:.5 C5:.5 E5:.5 D5:.5 G5:.5 Bb5!:.5 A5:.5 G5:.5 F5:.5 E5:1 C#5:1 A4:1'                # primera diferencia: la caja de música, a corcheas
    p.canta(48, D1, 'cajita', .56, 1, pista='caja', pan=.1, nave=.45, sala=.2, eco=.12); p.canta(48, 'D4:3 E4:3 F4:3 G4:3 A4:3 G4:3 G4:3 E4:2.6 -:.4', 'clarinete', .26, 1, pista='clarinete', pan=-.3, brillo=1500, din=((0, .3), (.5, 1), (1, .3)), nave=.4, sala=.2)
    p.desliza(72, 'D5:1 D5:1.5 E5:.5 C#5:1 C#5:1.5 E5:.5 F5:1 F5:1.5 D5:.5 E5:1 G5:2 A5:1 A5:1.5 Bb5:.5 G5:1 G5:1.5 F5:.5 D5:1 E5:.5 F5:.5 E5:.5 C#5:.5 D5:2.7 -:.3', 'violines', .42, .06, .12, 5.4, pista='violines', pan=-.12, brillo=3600, sala=.25, nave=.4, cola=.9)                              # segunda: todos, y el tema arriba
    p.canta(72, 'F5:.5 E5:.5 D5:.5 A4:.5 D5:.5 F5:.5 E5:.5 C#5:.5 A4:.5 C#5:.5 E5:.5 A5!:.5 F5:.5 D5:.5 Bb4:.5 D5:.5 F5:.5 D5:.5 G5:.5 E5:.5 C5:.5 E5:.5 G5:.5 E5:.5 A5:.5 F5:.5 C5:.5 F5:.5 A5:.5 F5:.5 G5:.5 E5:.5 C5:.5 E5:.5 G5:.5 F5:.5 D5:.5 F5:.5 A5:.5 E5:.5 C#5:.5 E5:.5 D5:1 A5:1 D6:1', 'cajita', .44, 1, pista='caja', pan=.1, nave=.45, sala=.2, eco=.12)
    p.canta(72, 'D4:3 A3:3 Bb3:3 C4:3 C4:3 C4:3 D4:1.5 C#4:1.5 D4:2.6 -:.4', 'uh', .30, 1, pista='coro', nave=.8, din=((0, .2), (.5, 1), (1, .5)), atq=.6, rel=1.4)
    ambiente(p, hojas(p.n, -31))
    return p, dict(sala=1.2, nave=3.8, eco=1.0, vuelve=.30, oscuro=2.2, cinta=(4., .8), lufs=-22, sopla=-70., balance={'chelo': 1, 'flauta': -4, 'caja': 0, 'violines': 0, 'clarinete': -9, 'clave': -1, 'pizz': -6, 'cuerdas': -15, 'coro': -15, 'sub': -7}, curva=[(30, -6), (80, 0), (170, 1), (400, 0), (1200, 1), (2600, 1), (4500, -1), (8000, -5), (14000, -11)])


PIEZAS = dict(biblioteca=biblioteca, portada=portada, baraja=baraja, examen=examen, ruleta=ruleta, salto=salto, elenco=elenco, duelo=duelo)


def cuece(k, crudo=False):                                                 # partitura → audio en bucle
    p, q = PIEZAS[k](); q = dict(q); disco = q.pop('disco', False); lufs = q.pop('lufs'); y = p.mezcla(**q, crudo=True)
    if disco: M = y.mean(0); y = M + (y - M) * .22; y = y * dB(-16 - sonoridad(y)); y = np.tanh(y * 1.9) / 1.9                      # disco viejo: casi una sola pista, y algo saturado
    return p, (y if crudo else nivela(y, lufs))


if __name__ == '__main__':
    import sys, time
    for k in sys.argv[2:] or PIEZAS: t = time.time(); p, y = cuece(k); guarda(y, f'{sys.argv[1]}/{k}.wav'); print(k, f'{p.dur} s, {len(p.notas)} notas, {sonoridad(y):.1f} LUFS, en {time.time() - t:.0f} s')
