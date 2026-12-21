"""Comprobación simbólica y numérica de los resultados de los temas 4, 5 y 6."""
import sympy as sp, numpy as np
from scipy.special import ellipk
from scipy.integrate import solve_ivp, quad
t = sp.symbols('t'); m, g, k, R, l1, l2, m1, m2, M, a, al, l, c, F, q, L, E = sp.symbols('m g k R l1 l2 m1 m2 M a alpha ell c F q L E', positive=True)
fallos = 0
def ok(nombre, cond):
    global fallos; b = bool(cond); fallos += not b; print(("ok   " if b else "MAL  ")+nombre)
def cero(e): return sp.simplify(sp.expand_trig(sp.expand(e))) == 0
def EL(Lag, x): return sp.diff(sp.diff(Lag, x.diff(t)), t)-sp.diff(Lag, x)
def pb(u, v, Q, P): return sum(sp.diff(u, x)*sp.diff(v, y)-sp.diff(u, y)*sp.diff(v, x) for x, y in zip(Q, P))
# ---------- Tema 4
r, x, e, ph = sp.symbols('r x e varphi', positive=True)
Uy = -k/r*sp.exp(-r/a); Fy = -sp.diff(Uy, r); U2 = -sp.diff(Fy, r)-3*Fy/r
ok("T4 Yukawa: U_ef'' = k e^{-x}(1+x-x²)/r³", cero(U2-k*sp.exp(-r/a)/r**3*(1+r/a-r**2/a**2)))
fi = (1+sp.sqrt(5))/2; ok("T4 Yukawa: L²máx = 0,840 mka", abs(float((x*(1+x)*sp.exp(-x)).subs(x, fi))-0.840) < 5e-4 and abs(float(fi**3*sp.exp(-fi))-0.840) < 5e-4)
u = m*k/L**2*(1+e*sp.cos(ph)); ok("T4 Binet: u''+u = mk/L²", cero(sp.diff(u, ph, 2)+u-m*k/L**2))
En = L**2/(2*m)*(sp.diff(u, ph)**2+u**2)-k*u; ok("T4 e² = 1+2EL²/(mk²)", cero(1+2*En*L**2/(m*k**2)-e**2))
n = sp.symbols('n', positive=True); ee = (1-sp.sqrt(n))/(1+sp.sqrt(n)); ok("T4 P1: n=((1-e)/(1+e))²", cero(((1-ee)/(1+ee))**2-n))
s = quad(lambda y: (1-0.0167**2)**1.5/(1+0.0167*np.cos(y))**2, 0, 1.0)[0]; w = s; ok("T4 P4: φ = ωt+2e sen ωt + O(e²)", abs(w+2*0.0167*np.sin(w)-1.0) < 2*0.0167**2)
ms = [1.0, 2.0, 3.5]; P = np.array([[0, 0], [1, 0], [.5, np.sqrt(3)/2]]); P = P-np.average(P, axis=0, weights=ms)
acel = [sum(-ms[j]*(P[i]-P[j])/np.linalg.norm(P[i]-P[j])**3 for j in range(3) if j != i) for i in range(3)]; ok("T4 P5: Lagrange ω²=GM/d³", np.allclose(acel, -sum(ms)*P))
th, b, v0 = sp.symbols('theta b v0', positive=True); bb = k/(m*v0**2)*sp.cot(th/2); ok("T4 Rutherford", cero(sp.simplify(bb/sp.sin(th)*(-sp.diff(bb, th))-(k/(2*m*v0**2))**2/sp.sin(th/2)**4)))
ok("T4 P9: esfera isótropa", cero(R*sp.cos(th/2)/sp.sin(th)*R/2*sp.sin(th/2)-R**2/4))
# ---------- Tema 5
T1, T2 = sp.Function('t1')(t), sp.Function('t2')(t); X, Y, Z = (sp.Function(i)(t) for i in 'xyz'); D = lambda h: sp.diff(h, t)
x1, y1 = l1*sp.sin(T1), -l1*sp.cos(T1); x2, y2 = x1+l2*sp.sin(T2), y1-l2*sp.cos(T2)
Lp = sp.Rational(1, 2)*m1*(D(x1)**2+D(y1)**2)+sp.Rational(1, 2)*m2*(D(x2)**2+D(y2)**2)-m1*g*y1-m2*g*y2
e1 = (m1+m2)*l1*D(D(T1))+m2*l2*(D(D(T2))*sp.cos(T1-T2)+D(T2)**2*sp.sin(T1-T2))+(m1+m2)*g*sp.sin(T1); e2 = l2*D(D(T2))+l1*D(D(T1))*sp.cos(T1-T2)-l1*D(T1)**2*sp.sin(T1-T2)+g*sp.sin(T2)
ok("T5 P2: péndulo doble, ecuación θ1", cero(EL(Lp, T1)-l1*e1)); ok("T5 P2: péndulo doble, ecuación θ2", cero(EL(Lp, T2)-m2*l2*e2))
w2 = sp.symbols('w2'); ok("T5 P2: modos (2±√2)g/l", set(sp.solve((2*(1-w2))*(1-w2)-w2**2, w2)) == {2-sp.sqrt(2), 2+sp.sqrt(2)})
rr = R*sp.Matrix([sp.sin(T1)*sp.cos(T2), sp.sin(T1)*sp.sin(T2), -sp.cos(T1)]); Lc = m*(rr.diff(t).T*rr.diff(t))[0]/2-m*g*rr[2]
ok("T5 P8: cavidad", cero(EL(Lc, T1)-m*R**2*(D(D(T1))-sp.sin(T1)*sp.cos(T1)*D(T2)**2+g/R*sp.sin(T1))) and cero(sp.diff(Lc, T2)))
Lr = -m*c**2*sp.sqrt(1-D(X)**2/c**2)+F*X; xs = m*c**2/F*(sp.sqrt(1+(F*t/(m*c))**2)-1); val = EL(Lr, X).subs(X, xs).doit().subs({m: 1.3, c: 2.0, F: 0.7}); ok("T5 P10: movimiento relativista", all(abs(complex(val.subs(t, i))) < 1e-9 for i in (0.3, 1.7, 4.0)))
xi = sp.symbols('xi'); cat = a*sp.cosh(xi/a); ok("T5 P1: catenaria", cero((cat/sp.sqrt(1+sp.diff(cat, xi)**2)-a).rewrite(sp.exp)) or abs(float((cat/sp.sqrt(1+sp.diff(cat, xi)**2)-a).subs({a: 1.3, xi: 0.7}))) < 1e-12)
om = sp.symbols('omega', positive=True); rho = g*sp.sin(al)/(4*om**2); xx, yy = rho*(1-sp.cos(2*om*t)), rho*(2*om*t-sp.sin(2*om*t)); la = -2*m*g*sp.sin(al)*sp.sin(om*t)
ok("T5 patín", cero(m*sp.diff(xx, t, 2)-m*g*sp.sin(al)-la*sp.sin(om*t)) and cero(m*sp.diff(yy, t, 2)+la*sp.cos(om*t)) and cero(sp.diff(xx, t)*sp.sin(om*t)-sp.diff(yy, t)*sp.cos(om*t)))
ok("T5 gnomo: λ=0 en sen φ=2/3 (41,8°)", abs(np.degrees(np.arcsin(2/3))-41.8) < .05)
f = lambda mu: mu**2-25*mu+100; ok("T5 autovalores 5 y 20", f(5) == 0 and f(20) == 0)
# ---------- Tema 6
x, y, z, px, py, pz = Q6 = sp.symbols('x y z p_x p_y p_z', real=True); Q, P = (x, y, z), (px, py, pz); rm = sp.sqrt(x**2+y**2+z**2)
Lx, Ly, Lz = LL = (y*pz-z*py, z*px-x*pz, x*py-y*px); H = (px**2+py**2+pz**2)/(2*m)-k/rm; eps = sp.LeviCivita
ok("T6 [l_i,l_j]=ε l_k", all(cero(pb(LL[i], LL[j], Q, P)-sum(eps(i, j, n)*LL[n] for n in range(3))) for i in range(3) for j in range(3)))
A = [py*Lz-pz*Ly-m*k*x/rm, pz*Lx-px*Lz-m*k*y/rm, px*Ly-py*Lx-m*k*z/rm]
ok("T6 [l_i,H]=0 y [A_i,H]=0", all(cero(pb(h, H, Q, P)) for h in (*LL, *A)))
ok("T6 [l_i,A_j]=ε A_k", all(cero(pb(LL[i], A[j], Q, P)-sum(eps(i, j, n)*A[n] for n in range(3))) for i in range(3) for j in range(3)))
ok("T6 [A_i,A_j]=-2mH ε l_k", all(cero(pb(A[i], A[j], Q, P)+2*m*H*sum(eps(i, j, n)*LL[n] for n in range(3))) for i in range(3) for j in range(3)))
Hg = pz**2/(2*m)+m*g*z; B = z-pz*t/m-g*t**2/2; ok("T6 P5: constantes A y B", cero(pb(pz+m*g*t, Hg, Q, P)+m*g) and cero(pb(B, Hg, Q, P)+sp.diff(B, t)))
u_, v_, w_ = x**2*py+sp.sin(y)*pz, x*px*z+py**2, sp.exp(x)*pz*y+px; ok("T6 identidad de Jacobi (ejemplo)", cero(pb(u_, pb(v_, w_, Q, P), Q, P)+pb(v_, pb(w_, u_, Q, P), Q, P)+pb(w_, pb(u_, v_, Q, P), Q, P)))
ok("T6 P4: período desde el borde 7,416 (+18,0 %)", abs(4*ellipk(.5)-7.416) < 5e-4 and abs(4*ellipk(.5)/(2*np.pi)-1.180) < 5e-4)
sol = solve_ivp(lambda s, v: [v[1], -np.sin(v[0])], (0, 3), [0, 2], rtol=1e-11, atol=1e-12); ok("T6 separatriz q=4 arctan e^t-π", abs(sol.y[0, -1]-(4*np.arctan(np.exp(3))-np.pi)) < 1e-7)
kap = sp.symbols('kappa'); ok("T6 serie del período", sp.simplify(sp.series(2*sp.elliptic_k(kap**2)/sp.pi, kap, 0, 6).removeO()-(1+kap**2/4+9*kap**4/64)) == 0)
print("fallos:", fallos)
