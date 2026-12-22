"""2 · Las dos únicas fuerzas que cierran todas las órbitas (tema 4, teorema de Bertrand).
F = -k r^n. La órbita entre r = q y r = 1 se obtiene por cuadratura exacta (con r = [(1+q)-(1-q)cos s]/2 el
integrando es regular) y se prolonga por simetría. El exponente cambia de forma continua."""
from motor import *
DUR = 30.; K = 72
def U(r, n): return np.log(r) if abs(n+1) < 1e-9 else (r**(n+1)-1)/(n+1)
def media(n, q):
    """media oscilación radial: s en [0,pi] -> r, phi, tiempo (en unidades del período radial)"""
    s = (np.arange(K)+0.5)*np.pi/K; r = ((1+q)-(1-q)*np.cos(s))/2; L2 = 2*(U(1., n)-U(q, n))/(1/q**2-1)
    g = (2*(U(1., n)-U(r, n))-L2*(1/r**2-1))/((r-q)*(1-r)); h = 1/np.sqrt(np.maximum(g, 1e-9))
    f = np.concatenate([[0], np.cumsum(np.sqrt(L2)/r**2*h)])*np.pi/K; t = np.concatenate([[0], np.cumsum(h)])
    se = np.arange(K+1)*np.pi/K; return se, ((1+q)-(1-q)*np.cos(se))/2, f, t/t[-1]/2
def orbita(M):
    """M: tupla de media(). Devuelve función fase s (puede ser vector, en radianes: 2pi = un período radial) -> r, phi"""
    se, r, f, t = M; Phi = f[-1]
    def F(s):
        j = np.floor(s/(2*np.pi)); u = s-2*np.pi*j; v = np.where(u > np.pi, 2*np.pi-u, u); p = np.interp(v, se, f)
        return np.interp(v, se, r), 2*Phi*j+np.where(u > np.pi, 2*Phi-p, p)
    return F, Phi
def n_de(ratio, q):
    """exponente cuyo ángulo apsidal es ratio·pi"""
    a, b = -2.6, 1.0
    for _ in range(50):
        m = (a+b)/2
        if media(m, q)[2][-1] > ratio*np.pi: a = m
        else: b = m
    return m
Q0 = 0.28
NUDOS = [(0, -2.), (4.6, -2.), (5.6, -2.13), (8.2, -2.13), (10.0, n_de(4/5, Q0)), (11.2, n_de(4/5, Q0)), (12.4, n_de(3/4, Q0)), (13.4, n_de(3/4, Q0)), (14.8, n_de(2/3, Q0)), (18.6, n_de(2/3, Q0)), (21.0, 1.), (99, 1.)]
def exponente(t):
    for (a, u), (b, v) in zip(NUDOS, NUDOS[1:]):
        if t <= b: return u if u == v else mezcla(u, v, suave(t, a, b))
def excent(t): return Q0+0.26*suave(t, 15.6, 17.0)*(1-suave(t, 17.2, 18.6))
PARED = np.concatenate([np.linspace(-2.88, -2.12, 7), -2+0.3*np.arange(18)]); FIL, COL = 5, 5; PX, PY = 2.42, 2.78
TXT = {"a": frase(r"every planet\\keeps a promise"), "b": frase(r"change the law\\by almost nothing"), "c": frase(r"and it never finds\\its way home"), "d": frase(r"some goodbyes\\look like flowers"), "e": frase(r"but nothing that beautiful\\survives a change", 92),
       "f": frase(r"of all the laws\\a universe could choose"), "g": frase(r"only two\\always come back", 108),
       "f1": formula(r"F=-\frac{k}{r^{2}}\;\Rightarrow\;r=\frac{p}{1+\varepsilon\cos\theta}", 70), "f2": formula(r"F=-k\,r^{\,n}", 72), "ig": formula(r"\pie{}n=", 66),
       "f5": formula(r"\Delta\theta\in\pi\,\mathbb Q\;\;\forall E,L\iff n\in\{-2,\,1\}", 62), "k": formula(r"F\propto 1/r^{2}", 38), "h": formula(r"F\propto r", 38)} | cifras(66)
class Video:
    def __init__(s):
        tipos(TXT); n = int(DUR*FPS)+1; s.s = np.zeros(n); s.phi = np.zeros(n); a = 0.35; p = 0.
        for i in range(n):                                    # avance de la partícula: un período radial cada T segundos
            t = i/FPS; M = media(exponente(t), excent(t)); se, r, f, tt = M; T = mezcla(2.0, 1.15, suave(t, 6.5, 10)); s.s[i] = a; s.phi[i] = p
            F, Phi = orbita(M); u = a%(2*np.pi); tau = np.interp(u, se, tt) if u <= np.pi else 1-np.interp(2*np.pi-u, se, tt)
            tau2 = tau+1/FPS/T; j = np.floor(tau2); w = tau2-j; b = np.interp(w, tt, se) if w <= .5 else 2*np.pi-np.interp(1-w, tt, se); b += 2*np.pi*(np.floor(a/(2*np.pi))+j)
            p += F(np.array(b))[1]-F(np.array(a))[1]; a = b
        s.M = [media(x, 0.30) for x in PARED]
    def camara(s, t):
        z = suave(t, 21.2, 25.6); el = mezcla(0.62, 0.98, suave(t, 3.5, 10))-0.30*suave(t, 13.5, 16.5)+0.22*suave(t, 17, 19); el = mezcla(el, np.pi/2-1e-4, suave(t, 19.0, 22.6))
        az = -np.pi/2+(0.62-0.085*t+0.0*t)*(1-suave(t, 17.5, 22)); esc = np.exp(mezcla(0, np.log(4.92), z)); cen = np.array([0, mezcla(-0.02, 1.0*PY+0.30, z), -0.16*(1-suave(t, 19, 22))])
        cam = Camara(az, el, 6.2*esc, cen, foco=mezcla(2350, 2350, z), cy=mezcla(930, 950, z))
        return cam, z, esc
    def imagen(s, i):
        t = i/FPS; B = lienzo(); n, q = exponente(t), excent(t); M = media(n, q); F, Phi = orbita(M)
        # cámara: de rasante a cenital y, al final, retrocede hasta ver la pared de leyes
        cam, z, esc = s.camara(t)
        hondo = 0.62*(1-suave(t, 18.8, 21.6)); V = lambda r, m=n, d=hondo: d*(U(r, m)/-U(Q0, m)).clip(-1.9, .6)
        # embudo del potencial
        m = 0.030*suave(t, 0.2, 2)*(hondo/0.62)
        if m > 1e-4:
            th = np.linspace(0, 2*np.pi, 181)
            for r in np.concatenate([np.linspace(0.17, 1.35, 15)]):
                x, y, k = cam(np.stack([r*np.cos(th), r*np.sin(th), np.full_like(th, V(np.array(r)))], 1)); linea(B, x, y, CIELO, 1.0, m*(1.45-r)*1.6)
            rr = np.linspace(0.17, 1.35, 60)
            for f in np.arange(36)*np.pi/18: x, y, k = cam(np.stack([rr*np.cos(f), rr*np.sin(f), V(rr)], 1)); linea(B, x, y, CIELO, 1.0, m*(1.45-rr)*1.6)
        # estela: hacia atrás desde la partícula, con la ley actual
        np_ = mezcla(0.93, 1.02, suave(t, 0, 2.5))+mezcla(0, 7, suave(t, 5.4, 8))+mezcla(0, 42, suave(t, 8.6, 11.5))-mezcla(0, 32, suave(t, 19.6, 21.6)); np_ *= suave(t, -0.9, 1.6)
        S = s.s[i]-np.linspace(0, 1, int(130*np_)+60)[::-1]*np_*2*np.pi; r, f = F(S); r0, f0 = F(np.array(s.s[i])); f = f-f0+s.phi[i]
        x, y, k = cam(np.stack([r*np.cos(f), r*np.sin(f), V(r)], 1)); u = np.linspace(0, 1, len(S))
        cuerpo = mezcla(1.25, 0.40, suave(np_, 4, 34)); luz = cuerpo*(0.10+0.90*u**0.8)+1.6*np.exp(-(1-u)*np_*6)
        C = rampa(0.08+0.84*u); g = suave(t, 19.8, 21.4); C = C*(1-g)+ORO.astype(np.float32)*g; cl = (1-suave(t, 3.8, 6)); C = C*(1-cl)+(CIELO*0.6+AZUL*0.4).astype(np.float32)*cl
        linea(B, x, y, C, mezcla(1.9, 1.45, suave(t, 6, 10))*mezcla(1, .75, z), luz)
        # pared: las otras leyes
        if z > 0.001:
            for j, (x0, M2) in enumerate(zip(PARED, s.M)):
                fil, col = divmod(j, COL); c = np.array([(col-2)*PX, (3-fil)*PY]); es1 = abs(x0-1) < 1e-6; es2 = abs(x0+2) < 1e-6
                a = suave(t, 21.5+0.16*np.hypot(col-2, fil-3), 23.6+0.16*np.hypot(col-2, fil-3)); 
                if es1 or a <= 0: continue
                F2, P2 = orbita(M2); s1 = 2*np.pi*(t-20.)*0.62+j; m2 = 1.0 if es2 else 11.; S = s1-np.linspace(0, 1, 1100 if not es2 else 260)[::-1]*m2*2*np.pi; r, f = F2(S); f = f-F2(np.array(s1-m2*np.pi))[1]
                x, y, k = cam(np.stack([c[0]+r*np.cos(f), c[1]+r*np.sin(f), 0*r], 1)); u = np.linspace(0, 1, len(S)); oro = suave(t, 25.4, 26.6)
                if es2: linea(B, x, y, (AZUL*(1-oro)+ORO*oro), 1.35, a*mezcla(0.7, 1.7, oro))
                else: linea(B, x, y, rampa(0.05+0.5*u), 1.0, a*(0.13+0.32*u)*mezcla(1.15, 0.50, oro))
                xx, yy, _ = cam(np.array([[c[0], c[1], 0.]])); brillos(B, xx, yy, 2.0, BLANCO*0.8*a)
        # centro y partícula
        P0 = np.array([[0, 0, -hondo*1.35*0]]); x, y, k = cam(np.array([[0, 0, float(V(np.array(0.17)))*0.55*(hondo > 0)]])); fr = (6.2/esc)/6.2
        brillos(B, x, y, 15*fr**0.8, hx("FFD48A")*1.7*suave(t, -.5, 1)); brillos(B, x, y, 46*fr, hx("FF9A3C")*0.16*suave(t, -.5, 1))
        x, y, k = cam(np.array([[r0*np.cos(s.phi[i]), r0*np.sin(s.phi[i]), float(V(r0))]])); bolas(B, x, y, 15.5*fr**0.8*mezcla(1, .8, z), hx("BFE0FF"), 1.5); brillos(B, x, y, 24*fr**0.8, AZUL*0.35)
        I = revela(B, 1.05*(1-suave(t, 29.4, 30.05)), 0.62, 0.45, 1.10)
        return I
    def textos(s, I, i):
        t = i/FPS; n = exponente(t)
        escribe(I, t, (("a", 325, 0.0, 4.0), ("b", 325, 5.0, 7.7), ("c", 325, 7.9, 10.4), ("d", 325, 11.0, 14.6), ("e", 325, 15.5, 18.9), ("f", 325, 19.6, 22.6), ("g", 285, 25.6, 29.5), ("f1", 1480, 0.7, 4.5), ("f2", 1435, 4.9, 21.8), ("f5", 1580, 26.4, 29.5)))
        va = ventana(t, 4.9, 21.8, 1.0, 0.8); enfoca(I, "ig", va, 1530, 440); numero(I, f"{'-' if n < -0.004 else ' '}{abs(n):.2f}", va, 1530, 606, paso=36)
        o = ventana(t, 25.8, 29.5, 1.0, 0.8)
        if o > 0:
            cam, z, esc = s.camara(t)
            for k_, fila in (("k", 1), ("h", 3)): xx, yy, _ = cam(np.array([[0, (3-fila)*PY-1.38, 0.]])); enfoca(I, k_, o, float(yy[0]), float(xx[0]), DORADO, 0.2)
if __name__ == "__main__": principal("2-bertrand", DUR, Video)
