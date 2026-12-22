"""revisa un vídeo acabado: formato, duración, ausencia de audio, tamaño y continuidad (sin saltos entre fotogramas) y saca una hoja de contactos"""
import sys, subprocess, json, os, numpy as np, cv2
B = os.path.join(os.path.dirname(os.path.abspath(__file__)), "build")
def revisa(f):
    p = json.loads(subprocess.run(["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", f], capture_output=True, text=True).stdout); v = p["streams"][0]
    ok = len(p["streams"]) == 1 and (v["width"], v["height"], v["r_frame_rate"], int(v["nb_frames"])) == (1080, 1920, "60/1", 1800) and v["pix_fmt"] == "yuv420p"
    c = cv2.VideoCapture(f); a = None; d = []; hoja = []; lum = []
    for i in range(1800):
        r, x = c.read(); assert r, i
        if i % 100 == 50: hoja.append(cv2.resize(x, (285, 507), interpolation=cv2.INTER_AREA))
        y = cv2.resize(x, (135, 240), interpolation=cv2.INTER_AREA).astype(np.float32); lum.append(y.mean()); d.append(0 if a is None else np.abs(y-a).mean()); a = y
    d = np.array(d); m = np.array([np.median(d[max(0, i-8):i+9]) for i in range(1800)]); s = d/(m+0.15); k = [int(i) for i in np.argsort(-s[2:-2])[:4]+2]
    q = np.array([d[i]/max(np.median(d[max(1, i-4):i+5]), 1e-3) if np.median(d[max(1, i-4):i+5]) > 0.12 else 1 for i in range(1800)]); par = int((q[2:-2] < 0.35).sum()); nota = lambda c: "OK" if c else "MAL"; ok = ok and par == 0 and s[2:-2].max() < 2.5
    print(os.path.basename(f), nota(ok), "parones", par, [round(int(i)/60, 2) for i in np.nonzero(q[2:-2] < 0.35)[0][:6]+2], f"{os.path.getsize(f)/1e6:.1f} MB", "salto máx.", [(round(i/60, 2), round(float(s[i]), 2)) for i in k], "luz", round(min(lum[60:-60]), 1), round(max(lum), 1), flush=True)
    cv2.imwrite(os.path.join(B, "rev-"+os.path.basename(f)[:-4]+".png"), np.vstack([np.hstack(hoja[:9]), np.hstack(hoja[9:])]))
if __name__ == "__main__":
    from multiprocessing import Pool
    cv2.setNumThreads(1)
    with Pool(min(int(os.environ.get("NP", 4)), len(sys.argv)-1)) as p: p.map(revisa, sys.argv[1:], chunksize=1)
