"""Portada T5: conjunto de péndulos dobles con condiciones iniciales casi idénticas."""
import numpy as np, sys
from trazo import *
from numba import njit, prange
esc = float(sys.argv[1]) if len(sys.argv) > 1 else 1.0
W, H = int(4200*esc), int(2360*esc); N = 1100
g, l1, l2, m1, m2 = 9.81, 1.0, 1.0, 1.0, 1.0

@njit
def f(q):
    a, b, u, v = q; D = a-b; M = m1+m2; c, s = np.cos(D), np.sin(D); den = M-m2*c*c
    return np.array([u, v, (-m2*l1*u*u*s*c+m2*g*np.sin(b)*c-m2*l2*v*v*s-M*g*np.sin(a))/(l1*den),
                     (m2*l2*v*v*s*c+M*g*np.sin(a)*c+M*l1*u*u*s-M*g*np.sin(b))/(l2*den)])
@njit(parallel=True)
def simula(N, n, dt, a0, b0, eps):
    Q = np.empty((N, n, 2))
    for k in prange(N):
        q = np.array([a0+eps*(k/(N-1)-0.5), b0, 0.0, 0.0])
        for i in range(n):
            Q[k, i] = q[:2]
            k1 = f(q); k2 = f(q+dt/2*k1); k3 = f(q+dt/2*k2); k4 = f(q+dt*k3); q = q+dt/6*(k1+2*k2+2*k3+k4)
    return Q
T, dt = 7.4, 0.002; n = int(T/dt)
Q = simula(N, n, dt, 2.30, 2.05, 2.2e-2)
X = l1*np.sin(Q[..., 0])+l2*np.sin(Q[..., 1]); Y = -l1*np.cos(Q[..., 0])-l2*np.cos(Q[..., 1])
print("separación final:", X[:, -1].std(), Y[:, -1].std())
ce = H*0.2575; ox, oy = W/2, H*0.405*1.0+H*0.03
B = bufer(W, H); t = np.linspace(0, 1, n)
peso = 1.0*np.ones(n)
for k in range(N):
    linea(B, ox+ce*X[k], oy-ce*Y[k], np.full(n, k/(N-1)), peso, LUT, 0.8, 0.35)
B = grosor(B, 0.9*esc)
# barras de una selección en el instante final
C = bufer(W, H); g0 = plano("#ECECEC", "#17191E")
x1 = l1*np.sin(Q[..., 0]); y1 = -l1*np.cos(Q[..., 0])
P = bufer(W, H)
i = 0
xs = ox+ce*np.array([0, x1[0, i], X[0, i]]); ys = oy-ce*np.array([0, y1[0, i], Y[0, i]])
linea(P, xs, ys, np.zeros(3), np.ones(3), g0); P = grosor(P, 2.4*esc)*6
for (x, y, r) in zip(xs, ys, (9*esc, 19*esc, 19*esc)): disco(P, x, y, r, 0.0, 6.0, g0)
for m in ("oscuro", "claro"):
    A = revelar(B, m, (0.13 if m == 'oscuro' else 0.085)*0.4/esc, 0.72, 0.6, 7)
    guardar("portada5", m, sobre(A, revelar(P, m, 1.0, 1, 0)), 1.4)
