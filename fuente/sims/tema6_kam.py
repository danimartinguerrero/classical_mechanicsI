"""Portada T6: sección estroboscópica del rotor pateado H = p²/2 + K cos q Σδ(t-n)."""
import numpy as np, sys
from trazo import *
from trazo import _dep
from numba import njit
esc = float(sys.argv[1]) if len(sys.argv) > 1 else 1.0
W, H = int(4200*esc), int(2100*esc); K = 0.971635

@njit(fastmath=True)
def lyap(q, p, K, n):
    """Exponente de Lyapunov a tiempo finito (vector tangente renormalizado)."""
    a, b, S = 1.0, 0.3, 0.0
    for _ in range(n):
        c = K*np.cos(q); p = (p+K*np.sin(q)) % (2*np.pi); q = (q+p) % (2*np.pi)
        b = b+c*a; a = a+b; r = np.sqrt(a*a+b*b); S += np.log(r); a /= r; b /= r
    return S/n
@njit(fastmath=True)
def mapa(B, q0, p0, s, n, w0, K, lut, W, H):
    tp = 2*np.pi
    for i in range(len(q0)):
        q, p = q0[i], p0[i]; caos = lyap(q, p, K, 6000) > 0.012; w = w0*(0.028 if caos else 1.0); si = 0.05 if caos else s[i]
        for j in range(n):
            p = (p+K*np.sin(q)) % tp; q = (q+p) % tp
            y = (1-((p+np.pi) % tp)/tp)*(H-1)
            for c in range(3):
                x = (q/tp+c-0.5)*(W/2)
                if 0 <= x < W-1: _dep(B, x, y, si, w, lut)
B = bufer(W, H); M = 210; n = int(260000*esc**2)
p0 = np.concatenate([np.linspace(0, 2*np.pi, M), np.linspace(0, 2*np.pi, M//2)]); q0 = np.concatenate([np.full(M, np.pi), np.full(M//2, 0.02)])
s = np.abs(((p0+np.pi) % (2*np.pi))/np.pi-1)**0.8
s = 0.15+0.85*(1-s)
mapa(B, q0, p0, s, n, 1.0, K, LUT, W, H)
print("densidad:", np.percentile(B[..., 6], [5, 50, 95, 99.9]))
B = grosor(B, 0.6*esc); med = np.median(B[..., 6][B[..., 6] > 0])
yy = np.linspace(-1, 1, H)[:, None]; xx = np.linspace(-1, 1, W)[None]
vi = np.clip((1-np.abs(xx)**14)*(1-np.abs(yy)**14), 0, 1).astype(np.float32)
for m in ("oscuro", "claro"):
    A = revelar(B/med, m, 0.30 if m == 'oscuro' else 0.26, 1.15, 0.35, 8); A[..., 3] *= vi
    guardar("portada6", m, A, 1.4)
