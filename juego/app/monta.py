# Monta la versión con dirección propia: el mismo juego de juego/, sin nada de Claude, de Google ni de otras webs, listo para subirlo a cualquier sitio.
#   python3 monta.py [--en https://la-direccion/del-juego/] [carpeta]
# La dirección solo hace falta para la tarjeta que sale al compartir el enlace; el juego funciona igual en cualquier otra.
import os, re, sys, json, glob, shutil, hashlib, base64; from urllib.parse import urlparse
A = os.path.dirname(os.path.abspath(__file__)) + '/'; J = os.path.normpath(A + '..') + '/'; R = sys.argv[1:]
EN = R.pop(R.index('--en') + 1) if '--en' in R else 'https://eppursicroa.github.io/'; R = [r for r in R if r != '--en']; S = os.path.abspath(R[0] if R else A + 'sitio') + '/'; assert EN.startswith('https://') and EN.endswith('/'), 'La dirección va con https:// delante y / al final'
QUE = 'El juego de Física de la rana de Salamanca: 526 cartas, un examen, una ruleta para jugar con amigos, un salto al día y duelos por enlace. Con 64 personajes, cada uno con su poder. Gratis y en español.'
BUSCA = 'Eppur si croa: el juego de Física de la rana de Salamanca'
if os.path.isdir(S): assert os.path.exists(S + 'sw.js') or not os.listdir(S), f'{S} no parece un sitio montado por aquí'; [shutil.rmtree(S + f) if os.path.isdir(S + f) else os.remove(S + f) for f in os.listdir(S) if f != '.git']
def cambia(s, *L):
    for a, b in L: s, n = re.subn(a, lambda m, b=b: b, s, flags=re.S); assert n == 1, (n, a)
    return s
lee = lambda f: open(f, encoding='utf-8').read()
def pon(f, s): os.makedirs(os.path.dirname(S + f) or S, exist_ok=True); open(S + f, 'wb').write(s.encode() if isinstance(s, str) else s)
def lleva(de, a): os.makedirs(os.path.dirname(S + a) or S, exist_ok=True); shutil.copyfile(de, S + a)

# ---- la página
CABEZA = f'''<title>{BUSCA}</title>
<meta name="description" content="{QUE}">
<meta name="version" content="__VERSION__">
<link rel="canonical" href="{EN}">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" type="image/png" sizes="48x48" href="icono/48.png">
<link rel="icon" type="image/png" sizes="96x96" href="icono/96.png">
<link rel="icon" type="image/png" sizes="192x192" href="icono/192.png">
<link rel="apple-touch-icon" href="icono/180.png">
<meta name="apple-mobile-web-app-title" content="Eppur si croa">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Eppur si croa">
<meta property="og:locale" content="es_ES">
<meta property="og:url" content="{EN}">
<meta property="og:title" content="Eppur si croa">
<meta property="og:description" content="{QUE}">
<meta property="og:image" content="{EN}tarjeta.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Una rana sobre una calavera, junto al Tormes, con la catedral de Salamanca al atardecer">
<meta name="twitter:card" content="summary_large_image">
'''
SIN = f'<noscript><p class="sinjs">{QUE} Para jugar hace falta tener activado JavaScript.</p></noscript>\n'
h = cambia(lee(J + 'index.html'), (r'<title>Eppur si croa</title>\n<meta name="claude:search"[^>]*>\n', CABEZA), (r'<link rel="preconnect" href="https://fonts\.googleapis.*?(?=<link rel="stylesheet" href="fuentes\.css">)', ''),
    (r'<link rel="stylesheet" href="https://cdnjs[^>]*katex\.min\.css">\n<link rel="stylesheet" href="estilo\.css">', '<link rel="stylesheet" href="libre/fuentes-mas.css">\n<link rel="stylesheet" href="libre/katex/katex.min.css">\n<link rel="stylesheet" href="estilo.css">\n<link rel="stylesheet" href="instala.css">'),
    (r'<script src="https://cdnjs[^"]*katex\.min\.js"></script>', '<script src="libre/katex/katex.min.js"></script>'), (r'<body>\n', '<body>\n' + SIN), (r'<link rel="stylesheet" href="mudanza\.css">\n', ''), (r'<script src="mudanza\.js"></script>\n<script src="app\.js"></script>', '<script src="instala.js"></script>\n<script src="app.js"></script>'))
FUERA = {'nucleo.js': [(r"const ENLACE = '[^']*';", "const ENLACE = location.origin + location.pathname.replace(/index\\.html$/, '');")], 'portada.js': [(r"\n    if \(typeof Mudanza !== 'undefined'\) [^\n]*", ''), (r"typeof Mudanza === 'undefined' && ", '')], 'app.js': [(r'\nwindow\.claude\?\.hot\?\.snapshot.*$', '\nempieza();\n')]}
for f in [*glob.glob(J + '*.js'), *glob.glob(J + '*.css')]: n = os.path.basename(f); n.startswith('mudanza.') or pon(n, cambia(lee(f), *FUERA.get(n, [])))
for d, e in (('sims', 'js'), ('cartas', 'js'), ('datos', 'js'), ('eventos', 'js'), ('arte', 'png'), ('sonido', '*')): [lleva(f, f[len(J):]) for f in glob.glob(f'{J}{d}/*.{e}')]
for f in ('instala.js', 'instala.css', 'tarjeta.png'): lleva(A + f, f)
lleva(A + 'maquinita.png', 'arte/maquinita.png'); [lleva(f, f[len(A):]) for f in glob.glob(A + 'libre/**/*.*', recursive=True) + glob.glob(A + 'icono/*.png') + glob.glob(A + 'capturas/*.*')]
pon('estilo.css', lee(S + 'estilo.css') + '\n.sinjs { max-width: 30em; margin: 0 auto; padding: 40px 20px; font-size: 20px; }\n')

# ---- la ficha de la app
CAP = [('portada', 'La portada, junto al Tormes'), ('salto', 'El gran salto: un reto al día'), ('examen', 'El examen, con el poder de tu personaje'), ('ruleta', 'La ruleta, en la Plaza Mayor'), ('carta', 'Cada carta lleva su modelo'), ('duelo', 'El duelo, en el Puente Romano'), ('elenco', '64 personajes, 64 poderes')]
def medida(f): d = open(f, 'rb').read(32); return f"{int.from_bytes(d[16:20], 'big')}x{int.from_bytes(d[20:24], 'big')}"
M = {'name': 'Eppur si croa', 'short_name': 'Eppur si croa', 'description': QUE, 'lang': 'es', 'dir': 'ltr', 'start_url': './', 'scope': './', 'display': 'standalone', 'background_color': '#0b1033', 'theme_color': '#0b1033', 'categories': ['games', 'education'],
     'icons': [{'src': 'icono/192.png', 'sizes': '192x192', 'type': 'image/png', 'purpose': 'any'}, {'src': 'icono/512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'any'}, {'src': 'icono/576-recortable.png', 'sizes': '576x576', 'type': 'image/png', 'purpose': 'maskable'}],
     'shortcuts': [{'name': n, 'url': './#' + k, 'icons': [{'src': f'icono/{k}.png', 'sizes': '96x96', 'type': 'image/png'}]} for k, n in (('salto', 'El gran salto'), ('examen', 'El examen'), ('ruleta', 'La ruleta'), ('baraja', 'La baraja'))],
     'screenshots': [{'src': f'capturas/{k}{x}.png', 'sizes': medida(f'{A}capturas/{k}{x}.png'), 'type': 'image/png', 'form_factor': t, 'label': n} for x, t in (('', 'narrow'), ('-ancha', 'wide')) for k, n in CAP if os.path.exists(f'{A}capturas/{k}{x}.png')]}
pon('manifest.webmanifest', json.dumps(M, ensure_ascii=False, indent=1) + '\n')
pon('404.html', lee(A + '404.html').replace('__CASA__', urlparse(EN).path)); pon('.nojekyll', ''); pon('README.md', lee(A + 'LEEME-sitio.md').replace('__EN__', EN)); pon('sitemap.xml', f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>{EN}</loc></url></urlset>\n')

# ---- las huellas: la versión cambia si cambia cualquier archivo, y el móvil solo se baja lo que haya cambiado
huella = lambda f: base64.b64encode(hashlib.sha256(open(S + f, 'rb').read()).digest()).decode(); SOLO = ('tarjeta.png', '404.html', 'README.md', 'sitemap.xml', '.nojekyll', 'libre/LICENCIAS.txt', 'sw.js')
L = sorted(f for f in (os.path.relpath(p, S) for d, _, F in os.walk(S) if '/.git' not in d for p in (os.path.join(d, x) for x in F)) if f not in SOLO and not f.startswith('capturas/') and not re.match(r'icono/(?!180|192)', f)); assert 'index.html' not in L
TODO = {f: huella(f) for f in L}; V = hashlib.sha256((h + lee(A + 'sw.js') + json.dumps(TODO)).encode()).hexdigest()[:12]; pon('index.html', h.replace('__VERSION__', V)); js = lambda D: json.dumps(D, separators=(',', ':'))
pon('sw.js', lee(A + 'sw.js').replace("'__VERSION__'", f"'{V}'").replace('__BASE__', js({'index.html': V, **{f: x for f, x in TODO.items() if not f.startswith('sonido/')}})).replace('__SONIDO__', js({f: x for f, x in TODO.items() if f.startswith('sonido/')})))

# ---- comprobaciones
fuera = {(os.path.relpath(f, S), u) for f in glob.glob(S + '**/*.*', recursive=True) if f.endswith(('.js', '.css', '.html', '.webmanifest')) and '/libre/' not in f for u in re.findall(r'https?://[^\s\'"`)<]+', lee(f)) if not u.startswith(EN)}
peso = [os.path.getsize(os.path.join(d, x)) for d, _, F in os.walk(S) if '/.git' not in d for x in F]; print('versión', V, '·', len(peso), 'archivos ·', round(sum(peso) / 1e6, 1), 'MB ·', S); print('enlaces a otras webs:', sorted(fuera)); assert not any('mudanza' in lee(f).lower() for f in glob.glob(S + '*.*') if f.endswith(('.js', '.css', '.html'))); print('menciones a Claude:', [os.path.relpath(f, S) for f in glob.glob(S + '**/*.*', recursive=True) if f.endswith(('.js', '.css', '.html', '.webmanifest', '.md', '.txt')) and re.search('claude|anthropic', lee(f), re.I)])
