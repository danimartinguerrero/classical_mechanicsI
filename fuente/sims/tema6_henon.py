"""Secciones de Poincaré del sistema de Hénon-Heiles, H = (px²+py²+x²+y²)/2 + x²y - y³/3, en x=0, px>0."""
import numpy as np, sys
from trazo import *
from trazo import _dep
from numba import njit, prange
S = 1000
w1 = 1/(2-2**(1/3)); w0 = 1-2*w1
@njit(fastmath=True)
def paso(x, y, u, v, dt):
    for w in (w1, w0, w1):
        h = 0.5*w*dt; u -= h*(x+2*x*y); v -= h*(y+x*x-y*y); x += w*dt*u; y += w*dt*v; u -= h*(x+2*x*y); v -= h*(y+x*x-y*y)
    return x, y, u, v
@njit(parallel=True)
def secciones(E, Y0, V0, n):
    M = len(Y0); out = np.full((M, n, 2), np.nan); err = np.zeros(M)
    for k in prange(M):
        y, v = Y0[k], V0[k]; r = 2*E-v*v-y*y+2*y**3/3
        if r <= 0 or y >= 1: continue          # y>1: fuera del pozo
        x, u = 0.0, np.sqrt(r); c = 0; dt = 0.02
        while c < n and y*y+x*x < 4:
            X, Y, U, V = paso(x, y, u, v, dt)
            if x < 0 <= X:
                f = -x/(X-x); h = dt*f; a, b, g, d = paso(x, y, u, v, h); h2 = -a/g; a, b, g, d = paso(a, b, g, d, h2)
                if c < n: out[k, c, 0] = b; out[k, c, 1] = d; c += 1
            x, y, u, v = X, Y, U, V
        err[k] = abs(0.5*(x*x+y*y+u*u+v*v)+x*x*y-y**3/3-E)
    return out, err
lim = {1/12: (-0.42, 0.56, 0.49), 1/8: (-0.52, 0.74, 0.63), 1/6: (-0.50, 1.00, 0.58)}
for i, (E, (a, b, c)) in enumerate(lim.items()):
    y = np.linspace(a, b, 60); Y0 = np.r_[y, np.zeros(14)]; V0 = np.r_[np.zeros(60), np.linspace(-c, c, 14)*0.97*np.sqrt(2*E)/c]
    P, err = secciones(E, Y0, V0, 3500 if E < 0.16 else 2500); print("E", E, "error máx. de energía", err.max())
    B = bufer(S, S); ym, yM, pM = a-0.02, b+0.02, c+0.02
    for k in range(len(Y0)):
        q = P[k]; q = q[np.isfinite(q[:, 0])]
        if len(q) < 100: continue
        X, Z = (q[:, 0]-ym)/(yM-ym)*(S-1), (1-(q[:, 1]+pM)/(2*pM))*(S-1); H2 = np.histogram2d(X, Z, 64, [[0, S], [0, S]])[0]; f = (H2 > 0).mean()
        caos = f > 0.13; s = 0.05 if caos else 0.25+0.7*abs(k-30)/60 if k < 60 else 0.5
        puntos(B, X, Z, np.full(len(X), s), np.full(len(X), 0.16 if caos else 1.0), LUT)
    B = grosor(B, 0.9); med = np.median(B[..., 6][B[..., 6] > 0])
    for m in ("oscuro", "claro"): guardar(f"henon{i}", m, revelar(B/med, m, 0.55, 1.1, 0.3, 8), 1.0)
    print("   límites y", ym, yM, "p", pM)
