"""Motor de los vídeos verticales de Mecánica I (1080x1920, 60 fps, sin sonido).

La imagen es un acumulador de luz en coma flotante: trazos y puntos suman luz, después se añade
el resplandor, se revela (1-exp) y se componen encima los rótulos, escritos en LaTeX.
El desenfoque de movimiento es real: cada partícula deja su luz a lo largo de lo que recorre en el fotograma.

uso de cada vídeo:  python3 vN.py               vídeo completo (4 procesos)
                    python3 vN.py hoja t1 t2 …  hoja de fotogramas en esos segundos
                    python3 vN.py tira a b n    n fotogramas entre a y b
"""
from concurrent.futures import ThreadPoolExecutor
import os, sys, subprocess, hashlib, time
os.environ.setdefault("NUMBA_NUM_THREADS", "1"); os.environ.setdefault("OMP_NUM_THREADS", "1")
import numpy as np, cv2
from numba import njit
cv2.setNumThreads(1)
ESC = float(os.environ.get("ESC", "1")); W, H, FPS = int(1080*ESC), int(1920*ESC), 60
AQUI = os.path.dirname(os.path.abspath(__file__)); BUILD = os.path.join(AQUI, "build"); os.makedirs(BUILD, exist_ok=True)

# ------------------------------------------------------------------ color
def hx(s): return np.array([int(s[i:i+2], 16)/255 for i in (0, 2, 4)])**2.2
AZUL, LAV, ORO, CIELO, VERDE, ROJO, BLANCO = (hx(c) for c in ("4F9FF0", "8C93F0", "F2BE55", "B7D4F5", "4FD0B0", "F0604A", "FFFFFF"))
RAMPA = np.array([hx(c) for c in ("4338CA", "3B82F6", "22C7D6", "5BE08A", "F5D04C", "FB8B3C", "F0445E")])
def rampa(u, P=RAMPA):
    u = np.clip(np.asarray(u, float), 0, 1)*(len(P)-1); i = np.minimum(u.astype(int), len(P)-2); f = (u-i)[..., None]
    return ((1-f)*P[i]+f*P[i+1]).astype(np.float32)
RUEDA = np.array([hx(c) for c in ("3B6CF6", "22C7D6", "5BE08A", "F5D04C", "FB8B3C", "F0445E", "B04CE8", "3B6CF6")])

# ------------------------------------------------------------------ tiempo
def suave(t, a, b):
    """0 antes de a, 1 después de b, con velocidad y aceleración nulas en los extremos."""
    s = np.clip((t-a)/(b-a), 0, 1); return s*s*s*(s*(6*s-15)+10)
def ventana(t, a, b, e=0.7, s=0.7): return suave(t, a, a+e)*(1-suave(t, b-s, b))
def mezcla(a, b, s): return a+(b-a)*s

# ------------------------------------------------------------------ dibujo
@njit(fastmath=True, cache=True)
def _seg(B, x0, y0, x1, y1, s, r0, g0, b0, r1, g1, b1):
    """segmento con sección gaussiana de anchura s y luminancia de pico dada; cobertura exacta a lo largo"""
    h, w = B.shape[:2]; dx = x1-x0; dy = y1-y0; m = 3.0*s+1
    if max(x0, x1) < -m or min(x0, x1) > w+m or max(y0, y1) < -m or min(y0, y1) > h+m: return
    hor = abs(dx) >= abs(dy)
    if not hor: x0, y0, x1, y1, dx, dy = y0, x0, y1, x1, dy, dx
    if dx < 0: x0, y0, x1, y1, dx, dy = x1, y1, x0, y0, -dx, -dy; r0, g0, b0, r1, g1, b1 = r1, g1, b1, r0, g0, b0
    if dx < 1e-9: return
    p = dy/dx; c = 1/np.sqrt(1+p*p); L = w if hor else h; M = h if hor else w; k = -0.5*c*c/(s*s); R = m/c
    a = max(x0, 0.0); b = min(x1, float(L))
    if b <= a: return
    for i in range(int(a), min(int(b)+1, L)):
        u = max(a, float(i)); v = min(b, i+1.0); cob = v-u
        if cob <= 0: continue
        xm = 0.5*(u+v); f = (xm-x0)/dx; ym = y0+p*(xm-x0)-0.5
        r = (r0+(r1-r0)*f)*cob; g = (g0+(g1-g0)*f)*cob; bb = (b0+(b1-b0)*f)*cob
        for j in range(max(0, int(ym-R)), min(M, int(ym+R)+2)):
            d = j-ym; q = np.exp(k*d*d)
            if q < 0.006: continue
            if hor: B[j, i, 0] += q*r; B[j, i, 1] += q*g; B[j, i, 2] += q*bb
            else: B[i, j, 0] += q*r; B[i, j, 1] += q*g; B[i, j, 2] += q*bb
@njit(fastmath=True, cache=True)
def _segj(B, x0, y0, x1, y1, s, r0, g0, b0, r1, g1, b1):
    """como _seg, pero con la cobertura medida a lo largo del propio trazo: las uniones de una polilínea no dejan muescas"""
    h, w = B.shape[:2]; dx = x1-x0; dy = y1-y0; L = np.sqrt(dx*dx+dy*dy); m = 3.0*s+1
    if L < 1e-6 or max(x0, x1) < -m or min(x0, x1) > w+m or max(y0, y1) < -m or min(y0, y1) > h+m: return
    ux = dx/L; uy = dy/L; k = -0.5/(s*s); hor = abs(ux) >= abs(uy); n = w if hor else h; M = h if hor else w
    a0 = x0 if hor else y0; a1 = x1 if hor else y1; c0 = y0 if hor else x0; q0 = ux if hor else uy; q1 = uy if hor else ux; R = m/abs(q0)
    for i in range(max(0, int(min(a0, a1)-m)), min(n, int(max(a0, a1)+m)+1)):
        p = i+0.5-a0; ce = c0+q1/q0*p
        for j in range(max(0, int(ce-R)), min(M, int(ce+R)+1)):
            v = j+0.5-c0; t = p*q0+v*q1; cob = min(t+0.5, L)-max(t-0.5, 0.0)
            if cob <= 0: continue
            d = p*q1-v*q0; q = np.exp(k*d*d)*cob
            if q < 0.004: continue
            f = min(max(t/L, 0.0), 1.0); y, x = (j, i) if hor else (i, j)
            B[y, x, 0] += q*(r0+(r1-r0)*f); B[y, x, 1] += q*(g0+(g1-g0)*f); B[y, x, 2] += q*(b0+(b1-b0)*f)
@njit(fastmath=True, cache=True)
def _poli(B, X, Y, C, s):
    for i in range(len(X)-1):
        if X[i] > -9e4 and X[i+1] > -9e4:
            _segj(B, X[i], Y[i], X[i+1], Y[i+1], s, C[i, 0], C[i, 1], C[i, 2], C[i+1, 0], C[i+1, 1], C[i+1, 2])
def linea(B, X, Y, C, s=1.3, luz=1.0):
    """polilínea; C: color (3) o uno por vértice; luz: escalar o por vértice. Coordenadas en píxeles de 1080x1920."""
    X = np.nan_to_num(np.asarray(X, float), nan=-1e7, posinf=-1e7, neginf=-1e7); Y = np.nan_to_num(np.asarray(Y, float), nan=-1e7, posinf=-1e7, neginf=-1e7)
    n = len(X); C = np.broadcast_to(np.asarray(C, np.float32), (n, 3)); L = np.broadcast_to(np.asarray(luz, np.float32), (n,))
    _poli(B, np.asarray(X, np.float64)*ESC, np.asarray(Y, np.float64)*ESC, (C*L[:, None]).astype(np.float32), max(s*ESC, 0.55))
@njit(fastmath=True, cache=True)
def _segs(B, X0, Y0, X1, Y1, C, s, energia):
    for i in range(len(X0)):
        if X0[i] < -9e4 or X1[i] < -9e4: continue
        x0, y0, x1, y1 = X0[i], Y0[i], X1[i], Y1[i]; q = 1.0; L = np.sqrt((x1-x0)**2+(y1-y0)**2)
        if energia:
            if L < 0.35: x1 = x0+0.35; L = 0.35
            q = s[i]*2.5/(L)                                   # misma luz total que un punto de anchura s
        _seg(B, x0, y0, x1, y1, s[i], C[i, 0]*q, C[i, 1]*q, C[i, 2]*q, C[i, 0]*q, C[i, 1]*q, C[i, 2]*q)
def segmentos(B, X0, Y0, X1, Y1, C, s=1.0, energia=False):
    """n segmentos sueltos. energia=True: partícula en movimiento (la luz se reparte en lo recorrido)."""
    n = len(X0); C = np.broadcast_to(np.asarray(C, np.float32), (n, 3)); s = np.maximum(np.broadcast_to(np.asarray(s, np.float64), (n,))*ESC, 0.5)
    _segs(B, *(np.nan_to_num(np.asarray(v, np.float64), nan=-1e9)*ESC for v in (X0, Y0, X1, Y1)), np.ascontiguousarray(C), np.ascontiguousarray(s), energia)
@njit(fastmath=True, cache=True)
def _polvo(B, X, Y, C, e, n):
    h, w = B.shape[:2]
    for i in range(len(X)):
        x = X[i]-0.5; y = Y[i]-0.5
        if not (0 <= x < w-1 and 0 <= y < h-1): continue
        a = int(x); b = int(y); u = x-a; v = y-b; k = C[i] if n else i; q = e[i]
        r, g, bb = 0.0, 0.0, 0.0
        for (jj, ii, f) in ((b, a, (1-u)*(1-v)), (b, a+1, u*(1-v)), (b+1, a, (1-u)*v), (b+1, a+1, u*v)):
            B[jj, ii, 0] += f*q[0]; B[jj, ii, 1] += f*q[1]; B[jj, ii, 2] += f*q[2]
def polvo(B, X, Y, C):
    """millones de motas de un píxel (reparto bilineal). C: (n,3) con su luz."""
    _polvo(B, X*ESC, Y*ESC, np.zeros(1, np.int64), C, 0)
@njit(fastmath=True, cache=True)
def _discos(B, X, Y, R, C):
    h, w = B.shape[:2]
    for i in range(len(X)):
        r = R[i]; m = 3.2*r+1
        if not (-m < X[i] < w+m and -m < Y[i] < h+m): continue
        k = -0.5/(r*r)
        for y in range(max(0, int(Y[i]-m)), min(h, int(Y[i]+m)+1)):
            for x in range(max(0, int(X[i]-m)), min(w, int(X[i]+m)+1)):
                q = np.exp(k*((x+0.5-X[i])**2+(y+0.5-Y[i])**2)); B[y, x, 0] += q*C[i, 0]; B[y, x, 1] += q*C[i, 1]; B[y, x, 2] += q*C[i, 2]
def brillos(B, X, Y, R, C):
    """manchas gaussianas de radio R (píxeles)"""
    X = np.atleast_1d(np.asarray(X, float)); n = len(X); C = np.ascontiguousarray(np.broadcast_to(np.asarray(C, np.float32), (n, 3)))
    _discos(B, X*ESC, np.atleast_1d(np.asarray(Y, float))*ESC, np.ascontiguousarray(np.maximum(np.broadcast_to(np.asarray(R, float), (n,))*ESC, 0.45)), C)
@njit(fastmath=True, cache=True)
def _bolas(I, X, Y, R, C, luz, op):
    """esferas sombreadas sobre la imagen ya acumulada: tapan lo que hay detrás según su opacidad op"""
    h, w = I.shape[:2]
    for i in range(len(X)):
        r = R[i]
        for y in range(max(0, int(Y[i]-r-1)), min(h, int(Y[i]+r+2))):
            for x in range(max(0, int(X[i]-r-1)), min(w, int(X[i]+r+2))):
                u = (x+0.5-X[i])/r; v = (y+0.5-Y[i])/r; d = np.sqrt(u*u+v*v); a = min(max((1-d)*r+0.5, 0.0), 1.0)*op
                if a <= 0: continue
                z = np.sqrt(max(1-d*d, 0.0)); l = max(0.0, -0.45*u-0.62*v+0.64*z); sp = max(0.0, -0.32*u-0.44*v+0.84*z)**40; br = (1-z)**2.5
                for c in range(3): I[y, x, c] = I[y, x, c]*(1-a)+a*luz*(C[i, c]*(0.05+0.85*l+0.9*br)+0.9*sp)
def bolas(B, X, Y, R, C, luz=1.0, op=1.0):
    X = np.atleast_1d(np.asarray(X, float)); n = len(X); C = np.ascontiguousarray(np.broadcast_to(np.asarray(C, np.float32), (n, 3)))
    _bolas(B, X*ESC, np.atleast_1d(np.asarray(Y, float))*ESC, np.ascontiguousarray(np.broadcast_to(np.asarray(R, float), (n,)))*ESC, C, luz, op)

# ------------------------------------------------------------------ cámara
class Camara:
    """mira a `centro` desde acimut az, elevación el (rad) y distancia d; foco en píxeles de 1080x1920"""
    def __init__(s, az=0., el=0.5, d=6., centro=(0, 0, 0), foco=1500., cx=540., cy=900., giro=0.):
        ca, sa, ce, se = np.cos(az), np.sin(az), np.cos(el), np.sin(el)
        s.f = np.array([-ce*ca, -ce*sa, -se]); s.r = np.array([-sa, ca, 0.]); s.u = np.cross(s.r, s.f)
        if giro: c, q = np.cos(giro), np.sin(giro); s.r, s.u = c*s.r+q*s.u, c*s.u-q*s.r
        s.o = np.asarray(centro, float)-d*s.f; s.foco, s.cx, s.cy = foco, cx, cy
    def __call__(s, P):
        """P (...,3) -> x, y, escala (píxeles por unidad; NaN detrás de la cámara)"""
        Q = np.asarray(P)-s.o; z = Q@s.f; k = np.where(z > 1e-2, s.foco/np.where(z > 1e-2, z, 1), np.nan)
        return s.cx+k*(Q@s.r), s.cy-k*(Q@s.u), k

# ------------------------------------------------------------------ revelado
_r = np.random.default_rng(3); _tr = (_r.random((512, 512))-_r.random((512, 512))).astype(np.float32)*0.62
_tab = (255*np.where(np.linspace(0, 1, 8193) <= 0.0031308, 12.92*np.linspace(0, 1, 8193), 1.055*np.linspace(1e-9, 1, 8193)**(1/2.4)-0.055)).astype(np.float32)
@njit(fastmath=True, cache=True)
def _revela(B, G, k, tab, tr, vin, sat, out):
    h, w = B.shape[:2]
    for y in range(h):
        dy = (y/h-0.47)**2*1.35
        for x in range(w):
            q = k*(1-vin*min(1.0, dy+(x/w-0.5)**2*0.75)); m = tr[y & 511, x & 511]
            r = 1-np.exp(-q*(B[y, x, 0]+G[y, x, 0])); g = 1-np.exp(-q*(B[y, x, 1]+G[y, x, 1])); b = 1-np.exp(-q*(B[y, x, 2]+G[y, x, 2]))
            l = 0.3*r+0.59*g+0.11*b
            for c, v in enumerate((r, g, b)):
                v = min(max(l+(v-l)*sat, 0.0), 1.0); out[y, x, c] = int(min(max(tab[int(v*8192)]+m+0.5, 0.0), 255.0))
def revela(B, exposicion=1.0, resplandor=0.55, vineta=0.75, sat=1.08):
    """resplandor (pirámide de gaussianas) + curva 1-exp + sRGB con tramado"""
    niv = [cv2.resize(B, (W//2, H//2), interpolation=cv2.INTER_AREA)]
    for _ in range(6): niv.append(cv2.pyrDown(niv[-1]))
    pesos = (0.30, 0.22, 0.17, 0.13, 0.10, 0.08); S = niv[6]*pesos[5]*1.0
    for i in range(5, 0, -1):
        S = cv2.resize(S, (niv[i].shape[1], niv[i].shape[0]), interpolation=cv2.INTER_LINEAR); S = cv2.GaussianBlur(S, (5, 5), 0); S += niv[i]*pesos[i-1]
    G = cv2.resize(cv2.GaussianBlur(S, (5, 5), 0), (W, H), interpolation=cv2.INTER_LINEAR)*np.float32(resplandor)
    out = np.empty((H, W, 3), np.uint8); _revela(B, G, np.float32(exposicion), _tab, _tr, np.float32(vineta), np.float32(sat), out); return out

# ------------------------------------------------------------------ rótulos en LaTeX
PRE = r"""\documentclass[border=6pt,multi=page,varwidth=30cm]{standalone}\usepackage{amsmath,amssymb,bm}\usepackage{fontspec}\usepackage{unicode-math}
\setmainfont{InterDisplay}[Path=/usr/share/fonts/opentype/inter/,Extension=.otf,UprightFont=*-Medium,BoldFont=*-Bold,ItalicFont=*-MediumItalic,FontFace={l}{n}{*-Light}]
\setmathfont{latinmodern-math.otf}\setmathrm{Latin Modern Roman}\newcommand{\lig}{\fontseries{l}\selectfont}
\newfontfamily\cormo{CormorantGaramond}[Path=/usr/share/texlive/texmf-dist/fonts/truetype/catharsis/cormorantgaramond/,Extension=.ttf,UprightFont=*-SemiBoldItalic]
\newcommand{\aura}{\cormo\fontsize{10}{9.6}\selectfont\lineskiplimit=-20pt }\newcommand{\pie}{\vrule height .8em depth .24em width 0pt}
\newcommand{\dd}{\mathrm d}\newcommand{\pd}[2]{\dfrac{\partial #1}{\partial #2}}\newcommand{\dv}[2]{\dfrac{\dd #1}{\dd #2}}\newcommand{\vb}{\symbf}\begin{document}\centering"""
_mask = {}
def tipos(textos):
    """compila (una vez) los rótulos {clave: (latex, cuerpo en px)} y devuelve sus máscaras"""
    import pymupdf
    ks = list(textos); cu = "".join(r"\begin{page}\centering "+textos[k][0]+r"\end{page}"+"\n" for k in ks); doc = PRE+"\n"+cu+r"\end{document}"
    hs = hashlib.md5(doc.encode()).hexdigest()[:12]; f = os.path.join(BUILD, f"txt-{hs}")
    if not os.path.exists(f+".pdf"):
        tmp = f"{f}-{os.getpid()}"; open(tmp+".tex", "w").write(doc)
        r = subprocess.run(["lualatex", "-interaction=nonstopmode", "-halt-on-error", f"-output-directory={BUILD}", tmp+".tex"], capture_output=True, text=True)
        if r.returncode: sys.exit(r.stdout[-1500:])
        os.replace(tmp+".pdf", f+".pdf")
        for e in (".tex", ".log", ".aux"): os.path.exists(tmp+e) and os.remove(tmp+e)
    d = pymupdf.open(f+".pdf"); assert len(d) == len(ks), (len(d), len(ks))
    for k, p in zip(ks, d):
        z = textos[k][1]/10*ESC; g = p.get_pixmap(matrix=pymupdf.Matrix(z, z), colorspace="gray"); a = 1-np.frombuffer(g.samples, np.uint8).reshape(g.h, g.w).astype(np.float32)/255
        m = int(26*ESC); a = np.pad(a, m); _mask[k] = (a, np.minimum(1, 1.9*cv2.GaussianBlur(a, (0, 0), 11*ESC)))
def rotulo(I, k, alfa, y, x=540, color=(255, 255, 255), sombra=0.6, sube=14):
    """rótulo centrado en (x,y); alfa 0..1 gobierna la aparición; sombra oscurece un poco el fondo para que se lea"""
    if alfa <= 0.004: return
    a, s = _mask[k]; h, w = a.shape; X = x*ESC-w/2; Y = (y+sube*(1-alfa))*ESC-h/2; ix, iy = int(np.floor(X)), int(np.floor(Y))
    M = np.float32([[1, 0, X-ix], [0, 1, Y-iy]]); a2 = cv2.warpAffine(a, M, (w+1, h+1)); s2 = cv2.warpAffine(s, M, (w+1, h+1))
    y0, y1, x0, x1 = max(0, iy), min(H, iy+h+1), max(0, ix), min(W, ix+w+1)
    if y1 <= y0 or x1 <= x0: return
    a2 = a2[y0-iy:y1-iy, x0-ix:x1-ix, None]*alfa; s2 = s2[y0-iy:y1-iy, x0-ix:x1-ix, None]*alfa*sombra; R = I[y0:y1, x0:x1].astype(np.float32)*(1-s2)
    I[y0:y1, x0:x1] = np.clip(R*(1-a2)+np.asarray(color, np.float32)*a2+0.5, 0, 255).astype(np.uint8)

def cifras(px=66, clave="n"):
    """juego de cifras de ancho fijo para números que cambian: usar con numero()"""
    return {f"{clave}{c}": (r"\pie{$"+c+"$}", px) for c in "0123456789-."}
def frase(txt, px=100): return (r"\aura "+txt, px)
def formula(txt, px=66): return (r"$\displaystyle "+txt+"$", px)
def enfoca(I, k, alfa, y, x=540, color=(255, 255, 255), sombra=0.55, halo=0.20):
    """el rótulo entra y sale como al enfocar una lente: desenfoque y luz, sin desplazarse"""
    if alfa <= 0.004: return
    a, s = _mask[k]; d = (1-alfa)*9*ESC; e = int(24*ESC); a = np.pad(a, e); s = np.pad(s, e)
    if d > 0.15: a = cv2.GaussianBlur(a, (0, 0), d)
    h, w = a.shape; ix, iy = int(round(x*ESC-w/2)), int(round(y*ESC-h/2)); y0, y1, x0, x1 = max(0, iy), min(H, iy+h), max(0, ix), min(W, ix+w)
    if y1 <= y0 or x1 <= x0: return
    q = (slice(y0-iy, y1-iy), slice(x0-ix, x1-ix)); A = a[q][..., None]*alfa; S = s[q][..., None]*alfa; R = I[y0:y1, x0:x1].astype(np.float32); col = np.asarray(color, np.float32)
    R = R*(1-S*sombra)+col*S*halo*(1-0.5*alfa); I[y0:y1, x0:x1] = np.clip(R*(1-A)+col*A+0.5, 0, 255).astype(np.uint8)
def escribe(I, t, lista, dur=30.):
    """lista de (clave, y, entrada, salida[, color[, x]]): entra en 1 s y sale en 0,8 s"""
    for k, y, a, b, *r in lista: enfoca(I, k, ventana(t, a, b, 1.0, 0.8), y, r[1] if len(r) > 1 else 540, r[0] if r and r[0] else (255, 255, 255))
def penumbra(I, y, alto, a, fondo=0.6, p=2):
    """atenúa con suavidad una franja de la imagen ya revelada para que el texto respire"""
    if a > 0.002: v = (np.arange(H)/ESC-y)/alto; np.copyto(I, (I*(1-a*fondo*np.exp(-np.abs(v)**p))[:, None, None].astype(np.float32)+_grano).astype(np.uint8))
_grano = np.random.default_rng(1).random((H, W, 1)).astype(np.float32)*0.999
GRIS = (176, 186, 206); DORADO = (255, 216, 140)
def numero(I, txt, alfa, y, x=540, clave="n", paso=None, color=(255, 255, 255), sombra=0.35):
    """escribe txt con las cifras de cifras(clave), centrado en x, sin que baile al cambiar"""
    if alfa <= 0.004: return
    pas = {c: (paso if c.isdigit() or c == "-" else paso*0.55) for c in txt}; X = x-sum(pas[c] for c in txt)/2
    for c in txt:
        if c != " ": enfoca(I, f"{clave}{c}", alfa, y, X+pas[c]/2, color, sombra, 0)
        X += pas[c]
def velo(B, y, alto, a, fondo=0.72, p=4):
    """atenúa con suavidad una franja del lienzo (antes de revelar) para que el rótulo respire"""
    if a > 0.002: v = (np.arange(H)/ESC-y)/alto; B *= (1-a*fondo*np.exp(-np.abs(v)**p))[:, None, None].astype(np.float32)

# ------------------------------------------------------------------ producción
def lienzo(): return np.zeros((H, W, 3), np.float32)
def codifica(sal, crf, hilos, preset="veryfast"):
    return subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-an", "-vf", "scale=out_color_matrix=bt709:out_range=tv",
        "-c:v", "libx264", "-preset", preset, "-crf", str(crf), "-pix_fmt", "yuv420p", "-threads", str(hilos), "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", sal], stdin=subprocess.PIPE)
SOLO_TEXTO = len(sys.argv) > 1 and sys.argv[1] == "rtramo"
def principal(nombre, dur, clase, crf=18, tramos=4):
    """clase(): .imagen(i) -> placa uint8 sin texto (y .prepara(i) si la simulación tiene estado); .textos(I, i) escribe encima.
    sin argumentos: placa y rótulos; «placa» o «rotula»: solo esa fase; «hoja t1 t2…» o «tira a b n»: hoja de contactos"""
    n = int(round(dur*FPS)); a = sys.argv[1:]; ruta = lambda pre, k: os.path.join(BUILD, f"{pre}-{nombre}-{k}.mp4")
    if a and a[0] in ("hoja", "tira"):
        ts = np.linspace(float(a[1]), float(a[2]), int(a[3])) if a[0] == "tira" else [float(x) for x in a[1:]]
        o = clase(); fs = []
        for t in sorted(ts):
            i = min(int(round(t*FPS)), n-1); hasattr(o, "prepara") and o.prepara(i); t0 = time.time(); im = o.imagen(i); o.textos(im, i); fs.append(im); print(f"{t:.2f}s {time.time()-t0:.2f}", end="  ", flush=True)
        c = int(os.environ.get("COL", min(6, len(fs)))); g = 6; h, w = fs[0].shape[:2]; F = (len(fs)+c-1)//c; S = np.full((F*(h+g), c*(w+g), 3), 70, np.uint8)
        for k, im in enumerate(fs): S[(k//c)*(h+g):(k//c)*(h+g)+h, (k%c)*(w+g):(k%c)*(w+g)+w] = im
        cv2.imwrite(os.path.join(BUILD, f"{nombre}-hoja.png"), S[..., ::-1]); print(S.shape); return
    if a and a[0] in ("tramo", "rtramo"):
        k = int(a[1]); i0, i1 = n*k//tramos, n*(k+1)//tramos; o = clase(); placa = a[0] == "tramo"; p = codifica(ruta("placa" if placa else "rot", k), 9, 1)
        if placa: hasattr(o, "prepara") and o.prepara(i0)
        else: lee = subprocess.Popen(["ffmpeg", "-loglevel", "error", "-i", ruta("placa", k), "-vf", "scale=in_color_matrix=bt709:in_range=tv", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
        for i in range(i0, i1):
            if placa: I = o.imagen(i)
            else: I = np.frombuffer(lee.stdout.read(W*H*3), np.uint8).reshape(H, W, 3).copy(); o.textos(I, i)
            p.stdin.write(I.tobytes())
            if (i-i0) % 150 == 0: print(f"[{nombre} {a[0]} {k}] {i-i0}/{i1-i0}", flush=True)
        p.stdin.close(); sys.exit(p.wait())
    t0 = time.time(); clase()                                # compila y deja cachés listas antes de repartir
    for fase, modo in (("placa", "tramo"), ("rotula", "rtramo")):
        if a and a[0] != fase: continue
        with ThreadPoolExecutor(int(os.environ.get("PROCESOS", 4))) as ex: r = list(ex.map(lambda k: subprocess.call([sys.executable, os.path.abspath(sys.argv[0]), modo, str(k)]), range(tramos)))      # cuatro a la vez
        assert not any(r), "ha fallado un tramo"
    if a and a[0] == "placa": print(f"placa {nombre} {time.time()-t0:.0f} s"); return
    lista = os.path.join(BUILD, f"{nombre}.txt"); open(lista, "w").write("".join(f"file '{ruta('rot', k)}'\n" for k in range(tramos))); sal = os.path.join(BUILD, f"{nombre}.mp4")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", lista, "-an", "-c:v", "libx264", "-preset", "slow", "-crf", str(crf), "-aq-mode", "3", "-profile:v", "high", "-pix_fmt", "yuv420p",
        "-maxrate", "12.5M", "-bufsize", "25M", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", sal], check=True)
    for k in range(tramos): os.remove(ruta("rot", k))
    print(f"{sal}  {os.path.getsize(sal)/1e6:.1f} MB  {time.time()-t0:.0f} s")
