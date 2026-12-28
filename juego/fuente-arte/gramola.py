# El gramófono de la portada, 34 × 34: bocina de ocho pétalos, disco y caja de madera, con la luz del atardecer por la izquierda.
# Cuatro cuadros: parado y tres sonando. Los junta arma.py; para verlos ampliados, python3 gramola.py muestra.png
import sys, math; from pix import *
O = '#1a0f33'; ORO = ['#6b2f3e', '#94473c', '#c06a3a', '#e8963e', '#ffc257', '#ffe08a', '#fff4c4']


def cuadro(k):
    p = Pix(34, 34); cx, cy = 13.5, 12.5; hx, hy = 16.2, 14.6; q = (0, .0, .35, .7)[k]          # centro de la boca, garganta y lo que se abre al sonar
    # caja: tapa vista desde arriba, frente a tablas, zócalo y patas
    p.pon(p.poli([(8, 25), (27, 25), (30, 28), (5, 28)]), '#c4735a'); p.pon(p.rec(5, 27, 30, 32), '#7a4138'); p.pon(p.rec(5, 28, 30, 29), '#a85a48')
    p.px([(x, 29) for x in (6, 7, 8, 12, 13, 14, 15, 21, 22, 23)], '#8f4c3e'); p.px([(x, 30) for x in (8, 9, 17, 18, 19, 25, 26)], '#8f4c3e'); p.px([(x, 30) for x in (12, 13, 22, 23)], '#5f3032'); p.pon(p.rec(5, 31, 30, 32), '#54283a')
    p.px([(5, y) for y in range(28, 32)], '#ffb58a'); p.px([(x, 28) for x in range(5, 13)], '#ffc79a'); p.px([(6, 32), (7, 32), (27, 32), (28, 32)], '#54283a')
    p.px([(17, 29), (18, 29), (16, 30), (19, 30), (17, 31), (18, 31)], '#ffc257'); p.px([(17, 30), (18, 30)], '#fff4c4')                  # medallón
    # disco y brazo
    p.pon(p.eli(17, 26.2, 8.4, 1.7), O); p.pon(p.eli(17, 25.7, 7.6, 1.35), '#33235e'); g = [(11, 25), (12, 25), (22, 26), (23, 26)] if k in (0, 2) else [(13, 24), (14, 24), (15, 24), (19, 26), (20, 26), (21, 26)]
    p.px(g, '#8f7ce0'); p.px([(16, 25), (17, 25), (18, 25)], '#ff6f5e'); p.px([(17, 25)], '#fff4c4')
    # cuello: sale de la garganta, da la vuelta por detrás y baja al disco
    C = [(hx + 1.5, hy + .6), (20.5, 16.6), (23.4, 17.4), (25.4, 19.2), (25.6, 21.6), (24.4, 23.6), (22.6, 24.4)]; m = np.zeros((34, 34), bool)
    for i in range(len(C) - 1):
        for s in np.linspace(0, 1, 12): u = (i + s) / (len(C) - 1); x, y = C[i][0] + (C[i + 1][0] - C[i][0]) * s, C[i][1] + (C[i + 1][1] - C[i][1]) * s; m |= p.eli(x, y, 2.5 - 1.3 * u, 2.5 - 1.3 * u)
    p.borde(O, True, m); p.pon(m, ORO[3]); a = np.zeros_like(m); a[:-1] |= m[:-1] & ~np.pad(m, ((1, 0), (0, 0)))[:-2]; p.pon(m & ~np.pad(m, ((0, 1), (0, 0)))[1:], ORO[1]); p.pon(m & ~np.pad(m, ((0, 0), (0, 1)))[:, 1:], ORO[1]); p.pon(m & ~np.pad(m, ((1, 0), (0, 0)))[:-1], ORO[5])
    # bocina: ocho pétalos; el tono baja hacia la garganta y en la unión de los pétalos
    X, Y = p.X - cx, p.Y - cy; r = np.hypot(X / (10.6 + q), Y / (11.2 + q)); th = np.arctan2(Y, X) + .25; n = 8; f = np.abs(((th / (2 * np.pi) * n) % 1) - .5) * 2; R_ = 1 - .13 * f ** 3; B = r < R_
    X2, Y2 = p.X - hx, p.Y - hy; d = np.hypot(X2, Y2); lejos = np.clip(d / 13.5, 0, 1); luz = -(X * .75 + Y * .55) / 11
    t = 1.0 + 4.1 * lejos ** .8 + .95 * luz - 1.5 * (f > .80) * (lejos > .22) + .55 * (f < .28); t = np.where(r > R_ - .10, t + 1.25, t); t = np.clip(np.floor(t), 0, 6).astype(int)
    p.borde(O, True, B)
    for i, c in enumerate(ORO): p.pon(B & (t == i), c)
    p.pon(p.eli(hx, hy, 3.1, 3.3), '#3a1530'); p.pon(p.eli(hx + .4, hy + .4, 2., 2.2), O)
    # manivela
    p.px([(30, 29), (31, 29), (32, 28), (32, 27)], '#cfe0ff'); p.px([(32, 26), (32, 25)], '#ff6f5e'); p.px([(31, 30), (32, 29)], '#5a6aa8')
    p.borde(O); return p


if __name__ == '__main__': muestra([cuadro(k) for k in range(4)], sys.argv[1], 9, '#26224a')
