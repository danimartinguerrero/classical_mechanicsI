# Una orquesta de muestras y una mesa de mezclas circular: todo lo que se pone después del final
# vuelve a entrar por el principio (notas, ecos y reverberación), así que cada pieza es un bucle sin costura.
#   MUESTRAS=<carpeta de baja.sh> python3 …      (la primera vez descodifica y afina; tarda un minuto)
import os, re, glob, json, wave, struct, hashlib, subprocess, numpy as np
from functools import lru_cache
from concurrent.futures import ThreadPoolExecutor
from numba import njit
from scipy.signal import butter, sosfilt, resample_poly

SR = 48000
MUESTRAS = os.environ.get('MUESTRAS', os.path.expanduser('~/muestras')); CACHE = os.path.join(MUESTRAS, 'cache')
_pc = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}


def midi(s):                                                               # 'Bb4', 'F#4', 'Fs4' → número de nota
    if not isinstance(s, str): return s
    m = re.fullmatch(r'([A-G])([#bs]*)(-?\d)', s); return _pc[m[1]] + m[2].count('#') + m[2].count('s') - m[2].count('b') + 12 * (int(m[3]) + 1)


def hz(m): return 440 * 2 ** ((midi(m) - 69) / 12)
def dB(x): return 10 ** (x / 20)


# ---- lectura de muestras
class SF2:                                                                 # lo justo de un SoundFont 2
    def __init__(s, f):
        s.f = f; s.b = np.memmap(f, dtype=np.uint8, mode='r'); s.k = {}; s._trozos(0, len(s.b)); r = s._tabla
        s.ph, s.pb, s.pg, s.ins = r('phdr', '<20sHHHIII'), r('pbag', '<HH'), r('pgen', '<HH'), r('inst', '<20sH'); s.ib, s.ig, s.sh = r('ibag', '<HH'), r('igen', '<HH'), r('shdr', '<20sIIIIIBbHH'); a, n = s.k['smpl']; s.x = np.frombuffer(s.b[a:a + n], '<i2'); s.pre = {(p[2], p[1]): i for i, p in enumerate(s.ph[:-1])}

    def _trozos(s, i, fin):
        while i + 8 <= fin:
            t = bytes(s.b[i:i + 4]).decode('latin1'); n = struct.unpack('<I', bytes(s.b[i + 4:i + 8]))[0]
            if t in ('RIFF', 'LIST'): s._trozos(i + 12, i + 8 + n)
            else: s.k[t] = (i + 8, n)
            i += 8 + n + (n & 1)

    def _tabla(s, t, fmt): a, n = s.k[t]; q = bytes(s.b[a:a + n]); return [struct.unpack_from(fmt, q, j) for j in range(0, n, struct.calcsize(fmt))]

    @staticmethod
    def _gen(bag, gen, a, b, fin):                                         # zonas de un preset o instrumento; la primera, si no apunta a nada, vale para todas
        Z = [dict(gen[bag[j][0]:bag[j + 1][0]]) for j in range(a, b)]
        return [{**Z[0], **z} for z in Z[1:]] if Z and fin not in Z[0] else Z

    def zonas(s, banco, prog):
        i = s.pre[banco, prog]; out = []; sg = lambda v: v - 65536 if v > 32767 else v; ran = lambda e, k: (e.get(k, 32512) & 255, e.get(k, 32512) >> 8)
        for d in s._gen(s.pb, s.pg, s.ph[i][3], s.ph[i + 1][3], 41):
            if 41 not in d: continue
            for e in s._gen(s.ib, s.ig, s.ins[d[41]][1], s.ins[d[41] + 1][1], 53):
                if 53 not in e: continue
                K, V = [(max(ran(e, k)[0], ran(d, k)[0]), min(ran(e, k)[1], ran(d, k)[1])) for k in (43, 44)]
                if K[0] > K[1] or V[0] > V[1]: continue
                h = s.sh[e[53]]; suma = lambda k: sg(e.get(k, 0)) + sg(d.get(k, 0)); ini, fin, l0, l1 = [h[1 + j] + sg(e.get(a, 0)) + 32768 * sg(e.get(b, 0)) for j, (a, b) in enumerate(((0, 4), (1, 12), (2, 45), (3, 50)))]; root = e.get(58, 255); root = h[6] if root > 127 else root
                out.append(dict(k=K, v=V, ini=ini, fin=fin, l0=l0 - ini, l1=l1 - ini, sr=h[5], root=root, cent=h[7] + 100 * suma(51) + suma(52), pan=suma(17) / 500, bucle=bool(e.get(54, 0) & 1), dec=2 ** (sg(e.get(36, 53536)) / 1200) if e.get(37, 0) else 0))
        return out


def _abre(f):                                                              # cualquier archivo de audio → estéreo a 48 kHz
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout; return np.frombuffer(b, '<f4').reshape(-1, 2).T.copy()


def _desvio(x, esp):                                                       # cuántos cents se aparta la muestra de su nota: suma de los primeros armónicos
    m = x.mean(0); a = int(.25 * SR); y = m[a:a + 2 * SR] if m.size > a + SR // 2 else m; S = np.abs(np.fft.rfft((y - y.mean()) * np.hanning(y.size), 1 << 18)); q = SR / (1 << 18); f0 = 440 * 2 ** ((esp - 69) / 12); v = []
    C = np.arange(-60, 60.5, 1.)
    for c in C: j = f0 * 2 ** (c / 1200) * np.arange(1, 7) / q; j = j[j < S.size - 2]; k = j.astype(int); v.append((S[k] * (1 - j % 1) + S[k + 1] * (j % 1)).sum())
    return float(C[int(np.argmax(v))])


@njit(fastmath=True, cache=True)
def _lee(x, pos, T, out):                                                  # interpolación por seno cardinal de 16 puntos
    N, P = T.shape[0] - 1, T.shape[1]; h = P // 2; m = x.size
    for i in range(pos.size):
        p = pos[i]; k = int(np.floor(p)); a = (p - k) * N; j = int(a); b = a - j; s = 0.
        for q in range(P):
            u = k - h + 1 + q
            if 0 <= u < m: s += x[u] * (T[j, q] * (1 - b) + T[j + 1, q] * b)
        out[i] = s


def _nucleo(P=16, N=256):
    a = np.arange(N + 1)[:, None] / N; d = np.arange(P)[None] - P // 2 + 1 - a; w = np.i0(7.5 * np.sqrt(np.maximum(0, 1 - (d / (P / 2)) ** 2))) / np.i0(7.5); T = np.sinc(d) * w; return T / T.sum(1, keepdims=True)
_T = _nucleo()


def filtro(x, tipo, f, orden=2): return sosfilt(butter(orden, f, tipo, fs=SR, output='sos'), x)


class Inst:
    """Un instrumento: muestras afinadas y niveladas. nota(m, v, dur) da la nota m (midi) con fuerza v (0–1) en estéreo."""
    def __init__(s, nombre, zonas, rel=.4, atq=.004, golpe=False, brillo=None, ancho=1., nivel=1.):
        s.nombre, s.z, s.rel, s.atq, s.golpe, s.brillo, s.ancho, s.nivel = nombre, zonas, rel, atq, golpe, brillo, ancho, nivel

    def elige(s, m, v):                                                    # la capa de fuerza y, en ella, la muestra más cercana
        capas = sorted({z['capa'] for z in s.z}); c = capas[min(len(capas) - 1, int(v * len(capas)))]; Z = [z for z in s.z if z['capa'] == c]; d = min(abs(z['m'] - m) for z in Z); return [z for z in Z if abs(z['m'] - m) == d][:1]

    def nota(s, m, v=.5, dur=1., rel=None, atq=None, tono=None, din=None, brillo=None):
        m = midi(m); rel = s.rel if rel is None else rel; atq = s.atq if atq is None else atq; n = int((dur + rel) * SR); t = np.arange(n) / SR; z = s.elige(m, v)[0]; r = 2 ** ((m - z['m'] - z['c'] / 100) / 12) * z['sr'] / SR
        pos = r * np.arange(n) if tono is None else np.concatenate([[0.], np.cumsum(r * 2 ** (np.asarray(tono(t) if callable(tono) else np.interp(t, *zip(*tono))) / 12))[:-1]])
        X = _muestra(z); X = _alarga(X, int(pos[-1]) + 20, z); y = np.empty((2, n)); [_lee(X[c], pos + z['ini'], _T, y[c]) for c in (0, 1)]
        y *= z['g']; e = np.sin(np.pi / 2 * np.minimum(1, t / max(atq, 1e-4))) ** 2 * np.where(t > dur, np.exp(-np.maximum(0, t - dur) * 5.5 / rel), 1) * np.minimum(1, (n - np.arange(n)) / (.012 * SR))
        if z.get('dec'): e = e * 10 ** (-np.minimum(t, dur) * 5 / z['dec'])
        if din is not None: e = e * np.interp(t / max(dur, 1e-6), *zip(*din))
        y *= e; f = s.brillo(v, m) if s.brillo and brillo is None else brillo
        if f: y = filtro(y, 'low', min(f, 20000), 2)
        if s.ancho != 1: M = y.mean(0); y = M + (y - M) * s.ancho
        return y * s.nivel * (dB(-30 * (1 - v)) if s.golpe else v)


@lru_cache(512)
def _carga(clave): return np.load(clave)
def _muestra(z): return _carga(z['f'])


def _alarga(X, n, z):                                                      # si la nota dura más que la muestra, da vueltas a su bucle o funde el final con el principio del tramo estable
    if X.shape[1] - z['ini'] >= n: return X
    n += z['ini']
    if z.get('l1'): a, b = z['l0'], z['l1']; k = int(np.ceil((n - b) / (b - a))) + 1; return np.concatenate([X[:, :b], np.tile(X[:, a:b], (1, k))], 1)
    if z.get('corta'): return np.pad(X, ((0, 0), (0, n - X.shape[1])))
    a, b = int(X.shape[1] * .22), int(X.shape[1] * .80); f = int(.9 * SR); w = np.sin(np.linspace(0, np.pi / 2, f)); Y = X[:, :b].copy()
    while Y.shape[1] < n: q = X[:, a:b].copy(); q[:, :f] = q[:, :f] * w + Y[:, -f:] * w[::-1]; Y = np.concatenate([Y[:, :-f], q], 1)
    return Y


# ---- los instrumentos
def _nivela(Z, golpe):                                                     # mismo nivel para todas las muestras, con una curva suave de graves a agudos
    for c in {z['capa'] for z in Z}:
        Q = [z for z in Z if z['capa'] == c]; e = []
        for z in Q: X = _muestra(z).astype(float)[:, z['ini']:]; a, b = (int(.015 * SR), int(.5 * SR)) if golpe else (int(.6 * SR), int(3.2 * SR)); y = np.stack([filtro(q, 'high', 60) for q in X[:, :b]]); y = y[:, a:] if y.shape[1] > a + 4800 else y; e.append(10 * np.log10((y ** 2).mean() + 1e-12))
        for z, q in zip(Q, e): z['g'] = dB(-20 - q)
    return Z


def _guarda(clave, x): f = os.path.join(CACHE, hashlib.sha1(clave.encode()).hexdigest()[:16] + '.npy'); np.save(f, x.astype(np.float32)); return f


def _prepara(L, golpe, corta=False):                                       # L: [(archivo, midi, capa)]
    def uno(a): f, m, c = a; x = _abre(f); u = np.abs(x).max(0); ini = max(0, int(np.argmax(u > u.max() * .03)) - int(.003 * SR)); d = _desvio(x[:, ini:], m); return dict(f=_guarda(f, x), m=m, c=d if abs(d) < 45 else 0., capa=c, ini=ini, sr=SR, corta=corta)
    with ThreadPoolExecutor(4) as E: return _nivela(list(E.map(uno, L)), golpe)


def _sf2(banco, prog, vel=(100,), golpe=False):                            # de un preset, una capa por fuerza pedida; las zonas izquierda y derecha se juntan en una muestra estéreo
    S = _general(); out = []
    for c, v in enumerate(vel):
        G = {}
        for z in S.zonas(banco, prog):
            if z['v'][0] <= v <= z['v'][1] and z['fin'] - z['ini'] > 64: G.setdefault((z['k'], z['root'], z['cent']), []).append(z)
        for (k, root, cent), Z in G.items():
            n = min(z['fin'] - z['ini'] for z in Z); X = np.zeros((2, n))
            for z in Z[:2]: q = S.x[z['ini']:z['ini'] + n] / 32768; p = np.clip(z['pan'], -.5, .5); X += np.stack([q * np.cos((p + .5) * np.pi / 2), q * np.sin((p + .5) * np.pi / 2)])
            z = Z[0]; out.append(dict(f=_guarda(f'{banco}-{prog}-{v}-{k}-{root}-{len(Z)}', X), m=root, c=-cent, capa=c, ini=0, sr=z['sr'], l0=z['l0'] if z['bucle'] else 0, l1=min(z['l1'], n) if z['bucle'] else 0, corta=not z['bucle'], dec=z['dec'] if golpe else 0, k=k))
    return _nivela(out, golpe)


@lru_cache(1)
def _general(): return SF2(glob.glob(os.path.join(MUESTRAS, 'deb/x/usr/share/sounds/sf2/*.sf2'))[0])


def _m(*p): return sorted(f for q in p for f in glob.glob(os.path.join(MUESTRAS, q)))
_base = lambda f: os.path.basename(f).rsplit('.', 1)[0]
RECETAS = {
    # Salamander Grand Piano V3, de Alexander Holm (CC BY 3.0): solo las capas más suaves
    'cola': lambda: _prepara([(f, midi(_base(f).split('v')[0]), v - 1) for v in range(1, 9) for f in _m(f'piano{v}/package/audio/*.ogg') if midi(_base(f).split('v')[0]) < 100], True, True),
    # VSCO 2 CE, de Versilian Studios (CC0)
    'vertical': lambda: _prepara([(f, 21 + 2 * int(_base(f)[-3:]), 0) for f in _m('minicut?/package/VSCO-2-CE/Keys/Upright Piano/*.wav') if 29 <= 21 + 2 * int(_base(f)[-3:]) <= 97], True, True),
    'violines': lambda: _prepara([(f, midi(f.split('_')[-2]) + 12, int(_base(f)[-1]) - 1) for f in _m('minicut?/package/VSCO-2-CE/Strings/Violin Section/susVib/*.wav')], False),
    'chelos': lambda: _prepara([(f, midi(f.split('_')[-3]) + 12, 0 if '_v1_' in f else 1) for f in _m('minicut?/package/VSCO-2-CE/Strings/Cello Section/susvib/*_1.wav')], False),
    'pizz': lambda: _prepara([(f, midi(_base(f)), 0) for f in _m('orquestita/package/samples/celliPizz/*.mp3')], True, True),
    'arpa': lambda: _prepara([(f, midi(_base(f)), 0) for f in _m('orquestita/package/samples/harp/*.mp3') if midi(_base(f)) < 90], True, True),
    'glock': lambda: _prepara([(f, midi(_base(f)), 0) for f in _m('orquestita/package/samples/glockenspiel/*.mp3')], True, True),
    # MuseScore General (MIT)
    'violas': lambda: _sf2(30, 49, (40, 100)), 'contrabajos': lambda: _sf2(50, 49, (40, 100)), 'violines_s': lambda: _sf2(20, 49, (40, 100)), 'chelos_s': lambda: _sf2(40, 49, (40, 100)), 'coro': lambda: _sf2(0, 52), 'uh': lambda: _sf2(0, 53),
    'clave': lambda: _sf2(0, 6, (100,), True), 'celesta': lambda: _sf2(0, 8, (30, 80), True), 'vibrafono': lambda: _sf2(0, 11, (30, 80), True), 'contrabajo': lambda: _sf2(0, 32, (100,), True), 'acordeon': lambda: _sf2(0, 21), 'bandoneon': lambda: _sf2(0, 23), 'guitarra': lambda: _sf2(0, 24, (100,), True), 'clarinete': lambda: _sf2(0, 71), 'trompa': lambda: _sf2(0, 60, (50,)),
}


def _receta(k):
    f = os.path.join(CACHE, k + '.json'); os.makedirs(CACHE, exist_ok=True)
    if not os.path.exists(f): json.dump(RECETAS[k](), open(f, 'w'))
    return json.load(open(f))


@lru_cache(None)
def inst(k):
    fieltro = lambda v, m: 620 + 2300 * v ** 1.3 + 6.5 * max(0, m - 48)      # el macillo con fieltro: cuanto más suave, más oscuro
    return {'consola': Consola, 'laud': Laud, 'tremolo': lambda: Tremolo(1.1, .55, .12, 4200), 'sordo': lambda: Laud(.5, .42, .2, 2600), 'cajita': Cajita, 'flauta': Flauta, 'fieltro': lambda: Inst(k, _receta('cola'), .9, .007, True, fieltro, .7), 'cola': lambda: Inst(k, _receta('cola'), .7, .002, True, lambda v, m: 1800 + 6000 * v, .85), 'vertical': lambda: Inst(k, _receta('vertical'), .5, .005, True, lambda v, m: 900 + 2600 * v + 8 * max(0, m - 48), .8),
            'violines': lambda: Inst(k, _receta('violines'), 1.1, .25), 'chelos': lambda: Inst(k, _receta('chelos'), 1.1, .22), 'violas': lambda: Inst(k, _receta('violas'), 1.1, .3), 'contrabajos': lambda: Inst(k, _receta('contrabajos'), 1.0, .3), 'violines_s': lambda: Inst(k, _receta('violines_s'), 1.1, .3), 'chelos_s': lambda: Inst(k, _receta('chelos_s'), 1.1, .3), 'coro': lambda: Inst(k, _receta('coro'), 1.6, .5), 'uh': lambda: Inst(k, _receta('uh'), 1.4, .35), 'trompa': lambda: Inst(k, _receta('trompa'), .8, .12), 'clarinete': lambda: Inst(k, _receta('clarinete'), .25, .06), 'acordeon': lambda: Inst(k, _receta('acordeon'), .25, .05), 'bandoneon': lambda: Inst(k, _receta('bandoneon'), .25, .05),
            'pizz': lambda: Inst(k, _receta('pizz'), .3, .002, True), 'arpa': lambda: Inst(k, _receta('arpa'), .8, .002, True), 'glock': lambda: Inst(k, _receta('glock'), .8, .001, True), 'clave': lambda: Inst(k, _receta('clave'), .22, .002, True, lambda v, m: 2600 + 4200 * v, .7), 'celesta': lambda: Inst(k, _receta('celesta'), .9, .003, True), 'vibrafono': lambda: Inst(k, _receta('vibrafono'), .9, .003, True), 'contrabajo': lambda: Inst(k, _receta('contrabajo'), .16, .004, True), 'guitarra': lambda: Inst(k, _receta('guitarra'), .5, .003, True)}[k]()


# ---- instrumentos calculados
@lru_cache(1)
def clips():                                                                # el sintetizador de los clips del hilo
    import sys, importlib; sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../videos/hilo-croa/fuente')); return importlib.import_module('sonido')


def _t(n): return np.arange(int(n)) / SR
def abre(x, pan=0.): a = (pan + 1) * np.pi / 4; return np.stack([x * np.cos(a), x * np.sin(a)]) * 1.414


def subgrave(m, v=.5, dur=2., atq=.05, rel=.5, tono=None, calor=.28):       # un seno muy grave con algo de segundo y tercer armónico, para que también se adivine en un móvil
    t = _t((dur + rel) * SR); f = hz(m) * (1 if tono is None else 2 ** (np.interp(t, *zip(*tono)) / 12)) * np.ones(t.size); p = 2 * np.pi * np.cumsum(f) / SR; x = np.sin(p) + calor * np.sin(2 * p + .4) + calor * .45 * np.sin(3 * p + 1.1)
    return abre(x * np.sin(np.pi / 2 * np.minimum(1, t / atq)) ** 2 * np.where(t > dur, np.exp(-(t - dur) * 5.5 / rel), 1) * np.exp(-t / (dur * 2.2)) * np.minimum(1, (t[-1] - t) / .02)) * v * .16


def sierra(L, v=.5, vib=.28, vel=5.1, aire=.012, semilla=3):                 # sierra musical: casi un seno que se desliza de nota en nota. L: [(segundo, nota, segundos de deslizamiento)], y al final (segundo, None, 0)
    T = L[-1][0]; n = int((T + .9) * SR); t = _t(n); m = np.full(n, float(midi(L[0][1]))); g = np.random.default_rng(semilla)
    for (a, q, d), (b, *_) in zip(L[1:], L[2:]):
        i = int(a * SR); k = max(2, int(d * SR)); r = np.arange(n - i) / k; m[i:] += (midi(q) - m[i]) * (.5 - .5 * np.cos(np.pi * np.clip(r, 0, 1)))
    quieta = np.ones(n)
    for a, q, d in L[1:-1]: quieta *= 1 - .85 * np.exp(-((t - a - d * .5) / (d * .5 + .12)) ** 2)
    deriva = np.interp(t, np.arange(0, T + 2, .35), g.normal(0, .035, int((T + 2) / .35) + 1)[:len(np.arange(0, T + 2, .35))]); f = 440 * 2 ** ((m - 69 + vib * np.clip((t - .3) / .6, 0, 1) * quieta * np.sin(2 * np.pi * vel * t + .6 * np.sin(2 * np.pi * .31 * t)) + deriva) / 12)
    p = 2 * np.pi * np.cumsum(f) / SR; e = np.minimum(1, t / .22) ** 1.5 * np.where(t > T, np.exp(-(t - T) * 5), 1) * (1 + .10 * np.sin(2 * np.pi * vel * t + 1.2)) * (.8 + .2 * quieta); x = np.sin(p) + .11 * np.sin(2 * p + .5) + .05 * np.sin(3 * p + .2) + .012 * np.sin(5 * p)
    return abre((x + aire * filtro(g.standard_normal(n), 'band', [600, 3200])) * e * np.minimum(1, (t[-1] - t) / .05)) * v * .15


@njit(fastmath=True, cache=True)
def _cuerda(x, L, apaga, brillo):
    n = x.size; y = np.zeros(n); k = int(L); a = L - k; u = 0.
    for i in range(n):
        v = x[i]
        if i > k + 1: w = y[i - k] * (1 - a) + y[i - k - 1] * a; u = brillo * w + (1 - brillo) * u; v += apaga * u
        y[i] = v
    return y


_az = np.random.default_rng(7)
class Laud:                                                                 # cuerda pulsada (Karplus y Strong), la de los clips; en las notas largas puede ir en trémolo, como una bandurria
    def __init__(s, vive=1.8, brillo=.5, pua=.17, corte=3400): s.vive, s.brillo, s.pua, s.corte = vive, brillo, pua, corte
    def una(s, m, dur):
        f = hz(m); b = s.brillo; n = int((min(dur, s.vive) + .5) * SR); L = SR / f - (1 - b) / b; q0 = int(SR / f); e = np.zeros(n); q = filtro(_az.standard_normal(q0 * 2), 'low', min(9000, 2200 + f * 5))[-q0:]; e[:q0] = q - q.mean(); d = max(1, int(s.pua * q0)); e[d:] -= .85 * e[:-d].copy()
        y = filtro(_cuerda(e, L, .5 ** (1 / (f * s.vive * .34)), b), 'high', 60); t = _t(n); return filtro(y / (np.abs(y[:SR // 5]).max() + 1e-9) * np.where(t > dur, np.exp(-(t - dur) / .06), 1) * np.minimum(1, (n / SR - t) / .02) * (.5 - .5 * np.cos(np.pi * np.minimum(1, t / .0022))), 'low', s.corte)
    def nota(s, m, v=.5, dur=1., **q): return abre(s.una(midi(m), dur)) * .30 * dB(-26 * (1 - v))
class Consola:                                                              # la voz de los clips: dos pulsos casi iguales y un triángulo debajo, como en una consola antigua
    def nota(s, m, v=.5, dur=1., brillo=2600, **q): return abre(filtro(clips().voz(midi(m), dur), 'low', brillo)) * .20 * v
class Tremolo(Laud):
    def nota(s, m, v=.5, dur=1., **q):
        if dur < .34: return super().nota(m, v, dur)
        n = int((dur + .6) * SR); y = np.zeros((2, n)); t = 0.; k = 0; T = .098
        while t < dur - .05: x = super().nota(m, v * (.86 + .10 * (k % 2) + .06 * np.sin(np.pi * t / dur)) * _az.uniform(.95, 1.04), .22); i = int(t * SR); y[:, i:i + x.shape[1]] += x[:, :n - i]; t += T * _az.uniform(.94, 1.06) * (1.25 if k == 0 else 1); k += 1
        return y
class Cajita:                                                               # caja de música
    def nota(s, m, v=.5, dur=1., **q): f = hz(m); T = 1.6 * (440 / f) ** .45; n = int(min(4.5, T * 3.2) * SR); t = _t(n); x = np.sin(2 * np.pi * f * t) * np.exp(-t / T * 2.4) + .30 * v * np.sin(2 * np.pi * f * 2.003 * t) * np.exp(-t / T * 5) + (.13 * v * np.sin(2 * np.pi * f * 5.42 * t) * np.exp(-t / .05) if f * 5.42 < 15000 else 0); return abre(x * np.minimum(1, t / .0016) * np.minimum(1, (n / SR - t) / .02)) * .22 * dB(-26 * (1 - v))
class Flauta:                                                               # flauta dulce: casi un seno, con algo de aire
    def nota(s, m, v=.5, dur=1., rel=.14, atq=.05, tono=None, din=None, **q):
        f0 = hz(m); n = int((dur + rel) * SR); t = _t(n); f = f0 * 2 ** ((.13 * np.clip((t - .22) / .3, 0, 1) * np.sin(2 * np.pi * 4.8 * t) - (.35 * np.exp(-t / .02) if tono is None else 0) + (tono(t) if tono else 0)) / 12); p = 2 * np.pi * np.cumsum(f) / SR; a = filtro(_az.standard_normal(n), 'band', [f0 * .9, min(f0 * 3.2, 15000)]) * .045
        e = np.sin(np.pi / 2 * np.minimum(1, t / max(atq or .05, .03))) ** 2 * np.where(t > dur, np.exp(-np.maximum(0, t - dur) * 5.5 / rel), 1) * np.minimum(1, (n / SR - t) / .012) * (1 if din is None else np.interp(t / dur, *zip(*din))); return abre((np.sin(p) + .20 * np.sin(2 * p) + .11 * np.sin(3 * p) + a) * e) * .13 * v


def campana(f0, dur=11., v=.5, semilla=1):                                   # campana de torre: los parciales de una campana fundida, cada uno partido en dos que baten
    t = _t(dur * SR); g = np.random.default_rng(semilla); x = np.zeros(t.size)
    for r, a, T in ((.5, .55, 1.), (1, .8, .62), (1.19, .75, .45), (1.506, .35, .3), (2, .95, .34), (2.51, .30, .2), (2.66, .28, .18), (3.01, .34, .16), (4.17, .22, .10), (5.43, .14, .07), (6.8, .09, .05), (8.2, .06, .035)):
        d = f0 * r * g.uniform(.0006, .0018); x += a * np.exp(-t * 6.9 / (dur * T)) * (np.sin(2 * np.pi * (f0 * r - d) * t + g.uniform(0, 6)) + .7 * np.sin(2 * np.pi * (f0 * r + d) * t + g.uniform(0, 6)))
    return abre(x * np.minimum(1, t / .004)) * v * .05


# ---- la mesa, circular
def _ir(rt, pre, oscuro, semilla, sube=.03):                                # una sala grande: ruido que se apaga, antes cuanto más agudo
    g = np.random.default_rng(semilla); n = int(rt * 1.35 * SR); t = _t(n); B = [(90, 200, 1.05), (200, 420, 1.08), (420, 850, 1.), (850, 1700, .86), (1700, 3400, .66), (3400, 6800, .42), (6800, 12000, .24)]; y = []
    for _ in range(2):
        z = sum(filtro(g.standard_normal(n), 'band', [a, b]) * np.exp(-6.9 * t / (rt * r)) * dB(-oscuro * j) for j, (a, b, r) in enumerate(B)) * (1 - np.exp(-t / sube)); y.append(np.concatenate([np.zeros(int(pre * SR)), z / np.sqrt((z ** 2).sum())]))
    return np.stack(y)


def fcirc(x, H): return np.fft.irfft(np.fft.rfft(x) * H, x.shape[-1])      # filtra en frecuencia sin principio ni fin
def _f(n): return np.fft.rfftfreq(n, 1 / SR)
def paso(n, bajo=None, alto=None, orden=2):                                 # respuesta suave: deja pasar por encima de `alto` y por debajo de `bajo`
    f = _f(n) + 1e-9; H = np.ones(f.size)
    if bajo: H = H / np.sqrt(1 + (f / bajo) ** (2 * orden))
    if alto: H = H / np.sqrt(1 + (alto / f) ** (2 * orden))
    return H
def tonos(n, P):                                                            # ecualizador: ganancia en dB a trozos sobre la frecuencia [(Hz, dB), …]
    f = np.maximum(_f(n), 10); h, g = zip(*P); return dB(np.interp(np.log2(f), np.log2(h), g))


@njit(fastmath=True, cache=True)
def _limita(p, L, suelta):                                                  # ganancia que se adelanta a los picos; dos vueltas para que el estado también sea circular
    n = p.size; g = np.ones(n); a = 1.
    for k in range(2 * n):
        i = k % n; j = (i + L) % n; m = 1. / p[j] if p[j] > 1. else 1.; a = min(m, a + (1. - a) * suelta) if m >= a else m; g[i] = a
    return g


class Pieza:
    """Una pieza en bucle de `dur` segundos. `mapa`: [(pulso, segundo), …], entre medias por igual."""
    def __init__(s, dur, pulsos=None, mapa=None, semilla=11, swing=0.):
        s.sw = swing; s.dur, s.n = dur, int(round(dur * SR)); s.mapa = mapa or [(0, 0.), (pulsos or dur, dur)]; s.B, s.S = map(np.array, zip(*s.mapa)); s.P = s.B[-1]; s.pistas = {}; s.notas = []; s.r = np.random.default_rng(semilla)

    def t(s, b):
        if s.sw: q = b % 1; b = np.floor(b) + (q * (1 + s.sw) if q < .5 else .5 * (1 + s.sw) + (q - .5) * (1 - s.sw))
        k, q = divmod(b, s.P); return float(np.interp(q, s.B, s.S) + k * s.dur)

    def pon(s, seg, x, v=1., pan=0., sala=0., nave=0., eco=0., pista='otros'):
        x = np.asarray(x, float); x = abre(x) if x.ndim == 1 else x
        if pan: a = (pan + 1) * np.pi / 4; x = np.stack([x[0] * np.cos(a) * 1.414, x[1] * np.sin(a) * 1.414]) if abs(pan) < .35 else np.stack([x.mean(0) * np.cos(a) * 1.414, x.mean(0) * np.sin(a) * 1.414])
        i = int(round(seg * SR)) % s.n; b = s.pistas.setdefault(pista, {}); L = x.shape[1]
        for k, q in (('seco', 1.), ('sala', sala), ('nave', nave), ('eco', eco)):
            if not q: continue
            d = b.setdefault(k, np.zeros((2, s.n))); a = 0; j = i
            while a < L: m = min(L - a, s.n - j); d[:, j:j + m] += x[:, a:a + m] * v * q; a += m; j = 0

    def uno(s, b, m, v, d, ins, pista=None, pan=0., gan=1., hum=.006, **q):  # una nota en el pulso b, de d pulsos
        env = {k: q.pop(k) for k in ('sala', 'nave', 'eco') if k in q}; t0, t1 = s.t(b), s.t(b + d); pista = pista or (ins if isinstance(ins, str) else 'otros'); s.notas.append((pista, midi(m), t0, t1, v * gan)); I = inst(ins) if isinstance(ins, str) else ins
        v = float(np.clip(v * s.r.uniform(.94, 1.06), .02, 1)); s.pon(t0 + (abs(s.r.normal(0, hum)) if hum else 0), I.nota(m, v, t1 - t0, **q), gan, pan, pista=pista, **env)

    def canta(s, b, L, ins, v=.5, liga=1., tr=0, **q):                      # «A5:1.5 G5:.5 -:1 D4+F#4:2»; «!» acentúa y «?» retira
        for x in L.split():
            w, d = x.split(':') if ':' in x else (x, '1'); d = float(d); ac = 1.
            while w[-1] in '!?': ac *= 1.16 if w[-1] == '!' else .8; w = w[:-1]
            if w != '-': [s.uno(b, midi(y) + tr, v * ac, d * liga, ins, **q) for y in w.split('+')]
            b += d
        return b

    def desliza(s, b, L, ins, v=.5, porta=.13, vib=0., vel=5.2, tr=0, pista='melodía', gan=1., pan=0., sala=0., nave=0., eco=0., cola=.5, **q):
        """Una frase ligada: cada nota se funde con la siguiente por el mismo camino de afinación, como un arco que no se levanta. «~» delante: se desliza; sin ella, liga limpia."""
        N = []; b0 = b
        for x in L.split(): w, d = x.split(':'); N.append((b, w.lstrip('~'), float(d), w.startswith('~'))); b += float(d)
        I = inst(ins) if isinstance(ins, str) else ins
        for i, (bi, w, d, des) in enumerate(N):
            if w == '-': continue
            m = midi(w) + tr; t0, t1 = s.t(bi), s.t(bi + d); ant = N[i - 1] if i and N[i - 1][1] != '-' else None; sig = N[i + 1] if i + 1 < len(N) and N[i + 1][1] != '-' else None
            pe = porta if des else .035; ps = (porta if sig[3] else .035) if sig else 0; pre = pe * .5 if ant else 0; post = ps * .5 if sig else 0; dur = t1 - t0 + pre + post
            def tono(t, m=m, ant=ant, sig=sig, pe=pe, ps=ps, dur=dur):
                y = np.zeros(t.size)
                if ant: y += (midi(ant[1]) + tr - m) * (.5 + .5 * np.cos(np.pi * np.clip(t / pe, 0, 1)))
                if sig: y += (midi(sig[1]) + tr - m) * (.5 - .5 * np.cos(np.pi * np.clip((t - dur + ps) / ps, 0, 1)))
                return y + vib * np.clip((t - pe - .22) / .5, 0, 1) * np.sin(2 * np.pi * vel * t + .5 * np.sin(1.9 * t)) * np.clip((dur - t) / .15, 0, 1)
            x = I.nota(m, v, dur, rel=cola if not sig else max(.03, ps * .5), atq=max(.05, pe) if ant else q.get('atq'), tono=tono, din=q.get('din')); s.notas.append((pista, m, t0, t1, v * gan)); s.pon(t0 - pre, x, gan, pan, sala, nave, eco, pista)
        return b

    def mezcla(s, sala=1.6, nave=4.6, eco=None, vuelve=.42, ecos=6, oscuro=2.2, cinta=(4., 1.), curva=(), lufs=-20., techo=-2., sopla=-66., balance=None, crudo=False):
        n = s.n; N = {p: a - sonoridad(np.concatenate([sum(s.pistas[p].values())] * 2, 1)) - 20 for p, a in (balance or {}).items() if p in s.pistas}; assert not balance or set(s.pistas) <= set(balance), set(s.pistas) - set(balance); bus = {k: np.zeros((2, n)) for k in ('seco', 'sala', 'nave', 'eco')}
        for p, b in s.pistas.items():
            for k, x in b.items(): bus[k] += x * dB(N.get(p, 0))
        y = bus['seco'].copy()
        if eco:                                                             # eco que va de lado a lado y se oscurece
            T = int(round(eco * SR)); z = fcirc(bus['eco'], paso(n, None, 180))
            for k in range(1, ecos + 1): z = fcirc(z, paso(n, 2600 - 220 * k, None, 1)); q = np.roll(z.mean(0), k * T) * vuelve ** (k - 1) * .75; w = np.stack([q * (1.25 if k % 2 else .45), q * (.45 if k % 2 else 1.25)]); y += w; bus['nave'] += w * .35
        for k, rt, sem, pre in (('sala', sala, 3, .012), ('nave', nave, 5, .028)):
            if np.abs(bus[k]).max() > 0:
                I = _ir(rt, pre, oscuro, sem); h = np.zeros((2, n)); L = I.shape[1]
                for a in range(0, L, n): q = I[:, a:a + n]; h[:, :q.shape[1]] += q
                x = fcirc(bus[k], paso(n, None, 130)); y += np.fft.irfft(np.fft.rfft(x) * np.fft.rfft(h), n)
        if cinta:                                                           # la cinta: va y viene unos cents, siempre en vueltas enteras del bucle
            g = np.random.default_rng(5); t = np.arange(n) / SR; d = np.zeros(n)
            for c, F in ((cinta[0], (.37, .61, .93)), (cinta[1], (5.3, 6.7))):
                for f in F: k = max(1, round(f * s.dur)); w = 2 * np.pi * k / s.dur; d += (2 ** (c / len(F) / 1200) - 1) / w * np.sin(w * t + g.uniform(0, 6.28))
            m = 32; z = np.concatenate([y[:, -m:], y, y[:, :m]], 1); pos = np.arange(n) + m + np.clip(d * SR, -m * 40, m * 40); pos = (pos - m) % n + m; w = np.empty((2, n)); [_lee(np.ascontiguousarray(z[c]), pos, _T, w[c]) for c in (0, 1)]; y = w
        for f, a in (getattr(s, 'ambiente', None) or []): y = y + f * a
        if sopla: g = np.random.default_rng(9); F = _f(n); A = 1 / np.sqrt(np.maximum(F, 60) / 60) * (F > 40) / np.sqrt(1 + (F / 6500) ** 4); z = np.stack([np.fft.irfft(A * np.exp(1j * g.uniform(0, 2 * np.pi, F.size)), n) for _ in (0, 1)]); y = y + z / np.sqrt((z ** 2).mean()) * dB(sopla)
        lado = (y[0] - y[1]) / 2; medio = (y[0] + y[1]) / 2; lado = fcirc(lado, paso(n, None, 140, 1)); y = np.stack([medio + lado, medio - lado])   # los graves, al centro
        y = fcirc(y, paso(n, None, 28) * (tonos(n, curva) if curva else 1))
        return y if crudo else nivela(y, lufs, techo)


def nivela(y, lufs, techo=-2.):
    for _ in range(3):
        y = y * dB(lufs - sonoridad(np.concatenate([y, y[:, :SR]], 1))); p = np.abs(resample_poly(y, 4, 1, axis=1)).max(0).reshape(-1, 4).max(1) / dB(techo); g = _limita(p, 240, 1 - np.exp(-1 / (.18 * SR))); k = np.ones(97) / 97; g = np.convolve(np.concatenate([g[-48:], g, g[:48]]), k, 'valid'); y = y * np.minimum(g, 1)
    return y


def sonoridad(y):                                                           # LUFS integrados (ITU-R BS.1770)
    s1 = np.array([[1.53512485958697, -2.69169618940638, 1.19839281085285, 1., -1.69065929318241, .73248077421585], [1., -2., 1., 1., -1.99004745483398, .99007225036621]]); z = sosfilt(s1, y); m, h = int(.4 * SR), int(.1 * SR); c = np.cumsum(np.pad((z ** 2).sum(0), (1, 0))); a = np.arange(0, max(1, y.shape[1] - m + 1), h); P = (c[np.minimum(a + m, c.size - 1)] - c[a]) / m; L = -.691 + 10 * np.log10(P + 1e-12)
    P, L = P[L > -70], L[L > -70]
    if not len(P): return -70.
    return float(-.691 + 10 * np.log10(P[L > -.691 + 10 * np.log10(P.mean()) - 10].mean()))


def guarda(y, f):
    g = np.random.default_rng(1); d = g.uniform(-.5, .5, y.shape) + g.uniform(-.5, .5, y.shape); q = np.clip(np.round(y * 32767 + d), -32768, 32767).astype('<i2')
    with wave.open(f, 'wb') as w: w.setnchannels(q.shape[0]); w.setsampwidth(2); w.setframerate(SR); w.writeframes(q.T.tobytes())
