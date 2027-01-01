# Muestra de cartas montadas:  python3 prueba.py salida.png escala columnas 0101 0104 …   (sin lista, las de los meses que se pidan: enero febrero…)
import sys, importlib; from pinta import *
sal, z, col, *L = sys.argv[1:]; z, col = int(z), int(col); MESES = 'enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre'.split(); Q = []
for m in L:
    if m in MESES: importlib.import_module(m)
    else: importlib.import_module(MESES[int(m[:2]) - 1]); Q.append(m)
Q = Q or sorted(CARTAS); o = Image.new('RGB', ((84 * z + 6) * col, (96 * z + 6) * -(-len(Q) // col)), '#808080')
for k, n in enumerate(Q):
    c = Carta()
    try: CARTAS[n](c)
    except Exception as e: print(n, repr(e))
    i = c.F.img(); [i.alpha_composite(t.img()) for t in (c.M, c.D)]; i = i.crop((3, 3, 87, 99)).resize((84 * z, 96 * z), 0).convert('RGB'); o.paste(i, ((k % col) * (84 * z + 6) + 3, (k // col) * (96 * z + 6) + 3))
o.save(sal)
