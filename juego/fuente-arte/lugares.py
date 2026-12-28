# Los lugares de cada modo, con el mismo pincel: Casa de las Conchas (baraja), fachada de la Universidad (examen) y Plaza Mayor (ruleta).
import sys; from pincel import *; import relieve
from escena import Obra, ST, TJ, NE, VE, VC, VO
Q = dict(o=ST[2], s=ST[3], m=ST[4], c=ST[5], l=ST[6], L=ST[7], v=NE, V=NE, h='#1a1430', r=TJ[2], R=TJ[1], n=VE, a=VO, w='#fff7dc', z='#6a4a2c')
IDX = {rgb(c): i for i, c in enumerate(ST)}
def dib(p, x, y, F, C=Q): [p.px(x + i, y + j, C[k]) for j, f in enumerate(F) for i, k in enumerate(f) if k in C]
def vetea(t, sem=3, k=.17, filo=True):                         # ninguna superficie queda lisa: vetas de un tono más y uno menos
    w, h = t.w, t.h; I = np.full((h, w), -1); [I.__setitem__(np.all(t.a[..., :3] == np.array(c), -1) & (t.a[..., 3] > 0), i) for c, i in IDX.items()]; n, m = eq(campo(w, h, 7, 2.4, sem, 3)), eq(campo(w, h, 3, 9, sem + 1, 3)); J = I + (n > 1 - k) - (n < k) + (m > 1 - k * .6) - (m < k * .6); M = I >= 0; t.a[M] = np.array([(*rgb(c), 255) for c in ST], np.uint8)[np.clip(J, 0, 7)][M]; return t
def bloques(t, x0, y0, x1, y1, al=8, an=20, k=3, sem=1):         # sillería: cada piedra con su tono, junta rota y arista encendida
    r = RNG(sem)
    for j, y in enumerate(range(y0, y1, al)):
        x = x0 - int(r.integers(0, an))
        while x < x1:
            l = int(an * r.uniform(.7, 1.35)); q = k + int(r.choice([-1, 0, 0, 0, 1])); a, b = max(x, x0), min(x + l, x1)
            if b > a:
                t.b(a, y, b - a, min(al, y1 - y), ST[q])
                for i in range(a, b): r.random() < .55 and t.px(i, y, ST[min(q + 1, 7)]); r.random() < .85 and t.px(i, min(y + al, y1) - 1, ST[max(k - 2, 0)])
                for v in range(y, min(y + al, y1)): r.random() < .8 and t.px(a, v, ST[max(k - 2, 0)]); r.random() < .6 and b - 2 > a and t.px(b - 1, v, ST[min(q + 1, 7)])
                for _ in range(int(l * al * .02) + 1): X, Y = a + r.random() * (b - a), y + 1 + r.random() * (al - 3); [t.px(min(X + i, b - 2), Y, ST[max(0, q + int(r.choice([-1, 1])))]) for i in range(int(r.integers(2, 7)))]
            x += l
CONCHA = ['.....lLl.....', '..l.lcLcl.l..', '.lcllcLcllcL.', '.lcmlclcmlcL.', 'lcmlcmlcmcmcL', 'smcmcmcmcmcms', 'osmcmcmcmcmso', '.osmcmcmcmso.', '..osmcmcmso..', '...osmcmso...', '....oscso....', '...osmcmso...']
def sombra(t, x, y, w, h, k, sem=1): r = RNG(sem); [t.px(x + i + j * .5, y + j, ST[k]) for j in range(h) for i in range(w) if r.random() < .85 and abs(i - w / 2) < w * .5 * math.sin(math.pi * (j + 1) / (h + 1)) ** .5 + r.random()]
def conchas(w=160, h=96, k=3):                                  # paño que se repite a lo ancho y a lo alto
    t = Obra(w, h); bloques(t, 0, 0, w, h, 8, 20, k, 4)
    for x, y in ((14, 9), (54, 9), (94, 9), (134, 9), (34, 41), (74, 41), (114, 41), (14, 73), (54, 73), (94, 73), (134, 73)) if False else ((13, 8), (53, 8), (93, 8), (133, 8), (33, 40), (73, 40), (113, 40), (13, 72), (53, 72), (93, 72), (133, 72)): sombra(t, x - 3, y + 3, 13, 12, k - 2, x + y); dib(t, x, y, CONCHA)
    return t
def ventana():                                                  # gótica, con parteluz y luz dentro
    t = Obra(38, 52); t.b(1, 4, 36, 45, ST[3]); t.b(0, 1, 38, 3, ST[6]); t.b(0, 48, 38, 4, ST[5]); t.b(35, 4, 2, 45, ST[6]); t.b(1, 4, 2, 45, ST[2]); vetea(t, 5)
    for x in (4, 20):
        m = ((np.abs(t.X - x - 7) < 7) & (t.Y > 18) & (t.Y < 47)) | ((((t.X - x - 7) / 7) ** 2 + ((t.Y - 18) / 9) ** 2 < 1) & (t.Y < 19)); t.pon(m, NE); t.pon(m & (t.Y > 20) & (np.abs(t.X - x - 7) < 6), VO); t.pon(m & (t.Y > 25 + 5 * t.nf) & (np.abs(t.X - x - 7) < 6), VE); t.pon(m & (t.Y > 34 + 7 * t.nf) & (np.abs(t.X - x - 7) < 5), VC); t.b(x + 6.5, 20, 1, 27, ST[2]); [t.b(x + 1, y, 12, 1, ST[2]) for y in (27, 36)]; [t.px(x + 7 + 7 * math.sin(a), 18 - 9.4 * math.cos(a), ST[6 if a > 0 else 4]) for a in np.linspace(-1.5, 1.5, 26)]
    t.b(18, 9, 2, 38, ST[5]); t.b(19, 9, 1, 38, ST[7]); dib(t, 13, 5, ['....l..l....', '..lvsllsvl..', '...l.ll.l...']); return t
def portal():
    t = Obra(44, 66); t.b(2, 18, 40, 48, ST[4]); t.b(0, 15, 44, 3, ST[6]); vetea(t, 6); [t.b(4 + i * 5.4, 18, 1, 8, ST[2]) for i in range(7)]; t.b(38, 18, 3, 48, ST[5]); t.b(40, 18, 1, 48, ST[7]); t.b(7, 26, 30, 40, NE); t.b(8, 27, 28, 39, TJ[1]); t.trazos((t.X > 8) & (t.X < 36) & (t.Y > 27), 120, (4, 12), -1.57, [TJ[1], TJ[2], TJ[0], TJ[2]], 3); t.b(21.5, 27, 1, 39, NE)
    for y in range(32, 66, 7): [t.px(x, y, ST[6]) or t.px(x - 1, y + 1, NE) for x in (11, 14, 17, 25, 28, 31, 34)]
    dib(t, 14, 0, ['...llllllllLL...', '..lcmcmssmcmcL..', '..mcsmccccmscl..', '..lsssslLsssmL..', '..lcmsmccmsmcl..', '..mcmcmssmcmcl..', '..smcsmccmscms..', '...smcmssmcms...', '....osmccmso....', '......osso......']); return t
def farolf(): t = Obra(16, 26); dib(t, 0, 0, ['.....vv.........', '....vvvv........', '...vvvvvv.......', '..vaaaaaav......', '..vannnnav......', '..vanwwnav......', '..vanwwnav......', '..vannnnav......', '...vaaaav.......', '....vvvv..vvvvvv', '.....vv..vv....v', '......vvvv.....v', '...............v']); return t
# ---- fachada
def pilastra(h=30): t = Obra(9, h); t.b(0, 0, 9, h, ST[3]); t.b(7, 0, 1, h, ST[6]); t.b(8, 0, 1, h, ST[1]); t.b(0, 0, 1, h, ST[2]); [dib(t, 1, y, ['..ll..', '.lccs.', 'lcmcms', '.lmcs.', '..ms..', '.lccs.', '..ms..']) for y in range(1, h, 8)]; return vetea(t, 7, .1)
def friso(w=37): t = Obra(w, 10); t.b(0, 0, w, 10, ST[3]); t.b(0, 0, w, 1, ST[7]); t.b(0, 1, w, 1, ST[5]); t.b(0, 8, w, 1, ST[2]); t.b(0, 9, w, 1, ST[0]); [dib(t, x, 2, ['.lcm..', 'lcomcm', 'lmcoms', '.mcms.', '..mo..']) for x in range(0, w, 6)]; return vetea(t, 8, .1)
def remate(w=37, h=30):
    t = Obra(w, h); t.b(0, h - 6, w, 6, ST[3]); t.b(0, h - 6, w, 1, ST[6]); [dib(t, x, h - 13, ['...l..', '..lcm.', '..mvo.', '.lcvms', '.mv.vo', 'lmv.vs', 'mcvvvo']) for x in range(0, w, 6)]; dib(t, w / 2 - 5, 0, ['....lL....', '....mc....', '...lccL...', '....mc....', '...mccl...', '..lcmmcL..', '..mcoomc..', '...smcc...', '...lmcL...', '..lcmmcL..', '.lcmsscmL.', '.mcsoomcl.', '..smccms..', '...lccL...', '..lcmmcL..', '..mcmmcl..', '..mcmmcl..']); return vetea(t, 9, .1)
def fondo(): return hecho(None)
RL = ['#241233', '#4a2642', '#7a3c44', '#b0603f', '#dc8a45', '#f8b862', '#ffdf98', '#fff6d2']
def hecho(n, sem=0, **k):                                       # relieve a manchas: el mapa de alturas solo decide qué canto se enciende
    r = relieve.Rel(); n and relieve.E[n](r, **k); relieve.marco(r); z = r.z; gy, gx = np.gradient(z); q, f = campo(28, 28, 5, 4, 31 + sem, 2), RNG(5 + sem).random((28, 28)); L = .40 - gx * .30 + gy * -.0 + np.where(gy > 0, gy * .30, gy * .26) * 1 + (q - .5) * .22 + (f - .5) * .07 + .05 * np.clip(z, 0, 4); so = np.zeros_like(z)
    for d in (1, 2, 3): so = np.maximum(so, corre(z * 1., d, d, 0.) * 1 - z - d * .9)
    L = L - .20 * np.clip(so, 0, 1.6); t = Tela(28, 28); t.tonos(np.ones((28, 28), bool), np.floor(np.clip(L, 0, .999) * 8), RL); return t
# ---- Plaza Mayor
def tramo(enc=(1, 1, 0, 1), sem=5, w=48, h=132):
    t = Obra(w, h); bloques(t, 0, 0, w, h, 7, 16, 3, sem); y = h - 64; m = ((np.abs(t.X - 24) < 16) & (t.Y > h - 36)) | ((((t.X - 24) / 16) ** 2 + ((t.Y - h + 36) / 16) ** 2 < 1) & (t.Y <= h - 36)); a = ((np.abs(t.X - 24) < 18.5) & (t.Y > h - 36)) | ((((t.X - 24) / 18.5) ** 2 + ((t.Y - h + 36) / 18.5) ** 2 < 1) & (t.Y <= h - 36)); t.pon(a, ST[4]); t.pon(a & (t.X > 24) & (t.nf > .25), ST[5]); t.pon(a & (t.X > 40.5), ST[6]); t.pon(a & (t.X < 7) & (t.nf > .3), ST[3])
    for g in range(-85, 86, 17): X, Y = 24 + 17.3 * math.sin(math.radians(g)), h - 36 - 17.3 * math.cos(math.radians(g)); t.px(X, Y, ST[2])
    n = eq(campo(w, h, 10, 7, 4, 3)); D = np.hypot((t.X - 24) / 1.1, (t.Y - h + 26) / 1.5) + (n - .5) * 7; t.pon(m, '#1a0f2c'); t.pon(m & (D < 21), '#321a3e'); t.pon(m & (D < 16), '#54283f'); t.pon(m & (D < 11), '#7a3c40'); t.trazos(m & (D < 13), 26, (3, 8), 0., ['#8f4742', '#54283f'], 5); t.b(8, h - 4, 32, 4, '#3a1c33'); t.trazos(m & (t.Y > h - 5), 16, (4, 12), 0., ['#8f4742', '#5c2b47', ST[4]], 6); t.b(23.5, h - 52, 1, 5, NE); dib(t, 21, h - 47, ['..vv..', '.vnnv.', 'vnwwnv', 'vnwwnv', '.vnnv.', '..vv..'])
    t.b(0, y + 9, w, 1, ST[7]); t.b(0, y + 10, w, 1, ST[5]); t.b(0, y + 11, w, 1, ST[1])
    for k, b in enumerate((y - 5, y - 35)):
        for i, x in enumerate((6, 29)):
            on = enc[2 * k + i]; t.b(x - 1, b - 16, 15, 26, ST[5]); t.b(x + 12, b - 16, 2, 26, ST[7]); t.b(x - 1, b - 17, 15, 1, ST[6]); t.b(x, b - 15, 12, 25, NE); q = t.ven(x + 1, b - 14, 10, 23); t.a[q] = (*rgb(VE if on else '#2a2250'), 255)
            if on: M = np.zeros((h, w), bool); M[q] = True; t.pon(M & (t.nf > .62), VC); t.pon(M & (t.nf < .22), VO)
            else: [t.px(x + 2 + j, b - 8 - j, '#5f5aa8') for j in range(4)]; [t.px(x + 7 + j, b - 5 - j, '#453f88') for j in range(3)]
            t.b(x + 5.5, b - 14, 1, 23, NE); t.b(x + 1, b - 5, 10, 1, NE)
        t.b(2, b + 1, 44, 1, '#0f0a20'); [t.b(x, b + 1, 1, 9, '#0f0a20') for x in range(2, 46, 3)]; [t.px(x, b + 1, '#8a6f9a') for x in range(4, 46, 5)]; t.b(0, b + 10, w, 1, ST[6]); t.b(0, b + 11, w, 1, ST[1])
    t.b(0, 0, w, 5, ST[3]); [t.b(x, 0, 2, 4, ST[5]) or t.b(x + 1, 0, 1, 4, ST[6]) for x in range(0, w, 4)]; t.b(0, 5, w, 1, ST[7]); t.b(0, 6, w, 1, ST[2]); return t
def medalla(): t = Obra(19, 19); D = np.hypot(t.X - 9.5, t.Y - 9.5); t.pon(D < 9.3, ST[2]); t.pon(D < 8.6, ST[5]); t.pon((D < 8.6) & (t.X + t.Y > 21) , ST[7]); t.pon(D < 6.8, ST[1]); t.pon(D < 6.2, ST[3]); return vetea(t, 4, .12)
def pabellon(w=96, h=56):
    t = Obra(w, h); bloques(t, 15, 20, 81, h, 6, 14, 3, 9); t.pon(t.poli([(10, 21), (86, 21), (77, 14), (19, 14)]), ST[4]); t.b(10, 20, 76, 2, ST[6]); t.b(12, 22, 72, 1, ST[1]); D = np.hypot(t.X - 48, t.Y - 38); t.pon(D < 13, ST[2]); t.pon(D < 12, ST[6]); t.pon((D < 12) & (t.X < 46), ST[4]); t.pon(D < 9.6, '#fff3cf'); t.pon((D < 9.6) & (t.nf < .3), '#ffe2a0'); [t.px(48 + 8 * math.sin(a), 38 - 8 * math.cos(a), ST[2]) for a in np.arange(12) * math.pi / 6]
    for a, L in ((-.55, 7), (2.3, 5)): [t.px(48 + q * math.sin(a), 38 - q * math.cos(a), NE) for q in np.arange(0, L, .5)]
    for x in (32, 44, 56): t.b(x, 2, 9, 13, ST[4]); t.b(x + 7, 2, 2, 13, ST[6]); t.b(x, 1, 9, 1, ST[7]); t.pon((np.abs(t.X - x - 4.5) < 2.5) & (t.Y > 6) & (t.Y < 15) | (np.hypot(t.X - x - 4.5, t.Y - 6) < 2.5), NE); t.b(x + 3, 8, 3, 3, ST[6]); t.px(x + 4, 11, ST[7])
    for x in (20, 74): t.b(x, 6, 2, 9, ST[4]); t.b(x + 1, 6, 1, 9, ST[6]); t.b(x - 1, 3, 4, 3, ST[5]); t.px(x, 2, ST[7])
    return t
P = {'conchas': conchas, 'ventana': ventana, 'portal': portal, 'farol': farolf, 'pilastra': pilastra, 'friso': friso, 'remate': remate, 'tramo': tramo, 'tramo2': lambda: tramo((0, 1, 1, 1), 6), 'tramo3': lambda: tramo((1, 0, 1, 0), 7), 'medalla': medalla, 'pabellon': pabellon}
if __name__ == '__main__':
    X = {n: f() for n, f in P.items()}; M = Tela(420, 330, '#22326d'); M.pega(X['conchas'], 0, 0); M.pega(X['conchas'], 160, 0) ; M.pega(X['conchas'], 0, 96); M.pega(X['ventana'], 40, 22); M.pega(X['portal'], 104, 30); M.pega(X['farol'], 88, 44)
    for i in range(4): M.pega(X[('tramo', 'tramo2', 'tramo3', 'tramo')[i]], 224 + i * 48, 56)
    for i in range(3): M.pega(X['medalla'], 224 + 48 * i + 38, 56 + 132 - 64 + 14)
    M.pega(X['pabellon'], 272, 0); L = list(relieve.E)
    for i in range(10):
        x = 6 + i * 37; M.pega(X['remate'], x, 196); M.pega(X['friso'], x, 226)
        for j in range(2): n = L[(i + 5 * j) % 13]; M.pega(X['pilastra'], x, 236 + 39 * j); M.pega(hecho(n, i, **({'rana': True} if n == 'calavera' and j else {})), x + 9, 236 + 39 * j); M.pega(X['friso'], x, 265 + 39 * j)
    i = M.img().convert('RGB'); i.resize((i.width * 4, i.height * 4), 0).save(sys.argv[1])
