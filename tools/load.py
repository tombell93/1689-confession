import json,re,collections,glob,tomllib
S='/tmp/src/'
B=collections.OrderedDict()
for f in sorted(glob.glob(S+'BaptistSymbolics_1689Confession/src/*.toml')):
    d=tomllib.load(open(f,'rb'));B[(int(d['chapter']),int(d['paragraph']))]=d
L=json.load(open(S+'lwalen_lbcf/lbcf.json'))['chapters']
Q=[tomllib.load(open(f,'rb')) for f in sorted(glob.glob(S+'BaptistSymbolics_BaptistShorterCatechism/src/*.toml'))]
bib={}
names={}
for f in sorted(glob.glob(S+'usfm-bible_examples.bsb/*BSB.usfm')):
    t=open(f,encoding='utf-8-sig').read()
    code=re.search(r'\d\d(\w\w\w)BSB',f)[1]
    t=re.sub(r'\\f .*?\\f\*','',t,flags=re.S);t=re.sub(r'\\x .*?\\x\*','',t,flags=re.S);t=re.sub(r'\\fig .*?\\fig\*','',t,flags=re.S)
    t=re.sub(r'^\\(id|h|toc\d|mt\d?|s\d?|r|ms\d?|mr|d|sp|qa|rem|ide|usfm|sts|cl|toca\d|iex|sr|acrostic)\b.*$','',t,flags=re.M)
    c=0;v=0
    for m in re.finditer(r'\\c (\d+)|\\v (\d+(?:-\d+)?) ?|([^\\]+)|\\(\+?\w+\*?)',t):
        if m[1]:c=int(m[1]);v=0
        elif m[2]:v=int(m[2].split('-')[0]);bib[(code,c,v)]=''
        elif m[3] and v:bib[(code,c,v)]+=m[3]
        elif m[4] and v:bib[(code,c,v)]+=' ' if not m[4].endswith('*') else ''
for k in bib:bib[k]=re.sub(r'\s+([,.;:?!”’])',r'\1',re.sub(r'\s+',' ',bib[k].split('|')[0] if False else bib[k])).strip()
C={};CR={};ch=0
cur=None
for ln in open(S+'lwalen_lbcf/lbcf_with_scripture_refs.md',encoding='utf-8-sig'):
    m=re.match(r'## CHAPTER (\d+)',ln)
    if m:ch=int(m[1]);continue
    if not ch:continue
    m=re.match(r'\s*(\d+)\. ?(.*)',ln)
    if m:cur=(ch,int(m[1]));C[cur]=m[2].strip();continue
    m=re.match(r'\s+\( ?(.*?) ?\)\s*$',ln)
    if m:CR[cur]=CR.get(cur,'')+m[1];continue
    if ln.strip():
        if cur[0]!=ch:cur=(ch,1);C[cur]=''
        C[cur]=(C[cur]+' '+ln.strip()).strip()
