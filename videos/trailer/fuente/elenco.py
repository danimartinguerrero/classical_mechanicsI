# El muro de los 48 y el agujero negro que se lo traga. Se pinta a casillas (216 × 384) y se amplía cinco veces.
import sys, json, math, numpy as np, cv2
from cine import *
from pincel import RNG
TOMA = os.environ.get('TOMAS_', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tomas/'))
WC, HC, Z = 216, 384, 5; BASE = lee(os.path.join(AQUI, 'piezas/muro.png'))[..., :3].copy(); BANDA = lee(os.path.join(AQUI, 'piezas/banda.png')); QUIEN = json.load(open(os.path.join(AQUI, 'piezas/muro.json'))); ELE = lee(os.path.join(JUEGO, 'arte/elenco.png'))
DONDE = {q['id']: q for q in QUIEN}; ESP = arte('espacio'); CENTRO = arte('centro')
def cual(m, t, s=0.):                                                         # qué dibujo toca (la misma cuenta que Arte.cuadro)
    t += s
    if m == 'numero': return 3 + int(t * 7) % 6
    if m == 'celebra': return 9 + int(t * 5) % 2
    c = t % 9.4
    if 6.2 < c < 7.92: return 3 + min(5, int((c - 6.2) * 7))
    return 2 if (t * .9 + s) % 3.7 < .16 else int(t * 1.5) % 2
def estampa(M, S, x, y, al=1.):
    h, w = S.shape[:2]; x0, y0, x1, y1 = max(0, x), max(0, y), min(M.shape[1], x + w), min(M.shape[0], y + h)
    if x1 <= x0 or y1 <= y0: return
    s = S[y0 - y:y1 - y, x0 - x:x1 - x]; a = s[..., 3:] / 255. * al; M[y0:y1, x0:x1] = M[y0:y1, x0:x1] * (1 - a) + s[..., :3] * a
def pared(t, modo):                                                           # las 48 casillas con cada cual haciendo lo suyo
    M = BASE.astype(np.float32)
    for q in QUIEN:
        d = (q['x'] + q['y']) * .055 + .06; s = q['i'] * 1.37; y = q['y'] * 48 + 12
        if modo == 'poder': c = cual('numero', t, s)
        else:
            c = cual('celebra', t - d) if d < t < d + .62 else cual('', t, s)
            if t < d: continue
            u = (t - d) / .30; y -= round(11 * 4 * u * (1 - u)) if u < 1 else 0
        estampa(M, ELE[q['i'] * 32:q['i'] * 32 + 32, c * 41:c * 41 + 41], q['x'] * 36 - 2, y)
    return M
def amplia(M): return cv2.resize(M, (W, H), interpolation=cv2.INTER_NEAREST)
_h = RNG(3).random(80)
def banda(M, f):                                                              # la banda de pinceladas que cruza en diagonal, como en el juego
    a = sale((f - 5) / 16); b = suave((f - 72) / 14)
    if a <= 0 or b >= 1: return
    xa, xb = mez(-30, WC + 24, a), mez(-30, WC + 24, b); off = int(f * 1.1) % 180
    for i, x in enumerate(range(0, WC, 4)):
        j = _h[i] * 22
        if x > xa + j - 22 or x < xb + j - 22: continue
        estampa(M, BANDA[:, off + x:off + x + 4], x, 52 + round((WC / 2 - x) * .085))
TES = DONDE['tesla']; N1 = G['elenco'][0]
def muro(f):
    t = f / FPS; M = pared(t + .02, ''); banda(M, f); k = entra((f - 90) / 22, 2.6)
    if k <= 0: D = amplia(M)
    else:                                                                     # se mete en la casilla de Tesla
        D = np.zeros((H, W, 3), np.float32); S = np.dstack([M, np.full((HC, WC), 255, np.float32)]).astype(np.uint8); n = 7
        for i in range(n):
            q = entra((f - 90 + i / n * .8) / 22, 2.6); z = Z * math.exp(q * math.log(6.6)); cx, cy = mez(108, TES['x'] * 36 + 18, q ** .6), mez(192, TES['y'] * 48 + 26, q ** .6); cx = max(540 / z, min(WC - 540 / z, cx)); cy = max(960 / z, min(HC - 960 / z, cy)); T = np.zeros((H, W, 3), np.float32); pega(T, S, 540 - cx * z, 960 - cy * z, z); D += T / n
    w = max(0, 1 - f / 16) ** 1.7; return D + (np.float32([255, 250, 236]) - D) * w

# ---- el agujero negro. Lo que hoy está a r salió de r0: cae desde el reposo lejano, r0^{3/2} = r^{3/2} + (3/2)√(2GM)·t, y cuanto más cerca, más se estira y más se enrosca
CX, CY = 108., 186.; Y_, X_ = np.mgrid[0:HC, 0:WC].astype(np.float32); DX, DY = X_ + .5 - CX, Y_ + .5 - CY; RR = np.hypot(DX, DY); TH = np.arctan2(DY, DX)
CAPA = RNG(11).integers(0, 4, (8, 6)); FONDO = ESP[40:40 + 384 - 80, 100:316, :3]; FONDO = np.concatenate([FONDO, FONDO[::-1]], 0)[:HC].astype(np.float32); r_ = RNG(6); EST = [(r_.integers(WC), r_.integers(HC), r_.random(), rgb(['#ffffff', '#cfe0ff', '#ffe6b0'][r_.integers(3)])) for _ in range(150)]
def agujero(f):
    t = f / FPS; P = pared(t + 2.1, 'poder'); T0, TT = 5 / FPS, 1.36; u = lim((t - T0) / TT); rs = 250 * u ** 1.55; rh = 27 * (muelle(max(0, t - T0), 11, .62)) * (1 - suave((t - 1.40) / .30)); rh = max(0, rh)
    M = FONDO.copy()
    for x, y, h, c in EST:
        a = .45 + .55 * abs(math.sin(t * (1 + h * 3) + h * 40)); M[y, x] = M[y, x] * (1 - a) + np.float32(c) * a
    if t < T0: M = P
    else:
        for k in range(4):                                                    # cuatro tandas de casillas, unas más ligeras que otras: el muro se rompe en vez de derretirse
            q = rs * (.84 + .11 * k); r0 = (RR ** 1.5 + q ** 1.5) ** (2 / 3); fi = .95 * (q / (RR + 7)) ** .85; a = TH + fi; sx, sy = CX + r0 * np.cos(a), CY + r0 * np.sin(a); ok = (sx >= 0) & (sx < WC) & (sy >= 0) & (sy < HC) & (RR > rh * .9); i, j = np.clip(sx.astype(int), 0, WC - 1), np.clip(sy.astype(int), 0, HC - 1); ok &= CAPA[j // 48, i // 36] == k; C = P[j, i]; g = np.clip((rh * 2.3 / (RR + 1)) ** 3 * .85, 0, 1)[..., None] * min(1, u * 5); lum = C.mean(-1, keepdims=True) / 255 * .6 + .5; C = C * (1 - g) + np.float32([255, 170, 84]) * lum * g; M[ok] = C[ok]
    # el resplandor, el disco y el horizonte
    if rh > .6:
        g = np.clip(1 - RR / (rh * 4.2), 0, 1) ** 2 * .6; h = RNG(int(f)).random((HC, 1)) * .16 + .92; M += (g * h)[..., None] * np.float32([255, 138, 60]) * .75
        e = rh / 41.; w, h_ = max(2, int(300 * e)), max(2, int(190 * e)); S = cv2.resize(CENTRO, (w, h_), interpolation=cv2.INTER_NEAREST); m = RR < rh * .98; M[m] = 0; estampa(M, S, int(round(CX - 150 * e)), int(round(CY - 95 * e)))
        for i in range(40):                                                   # lo que da vueltas en el disco
            q, a0 = 1.5 + 2.1 * _h[i], _h[i + 20] * 6.3; a = a0 + t * 11 / q ** 1.5
            if math.sin(a) < 0 and q < 2.0: continue
            x, y = int(CX + math.cos(a) * q * rh), int(CY + math.sin(a) * q * rh * .16)
            if 0 <= x < WC - 2 and 0 <= y < HC: M[y, x:x + 2] = rgb(('#fff0c0', '#ffc060', '#ff8a3c')[i % 3])
    b = t - 1.66                                                               # el último destello, al cerrarse
    if 0 < b < .16:
        q = b / .16; m = np.abs(RR - 60 * sale(q)) < 1.6 * (1 - q) + .4; M[m] = np.float32([255, 240, 210]) * (1 - q) + M[m] * q
        for i in range(26): a = _h[i] * 6.3; d = 50 * _h[i + 30] * sale(q); x, y = int(CX + math.cos(a) * d), int(CY + math.sin(a) * d); M[y % HC, x % WC] = 255 * (1 - q)
    if t > 1.60: M *= 1 - suave((t - 1.60) / .2)
    D = amplia(np.clip(M, 0, 255).astype(np.float32)); a = (13 * math.exp(-t * 9) + 7 * u * (1 - u) * 2.2) * (t < 1.5); D = sacude(D, 5 * round(a * math.sin(f * 2.1) / 5), 5 * round(a * math.cos(f * 2.7) / 5)); w = max(0, 1 - f / 6) ** 1.6 * .8; return D + (255 - D) * w
if __name__ == '__main__':
    q = sys.argv[1]; F_ = muro if q == 'muro' else agujero; L = [F_(int(v))[::4, ::4] for v in sys.argv[3:]]; n = 9; L += [np.zeros_like(L[0])] * (-len(L) % n); guarda(np.concatenate([np.concatenate(L[i:i + n], 1) for i in range(0, len(L), n)], 0), sys.argv[2])
