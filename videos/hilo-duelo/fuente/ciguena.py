# La cigüeña que lleva el reto, en grande: ocho pasos de aleteo y la carta aparte, para que cuelgue del pico. Solo sale en el vídeo.
#   python3 ciguena.py        deja ciguena.png (ocho de 132 × 128 y la carta, de 26 × 22, a la derecha)
import os, sys, math, numpy as np
AQ = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(AQ, '../../../juego/fuente-arte'))
from pincel import *
W, H, N = 132, 128, 8; HX, HY = 58, 66                                     # el hombro, de donde salen las alas
BL = ['#6f6aa8', '#a3a0d0', '#cfd0ec', '#f4f3fb', '#ffffff']; NG = ['#120e2a', '#1e1840', '#342a5e', '#564a8a']; RJ = ['#8f2c34', '#d84a3c', '#ff7a50', '#ffb27a']; SOL_ = '#ffe2ae'


def cinta(t, P, g0, g1, R, sem, luz=None):                                  # una tira que se afina, a pinceladas, por los puntos P
    M = np.zeros((t.h, t.w), bool); n = 60
    for i in range(n + 1):
        u = i / n * (len(P) - 1); k = min(int(u), len(P) - 2); f = u - k; x = P[k][0] * (1 - f) + P[k + 1][0] * f; y = P[k][1] * (1 - f) + P[k + 1][1] * f; g = g0 + (g1 - g0) * i / n; M |= np.hypot(t.X - x, t.Y - y) < g
    t.pon(M, R[1]); t.trazos(M, 30, (3, 8), (-.3, .3), R, sem); luz and t.filo(M, .2, -1, luz, .8, sem); return M


def ala(t, a1, a2, s, lejos):                                               # a1, a2: lo que suben el brazo y la mano; s: hacia quién mira (cerca baja un poco en pantalla)
    L1, L2 = 25, 37; k = .30 * s; q = lambda a, L: (-math.sin(a) * L + math.cos(a) * L * k); cx, cy = HX, HY - 3 + s * 1.5; mx, my = cx - 3 + 4 * math.cos(a1), cy + q(a1, L1); px, py = mx - 12 - 5 * math.cos(a2), my + q(a2, L2)
    B = []; n = 9
    for i in range(n + 1): u = i / n; B.append((cx + (mx - cx) * u + 12 + 5 * math.sin(math.pi * u * .8) - 3 * u, cy + 3 + (my - cy - 3) * u))          # el canto de delante, combado hacia la muñeca
    for i in range(n + 1): u = 1 - i / n; B.append((cx + (mx - cx) * u - 22 + 9 * u + 3 * math.sin(math.pi * u), cy + 6 + (my + 2 * s - cy - 6) * u))
    b = t.poli(B); b |= (np.hypot((t.X - mx) / 13, (t.Y - my) / 4.2) < 1); R = BL[:4] if lejos else BL[1:]; t.pon(b, R[2 if not lejos else 1]); an = math.atan2(my - cy, mx - cx)
    t.trazos(b, 70, (4, 12), an, R, 11 + int(a1 * 9) % 7); t.trazos(b & (t.X < cx - 6), 16, (4, 10), an, [BL[1], BL[0]] if not lejos else [BL[0], '#5a5590'], 3)
    # la mano: diez plumas negras que se abren como dedos, la de delante la más larga
    M = np.zeros_like(b)
    for i in range(9):
        u = i / 8; x0, y0 = mx + 12 - 24 * u, my + 2.4 * s * u; l = (1 - .56 * u ** 1.25) * (.90 + .10 * min(1, i / 1.5)); x1, y1 = mx + (px - mx) * l + 15 - 40 * u - 4 * math.sin(a2) * u, my + (py - my) * l + 5 * s * u; g = 2.7 - .5 * u; d = math.hypot(x1 - x0, y1 - y0) or 1; nx, ny = -(y1 - y0) / d, (x1 - x0) / d
        p = t.poli([(x0 + nx * g, y0 + ny * g), (x1 + nx * .9, y1 + ny * .9), (x1 - nx * .9, y1 - ny * .9), (x0 - nx * g, y0 - ny * g)]); t.pon(p, (NG if not lejos else NG[1:])[1 + (i % 2)]); M |= p
    ang = math.atan2(py - my, px - mx); t.trazos(M, 46, (5, 14), ang, NG if not lejos else NG[1:], 5); t.trazos(M & (t.X > mx + 3), 7, (4, 9), ang, [NG[3], '#7a6cb0'], 8)
    # donde se juntan blanco y negro, plumas sueltas; y el canto de delante coge el sol
    j = (np.abs((t.X - mx) * math.cos(ang) + (t.Y - my) * math.sin(ang)) < 4) & (b | M); t.trazos(j, 14, (3, 8), ang, [R[-1], R[2], NG[2]], 9); t.filo(b | M, 1, -.25, SOL_ if not lejos else '#d8b8c8', .72, 7)


def paso(i):
    t = Tela(W, H); f = 2 * math.pi * i / N; a1 = .18 + .92 * math.cos(f); a2 = .05 + 1.05 * math.cos(f - .85); y = 1.6 * math.sin(f)          # la mano va por detrás del brazo
    ala(t, a1 * .94, a2 * .94, -1, True)
    for d in (0, 3): cinta(t, [(28, 71 + d + y * .4), (14, 72 + d * .8 + y * .2), (2, 74 + d * .5)], 1.2, .9, RJ[:3], 4 + d, RJ[3] if not d else None)      # las patas, estiradas atrás
    c = ((t.X - 51) / 27) ** 2 + ((t.Y - 69 - (t.X - 51) * -.03) / 9.6) ** 2 < 1; c |= t.poli([(30, 64), (15, 68), (14, 71), (32, 76)]); t.pon(c, BL[3]); t.trazos(c, 150, (5, 15), (-.12, .1), BL[2:], 2); t.trazos(c & (t.Y > 72), 60, (5, 16), (-.1, .16), BL[:3], 6); t.trazos(c & (t.Y > 76), 14, (4, 9), 0, [BL[0], '#8a6fae'], 7); t.trazos(c & (t.X < 28), 9, (4, 10), .06, NG[1:], 8)
    cinta(t, [(70, 66.5), (80, 66), (90, 64 + y * .2), (98, 61 + y * .4), (104, 59.6 + y * .5)], 6.6, 2.7, BL[2:], 12, None); g = np.hypot((t.X - 104.5) / 1.18, t.Y - 59.4 - y * .5) < 4.7; t.pon(g, BL[4]); t.trazos(g & (t.Y > 61), 6, (2, 5), 0, BL[1:3], 3)
    for k in range(5): t.px(76 + k * 3, 72 - k * .8, BL[1]); t.px(77 + k * 3, 73 - k * .8, BL[2])                                                   # las plumas largas del pecho
    e = int(round(y * .5)); t.b(105, 58 + e, 3, 2, NG[0]); t.px(106, 58 + e, '#ffffff'); t.b(103, 59 + e, 2, 1, NG[2])
    for k in range(21): z = 58.6 + e + k * .10; t.b(109 + k, z, 1, 3.2 - k * .10, RJ[1]); t.px(109 + k, z, RJ[2] if k % 5 else RJ[3]); k < 15 and t.px(109 + k, z + 2.4 - k * .07, RJ[0])
    ala(t, a1, a2, 1, False); r = (np.hypot((t.X - HX + 3) / 19, (t.Y - HY + 1) / 5.5) < 1) & t.solido(); t.trazos(r, 46, (4, 12), (-.15, .1), BL[2:], 21); return t                                   # el hombro, cosido al cuerpo


def carta():                                                                # sobre de pergamino, con su cuerda y su lacre
    t = Tela(26, 22); m = (t.X > 1) & (t.X < 25) & (t.Y > 5) & (t.Y < 21); t.pon(m, '#f0d9a8'); t.trazos(m, 60, (3, 10), (-.08, .08), ['#f7e6bf', '#e6c98f', '#fff2d2', '#dcb87c'], 4)
    for k in range(12): t.px(1 + k, 5 + k * .72, '#a8794c'); t.px(24 - k, 5 + k * .72, '#a8794c'); t.px(1 + k, 6 + k * .72, '#fff6de'); t.px(24 - k, 6 + k * .72, '#fff6de')
    t.b(1, 20, 24, 1, '#9a6a44'); t.b(1, 5, 1, 16, '#b98a58'); t.b(24, 5, 1, 16, '#9a6a44'); t.b(1, 5, 24, 1, '#fff2d2'); q = np.hypot(t.X - 13, t.Y - 13.4); t.pon(q < 4.2, '#8f1f2c'); t.pon(q < 3.4, '#cf3a3a'); t.pon((q < 3.4) & (t.X + t.Y < 24.6), '#ff7a62'); t.b(12, 12, 2, 1, '#8f1f2c'); t.b(11, 13, 4, 1, '#8f1f2c'); t.b(12, 14, 2, 1, '#8f1f2c')
    for k in range(5): t.px(12 - k * .3, k, '#6d4a3c'); t.px(13 + k * .3, k, '#9a6a44')
    return t


if __name__ == '__main__':
    o = np.zeros((H, W * N + 26, 4), np.uint8)
    for i in range(N): o[:, W * i:W * (i + 1)] = paso(i).a
    o[:22, W * N:] = carta().a; Image.fromarray(o).save(os.path.join(AQ, 'ciguena.png'), optimize=True); print(o.shape)
