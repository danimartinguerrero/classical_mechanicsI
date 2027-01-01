import json,math,sys
D=sys.argv[1]+'/'; L={f['id']:f for f in json.load(open(D+'constellations.lines.json'))['features']}; 
LL={}
for f in json.load(open(D+'constellations.lines.json'))['features']: LL.setdefault(f['id'],[]).extend(f['geometry']['coordinates'])
C={f['id']:f['properties'] for f in json.load(open(D+'constellations.json'))['features']}
S=[(f['geometry']['coordinates'],f['properties']['mag'],float(f['properties']['bv'] or 0)) for f in json.load(open(D+'stars.6.json'))['features']]
v=lambda a,d:(math.cos(math.radians(d))*math.cos(math.radians(a)),math.cos(math.radians(d))*math.sin(math.radians(a)),math.sin(math.radians(d)))
W,H,M=84,96,9; b36=lambda n:'0123456789abcdefghijklmnopqrstuvwxyz'[n//36]+'0123456789abcdefghijklmnopqrstuvwxyz'[n%36]
out={}
for k,T in LL.items():
    P=[v(*p) for t in T for p in t]; c=[sum(p[i] for p in P) for i in range(3)]; n=math.sqrt(sum(x*x for x in c)) or 1; c=[x/n for x in c]
    a0=math.atan2(c[1],c[0]); d0=math.asin(c[2])
    def pr(p):
        x,y,z=p; e=(-math.sin(a0),math.cos(a0),0); u=(-math.sin(d0)*math.cos(a0),-math.sin(d0)*math.sin(a0),math.cos(d0))
        q=x*c[0]+y*c[1]+z*c[2]; return (-2*(x*e[0]+y*e[1])/(1+q),-2*(x*u[0]+y*u[1]+z*u[2])/(1+q)) if q>-.5 else None   # estereográfica, con el este a la izquierda, como se ve mirando arriba
    R=[pr(p) for p in P]; 
    best=None
    for gi in range(0,1): pass
    x0,x1=min(r[0] for r in R),max(r[0] for r in R); y0,y1=min(r[1] for r in R),max(r[1] for r in R)
    esc=min((W-2*M)/max(x1-x0,.02),(H-2*M)/max(y1-y0,.02),620); cx,cy=(x0+x1)/2,(y0+y1)/2; f=lambda r:(W/2+(r[0]-cx)*esc,H/2+(r[1]-cy)*esc)
    Ls=[[tuple(round(z) for z in f(pr(v(*p)))) for p in t] for t in T]
    E=[]
    for (a,d),m,bv in S:
        r=pr(v(a,d)); 
        if not r: continue
        x,y=(round(z) for z in f(r))
        if 1<=x<W-1 and 1<=y<H-1: E.append((m,x,y,bv))
    E.sort(); en={p for t in Ls for p in t}; lim=90; E=[e for i,e in enumerate(E) if i<lim or any(abs(e[1]-p[0])<2 and abs(e[2]-p[1])<2 and e[0]<5 for p in en)]
    q=lambda m:min(9,max(0,round((m+1.5)*1.25))); col=lambda b:0 if b<.0 else 1 if b<.4 else 2 if b<.9 else 3 if b<1.35 else 4
    vis=set(); s=''
    for m,x,y,bv in E:
        if (x,y) in vis: continue
        vis.add((x,y)); s+=b36(x)+b36(y)+str(q(m))+str(col(bv))
    out[k]=[';'.join(''.join(b36(x)+b36(y) for x,y in t) for t in Ls),s,[round(a0,3),round(d0,3),round(esc),round(cx,3),round(cy,3)]]; 
print(len(out),sum(len(a[0])+len(a[1]) for a in out.values())); json.dump(out,open('cielo.json','w'))
print({k:(C[k]['es'],C[k]['la']) for k in out})
