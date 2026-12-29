# La banda sonora de los tres clips de los poderes: la toca la orquesta de la web (juego/fuente-sonido) y sigue el guion (guion.js) y los sucesos que apuntó el grabador.
#   MUESTRAS=<carpeta de muestras.sh> python3 banda.py <salida> [poderes partida caras]
import os, sys, json, copy, subprocess
AQ = os.path.dirname(os.path.abspath(__file__)); WEB = os.path.join(AQ, '../../../juego'); sys.path.insert(0, os.path.join(WEB, 'fuente-sonido'))
from poderes import *; from poderes import _tt; from efectos import _limita_
G = json.loads(subprocess.run(['node', os.path.join(AQ, 'guion.js')], capture_output=True, text=True, check=True).stdout)
def sucesos(t): return json.load(open(f'{AQ}/sucesos/{t}.json'))


class Clip(Pieza):                                                          # una pieza que no da la vuelta: el pulso 0 cae en el segundo `cero`, y al final sobra sitio para que los ecos no vuelvan a entrar
    def __init__(s, dur, cero=0., q=1., cola=9.): super().__init__(dur + cola, dur + cola); s.fin, s.cero, s.q = dur, cero, q
    def t(s, b): return s.cero + b * s.q


def bus(p, pistas, **q):                                                    # mezcla solo algunas pistas
    r = copy.copy(p); r.pistas = {k: v for k, v in p.pistas.items() if k in pistas}; return r.mezcla(crudo=True, cinta=None, sopla=None, balance={k: v for k, v in pistas.items() if k in p.pistas}, **q)
def respira(y, golpes, hueco=.13, hondo=-16., cede=-7., vuelve=.30):        # lo que canta calla un instante antes de cada golpe y vuelve despacio detrás de él
    n = y.shape[1]; g = np.zeros(n)
    for t, k in golpes:
        a, b = int((t - hueco - .05) * SR), int((t - .012) * SR); z = int(.05 * SR); a = max(a, 0); e = np.zeros(n - a); m = b - a; e[:m] = hondo * k * np.minimum(1, np.arange(m) / z); q = np.arange(n - b) / SR; e[m:] = cede * k * np.exp(-q / vuelve); u = int(.012 * SR); e[m:m + u] = np.linspace(hondo * k, cede * k, u); g[a:] = np.minimum(g[a:], e)
    return y * dB(g)


# ---- los sonidos de la propia web, tal como los oye quien juega
_T = json.load(open(f'{WEB}/sonido/efectos.json')); _tira = {}; DONDE = {n: f for f in _T for n in _T[f]}
def _abre_mp3(f): b = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{WEB}/sonido/{f}.mp3', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout; return np.frombuffer(b, '<f4').reshape(-1, 2).T.astype(float)
def web(n, tono=1., vol=1., desde=0., dura=None, hasta=None, **_):
    f = DONDE[n]
    if f not in _tira: x = _abre_mp3(f); y = np.abs(x[0, :int(.2 * SR)]); _tira[f] = x, int(np.argmax(y > y.max() / 2)) / SR - .05
    x, d = _tira[f]; a, l = _T[f][n]; i = int((a + d + desde) * SR); y = x[:, i:i + int(min(l - desde, dura or 99) * SR)] * vol
    if tono != 1: k = np.arange(0, y.shape[1] - 1, tono); y = np.stack([np.interp(k, np.arange(y.shape[1]), c) for c in y])
    m = min(y.shape[1] // 2, int((.14 if dura else .02) * SR)); y[:, -m:] *= np.linspace(1, 0, m); return y
def suena_web(p, t0, L, v=1., pista='web', menos=()):                       # L: los sucesos de una toma; t0: el segundo del clip en que la toma está en cero
    for t, n, o in L:
        if n[0] not in '(s' or n in DONDE: n in DONDE and n not in menos and t0 + t >= 0 and p.pon(t0 + t, web(n, **{k: o[k] for k in ('tono', 'vol', 'desde', 'dura') if k in o}), v, pista=pista)


# ---- instrumentos de tráiler
def una(p, t, k, w, v, d, pan=0., g=1., pista='otros', sala=.25, nave=.3, eco=0., **q): p.pon(t, inst(k).nota(w, v, d, **q), g, pan, sala, nave, eco, pista)   # una nota, por segundos
def taiko(v=1., f=62, k=0): t = _tt(1.3); g = np.random.default_rng(k); return (np.sin(2 * np.pi * (f * t + f * .9 * .035 * (1 - np.exp(-t / .035)))) * np.exp(-t / .30) + .46 * np.sin(2 * np.pi * f * 1.59 * t + 1) * np.exp(-t / .17) + .24 * np.sin(2 * np.pi * f * 2.3 * t) * np.exp(-t / .09) + filtro(g.standard_normal(t.size), 'band', [170, 1300]) * np.exp(-t / .030) * .75 + filtro(g.standard_normal(t.size), 'band', [1500, 4800]) * np.exp(-t / .007) * .30) * np.minimum(1, t / .0015) * np.minimum(1, (1.3 - t) / .1) * v
def tambores(p, t, v=1., n=3, pista='tambores'): [p.pon(max(0, t + (0, .007, -.005, .011)[i]), taiko(1, (60, 66, 55, 74)[i], int(t * 1000) % 977 + i), v * (.62, .42, .42, .3)[i], (0, -.55, .55, .2)[i], sala=.30, nave=.32, pista=pista) for i in range(n)]
def bronce(m, d, abre=2300):                                                # el metal grave: entra resbalando, se abre y se va cerrando
    n = int(d * SR); t = np.arange(n) / SR; u = t / d; f = hz(m) * 2 ** (-.5 * np.exp(-t / .045) / 12); x = sum(S.osc('sierra', f * r, n) for r in (.9945, 1., 1.0058)) / 3 + .45 * S.osc('sierra', f * .5, n); x = filtro(x, 'low', 240, 2) * .9 + filtro(x, 'band', [240, 700]) * np.exp(-u * 2.0) * 1.2 + filtro(x, 'band', [700, abre]) * np.exp(-u * 4.6) * 1.5; return np.tanh(1.5 * x) * .7 * np.minimum(1, t / .012) * (1 - u) ** .8
def bramido(p, t, notas, d, v=1., sub=None, pista='bronces'):               # todos los metales a una, con su grave debajo
    L = notas.split()
    for i, w in enumerate(L): m = midi(w); p.pon(t, bronce(m, d), .34 * v * (1 if m < 45 else .62), 0 if m < 42 else (-.45, .45, -.2, .2)[i % 4], sala=.25, nave=.38, pista=pista); m >= 45 and p.pon(t, inst('trompa').nota(m, .95, d * .62, atq=.012, rel=.7, brillo=2600), .9 * v, (-.3, .3, -.1, .1)[i % 4], sala=.25, nave=.35, pista=pista)
    r = midi(sub or L[0]); p.pon(t, subgrave(r, .9, d * .8, .006, .8, [(0, 7), (.09, 0)], .5), 1.5 * v, pista='grave')
def corto(k, m, v=.5, d=.11): y = inst(k).nota(m, v, .38 + d + .2, atq=.002, rel=.05, brillo=9000)[:, int(.30 * SR):]; t = np.arange(y.shape[1]) / SR; x = y * np.minimum(1, t / .007) * np.where(t < d, 1 - .3 * t / d, .7 * np.exp(-(t - d) / .045)); k = np.abs(x).max() + 1e-9; return x + filtro(np.random.default_rng(int(midi(m) * 7 + v * 100)).standard_normal(t.size), 'band', [2200, 6500]) * np.exp(-t / .010) * np.minimum(1, t / .001) * k * .22   # arco corto: el tramo estable de la nota, con su propio ataque
def arcos(p, t, w, v, d=.11, pan=0., pista='arcos'): m = midi(w); k = 'chelos_s' if m < 57 else 'violas' if m < 69 else 'violines_s'; p.pon(t, corto(k, m, v, d), 1., pan, sala=.28, nave=.12, pista=pista); p.pon(t, inst('pizz').nota(m if m < 74 else m - 12, v * .9, .12), .55, pan, sala=.25, pista=pista)
def tenido(p, t, L, d, v=.3, atq=.12, brillo=3000, k=None, pista='cuerdas', rel=1., nave=.45, din=None): [p.pon(t, inst(k or ('chelos_s' if midi(w) < 55 else 'violas' if midi(w) < 67 else 'violines_s')).nota(w, v, d, atq=atq, rel=rel, brillo=brillo, din=din), 1., -.5 + i / max(1, len(L.split()) - 1), sala=.2, nave=nave, pista=pista) for i, w in enumerate(L.split())]
def coro(p, t, L, d, v=.4, atq=.08, rel=1.4, brillo=2600): [p.pon(t, inst('coro' if midi(w) < 64 else 'uh').nota(w, v, d, atq=atq, rel=rel, brillo=brillo), 1., (-.5, .5, 0, -.25, .25)[i % 5], nave=.8, pista='coro') for i, w in enumerate(L.split())]
def retira(p, t, d, v=.4, f=6500, forma=2.6, pista='aire'): p.pon(t - d, S.soplo(d, 240, f, forma), v, 0, sala=.2, pista=pista)                                                       # el aire que se retira antes de un golpe
def redoble(p, t0, t1, v0, v1, paso, pista='redoble'):                       # un redoble de caja que crece
    n = int(round((t1 - t0) / paso)); [p.pon(t0 + i * paso, parche_(i), (v0 + (v1 - v0) * (i / n) ** 1.6) * (1.12 if i % 4 == 0 else .9), .12, sala=.35, nave=.10, pista=pista) for i in range(n)]
def parche_(k): t = _tt(.22); g = np.random.default_rng(k + 5); return (filtro(g.standard_normal(t.size), 'band', [1500, 8200]) * (np.exp(-t / .020) + .28 * np.exp(-t / .07)) * .55 + np.sin(2 * np.pi * (196 * t + 9 * .02 * (1 - np.exp(-t / .02)))) * np.exp(-t / .035) * .7) * np.minimum(1, t / .0008)
def platillo(p, t, v=.4, d=2.2, pan=.15): p.pon(t, S.choque(d), v, pan, sala=.2, nave=.2, pista='platos')
def remata(y, dur, lufs, funde=.0, techo=-1.2):                              # a su nivel y a su duración exacta
    y = y[:, :int(round(dur * SR))].copy(); m = int(max(.01, funde) * SR); y[:, -m:] *= .5 + .5 * np.cos(np.linspace(0, np.pi, m))
    for _ in range(3): y *= dB(lufs - sonoridad(y)); q = np.abs(resample_poly(y, 4, 1, axis=1)).max(0).reshape(-1, 4).max(1) / dB(techo); y *= np.minimum(1, _limita_(q))
    return y


# ================================================================ 1. Los poderes
# El tema de la portada (re, mi, fa, la) dicho cada vez en la mitad de tiempo: un compás, medio, un pulso y medio pulso, que es justo lo que duran los planos.
MOTIVO = ((0, 1.5), (1.5, .5), (2, 1), (3, 1))
def poderes_():
    U, Q, L0, R = G['UNO'], G['Q'], G['LANZA'], G['ROMPE']; p = Clip(L0 + 3.2, U, Q); T = p.t
    def motivo(b, L, n, k, v, gan=1., tr=0, pan=0., liga=1., pista='tema', **q):   # el motivo en n pulsos
        for (a, d), w in zip(MOTIVO, L.split()): p.uno(b + a * n / 4, midi(w) + tr, v, d * n / 4 * liga, k, pista=pista, gan=gan, pan=pan, hum=.004, **{**dict(sala=.25, nave=.3), **q})

    # -- el muro: dos golpes para los dos renglones, el cursor que va perdiendo fuelle y un pulso de nada
    for t, w, v in ((.16, 'D2 A2 D3', .55), (.91, 'D2 A2 F3', .7)): tambores(p, t, v, 2); [una(p, t, 'cola', x, .74 * v + .2, 1.5, q, 1., pista='piano') for x, q in zip(w.split(), (-.2, 0, .2))]; p.pon(t, subgrave('D2', .8, .8, .01, .6, calor=.5), 1.1 * v, pista='grave')
    for i, (t, w) in enumerate(((.16, 'D4'), (.347, 'A4'), (.535, 'D5'), (.722, 'A4'), (.91, 'F4'), (1.097, 'A4'), (1.285, 'F5'), (1.472, 'D5'))): arcos(p, t, w, .42 + .02 * i, .10, .4 * (-1) ** i)
    tenido(p, .05, 'D3 A3 D4', 1.7, .30, .5, 1500, rel=1.2)
    CUR = (1.83, 1.88, 1.935, 1.995, 2.06, 2.135, 2.22, 2.315, 2.42, 2.54, 2.695, 2.895, 3.16); ESC = 'D6 C6 A5 G5 F5 E5 D5 C5 A4 G4 F4 E4 D4'.split()
    p.pon(1.66, S.soplo(.42, 5200, 500, .8), .26, .1, sala=.25, nave=.15, pista='aire')
    for i, (t, w) in enumerate(zip(CUR, ESC)): u = i / 12; p.pon(t, S.madera(1500 - 60 * i), .30 + .22 * u, .5 - 1. * hash_(i), sala=.3, pista='cursor'); p.pon(t, S.cajita(w, v=.7), .13 + .10 * u, .3, nave=.35, pista='cursor')
    for w, q in (('D5', -.3), ('A5', .3), ('D6', 0)): una(p, 3.16, 'celesta', w, .7, 1.2, q, 1.2, nave=.5, pista='cursor')
    p.pon(3.16, subgrave('D2', .7, .25, .006, .3, [(0, 7), (.06, 0)], .5), 1.0, pista='grave'); retira(p, U - .02, .62, .62)

    # -- cuatro poderes enteros: el bajo cae re, si, si bemol, la
    AC = (('D1 D2 A2 D3 F3', 'D1', 'D4 F4 A4'), ('B0 B1 G2 D3 G3', 'B1', 'D4 G4 B4'), ('Bb0 Bb1 F2 D3 F3', 'Bb1', 'D4 F4 A4'), ('A0 A1 E2 A2 E3', 'A1', 'D4 E4 A4'))
    TE = ('D5 E5 F5 A5', 'G5 F5 E5 D5', 'F5 E5 D5 A4', 'C5 D5 E5 E5')
    for k, (br, sb, vo) in enumerate(AC):
        b = 4 * k; t = T(b); bramido(p, t, br, 1.8, (1., 1., .8, 1.05)[k], sb); tambores(p, t, (1., 1., .85, 1.05)[k], 4); platillo(p, t, .30, 1.8, (-.2, .2, -.2, .2)[k]); coro(p, t, vo, 1.5, (.34, .40, .26, .48)[k]); k and retira(p, t - .02, .7, .5)
        tenido(p, t + .1, vo, 2.7, (.20, .28, .18, .36)[k], .5, 1900)
    # Einstein: el tema solo, en las trompas, y unas cuerdas que se van frenando con el reloj
    motivo(0, TE[0], 4, 'trompa', .62, 1.5, -12, -.15, brillo=2200); motivo(0, TE[0], 4, 'chelos', .5, 1., -12, .2, brillo=2600)
    TIC = [T_ for T_, n, _ in sucesos('muro')['sones'] if n == 'tic']; TIC = [t for t in TIC if t < 6.8]; E = 'D5 A4 F4 C5 G4 E4 A4 F4 D4 G4 E4 C4 F4 D4 A3 E4 C4 G3 D4 A3 F3'.split(); i = 0
    for a, z in zip(TIC, TIC[1:]):
        for j in range(3): t = a + (z - a) * j / 3; arcos(p, t, E[min(i, len(E) - 1)], .50 - .012 * i, min(.3, (z - a) / 3.4), .5 * (-1) ** i); i += 1
    # Tesla: cuerdas en semicorcheas acentuadas de tres en tres, y los tambores al galope
    FIG = lambda a, b, c: [a, b, c, a, b, c, a, b] * 2; AC3 = (1, .62, .7, 1, .62, .7, 1, .7)
    def ostinato(b, n, notas, v, oct_=False):                               # n: semicorcheas
        for i in range(n): w = notas[i % len(notas)]; a = v * AC3[i % 8]; arcos(p, T(b + i / 4), w, a, .09, -.35 + .1 * (i % 8)); oct_ and arcos(p, T(b + i / 4), midi(w) + 12, a * .75, .08, .35 - .1 * (i % 8))
    ostinato(4, 16, FIG('B2', 'G3', 'D3'), .62); motivo(4, TE[1], 4, 'consola', .62, 1., 0, .05, .95, pista='consola', brillo=5200, eco=.12); motivo(4, TE[1], 4, 'violines', .52, 1.2, 0, -.1, .98, brillo=5200, rel=.5); motivo(4, TE[1], 4, 'trompa', .62, 1.4, -12, .15, brillo=2400)
    for o, v in ((1.5, .5), (2, .8), (3, .55), (3.5, .7), (3.75, .6)): tambores(p, T(4 + o), v, 2)
    # Schrödinger: el tema en dos sitios a la vez, y uno de los dos en mayor; cuando se mira, se queda solo uno
    motivo(8, TE[2], 4, 'celesta', .75, 1.5, 0, -.75, 1.3, nave=.5); motivo(8, 'F#5 E5 D5 A4', 4, 'vibrafono', .7, 1.3, 0, .75, 1.3, nave=.5, brillo=3400); motivo(8, TE[2], 4, 'chelos', .42, 1., -12, 0, brillo=2200)
    for i in range(16): i % 3 and p.uno(8 + i / 4, ('Bb2', 'F3', 'D3', 'A3')[i % 4], .34 + .02 * i, .3, 'pizz', pista='arcos', pan=.6 * (-1) ** i, sala=.3, nave=.1)
    for o, v in ((3, .45), (3.5, .6), (3.75, .7)): tambores(p, T(8 + o), v, 2)
    # Noether: las semicorcheas del compás se leen igual del derecho que del revés, y también de un oído a otro
    N = 'A2 E3 A3 C#4 E4 A4 E4 C#4'.split(); N = N + N[::-1]
    for i, w in enumerate(N): q = -.8 + 1.6 * i / 15; arcos(p, T(12 + i / 4), w, .60 + .012 * i, .09, q); arcos(p, T(12 + i / 4), midi(N[15 - i]) + 12, .42 + .01 * i, .08, -q)
    motivo(12, TE[3], 4, 'consola', .66, 1., 0, .05, .95, pista='consola', brillo=5600, eco=.12); motivo(12, TE[3], 4, 'violines', .62, 1.3, 0, -.1, .98, brillo=5600, rel=.5); motivo(12, TE[3], 4, 'violines', .45, .9, 12, .1, .98, brillo=6000, rel=.5); motivo(12, TE[3], 4, 'trompa', .72, 1.5, -12, .1, brillo=2800)
    for o, v in ((1, .5), (2, .85), (3, .7), (3.25, .5), (3.5, .75), (3.75, .8)): tambores(p, T(12 + o), v, 2)
    redoble(p, T(14), T(16), .05, .34, Q / 8); retira(p, T(16) - .02, 1.4, .6)

    # -- la mitad de tiempo cada vez, y el bajo, ahora, hacia arriba: re, mi, fa, sol, la, si bemol, si, do sostenido
    ME = (('D1 D2 A2 F3', 'D4 F4 A4', 'D3 A3 F3', 'D5 E5 F5 A5'), ('E1 E2 G2 C3', 'C4 G4 C5', 'E3 G3 C4', 'E5 F5 G5 C6'), ('F1 F2 C3 A3', 'C4 F4 A4', 'F3 A3 C4', 'F5 G5 A5 C6'), ('G1 G2 D3 B3', 'D4 G4 B4', 'G3 B3 D4', 'G5 A5 B5 D6'))
    for k, (br, vo, fi, te) in enumerate(ME):
        b = 16 + 2 * k; bramido(p, T(b), br, 1.0, .85 + .04 * k); tambores(p, T(b), .95, 3); platillo(p, T(b), .22 + .03 * k, 1.1, .3 * (-1) ** k); coro(p, T(b), vo, .9, .38 + .04 * k, .05, .5); ostinato(b, 8, FIG(*fi.split()), .60 + .03 * k, True)
        motivo(b, te, 2, 'consola', .68, 1., 0, .05, .95, pista='consola', brillo=6000, eco=.10); motivo(b, te, 2, 'violines', .62 + .04 * k, 1.35, 0, -.1, .98, brillo=6000, rel=.3); motivo(b, te, 2, 'trompa', .74, 1.5, -12, .15, brillo=3000); motivo(b, te, 2, 'laud', .72, 1.2, 0, .35, 1.4); [tambores(p, T(b + o), v, 2) for o, v in ((.75, .5), (1.5, .7), (1.75, .6))]
    PU = (('A1 A2 E3', 'E4 A4 C5', 'A5 B5 C6 E6'), ('Bb1 Bb2 F3', 'F4 Bb4 D5', 'Bb5 C6 D6 F6'), ('B1 B2 G3', 'G4 B4 D5', 'B5 C6 D6 G6'), ('C#2 C#3 G3', 'G4 Bb4 E5', 'C#6 D6 E6 G6'))
    for k, (br, vo, te) in enumerate(PU):
        b = 24 + k; bramido(p, T(b), br, .72, .9 + .04 * k); tambores(p, T(b), 1., 3); tambores(p, T(b + .5), .6 + .05 * k, 2); platillo(p, T(b), .24, .7, .3 * (-1) ** k); coro(p, T(b), vo, .62, .5 + .03 * k, .03, .25); [arcos(p, T(b + i / 4), w, .7, .08, .4 * (-1) ** i) for i, w in enumerate((br.split()[2], vo.split()[0], vo.split()[1], vo.split()[0]))]
        motivo(b, te, 1, 'consola', .74, 1., 0, .05, .95, pista='consola', brillo=6500, eco=.08); motivo(b, te, 1, 'violines', .74, 1.3, 0, -.1, .95, brillo=6500, rel=.2); motivo(b, te, 1, 'laud', .8, 1.2, 0, .3, 1.4); motivo(b, te, 1, 'trompa', .8, 1.3, -12, .1, brillo=3200)
    ME_ = ('D2 D3 A3|F4 A4 D5|D6', 'Eb2 Eb3 Bb3|G4 Bb4 Eb5|Eb6', 'E2 E3 B3|G4 B4 E5|E6', 'F2 F3 C4|A4 C5 F5|F6', 'F#2 F#3 C#4|A4 C#5 F#5|F#6', 'G2 G3 D4|B4 D5 G5|G6', 'A1 A2 E3 G3|C#5 E5 G5 Bb5|A6')
    for k, x in enumerate(ME_):
        b = 28 + k / 2; br, vo, a = x.split('|'); d = .34 if k < 6 else 2.6; bramido(p, T(b), br, d + .1 if k < 6 else 2.8, .9 + .03 * k); tambores(p, T(b), .85 + .03 * k, 3); platillo(p, T(b), .16 + .02 * k, .5 if k < 6 else 2.4, .4 * (-1) ** k); coro(p, T(b), vo, d, .55, .02, .15)
        tenido(p, T(b), vo + ' ' + a, d, .55 + .02 * k, .02, 6500, rel=.12); [p.pon(T(b) + .045 * j, inst('consola').nota(w, .7, .16, brillo=7000), 1., .1, eco=.1, pista='consola') for j, w in enumerate(vo.split() + [a])]; [p.pon(T(b) + .045 * j, inst('laud').nota(midi(w), .8, .3), 1.1, .3 * (-1) ** j, sala=.3, pista='tema') for j, w in enumerate(vo.split() + [a])]
    redoble(p, T(28), L0 + GOLPE_, .10, .62, Q / 8); retira(p, L0 + GOLPE_, 3.4, .85, 8200, 1.8); p.pon(T(28), desliza(L0 + GOLPE_ - T(28), ((0, 'D4'), (1, 'D6')), lambda x: np.sin(x) + .3 * np.sin(2 * x), ((0, 0), (.4, .35), (1, 1))), .10, nave=.3, pista='aire')
    GO = [(U, 1), *((T(4 * k), 1) for k in (1, 2, 3)), *((T(16 + 2 * k), .75) for k in range(4)), *((T(24 + k), .5) for k in range(4)), (T(28), .5)]
    EQ = [(30, -6), (55, -2), (120, 0), (260, -2), (480, -2), (900, 0), (1600, 3), (3200, 7), (6000, 8), (10000, 5), (16000, 0)]
    canta = bus(p, dict(tema=0, consola=-2, arcos=-3, cuerdas=-13, coro=-10, cursor=-4, piano=-5), sala=1.0, nave=3.2, eco=Q / 2, oscuro=1.7, curva=EQ); pega = bus(p, dict(tambores=2, bronces=-2, grave=-5, platos=-9, redoble=-9, aire=-9), sala=1.1, nave=3.6, oscuro=1.8, curva=[(30, -5), (55, -1), (120, 1), (260, -1), (600, 0), (1500, 3), (4000, 5), (9000, 4), (16000, 0)])
    musica = respira(canta, GO) + pega
    # -- llega Pauli y se estropea hasta la música: el disco se para
    a = int((L0 + GOLPE_ + .05) * SR); m = int(1.15 * SR); u = np.arange(m) / m; pos = a + np.cumsum((1 - u) ** 1.5) ; pa = np.stack([np.interp(pos, np.arange(musica.shape[1]), c) for c in musica]) * (1 - u) ** .7; musica = np.concatenate([musica[:, :a], pa, np.zeros((2, musica.shape[1] - a - m))], 1)

    # -- encima, los sonidos del juego, y después del silencio, el cristal y la rana
    e = Clip(G['FIN1'], U, Q)
    P1 = [(t, a, s) for t, a, s in G['PODERES1']]; FL = {'fx-tesla': .85, 'fx-schrodinger': 1., 'fx-noether': 1.}
    suena_web(e, 0, sucesos('muro')['sones'], .85, menos=('fugaz',))
    for t, a, s in P1[1:4]: suena_web(e, a - s, sucesos(t)['sones'], FL[t], menos=('silba',))
    for t, a, s in P1[4:]:                                                  # los demás ya van lanzados: suena su firma, más baja, y lo que toque en la toma
        k = t[3:]; q = sucesos(t)['sones']; fin = min([x for _, x, _ in P1 if x > a] or [L0]); x = web(k)[:, :int((fin - a + .10) * SR)]; m = int(.09 * SR); x[:, -m:] *= np.linspace(1, 0, m); e.pon(a + .03, x, .8 if fin - a > .7 else .95, pista='web')
        suena_web(e, a - s, [z for z in q if s <= z[0] < s + fin - a - .05], .8)
    e.pon(P1[-1][1] + .03, aire(.75, ((0, 900), (.5, 5200), (1, 7800)), 1., ((0, .2), (.3, 1), (.8, .8), (1, 0)), 5), .55, 0, sala=.3, nave=.3, pista='web')                                        # el haz de Dirac
    PA = sucesos('pauli'); suena_web(e, L0, PA['sones'], 1.); e.pon(L0, web('poder'), .9, pista='web')
    g = np.random.default_rng(77); tg = [L0 + 1.66, L0 + 2.035, L0 + 2.222]
    for j, t in enumerate(tg):                                              # tres golpes en el cristal, cada uno más hondo
        [e.pon(t + abs(x), crujido(g, g.uniform(1500, 4400), g.uniform(.012, .045)), (.85, .7, 1.)[j] * g.uniform(.3, 1), g.uniform(-.7, .7), sala=.35, nave=.35, pista='cristal') for x in np.concatenate([[0, 0, 0], g.exponential(.045 + .02 * j, 7 + 6 * j)])]; e.pon(t, S.madera(240), .8, sala=.4, nave=.3, pista='cristal'); e.pon(t, taiko(1, 74, j), .30 + .1 * j, sala=.3, nave=.3, pista='cristal')
    # el estallido
    for t, tono, v, q in ((R, 1., 1.3, 0), (R + .015, .72, 1.1, -.5), (R + .03, 1.32, .9, .5)): x = web('cristal', tono); e.pon(t, x, v, q, sala=.2, nave=.35, pista='cristal')
    for i in range(70): t = R + .06 + g.beta(1.1, 2.6) * 2.0; k = _tt(g.uniform(.12, .5)); f = g.uniform(1900, 6400); e.pon(t, (np.sin(2 * np.pi * f * k) + .5 * np.sin(2 * np.pi * f * 1.52 * k)) * np.exp(-k / (k[-1] / 5)) * np.minimum(1, k / .0008), .10 * g.uniform(.25, 1) * (1 - (t - R) / 2.6), g.uniform(-.9, .9), sala=.2, nave=.4, pista='cristal')
    tambores(e, R, 1.25, 4, 'golpe'); e.pon(R, subgrave('D1', 1., 1.1, .004, .7, [(0, 19), (.10, 12), (.5, 0)], .55), 2.0, pista='golpe'); bramido(e, R, 'D1 D2 A2 D3', 1.1, 1., 'D1', 'golpe') ; e.pistas['golpe'] = suma(e.pistas.pop('golpe'), e.pistas.pop('grave')); platillo(e, R, .5, 3., 0)
    coro(e, R, 'D4 A4 D5', .7, .5, .04, 1.2)
    e.pon(G['PORTADA1'] + 1.27, web('croa', dura=.95), 1.25, 0, pista='rana')
    # y se queda la noche: el tema en mayor, muy poca cosa, con los grillos y el río
    b0 = R + 1.98; q = .58; L = (('D5', 0, 1.5), ('E5', 1.5, .5), ('F#5', 2, 1), ('A5', 3, 3))
    for w, b, d in L: t = b0 + b * q; [e.pon(t, inst(k).nota(midi(w) + o, v, d * q * 1.5), gg, pn, sala=.2, nave=.4, eco=.2, pista='final') for k, o, v, gg, pn in (('fieltro', 0, .62, 1.2, .05), ('laud', 0, .66, 1.1, -.25), ('cajita', 12, .6, .8, .35))]
    for i, w in enumerate('D3 A3 D4 F#4 A4 F#4 D4 A3 D3 A3 D4 F#4'.split()): e.pon(b0 + i * q / 2, inst('fieltro').nota(w, .42, 1.6), 1., -.15, sala=.2, nave=.3, pista='final')
    tenido(e, b0 - .5, 'D3 A3 F#4 A4', 3.4, .26, 1., 1500, pista='final', rel=1.6); [e.pon(b0 + 4 * q + i * .07, S.cajita(w, v=.6), .13, .5 - .2 * i, nave=.55, eco=.3, pista='final') for i, w in enumerate('A5 D6 F#6 A6 D7'.split())]
    encima = bus(e, dict(web=-1, cristal=0, golpe=4, platos=-7, coro=-6, rana=-3, final=-4), sala=1.2, nave=4.0, eco=.29, oscuro=1.8, curva=[(30, -5), (60, 0), (300, 0), (900, 0), (2000, 3), (5000, 4), (9000, 3), (16000, 0)])
    import piezas; n = encima.shape[1]; noche = piezas.grillos(n, -40) + piezas.rio(n, -44); noche *= np.interp(np.arange(n) / SR, (0, R + .3, R + 2.4, 99), (0, 0, 1, 1))
    PARTES['poderes'] = musica, encima; n = min(musica.shape[1], n); y = np.zeros((2, encima.shape[1])); y[:, :n] += musica[:, :n]; y += encima + noche
    return remata(y, G['FIN1'], -14.5, 1.0), p


GOLPE_ = G['GOLPE']
def hash_(i): return (i * 7919 % 13) / 12
def suma(a, b): return {k: a.get(k, 0) + b.get(k, 0) for k in {*a, *b}}


# ================================================================ 2. En plena partida
# Aquí toca la propia web: el Gaudeamus del examen, la tuna de la ruleta y la escalera del gran salto. A cada poder le pasa a la música lo mismo que a la pantalla.
def bucle(n): x = _abre_mp3(n); return resample_poly(x[:, int(.25 * SR):-int(round((x.shape[1] / SR - round(x.shape[1] / SR - .5) - .25) * SR))], 2, 1, axis=1)
def gira(x, pos):                                                           # lee un bucle en las posiciones que se le digan (segundos), como quien mueve el disco con la mano
    n = x.shape[1]; k = (pos * SR * 2) % n; i = np.floor(k).astype(int); f = k - i; return x[:, i % n] * (1 - f) + x[:, (i + 1) % n] * f


def partida_():
    A, B, C = [a for _, a, _ in G['PARTIDA2']]; D = G['FIN2']; n = int(D * SR); t = np.arange(n) / SR; v = lambda *P: np.interp(t, *zip(*P)); y = np.zeros((2, n)); r1 = 2 ** (2 / 12)      # dos semitonos arriba, el Gaudeamus queda en re, como todo lo demás
    def suma_(x, ritmo, donde, cuando, *nivel): p = np.cumsum(ritmo) / SR; i = int(donde * SR); return gira(x, p - p[i] + cuando) * v(*nivel)
    ex, ru, sa = bucle('examen'), bucle('ruleta'), bucle('salto')
    # el examen: el compás cae con el golpe del poder; después, el agujero negro se traga también la música, cada vez más grave, y vuelve justo para cerrar la frase al acertar
    H = A + 2.86; u = np.clip((t - A - 4.0) / 1.95, 0, 1); z = suma_(ex, r1 * (1 - u ** 1.5), H, 3., (0, 0), (.15, 1), (H - .06, 1), (H, .34), (H + .75, .34), (A + 4.05, 1.1), (A + 5.3, 1.), (A + 5.95, 0)); hondo = filtro(z, 'low', 620, 2); q = np.clip((t - A - 4.2) / 1.3, 0, 1); y += (z * (1 - q) + hondo * 1.5 * q) * 1.25
    E = A + 8.283; y += suma_(ex, np.full(n, r1), E, 47., (0, 0), (A + 6.44, 0), (A + 6.49, 1), (B - .15, 1), (B + .30, 0)) * 1.25
    # la ruleta: Einstein estira el tiempo y el disco se va frenando hasta la mitad justa, una octava más abajo; con la rana recupera el paso y remata
    s_ = t - B; ritmo = np.where(s_ < 2.05, 1, 1 / (1 + np.maximum(0, s_ - 2.05) / 1.85)); ritmo = np.maximum(ritmo, .5); ritmo = np.where(s_ > 8.02, .5 + .62 * np.clip((s_ - 8.02) / .31, 0, 1) ** 1.6, ritmo)
    y += suma_(ru, ritmo, B + 1.16, .75, (0, 0), (B - .28, 0), (B + .05, 1), (B + 1.09, 1), (B + 1.16, .32), (B + 1.95, .32), (B + 2.3, 1), (B + 4., 1.35), (B + 8.31, 1.35), (B + 8.345, 0)) * 1.05
    y += suma_(ru, np.full(n, 1.), B + 8.333, 9., (0, 0), (B + 8.318, 0), (B + 8.330, 1.1), (C - .15, 1.1), (C + .30, 0)) * 1.05
    # el gran salto: mientras dura el espejo, la melodía suena del revés
    s_ = t - C; ritmo = np.interp(s_, (0, 2.20, 2.30, 3.60, 3.68, 99), (1, 1, -1, -1, 1, 1)); y += suma_(sa, ritmo, C, .10, (0, 0), (C - .2, 0), (C + .25, 1), (C + 1.29, 1), (C + 1.36, .34), (C + 2.1, .34), (C + 2.35, 1.1), (C + 7.4, 1.1), (C + 7.7, .7), (C + 10.4, .5), (C + 10.75, 0)) * 1.5

    e = Clip(D, 0., 1.)
    suena_web(e, A, sucesos('agujero')['sones'], 1.); suena_web(e, B, sucesos('lenta')['sones'], 1.); suena_web(e, C, sucesos('espejo')['sones'], 1.)
    for h, sb, g in ((H, 'D1', 1.), (B + 1.16, 'D1', .9), (C + 1.36, 'D1', .95)): bramido(e, h, 'D2 A2 D3', 1.25, .85 * g, sb); tambores(e, h, 1.15 * g, 4); platillo(e, h, .30 * g, 1.5); retira(e, h - .02, .55, .42 * g)
    # la estrella se hunde
    h = A + 4.45; tambores(e, h, 1., 3); e.pon(h, subgrave('D1', 1., 1.9, .004, .6, [(0, 14), (.12, 2), (1.9, -9)], .55), 1.5, pista='grave'); e.pon(h - .5, desliza(.5, ((0, 'D5'), (1, 'D3')), lambda x: np.sin(x) + .3 * np.sin(2 * x), ((0, 0), (.8, 1), (1, .2))), .07, nave=.4, pista='aire')
    [una(e, A + 6.47 + .055 * i, 'celesta', w, .5 + .04 * i, .5, -.5 + .2 * i, 1., nave=.5, pista='luz') for i, w in enumerate('D5 F#5 A5 D6 F#6'.split())]
    [una(e, E + .05 * i, 'laud', w, .7, 1.2, -.3 + .15 * i, 1.1, pista='luz') for i, w in enumerate('D3 A3 D4 F#4 A4'.split())]
    # la rueda se para en la rana
    e.pon(B + 7.62, web('croa', dura=.95), 1., .1, pista='rana'); tambores(e, B + 8.333, .55, 2); [una(e, B + 8.333 + .03 * i, 'guitarra', w, .62, .7, -.25 + .1 * i, 1.2, pista='luz') for i, w in enumerate('D3 A3 D4 F#4 A4 D5'.split())]
    # el espejo se rompe
    h = C + 3.65; tambores(e, h, .8, 3); e.pon(h, subgrave('D1', .9, .9, .004, .5, [(0, 12), (.1, 0)], .5), 1.1, pista='grave')
    # y el salto: los tambores cada vez más juntos, hasta llegar arriba
    a = C + 7.5; tambores(e, a, .9, 3); platillo(e, a, .25, 2.)
    for o, w in ((.9, .5), (1.5, .55), (1.95, .6), (2.3, .65), (2.55, .7), (2.75, .75), (2.92, .8), (3.06, .85)): tambores(e, a + o, w, 2)
    redoble(e, a + 1.6, a + 3.2, .04, .42, .08); retira(e, a + 3.23, 1.9, .55, 7600, 2.2)
    for i, w in enumerate('D4 E4 F#4 A4 B4 D5 E5 F#5 A5 B5 D6'.split()): arcos(e, a + .25 + 3.0 * (i / 11) ** .92, w, .5 + .03 * i, .16, .4 * (-1) ** i)
    h = C + 10.75; tambores(e, h, 1.5, 4); bramido(e, h, 'D2 A2 D3 F#3', 1.7, 1.25, 'D1'); platillo(e, h, .6, 2.6); coro(e, h, 'D4 F#4 A4 D5', 1.1, .66, .04, 1.3); tenido(e, h, 'D4 A4 D5 F#5 A5', 1.2, .6, .02, 6000, rel=.7)
    for i, w in enumerate('D5 E5 F#5 A5 D6'.split()): b = h + .30 + (0, .24, .32, .48, .72)[i]; e.pon(b, S.cajita(w, v=.8), .24, .4 - .2 * i, nave=.5, eco=.2, pista='luz'); una(e, b, 'laud', midi(w) - 12, .7, .8, .2, 1.1, pista='luz')
    encima = bus(e, dict(web=1, tambores=3, bronces=-1, grave=-3, platos=-7, aire=-7, redoble=-9, luz=-4, rana=-3, arcos=-7, coro=-6, cuerdas=-8), sala=1.1, nave=3.6, eco=.24, oscuro=1.8, curva=[(30, -4), (55, -1), (120, 0), (600, 0), (1500, 2), (4000, 4), (9000, 3), (16000, 0)])
    w = np.zeros((2, encima.shape[1])); w[:, :n] = fcirc(y, tonos(n, [(30, -9), (70, -6), (140, -3), (300, -1), (600, 0), (1500, 4), (3500, 6), (8000, 4), (16000, 0)])) * dB(4.5); PARTES['partida'] = w, encima; return remata(w + encima, D, -14.5, .8), e


# ================================================================ 3. Veinticuatro caras nuevas
# Una marcha que da un compás a cada cual. La caja no para, y cada cuatro caras se suma alguien, hasta que llega el agujero negro y se lo lleva todo.
def caras_():
    M = 24.; q = .5; F = G['FIN']; p = Clip(M + 3.2, 1., q); T = p.t; TE = ('D5:1.5 E5:.5 F#5:1 A5:1 G5:.75 F#5:.25 E5:.5 D5:.5 E5:1.5 A4:.5', 'D5:1.5 E5:.5 F#5:1 A5:1 B5:.75 A5:.25 G5:.5 F#5:.5 E5:.5 F#5:.5 D5:1', 'G5:1.5 F#5:.5 E5:1 B4:1 F#5:1.5 E5:.5 D5:1 A4:1', 'G5:1.5 A5:.5 B5:1 D6:1 C#6:.75 B5:.25 A5:.5 G5:.5 A5:2', 'D5:1.5 E5:.5 F#5:1 A5:1 D6:.75 C#6:.25 B5:.5 A5:.5 G5:.5 B5:.5 A5:1', 'E5:1.5 F#5:.5 G#5:1 B5:.97')
    AR = 'D A2 F#3 A3|D A2 F#3 A3|G2 D3 G3 B3|A2 E3 G3 C#4|D A2 F#3 A3|D A2 F#3 A3|G2 D3 G3 B3|A2 E3 G3 C#4|G2 D3 G3 B3|E2 B2 G3 B3|B2 F#3 A3 D4|D A2 F#3 A3|G2 D3 G3 B3|G2 D3 B3 D4|A2 E3 G3 C#4|A2 E3 A3 C#4|D A2 F#3 A3|F#2 D3 A3 D4|G2 D3 G3 B3|A2 E3 G3 C#4|E2 B2 G#3 B3|G#2 E3 B3 E4'.replace('|D ', '|D2 ').replace('D A2', 'D2 A2', 1).split('|')
    # -- el rótulo, y a formar
    t = .17; tambores(p, t, .9, 3); bramido(p, t, 'D2 A2 D3', .7, .6, 'D1'); platillo(p, t, .22, 1.); [una(p, t, k, w, .7, .6, x, 1.1, pista='madera') for k, w, x in (('laud', 'D4', -.2), ('laud', 'A4', .1), ('laud', 'D5', .3))]
    for i, o in enumerate((.42, .54, .66, .72, .78, .84, .90, .95)): p.pon(o, parche_(i), .16 + .03 * i, .12, sala=.35, pista='caja')
    # -- la caja: uno y y-a dos y, y a la vuelta un redoble
    R1 = ((0, 1), (.5, .55), (.75, .5), (1, .85), (1.5, .55)); R2 = ((0, 1), (.5, .55), (.75, .5), (1, .85), (1.25, .5), (1.5, .6), (1.625, .5), (1.75, .62), (1.875, .55))
    for k in range(22):
        for o, v in (R1, R2)[k % 2]: p.pon(T(2 * k + o), parche_(k * 7 + int(o * 8)), (.13 + .40 * (k / 21) ** 1.25) * v, .12, sala=.35, nave=.08, pista='caja')
    # -- el bajo y los acordes en pizzicato; desde la mitad, con timbal, y al final, con todo el metal
    for k in range(22):
        a = AR[k].split(); f = k / 21; b = 2 * k
        for o, w in ((0, a[0]), (1, a[1])): una(p, T(b + o), 'pizz', w, .42 + .36 * f, .3, -.2, 1.3, pista='pizz', nave=.12); k > 3 and una(p, T(b + o), 'contrabajo', midi(w) - (12 if midi(w) > 43 else 0), .5 + .3 * f, .30, 0, 1.1, pista='bajo', nave=.05)
        for o in (.5, 1.5): [una(p, T(b + o), 'pizz', w, .30 + .34 * f, .2, .15 * j, 1., pista='pizz', nave=.12) for j, w in enumerate(a[2:])]
        if k >= 8: tambores(p, T(b), .26 + .045 * (k - 8), 1 if k < 12 else 3); k % 2 and tambores(p, T(b + 1.5), .20 + .03 * (k - 8), 1)
        if k >= 12: tenido(p, T(b), ' '.join(a[2:]) + ' ' + ' '.join(nota_(midi(w) + 12) for w in a[2:]), .95, .22 + .035 * (k - 12), .06, 2600 + 160 * (k - 12), rel=.35, nave=.35)
        if k >= 16: bramido(p, T(b), ' '.join((a[0], a[1], a[2])), .8, .42 + .06 * (k - 16), nota_(midi(a[0]) - (12 if midi(a[0]) > 40 else 0))); coro(p, T(b), ' '.join(nota_(midi(w) + 12) for w in a[2:]), .85, .28 + .05 * (k - 16), .04, .5)
        if k % 4 == 0 and k: platillo(p, T(b), .12 + .016 * k, 1.4, .3 * (-1) ** (k // 4))
        if k >= 16: [arcos(p, T(b + i / 4), (a[1:] + [a[2]])[i % 4], .38 + .04 * (k - 16) * (1 if i % 2 == 0 else .7), .08, .5 * (-1) ** i) for i in range(8)]
    # -- la melodía va pasando de mano en mano
    def voz(s_, k, v, gan, tr=0, pan=0., liga=.98, nave=.28, pista='tema', **o): p.canta(8 * s_, TE[s_], k, v, liga, tr=tr, pista=pista, pan=pan, sala=.25, nave=nave, hum=.004, gan=gan, **o)
    voz(0, 'clarinete', .52, 1.3, -12, -.1); voz(0, 'fieltro', .30, .7, -12, .2, 1.2)
    voz(1, 'flauta', .62, 1.3, 0, .15); voz(1, 'laud', .62, 1.1, 0, -.25, 1.2); voz(1, 'clarinete', .40, .7, -12, -.1)
    voz(2, 'acordeon', .46, 1.2, 0, .1, brillo=3600); voz(2, 'laud', .55, .8, -12, -.3, 1.2); voz(2, 'celesta', .55, .9, 12, .35, 1.2)
    voz(3, 'violines', .55, 1.25, 0, -.15, brillo=4800); voz(3, 'trompa', .62, 1.3, -12, .15, brillo=2400); voz(3, 'flauta', .5, .7, 0, .3)
    for s_, g in ((4, 1.), (5, 1.1)): voz(s_, 'violines', .66, 1.25 * g, 0, -.15, brillo=6000); voz(s_, 'violines', .56, .85 * g, 12, .1, brillo=6500); voz(s_, 'trompa', .78, 1.4 * g, -12, .15, brillo=3000); voz(s_, 'consola', .6, .55 * g, 0, 0, brillo=6000); voz(s_, 'glock', .55, .5 * g, 12, .35, 1.3)
    redoble(p, T(40), T(44), .06, .42, q / 8); retira(p, T(44) - .01, 1.6, .7, 7600, 2.)
    EQ = [(30, -6), (55, -2), (120, 0), (260, -1), (480, -1), (900, 0), (1600, 3), (3200, 6), (6000, 7), (10000, 4), (16000, 0)]
    canta = bus(p, dict(tema=0, madera=-4, pizz=-5, bajo=-6, cuerdas=-9, coro=-9, arcos=-9), sala=1.0, nave=2.6, oscuro=1.7, curva=EQ); pega = bus(p, dict(tambores=0, bronces=-4, grave=-7, platos=-9, caja=-3, redoble=-9, aire=-8), sala=1.1, nave=2.8, oscuro=1.8, curva=[(30, -5), (55, -1), (120, 1), (260, -1), (600, 0), (1500, 3), (4000, 5), (9000, 4), (16000, 0)])
    # -- Oppenheimer: un golpe, y la orquesta entera se va por el agujero
    a = int((T(44) + .012) * SR); m = int(.95 * SR); u = np.arange(m) / m
    def traga(x): z = np.cumsum((1 - u) ** 1.25) + a; w = np.stack([np.interp(z, np.arange(x.shape[1]), c) for c in x]) * (1 - u) ** .55; return np.concatenate([x[:, :a], w, np.zeros((2, x.shape[1] - a - m))], 1)
    marcha = traga(canta + pega)

    e = Clip(G['FIN3'], 0., 1.); h = T(44); N = G['NUEVOS'][1:]
    tambores(e, h, 1.25, 4, 'golpe'); e.pon(h, subgrave('D1', 1., 1.2, .004, .5, [(0, 16), (.12, 5), (1.1, -7)], .55), 2., pista='golpe'); platillo(e, h, .4, 1.4)
    for i, (k, a_) in enumerate(N):                                         # la firma de cada cual, y lo que suene en su toma
        fin = N[i + 1][1] if i + 1 < len(N) else F; x = web(k, 2 ** (2 / 12) if 20 <= i < 22 else 1.)[:, :int((fin - a_ + .12) * SR)]; m = int(.16 * SR); x[:, -m:] *= np.linspace(1, 0, m); e.pon(a_ + .02, x, .62 if i < 16 else .8, .0, pista='firmas'); d = G['DESDE'][k]; suena_web(e, a_ - d, [z for z in sucesos('nu-' + k)['sones'] if d - .02 <= z[0] < d + fin - a_ - .05], .8)
    # -- Hawking: del agujero vuelve a salir la luz
    h = T(46); e.pon(h - .1, subgrave('D1', .7, 1.7, .5, .3, calor=.5), 1., pista='grave'); [una(e, h + .1, 'coro' if midi(w) < 64 else 'uh', w, .46, 1.75, x, 1.1, nave=.9, pista='coro', atq=.5, rel=.5, din=((0, .15), (1, 1)), brillo=2600) for w, x in (('D3', 0), ('A3', -.4), ('D4', .3), ('F#4', -.2), ('A4', .4), ('D5', 0))]
    [una(e, h + .1, 'violines_s' if midi(w) > 66 else 'violas', w, .42, 1.75, x, 1., nave=.5, pista='cuerdas', atq=.6, rel=.3, din=((0, .1), (1, 1)), brillo=4200) for w, x in (('A3', -.4), ('F#4', .3), ('D5', -.2), ('A5', .2))]
    for i in range(22): u = i / 21; una(e, h + .25 + 1.6 * u ** .8, 'celesta', 'D5 A5 F#5 D6 A5 F#6 D6 A6'.split()[i % 8], .25 + .5 * u, .5, .7 * (-1) ** i * (1 - u), .8, nave=.6, pista='luz')
    redoble(e, h + .8, h + 1.98, .03, .5, .0625); retira(e, F - .01, 1.3, .6, 7800, 2.2)
    # -- la foto: un tachán, todos quietos, «croa», y el fogonazo
    h = F; tambores(e, h, 1.1, 4, 'golpe'); bramido(e, h, 'D2 A2 D3 F#3', .55, .8, 'D1'); platillo(e, h, .42, 1.1); tenido(e, h, 'D4 F#4 A4 D5 F#5 A5', .42, .7, .01, 6000, rel=.2); coro(e, h, 'D4 F#4 A4', .4, .5, .02, .25); [una(e, h + .03 * i, 'laud', w, .8, .6, .1 * i, 1.2, pista='luz') for i, w in enumerate('D4 A4 D5 F#5'.split())]
    for i, w in enumerate('A4 A#4 B4 C5 C#5'.split()): una(e, h + .62 + .185 * i, 'pizz', w, .34 + .05 * i, .12, -.3 + .15 * i, 1.3, pista='luz', nave=.15); i % 2 == 0 and una(e, h + .62 + .185 * i, 'pizz', midi(w) - 24, .4, .12, 0, 1.2, pista='luz', nave=.15)
    e.pon(h + G['CROA'], web('croa', dura=.95), 1.25, .1, pista='rana')
    h = F + G['FLASH'] - .067; g = np.random.default_rng(8); z = _tt(1.5); e.pon(h, filtro(g.standard_normal(z.size), 'band', [300, 9000]) * np.exp(-z / .16) * np.minimum(1, z / .003), .8, 0, sala=.4, nave=.35, pista='flash'); e.pon(h, filtro(g.standard_normal(z.size), 'low', 420, 2) * np.exp(-z / .10) * np.minimum(1, z / .004), 1.5, 0, sala=.3, pista='flash')
    for o, f, v in ((-.045, 2100, .4), (.03, 1300, .35)): e.pon(h + o, S.madera(f), v, .1, sala=.25, pista='flash')
    e.pon(F + G['VIVE'] + .12, web('croa', dura=.95), 1.15, .1, pista='rana')
    encima = bus(e, dict(web=-4, firmas=-5, golpe=2, platos=-9, grave=-6, bronces=-3, tambores=0, coro=-6, cuerdas=-7, luz=-4, redoble=-9, aire=-8, rana=-1, flash=3), sala=1.1, nave=3.4, oscuro=1.8, curva=[(30, -4), (55, -1), (120, 0), (600, 0), (1500, 2), (4000, 4), (9000, 3), (16000, 0)])
    # -- la foto ya es vieja: suena en un gramófono, y cuando la rana guiña el ojo se abre a todo color
    v0, v1 = F + G['FLASH'] + .42, F + G['VIVE'] + .05; k = (v1 - v0) / 4; d = Clip(G['FIN3'], v0, k); L = 'D5:1.5 E5:.5 F#5:1 A5:1 B5:.75 A5:.25 G5:.5 F#5:.5 E5:.5 F#5:.5 D5:2.6'
    d.canta(0, L, 'violines', .5, .98, pista='tema', sala=.3, nave=.2, hum=.006, brillo=5200); d.canta(0, L, 'laud', .6, 1.2, pista='tema', sala=.3, nave=.2, pan=.2, hum=.006); d.canta(4, 'B5:.75 A5:.25 G5:.5 F#5:.5 E5:.5 F#5:.5 D5:2.6', 'trompa', .5, .98, tr=-12, pista='tema', sala=.25, nave=.3, pan=-.2)
    for b, a_ in enumerate('D2 A3 D4 F#4|A2 A3 D4 F#4|D2 A3 D4 F#4|F#2 A3 D4 F#4|G2 B3 D4 G4|D2 A3 D4 F#4|A2 G3 C#4 E4|D2 A3 D4 F#4'.split('|')): z = a_.split(); una(d, d.t(b), 'pizz', z[0], .55, .3, 0, 1.4, pista='acompaña'); [una(d, d.t(b + .5), 'guitarra', w, .45, .22, .1 * j, 1., pista='acompaña') for j, w in enumerate(z[1:])]
    [d.pon(d.t(7.3) + .08 * i, S.cajita(w, v=.7), .2, .5 - .2 * i, nave=.5, pista='brillos') for i, w in enumerate('A5 D6 F#6 A6 D7'.split())]; tenido(d, d.t(4), 'D3 A3 D4 F#4', 2.3, .3, .25, 2600, pista='colchón'); d.pon(d.t(4), subgrave('D1', .6, 1.6, .02, 1., calor=.5), .9, pista='grave')
    r = bus(d, dict(tema=0, acompaña=-4), sala=.9, nave=2., oscuro=1.8); co = bus(d, {'tema': 0, 'acompaña': -4, 'brillos': -8, 'colchón': -10, 'grave': -4}, sala=1.1, nave=3.2, oscuro=1.8, curva=EQ); n = r.shape[1]; tt = np.arange(n) / SR
    lento = tt + .0035 * np.sin(2 * np.pi * .56 * tt); r = np.stack([np.interp(lento * SR, np.arange(n), c) for c in np.stack([r.mean(0)] * 2)]); r = filtro(filtro(r, 'high', 420, 3), 'low', 2900, 4); r = np.tanh(r / np.abs(r).max() * 2.2) * np.abs(r).max() * .9; import piezas; r = r * dB(-1.5) + piezas.chasquidos(n, -38); x = np.clip((tt - v1 + .03) / .10, 0, 1); g_ = np.interp(tt, (0, v0 - .32, v0 - .25, 99), (0, 0, 1, 1)); foto = (r * (1 - x) + co * x) * g_
    PARTES['caras'] = marcha, encima; y = np.zeros((2, encima.shape[1])); m = min(marcha.shape[1], y.shape[1]); y[:, :m] += marcha[:, :m]; y += encima; m = min(foto.shape[1], y.shape[1]); y[:, :m] += foto[:, :m] * dB(3)
    return remata(y, G['FIN3'], -14.5, .9), p


def nota_(m): return 'C C# D Eb E F F# G Ab A Bb B'.split()[m % 12] + str(m // 12 - 1)
PARTES = {}                                                                 # lo que canta y lo que pega, por separado: para medir
CLIPS = {'poderes': poderes_, 'partida': partida_, 'caras': caras_}
if __name__ == '__main__':
    os.makedirs(sys.argv[1], exist_ok=True)
    for k in sys.argv[2:] or CLIPS: y, _ = CLIPS[k](); guarda(y, f'{sys.argv[1]}/{k}.wav'); print(f'{k}: {y.shape[1] / SR:.2f} s, {sonoridad(y):.1f} LUFS, pico {20 * np.log10(np.abs(y).max()):.1f} dB', flush=True)
    if os.environ.get('MIDE'):
        for k, (a, b) in PARTES.items(): print(k, 'por segundos, lo que canta / lo que pega:', ' '.join(f'{i}:{sonoridad(a[:, i * SR:(i + 1) * SR]):.0f}/{sonoridad(b[:, i * SR:(i + 1) * SR]):.0f}' for i in range(int(min(a.shape[1], b.shape[1]) / SR) - 1)))
