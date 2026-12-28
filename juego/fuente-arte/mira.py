# Montaje de prueba de la portada a un tamaño dado (casillas): python3 mira.py carpeta W H salida zoom
import sys; from PIL import Image
d, W, H, f, z = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4], int(sys.argv[5]); c, u, o = [Image.open(d + n + '.png').convert('RGBA') for n in ('cielo', 'ciudad', 'orilla')]
foco = 298; x0 = max(0, min(480 - W, foco - W // 2)); agua = int(H * (.5 if W < H else .70)); im = Image.new('RGBA', (W, H), '#0b1440'); im.paste(c.crop((x0, c.height - agua, x0 + W, c.height)), (0, 0)); im.alpha_composite(u.crop((x0, 0, x0 + W, u.height)), (0, agua - u.height + 0))
R = im.crop((0, 0, W, agua)).transpose(Image.FLIP_TOP_BOTTOM)
for j in range(min(R.height, H - agua)): im.paste(Image.blend(R.crop((0, j, W, j + 1)).convert('RGBA'), Image.new('RGBA', (W, 1), '#0b1440'), .4), (0, agua + j))
im.alpha_composite(o.crop((x0, 0, x0 + W, 64)), (0, min(H - 64, agua + 42))); im.resize((W * z, H * z), 0).convert('RGB').save(f)
