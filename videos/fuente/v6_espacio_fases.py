"""6 · Un péndulo es un punto (tema 6: espacio de fases, separatriz, teorema de Liouville).
H = p^2/2 - cos(theta), con m = l = g = 1. El plano (theta, p) se curva con kappa: 0 plano, 1 cilindro cerrado."""
from motor import *
from scipy.optimize import brentq
DUR = 30.; VEL = 2.1; N = int(float(os.environ.get("N", 1.6e6))); SUB = 3; DT = VEL/FPS/SUB; TS = 13.0; RB = 0.46; PB = (0.0, 1.80)
def tono(H): return rampa(0.03+0.93*(0.5+0.5*np.tanh((H-1)/0.62)))
@njit(fastmath=True, cache=True)
def salto(q, p, n, h):
    for i in range(len(q)):
        a = q[i]; b = p[i]
        for _ in range(n): a += h/2*b; b -= h*np.sin(a); a += h/2*b
        q[i] = a; p[i] = b
@njit(fastmath=True, cache=True)
def mancha(B, q, p, C, kap, o, f, r, u, foco, cx, cy, luz, lim, esc):
    h, w = B.shape[:2]; tp = 2*np.pi
    for i in range(lim):
        a = q[i]-tp*np.floor((q[i]+np.pi)/tp); e = 1.0
        if kap < 1e-3: X = a; Y = 0.0
        else:
            X = np.sin(kap*a)/kap; Y = (1-np.cos(kap*a))/kap
            nx = -np.sin(kap*a); ny = np.cos(kap*a)-0.0; fr = nx*f[0]+ny*f[1]                        # cara vista o cara oculta
            e = 1.0-0.62*kap*min(max(0.5-1.4*fr, 0.0), 1.0)
        dx = X-o[0]; dy = Y-o[1]; dz = p[i]-o[2]; z = dx*f[0]+dy*f[1]+dz*f[2]
        if z < 0.05: continue
        k = foco/z; x = cx+k*(dx*r[0]+dy*r[1]+dz*r[2])-0.5; y = cy-k*(dx*u[0]+dy*u[1]+dz*u[2])-0.5
        if not (0 <= x < w-1 and 0 <= y < h-1): continue
        j = int(x); l = int(y); s = x-j; t = y-l; e *= luz*(k/(158.0*esc))**2*esc**2
        for (jj, ii, g) in ((l, j, (1-s)*(1-t)), (l, j+1, s*(1-t)), (l+1, j, (1-s)*t), (l+1, j+1, s*t)):
            g *= e; B[jj, ii, 0] += g*C[i, 0]; B[jj, ii, 1] += g*C[i, 1]; B[jj, ii, 2] += g*C[i, 2]
HL = np.concatenate([np.linspace(-0.93, 0.90, 13), [0.975]]); HR = np.concatenate([[1.03, 1.18], np.linspace(1.40, 2.75, 6)])
TXT = {"a": frase(r"everything it is"), "b": frase(r"fits in a single point"), "c": frase(r"some swing forever"), "d": frase(r"some never turn back"), "e": frase(r"a million lives,\\side by side"), "f": frase(r"time tears them apart"), "g": frase(r"but nothing\\is ever lost", 108), "h": frase(r"go far enough"), "i": frase(r"and you are back\\where you began", 104),
       "t": formula(r"\theta", 48), "p": formula("p", 48), "f1": formula(r"H=\frac{p^{2}}{2m\ell^{2}}-mg\ell\cos\theta", 66), "f2": formula(r"\dot\theta=\pd{H}{p},\qquad\dot p=-\pd{H}{\theta}", 66), "f3": formula(r"H=mg\ell", 70), "f4": formula(r"\pd{\dot\theta}{\theta}+\pd{\dot p}{p}=0", 66), "f5": formula(r"\Rightarrow\;\dv{\rho}{t}=0", 72),
       "ar": formula(r"\iint_{\Omega_t}\!\dd\theta\,\dd p=0.665", 64), "f6": formula(r"\theta\sim\theta+2\pi", 72), "f7": formula(r"(\theta,p)\in S^{1}\times\mathbb R", 72)}
class Video:
    def __init__(s):
        tipos(TXT); r = np.random.default_rng(2); n = int(DUR*FPS)+1
        s.H = np.concatenate([HL, HR, HR]); q = np.concatenate([np.arccos(-HL), 2*np.pi*r.random(2*len(HR))-np.pi]); sg = np.concatenate([0*HL, 0*HR+1, 0*HR-1]); p = sg*np.sqrt(np.maximum(2*(s.H+np.cos(q)), 0)); p[:len(HL)] = 0
        q0, p0 = q.copy(), p.copy()
        for i in range(len(HL)): a = q[i:i+1].copy(); b = p[i:i+1].copy(); salto(a, b, int(r.integers(0, 700)), 0.01); q[i], p[i] = a[0], b[0]
        s.Q = np.zeros((n*2, len(q)+1)); s.P = s.Q.copy(); q = np.append(q, 2.25); p = np.append(p, 0.); s.C = np.concatenate([tono(s.H), [ORO.astype(np.float32)]])
        for i in range(2*n): s.Q[i], s.P[i] = q, p; salto(q, p, 2, VEL/FPS/4)
        a = 2*np.pi*r.random(N); d = RB*np.sqrt(r.random(N)); s.q = PB[0]+d*np.cos(a); s.p = PB[1]+d*np.sin(a); s.k = 0
        Hb = s.p**2/2-np.cos(s.q); s.Cb = rampa(np.clip((Hb-0.10)/1.62, 0.0, 0.97)).astype(np.float32)*1.05
        a = np.linspace(0, 2*np.pi, 40001); f = lambda a: (PB[1]+RB*np.sin(a))**2/2-np.cos(PB[0]+RB*np.cos(a))-1                 # borde, con puntos acumulados donde corta la separatriz
        cr = [brentq(f, a[i], a[i+1], xtol=1e-15) for i in np.nonzero(np.diff(np.sign(f(a))))[0]]; e = np.geomspace(1e-14, 0.05, 30000); a = np.unique(np.concatenate([a]+[np.concatenate([x-e, x+e]) for x in cr])); a = np.append(a, a[0]+2*np.pi); bq = PB[0]+RB*np.cos(a); bp = PB[1]+RB*np.sin(a); fi = os.path.join(BUILD, "v6-area.npy")
        if not os.path.exists(fi):
            A = np.full(n, np.pi*RB**2)
            for i in range(int(TS*FPS), int(21.4*FPS)): A[i] = abs(0.5*np.sum(bq[:-1]*bp[1:]-bq[1:]*bp[:-1])); salto(bq, bp, SUB, DT)
            np.save(fi, A)
        s.area = np.load(fi); assert np.abs(s.area-0.665).max() < 5e-4, (s.area.min(), s.area.max())           # la cifra del rótulo es la que mide la simulación
    def prepara(s, i):
        n = max(0, int(i-TS*FPS))-s.k
        if n > 0: salto(s.q, s.p, n*SUB, DT); s.k += n
    def camara(s, t):
        g = suave(t, 11.0, 13.2); kap = suave(t, 20.6, 24.4)
        S = mezcla(mezcla(96, 112, suave(t, 5, 9)), 158, g); S = mezcla(S, 182, suave(t, 21.0, 25.5)); cy = mezcla(1195, 985, g)-5*suave(t, 21, 25); az = -np.pi/2+suave(t, 21.0, 24.5)*0.30+0.42*np.clip(t-21.4, 0, None)*suave(t, 21.4, 25.0); el = 0.30*suave(t, 21.0, 25.5)
        foco = 2600.; cen = np.array([0, 1/kap if kap > 1e-3 else 0, 0]) if kap > 1e-3 else np.zeros(3); cen = np.array([0, min(1/max(kap, 1e-3), 1.0) if kap > 0 else 0, 0])*suave(t, 20.6, 24.4); cam = Camara(az, el, foco/S, cen, foco=foco, cy=cy)
        return cam, g, kap
    def imagen(s, i):
        t = i/FPS; s.prepara(i); B = lienzo(); j = 2*i
        cam, g, kap = s.camara(t)
        def P(q, p):
            a = q-2*np.pi*np.floor((q+np.pi)/(2*np.pi)); return (np.stack([a, 0*a, p], -1) if kap < 1e-3 else np.stack([np.sin(kap*a)/kap, (1-np.cos(kap*a))/kap, p], -1))
        def cara(q): a = q-2*np.pi*np.floor((q+np.pi)/(2*np.pi)); return 1-0.62*kap*np.clip(0.5-1.4*(-np.sin(kap*a)*cam.f[0]+np.cos(kap*a)*cam.f[1]), 0, 1)
        def curva(q, p, C, w, luz):
            X, Y, _ = cam(P(q, p)); a = np.abs(np.diff(((q+np.pi) % (2*np.pi)))) > 3; X = X.copy(); X[1:][a] = np.nan; linea(B, X, Y, C, w, luz*cara(q))
        # ejes y bordes theta = ±pi (que acaban siendo la misma línea)
        ej = suave(t, 1.6, 3.2); z = np.linspace(-1, 1, 121); PM = mezcla(2.45, 2.95, g); curva(z*np.pi*0.9999, 0*z, hx("7F8AA3"), 1.1, 0.42*ej); curva(0*z, z*PM, hx("7F8AA3"), 1.1, 0.42*ej*(1-0.6*kap))
        for q in (-np.pi, np.pi*0.99999): curva(np.full(121, q), z*PM, hx("7F8AA3"), 1.1, 0.26*suave(t, 6.5, 8.5)*mezcla(1, .6, kap))
        # retrato de fases
        tt = np.linspace(-1, 1, 361); vis = suave(t, 6.6, 9.4)
        if vis > 0:
            for k, H in enumerate(HL):
                m = np.arccos(-H); q = m*np.sin(tt*np.pi*vis); pp = np.sqrt(np.maximum(2*(H+np.cos(q)), 0))*np.sign(np.cos(tt*np.pi*vis)); curva(q, pp, tono(np.array(H)), 1.25, 0.34*vis*mezcla(1, 0.42, suave(t, 12, 14)))
            for H in HR:
                for sg in (1, -1): q = tt*np.pi*0.99999*vis; curva(q, sg*np.sqrt(2*(H+np.cos(q))), tono(np.array(H)), 1.25, 0.34*vis*mezcla(1, 0.42, suave(t, 12, 14))*(np.sqrt(2*(H+1)) < PM+0.1))
        so = suave(t, 9.3, 11.0)
        if so > 0:
            for sg in (1, -1): q = tt*np.pi*0.99999*so; curva(q, sg*2*np.abs(np.cos(q/2)), hx("FFC54D"), 2.1, 1.05*so*mezcla(1, 0.62, suave(t, 12, 14)))
        # puntos representativos, con estela; los de cada péndulo de arriba, con su mismo color
        nubes = suave(t, 6.4, 8.2)*(1-suave(t, 12.0, 13.6)); solo = 1-suave(t, 12.0, 13.4)
        for k in range(len(s.C)):
            uno = k == len(s.C)-1; a = solo if uno else nubes
            if a <= 0 or (not uno and np.sqrt(2*(s.H[k]+1)) > PM+0.05): continue
            L = int(mezcla(330, 60, suave(t, 5.6, 7.4))) if uno else 44; i0 = max(0, j-L); q, p = s.Q[i0:j+1, k], s.P[i0:j+1, k]; u = np.linspace(0, 1, len(q)); em = suave(t, 1.9, 3.0) if uno else 1
            if len(q) > 2: curva(q, p, s.C[k], 2.6 if uno else 1.9, a*em*(u**1.5)*(1.15 if uno else 0.95))
            X, Y, _ = cam(P(q[-1:], p[-1:])); brillos(B, X, Y, 26. if uno else 11., s.C[k]*(0.42 if uno else 0.30)*a*em); bolas(B, X, Y, 13. if uno else 6., mezcla(s.C[k], BLANCO, 0.35), 1.3*a*em)
        # péndulos reales
        fi = 1-suave(t, 11.0, 12.7); px, py, l = 540., 655-60*(1-fi), 198.
        if fi > 0:
            for k in range(len(s.C)):
                uno = k == len(s.C)-1; a = fi if uno else nubes*fi
                if a <= 0 or (not uno and s.H[k] > 3): continue
                q = s.Q[max(0, j-(56 if uno else 36)):j+1, k]; X, Y = px+l*np.sin(q), py+l*np.cos(q); u = np.linspace(0, 1, len(q))
                if len(q) > 2: linea(B, X, Y, s.C[k], 3.0 if uno else 1.8, a*u**1.7*(0.95 if uno else 0.55))
                linea(B, np.array([px, X[-1]]), np.array([py, Y[-1]]), hx("D5DEEE") if uno else s.C[k], 2.6 if uno else 1.3, a*(0.62 if uno else 0.16))
                if uno: brillos(B, X[-1:], Y[-1:], 40., ORO*0.34*a)
                bolas(B, X[-1:], Y[-1:], 24. if uno else 8., mezcla(s.C[k], BLANCO, 0.25), a*1.35)
            bolas(B, np.array([px]), np.array([py]), 7., hx("8792A6"), fi)
        # la mancha
        ma = suave(t, 12.2, 13.3)
        if ma > 0: mancha(B, s.q, s.p, s.Cb, kap, cam.o, cam.f, cam.r, cam.u, cam.foco*ESC, cam.cx*ESC, cam.cy*ESC, 0.034*1.6e6/N*ma*mezcla(1.0, 2.3, suave(t, 14.5, 22)), N, ESC)
        I = revela(B, 1.0*(1-suave(t, 29.4, 30.05)), 0.55, 0.45, 1.10)
        return I
    def textos(s, I, i):
        t = i/FPS; cam, g, kap = s.camara(t); PM = mezcla(2.45, 2.95, g); a = suave(t, 1.6, 3.2)*(1-suave(t, 20.0, 21.0)); X, Y, _ = cam(np.array([[np.pi, 0, 0], [0, 0, PM]])); enfoca(I, "t", a, Y[0]+44, min(X[0]-4, 1040)-26*g, GRIS, 0.3); enfoca(I, "p", a, Y[1]+4, X[1]+36, GRIS, 0.3)
        penumbra(I, 1592, 72, ventana(t, 21.6, 29.6, 0.8, 0.5), 0.97, 4)      # el eje se desvanece antes de llegar a la fórmula
        escribe(I, t, (("a", 330, 0.0, 2.5), ("b", 330, 2.9, 5.7), ("c", 325, 6.3, 9.0), ("d", 325, 9.4, 12.0), ("e", 325, 12.6, 15.2), ("f", 325, 15.6, 17.8), ("g", 325, 18.3, 21.2), ("h", 325, 21.8, 24.3), ("i", 316, 24.8, 29.5), ("f1", 1540, 1.4, 5.0), ("f2", 1540, 5.3, 9.0), ("f3", 1540, 9.5, 11.7, DORADO), ("f4", 1540, 12.8, 15.4), ("f5", 1540, 15.7, 17.9), ("f6", 1586, 21.8, 24.4), ("f7", 1586, 24.8, 29.5)))
        v = ventana(t, 18.2, 21.2, 1.0, 0.8); enfoca(I, "ar", v, 1540)
if __name__ == "__main__": principal("6-espacio-de-fases", DUR, Video)
