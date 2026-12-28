# La música de los clips: un tema propio para «Eppur si croa», arreglado según lo que va pasando en cada uno.
#   python3 musica.py <carpeta de salida> [clip …]
# Los instantes salen de sucesos/*.json, que escribe el grabador. En el examen suena el «Gaudeamus igitur» (tradicional, sin autor vivo),
# con las notas de Erk y Böhme que trae la colección de Essen.
import sys, json, os
from sonido import *; from sonido import _t

AQ = os.path.dirname(os.path.abspath(__file__)); FUNDE = .5                # segundos que se pisan dos tomas al fundirse
def sucesos(t): d = json.load(open(f'{AQ}/sucesos/{t}.json')); return d['n'] / 60, d['REG']
def toques(R): return [r[0] for r in R if r[1] == 'toca']
def marca(R, k): return next(r[0] for r in R if r[1] == k)

# acorde: colchón, arpegio en ocho corcheas y bajo
AC = {'Dm': ('D3+A3+C4+F4', 'D3 A3 D4 F4 A4 F4 D4 A3', 'D2'), 'G/B': ('B2+G3+D4', 'B2 G3 D4 G4 B4 G4 D4 G3', 'B1'), 'Bb': ('Bb2+F3+A3+D4', 'Bb2 F3 D4 F4 A4 F4 D4 F3', 'Bb1'), 'C': ('C3+G3+D4+E4', 'C3 G3 D4 E4 G4 E4 D4 G3', 'C2'),
      'D': ('D3+A3+E4+F#4', 'D3 A3 E4 F#4 A4 F#4 E4 A3', 'D2'), 'A7': ('A2+G3+C#4+E4', 'A2 E3 G3 C#4 E4 C#4 G3 E3', 'A1'), 'F': ('F2+C4+F4+A3', 'F2 C3 A3 C4 F4 C4 A3 C3', 'F1'), 'C/E': ('E3+G3+C4', 'E3 G3 C4 E4 G4 E4 C4 G3', 'E2'),
      'G': ('G2+D4+B3', 'G2 D3 B3 D4 G4 D4 B3 D3', 'G1'), 'Gm': ('G2+D4+Bb3+F4', 'G2 D3 Bb3 D4 F4 D4 Bb3 D3', 'G1'), 'Am': ('A2+G3+C4+E4', 'A2 E3 C4 E4 G4 E4 C4 E3', 'A1'), 'Asus': ('A2+G3+D4+E4', 'A2 E3 G3 D4 E4 D4 G3 E3', 'A1'),
      'Eb': ('Eb3+Bb3+D4+G4', 'Eb3 Bb3 D4 G4 Bb4 G4 D4 Bb3', 'Eb2'), 'Em': ('E3+B3+D4+G4', 'E3 B3 D4 G4 B4 G4 D4 B3', 'E2'), 'Bm': ('B2+F#3+A3+D4', 'B2 F#3 D4 F#4 A4 F#4 D4 F#3', 'B1'), 'F#m': ('F#2+C#4+E4+A3', 'F#2 C#3 A3 C#4 F#4 C#4 A3 C#3', 'F#1')}
# el tema: ocho compases en re dórico (el si natural le da el aire antiguo)
T1 = 'D5:1.5 E5:.5 F5:1 A5:1'; T2 = 'G5:1.5 F5:.5 E5:1 D5:1'; T3 = 'F5:1.5 E5:.5 D5:1 A4:1'; T4 = 'C5:1 D5:1 E5:2'; T6 = 'B5:1.5 A5:.5 G5:1 D5:1'; T7 = 'F5:1 E5:.5 D5:.5 E5:1 C5:1'


def acomp(p, b, prog, laud=.66, fondo=.42, bajo_=.40, pan=-.28, brillo=1200, dib=None, tr=0, sala=.16):   # acompaña una progresión «Dm:4 G/B:4 …»: colchón, laúd en corcheas y bajo largo (o con el dibujo «pulso:duración:semitonos»)
    for x in prog.split():
        s, d = x.rsplit(':', 1); d = float(d); C, A, B = AC[s]; fin = p.t(b + d)
        if fondo: p.fondo(b, C + f':{d}', fondo, brillo, tr=tr)
        if laud:
            for i, w in enumerate((A.split() * 4)[:int(d * 2)]): t = p.t(b + i / 2); p.uno(t + p.r.normal(0, .004), midi(w) + tr, max(.2, min(.95, fin - t + .06)), lambda s, d: cuerda(s, d, 1.5, .52), laud * (1.1 if i % 4 == 0 else .82) * p.r.uniform(.9, 1.08), pan + .1 * (i % 2), sala=sala, noche=.08, pista='laúd')
        if bajo_:
            for q in (dib or f'0:{d}:0').split():
                o, l, st = q.split(':'); o, l, st = float(o), float(l), int(st); st = 8 if st == 7 and '/' in s else st
                while o < d: t = p.t(b + o); p.uno(t, midi(B) + st + tr, p.t(b + min(o + l * .92, d)) - t, bajo, bajo_, pista='bajo'); o += 4 if dib else 1e9
        b += d
    return b


def chispazo(d=1.5, final=1.):                                            # la chispa que crece: chasquidos cada vez más seguidos
    n = int(d * SR); r = np.random.default_rng(4); y = np.zeros(n); t = 0.
    while t < d - .03:
        u = t / d; m = int(r.uniform(.0015, .006) * SR); i = int(t * SR); y[i:i + m] += r.standard_normal(m) * np.exp(-np.arange(m) / m * 4) * r.uniform(.25, 1) * (.3 + .7 * u); t += r.exponential(.055 * (1 - .82 * u) + .006)
    return filtro(filtro(y, 'high', 1500), 'low', 9000) * final


def trueno(d=2.6):
    n = int(d * SR); t = np.arange(n) / SR; r = np.random.default_rng(9); x = r.standard_normal(n); m = 1 + .7 * filtro(r.standard_normal(n), 'low', 5) * 40; y = filtro(x, 'low', 170, 3) * 3.2 * np.exp(-t / .75) * np.clip(m, .2, 2); y += filtro(x, 'band', [200, 1400]) * np.exp(-t / .16) * .9 + filtro(x, 'high', 2500) * np.exp(-t / .035) * .8; return np.tanh(y) * np.minimum(1, t / .0015) * np.minimum(1, (d - t) / .4) * .8


def grillos(p, t0, t1, v=.022):
    for pan, s in ((-.75, 1), (.7, 2), (.15, 3)): x = grillo(np.random.default_rng(s), t1 - t0); n = x.size; k = np.arange(n) / SR; p.pon(t0, x * np.minimum(1, k / .5) * np.minimum(1, (t1 - t0 - k) / .8), v * (1 if abs(pan) > .5 else .6), pan, noche=.4, pista='grillos')


def destello(p, t, notas='A5 D6 E6 F#6 A6 D7', v=.10, paso=.045, pan=.3):  # una estrella fugaz
    for i, s in enumerate(notas.split()): p.pon(t + i * paso, cajita(s, v=.5), v * (1 - i * .08), pan - .12 * i, noche=.6, eco=.2, pista='brillos')


def golpes(p, b, compases, bombo_='x...x...', caja_='..x...x.', charles='x.x.x.x.', maraca_='.x.x.x.x', v=1., pulsos=4):
    for dib, f, g, pan in ((bombo_, bombo, .62, 0), (caja_, escobilla, .5, .06), (charles, plato, .13, .32), (maraca_, maraca, .20, -.36)):
        if dib: p.ritmo(b, compases, pulsos, dib, f, g * v, pan, sala=.05 if f is bombo else .14)


# ---------------------------------------------------------------- los clips
def portada(T=None, estrellas=(9.72, 11.45)):                              # de noche junto al Tormes: grillos, laúd y flauta
    T = T or sucesos('portada')[0]; p = Pieza(T, [(2, 1.0), (22, 1.0 + 20 * 2 / 3)], swing=.10); grillos(p, 0, T + .5)
    p.pon(1.03, croac('A3'), .50, -.35, sala=.3, noche=.12, pista='rana'); p.pon(1.95, croac('G3'), .36, -.35, sala=.3, noche=.12, pista='rana')
    acomp(p, 0, 'Dm:4', .62, .34, 0); acomp(p, 4, 'Dm:4 G/B:4 Bb:2 C:2 D:4', .84, .42, .36); p.fondo(20, 'D3+A3+E4+F#4:2', .34)
    L = f'{T1} {T2} {T7} D5:3.6'; p.canta(3.5, 'A4:.5', flauta, .30, .08, noche=.32, eco=.10); p.canta(4, L, flauta, .34, .08, .97, noche=.32, eco=.10); p.canta(4, L, cajita, .11, .25, tr=12, noche=.5, pista='caja')
    p.canta(17, 'A5:.5 D6:.5 E6:1 F#6:2 A5:1', cajita, .15, .3, noche=.6, eco=.25, pista='caja'); golpes(p, 4, 3, 'x...x.o.', '..x...x.', '', '.x.x.x.x', .55); p.pon(p.t(16), bombo(), .3)
    for s in estrellas: destello(p, s)
    return p.mezcla(eco=.5, sale=1.6, lufs=-16)


def baraja():                                                              # misterio, respuesta, tormenta y acierto
    T, R = sucesos('baraja'); a, b, c, f = toques(R)[:4]; R1, R2 = 17.90, 23.95; p = Pieza(T, [(-6, a), (0, b), (12, c), (27, R1), (39, R2), (44, f), (47.5, f + 1.85)]); grillos(p, 0, b, .007)
    p.fondo(p.b[0] - 2.2, 'D3+A3+E4:2.2', .4); p.pon(a - .02, soplo(.16, 900, 5000, .8), .10, sala=.2, pista='efectos'); p.pon(b - .02, soplo(.16, 900, 6000, .8), .10, sala=.2, pista='efectos')
    pz = lambda s, d: cuerda(s, .2, .45, .42)
    p.canta(-6, 'D3!:2 A2:2 D3:1 A2:1', pz, .85, -.1, sala=.3, pista='bajo'); p.canta(-6, '- A3:.5 Bb3:.5 A3:1 G#3:1 A3:.5 -:.5 -:.5 E4:.5', pz, .6, .2, sala=.35, eco=.15); p.ritmo(-6, 3, 2, '..x...o.', lambda: madera(740), .16, .4, sala=.3); p.canta(-.5, 'A4:.125 D5:.125 E5:.125 A5:.125', cajita, .16, .2, noche=.4, pista='caja')
    # para todos
    dib = '0:1.5:0 1.5:.5:0 2:1:7 3:1:12'; acomp(p, 0, 'Dm:4 G/B:4 Bb:2 A7:2', .74, .40, .38, dib=dib); p.canta(0, f'{T1} {T2} F5:1 E5:.5 D5:.5 E5:1 C#5:1', voz, .62, .05, .95, noche=.2, eco=.22); golpes(p, 0, 3, 'x..xx...', '..x...x.', 'x.x.x.x.', '.x.x.x.x', .8)
    # para especialistas: el mismo motivo, imitado a distancia de compás
    acomp(p, 12, 'Dm:4 F:4 Gm:4', .70, .38, .38, dib=dib); p.canta(12, 'D5:1.5 E5:.5 F5:1 A5:1 C6:1.5 Bb5:.5 A5:1 F5:1 Bb5:1.5 A5:.5 G5:1 D5:1', voz, .5, .05, .95, noche=.2, eco=.2); p.canta(14, 'D4:1.5 E4:.5 F4:1 A4:1 C5:1 A4:.5 G4:.5 F4:1 Bb4:1.5 A4:.5', lambda s, d: cuerda(s, d, 1.4, .6), .5, -.35, sala=.25, pista='laúd'); golpes(p, 12, 3, 'x..xx...', '..x...x.', 'x.x.x.x.', '.x.x.x.x', .8)
    # la chispa crece y salta
    for q, d, k in ((24, 3, R1), (35.7, 3.3, R2)):
        t0 = p.t(q); p.pon(t0, chispazo(k - t0), .5, .1, sala=.25, pista='efectos'); p.pon(t0, soplo(k - t0, 260, 4200, 2.6), .20, sala=.2, noche=.1, pista='efectos'); m = int(d * 4)
        for i in range(m): p.pon(p.t(q + i * d / m), cuerda(['A2', 'E3', 'G3', 'C#4'][i % 4], .16, .4, .5), .34 + .40 * i / m, -.2 + .4 * (i % 2), sala=.2, pista='laúd'); p.pon(p.t(q + i * d / m), pizca(['A4', 'C#5', 'E5', 'G5'][i % 4], .09), .10 + .22 * i / m, .3, eco=.2, pista='arpegio')
    p.fondo(24, 'A2+E3+G3+C#4:3', .55, 1500); p.pon(p.t(24), bajo('A1', p.t(27) - p.t(24) - .05), .4, pista='bajo')
    for k, v in ((R1, 1.), (R2, 1.1)): p.pon(k, trueno(), .62 * v, sala=.25, noche=.15, pista='efectos'); p.pon(k, choque(1.6), .55 * v, sala=.2, pista='percusión'); p.pon(k, bombo(), .9, pista='percusión')
    p.fondo(27, 'D2+A2+D3+F3+A3:4', .85, 1400); p.pon(R1, bajo('D2', 1.7), .55, pista='bajo'); p.canta(27, 'D5+A5!:2.5', voz, .42, 0, noche=.4, eco=.3)
    # baja la tensión: casi nada
    p.fondo(31, 'Bb2+F3+A3+D4:4', .42, 700); p.canta(31, 'D5:1 A4:1 F4:1 A4:1', cajita, .15, .2, noche=.6, eco=.3, pista='caja'); p.ritmo(31, 1, 4, 'x.......', lambda: madera(520), .14, -.4, noche=.4); p.fondo(35, 'A2+G3+D4:2 A2+G3+C#4:2', .5, 1300)
    # rayo, y respuesta acertada en re mayor
    p.fondo(39, 'D3+A3+D4+F#4:4 Bb2+F3+A3+D4:1 D3+A3+E4+F#4:3', .8, 1500); acomp(p, 39, 'D:4', .78, 0, .42, dib=dib); p.canta(39, 'D5+F#5!:1.5 E5:.5 F#5:1 A5:1 G5:.9', voz, .56, 0, .95, noche=.25, eco=.25); golpes(p, 39, 1, 'x..xx...', '..x...x.', 'x.x.x.x.', '.x.x.x.x', .8)
    p.canta(44, 'A5:.25 D6:.25 F#6:.25 A6:1.6', cajita, .34, .15, noche=.4, eco=.2, pista='caja'); p.canta(44, 'F#4:.25 A4:.25 D5:.25 F#5+A5:1.7', voz, .42, -.05, noche=.35, eco=.2); p.pon(p.t(44.75), bajo('D2', .9), .5, pista='bajo'); p.pon(p.t(44.75), bombo(), .6, pista='percusión'); p.pon(p.t(44.75), choque(.8), .2, pista='percusión')
    return p.mezcla(eco=.38, sale=.9)


def examen():                                                              # el Gaudeamus, a púa y con el reloj corriendo
    A, RA = sucesos('examen1'); B, RB = sucesos('examen2'); D = A - FUNDE; T = D + B; q = toques(RA); z = [D + t for t in toques(RB)]; n = 12; p = Pieza(T, [(0, q[0]), (n, q[2]), (2 * n, q[2] + (q[2] - q[0])), (3 * n, z[1] + .72), (3 * n + 8, z[1] + .72 + 8 * .54)])
    G1 = 'C5:.75 G4:.25 G4:1 C5:1 A4:.75 A4:.25 A4:2 B4:.5 C5:.5 D5:1 B4:1 C5:.5 E5:.5 C5:1 -:1'; G2 = 'B4:.75 C5:.25 D5:1 D5:1 E5:.5 C5:.5 D5:1 D5:1 B4:.75 C5:.25 D5:1 D5:1 E5:.5 C5:.5 D5:1 D5:1'; G3 = 'C5:.75 B4:.25 A4:1 F5:.5 D5:.5 C5:1 B4:1 C5:1'
    lau = lambda s, d: cuerda(s, max(d, .5), 1.3, .62); pz = lambda s, d: cuerda(s, .2, .5, .45)
    for k in range(int((T + 2) / .54)):                                     # el reloj
        t = p.t(k - 6)
        if -.01 <= t < z[1]: p.pon(max(t, 0), madera(1180 if k % 2 else 900), .20 if t < q[0] else .11, .45, sala=.35, pista='reloj')
    def vals(b, L, v=.5, alto=True):                                       # bajo en el uno, acorde en el dos y el tres
        for x in L.split():
            s, d = x.split(':'); lo, hi = {'C': ('C3', 'E4+G4'), 'G': ('G2', 'D4+F4'), 'F': ('F2', 'C4+A4'), 'Am': ('A2', 'C4+E4'), 'Dm': ('D3', 'F4+A4'), 'Em': ('E3', 'G4+B3'), 'C/G': ('G2', 'E4+C5'), 'G/B': ('B2', 'D4+G4')}[s]
            for i in range(int(d)):
                if i % 3 == 0: p.canta(b + i, f'{lo}:1', lambda s, d: cuerda(s, .6, 1., .4), v * 1.25, -.05, sala=.2, pista='bajo'); p.canta(b + i, f'{lo}:.8', lambda s, d: bajo(s - 12, d), v * .55, pista='bajo')
                elif alto: p.canta(b + i, f'{hi}:.5', pz, v * .95, -.3 if i % 3 == 1 else -.22, sala=.25, pista='laúd')
            b += float(d)
    p.canta(-6, 'G3:1 D4+F4:.5 -:.5 D4+F4:.5 -:.5 G3:1 A3:1 B3:1', pz, .95, 0, sala=.3, pista='bajo'); p.canta(-6, 'G2:.9 -:2.1 G2:.9 A2:.9 B2:.9', lambda s, d: bajo(s, d), .22, pista='bajo'); vals(0, 'C:3 F:3 G:3 C:3 G:3 C:1 G:2 G/B:3 Am:1 G:2'); p.canta(0, G1, lau, .95, .12, sala=.25, noche=.08); p.canta(0, G1, cajita, .085, .3, tr=12, noche=.35, pista='caja')
    p.canta(12, G2, lau, .95, .12, sala=.25, noche=.08); p.canta(12, G2, flauta, .15, -.1, .95, noche=.25, pista='flauta'); p.ritmo(12, 4, 3, 'x..o..', pandereta, .16, .3, sala=.2)
    vals(24, 'F:2 Dm:1 C/G:1 G:1 C:1 F:2 Dm:1 C/G:1 G:1 C:1'); p.canta(24, G3 + ' ' + G3, lau, .98, .12, sala=.25, noche=.08); p.canta(24, G3 + ' ' + G3, flauta, .17, -.1, .95, noche=.25, pista='flauta'); p.canta(30, 'E5:.75 D5:.25 C5:1 A5:.5 F5:.5 E5:1 D5:1 E5:1', cajita, .12, .3, tr=0, noche=.35, pista='caja'); p.ritmo(24, 4, 3, 'x.oxox', pandereta, .20, .3, sala=.2); p.ritmo(24, 4, 3, 'x.....', tamboril, .34, -.1, sala=.2)
    for t in (q[1], q[4], z[0]): bien(p, t)
    p.pon(q[3] + .06, croac('G3'), .62, 0, sala=.3, noche=.15, pista='rana'); [p.pon(q[3] + .5 + i * .055, cajita(s, v=.5), .13, .5 - i * .14, noche=.6, eco=.2, pista='aciertos') for i, s in enumerate('D5 G5 B5 D6 G6 B6'.split())]
    # la nota: vítor
    b = 36; p.fondo(b, 'C3+G3+C4+E4:3 F3+A3+C4+F4:1.5 G2+G3+B3+D4:1.5 C3+G3+C4+E4:3', .7, 1700, sube=.08); p.canta(b, 'C5+E5!:.75 G4+C5:.25 G4+C5:1 C5+E5:1 A4+F5:1.5 B4+G5:.75 B4+G5:.25 C5+E5+C6!:2.6', voz, .44, 0, .9, noche=.25); p.canta(b, 'C5:.75 G4:.25 G4:1 C5:1 F5:1.5 G5:.75 G5:.25 C6:2', lau, .5, .15, sala=.25)
    for o, s, d in ((0, 'C2', 2.6), (3, 'F1', 1.3), (4.5, 'G1', 1.2), (6, 'C2', 2.2)): p.canta(b + o, f'{s}:{d}', bajo, .5, pista='bajo'); p.pon(p.t(b + o), tamboril(), .6, 0, sala=.2, pista='percusión'); p.pon(p.t(b + o), bombo(), .5, pista='percusión')
    p.ritmo(b, 2, 3, 'x.oxox', pandereta, .3, .3, sala=.2); p.pon(p.t(b), choque(1.3), .30, sala=.2, pista='percusión'); p.pon(p.t(b + 6), choque(1.5), .34, sala=.2, pista='percusión')
    return p.mezcla(sala_=1.0, noche=2.0, eco=.27, sale=.9)


def subida():                                                              # el bajo sube una escala: dos octavas, un peldaño por compás, y arriba el acorde mayor
    T, R = sucesos('subida'); S = [marca(R, f's{j}') for j in range(1, 8)]; F = marca(R, 'llega7'); p = Pieza(T, [(-3, 0.)] + [(8 * j, s) for j, s in enumerate(S)] + [(54.75, F), (64, F + 9.25 * .5)]); b = 0; grillos(p, 0, S[1] + 1, .012)
    p.fondo(-3, 'D3+A3+D4:3', .42); p.canta(-2, 'A3:.5 D4:.5 E4:.5 A4:.5', lambda s, d: cuerda(s, 1.2, 1.6, .5), .4, -.2, noche=.2, pista='laúd'); p.pon(S[0] - .42, croac('A3'), .42, -.05, sala=.3, noche=.2, pista='rana')
    P = 'Dm C/E F G Am Bb C Dm C/E F Gm Asus Bb C'.split(); M = ['D4:1.5 E4:.5 F4:1 A4:1', 'G4:1.5 F4:.5 E4:1 C4:1', 'F4:1.5 G4:.5 A4:1 C5:1', 'B4:1.5 A4:.5 G4:1 D5:1', 'C5:1.5 B4:.5 A4:1 E5:1', 'D5:1.5 E5:.5 F5:1 D5:1', 'E5:1.5 D5:.5 C5:1 G5:1', 'F5:1.5 G5:.5 A5:2', 'G5:1.5 A5:.5 G5:1 E5:1', 'A5:1.5 Bb5:.5 C6:1 A5:1', 'Bb5:1.5 C6:.5 D6:1 Bb5:1', 'A5:1.5 B5:.5 D6:1 E6:1', 'D6:1.5 E6:.5 F6:2', 'E6:1.5 F6:.5 G6:1.9']
    esc = 'D E F G A Bb C'.split(); laud_ = lambda s, d: cuerda(s, max(d, .6), 1.5, .55)
    for k, (c, m) in enumerate(zip(P, M)):
        b = 4 * k; j = k // 2; u = k / 13; p.fondo(b, AC[c][0] + ':4', .34 + .28 * u, 900 + 1700 * u, sube=.2)
        A = AC[c][1].split(); [p.pon(p.t(b + i / 2) + p.r.normal(0, .003), cuerda(w, min(.8, p.t(b + 4) - p.t(b + i / 2) + .06), 1.4, .52), (.74 - .22 * u) * (1.15 if i % 4 == 0 else .85), -.3 + .1 * (i % 2), sala=.18, noche=.06 + .1 * u, pista='laúd') for i, w in enumerate(A)]
        g = midi(esc[k % 7] + str(2 + k // 7)); w = k / 14                     # dos octavas de bajo que se relevan: siempre parece subir
        for o, v in ((g, 1 - 1.5 * max(0, w - .5)), (g - 12, min(1, w * 1.5)), (g - 24, 2 * max(0, w - .5))):
            if o >= 26 and v > .05: p.canta(b, f'{nom(o)}:1.5 {nom(o)}:.5 {nom(o)}:2', bajo, .30 * v, pista='bajo')
        if j < 4: p.canta(b, m, laud_ if j < 1 else flauta, .62 if j < 1 else .34, .1, .96, noche=.25, eco=.15)
        if 2 <= j: p.canta(b, m, voz, .30 + .30 * u, .05, .95, noche=.22, eco=.22)
        if j >= 5: p.canta(b, m, voz, .26, -.25, .95, tr=-12, noche=.2)
        if j >= 1: p.ritmo(b, 1, 4, 'x...x...' if j < 3 else 'x..xx...' if j < 5 else 'x.x.x.x.', bombo, .42 + .22 * u); p.ritmo(b, 1, 4, '.x.x.x.x', maraca, .20, -.36, sala=.12)
        if j >= 2: C = [midi(q) + 12 for q in AC[c][0].split('+')][-3:]; [p.pon(p.t(b + i / 4), pizca(C[(0, 1, 2, 1)[i % 4]] + 12 * (i % 8 > 3 and j > 3), .10), (.20 + .16 * u) * (1.2 if i % 4 == 0 else .85), .42 * (-1) ** i, eco=.25, noche=.08, pista='arpegio') for i in range(16)]
        if j >= 3: p.ritmo(b, 1, 4, '..x...x.', escobilla, .42 + .15 * u, .06, sala=.18); p.ritmo(b, 1, 4, 'x.x.x.x.', plato, .15, .3)
        if k == 13: [p.pon(p.t(b + 1 + i / 8 * 1.0), escobilla(), .12 + .5 * (i / 22) ** 1.5, .06, sala=.18, pista='percusión') for i in range(22)]
    for j, s in enumerate(S): d = 1.35; p.pon(s - .05, soplo(d, 220 + 60 * j, 3600 + 700 * j, 1.2), .16 + .03 * j, 0, sala=.2, noche=.2, pista='efectos'); [p.pon(s + i * .05, cajita(midi(w) + (0, 0, 0, 5, 7, 5, 7)[j], v=.4), .10, -.4 + .16 * i, noche=.5, eco=.2, pista='brillos') for i, w in enumerate('D5 E5 F5 A5 D6'.split())]
    # la luz más antigua
    e = 54.75; [p.pon(F, x, v, noche=.3, pista='percusión') for x, v in ((choque(2.4), .55), (bombo(), .8), (tamboril(), .7))]; [p.notas.append(('fondo', midi(q), F, F + 2.6, .9)) for q in ('D3', 'A3', 'E4', 'F#4', 'A4')]; p.pon(F, colchon(['D3', 'A3', 'E4', 'F#4', 'A4'], 2.6, 1900, .06, 1.6), .75, noche=.6, pista='fondo')
    p.uno(F, midi('D2'), 2.4, bajo, .42, pista='bajo'); p.uno(F, midi('D3'), 2.4, bajo, .24, pista='bajo'); p.uno(F, midi('F#6'), 1.6, voz, .34, .05, noche=.5, eco=.4, pista='melodía'); p.uno(F, midi('A5'), 1.6, voz, .30, -.05, noche=.5, eco=.4, pista='melodía')
    p.canta(e + 2, 'D5:1 E5:.5 F#5:.5 A5:1 D6:2', cajita, .24, .1, noche=.7, eco=.35, pista='caja'); p.pon(F + 2.95, croac('A3'), .30, 0, noche=.7, eco=.35, pista='rana')
    return p.mezcla(noche=3.2, eco=.37, sale=1.1, techo=-2.2)


def bien(p, t, L='G5 C6 E6 G6', v=.26): [p.pon(t + .02 + i * .07, cajita(q, v=.8), v, .2, noche=.35, eco=.15, pista='aciertos') for i, q in enumerate(L.split())]
def palma(): t = _t(.16); return filtro(ruido(t.size), 'band', [900, 3200]) * sum(np.where(t >= k, np.exp(-np.maximum(t - k, 0) / q), 0) for k, q in ((0, .004), (.011, .004), (.023, .030))) * .8
def cohete(p, t, pan=0., v=1.):                                              # silbido que sube, estallido y chispas
    n = int(.42 * SR); u = np.arange(n) / n; f = 700 * (3.6 ** u); p.pon(t - .42, np.sin(2 * np.pi * np.cumsum(f) / SR) * u ** 2 * np.minimum(1, (1 - u) / .06), .035 * v, pan, noche=.3, pista='fuegos')
    n = int(.9 * SR); k = np.arange(n) / SR; x = ruido(n); p.pon(t, filtro(x, 'low', 420) * np.exp(-k / .11) * 2.2 + filtro(x, 'band', [600, 5000]) * np.exp(-k / .05) * .5, .30 * v, pan * .6, sala=.3, noche=.25, pista='fuegos'); q = np.random.default_rng(int(t * 100)); y = np.zeros(n)
    for i in (q.beta(1.2, 2.6, 46) * (n - 600)).astype(int): y[i:i + 200] += q.standard_normal(200) * np.exp(-np.arange(200) / 40) * q.uniform(.2, 1)
    p.pon(t + .05, filtro(y, 'high', 3000), .16 * v, pan, noche=.25, pista='fuegos')


def ruleta():                                                              # un seis por ocho de tuna; cada taco de la rueda suena de verdad
    A, RA = sucesos('ruleta1'); B, RB = sucesos('ruleta2'); D = A - FUNDE; T = D + B; g, r1, v1 = toques(RA); r2, v2 = [D + t for t in toques(RB)]; tac = [r[0] for r in RA if r[1] == 'espia' and r[0] > g]; para = tac.pop(); s3 = .3333; p = Pieza(T, [(-11, g), (-2, para), (0, marca(RA, 'pregunta')), (8, r1), (16, v1), (23, r2), (28, v2), (38, v2 + 4.88)])
    R1 = 'D5:.667 E5:.333 F#5:.667 A5:.333 G5:.667 F#5:.333 E5:.667 D5:.333'; R2 = 'F#5:.667 E5:.333 D5:.667 A4:.333 B4:.333 C#5:.333 D5:.334 E5:1'; R3 = 'D5:.667 E5:.333 F#5:.667 A5:.333 B5:.667 A5:.333 G5:.667 D5:.333'; R4 = 'F#5:.333 G5:.333 F#5:.334 E5:.667 C#5:.333 D5:1.667 -:.333'
    CH = {'D': ('D3 A2', 'D4+F#4+A4'), 'Em': ('E3 B2', 'E4+G4+B4'), 'A': ('A2 E3', 'C#4+E4+G4'), 'G': ('G2 D3', 'D4+G4+B4'), 'Bm': ('B2 F#3', 'D4+F#4+B4')}; pz = lambda s, d: cuerda(s, .2, .5, .45); lau = lambda s, d: cuerda(s, max(d * .8, .35), 1.2, .6)
    def jota(b, L, v=1., pua=pz, grave=True):
        for x in L.split():
            s, d = x.split(':'); lo, hi = CH[s]
            for i in range(int(d)):
                w = lo.split()[i % 2]; p.canta(b + i, f'{w}:.9', lambda s, d: cuerda(s, .5, 1., .42), .62 * v, -.05, sala=.2, pista='bajo')
                if grave: p.canta(b + i, f'{w}:.8', lambda s, d: bajo(s - 12, d), .30 * v, pista='bajo')
                for k, q in ((1, .8), (2, 1.)):
                    for m, y in enumerate(hi.split('+')): p.uno(p.t(b + i + k * s3) + .009 * m, midi(y), .22, pua, .26 * v * q, -.32 + .06 * m, sala=.22, pista='laúd')
            b += int(d)
    # le toca a Curie: redoble; y a girar
    p.fondo(-14, 'D3+A3+D4:3', .34, 1300); [p.pon(t, pandereta(), .05 + .20 * (t / g) ** 2, .3, sala=.2, pista='percusión') for t in np.arange(.12, g - .02, .062)]; p.canta(-13, 'A3+D4+F#4:1 A3+E4+G4:.6', lau, .5, -.2, sala=.25, pista='laúd'); p.pon(g - .02, soplo(.5, 400, 5200, .9), .16, sala=.2, pista='efectos')
    E = 'A4 C#5 E5 A5 E5 C#5 B4 D5 F#5 A5 F#5 D5 A4 C#5 E5 G5 E5 C#5'.split()
    for i in range(18 + 4):
        b = -11 + i / 3 if i < 18 else -5 + (i - 18) * .667
        if b < -2.4: p.uno(p.t(b), midi(E[i % 18]), .3, lau, .62 * (1 - .025 * i), .1 - .02 * (i % 3), sala=.25, noche=.08, pista='melodía')
    for i in range(6): p.canta(-11 + i, f'{"A2 E3".split()[i % 2]}:.9', lambda s, d: cuerda(s, .5, 1., .42), .8, sala=.2, pista='bajo'); p.canta(-11 + i, f'{"A2 E3".split()[i % 2]}:.8', lambda s, d: bajo(s - 12, d), .34, pista='bajo'); p.ritmo(-11 + i, 1, 1, 'xox', pandereta, .22, .3, sala=.2)
    p.fondo(-5, 'A2+E3+A3+C#4:3', .36, 900, sube=.8)
    for a, z in zip(tac, tac[1:] + [para]): p.pon(a, madera(1500), .16 + .26 * min(1, (z - a) / .3), .05, sala=.25, noche=.05, pista='tacos')
    p.pon(para, madera(700), .5, sala=.3, pista='tacos'); bien(p, para + .06, 'A5 D6 F#6', .24); p.canta(-2, 'D2:1.6', bajo, .42, pista='bajo'); p.pon(para, bombo(), .5, pista='percusión')
    # la pregunta: de puntillas
    jota(0, 'D:2 Em:2 D:2 A:2', .72, grave=False); p.canta(0, f'{R1} {R2}', pz, .95, .12, sala=.3, noche=.06); p.ritmo(0, 8, 1, 'x..', lambda: madera(980), .10, .4, sala=.3, pista='reloj'); p.ritmo(0, 8, 1, '.ox', maraca, .20, -.36, sala=.15)
    # acierto: entra la tuna
    bien(p, r1, 'A5 D6 F#6 A6'); jota(8, 'D:2 G:2 D:1 A:1 D:2', 1.05, lau); p.canta(8, f'{R3} {R4}', voz, .62, .04, .94, noche=.18, eco=.15); p.canta(8, f'{R3} {R4}', lau, .60, .2, sala=.25, pista='laúd'); p.ritmo(8, 8, 1, 'xox', pandereta, .30, .32, sala=.2); p.ritmo(8, 4, 2, 'x...x.', tamboril, .40, -.08, sala=.2); p.ritmo(8, 4, 2, '...x..', palma, .20, .2, sala=.3)
    # otra pregunta, y sube
    jota(16, 'Bm:2 Em:2 A:3', .78, grave=False); p.canta(16, 'F#5:.667 D5:.333 B4:1 G5:.667 E5:.333 B4:1 A4:.333 C#5:.333 E5:.334 G5:1 E5:.8', pz, .95, .12, sala=.3, noche=.06); p.ritmo(16, 7, 1, 'x..', lambda: madera(980), .10, .4, sala=.3, pista='reloj'); p.ritmo(16, 7, 1, '.ox', maraca, .20, -.36, sala=.15)
    bien(p, r2, 'A5 C#6 E6 A6'); p.canta(23, ' '.join(f'{q}:.3333' for q in 'A4 B4 C#5 D5 E5 F#5 E5 F#5 G5 A5 G5 A5 B5 C#6 E6'.split()), lau, .85, .1, sala=.25, noche=.1); p.canta(23, 'A4:1 C#5:1 E5:1 G5:1 A5:.95', voz, .42, -.1, .98, noche=.2); p.fondo(23, 'A2+E3+G3+C#4:5', .55, 1700, sube=1.4)
    for i in range(30): [p.pon(p.t(23 + i / 6), f(), .05 + .22 * (i / 29) ** 1.6, q, sala=.2, pista='percusión') for f, q in ((tamboril, -.08), (pandereta, .3))]
    for i in range(5): p.canta(23 + i, 'A2:.9', lambda s, d: bajo(s - 12, d) + 0, .30 + .03 * i, pista='bajo')
    # gana Curie: todos a una, con cohetes
    jota(28, 'D:2 Em:2 G:2 A:2 D:1', 1.15, lau); L = f'{R1} B5:.667 A5:.333 G5:.667 B5:.333 A5:.333 B5:.333 C#6:.334 E6:.667 C#6:.333'; p.canta(28, L, voz, .66, .04, .94, noche=.2, eco=.15); p.canta(28, L, flauta, .20, -.12, .95, noche=.25, pista='flauta'); p.canta(28, L, lau, .62, .22, sala=.25, pista='laúd'); p.canta(28, 'F#4:1 A4:1 B4:1 G4:1 D5:1 B4:1 C#5:1 E5:1', voz, .30, -.3, .95, noche=.2)
    p.canta(36, 'D5+F#5+A5+D6!:2.4', voz, .36, 0, noche=.3, eco=.2); p.canta(36, 'D3+A3+D4+F#4+A4+D5!:2.4', lambda s, d: cuerda(s, 1.6, 1.8, .6), .42, -.1, noche=.2, pista='laúd'); p.canta(36, 'D2:2.2', bajo, .42, pista='bajo')
    p.ritmo(28, 8, 1, 'xox', pandereta, .36, .32, sala=.2); p.ritmo(28, 4, 2, 'x..x.x', tamboril, .48, -.08, sala=.2); p.ritmo(28, 4, 2, '...x..', palma, .28, .2, sala=.3); [p.pon(p.t(b), choque(1.4), .32, sala=.2, pista='percusión') for b in (28, 36)]; p.pon(p.t(36), tamboril(), .7, noche=.2, pista='percusión')
    for i, t in enumerate((5.07, 5.58, 6.07, 6.78, 7.38, 8.2, 8.93)): cohete(p, D + t, (.45, -.1, -.5, .3, .1, -.4, .5)[i], .9)
    return p.mezcla(sala_=1.05, noche=2.1, eco=.33, sale=.8, techo=-2.8)


def salto():                                                               # teclear, corregir y saltar: los acordes suben con la rana
    T, R = sucesos('salto'); a, sig, z = toques(R); L1, L2 = 8.35, 20.50; p = Pieza(T, [(0, a), (8, L1), (18, sig), (30, z), (38, L2), (49, T + .02)], swing=.08); dib = '0:1:0 1.5:.5:0 2:1:7 3.5:.5:12'; r = np.random.default_rng(3)
    for t, k, q in [x for x in R if x[1] == 'letra']: p.pon(t, pizca('A3' if q == ' ' else ('D5', 'F5', 'A5', 'C6', 'G5')[int(r.integers(5))], .04, 25), .22, .1, sala=.25, pista='teclas')
    pz = lambda s, d: cuerda(s, .22, .5, .45)
    for b0, P, v in ((-12, 'Dm:4 Bb:4 Gm:2 A7:2', .8), (18, 'Dm:4 Bb:4 Gm:2 A7:2', 1.)):
        acomp(p, b0, P, 0, .34 * v, .34, dib='0:.4:0 1.5:.4:0 2.5:.4:12', brillo=900); p.canta(b0, 'D4:.5 -:.5 A4:.5 F4:.5 -:.5 E4:.5 F4:.5 -:.5 D4:.5 -:.5 F4:.5 D5:.5 -:.5 C5:.5 A4:.5 -:.5 Bb4:.5 -:.5 G4:.5 D4:.5 E4:.5 G4:.5 C#5:.5 E5:.5', pz, .74 * v, -.2, sala=.3, pista='laúd'); p.ritmo(b0, 3, 4, 'x.....x.', bombo, .30 * v); p.ritmo(b0, 3, 4, '....x...', escobilla, .26 * v, .06, sala=.2); p.ritmo(b0, 3, 4, 'x.xox.xo', plato, .14, .3)
    for t in (a - 1.55, z - 1.45): bien(p, t, 'D6 A6', .10)                # sale la sugerencia
    # primer salto
    for t, d, k in ((a, L1 - a, 0), (z, L2 - z, 5)): p.pon(t - .02, soplo(d * .75, 240, 5200 + 300 * k, 1.1), .26, sala=.2, noche=.2, pista='efectos'); p.pon(t + .02, croac('A3' if not k else 'B3'), .5, -.05, sala=.3, noche=.1, pista='rana')
    M1 = 'D5:.5 E5:.5 F5:.5 A5:.5 E5:.5 G5:.5 C6:1 F5:.5 A5:.5 C6:.5 D6:.5 G5:.5 B5:.5 D6:1'; acomp(p, 0, 'Dm:2 C/E:2 F:2 G:2', .74, .44, .40, dib=dib); p.canta(0, M1, voz, .60, .05, .92, noche=.2, eco=.22); golpes(p, 0, 2, 'x..xx.x.', '..x...x.', 'xoxoxoxo', '.x.x.x.x', .95)
    acomp(p, 8, 'C:4 Am:4 A7:2', .72, .42, .36, dib=dib); p.canta(8, 'E6:2 D6:1 C6:1 C6:1.5 B5:.5 A5:2 G5:1 E5:1', flauta, .27, .08, .97, noche=.3, eco=.12); p.canta(8, 'E5:2 G5:1 E5:1 E5:2 C5:2 C#5:2', cajita, .15, -.3, noche=.4, pista='caja'); golpes(p, 8, 2, 'x.......', '....x...', 'x.xox.xo', '.x.x.x.x', .75)
    # segundo salto, más arriba
    M2 = 'G5:.5 A5:.5 Bb5:.5 D6:.5 A5:.5 B5:.5 C6:.5 E6:.5 Bb5:.5 C6:.5 D6:.5 F6:.5 C6:.5 D6:.5 E6:.5 G6:.5'; acomp(p, 30, 'Gm:2 Am:2 Bb:2 C:2', .80, .52, .42, dib=dib); p.canta(30, M2, voz, .62, .05, .92, noche=.2, eco=.22); p.canta(30, M2, voz, .28, -.25, .92, tr=-12, noche=.2); golpes(p, 30, 2, 'x.x.x.x.', '..x...x.', 'xoxoxoxo', '.x.x.x.x', 1.05); [p.pon(p.t(36 + i / 10), escobilla(), .12 + .4 * (i / 20) ** 1.5, sala=.2, pista='percusión') for i in range(20)]
    for t, L, v in ((L1, 'G5 C6 E6 G6', .24), (L2, 'A5 D6 F#6 A6 D7', .28)): bien(p, t, L, v); p.pon(t, bombo(), .6, pista='percusión'); p.pon(t, choque(1.5), .30 if v < .25 else .5, sala=.2, noche=.1, pista='percusión')
    acomp(p, 38, 'D:4 G:2 A7:2', .80, .52, .42, dib=dib); p.canta(38, 'D5+F#5:1.5 E5:.5 F#5:1 A5:1 B5:1.5 A5:.5 G5:1 E5:1', voz, .56, .04, .95, noche=.25, eco=.2); p.canta(38, 'F#6:2 A5:1 D6:1 D6:2 C#6:2', cajita, .15, .3, noche=.45, pista='caja'); golpes(p, 38, 2, 'x..xx.x.', '..x...x.', 'xoxoxoxo', '.x.x.x.x', .95)
    p.fondo(46, 'D3+A3+E4+F#4:3', .5, 1500, sube=.06); p.canta(46, 'D5+F#5+A5:2.6', voz, .34, 0, noche=.35, eco=.25); p.canta(46, 'D3+A3+D4+F#4+A4:2.6', lambda s, d: cuerda(s, 1.4, 1.7, .55), .4, -.2, noche=.2, pista='laúd'); p.canta(46, 'D2:2.4', bajo, .4, pista='bajo'); p.pon(p.t(46), bombo(), .55, pista='percusión')
    return p.mezcla(eco=.30, sale=.8)


def elenco():                                                              # a cada cual, su instrumento
    T, R = sucesos('elenco'); t1, t2, t3, t4 = toques(R); p = Pieza(T, [(-4.43, 0.), (0, t1), (8, t2), (16, t3), (24, t3 + 3.43), (30, t4), (40, t4 + 4.25), (42.5, T)], swing=.2); pz = lambda s, d: cuerda(s, .22, .5, .45)
    BA = 'D2:.9 -:.6 D2:.5 F2:.5 G2:.5 A2:1'; BB = 'G2:.9 -:.6 G2:.5 B2:.5 D3:.5 C3:.5 A2:.5'
    def vampiro(b, n, v=1.):                                                # dos compases que dan vueltas: re menor siete y sol siete
        for k in range(n):
            i = b + 4 * k; p.canta(i, BB if k % 2 else BA, bajo, .40 * v, liga=.85, pista='bajo'); C = 'F4+B4+D5' if k % 2 else 'F4+A4+C5'
            for o in (1.5, 3.5): p.canta(i + o, f'{C}:.35', pz, .40 * v, -.3, sala=.25, pista='laúd')
            p.fondo(i, ('G2+F3+B3+D4' if k % 2 else 'D3+F3+A3+C4') + ':4', .26 * v, 900); golpes(p, i, 1, 'x..x.x..', '..x...x.', 'xoxoxoxo', '.x.x.x.x', .9 * v)
    vampiro(-4, 1, .8); p.canta(-3, 'A5:.5 G5:.5 F5:1 E5:.5 D5:.5', flauta, .24, .1, noche=.25, eco=.12); vampiro(0, 6)
    for t in (t1, t2, t3, t4): p.pon(t - .01, soplo(.22, 700, 6000, .8), .12, sala=.2, pista='efectos'); bien(p, t, 'A5 D6', .14)
    p.canta(0, 'D5:.5 -:.5 F5:.5 D5:.5 A5:1 G5:1 F5:.5 G5:.5 F5:.5 D5:.5 B4:1 D5:1', voz, .60, .05, .88, noche=.18, eco=.22); [p.pon(p.t(o), chispazo(.30), .34, .35 * (-1) ** i, sala=.25, pista='efectos') for i, o in enumerate((1, 3.5, 5, 7.2))]; [p.pon(p.t(o + i / 8), pizca(q, .05), .18, .4 - .1 * i, eco=.25, pista='arpegio') for o in (.5, 4.5) for i, q in enumerate('D5 F5 A5 D6 F6 A6'.split())]
    p.canta(8, 'A5:1.5 G5:.5 F5:1 D5:1 B5:1.5 A5:.5 G5:1 F5:1', cajita, .34, .1, noche=.45, eco=.2); p.canta(8, 'F5:1.5 E5:.5 D5:1 A4:1 G5:1.5 F5:.5 D5:1 B4:1', flauta, .16, -.15, noche=.3, pista='flauta')
    p.canta(16, 'D4:.5 E4:.5 F4:.5 F#4:.5 G4:.5 -:.5 A4:.5 -:.5 B4:.5 Bb4:.5 A4:.5 G4:.5 F4:.5 -:.5 D4:.5 -:.5', pz, 1.05, .1, sala=.3, eco=.12)
    for o in (18.9, 22.9): n = int(.46 * SR); u = np.arange(n) / n; f = hz('A5') * 2 ** ((3.2 * np.sin(np.pi * u ** .7) - 2.5 * u) / 12); p.pon(p.t(o), filtro(filtro(osc('p30', f), 'band', [650, 2600]), 'low', 2400 + 0) * np.sin(np.pi * u) ** .6, .34, .3, sala=.3, eco=.15, pista='gato')
    L = 'D5:1.5 E5:.5 F5:1 A5:1 G5:1 B5:1'; p.canta(24, L, voz, .58, .05, .94, noche=.2, eco=.2); p.canta(24, L, flauta, .18, -.12, noche=.25, pista='flauta'); p.ritmo(24, 3, 2, '..x.', palma, .24, .2, sala=.3)
    acomp(p, 30, 'G/B:2 G/B:4 Bb:2 C:2', .74, .42, .40, dib='0:1:0 1.5:.5:0 2:1:7 3:1:12'); p.canta(30, 'D6:2 B5:1.5 A5:.5 G5:1 D5:1 F5:1 E5:.5 D5:.5 E5:1 C5:1', flauta, .32, .08, .97, noche=.3, eco=.12); p.canta(30, 'B5:2 G5:2 D5:2 D5:2 G5:2', cajita, .16, -.3, noche=.45, pista='caja'); golpes(p, 30, 1, 'x.......', '..x...x.', 'xoxoxoxo', '.x.x.x.x', .8, 2); golpes(p, 32, 2, 'x..x.x..', '..x...x.', 'xoxoxoxo', '.x.x.x.x', .85)
    p.fondo(40, 'D3+A3+E4+F#4:2.4', .5, 1500, sube=.06); p.canta(40, 'D5+F#5+A5:2', voz, .34, 0, noche=.35, eco=.2); p.canta(40, 'D3+A3+D4+F#4+A4:2.2', lambda s, d: cuerda(s, 1.3, 1.6, .55), .4, -.2, noche=.2, pista='laúd'); p.canta(40, 'D2:2', bajo, .4, pista='bajo'); p.pon(p.t(40), bombo(), .5, pista='percusión'); bien(p, p.t(40), 'A5 D6 F#6 A6', .2)
    return p.mezcla(eco=.32, sale=.8)


# el tráiler: qué trozo de cada toma va en cada tramo de pulsos (118 por minuto; el pulso 0 cae en 2,53 s)
PULSO = 60 / 118; CERO = .5 + 4 * PULSO
PLANOS = [(-5, 'movil', None), (0, 'baraja', 1.75), (4, 'baraja', 17.90 - 2 * PULSO), (8, 'examen1', 13.15 - 2 * PULSO), (12, 'ruleta1', 1.35), (16, 'ruleta2', 4.78), (20, 'salto', 5.20 - 2 * PULSO), (26, 'subida', 20.35), (30, 'subida', 28.62 - 6 * PULSO), (38, 'elenco', 1.90 - 1 * PULSO), (44, 'movil', 3.3), (50, None, None)]
def trailer():
    fin = CERO + 50 * PULSO; p = Pieza(fin, [(0, CERO), (50, fin)], swing=.06); dib = '0:1.5:0 1.5:.5:0 2:1:7 3:1:12'; grillos(p, 0, CERO + .6); p.pon(.53, croac('A3'), .6, -.3, sala=.3, noche=.15, pista='rana'); p.pon(1.45, croac('G3'), .42, -.3, sala=.3, noche=.15, pista='rana')
    p.fondo(-5, 'D3+A3+D4:5', .36, 1000, sube=.8); p.canta(-4, 'D4:.5 A4:.5 D5:.5 F5:.5 A4:.5 D5:.5 F5:.5 A5:.5', lambda s, d: cuerda(s, 1.0, 1.5, .52), .62, -.2, noche=.15, pista='laúd'); p.canta(-.5, 'A4:.5', voz, .5, .05, noche=.2, eco=.2); p.pon(p.t(-2), soplo(2 * PULSO, 300, 5200, 2.4), .16, sala=.2, noche=.1, pista='efectos')
    acomp(p, 0, 'Dm:4 G/B:4 Bb:4 C:4', .74, .42, .40, dib=dib); p.canta(0, f'{T1} {T2} {T3} {T4}', voz, .62, .05, .95, noche=.2, eco=.2); p.canta(8, f'{T3} {T4}', flauta, .15, -.15, noche=.25, pista='flauta'); golpes(p, 0, 4, 'x..xx...', '..x...x.', 'xoxoxoxo', '.x.x.x.x', 1.)
    t = p.t(6); p.pon(t - .95, chispazo(.95), .40, .1, sala=.25, pista='efectos'); p.pon(t, trueno(), .46, sala=.25, noche=.15, pista='efectos'); p.pon(t, choque(1.4), .42, sala=.2, pista='percusión')
    bien(p, p.t(10), 'E5 G5 C6 E6 G6', .16); p.pon(p.t(10) + .05, croac('C4'), .5, .1, sala=.3, noche=.1, pista='rana')
    R = sucesos('ruleta1')[1]; g = toques(R)[0]
    for r in R:
        if r[1] == 'espia' and g < r[0] < 1.35 + 4.3 * PULSO: p.pon(p.t(12) + r[0] - 1.35, madera(1500), .17, .05, sala=.25, pista='tacos')
    # fuegos, tecleo y salto
    acomp(p, 16, 'F:4 Gm:2 Bb:2 C:2', .76, .46, .42, dib=dib); p.canta(16, 'A5:1.5 Bb5:.5 C6:1 A5:1 Bb5:1 G5:1 F5:.5 A5:.5 D6:.5 F6:.5 G5:.5 C6:.5 E6:.5 G6:.5', voz, .62, .05, .94, noche=.2, eco=.2); p.canta(16, 'F5:1.5 G5:.5 A5:1 F5:1', voz, .30, -.25, .95, noche=.2); golpes(p, 16, 1, 'x..xx...', '..x...x.', 'xoxoxoxo', '.x.x.x.x', 1.05); golpes(p, 20, 1, 'x...x.x.', '....xxxx', 'xoxoxoxo', '.x.x.x.x', 1.); golpes(p, 24, 1, 'x.x.', '..x.', 'xoxo', '.x.x', 1.05, 2)
    for i, x in enumerate((5.07, 5.58, 6.07, 6.78)): cohete(p, p.t(16) + x - 4.78, (.45, -.1, -.5, .3)[i], .8)
    p.pon(p.t(22) - .02, soplo(4 * PULSO, 240, 5600, 1.1), .24, sala=.2, noche=.2, pista='efectos'); p.pon(p.t(22) + .02, croac('B3'), .5, 0, sala=.3, noche=.1, pista='rana')
    # el ascenso, hasta la luz más antigua
    acomp(p, 26, 'Dm:2 C/E:2 F:2 G:2 Bb:1 C:1', .78, .56, .44, dib=dib, brillo=1700); L = 'F5:1 A5:1 G5:1 C6:1 A5:1 C6:1 B5:1 D6:1 D6:.5 F6:.5 E6:.5 G6:.5'; p.canta(26, L, voz, .64, .05, .95, noche=.25, eco=.25); p.canta(26, L, voz, .28, -.25, .95, tr=-12, noche=.2); golpes(p, 26, 2, 'x.x.x.x.', '..x...x.', 'xoxoxoxo', '.x.x.x.x', 1.1); [p.pon(p.t(34 + i / 10), escobilla(), .12 + .45 * (i / 20) ** 1.5, sala=.2, pista='percusión') for i in range(20)]; p.pon(p.t(30), soplo(6 * PULSO, 220, 7000, 2.), .22, sala=.2, noche=.2, pista='efectos')
    for i in range(40): k = i // 8; C = [midi(q) + 12 for q in AC['Dm C/E F G Bb'.split()[k]][0].split('+')][-3:]; p.pon(p.t(26 + i / 4), pizca(C[(0, 1, 2, 1)[i % 4]], .1), .22, .42 * (-1) ** i, eco=.25, pista='arpegio') if i < 36 else None
    F = p.t(36); [p.pon(F, x, v, noche=.3, pista='percusión') for x, v in ((choque(2.), .55), (bombo(), .75), (tamboril(), .6))]; p.fondo(36, 'D3+A3+E4+F#4+A4:2', .8, 1900, sube=.05); p.canta(36, 'A5+F#6:2', voz, .34, 0, noche=.45, eco=.35); p.canta(36, 'D2:2', bajo, .42, pista='bajo')
    # el elenco y vuelta a casa
    acomp(p, 38, 'G/B:2 D:2 A7:2', .78, .42, .40, dib='0:1:0 1.5:.5:0'); p.canta(38, 'D6:.75 B5:.25 G5:.5 B5:.5 A5:.75 F#5:.25 D5:.5 F#5:.5 G5:.5 E5:.5 C#5:.5 E5:.5', cajita, .32, .1, noche=.35, eco=.15); p.canta(38, 'B4:1 G4:1 A4:1 F#4:1 E4:1 G4:1', flauta, .16, -.15, noche=.25, pista='flauta'); golpes(p, 38, 1, 'x..xx.x.x..x', '..x...x...x.', 'xoxoxoxoxoxo', '.x.x.x.x.x.x', .9, 6); [p.pon(p.t(o), chispazo(.30), v, .3 * (-1) ** i, sala=.25, pista='efectos') for i, (o, v) in enumerate(((39, .34), (40.5, .2), (42, .24)))]
    p.fondo(44, 'D3+A3+E4+F#4:6', .46, 1300, sube=.1); p.canta(44, 'D5:1.5 E5:.5 F#5:1 A5:2.6', flauta, .30, .08, .97, noche=.35, eco=.12); p.canta(44, 'D4:.5 A4:.5 D5:.5 F#5:.5 A4:.5 D5:.5 F#5:.5 A5:.5 D5:.5 A4:.5', lambda s, d: cuerda(s, 1.1, 1.6, .5), .56, -.2, noche=.15, pista='laúd'); p.canta(44, 'D2:4', bajo, .38, pista='bajo'); p.pon(p.t(44), bombo(), .5, pista='percusión'); p.canta(47, 'A5:.5 D6:.5 E6:.5 F#6:1.5', cajita, .15, .3, noche=.5, eco=.25, pista='caja'); grillos(p, p.t(43), fin + .4)
    return p.mezcla(noche=2.5, eco=.38, sale=1.0)


CLIPS = {'trailer': trailer, 'portada': portada, 'baraja': baraja, 'examen': examen, 'ruleta': ruleta, 'salto': salto, 'subida': subida, 'elenco': elenco}
if __name__ == '__main__':
    os.makedirs(sys.argv[1], exist_ok=True)
    for k in sys.argv[2:] or CLIPS: y = CLIPS[k](); guarda(y, f'{sys.argv[1]}/{k}.wav'); print(f'{k}: {y.shape[1] / SR:.2f} s, {sonoridad(y):.1f} LUFS, pico {20 * np.log10(np.abs(y).max()):.1f} dB')
