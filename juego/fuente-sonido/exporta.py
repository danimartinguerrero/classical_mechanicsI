# Deja en juego/sonido/ lo que carga la página: un MP3 por lugar, las dos tiras de efectos y la tabla de cortes.
#   MUESTRAS=<carpeta> python3 exporta.py [lugar … | efectos]
# Cada MP3 lleva un cuarto de segundo de más por cada lado, que es el propio bucle al dar la vuelta: así da igual el retraso que añada cada navegador al descodificar.
import sys, os, json, subprocess, tempfile
from orquesta import *
AQ = os.path.dirname(os.path.abspath(__file__)); SAL = os.path.join(AQ, '../sonido'); MARGEN = .25


def mp3(y, f, kb):
    with tempfile.TemporaryDirectory() as d: guarda(y, d + '/a.wav'); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', d + '/a.wav', '-c:a', 'libmp3lame', '-b:a', f'{kb}k', '-joint_stereo', '1', '-map_metadata', '-1', os.path.join(SAL, f)], check=True)
    return os.path.getsize(os.path.join(SAL, f))


if __name__ == '__main__':
    import piezas; os.makedirs(SAL, exist_ok=True)
    for k in sys.argv[1:] or [*piezas.PIEZAS, 'efectos']:
        if k == 'efectos':
            import efectos as E; T = {}
            for f, L in E.tomas(): y, T[f] = E.tira(L); print(f, f'{y.shape[1] / SR:.1f} s', mp3(y, f + '.mp3', 112) // 1000, 'kB')
            json.dump(T, open(os.path.join(SAL, 'efectos.json'), 'w'), separators=(',', ':'))
        else: p, y = piezas.cuece(k); m = int(MARGEN * SR); print(k, p.dur, 's', mp3(np.concatenate([y[:, -m:], y, y[:, :m]], 1), k + '.mp3', 112) // 1000, 'kB')
