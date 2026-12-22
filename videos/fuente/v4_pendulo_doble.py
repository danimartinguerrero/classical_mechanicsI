"""4 · El péndulo doble y el caos (tema 5, ecuaciones de Lagrange).
m1 = m2, l1 = l2 = 1, g = 1. Un péndulo; después 30 000 que empiezan separados una millonésima de radián; al
final, un mapa en el que cada píxel es un péndulo doble soltado desde (theta1, theta2). RK4."""
from motor import *
DUR = 30.; VEL = 3.2; SUB = 6; DT = VEL/FPS/SUB            # unidades de tiempo sqrt(l/g) por segundo; pasos por fotograma
NP = 30000; T1, T2 = 2.18, 2.62; EPS = 1.0e-6; GR = int(os.environ.get('GR', 1080))      # mapa: GR x GR péndulos
@njit(fastmath=True, inline='always')
def der(a, b, u, v):
    d = a-b; s = np.sin(d); c = np.cos(d); D = 2-c*c
    return (-s*(u*u*c+v*v)-2*np.sin(a)+np.sin(b)*c)/D, (s*(2*u*u+v*v*c)+2*np.sin(a)*c-2*np.sin(b))/D
@njit(fastmath=True, cache=True, parallel=False)
def pasos(S, n, h):
    for i in range(S.shape[0]):
        a, b, u, v = S[i, 0], S[i, 1], S[i, 2], S[i, 3]
        for _ in range(n):
            p1, q1 = der(a, b, u, v); a2 = a+h/2*u; b2 = b+h/2*v; u2 = u+h/2*p1; v2 = v+h/2*q1
            p2, q2 = der(a2, b2, u2, v2); a3 = a+h/2*u2; b3 = b+h/2*v2; u3 = u+h/2*p2; v3 = v+h/2*q2
            p3, q3 = der(a3, b3, u3, v3); a4 = a+h*u3; b4 = b+h*v3; u4 = u+h*p3; v4 = v+h*q3
            p4, q4 = der(a4, b4, u4, v4)
            a += h/6*(u+2*u2+2*u3+u4); b += h/6*(v+2*v2+2*v3+v4); u += h/6*(p1+2*p2+2*p3+p4); v += h/6*(q1+2*q2+2*q3+q4)
        S[i, 0] = a; S[i, 1] = b; S[i, 2] = u; S[i, 3] = v
TM0 = 18.3                                                   # el mapa echa a andar en este instante del vídeo
# color del mapa: el segundo brazo cuelga (oscuro), apunta a un lado (azul) o al otro (oro), o mira hacia arriba (claro)
PMAPA = np.array([hx(k) for k in ("FFF6E6", "BFE3FA", "4FA3EE", "2456C4", "141F63", "070817", "4A1038", "B4304C", "F07A3A", "FFC96B", "FFF6E6")])
def mapa(A, Bt): return rampa((Bt/(2*np.pi)+0.5) % 1, PMAPA)*(0.62+0.38*np.cos(A))[..., None]
TXT = {"a": frase(r"it begins\\with certainty"), "b": frase(r"thirty thousand\\identical lives"), "c": frase(r"less than a millionth\\apart"), "d": frase(r"and then, all at once"), "e": frase(r"every possible future", 104), "f": frase(r"every pixel\\is a different life"), "h": frase(r"the rules never changed.\\the ending did.", 98),
       "f1": formula(r"\mathcal L=T-V", 78), "f2": formula(r"\dv{}{t}\,\pd{\mathcal L}{\dot\theta_i}-\pd{\mathcal L}{\theta_i}=0", 66), "f3": formula(r"\lVert\delta(0)\rVert\leq10^{-6}", 72), "f4": formula(r"\lVert\delta(t)\rVert\sim\lVert\delta(0)\rVert\,e^{\lambda t}", 72), "f5": formula(r"\lambda>0", 84), "f6": formula(r"(\theta_1,\theta_2)\in[-\pi,\pi]^{2}", 66)}
class Video:
    def __init__(s):
        tipos(TXT)
        if SOLO_TEXTO: return
        s.R = np.zeros((NP, 4)); w = (np.arange(NP)/(NP-1)-0.5); s.R[:, 0] = T1; s.R[:, 1] = T2+w*EPS; s.S = s.R.copy(); s.k = 0; s.C = rampa(np.linspace(0.02, 0.985, NP), RUEDA).astype(np.float32)
        s.orden = np.argsort((np.arange(NP)*0.6180339887) % 1)
        # la estela del péndulo central se integra aparte, con todo su historial
        n = int(DUR*FPS)+1; q = np.array([[T1, T2, 0, 0.]]); H = [q[0].copy()]
        for _ in range(n*3): pasos(q, SUB//3, DT); H.append(q[0].copy())
        s.H = np.array(H); s.M = None
    def prepara(s, i):
        n = i-s.k
        if n > 0: s.prev = None; pasos(s.S, n*SUB, DT); s.k = i
    def imagen(s, i):
        t = i/FPS; s.prepara(i); B = lienzo(); fin = suave(t, 17.0, 19.6); vive = 1-suave(t, 16.4, 17.8)
        l = mezcla(246, 238, suave(t, 6, 14)); cx = 540.; cy = mezcla(868, 890, suave(t, 4, 9))
        pt = lambda S: (cx+l*np.sin(S[..., 0]), cy+l*np.cos(S[..., 0]), cx+l*(np.sin(S[..., 0])+np.sin(S[..., 1])), cy+l*(np.cos(S[..., 0])+np.cos(S[..., 1])))
        multi = suave(t, 5.0, 6.6)
        if vive > 0:
            # estela
            k = i*3; hi = int(mezcla(260, 150, suave(t, 6, 10))); T = s.H[max(0, k-hi*3//2):k+1]; x1, y1, x2, y2 = pt(T); u = np.linspace(0, 1, len(T)) if len(T) > 1 else np.ones(1)
            apag = 1-suave(t, 10.0, 12.4)
            if len(T) > 2 and apag > 0: linea(B, x2, y2, rampa(0.12+0.80*u), 2.1, (u**1.6*1.25*apag)[:]*vive)
            # abanico: cada péndulo aporta la misma luz, repartida por su recorrido
            if multi > 0:
                a, b, c_, d = pt(s.S); disp = np.std(s.S[:, 1]); ab = suave(np.log10(disp+1e-12), -2.6, -0.2); m = 9000 if disp < 2e-3 else NP; o = s.orden[:m]; q = 1.0/m
                S1 = s.S[o].copy(); S1[:, 0] -= S1[:, 2]*VEL/FPS*.6; S1[:, 1] -= S1[:, 3]*VEL/FPS*.6; _, _, e, f = pt(S1); C = s.C[o]
                bl = multi*vive
                segmentos(B, np.full(m, cx), np.full(m, cy), a[o], b[o], C*(bl*q*mezcla(1.5, 30, ab)), 0.9); segmentos(B, a[o], b[o], c_[o], d[o], C*(bl*q*mezcla(1.5, 34, ab)), 0.9)
                segmentos(B, e, f, c_[o], d[o], C*(bl*q*mezcla(900, 7200, ab)), mezcla(3.0, 1.2, ab), energia=True)
            solo = vive*(1-suave(np.log10(np.std(s.S[:, 1])+1e-12), -2.8, -1.2))
            if solo > 0.002:
                a, b, c_, d = pt(s.H[k]); X = np.array([cx, a, c_]); Y = np.array([cy, b, d]); linea(B, X, Y, hx("C9D3E6"), 2.4, 0.62*solo); brillos(B, X[1:], Y[1:], np.array([30., 40.]), np.stack([AZUL, ORO])*0.28*solo)
                bolas(B, X[:1], Y[:1], 7, hx("8792A6"), 1., solo); bolas(B, X[1:2], Y[1:2], 17, hx("9CC8F2"), 1.35, solo); bolas(B, X[2:], Y[2:], 21, hx("F6CF7A"), 1.4, solo)
        # las puntas de los péndulos vuelan hasta ocupar cada una su píxel del mapa
        cam = np.exp(mezcla(0, np.log(2.9), suave(t, 20.4, 30.6))); fx = mezcla(0.5, 0.742, suave(t, 20.0, 27.0)); fy = mezcla(0.5, 0.560, suave(t, 20.0, 27.0)); lado = 1080*cam; Y0 = 960
        vuelo = suave(t, 16.4, 19.9)
        if 0 < vuelo < 1:
            nx = 130; ix = np.arange(NP) % nx; iy = np.arange(NP)//nx; gx = (ix+0.5)*1080/nx; gy = (iy+0.5)*1920/(NP/nx); o = np.empty(NP, int); a, b, c_, d = pt(s.S)
            o[np.lexsort((np.arctan2(d-cy, c_-cx),))] = np.lexsort((np.arctan2(gy-Y0, gx-540),))                       # reparto por ángulo: nadie se cruza de lado a lado
            re = np.hypot(gx[o]-540, gy[o]-Y0)/1100; r_ = lambda T: suave(np.clip((T-16.4-0.9*re)/2.4, 0, 1), 0, 1); q = r_(t); q0 = r_(t-0.6/FPS); S1 = s.S; e_ = c_-l*(np.cos(S1[:, 0])*S1[:, 2]+np.cos(S1[:, 1])*S1[:, 3])*VEL/FPS*.6; f_ = d+l*(np.sin(S1[:, 0])*S1[:, 2]+np.sin(S1[:, 1])*S1[:, 3])*VEL/FPS*.6
            X, Y, X0, Y0_ = mezcla(c_, gx[o], q), mezcla(d, gy[o], q), mezcla(e_, gx[o], q0), mezcla(f_, gy[o], q0); u = (gx[o]/1080) % 1; w = ((gy[o]-Y0)/1080+0.5) % 1
            Cm = mapa(w*2*np.pi-np.pi, u*2*np.pi-np.pi); Cc = s.C*(1-q)[:, None]*0.24+Cm*q[:, None]*0.62
            segmentos(B, X0, Y0_, X, Y, (Cc*(4.6*suave(t, 16.4, 17.4)*(1-suave(t, 18.9, 19.9)))).astype(np.float32), mezcla(1.2, 2.6, vuelo), energia=True)
        if t > 18.0:
            if s.M is None:
                g = (np.arange(GR)+0.5)/GR*2*np.pi-np.pi; b_, a_ = np.meshgrid(g, g); s.M = np.stack([a_.ravel(), b_.ravel(), 0*a_.ravel(), 0*a_.ravel()], 1)[:GR*GR//2]; s.km = 0       # por simetría basta la mitad: (-θ1, -θ2) hace lo opuesto
            km = max(0, i-round(TM0*FPS)); r = lambda k: mezcla(0, 1, suave(k/FPS, 0, 2.5))*1.75/FPS                    # arranca con suavidad
            while s.km < km: pasos(s.M, 1, r(s.km)); s.km += 1
            col = mapa(np.concatenate([s.M[:, 0], -s.M[::-1, 0]]), np.concatenate([s.M[:, 1], -s.M[::-1, 1]])).reshape(GR, GR, 3); z = lado/GR*ESC; Mt = np.float32([[z, 0, W/2-fx*GR*z], [0, z, Y0*ESC-fy*GR*z]])
            if z < 1: col = cv2.GaussianBlur(col, (0, 0), 0.45/z, borderType=cv2.BORDER_REFLECT)
            im = cv2.warpAffine(col.astype(np.float32), Mt, (W, H), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP); B += im*(1.25*suave(t, 18.1, 20.0))
        I = revela(B, 1.0*(1-suave(t, 29.4, 30.05)), mezcla(0.62, 0.16, fin), 0.5, 1.08)
        return I
    def textos(s, I, i):
        t = i/FPS; penumbra(I, 330, 260, ventana(t, 18.0, 22.6, 1.2, 1.0), 0.66); penumbra(I, 330, 260, ventana(t, 24.4, 32, 1.4, .8), 0.70); penumbra(I, 1520, 150, ventana(t, 19.0, 23.4, 1.2, 1.0), 0.66)
        escribe(I, t, (("a", 325, 0.0, 3.7), ("b", 325, 4.5, 7.2), ("c", 325, 7.5, 10.0), ("d", 325, 10.3, 12.7), ("e", 325, 13.2, 16.5), ("f", 325, 18.2, 22.6), ("h", 325, 24.6, 29.5), ("f1", 1510, 0.6, 3.6), ("f2", 1510, 3.9, 7.4), ("f3", 1510, 7.7, 10.3), ("f4", 1510, 10.6, 13.8), ("f5", 1510, 14.1, 16.6), ("f6", 1520, 19.0, 23.4)))
if __name__ == "__main__": principal("4-pendulo-doble", DUR, Video)
