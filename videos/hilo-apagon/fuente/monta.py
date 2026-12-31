# Monta los cinco clips del apagón: empalma las tomas según el guion, les pone encima la banda de los rótulos, su música, y los deja listos para subir.
#   python3 monta.py <carpeta de tomas .mkv> <carpeta de música .wav> <salida> [apagon dinamo novelas espectro monedas]
# CUADROS=30 no monta nada: deja en la salida uno de cada 30 fotogramas, en pequeño, para revisar.
import sys, os, subprocess, json
AQ = os.path.dirname(os.path.abspath(__file__)); G = json.loads(subprocess.run(['node', os.path.join(AQ, 'guion.js')], capture_output=True, text=True, check=True).stdout)
TOMAS, MUSICA, SALIDA = sys.argv[1:4]; N = lambda s: round(s * 60); X = 6; h = X // 2; W, H = 1080, 1350                                                                      # todo se cuenta en fotogramas; los empalmes duran seis
NOMBRES = {'apagon': '1. El gran apagón', 'dinamo': '2. La dinamo', 'novelas': '3. Sacados de sus novelas', 'espectro': '4. El espectro', 'monedas': '5. Las tres monedas'}


def mide(f): q = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=height:format=duration', '-of', 'json', f], capture_output=True, text=True, check=True).stdout); return round(float(q['format']['duration']) * 60), q['streams'][0]['height']


def monta(k):
    P, fin, R = G['CLIPS'][k]; L = [(t, N(a), N(s)) for t, a, s, _ in P]; fin = N(fin); I, F = [], []
    for i, (t, a, s) in enumerate(L):                                       # cada toma empieza un poco antes de su sitio y la anterior acaba un poco después: ahí se funden
        f = f'{TOMAS}/{t}.mkv'; hay, alto = mide(f); z = L[i + 1][1] + h if i + 1 < len(L) else fin; e = h if i else 0; n = z - a + e; s0 = s - e; pre = max(0, -s0); s0 = max(0, s0); falta = n - pre - (hay - s0)
        if falta > h: print(f'   {t}: faltan {falta} fotogramas (se sostiene el último)')
        cabe = '' if alto == H else f'crop={W}:{min(alto, 1014)}:0:0,pad={W}:{H}:0:0:color=0x0a0828,'                                                                                        # las que van con banda se graban sin el trozo que ella tapa
        I += ['-i', f]; F.append(f'[{i}:v]trim=start_frame={s0}:end_frame={min(hay, s0 + n - pre)},setpts=N/60/TB,fps=60,settb=1/60,{cabe}tpad=start={pre}:start_mode=clone:stop=-1:stop_mode=clone,trim=end_frame={n},setpts=N/60/TB,format=gbrp[v{i}]')
    v = 'v0'
    for i in range(1, len(L)): F.append(f'[{v}][v{i}]xfade=transition=fade:duration={X / 60:.6f}:offset={(L[i][1] - h) / 60:.6f}[x{i}]'); v = f'x{i}'
    for j, (t, a) in enumerate(R): i = len(L) + j; I += ['-i', f'{TOMAS}/{t}.mkv']; F.append(f'[{i}:v]setpts=N/60/TB,fps=60,settb=1/60,format=gbrap,setpts=PTS+{N(a)}/60/TB[r{j}]'); F.append(f'[{v}][r{j}]overlay=0:0:format=gbrp:eof_action=pass[o{j}]'); v = f'o{j}'
    c = int(os.environ.get('CUADROS', 0))
    if c: F.append(f"[{v}]select='not(mod(n,{c}))',scale=300:-1[v]"); subprocess.run(['ffmpeg', '-v', 'error', '-y', *I, '-filter_complex', ';'.join(F), '-map', '[v]', '-frames:v', str(-(-fin // c)), '-fps_mode', 'passthrough', f'{SALIDA}/{k}-%04d.png'], check=True); return print(k, 'en cuadros', flush=True)
    F.append(f'[{v}]scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p[v]'); s = f'{SALIDA}/{NOMBRES[k]}.mp4'; BIT = ['-map_metadata', '-1', '-fflags', '+bitexact', '-flags:v', '+bitexact', '-flags:a', '+bitexact']
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *I, '-i', f'{MUSICA}/{k}.wav', '-filter_complex', ';'.join(F), '-map', '[v]', '-map', f'{len(L) + len(R)}:a', '-frames:v', str(fin), '-r', '60', '-c:v', 'libx264', '-preset', 'slow', '-crf', os.environ.get('CRF', '15'), '-profile:v', 'high', '-threads', os.environ.get('HILOS', '4'), '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-movflags', '+faststart', *BIT, s], check=True)
    q = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type,duration,width,height,r_frame_rate', '-of', 'json', s], capture_output=True, text=True).stdout)['streams']; print(f'{NOMBRES[k]}: previsto {fin / 60:.2f} s ·', ' · '.join(f"{z['codec_type']} {float(z['duration']):.2f} s" for z in q), f"· {q[0]['width']}×{q[0]['height']} a {q[0]['r_frame_rate']} · {os.path.getsize(s) / 1e6:.1f} MB", flush=True)


for k in sys.argv[4:] or NOMBRES: monta(k)
