# Los dos teléfonos y sus menús, dibujados a casillas. La pantalla mide 360 × 780 casillas (720 × 1560 píxeles) y dentro va la web de verdad, grabada a esa misma medida.
# De los menús solo se escribe lo que hay que tocar; lo demás son renglones en gris. Son dibujos: cada versión del sistema los coloca a su manera.
from pixel import *
from pincel import RNG, campo, eq
T, PA, GR, BL = '#2a1b4e', '#fff6e2', '#cfc3d8', '#3a62d8'                     # tinta, papel, renglón en gris y azul de los botones
ANCHO, ALTO = 360, 780; WEB = 'eppursicroa.github.io'
ICO = dict(comparte='....#..../...###.../..#.#.#../....#..../###.#.###/#...#...#/#...#...#/#.......#/#.......#/#########', suma='.#######./#.......#/#...#...#/#...#...#/#.#####.#/#...#...#/#...#...#/#.......#/.#######.', menu='##/##/../##/##/../##/##', puntos='##.##.##/##.##.##',
  atras='...##/..##./.##../##.../.##../..##./...##', no='##...##/.##.##./..###../..###../.##.##./##...##', casa='....#..../...###.../..##.##../.##...##./##.....##/.#.....#./.#.###.#./.#.###.#./.#####.#.', lupa='.####.../#....#../#....#../#....#../.####.#./.....###/......##', cand='..###../.#...#./.#...#./#######/###.###/###.###/#######',
  borra='...########/..#.......#/.#..#...#.#/#....#.#..#/#.....#...#/#....#.#..#/.#..#...#.#/..#.......#/...########', sube='....#..../...#.#.../..#...#../.#.....#./###...###/..#...#../..#...#../..#####..', avion='.....#...../.....#...../....###..../....###..../.#########./###########/#...###...#/....###..../.....#...../...#####...', intro='.......#/.......#/..#....#/.##....#/########/.##...../..#.....')
ICO = {k: v.split('/') for k, v in ICO.items()}
def ico(L, n, x, y, c, k=2): L.dib(x, y, ICO[n], {'#': c}, k)
def renglon(L, x, y, w, c=GR, h=8): L.caja(x, y, w, h, 4, c)

# ---- los iconos de la pantalla de inicio: 15 × 15 puntos de cuatro casillas
def _icono(f, dentro, c, redondo=False):
    L = Lienzo(60, 60); g = L.caja; r = 30 if redondo else 14; g(0, 0, 60, 60, r, c[1]); g(0, 0, 60, 57, r, c[0]); redondo or L.r(12, 0, 36, 2, c[2]); redondo and L.r(20, 0, 20, 2, c[2]); M = Lienzo(60, 60); dentro(M); m = redonda(60, 60, r); M.a[~m] = 0; L.pega(M.a, 0, 0); return L.a
def disco(L, x, y, r, c, k=3):
    for j in range(20):
        for i in range(20): math.hypot(i * k + k / 2 - x, j * k + k / 2 - y) <= r and L.r(i * k, j * k, k, k, c)
def brujula(L):
    disco(L, 30, 28.5, 23, '#ffffff'); disco(L, 30, 28.5, 19, '#3f8fe8'); [L.r(x, y, 3, 3, '#dff0ff') for x, y in ((27, 12), (30, 12), (27, 42), (30, 42), (12, 27), (45, 27))]
    for i in range(6): [L.r(30 + i * 3 - 3 * 0, 27 - i * 3 + j * 3, 3, 3, '#ff5a4e') for j in range(0, max(1, 4 - i // 1 if i < 3 else 1))]; [L.r(27 - i * 3, 27 + i * 3 - j * 3, 3, 3, '#fff6e2') for j in range(0, max(1, 4 - i if i < 3 else 1))]
def mundo_(L):
    disco(L, 30, 30, 24, '#ffffff'); disco(L, 30, 30, 20, '#3f8fe8'); [L.r(x, y, w, 3, '#69c46a') for x, y, w in ((18, 15, 15), (15, 18, 18), (15, 21, 15), (18, 24, 9), (33, 30, 12), (30, 33, 15), (30, 36, 12), (33, 39, 9), (18, 36, 6), (18, 39, 6))]
def sobre_(L): L.r(12, 18, 36, 27, '#ffffff'); [L.r(12 + i * 3, 18 + i * 3, 3, 3, '#7fb0e8') for i in range(6)]; [L.r(45 - i * 3, 18 + i * 3, 3, 3, '#7fb0e8') for i in range(6)]
def nota(L): L.r(24, 15, 3, 27, '#fff'+'fff'); L.r(39, 12, 3, 24, '#ffffff'); L.r(24, 12, 18, 6, '#ffffff'); L.r(18, 39, 9, 6, '#ffffff'); L.r(33, 33, 9, 6, '#ffffff')
def camara(L): L.caja(12, 18, 36, 27, 4, '#2a1b4e'); L.r(24, 12, 12, 6, '#2a1b4e'); disco(L, 30, 31, 9.5, '#cfe0ff'); disco(L, 30, 31, 6, '#3a62d8')
def hoja_(L): L.r(15, 15, 30, 33, '#ffffff'); L.r(15, 15, 30, 9, '#e0506a'); L.txt(30, 22, '14', T, 1, 'c')
def tiempo(L): disco(L, 24, 24, 11, '#ffd678'); [L.r(x, y, w, h, '#ffffff') for x, y, w, h in ((21, 33, 27, 12), (27, 27, 15, 9), (18, 36, 33, 9))]
def fotos(L): L.r(12, 15, 36, 30, '#8fd0ff'); disco(L, 39, 23, 5, '#ffd678'); [L.r(12 + i * 3, 42 - min(i, 8 - i) * 4 if i < 9 else 42, 3, min(i, 8 - i) * 4 + 3, '#3f9a5a') for i in range(9)]; [L.r(27 + i * 3, 45 - min(i, 7 - i) * 3 - 3, 3, min(i, 7 - i) * 3 + 3, '#2c7a4e') for i in range(7)]
def reloj_(L): disco(L, 30, 30, 21, '#fff6e2'); L.r(28, 16, 4, 15, T); L.r(30, 28, 12, 4, '#e0506a')
def cuentas(L): [L.r(15 + i * 11, 15 + j * 11, 8, 8, '#ffb84a' if i == 2 else '#ffffff') for i in range(3) for j in range(3)]
def recado(L): L.caja(12, 13, 36, 27, 8, '#ffffff'); [L.r(18 + i * 9, 25, 5, 5, '#3f9a5a') for i in range(3)]; L.r(18, 39, 6, 6, '#ffffff')
def voz(L): [L.r(x, y, w, h, '#ffffff') for x, y, w, h in ((15, 15, 9, 12), (18, 24, 9, 9), (24, 30, 9, 9), (30, 33, 12, 9), (36, 36, 9, 9))]
def mapa(L): L.r(12, 12, 36, 36, '#dff0c8'); L.r(12, 27, 36, 5, '#ffd678'); L.r(24, 12, 5, 36, '#ffffff'); disco(L, 37, 22, 7.5, '#e0506a'); L.r(35, 28, 4, 9, '#e0506a'); disco(L, 37, 22, 2.5, '#ffffff')
DIB = dict(brujula=(brujula, ('#eef3ff', '#a9b6d8', '#ffffff')), mundo=(mundo_, ('#eef3ff', '#a9b6d8', '#ffffff')), sobre=(sobre_, ('#4f8fe0', '#2c5aa8', '#a9d0ff')), nota=(nota, ('#e8567a', '#a32c56', '#ffa0b4')), camara=(camara, ('#cfd3e0', '#8f95ad', '#ffffff')), hoja=(hoja_, ('#fff1d8', '#cfa878', '#ffffff')), tiempo=(tiempo, ('#4a86d8', '#2c559f', '#9cc8ff')), fotos=(fotos, ('#fff6e2', '#cfa878', '#ffffff')), reloj=(reloj_, ('#2a2350', '#15102e', '#5a4f94')), cuentas=(cuentas, ('#3c3558', '#1f1a34', '#6f648f')), recado=(recado, ('#58c06a', '#2f7f4a', '#b0f0a8')), voz=(voz, ('#43b06a', '#23774a', '#9ce8a8')), mapa=(mapa, ('#7fc88a', '#3f8a5a', '#d0ffd0')))
_i = {}
def icono(n, redondo=False):
    if (n, redondo) not in _i:
        if n == 'rana': a = np.array(Image.open(os.path.join(JUEGO, 'app/icono/180.png')).convert('RGBA')); q = crece(encoge(a, 60, 60), 1); q[~redonda(60, 60, 30 if redondo else 14)] = 0; _i[n, redondo] = q
        else: f, c = DIB[n]; _i[n, redondo] = _icono(None, f, c, redondo)
    return _i[n, redondo]
RANA = np.array(Image.open(os.path.join(JUEGO, 'app/icono/180.png')).convert('RGBA'))

# ---- fondos de pantalla, a trazos
def papel(R, sem, lon=16):
    r = RNG(sem); w, h = 90, 195; u = np.linspace(0, len(R) - 1.01, h)[:, None] + (campo(w, h, 26, 5, sem, 3) - .5) * 1.5; k = np.clip(u, 0, len(R) - 1).round().astype(int); a = np.array([rgb(c) for c in R], np.uint8)[k]
    for _ in range(900): x, y, l = int(r.integers(-6, w)), int(r.integers(h)), 2 + int(r.integers(lon)); q = np.clip(k[y, max(0, min(w - 1, x))] + int(r.integers(-1, 2)), 0, len(R) - 1); a[y, max(0, x):x + l] = rgb(R[q])
    for _ in range(46): x, y = int(r.integers(w)), int(r.random() ** 1.6 * h * .62); a[y, x] = rgb(('#ffffff', '#cfe0ff', '#ffe6b0')[int(r.integers(3))])
    return crece(np.dstack([a, np.full((h, w), 255, np.uint8)]), 4)
FONDO = dict(iphone=papel(['#1b1f5e', '#232a78', '#313a92', '#4a47a0', '#6b4f9e', '#94588f', '#c0647a', '#e8826e', '#ffab6e'], 4), android=papel(['#06262f', '#083e46', '#0e545a', '#16787e', '#2f9a86', '#69b87a', '#a8cf78'], 9))
LUNA = lee(os.path.join(JUEGO, 'arte/cosmos.png')) if 'luna' not in PZ else arte('luna')

REJA = [24, 108, 192, 276]
SITIOS = dict(iphone=dict(nav=(108, 688), app=(276, 336)), android=dict(nav=(192, 664), app=(276, 566)))   # la esquina de cada icono que se toca
def estado(L, so, c='#ffffff', avion=0., h=None):                              # la barra de arriba: hora, cobertura y batería
    y = 12 if so == 'iphone' else 4; L.txt(32 if so == 'iphone' else 14, y - (0 if so == 'iphone' else 0), '20:00', c); x = 262 if so == 'iphone' else 268
    if avion >= 1: ico(L, 'avion', x + 14, y + 4, '#ffd678', 2)
    else: [L.r(x + i * 5, y + 16 - i * 4, 3, 5 + i * 4, c) for i in range(4)]; [L.r(x + 26 + 2 * i, y + 5 + 4 * i, 18 - 4 * i, 3, c) for i in range(3)]; L.r(x + 33, y + 17, 4, 4, c)
    L.caja(x + 50, y + 5, 26, 14, 4, c); L.r(x + 52, y + 7, 22, 10, '#00000060'); L.r(x + 53, y + 8, 16, 8, c); L.r(x + 77, y + 9, 2, 6, c)
def inicio(so, t=0., nueva=0., avion=0., hueco=None):                          # nueva: de 0 a 1, cómo cae el icono de la rana en su sitio
    L = Lienzo(ANCHO, ALTO); L.pega(FONDO[so], 0, 0); red = so == 'android'
    if so == 'iphone':
        L.caja(22, 58, 316, 156, 22, '#0b1033d0'); q = encoge(LUNA, 100, 100); L.pega(q, 222, 86); L.txt(40, 72, 'Salamanca', '#ff9d6e'); L.txt(40, 98, '4°', '#fffdf2', 3); [L.r(x, y, 2, 2, '#ffffff') for x, y in ((190, 84), (206, 178), (168, 132), (318, 72), (212, 104), (176, 196))]
        for i, n in enumerate(['sobre', 'hoja', 'fotos', 'camara', 'tiempo', 'reloj', 'mapa']): L.pega(icono(n), REJA[i % 4], 236 + 100 * (i // 4))
        L.caja(12, 676, 336, 84, 26, '#ffffff48'); [L.pega(icono(n), REJA[i], 688) for i, n in enumerate(['voz', 'brujula', 'recado', 'nota'])]
        L.caja(120, 769, 120, 5, 2, '#ffffff')
    else:
        L.txt(180, 86, '20:00', '#f2ffe8', 5, 'c'); L.txt(180, 214, 'Salamanca, 4 °C', '#d8f0c8', 1, 'c')
        for i, n in enumerate(['fotos', 'tiempo', 'hoja', 'mapa', 'cuentas', 'reloj', 'nota']): L.pega(icono(n, red), REJA[i % 4], 466 + 100 * (i // 4))
        [L.pega(icono(n, red), REJA[i], 664) for i, n in enumerate(['voz', 'recado', 'mundo', 'camara'])]; L.caja(130, 768, 100, 4, 2, '#ffffff')
    if nueva > 0:
        x, y = SITIOS[so]['app']; q = lim(nueva); z = 1 if nueva >= 1 else .2 + .8 * muelle(q * .8, 11, .42); w = max(2, round(60 * z)); B = cv2.resize(icono('rana', red), (w, w), interpolation=cv2.INTER_NEAREST) if w != 60 else icono('rana', red); L.pega(B, x + 30 - w / 2, y + 30 - w / 2, lim(q * 6))
    estado(L, so, avion=avion); so == 'iphone' and isla(L); so == 'android' and L.caja(172, 9, 16, 16, 8, '#05060f'); return L
def isla(L): L.caja(130, 9, 100, 28, 14, '#05060f')

# ---- el navegador
FILAS = ['qwertyuiop', 'asdfghjklñ', 'zxcvbnm']
def tecla(c):                                                                 # el sitio de cada tecla
    for j, f in enumerate(FILAS):
        if c in f: i = f.index(c); return (8 + 35 * i if j < 2 else 60 + 35 * i, 514 + 50 * j, 30, 42)
    return {'.': (222, 664, 38, 42), 'ir': (266, 664, 86, 42), '123': (8, 664, 62, 42), ' ': (76, 664, 140, 42), 'sube': (8, 614, 44, 42), 'borra': (308, 614, 44, 42)}[c]
def teclado(L, so, y0=0, pulsa=None, u=0.):
    ios = so == 'iphone'; f, k, b, s = ('#b9b4d2', '#fff9ec', '#d8d2e6', '#8f88b0') if ios else ('#cfe0cf', '#fbfff2', '#b4ccb6', '#8fae96'); L.r(0, 502 + y0, 360, 300, f); L.r(0, 502 + y0, 360, 2, '#e6e2f2' if ios else '#e8f4e4')
    for c in ''.join(FILAS) + '.': x, y, w, h = tecla(c); p = c == pulsa and u < 1; L.boton(x, y + y0 - (6 if p else 0), w, h, 7, '#ffcf66' if p else k, None, '#a8702c' if p else s); L.txt(x + w / 2 + 1, y + y0 + 6 - (6 if p else 0), c, T, 1, 'c')
    for c in ('123', ' ', 'sube', 'borra'): x, y, w, h = tecla(c); L.boton(x, y + y0, w, h, 7, k if c == ' ' else b, None, s); c == '123' and L.txt(x + w / 2, y + y0 + 7, c, T, 1, 'c'); c in ICO and ico(L, c, x + w / 2 - len(ICO[c][0]), y + y0 + 21 - len(ICO[c]), T)
    x, y, w, h = tecla('ir'); L.boton(x, y + y0, w, h, 7 if ios else 21, BL if ios else '#2f8f5b', None, '#22367f' if ios else '#1c5a3a'); L.txt(x + w / 2, y + y0 + 7, 'ir', '#ffffff', 1, 'c') if ios else ico(L, 'intro', x + w / 2 - 8, y + y0 + 14, '#ffffff')
    ios and L.caja(120, 769 + y0, 120, 5, 2, T); not ios and L.caja(130, 768 + y0, 100, 4, 2, T)
def vacia(L, so, y0):                                                         # la pestaña nueva, antes de escribir nada
    c, d = ('#e9e2f0', '#d5cbe0') if so == 'iphone' else ('#e2eee0', '#c8dcc8'); L.r(0, y0, 360, 780, c)
    for i in range(8): x, y = REJA[i % 4], y0 + 60 + 96 * (i // 4); L.caja(x, y, 60, 60, 14, d); L.caja(x + 8, y + 68, 44, 8, 4, d)
    [L.caja(24, y0 + 268 + 74 * i, 312, 60, 14, d) for i in range(4)]
def barra(L, so, s=1.):                                                        # la barra del navegador; s: 0 escribiendo, 1 con la página abierta. Devuelve dónde va la dirección (x, y, casillas de 2 px por punto)
    if so == 'iphone':
        if s > .5: q = lim((s - .5) * 2); [(L.boton(x + 23 * (1 - q), 720 + 23 * (1 - q), 46 * q, 46 * q, 23, PA, '#ffffff', '#8d7aa8')) for x in (12, 302)]; q >= .9 and (ico(L, 'atras', 29, 736, T), ico(L, 'puntos', 317, 741, T))
        x, y, w, h = (mez(a, b, s) for a, b in ((10, 64), (440, 720), (340, 232), (54, 46))); L.boton(x, y, w, h, h / 2, PA, '#ffffff', '#8d7aa8'); s >= 1 and L.caja(120, 771, 120, 5, 2, '#ffffff'); return mez(29, 79, s), mez(451, 730, s), mez(1.5, 1, s)
    L.r(0, 32, 360, round(mez(62, 54, s)), '#dfeedd'); L.r(0, round(mez(94, 86, s)), 360, 2, '#a8c4ac')
    if s > .6: ico(L, 'casa', 14, 51, T); L.caja(280, 47, 26, 26, 6, T); L.caja(283, 50, 20, 20, 4, '#dfeedd'); L.txt(294, 47, '1', T, 1, 'c'); ico(L, 'menu', 330, 51, T)
    x, y, w, h = (mez(a, b, s) for a, b in ((8, 42), (36, 38), (344, 226), (54, 42))); L.boton(x, y, w, h, h / 2, '#fbfff2', None, '#a8c4ac'); return mez(29, 54, s), mez(47, 46, s), mez(1.5, 1, s)
# ---- lo que se abre encima. a: cuánto ha salido, de 0 a 1
def velo(L, a): a > 0 and L.r(0, 0, ANCHO, ALTO, '#05061c%02x' % round(140 * lim(a)))
def marca(L, x, y, w, h, r, u, c='#ffcf66'): u < 1 and L.caja(x, y, w, h, r, c + '%02x' % round(210 * (1 - lim(u))))          # destello del botón recién tocado
SI = {'puntos': (302, 720, 46, 46, 23), 'compartir': (149, 537, 198, 42, 18), 'anadir': (14, 456, 332, 50, 10), 'listo': (258, 76, 88, 40, 20), 'instalar': (240, 350, 106, 42, 21), 'propuesta': (6, 102, 348, 50, 12)}      # dónde está cada cosa que se toca: x, y, ancho, alto y esquina
def menu(L, a, u=9):                                                          # lo que sale de los tres puntos
    if a <= 0: return
    h = round(180 * a); M = Lienzo(204, 180); M.boton(0, 0, 204, 178, 22, PA, '#ffffff', '#8d7aa8'); marca(M, 3, 5, 198, 42, 18, u, '#ffcf66'); ico(M, 'comparte', 18, 15, BL); M.txt(48, 14, 'Compartir', T)
    for i, w in enumerate((104, 82, 120)): M.r(14, 50 + 42 * i, 176, 2, '#eadfca'); M.caja(18, 62 + 42 * i, 18, 18, 5, GR); renglon(M, 48, 67 + 42 * i, w)
    L.pega(M.a[180 - h:] if h < 180 else M.a, 146, 712 - h, lim(a * 2))
def cabeza(M, x, y): M.pega(redondea(RANA, 52, 12), x, y); M.txt(x + 64, y, 'Eppur si croa', T)
_r = {}
def redondea(a, w, r):
    if (w, r) not in _r: q = encoge(a, w, w); q[~redonda(w, w, r)] = 0; _r[w, r] = q
    return _r[w, r]
def comparte(L, a, sube=0., u=9):                                             # la hoja de compartir; sube: cuánto se ha bajado por ella, de 0 a 1
    if a <= 0: return
    velo(L, a); M = Lienzo(360, 540); M.boton(0, 0, 360, 560, 26, '#f3eaf4', '#ffffff'); y = round(12 - 166 * sube)
    for i in range(5): M.caja(18 + 70 * i, 84 + y, 50, 50, 25, ('#d8c8ea', '#f0cfc0', '#c8dcf0', '#d0e6c8', '#f0e0b8')[i]); renglon(M, 23 + 70 * i, 142 + y, 40)
    for i in range(5): M.caja(18 + 70 * i, 172 + y, 50, 50, 13, ('#a9d0a8', '#a8c4ec', '#eab0b4', '#c4b0e4', '#ecd09a')[i]); renglon(M, 23 + 70 * i, 230 + y, 40)
    M.caja(14, 256 + y, 332, 300, 16, '#fffdf7')
    for i, w in enumerate((92, 176, 0, 134, 158, 110)):
        q = 256 + y + 50 * i; i and M.r(56, q, 290, 2, '#ece2ee')
        if w: M.caja(28, q + 16, 18, 18, 5, GR); renglon(M, 58, q + 21, w)
        else: marca(M, 14, q, 332, 50, 10, u); ico(M, 'suma', 28, q + 16, BL); M.txt(57, q + 15, 'Añadir a pantalla de inicio', T)
    M.caja(0, 0, 360, 72, 26, '#ffffff'); M.r(0, 30, 360, 42, '#ffffff'); M.r(0, 72, 360, 2, '#ddd0e4'); cabeza(M, 14, 12); renglon(M, 78, 44, 150); M.caja(312, 18, 34, 34, 17, '#e6dcee'); ico(M, 'no', 321, 29, '#6b5a88'); L.pega(M.a, 0, round(780 - 526 * a))
def anade(L, a, u=9):                                                         # la última: nombre, «Abrir como app web» y «Añadir»
    if a <= 0: return
    velo(L, a); M = Lienzo(360, 730); M.boton(0, 0, 360, 760, 26, '#f3eaf4', '#ffffff'); renglon(M, 18, 32, 70, '#b9abc8', 10); M.boton(258, 16, 88, 40, 20, BL, '#6f93ff', '#22367f'); marca(M, 258, 16, 88, 40, 20, u, '#ffffff'); M.txt(302, 23, 'Añadir', '#ffffff', 1, 'c')
    M.txt(180, 74, 'Añadir a pantalla de inicio', T, 1, 'c'); M.caja(14, 112, 332, 88, 18, '#fffdf7'); M.pega(redondea(RANA, 64, 15), 26, 124); M.txt(104, 126, 'Eppur si croa', T); M.txt(104, 156, WEB, '#8a7aa6'); M.caja(14, 216, 332, 56, 18, '#fffdf7'); M.txt(28, 231, 'Abrir como app web', T); M.caja(280, 230, 54, 28, 14, '#4fb861'); M.caja(308, 232, 24, 24, 12, '#ffffff'); renglon(M, 28, 288, 270); renglon(M, 28, 304, 214); L.pega(M.a, 0, round(780 - 720 * a))
CAP = None
def instala(L, a, u=9, gira=-1.):                                             # la hoja de Android, con las capturas de verdad
    global CAP
    if a <= 0: return
    if CAP is None: CAP = [np.array(Image.open(os.path.join(JUEGO, f'app/capturas/{n}.png')).convert('RGBA')) for n in ('portada', 'ruleta', 'salto')]
    velo(L, a); M = Lienzo(360, 460); M.boton(0, 0, 360, 490, 28, '#fbfff2', '#ffffff'); M.caja(156, 9, 48, 5, 2, '#a8bca8'); M.pega(redondea(RANA, 58, 15), 16, 28); M.txt(88, 28, 'Eppur si croa', T); M.txt(88, 64, WEB, '#5f7f68')
    M.boton(240, 20, 106, 42, 21, '#2f8f5b' if gira < 0 else '#8fbfa0', '#6fd08a' if gira < 0 else None, '#1c5a3a' if gira < 0 else None); marca(M, 240, 20, 106, 42, 21, u, '#ffffff')
    if gira < 0: M.txt(293, 28, 'Instalar', '#ffffff', 1, 'c')
    else: [M.caja(270 + 18 * i, 37, 9, 9, 4, '#ffffff' if int(gira * 5) % 3 == i else '#d8eedc') for i in range(3)]
    M.r(16, 102, 328, 2, '#d5e4d2'); renglon(M, 18, 116, 300, '#c0d2c0'); renglon(M, 18, 132, 236, '#c0d2c0')
    for i, c in enumerate(CAP): h = round(150 * c.shape[0] / c.shape[1]); q = encoge(c, 150, h); q[~redonda(150, h, 12)] = 0; M.pega(q, 16 + 160 * i, 154)
    L.pega(M.a, 0, round(780 - 450 * a))
_v = []
def aviso(L, so, a):                                                          # «Modo avión», en el hueco libre de la pantalla
    if a <= 0: return
    if not _v: M = Lienzo(320, 74); M.boton(0, 0, 320, 70, 35, PA, '#ffffff', '#1a0f33'); M.dib(26, 15, ICO['avion'], {'#': '#e07a2e'}, 4); M.txt(84, 9, 'Modo avión', T, 2); _v.append(M.a)
    L.pega(_v[0], 20, (520 if so == 'iphone' else 318) + round(26 * (1 - a)), lim(a * 1.4))
def propuesta(L, a, u=9):                                                     # en Android, lo que propone el navegador debajo de lo escrito
    if a <= 0: return
    M = Lienzo(360, 200); M.r(0, 0, 360, 200, '#f4faee'); marca(M, 6, 6, 348, 50, 12, u); M.caja(18, 17, 26, 26, 13, '#d0e4d0'); M.dib(25, 24, ICO['lupa'], {'#': '#2f8f5b'}, 2); M.txt(58, 18, WEB, T); [(M.r(58, 58 + 46 * i, 290, 2, '#dfeadb'), M.caja(18, 68 + 46 * i, 26, 26, 13, '#dfeadb'), renglon(M, 58, 77 + 46 * i, (150, 196, 120)[i], '#c4d6c4')) for i in range(3)]; L.pega(M.a[:round(200 * a)], 0, 96)
