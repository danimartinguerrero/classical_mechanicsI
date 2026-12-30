# La música, medida: para revisar una pieza cuando no se puede escuchar. De cada una dice el volumen, el reparto entre graves y agudos,
# el peso de cada instrumento y los choques de semitono, y deja un espectrograma y un .wav.
#   MUESTRAS=~/muestras python3 mide.py portada salto     lo deja en la carpeta donde se ejecuta. Hace falta matplotlib
import sys

import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt

from piezas import *


def bandas(y):
    f = np.fft.rfftfreq(y.shape[1], 1 / SR)
    s = (np.abs(np.fft.rfft(y)) ** 2).sum(0)
    total = s[f > 25].sum()
    cortes = [('60', 25, 88), ('120', 88, 177), ('250', 177, 354), ('500', 354, 707), ('1k', 707, 1414), ('2k', 1414, 2828), ('4k', 2828, 5657), ('8k', 5657, 11314)]
    return ' '.join(f'{n}:{10 * np.log10(s[(f >= a) & (f < b)].sum() / total):.0f}' for n, a, b in cortes)


def en_un_movil(y):                                                        # el altavoz de un teléfono no da los graves
    return sonoridad(np.stack([filtro(filtro(c, 'high', 320, 4), 'high', 250, 2) for c in y]))


def choques(notas):                                                        # semitonos y novenas menores que suenan a la vez más de 0,45 s
    c, n = {}, sorted(notas, key=lambda a: a[2])                           # (instrumento, nota, empieza, acaba, fuerza)
    for i, a in enumerate(n):
        for b in n[i + 1:]:
            if b[2] > a[3]:
                break
            juntas, d = min(a[3], b[3]) - b[2], abs(a[1] - b[1])
            if juntas > .45 and d in (1, 13) and min(a[4], b[4]) > .1 and not (a[0] == b[0] == 'cuerdas' and juntas < 1.2):
                c.setdefault((round(b[2], 1), min(a[1], b[1]), max(a[1], b[1])), (a[0], b[0], round(juntas, 1)))
    return c


def informe(k):
    p, y = cuece(k)
    guarda(y, k + '.wav')
    lados = 10 * np.log10(((y[0] - y[1]) ** 2).mean() / ((y[0] + y[1]) ** 2).mean())
    print(f'== {k}: {p.dur} s, {sonoridad(y):.1f} LUFS, en el altavoz de un móvil {en_un_movil(y):.1f}, pico {20 * np.log10(np.abs(y).max()):.1f} dB, lados {lados:.0f} dB')
    print('   bandas ' + bandas(y))
    q = {n: sonoridad(np.concatenate([sum(b.values()), sum(b.values())[:, :SR]], 1)) for n, b in p.pistas.items()}
    print('   instrumentos ' + ' '.join(f'{n}:{v - max(q.values()):.0f}' for n, v in sorted(q.items(), key=lambda a: -a[1])))
    print('   volumen cada 3 s ' + ' '.join(f'{10 * np.log10((y[:, i:i + 3 * SR] ** 2).mean() + 1e-12):.0f}' for i in range(0, p.n - 3 * SR, 3 * SR)))
    c = choques(p.notas)
    print(f'   choques {len(c)}: ' + ' | '.join(f'{t} s {nota(a)}-{nota(b)} {v[0]}/{v[1]} {v[2]} s' for (t, a, b), v in list(c.items())[:14]))
    return y


def dibuja(k, y):
    m, n, salto = y.mean(0), 16384, 2400
    ventana = np.hanning(n)
    x = np.array([np.abs(np.fft.rfft(m[i:i + n] * ventana)) for i in range(0, m.size - n, salto)]).T
    f = np.fft.rfftfreq(n, 1 / SR)
    tonos = 27.5 * 2 ** (np.arange(0, 7.6 * 36) / 36)                      # tercios de semitono desde el la más grave del piano
    filas = []
    for t in tonos:
        s = (f >= t / 2 ** (1 / 72)) & (f < t * 2 ** (1 / 72))
        filas.append(x[s].max(0) if s.any() else x[int(t / f[1])])
    z = 20 * np.log10(np.array(filas) + 1e-9)
    fig, a = plt.subplots(figsize=(17, 7))
    a.imshow(z, origin='lower', aspect='auto', extent=(0, y.shape[1] / SR, 21, 21 + 7.6 * 12), vmin=z.max() - 66, vmax=z.max(), cmap='magma')
    a.set_yticks(range(24, 112, 12))
    a.set_yticklabels([nota(q) for q in range(24, 112, 12)])
    a.set_title(k)
    fig.tight_layout()
    fig.savefig(k + '.png', dpi=70)
    plt.close(fig)


if __name__ == '__main__':
    for k in sys.argv[1:]:
        dibuja(k, informe(k))
