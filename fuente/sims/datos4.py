"""Datos numéricos de las figuras del Tema 4 (y comprobaciones de los resultados analíticos)."""
import numpy as np
from scipy.integrate import solve_ivp, quad
from scipy.optimize import brentq
D = "../datos/"
def guarda(n, cols, cab): np.savetxt(D+n, np.column_stack(cols), "%.5f", header=cab, comments="")
def integra(f, y0, T, n, tol=1e-11): 
    s = solve_ivp(f, (0, T), y0, "DOP853", t_eval=np.linspace(0, T, n), rtol=tol, atol=tol); return s.t, s.y
central = lambda F: (lambda t, y: [y[2], y[3], F(np.hypot(y[0], y[1]))*y[0]/np.hypot(y[0], y[1]), F(np.hypot(y[0], y[1]))*y[1]/np.hypot(y[0], y[1])])

# 1. rosetas F = -r^n, mismo cociente de velocidad inicial
for tag, n, v, T in (("osc", 1.0, 0.45, 2*np.pi), ("log", -1.0, 0.45, 26.5), ("kep", -2.0, 0.62, 6), ("nk", -2.5, 0.62, 21.5)):
    t, y = integra(central(lambda r: -r**n), [1, 0, 0, v], T, 1300); guarda(f"ros_{tag}.dat", (y[0], y[1], t/T), "x y s")
    r = np.hypot(y[0], y[1]); k = np.where((r[1:-1] < r[:-2]) & (r[1:-1] < r[2:]))[0]
    ph = np.unwrap(np.arctan2(y[1], y[0])); print(tag, "ángulo apsidal (grados):", np.degrees(ph[k[0]+1]) if len(k) else None, " casi circular:", 180/np.sqrt(3+n), "rmin", r.min())

# 2. ángulo apsidal en U = k ln r en función de rmin/rmax
def Phi(q):   # rmax=1, rmin=q ; L² = 2 ln(1/q)/(1/q²-1), E = L²/2
    L2 = 2*np.log(1/q)/(1/q**2-1); L = np.sqrt(L2); m, h = (1+q)/2, (1-q)/2
    f = lambda a: L*h*np.cos(a)/((m+h*np.sin(a))**2*np.sqrt(max(L2-2*np.log(m+h*np.sin(a))-L2/(m+h*np.sin(a))**2, 1e-300)))
    return quad(f, -np.pi/2, np.pi/2, limit=400, epsabs=1e-9)[0]
q = np.linspace(0.02, 0.985, 70); P = np.array([Phi(x) for x in q]); guarda("apsidal_log.dat", (q, np.degrees(P)), "q phi")
print("Phi log: q->1", np.degrees(P[-1]), " q->0", np.degrees(P[0]), " q=0.18", np.degrees(Phi(0.1808)))
for x in (0.3, 0.7):
    L = np.sqrt(2*np.log(1/x)/(1/x**2-1)); t, y = integra(central(lambda r: -1/r), [1, 0, 0, L], 34, 1700); guarda(f"log_{int(10*x)}.dat", (y[0], y[1], t/34), "x y s")

# 3. rozamiento + fuerza central: L(t) = L0 e^{-λt/m}
lam = 0.12; f = lambda t, y: [y[2], y[3], -y[0]/np.hypot(*y[:2])**3-lam*y[2], -y[1]/np.hypot(*y[:2])**3-lam*y[3]]
t, y = integra(f, [1, 0, 0, 1.05], 13, 1100); Lz = y[0]*y[3]-y[1]*y[2]; guarda("espiral.dat", (t, y[0], y[1], Lz/Lz[0], np.exp(-lam*t)), "t x y L exacta")
print("roz: error máx L", np.abs(Lz/Lz[0]-np.exp(-lam*t)).max())

# 4. anomalía: exacta frente a orden e
for e in (0.0167, 0.2056, 0.5):
    M = np.linspace(0, 2*np.pi, 181); E = np.array([brentq(lambda E: E-e*np.sin(E)-m, -1, 8) for m in M])
    ph = np.unwrap(2*np.arctan2(np.sqrt(1+e)*np.sin(E/2), np.sqrt(1-e)*np.cos(E/2)))
    guarda(f"anom_{int(1e4*e)}.dat", (M/np.pi, ph-M, 2*e*np.sin(M)), "M ex lin"); print("anomalía e=", e, "error máx (grados)", np.degrees(np.abs(ph-M-2*e*np.sin(M)).max()))

# 5. tres cuerpos: solución de Lagrange, estable e inestable
def tres(m, eps, T, n):
    m = np.array(m, float); d = 1.0; R = np.array([[0, 0], [1, 0], [.5, 3**.5/2]]); R -= (m[:, None]*R).sum(0)/m.sum(); w = np.sqrt(m.sum()/d**3)
    V = w*np.stack([-R[:, 1], R[:, 0]], 1); V[2] *= 1+eps; V -= (m[:, None]*V).sum(0)/m.sum()
    def f(t, y):
        r = y[:6].reshape(3, 2); a = np.zeros((3, 2))
        for i in range(3):
            for j in range(3):
                if i != j: a[i] += m[j]*(r[j]-r[i])/np.linalg.norm(r[j]-r[i])**3
        return np.r_[y[6:], a.ravel()]
    t, y = integra(f, np.r_[R.ravel(), V.ravel()], T*2*np.pi/w, n, 1e-11)
    print("masas", m, "Routh:", m.sum()**2/(m[0]*m[1]+m[1]*m[2]+m[0]*m[2]), ">27?"); return t, y
t, y = tres([1, 1, 1], 0.0, 1, 200); print("periodo exacto: retorno", np.abs(y[:6, -1]-y[:6, 0]).max())
t, y = tres([1, 1, 1], 1e-3, 3.35, 1500); guarda("tres_in.dat", (*y[:6], t/t[-1]), "x1 y1 x2 y2 x3 y3 s")
# renacuajos: m3 (pequeña) parte en reposo en el sistema que gira, desplazada un ángulo del vértice
def renacuajo(nombre, m, ang, vueltas, n):
    m = np.array(m, float); mu = m[1]/(m[0]+m[1]); w = np.sqrt(m[0]+m[1])
    R = np.array([[-mu, 0], [1-mu, 0], [np.cos(np.radians(ang))-mu, np.sin(np.radians(ang))]]); V = w*np.stack([-R[:, 1], R[:, 0]], 1)
    V -= (m[:, None]*V).sum(0)/m.sum()
    def f(t, y):
        r = y[:6].reshape(3, 2); a = np.zeros((3, 2))
        for i in range(3):
            for j in range(3):
                if i != j: a[i] += m[j]*(r[j]-r[i])/np.linalg.norm(r[j]-r[i])**3
        return np.r_[y[6:], a.ravel()]
    t, y = integra(f, np.r_[R.ravel(), V.ravel()], vueltas*2*np.pi/w, n, 1e-10)
    d = y[2:4]-y[0:2]; th = np.arctan2(d[1], d[0]); c, s = np.cos(th), np.sin(th); q = y[4:6]-y[0:2]
    X, Y = c*q[0]+s*q[1]-mu, -s*q[0]+c*q[1]; A = np.degrees(np.unwrap(np.arctan2(Y, X+mu)))
    guarda(nombre, (X, Y, t/t[-1]), "x y s"); print(nombre, "ángulo entre", A.min().round(1), "y", A.max().round(1), "Routh", (m.sum()**2/(m[0]*m[1]+m[1]*m[2]+m[0]*m[2])).round(1))
for i, (g, v) in enumerate([(56, 13), (50, 13), (42, 13), (-64, 13), (-50, 13), (-42, 13)]): renacuajo(f"tro_{i}.dat", [1, 0.01, 1e-4], g, v, 1400)

# 6. Rutherford: histograma Monte Carlo de ángulos (trayectorias integradas, no fórmula)
from numba import njit, prange
@njit(fastmath=True)
def uno(b, k, X0=60.0, c=0.012):
    u = (1-2*k/X0)**.5; x, y, v = -X0, b/u, 0.0     # velocidad tal que v_inf = 1
    while True:                                  # leapfrog con paso proporcional a r
        r2 = x*x+y*y; r = r2**.5; h = c*r; g = k/(r2*r)
        u += h/2*g*x; v += h/2*g*y; x += h*u; y += h*v
        r2 = x*x+y*y; g = k/(r2*r2**.5); u += h/2*g*x; v += h/2*g*y
        if x*u+y*v > 0 and r2 > X0*X0: return np.arctan2(v, u)
@njit(parallel=True)
def disp(b, k):
    th = np.empty(len(b))
    for i in prange(len(b)): th[i] = abs(uno(b[i], k))
    return th
rng = np.random.default_rng(1); NB = 1_000_000; bm = 8.0; b = bm*np.sqrt(rng.random(NB)); th = disp(b, 1.0)   # U=k/r, k=1, m=v0=1 (2E=1)
ed = np.radians(np.linspace(20, 180, 33)); N, _ = np.histogram(th, ed); dO = 2*np.pi*(np.cos(ed[:-1])-np.cos(ed[1:])); ds = N/NB*np.pi*bm**2/dO; c = (ed[1:]+ed[:-1])/2
teo = (1/2)**2/np.sin(c/2)**4; print("Rutherford MC/teoría:", (ds/teo)[:6], (ds/teo)[-4:]); guarda("rutherford.dat", (np.degrees(c), ds, teo, ds/np.sqrt(np.maximum(N, 1))), "th mc teo err")
bb = np.array([0.0, .1, .25, .45, .7, 1, 1.4, 2, 2.8, 3.8])
for i, x in enumerate(np.r_[-bb[:0:-1], bb]):
    t, y = integra(central(lambda r: 1/r**2), [-9, x, 1, 0], 22, 260); guarda(f"haz_{i}.dat", (y[0], y[1]), "x y")
# 7. planetas (a en UA, T en años)
pl = dict(Mercurio=(.387, .241), Venus=(.723, .615), Tierra=(1, 1), Marte=(1.524, 1.881), Jupiter=(5.203, 11.862), Saturno=(9.537, 29.457), Urano=(19.19, 84.02), Neptuno=(30.07, 164.8))
print("T²/a³:", {k: round(T**2/a**3, 4) for k, (a, T) in pl.items()})
# 8. Yukawa: razón áurea
g = (1+5**.5)/2; print("L²max/(mka) =", g**3*np.exp(-g))
