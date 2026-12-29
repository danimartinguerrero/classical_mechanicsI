# La maquinita de la portada, 17 × 23: la consola de bolsillo que hace de botón para instalar el juego (solo sale en la versión que se instala como app).
# Cuatro cuadros: la rana en la pantalla, parpadeo, croando y la flecha de descarga. Los junta arma.py; para verlos ampliados, python3 maquinita.py muestra.png
import sys; from pix import *
C = dict(o='#1a0f33', L='#ffe9d2', m='#e6dcec', b='#c3b9de', c='#b3a8d4', d='#8478b4', D='#5d5190', k='#352a5e', K='#4a3d7c', g='#c4e886', G='#a3d268', f='#21473a', l='#eafbb8', p='#2a1f4a', P='#4a3d7c', r='#ff6f5e', R='#ffc4b2', s='#7a6eab')
PANTALLA = [
 ['.........', '.f.....f.', 'flf...flf', 'fffffffff', 'fffffffff', 'flffffflf', 'fflllllff', '.fffffff.'],
 ['.........', '.........', '.ff...ff.', 'fffffffff', 'fffffffff', 'flffffflf', 'fflllllff', '.fffffff.'],
 ['.f.....f.', 'flf...flf', 'fffffffff', 'flffffflf', 'fflllllff', 'fffffffff', '.flllllf.', '..fffff..'],
 ['...fff...', '...fff...', '.fffffff.', '..fffff..', '...fff...', '....f....', '.f.....f.', '.fffffff.'],
]
CUERPO = '''
..ooooooooooooo..
.oLLLLmLLLLLmmbo.
oLmbbcbbbbbbcbbdo
oLbkkkkkkkkkkkbdo
oLbk*********Kbdo
oLck*********Kbdo
oLbk*********Kcdo
oLbk*********Kbdo
oLbk*********Kbdo
oLck*********Kbdo
oLbk*********Kbdo
oLbk*********Kcdo
oLbkKKKKKKKKrKbdo
oLbbbbcbbbbbbbbdo
oLbbpbbbbbbRrbbdo
oLbpPpbbbbbrdbcdo
oLbbpbbbRrbbbbbdo
oLcbbbbbrdbbbbbdo
omcbbbbbbbbbcbbdo
omccssbssbbsbsbdo
omcbbbbbbbbsbsdDo
.oddddcdddddddDo.
..ooooooooooooo..'''.strip().split('\n')


def cuadro(k):
    p = Pix(17, 23)
    for y, f in enumerate(CUERPO):
        assert len(f) == 17, (y, f)
        for x, c in enumerate(f):
            if c in '.': continue
            if c == '*': q = PANTALLA[k][y - 4][x - 4]; c = q if q != '.' else 'l' if (x + y) == 8 or (x, y) == (5, 4) else 'G' if x == 12 or y == 11 else 'g'
            p.px([(x, y)], C[c])
    return p


if __name__ == '__main__': muestra([cuadro(k) for k in range(4)], sys.argv[1], 9, '#26224a')
