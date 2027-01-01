# Las letras con la tinta dentro, para todo lo que va sobre piedra, papel o cartas (juego/tinta.css).
# Hay móviles que oscurecen las webs por su cuenta: aclaran toda letra oscura, se salten lo que se salten, y no ven que debajo hay un botón dorado pintado.
# Estas son las mismas fuentes del juego, pero cada letra trae su color, como un emoji, y el navegador no lo puede cambiar. Lleva también los iconos de casillas.
#   python3 tinta.py      (hacen falta fonttools y brotli; los iconos salen de nucleo.js)
import re, os, io, base64
from fontTools.ttLib import TTFont
from fontTools.colorLib.builder import buildCOLR, buildCPAL
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
A = os.path.dirname(os.path.abspath(__file__)) + '/'; J = A + '../'; TINTA = (0x1d, 0x12, 0x33)
L = ['/* Las fuentes del juego con la tinta dentro: por qué, en estilo.css. Alegreya Sans y Jersey 25 (SIL Open Font License 1.1, https://openfontlicense.org) y las de KaTeX (MIT). Lo escribe fuente-arte/tinta.py */']

def entinta(f):
    forma = f['glyf'] if 'glyf' in f else None; con = [g for g in f.getGlyphOrder() if (forma[g].numberOfContours if forma else 1)]
    f['COLR'] = buildCOLR({g: [(g, 0)] for g in con}, version=0); f['CPAL'] = buildCPAL([[tuple(c / 255 for c in TINTA) + (1,)]])
    return f
def pon(f, fam, estilo='normal', peso=400, rango=None):
    o = io.BytesIO(); f.flavor = 'woff2'; f.save(o)
    L.append(f"@font-face {{ font-family: '{fam}'; font-style: {estilo}; font-weight: {peso}; font-display: block; " + (f'unicode-range: {rango}; ' if rango else '') + f"src: url(data:font/woff2;base64,{base64.b64encode(o.getvalue()).decode()}) format('woff2'); }}"); print(fam, estilo, peso, len(o.getvalue()))

for c in ('fuentes.css', 'app/libre/fuentes-mas.css'):
    for b in re.findall(r'@font-face *\{(.*?)\}', open(J + c).read(), re.S):
        g = lambda k: re.search(k + r':\s*([^;]+);', b)[1].strip(" '"); fam = g('font-family')
        if fam in ('Jersey 25', 'Alegreya Sans'): pon(entinta(TTFont(io.BytesIO(base64.b64decode(re.search(r'base64,([^)]+)\)', b)[1])))), fam + ' Tinta', g('font-style'), g('font-weight'), g('unicode-range'))
for n, fam, e, p in (('Main-Regular', 'Main', 'normal', 400), ('Main-Bold', 'Main', 'normal', 700), ('Math-Italic', 'Math', 'italic', 400), ('Math-BoldItalic', 'Math', 'italic', 700), ('Caligraphic-Regular', 'Cal', 'normal', 400), ('AMS-Regular', 'AMS', 'normal', 400), *((f'Size{i}-Regular', f'Size{i}', 'normal', 400) for i in range(1, 5))):
    pon(entinta(TTFont(J + f'app/libre/katex/fonts/KaTeX_{n}.woff2')), f'KaTeX_{fam} Tinta', e, p)

# ---- los iconos: cada casilla son 100 unidades de 1000, así que a 10k píxeles de letra cada casilla mide k
s = open(J + 'nucleo.js').read(); D = s[s.index('const Icono = '):]; D = D[D.index('const D = {') + 11:D.index('\n  };')]
G = {n: eval(re.sub(r"\.replace\(('[^']*'), ('[^']*')\)", r'.replace(\1, \2, 1)', v)).split('/') for n, v in re.findall(r"(\w+): ('[^']*'(?:\.replace\('[^']*', '[^']*'\))*)", D)}
def iconos(color):
    b = FontBuilder(1000, isTTF=True); N = ['.notdef', *G]; b.setupGlyphOrder(N); b.setupCharacterMap({0xE000 + i: n for i, n in enumerate(G)}); gl = {'.notdef': TTGlyphPen(None).glyph()}; an = {'.notdef': (1000, 0)}
    for n, F in G.items():
        p = TTGlyphPen(None); an[n] = (100 * max(map(len, F)), 0)
        for y, f in enumerate(F):
            for m in re.finditer('#+', f):
                x0, x1, y0, y1 = 100 * m.start(), 100 * m.end(), 1000 - 100 * y, 900 - 100 * y; p.moveTo((x0, y0)); p.lineTo((x1, y0)); p.lineTo((x1, y1)); p.lineTo((x0, y1)); p.closePath()
        gl[n] = p.glyph()
    b.setupGlyf(gl); b.setupHorizontalMetrics(an); b.setupHorizontalHeader(ascent=1000, descent=0); b.setupNameTable({'familyName': 'Croa', 'styleName': 'Regular'}); b.setupOS2(sTypoAscender=1000, sTypoDescender=0, sTypoLineGap=0, usWinAscent=1000, usWinDescent=0); b.setupPost()
    o = io.BytesIO(); b.save(o); o.seek(0); f = TTFont(o); return entinta(f) if color else f
pon(iconos(False), 'Croa'); pon(iconos(True), 'Croa Tinta'); print(len(G), 'iconos:', *G)
open(J + 'tinta.css', 'w').write('\n'.join(L) + '\n'); print(os.path.getsize(J + 'tinta.css'), 'bytes')
