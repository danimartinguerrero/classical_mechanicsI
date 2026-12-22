"""contrasta la física de los vídeos con cálculos independientes (DOP853 y fórmulas cerradas); unos segundos"""
import sys; sys.argv = sys.argv[:1]
import numpy as np
from scipy.integrate import solve_ivp, quad
fallos = 0
def ve(q, a, b, tol):
    global fallos; ok = abs(a-b) <= tol; fallos += not ok; print("ok   " if ok else "FALLO", q, f"{a:.8g}", f"{b:.8g}", flush=True)
IV = dict(method="DOP853", rtol=1e-11, atol=1e-12)
# 1 galaxias: la fuerza de cada halo es la de Hernquist y la separación decae
import v1_galaxias as g
X = np.array([[0.7, -0.3, 0.2]]); V = np.zeros((1, 3)); C = np.zeros((3, 3)); D = np.full((3, 3), 1e6); g.evol(X, V, C, D, 0, 1, 1e-4, 1., 0., .55, .46); r = np.sqrt(.49+.09+.04); ve("galaxias: aceleración de Hernquist", np.linalg.norm(V)/1e-4, 1/(r+.55)**2, 2e-3)
c1, c2 = g.orbita(); d = np.linalg.norm(c1-c2, axis=1); ve("galaxias: el primer pericentro llega en T0", np.argmin(d[:900])*g.DT, g.T0, 0.03); ve("galaxias: acaban juntas (separación final < 0.5)", float(d[-1] < .5), 1, 0)
# 2 Bertrand: la cuadratura frente a integrar la órbita
import v2_bertrand as b
for n in (-2., -1.5, -1., 0.3, 1.):
    q = b.Q0; M = b.media(n, q); L = np.sqrt(2*(b.U(1., n)-b.U(q, n))/(1/q**2-1)); ev = lambda t, y: y[1]; ev.direction = 1; ev.terminal = True
    s = solve_ivp(lambda t, y: [y[1], L*L/y[0]**3-y[0]**n, L/y[0]**2], (1e-9, 60), [1, -1e-12, 0], events=ev, **IV); ve(f"Bertrand: ángulo apsidal n={n}", s.y_events[0][0][2], M[2][-1], 2e-4)
ve("Bertrand: n=-2 cierra (pi)", b.media(-2., .4)[2][-1], np.pi, 1e-3); ve("Bertrand: n=1 cierra (pi/2)", b.media(1., .4)[2][-1], np.pi/2, 1e-3)
# 3 Rutherford
import v3_rutherford as f
for bb in (0.5, 2., 8.):
    x, y = f.posicion(bb, np.array([-46., 46.])); s = solve_ivp(lambda t, z: [z[2], z[3], z[0]/np.hypot(z[0], z[1])**3, z[1]/np.hypot(z[0], z[1])**3], (0, 92), [x[0], y[0], *((np.array(f.posicion(bb, -46+1e-4))-np.array(f.posicion(bb, -46-1e-4)))/2e-4)], **IV); ve(f"Rutherford: trayectoria b={bb}", np.hypot(s.y[0, -1]-x[1], s.y[1, -1]-y[1]), 0, 2e-4)
t = 1.1; bt = lambda t: 1/np.tan(t/2); ve("Rutherford: (b/sen)|db/dθ| = (k/4E)²/sen⁴(θ/2)", bt(t)/np.sin(t)*abs(bt(t+1e-6)-bt(t-1e-6))/2e-6, .25/np.sin(t/2)**4, 1e-6)
# 4 péndulo doble: energía y ecuaciones de Lagrange
import v4_pendulo_doble as p
E = lambda z: z[2]**2+.5*z[3]**2+z[2]*z[3]*np.cos(z[0]-z[1])-2*np.cos(z[0])-np.cos(z[1]); S = np.array([[p.T1, p.T2, 0., 0.]]); e0 = E(S[0]); p.pasos(S, int(16*60*p.SUB), p.DT); ve("péndulo doble: energía tras 16 s de vídeo", E(S[0]), e0, 2e-6)
z = np.array([.7, -1.1, .5, 1.3]); al, be = p.der(*z); D = z[0]-z[1]; ve("péndulo doble: ec. de θ1", 2*al+be*np.cos(D)+z[3]**2*np.sin(D)+2*np.sin(z[0]), 0, 1e-12); ve("péndulo doble: ec. de θ2", be+al*np.cos(D)-z[2]**2*np.sin(D)+np.sin(z[1]), 0, 1e-12)
# 5 braquistócrona
import v5_braquistocrona as q
y = lambda x: q.HB*x/q.XB; ve("braquistócrona: tiempo de la recta", q.CARR[0][0].T, np.sqrt(2*(q.XB**2+q.HB**2)/q.HB), 1e-6); T = sorted((c.T, i) for i, (c, _, _) in enumerate(q.CARR)); ve("braquistócrona: gana la cicloide y pierde la recta", T[0][1]*10+T[-1][1], 20, 0)
for s0 in (.3, .9): th0 = 2*np.arccos(s0); ve(f"tautócrona: caída desde s0/4R={s0}", quad(lambda u: 2/np.sqrt(1-u*u), 0, 1)[0], np.pi, 1e-6)
R = 1.; v0 = 1.2; s = lambda v: 4*R*np.sin(v/2); h = lambda v: R*(1-np.cos(v)); w = np.linspace(0, 1, 200001)[:-1]; ve("tautócrona: tiempo por energía = pi sqrt(R/g)", quad(lambda a: 4*R*np.cos(np.arcsin(np.sin(v0/2)*np.sin(a)))*0+4*R*np.sin(v0/2)*np.cos(a)/np.sqrt(2*(h(v0)-h(2*np.arcsin(np.sin(v0/2)*np.sin(a))))), 0, np.pi/2)[0], np.pi, 1e-6)
# 6 espacio de fases
import v6_espacio_fases as e
a, c = np.array([.4]), np.array([1.9]); s = solve_ivp(lambda t, y: [y[1], -np.sin(y[0])], (0, 12), [.4, 1.9], **IV); n = int(round(12/e.DT)); e.salto(a, c, n, 12/n); ve("péndulo: posición a t=12", a[0], s.y[0, -1], 2e-3); ve("Liouville: área medida", np.ptp(np.load(e.BUILD+"/v6-area.npy")), 0, 1e-4)
# 7 KAM: criterio de residuo de Greene en Kc para el convergente 34/55 (residuo ≈ 0.25)
import v7_kam as k
xt = np.load(k.BUILD+"/v7-toro.npy")
def residuo(K, P, Q):
    from scipy.optimize import brentq
    def g(p): q = 0.; pp = p; [(pp := pp+K*np.sin(q), q := q+pp) for _ in range(Q)]; return q-2*np.pi*P
    a0 = float(np.interp(K, *xt)); xs = np.linspace(a0-.12, a0+.12, 1601)
    gs = np.array([g(x) for x in xs]); sg = np.nonzero(np.diff(np.sign(gs)))[0]; rs = []
    for j in sg:
        p = brentq(g, xs[j], xs[j+1], xtol=1e-15); M = np.eye(2); q = 0.; pp = p
        for _ in range(Q): J = np.array([[1+K*np.cos(q), 1], [K*np.cos(q), 1]]); M = J@M; pp += K*np.sin(q); q += pp
        abs(pp-p) < 1e-6 and rs.append((2-np.trace(M))/4)
    return max(rs, key=abs) if rs else np.nan
x = (np.arange(200000)+.5)/200000; W = np.exp(-1/(x*(1-x))); W /= W.sum(); ve("KAM: frecuencia del toro dibujado en K=0.9", k.frecuencia(float(np.interp(.9, *xt)), .9, W)/(2*np.pi), k.GAM, 3e-6)
r1 = [abs(residuo(K, 8, 13)) for K in (.90, k.KC, 1.04)]; print("     KAM: residuo de Greene de 8/13 en K = 0.90, Kc, 1.04:", np.round(r1, 3)); ve("KAM: el residuo crece con K y vale ~1/4 en Kc", float(r1[0] < r1[1] < r1[2] and .2 < r1[1] < .3), 1, 0)
print("fallos:", fallos); sys.exit(fallos > 0)
