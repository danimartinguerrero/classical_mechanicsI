"""5 · El camino más rápido no es el más corto (tema 5, cálculo de variaciones).
La misma cicloide dorada en tres escenas sin corte: carrera entre A y B, frentes de igual tiempo (la analogía
óptica de Bernoulli) y tautócrona. g = 1, sin rozamiento; ejes: x derecha, z arriba, y profundidad."""
from motor import *
DUR = 30.; R0 = 0.59; TB = 3.35; XB, HB = R0*(TB-np.sin(TB)), R0*(1-np.cos(TB)); T0 = 2.2; KT = 4.0/(TB*np.sqrt(R0))      # KT: segundos de vídeo por unidad de tiempo
NU = 260; U_ = np.linspace(0, 1, NU)
def cic(R, th): return R*(th-np.sin(th)), -R*(1-np.cos(th))
class Potencia:
    """rampa z = -HB (x/XB)^p, recorrida desde el reposo: w con z = -HB w^2 hace regular el integrando"""
    def __init__(s, p):
        s.p = p; w = np.linspace(0, 1, 4001); s.w = w; f = np.sqrt(4*HB**2+(2*XB/p)**2*w**(4/p-4))/np.sqrt(2*HB); s.t = np.concatenate([[0], np.cumsum((f[1:]+f[:-1])/2*np.diff(w))]); s.T = s.t[-1]
    def curva(s, u): return XB*u**(2/s.p), -HB*u**2
    def en(s, t): return s.curva(np.interp(t, s.t, s.w))
class Cicloide:
    T = TB*np.sqrt(R0)
    def curva(s, u): return cic(R0, TB*u)
    def en(s, t): return cic(R0, np.clip(t, 0, s.T)/np.sqrt(R0))
SEP = 0.40; CARR = [(Potencia(1.0), -1.5*SEP, hx("4F8FF7")), (Potencia(0.80), -0.5*SEP, hx("9A7BF5")), (Cicloide(), 0.5*SEP, hx("FFC54D")), (Potencia(0.20), 1.5*SEP, hx("35D3B4"))]
V0 = np.sqrt(2*HB)
RF = (2.4/np.linspace(0.06, 6.2, 58))**2; RF = np.concatenate([np.geomspace(0.012, 0.135, 11), RF]); RF = np.sort(np.append(RF[np.abs(RF/R0-1) > 0.02], R0))
S0 = 22.0; CUARTO = 1.5                                      # se sueltan en S0 y pasan por el fondo cada 2·CUARTO
TXT = {"a": frase(r"four roads,\\one destination"), "A": formula("A", 56), "B": formula("B", 56), "b": frase(r"the shortest one loses"), "c": frase(r"sometimes you have to fall\\to arrive first", 94), "d": frase(r"light already knew"), "e": frase(r"and it kept\\one more secret"), "g": frase(r"start from anywhere"), "h": frase(r"you will arrive\\together", 110),
       "f1": formula(r"T=\int_A^B\frac{\dd s}{v}=\int_A^B\!\sqrt{\frac{1+y'^{2}}{2gy}}\;\dd x", 62), "f2": formula(r"\delta T=0\;\Rightarrow\;y\,(1+y'^{2})=2R", 66), "f3": formula(r"x=R(\varphi-\sin\varphi),\quad y=R(1-\cos\varphi)", 58), "f4": formula(r"\frac{\sin\alpha}{v}=\mathrm{const}", 74),
       "f5": formula(r"\ddot s+\frac{g}{4R}\,s=0", 72), "f6": formula(r"t_{\mathrm{fall}}=\pi\sqrt{\frac{R}{g}}\qquad\forall\,s_0", 70)}
class Video:
    def __init__(s):
        tipos(TXT); r = np.random.default_rng(3); n = s.n = 840; k = np.arange(n); s.az = 2*np.pi*k*0.6180339887; s.s0 = 4*R0*np.sqrt((k+6)/(n+6))*0.965; s.cb = rampa(0.02+0.92*np.sqrt((k+6)/(n+6)))**1.25
        s.b = r.random(n)
    def cam(s, t):
        g = suave(t, 8.4, 11.2); h = suave(t, 16.6, 20.2); q = suave(t, 21.5, 29.5)
        az = -np.pi/2+(0.42+0.60*suave(t, 0.4, 6.0)-0.42*suave(t, 6.0, 9.4))*(1-g)+h*(0.35+0.030*(t-17)); el = mezcla(mezcla(0.50, 0.40, suave(t, 0, 8)), 0.0, g)+0.50*h+0.36*q
        d = mezcla(mezcla(6.25, 5.75, suave(t, 0, 7)), 6.6, g); d = mezcla(d, 8.2, h); cen = np.array([XB/2, 0, -HB*0.52])*(1-g)+np.array([0, 0, -1.22])*g; cen = cen*(1-h)+np.array([np.pi*R0, 0, -R0*0.95])*h
        return Camara(az, el, d, cen, foco=2150, cx=540+18*(1-g), cy=mezcla(900, 940, g))
    def imagen(s, i):
        t = i/FPS; B = lienzo(); cam = s.cam(t); tau = (t-T0)/KT; g = suave(t, 8.6, 11.0); h = suave(t, 16.4, 18.6); prof = 1-suave(t, 8.4, 10.6)
        dib = suave(t, -0.4, 1.7); an = 0.115
        # rampas de la carrera: dos cantos y travesaños; después cada una se acomoda a una cicloide de la familia
        for j, (c, y, col) in enumerate(CARR):
            u = U_*dib; x, z = c.curva(u); oro = isinstance(c, Cicloide)
            if g > 0 and not oro: R = (2.4, 1.15, None, 0.27)[j]; x2, z2 = cic(R, 2*np.pi*U_); x, z = mezcla(x, x2, g), mezcla(z, z2, g)
            if oro and g > 0: x, z = cic(R0, (TB+(2*np.pi-TB)*suave(t, 9.0, 11.6))*U_)
            a = 1-suave(t, 10.2, 11.6) if not oro else 1-suave(t, 18.4, 20.4)*0.55; yy = y*prof
            for q in (-an, an):
                P = np.stack([x, np.full(NU, yy+q*prof), z], 1); X, Y, k = cam(P); linea(B, X, Y, col, 1.7+0.5*oro, a*(0.62 if prof > 0 else 0.62)*(1+0.5*oro))
            if prof > 0.01:
                m = slice(2, None, 4); p0 = np.stack([x[m], np.full(len(x[m]), yy-an*prof), z[m]], 1); p1 = p0+np.array([0, 2*an*prof, 0]); X0, Y0, _ = cam(p0); X1, Y1, _ = cam(p1); segmentos(B, X0, Y0, X1, Y1, np.tile(col*0.16*prof*a, (len(X0), 1)), 1.1)
        # bolas de la carrera
        if t < 9.6:
            for c, y, col in CARR:
                def pos(T):
                    if T <= 0: return 0., 0.
                    return c.en(T) if T <= c.T else (XB+V0*(T-c.T), -HB)
                f = 1-suave(tau, c.T+0.02, c.T+0.34); f0 = suave(t, 0.2, 1.4)
                if f <= 0: continue
                T = tau-np.linspace(0, 0.62, 60)[::-1]; Q = np.array([pos(v) for v in T]); r = 0.066
                P = np.stack([Q[:, 0], np.full(60, y), Q[:, 1]+r], 1); X, Y, k = cam(P); linea(B, X, Y, col, 5.0, np.linspace(0, 1, 60)**2.2*0.9*f*(tau > 0)); bolas(B, X[-1:], Y[-1:], r*k[-1:], mezcla(col, BLANCO, 0.25), 1.35*f*f0); brillos(B, X[-1:], Y[-1:], r*k[-1:]*2.1, col*0.30*f*f0)
            for y_, p in ((0, (0, 0)), (1, (XB, -HB))): X, Y, k = cam(np.array([[p[0], v, p[1]] for v in (-0.70, 0.70)])); linea(B, X, Y, hx("AEB8CC"), 1.3, 0.45*prof*dib)
        # familia de cicloides desde A y frentes de igual tiempo
        fam = suave(t, 8.8, 11.2)*(1-h)
        if fam > 0.002:
            th = np.linspace(0, 2*np.pi, 240); lim = suave(t, 8.4, 12.2)
            for R in RF:
                for sg in (1, -1):
                    if sg == 1 and R == R0: continue
                    x, z = cic(R, th*lim); X, Y, k = cam(np.stack([sg*x, 0*x, z], 1)); linea(B, X, Y, hx("5C8DF0"), 1.0, 0.17*fam)
            vel = 0.62; dT = 0.50; ph = (t-9.0)*vel; Rg = np.geomspace(0.012, 1e7, 1100)
            for q in range(int(ph/dT)+1):
                T = ph-q*dT
                if T <= 0.02: continue
                th = T/np.sqrt(Rg); ok = th < 2*np.pi; x, z = cic(Rg[ok], th[ok]); a = fam*suave(T, 0, 0.35)*np.exp(-T*0.16); u = th[ok]/(2*np.pi); C = rampa(np.clip(0.18+0.20*T, 0, 0.95))
                for sg in (1, -1): X, Y, k = cam(np.stack([sg*x, 0*x, z], 1)); linea(B, X, Y, C, 1.9, a*0.95*(1-u**3)**0.7)
                th = T/np.sqrt(RF); ok = th < 2*np.pi; x, z = cic(RF[ok], th[ok])                  # un corpúsculo por rayo, con su estela
                for sg in (1, -1):
                    w = (a*suave(T, 0.05, 0.9)*(1-(th[ok]/6.3)**4))[:, None]
                    cola = [cam(np.stack([sg*q_[0], 0*x, q_[1]], 1))[:2] for q_ in (cic(RF[ok], th[ok]*max(0., 1-0.022*j/T)) for j in range(6))]
                    for j in range(5): segmentos(B, cola[j+1][0], cola[j+1][1], cola[j][0], cola[j][1], (C*w*0.55*(1-j/5)**2).astype(np.float32), 1.6)
                    X, Y = cola[0]; brillos(B, X, Y, 3.0, (mezcla(C, BLANCO, 0.55)*w*1.1).astype(np.float32))
            X, Y, k = cam(np.zeros((1, 3))); brillos(B, X, Y, 16., BLANCO*1.4*fam); brillos(B, X, Y, 46., CIELO*0.20*fam)
        # el cuenco: la cicloide gira alrededor de su eje
        if t > 17.0:
            ap = suave(t, 17.4, 20.6); al = suave(t, 17.2, 18.4); c0 = np.pi*R0; th = np.linspace(0, np.pi, 90); rr, zz = c0-R0*(th-np.sin(th)), -R0*(1-np.cos(th)); M = 72
            for m in range(M):
                f = np.pi+(m-M/2+0.5)/M*2*np.pi*ap; P = np.stack([c0+rr*np.cos(f), rr*np.sin(f), zz], 1); X, Y, k = cam(P); linea(B, X, Y, hx("6F8FD8"), 1.0, al*min(0.13, 0.13*(ap*14+0.02)))
            for q in np.linspace(0, np.pi, 15)[:-1]:
                r_, z_ = c0-R0*(q-np.sin(q)), -R0*(1-np.cos(q)); f = np.pi+np.linspace(-1, 1, 200)*np.pi*ap; X, Y, k = cam(np.stack([c0+r_*np.cos(f), r_*np.sin(f), np.full(200, z_)], 1)); linea(B, X, Y, hx("FFC54D") if q == 0 else hx("6F8FD8"), 1.6 if q == 0 else 1.0, (0.55 if q == 0 else 0.12)*al)
            # bolas: arco s desde el fondo, s = s0 cos(wt); sin(th'/2) = s/4R
            nace = suave(np.clip((t-19.3-1.5*s.b)/0.9, 0, 1), 0, 1); w = np.pi/2/CUARTO
            def pos(T):
                S = s.s0*np.cos(w*max(T, 0)); v = 2*np.arcsin(S/(4*R0)); rho = R0*(v+np.sin(v)); return np.stack([c0+rho*np.cos(s.az), rho*np.sin(s.az), R0*(1-np.cos(v))-2*R0+0.020], 1)
            T = t-S0; P1 = pos(T); X, Y, k = cam(P1); m = 7
            Q = [cam(pos(T-0.022*q)) for q in range(m)]
            for q in range(m-1): segmentos(B, Q[q][0], Q[q][1], Q[q+1][0], Q[q+1][1], (s.cb*(nace*0.40*mezcla(0.25, 1, np.clip(abs(np.cos(w*max(T, 0)))*1.7, 0, 1))*(1-q/(m-1))**1.3)[:, None]).astype(np.float32), 1.9)
            o = np.argsort(k); junta = mezcla(0.16, 1, np.clip(abs(np.cos(w*max(T, 0)))*1.7, 0, 1)); brillos(B, X, Y, 0.021*k, (s.cb*(nace*1.15*junta)[:, None]).astype(np.float32)); brillos(B, X, Y, 0.0085*k, (nace[:, None]*0.75*junta*np.ones(3)).astype(np.float32))
        I = revela(B, 1.0*(1-suave(t, 29.4, 30.05)), 0.60, 0.45, 1.10)
        return I
    def textos(s, I, i):
        t = i/FPS; penumbra(I, 1500, 150, ventana(t, 13.2, 17.2, 1.2, 1.0), 0.72)
        X, Y, _ = s.cam(t)(np.array([[0, 0, 0.0], [XB, 0, -HB]])); a = ventana(t, 0.6, 8.6, 1.0, 0.8); enfoca(I, "A", a, Y[0]-78, X[0]-34, GRIS); enfoca(I, "B", a, Y[1]+92, X[1]+26, GRIS)
        escribe(I, t, (("a", 325, 0.0, 3.1), ("b", 325, 3.8, 6.2), ("c", 325, 6.5, 9.9, DORADO), ("d", 345, 11.0, 15.4), ("e", 325, 17.4, 20.4), ("g", 325, 20.9, 23.4), ("h", 325, 23.9, 29.5), ("f1", 1520, 0.8, 5.0), ("f2", 1520, 5.3, 8.2), ("f3", 1520, 8.5, 12.6), ("f4", 1500, 13.2, 17.2), ("f5", 1480, 19.0, 23.2), ("f6", 1500, 23.6, 28.9)))
if __name__ == "__main__":
    if sys.argv[1:] == ["tiempos"]: print([round(c.T/Cicloide.T, 4) for c, _, _ in CARR])
    else: principal("5-braquistocrona", DUR, Video)
