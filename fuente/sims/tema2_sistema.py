"""Portada T2: sólido de N partículas que gira libremente (Euler, eje inestable) mientras su CM cae en parábola."""
import numpy as np, sys
from trazo import *
esc = float(sys.argv[1]) if len(sys.argv) > 1 else 1.0
W, H = int(4200*esc), int(2100*esc)
# vértices de un icosaedro deformado (elipsoide triaxial)
g = (1+5**.5)/2; V = np.array([[0, a, b*g] for a in (1, -1) for b in (1, -1)]); V = np.concatenate([V, V[:, [2, 0, 1]], V[:, [1, 2, 0]]])
V = V/np.linalg.norm(V[0])*np.array([0.36, 0.60, 0.78])
I = np.diag((V**2).sum()*np.eye(3)-np.einsum('ni,nj->ij', V, V)); print("I =", I)
n = 24000; T = 6.0; dt = T/n; w = np.array([0.05, 7.4, 0.35]); Q = np.eye(3); Rot = np.empty((n+1, 3, 3)); Rot[0] = Q
f = lambda w: np.array([(I[1]-I[2])*w[1]*w[2]/I[0], (I[2]-I[0])*w[2]*w[0]/I[1], (I[0]-I[1])*w[0]*w[1]/I[2]])
def ex(v):
    a = np.linalg.norm(v); K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]])/a
    return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
for i in range(n):
    k1 = f(w); wm = w+dt/2*k1; Q = Q@ex(wm*dt); w = w+dt*f(wm); Rot[i+1] = Q
u = np.linspace(-1, 1, n+1); CM = np.stack([3.35*u, 0*u, 1.75*(1-u**2)-0.95], 1)
cam = Camara(-90, 8, 12, 1.42, W, H)
X = CM[:, None]+np.einsum('tij,nj->tni', Rot, V)
s = (u+1)/2; B = bufer(W, H); C = bufer(W, H); D = bufer(W, H); P = bufer(W, H)
for k in range(len(V)):
    x, y, d = cam(X[:, k]); linea(B, x, y, s, np.clip(1.9-0.35*(d-11.4), .35, 2.0), LUT)
ar = [(i, j) for i in range(12) for j in range(i) if np.linalg.norm(V[i]/[.36, .6, .78]-V[j]/[.36, .6, .78]) < 1.2]
for q in np.linspace(0.02, 0.98, 9):
    i = int(q*n); x, y, d = cam(X[i])
    for a, b in ar: linea(C, x[[a, b]], y[[a, b]], np.full(2, s[i]), np.clip(1.6-0.6*(d[[a, b]]-11.6), .4, 1.8), LUT)
    for a in range(12): disco(P, x[a], y[a], (13-3.0*(d[a]-12))*esc, s[i], 8.0, LUT)
    x, y, d = cam(CM[i:i+1]); disco(D, x[0], y[0], 13*esc, 0.0, 8.0, plano("#F4F4F4", "#17191E"))
x, y, d = cam(CM); linea(D, x, y, 0*s, np.full(n+1, 3.0), plano("#F4F4F4", "#17191E"))
B = grosor(B, 1.2*esc); C = grosor(C, 1.5*esc); D = grosor(D, 2.2*esc); P = grosor(P, 0.8*esc)
for m in ("oscuro", "claro"):
    Z = revelar(B, m, 3.2*esc, 0.9, 0.3, 8); Z = sobre(Z, revelar(C, m, 9*esc, 1, 0.2)); Z = sobre(Z, revelar(D, m, 8*esc, 1, 0)); Z = sobre(Z, revelar(P, m, 1, 1, 0))
    guardar("portada2", m, Z, 1.4)
