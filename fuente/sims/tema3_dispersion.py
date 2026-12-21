"""Portada T3: haz dispersado por un centro repulsivo U = k/r (hipérbolas exactas por integración)."""
import numpy as np, sys
from trazo import *
from numba import njit
esc = float(sys.argv[1]) if len(sys.argv) > 1 else 1.0
W, H = int(4200*esc), int(2100*esc)
@njit
def haz(b, n, dt, k, x0):
    O = np.empty((len(b), n, 2))
    for i in range(len(b)):
        x, y, u, v = x0, b[i], 1.0, 0.0
        for j in range(n):
            O[i, j] = x, y; r3 = (x*x+y*y)**1.5; u += dt/2*k*x/r3; v += dt/2*k*y/r3; x += dt*u; y += dt*v
            r3 = (x*x+y*y)**1.5; u += dt/2*k*x/r3; v += dt/2*k*y/r3
    return O
M = 81; b = np.linspace(-1.5, 1.5, M)+1e-4; O = haz(b, 6500, 0.001, 0.16, -2.9)
B = bufer(W, H); F = bufer(W, H); ce = W/5.6
for i in range(M):
    linea(B, W*0.5+ce*O[i, :, 0], H/2-ce*O[i, :, 1], np.full(6500, np.abs(b[i])/1.5), np.full(6500, 1.0), LUT)
fr = plano("#DDE3EE", "#30343C")
for j in range(350, 6500, 410):              # frentes: posiciones simultáneas del haz
    x, y = W*0.5+ce*O[:, j, 0], H/2-ce*O[:, j, 1]
    for i in range(M): disco(F, x[i], y[i], 4.6*esc, 0, 1.1, fr)
for r in (14, 26, 44, 70): disco(F, W*0.5, H/2, r*esc, 0, {14: 5, 26: .5, 44: .25, 70: .12}[r], fr)
yy = np.linspace(-1, 1, W)[None]; vi = np.clip((1-np.abs(yy)**10), 0, 1).astype(np.float32)
B = grosor(B, 1.3*esc); F = grosor(F, .7*esc)
for m in ("oscuro", "claro"):
    Z = sobre(revelar(B, m, 6*esc, 0.9, 0.4, 6), revelar(F, m, 1, 1, 0)); Z[..., 3] *= vi*np.clip((1-np.abs(np.linspace(-1, 1, H)[:, None])**12), 0, 1).astype(np.float32)
    guardar("portada3", m, Z, 1.4)
