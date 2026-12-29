# Monta los tres clips de los poderes: empalma las tomas según el guion, les pone encima los rótulos, su música, y los deja listos para subir.
#   python3 monta.py <carpeta de tomas .mkv> <carpeta de música .wav> <salida> [poderes partida caras]
# Con SOLO_MUSICA=1 no vuelve a codificar la imagen: cambia la música de los que ya están hechos.
import sys, os, subprocess, json
AQ = os.path.dirname(os.path.abspath(__file__)); G = json.loads(subprocess.run(['node', os.path.join(AQ, 'guion.js')], capture_output=True, text=True, check=True).stdout)
TOMAS, MUSICA, SALIDA = sys.argv[1:4]; N = lambda s: round(s * 60); EMPALME = {'poderes': 4, 'partida': 14, 'caras': 4}          # todo se cuenta en fotogramas, también lo que duran los empalmes
NOMBRES = {'poderes': '1. Los poderes', 'partida': '2. En plena partida', 'caras': '3. Veinticuatro caras nuevas'}


def plano(k):                                                               # [(toma, fotograma del clip en que entra, fotograma de la toma en ese instante)], fotograma en que acaba y rótulos [(toma, entra, sale, fundido)]
    if k == 'poderes':
        P = G['PODERES1']; L = [(t, N(a), N(s)) for t, a, s in P]
        return L + [('portada', N(27.82), -N(G['PORTADA1'] - 27.82))], N(G['FIN1']), [('nombres', 0, N(27.95), 0), ('pauli', N(G['LANZA']), N(G['LANZA']) + 255, 4)]
    if k == 'partida': return [(t, N(a), N(s)) for t, a, s in G['PARTIDA2']], N(G['FIN2']), []
    return [('nuevos' if not i else 'nu-' + i, N(a), N(G['DESDE'].get(i, 0))) for i, a in G['NUEVOS']] + [('foto', N(G['FIN']), 0)], N(G['FIN3']), [('rotulo', 0, 1590, 0)]


def cuantos(t): return round(float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f'{TOMAS}/{t}.mkv'], capture_output=True, text=True, check=True).stdout) * 60)


SONIDO = ['-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-movflags', '+faststart', '-map_metadata', '-1', '-fflags', '+bitexact', '-flags:v', '+bitexact', '-flags:a', '+bitexact']
def musica(k): s = f'{SALIDA}/{NOMBRES[k]}.mp4'; z = s[:-4] + '-nuevo.mp4'; subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', s, '-i', f'{MUSICA}/{k}.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', *SONIDO, z], check=True); os.replace(z, s); print(NOMBRES[k], 'con la música nueva', flush=True)


def monta(k):
    L, fin, R = plano(k); I, F = [], []; X = EMPALME[k]; h = X // 2
    for i, (t, a, s) in enumerate(L):                                       # cada toma empieza un poco antes de su sitio y la anterior acaba un poco después: ahí se funden
        z = L[i + 1][1] + h if i + 1 < len(L) else fin; a0 = a - (h if i else 0); s0 = s - (h if i else 0); n, hay = z - a0, cuantos(t); pre = max(0, -s0); s0 = max(0, s0); falta = n - pre - (hay - s0)
        if falta > 0: print(f'   {t}: faltan {falta} fotogramas (se sostiene el último)')
        I += ['-i', f'{TOMAS}/{t}.mkv']; F.append(f'[{i}:v]trim=start_frame={s0}:end_frame={min(hay, s0 + n - pre)},setpts=N/60/TB,fps=60,settb=1/60,tpad=start={pre}:start_mode=clone:stop=-1:stop_mode=clone,trim=end_frame={n},setpts=N/60/TB,format=gbrp[v{i}]')
    v = 'v0'
    for i in range(1, len(L)): F.append(f'[{v}][v{i}]xfade=transition=fade:duration={X / 60:.6f}:offset={(L[i][1] - h) / 60:.6f}[x{i}]'); v = f'x{i}'
    for j, (t, a, z, f) in enumerate(R):                                    # los rótulos, con su transparencia; `f`: fotogramas en que aparece
        i = len(L) + j; I += ['-i', f'{TOMAS}/{t}.mkv']; fu = f'fade=in:0:{f}:alpha=1,' if f else ''; F.append(f'[{i}:v]trim=end_frame={z - a},setpts=N/60/TB,fps=60,settb=1/60,format=gbrap,{fu}setpts=PTS+{a}/60/TB[r{j}]'); F.append(f"[{v}][r{j}]overlay=0:0:format=gbrp:eof_action=pass[o{j}]"); v = f'o{j}'
    F.append(f'[{v}]scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p[v]'); s = f'{SALIDA}/{NOMBRES[k]}.mp4'; w = f'{MUSICA}/{k}.wav'; con = os.path.exists(w); extra = ['-ss', os.environ['DESDE'], '-to', os.environ['HASTA']] if os.environ.get('DESDE') else []
    if os.environ.get('CUADROS'): subprocess.run(['ffmpeg', '-v', 'error', '-y', *I, '-filter_complex', ';'.join(F)[:-3] + f",select='not(mod(n,{os.environ['CUADROS']}))',scale=360:-1[v]", '-map', '[v]', '-frames:v', str(fin // int(os.environ['CUADROS'])), '-fps_mode', 'passthrough', f'{SALIDA}/{k}-%04d.png'], check=True); return print(k, 'en cuadros')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *I, *(['-i', w] if con else []), '-filter_complex', ';'.join(F), '-map', '[v]', *(['-map', f'{len(L) + len(R)}:a'] if con else []), '-frames:v', str(fin), '-r', '60', '-c:v', 'libx264', '-preset', 'slow', '-crf', os.environ.get('CRF', '15'), '-profile:v', 'high', '-threads', os.environ.get('HILOS', '4'), '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', *SONIDO, s], check=True)
    q = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type,duration,width,height,nb_frames', '-of', 'json', s], capture_output=True, text=True).stdout)['streams']; print(f'{NOMBRES[k]}: previsto {fin / 60:.2f} s ·', ' · '.join(f"{z['codec_type']} {float(z['duration']):.2f} s" for z in q), f"· {q[0]['width']}×{q[0]['height']} · {os.path.getsize(s) / 1e6:.1f} MB", flush=True)


for k in sys.argv[4:] or NOMBRES: (musica if os.environ.get('SOLO_MUSICA') else monta)(k)
