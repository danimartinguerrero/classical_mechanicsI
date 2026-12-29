# Deja en juego/sonido/ lo que carga la página: un MP3 por lugar, las tiras de efectos y la tabla de cortes.
#   MUESTRAS=<carpeta> python3 exporta.py [lugar … | tira … | tiras]      sin nada, todo
# Cada MP3 lleva un cuarto de segundo de más por cada lado, que es el propio bucle al dar la vuelta: así da igual el retraso que añada cada navegador al descodificar.
import sys, os, json, subprocess, tempfile
from orquesta import *
AQ = os.path.dirname(os.path.abspath(__file__)); SAL = os.path.join(AQ, '../sonido'); MARGEN = .25


def mp3(y, f, kb):
    with tempfile.TemporaryDirectory() as d: guarda(y, d + '/a.wav'); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', d + '/a.wav', '-c:a', 'libmp3lame', '-b:a', f'{kb}k', '-joint_stereo', '1', '-map_metadata', '-1', os.path.join(SAL, f)], check=True)
    return os.path.getsize(os.path.join(SAL, f))


def corta(f):                                                               # una tira: se cuecen sus tomas, se ponen en fila y se apunta dónde empieza cada una
    import poderes as E; y, t = E.tira(E.TIRAS[f]()); return f, t, f'{f} {y.shape[1] / SR:.1f} s {mp3(y, f + ".mp3", 112) // 1000} kB'


if __name__ == '__main__':
    import piezas, poderes; from multiprocessing import Pool; os.makedirs(SAL, exist_ok=True); Q = sys.argv[1:] or [*piezas.PIEZAS, 'tiras']; TB = os.path.join(SAL, 'efectos.json')
    for k in Q:
        if k in piezas.PIEZAS: p, y = piezas.cuece(k); m = int(MARGEN * SR); print(k, p.dur, 's', mp3(np.concatenate([y[:, -m:], y, y[:, :m]], 1), k + '.mp3', 112) // 1000, 'kB')
    L = [f for f in poderes.TIRAS if f in Q or 'tiras' in Q]
    if L:
        T = json.load(open(TB)) if os.path.exists(TB) else {}
        with Pool(4) as P:
            for f, t, d in P.imap(corta, L): T[f] = t; print(d, flush=True)
        json.dump({f: T[f] for f in poderes.TIRAS if f in T}, open(TB, 'w'), separators=(',', ':'))
