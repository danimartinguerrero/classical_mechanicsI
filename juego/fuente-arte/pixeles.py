# Pasa el dibujo a píxeles: color dominante de cada celda dentro de la paleta y un contorno de un píxel
import sys, numpy as np
from PIL import Image
from logo import PAL as Q, NEG, BLA
rgb = lambda h: [int(h[i:i + 2], 16) for i in (1, 3, 5)]; PAL = np.array([rgb(h) for h in Q], float); iN, iB = Q.index(NEG), Q.index(BLA)
def pixela(f, w, borde='#12102c'):
    a = np.asarray(Image.open(f).convert('RGBA'), float); H, W = a.shape[:2]; h = round(H / W * w); o = np.zeros((h + 2, w + 2, 4), np.uint8)
    for j in range(h):
        for i in range(w):
            b = a[H * j // h:H * (j + 1) // h, W * i // w:W * (i + 1) // w].reshape(-1, 4); m = b[:, 3] > 128
            if m.mean() < .5: continue
            n = np.bincount(((b[m, None, :3] - PAL[None]) ** 2).sum(2).argmin(1), minlength=len(PAL)).astype(float); n[iN] *= 1.35; n[iB] *= 1.25; o[j + 1, i + 1] = (*PAL[n.argmax()].astype(int), 255)
    s = o[..., 3] > 0; v = np.zeros_like(s); v[1:] |= s[:-1]; v[:-1] |= s[1:]; v[:, 1:] |= s[:, :-1]; v[:, :-1] |= s[:, 1:]
    if borde: o[v & ~s] = (*rgb(borde), 255)
    return Image.fromarray(o, 'RGBA')
if __name__ == '__main__':
    d, w = sys.argv[1], int(sys.argv[2])
    for f in sys.argv[3:]: pixela(f'{d}/{f}.png', w).save(f'{d}/{f}-{w}.png', optimize=True)
