"""1 · Dos galaxias se encuentran (tema 4). Un solo plano.
Problema restringido, a la Toomre: dos halos de Hernquist que caen uno sobre otro con fricción dinámica
y N estrellas de prueba (discos con brazos espirales cinemáticos y bulbos). Störmer-Verlet. G = M1 = 1."""
from motor import *
DUR = 30.; N = int(float(os.environ.get("N", 2.4e6))); M1, M2, a1, a2 = 1.0, 0.72, 0.55, 0.46
DT = 0.0125; SUB = 1                                        # paso y pasos por fotograma
NT = int(DUR*FPS)*SUB; T0 = 7.6                             # el primer pericentro llega en T0

def orbita():
    """movimiento relativo integrado hacia atrás y hacia delante desde el pericentro"""
    r0 = np.array([1.15, 0, 0]); v0 = np.array([0, 0.97*np.sqrt(2*(M1+M2)/(1.15+a1+a2)), 0]); mu = 1
    def f(r, v, s):
        d = np.linalg.norm(r); return -(M1+M2)*r/((d+1e-3)*(d+a1+a2)**2)-(0.36*np.exp(-d/2.2)*v if s > 0 else 0)
    def va(n, s):
        r, v = r0.copy(), v0.copy(); R = [r.copy()]
        for _ in range(n): v = v+s*DT/2*f(r, v, s); r = r+s*DT*v; v = v+s*DT/2*f(r, v, s); R.append(r.copy())
        return R
    na = int(T0/DT); R = np.array(va(na, -1)[::-1]+va(NT-na+4, 1)[1:]); mt = M1+M2
    return -M2/mt*R, M1/mt*R
def giro(i, w):
    ci, si, cw, sw = np.cos(i), np.sin(i), np.cos(w), np.sin(w)
    return np.array([[cw, -sw, 0], [sw, cw, 0], [0, 0, 1.]])@np.array([[1, 0, 0], [0, ci, -si], [0, si, ci]])
def galaxia(n, M, a, h, rmax, G, rng, brazos=2, paso=0.42):
    """disco exponencial con epiciclos en fase (dos brazos) + bulbo esférico"""
    nb = int(0.13*n); nd = n-nb; R = np.zeros(0)
    while len(R) < nd: q = -h*np.log(rng.random(nd)*rng.random(nd)); R = np.concatenate([R, q[(q < rmax) & (q > 0.02)]])
    R = R[:nd]; f = 2*np.pi*rng.random(nd); Om = np.sqrt(M/(R*(R+a)**2)); ka = Om*np.sqrt(np.clip(4+(-1-2*R/(R+a)), 0.2, None))
    psi = brazos*f-brazos*np.log(R/h+0.05)/paso; e = 0.20*np.clip(R/h, 0, 1)*np.exp(-R/(3.5*h)); A = e*R*(0.55+0.45*rng.random(nd))
    r = R+A*np.cos(psi); g = f-2*Om/ka*A/R*np.sin(psi); vr = A*(ka-0*Om)*np.sin(psi); vt = Om*R-Om*A*np.cos(psi)
    z = 0.022*rng.standard_normal(nd); s = 0.05*np.sqrt(M)*np.exp(-R/(3*h))
    X = np.stack([r*np.cos(g), r*np.sin(g), z], 1); V = np.stack([vr*np.cos(g)-vt*np.sin(g), vr*np.sin(g)+vt*np.cos(g), 0*r], 1)+s[:, None]*rng.standard_normal((nd, 3))
    u = rng.random(nb)*0.8; rb = 0.075*np.sqrt(u)/(1-np.sqrt(u)+1e-3); rb = np.minimum(rb, 0.6); d = rng.standard_normal((nb, 3)); d /= np.linalg.norm(d, axis=1)[:, None]
    vb = np.sqrt(M*rb/(rb+a)**2)[:, None]*0.62*rng.standard_normal((nb, 3)); Xb = d*rb[:, None]*np.array([1, 1, .8])
    return np.concatenate([X, Xb])@G.T, np.concatenate([V, vb])@G.T, np.concatenate([R/rmax, -np.ones(nb)])
@njit(fastmath=True, cache=True)
def evol(X, V, C1, C2, k0, n, dt, M1, M2, a1, a2):
    """n pasos (deriva-impulso-deriva) desde el paso k0"""
    for i in range(len(X)):
        x, y, z = X[i]; u, v, w = V[i]
        for k in range(k0, k0+n):
            x += dt/2*u; y += dt/2*v; z += dt/2*w; ax = ay = az = 0.0
            for (C, M, a) in ((C1, M1, a1), (C2, M2, a2)):
                dx = 0.5*(C[k, 0]+C[k+1, 0])-x; dy = 0.5*(C[k, 1]+C[k+1, 1])-y; dz = 0.5*(C[k, 2]+C[k+1, 2])-z
                r = np.sqrt(dx*dx+dy*dy+dz*dz+4e-4); q = M/(r*(r+a)**2); ax += q*dx; ay += q*dy; az += q*dz
            u += dt*ax; v += dt*ay; w += dt*az; x += dt/2*u; y += dt/2*v; z += dt/2*w
        X[i, 0] = x; X[i, 1] = y; X[i, 2] = z; V[i, 0] = u; V[i, 1] = v; V[i, 2] = w
@njit(fastmath=True, cache=True)
def proyecta(B, X, C, o, f, r, u, foco, cx, cy, luz, d0):
    h, w = B.shape[:2]
    for i in range(len(X)):
        a = X[i, 0]-o[0]; b = X[i, 1]-o[1]; c = X[i, 2]-o[2]; z = a*f[0]+b*f[1]+c*f[2]
        if z < 0.05: continue
        k = foco/z; x = cx+k*(a*r[0]+b*r[1]+c*r[2])-0.5; y = cy-k*(a*u[0]+b*u[1]+c*u[2])-0.5
        if not (0 <= x < w-1 and 0 <= y < h-1): continue
        p = int(x); q = int(y); s = x-p; t = y-q; e = luz*min((d0/z)**2, 6.0)
        for (jj, ii, g) in ((q, p, (1-s)*(1-t)), (q, p+1, s*(1-t)), (q+1, p, (1-s)*t), (q+1, p+1, s*t)):
            g *= e; B[jj, ii, 0] += g*C[i, 0]; B[jj, ii, 1] += g*C[i, 1]; B[jj, ii, 2] += g*C[i, 2]
TXT = {"a": frase(r"some things are destined\\to collide"), "b": frase(r"almost no star\\will ever touch another"), "c": frase(r"they leave.\\they fall back."), "d": frase(r"until two\\become one", 112),
       "f1": formula(r"\vb F=-\frac{GMm}{r^{2}}\,\hat{\vb r}", 78), "f2": formula(r"\ddot{\vb r}=-\nabla\Phi(\vb r,t)", 78), "f3": formula(r"\Phi=-\sum_{k=1}^{2}\frac{GM_k}{\lvert\vb r-\vb R_k\rvert+a_k}", 66),
       "f4": formula(r"\delta\ddot{\vb r}=-(\delta\vb r\cdot\nabla)\,\nabla\Phi", 74), "f5": formula(r"\ddot{\vb R}=-\nabla\Phi-\gamma\,\dot{\vb R}\;\Rightarrow\;\dot E<0", 70)}
class Video:
    def __init__(s):
        tipos(TXT)
        if SOLO_TEXTO: return
        s.C1, s.C2 = orbita(); rng = np.random.default_rng(11); n1 = int(N*0.56)
        A = galaxia(n1, M1, a1, 0.36, 1.9, giro(0.45, 0.4), rng); D = galaxia(N-n1, M2, a2, 0.28, 1.5, giro(-0.75, 2.2), rng)
        V1 = (s.C1[1]-s.C1[0])/DT; V2 = (s.C2[1]-s.C2[0])/DT
        s.X = np.concatenate([A[0]+s.C1[0], D[0]+s.C2[0]]); s.V = np.concatenate([A[1]+V1, D[1]+V2]); u = np.concatenate([A[2], D[2]])
        P = np.array([hx(c) for c in ("FFD9A0", "FFE3C0", "A9D8E8", "5C9BEF", "4A5BE0", "5A3FC8")]); c = rampa(np.clip(u, 0, 1)**0.75*1.02, P)
        b = u < 0; c[b] = hx("FFB870")*0.55; c *= rng.lognormal(-0.3, 0.75, N)[:, None].astype(np.float32); hii = (rng.random(N) < 0.006) & ~b & (u > .1); c[hii] = hx("FF6FA0")*4
        s.C = c.astype(np.float32); s.k = 0
        o = rng.standard_normal((5200, 3)); s.F = o/np.linalg.norm(o, axis=1)[:, None]; s.Fc = (rampa(rng.random(5200), P)*0+hx("C9D6FF"))*(rng.pareto(1.7, 5200)[:, None]*0.035).clip(0, 1.1); s.Fc = s.Fc.astype(np.float32)
    def prepara(s, i):
        n = i*SUB-s.k
        if n > 0: evol(s.X, s.V, s.C1, s.C2, s.k, n, DT, M1, M2, a1, a2); s.k += n
    def camara(s, t):
        k = min(round(t*FPS)*SUB, len(s.C1)-1); g = suave(t, 0.6, 5.6)
        cen = mezcla(s.C1[k], 0*s.C1[k], g)                 # del centro de la primera galaxia al centro de masas
        d = 3.2+suave(t, 0.5, 6.5)*7.6-suave(t, 6.5, 11.0)*3.6+suave(t, 12.0, 19.0)*4.4-suave(t, 21.0, 29.5)*5.4
        el = 1.02-0.62*suave(t, 0, 7.5)+0.55*suave(t, 9.0, 17)-0.62*suave(t, 18.5, 29); az = -0.5+0.075*t+0.9*suave(t, 5.0, 26)
        return Camara(az, el, d, cen, foco=1750*ESC, cx=540*ESC, cy=930*ESC, giro=0.5-0.75*suave(t, 1, 12)+0.5*suave(t, 14, 28)), d
    def imagen(s, i):
        s.prepara(i); t = i/FPS; B = lienzo(); c, d = s.camara(t)
        proyecta(B, s.X, s.C, c.o, c.f, c.r, c.u, c.foco, c.cx, c.cy, 0.040*(1.3e6/N)*ESC**2*(d/6.)**0.25*(1-0.28*suave(t, 21, 26))*(1+0.9*(1-suave(t, 0, 4))), d)
        x, y, k = c(c.o+s.F*50); ok = np.isfinite(x); brillos(B, x[ok]/ESC, y[ok]/ESC, 0.85, s.Fc[ok])
        I = revela(B, 1.0*suave(t, -0.5, 0.8)*(1-suave(t, 29.45, 30.05)), 0.62, 0.55, 1.12)
        return I
    def textos(s, I, i):
        escribe(I, i/FPS, (("a", 335, 0.0, 3.4), ("b", 335, 10.9, 15.0), ("c", 335, 17.2, 21.2), ("d", 335, 24.8, 29.5), ("f1", 1500, 3.4, 6.6), ("f2", 1500, 6.8, 9.8), ("f3", 1500, 10.0, 14.2), ("f4", 1530, 14.6, 18.6), ("f5", 1530, 19.2, 23.6)))
if __name__ == "__main__": principal("1-galaxias", DUR, Video)
