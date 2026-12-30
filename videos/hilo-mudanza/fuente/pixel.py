# Lienzo de casillas: cajas de esquinas a escalones, letras en su rejilla y dibujos escritos a mano. Una casilla son dos píxeles del vídeo.
import base64, io, os, re, sys, math, numpy as np
from PIL import Image, ImageFont, ImageDraw
AQUI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.normpath(os.path.join(AQUI, '../../trailer/fuente')))
from cine import *
_f = {}
def fuente(px=25):                                                            # la Jersey 25 del juego, sacada de la web montada
    if px not in _f:
        if 'ttf' not in _f:
            from fontTools.ttLib import TTFont
            css = open(os.path.join(os.environ.get('SITIO', os.path.normpath(os.path.join(JUEGO, '../../eppursicroa.github.io'))), 'fuentes.css'), encoding='utf8').read(); m = max(re.findall(r"font-family:\s*['\"]?Jersey 25['\"]?.*?base64,([A-Za-z0-9+/=]+)", css, re.S), key=len); t = TTFont(io.BytesIO(base64.b64decode(m))); t.flavor = None; b = io.BytesIO(); t.save(b); _f['ttf'] = b.getvalue()
        _f[px] = ImageFont.truetype(io.BytesIO(_f['ttf']), px)
    return _f[px]
_t = {}
def letra(s, k=1):                                                            # máscara de un renglón: la caja empieza en la primera casilla con tinta y mide siempre 26 de alto
    if (s, k) not in _t:
        f = fuente(); b = f.getbbox(s); im = Image.new('1', (b[2] - b[0] + 2, 30), 0); d = ImageDraw.Draw(im); d.fontmode = '1'; d.text((-b[0], 0), s, font=f, fill=1); a = np.array(im, bool)[:27]; w = np.nonzero(a.any(0))[0]; a = a[:, w[0]:w[-1] + 1]; _t[s, k] = np.kron(a, np.ones((k, k), bool))
    return _t[s, k]
def ancho(s, k=1): return letra(s, k).shape[1]
def color(c): return (*rgb(c[:7]), int(c[7:9], 16) if len(c) > 7 else 255)
_m = {}
def redonda(w, h, r, p=2):                                                    # máscara de caja con las esquinas en escalones de p casillas
    if w < 1 or h < 1: return np.zeros((max(0, h), max(0, w)), bool)
    if (w, h, r, p) not in _m:
        W2, H2 = max(1, round(w / p)), max(1, round(h / p)); q = min(r / p, W2 / 2, H2 / 2); y, x = np.mgrid[0:H2, 0:W2] + .5; dx = np.maximum(0, np.maximum(q - x, x - (W2 - q))); dy = np.maximum(0, np.maximum(q - y, y - (H2 - q))); m = np.hypot(dx, dy) <= q + .18; _m[w, h, r, p] = np.kron(m, np.ones((p, p), bool))[:h, :w] if (W2 * p, H2 * p) == (w, h) else cv2.resize(m.astype(np.uint8), (w, h), interpolation=cv2.INTER_NEAREST) > 0
    return _m[w, h, r, p]
class Lienzo:
    def __init__(s, w, h, c=None): s.w, s.h = w, h; s.a = np.zeros((h, w, 4), np.uint8); c and s.r(0, 0, w, h, c)
    def _pon(s, x, y, m, c):
        x, y = int(round(x)), int(round(y)); h, w = m.shape; x0, y0, x1, y1 = max(0, x), max(0, y), min(s.w, x + w), min(s.h, y + h)
        if x1 <= x0 or y1 <= y0: return
        m = m[y0 - y:y1 - y, x0 - x:x1 - x]; d = s.a[y0:y1, x0:x1]; c = color(c) if isinstance(c, str) else c
        if len(c) < 4 or c[3] == 255: d[m] = (*c[:3], 255)
        else: k = c[3] / 255; q = d[m].astype(np.float32); al = q[:, 3:] / 255; na = k + al * (1 - k); d[m] = np.concatenate([(np.float32(c[:3]) * k + q[:, :3] * al * (1 - k)) / np.maximum(na, 1e-6), na * 255], 1).round()
    def r(s, x, y, w, h, c): s._pon(x, y, np.ones((max(0, int(round(h))), max(0, int(round(w)))), bool), c)
    def caja(s, x, y, w, h, r, c, p=2): s._pon(x, y, redonda(int(round(w)), int(round(h)), r, p), c)
    def boton(s, x, y, w, h, r, c, luz=None, som=None, p=2):                   # caja con canto de luz arriba y de sombra abajo
        som and s.caja(x, y + 2, w, h, r, som, p); luz and s.caja(x, y, w, h, r, luz, p); s.caja(x, y + (2 if luz else 0), w, h - (2 if luz else 0), r, c, p)
    def txt(s, x, y, t, c, k=1, en='i'): m = letra(t, k); w = m.shape[1]; s._pon(x - (0 if en == 'i' else w / 2 if en == 'c' else w), y, m, c); return w
    def dib(s, x, y, F, C, k=1):
        for j, l in enumerate(F):
            for i, q in enumerate(l): q in C and s.r(x + i * k, y + j * k, k, k, C[q])
    def pega(s, B, x, y, al=1.):
        x, y = int(round(x)), int(round(y)); h, w = B.shape[:2]; x0, y0, x1, y1 = max(0, x), max(0, y), min(s.w, x + w), min(s.h, y + h)
        if x1 <= x0 or y1 <= y0: return
        q = B[y0 - y:y1 - y, x0 - x:x1 - x].astype(np.float32); k = q[..., 3:] / 255 * al; d = s.a[y0:y1, x0:x1].astype(np.float32); e = d[..., 3:] / 255; na = k + e * (1 - k); s.a[y0:y1, x0:x1] = np.concatenate([(q[..., :3] * k + d[..., :3] * e * (1 - k)) / np.maximum(na, 1e-6), na * 255], 2).round().astype(np.uint8)
def crece(a, k): return np.repeat(np.repeat(a, k, 0), k, 1)
def recorta(a, m): b = a.copy(); b[..., 3] = np.where(m, b[..., 3], 0); return b
def encoge(a, w, h):                                                          # reduce un dibujo RGBA promediando, con el color ya multiplicado
    q = a.astype(np.float32); q[..., :3] *= q[..., 3:] / 255; q = cv2.resize(q, (w, h), interpolation=cv2.INTER_AREA); q[..., :3] /= np.maximum(q[..., 3:] / 255, 1e-6); return q.round().clip(0, 255).astype(np.uint8)
