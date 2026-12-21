"""Portada T1: hélice de paso y radio variables con su cinta binormal y triedros de Frenet."""
import numpy as np, sys
from trazo import *
esc = float(sys.argv[1]) if len(sys.argv) > 1 else 1.0
W, H = int(4200*esc), int(2100*esc)
def curva(t):
    R = 0.92+0.16*np.sin(t/7.0+0.6); return np.stack([0.215*t, R*np.cos(t), R*np.sin(t)], -1)
T0, T1 = -5.0*np.pi, 5.0*np.pi
def marco(t, h=1e-3):
    v = (curva(t+h)-curva(t-h))/(2*h); a = (curva(t+h)-2*curva(t)+curva(t-h))/h**2
    T = v/np.linalg.norm(v, axis=-1, keepdims=True); b = np.cross(v, a); Bn = b/np.linalg.norm(b, axis=-1, keepdims=True)
    return T, np.cross(Bn, T), Bn
cam = Camara(-57, 17, 13.5, 1.62, W, H, (0, 0, 0.0))
B = bufer(W, H); A = bufer(W, H)
t = np.linspace(T0, T1, 760); C = curva(t); T, N, Bn = marco(t); s = (t-T0)/(T1-T0)
centro = C*np.array([1, 0, 0])
for i in range(len(t)):                       # abanico curva -> eje instantáneo (normales principales)
    L = np.linspace(0, 1, 60)[:, None]; P = C[i]+L*0.93*N[i]
    x, y, d = cam(P); linea(B, x, y, np.full(60, s[i]), (1-0.8*L[:, 0])*np.clip(5.2-0.32*d, .25, 1.6), LUT)
for l in np.linspace(0, 1, 13)[1:]:           # líneas paralelas de la cinta
    x, y, d = cam(C+l*0.93*N); linea(B, x, y, s, np.full(len(t), 0.5*(1-l)+.1), LUT)
tt = np.linspace(T0, T1, 9000); x, y, d = cam(curva(tt))
linea(A, x, y, (tt-T0)/(T1-T0), np.clip(5.6-0.35*d, .5, 1.8), LUT); A = grosor(A, 3.2*esc)
F = bufer(W, H)
for ti in np.linspace(T0+0.9, T1-0.9, 25):    # binormales
    Ti, Ni, Bi = marco(np.array([ti])); c = curva(np.array([ti]))[0]; L = np.linspace(0, 1, 40)
    for e, l in ((Bi[0], 0.55), (-Ni[0], 0.42)):
        x, y, d = cam(c+(L*l)[:, None]*e); linea(F, x, y, np.full(40, (ti-T0)/(T1-T0)), np.full(40, 1.0), LUT)
F = grosor(F, 1.7*esc); B = grosor(B, 0.8*esc)
for m in ("oscuro", "claro"):
    Z = revelar(B, m, 1.9*esc, 0.9, 0.3, 8); Z = sobre(Z, revelar(F, m, 9*esc, 1, 0.2)); Z = sobre(Z, revelar(A, m, 16*esc, 1, 0.75 if m == "oscuro" else 0.35, 3))
    guardar("portada1", m, Z, 1.4)
