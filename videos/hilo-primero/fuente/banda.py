# La banda sonora de los cuatro clips de primero: la toca la orquesta de la web (juego/fuente-sonido), con los instrumentos de tráiler del hilo de los poderes.
# Sigue el guion (guion.js) y los sucesos que apuntó el grabador, así que cada golpe cae con lo suyo.
#   MUESTRAS=<carpeta de muestras.sh> python3 banda.py <salida> [primero perseidas cielo caras]
import os, sys, json, subprocess, importlib.util
AQ = os.path.dirname(os.path.abspath(__file__)); _s = importlib.util.spec_from_file_location('banda_poderes', os.path.join(AQ, '../../hilo-poderes/fuente/banda.py')); B = importlib.util.module_from_spec(_s); _s.loader.exec_module(B)
globals().update({k: v for k, v in vars(B).items() if not k.startswith('__') and k not in ('AQ', 'G', 'PARTES', 'CLIPS')})      # las funciones, no su guion ni su carpeta
G = json.loads(subprocess.run(['node', os.path.join(AQ, 'guion.js')], capture_output=True, text=True, check=True).stdout)
def sucesos(t): return json.load(open(f'{AQ}/sucesos/{t}.json'))
def marca(t, k): return next(a for a, n, *_ in sucesos(t)['REG'] if n == k)
def web_en(e, a, s, dura, t, v=1., menos=()): suena_web(e, a - s, [z for z in sucesos(t)['sones'] if s - .02 <= z[0] < s + dura - .03], v, menos=menos)      # los sonidos del juego en el trozo de toma que se ve: entra en `a` por el segundo `s` de la toma

CANTA = [(30, -6), (55, -2), (120, 0), (260, -2), (480, -2), (900, 0), (1600, 2), (3200, 6), (6000, 7), (10000, 4), (16000, 0)]
PEGA = [(30, -5), (55, -1), (120, 1), (260, -1), (600, 0), (1500, 3), (4000, 5), (9000, 4), (16000, 0)]
LIMPIO = [(30, -5), (60, 0), (300, 0), (900, 0), (2000, 3), (5000, 4), (9000, 3), (16000, 0)]
def junta(dur, *Y): y = np.zeros((2, int((dur + .5) * SR))); [y.__iadd__(np.pad(x[:, :y.shape[1]], ((0, 0), (0, max(0, y.shape[1] - x.shape[1]))))) for x in Y]; return y
def frase(p, b, L, ins, v, **q): return p.canta(b, L, ins, v, **{**dict(pista='tema', hum=.004, sala=.25, nave=.3), **q})
def brillo_(p, t, L, v=.15, paso=.06, pan=.4, pista='brillos'): [p.pon(t + i * paso, S.cajita(w, v=.7), v, pan * (1 - .3 * i), sala=.1, nave=.5, eco=.15, pista=pista) for i, w in enumerate(L.split())]
def golpe_(p, t, notas, d, v=1., sub=None, n=3, plato=.25): bramido(p, t, notas, d, v, sub); tambores(p, t, v, n); plato and platillo(p, t, plato * v, min(2.4, d + .5))


# ================================================================ 1. Primero de carrera
# Como una serie: se empieza con un término y cada baraja suma el suyo. En el séptimo compás ya está la orquesta entera.
AC1 = ('D2 A2 D3|D4 F4 A4', 'Bb1 F2 Bb2|D4 F4 Bb4', 'F1 C2 F2|C4 F4 A4', 'C2 G2 C3|C4 E4 G4', 'G1 D2 G2|D4 G4 Bb4', 'Bb1 F2 Bb2|D4 F4 Bb4', 'A1 E2 A2|C#4 E4 A4')
TE1 = ('D5:1.5 E5:.5 F5:1 A5:1', 'Bb5:1.5 A5:.5 F5:1 D5:1', 'C5:1.5 D5:.5 F5:1 A5:1', 'G5:1.5 F5:.5 E5:1 C5:1', 'Bb4:1.5 D5:.5 G5:1 Bb5:1', 'A5:1 G5:.5 F5:.5 D5:1 F5:1', 'E5:1.5 F5:.5 G5:1 A5:1')
VOZ1 = (('fieltro', 0, .56, 1.3), ('laud', 0, .60, 1.), ('chelos', -12, .46, 1.), ('vibrafono', 0, .55, .9), ('trompa', -12, .62, 1.2), ('consola', 0, .50, .8), ('violines', 0, .58, 1.2))
def primero_():
    Q = .5; F = G['FIN1']; A0, D0, S0, R0, C0 = (G[k] for k in ('ABRE', 'DURA', 'SALTO1', 'RUEDA1', 'SUMA1')); p = Clip(F, 0., Q); T = p.t
    # las siete cartas caen, cada una un poco más arriba
    for i, (t, w) in enumerate(zip(G['REPARTE'], 'D4 E4 F4 A4 D5 E5 F5'.split())):
        a = t + .24; p.pon(t, S.soplo(.24, 600, 4200, 1.4), .16, (-1) ** i * .4, sala=.2, pista='aire'); una(p, a, 'laud', w, .55 + .04 * i, 1.1, .4 * (-1) ** i, 1.2, pista='tema'); una(p, a, 'pizz', midi(w) - 12, .6, .3, 0, 1., pista='arcos'); p.pon(a, taiko(1, 78 - 3 * i, i), .16 + .035 * i, sala=.3, nave=.2, pista='tambores')
    t = G['TITULO1']; golpe_(p, t, 'D2 A2 D3', 1.5, .8, 'D1', 3, .3); tenido(p, t, 'D4 A4 D5', 1.4, .34, .05, 3200); brillo_(p, t + .04, 'A5 D6 F6 A6'); redoble(p, 3., A0, .03, .30, Q / 8); retira(p, A0 - .02, 1.1, .6)
    for k in range(7):
        b = (A0 + D0 * k) / Q; ba, vo = (x.split() for x in AC1[k].split('|')); u = k / 6; t = T(b)
        tambores(p, t, .45 + .5 * u, 2 + (k > 3)); p.pon(t, subgrave(midi(ba[0]) - (12 if midi(ba[0]) > 33 else 0), .7, 1.2, .01, .6, calor=.5), .7 + .5 * u, pista='grave'); platillo(p, t, .10 + .16 * u, 1.2, .3 * (-1) ** k); k and p.pon(t - .16, S.soplo(.2, 500, 5200, 1.2), .15, 0, sala=.2, pista='aire')
        ar = [vo[0], vo[1], vo[2], vo[1]] * 2
        for i, w in enumerate(ar): p.uno(b + i / 2, w, .34 + .2 * u, .6, 'fieltro', pista='piano', pan=-.2 + .05 * i, sala=.2, nave=.25)
        for ins, tr, v, gan in VOZ1[:k + 1]:                                # la melodía la van tocando todos los que ya han llegado
            frase(p, b, TE1[k], ins, v * (.86 + .14 * u), tr=tr, gan=gan, pan={'laud': .3, 'chelos': .15, 'trompa': -.2, 'vibrafono': -.35}.get(ins, .05), **({'brillo': 5200} if ins in ('violines', 'consola') else {}))
        if k >= 1: [arcos(p, T(b + o), w, .42 + .2 * u, .14, -.2) for o, w in ((0, ba[1]), (1.5, ba[2]), (2, ba[1]), (3, ba[2]))]
        if k >= 2: [arcos(p, T(b + i / 4), (ar[i % 4] if i % 8 < 4 else midi(ar[i % 4]) + 12), (.26 + .34 * u) * (1, .6, .72, .6)[i % 4], .08, .35 * (-1) ** i) for i in range(16)]
        if k >= 3: [tambores(p, T(b + o), v * (.6 + .4 * u), 2) for o, v in ((1.5, .35), (2, .6), (3.5, .45))]
        if k >= 4: bramido(p, t, AC1[k].split('|')[0], 1.5, .45 + .2 * (k - 4)); tenido(p, t, ' '.join(vo), 1.9, .26 + .06 * (k - 4), .2, 2600)
        if k >= 5: coro(p, t, ' '.join(vo), 1.5, .28 + .08 * (k - 5))
        if k == 6: frase(p, b, TE1[k], 'violines', .5, tr=12, gan=.8, brillo=5600)
    redoble(p, S0 - 1., S0, .06, .42, Q / 8); retira(p, S0 - .02, 1., .6)
    # el gran salto: casi nada mientras se escribe, y luego hacia arriba
    b = S0 / Q; golpe_(p, S0, 'D2 A2 D3', 1.2, .9, 'D1'); tenido(p, S0, 'D4 A4 D5', 1.9, .22, .3, 1900); [p.uno(b + i / 2, w, .4, .5, 'pizz', pista='arcos', pan=.4 * (-1) ** i, sala=.3) for i, w in enumerate('D3 A3 D4 A3 D3 A3 D4'.split())]; retira(p, S0 + 1.98, .6, .6)
    h = S0 + 2.; golpe_(p, h, 'Bb1 F2 Bb2 D3', 1.3, 1., 'Bb0', 4, .35); SU = 'Bb3 D4 F4 Bb4 D4 F4 Bb4 D5 F4 Bb4 D5 F5 C4 E4 G4 C5 E4 G4 C5 E5 G4 C5'.split(); [arcos(p, h + i * .125, w, .5 + .012 * i, .09, .35 * (-1) ** i) for i, w in enumerate(SU)]
    frase(p, h / Q, 'F5:1 G5:.5 Bb5:1.5 C6:2.6', 'violines', .62, gan=1.2, brillo=5600); frase(p, h / Q, 'F5:1 G5:.5 Bb5:1.5 C6:2.6', 'trompa', .66, tr=-12, gan=1.3); golpe_(p, h + 1.5, 'C2 G2 C3', 1.2, .85, 'C1', 3, .2); coro(p, h, 'D4 F4 Bb4', 1.4, .36); coro(p, h + 1.5, 'E4 G4 C5', 1.2, .4)
    # la ruleta: guitarras, y el redoble se frena con la rueda
    for i, (w, o) in enumerate((('G2 D3 G3 Bb3 D4', 0), ('G2 D3 G3 Bb3 D4', 1.5), ('G2 D3 G3 Bb3 D4', 2), ('A2 E3 A3 C#4 E4', 3), ('A2 E3 A3 C#4 E4', 4), ('A2 E3 A3 C#4 G4', 5))): [una(p, R0 + o * Q + .018 * j, 'guitarra', x, .55 + .03 * i, .8, -.3 + .12 * j, 1.1, pista='tema') for j, x in enumerate(w.split())]; tambores(p, R0 + o * Q, .4 + .06 * i, 2)
    frase(p, R0 / Q, 'D5:1 Bb4:.5 G4:.5 A4:1 C#5:1 E5:1 G5:1', 'laud', .66, gan=1.1, pan=.2); tenido(p, R0, 'D4 G4 Bb4', 1.4, .26, .2, 2200); tenido(p, R0 + 1.5, 'C#4 E4 A4', 1.4, .32, .1, 2600); redoble(p, C0 - 1.2, C0, .05, .5, Q / 8); retira(p, C0 - .02, 1.2, .7)
    # las cuentas: un golpe por cifra, en re mayor
    b = C0 / Q
    for k, (br, vo, w) in enumerate((('D2 A2 D3', 'D4 F#4 A4', 'A5'), ('G1 D2 G2', 'D4 G4 B4', 'B5'), ('A1 E2 A2', 'E4 A4 C#5', 'C#6'), ('B1 F#2 B2', 'F#4 B4 D5', 'D6'))): golpe_(p, T(b + k), br, .6, .75 + .06 * k, None, 3, .16); coro(p, T(b + k), vo, .5, .4 + .03 * k, .03, .3); tenido(p, T(b + k), vo + ' ' + w, .45, .5, .02, 5600, rel=.15); [una(p, T(b + k) + .03 * j, 'laud', x, .7, .9, -.2 + .15 * j, 1.1, pista='tema') for j, x in enumerate((vo + ' ' + w).split())]
    e_ = b + 4; golpe_(p, T(e_), 'D1 A1 D2 A2 D3', 2.4, 1., 'D1', 4, .35); coro(p, T(e_), 'D4 F#4 A4 D5', 2.2, .42, rel=2.); tenido(p, T(e_), 'D4 A4 D5 F#5', 2.6, .42, .05, 3600, rel=1.6)
    for ins, tr, v, gan in (('violines', 0, .6, 1.2), ('trompa', -12, .68, 1.3), ('laud', 0, .7, 1.1), ('fieltro', 0, .7, 1.2)): frase(p, e_, 'D5:.75 E5:.25 F#5:.5 A5:3.6', ins, v, tr=tr, gan=gan, rel=1.4)
    brillo_(p, T(e_ + 1.6), 'A5 D6 F#6 A6 D7', .16, .07); [p.uno(e_ + 4 + i / 2, w, .4 - .03 * i, 1.4, 'fieltro', pista='piano', sala=.2, nave=.35) for i, w in enumerate('D3 A3 D4 F#4 A4 D5'.split())]
    GO = [(A0 + D0 * k, .35 + .06 * k) for k in range(7)] + [(S0, .8), (h, .9), (C0, .7), (T(e_), .7)]
    canta = bus(p, dict(tema=0, piano=-5, arcos=-4, cuerdas=-11, coro=-10, brillos=-12), sala=1.0, nave=3.2, eco=Q / 2, oscuro=1.7, curva=CANTA); pega = bus(p, dict(tambores=0, bronces=-4, grave=-5, platos=-11, redoble=-11, aire=-12), sala=1.1, nave=3.6, oscuro=1.8, curva=PEGA)
    e = Clip(F, 0., 1.); web_en(e, S0, G['PLANO1'][2][2], 5., 'salto', .95); web_en(e, R0, G['GIRA1'], 3., 'rueda', .8); e.pon(C0 + 3., web('croa', dura=.95), 1.3, 0, pista='web'); encima = bus(e, dict(web=0), sala=1., nave=3., oscuro=1.8, curva=LIMPIO)
    PARTES['primero'] = respira(canta, GO) + pega, encima; return remata(junta(F, respira(canta, GO) + pega, encima), F, -14.5, 1.)


# ================================================================ 2. Perseidas y perfil
# Cada perseida toca una nota, y entre todas van dejando caer el tema. Después, un compás para cada manera de ganarlas.
def perseidas_():
    Q = .625; F = G['FIN2']; M, P_, O, R = (G[k] for k in ('MODOS', 'PERFIL2', 'OTRO2', 'RANA2')); p = Clip(F, 0., Q); T = p.t; N = 'A5 D6 E6 F#6 A6 B6 D7'.split()
    for s, x, y, k in G['LLUEVE2'] + [[R + a, *z] for a, *z in G['LLUEVE2B']]: w = N[int(np.clip((170 - y) / 20, 0, 6))]; q = x / 135 - 1; una(p, s, 'celesta', w if midi(w) < 96 else midi(w) - 12, .38 + .14 * k, 1.4, q * .8, 1.1, nave=.6, eco=.3, pista='brillos'); p.pon(s, S.cajita(w, v=.7), .12 + .05 * k, q * .8, nave=.6, eco=.3, pista='brillos'); p.pon(max(0, s - .34), S.soplo(.34, 1800, 7000, 1.7), .05 + .04 * k, q * .6, nave=.4, pista='aire')
    tenido(p, 0, 'D3 A3 D4 F#4', 4.6, .28, 1.2, 1700, rel=1.2); p.pon(G['TITULO2'], subgrave('D2', .7, 1.6, .02, .9, calor=.5), .9, pista='grave'); tambores(p, G['TITULO2'], .45, 2); platillo(p, G['TITULO2'], .14, 2.2)
    for ins, v, gan in (('fieltro', .62, 1.3), ('laud', .60, 1.)): frase(p, 2, 'D5:1.5 E5:.5 F#5:1 A5:2.6', ins, v, gan=gan, eco=.2)
    [p.uno(i / 2, w, .30, 1.2, 'fieltro', pista='piano', pan=-.2, sala=.2, nave=.35) for i, w in enumerate('D3 A3 D4 F#4 A4 F#4 D4 A3 D3 A3 D4 F#4 A4 F#4 E4 C#4'.split())]; retira(p, M - .02, .9, .4)
    # las cuatro maneras: sol, la, si menor, sol; cada compás, un poco más de gente
    AC = ('G2 D3 G3|G3 B3 D4', 'A2 E3 A3|A3 C#4 E4', 'B2 F#3 B3|B3 D4 F#4', 'G2 D3 G3|B3 D4 G4'); TE = ('B4:1 D5:.5 G5:.5 F#5:1 D5:1', 'C#5:1 E5:.5 A5:.5 G5:1 E5:1', 'D5:1 F#5:.5 B5:.5 A5:1 F#5:1', 'G5:1 A5:.5 B5:.5 D6:2')
    for k in range(4):
        b = M / Q + 4 * k; ba, vo = (x.split() for x in AC[k].split('|')); u = k / 3; p.pon(T(b), subgrave(midi(ba[0]) - 12, .7, .9, .01, .5, calor=.5), .8 + .3 * u, pista='grave'); tambores(p, T(b), .35 + .3 * u, 2); platillo(p, T(b), .08 + .06 * u, 1.2, .3 * (-1) ** k)
        for i in range(8): w = (ba[0], vo[0], vo[1], vo[2], ba[1], vo[0], vo[2], vo[1])[i]; p.uno(b + i / 2, w, .5 + .1 * u, .4, 'pizz', pista='arcos', pan=-.3 + .08 * i, sala=.3, nave=.1); i % 2 and [una(p, T(b + i / 2) + .012 * j, 'guitarra', x, .34 + .1 * u, .3, .3, 1., pista='arcos') for j, x in enumerate(vo)]
        for o in (.5, 1.5, 2.5, 3.5): p.pon(T(b + o), S.madera(1250), .16 + .05 * u, .3, sala=.3, pista='caja')
        for ins, tr, v, gan in (('laud', 0, .64, 1.1), ('clarinete', 0, .5, 1.), ('vibrafono', 0, .55, .9), ('violines', 0, .5, 1.1))[:k + 1]: frase(p, b, TE[k], ins, v, tr=tr, gan=gan, pan={'laud': .15, 'clarinete': -.25, 'vibrafono': .35}.get(ins, 0))
        tenido(p, T(b), ' '.join(vo), 2.3, .16 + .08 * u, .3, 1900)
    # el perfil: baja la voz, y sube al copiar el enlace
    b = P_ / Q; cop = P_ + marca('perfil', 'copia')
    for k, (ba, vo, o, d) in enumerate((('B1 F#2', 'D4 F#4 A4', 0, 4), ('G1 D2', 'B3 D4 A4', 4, 3), ('A1 E2', 'C#4 E4 A4', 7, 3))): p.pon(T(b + o), subgrave(ba.split()[0], .6, d * Q * .8, .03, .8, calor=.5), .8, pista='grave'); tenido(p, T(b + o), vo, d * Q, .26 + .04 * k, .4, 1900); [p.uno(b + o + i / 2, w, .40 + .03 * k, 1.1, 'fieltro', pista='piano', pan=.1 * (-1) ** i, sala=.2, nave=.3) for i, w in enumerate((ba.split() + vo.split() + vo.split()[1::-1])[:2 * d])]
    frase(p, b, 'F#5:1.5 E5:.5 D5:1 A4:1 B4:1 D5:1 E5:1 F#5:1 E5:2', 'laud', .56, gan=1.1, eco=.2); frase(p, b + 4, 'B4:1 D5:1 E5:1 F#5:1 E5:2', 'chelos', .44, tr=-12); una(p, cop + .02, 'arpa', 'A4', .7, 1.2, 0, 1.2, pista='tema'); brillo_(p, cop, 'A5 C#6 E6 A6', .15)
    # en el otro aparato: se calla, y al juntarlas entra todo
    J = O + marca('otro', 'junta') - next(s for t, _, s, _ in G['PLANO2'] if t == 'otro'); tenido(p, O, 'A3 C#4 G4', J - O, .20, .4, 1500, rel=.3); [p.uno(O / Q + i / 2, 'A2', .34 + .05 * i, .3, 'pizz', pista='arcos', sala=.3) for i in range(6)]; retira(p, J - .02, .8, .55)
    golpe_(p, J, 'D1 D2 A2 D3', 1.8, .9, 'D1', 4, .3); coro(p, J, 'D4 F#4 A4', 1.6, .36); b = J / Q
    for ins, tr, v, gan in (('violines', 0, .58, 1.2), ('trompa', -12, .62, 1.2), ('laud', 0, .66, 1.1)): frase(p, b, 'D5:1 E5:.5 F#5:1 A5:.75 B5:1.2', ins, v, tr=tr, gan=gan)
    [arcos(p, J + i * Q / 4, w, .46 * (1, .6, .7, .6)[i % 4], .09, .35 * (-1) ** i) for i, w in enumerate(('D4 F#4 A4 D5 ' * 3 + 'G4 B4 D5 G5 ' * 2).split())]; golpe_(p, J + 3 * Q, 'G1 D2 G2', 1.2, .6, None, 2, .12); tenido(p, J, 'D4 F#4 A4', 1.8, .3, .1, 2600); tenido(p, J + 3 * Q, 'D4 G4 B4', 1.3, .32, .1, 2600)
    # el primer deseo lo paga la rana
    b = R / Q; golpe_(p, R, 'D1 A1 D2 A2', 2., .7, 'D1', 3, .22); tenido(p, R, 'D3 A3 D4 F#4', 3.4, .32, .1, 2200, rel=1.5); coro(p, R, 'D4 F#4 A4', 2.4, .26, .3, 2.); [frase(p, b + .25, 'A5:.75 F#5:.25 E5:1 D5:3.4', ins, v, gan=gan, eco=.2) for ins, v, gan in (('fieltro', .62, 1.3), ('laud', .60, 1.1))]; [p.uno(b + i / 2, w, .4, 1.4, 'fieltro', pista='piano', sala=.2, nave=.35) for i, w in enumerate('D3 A3 D4 F#4 A4 F#4 D4 A3 D3 A3 D4 F#4'.split())]
    GO = [(M, .5), (J, .8), (R, .5)]
    canta = bus(p, dict(tema=0, piano=-6, arcos=-5, cuerdas=-12, coro=-12, brillos=-7), sala=1.0, nave=3.4, eco=Q / 2, oscuro=1.8, curva=CANTA); pega = bus(p, dict(tambores=-4, bronces=-8, grave=-7, platos=-14, aire=-15, caja=-14), sala=1.1, nave=3.4, oscuro=1.8, curva=PEGA)
    e = Clip(F, 0., 1.); C = G['C2']
    for t, a, s, d in G['PLANO2']: web_en(e, a, s, d, t, 1., menos=('croa',))
    e.pon(R + 1.9, web('croa', dura=.95), 1.3, 0, pista='web'); encima = bus(e, dict(web=-2), sala=1., nave=3., oscuro=1.8, curva=LIMPIO); import piezas; n = int((F + .5) * SR); noche = piezas.grillos(n, -42) * np.interp(np.arange(n) / SR, (0, .6, M - .6, M, R, R + 1, 99), (0, 1, 1, 0, 0, 1, 1))
    y = respira(canta, GO) + pega; PARTES['perseidas'] = y, encima; return remata(junta(F, y, encima, noche), F, -14.5, 1.)


# ================================================================ 3. El cielo de Salamanca
# Una nota por logro, cada vez más juntas; la máquina, en caja de música y conteniendo el aliento; y al abrirse la cápsula, el tema en mayor.
def cielo_():
    F = G['FIN3']; M, V, R, D, Z = (G[k] for k in ('MAQ3', 'VUELAN3', 'REV3', 'DREV3', 'FINAL3')); p = Clip(F, 0., 1.)
    E = ('D4 F4 A4 D5 F4 A4 D5 F5 ' 'D4 F4 Bb4 D5 F4 Bb4 D5 F5 ' 'E4 G4 C5 E5 G4 C5 E5 G5 ' 'E4 A4 C#5 E5 A4 C#5 E5 A5').split(); C3 = G['CAEN3']
    for i, (t, w) in enumerate(zip(C3, E)): u = i / 31; una(p, t, 'laud', w, .5 + .25 * u, .5, .4 * (-1) ** i, 1.1, pista='tema'); arcos(p, t, w, .4 + .3 * u, .09, .3 * (-1) ** i); p.pon(t, S.madera(900 + 20 * i), .22, .2 * (-1) ** i, sala=.3, pista='caja'); i % 4 == 0 and tambores(p, t, .3 + .5 * u, 2)
    for i, (vo, ba) in enumerate((('D3 A3 D4', 'D2'), ('D3 F3 Bb3', 'Bb1'), ('E3 G3 C4', 'C2'), ('E3 A3 C#4', 'A1'))): a, z = C3[8 * i], (C3 + [V])[min(32, 8 * i + 8)]; tenido(p, a, vo, z - a, .22 + .08 * i, .15, 1700 + 500 * i, rel=.3); p.pon(a, subgrave(ba, .7, z - a, .01, .4, calor=.5), .8 + .1 * i, pista='grave')
    redoble(p, C3[16], V, .03, .4, .0625); golpe_(p, V, 'A1 E2 A2', .8, .7, 'A0', 3, .2); [p.pon(V + .03 + i * .028, S.cajita(w, v=.7), .16, -.6 + .1 * i, nave=.6, eco=.3, pista='brillos') for i, w in enumerate('A4 C#5 E5 A5 C#6 E6 A6 C#7'.split())]; p.pon(V, S.soplo(.6, 900, 7800, .9), .3, 0, sala=.2, nave=.3, pista='aire')
    # la máquina: una caja de música en re menor que se queda pensando en la dominante
    pide, fuera, abre = (M + marca('maquina', k) for k in ('pide', 'fuera', 'abre')); AB = abre + .75; q = .2875
    for i, w in enumerate('D5 A5 F5 A5 E5 A5 F5 A5 D5 Bb5 F5 Bb5 E5 G5 C#5 G5'.split()): t = M + .12 + i * q; t < fuera - .05 and (p.pon(t, S.cajita(w, v=.7), .20, .3 * (-1) ** i, nave=.4, eco=.2, pista='cajita'), i % 2 == 0 and una(p, t, 'pizz', ('D3', 'A3', 'F3', 'A3', 'Bb2', 'F3', 'C#3', 'A2')[i // 2], .5, .3, -.2, 1., pista='arcos'))
    tenido(p, M + .1, 'D3 A3 D4', 2.2, .20, .6, 1300, rel=.4); tenido(p, M + 2.4, 'D3 F3 Bb3', 1.1, .22, .3, 1400, rel=.4); tenido(p, M + 3.5, 'C#3 G3 A3 E4', AB - M - 3.5 - .08, .34, .6, 2600, rel=.05, din=((0, .4), (.6, .6), (1, 1))); p.pon(M + 3.5, subgrave('A1', .6, AB - M - 3.5, .3, .1, calor=.5), .7, pista='grave')
    n = 9; [arcos(p, abre + (AB - abre) * (i / n) ** .8, ('A3', 'C#4', 'E4', 'G4', 'A4', 'C#5', 'E5', 'G5', 'A5')[i], .4 + .04 * i, .07, .3 * (-1) ** i) for i in range(n)]; redoble(p, abre - .3, AB, .04, .5, .0625); retira(p, AB - .02, 1.1, .75)
    def tema(t, L, q, vs, **k): c = Clip(F, t, q); c.pistas, c.n, c.dur, c.r = p.pistas, p.n, p.dur, p.r; [frase(c, 0, L, ins, v, tr=tr, gan=gan, **k) for ins, tr, v, gan in vs]
    TODOS = (('violines', 0, .62, 1.3), ('trompa', -12, .70, 1.4), ('laud', 0, .7, 1.1), ('consola', 0, .5, .8))
    golpe_(p, AB, 'D1 D2 A2 D3 F#3', 2.4, 1.1, 'D1', 4, .4); coro(p, AB, 'D4 F#4 A4 D5', 2.2, .5, .03, .6); tenido(p, AB, 'D4 F#4 A4 D5', 2.4, .4, .05, 3600, rel=.4); tema(AB, 'D5:1.5 E5:.5 F#5:1 A5:2', .5, TODOS); [arcos(p, AB + i * .125, w, .5 * (1, .6, .7, .6)[i % 4], .08, .35 * (-1) ** i) for i, w in enumerate(('D4 F#4 A4 D5 ' * 5).split())]; [tambores(p, AB + o, v, 2) for o, v in ((.75, .45), (1., .6), (1.75, .5), (2., .7), (2.25, .6))]; brillo_(p, AB + .1, 'A5 D6 F#6 A6 D7', .2)
    # las otras tres cápsulas: sol, la, si menor
    for k, (br, vo, te) in enumerate((('G1 D2 G2 B2', 'D4 G4 B4', 'B4:.75 D5:.25 G5:.5 B5:1.4'), ('A1 E2 A2 C#3', 'E4 A4 C#5', 'C#5:.75 E5:.25 A5:.5 C#6:1.4'), ('Bb1 F2 Bb2 D3', 'F4 Bb4 D5', 'D5:.75 F5:.25 Bb5:.5 D6:1.4'))):
        t = R + D * k + G['ABRE3']; retira(p, t - .02, .5, .5); golpe_(p, t, br, 1.2, .85 + .06 * k, None, 3, .25); coro(p, t, vo, 1.1, .4 + .04 * k, .03, .3); tenido(p, t, vo, 1.2, .36, .04, 3600, rel=.2); tema(t, te, .5, TODOS); [arcos(p, t + i * .125, midi((vo.split() * 5)[i]) - 12 * (i % 6 > 2), .55, .08, .35 * (-1) ** i) for i in range(int(D / .125) - 1)]; [tambores(p, t + o, v, 2) for o, v in ((.75, .5), (1.25, .55), (1.5, .6))]
    # y el final, con la máquina quieta: vuelve la caja de música, ya en mayor
    t = Z + .1; retira(p, t - .02, .6, .6); golpe_(p, t, 'D1 A1 D2 A2 D3', 2.6, 1., 'D1', 4, .35); coro(p, t, 'D4 F#4 A4 D5', 2.4, .36, rel=2.); tenido(p, t, 'D3 A3 D4 F#4 A4', 4., .32, .05, 2600, rel=1.6); tema(t, 'D5:1 E5:.5 F#5:.5 A5:3', .5, TODOS[:3]); [p.pon(t + 2.2 + i * q, S.cajita(w, v=.7), .17, .3 * (-1) ** i, nave=.5, eco=.25, pista='cajita') for i, w in enumerate('D6 A5 F#5 A5 E5 A5 F#5 D5'.split())]; [una(p, t + 1.2 + i * q, 'fieltro', w, .42, 1.4, -.1, 1.1, pista='piano') for i, w in enumerate('D3 A3 D4 F#4 A4 F#4 D4 A3 D3 A3 D4 F#4'.split())]
    GO = [(V, .5), (AB, 1), *((R + D * k + G['ABRE3'], .7) for k in range(3)), (Z + .1, .8)]
    canta = bus(p, dict(tema=0, piano=-8, arcos=-4, cuerdas=-11, coro=-9, brillos=-10, cajita=-9), sala=1.0, nave=3.4, eco=.25, oscuro=1.8, curva=CANTA); pega = bus(p, dict(tambores=0, bronces=-4, grave=-6, platos=-10, redoble=-11, aire=-11, caja=-15), sala=1.1, nave=3.6, oscuro=1.8, curva=PEGA)
    e = Clip(F, 0., 1.); web_en(e, M, 0, R - M, 'maquina', 1.05, menos=('croa',)); [web_en(e, R + D * k, G['ENTRA3'], D, 'rev-' + id, .85) for k, id in enumerate(G['OTROS3'])]; e.pon(Z + G['CROA3'], web('croa', dura=.95), 1.3, .3, pista='web'); encima = bus(e, dict(web=0), sala=1., nave=3., oscuro=1.8, curva=LIMPIO)
    y = respira(canta, GO) + pega; PARTES['cielo'] = y, encima; return remata(junta(F, y, encima), F, -14.5, 1.)


# ================================================================ 4. Dieciséis caras nuevas
# Doce entradas de segundo y medio. El tema, en cuatro notas, cambia de acorde con cada uno, y cada poder suena como en el juego.
def caras_():
    Q = .75; F = G['FIN4']; P0, C, A0, L0 = (G[k] for k in ('POD4', 'C4', 'ADIV4', 'LOGO4')); p = Clip(F, P0, Q); T = p.t; ids = G['SALEN']
    tenido(p, .1, 'D3 A3 D4', 3.9, .28, .8, 1500, rel=.4); p.pon(.05, subgrave('D2', .7, 3.4, .1, .6, calor=.5), .9, pista='grave'); tambores(p, .05, .5, 2)
    for i, w in enumerate('D4 F4 A4 D5 E4 G4 C5 E5 F4 A4 D5 F5'.split()): t = 1.5 + i * .1875; una(p, t, 'laud', w, .55 + .02 * i, .8, .5 * (-1) ** i, 1.2, pista='tema'); arcos(p, t, w, .42 + .025 * i, .09, .4 * (-1) ** i); p.pon(t, taiko(1, 66 + 2 * i, i), .16 + .02 * i, sala=.3, nave=.2, pista='tambores'); p.pon(t, S.cajita(midi(w) + 12, v=.7), .12, .5 * (-1) ** i, nave=.5, pista='brillos')
    redoble(p, 3., P0, .03, .5, Q / 8); retira(p, P0 - .02, 1.3, .7)
    AC = ('D1 D2 A2 D3|D4 F4 A4', 'Bb0 Bb1 F2 Bb2|D4 F4 Bb4', 'F1 F2 C3 F3|C4 F4 A4', 'C1 C2 G2 C3|C4 E4 G4', 'G1 G2 D3 G3|D4 G4 Bb4', 'D1 D2 A2 D3|D4 F4 A4', 'Bb0 Bb1 F2 Bb2|D4 F4 Bb4', 'A0 A1 E2 A2|C#4 E4 A4', 'D1 D2 A2 D3|D4 F4 A4', 'F1 F2 C3 F3|C4 F4 A4', 'G1 G2 D3 G3|D4 G4 Bb4', 'A0 A1 E2 A2|C#4 E4 G4')
    TE = ('D5 E5 F5 A5', 'Bb5 A5 F5 D5', 'C5 D5 F5 A5', 'G5 F5 E5 C5', 'Bb4 D5 G5 Bb5', 'A5 G5 F5 D5', 'F5 G5 Bb5 D6', 'C#6 A5 G5 E5', 'D5 E5 F5 A5', 'C6 A5 F5 C5', 'Bb5 C6 D6 G5', 'A5 Bb5 C#6 E6')
    for k in range(12):
        b = 2 * k; u = k / 11; g = k // 4; ba, vo = AC[k].split('|'); v3 = vo.split(); t = T(b); bramido(p, t, ba, 1.2, .72 + .28 * u); tambores(p, t, .8 + .25 * u, 3 + (g > 1)); platillo(p, t, .16 + .12 * u, 1.3, .3 * (-1) ** k); g and coro(p, t, vo, 1.2, .30 + .08 * g, .04, .4); tenido(p, t, vo, 1.35, .20 + .08 * g, .1, 2200 + 500 * g, rel=.2)
        FI = [v3[0], v3[1], v3[2], v3[0], v3[1], v3[2], v3[1], v3[2]]; [arcos(p, T(b + i / 4), midi(w) - (12 if i % 2 == 0 and g < 2 else 0), (.42 + .2 * u) * (1, .62, .7, 1, .62, .7, 1, .7)[i], .085, .35 * (-1) ** i) for i, w in enumerate(FI)]
        L = ' '.join(f'{w}:{d}' for w, d in zip(TE[k].split(), (.75, .25, .5, .5)))
        for ins, tr, v, gan in (('laud', 0, .72, 1.2), ('trompa', -12, .66, 1.3), ('consola', 0, .56, .9), ('violines', 0, .62, 1.3), ('violines', 12, .5, .8))[:3 + g]: frase(p, b, L, ins, v + .06 * u, tr=tr, gan=gan, pan={'laud': .25, 'trompa': -.15}.get(ins, .05), **({'brillo': 5600} if ins in ('violines', 'consola') else {}))
        [tambores(p, T(b + o), v * (.8 + .3 * u), 2) for o, v in ((.75, .45), (1.5, .6), (1.75, .55))]; k and retira(p, t - .02, .35, .35)
    redoble(p, T(21), A0, .06, .55, Q / 8); retira(p, A0 - .02, 1.2, .75)
    # los cuatro que faltan: una pregunta cada uno, y nadie contesta
    golpe_(p, A0, 'D1 D2 A2', 1.6, .85, 'D1', 3, .25); tenido(p, A0, 'D3 A3 E4', L0 - A0 - 1.2, .22, .8, 1500, rel=.6); GR = (('D3', 'A4 D5 G#5'), ('F3', 'A4 D5 F5'), ('G3', 'Bb4 D5 F#5'), ('A3', 'A4 C#5 G5'))
    for i, (t, (ba, vo)) in enumerate(zip(G['PISTA4'], GR)): una(p, t, 'pizz', ba, .7, .5, -.2, 1.4, pista='arcos'); p.pon(t, S.madera(620 + 90 * i), .34, .3 * (-1) ** i, sala=.35, nave=.2, pista='caja'); tambores(p, t, .4, 1); [una(p, t + .25 + j * .1875, 'vibrafono', w, .5 + .05 * j, 1.1, -.5 + .33 * i, 1.2, nave=.5, eco=.35, pista='tema') for j, w in enumerate(vo.split())]; p.pon(t + .625, S.cajita(midi(vo.split()[-1]) + 12, v=.7), .14, -.5 + .33 * i, nave=.6, eco=.35, pista='brillos')
    tenido(p, L0 - 1.4, 'C#3 G3 A3 E4', 1.36, .34, .5, 2600, rel=.05, din=((0, .3), (1, 1))); redoble(p, L0 - 1.1, L0, .03, .5, Q / 8); retira(p, L0 - .02, 1.2, .75)
    golpe_(p, L0, 'D1 D2 A2 D3 F#3', 2.6, 1.05, 'D1', 4, .4); coro(p, L0, 'D4 F#4 A4 D5', 2.4, .46, .03, 2.); tenido(p, L0, 'D4 F#4 A4 D5', 3.2, .4, .05, 3600, rel=1.4); b = (L0 - P0) / Q; [frase(p, b, 'D5:.5 E5:.25 F#5:.25 A5:3.4', ins, v, tr=tr, gan=gan) for ins, tr, v, gan in (('violines', 0, .62, 1.3), ('trompa', -12, .72, 1.4), ('laud', 0, .7, 1.1))]; brillo_(p, L0 + .75, 'A5 D6 F#6 A6 D7', .18, .07); [p.uno(b + 1 + i / 4, w, .4, 1.4, 'fieltro', pista='piano', sala=.2, nave=.35) for i, w in enumerate('D3 A3 D4 F#4 A4 D5 F#5 A5'.split())]
    GO = [(P0, .9), *((T(2 * k), .45) for k in range(1, 12)), (A0, .9), (L0, 1)]
    canta = bus(p, dict(tema=0, piano=-8, arcos=-3, cuerdas=-12, coro=-10, brillos=-11), sala=1.0, nave=3.2, eco=Q / 4, oscuro=1.7, curva=CANTA); pega = bus(p, dict(tambores=1, bronces=-3, grave=-5, platos=-10, redoble=-10, aire=-11, caja=-12), sala=1.1, nave=3.6, oscuro=1.8, curva=PEGA)
    e = Clip(F, 0., 1.)
    for i, k in enumerate(ids): a = P0 + i * C; x = web(k)[:, :int((C + .1) * SR)]; m = int(.09 * SR); x[:, -m:] *= np.linspace(1, 0, m); e.pon(a + .03, x, .9, pista='web'); web_en(e, a, 0, C, 'po-' + k, .8, menos=('poder',))
    e.pon(L0 + .75, web('croa', dura=.95), 1.3, .3, pista='web'); encima = bus(e, dict(web=1), sala=1., nave=3., oscuro=1.8, curva=LIMPIO); y = respira(canta, GO) + pega; PARTES['caras'] = y, encima; return remata(junta(F, y, encima), F, -14.5, 1.)


PARTES = {}
CLIPS = {'primero': primero_, 'perseidas': perseidas_, 'cielo': cielo_, 'caras': caras_}
if __name__ == '__main__':
    os.makedirs(sys.argv[1], exist_ok=True)
    for k in sys.argv[2:] or CLIPS: y = CLIPS[k](); guarda(y, f'{sys.argv[1]}/{k}.wav'); print(f'{k}: {y.shape[1] / SR:.2f} s, {sonoridad(y):.1f} LUFS, pico {20 * np.log10(np.abs(y).max()):.1f} dB', flush=True)
    if os.environ.get('MIDE'):
        for k, (a, b) in PARTES.items(): print(k, 'música / juego, por segundos:', ' '.join(f'{i}:{sonoridad(a[:, i * SR:(i + 1) * SR]):.0f}/{sonoridad(b[:, i * SR:(i + 1) * SR]):.0f}' for i in range(int(min(a.shape[1], b.shape[1]) / SR) - 1)))
