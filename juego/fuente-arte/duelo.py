# El Puente Romano al alba: el cielo, la ciudad a contraluz, el puente de cerca y el toro de piedra del Lazarillo, que hoy no tiene cabeza.
#   python3 duelo.py carpeta/        deja las capas y un montaje, junto.png
import sys, escena; from pincel import *
W = 480; C = W // 2                                            # todo gira alrededor del centro del puente
SOL = C + 62                                                   # por dónde sale el sol
AL = ['#0c1440', '#122055', '#1a2f6c', '#264584', '#3a639c', '#5a86b0', '#86a8bc', '#b7c4b8', '#e6d6a8', '#ffd48e', '#ffb878', '#ff9c70']
g_ = lambda x, c, a: np.exp(-((x - c) / a) ** 2)
def alba(h=300):
    t = Tela(W, h); d = np.abs(t.X - SOL) / W; u = (t.Y - 70 * d ** 1.2 + 14) / h; N = campo(W, h, 150, 16, 3, 4)
    k = np.interp(u, [0, .14, .28, .40, .50, .59, .67, .74, .81, .87, .92, .97], range(12)); t.tonos(np.ones((h, W), bool), np.floor(k + (N - .5) * 2.6 + (racha(W, h, 5, 10) - .5) * .95), AL)
    r = RNG(6)
    for _ in range(330):                                       # las últimas estrellas
        x, y = int(r.integers(W)), int(h * .46 * r.random() ** 1.5); t.px(x, y, ['#3f5fa8', '#6f8fd0', '#a9c4f4', '#ffffff', '#ffe6c0'][min(4, int(r.random() ** 1.6 * 5))])
    # el sol: resplandor a manchas y el disco, medio fuera
    D = np.hypot(t.X - SOL, (t.Y - h + 44) * 1.05); q = D + (racha(W, h, 8, 7) - .5) * 16 + (N - .5) * 14
    for R_, c in ((92, None), (66, '#ffc684'), (46, '#ffdb98'), (31, '#ffecb8')):
        if c: t.pon(q < R_, c)
    # nubes: bandas largas de pinceladas, encendidas por debajo
    g = RNG(17)
    for X0, Y0, L_, a_, n_ in ((60, 150, 150, 9, 90), (190, 118, 120, 7, 60), (330, 100, 150, 8, 80), (440, 164, 130, 10, 90), (120, 206, 150, 8, 80), (300, 176, 110, 6, 50), (395, 216, 120, 7, 60), (20, 236, 120, 7, 60), (240, 232, 100, 5, 36), (12, 74, 120, 6, 40), (250, 60, 130, 5, 36), (430, 48, 110, 5, 36)):
        for _ in range(n_):
            w_ = g.normal(0, .55); x, y = X0 + g.normal(0, .42) * L_, Y0 + w_ * a_; l = int(g.integers(8, 40)); z = float(np.clip(Y0 / h * 7.4 - 1.1 + w_ * 1.3, 0, 5.99)); c = ['#2b3a78', '#4a4c8c', '#77609c', '#b0748f', '#ea8f80', '#ffb488'][int(z)]
            for q_ in range(max(int(x), 0), min(int(x + l), W)):
                yy = int(y - (q_ - x) * .035); 0 <= yy < h and g.random() < .94 and t.px(q_, yy, c)
            if w_ > .35 and z > 2.4: [t.px(q_, int(y + 1 - (q_ - x) * .035), '#ffd8a0') for q_ in range(max(int(x + l * .2), 0), min(int(x + l * .75), W)) if g.random() < .8 and int(y + 1) < h]
    t.pon(D < 15, '#fff3cf'); t.pon(D < 12.5, '#fffdf0'); return t
# ---- la ciudad: la misma catedral de la portada, vista a contraluz
def paleta():
    escena.ST = ['#1a1d50', '#262866', '#36357a', '#4c468c', '#6b5b9c', '#a27a9f', '#eaae92', '#ffe2ac']; escena.TJ = ['#221f58', '#3a2f70', '#5d4284', '#8d5c92', '#cf8590', '#ffc394']; escena.NE = '#14173f'; escena.VE = '#ffd98c'; escena.VC = '#fff3c8'; escena.VO = '#e59a78'
def ribera(h=170):
    paleta(); e = escena; e.W = W; o = e.Obra(W, h, 4); y = h - 22; r = RNG(9); L = Tela(W, h); x = -6                       # tejados del fondo, en azul
    while x < W: w, a, z = int(r.integers(16, 30)), int(r.integers(14, 30)), int(r.integers(4, 7)); L.b(x, y - a, w, a + 9, '#3a4486'); L.pon(L.poli([(x - 1, y - a), (x + w + 1, y - a), (x + w - 4, y - a - z), (x + 4, y - a - z)]), '#4d5597'); L.b(x + 4, y - a - z, w - 8, 1, '#9f8bb0'); x += w - 2
    o.pega(L); e.clerecia(o, 62, y - 8); e.catedral(o, C - 98, y - 4)
    for x0, x1, s, m in ((-4, C - 100, 2, 17), (C + 88, W + 6, 3, 17), (C - 100, C + 90, 12, 9)):
        x = x0; g = RNG(s)
        while x < x1 - 8: w = int(min(g.integers(17, 29), x1 - x)); o.casa(x, y + 5, w, int(g.integers(m - 4, m + 5)), int(g.integers(1, 4)), int(g.integers(4, 7))); x += w - 1
    for x, a in ((30, 40), (142, 34), (152, 44), (C + 104, 42), (C + 113, 34), (C + 176, 46), (C + 214, 38), (12, 34)):       # chopos de la orilla
        M = hoja_borde(e.chopoM(o, x + .5, y + 12, a, x), x, .55, 2); d = hasta(M, 1 if x < SOL else -1, -.3, 9); n = eq(campo(W, h, 5, 4, x + 1, 2)); o.pon(M, '#1c2a58'); o.pon(M & (n > .6), '#27406c'); o.trazos(M & (d < 4), int(M.sum() * .06), (1, 3), (-.9, .3), ['#4f7a88', '#a9a08e', '#ffd29a'], x + 3)
    # la niebla del río, en jirones que se comen el pie de las casas
    f = np.clip((o.Y - (h - 40)) / 34, 0, 1); T_ = racha(W, h, 8, 16) * .7 + campo(W, h, 60, 5, 4, 3) * .5; m = o.solido() & (T_ < f * 1.12); o.tonos(m, np.digitize(T_ + (1 - f) * .3, [.34, .6, .8]), ['#f3c9a4', '#d5a8a8', '#a18cae', '#7a76ae']); M = (o.Y > h - 19 - 3 * campo(W, h, 40, 900, 5, 2)) & ~o.solido(); q_ = racha(W, h, 18, 12) + (o.Y - h + 16) * .03 - np.abs(o.X - SOL) / W * .9; o.tonos(M, np.digitize(q_, [.0, .28, .55, .8]), ['#5a6aa4', '#8f93b4', '#d5a8a8', '#f3c9a4', '#ffe0ac']); return o
# ---- el puente: pretil detrás, la calzada y la cara con sus arcos y tajamares
GR = ['#1d1b46', '#2c2759', '#42376f', '#5f4d82', '#836891', '#b08c98', '#e2b89c', '#ffe4b4']                                  # granito al alba
PIE, PRETIL, PISO = 21, 15, 9                                 # la fila donde se pisa, el alto del pretil y lo que se ve de calzada
VANO, OJO = 72, 27                                            # de pilar a pilar, y medio ancho del arco
def sillares(t, M, x0, y0, x1, y1, alto, sem, base=3, luz=0.):    # hiladas de granito, cada sillar con su tono, su canto claro y su grano
    r = RNG(sem); n = eq(campo(t.w, t.h, 5, 4, sem + 1, 3)); y = y0; f = 0
    while y < y1:
        a = int(alto + r.integers(-1, 2)); x = x0 - int(r.integers(0, 14))
        while x < x1:
            w = int(r.integers(9, 21)); q = M & (t.X > x) & (t.X < x + w) & (t.Y > y) & (t.Y < y + a); k = base + r.choice([-1, 0, 0, 0, 1]) + luz * (1 - (y - y0) / max(1, y1 - y0)); t.tonos(q, np.floor(k + (n > .74) * 1. - (n < .24) * 1. + .5), GR)
            c = q & (t.Y < y + 1) & (n > .22); t.pon(c, GR[min(7, int(k + 2))]); t.pon(q & (t.X < x + 1) & (n > .4), GR[min(7, int(k + 1))]); t.pon(q & (t.Y > y + a - 1), GR[max(0, int(k - 2))]); t.pon(q & (t.X > x + w - 1), GR[max(0, int(k - 2))]); x += w
        y += a; f += 1
def arcos(t, y0): m = np.zeros((t.h, t.w), bool); X = (t.X - C) % VANO - VANO / 2; yc = y0 + OJO + 6; return ((X ** 2 + ((t.Y - yc) * 1.02) ** 2 < OJO ** 2) & (t.Y <= yc)) | ((np.abs(X) < OJO) & (t.Y > yc))
def puente(h=80):                                              # hasta la raya del agua; el reflejo lo pone la página
    t = Tela(W, h); r = RNG(3); p0 = PIE - PISO + 2                                  # el pretil del fondo acaba donde empieza la calzada
    M = (t.Y > p0 - PRETIL + 3) & (t.Y < p0 + 1); sillares(t, M, 0, p0 - PRETIL + 3, W, p0 + 1, 5, 21, 3, 1.2); T_ = (t.Y > p0 - PRETIL) & (t.Y < p0 - PRETIL + 3); n = eq(campo(W, h, 9, 2, 5, 3)); t.tonos(T_, 5 + (n > .5) * 1 + (t.Y < p0 - PRETIL + 1) * 1, GR); t.pon((t.Y > p0 - PRETIL + 2) & (t.Y < p0 - PRETIL + 3), GR[1])
    [t.b(x, p0 - PRETIL, 1, 3, GR[2]) for x in range(11, W, 34)]
    # calzada: cantos tumbados, claros al fondo
    M = (t.Y > p0) & (t.Y < PIE + 6); k = eq(campo(W, h, 14, 3, 31, 3)); t.tonos(M, 2 + (k > .35) * 1 + (k > .78) * 1, GR)
    for _ in range(900): x, y = int(r.integers(W)), int(r.integers(p0, PIE + 5)); l = int(r.integers(2, 7)); c = GR[[2, 3, 4, 5, 6][min(4, int(r.random() ** 1.5 * 5))]]; [t.px(x + i, y, c) for i in range(l)]; t.px(x + l, y, GR[1])
    t.pon((t.Y > p0) & (t.Y < p0 + 1), GR[1]); t.trazos((t.Y > p0 + 1) & (t.Y < p0 + 3), 90, (4, 18), 0., [GR[1], GR[2]], 9)
    # la cara: imposta, sillares, dovelas y tajamares
    y0 = PIE + 5; M = t.Y > y0; ar = arcos(t, y0 + 4); sillares(t, M & ~ar, 0, y0 + 4, W, h, 7, 41, 2, 1.); I = (t.Y > y0) & (t.Y < y0 + 4); t.tonos(I, 4 + (n > .4) * 1 + (t.Y < y0 + 1) * 2 - (t.Y > y0 + 3) * 3, GR); [t.b(x, y0 + 1, 1, 2, GR[2]) for x in range(5, W, 27)]
    X = (t.X - C) % VANO - VANO / 2; yc = y0 + 4 + OJO + 6; R_ = np.hypot(X, (t.Y - yc) * 1.02); A = np.arctan2(yc - t.Y, X); D = (R_ >= OJO) & (R_ < OJO + 7) & (t.Y <= yc) & (t.Y > y0 + 4); s = np.floor(A / (math.pi / 15)); v = (np.sin(s * 12.99 + np.floor((t.X - C) / VANO) * 5) * 43758.5) % 1; e = (A / (math.pi / 15)) % 1
    t.tonos(D, 3 + (v > .3) * 1 + (v > .72) * 1 + (X > 0) * (v > .5) * 1 - (e < .13) * 3, GR); t.pon(D & (R_ < OJO + 1.2) & (e > .13), GR[6]); t.pon(D & (R_ > OJO + 6) & (e > .2), GR[2])
    in_ = ar & (t.Y > y0 + 4); z = R_ > OJO - 6; z2 = (np.abs(X + 3) < OJO - 4) & ((R_ < OJO - 5) | (t.Y > yc)); t.a[in_] = 0; so = in_ & ~z2 & (X < 0); t.tonos(so, 1 + (k > .5) * 1, GR); so = in_ & (X > 0) & ((R_ > OJO - 3) & (t.Y <= yc)); t.tonos(so, 0 + (k > .6) * 1, GR)      # el intradós: solo se le ve un lado
    X2 = (t.X - C) % VANO; X2 = np.where(X2 > VANO / 2, X2 - VANO, X2); a = np.clip((t.Y - y0 - 26) * .42, 0, 9.5); T2 = (np.abs(X2) < a) & (t.Y > y0 + 26); t.tonos(T2, 2 + (k > .45) * 1 + (X2 > 1) * 2 + (X2 > a - 2.2) * 1, GR); t.pon(T2 & (np.abs(X2) < .8), GR[6]); t.trazos(T2, 260, (3, 8), 0., [GR[1], GR[3], None, GR[4]], 12); ca = (np.abs(X2) < a + .1) & (np.abs(X2) > a - 1.1) & (t.Y > y0 + 26) & (X2 < 0); t.pon(ca, GR[1])
    # verdín y hierbas en las juntas, y el agua que ha dejado raya
    H_ = t.solido() & (t.Y > h - 26); t.trazos(H_ & (racha(W, h, 6, 9) < np.clip((t.Y - h + 26) / 24, 0, 1)), 700, (3, 9), 0., ['#1f3558', '#274a62', '#2f5f66', '#1d2850'], 14); g = RNG(8)
    for _ in range(46):
        x, y = int(g.integers(W)), int(g.choice([y0 + 4, y0 + 11, y0 + 18, p0 - PRETIL])); c = ['#2f5f66', '#4d8274', '#8aa67e'][int(g.integers(3))]
        if t.a[min(y + 1, h - 1), x, 3]: [t.px(x + int(g.integers(-1, 2)), y - j if y < p0 else y + j, c) for j in range(int(g.integers(2, 5)))]
    return t
def toro():                                                    # verraco de granito, comido por los siglos: cuerpo de tonel, cuatro patas y ni rastro de la cabeza
    t = Tela(58, 44); X, Y = t.X, t.Y; n = campo(58, 44, 7, 6, 3, 3); m = campo(58, 44, 3, 3, 9, 2); e = (n - .5) * 3.2 + (m - .5) * 1.4
    cu = ((X - 28) / 19.5) ** 2 + ((Y - 15.5) / 9.6) ** 2 < 1 + e * .07; cu |= ((X - 13) / 9.5) ** 2 + ((Y - 14) / 10) ** 2 < 1 + e * .08; cu |= ((X - 42) / 9) ** 2 + ((Y - 15) / 10) ** 2 < 1 + e * .07; cu &= ~((X < 6.5 + (n - .5) * 5) & (Y > 0))         # el cuello, partido
    pa = np.zeros_like(cu)
    for x, a in ((11, 7), (19.5, 6), (37, 6), (45, 7)): pa |= (np.abs(X - x - (Y - 24) * .02) < a / 2 + (n - .5) * 1.6) & (Y > 18) & (Y < 34)
    ba = (X > 5) & (X < 52) & (Y > 32) & (Y < 36); M = cu | pa | ba; f = eq(campo(58, 44, 9, 8, 5, 3)); k = 3.2 + (f - .5) * 2.4 + (X - 28) * .035 - np.clip((Y - 13) * .16, -1.5, 2.2) + (m - .5) * 1.2; t.tonos(M, np.floor(k + 1.1), GR); t.tonos(pa & ~cu, np.floor(k + .5 - ((X > 14) & (X < 23) | (X > 32) & (X < 41)) * 1.6), GR)
    t.filo(M, 1, 0, GR[1], .8, 6); t.filo(M, 0, 1, GR[7], .86, 4); t.filo(M, 0, 1, '#fff3cf', .3, 14); t.filo(M, -1, 0, GR[7], .7, 5); t.pon(cu & (X < 9.5) & (Y > 7) & (Y < 23) & (f > .3), GR[1]); t.pon(cu & (X < 8.6) & (Y > 9) & (Y < 20) & (f > .55), GR[4])                    # la rotura, más oscura
    t.trazos(cu & (Y > 9), 26, (2, 5), (-.3, .3), [GR[1], GR[2], GR[5]], 3); [t.px(x, y, GR[1]) for x, y in ((24, 12), (25, 13), (25, 14), (26, 15), (33, 9), (34, 10), (34, 11), (40, 19), (39, 20), (18, 18), (17, 19))]; t.pon(((X - 50.5) ** 2 < 1.4) & (Y > 11) & (Y < 25) & (m > .3), GR[5])      # grietas y rabo
    P = (X > 2) & (X < 55) & (Y > 36); sillares(t, P, 2, 37, 55, 44, 7, 7, 3, .6); t.b(0, 35, 57, 2, GR[5]); [t.px(x, 35, GR[7 if f[5, x] > .3 else 6]) for x in range(57)]; t.b(0, 37, 57, 1, GR[1]); return t
def farol():                                                   # farola de forja, aún encendida
    t = Tela(15, 50); [t.b(7, y, 1, 1, '#2a2f66') for y in range(14, 49)]; t.b(8, 14, 1, 34, '#7f78a8'); t.b(5, 46, 6, 3, '#232757'); t.b(5, 46, 6, 1, '#8f86b0'); t.b(6, 30, 4, 1, '#232757'); t.b(5, 15, 6, 1, '#232757'); t.b(4, 4, 8, 11, '#232757'); t.b(5, 6, 6, 8, '#ffcf7a'); t.b(6, 7, 4, 6, '#fff0b8'); t.b(7, 6, 1, 8, '#e8a35c'); t.b(5, 2, 6, 2, '#232757'); t.b(7, 0, 2, 2, '#232757'); t.b(5, 3, 6, 1, '#8f86b0'); return t
def agua(h=104):                                                # el río del alba, a trazos: se mece por filas en la página
    t = Tela(W, h); u = t.Y / h; d = np.abs(t.X - SOL + 20) / W; n = campo(W, h, 70, 3, 4, 3); k = 8.2 - u * 8.4 - d * 5 + (n - .5) * 5 + (racha(W, h, 9, 11) - .5) * 2.2; t.tonos(np.ones((h, W), bool), np.floor(np.clip(k, 0, 9)), ['#131f52', '#1a2d68', '#26437e', '#385f94', '#5580a4', '#7f9fb0', '#b9b4aa', '#eac49c', '#ffd79c', '#ffedc0']); return t
CAPAS = dict(alba=alba, ribera=ribera, puente=puente, toro=toro, farol=farol, tormes=agua)
if __name__ == '__main__':
    d = sys.argv[1]; L = {k: f().img() for k, f in CAPAS.items()}; [i.save(d + 'du-' + k + '.png') for k, i in L.items()]
    def junto(w, h, pie, z):
        M = Image.new('RGBA', (W, h), '#0c1440'); x = C - w // 2; y = pie - PIE; M.alpha_composite(L['alba'], (0, max(0, y - 294)), (0, max(0, 294 - y))); M.alpha_composite(L['ribera'], (0, y - 164 if y > 164 else 0), (0, max(0, 164 - y))); a = pie + 8; M.paste('#131f52', (0, a, W, h)); M.alpha_composite(L['tormes'].crop((0, 0, W, min(104, h - a))), (0, a))
        M.alpha_composite(L['puente'], (0, y)); M.alpha_composite(L['farol'], (C - 7 - 72, pie - 54)); M.alpha_composite(L['farol'], (C - 7 + 72, pie - 54)); M.alpha_composite(L['toro'], (C - 29, pie - 47)); E = Image.open(__file__.replace('fuente-arte/duelo.py', 'arte/elenco.png')).convert('RGBA')
        for i, s in ((0, -38), (1, 38)): q = E.crop((0, i * 32, 41, i * 32 + 32)); M.alpha_composite(q if s < 0 else q.transpose(0), (C + s - 20, pie - 29))
        return M.crop((x, 0, x + w, h)).resize((w * z, h * z), 0)
    a, b = junto(130, 240, 150, 3), junto(340, 200, 130, 3); o = Image.new('RGB', (a.width + b.width + 10, max(a.height, b.height)), 'white'); o.paste(a, (0, 0)); o.paste(b, (a.width + 10, 0)); o.save(d + 'junto.png')
