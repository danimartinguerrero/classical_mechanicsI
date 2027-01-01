# Junta todo el arte en juego/arte/ y escribe las coordenadas en juego/arte.js.   python3 arma.py carpeta-de-trabajo/
import sys, os, json, math, shutil, subprocess; from pincel import *
R = sys.argv[1]; D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'arte') + '/'; os.makedirs(D, exist_ok=True); abre = lambda f: Image.open(f).convert('RGBA'); PZ = {}
def guarda(im, n, c=128): q = im.quantize(c, method=Image.Quantize.FASTOCTREE, dither=0) if c else im; q.save(D + n + '.png', optimize=True)
def hoja(n, L, ancho=512, c=200):                              # estantes, de más alto a más bajo
    L = sorted(L, key=lambda q: -q[1].height); x = y = al = 0; P = []
    for k, i in L:
        if x + i.width > ancho: x, y, al = 0, y + al + 1, 0
        P.append((k, i, x, y)); x += i.width + 1; al = max(al, i.height)
    M = Image.new('RGBA', (ancho, y + al))
    for k, i, x, y in P: M.paste(i, (x, y)); PZ[k] = [n, x, y, i.width, i.height]
    guarda(M, n, c)
def suelta(n, i, c=128): guarda(i, n, c); PZ[n] = [n, 0, 0, i.width, i.height]
A = R + 'arte/'
for n, c in (('cielo', 160), ('sierra', 64), ('ciudad', 160), ('suelo', 64)): suelta(n, abre(A + n + '.png'), c)
for n, c in (('azotea', 64), ('tejados', 64)): suelta(n, abre(R + 'cos/' + n + '.png'), c)
hoja('orilla', [(n, abre(A + n + '.png')) for n in ('encina', 'pinos', 'pino', 'juncos', 'penasco', 'galaxia')], 512, 128)
# el reflejo del agua, ya virado y con su paleta: en la página solo se mecen las filas
W, H, ag, n = 640, 400, 400, 46; M = abre(A + 'cielo.png'); M.alpha_composite(abre(A + 'sierra.png'), (0, ag - 92 - 34)); M.alpha_composite(abre(A + 'ciudad.png'), (0, ag - 190)); a = np.array(M)[..., :3].astype(float); T_, O_ = racha(W, n, 9, 9), campo(W, n, 60, 3, 4, 3)
PA = np.array([rgb(c) for c in ('#0a1030', '#111b48', '#1b2c62', '#2c4080', '#473f86', '#6b4888', '#94527f', '#c0647a', '#e8826e', '#ffab6e', '#ffd58c', '#3b2352', '#5a2e58', '#8a4a50')], float); Q = np.zeros((n, W, 4), np.uint8); Q[..., 3] = 255
for k in range(n):
    f = a[ag - 1 - int(k * 1.25)]; s = np.clip(np.arange(W) + ((O_[k] - .5) * (4 + k * .5)).astype(int) + np.where(T_[k] > .8, 3, 0), 0, W - 1); c = f[s] * np.array([.62, .56, .74]) + np.array([4, 6, 20]); Q[k, :, :3] = PA[((c[:, None] - PA[None]) ** 2).sum(-1).argmin(-1)]
suelta('reflejo', Image.fromarray(Q, 'RGBA'), 32)
# ventanas encendidas y farolas, para que tiemblen
u = np.array(abre(A + 'ciudad.png')); luz = np.zeros(u.shape[:2], bool)
for c in ('#ffd873', '#fff0b0', '#ff9d42'): luz |= np.abs(u[..., :3].astype(int) - np.array(rgb(c))).sum(-1) < 40
from escena import VE, VC, VO
luz = np.zeros(u.shape[:2], bool)
for c in (VE, VC, VO): luz |= (np.abs(u[..., :3].astype(int) - np.array(rgb(c))).sum(-1) < 24) & (u[..., 3] > 0)
vis = np.zeros_like(luz); V = []
for y, x in zip(*np.nonzero(luz)):
    if vis[y, x]: continue
    pila, C = [(y, x)], []; vis[y, x] = True
    while pila:
        j, i = pila.pop(); C.append((j, i))
        for b, d in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            p, q = j + b, i + d
            if 0 <= p < luz.shape[0] and 0 <= q < luz.shape[1] and luz[p, q] and not vis[p, q]: vis[p, q] = True; pila.append((p, q))
    ys, xs = [c[0] for c in C], [c[1] for c in C]; w, h = max(xs) - min(xs) + 1, max(ys) - min(ys) + 1
    if 4 <= len(C) <= 140 and w <= 9 and len(C) > .7 * w * h: V.append([int(v) for v in (min(xs), min(ys), w, h)])
F = [[int(x), int(y)] for y, x in zip(*np.nonzero(np.abs(u[..., :3].astype(int) - 255).sum(-1) == 0)) if y > 100 and abs(int(u[y - 2 if y > 1 else 0, x, 0]) - 0x4b) < 3]
# ranas, elenco, naipes, emblemas, lugares, cosmos, rótulo
S = R + 'svg/'; hoja('rana', [(f'rana{z}{k}', abre(f'{S}{k}-{z}.png')) for z in (62, 40, 26) for k in 'abcde'], 330, None)
shutil.copy(R + 'hoja.png', D + 'elenco.png'); PZ['elenco'] = ['elenco', 0, 0, *Image.open(D + 'elenco.png').size]; import apagados; apagados.hoja(D + 'elenco.png', D + 'apagados.png'); PZ['apagados'] = ['apagados', 0, 0, *Image.open(D + 'apagados.png').size]; B = ['mecanica', 'ecuaciones-diferenciales', 'electromagnetismo', 'laboratorio', 'termodinamica', 'electronica', 'ecuaciones', 'numeros', 'calculo', 'varias', 'algebra', 'geometria', 'fisica1', 'fisica2', 'primero', 'segundo', 'azar', 'apagon']
for n in B: guarda(abre(R + 'nai/' + n + '.png'), 'naipe-' + n, 64)
suelta('emblemas', abre(R + 'nai/emblemas.png'), 192)
import lugares as L, relieve; guarda(L.conchas().img(), 'conchas', 32)
hoja('lugares', [(k, f().img()) for k, f in L.P.items() if k != 'conchas'] + [('r-' + k, L.hecho(k, i).img()) for i, k in enumerate(relieve.E)] + [('r-rana', L.hecho('calavera', 3, rana=True).img())], 400, 128)
C = R + 'cos/'
for n in ('nubes', 'tierra', 'borde', 'espacio'): suelta(n, abre(C + n + '.png'), 48)
hoja('cosmos', [(n, abre(C + n + '.png')) for n in ('avion', 'estacion', 'luna', 'sol', 'saturno', 'proxima', 'orion', 'centro', 'andromeda', 'cometa')], 640, 160)
hoja('viaje', [(n, abre(C + n + '.png')) for n in ('ciguena', 'globo', 'satelite', 'casa', 'webb', 'marte', 'voyager', 'trappist', 'virgo', 'lente')], 484, 160)
suelta('rotulo', abre(A + 'rotulo.png'), 128)
import gramola; hoja('gramola', [(f'gramola{k}', gramola.cuadro(k).img()) for k in range(4)], 139, None)
import deseos; hoja('deseos', deseos.piezas(), 446, 200)
import duelo; [suelta(n, duelo.CAPAS[n]().img(), 64) for n in ('alba', 'ribera', 'puente', 'tormes')]; hoja('duelo', [(n, duelo.CAPAS[n]().img()) for n in ('toro', 'farol')], 74, None)
import biblioteca; biblioteca.hojas(D, PZ)                         # la sala, los sobres, los marcos y las tapas de la colección
open(D + '../arte.js', 'w').write('// Dónde está cada dibujo: [archivo, x, y, ancho, alto]. Lo escribe fuente-arte/arma.py\nconst PZ = ' + json.dumps(PZ, separators=(',', ':')).replace('],', '],\n') + ';\nconst VENTANAS = ' + json.dumps(V, separators=(',', ':')) + ', FAROLAS = ' + json.dumps(F, separators=(',', ':')) + ';\n')
print(len(V), 'ventanas', len(F), 'farolas', sum(os.path.getsize(D + f) for f in os.listdir(D)) // 1024, 'KB')
