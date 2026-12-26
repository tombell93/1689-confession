import sys;sys.path.insert(0,'/tmp/work')
from build3 import *
from content import *
QF=[(5,'John 5:38','John 5:39'),(7,'Psalms 110:2','Psalms 90:2'),(39,'5:5, 17','14:17'),(42,'Acts 2:24','Acts 1:25'),(53,'Exodus 8:5','Ezekiel 8:5'),(55,'Matthew 23:20','Matthew 28:20'),(56,'Deuteronomy 7:31, 32','Deuteronomy 12:31, 32'),(59,'Deuteronomy 23:58','Deuteronomy 28:58'),(70,'Ezekiel 34:24','Ezekiel 34:2-4'),(74,'Acts 26:28','Acts 16:28'),(74,'Genesis 9:9','Genesis 9:6'),(82,'John 5:12','3 John 12'),(85,'Romans 7:15','Romans 12:15'),(85,'1 Corinthians 8:4, 7','1 Corinthians 13:4, 7'),(87,'Genesis 4:5','Genesis 6:5'),(87,'7:21','8:21'),(92,'Acts 11:28','Acts 11:18'),(94,'1 Timothy 3:15, 16, 17','2 Timothy 3:15, 16, 17'),(107,'Isaiah 24:8','Isaiah 64:8'),(109,'Revelation 22:10','Revelation 22:20'),(113,'Matthew 26:31','Matthew 26:41'),(114,'1 Corinthians 4:16','1 Corinthians 14:16')]
QU=set()
def qr(s,i):
    s=s.replace('Revelation1','Revelation 1').replace('1 Peter1','1 Peter 1').replace('Hebrews7','Hebrews 7').replace('Mic 6','Micah 6')
    for n,a,b in QF:
        if str(n)==i and a in s:s=s.replace(a,b);QU.add((n,a))
    return [refobj(*r) for r in refs(s)]
cat=[];Mx={int(a.split(':')[0]):a.split(':')[1].split(',') for a in M.split()}
for q in Q:
    i=q['id']
    if i=='103':continue
    tx=' '.join(s['text'] for s in q['sections']);qq=q['question']
    for a,b in [('Honor','Honour'),('behavior','behaviour'),('Lords supper',"Lord's Supper"),("Lord's supper","Lord's Supper"),('Your kingdom come','Thy kingdom come'),('Your will be done','Thy will be done'),('How does the spirit','How does the Spirit'),('Son of God become man','Son of God, become man'),('is of use to direct','is of use to direct'),('neither command or','neither command nor'),('is Baptism','is baptism'),('any thing','anything'),('holy scriptures','Holy Scriptures'),('word of God','Word of God'),('God and redeemer','God and Redeemer'),('Christ the Son','Christ, the Son'),('for ever','for ever'),('first, and chiefest','first and chiefest')]:
        tx=tx.replace(a,b);qq=qq.replace(a,b)
    cat.append({'n':int(i),'q':qq.replace("'",'’'),'a':tx.replace("'",'’'),'r':[r for s in q['sections'] for r in qr(s['verses'],i)],'c':Mx[int(i)]})
valid={f'{k[0]}.{k[1]}' for k in B}
for c in cat:assert all(x in valid for x in c['c']),c['n']
out='/tmp/site';os.makedirs(out+'/data/bible',exist_ok=True)
NOTE={('1JN',5,7):'Older English Bibles such as the King James Version have a longer reading in 1 John 5:7, naming the Father, the Word and the Holy Ghost. The Confession had that reading in view. It teaches the Trinity from the other passages listed here too.',('ACT',8,37):'This verse, the Ethiopian’s confession of faith before his baptism, appears in the King James Version. Most modern translations, including the Berean Standard Bible, leave it out or place it in a footnote.'}
for x in conf:
    n=x['n'];x['title']=T[n];x['sum'],x['ask']=S[n]
    full=' '.join(t for p in x['paras'] for t,_ in p)
    x['words']=[[w,m] for r,w,m in G if re.search(r'\b(?:'+r+')',full)]
def dump(name,rows):open(f'{out}/data/{name}','w').write('[\n'+',\n'.join(json.dumps(r,ensure_ascii=False,separators=(',',':')) for r in rows)+'\n]\n')
dump('confession.json',conf);dump('catechism.json',cat)
vs=[]
for b in CODES:
    for k in sorted(u for u in used if u[0]==b):
        vs.append([f'{k[0]} {k[1]}:{k[2]}',bib.get(k,'')]+([NOTE[k]] if k in NOTE else []))
        if not bib.get(k) and k not in NOTE:print('NO TEXT',k)
dump('verses.json',vs)
print('QF unused',[f for f in QF if (f[0],f[1]) not in QU])
cor=[[f'{k[0]}.{k[1]}',a.rstrip(';'),b.rstrip(';')] for k,a,b in REFFIX if 'etc' not in a and '27-31' not in a and not a.endswith(',') and a!='Colossians 1:21;22']
cor+=[[f'Q{n}',('Romans ' if a[0]=='5' else 'Genesis ' if a[0]=='7' else '')+a,('Romans ' if a[0]=='5' else 'Genesis ' if a[0]=='7' else '')+b] for n,a,b in QF]
dump('corrections.json',[[x,p.replace('Psalms','Psalm'),q.replace('Psalms','Psalm')] for x,p,q in cor])
V='1:ISA 44:6 8:DEU 6:4 9:MAT 28:19 7:JHN 4:24 4:2TI 3:16 6:2TI 3:16 12:HEB 11:3 13:GEN 1:27 16:ECC 7:29 17:1JN 3:4 20:ROM 5:12 24:1TI 2:5 27:JHN 20:31 28:HEB 7:25 29:ISA 33:22 32:JHN 1:12 36:ROM 3:24 37:1JN 3:1 38:ROM 6:4 91:GAL 2:16 44:MIC 6:8 47:MAT 22:37 98:ACT 2:38 105:PHP 4:6 40:PHP 1:23 41:1JN 3:2'
fv={int(m[0]):m[1] for m in re.findall(r'(\d+):(\w{3} \d+:\d+)',V)}
qd={c['n']:c for c in cat};fam=[]
for t,l in FAM:
    for n in l:
        b,cv=fv[n].split();c0,v0=map(int,cv.split(':'))
        assert any(r[1]==b and r[2]==c0 and v0 in r[3] for r in qd[n]['r']),n
        fam.append([t,n,label(b,c0,[v0]),fv[n]])
dump('families.json',fam)

for b in CODES:
    chs={}
    for k,v in bib.items():
        if k[0]==b:chs.setdefault(k[1],[]).append([k[2],v])
    dump(f'bible/{b}.json',[[c,chs[c]] for c in sorted(chs)])
print('unused',[f[:2] for f in REFFIX if (f[0],f[1]) not in USED],len(vs))
print('words',{x['n']:[w[0] for w in x['words']] for x in conf})
cd={c['n']:c for c in cat}
for t,l in FAM:
    for n in l:
        print(n,'|',[ (r[0],len(' '.join(bib.get((r[1],r[2],v),'') for v in r[3]))) for r in cd[n]['r']])
allq=set(x for c in cat for x in c['c']);print('chapters w/o q',[n for n in range(1,33) if not any(v.startswith(f'{n}.') for v in allq)])
