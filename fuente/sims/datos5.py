"""Datos numéricos de las figuras del Tema 5 (fuente/datos/*.dat)."""
import numpy as np, os
from scipy.integrate import solve_ivp, quad
from scipy.optimize import brentq, minimize
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "datos")
def guarda(n, cols, cab): np.savetxt(os.path.join(D, n), np.column_stack(cols), fmt="%.6g", header=cab, comments="")
def integra(f, y0, T, n, tol=1e-11):
    s = solve_ivp(f, (0, T), y0, "DOP853", t_eval=np.linspace(0, T, n), rtol=tol, atol=tol); return s.t, s.y

# 1. braquistócrona: de (0,0) a (X,Y) (y hacia abajo, g=1). Curvas y tiempos; posiciones a tiempos iguales
X, Y = np.pi/2+0.9, 1.35
f = lambda th: (th-np.sin(th))/(1-np.cos(th))-X/Y
th1 = brentq(f, 1e-3, 2*np.pi-1e-3); R = Y/(1-np.cos(th1))
s = np.linspace(0, 1, 4001)**2
curvas = {}
curvas["cic"] = (R*(s**.5*th1-np.sin(s**.5*th1)), R*(1-np.cos(s**.5*th1)))
curvas["rec"] = (X*s, Y*s)
curvas["cir"] = None
# arco de circunferencia vertical en el origen: centro (c,0), radio c
c = (X*X+Y*Y)/(2*X); a1 = np.pi-np.arctan2(Y, X-c); al = np.linspace(0, 1, 4001)*a1; curvas["cir"] = (c-c*np.cos(al), c*np.sin(al))
curvas["pol"] = (X*s, Y*(1-(1-s)**4))
tiempos = {}
for k, (x, y) in curvas.items():
    ds = np.hypot(np.diff(x), np.diff(y)); v = np.sqrt(2*y); dt = 2*ds/(v[1:]+v[:-1]); t = np.r_[0, np.cumsum(dt)]; tiempos[k] = (t, x, y)
    j = np.linspace(0, len(x)-1, 201).astype(int); guarda(f"braq_{k}.dat", (x[j], -y[j]), "x y")
exacto = th1*np.sqrt(R); print("braquistócrona: th1", th1, "R", R, "T analítico", exacto, {k: round(v[0][-1], 4) for k, v in tiempos.items()})
# segmento: T exacto = sqrt(2(X²+Y²)/Y)
print("  segmento exacto", np.sqrt(2*(X*X+Y*Y)/Y))
for i, frac in enumerate((0.35, 0.65, 0.92)):
    P = [(np.interp(frac*exacto, t, x), -np.interp(frac*exacto, t, y)) for t, x, y in (tiempos[k] for k in ("rec", "cir", "cic", "pol"))]
    guarda(f"braq_t{i}.dat", np.array(P).T, "x y")
print("  rec cir cic pol en el instante final:", [round(np.interp(exacto, *tiempos[k][:2]), 3) for k in curvas], "X", X)

# 2. cadena de eslabones: mínimo de la energía potencial con longitudes fijas (N eslabones) frente a la catenaria
N, d, ell = 24, 1.0, 1.7
a = brentq(lambda a: 2*a*np.sinh(d/(2*a))-ell, 0.05, 5); print("catenaria: a", a, "2a senh(d/2a)", 2*a*np.sinh(d/2/a), "flecha", a*(np.cosh(d/2/a)-1))
h = ell/N   # incógnitas: ángulos; minimizar sum y con sum h cos = d, sum h sen = 0 (los nodos llevan la masa de los eslabones)
def E(th): y = np.r_[0, np.cumsum(h*np.sin(th))]; return ((y[1:]+y[:-1])/2).sum()*h
r = minimize(E, np.linspace(-1.2, 1.2, N), method="SLSQP", constraints=[dict(type="eq", fun=lambda th: h*np.cos(th).sum()-d), dict(type="eq", fun=lambda th: h*np.sin(th).sum())], options=dict(maxiter=600, ftol=1e-14))
x = -d/2+np.r_[0, np.cumsum(h*np.cos(r.x))]; y = np.r_[0, np.cumsum(h*np.sin(r.x))]
ycat = a*(np.cosh(x/a)-np.cosh(d/2/a)); print("  cadena-catenaria máx", np.abs(y-ycat).max(), "E cadena", E(r.x)); guarda("cadena.dat", (x, y), "x y")
for i, l in enumerate((1.05, 1.3, 1.7, 2.2)):
    b = brentq(lambda b: 2*b*np.sinh(d/2/b)-l, 0.05, 9); xx = np.linspace(-d/2, d/2, 121); guarda(f"cat_{i}.dat", (xx, b*(np.cosh(xx/b)-np.cosh(d/2/b))), "x y"); print("  l/d", l, "a/d", round(b, 4))

# 3. descenso de la acción: lanzamiento vertical, q(0)=q(T)=0, m=g=1, T=2 -> q = t(T-t)/2
T, M = 2.0, 80; t = np.linspace(0, T, M+1); dt = T/M; rng = np.random.default_rng(4)
q = 0.62*np.sin(2.5*np.pi*t/T)*np.sin(np.pi*t/T)-0.25*np.sin(np.pi*t/T)+sum(rng.normal()*0.35/k*np.sin(k*np.pi*t/T) for k in range(3, 12)); q[0] = q[-1] = 0
S = lambda q: (0.5*np.diff(q)**2/dt).sum()-(q[1:-1].sum()+0.5*(q[0]+q[-1]))*dt
Sc = S(t*(T-t)/2); L2 = np.diag(np.full(M-1, 2.0))-np.diag(np.ones(M-2), 1)-np.diag(np.ones(M-2), -1)
its = [0, .004, .015, .04, .1, .25, .6, 3.0]; Q = [q.copy()]; tau = [0]; Ss = [S(q)]; eta = 2e-4; A = np.linalg.inv(np.eye(M-1)+eta*L2/dt**2)
k = 0; cur = q.copy()
for n in range(1, 15001):
    cur[1:-1] = A@(cur[1:-1]+eta)            # dq/ds = q'' + g  (menos el gradiente de S)
    if n % 20 == 0: tau.append(n*eta); Ss.append(S(cur))
    if k+1 < len(its) and n*eta >= its[k+1]: Q.append(cur.copy()); k += 1
for i, qq in enumerate(Q): guarda(f"desc_{i}.dat", (t, qq), "t q")
tau = np.array(tau); Ss = np.array(Ss); m = tau > 0; guarda("desc_S.dat", (tau[m], Ss[m]-Sc), "tau S"); print("descenso: S final - S clásica", Ss[-1]-Sc, "S clásica", Sc, "continuo", -T**3/24, "error q", np.abs(cur-t*(T-t)/2).max())

# 4. péndulo doble
g = 9.81
def fd(t, q, l1=1., l2=1., m1=1., m2=1.):
    a, b, u, v = q; De = a-b; Mt = m1+m2; c, s = np.cos(De), np.sin(De); den = Mt-m2*c*c
    return [u, v, (-m2*l1*u*u*s*c+m2*g*np.sin(b)*c-m2*l2*v*v*s-Mt*g*np.sin(a))/(l1*den), (m2*l2*v*v*s*c+Mt*g*np.sin(a)*c+Mt*l1*u*u*s-Mt*g*np.sin(b))/(l2*den)]
def en(q): a, b, u, v = q; return 0.5*2*u*u+0.5*v*v+u*v*np.cos(a-b)-2*g*np.cos(a)-g*np.cos(b)
def pos(q): return np.sin(q[0])+np.sin(q[1]), -np.cos(q[0])-np.cos(q[1])
t, y = integra(fd, [0.6, -0.5, 0, 0], 24, 2600); print("péndulo doble reg. dE/E", np.ptp(en(y))/abs(en(y[:, 0]))); guarda("pd_reg.dat", (*pos(y), t/t[-1]), "x y s")
t, y = integra(fd, [2.2, 2.4, 0, 0], 16, 3600); print("péndulo doble caos dE/E", np.ptp(en(y))/abs(en(y[:, 0]))); guarda("pd_caos.dat", (*pos(y), t/t[-1]), "x y s")
for tag, y0, TT in (("reg", [0.6, -0.5, 0, 0], 20), ("caos", [2.2, 2.4, 0, 0], 20)):
    t, y = integra(fd, y0, TT, 401, 1e-13); y1 = np.array(y0)+[1e-8, 0, 0, 0]; _, z = integra(fd, y1, TT, 401, 1e-13)
    guarda(f"pd_sep_{tag}.dat", (t, np.maximum(np.linalg.norm(y-z, axis=0), 1e-12)), "t d")
# modos normales m1=m2, l1=l2: w² = g/l (2 ∓ √2)
w2 = np.sort(np.linalg.eigvals(np.linalg.solve(np.array([[2, 1], [1, 1.]]), np.array([[2, 0], [0, 1.]]))).real); print("modos w²l/g", w2, 2-2**.5, 2+2**.5)

# 5. cavidad esférica: péndulo esférico (theta desde la vertical descendente), R=g=1
def fe(t, q): th, u, ph, pf = q; w = pf/np.sin(th)**2; return [u, np.sin(th)*np.cos(th)*w*w-np.sin(th), w, 0]
th0, om = 1.25, 0.62; pf = np.sin(th0)**2*om; t, y = integra(fe, [th0, 0, 0, pf], 33.5, 2600)
Ee = 0.5*y[1]**2+pf**2/(2*np.sin(y[0])**2)-np.cos(y[0]); print("cavidad dE", np.ptp(Ee), "theta entre", y[0].min(), y[0].max(), "p", pf)
P = np.array([np.sin(y[0])*np.cos(y[2]), np.sin(y[0])*np.sin(y[2]), -np.cos(y[0])]); guarda("cav_planta.dat", (P[0], P[1], t/t[-1]), "x y s")
el = np.radians(24); guarda("cav_alzado.dat", (P[0], P[2]*np.cos(el)+P[1]*np.sin(el), t/t[-1]), "x y s")
th = np.linspace(0.28, 1.75, 200); guarda("cav_uef.dat", (th, pf**2/(2*np.sin(th)**2)-np.cos(th)), "th U"); print("  E", Ee[0], "círculo: th0 raíz", brentq(lambda th: np.sin(th)-pf**2*np.cos(th)/np.sin(th)**3, .1, 1.5))

# 6. geodésica de la esfera frente a la loxodrómica y al paralelo: proyección ortográfica
def rot(P, az, el):
    ca, sa, ce, se = np.cos(az), np.sin(az), np.cos(el), np.sin(el)
    x = -sa*P[0]+ca*P[1]; z = ca*P[0]+sa*P[1]; return x, ce*P[2]-se*z, ce*z+se*P[2]    # x pantalla, y pantalla, profundidad
def sph(la, lo): la, lo = np.broadcast_arrays(la, lo); return np.array([np.cos(la)*np.cos(lo), np.cos(la)*np.sin(lo), np.sin(la)])
A, B = np.radians([40.97, -5.66]), np.radians([35.68, 139.69]); a, b = sph(*A), sph(*B); w = np.arccos(a@b); u = np.linspace(0, 1, 160)
G = (np.sin((1-u)*w)[None]*a[:, None]+np.sin(u*w)[None]*b[:, None])/np.sin(w)
psi = lambda la: np.log(np.tan(np.pi/4+la/2)); la = A[0]+u*(B[0]-A[0]); lo = A[1]+(psi(la)-psi(A[0]))/(psi(B[0])-psi(A[0]))*(B[1]-A[1]); Lx = sph(la, lo)
RT = 6371; lon = lambda P: np.linalg.norm(np.diff(P), axis=0).sum()*RT; print("Salamanca-Tokio: geodésica", w*RT, lon(G), "loxodrómica", lon(Lx))
az, el = np.radians(67), np.radians(52); 
for nm, P in (("geo", G), ("lox", Lx)): x, y, z = rot(P, az, el); guarda(f"esf_{nm}.dat", (x, y), "x y"); print("  visible", nm, z.min() > 0)
v = []
for lat in range(-60, 90, 15): v.append(sph(np.radians(lat), np.linspace(0, 2*np.pi, 181)))
for lg in range(0, 180, 15): v.append(sph(np.linspace(-np.pi, np.pi, 181), np.radians(lg)))
with open(os.path.join(D, "esf_red.dat"), "w") as fo:
    fo.write("x y\n")
    for P in v:
        x, y, z = rot(P, az, el); dentro = False
        for i in range(len(x)):
            if z[i] >= 0: fo.write(f"{x[i]:.5f} {y[i]:.5f}\n"); dentro = True
            elif dentro: fo.write("\n"); dentro = False
        fo.write("\n")
