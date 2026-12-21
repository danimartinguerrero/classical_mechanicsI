"""Ensambla «Mecánica I» (oscuro y claro) a partir de los PDF de los temas 1-3 y de tema4-6.tex.

Los temas 1-3 no tienen fuente .tex: se reutilizan sus páginas vectoriales (sin portada ni índice),
se renumeran y, para la versión clara, se recolorean operador a operador. uso: libro.py [oscuro|claro ...]
"""
import glob, os, re, subprocess, sys, io, colorsys, warnings
warnings.filterwarnings("ignore")
import numpy as np, pymupdf as fitz, pikepdf
from pikepdf import Name, Array, Dictionary, Operator
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
os.chdir(os.path.dirname(os.path.abspath(__file__))); os.makedirs("build", exist_ok=True)
modos = sys.argv[1:] or ["oscuro", "claro"]
SRC = {n: [f for f in glob.glob(f"../Tema {n}. *.pdf") if "esencial" not in f][0] for n in (1, 2, 3)}
TIT = {1: "Cinemática de una partícula en el espacio", 2: "Sistemas de partículas", 3: "El problema de dos cuerpos. Colisiones",
       4: "Mecánica orbital y campos de fuerzas centrales", 5: "Mecánica lagrangiana y principio variacional", 6: "Mecánica hamiltoniana"}
FRENTE = 6                                              # páginas antes de la apertura del tema 1

# ---------------------------------------------------------------- paginación
def npag(f): return len(fitz.open(f))
N = {n: npag(SRC[n]) for n in SRC} | {n: npag(f"build/tema{n}-oscuro.pdf") for n in (4, 5, 6)}
base, b = {}, FRENTE
for n in range(1, 7): base[n] = b; b += N[n]+N[n] % 2  # cada tema empieza en página impar
TOTAL = b
print("base de cada tema:", base, "total", TOTAL)

PAG0 = {f"build/libro-tema{n}-{m}.pdf": base[n] for n in (4, 5, 6) for m in ("oscuro", "claro")}
CORTO = {**TIT, 1: "Cinemática y campos", 3: "Dos cuerpos y colisiones", 4: "Fuerzas centrales", 5: "Mecánica lagrangiana"}

def ejecuta(cmd, env=None):
    r = subprocess.run(cmd, shell=True, capture_output=True, text=True, env={**os.environ, **(env or {})}); print(r.stdout.strip()); assert r.returncode == 0, r.stdout[-3000:]
def temas(modo):
    with ThreadPoolExecutor(3) as ex:
        list(ex.map(lambda n: ejecuta(f"./compilar.sh tema{n} {modo} '\\def\\enlibro{{1}}\\def\\paginainicial{{{base[n]+1}}}' libro-tema{n}-{modo}"), (4, 5, 6)))

# ---------------------------------------------------------------- extracción de índices y problemas
def lee_indice(pdf):
    out = []
    for lv, t, p, d in fitz.open(pdf).get_toc(simple=False):
        nd = d.get("nameddest") or ""; num = nd.split(".", 1)[1] if "." in nd else ""
        t = re.sub(r"^\d+(\.\d+)?\s+", "", t).strip(); out.append((lv, num, t, p, nd))
    # el ancla de un título puede quedar al pie de la página anterior: manda el número impreso en el índice
    W = sorted((round(w[1]), int(w[4])) for w in fitz.open(pdf)[1].get_text("words") if w[0] > 495 and w[4].isdigit()); ini = PAG0.get(pdf, 0)
    assert len(W) == len(out), (pdf, len(W), len(out)); W = [k-ini for _, k in W]
    assert all(0 <= a-o[3] <= 1 for a, o in zip(W, out)), pdf
    for a, o in zip(W, out):
        if a != o[3]: print("  ancla corregida:", os.path.basename(pdf)[:22], o[1], o[2], o[3], "->", a)
    return [(lv, num, t, a, nd) for a, (lv, num, t, p, nd) in zip(W, out)]
def lee_problemas(pdf):
    out = []
    for i, p in enumerate(fitz.open(pdf)):
        if i < 2: continue
        for b_ in p.get_text("dict")["blocks"]:
            for l in b_.get("lines", []):
                sp = l["spans"]; t = "".join(s["text"] for s in sp).strip(); m = re.match(r"Problema\s+(\d+)\s*\((.*)\)\s*$", t)
                if m and "Caps" in sp[0]["font"]: out.append((int(m[1]), m[2], i+1, l["bbox"][0], p.rect.height-l["bbox"][1]))
    return out
def tex(s): return s.replace("m2 = 3m1", "$m_2=3m_1$").replace("&", r"\&").replace("–", "--")

def linea_blancas(caja=False):
    for i, p in enumerate(fitz.open(SRC[1])):
        for b_ in p.get_text("dict")["blocks"]:
            for l in b_.get("lines", []):
                if "(blancas)" in "".join(s["text"] for s in l["spans"]): return (i, fitz.Rect(l["bbox"])) if caja else (i, *l["spans"][0]["origin"])

def datos(fpdf):
    I = {n: lee_indice(fpdf[n]) for n in fpdf}; P = {n: lee_problemas(fpdf[n]) for n in fpdf}
    for n in (4, 5, 6):                                  # títulos con matemáticas: se leen del .tex
        T = {int(a): b_ for a, b_ in re.findall(r"\\begin\{problema\}\{(\d+)\}\[(.*?)\]\[prob:", open(f"tema{n}.tex").read())}
        P[n] = [(k, T[k], *r) for k, _, *r in P[n]]; assert len(P[n]) == len(T), (n, len(P[n]), len(T))
    for n in (1, 2, 3): P[n] = [(k, tex(t), *r) for k, t, *r in P[n]]
    L = [r"\newcommand{\totalproblemas}{%d}" % sum(map(len, P.values())), r"\newcommand{\indicegeneral}{%"]
    for n in range(1, 7):
        if n == 4: L.append(r"\clearpage\null\vskip-\baselineskip%")
        L.append(r"\entradatema{%d}{%s}{%d}{T%d:apertura}%%" % (n, TIT[n], base[n]+1, n))
        L += [r"\entradasec{%s}{%s}{%d}{T%d:%s}%%" % (num, tex(t), base[n]+p, n, nd) for lv, num, t, p, nd in I[n] if lv == 1]
    L += ["}", r"\newcommand{\indiceproblemas}{%"]
    for n in range(1, 7):
        if n == 4: L.append(r"\columnbreak%")
        L.append(r"\cabtema{%d}{%s}%%" % (n, CORTO[n])); L += [r"\entradaprob{%d}{%s}{%d}{T%d:p%d}%%" % (k, t, base[n]+p, n, k) for k, t, p, x, y in P[n]]
    L.append("}")
    for n, c in ((1, "A"), (2, "B"), (3, "C")):
        L.append(r"\newcommand{\indice%s}{%%" % c)
        L += [r"\toc%s{%s}{%s}{%d}{T%d:%s}%%" % ("sec" if lv == 1 else "sub", num, tex(t), base[n]+p, n, nd) for lv, num, t, p, nd in I[n]]; L.append("}")
    fol = [base[n]+p for n in (1, 2, 3) for p in range(3, N[n]+1)]; L.append(r"\newcommand{\listafolios}{%s}" % ",".join(map(str, fol)))
    # pie de la figura 1.1 del tema 1: en la versión clara los vectores «blancos» son negros
    i, x, y = linea_blancas(); L.append(r"\newcommand{\pagcorr}{%d}\newcommand{\correccion}{\begin{tikzpicture}[remember picture,overlay]\node[anchor=base west,inner sep=0pt,text=muted] at ([shift={(%.3fbp,-%.3fbp)}]current page.north west){\small en $P$ (negras) forman la base local.};\end{tikzpicture}}" % (base[1]+i+1, x, y))
    open("build/libro_datos.tex", "w").write("\n".join(L)+"\n")
    G = {}
    for k in "ab":
        a = np.genfromtxt(f"datos/galaxia_{k}.dat", skip_header=1); np.savetxt(f"build/gal_{k}.dat", a[:, 1:], fmt="%.4f"); G[k] = a
    M = []
    for k, a in G.items():
        for t, x, y in a:
            if abs(t-round(t)) < 1e-6 and 0.6 < x < 20.4 and 3.9 < y < 29: M.append(r"\fill[fg,opacity=0.75] (%.3f,%.3f) circle (0.035);" % (x, y))
    open("build/libro_marcas.tex", "w").write("\n".join(M)+"\n")
    return I, P, fol

# ---------------------------------------------------------------- recoloreado oscuro -> claro
def hx(s): return np.array([int(s[i:i+2], 16)/255 for i in (0, 2, 4)])
PAL = {k: (hx(a), hx(c)) for k, a, c in (("acc", "5AA9E6", "1D69AC"), ("lav", "8FA3D6", "4A5CA0"), ("gold", "D6B25E", "96690A"), ("sky", "B7CCE8", "5E97D3"), ("teal", "6FBFBF", "1C8484"),
       ("nar", "CF9466", "B85C22"), ("sky2", "C9DCF0", "5E97D3"), ("azul", "8098C8", "2A5CA8"))}
GRIS = [(0.0, "FFFFFF"), (0.0654, "F5F7FA"), (0.1242, "E4E7EC"), (0.1935, "C6CAD2"), (0.25, "BFC3CB"), (0.50, "8A8F99"), (0.6275, "585D67"), (0.75, "3E424B"), (0xEC/255, "17191E"), (1.0, "0C0D10")]
gx = np.array([g for g, _ in GRIS]); gy = np.array([hx(h) for _, h in GRIS])
def gris(v): return np.array([np.interp(v, gx, gy[:, i]) for i in range(3)])
memo = {}
def claro(c):
    """Color claro equivalente: gris por tabla; cromático = a·paleta + b·texto + resto·fondo."""
    c = np.clip(np.array(c, float), 0, 1); k = tuple(np.round(c, 4))
    if k in memo: return memo[k]
    if c.max()-c.min() < 0.062: r = gris(c.mean())
    else:
        best = None; w = hx("ECECEC")
        for d, l in PAL.values():
            for b_ in np.linspace(0, 1, 41):
                a = np.clip(((c-b_*w)@d)/(d@d), 0, 1-b_); e = np.sum((a*d+b_*w-c)**2)
                if best is None or e < best[0]-1e-9: best = (e, a, b_, l)
        e, a, b_, l = best
        if e < 0.004: r = a*l+b_*hx("17191E")+(1-a-b_)
        else: h, L, s = colorsys.rgb_to_hls(*c); r = np.array(colorsys.hls_to_rgb(h, np.clip(1-L, .12, .95)*0.92, s))
    memo[k] = np.clip(r, 0, 1); return memo[k]
def nums(v): return [pikepdf.Object.parse(b"%.4f" % x) for x in v]
def recolor_ops(ops, fijos=()):
    out = []
    for i, ins in enumerate(ops):
        if i in fijos: out.append(ins); continue
        o = str(ins.operator); a = list(ins.operands)
        if o in ("rg", "RG"): a = nums(claro([float(x) for x in a]))
        elif o in ("g", "G"): a = nums(claro([float(a[0])]*3)); o = "rg" if o == "g" else "RG"
        elif o in ("sc", "SC", "scn", "SCN") and len(a) == 3 and not any(isinstance(x, Name) for x in a): a = nums(claro([float(x) for x in a]))
        else: out.append(ins); continue
        out.append(pikepdf.ContentStreamInstruction(a, Operator(o)))
    return pikepdf.unparse_content_stream(out)
def recolor_funcion(f, visto):
    if f.is_indirect:
        if f.objgen in visto: return
        visto.add(f.objgen)
    if f.FunctionType == 2:
        for k in ("/C0", "/C1"):
            if k in f and len(f[k]) == 3: f[k] = Array(nums(claro([float(x) for x in f[k]])))
    elif f.FunctionType == 3:
        for g in f.Functions: recolor_funcion(g, visto)
def cohetes(pag, visto):
    """Figura 6.2 del tema 2 en la versión clara: cohete blanco con contorno oscuro (invertir sus grises lo dejaría negro).
    Cada pieza se reconoce por su gris original; las que no se tocan conservan el color del original."""
    aux = pikepdf.new(); lee = lambda t: list(pikepdf.parse_content_stream(aux.make_stream(t.encode())))
    tinta = "0.09 0.098 0.118 RG "; out = []; fijos = set(); trazo = []; cofia = None; grosor = None; tobera = False; cuenta = [0, 0, 0]
    for ins in pikepdf.parse_content_stream(pag):
        o = str(ins.operator); v = round(float(ins.operands[0]), 3) if o in ("rg", "RG") else None; nuevo = None
        if o == "m": trazo = []
        if o in ("m", "l", "c", "h"): trazo.append(ins)
        if o == "W" and [str(x.operator) for x in trazo] == ["m", "l", "c", "c", "l", "h"]: cofia = list(trazo)
        if o == "rg" and v == .974: nuevo = lee("0.87 0.885 0.91 rg "+tinta+"0.35 w 1 j"); tobera = True                 # toberas
        elif o == "f" and tobera: nuevo = lee("B"); tobera = False; cuenta[0] += 1
        elif o in ("rg", "RG") and v in (.229, .185, .159, .966): nuevo = [ins]                                          # banda, patas y rejillas
        elif o == "RG" and v == .963: nuevo = lee("q "+tinta+"0.6 w 1 j")+cofia+lee("S Q "+tinta); grosor = "0.35 w"; cuenta[1] += 1   # cofia y junta
        elif o == "RG" and v == .948: nuevo = lee(tinta); grosor = "0.6 w"; cuenta[2] += 1                              # costados
        elif o == "w" and grosor: nuevo = lee(grosor); grosor = None
        if nuevo: fijos.update(range(len(out), len(out)+len(nuevo)))
        out += nuevo or [ins]
    assert cuenta == [9, 3, 3], cuenta
    for X in pag.Resources.XObject.values():                 # degradados: cuerpo, llama y núcleo de la llama
        if X.get("/Subtype") != "/Form" or "/Shading" not in X.get("/Resources", {}): continue
        F = X.Resources.Shading.Sh.Function; fin = tuple(round(float(c), 2) for c in F.Functions[-1].C1)
        cols = {(.95, .95, .95): ("E4E8EE", "FFFFFF", "CFD5DE"), (.96, .96, .96): ("E4E8EE", "FFFFFF", "CFD5DE"), (.86, .73, .43): ("FFFFFF", "F3D08C", "E09A2B"), (1., 1., 1.): ("EDB95C", "FBE7BF", "FFFFFF")}.get(fin)
        assert cols, fin; a, b, c = (Array(nums(hx(x))) for x in cols); visto.add(X.objgen)
        for g, (p, q) in zip(F.Functions, ((a, a), (a, b), (b, c), (c, c))): g.C0 = p; g.C1 = q
    return recolor_ops(out, fijos)
def recolor_imagen(im, visto):
    if im.objgen in visto: return
    visto.add(im.objgen); A = np.asarray(pikepdf.PdfImage(im).as_pil_image().convert("RGB"), np.float32)/255
    if "/SMask" in im: B = 1-(1-A)*0.80                  # sólidos translúcidos: se aclaran sin invertir el sombreado
    else:                                                # fondo negro: se invierte la claridad y se conserva el tono
        mx, mn = A.max(2), A.min(2); B = np.clip(A+(1-mx-mn)[..., None], 0, 1); B = np.clip(1-(1-B)*1.25, 0, 1)
    d = Image.fromarray((B*255+.5).astype(np.uint8)); import zlib
    sm = im.get("/SMask"); im.write(zlib.compress(d.tobytes(), 9), filter=Name.FlateDecode)
    im.ColorSpace = Name.DeviceRGB; im.BitsPerComponent = 8
    for k in ("/DecodeParms", "/Decode"):
        if k in im: del im[k]
def recolor_recursos(pdf, R, visto):
    for x in (R.get("/XObject", {}) or {}).values():
        if x.get("/Subtype") == "/Form":
            if x.objgen in visto: continue
            visto.add(x.objgen); x.write(recolor_ops(pikepdf.parse_content_stream(x)))
            if "/Resources" in x: recolor_recursos(pdf, x.Resources, visto)
        elif x.get("/Subtype") == "/Image": recolor_imagen(x, visto)
    for s in (R.get("/Shading", {}) or {}).values():
        if "/Function" in s: recolor_funcion(s.Function, visto)
    for p in (R.get("/Pattern", {}) or {}).values():
        if "/Shading" in p and "/Function" in p.Shading: recolor_funcion(p.Shading.Function, visto)
        elif p.get("/PatternType") == 1 and p.objgen not in visto: visto.add(p.objgen); p.write(recolor_ops(pikepdf.parse_content_stream(p)))

def antiguo(n, modo):
    """Tema 1-3 sin folios (y recoloreado si modo == claro)."""
    d = fitz.open(SRC[n])
    for i in range(2, len(d)):
        p = d[i]; caja = None
        for b_ in p.get_text("dict", clip=fitz.Rect(60, 30, 535, 51))["blocks"]:
            for l in b_.get("lines", []):
                for s in l["spans"]:
                    if s["text"].strip() == str(i+1) and (s["bbox"][0] > 500 or s["bbox"][0] < 80): caja = fitz.Rect(s["bbox"])
        assert caja, (n, i+1); p.add_redact_annot(caja+(-.3, 1.5, .3, -1.5), fill=False)
        if n == 1 and modo == "claro" and i == linea_blancas()[0]: p.add_redact_annot(linea_blancas(True)[1]+(-.3, 3, .3, -3), fill=False)
        p.apply_redactions(images=fitz.PDF_REDACT_IMAGE_NONE, graphics=fitz.PDF_REDACT_LINE_ART_NONE, text=fitz.PDF_REDACT_TEXT_REMOVE)
    f = f"build/antiguo{n}-{modo}.pdf"; d.save(f, garbage=0, deflate=True)
    if modo == "claro":
        with pikepdf.open(f, allow_overwriting_input=True) as P:
            visto = set()
            for i, p in enumerate(P.pages):
                if i < 2: continue
                p.Contents = P.make_stream(cohetes(p, visto) if (n, i) == (2, 18) else recolor_ops(pikepdf.parse_content_stream(p)))
                recolor_recursos(P, p.Resources, visto)
            P.save(f)
    return f

# ---------------------------------------------------------------- unión
def destinos(pdf):
    """nombre -> (índice de página, x, y) de un PDF de pikepdf."""
    pg = {p.objgen: i for i, p in enumerate(pdf.pages)}; D = {}
    for k, v in pikepdf.NameTree(pdf.Root.Names.Dests).items():
        a = v.D if isinstance(v, Dictionary) else v
        D[str(k)] = (pg[a[0].objgen], *[None if x is None or isinstance(x, (Name,)) else float(x) for x in list(a)[2:4]])
    return D
def une(modo, I, P, fol, fpdf):
    out = pikepdf.new(); pend = []; clave = {}
    fr = pikepdf.open(f"build/libro-{modo}.pdf"); nf = FRENTE; blanco = nf+6; folio0 = blanco+1
    def pon(src, idx, dest, off):
        """copia páginas idx de src; dest: nombres del origen; off(i): página final (base 0) de la página i del origen"""
        for i in idx:
            pag = src.pages[i]; enl = []
            for a in list(pag.get("/Annots", [])):
                if a.get("/Subtype") != "/Link": continue
                acc = a.get("/A"); d_ = a.get("/Dest") if "/Dest" in a else (acc.D if acc is not None and acc.get("/S") == "/GoTo" else None); uri = str(acc.URI) if acc is not None and acc.get("/S") == "/URI" else None
                rect = [float(v) for v in a.Rect]
                if uri and uri.startswith("libro:"): enl.append((rect, uri[6:]))
                elif uri: enl.append((rect, ("uri", uri)))
                elif d_ is not None:
                    q = dest[str(d_)] if not isinstance(d_, Array) else ({p.objgen: j for j, p in enumerate(src.pages)}[d_[0].objgen], float(d_[2]), float(d_[3])); enl.append((rect, (off(q[0]), q[1], q[2])))
            if "/Annots" in pag: del pag["/Annots"]
            out.pages.append(pag); pend.append((len(out.pages)-1, enl))
    pon(fr, range(nf), {}, None); usados = 0
    for n in range(1, 7):
        S = pikepdf.open(fpdf[n]); D = destinos(S); off = lambda i, n=n: base[n]+i
        for lv, num, t, p, nd in I[n]:
            if D[nd][0] != p-1: D[nd] = (p-1, 76.5, 800.0)
        clave[f"T{n}:apertura"] = (base[n], None, None)
        for lv, num, t, p, nd in I[n]: clave[f"T{n}:{nd}"] = (base[n]+D[nd][0], *D[nd][1:])
        for k, t, p, x, y in P[n]: clave[f"T{n}:p{k}"] = (base[n]+p-1, x-8, y+10)
        if n < 4:
            pon(fr, [nf+2*(n-1), nf+2*(n-1)+1], {}, None); ini = len(out.pages); pon(S, range(2, N[n]), D, off)
            for j in range(N[n]-2):                      # folio nuevo
                out.pages[ini+j].add_overlay(fr.pages[folio0+usados]); usados += 1
        else: pon(S, range(N[n]), D, off)
        if N[n] % 2: pon(fr, [blanco], {}, None)
        assert len(out.pages) == base[n]+N[n]+N[n] % 2
    def arr(q): p, x, y = q; return Array([out.pages[p].obj, Name.XYZ, x if x is not None else 0, y if y is not None else 842, None]) if y is not None else Array([out.pages[p].obj, Name.Fit])
    ne = 0
    for i, enl in pend:
        A = []
        for rect, q in enl:
            d = Dictionary(Type=Name.Annot, Subtype=Name.Link, Rect=Array(rect), Border=Array([0, 0, 0]))
            if isinstance(q, tuple) and q[0] == "uri": d.A = Dictionary(S=Name.URI, URI=pikepdf.String(q[1]))
            else: d.Dest = arr(clave[q] if isinstance(q, str) else q)
            A.append(out.make_indirect(d)); ne += 1
        if A: out.pages[i].obj.Annots = Array(A)
    from pikepdf import OutlineItem
    with out.open_outline() as O:
        for t, p in (("Portada", 0), ("Sobre este documento", 1), ("Índice general", 2), ("Índice de problemas", 4), ("Notación y convenios", 5)): O.root.append(OutlineItem(t, arr((p, None, None))))
        for n in range(1, 7):
            T = OutlineItem(f"Tema {n}. {TIT[n]}", arr(clave[f"T{n}:apertura"])); T.is_closed = True; O.root.append(T); sec = None
            for lv, num, t, p, nd in I[n]:
                it = OutlineItem(f"{num} {t}", arr(clave[f"T{n}:{nd}"])); it.is_closed = True
                if lv == 1: T.children.append(it); sec = it
                else: sec.children.append(it)
    out.docinfo["/Title"] = "Mecánica I"; out.docinfo["/Author"] = "Daniel Martín Guerrero"; out.docinfo["/Subject"] = "Mecánica clásica: teoría, simulaciones y seminarios resueltos"
    out.Root.PageMode = Name.UseOutlines; out.Root.Lang = pikepdf.String("es")
    f = f"build/Mecanica-I-{modo}.pdf"; out.remove_unreferenced_resources(); out.save(f, compress_streams=True, object_stream_mode=pikepdf.ObjectStreamMode.generate, recompress_flate=False)
    print(f, len(out.pages), "páginas,", ne, "enlaces,", os.path.getsize(f)//1024, "KiB")

if __name__ == "__main__":
    if not os.environ.get("RAPIDO"):                     # RAPIDO=1: reutiliza los temas ya compilados
        for m in modos: temas(m)
    f0 = {n: SRC[n] for n in SRC} | {n: f"build/libro-tema{n}-{modos[0]}.pdf" for n in (4, 5, 6)}
    for m in modos:
        for n in (4, 5, 6): assert npag(f"build/libro-tema{n}-{m}.pdf") == N[n], (n, m, "cambia la paginación")
    I, P, fol = datos(f0)
    with ThreadPoolExecutor(2) as ex: list(ex.map(lambda m: ejecuta(f"./compilar.sh libro {m}", {"P": "3"}), modos))
    for m in modos:
        fp = {n: antiguo(n, m) for n in (1, 2, 3)} | {n: f"build/libro-tema{n}-{m}.pdf" for n in (4, 5, 6)}; une(m, I, P, fol, fp)
