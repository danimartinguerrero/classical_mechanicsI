# Muestra animada del elenco: respira, hace su número, celebra. python3 gif.py salida.gif
import sys, random; from PIL import Image; from cientificos import D, cuadros, W, HH
Z, C = 4, 6; L = [cuadros(n, d) for n, d in D.items()]; F = (len(L) + C - 1) // C; An, Al = W * C + 6, (HH + 5) * F + 6
random.seed(3); est = [(random.randrange(An), random.randrange(Al), random.choice(['#6f80d8', '#c9d3ff', '#ffe6ad']), random.random()) for _ in range(150)]
serie = [0, 0, 1, 1, 0, 0, 2, 0, 1] + [3, 4, 5, 6, 7, 8] * 3 + [0, 9, 10, 9, 10, 9, 0]; fs = []
for t in range(len(serie)):
    im = Image.new('RGBA', (An, Al), '#1c2560')
    for x, y, c, f in est:
        if (t / len(serie) * 3 + f) % 1 < .7: im.putpixel((x, y), tuple(int(c[i:i + 2], 16) for i in (1, 3, 5)) + (255,))
    for j, l in enumerate(L):
        f = l[serie[(t + (j * 5) % 9 if serie[t] < 3 and t < 9 else t) % len(serie)]].img(); im.alpha_composite(f, (3 + (j % C) * W, 3 + (j // C) * (HH + 5)))
    fs.append(im.resize((An * Z, Al * Z), 0).convert('RGB').quantize(128, dither=0))
fs[0].save(sys.argv[1], save_all=True, append_images=fs[1:], duration=150, loop=0, optimize=True)
fs[14].convert('RGB').save(sys.argv[1].replace('.gif', '.png'))
