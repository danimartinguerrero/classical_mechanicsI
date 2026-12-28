# El vítor: las letras de VICTOR en un solo signo, pintado con almagre a brochazos sobre la piedra. 64 × 64
import sys, math, random
import numpy as np
from PIL import Image, ImageDraw
K = 16; W = H = 64
def curva(P, n=60):                                                            # Bézier de grado cualquiera
    o = []
    for i in range(n + 1):
        t = i / n; Q = [tuple(p) for p in P]
        while len(Q) > 1: Q = [((1 - t) * a[0] + t * b[0], (1 - t) * a[1] + t * b[1]) for a, b in zip(Q, Q[1:])]
        o.append(Q[0])
    return o
im = Image.new('L', (W * K, H * K), 0); d = ImageDraw.Draw(im)
def trazo(P, a=2.1, b=None, n=60):                                              # brocha que se afina de a hasta b
    b = a if b is None else b; C = curva(P, n)
    for i, (x, y) in enumerate(C):
        r = a + (b - a) * i / n; d.ellipse([(x - r) * K, (y - r) * K, (x + r) * K, (y + r) * K], fill=255)
def anillo(cx, cy, rx, ry, a0, a1, a=2.0, b=None): trazo_([(cx + rx * math.cos(math.radians(t)), cy + ry * math.sin(math.radians(t))) for t in np.linspace(a0, a1, 90)], a, b)
def trazo_(C, a, b=None):
    b = a if b is None else b
    for i, (x, y) in enumerate(C): r = a + (b - a) * i / len(C); d.ellipse([(x - r) * K, (y - r) * K, (x + r) * K, (y + r) * K], fill=255)
# V grande, con los remates rizados
trazo([(12, 11), (15, 13), (31.5, 56)], 1.9, 2.5); trazo([(52, 11), (49, 13), (32.5, 56)], 1.9, 2.5)
trazo([(12, 11), (7, 8), (4, 12), (7, 16)], 1.9, 1.1); trazo([(52, 11), (57, 8), (60, 12), (57, 16)], 1.9, 1.1)
# T: barra arriba y palo, que hace también de I
trazo([(21, 9), (32, 6.5), (43, 9)], 1.7); trazo([(32, 8), (32, 56)], 1.7, 2.2); trazo([(21, 9), (20, 12)], 1.5, .8); trazo([(43, 9), (44, 12)], 1.5, .8)
# O en el cruce
anillo(32, 27, 7.4, 8.2, 0, 360, 1.7)
# C a la izquierda
anillo(15.5, 35, 9.2, 10.6, -52, -308, 1.3, 1.6); trazo([(21.6, 26.8), (22.6, 28), (21, 29.6)], 1.7, 1)
# R a la derecha
trazo([(42, 24), (42.6, 36), (41, 47)], 1.8, 1.8); anillo(46.6, 29.4, 6.2, 5.4, -140, 118, 1.7); trazo([(45, 35), (51, 39), (52, 47), (59, 46)], 1.7, 1.1); trazo([(39.4, 47), (43, 47.4)], 1.3)
# cruz de abajo
trazo([(25, 58.5), (32, 57), (39, 58.5)], 1.5, .9)
A = np.asarray(im.resize((W, H), Image.BOX)).astype(float) / 255
r = np.random.default_rng(4); m = A > .46 + (r.random((H, W)) - .5) * .34
o = np.zeros((H, W, 4), np.uint8); C = [(0x9c, 0x24, 0x2e), (0xb4, 0x33, 0x38), (0x86, 0x1b, 0x2a), (0x74, 0x15, 0x27)]
for y in range(H):
    x = 0
    while x < W:
        l = 1 + int(r.integers(1, 6)); c = C[int(r.choice([0, 0, 0, 1, 1, 2, 3]))]; a = 255 if r.random() < .95 else 120
        for q in range(x, min(W, x + l)):
            if m[y, q]: o[y, q] = (*c, a)
        x += l
for y in range(1, H - 1):                                                       # borde de arriba, con la pintura más cargada
    for x in range(W):
        if m[y, x] and not m[y - 1, x] and r.random() < .75: o[y, x] = (0xcc, 0x4a, 0x46, 255)
        if m[y, x] and not m[y + 1, x] and r.random() < .7: o[y, x] = (0x74, 0x15, 0x27, 255)
for x, y, l in [(32, 59, 4), (42, 48, 3), (15, 46, 4), (24, 40, 2), (59, 47, 3)]:   # goterones
    for k in range(l):
        if y + k < H: o[y + k, x] = (0x86, 0x1b, 0x2a, 255 if k < l - 1 else 150)
I = Image.fromarray(o); I.save('../arte/vitor.png', optimize=True)
if len(sys.argv) > 1:
    B = Image.new('RGB', (W * 9, H * 9), '#d0884e'); J = I.resize(B.size, 0); B.paste(J, (0, 0), J); B.save(sys.argv[1])
