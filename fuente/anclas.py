"""Ajusta las anclas de los títulos que quedan al pie de la página anterior (índice y marcadores). uso: anclas.py entrada.pdf salida.pdf"""
import sys, re, warnings; warnings.filterwarnings("ignore")
import pymupdf as fitz, pikepdf
from pikepdf import Array, Name
ent, sal = sys.argv[1:3]; d = fitz.open(ent)
W = [int(w[4]) for w in sorted(d[1].get_text("words"), key=lambda w: round(w[1])) if w[0] > 495 and w[4].isdigit()]
T = [(x[3].get("nameddest"), x[2]) for x in d.get_toc(simple=False)]; assert len(W) == len(T)
mal = {n: w for (n, p), w in zip(T, W) if p != w}
with pikepdf.open(ent) as P:
    for k, v in pikepdf.NameTree(P.Root.Names.Dests).items():
        if str(k) in mal:
            a = Array([P.pages[mal[str(k)]-1].obj, Name.XYZ, 76.5, 800, None])
            if isinstance(v, pikepdf.Dictionary): v.D = a
            else: v[0] = a[0]; v[3] = a[3]
    P.docinfo["/Author"] = "Daniel Martín Guerrero"; P.save(sal)
r = [x[2] for x in fitz.open(sal).get_toc(simple=False)]; print(sal, len(d), "páginas; anclas corregidas:", len(mal), "correcto:", r == W)
