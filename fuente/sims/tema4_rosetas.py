"""Portada T4: órbita en U = k ln r (F = -k/r) sobre el embudo de potencial."""
import numpy as np, sys
from trazo import *
from numba import njit
esc = float(sys.argv[1]) if len(sys.argv) > 1 else 1.0
W, H = int(4200*esc), int(2560*esc)

@njit
def orbita(r0, vt, T, dt, cada):
    n = int(T/dt); x, y, vx, vy = r0, 0.0, 0.0, vt; out = np.empty((n//cada, 2))
    w1 = 1/(2-2**(1/3)); w0 = 1-2*w1
    c = (w1/2, (w0+w1)/2, (w0+w1)/2, w1/2); d = (w1, w0, w1, 0.0)
    for i in range(n):
        if i % cada == 0 and i//cada < len(out): out[i//cada] = x, y
        for k in range(4):
            x += c[k]*dt*vx; y += c[k]*dt*vy
            q = d[k]*dt/(x*x+y*y); vx -= q*x; vy -= q*y
    return out

rmax = 1.0
O = orbita(rmax, 0.34, 330.0, 5e-4, 8)
r = np.hypot(O[:, 0], O[:, 1]); print("r_min/r_max =", r.min()/r.max(), " vueltas radiales ~", (np.diff(np.sign(np.diff(r))) > 0).sum())
z = lambda r: 0.42*np.log(r)
cam = Camara(-90, 31, 4.6, 1.88, W, H, (0, 0, -0.36), cy=0.52)
malla = plano("#8E97AB", "#6E7787"); B = bufer(W, H)
t = np.linspace(0, 2*np.pi, 1441)
for R in np.concatenate([np.geomspace(0.055, 0.2, 9)[:-1], np.linspace(0.2, 1.12, 24)]):
    x, y, d = cam(np.stack([R*np.cos(t), R*np.sin(t), np.full_like(t, z(R)-0.012)], 1))
    linea(B, x, y, 0*t, np.clip(1.9-0.28*d, .15, 1)*min(1, max(0, (R-0.05)/0.15))*min(1, (1.16-R)/0.1), malla)
R = np.geomspace(0.055, 1.12, 260)
for a in np.linspace(0, 2*np.pi, 73)[:-1]:
    x, y, d = cam(np.stack([R*np.cos(a), R*np.sin(a), z(R)-0.012], 1))
    linea(B, x, y, 0*R, np.clip(1.9-0.28*d, .15, 1)*np.clip((R-0.05)/0.15, 0, 1)*np.clip((1.16-R)/0.1, 0, 1), malla)
C = bufer(W, H)
x, y, d = cam(np.stack([O[:, 0], O[:, 1], z(r)], 1))
s = np.linspace(0, 1, len(x)); prof = np.clip(2.75-0.42*d, 0.6, 1.3)
linea(C, x, y, s, prof, LUT)
C = grosor(C, 1.5*esc); B = grosor(B, 0.8*esc)
for m in ("oscuro", "claro"):
    A = sobre(revelar(B, m, (1.9 if m == "oscuro" else 1.6)*esc, brillo=0), revelar(C, m, 3.0*2.5*esc, 0.95, 0.45, 9))
    guardar("portada4", m, A, 1.4)
