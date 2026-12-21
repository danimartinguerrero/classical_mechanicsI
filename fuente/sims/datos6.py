"""Datos numéricos de las figuras del Tema 6 (fuente/datos/*.dat)."""
import numpy as np, os
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "datos")
def guarda(n, cols, cab): np.savetxt(os.path.join(D, n), np.column_stack(cols), fmt="%.6g", header=cab, comments="")
def yoshida(q, p, F, dt, n):
    """Integrador simpléctico de 4.º orden para H = p²/2 + V(q)."""
    w1 = 1/(2-2**(1/3)); w0 = 1-2*w1
    for _ in range(n):
        for w in (w1, w0, w1): p = p+0.5*w*dt*F(q); q = q+w*dt*p; p = p+0.5*w*dt*F(q)
    return q, p
# 1. retrato de fases del péndulo (H = p²/2 - cos q): curvas de nivel
q = np.linspace(-np.pi, np.pi, 401)
for i, E in enumerate((-0.8, -0.4, 0.0, 0.4, 0.8, 1.0, 1.4, 1.9, 2.5)):
    if E < 1: a = np.arccos(-E); th = np.linspace(0, 2*np.pi, 401); x = a*np.sin(th); y = np.sign(np.cos(th))*np.sqrt(np.maximum(0, 2*(E+np.cos(x))))
    else: x = np.r_[q, np.nan, q]; r = np.sqrt(np.maximum(0, 2*(E+np.cos(q)))); y = np.r_[r, np.nan, -r]
    guarda(f"pend_{i}.dat", (x, y), "q p")
# 2. Liouville: una mancha circular del espacio de fases que evoluciona con el péndulo
N = 6000; th = np.linspace(0, 2*np.pi, N+1); q0, p0 = 0.95+0.42*np.cos(th), 0.75+0.42*np.sin(th)
area = lambda q, p: 0.5*abs(np.sum(q[:-1]*p[1:]-q[1:]*p[:-1]))
for i, t in enumerate((0, 1.6, 4.4, 9.5, 21.0)):
    Q, P = yoshida(q0, p0, lambda q: -np.sin(q), 0.01, int(round(t/0.01))); print(f"t={t}: área {area(Q, P):.6f}  (inicial {area(q0, p0):.6f})  q en [{Q.min():.2f},{Q.max():.2f}]")
    s = np.r_[0, np.cumsum(np.hypot(np.diff(Q), np.diff(P)))]; k = np.interp(np.linspace(0, s[-1], 420 if i < 4 else 900), s, np.arange(N+1)).astype(int); guarda(f"liou_{i}.dat", (Q[k], P[k]), "q p")
# 3. partícula en el cilindro con F = -k r: perspectiva con parte oculta
R, w, W = 1.0, 1.0, 0.31; t = np.linspace(0, 2*np.pi/W*1.0, 1500); phi = W*t; z = 1.05*np.cos(w*t+0.4); el = np.radians(20)
x, y = R*np.cos(phi), R*np.sin(phi); X, Y = x, z*np.cos(el)+y*np.sin(el); vis = y < 0
def tramos(nombre, m):
    a, b = X.copy(), Y.copy(); a[~m] = np.nan; b[~m] = np.nan; guarda(nombre, (a, b), "x y")
tramos("cil_vis.dat", vis); tramos("cil_ocu.dat", ~vis); guarda("cil_plano.dat", (phi/np.pi, z), "phi z")
