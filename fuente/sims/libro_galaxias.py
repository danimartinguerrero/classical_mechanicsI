"""Portada del libro: encuentro de dos galaxias de disco (N cuerpos restringido, à la Toomre).

Cada galaxia es un halo rígido de Hernquist que sigue la órbita del problema de dos cuerpos
con fricción dinámica; las estrellas son partículas de prueba en discos exponenciales.
Integrador simpléctico de Störmer-Verlet (leapfrog). Unidades G = M1 = 1.
uso: libro_galaxias.py escala N_por_galaxia
"""
import numpy as np, sys
from trazo import *
from numba import njit, prange
esc = float(sys.argv[1]) if len(sys.argv) > 1 else 0.35
N = int(float(sys.argv[2])) if len(sys.argv) > 2 else 300_000
W, H = int(2480*esc), int(3508*esc)
M1, M2, a1, a2 = 1.0, 0.72, 0.55, 0.46
rng = np.random.default_rng(11)

def orbita(T, dt):
    """Movimiento relativo: caída casi parabólica con pericentro rp; se integra hacia atrás y hacia delante."""
    n = int(T/dt); mu = M1*M2/(M1+M2)
    rp = 1.15; r = np.array([rp, 0.0, 0.0])
    f = lambda r: -(M1+M2)*r/(np.linalg.norm(r)*(np.linalg.norm(r)+a1+a2)**2)
    v = np.array([0.0, 1.02*np.sqrt(2*(M1+M2)/(rp+a1+a2)), 0.0])
    return r, v, f
def trayectoria(tm, tM, dt, eta=0.085):
    r0, v0, f = orbita(1, dt)
    def integra(n, s):
        r, v = r0.copy(), v0.copy(); R = [r.copy()]
        for _ in range(n):
            fr = (lambda r, v: f(r)-(eta*np.exp(-np.linalg.norm(r)/1.6)*v if s > 0 else 0))
            v = v+s*dt/2*fr(r, v); r = r+s*dt*v; v = v+s*dt/2*fr(r, v); R.append(r.copy())
        return np.array(R)
    A = integra(int(tm/dt), -1)[::-1]; Bb = integra(int(tM/dt), 1)[1:]
    return np.concatenate([A, Bb])

def giro(i, w):
    ci, si, cw, sw = np.cos(i), np.sin(i), np.cos(w), np.sin(w)
    return np.array([[cw, -sw, 0], [sw, cw, 0], [0, 0, 1.0]])@np.array([[1, 0, 0], [0, ci, -si], [0, si, ci]])
def disco_exp(N, M, a, h, rmax, G):
    u = rng.random(3*N); R = -h*np.log(rng.random(3*N)*rng.random(3*N)); R = R[(R < rmax) & (R > 0.015)][:N]
    f = 2*np.pi*rng.random(len(R)); vc = np.sqrt(M*R)/(R+a)
    X = np.stack([R*np.cos(f), R*np.sin(f), 0.018*rng.standard_normal(len(R))], 1)
    V = np.stack([-vc*np.sin(f), vc*np.cos(f), 0*R], 1)+0.022*rng.standard_normal((len(R), 3))
    return X@G.T, V@G.T, R/rmax

@njit(parallel=True, fastmath=True)
def evol(X, V, C1, C2, dt, M1, M2, a1, a2):
    n = (len(C1)-1)
    for i in prange(len(X)):
        x, y, z = X[i]; u, v, w = V[i]
        for k in range(n+1):
            ax = ay = az = 0.0
            for (C, M, a) in ((C1, M1, a1), (C2, M2, a2)):
                dx, dy, dz = C[k, 0]-x, C[k, 1]-y, C[k, 2]-z
                r = np.sqrt(dx*dx+dy*dy+dz*dz+4e-4); q = M/(r*(r+a)**2)
                ax += q*dx; ay += q*dy; az += q*dz
            h = dt if 0 < k < n else dt/2
            u += h*ax; v += h*ay; w += h*az
            if k < n: x += dt*u; y += dt*v; z += dt*w
        X[i] = x, y, z; V[i] = u, v, w

if __name__ == "__main__":
    dt = 0.01; tm, tM = 9.0, float(sys.argv[3]) if len(sys.argv) > 3 else 8.2
    Rr = trayectoria(tm, tM, dt); m = M1+M2
    C1, C2 = -M2/m*Rr, M1/m*Rr
    V1, V2 = (C1[1]-C1[0])/dt, (C2[1]-C2[0])/dt
    G1, G2 = giro(np.radians(18), np.radians(35)), giro(np.radians(-52), np.radians(-40))
    XA, VA, rA = disco_exp(N, M1, a1, 0.30, 1.55, G1); XB, VB, rB = disco_exp(int(0.8*N), M2, a2, 0.25, 1.30, G2)
    X = np.concatenate([XA+C1[0], XB+C2[0]]); V = np.concatenate([VA+V1, VB+V2])
    evol(X, V, C1, C2, dt, M1, M2, a1, a2)
    s = np.concatenate([1.0-0.95*rA**0.55, 1.0-0.95*rB**0.55]); g = np.r_[np.zeros(len(rA)), np.ones(len(rB))]
    np.savez("../build/galaxias.npz", X=X.astype(np.float32), s=s.astype(np.float32), g=g.astype(np.int8), C1=C1, C2=C2)
    print("separación final", np.linalg.norm(Rr[-1]), " r99", np.percentile(np.linalg.norm(X, axis=1), [50, 90, 99]))

    # ---- Composición de la portada (A4 vertical) ----
    import json
    cam = Camara(-52, 47, 15, 2.30, W, H, (0.12, -0.25, 0), cx=0.5, cy=0.585)
    x, y, z = cam(X); B = bufer(W, H)
    puntos(B, x, y, s, np.ones(len(x), np.float32), LUT)
    B /= (N/4e6)/(esc**2)*1.0; B = grosor(B, 0.9*esc) if esc > 0.5 else B
    hal = grosor(B, 16*esc)
    for m_ in ("oscuro", "claro"):
        A = revelar(B, m_, 0.55, 0.58, 0.85 if m_ == "oscuro" else 0.45, 6)
        if m_ == "oscuro": A = sobre(revelar(hal, m_, 0.05, 0.9, 0.2, 6), A)
        guardar("portada-libro", m_, A, 1, 92)
    k = slice(0, len(C1), 10); P = {}
    for n_, C in (("a", C1), ("b", C2), ("cm", (M1*C1+M2*C2)/(M1+M2))):
        u, v, _ = cam(C[k]); np.savetxt(f"../datos/galaxia_{n_}.dat", np.stack([np.arange(len(u))*0.1-tm, u/W*21, 29.7-v/H*29.7], 1), "%.4f", header="t x y", comments="")
