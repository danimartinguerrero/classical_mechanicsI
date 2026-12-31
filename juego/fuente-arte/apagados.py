# La gente de las colaboraciones antes de tener luz: su figura en sombra, con el borde de arriba teñido por la aurora.   python3 apagados.py elenco.png salida.png
import sys
from PIL import Image
import numpy as np
from cientificos import D, W, HH
FUERA = 64                                                    # los que van detrás de los de casa, en el orden de la hoja
R = np.array([[9, 12, 36], [16, 21, 56], [25, 32, 78], [37, 47, 104], [52, 66, 132]], float)
def apaga(a):
    s = a[..., 3] > 0; l = (a[..., :3] * [.3, .59, .11]).sum(-1) / 255; o = np.zeros_like(a); o[s] = np.c_[R[np.clip((l[s] * 4.4).astype(int), 0, 4)], np.full(s.sum(), 255)]
    arriba = s & ~np.roll(s, 1, 0); lado = s & ~np.roll(s, 1, 1); o[lado] = (58, 104, 122, 255); o[arriba] = (104, 196, 160, 255); return o
def hoja(entra, sale):
    M = np.asarray(Image.open(entra).convert('RGBA')); n = len(D) - FUERA; H = np.concatenate([apaga(M[(FUERA + i) * HH:(FUERA + i + 1) * HH, :W]) for i in range(n)]).astype(np.uint8)
    Image.fromarray(H, 'RGBA').quantize(16, method=Image.Quantize.FASTOCTREE, dither=0).save(sale, optimize=True); print(n, 'a oscuras')
if __name__ == '__main__': hoja(*sys.argv[1:3])
