"""7 · Cómo se rompe el orden (tema 6: toros invariantes, teorema KAM).
Aplicación estándar (rotor pateado): p' = p + K sen(theta), theta' = theta + p'. Cada órbita se clasifica con el
promedio ponderado de Birkhoff de su frecuencia: las regulares se pintan como curvas y las caóticas como niebla."""
from motor import *
from scipy.optimize import brentq
DUR = 30.; DP = 2*np.pi; NI = 4096; GAM = (np.sqrt(5)-1)/2; KC = 0.971635406
_x = (np.arange(NI//2)+0.5)/(NI//2); PESO = np.exp(-1/(_x*(1-_x))); PESO /= PESO.sum()
PW = np.array([hx(c) for c in ("4C9BFF", "38C8F0", "4FE3C1", "8E7BFF", "D46BF0", "FF6FA8", "FF8E62", "FFC45A", "FFE9B0", "7FE0D0", "3FB6F2")])      # color según |ω| mód. 1, de 0 a 1/2
LUT = rampa(np.linspace(0, 1, 1025), PW)
@njit(fastmath=True, cache=True)
def orbitas(B, F, Q, P, WT, TI, tint, K, W, cq, cp, esc, ca, sa, cx, cy, luz, niebla, LUT, n0):
    """acumula en B las órbitas regulares y en F las caóticas; ventana centrada en (cq, cp) con esc px por unidad"""
    h, w = B.shape[:2]; tp = 2*np.pi; n = 2*len(W); m = len(W); xs = np.empty(n); ps = np.empty(n)
    hx_ = 0.5*(w*abs(ca)+h*abs(sa))/esc+0.02; hy_ = 0.5*(w*abs(sa)+h*abs(ca))/esc+0.02; dy0 = abs(cy-h/2)/esc; hx_ += dy0; hy_ += dy0
    for i in range(len(Q)):
        if WT[i] < 0.004: continue
        q = Q[i]; p = P[i]; w1 = 0.0; w2 = 0.0
        for k in range(n):
            xs[k] = q; ps[k] = p; p += K*np.sin(q); q += p; q -= tp*np.floor(q/tp)
            if k < m: w1 += W[k]*p
            else: w2 += W[k-m]*p
        d = -np.log10(abs(w1-w2)+1e-16); reg = min(max((d-3.6)/2.2, 0.0), 1.0); om = 0.5*(w1+w2)/tp; om -= np.floor(om); om = min(om, 1-om); c = LUT[int(om*2*1024)]*(1-tint)+TI[i]*tint; lz = luz*WT[i]*reg; nb = niebla*WT[i]*(1-reg)
        for k in range(n0, n):
            u = xs[k]-cq; u -= tp*np.round(u/tp); v = ps[k]-cp; v -= tp*np.round(v/tp)
            for a in (-1, 0, 1):
                U = u+a*tp
                if abs(U) > hx_: continue
                for b in (-1, 0, 1):
                    V = v+b*tp
                    if abs(V) > hy_: continue
                    x = cx+esc*(U*ca-V*sa)-0.5; y = cy-esc*(U*sa+V*ca)-0.5
                    if not (0 <= x < w-1 and 0 <= y < h-1): continue
                    j = int(x); l = int(y); s = x-j; t = y-l
                    for (jj, ii, g) in ((l, j, (1-s)*(1-t)), (l, j+1, s*(1-t)), (l+1, j, (1-s)*t), (l+1, j+1, s*t)):
                        if reg > 0:
                            e = g*lz; B[jj, ii, 0] += e*c[0]; B[jj, ii, 1] += e*c[1]; B[jj, ii, 2] += e*c[2]
                        F[jj, ii] += g*nb

@njit(fastmath=True, cache=True)
def hilo(q, p, K, n, S, P):
    for k in range(n):
        S[k] = q; P[k] = p; p += K*np.sin(q); q += p; q -= 2*np.pi*np.floor(q/(2*np.pi))
@njit(fastmath=True, cache=True)
def itera(S, P, K, n):
    for i in range(len(S)):
        q = S[i]; p = P[i]
        for k in range(n): p += K*np.sin(q); q += p; q -= 2*np.pi*np.floor(q/(2*np.pi))
        S[i] = q; P[i] = p
@njit(fastmath=True, cache=True)
def frecuencia(p, K, W):
    q = 0.0; w = 0.0
    for k in range(len(W)): w += W[k]*p; p += K*np.sin(q); q += p
    return w
T1 = np.array([0.0, np.pi]); KF = 1.15
def isla(z, n, K):
    """órbita periódica elíptica de período n por Newton (con paso acotado)"""
    z = np.array(z, float)
    for _ in range(80):
        q, p = z; M = np.eye(2)
        for _ in range(n): J = np.array([[1+K*np.cos(q), 1], [K*np.cos(q), 1]]); M = J@M; p += K*np.sin(q); q += p
        f = np.array([q, p])-z; f -= np.round(f/DP)*DP; d = np.linalg.solve(M-np.eye(2), -f); z = z+d*min(1, 0.01/np.linalg.norm(d))
        if np.linalg.norm(d) < 1e-14: break
    assert abs(np.trace(M)) < 2, np.trace(M); return z
TK = np.array([0, 1.2, 4.0, 7.5, 10.5, 12.6, 14.0, 16.8, 40]); VK = np.array([0, 0.015, 0.33, 0.70, 0.90, 0.968, 0.985, KF, KF])
from scipy.interpolate import PchipInterpolator
_K = PchipInterpolator(TK, VK)
IE = int(np.argmax(_K(np.arange(1800)/FPS) >= 0.966)); NE = 240000
TXT = {"a": frase(r"in the beginning, order"), "b": frase(r"push it.\\it bends."), "c": frase(r"push harder.\\it holds."), "d": frase(r"until the last one\\breaks", 104), "e": frase(r"an ocean of chaos"), "f": frase(r"and inside it, islands"), "g": frase(r"and around every island,\\more islands", 96),
       "f1": formula(r"\begin{aligned}p_{n+1}&=p_n+K\sin\theta_n\\ \theta_{n+1}&=\theta_n+p_{n+1}\end{aligned}", 62), "f2": formula(r"\frac{\omega}{2\pi}=\frac{\sqrt5-1}{2}", 66), "ik": formula(r"\pie{}K=", 70), "f3": formula(r"\left\lvert\frac{\omega}{2\pi}-\frac{p}{q}\right\rvert>\frac{\gamma}{q^{\,\tau}}", 66), "f4": formula(r"K>K_c=0.971635\ldots", 66), "f5": formula(r"\det\frac{\partial(\theta_{n+1},p_{n+1})}{\partial(\theta_n,p_n)}=1", 64)} | cifras(70)
class Video:
    def __init__(s):
        tipos(TXT); fi = os.path.join(BUILD, "v7-toro.npy")
        if SOLO_TEXTO: return
        s.T2 = isla((-0.45376, 3.59431), 12, KF)
        if not os.path.exists(fi):                          # condición inicial (theta = 0) del toro de frecuencia áurea para cada K < Kc
            x = (np.arange(40000)+0.5)/40000; W_ = np.exp(-1/(x*(1-x))); W_ /= W_.sum(); ks = np.linspace(0, KC-2e-4, 160); ps = []; p = GAM*DP
            for K in ks: p = brentq(lambda a: frecuencia(a, K, W_)-GAM*DP, p-0.05, p+0.05, xtol=1e-13); ps.append(p)
            np.save(fi, np.array([ks, ps]))
        s.toro = np.load(fi)
    def camara(s, t):
        z = np.exp(np.log(23.0)*suave(t, 14.5, 31.5)**0.9 if t > 14.5 else 0.0); u = suave(t, 14.5, 20.5); T2 = s.T2 if hasattr(s, "T2") else T1
        c0 = np.array([np.pi, np.pi])                                          # el punto de mira se acerca a la vez que crece la escala
        cen = mezcla(c0, np.array([DP, np.pi]), u); v = suave(t, 21.0, 28.5); cen = mezcla(cen, T2+np.array([DP, 0]), v); return cen, 171.9*z, -0.55*suave(t, 15, 31)
    def prepara(s, i):
        """desde poco antes de Kc el toro áureo es un conjunto de NE puntos que sigue la dinámica: al romperse, se difunde sin saltos"""
        if i < IE or i > 18.1*FPS: return
        if getattr(s, "ke", -1) < 0: K = float(_K(IE/FPS)); s.Se, s.Pe = np.empty(NE), np.empty(NE); hilo(0., float(np.interp(K, *s.toro)), K, NE, s.Se, s.Pe); s.ke = IE
        while s.ke < i: s.ke += 1; itera(s.Se, s.Pe, float(_K(s.ke/FPS)), 120)
    def imagen(s, i):
        s.prepara(i); t = i/FPS; K = float(_K(t)); cen, esc, gi = s.camara(t); e = esc*ESC; B = lienzo(); F = np.zeros((H, W), np.float32); D = np.hypot(540, 960)/esc*1.02
        # semillas: rectas fijas en el espacio de fases, con más detalle cuanto más cerca (cada nivel nace despacio)
        Q, P, WT = [], [], []
        def recta(o, d, L, w0, fino=mezcla(5.0, 6.8, suave(np.log2(esc/171.9), 1, 3))):
            """semillas o + d·x, x en múltiplos de la red diádica dentro de la ventana"""
            if w0 <= 0.004: return
            x0 = float(np.dot(cen-o, d)); rad = min(D*1.35, L); j = int(np.ceil(np.log2(DP/96*esc/fino)))+1; dx = DP/96/2.0**max(j, 0); k = np.arange(np.ceil((x0-rad)/dx), np.floor((x0+rad)/dx)+1) if rad < L else np.arange(-round(L/dx), round(L/dx)); x = k*dx
            kk = k.astype(np.int64); n2 = np.zeros(len(kk), int)
            for a in range(1, max(j, 0)+1): n2 += (kk % 2**a == 0)
            sep = dx*esc*2.0**np.minimum(n2, max(j, 0)); peso = np.clip((np.log2(sep)-np.log2(fino*0.62))/1.6, 0, 1)**1.5*w0
            if rad < L: peso = peso*np.clip((rad-np.abs(x-x0))/(0.25*rad), 0, 1)
            pt = o+np.outer(x, d); Q.append(pt[:, 0]); P.append(pt[:, 1]); WT.append(peso)
        z = esc/171.9; lej = 1-suave(np.log2(z), 1.2, 2.6); cer = suave(np.log2(z), 1.0, 2.4)
        recta(np.array([np.pi, 0.]), np.array([0., 1]), np.pi, lej); recta(np.array([0., np.pi]), np.array([0., 1]), np.pi, 0.8*lej); recta(np.array([np.pi, 0.]), np.array([1., 0]), np.pi, 0.55*lej*suave(K, 0.05, 0.3)); recta(np.array([np.pi, 0.]), np.array([.7071, .7071]), 2.2, 0.45*lej*suave(K, 0.2, 0.5))
        o1 = np.array([DP, np.pi]); recta(o1, np.array([0., 1]), 9, cer); recta(o1, np.array([1., 0]), 9, 0.8*cer)
        if cer > 0: o2 = s.T2+np.array([DP, 0]); recta(o2, np.array([0., 1]), 9, cer); recta(o2, np.array([1., 0]), 9, 0.8*cer); recta(o2, np.array([.7071, .7071]), 9, 0.6*cer)
        Q = np.concatenate(Q) % DP; P = np.concatenate(P) % DP; WT = np.concatenate(WT); ok = WT > 0.004; Q, P, WT = Q[ok], P[ok], WT[ok]
        n = 2*int(1500*mezcla(1, 3.2, suave(np.log2(z), 1.0, 4.2))); x = (np.arange(n//2)+0.5)/(n//2); W_ = np.exp(-1/(x*(1-x))); W_ /= W_.sum()
        # tinte cercano: anillos según la distancia a la isla
        dq = np.abs((Q-s.T2[0]+np.pi) % DP-np.pi); dp = np.abs((P-s.T2[1]+np.pi) % DP-np.pi); r = np.sqrt(dq**2+dp**2)+1e-9; TI = rampa(np.clip(0.92-0.62*(np.log10(r)+2.6)/1.9, 0.02, 0.97)).astype(np.float64)
        q_ = n/3000.; orbitas(B, F, Q, P, WT, TI, 0.75*suave(np.log2(z), 2.2, 4.0), K, W_, cen[0], cen[1], e, np.cos(gi), np.sin(gi), W/2, 0.5*H, 0.30/q_*mezcla(1, 2.6, suave(np.log2(z), 1, 4))*ESC, 0.060/q_*z**1.15*ESC, LUT, 0)
        F = cv2.GaussianBlur(F, (0, 0), 2.6*ESC); B += F[..., None]*hx("3C3FA8")
        # el toro áureo (y su simétrico); al pasar de Kc su órbita se escapa y se diluye
        au = suave(t, 6.8, 8.6)*(1-suave(t, 15.6, 18.0))
        if au > 0:
            m = 60000 if i < IE else NE; dif = suave(t, 14.3, 16.3)
            if i < IE: S, R_ = np.empty(m), np.empty(m); hilo(0., float(np.interp(K, *s.toro)), K, m, S, R_)
            else: S, R_ = s.Se, s.Pe
            G = np.zeros((H, W, 3), np.float32)
            for q, p in ((S, R_), (-S, -R_)):
                q = (q-cen[0]+np.pi) % DP-np.pi+cen[0]; p = p % DP
                for b in (-DP, 0, DP):
                    u, v = q-cen[0], p+b-cen[1]; ok = np.abs(v) < D; x = W/2+e*(u*np.cos(gi)-v*np.sin(gi)); y = H/2-e*(u*np.sin(gi)+v*np.cos(gi)); polvo(G, x[ok]/ESC, y[ok]/ESC, np.tile((ORO*au*0.32*6e4/m*ESC).astype(np.float32), (int(ok.sum()), 1)))
            B += cv2.GaussianBlur(G, (0, 0), 1.1*ESC)*(1-dif)+cv2.GaussianBlur(G, (0, 0), 3.4*ESC)*dif+cv2.GaussianBlur(G, (0, 0), 7*ESC)*0.5
        return revela(B, 1.0*suave(t, -0.7, 0.8)*(1-suave(t, 29.4, 30.05)), 0.42, 0.55, 1.12)
    def textos(s, I, i):
        t = i/FPS; K = float(_K(t)); penumbra(I, 330, 250, suave(t, -1.5, .5)*0.98, 0.70); penumbra(I, 1520, 190, suave(t, 0, 1.4)*(1-suave(t, 28.6, 29.6)), 0.76)
        escribe(I, t, (("a", 325, 0.0, 3.3), ("b", 325, 3.8, 6.8), ("c", 325, 7.4, 11.2), ("d", 325, 12.2, 15.4), ("e", 325, 16.2, 19.0), ("f", 325, 19.6, 22.8), ("g", 325, 23.6, 29.5), ("f1", 1520, 0.6, 3.9), ("f2", 1450, 7.6, 11.3, DORADO), ("f4", 1520, 14.6, 18.6), ("f5", 1520, 19.4, 24.4)))
        va = ventana(t, 4.4, 14.2, 1.0, 0.8); y = mezcla(1520, 1590, suave(t, 6.4, 7.8)-suave(t, 11.0, 12.4)); enfoca(I, "ik", va, y, 432); numero(I, f"{K:.4f}", va, y, 613, paso=37)
if __name__ == "__main__": principal("7-kam", DUR, Video, tramos=12)
