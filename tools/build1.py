import sys;sys.path.insert(0,'/tmp/work')
from load import *
import difflib
NAMES='Genesis Exodus Leviticus Numbers Deuteronomy Joshua Judges Ruth|1 Samuel|2 Samuel|1 Kings|2 Kings|1 Chronicles|2 Chronicles|Ezra Nehemiah Esther Job Psalms Proverbs Ecclesiastes|Song of Solomon|Isaiah Jeremiah Lamentations Ezekiel Daniel Hosea Joel Amos Obadiah Jonah Micah Nahum Habakkuk Zephaniah Haggai Zechariah Malachi Matthew Mark Luke John Acts Romans|1 Corinthians|2 Corinthians|Galatians Ephesians Philippians Colossians|1 Thessalonians|2 Thessalonians|1 Timothy|2 Timothy|Titus Philemon Hebrews James|1 Peter|2 Peter|1 John|2 John|3 John|Jude Revelation'
BK=[]
for p in NAMES.split('|'):
    BK+= [p] if (p[0].isdigit() or p.startswith('Song')) else p.split(' ')
CODES='GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV'.split()
assert len(BK)==66==len(CODES)
N2C=dict(zip(BK,CODES));N2C.update({'Psalm':'PSA','Song':'SNG','Philippians':'PHP','Phillippians':'PHP','Song of Songs':'SNG','Revelations':'REV'})
C2N=dict(zip(CODES,BK));C2N['PSA']='Psalm'
BKs=sorted(N2C,key=len,reverse=True)
def refs(s):
    """-> list of (code,ch,[verses]) one per written ref"""
    s=s.replace('Cant. 1,4','; Song of Solomon 1:4').replace('1 Chro. 21,1','; 1 Chronicles 21:1').replace('24:1.','24:1').replace('110:3.','110:3').replace('&;','').replace('.-','-').replace('Romans.','Romans')
    out=[];book=None;ch=None
    for part in re.split(r'[;]',s):
        part=part.strip().replace(' etc.','').rstrip(',. ')
        if not part:continue
        for b in BKs:
            if part.startswith(b+' ') or part==b: book=N2C[b];part=part[len(b):].strip();ch=None;break
        for bit in re.split(r',\s*(?=\d+:)|,\s*(?=[1-3]? ?[A-Z])',part):
            for b in BKs:
                if bit.startswith(b+' '):book=N2C[b];bit=bit[len(b):].strip();break
            m=re.match(r'^(?:(\d+):)?\s*([\d,\- ]+)$',bit)
            if not m: print('BAD',s,'|',bit);continue
            if m[1]:ch=int(m[1])
            elif book in('JUD','2JN','3JN','PHM','OBA'):ch=1
            else:
                out.append((book,int(m[2].split('-')[0]),None));continue
            vs=[]
            for x in m[2].split(','):
                x=x.strip()
                if not x:continue
                if '-' in x:
                    a,b2=x.split('-');vs+=range(int(a),int(b2)+1)
                else:vs.append(int(x))
            out.append((book,ch,vs))
    return out
if __name__=='__main__':
    for k in B:
        a=set();b=set()
        for s in B[k]['sections']:
            for bk,c,v in refs(s['verses']):
                a|={(bk,c,x) for x in (v or [0])}
        for bk,c,v in refs(CR.get(k,'')): b|={(bk,c,x) for x in (v or [0])}
        miss=[x for x in a if x[2] and x not in bib]
        f=lambda S:' '.join(f'{x[0]}{x[1]}:{x[2]}' for x in sorted(S))
        if a!=b or miss:print(k,'only B:',f(a-b),'| only C:',f(b-a),'| MISSING',miss)
    for q in Q:
        for s in q['sections']:
            for bk,c,v in refs(s['verses']):
                for x in v or []:
                    if (bk,c,x) not in bib:print('Q',q['id'],bk,c,x,s['verses'])
