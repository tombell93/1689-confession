import sys;sys.path.insert(0,'/tmp/work')
from build1 import *
SP={'supream':'supreme','soveraigne':'sovereign','judgement':'judgment','quickned':'quickened','streightning':'straitening','righteousnnss':'righteousness','coworking':'co-working'}
KEEP_CLEAN={(11,6),(20,1),(22,7),(11,4),(12,1,'a'),(23,3)}
def toks(s):return re.findall(r"\S+",s)
def nk(w):return re.sub(r'[^a-z]','',w.lower())
def expand(s):return s.replace('&',' and ')
paras={}
log=[]
# manual whole-text corrections to the clean copy, restoring the original wording
MAN={
(1,2):None,
(10,2):[('nor from any power or agency in the creature','nor from any power or agency in the creature, co-working with his special grace, the creature')],
(11,1):[('whole and sole righteousness','whole and sole righteousness, they receiving and resting on him and his righteousness')],
}
def clean(k):
    t=C[k].replace('[!] ','').replace('[is] ','')
    return re.sub(r'\s+',' ',t).strip()
def build(k):
    btoks=[];sec=[]   # original words + section idx
    for i,s in enumerate(B[k]['sections']):
        for w in toks(expand(s['text'])):
            if nk(w):btoks.append(w);sec.append(i)
    ct=[w for w in toks(clean(k))]
    # merge punctuation-only tokens
    c2=[]
    for w in ct:
        if nk(w) or not c2:c2.append(w)
        else:c2[-1]+=' '+w
    bn=[nk(w) for w in btoks];cn=[nk(w) for w in c2]
    out=[] # (word, section)
    for t,a,c,d,e in difflib.SequenceMatcher(None,bn,cn,autojunk=False).get_opcodes():
        if t=='equal':
            out+=[(c2[d+i],sec[a+i]) for i in range(c-a)];continue
        x=bn[a:c];y=cn[d:e]
        s0=sec[a] if a<len(sec) else sec[-1]
        same=''.join(x)==''.join(y) or (c-a==e-d and all(difflib.SequenceMatcher(None,p,q).ratio()>.72 for p,q in zip(x,y)))
        if k==(1,2):same=True
        clean_wins=k in((11,6),(20,1),(22,7),(11,4),(23,3)) or (k==(12,1) and len(y)>5) 
        if same or clean_wins:
            if len(x)==len(y): out+=[(c2[d+i],sec[a+i]) for i in range(c-a)]
            else: out+=[(c2[d+i],sec[min(a+i,len(sec)-1)] if i<max(1,c-a) else (sec[c-1] if c>a else s0)) for i in range(e-d)]
            if not same:log.append((k,'kept clean',x,y))
            continue
        tail=''
        if e>d and c>a:
            m=re.search(r'[,.;:]+$',c2[e-1]);tail=m[0] if m else ''
        ws=[SP.get(nk(w),w if w[0].isupper() and nk(w) in('christ','god') else re.sub(r'[,.;:]+$','',w).lower()) for w in btoks[a:c]]
        if c>a:
            if tail:ws[-1]+=tail
            out+=[(w,sec[a+i]) for i,w in enumerate(ws)]
        log.append((k,'used original',x,y))
    return out
FIX={}
def rows():
    for k in B:
        o=build(k)
        yield k,o
if __name__=='__main__':
    for k,o in rows():
        s='';last=None
        for w,i in o:
            if i!=last:
                s+=' |%d '%i;last=i
            s+=w+' '
        print(f'\n{k[0]}.{k[1]}',s)
        print('   REFS',' '.join(f"{i}<{s['verses']}>" for i,s in enumerate(B[k]['sections']) if s['verses']))
    print(len(log));[print(l) for l in log]
