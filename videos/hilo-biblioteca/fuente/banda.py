# La banda sonora de la felicitación y de los tres clips de la biblioteca: las campanas de la plaza y, después, la folía que suena en la biblioteca del juego, a tres por cuatro, con clave y con toda la orquesta.
# Sigue el guion (guion.js) y los sucesos que apuntó el grabador, así que cada golpe cae con lo suyo.
#   MUESTRAS=<carpeta de muestras.sh> python3 banda.py <salida> [feliz biblioteca laminas cuartos]
import os, sys, json, subprocess, importlib.util
AQ = os.path.dirname(os.path.abspath(__file__)); _s = importlib.util.spec_from_file_location('banda_apagon', os.path.join(AQ, '../../hilo-apagon/fuente/banda.py')); AP_ = importlib.util.module_from_spec(_s); _s.loader.exec_module(AP_)
globals().update({k: v for k, v in vars(AP_).items() if not k.startswith('__') and k not in ('AQ', 'G', 'PARTES', 'CLIPS', 'sucesos', 'marca', 'cuando', 'web_en', 'planos', 'mezcla')})      # las funciones, no su guion ni su carpeta
import orquesta
G = json.loads(subprocess.run(['node', os.path.join(AQ, 'guion.js')], capture_output=True, text=True, check=True).stdout)
def sucesos(t): return json.load(open(f'{AQ}/sucesos/{t}.json'))
def planos(e, k, v=1., menos=()): [suena_web(e, a - s, [z for z in sucesos(t)['sones'] if s - .02 <= z[0] < s + d - .03], v, menos=menos) for t, a, s, d in G[f'PLANO{k}']]
PARTES = {}
def mezcla(p, *r, **q): y = AP_.mezcla(p, *r, **q); PARTES.update(AP_.PARTES); return y

def torre(p, t, w, v=.5, d=7., k=1): p.pon(t, orquesta.campana(hz(w), d, v, k), 1., .1 * (-1) ** k, sala=.1, nave=.6, pista='tema')      # una campana de torre
def clave(p, t, L, v=.5, d=.8, abre=.018): [una(p, t + abre * j, 'clave', w, v * (1 - .05 * j), d, -.25 + .12 * j, 1.05, nave=.3, pista='guitarra') for j, w in enumerate(L.split())]
FO = 'Dm A Dm C F C Dm A'.split(); ME = ['D5:1 D5:1.5 E5:.5', 'C#5:1 C#5:2', 'D5:1 D5:1.5 E5:.5', 'E5:1 E5:2', 'F5:1 F5:1.5 G5:.5', 'E5:1 E5:1.5 F5:.5', 'D5:1 E5:.5 D5:.5 C#5:1', 'C#5:1 A4:2']      # la folía: ocho acordes y su melodía
DI = ['D5 F5 A5 F5 E5 D5', 'C#5 E5 A5 E5 D5 C#5', 'D5 A4 D5 E5 F5 D5', 'E5 G5 C6 G5 F5 E5', 'F5 A5 C6 A5 G5 F5', 'E5 G5 E5 D5 C5 E5', 'D5 G5 Bb5 A5 G5 F5', 'E5 D5 C#5 E5 A5 C#5']     # y su primera diferencia, a corcheas
def folia(p, t, ac, u, me='', vo='', di=None, n=3, ca=.5):                  # un compás, con el peso en el segundo tiempo. u: cuánta gente hay
    ba, vs = AC[ac]; Ba, V = ba.split(), vs.split(); r = midi(Ba[1]); clave(p, t, f'{Ba[1]} {Ba[2]}', ca, 1.1); n > 1 and clave(p, t + Q, f'{Ba[2]} {vs}', ca * .95, .9, .024); n > 2 and [una(p, t + 2 * Q + i * Q / 2, 'clave', w, ca * .7, .5, -.1, .95, pista='guitarra') for i, w in enumerate(V[1:])]
    suelo(p, t, Ba[0], n * Q * .8, .45 + .45 * u); una(p, t, 'pizz', Ba[1], .55 + .12 * u, .5, -.1, 1.1, pista='arcos'); tambores(p, t, .2 + .55 * u, 1 + (u > .4) + (u > .8)); n > 1 and u > .3 and tambores(p, t + Q, .16 + .42 * u, 1 + (u > .75)); u > .8 and n > 2 and tambores(p, t + 2.5 * Q, .3, 1)
    tenido(p, t, vs, n * Q - .05, .12 + .18 * u, .12, 1700 + 1500 * u, rel=.25); u > .55 and corre_(p, t, f'{V[0]} {V[1]} {V[2]} {V[1]}', 4 * n, .22 + .30 * u, Q / 4, u > .85); u > .7 and coro(p, t, vs, n * Q - .1, .12 + .24 * u, .05, .3); me and dice(p, t / Q, me, vo, .88 + .16 * u)
    if di: [(p.pon(t + i * Q / 2, S.cajita(midi(w), v=.7), .17, .3 * (-1) ** i, nave=.45, eco=.15, pista='cajita'), u > .5 and una(p, t + i * Q / 2, 'laud', w, .4 + .15 * u, .4, -.3 * (-1) ** i, .9, pista='tema')) for i, w in enumerate(di.split()[:2 * n])]
def acaba(p, t, F, me='D6:3', alto='D4 F#4 A4', v=.9): retira(p, t - .02, .35, .45); golpe_(p, t, 'D1 A1 D2 A2', 1.6, v, 'D1', 3, .3); tenido(p, t, 'D3 A3 D4 F#4', F - t + .1, .30, .05, 2400, rel=1.); coro(p, t, alto, F - t, .32, .05, 1.2); dice(p, t / Q, me, 'piano laud violines', .9, -12); clave(p, t, 'D2 A2 D3 F#3 A3 D4', .55, 1.8, .03); brillo_(p, t + .15, 'A5 D6 F#6 A6', .15, .09)


# ================================================================ 0. Feliz 2027
# Los cuartos, con las campanas chicas. Las doce, con la grande, y el tema de la portada subiendo un escalón en cada una. Y al caer el año, en mayor.
def cohete(p, t, v, pan, k):                                                # sube silbando, revienta y chisporrotea
    p.pon(max(0, t - .5), S.soplo(.5, 500, 5200, 1.6), .13 * v, pan, sala=.3, pista='aire'); n = int(1.6 * SR); u = np.arange(n) / SR; g = np.random.default_rng(k); x = g.standard_normal(n)
    p.pon(t, filtro(x, 'low', 210, 2) * np.exp(-u / .22) * 2.2 + filtro(x, 'band', [400, 2600]) * np.exp(-u / .07) * .5, .55 * v, pan * .6, sala=.3, nave=.5, pista='tambores'); c = np.zeros(n); i = (g.uniform(.25, 1.45, 70) * SR).astype(int); c[i] = g.uniform(.3, 1., 70) * np.exp(-(i / SR - .25) / .6); p.pon(t, filtro(np.convolve(c, g.standard_normal(140) * np.exp(-np.arange(140) / 28))[:n], 'high', 2400), .10 * v, pan, sala=.3, nave=.4, pista='aire')
def feliz_():
    F, TI, PR, FI, C = (G[k] for k in ('FIN0', 'TITULO0', 'PRIMO0', 'FIRMA0', 'CAMP0')); p = Clip(F, 0., Q); b_ = lambda t: t / Q
    tenido(p, .02, 'D3 A3', 3.8, .20, .5, 1300, rel=.3); [(torre(p, t, 'A4', .95, 3.2, 2 * k), torre(p, t + .2, 'F4', .95, 3.4, 2 * k + 1)) for k, t in enumerate(G['CUARTOS0'])]
    t = G['LANZA0']; p.pon(t, S.soplo(.3, 500, 3200, 1.), .14, -.5, sala=.25, pista='aire'); [p.pon(t + .66 + o, S.madera(900 + 160 * k), .34 * .7 ** k, -.2, sala=.3, nave=.15, pista='caja') for k, o in enumerate((0, .5, .78))]; n0 = G['NO0']; [una(p, n0 + o, 'pizz', w, .6, .3, .1, 1.2, pista='tema') for o, w in ((0, 'A3'), (.25, 'F3'), (.5, 'D3'))]; tambores(p, n0, .45, 2)
    # las doce, cada vez con más gente debajo
    AR = (('Dm', 'D5 E5 F5 A5'), ('Bb', 'Bb4 D5 F5 A5'), ('A', 'C#5 E5 G5 A5'))
    for k, (ac, L) in enumerate(AR):
        t = C[4 * k]; u = .35 + .27 * k; ba, vs = AC[ac]; compas(p, t, ac, 4, u); tenido(p, t, vs, 1.95, .16 + .06 * k, .1, 2200 + 500 * k, rel=.15)
        for i, w in enumerate(L.split()): s = t + i * Q; j = 4 * k + i; pinchos(p, s, w, j, .4 + .05 * j); una(p, s, 'violines', midi(w), .40 + .03 * j, .5, .2, .8, pista='tema', rel=.2); k and una(p, s, 'trompa', midi(w) - 12, .4 + .03 * j, .5, -.2, .9, pista='tema')
    for k, t in enumerate(C): torre(p, t, 'D3', 1.05 + .02 * k, 6., 40 + k); torre(p, t, 'D4', .34, 4., 60 + k); tambores(p, t, .3 + .05 * k, 2 + (k > 7)); p.pon(t + .02, S.madera(620 + 30 * k), .20, .1, sala=.3, pista='caja'); p.pon(max(0, t - .66), S.soplo(.55, 500, 2600, 1.2), .08, .5 * (-1) ** k, sala=.25, pista='aire')
    redoble(p, TI - 1.5, TI, .03, .6, Q / 8); retira(p, TI - .02, 1.1, .8)
    # el año nuevo, en re mayor; antes de la firma, dos escalones prestados del menor
    cae_(p, TI, 'D', 1.9, 1.1, 4, .45, .5); compas(p, TI, 'D', 4, 1., 'D5:1.5 E5:.5 F#5:1 A5:1', 'violines agudos trompa laud consola piano'); compas(p, TI + 2, 'G', 2, .9, 'B5:1.5 A5:.5', 'violines agudos trompa laud consola'); compas(p, TI + 3, 'A', 2, .9, 'C#6:1 A5:1', 'violines agudos trompa laud consola'); [torre(p, TI + o, w, .5, 5., 80 + k) for k, (o, w) in enumerate(((0, 'D4'), (.5, 'A3'), (1., 'F#4'), (1.5, 'D4'), (2., 'G3'), (2.5, 'D4'), (3., 'A3'), (3.5, 'E4')))]
    cae_(p, FI, 'Bb', .9, .9, 3, .32); compas(p, FI, 'Bb', 2, .95, 'F5:1.5 G5:.5', 'violines agudos trompa laud consola'); cae_(p, FI + 1, 'C', .9, .95, 4, .34); compas(p, FI + 1, 'C', 2, 1., 'G5:1 C6:1', 'violines agudos trompa laud consola'); redoble(p, FI + 1, FI + 2, .05, .5, Q / 8); [torre(p, FI + o, w, .5, 5., 90 + k) for k, (o, w) in enumerate(((0, 'Bb3'), (.5, 'F4'), (1., 'C4'), (1.5, 'G4')))]
    acaba(p, FI + 2, F, v=1.05); cae_(p, FI + 2, 'D', 2., .95, 4, .4); [torre(p, FI + 2 + o, w, .46, 6., 95 + k) for k, (o, w) in enumerate(((0, 'D3'), (.5, 'A4'), (.75, 'F#4'), (1., 'D4'), (1.5, 'A3')))]
    for k, (o, x) in enumerate(((0, .0), (.5, -.6), (1, .6), (1.75, -.3), (2.5, .4), (3.25, -.65), (4, 0), (4.5, .65), (5.25, -.45), (6, .45), (6.5, -.6), (7.1, 0))): cohete(p, TI + o, .8 if k else .5, x, k + 3)
    e = Clip(F, 0., 1.); e.pon(FI + 2.05, web('croa', dura=.95), 1.5, 0, pista='web'); return mezcla(p, [*((t, .35) for t in C), (TI, 1.), (FI, .6), (FI + 1, .6), (FI + 2, .9)], e, 0, 'feliz')


# ================================================================ 1. La biblioteca
# Una cerilla, el clave y la folía entera: un acorde para cada libro.
def biblioteca_():
    F, VE, TI, PA, LO, LI, AL, FA, ES = (G[k] for k in ('FIN1', 'VELA1', 'TITULO1', 'PAGINA1', 'LOMOS1', 'LIBROS1', 'ALBUM1', 'FALTAN1', 'ESTANTE1')); C = 1.5; p = Clip(F, 0., Q)
    p.pon(max(0, VE - .28), ruido(.34, .10, 1800, 7600, 21), .24, .1, sala=.3, nave=.1, pista='aire'); p.pon(VE, S.soplo(.5, 300, 2400, .7), .14, .1, sala=.3, pista='aire'); tenido(p, .02, 'D2 A2', TI - .1, .32, .4, 1100, rel=.1); [una(p, VE + .1 + i * .125, 'clave', w, .34 + .02 * i, .6, -.2, 1., pista='guitarra') for i, w in enumerate('D3 A3 D4 E4 F4 A4 C#5 E5'.split())]; redoble(p, TI - .5, TI, .03, .36, Q / 8); retira(p, TI - .02, .8, .6)
    cae_(p, TI, 'Dm', 1.4, 1., 4, .36); folia(p, TI, 'Dm', .9, ME[0], 'violines trompa laud piano', ca=.62); folia(p, TI + C, 'A', .7, ME[1], 'violines trompa laud piano', ca=.56); retira(p, PA - .02, .4, .35)
    # la página: clave, chelo y la cajita, sin prisa
    for k, (ac, me) in enumerate((('Dm', ME[2]), ('C', ME[3]), ('F', ME[4]), ('C', ME[5]))): folia(p, PA + C * k, ac, .34 + .07 * k, me, 'chelos laud' if k < 2 else 'chelos laud clarinete violines', DI[2 + k], ca=.5)
    sube(p, LI - .75, LI, 'E4 G4 C5 E5 G5 C6', .35, .6); redoble(p, LI - 1., LI, .03, .5, Q / 8); retira(p, LI - .02, .8, .7)
    # los ocho libros
    for k in range(8):
        t = LI + C * k; u = .78 + .03 * k; ba = AC[FO[k]][0]; golpe_(p, t, ba, .9, .62 + .05 * k, None, 3 + (k > 4), .2 + .02 * k); folia(p, t, FO[k], min(1., u), ME[k], 'violines trompa laud consola' + (' agudos piano' if k > 3 else ''), DI[k], ca=.6); p.pon(t + .12, web('papel') * .9, .5, 0, pista='caja'); p.pon(t + .02, web('estante') * .9, .4, 0, pista='caja'); brillo_(p, t + .28, ' '.join(str_(midi(w) + 24) for w in AC[FO[k]][1].split()), .12, .05); k and retira(p, t - .02, .3, .3)
    retira(p, AL - .02, .4, .4)
    # el álbum: se queda el clave con el laúd
    for k, (ac, me) in enumerate((('Dm', ME[0]), ('A', ME[1]), ('Dm', ME[2]), ('C', ME[3]))): folia(p, AL + C * k, ac, .30 + .05 * k, me, 'laud clarinete' if k < 2 else 'laud chelos violines', DI[k], ca=.5)
    redoble(p, ES - .5, ES, .03, .3, Q / 8); retira(p, ES - .02, .5, .4)
    # la estantería: uno por libro, el título y un final en mayor
    golpe_(p, ES, AC['F'][0], 1., .6, None, 2, .2); [(tambores(p, ES + .18 + i * .1875, .42 + .05 * i, 2), p.pon(ES + .18 + i * .1875, web('estante'), .5, -.45 + .3 * (i % 4), pista='caja'), pinchos(p, ES + .18 + i * .1875, w, i, .5)) for i, w in enumerate('F4 A4 C5 F5 A4 C5 F5 A5'.split())]; tenido(p, ES, 'C4 F4 A4', 1.4, .24, .1, 2400, rel=.15); retira(p, ES + C - .02, .5, .5)
    cae_(p, ES + C, 'Dm', 1.3, .9, 3, .32); folia(p, ES + C, 'Dm', .9, 'F5:1 F5:1.5 G5:.5', 'violines trompa laud piano', ca=.6); folia(p, ES + 2 * C, 'A', .8, 'E5:1 E5:1 C#5:1', 'violines trompa laud piano', ca=.56); acaba(p, ES + 3 * C, F)
    e = Clip(F, 0., 1.); planos(e, 1, .95); e.pon(ES + 3 * C, web('croa', dura=.95), 1.3, 0, pista='web'); return mezcla(p, [(TI, .8), *((LI + C * k, .5) for k in range(8)), (ES + C, .6), (ES + 3 * C, .6)], e, -1, 'biblioteca')


# ================================================================ 2. Las láminas
# La caja de música, parada hasta que cae el título. Cada periodo tarda más en llegar y pesa más que el anterior.
def laminas_():
    F, TI, VI, PE, D, IL, BR, DI_, MA = (G[k] for k in ('FIN2', 'TITULO2', 'VISOR2', 'PER2', 'C2', 'ILU2', 'BRILLA2', 'DIA2', 'MARCA2')); C = 1.5; p = Clip(F, 0., Q)
    [p.pon(.05 + i * .25, S.cajita(w, v=.7), .20 - .012 * i, .3 * (-1) ** i, nave=.5, eco=.25, pista='cajita') for i, w in enumerate('D5 A5 F5'.split())]; tenido(p, .1, 'D3 A3', TI - .2, .16, .5, 1300, rel=.1); redoble(p, TI - .5, TI, .03, .4, Q / 8); retira(p, TI - .02, .9, .7)      # a la caja se le acaba la cuerda
    cae_(p, TI, 'D', 1.4, 1., 4, .38); vals(p, TI, 'D', .9, 'D5:1 F#5:.5 A5:1.5', 'violines trompa laud piano'); vals(p, TI + C, 'A', .7, 'G5:1 E5:.5 C#5:1.5', 'violines laud piano'); retira(p, VI[0] - .02, .4, .35)
    for k, (t, (a1, m1, a2, m2)) in enumerate(zip(VI, (('Bm', 'F#5:1 D5:.5 B4:1.5', 'G', 'D5:1 G5:.5 B5:1.5'), ('Gm', 'Bb5:1 A5:.5 G5:1.5', 'A7', 'E5:1 G5:.5 C#6:1.5'), ('D', 'A5:1 F#5:.5 D5:1.5', 'A', 'E5:1 A5:.5 C#6:1.5')))):
        tambores(p, t, .5, 2); vals(p, t, a1, .32 + .08 * k, m1, ('laud celesta', 'laud clarinete violines', 'laud violines vibrafono')[k]); vals(p, t + C, a2, .36 + .08 * k, m2, ('laud celesta', 'laud clarinete violines', 'laud violines vibrafono')[k]); [una(p, t + i * .125, 'arpa', midi(AC[a1][1].split()[i % 3]) + 12 * (i // 3), .40, .9, -.5 + .1 * i, .9, nave=.45, eco=.15, pista='brillos') for i in range(9)]
    redoble(p, PE - .75, PE, .03, .4, Q / 8); retira(p, PE - .02, .6, .6)
    # los cuatro periodos
    for k, (a1, m1, a2, m2, u) in enumerate((('D', 'D5:1 E5:.5 F#5:1.5', 'G', 'B5:1 A5:.5 G5:1.5', .5), ('Bm', 'F#5:1 G5:.5 A5:1.5', 'Gm', 'Bb5:1 A5:.5 G5:1.5', .62), ('F', 'A5:1 Bb5:.5 C6:1.5', 'C', 'G5:1 A5:.5 E5:1.5', .8), ('Bb', 'F5:1 G5:.5 Bb5:1.5', 'C', 'C6:1 Bb5:.5 G5:1.5', 1.))):
        t = PE + D * k; cae_(p, t, a1, 1.1 + .15 * k, .58 + .15 * k, 2 + (k > 0) + (k > 2), .18 + .08 * k); vals(p, t, a1, u, m1, 'violines trompa laud' + (' agudos consola' if k > 2 else ''), caja=k < 2); vals(p, t + C, a2, u, m2, 'violines trompa laud' + (' agudos consola' if k > 2 else ''), caja=k < 2)
        for j in range(3): s = t + .16 + .1 * j + .14; p.pon(s, web('papel'), .35, -.5 + .5 * j, pista='caja')
        p.pon(t + .05, web(('papel', 'lunar', 'anual', 'secular')[k]), .9, 0, pista='caja'); k < 3 and retira(p, t + D - .02, .4 + .15 * k, .4 + .13 * k); k == 2 and redoble(p, t + D - 1., t + D, .03, .6, Q / 8)
    retira(p, IL - .02, .5, .5)
    # la iluminada: un acorde que se abre en todos los colores
    tenido(p, IL, 'A3 C#4 G4', BR - IL - .05, .26, .2, 2400, rel=.05, din=((0, .4), (1, 1))); [p.pon(IL + i * .25, S.cajita(w, v=.7), .17, .3 * (-1) ** i, nave=.5, eco=.2, pista='cajita') for i, w in enumerate('A4 C#5 E5 G5 A5 C#6'.split())]; suelo(p, IL, 'A1', 1.3, .6); retira(p, BR - .02, .9, .6)
    cae_(p, BR, 'D', 1.4, .95, 4, .34, .48); [p.pon(BR + .05 + i * .07, S.cajita(w, v=.7), .16, -.6 + .2 * i, nave=.6, eco=.3, pista='brillos') for i, w in enumerate('D6 E6 F#6 A6 B6 D7 E7'.split())]
    for k, (ac, me) in enumerate((('D', 'D5:1 F#5:.5 A5:1.5'), ('Bm', 'F#5:1 D5:.5 F#5:1.5'), ('G', 'B5:1 A5:.5 B5:1.5'))): vals(p, BR + C * k, ac, .85 - .1 * k, me, 'violines trompa laud celesta'); V = AC[ac][1].split(); [una(p, BR + C * k + i * .125, 'arpa', midi(V[(i if i < 6 else 12 - i) % 3]) + 12 * ((i if i < 6 else 12 - i) // 3), .46, .9, -.6 + .1 * i, 1., nave=.45, eco=.15, pista='brillos') for i in range(12)]
    retira(p, DI_ - .02, .4, .4)
    # las que tienen día: un golpe por cada fecha rodeada
    cae_(p, DI_, 'G', .7, .75, 3, .26); vals(p, DI_, 'G', .6, 'D5:1 G5:.5 B5:1.5', 'violines laud piano'); vals(p, DI_ + C, 'A', .7, 'C#6:1 B5:.5 A5:1.5', 'violines trompa laud piano'); [(tambores(p, t, .6 + .1 * k, 3), pinchos(p, t, w, k, .8), una(p, t, 'glock', midi(w) + 12, .45, 1., .3 * (k - 1), 1., nave=.5, pista='brillos')) for k, (t, w) in enumerate(zip(MA, 'G5 A5 C#6'.split()))]
    redoble(p, DI_ + 2 * C - .5, DI_ + 2 * C, .03, .4, Q / 8); cae_(p, DI_ + 2 * C, 'Bb', 1.3, .85, 3, .3); vals(p, DI_ + 2 * C, 'Bb', .9, 'D6:1 Bb5:.5 F5:.5 C6:1', 'violines agudos trompa laud consola'); acaba(p, DI_ + 3 * C, F)
    e = Clip(F, 0., 1.); planos(e, 2, .9); return mezcla(p, [(TI, .8), *((PE + D * k, .35 + .15 * k) for k in range(4)), (BR, .8), (DI_, .4), (DI_ + 2 * C, .5), (DI_ + 3 * C, .7)], e, -2, 'laminas')


# ================================================================ 3. La cuarta moneda
# Cuatro golpes para cuatro monedas, cuatro para cuatro cuartos, y la folía entera con toda la orquesta para abrir los sobres.
def cuartos_():
    F, CA, TI, GA, AV, JU, CU, LL, CT, AB, LA, CI = (G[k] for k in ('FIN3', 'CAEN3', 'TITULO3', 'GANA3', 'AVISA3', 'JUNTA3', 'CUARTO3', 'LLENA3', 'CARTA3', 'ABRE3', 'LACRADO3', 'CIERRE3')); C = 1.5; p = Clip(F, 0., Q)
    for k, (t, w, ac) in enumerate(zip(CA, 'D5 E5 F5 A5'.split(), ('D1 D2 A2', 'A0 A1 E2', 'Bb0 Bb1 F2', 'D1 D2 A2 D3'))): t = max(t, .02); golpe_(p, t, ac, .45 if k < 3 else .7, .58 + .14 * k, None, 2 + (k > 1) + (k > 2), .14 + .06 * k); pinchos(p, t, w, k, .8); una(p, t, 'glock', midi(w) + 12, .5, 1., .3 * (k - 1), 1., nave=.5, pista='brillos')
    clave(p, CA[3], 'D2 A2 D3 F3 A3 D4', .55, .7); retira(p, TI - .02, .4, .5); cae_(p, TI, 'Dm', 1., .9, 4, .34); [folia(p, 3 + C * k, ac, u, me, 'violines trompa laud piano', ca=.6) for k, (ac, u, me) in enumerate((('Bb', .85, 'F5:1 F5:1.5 G5:.5'), ('A', .7, 'E5:1 E5:1 C#5:1')))]; dice(p, TI / Q, 'D5:.5 E5:.5 F5:.5', 'violines trompa laud'); retira(p, GA[0] - .02, .4, .35)
    # tres maneras de ganarlo: la folía, con una voz más en cada una, y una campanita con cada aviso
    for k, t in enumerate(GA):
        u = .34 + .13 * k; vo = ('chelos laud', 'chelos laud clarinete', 'chelos laud violines trompa')[k]; folia(p, t, FO[2 * k], u, ME[2 * k], vo, DI[2 * k], ca=.5); folia(p, t + C, FO[2 * k + 1], u + .05, ME[2 * k + 1], vo, DI[2 * k + 1], ca=.5); brillo_(p, t + AV, ('D6 A6', 'F6 A6 D7', 'A5 D6 F6 A6 D7')[k], .17, .07); tambores(p, t + AV, .4 + .15 * k, 2)
    redoble(p, JU - .5, JU, .03, .35, Q / 8); retira(p, JU - .02, .5, .5)
    # cuatro cuartos, una luna; una luna, un sobre
    for k, (t, w, ac) in enumerate(zip(CU, 'E4 G4 A4 C#5'.split(), ('A0 A1 E2', 'A0 A1 G2', 'A0 A1 A2', 'A0 A1 C#3'))): golpe_(p, t, ac, .3, .55 + .1 * k, None, 2 + k // 2, .14 + .05 * k); pinchos(p, t, midi_(w, 12), k, .7); clave(p, t, f'A2 {w}', .5, .3)
    redoble(p, JU + .5, LL, .04, .5, Q / 8); retira(p, LL - .02, .7, .6); cae_(p, LL, 'D', 1.4, 1., 4, .4, .5); folia(p, LL, 'D', .9, 'F#5:1 F#5:1 A5:1', 'violines agudos trompa laud consola', ca=.6); brillo_(p, LL + .1, 'A5 D6 F#6 A6 D7', .17); cae_(p, CT, 'G', 1., .8, 3, .28); folia(p, CT, 'G', .7, 'B5:1 A5:1 G5:1', 'violines trompa laud', ca=.56); p.pon(CT + .05, web('sobre'), 1., 0, pista='caja'); p.pon(CT + .66, web('solapa'), .9, 0, pista='caja'); p.pon(CT + .9, web('lacre'), .9, 0, pista='caja'); tambores(p, CT + .96, .9, 4); retira(p, AB - .02, .4, .4)
    # el corriente: los ocho acordes, y un acento con cada lámina que se da la vuelta
    for k in range(8): folia(p, AB + C * k, FO[k], (.45, .5, .55, .6, .65, .7, .78, .7)[k], ME[k], 'chelos laud' + (' violines' if k > 1 else '') + (' trompa' if k > 4 else ''), DI[k], ca=.54)
    S3 = G['SOBRE3']; [(tambores(p, AB + s, .45 + .12 * k, 2 + k // 2), brillo_(p, AB + s + .05, ('D6 F6', 'A5 D6', 'E6 A6 C7', 'F6 A6 C7 F7', 'D6 F6 A6 D7')[k], .12, .05)) for k, s in enumerate(S3['corriente']['gira'])]; t = AB + S3['corriente']['gira'][4]; golpe_(p, t, AC['Dm'][0], .8, .7, None, 3, .28); retira(p, t - .02, .5, .45); redoble(p, LA - .75, LA, .03, .45, Q / 8); retira(p, LA - .02, .6, .6)
    # el lacrado: más hondo, y todo el rato hacia la última
    L = (('Bb', .8, 'F5:1 F5:1.5 G5:.5'), ('Gm', .7, 'D5:1 G5:1.5 A5:.5'), ('Dm', .8, 'F5:1 A5:1.5 G5:.5'), ('C', .88, 'E5:1 G5:1.5 C6:.5')); cae_(p, LA, 'Bb', 1.2, .85, 3, .3); [folia(p, LA + C * k, ac, u, me, 'violines trompa laud piano', ca=.56) for k, (ac, u, me) in enumerate(L)]; R = S3['lacrado']['gira']; [(golpe_(p, LA + s, AC[a][0], .6, .6 + .1 * k, None, 3, .22 + .05 * k), brillo_(p, LA + s + .05, 'D6 F6 A6 D7', .13, .05)) for k, (s, a) in enumerate(zip(R[:2], ('Dm', 'Dm')))]
    SE = LA + 7.5; a = LA + 6; suelo(p, a, 'A1', SE - a - .08, .9); tenido(p, a, 'A2 E3 Bb3', SE - a - .06, .34, .3, 1700, rel=.04, din=((0, .3), (1, 1))); tenido(p, a + .3, 'C#4 G4 A4', SE - a - .36, .36, .3, 3000, rel=.04, din=((0, .2), (1, 1))); sube(p, a + .3, SE, 'A3 C#4 E4 G4 A4 C#5 E4 G4 A4 C#5 E5 G5', .32, .64, .85); redoble(p, a, SE, .03, .62, Q / 8); retira(p, SE - .02, 1.3, .9)
    cae_(p, SE, 'D', 1.5, 1.15, 4, .45, .5, ti=1.5); folia(p, SE, 'D', 1., 'D5:1 F#5:.5 A5:1.5', 'violines agudos trompa laud consola piano', ca=.62); brillo_(p, SE + .1, 'A5 D6 F#6 A6 D7', .18); folia(p, SE + C, 'G', .85, 'B5:1 A5:.5 B5:1.5', 'violines agudos trompa laud consola', ca=.6); retira(p, CI - .02, .5, .5)
    # y el sobre de Año Nuevo, encima de la mesa
    folia(p, CI, 'Bb', .6, 'F5:1 F5:1.5 G5:.5', 'chelos laud violines', ca=.56); redoble(p, CI + C - .5, CI + C, .03, .4, Q / 8); cae_(p, CI + C, 'C', 1.3, .9, 3, .32); folia(p, CI + C, 'C', .95, 'E5:1 G5:1 C6:1', 'violines agudos trompa laud consola piano', ca=.6); acaba(p, CI + 2 * C, F, 'D6:5'); [una(p, CI + 2 * C + .75 + i * .25, 'clave', w, .40 - .02 * i, .9, -.2, 1., nave=.4, pista='guitarra') for i, w in enumerate('F#4 A4 D5 E5 D5 A4 F#4 D4'.split())]
    e = Clip(F, 0., 1.); planos(e, 3, .95); e.pon(CI + 2 * C, web('croa', dura=.95), 1.4, 0, pista='web'); return mezcla(p, [*((max(.02, t), .3 + .15 * k) for k, t in enumerate(CA)), (TI, .7), *((t, .3 + .08 * k) for k, t in enumerate(CU)), (LL, .9), (CT, .5), (AB + S3['corriente']['gira'][4], .5), (LA, .6), (SE, 1.), (CI + C, .6), (CI + 2 * C, .6)], e, -1, 'cuartos')
def midi_(w, k): return str_(midi(w) + k)


CLIPS = {'feliz': feliz_, 'biblioteca': biblioteca_, 'laminas': laminas_, 'cuartos': cuartos_}
if __name__ == '__main__':
    os.makedirs(sys.argv[1], exist_ok=True)
    for k in sys.argv[2:] or CLIPS: y = CLIPS[k](); guarda(y, f'{sys.argv[1]}/{k}.wav'); print(f'{k}: {y.shape[1] / SR:.2f} s, {sonoridad(y):.1f} LUFS, pico {20 * np.log10(np.abs(y).max()):.1f} dB', flush=True)
    if os.environ.get('MIDE'):
        for k, (a, b) in PARTES.items(): print(k, 'música / juego, por segundos:', ' '.join(f'{i}:{sonoridad(a[:, i * SR:(i + 1) * SR]):.0f}/{sonoridad(b[:, i * SR:(i + 1) * SR]):.0f}' for i in range(int(min(a.shape[1], b.shape[1]) / SR) - 1)))
