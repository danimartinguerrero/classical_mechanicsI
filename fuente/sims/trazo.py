"""Trazado por acumulación de densidad ("tinta") con salida RGBA en dos variantes.

Cada curva se muestrea a paso menor que un píxel y se deposita con pesos bilineales
en un búfer de 7 canales: color oscuro (3), color claro (3) y peso (1).
"""
import numpy as np, os
from numba import njit
from PIL import Image

HEX_O = ["#6E7BE8", "#5B8DEF", "#3FC1C9", "#7BD389", "#E9C46A", "#F4A261", "#E76F51"]
HEX_C = ["#3F3F9E", "#2A5CA8", "#168A94", "#3D8B37", "#A67C00", "#C25E12", "#AE2B2B"]
DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "img")

def _lut(hexs, n=1024):
    c = np.array([[int(h[i:i+2], 16)/255 for i in (1, 3, 5)] for h in hexs])**2.2
    x = np.linspace(0, 1, len(c)); t = np.linspace(0, 1, n)
    return np.stack([np.interp(t, x, c[:, k]) for k in range(3)], 1).astype(np.float32)
LUT = np.concatenate([_lut(HEX_O), _lut(HEX_C)], 1)          # (n, 6) lineal

def plano(oscuro, claro):
    """LUT de color constante."""
    f = lambda h: [(int(h[i:i+2], 16)/255)**2.2 for i in (1, 3, 5)]
    return np.tile(np.array(f(oscuro)+f(claro), np.float32), (2, 1))

def bufer(W, H): return np.zeros((H, W, 7), np.float32)

@njit(cache=True, fastmath=True)
def _dep(B, x, y, s, w, lut):
    H, W = B.shape[0], B.shape[1]
    ix = int(np.floor(x)); iy = int(np.floor(y))
    if ix < 0 or iy < 0 or ix >= W-1 or iy >= H-1: return
    fx = x-ix; fy = y-iy; n = lut.shape[0]
    k = int(min(max(s, 0.0), 1.0)*(n-1))
    for a in range(2):
        for b in range(2):
            p = w*(fx if b else 1-fx)*(fy if a else 1-fy)
            for c in range(6): B[iy+a, ix+b, c] += p*lut[k, c]
            B[iy+a, ix+b, 6] += p

@njit(cache=True, fastmath=True)
def linea(B, X, Y, S, P, lut, paso=0.5, vel=0.0):
    """Polilínea (X,Y) en píxeles con parámetro de color S y peso P por vértice.
    vel=0: densidad uniforme por longitud; vel=1: densidad proporcional al tiempo."""
    for i in range(len(X)-1):
        dx = X[i+1]-X[i]; dy = Y[i+1]-Y[i]
        d = np.sqrt(dx*dx+dy*dy)
        if not (d < 4000): continue
        n = int(d/paso)+1
        w0 = (d/n)*(1-vel) + vel/n
        for j in range(n):
            t = (j+0.5)/n
            _dep(B, X[i]+t*dx, Y[i]+t*dy, S[i]+t*(S[i+1]-S[i]), w0*(P[i]+t*(P[i+1]-P[i])), lut)

@njit(cache=True, fastmath=True)
def puntos(B, X, Y, S, P, lut):
    for i in range(len(X)): _dep(B, X[i], Y[i], S[i], P[i], lut)

@njit(cache=True, fastmath=True)
def disco(B, x, y, r, s, w, lut):
    for iy in range(int(y-r-1), int(y+r+2)):
        for ix in range(int(x-r-1), int(x+r+2)):
            d = np.sqrt((ix-x)**2+(iy-y)**2); a = min(max(r+0.5-d, 0.0), 1.0)
            if a > 0: _dep(B, float(ix), float(iy), s, w*a, lut)

def grosor(B, r):
    """Convoluciona con un disco gaussiano para dar grosor al trazo."""
    from scipy.ndimage import gaussian_filter
    return np.stack([gaussian_filter(B[..., k], r) for k in range(7)], -1)

def revelar(B, modo, gan=1.0, gamma=1.0, brillo=0.35, corte=6.0):
    w = B[..., 6]; k = 0 if modo == "oscuro" else 3
    c = B[..., k:k+3]/np.maximum(w, 1e-12)[..., None]
    D = (np.maximum(w, 0)*gan)**gamma; a = 1-np.exp(-D)
    f = brillo*(1-np.exp(-np.maximum(D-1, 0)/corte))[..., None]
    c = c+(1-c)*f if modo == "oscuro" else c*(1-f)
    return np.dstack([np.clip(c, 0, 1)**(1/2.2), a]).astype(np.float32)

def sobre(A, F):
    """Compone la capa RGBA F sobre A (valores sRGB)."""
    a = F[..., 3:]+A[..., 3:]*(1-F[..., 3:])
    c = (F[..., :3]*F[..., 3:]+A[..., :3]*A[..., 3:]*(1-F[..., 3:]))/np.maximum(a, 1e-9)
    return np.dstack([c, a])

def guardar(nombre, modo, A, escala=1, calidad=93):
    """Compone sobre el fondo de página (negro o blanco puros), reduce y guarda en JPEG 4:4:4."""
    f = 0.0 if modo == "oscuro" else 1.0
    P = (A[..., :3]*A[..., 3:]+f*(1-A[..., 3:])).astype(np.float32)
    if escala != 1:
        h, w = int(P.shape[0]/escala), int(P.shape[1]/escala)
        P = np.dstack([np.asarray(Image.fromarray(P[..., i]).resize((w, h), Image.LANCZOS)) for i in range(3)])
    im = Image.fromarray((np.clip(P, 0, 1)*255+0.5).astype(np.uint8), "RGB")
    os.makedirs(DIR, exist_ok=True)
    im.save(os.path.join(DIR, f"{nombre}-{modo}.jpg"), quality=calidad, subsampling=0, optimize=True)
    return im

class Camara:
    """Proyección en perspectiva: órbita (az, el), distancia d, centrada en c."""
    def __init__(s, az, el, d, foco, W, H, c=(0, 0, 0), cx=0.5, cy=0.5):
        a, e = np.radians(az), np.radians(el)
        s.f = -np.array([np.cos(e)*np.cos(a), np.cos(e)*np.sin(a), np.sin(e)])
        s.r = np.array([-np.sin(a), np.cos(a), 0.0]); s.u = np.cross(s.r, s.f)
        s.c = np.array(c, float); s.d, s.k = d, foco*W; s.ox, s.oy = cx*W, cy*H
    def __call__(s, X):
        V = np.asarray(X, float)-s.c; z = V@s.f+s.d
        return s.ox+s.k*(V@s.r)/z, s.oy-s.k*(V@s.u)/z, z
