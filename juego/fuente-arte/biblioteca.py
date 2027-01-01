# La Biblioteca Antigua de la Universidad: la sala de estanterías con su galería, los sobres, los marcos y el dorso de las cartas y las tapas de los ocho libros.
#   python3 biblioteca.py muestra.png     la enseña junta; arma.py (o «python3 biblioteca.py --pon») guarda las dos hojas y apunta sus piezas en arte.js
import sys, os, json, re; from pincel import *
MAD = ['#140a14', '#24111a', '#3a1c20', '#552c26', '#74402e', '#94583a', '#b57648', '#d69c62', '#f2c88c']; ORO = ['#3a1a2c', '#6b2f3e', '#94473c', '#c06a3a', '#e8963e', '#ffc257', '#ffe08a', '#fff4c4']
PER = ['#5c4636', '#86684a', '#ac8a60', '#cbab7c', '#e2c99a', '#f3e2ba']; CUE = [['#3a1218', '#64202a', '#8c3436', '#b4564a'], ['#14243c', '#22405c', '#35607c', '#5c8ca0'], ['#1c3022', '#305038', '#4c7450', '#7c9c6c'], ['#3c2410', '#68401c', '#94622e', '#c08c48']]
PIE = ['#3a2a44', '#5a4458', '#7e6468', '#a4877a', '#c8aa8c', '#e6cda4', '#fbeac4']
mez = lambda a, b, u: '#%02x%02x%02x' % tuple(int(round(p + (q - p) * u)) for p, q in zip(rgb(a), rgb(b)))
osc = lambda c, u: mez(c, '#0c0818', u)

# ---------------------------------------------------------------- la sala: 480 × 150, de frente, y se repite en espejo
W, H = 480, 150; SUE = 120                                          # dónde empieza el suelo
def libros(t, x0, x1, y1, alto, r, luz):                            # una balda llena: pergamino casi todo, algún cuero, y huecos donde alguno se ha caído
    x = x0
    while x < x1:
        q = r.random(); w = int(min(x1 - x, r.choice([2, 2, 3, 3, 4, 5]))); 
        if w < 2: break
        if q < .05: x += w; continue
        h = int(alto - r.integers(0, 4)); R = PER if q < .74 else CUE[r.integers(0, 4)]; k = len(R) - 1; lu = luz(x, y1)
        b = max(0, min(k, round(k * (.34 + .52 * lu) + r.normal(0, .5))))
        if q > .95 and w < 4 and x + 9 < x1:                       # uno tumbado sobre los demás
            for j in range(h): [t.px(x + i + j * .42, y1 - 1 - j, R[max(0, b - (i == w - 1))]) for i in range(w)]
            x += w + 5; continue
        t.b(x, y1 - h, w, h, R[b]); t.b(x, y1 - h, 1, h, R[min(k, b + 1)]); t.b(x + w - 1, y1 - h, 1, h, R[max(0, b - 2)]); t.b(x, y1 - h, w, 1, R[min(k, b + 1)] if lu > .3 else R[b])
        if w > 2:
            if R is PER:                                           # el título a tinta, de arriba abajo
                for j in range(h - 5): r.random() < .55 and t.px(x + 1 + (w > 4 and r.random() < .5), y1 - h + 2 + j, PER[max(0, b - 2)])
            else: [t.b(x + 1, y1 - h + j, w - 2, 1, ORO[3 + (lu > .5)]) for j in (2, h // 2, h - 3)]
        x += w
def modulo(t, x0, w, y0, y1, baldas, r, luz):                       # un cuerpo de estantería con sus baldas
    t.b(x0, y0, w, y1 - y0, MAD[1]); alto = (y1 - y0) / baldas
    for b in range(baldas):
        by = int(round(y0 + (b + 1) * alto)) - 1; libros(t, x0 + 1, x0 + w - 1, by, int(alto) - 3, r, luz); lu = luz(x0 + w / 2, by); t.b(x0, by, w, 1, MAD[min(8, 4 + round(3 * lu))]); t.b(x0, by + 1, w, 1, MAD[2])
        for i in range(w): r.random() < .55 and t.px(x0 + i, by + 2, MAD[1])
def pilastra(t, x, y0, y1, r, luz, w=9):                            # madera tallada: fuste, hojas enroscadas, capitel y basa
    for j in range(int(y0), int(y1)):
        lu = luz(x + w / 2, j)
        for i in range(w): u = i / (w - 1); k = 2.6 + 3.4 * lu + 1.5 * math.exp(-((u - .28) / .2) ** 2) - 1.9 * (u > .8) + r.normal(0, .35); t.px(x + i, j, MAD[int(np.clip(round(k), 1, 8))])
    for j in range(int(y0) + 9, int(y1) - 8, 7):                     # la talla del fuste
        lu = luz(x, j); c = MAD[min(8, 5 + round(3 * lu))]; s = MAD[2]
        for i, d in ((2, 1), (3, 0), (4, 0), (5, 1), (6, 2), (5, 3), (4, 4), (3, 3), (4, 2)): t.px(x + i, j + d + 1, s); t.px(x + i, j + d, c)
    for d, h, k in ((0, y0, 3), (0, y1 - 5, 5)):
        lu = luz(x, h); t.b(x - 1, h, w + 2, k, MAD[min(8, 4 + round(2.5 * lu))]); t.b(x - 1, h, w + 2, 1, MAD[min(8, 6 + round(2 * lu))]); t.b(x - 1, h + k - 1, w + 2, 1, MAD[2])
    lu = luz(x, y0 + 5); [t.px(x + i, y0 + 3 + abs(i - 4) // 2, ORO[3 + round(2 * lu)]) for i in range(1, 8)]
def cornisa(t, y, r, luz, h=6, oro=True):
    for j in range(h):
        for x in range(W): lu = luz(x, y); k = [7, 6, 5, 3, 4, 2, 1, 1][min(7, j)] - 2.4 + 3 * lu + r.normal(0, .3); t.px(x, y + j, MAD[int(np.clip(round(k), 1, 8))])
    if oro:
        for x in range(0, W, 6): lu = luz(x, y); t.px(x + 2, y + 3, ORO[2 + round(3 * lu)]); t.px(x + 3, y + 3, ORO[1 + round(3 * lu)]); t.px(x + 2, y + 4, MAD[2])
def sala():
    t = Tela(W, H, MAD[1]); r = RNG(11); VENT = (160, 240, 320)       # dos ventanales y, en medio, la puerta; la luz de la sala sale de ellos y de las velas de la mesa
    def luz(x, y): return float(np.clip(.16 + .74 * math.exp(-((x - 240) / 92) ** 2 - ((y - 104) / 58) ** 2) + .30 * math.exp(-((x - 160) / 50) ** 2) + .30 * math.exp(-((x - 320) / 50) ** 2) - .0016 * max(0, 60 - y) * 2, 0, 1))
    # la bóveda: cañón de piedra clara, con lunetos y nervios
    Y, X = t.Y, t.X; n = campo(W, H, 16, 3, 5, 3); B = Y < 27; u = (X % 80) / 80; arco = np.abs(u - .5) * 2; k = 1.2 + 2.4 * (1 - arco ** 2) * (Y / 27) + 1.6 * np.exp(-((X - 240) / 120) ** 2) * (Y / 27) + (n - .5) * 2.4
    t.tonos(B, np.clip(np.round(k), 0, 5), ['#1c1436', '#2c2048', '#44305a', '#63486a', '#8a6878', '#b08c88']); t.trazos(B, 420, (3, 11), (-.12, .12), ['#2c2048', '#44305a', '#3a2a52', '#63486a'], 7)
    for c in range(0, W + 80, 80):
        for j in range(27):
            for m in (-1, 1): d = 40 * (1 - math.sqrt(max(0, 1 - ((27 - j) / 30) ** 2))); x = c + m * d; lu = luz(x, 30); t.px(x, j, PIE[2 + round(3 * lu)]); t.px(x + 1, j, PIE[1])
        for j in range(19): x = c + 40; lu = luz(x, 30); j < 19 and t.px(x - 20 + j, 27 - j * 1.2, PIE[1 + round(2 * lu)]); t.px(x + 20 - j, 27 - j * 1.2, PIE[1 + round(2 * lu)])
    cornisa(t, 26, r, luz, 5)
    # el piso de arriba, la galería con su baranda y el piso de abajo
    P = list(range(-4, W, 40))
    for a in P: modulo(t, a + 9, 31, 31, 63, 3, r, luz)
    cornisa(t, 72, r, luz, 6)
    for a in P: modulo(t, a + 9, 31, 78, SUE - 4, 3, r, luz)
    t.b(0, SUE - 4, W, 4, MAD[2]); [t.px(x, SUE - 4, MAD[min(8, 4 + round(4 * luz(x, 110)))]) for x in range(W)]
    for a in P: pilastra(t, a, 30, 63, r, luz); pilastra(t, a, 77, SUE - 1, r, luz)
    # la baranda: balaustres torneados, con el hueco oscuro detrás
    t.b(0, 63, W, 9, MAD[1])
    for x in range(1, W, 5):
        for j, w in enumerate((1, 2, 3, 3, 2, 1, 2, 3)): lu = luz(x, 66); t.b(x - w // 2 + 1, 64 + j, w, 1, MAD[min(8, 3 + round(4 * lu))]); t.px(x - w // 2 + 1, 64 + j, MAD[min(8, 5 + round(3 * lu))])
    for x in range(W): lu = luz(x, 62); t.px(x, 62, MAD[min(8, 6 + round(2 * lu))]); t.px(x, 63, MAD[min(8, 4 + round(3 * lu))]); t.px(x, 71, MAD[min(8, 3 + round(3 * lu))])
    # los ventanales, con la noche fuera: derrame de piedra, plomos y la luna entrando
    for cx in (VENT[0], VENT[2]):
        for m, c0, c1 in ((15, PIE[2], PIE[4]), (13, PIE[1], PIE[3]), (11, MAD[1], MAD[1])):
            M = (np.abs(X - cx) < m) & (Y > 47 + (15 - m)) & (Y < 113 - (15 - m)) | (np.hypot(X - cx, Y - 47 - (15 - m) * 0) < m) & (Y <= 48 + (15 - m)); t.pon(M, c0); t.pon(M & (X < cx), c1 if m > 11 else c0)
        M = ((np.abs(X - cx) < 10) & (Y > 47) & (Y < 108)) | ((np.hypot(X - cx, Y - 47) < 10) & (Y <= 48)); q = eq(campo(W, H, 12, 3, int(cx), 3)); t.tonos(M, np.clip(np.round((Y - 38) / 70 * 4 + (q - .5) * 2), 0, 4), ['#101a4c', '#1a2a6c', '#284090', '#3c5cb0', '#6484cc'])
        rr = RNG(int(cx)); [t.px(cx - 9 + rr.integers(0, 18), 42 + rr.integers(0, 50), '#ffffff' if rr.random() < .5 else '#a9b8ff') for _ in range(16)]
        if cx < 240: t.pon((np.hypot(X - cx - 2, Y - 58) < 5) & M, '#fff3cf'); t.pon((np.hypot(X - cx - 4, Y - 57) < 4.6) & (np.hypot(X - cx - 2, Y - 58) < 5), '#c9b98e')
        t.b(cx - .5, 38, 1, 70, '#1a1430'); [t.b(cx - 10, y, 20, 1, '#1a1430') for y in (54, 68, 82, 96)]; t.b(cx - 15, 108, 30, 2, PIE[5]); t.b(cx - 15, 110, 30, 3, PIE[2])
        t.filo(np.abs(X - cx) < 16, 1, 0, PIE[1], .0)
    # la puerta del fondo, de nogal, con su frontón y la cartela
    cx = 240
    for m, c in ((21, MAD[2]), (19, MAD[6]), (17, MAD[4]), (14, MAD[1])): t.b(cx - m, 78 + (21 - m), 2 * m, SUE - 78 - (21 - m), c)
    for j in range(13): w = 24 - j * 1.9; lu = 1; t.b(cx - w, 77 - j, 2 * w, 1, MAD[5 if j else 3]); t.px(cx - w, 77 - j, MAD[8]); t.px(cx + w - 1, 77 - j, MAD[3])
    t.pon(np.hypot(X - cx, Y - 71) < 4.3, ORO[3]); t.pon(np.hypot(X - cx, Y - 71) < 3.2, ORO[5]); t.px(cx - 1, 70, ORO[7]); t.px(cx, 71, ORO[2]); t.px(cx + 1, 72, ORO[2])
    for a in (-13, 1):
        t.b(cx + a, 86, 12, SUE - 87, MAD[4]); t.trazos((X > cx + a) & (X < cx + a + 12) & (Y > 86) & (Y < SUE - 1), 60, (3, 9), (1.4, 1.75), [MAD[3], MAD[5], MAD[4]], 30 + a)
        for y, h in ((88, 9), (100, 16)): t.b(cx + a + 2, y, 8, h, MAD[2]); t.b(cx + a + 3, y + 1, 7, h - 1, MAD[5]); t.b(cx + a + 3, y + 1, 6, h - 2, MAD[4]); t.px(cx + a + 4, y + 2, MAD[7])
    t.px(cx - 2, 99, ORO[6]); t.px(cx + 1, 99, ORO[6])
    # el suelo: tarima en perspectiva, con el brillo de las velas y de la luna
    G = Y >= SUE; n = eq(campo(W, H, 26, 1.6, 21, 3)); k = 2.2 + (n - .5) * 2.6 + 2.6 * np.exp(-((X - 240) / 88) ** 2) * (1 - (Y - SUE) / 44) + 1.0 * np.exp(-((X - 160) / 30) ** 2) + 1.0 * np.exp(-((X - 320) / 30) ** 2); t.tonos(G, np.clip(np.round(k), 1, 7), MAD)
    for j, y in enumerate((SUE, SUE + 2, SUE + 6, SUE + 12, SUE + 20)): [RNG(j * 999 + x).random() < .85 and t.px(x, y, MAD[1 + (j > 2)]) for x in range(W)]
    for b in range(-40, 41): x0 = 240 + b * 15; [t.px(x0 + b * (y - SUE) * .55, y, MAD[1]) for y in range(SUE, H) if RNG(b * 77 + y + 9900).random() < .5]
    return t
def mesa():                                                        # la mesa de nogal, vista un poco desde arriba, con su tapete
    w, h = 116, 40; t = Tela(w, h); r = RNG(5)
    for j in range(13): a = 9 - j * .7; lu = j / 13; [t.px(x, j, MAD[int(np.clip(round(4.4 + 2.2 * math.exp(-((x - 58) / 42) ** 2) + r.normal(0, .5) - lu * .6), 2, 8))]) for x in range(int(a), int(w - a))]
    M = t.solido(); t.trazos(M, 90, (6, 20), (-.03, .03), [MAD[5], MAD[6], MAD[4]], 3)
    for j in range(2, 11): a = 28 - j * .7; [t.px(x, j, ['#6a1c30', '#842a3a', '#a03e44', '#5a1628'][int(np.clip(round(1 + 1.4 * math.exp(-((x - 58) / 26) ** 2) + r.normal(0, .5)), 0, 3))]) for x in range(int(a), int(w - a))]; t.px(a, j, ORO[4]); t.px(w - a - 1, j, ORO[3])
    for x in range(28, 89): t.px(x, 2, ORO[3]); t.px(x - 0, 10, ORO[4 + (x % 3 == 0)]) if 23 < x < 93 else None
    for x in range(1, w - 1): t.px(x, 13, MAD[8 if 30 < x < 86 else 7]); [t.px(x, 14 + j, MAD[int(np.clip(round(5.2 - j * .7 + 1.2 * math.exp(-((x - 58) / 40) ** 2) + r.normal(0, .35)), 1, 8))]) for j in range(7)]
    for x in range(8, w - 8, 9): [t.px(x + i, 16 + j, MAD[c]) for i, j, c in ((0, 1, 7), (1, 0, 8), (2, 0, 8), (3, 1, 7), (4, 2, 3), (3, 3, 2), (2, 2, 6), (1, 2, 6))]
    for x in (5, w - 14):                                            # las patas, torneadas
        for j in range(19): m = (4, 4, 3, 2, 3, 4, 4, 3, 2, 2, 3, 4, 3, 2, 2, 3, 4, 4, 4)[j]; [t.px(x + 4 + i, 21 + j, MAD[int(np.clip(round(5.4 - abs(i + 1.4) * .9), 1, 7))]) for i in range(-m, m + 1)]
    return t
def velon():                                                       # el velón de la mesa; la llama la pone el programa
    t = Tela(9, 22)
    for j, m in enumerate((0, 1, 1, 1, 1, 1, 1, 3, 2, 1, 1, 2, 2, 1, 1, 1, 2, 3, 4)): y = 2 + j; C = ['#fff6da', '#f0dcb0', '#c8a884'] if j < 7 else [ORO[6], ORO[4], ORO[2]]; [t.px(4 + i, y, C[0 if i < 0 else 1 if i == 0 else 2]) for i in range(-m, m + 1)]
    t.px(4, 1, '#3a2a2a'); return t
def pie_globo():                                                   # el mueble de un «libro redondo»: aro de latón y trípode. La bola la pinta y la gira el programa
    t = Tela(38, 50); 
    for a in np.linspace(0, TAU_, 220): t.px(19 + 17.4 * math.cos(a), 18 + 17.4 * math.sin(a), ORO[int(np.clip(round(3.4 - 2.2 * math.cos(a - .9) * -1), 1, 6))])
    for j in range(36, 49): 
        for s in (-1, 1): x = 19 + s * (2 + (j - 36) * .95); t.b(x - 1, j, 3, 1, MAD[4]); t.px(x - 1, j, MAD[6]); t.px(x + 1, j, MAD[2])
        t.b(18, j, 3, 1, MAD[5]); t.px(18, j, MAD[7])
    t.b(11, 42, 17, 2, MAD[5]); t.b(11, 42, 17, 1, MAD[7]); t.b(16, 35, 7, 2, ORO[4]); t.b(16, 35, 7, 1, ORO[6]); [t.b(x, 48, 5, 2, MAD[3]) for x in (3, 17, 31)]; return t
TAU_ = 2 * math.pi

# ---------------------------------------------------------------- los sobres, de 104 × 76, por piezas: dentro caben las cartas a su tamaño
SW, SH = 114, 84
SOB = dict(c=(['#6e4a3a', '#a87c54', '#cfa673', '#e6c896', '#f4e0b8', '#fff3d8'], ['#3a1020', '#7a1c30', '#b03040', '#dc5a50', '#ff9a84']), l=(['#1a1140', '#2c1c64', '#43308c', '#5f48ac', '#8468cc', '#b49af0'], ['#4a2312', '#94473c', '#d98f4f', '#ffc257', '#fff0b0']))
RANA_ = ['.##..##.', '#oo##oo#', '#oo##oo#', '########', '##.##.##', '#.####.#', '########', '.######.']
def sello(t, cx, cy, C, R=9.5, sem=2):                              # lacre con la rana, de borde irregular
    a = np.arctan2(t.Y - cy, t.X - cx); d = np.hypot(t.X - cx, t.Y - cy); rr = R + 1.1 * np.sin(a * 5 + sem) + .7 * np.sin(a * 9 + 1)
    t.pon(corre(d < rr, 1, 1), '#1a0c18'); t.pon(d < rr, C[1]); t.pon((d < rr) & (t.X + t.Y < cx + cy - R * .9), C[3]); t.pon((d < rr) & (t.X + t.Y > cx + cy + R * .95), C[0]); t.pon(d < R - 2.2, C[0]); t.pon(d < R - 3.0, C[2])
    for j, f in enumerate(RANA_): [t.px(cx - 4 + i, cy - 4 + j, C[4] if c == '#' else C[1]) for i, c in enumerate(f) if c != '.']
    t.px(cx - R * .55, cy - R * .6, C[4]); t.px(cx - R * .55 + 1, cy - R * .6, C[4])
def sobre(tipo, parte):                                            # parte: 'dentro' (el interior y la solapa levantada), 'frente' (el cuerpo, que va por delante de las cartas), 'solapa' (cerrada, con su lacre)
    P, S = SOB[tipo]; t = Tela(SW, SH + 50); x0, y0, w, h = 4, 50, 104, 76; X, Y = t.X, t.Y; n = eq(campo(SW, SH + 50, 12, 2.4, 3 + len(tipo), 3)); C = x0 + w / 2
    caja = (X > x0) & (X < x0 + w) & (Y > y0) & (Y < y0 + h)
    if parte == 'dentro':
        sol = t.poli([(x0, y0 + 1), (C - 7, y0 - 45), (C + 7, y0 - 45), (x0 + w, y0 + 1)]); t.pon(corre(sol | caja, 1, 1), '#120a1c'); t.tonos(caja, np.clip(np.round(.4 + (n - .5) * 1.4), 0, 1), P); t.tonos(sol, np.clip(np.round(1.6 + (n - .5) * 2), 0, 3), P); t.filo(sol, 0, -1, P[4], .9); t.filo(sol, 1, 0, P[3], .6)
        for j in range(10): a = 44 - j * 4; [t.px(C - a + i, y0 - 2 - j * 3.9, P[3]) for i in range(0, 2 * a, 6)]                       # el forro, con su dibujo
        return t
    if parte == 'frente':
        t.pon(caja, P[3]); lo = np.minimum(X - x0, x0 + w - X) * .66; alto = (Y - y0); izq = (X < C) & (alto > lo * .98) & (alto < h - lo * .78); der = (X >= C) & (alto > lo * .98) & (alto < h - lo * .78); aba = alto >= h - lo * .78; arr = caja & (alto <= lo * .98)
        k = 3.1 + (n - .5) * 1.7 + 1.1 * (caja & izq) - .7 * (caja & der) + .35 * (caja & aba); t.tonos(caja, np.clip(np.round(k), 1, 5), P); t.a[arr] = 0
        for m, c in ((izq, 2), (der, 1)): t.filo(caja & m, 0, 1, P[c], .9)
        t.filo(caja & aba, 0, -1, P[5], .8); t.filo(caja & ~arr, 0, 1, P[0], 1); t.filo(caja & ~arr, 1, 0, P[1], .9); t.filo(caja & ~arr, -1, 0, P[1], .9); t.trazos(caja & ~arr, 90, (3, 9), (-.2, .2), [P[3], P[4], P[2]], 8)
        t.pon(corre(caja, 2, 2) & ~caja, '#120a1c'); return t
    sol = t.poli([(x0, y0), (x0 + w, y0), (C + 8, y0 + 48), (C - 8, y0 + 48)]); t.pon(corre(sol, 0, 2) & caja, osc(P[1], .25)); t.tonos(sol, np.clip(np.round(3.7 + (n - .5) * 1.5 - .6 * (X - C) / 52), 2, 5), P); t.filo(sol, 0, 1, P[1], 1); t.filo(sol, 0, -1, P[5], .9); t.trazos(sol, 34, (3, 9), (-.2, .2), [P[4], P[5], P[3]], 5)
    if tipo == 'l':                                                # en el lacrado, estrellas de oro y un hilo
        r = RNG(4); [(t.px(x, y, S[3]), r.random() < .4 and [t.px(x + a, y + b, S[2]) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))]) for x, y in ((x0 + 6 + r.integers(0, w - 12), y0 + 3 + r.integers(0, 30)) for _ in range(30)) if sol[min(SH + 49, int(y)), min(SW - 1, int(x))]]
    else:
        r = RNG(6); [t.px(C - 38 + i, y0 + 5 + (i // 9 % 2), P[1]) for i in range(76) if r.random() < .6]
    return t
def lacre(tipo, roto=0):
    t = Tela(32, 32); sello(t, 16, 16, SOB[tipo][1], 12)
    if roto:
        x = t.X + 1.6 * np.sin(t.Y * .9); t.a[(x < 15.5) if roto == 1 else (x >= 15.5)] = 0
    return t
def sobrecito(tipo):                                               # el mismo, tumbado sobre la mesa
    P, S = SOB[tipo]; t = Tela(30, 15)
    for j in range(13): a = 3 - j * .24; [t.px(x, j, P[int(np.clip(round(3.4 + (j < 7) * .6 - (x - 15) / 22 + RNG(j * 99 + x).normal(0, .35)), 1, 5))]) for x in range(int(a), int(30 - a))]
    for i in range(13): t.px(2 + i, 1 + i * .55, P[1]); t.px(27 - i, 1 + i * .55, P[1])
    [t.px(x, 13, P[0]) for x in range(0, 30)]; [t.px(x, 14, '#120a1c') for x in range(1, 30)]; X, Y = t.X, t.Y; t.pon(np.hypot(X - 15, (Y - 7.5) * 1.35) < 3.8, S[1]); t.pon(np.hypot(X - 15, (Y - 7.5) * 1.35) < 2.6, S[2]); t.px(14, 6, S[4]); return t

# ---------------------------------------------------------------- las cartas: 96 × 134, con la ventana de 84 × 96 en (6, 6) y la cartela debajo
CW, CH = 96, 134
GAMA = dict(d=['#2c1a14', '#5a3420', '#8e5a30', '#bf8646', '#e6b46a', '#fbe0a4'], l=['#1c2238', '#3a4664', '#647498', '#95a6c8', '#c6d4ee', '#f4f8ff'], a=['#3a1a14', '#7c3a18', '#c0701e', '#f0a830', '#ffd868', '#fff6c0'], s=['#1a0c3c', '#3c1c78', '#6e36b8', '#b45ce0', '#f29ae8', '#fff0ff'])
GLI = dict(d=['..#..#..#..', '...#...#...', '#...###...#', '.#.#####.#.', '...#####...', '#..#####..#', '...#####...', '.#.#####.#.', '#...###...#', '...#...#...', '..#..#..#..'],
           l=['....###....', '..#####....', '.####......', '.###.......', '####.......', '####.......', '####.......', '.###.......', '.####......', '..#####....', '....###....'],
           a=['....###....', '..#######..', '.##.....##.', '.#.......#.', '##..###..##', '##..###..##', '##..###..##', '.#.......#.', '.##.....##.', '..####.##..', '....#......'],
           s=['........###', '.......####', '......#####', '..#..####..', '.#..###....', '#..##...#..', '..##...#...', '.#...##....', '....#......', '..##.......', '.#.........'])
def marco(p):
    R = GAMA[p]; t = Tela(CW, CH); r = RNG(ord(p)); X, Y = t.X, t.Y; M = np.ones((CH, CW), bool); [M.__setitem__((slice(j, j + 1), slice(0, 3 - j)), False) or M.__setitem__((slice(j, j + 1), slice(CW - 3 + j, CW)), False) or M.__setitem__((slice(CH - 1 - j, CH - j), slice(0, 3 - j)), False) or M.__setitem__((slice(CH - 1 - j, CH - j), slice(CW - 3 + j, CW)), False) for j in range(3)]
    n = eq(campo(CW, CH, 9, 2.5, 3, 3)); d = np.minimum(np.minimum(X, CW - X), np.minimum(Y, CH - Y)); k = 2.4 + (n - .5) * 1.5 + 1.1 * ((CW - X) / CW + (CH - Y) / CH - 1); t.tonos(M, np.clip(np.round(k), 1, 4), R); t.pon(M & (d < 1), '#120a1c'); t.trazos(M & (d > 1), 130, (3, 9), (-.1, .1), R[2:4], 4)
    t.pon(M & (d > 1) & (d < 2) & ((X < CW / 2) | (Y < CH / 2)), R[4]); t.pon(M & (d > 1) & (d < 2) & ((X >= CW - 2) | (Y >= CH - 2)), R[1])
    def hueco(x, y, w, h): t.b(x - 1, y - 1, w + 2, h + 2, R[0]); t.b(x - 1, y + h, w + 2, 1, R[4]); t.b(x + w, y - 1, 1, h + 2, R[3])
    hueco(6, 6, 84, 96); hueco(6, 106, 84, 22); q = eq(campo(CW, CH, 14, 2, 8, 2)); C = (X > 6) & (X < 90) & (Y > 106) & (Y < 128); t.tonos(C, np.clip(np.round((q - .5) * 1.8), 0, 1), [mez(R[0], '#0c0818', .35), mez(R[0], R[1], .28)])
    for x, y, a, b in ((6, 6, 1, 1), (89, 6, -1, 1), (6, 101, 1, -1), (89, 101, -1, -1)):                                                # cantoneras
        for i in range(8):
            for j in range(8 - i): (i + j in (6, 7) or i < 2 or j < 2) and t.px(x + a * (i - 3), y + b * (j - 3), R[5 if i + j < 2 else 4 if (i < 2 or j < 2) else 2])
    [t.px(x, 3, R[5]) for x in range(20, 76, 7)]; [t.px(x, CH - 4, R[4]) for x in range(20, 76, 7)]; [(t.px(3, y, R[5]), t.px(CW - 4, y, R[2])) for y in range(22, 92, 7)]
    if p in 'as':
        for x in range(10, 86, 4): t.px(x, 104, R[5]); t.px(x + 1, 103, R[4]); t.px(x + 2, 104, R[3])
        for m in (-1, 1): [t.px(48 + m * (9 + i), 103 - round(3 * math.sin(i * .5)) * (i < 7), R[5]) for i in range(0, 13)]
    cx, cy = 47.5, 104; D = np.hypot(X - .5 - cx, Y - .5 - cy); t.pon(D < 8.6, '#120a1c'); t.pon(D < 7.8, R[3]); t.pon((D < 7.8) & (X + Y < cx + cy - 4), R[5]); t.pon((D < 7.8) & (X + Y > cx + cy + 7), R[1]); t.pon(D < 6.4, mez(R[0], '#0c0818', .3))
    for j, f in enumerate(GLI[p]): [t.px(cx - 5 + i, cy - 5 + j, R[5] if j < 5 else R[4]) for i, c in enumerate(f) if c == '#']
    a = t.a; a[6:102, 6:90][(D[6:102, 6:90] >= 8.6) & ~np.any([(np.hypot(0, 0) > 1) * np.zeros((96, 84), bool)], 0) & (np.all(a[6:102, 6:90, :3] == rgb(R[0]), -1))] = 0
    return t
def dorso(CH=134):                                                       # cuero azul con la bóveda de la Universidad en oro: el mismo para los ocho libros
    t = Tela(CW, CH); X, Y = t.X, t.Y; M = np.ones((CH, CW), bool); [M.__setitem__((slice(j, j + 1), slice(0, 3 - j)), False) or M.__setitem__((slice(j, j + 1), slice(CW - 3 + j, CW)), False) or M.__setitem__((slice(CH - 1 - j, CH - j), slice(0, 3 - j)), False) or M.__setitem__((slice(CH - 1 - j, CH - j), slice(CW - 3 + j, CW)), False) for j in range(3)]
    AZ = ['#0c1038', '#131a54', '#1c2870', '#28398c', '#3a50a8']; n = eq(campo(CW, CH, 8, 2.2, 13, 3)); cx, cy = 48, CH // 2; d = np.hypot(X - cx, (Y - cy) * .82); t.tonos(M, np.clip(np.round(2.5 + (n - .5) * 1.8 - d / 44), 0, 4), AZ); e = np.minimum(np.minimum(X, CW - X), np.minimum(Y, CH - Y)); t.pon(M & (e < 1), '#120a1c')
    for a, c in ((3, ORO[4]), (4, ORO[2]), (7, ORO[3])): t.pon((e > a) & (e < a + 1), c)
    for k in range(4):                                             # la rosa de los vientos, que también es un astrolabio
        for i in range(3, 27): a = k * math.pi / 2; w = max(0, (27 - i) * .17); [t.px(cx - .5 + math.cos(a) * i - math.sin(a) * v, cy - .5 + math.sin(a) * i + math.cos(a) * v, ORO[6] if v < 0 else ORO[3]) for v in np.arange(-w, w + .1, .5)]
        for i in range(3, 17): a = k * math.pi / 2 + math.pi / 4; w = max(0, (17 - i) * .16); [t.px(cx - .5 + math.cos(a) * i - math.sin(a) * v, cy - .5 + math.sin(a) * i + math.cos(a) * v, ORO[4] if v < 0 else ORO[2]) for v in np.arange(-w, w + .1, .5)]
    for R in (20, 30, 33):
        for a in np.linspace(0, TAU_, int(R * 9)): u = int(a / TAU_ * 72); (R != 20 or u % 2) and t.px(cx - .5 + R * math.cos(a), cy - .5 + R * math.sin(a), ORO[int(np.clip(round(3.6 + 1.5 * math.cos(a + 2.3)), 2, 6))])
    for u in range(36): a = u * TAU_ / 36; [t.px(cx - .5 + R * math.cos(a), cy - .5 + R * math.sin(a), ORO[5]) for R in ((31, 32) if u % 3 else (28, 29, 31, 32))]
    t.pon(np.hypot(X - cx, Y - cy) < 7.4, AZ[0]); t.pon(np.hypot(X - cx, Y - cy) < 6.6, ORO[3])
    for j, f in enumerate(RANA_): [t.px(cx - 4 + i, cy - 4 + j, ORO[7] if c == '#' else ORO[0]) for i, c in enumerate(f) if c != '.']
    r = RNG(3)
    for x0, y0 in ((15, 14 if CH < 134 else 18), (68, 14 if CH < 134 else 18), (15, CH - 30), (68, CH - 30)) if CH > 120 else ((12, 11), (70, 11), (12, CH - 24), (70, CH - 24)):
        P = [(x0 + r.integers(0, 15), y0 + r.integers(0, 12)) for _ in range(4)]
        for (a, b), (c, d_) in zip(P, P[1:]): L = max(abs(c - a), abs(d_ - b), 1); [i % 3 and t.px(a + (c - a) * i / L, b + (d_ - b) * i / L, ORO[2]) for i in range(int(L))]
        for a, b in P: t.px(a, b, ORO[7]); [t.px(a + i, b + j, ORO[4]) for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1))]
    for x, y, a, b in ((9, 9, 1, 1), (86, 9, -1, 1), (9, CH - 10, 1, -1), (86, CH - 10, -1, -1)): [t.px(x + a * i, y + b * j, ORO[5]) for i in range(6) for j in range(6) if i + j in (0, 5) or i * j == 0]
    return t

# ---------------------------------------------------------------- las tapas de los ocho libros, 46 × 58
LIB = dict(efemerides='#b8343c', cielo='#2f4fb0', astros='#5b3a9c', curvas='#1f7a6c', cuerpos='#b0622a', caos='#a8346c', particulas='#1f6f96', formulas='#2e5c46')
def tapa(k):
    c = LIB[k]; w, h = 46, 58; t = Tela(w, h); X, Y = t.X, t.Y; R = [mez(c, '#08061a', .72), mez(c, '#08061a', .46), mez(c, '#08061a', .2), c, mez(c, '#ffe6b0', .24), mez(c, '#ffe6b0', .46)]; M = (X > 1) & (X < 42) & (Y > 1) & (Y < 54); n = eq(campo(w, h, 6, 2.5, len(k) + 3, 3))
    t.b(5, 5, 39, 51, PER[1]); [t.b(42, 6 + j, 2, 1, PER[4 if j % 2 else 2]) for j in range(49)]; [t.b(5 + i, 54, 1, 2, PER[4 if i % 3 else 2]) for i in range(38)]; t.pon(corre(M, 1, 1) & ~M & (X < 43) & (Y < 55), R[0])           # las hojas asoman por el canto
    t.tonos(M, np.clip(np.round(2.9 + (n - .5) * 1.8 - (X - 22) / 40 - (Y - 28) / 60), 1, 4), R); t.trazos(M, 60, (2, 6), (-.3, .3), R[2:4], 3); t.b(1, 1, 5, 53, R[1]); t.b(6, 1, 1, 53, R[0]); t.b(2, 1, 1, 53, R[3]); t.b(1, 1, 41, 1, R[5]); t.b(1, 53, 41, 1, R[0])
    [t.b(1, y, 5, 1, ORO[4]) for y in (7, 9, 27, 45, 47)]; O = [ORO[3], ORO[5], ORO[7]]
    for x in range(9, 40): t.px(x, 4, O[1]); t.px(x, 51, O[0])
    for y in range(4, 52): t.px(9, y, O[1]); t.px(39, y, O[0])
    for a, b, i, j in ((9, 4, 1, 1), (39, 4, -1, 1), (9, 51, 1, -1), (39, 51, -1, -1)): [t.px(a + i * u, b + j * v, O[2]) for u, v in ((2, 2), (3, 2), (2, 3), (4, 2), (2, 4))]
    cx, cy = 24, 28; L = lambda P, q=1: [t.px(x, y, O[q]) for x, y in P]; seg = lambda a, b, q=1: [t.px(a[0] + (b[0] - a[0]) * i / 40, a[1] + (b[1] - a[1]) * i / 40, O[q]) for i in range(41)]; cir = lambda r, q=1, x=cx, y=cy, e=1, g=0: [t.px(x + r * math.cos(a) * math.cos(g) - r * e * math.sin(a) * math.sin(g), y + r * math.cos(a) * math.sin(g) + r * e * math.sin(a) * math.cos(g), O[q]) for a in np.linspace(0, TAU_, 160)]
    if k == 'efemerides': cir(10); cir(9.2, 0); [L([(cx + r * math.cos(a), cy + r * math.sin(a))], 2) for a in np.arange(12) * TAU_ / 12 for r in (11.5, 12.5, 13.5 if round(a * 12 / TAU_) % 3 == 0 else 12)]; seg((cx, cy), (cx, cy - 7), 2); seg((cx, cy), (cx + 5, cy + 3), 2)
    elif k == 'cielo':
        P = [(14, 17), (20, 21), (26, 20), (31, 25), (29, 34), (36, 36), (35, 28), (31, 25)]; [seg(a, b, 0) for a, b in zip(P, P[1:])]; [(L([(x, y)], 2), L([(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)], 1)) for x, y in P]; L([(16, 38), (20, 43), (33, 13), (13, 29), (27, 44)], 1)
    elif k == 'astros': t.pon(np.hypot(X - cx - .5, Y - cy - .5) < 7.6, O[0]); t.pon((np.hypot(X - cx - .5, Y - cy - .5) < 7.6) & (X + Y < cx + cy - 1), O[1]); cir(13.5, 2, e=.28, g=-.32); cir(12, 1, e=.24, g=-.32); t.pon((np.hypot(X - cx - .5, Y - cy - .5) < 7.6) & ((Y - cy) * math.cos(.32) + (X - cx) * math.sin(.32) < -.5), O[1]); L([(13, 15), (35, 41), (34, 14)], 2)
    elif k == 'curvas': L([(cx + .95 * math.exp(.155 * a) * math.cos(a), cy + .95 * math.exp(.155 * a) * math.sin(a)) for a in np.linspace(0, 17, 900)], 2); L([(cx + x, cy + 16 - 9 * math.exp(-(x / 5) ** 2)) for x in np.arange(-13, 13.1, .25)], 0)
    elif k == 'cuerpos':
        V = [(0, -13), (11.5, -6.5), (11.5, 6.5), (0, 13), (-11.5, 6.5), (-11.5, -6.5)]; V = [(cx + a, cy + b) for a, b in V]; [seg(a, b, 2) for a, b in zip(V, V[1:] + V[:1])]; T = [(cx, cy - 7), (cx + 6.5, cy + 4.5), (cx - 6.5, cy + 4.5)]; [seg(a, b, 1) for a, b in zip(T, T[1:] + T[:1])]
        for i, q in enumerate(T): [seg(q, V[j], 1) for j in ((5, 0, 1), (1, 2, 3), (3, 4, 5))[i]]
    elif k == 'caos':
        def tri(x, y, s):
            if s < 1.9: return L([(x, y), (x - 1, y + 1), (x, y + 1), (x + 1, y + 1)], 2 if y < 30 else 1)
            tri(x, y, s / 2); tri(x - s / 2, y + s * .8, s / 2); tri(x + s / 2, y + s * .8, s / 2)
        tri(cx, 14, 15)
    elif k == 'particulas':
        for a, q, s in ((0, .11, 2), (2.1, -.13, 1), (4.2, .17, 2), (1.1, -.05, 0), (3.3, .04, 0), (5.4, -.22, 1)): L([(cx + 15 * u * math.cos(a + q * u * 15), cy + 17 * u * math.sin(a + q * u * 15)) for u in np.linspace(0, .98, 90)], s)
        t.pon(np.hypot(X - cx - .5, Y - cy - .5) < 2.2, O[2])
    else:
        L([(cx - 4 + 3.5 * math.cos(a), 16 + 3.2 * math.sin(a)) for a in np.linspace(math.pi, TAU_ + .3, 40)], 2); F = ['....###.', '...#..##', '...#..##', '..##....', '..##....', '..##....', '..##....', '..##....', '..##....', '..##....', '..##....', '..##....', '..##....', '..##....', '..##....', '..##....', '..##....', '#.##....', '#.#.....', '.##.....']; t.a[12:22, 15:33] = t.a[40:50, 15:33]; [t.px(cx - 6 + i, 17 + j, O[2 if j < 9 else 1]) for j, f in enumerate(F) for i, q in enumerate(f) if q == '#']; [t.px(cx + 5 + i, 27 + j, O[1]) for j, f in enumerate(['#...#', '.#.#.', '..#..', '.#.#.', '#...#']) for i, q in enumerate(f) if q == '#']
    return t

def piezas():
    Q = {'sala': sala(), 'mesa': mesa(), 'velon': velon(), 'globo': pie_globo(), 'dorso': dorso(), 'dorsito': dorso(118), 'sobrecito-c': sobrecito('c'), 'sobrecito-l': sobrecito('l')}
    for p in 'dlas': Q['marco-' + p] = marco(p)
    for s in 'cl': Q.update({f'sobre-{s}-dentro': sobre(s, 'dentro'), f'sobre-{s}-frente': sobre(s, 'frente'), f'sobre-{s}-solapa': sobre(s, 'solapa'), f'lacre-{s}': lacre(s), f'lacre-{s}-1': lacre(s, 1), f'lacre-{s}-2': lacre(s, 2)})
    for k in LIB: Q['tapa-' + k] = tapa(k)
    return Q
def hojas(D, PZ):                                                  # «biblioteca» lleva la sala y sus muebles; «cartas», los marcos, los sobres y las tapas
    Q = piezas(); S = {k: Q.pop(k) for k in ('sala', 'mesa', 'velon', 'globo', 'sobrecito-c', 'sobrecito-l')}
    for n, L, an, c in (('biblioteca', S, 480, 160), ('cartas', Q, 512, 200)):
        x = y = alto = 0; P = []
        for k, t in L.items():
            if x + t.w > an: x = 0; y += alto + 1; alto = 0
            P.append((k, t, x, y)); x += t.w + 1; alto = max(alto, t.h)
        o = Tela(an, y + alto)
        for k, t, a, b in P: o.pega(t, a, b); PZ[('bi-' if n == 'biblioteca' else 'ca-') + k] = [n, a, b, t.w, t.h]
        o.guarda(D + n + '.png', c)
if __name__ == '__main__':
    A = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
    if sys.argv[1] == '--pon':
        PZ = {}; hojas(os.path.join(A, 'arte') + '/', PZ); f = os.path.join(A, 'arte.js'); s = open(f).read(); i = s.index('const PZ = ') + 11; j = s.index(';\nconst VENTANAS'); o = json.loads(s[i:j]); o = {k: v for k, v in o.items() if v[0] not in ('biblioteca', 'cartas')}; o.update(PZ); open(f, 'w').write(s[:i] + json.dumps(o, separators=(',', ':')).replace('],', '],\n') + s[j:])
    else:
        Q = piezas(); o = Tela(700, 700, '#1a1a3a'); x = y = alto = 0
        for k, t in Q.items():
            if x + t.w > 700: x = 0; y += alto + 3; alto = 0
            o.pega(t, x, y); x += t.w + 3; alto = max(alto, t.h)
        o.img().crop((0, 0, 700, y + alto)).resize((1400, 2 * (y + alto)), 0).save(sys.argv[1])
