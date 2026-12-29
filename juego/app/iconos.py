# Los dibujos que solo hacen falta fuera: el icono de la app en todos sus tamaños, los accesos directos, la tarjeta del enlace y la maquinita.
# Salen de los de juego/arte/, siempre a casillas enteras.   python3 iconos.py
import sys, os, re, json, math, warnings; warnings.filterwarnings('ignore')
A = os.path.dirname(os.path.abspath(__file__)) + '/'; sys.path.insert(0, A + '../fuente-arte'); from pix import *; import maquinita
PZ = json.loads(re.search(r'const PZ = (\{.*?\});', open(A + '../arte.js').read(), re.S)[1]); H_ = {}
hoja = lambda f: H_.setdefault(f, Image.open(f'{A}../arte/{f}.png').convert('RGBA'))
def pieza(n): f, x, y, w, h = PZ[n]; return hoja(f).crop((x, y, x + w, y + h))
def pon(M, i, x, y):                                             # como alpha_composite, pero dejando salirse por los bordes
    a, b = max(0, -x), max(0, -y); c = i.crop((a, b, min(i.width, M.width - x), min(i.height, M.height - y)))
    if c.width > 0 and c.height > 0: M.alpha_composite(c, (max(0, x), max(0, y)))
def guarda(i, f, k, c=256): os.makedirs(os.path.dirname(f) or '.', exist_ok=True); i = i.resize((i.width * k, i.height * k), 0).convert('RGB'); (i.quantize(c, method=Image.Quantize.MEDIANCUT, dither=0) if c else i).save(f, optimize=True); print(f[len(A):], i.size, os.path.getsize(f) // 1024, 'KB')
def brillo(M, x, y, c='#ffffff', g=1):
    q = Pix(M.width, M.height); q.px([(x, y)], c); q.px([(x + d, y) for d in (-1, 1)] + [(x, y + d) for d in (-1, 1)], '#aeb9f2' if g else c); M.alpha_composite(q.img())

# ---- el icono: la rana sobre la calavera, con el atardecer detrás
def icono(n, z, dy=0):
    M = pieza('cielo').crop((40, 262 - n // 2, 40 + n, 262 - n // 2 + n)); r = pieza(f'rana{z}a'); q = n / 110
    for x, y, g in ((.13, .15, 1), (.86, .10, 1), (.90, .46, 0), (.09, .55, 0), (.24, .33, 0), (.74, .27, 0)): brillo(M, round(x * n), round(y * n), '#fff6dc' if g else '#cfd8ff', g) if g else M.putpixel((round(x * n), round(y * n)), (207, 216, 255, 255))
    pon(M, r, (n - r.width) // 2, (n - r.height) // 2 + dy); return M
if __name__ == '__main__':
    guarda(icono(128, 62), A + 'icono/512.png', 4); guarda(icono(96, 40), A + 'icono/192.png', 2); guarda(icono(90, 40), A + 'icono/180.png', 2); guarda(icono(144, 62), A + 'icono/576-recortable.png', 4); guarda(icono(48, 26), A + 'icono/48.png', 1); guarda(icono(48, 26), A + 'icono/96.png', 2)

# ---- accesos directos: se ven al dejar pulsado el icono
def fondo(n): return pieza('cielo').crop((40, 262 - n // 2, 40 + n, 262 - n // 2 + n))
def rueda(n=48):
    M = fondo(n); p = Pix(n, n); c = n / 2; X, Y = p.X - c, p.Y - c - 1; r = np.hypot(X, Y); T = ['#2c49ad', '#8a3f9e', '#16787e', '#b8503a', '#a32c40', '#1f7050', '#5a4f94']; a = np.floor(((np.arctan2(Y, X) / (2 * np.pi)) % 1) * 7).astype(int); u = ((np.arctan2(Y, X) / (2 * np.pi)) % 1) * 7 % 1
    p.pon(r < 20.4, '#1a0f33'); p.pon(r < 19.4, '#e3a05c'); p.pon((r < 19.4) & (X + Y < -9), '#ffe3a8'); p.pon(r < 16.6, '#1a0f33')
    for i, t in enumerate(T): m = (r < 15.8) & (a == i); p.pon(m, t); claro = tuple(min(255, int(v + (255 - v) * .22)) for v in rgb(t)); p.pon(m & (r > 13) , '#%02x%02x%02x' % claro)
    p.pon((r < 15.8) & ((u < .5 / np.maximum(r, 1) * 1.1) | (u > 1 - .5 / np.maximum(r, 1) * 1.1)), '#1a0f33'); p.pon(r < 4.4, '#1a0f33'); p.pon(r < 3.4, '#ffd678'); p.px([(c - 2, c - 1), (c - 1, c - 2)] and [(int(c) - 2, int(c) - 1), (int(c) - 1, int(c) - 2)], '#fffbe2')
    p.pon(p.poli([(c - 4.5, 1), (c + 4.5, 1), (c, 10)]), '#1a0f33'); p.pon(p.poli([(c - 3, 2), (c + 3, 2), (c, 8)]), '#ff6f5e'); M.alpha_composite(p.img()); return M
def salto(n=48): M = pieza('espacio').crop((0, 0, n, n)); L = pieza('luna'); pon(M, L, -28, 14); e = hoja('emblemas').crop((168, 0, 192, 24)); pon(M, e, 19, 6); q = Pix(n, n); q.px([(16, 33), (17, 31), (18, 29), (14, 36)], '#a6e283'); M.alpha_composite(q.img()); brillo(M, 8, 9); return M
def examen(n=48): M = fondo(n); i = pieza('r-rana'); q = Pix(n, n); q.pon(q.rec(8, 9, 40, 41), '#1a0f33'); q.pon(q.rec(9, 10, 39, 40), '#ffd9a0'); M.alpha_composite(q.img()); pon(M, i, 10, 11); return M
def naipe(n=96): M = fondo(n); i = hoja('naipe-mecanica'); pon(M, i, (n - i.width) // 2, (n - i.height) // 2); return M
if __name__ == '__main__':
    guarda(salto(), A + 'icono/salto.png', 2, 128); guarda(examen(), A + 'icono/examen.png', 2, 128); guarda(rueda(), A + 'icono/ruleta.png', 2, 128); guarda(naipe(), A + 'icono/baraja.png', 1, 128)
    s = Image.new('RGBA', (71, 23)); [s.paste(maquinita.cuadro(k).img(), (k * 18, 0)) for k in range(4)]; s.save(A + 'maquinita.png', optimize=True)

# ---- la tarjeta que sale al compartir el enlace, 400 × 210 casillas
def tarjeta(W=400, H=210, ag=184, x0=24, gr=183):
    M = Image.new('RGBA', (W, H), (*rgb('#0a1030'), 255)); pon(M, pieza('cielo'), -58, ag - 400 + 30); pon(M, pieza('sierra'), -x0, ag - 126); pon(M, pieza('ciudad'), -x0, ag - 190); pon(M, pieza('reflejo'), -x0, ag); pon(M, pieza('suelo'), -96, gr)
    pon(M, pieza('penasco'), -6, gr + 1); pon(M, pieza('rana62d'), 16, gr - 80); pon(M, pieza('rotulo'), 9, 5)
    N = [l.split('|')[0] for l in re.search(r'const SABIOS = .*?`\n(.*?)`', open(A + '../nucleo.js').read(), re.S)[1].split('\n')]; E = hoja('elenco')
    for k, (n, c) in enumerate((('einstein', 0), ('curie', 3), ('tesla', 4), ('hawking', 0))): j = N.index(n); pon(M, E.crop((c * 41, j * 32, c * 41 + 41, j * 32 + 32)), 88 + k * 33, gr - 17 + (k % 2) * 2)
    r = np.random.default_rng(4)
    for _ in range(5): brillo(M, int(r.integers(296, 392)), int(r.integers(4, 46)), ['#ffffff', '#ffe6b0', '#cfe0ff'][r.integers(3)])
    return M
if __name__ == '__main__': guarda(tarjeta(), A + 'tarjeta.png', 3)
