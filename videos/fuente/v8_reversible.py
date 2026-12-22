"""8 · El caos que recuerda (tema 6: flujo hamiltoniano, Liouville, reversibilidad).
Millones de granos escriben una frase y los arrastra un flujo hamiltoniano H(q,p,t) = T(p,t) + V(q,t) en un toro,
cuyos remolinos se desplazan sin parar: mezcla caótica que conserva el área. Después el tiempo corre hacia atrás, integrando de verdad
las mismas ecuaciones desde el estado mezclado, y cada grano vuelve a su sitio (integrador simpléctico y reversible)."""
import os, sys
os.environ["NUMBA_NUM_THREADS"] = "4" if sys.argv[1:2] in (["estados"], ["hoja"], ["tira"]) else "1"
from motor import *
import numba; from numba import prange
from PIL import Image, ImageDraw, ImageFont
DUR = 30.; N = int(float(os.environ.get("N", 2.6e6))); NF = int(0.27*N); TMAX = float(os.environ.get('TM', 22)); TV = 14.6; NT = int(DUR*FPS)
X0, X1, Y0, Y1 = -90., 1170., -110., 2030.                  # caja del flujo, algo mayor que la pantalla
A1, A2, B1, B2 = 0.200, 0.075, 0.150, 0.070
@njit(fastmath=True, cache=True, parallel=True)
def paso(Z, t0, t1):
    """leapfrog de H = T(p,t) + V(q,t) en el toro unidad, con las fases en el instante medio: simpléctico y simétrico en el tiempo"""
    tp = 2*np.pi; h = t1-t0; t = 0.5*(t0+t1); f1 = 0.9*np.sin(0.71*t)+0.35*t; f2 = 1.1*np.sin(0.53*t+1.0)-0.93-0.22*t; f3 = 1.3+0.61*t; f4 = 0.4-0.83*t
    for i in prange(Z.shape[0]):
        q = Z[i, 0]; p = Z[i, 1]
        q += h/2*(A1*np.sin(tp*(p-0.5)+f1)+A2*np.sin(2*tp*p+f3)); p += h*(B1*np.sin(tp*(q-0.5)+f2)+B2*np.sin(2*tp*q+f4)); q += h/2*(A1*np.sin(tp*(p-0.5)+f1)+A2*np.sin(2*tp*p+f3))
        Z[i, 0] = q; Z[i, 1] = p
def tau(i):
    """tiempo del flujo en cada fotograma: arranca y se detiene con suavidad y vuelve sobre sus pasos"""
    t = i/FPS; u = np.clip((t-1.7)/(TV-1.7), 0, 1) if t <= TV else np.clip((2*TV-1.7-t)/(TV-1.7), 0, 1); r = 0.34                        # trapecio de velocidad con rampas de seno
    F = lambda u: (u-r/np.pi*np.sin(np.pi*u/r))/2 if u < r else (r/2+(u-r) if u < 1-r else r/2+(1-2*r)+((u-1+r)+r/np.pi*np.sin(np.pi*(u-1+r)/r))/2)
    return TMAX*F(u)/(1-r)
TXT = {"b": frase(r"time takes it all apart"), "c": frase(r"until nothing\\makes sense"), "d": frase(r"but nothing was lost", 106), "e": frase(r"every grain remembers\\its way back"),
       "f1": formula(r"\dot q=\pd{H}{p},\qquad\dot p=-\pd{H}{q}", 66), "f2": formula(r"\dv{\rho}{t}=\pd{\rho}{t}+\{\rho,H\}=0", 66), "f3": formula(r"t\;\longrightarrow\;-t", 76), "f4": formula(r"\varphi_{\,t\to0}\circ\varphi_{\,0\to t}=\mathrm{id}", 72), "f5": formula(r"\max\,\lVert z(2T)-z(0)\rVert<10^{-6}", 66)}
class Video:
    def __init__(s):
        tipos(TXT)
        if SOLO_TEXTO: return
        r = np.random.default_rng(8); f = "/usr/share/texlive/texmf-dist/fonts/truetype/catharsis/cormorantgaramond/CormorantGaramond-SemiBoldItalic.ttf"
        im = Image.new("L", (1080, 1920)); d = ImageDraw.Draw(im); fo = ImageFont.truetype(f, 262)
        for w, y in (("remember", 800), ("me", 1010)): d.text((540, y), w, font=fo, fill=255, anchor="mm")
        m = np.asarray(im).astype(float).ravel(); m = m/m.sum(); n = N-NF; k = np.searchsorted(np.cumsum(m), (np.arange(n)+r.random(n))/n); k = np.minimum(k, len(m)-1); x = k % 1080+r.random(n); y = k//1080+r.random(n)
        x = np.concatenate([x, X0+(X1-X0)*r.random(NF)]); y = np.concatenate([y, Y0+(Y1-Y0)*r.random(NF)]); s.Z = np.stack([(x-X0)/(X1-X0), (y-Y0)/(Y1-Y0)], 1); s.Zi = s.Z.copy()
        c = rampa(np.clip((x-110)/860*0.86+0.08+(y-900)/2600, 0, 1)); c[:n] = c[:n]*0.75+0.25*hx("FFF3DC"); c[n:] = hx("4C68D0")*0.34; s.C = (c*r.lognormal(-0.2, 0.6, N)[:, None]).astype(np.float32); s.i = 0
    def prepara(s, i):
        """lleva la simulación al fotograma i; los estados de arranque de cada tramo se guardan en disco"""
        f = os.path.join(BUILD, f"v8-{N}-{i}.npy")
        if i-s.i > 60 and os.path.exists(f): s.Z = np.load(f); s.i = i
        while s.i < i: a, b = tau(s.i), tau(s.i+1); b != a and paso(s.Z, a, b); s.i += 1
    def imagen(s, i):
        t = i/FPS; s.prepara(i); B = lienzo(); x = X0+(s.Z[:, 0] % 1)*(X1-X0); y = Y0+(s.Z[:, 1] % 1)*(Y1-Y0); z = 1+0.05*suave(t, 0, 14.6)-0.05*suave(t, 14.6, 29.2)
        polvo(B, 540+(x-540)*z, 960+(y-960)*z, s.C*np.float32(0.115*2.6e6/N*ESC**2*mezcla(1, 3.4, suave(tau(i), 0.8, 9))))
        if ESC >= 1: B = cv2.GaussianBlur(B, (0, 0), 0.75)
        return revela(B, 1.0*suave(t, -0.7, 0.9)*(1-suave(t, 29.4, 30.05)), 0.62, 0.55, 1.10)
    def textos(s, I, i):
        t = i/FPS; penumbra(I, 330, 230, ventana(t, 4.2, 13.0, 1.6, 1.2)*0.7+ventana(t, 13.6, 24.6, 1.4, 1.4)*0.7, 0.8); penumbra(I, 1520, 190, ventana(t, 3.0, 24.2, 1.8, 1.4), 0.66)
        escribe(I, t, (("b", 325, 3.8, 7.2), ("c", 325, 8.6, 12.4), ("d", 325, 14.0, 17.8), ("e", 325, 19.2, 24.2), ("f1", 1520, 2.6, 7.0), ("f2", 1520, 7.8, 13.0), ("f3", 1520, 14.0, 17.6), ("f4", 1520, 18.4, 23.6), ("f5", 1520, 26.4, 29.5)))
if __name__ == "__main__":
    if sys.argv[1:] == ["estados"]:                          # recorre toda la simulación una vez, guarda los arranques y mide el error de vuelta
        o = Video()
        for i in (NT//4, NT//2, 3*NT//4, NT-1): o.prepara(i); np.save(os.path.join(BUILD, f"v8-{N}-{i}.npy"), o.Z); print(i, round(tau(i), 4), flush=True)
        e = np.hypot(*((o.Z-o.Zi)*np.array([X1-X0, Y1-Y0])).T); u = np.abs(o.Z-o.Zi).max(); print(f"error de vuelta: mediana {np.median(e):.1e} px, máximo {e.max():.1e} px = {u:.1e} de la caja"); assert u < 1e-6
    else: principal("8-reversible", DUR, Video)
