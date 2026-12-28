# El rótulo: letra gótica pasada a casillas, luz de atardecer por franjas y la rana con su calavera haciendo de «o».
import sys; from pincel import *; from PIL import ImageFont, ImageDraw
BANDAS = ['#fffbe8', '#fff0c0', '#ffdc92', '#ffbe6e', '#ff9a5c', '#f0725a', '#c94a62', '#8f3468']
def letras(txt, fuente, k):
    f = ImageFont.truetype(fuente, k); b = f.getbbox(txt); i = Image.new('L', (b[2] + 6, int(k * 1.5)), 0); d = ImageDraw.Draw(i); d.fontmode = '1'; d.text((2, 0), txt, 255, font=f); return np.array(i) > 0, f
def rotulo(fuente, k, rana, partes=('Eppur si cr', 'a'), hueco=1, sem=4, dos=False):
    r = np.array(Image.open(rana).convert('RGBA')); A, f = letras(partes[0], fuente, k); B, _ = letras(partes[1], fuente, k); ref, _ = letras('x', fuente, k); yy = np.nonzero(ref.any(1))[0]; x0, base = yy[0], yy[-1] + 1
    a_ = np.nonzero(A.any(0))[0]; A = A[:, a_[0]:a_[-1] + 1]; b_ = np.nonzero(B.any(0))[0]; B = B[:, b_[0]:b_[-1] + 1]; q = np.nonzero(r[..., 3].any(0))[0]; r = r[:, q[0]:q[-1] + 1]; p = np.nonzero(r[..., 3].any(1))[0]; r = r[p[0]:p[-1] + 1]
    M = 5; sube = max(0, r.shape[0] - base + 2); W = A.shape[1] + r.shape[1] + B.shape[1] + 2 * hueco + 2 * M; H = A.shape[0] + sube + M; L = np.zeros((H, W), bool); L[sube:sube + A.shape[0], M:M + A.shape[1]] = A; xr = M + A.shape[1] + hueco; xb = xr + r.shape[1] + hueco; L[sube:sube + B.shape[0], xb:xb + B.shape[1]] |= B
    ys = np.nonzero(L.any(1))[0]; t = Tela(W, H); y0, y1 = ys[0], sube + base; u = (t.Y - y0) / (y1 - y0); n = racha(W, H, sem, 4); S = L.copy()
    for dx, dy in [(a, b) for a in (-1, 0, 1) for b in (-1, 0, 1)]: S |= corre(L, dx, dy)
    S2 = S | corre(S, 0, 1) | corre(S, 0, 2); t.pon(S2, '#1a0f33'); t.pon(corre(L, 0, 1) & ~L, '#5a2350'); t.pon(corre(L, 0, 2) & ~L & ~corre(L, 0, 1), '#3a1846'); t.tonos(L, np.floor(np.clip(u * .92, 0, 1.2) * 7 + (n - .5) * 1.1), BANDAS); t.pon(L & ~corre(L, 0, 1) & (n > .2), '#ffffff'); t.pon(L & ~corre(L, 1, 0) & (u < .62) & (n > .55), '#ffffff')
    o = Tela(r.shape[1], r.shape[0]); o.a[:] = r; yr = sube + base - r.shape[0] + 1; t.pega(o, xr, yr); return t, (int(xr), int(yr))
if __name__ == '__main__':
    d, s, F = sys.argv[1:4]
    for n, k, z in (('rotulo', 47, 26), ('rotulo-g', 66, 40)): t, p = rotulo(F, k, f'{s}/a-{z}.png'); t.guarda(d + n + '.png'); print(n, t.w, t.h, 'rana en', p)
