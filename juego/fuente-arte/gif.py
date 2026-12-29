# Muestra animada del elenco con sus nombres: respira, hace su número, celebra.   python3 gif.py salida.gif letra.ttf [desde hasta]
import sys, random; from PIL import Image, ImageDraw, ImageFont; from cientificos import D, cuadros, W, HH
a, b = (int(v) for v in sys.argv[3:5]) if len(sys.argv) > 4 else (0, len(D)); ids = list(D)[a:b]; Z, C, AL = 4, 6, HH + 11; L = [cuadros(n, D[n]) for n in ids]; F = (len(L) + C - 1) // C; An, Al = W * C + 6, AL * F + 4
random.seed(3); est = [(random.randrange(An), random.randrange(Al), random.choice(['#6f80d8', '#c9d3ff', '#ffe6ad']), random.random()) for _ in range(220)]; est = [e for e in est if (e[1] - 3) % AL < HH - 1]; T = ImageFont.truetype(sys.argv[2], 28)
corto = {'chatelet': 'Du Châtelet', 'galileo': 'Galileo', 'kelvin': 'Kelvin', 'payne': 'Payne'}
serie = [0, 0, 1, 1, 0, 0, 2, 0, 1] + [3, 4, 5, 6, 7, 8] * 3 + [0, 9, 10, 9, 10, 9, 0]; fs = []
for t in range(len(serie)):
    im = Image.new('RGBA', (An, Al), '#1c2560')
    for x, y, c, f in est:
        if (t / len(serie) * 3 + f) % 1 < .7: im.putpixel((x, y), tuple(int(c[i:i + 2], 16) for i in (1, 3, 5)) + (255,))
    for j, l in enumerate(L): im.alpha_composite(l[serie[(t + (j * 5) % 9 if serie[t] < 3 and t < 9 else t) % len(serie)]].img(), (3 + (j % C) * W, 3 + (j // C) * AL))
    im = im.resize((An * Z, Al * Z), 0).convert('RGB'); d = ImageDraw.Draw(im); d.fontmode = '1'
    for j, n in enumerate(ids): d.text(((3 + (j % C) * W + 20.5) * Z, (3 + (j // C) * AL + HH + 1) * Z), corto.get(n, D[n]['n'].split()[-1]), '#f7ead0', T, 'mt')
    fs.append(im.quantize(160, dither=0))
fs[0].save(sys.argv[1], save_all=True, append_images=fs[1:], duration=150, loop=0, optimize=True)
fs[14].convert('RGB').save(sys.argv[1].replace('.gif', '.png'))
