# Las letras que juego/fuentes.css no trae: griegas, exponentes y acentos de otros idiomas. En la versión de Claude las sirve Google; aquí van dentro.
# Mira qué caracteres usa el juego y pide solo esos.   python3 fuentes.py
import re, os, glob, base64, urllib.request, urllib.parse
A = os.path.dirname(os.path.abspath(__file__)) + '/'; J = A + '../'; UA = {'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36'}
baja = lambda u: urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=30).read(); ya = set()
for r in set(re.findall(r'unicode-range: ([^;]+);', open(J + 'fuentes.css').read())):
    for z in r.split(','): a, _, b = z.strip()[2:].partition('-'); ya |= set(range(int(a, 16), int(b or a, 16) + 1))
T = set(''.join(open(f).read() for f in [J + 'index.html', J + 'estilo.css', A + 'instala.js', *glob.glob(J + '*.js'), *glob.glob(J + '*/*.js')])); falta = sorted(c for c in T if 126 < ord(c) < 0x2500 and ord(c) not in ya); L = ['/* Más letras de Alegreya y Alegreya Sans, con licencia SIL Open Font License 1.1. Lo escribe app/fuentes.py */']; t = ''.join(falta)
puestas = {}                                                      # las que Alegreya no tiene, como el menos de los exponentes, se piden a Source Sans 3, que se le parece
for fam, eje, pesos, como in (('Alegreya Sans', 'ital,wght', ('0,400', '0,500', '0,700', '1,400'), ''), ('Alegreya', 'ital,wght', ('1,600',), ''), ('Jersey 25', '', ('',), ''), ('Source Sans 3', 'ital,wght', ('0,400', '0,500', '0,700', '1,400'), 'Alegreya Sans')):
    for p in pesos:
        if como: t = ''.join(c for c in falta if ord(c) not in puestas[como, p])
        try: css = baja('https://fonts.googleapis.com/css2?family=' + fam.replace(' ', '+') + (f':{eje}@{p}' if p else '') + '&text=' + urllib.parse.quote(t) + '&display=swap').decode()
        except Exception as e: print(fam, p, e); continue
        for b in re.findall(r'@font-face \{(.*?)\}', css, re.S):
            g = lambda k: (re.search(k + r':\s*([^;]+);', b) or ['', ''])[1].strip(); w = baja(re.search(r'url\(([^)]+)\)', b)[1]); nombre = f'/tmp/_{os.getpid()}.woff2'; open(nombre, 'wb').write(w)
            from fontTools.ttLib import TTFont; tiene = sorted(set(TTFont(nombre).getBestCmap()) & {ord(c) for c in falta}); os.remove(nombre); tiene = [x for x in tiene if x not in puestas.get((como or fam, p), ())]; print(fam, p, len(w), 'bytes', ''.join(map(chr, tiene)))
            puestas[como or fam, p] = set(tiene) | puestas.get((como or fam, p), set())
            if tiene: L.append(f"@font-face {{ font-family: {repr(como) if como else g('font-family')}; font-style: {g('font-style')}; font-weight: {g('font-weight')}; font-display: block; unicode-range: {', '.join('U+%X' % c for c in tiene)}; src: url(data:font/woff2;base64,{base64.b64encode(w).decode()}) format('woff2'); }}")
open(A + 'libre/fuentes-mas.css', 'w').write('\n'.join(L) + '\n'); print(len(falta), 'caracteres,', len(L) - 1, 'fuentes,', os.path.getsize(A + 'libre/fuentes-mas.css'), 'bytes'); print('de ninguna:', ''.join(c for c in falta if ord(c) not in puestas['Alegreya Sans', '0,400']))
