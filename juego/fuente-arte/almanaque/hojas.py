# Junta las 60 efemérides en doce hojas, una por mes: cinco cartas de lado y tres planos (fondo, medio y delante) de alto.   python3 hojas.py ../../arte
import os, sys, importlib; from pinta import *
from multiprocessing import Pool
MESES = 'enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split(); DEST = sys.argv[1] if len(sys.argv) > 1 else '../../arte'
def mes(k):
    importlib.import_module(MESES[k]); Q = sorted(n for n in CARTAS if n[:2] == f'{k + 1:02d}'); o = Image.new('RGBA', (90 * 5, 102 * 3))
    for i, n in enumerate(Q):
        c = Carta(); CARTAS[n](c); [o.paste(t.img(), (i * 90, j * 102)) for j, t in enumerate((c.F, c.M, c.D))]
    a = np.array(o); a[a[..., 3] == 0] = 0; o = Image.fromarray(a); u = len(np.unique(a.reshape(-1, 4), axis=0)); p = o.quantize(255, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE) if u > 256 else o.quantize(256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE)
    q = np.array(p.convert('RGBA')).astype(int); e = np.abs(q - a.astype(int)).max(); p.save(f'{DEST}/almanaque-{k + 1:02d}.png', optimize=True); return MESES[k], len(Q), u, int(e), os.path.getsize(f'{DEST}/almanaque-{k + 1:02d}.png')
if __name__ == '__main__':

    with Pool(4) as P: R = P.map(mes, range(12))
    for r in R: print(*r)
    print(sum(r[-1] for r in R))
