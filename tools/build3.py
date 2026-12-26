import sys;sys.path.insert(0,'/tmp/work')
from build2 import *
import build2,os
OVR=set('mutable pleaseth sometimes imaginations relations forementioned marriage name reward uses amongst toward'.split())
ONLY={'marriage':(25,4),'name':(30,5),'heart':(5,5)}
PATCH={ # tidy-ups on the finished paragraph text: (chapter,para):[(old,new)]
(1,2):[],
(6,2):[('in them whereby','in them, whereby')],
(8,3):[('judgement','judgment')],
(8,10):[('respect o our','respect of our')],
(9,5):[('the will of man is made','The will of man is made')],
(10,2):[('grace the creature being','grace; the creature being')],
(11,1):[('righteousness they receiving','righteousness, they receiving')],
(12,1):[('by a Father,','by a father,')],
(18,3):[('assurance; -so','assurance; so')],
(20,3):[('can so; do and','can do so; and')],
(21,1):[('ever- lasting','everlasting')],
(21,3):[('righeousness','righteousness')],
(23,1):[('judgement','judgment')],
(24,2):[('there unto','thereunto')],
(27,1):[('each others gifts','each other\'s gifts'),('with him, have fellowship','with him, have fellowship')],
(29,1):[('giving up into God','giving up unto God')],
(29,2):[('Lord Jesus are','Lord Jesus, are')],
(30,2):[('only sacrifice the alone','only sacrifice, the alone')],
(26,11):[('confined to them but','confined to them, but')],
}
SPELL=[(r'\bshews\b','shows'),(r'\bshewing\b','showing'),(r'\bshew\b','show'),(r'\bfulness\b','fullness'),(r'\bintrust','entrust'),(r'\bwillfully\b','wilfully'),(r'\bto-day\b','today'),(r'\bthroughly\b','thoroughly'),(r'(?<=[a-z,;] )(Him|His|He)\b',lambda m:m[1].lower()),(r'\bgospel\b|\bGospel\b','gospel'),(r'\bthe word\b(?! or)','the Word'),(r'\bhis word\b','his Word'),(r'\bsabbath\b','Sabbath'),(r'Christian Sabbath','Christian Sabbath'),(r'\bthe Head of\b','the head of'),(r'as Head and King','as head and king'),(r'Lord\'s supper',"Lord's Supper"),(r'\bchild-like','childlike'),(r'law-giver','lawgiver'),(r'every one\b','every one')]
def fixtok(k,o):
    # restore original where the clean copy silently changed a word
    bn=[(nk(w),w) for s in B[k]['sections'] for w in toks(expand(s['text'])) if nk(w)]
    cn=[nk(w) for w,_ in o]
    b=[x for x,_ in bn]
    o=list(o)
    for t,a,c,d,e in difflib.SequenceMatcher(None,b,cn,autojunk=False).get_opcodes():
        if t=='replace' and c-a==e-d:
            for i in range(c-a):
                p,q=b[a+i],cn[d+i]
                if (p in OVR and ONLY.get(p,k)==k) or (p=='heart' and k==(5,5)):
                    w=o[d+i][0];core=re.search(r"[A-Za-z'’]+",w)[0]
                    o[d+i]=(w.replace(core,p),o[d+i][1])
    return o
REFFIX=[ # (para, wrong, right)
((1,5),'1 John 2:2,20,27','1 John 2:20,27'),((4,3),'Genesis 6:17','Genesis 2:17'),((8,6),'1 Corinthians 4:10','1 Corinthians 10:4'),
((10,1),'2 Thessalonians 3:13,14','2 Thessalonians 2:13,14'),((11,4),'Colossians 1:21;22','Colossians 1:21,22'),
((18,1),'John 2:3; John 3:14,18,19,21,24; John 5:13','1 John 2:3; 1 John 3:14,18,19,21,24; 1 John 5:13'),((18,3),'John 4:13;','1 John 4:13;'),
((21,1),'2 Thessalonians 1:10','1 Thessalonians 1:10'),((22,2),'John 6:23','John 5:23'),((26,3),'1 Corinthians 15','1 Corinthians 5'),
((27,1),'John 1:3;','1 John 1:3;'),((27,2),'Acts 12:29,30','Acts 11:29,30'),((29,1),'Acts 26:16','Acts 22:16'),((31,1),'Jude 6:7','Jude 6,7'),((32,3),'Luke 13:35,36','Luke 12:35,36'),
((32,1),'Matthew 25:32 etc.','Matthew 25:32-46'),((20,3),'Romans 1:18 etc.','Romans 1:18-32'),((18,4),'3:26,27-31','3:26-31'),((6,1),'2:16,17,','2:16,17'),((19,1),'3:10,12,','3:10,12')]
fixn=0
def rs(k,s):
    s=s.replace('72:17. &','72:17')
    for kk,a,b in REFFIX:
        if kk==k and a in s:s=s.replace(a,b);USED.add((kk,a))
    return refs(s)
USED=set()
def label(b,c,v):
    n=C2N[b]
    one=b in('JUD','2JN','3JN','PHM','OBA')
    if v is None:return f'{n} {c}'
    r=[];
    for x in v:
        if r and x==r[-1][1]+1:r[-1][1]=x
        else:r.append([x,x])
    t=', '.join(str(a) if a==z else (f'{a}–{z}') for a,z in r)
    return f'{n} {t}' if one else f'{n} {c}:{t}'
cited={}
used=set()
def refobj(b,c,v):
    if v is None:v2=sorted(x[2] for x in bib if x[0]==b and x[1]==c)
    else:v2=v
    for x in v2:used.add((b,c,x))
    return [label(b,c,v),b,c,v2]
OT="Genesis, Exodus, Leviticus, Numbers, Deuteronomy, Joshua, Judges, Ruth, 1 Samuel, 2 Samuel, 1 Kings, 2 Kings, 1 Chronicles, 2 Chronicles, Ezra, Nehemiah, Esther, Job, Psalms, Proverbs, Ecclesiastes, The Song of Solomon, Isaiah, Jeremiah, Lamentations, Ezekiel, Daniel, Hosea, Joel, Amos, Obadiah, Jonah, Micah, Nahum, Habakkuk, Zephaniah, Haggai, Zechariah, Malachi."
NT="Matthew, Mark, Luke, John, The Acts of the Apostles, Paul's Epistle to the Romans, 1 Corinthians, 2 Corinthians, Galatians, Ephesians, Philippians, Colossians, 1 Thessalonians, 2 Thessalonians, 1 Timothy, 2 Timothy, To Titus, To Philemon, the Epistle to the Hebrews, the Epistle of James, the first and second Epistles of Peter, the first, second, and third Epistles of John, the Epistle of Jude, the Revelation."
STOP=set('the his a an of their to that is which by in with from for unto our be might they are any this it and into as on upon most'.split())
def para(k):
    secs=B[k]['sections']
    if k==(1,2):
        return [["Under the name of Holy Scripture, or the Word of God written, are now contained all the books of the Old and New Testaments, which are these:\nOf the Old Testament: "+OT+"\nOf the New Testament: "+NT+"\n",[]],["All which are given by the inspiration of God, to be the rule of faith and life.",[refobj(*r) for r in rs(k,secs[1]['verses'])]]]
    o=fixtok(k,build(k));W=[w for w,_ in o]
    # apply phrase starts
    st={};
    for i,(w,s) in enumerate(o):
        if s not in st:st[s]=i
    starts=[(st[s],s) for s in sorted(st)]
    res=[];prev=-1
    for p,s in starts:
        if s==0:
            res.append([0,s]);prev=0;continue
        j=p;lo=res[-1][0]
        for q in range(p,max(lo,p-9),-1):
            if q-1>=0 and re.search(r'[,;:.)]$',W[q-1]):j=q;break
        else:
            if len(res)==1 and res[0][1]==0 and p<=12 and not secs[0]['verses']:j=0
            else:
                while j-1>lo and nk(W[j-1]) in STOP:j-=1
        if len(res)==1 and res[0][1]==0 and not secs[0]['verses'] and j<=6 : j=0
        if j==0:res=[]
        res.append([j,s])
    out=[]
    for n,(j,s) in enumerate(res):
        e=res[n+1][0] if n+1<len(res) else len(W)
        t=' '.join(W[j:e])
        out.append([t+(' ' if n+1<len(res) else ''),[refobj(*r) for r in rs(k,secs[s]['verses'])]])
    # patches across segment boundaries: join with marker
    J='\x01';full=J.join(x[0] for x in out)
    for a,b in PATCH.get(k,[]):
        pat=''.join(re.escape(ch)+J+'?' if ch==' ' else re.escape(ch) for ch in a)
        m=re.search(pat,full)
        if not m:print('PATCH MISS',k,a);continue
        jpos=J in m[0]
        rep=b
        if jpos:
            # keep the split at same word index
            wi=m[0].split(J)[0].count(' ');parts=b.split(' ');rep=' '.join(parts[:wi])+' '+J+' '.join(parts[wi:])
        full=full[:m.start()]+rep+full[m.end():]
    for a,b in SPELL:full=re.sub(a,b,full)
    full=full.replace("'",'’')
    segs=full.split(J)
    assert len(segs)==len(out),k
    return [[t,r[1]] for t,r in zip(segs,out)]
TITLES={int(c):v['title'] for c,v in L.items()}
conf=[]
for k in B:
    if not conf or conf[-1]['n']!=k[0]:conf.append({'n':k[0],'title':B[k]['chapter_title'],'paras':[]})
    conf[-1]['paras'].append(para(k))
if __name__=='__main__':
    print([x['title'] for x in conf]);print('unused fixes',[f[:2] for f in REFFIX if (f[0],f[1]) not in USED])
    for x in conf:
        for i,p in enumerate(x['paras'],1):
            print(f"{x['n']}.{i} "+''.join(('⟦' if r else '')+t[:28].strip()+'…'+t[-14:].strip()+('⟧%d '%len(r) if r else ' ~ ') for t,r in p))
            ft=''.join(t for t,_ in p)
            if re.search(r'  | [,;.]|[a-z][A-Z]|\*',ft):print('  ODD',re.findall(r'.{10}(?:  | [,;.]|[a-z][A-Z]|\*).{8}',ft))
    print(len(used))
