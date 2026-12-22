"""3 · Rutherford: cómo se descubrió el núcleo (tema 4, dispersión en un campo central).
Trayectorias exactas en U = k/r, con unidades k = m v0^2 = 1: distancia mínima frontal D = 2 (r1 = D para b = 0).
Haz continuo de partículas que entra por -x; el color indica la desviación final."""
from motor import *
DUR = 30.
# tabla de trayectorias: hipérbola repulsiva r = a(e ch u + 1), t = (a/v0)(e sh u + u), con a = k/(m v0^2) = 1
NB = 900; BMAX = 30.; TM = 84.
bs = np.linspace(0, 1, NB)**1.6*BMAX+1e-4
def posicion(b, t):
    """posición en el plano (x a lo largo del haz, y parámetro de impacto) en el instante t (t=0 en el punto más próximo)"""
    e = np.sqrt(1+b*b); u = np.arcsinh(t/e)
    for _ in range(12): u = u-(e*np.sinh(u)+u-t)/(e*np.cosh(u)+1)
    r = e*np.cosh(u)+1; f = 2*np.arctan(np.sqrt((e-1)/(e+1))*np.tanh(u/2)); th = 2*np.arctan(1/b); g = np.pi/2+th/2       # eje de simetría
    # el ángulo avanza de pi (entrada) a th (salida): phi = (pi+th)/2 - f, con f en (-f_inf, f_inf)
    p = (np.pi+th)/2-f; return r*np.cos(p), r*np.sin(p)
TS = np.linspace(-TM, TM, 2600); TAB = np.array([posicion(b, TS) for b in bs]).transpose(0, 2, 1).astype(np.float32); THETA = 2*np.arctan(1/bs)
@njit(fastmath=True, cache=True)
def interp(TAB, ib, tt, out):
    n = TAB.shape[1]
    for i in range(len(ib)):
        j = min(int(ib[i]), TAB.shape[0]-2); f = ib[i]-j; s = (tt[i]+84)/168*(n-1)
        if not (0 <= s < n-1): out[i, 0] = 1e6; out[i, 1] = 0; continue
        k = int(s); g = s-k
        for c in range(2): out[i, c] = (1-f)*((1-g)*TAB[j, k, c]+g*TAB[j, k+1, c])+f*((1-g)*TAB[j+1, k, c]+g*TAB[j+1, k+1, c])
def en_tabla(b): return (np.asarray(b)/BMAX)**(1/1.6)*(NB-1)
PD = np.array([hx(c) for c in ("2B4BD8", "3A7DF2", "35C6DE", "6BE39A", "F7D65A", "FB8B3C", "F5405A", "FF4E8E")])
def tono(th): return rampa((th/np.pi)**0.62, PD)
TXT = {"a": frase(r"everyone thought\\the atom was soft"), "b": frase(r"almost everything\\passes through"), "c": frase(r"then something\\comes back"), "d": frase(r"“…as if you fired a 15-inch shell\\at a piece of tissue paper\\and it came back and hit you”", 80), "d2": (r"\lig E. Rutherford", 36),
       "e": frase(r"there was something\\in the dark"), "g": frase(r"every scar\\points to the center"), "h": frase(r"every atom\\has a heart", 116),
       "f1": formula(r"V(r)=\frac{1}{4\pi\varepsilon_0}\,\frac{2Ze^{2}}{r}=\frac{k}{r}", 66), "f2": formula(r"L=mv_0\,b=mr^{2}\dot\theta", 70), "f3": formula(r"b=\frac{k}{2E}\,\cot\frac{\theta}{2}", 74), "f4": formula(r"\frac{\dd\sigma}{\dd\Omega}=\frac{b}{\sin\theta}\left\lvert\frac{\dd b}{\dd\theta}\right\rvert", 74),
       "f5": formula(r"\frac{\dd\sigma}{\dd\Omega}=\left(\frac{k}{4E}\right)^{\!2}\frac{1}{\sin^{4}(\theta/2)}", 74)}
class Video:
    def __init__(s):
        tipos(TXT)
        if SOLO_TEXTO: return
        r = np.random.default_rng(5); s.N = N = 21000
        s.b = BMAX*np.sqrt(r.random(N)*0.98+0.0004); s.b[:5200] = 9*np.sqrt(r.random(5200)+1e-4); s.b[:1300] = 3*np.sqrt(r.random(1300)+1e-4); s.b[:150] = 0.8*np.sqrt(r.random(150)+1e-3); s.f = 2*np.pi*r.random(N); s.t0 = (r.random(N)*2-1)*TM; s.ib = en_tabla(s.b); s.th = 2*np.arctan(1/s.b); s.C = tono(s.th)
        s.uf = np.stack([np.cos(s.f), np.sin(s.f)], 1); s.lz = np.exp(r.normal(0, .35, N)).astype(np.float32)
        # detector esférico: impactos con la distribución de Rutherford (th > 9 grados)
        M = 34000; bb = np.sqrt(r.random(M))/np.tan(np.radians(9)/2)*0.9999+1e-3; s.dt = 2*np.arctan(1/bb); g = 2*np.pi*r.random(M); s.D = np.stack([np.cos(s.dt), np.sin(s.dt)*np.cos(g), np.sin(s.dt)*np.sin(g)], 1); s.td = r.random(M); s.Cd = tono(s.dt)
        # atrás del todo hay pocas: se refuerzan en brillo, no en número
        s.est = r.standard_normal((900, 3)); s.est /= np.linalg.norm(s.est, axis=1)[:, None]
    def pos(s, t, idx=slice(None)):
        """todas las partículas en el instante t (flujo estacionario: cada una reaparece por la entrada)"""
        tt = (s.t0[idx]+t+TM) % (2*TM)-TM; o = np.empty((len(tt), 2)); interp(TAB, s.ib[idx], tt, o); P = np.empty((len(tt), 3)); P[:, 0] = o[:, 0]; P[:, 1:] = o[:, 1:2]*s.uf[idx]; return P, tt
    def imagen(s, i):
        t = i/FPS; B = lienzo(); v = 9.0                      # v: unidades de tiempo por segundo de vídeo (constante)
        # el haz sube por la pantalla; la cámara baja hasta el núcleo, lo rodea y retrocede hasta la esfera de detección
        az = -np.pi/2+mezcla(0.0, 0.62, suave(t, 5, 16))-1.05*suave(t, 17, 27)-0.010*t; el = 0.10+0.34*suave(t, 3, 11)-0.20*suave(t, 11, 17)+0.14*suave(t, 18, 26)
        d = np.exp(mezcla(np.log(112), np.log(40), suave(t, 1.5, 10.5))); d = mezcla(d, 21, suave(t, 11.0, 16.0)); d = mezcla(d, 69, suave(t, 17.6, 23.5)); d = mezcla(d, 78, suave(t, 25, 30))
        cam = Camara(az, el, d, (mezcla(0, 1.0, suave(t, 8, 14))*(1-suave(t, 18, 22)), 0, 0), foco=1900, cy=950, giro=mezcla(-np.pi/2, -0.95, suave(t, 6, 16))+mezcla(0, 0.35, suave(t, 17, 26)))
        ap = suave(t, -0.7, 0.9)
        # haz: cada partícula, con la estela de sus últimas posiciones
        L = mezcla(3.6, 2.6, suave(t, 4, 12)); m = 9; dens = mezcla(0.62, 0.95, suave(t, 3, 9))*mezcla(1, 0.45, suave(t, 12, 15.5))*mezcla(1, 0.42, suave(t, 19, 22.5)); n = s.N
        Q = [s.pos(v*t-L*k/(m-1)) for k in range(m)]; pr = [cam(q[0]) for q in Q]
        X = np.array([p[0] for p in pr]); Y = np.array([p[1] for p in pr]); K = pr[0][2]; tt = np.array([q[1] for q in Q]); P0 = Q[0][0]
        borde = np.clip((TM-1-np.abs(tt[0]))/16, 0, 1); dsv = np.clip(suave(tt[0], -4, 6), 0, 1)[:, None]
        ancho = np.exp(mezcla(np.log(60), np.log(9.5), suave(t, 6.0, 12)))*mezcla(1, 0.42, suave(t, 18.5, 22)); nada = 1/(1+(s.b/ancho)**8)                       # al acercarnos se atenúa el fondo del haz
        C = (CIELO*0.55+AZUL*0.45)*(1-dsv)+s.C*dsv; luz = (0.50*s.lz*borde*ap*dens*nada*(1+2.3*(s.th > 1.2)*dsv[:, 0]))[:, None]
        for k in range(m-1):
            ok = (tt[k] > tt[k+1]) & (np.abs(X[k]-X[k+1]) < 900); w = mezcla(0.075, 0.034, suave(t, 1.5, 10))*np.where(np.isfinite(K), K, 1); g = (1-k/(m-1))**1.4
            segmentos(B, X[k][ok], Y[k][ok], X[k+1][ok], Y[k+1][ok], (C*luz*g).astype(np.float32)[ok], np.clip(w[ok], 0.7, 3.4))
        # abanico completo de trayectorias en un plano que gira despacio, con la envolvente parabólica
        a = suave(t, 10.6, 13.0)*(1-suave(t, 18.6, 21))
        if a > 0:
            for q in np.concatenate([np.linspace(0.06, 2.2, 15), np.linspace(2.5, 7.0, 13)]):
                o = np.array(posicion(q, np.linspace(-26, 26, 420))); th = 2*np.arctan(1/q); c = tono(np.array(th))
                for sg, fi in ((1, 0.35), (-1, 0.35)):
                    x, y, k = cam(np.stack([o[0], sg*o[1]*np.cos(fi), sg*o[1]*np.sin(fi)], 1)); u = np.linspace(0, 1, 420); linea(B, x, y, c, 1.35, a*0.62*np.sin(np.pi*u)**0.6)
        # núcleo
        x, y, k = cam(np.zeros((1, 3))); s0 = suave(t, 7.6, 10.5); r0 = float(k[0])
        brillos(B, x, y, max(0.05*r0, 3.0), hx("FFD98A")*2.6*mezcla(0.25, 1, s0)); brillos(B, x, y, 0.42*r0, hx("FFB050")*0.38*s0); brillos(B, x, y, 1.3*r0, hx("FF9A3C")*0.05*s0)
        # esfera detectora: se va llenando de impactos
        e = suave(t, 19.4, 22.5)
        if e > 0:
            R = 17.0; vis = s.td < 0.03+0.97*suave(t, 19.6, 28.5)**0.8; x, y, k = cam(R*s.D[vis]); lado = (s.D[vis]@(-cam.f)); nac = np.clip((0.03+0.97*suave(t, 19.6, 28.5)**0.8-s.td[vis])*24, 0, 1)
            brillos(B, x, y, 0.062*k*(0.8+0.5*(s.dt[vis] > 1.2)), s.Cd[vis]*(e*(0.34+0.40*(lado > 0))*(0.9+1.1*(s.dt[vis] > 0.9))*(1+2.2*(1-nac)))[:, None].astype(np.float32))
            th = np.linspace(0, 2*np.pi, 241)
            for g in np.radians(np.arange(15, 180, 15)): x, y, k = cam(R*np.stack([np.full_like(th, np.cos(g)), np.sin(g)*np.cos(th), np.sin(g)*np.sin(th)], 1)); linea(B, x, y, tono(np.array(g)), 1.0, 0.16*e)
        I = revela(B, 1.0*(1-suave(t, 29.4, 30.05)), 0.62, 0.5, 1.10)
        return I
    def textos(s, I, i):
        t = i/FPS; v = lambda *q: max(ventana(t, a, b, 1.0, .8) for a, b in q)
        penumbra(I, 330, 230, v((-2, 4.0), (4.7, 7.8), (8.2, 11.0), (11.5, 15.6), (16.2, 19.3), (20.2, 24.2), (25.2, 32))*mezcla(0.8, 0.35, suave(t, 19, 23))); penumbra(I, 1500, 210, v((4.7, 9.9), (10.2, 15.2), (15.5, 19.4), (19.8, 24.8))*0.75)
        escribe(I, t, (("a", 330, 0.0, 4.0), ("b", 330, 4.7, 7.8), ("c", 330, 8.2, 11.0), ("d", 330, 11.5, 15.6), ("d2", 478, 12.0, 15.6, GRIS), ("e", 330, 16.2, 19.3), ("g", 330, 20.2, 24.2), ("h", 330, 25.2, 29.5), ("f1", 1500, 4.7, 9.9), ("f2", 1500, 10.2, 13.0), ("f3", 1500, 13.3, 17.2), ("f4", 1500, 17.6, 21.2), ("f5", 1520, 21.6, 28.8)))
if __name__ == "__main__": principal("3-rutherford", DUR, Video)
