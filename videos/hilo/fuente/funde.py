# Suaviza los cambios de pantalla de un solo fotograma con un fundido de 0,23 s:  python3 funde.py <carpeta>…
import cv2, sys, glob, numpy as np
N = 14
for d in sys.argv[1:]:
    F = sorted(glob.glob(d + '/*.png')); a = None; C = []
    for i, f in enumerate(F):
        y = cv2.imread(f, cv2.IMREAD_REDUCED_COLOR_4).astype(np.float32)
        if a is not None and np.abs(y - a).mean() > 55: C.append(i)
        a = y
    for c in C:
        A = cv2.imread(F[c - 1]).astype(np.float32)
        for k in range(min(N, len(F) - c)):
            u = (k + 1) / (N + 1); u = u * u * (3 - 2 * u); cv2.imwrite(F[c + k], np.round(A * (1 - u) + cv2.imread(F[c + k]).astype(np.float32) * u).astype(np.uint8), [cv2.IMWRITE_PNG_COMPRESSION, 1])
    print(d.split('/')[-1], len(F), 'cambios en', [round(c / 60, 2) for c in C])
