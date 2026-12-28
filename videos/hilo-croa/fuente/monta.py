# Monta los clips del hilo: funde las tomas, les pone su música y los deja listos para subir.
#   python3 monta.py <carpeta de tomas .mkv> <carpeta de música .wav> <salida> [clip …]
# Con SOLO_MUSICA=1 no vuelve a codificar la imagen: cambia la música de los que ya están hechos.
import sys, os, subprocess, json
os.environ['PYTHONDONTWRITEBYTECODE'] = '1'; sys.dont_write_bytecode = True
from musica import PLANOS, PULSO, CERO, FUNDE, sucesos

TOMAS, MUSICA, SALIDA = sys.argv[1:4]
NOMBRES = {'trailer': '1. Eppur si croa', 'portada': '2. La portada', 'baraja': '3. La baraja', 'examen': '4. El examen', 'ruleta': '5. La ruleta', 'salto': '6. El gran salto', 'subida': '8. La subida', 'elenco': '9. El elenco'}
SOLAPE = .4                                                                # lo que duran los fundidos del tráiler


def trozos(k):                                                             # [(toma, segundo en que empieza, duración)] y cuánto se pisan
    if k == 'trailer':
        T = lambda b: CERO + b * PULSO; L = [('movil', .5, T(0) + SOLAPE / 2)]; m = SOLAPE / 2
        for (b, toma, s), (b2, _, _) in zip(PLANOS[1:-1], PLANOS[2:]): L.append((toma, s - m, (b2 - b) * PULSO + 2 * m if b2 < 50 else (b2 - b) * PULSO + m))
        return L + [('movil', .5 - SOLAPE, SOLAPE)], SOLAPE                # acaba fundiéndose con su primer fotograma: al repetirse no se nota el corte
    if k in ('examen', 'ruleta'): return [(k + '1', 0, sucesos(k + '1')[0]), (k + '2', 0, sucesos(k + '2')[0])], FUNDE
    return [(k, 0, sucesos(k)[0])], 0


SONIDO = ['-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-movflags', '+faststart', '-map_metadata', '-1', '-fflags', '+bitexact', '-flags:v', '+bitexact', '-flags:a', '+bitexact']


def musica(k):
    s = f'{SALIDA}/{NOMBRES[k]}.mp4'; z = s[:-4] + '-nuevo.mp4'; subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', s, '-i', f'{MUSICA}/{k}.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', *SONIDO, z], check=True); os.replace(z, s); print(NOMBRES[k], 'con la música nueva', flush=True)


def monta(k):
    L, x = trozos(k); f = lambda v: round(v * 60) / 60; I, F, t = [], [], 0.
    for i, (toma, s, d) in enumerate(L): I += ['-i', f'{TOMAS}/{toma}.mkv']; F.append(f'[{i}:v]trim=start_frame={round(s * 60)}:end_frame={round(s * 60) + round(d * 60)},setpts=N/60/TB,fps=60,settb=1/60[v{i}]')
    v = 'v0'; t = f(L[0][2])
    for i in range(1, len(L)): F.append(f'[{v}][v{i}]xfade=transition=fade:duration={x}:offset={t - x:.5f}[x{i}]'); v = f'x{i}'; t += f(L[i][2]) - x
    F.append(f'[{v}]scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[v]'); s = f'{SALIDA}/{NOMBRES[k]}.mp4'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *I, '-i', f'{MUSICA}/{k}.wav', '-filter_complex', ';'.join(F), '-map', '[v]', '-map', f'{len(L)}:a', '-t', f'{t:.5f}', '-r', '60', '-c:v', 'libx264', '-preset', 'slow', '-crf', '15', '-profile:v', 'high', '-threads', os.environ.get('HILOS', '4'),
                    '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', *SONIDO, s], check=True)
    q = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type,duration,width,height,nb_frames', '-of', 'json', s], capture_output=True, text=True).stdout)['streams']; print(f'{NOMBRES[k]}: previsto {t:.2f} s ·', ' · '.join(f"{z['codec_type']} {float(z['duration']):.2f} s" for z in q), f"· {q[0]['width']}×{q[0]['height']} · {os.path.getsize(s) / 1e6:.1f} MB", flush=True)


for k in sys.argv[4:] or NOMBRES: (musica if os.environ.get('SOLO_MUSICA') else monta)(k)
