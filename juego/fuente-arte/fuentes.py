# Mete las fuentes dentro de la web (juego/fuentes.css) para que la letra no dependa de Google ni en la primera visita ni en la tarjeta del enlace.
# Solo el alfabeto latino; las letras griegas y las raras las sigue sirviendo Google cuando hacen falta.   python3 fuentes.py
import re, os, base64, urllib.request
UA = {'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36'}
G = 'https://fonts.googleapis.com/css2?'; Q = ['family=Alegreya+Sans:ital,wght@0,400;0,500;0,700;1,400&family=Alegreya:ital,wght@1,600&family=Jersey+25&display=swap', 'family=Source+Sans+3:wght@500&family=Source+Serif+4:ital,wght@1,600&text=0123456789&display=swap']
baja = lambda u: urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=30).read()
L = ['/* Alegreya, Alegreya Sans, Jersey 25, Source Sans 3 y Source Serif 4, de sus autores, con licencia SIL Open Font License 1.1 (https://openfontlicense.org). Lo escribe fuente-arte/fuentes.py */']
for q in Q:
    for n, b in re.findall(r'(?:/\* ([\w-]+) \*/\s*)?@font-face \{(.*?)\}', baja(G + q).decode(), re.S):
        if n and n != 'latin': continue
        g = lambda k: (re.search(k + r':\s*([^;]+);', b) or ['', ''])[1].strip(); d = base64.b64encode(baja(re.search(r'url\(([^)]+)\)', b)[1])).decode()
        L.append(f"@font-face {{ font-family: {g('font-family')}; font-style: {g('font-style')}; font-weight: {g('font-weight')}; font-display: block; unicode-range: {g('unicode-range') or 'U+30-39'}; src: url(data:font/woff2;base64,{d}) format('woff2'); }}")
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'fuentes.css'); open(D, 'w').write('\n'.join(L) + '\n'); print(len(L) - 1, 'fuentes', os.path.getsize(D), 'bytes')
