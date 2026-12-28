# Un sintetizador pequeño, de sabor chiptune, en estéreo a 48 kHz. Todo sale de fórmulas: no hay ni una muestra grabada.
import re, wave, numpy as np
from functools import lru_cache
from numba import njit
from scipy.signal import butter, sosfilt, fftconvolve, resample_poly

SR = 48000
_pc = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}


def midi(s):                                                              # 'Bb4' → 70
    m = re.fullmatch(r'([A-G])([#b]*)(-?\d)', s); return _pc[m[1]] + m[2].count('#') - m[2].count('b') + 12 * (int(m[3]) + 1)


def hz(s): return 440 * 2 ** (((s if not isinstance(s, str) else midi(s)) - 69) / 12)


# ---- piezas sueltas
def filtro(x, tipo, f, orden=2): return sosfilt(butter(orden, f, tipo, fs=SR, output='sos'), x)


_az = np.random.default_rng(7)
def ruido(n): return _az.standard_normal(n)


def env(n, a=.005, d=.25, s=.6, r=.08, g=None):                            # ataque, caída, sostenido y suelta; g: segundos hasta soltar
    t = np.arange(n) / SR; g = n / SR - r if g is None else g; e = np.where(t < a, .5 - .5 * np.cos(np.pi * np.minimum(t / a, 1)), s + (1 - s) * np.exp(-np.maximum(t - a, 0) * 3 / d))
    e = e * np.where(t > g, np.exp(-np.maximum(t - g, 0) * 5 / r), 1); k = min(n, int(.004 * SR)); e[-k:] *= np.linspace(1, 0, k); return e


def estante(x, tipo, f, dB):                                               # sube o baja los graves («bajo») o los agudos («alto») desde f
    A = 10 ** (dB / 40); w = 2 * np.pi * f / SR; k = np.cos(w); a = np.sin(w) / 2 * np.sqrt(2); r = 2 * np.sqrt(A) * a; g = 1 if tipo == 'bajo' else -1
    b = [A * ((A + 1) - g * (A - 1) * k + r), g * 2 * A * ((A - 1) - g * (A + 1) * k), A * ((A + 1) - g * (A - 1) * k - r)]; q = [(A + 1) + g * (A - 1) * k + r, -g * 2 * ((A - 1) + g * (A + 1) * k), (A + 1) + g * (A - 1) * k - r]
    return sosfilt(np.array([[*b, *q]]) / q[0], x)


def nom(m): return 'C C# D Eb E F F# G Ab A Bb B'.split()[m % 12] + str(m // 12 - 1)


@lru_cache(None)
def tabla(tipo, nh, N=2048):                                              # una vuelta de onda con los armónicos justos: así no hay aliasing
    x = np.arange(N) / N; y = np.zeros(N)
    for k in range(1, nh + 1):
        if tipo.startswith('p'): a, f = 2 / (k * np.pi) * np.sin(np.pi * k * float(tipo[1:]) / 100), np.cos
        elif tipo == 'tri': a, f = (8 / np.pi ** 2 * (-1) ** ((k - 1) // 2) / k ** 2 if k % 2 else 0), np.sin
        elif tipo == 'sierra': a, f = 2 / np.pi * (-1) ** (k + 1) / k, np.sin
        else: a, f = float(k == 1), np.sin
        if a: y += a * np.sinc(k / (nh + 1)) * f(2 * np.pi * k * x)
    return y / np.abs(y).max()


@njit(fastmath=True, cache=True)
def _osc(tab, f, p):
    N = tab.size; y = np.empty(f.size); p = p * N
    for i in range(f.size):
        k = int(p); y[i] = tab[k] + (tab[(k + 1) % N] - tab[k]) * (p - k); p += f[i] * N / 48000
        while p >= N: p -= N
    return y


def osc(tipo, f, n=None, fase=0.):
    f = np.full(n, float(f)) if np.isscalar(f) else f; return _osc(tabla(tipo, max(1, int(15500 / f.max()))), f, fase)


def curva(f0, n, vib=0., tarda=.25, vel=5.3, desde=0., tdesde=.05):       # la afinación de una nota: vibrato que llega tarde y entrada deslizada (en semitonos)
    t = np.arange(n) / SR; return f0 * 2 ** ((vib * np.clip((t - tarda) / .25, 0, 1) * np.sin(2 * np.pi * vel * t) + desde * np.exp(-t / tdesde * 3)) / 12)


# ---- instrumentos: devuelven una nota en mono, o en estéreo si ya vienen abiertos
def voz(s, dur, brillo=4600, duty=25, vib=.16, desde=0.):                 # la melodía: dos pulsos casi iguales y un triángulo debajo
    n = int((dur + .16) * SR); f = curva(hz(s), n, vib, desde=desde); x = .5 * osc(f'p{duty}', f * 1.0016) + .5 * osc(f'p{duty}', f / 1.0016, fase=.37) + .55 * osc('tri', f)
    return filtro(x, 'low', brillo) * env(n, .008, .5, .66, .12, dur) * .8


def flauta(s, dur, vib=.13):                                               # flauta dulce: casi un seno, con algo de aire
    f0 = hz(s); n = int((dur + .1) * SR); f = curva(f0, n, vib, .18, 4.9, -.35, .06); a = filtro(ruido(n), 'band', [f0 * .9, min(f0 * 3.2, 15000)]) * .05
    x = osc('seno', f) + .20 * osc('seno', f * 2) + .13 * osc('seno', f * 3) + .03 * osc('seno', f * 5); return (x * .62 + a * (1 + 3 * np.exp(-np.arange(n) / SR / .02))) * env(n, .028, .3, .86, .07, dur)


def cajita(s, dur=0, v=1.):                                                # caja de música
    f = hz(s); T = 1.5 * (440 / f) ** .45; n = int(min(4.5, T * 3.2) * SR); t = np.arange(n) / SR; x = np.sin(2 * np.pi * f * t) * np.exp(-t / T * 2.4) + .30 * v * np.sin(2 * np.pi * f * 2.003 * t) * np.exp(-t / T * 5)
    if f * 5.42 < 19000: x += .13 * v * np.sin(2 * np.pi * f * 5.42 * t) * np.exp(-t / .05)
    return x * np.minimum(1, t / .0012) * np.minimum(1, (n / SR - t) / .02) * .62


@njit(fastmath=True, cache=True)
def _cuerda(x, L, apaga, brillo):
    n = x.size; y = np.zeros(n); k = int(L); a = L - k; u = 0.
    for i in range(n):
        v = x[i]
        if i > k + 1: w = y[i - k] * (1 - a) + y[i - k - 1] * a; u = brillo * w + (1 - brillo) * u; v += apaga * u
        y[i] = v
    return y


def cuerda(s, dur, vive=1.6, brillo=.55, pua=.17):                         # cuerda pulsada (Karplus y Strong): laúd, o pizzicato si vive poco
    f = hz(s); n = int((min(dur, vive) + .5) * SR); L = SR / f - (1 - brillo) / brillo; m = int(SR / f); e = np.zeros(n); q = filtro(ruido(m * 2), 'low', min(9000, 2200 + f * 5))[-m:]; e[:m] = q - q.mean(); d = max(1, int(pua * m)); e[d:] -= .85 * e[:-d].copy()
    y = _cuerda(e, L, .5 ** (1 / (f * vive * .34)), brillo); y = filtro(y, 'high', 60); t = np.arange(n) / SR; return y / (np.abs(y[:SR // 5]).max() + 1e-9) * np.where(t > dur, np.exp(-(t - dur) / .06), 1) * np.minimum(1, (n / SR - t) / .02) * (.5 - .5 * np.cos(np.pi * np.minimum(1, t / .0016))) * .8


def bajo(s, dur, brillo=720):                                              # triángulo con un pulso filtrado, para que se oiga también en un móvil
    n = int((dur + .09) * SR); f = curva(hz(s), n, 0, desde=.5, tdesde=.02); x = .9 * osc('tri', f) + filtro(osc('p50', f), 'low', brillo) * .55; return np.tanh(x * 1.2) * env(n, .006, .5, .72, .07, dur) * .72


def colchon(S, dur, brillo=1150, sube=.45, baja=.9):                       # acorde de fondo, ancho y blando: tres sierras por nota
    n = int((dur + baja) * SR); t = np.arange(n) / SR; y = np.zeros((2, n))
    for j, s in enumerate(S):
        f = hz(s)
        for c, (l, r) in ((-6.5, (.95, .25)), (.4, (.6, .6)), (6.8, (.25, .95))): x = osc('sierra', f * 2 ** (c / 1200 + .0004 * np.sin(2 * np.pi * (.21 + .07 * j) * t + c)), fase=float(_az.random())); y[0] += l * x; y[1] += r * x
    e = env(n, min(sube, dur * .6), 1.5, .85, baja, dur); return np.stack([filtro(q, 'low', brillo) for q in y]) * e * .30 / len(S) ** .6


def pizca(s, dur=.12, duty=12.5, brillo=5200):                             # arpegio de consola: pulso estrecho que se apaga enseguida
    n = int((dur + .22) * SR); return filtro(osc(f'p{duty}', hz(s), n), 'low', brillo) * env(n, .003, dur * 2.2, .0, .1, dur) * .55


# percusión
def _t(d): return np.arange(int(d * SR)) / SR
def bombo(v=1): t = _t(.34); return (np.sin(2 * np.pi * (56 * t + 120 * .026 * (1 - np.exp(-t / .026)))) * np.exp(-t / .085) + .10 * ruido(t.size) * np.exp(-t / .003)) * np.minimum(1, t / .001) * np.minimum(1, (.34 - t) / .02)
def escobilla(v=1): t = _t(.24); return filtro(ruido(t.size), 'band', [900, 7200]) * (np.exp(-t / .045) * .8 + .25 * np.exp(-t / .09)) * np.minimum(1, t / .003) * .42 + np.sin(2 * np.pi * 186 * t) * np.exp(-t / .035) * .28
def plato(v=1, d=.035): t = _t(d * 6 + .02); return filtro(ruido(t.size), 'high', 7600, 4) * np.exp(-t / d) * np.minimum(1, t / .001) * .34
def maraca(v=1): t = _t(.09); return filtro(ruido(t.size), 'band', [4800, 11500]) * np.sin(np.pi * np.minimum(t / .085, 1)) ** 1.6 * .34
def madera(f=880): t = _t(.09); return (np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 1.51 * t)) * np.exp(-t / .014) * np.minimum(1, t / .0006) * .6
def tamboril(v=1): t = _t(.42); return (np.sin(2 * np.pi * (128 * t + 40 * .03 * (1 - np.exp(-t / .03)))) * np.exp(-t / .11) + .35 * np.sin(2 * np.pi * 247 * t) * np.exp(-t / .05) + filtro(ruido(t.size), 'band', [300, 2600]) * np.exp(-t / .02) * .35) * np.minimum(1, t / .001) * .8
def pandereta(v=1):
    t = _t(.26); x = sum(np.sin(2 * np.pi * f * t + k) for k, f in enumerate((5320, 6740, 7910, 9130, 10480))) * .10 + filtro(ruido(t.size), 'high', 6500, 4) * .5; return x * (np.exp(-t / .028) + .22 * np.exp(-t / .09)) * np.minimum(1, t / .001) * .36
def choque(d=1.5):                                                         # plato grande
    t = _t(d * 2.4); x = filtro(ruido(t.size), 'high', 2600) * .7 + sum(np.sin(2 * np.pi * f * t + 3 * k) for k, f in enumerate((3170, 4230, 5410, 6890, 8350))) * .05; return x * (np.exp(-t / d * 2.2) * .8 + .4 * np.exp(-t / .05)) * np.minimum(1, t / .002) * np.minimum(1, (d * 2.4 - t) / .1) * .3
def soplo(d, f0=300, f1=5200, forma=2.2):                                  # aire que sube
    n = int(d * SR); x = ruido(n); y = np.zeros(n); B = 960; F = f0 * (f1 / f0) ** np.linspace(0, 1, n // B + 2)
    for k, f in enumerate(F[:-1]):
        i = max(0, k * B - B); z = filtro(x[i:(k + 1) * B + B], 'band', [f * .7, min(f * 1.5, 20000)]); w = np.hanning(2 * B); q = z[-3 * B:] if False else z; o = q[k * B - i:k * B - i + 2 * B]; y[k * B:k * B + o.size] += o * w[:o.size]
    u = np.arange(n) / n; return y * u ** forma * np.minimum(1, (1 - u) / .02) * 1.1
def grillo(rng, dur):                                                      # un grillo: trinos de tres golpes, sin prisa
    n = int(dur * SR); y = np.zeros(n); f = 4300 * rng.uniform(.94, 1.1); t = rng.uniform(0, .6)
    while t < dur - .2:
        for k in range(3):
            u = _t(.022); i = int((t + k * .034) * SR); y[i:i + u.size] += np.sin(2 * np.pi * f * u) * np.sin(np.pi * u / .022) ** 2 * (.7 + .3 * (k == 1))
        t += rng.uniform(.52, .86) + (rng.random() < .12) * rng.uniform(.8, 1.6)
    return y
def croac(s='A3', v=1., corto=False):                                      # «croa»: un gorjeo grave entre dos notas, con la boca que se abre de la o a la a
    f = hz(s); y = []
    for d, a, b, F1, F2, g in ((.13, 1.0, .86, 430, 860, .7), (.05, 0, 0, 1, 1, 0), (.24 if not corto else .15, 1.12, .80, 720, 1280, 1.)):
        n = int(d * SR); t = np.arange(n) / SR
        if not g: y.append(np.zeros(n)); continue
        q = osc('p18', f * (a + (b - a) * t / d) * np.where(np.sin(2 * np.pi * 27 * t) > 0, 1, .749)); z = filtro(q, 'band', [F1 * .72, F1 * 1.38]) * 1.3 + filtro(q, 'band', [F2 * .8, F2 * 1.25]) * .9 + filtro(q, 'low', 300) * .25; y.append(z * (.62 + .38 * np.sin(2 * np.pi * 27 * t - 1)) * np.sin(np.pi * np.clip(t / d, 0, 1) ** .6) * g)
    return np.concatenate(y) * v


# ---- la mesa de mezclas
def sala(rt, corte=5200, pre=.018, semilla=1):                             # reverberación: ruido que se apaga, antes por los agudos
    g = np.random.default_rng(semilla); n = int(rt * 1.25 * SR); t = np.arange(n) / SR; y = []
    for _ in range(2):
        x = g.standard_normal(n); z = filtro(x, 'band', [170, 700]) * np.exp(-6.9 * t / (rt * 1.08)) + filtro(x, 'band', [700, 2600]) * np.exp(-6.9 * t / rt) + filtro(x, 'band', [2600, corte * 1.6]) * np.exp(-6.9 * t / (rt * .5)) * .75
        z *= np.minimum(1, t / .006); y.append(np.concatenate([np.zeros(int(pre * SR)), z / np.sqrt((z ** 2).sum())]))
    return np.stack(y)


@njit(fastmath=True, cache=True)
def _limita(p, L, suelta):                                                 # ganancia que se adelanta a los picos
    n = p.size; g = np.ones(n); a = 1.
    for i in range(n):
        m = 1.
        j = min(n - 1, i + L)
        if p[j] > 1.: m = 1. / p[j]
        a = min(m, a + (1. - a) * suelta) if m >= a else m
        g[i] = a
    return g


class Pieza:
    """Una pieza musical: `mapa` dice en qué segundo cae cada pulso [(pulso, segundo), …]; entre medias se reparte por igual."""
    def __init__(self, dur, mapa, swing=0., cola=3.5):
        self.dur, self.n, self.sw = dur, int(round(dur * SR)), swing; self.b, self.s = map(np.array, zip(*[(float(b), float(s)) for b, s in mapa])); self.bus = {k: np.zeros((2, self.n + int(cola * SR))) for k in ('seco', 'sala', 'noche', 'eco')}; self.pistas = {}; self.notas = []; self.r = np.random.default_rng(11)

    def t(self, b):
        if self.sw: e = np.floor(b * 2) / 2; q = b % 1; b = np.floor(b) + (q * (1 + self.sw) if q < .5 else .5 * (1 + self.sw) + (q - .5) * (1 - self.sw))
        B, S = self.b, self.s
        if b <= B[0]: return float(S[0] + (b - B[0]) * (S[1] - S[0]) / (B[1] - B[0]))
        if b >= B[-1]: return float(S[-1] + (b - B[-1]) * (S[-1] - S[-2]) / (B[-1] - B[-2]))
        return float(np.interp(b, B, S))

    def pon(self, seg, x, v=1., pan=0., sala=.0, noche=.0, eco=.0, pista='otros'):
        x = np.asarray(x); i = int(round(seg * SR))
        if x.ndim == 1: a = (pan + 1) * np.pi / 4; x = np.stack([x * np.cos(a), x * np.sin(a)]) * 1.0
        if i < 0: x = x[:, -i:]; i = 0
        m = min(x.shape[1], self.bus['seco'].shape[1] - i)
        if m <= 0: return
        for k, q in (('seco', 1.), ('sala', sala), ('noche', noche), ('eco', eco)):
            if q: self.bus[k][:, i:i + m] += x[:, :m] * v * q
        self.pistas.setdefault(pista, np.zeros(self.bus['seco'].shape[1]))[i:i + m] += x[:, :m].mean(0) * v

    def uno(self, seg, m, d, inst, v=1., pan=0., pista='otros', **q): self.notas.append((pista, m, seg, seg + d, v)); self.pon(seg, inst(m, d), v, pan, pista=pista, **q)   # una nota suelta, por segundos

    # b: pulso en que empieza; L: «nota:duración» separadas por espacios; «-» es silencio, y «+» une notas a la vez
    def canta(self, b, L, inst, v=1., pan=0., liga=.92, tr=0, hum=.004, pista='melodía', **q):
        for x in L.split():
            s, d = x.split(':') if ':' in x else (x, '1'); ac = 1.; d = float(d)
            if s.endswith('!'): s, ac = s[:-1], 1.18
            if s.endswith('?'): s, ac = s[:-1], .72
            if s != '-':
                for w in s.split('+'): t0 = self.t(b); t1 = self.t(b + d * liga); self.notas.append((pista, midi(w) + tr, t0, t1, v * ac)); self.pon(t0 + self.r.normal(0, hum), inst(midi(w) + tr, max(.05, t1 - t0)), v * ac * self.r.uniform(.94, 1.04), pan, pista=pista, **q)
            b += d
        return b

    def fondo(self, b, L, v=1., brillo=1150, noche=.35, sala=.1, sube=.45, tr=0):    # acordes: «D4+F4+A4:4 …»
        for x in L.split():
            s, d = x.split(':'); d = float(d)
            if s != '-': t0, t1 = self.t(b), self.t(b + d); self.notas += [('fondo', midi(w) + tr, t0, t1, v) for w in s.split('+')]; self.pon(t0, colchon([midi(w) + tr for w in s.split('+')], t1 - t0, brillo, sube), v, noche=noche, sala=sala, pista='fondo')
            b += d
        return b

    def ritmo(self, b, veces, pasos, dibujo, inst, v=1., pan=0., acento='X', cada=None, pista='percusión', hum=.002, **q):  # dibujo: «x..x» repartido en `pasos` pulsos
        m = len(dibujo)
        for k in range(veces):
            for i, c in enumerate(dibujo):
                if c in 'xXo': self.pon(self.t(b + (k + i / m) * pasos) + self.r.normal(0, hum), inst(), v * (1. if c == 'x' else 1.35 if c == 'X' else .55) * self.r.uniform(.9, 1.06), pan, pista=pista, **q)

    def mezcla(self, noche=2.7, sala_=1.15, eco=None, lufs=-14.5, entra=.02, sale=1.2, graves=-3.5, brillo=4.5, techo=-1.5):
        B = self.bus; y = filtro(B['seco'], 'high', 32)
        for k, rt, sem in (('sala', sala_, 3), ('noche', noche, 5)):
            if np.abs(B[k]).max() > 0: I = sala(rt, semilla=sem); x = filtro(B[k], 'high', 190); y += np.stack([fftconvolve(x[c], I[c])[:y.shape[1]] for c in (0, 1)]) * .85
        if eco and np.abs(B['eco']).max() > 0:
            T = int(eco * SR); z = filtro(B['eco'], 'high', 260); g = .46
            for k in range(1, 7):
                z = filtro(z, 'low', 5200 - 500 * k, 1); m = y.shape[1] - k * T
                if m <= 0: break
                y[k % 2, k * T:] += z.mean(0)[:m] * g ** k * 1.25; y[1 - k % 2, k * T:] += z.mean(0)[:m] * g ** k * .45
        y = estante(estante(y, 'bajo', 150, graves), 'alto', 2400, brillo)
        y = y[:, :self.n]; t = np.arange(self.n) / SR; y *= np.minimum(1, t / entra) * np.where(t > self.dur - sale, .5 + .5 * np.cos(np.pi * np.clip((t - self.dur + sale) / sale, 0, 1)), 1)
        y = np.tanh(y * .9 * 10 ** ((lufs - sonoridad(y)) / 20) * .82) / .82
        for _ in range(3):
            y *= 10 ** ((lufs - sonoridad(y)) / 20); T = 10 ** (techo / 20); p = np.abs(resample_poly(y, 4, 1, axis=1)).max(0).reshape(-1, 4).max(1) / T; g = _limita(p, 240, 1 - np.exp(-1 / (.12 * SR))); k = np.ones(97) / 97; g = np.minimum(g, 1); y = y * np.minimum(np.convolve(g, k, 'same'), 1)
        return np.clip(y, -10 ** ((techo + .3) / 20), 10 ** ((techo + .3) / 20))


def sonoridad(y):                                                           # LUFS integrados (ITU-R BS.1770)
    s1 = np.array([[1.53512485958697, -2.69169618940638, 1.19839281085285, 1., -1.69065929318241, .73248077421585], [1., -2., 1., 1., -1.99004745483398, .99007225036621]]); z = sosfilt(s1, y); m, h = int(.4 * SR), int(.1 * SR); c = np.cumsum(np.pad((z ** 2).sum(0), (1, 0))); P = (c[m::h][:max(1, (y.shape[1] - m) // h + 1)] - c[:-m:h][:max(1, (y.shape[1] - m) // h + 1)]) / m; L = -.691 + 10 * np.log10(P + 1e-12)
    P = P[L > -70]; L = L[L > -70]
    if not len(P): return -70.
    k = L > -.691 + 10 * np.log10(P.mean()) - 10; return -.691 + 10 * np.log10(P[k].mean())


def guarda(y, f):
    d = _az.uniform(-1, 1, y.shape) + _az.uniform(-1, 1, y.shape); q = np.clip(np.round(y * 32767 + d * .5), -32768, 32767).astype('<i2')
    with wave.open(f, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(q.T.tobytes())
