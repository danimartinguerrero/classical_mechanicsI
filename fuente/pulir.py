"""Pulido del .tex: quita la puntuación pegada a \\res{...} y coloca el cuadrado final en la última línea."""
import re,sys
def res(s):
    out=[];i=0
    while True:
        j=s.find('\\res{',i)
        if j<0: out.append(s[i:]);break
        k=j+5;d=1
        while d: 
            c=s[k]
            if c=='\\': k+=2;continue
            d+=(c=='{')-(c=='}');k+=1
        out.append(s[i:k]); i=k
        m=re.match(r'\s*[.,;:](?=\s|\\|$)',s[i:])
        if m: i+=m.end()
    return ''.join(out)
def qed(s):
    L=s.split('\n')
    for n,l in enumerate(L):
        if re.match(r'\\end\{(demostracion|resolucion|ejemplo)\}',l):
            k=n-1
            while not L[k].strip() or re.match(r'\s*\\end\{(enumerate|itemize|apartados)\}\s*$',L[k]): k-=1
            lista=k<n-1; t=L[k].rstrip()
            if '\\qed' in t: continue
            if t.endswith('\\]'): L[k]=t[:-2]+'\\tag*{\\qedg}\\]\\qedno'
            elif lista and not re.search(r'\\end\{(align\*?|equation|equation\*)\}$',t): L[k]=t+'\\qedfin'
    return '\n'.join(L)
for f in sys.argv[1:]:
    s=open(f).read(); t=qed(res(s))
    if t!=s: open(f,'w').write(t)
