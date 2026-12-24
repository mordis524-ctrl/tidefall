import re,sys,collections
d=collections.defaultdict(list)
for f in sys.argv[1:]:
    for l in open(f):
        m=re.match(r'iceCaverns \d+ (\w+) good (won|died|time\w*) (\d+)s .*?/(\d)p/(\d+)%',l)
        if m:d[m[1]].append((m[2],int(m[3]),int(m[4])))
for c,v in d.items():
    w=sorted(t for r,t,_ in v if r=='won');print(f'{c:9} won {len(w)}/{len(v)} tries {len(v)/max(1,len(w)):.1f} win median {w[len(w)//2] if w else "-"} ({w[0] if w else ""}-{w[-1] if w else ""}) died at',sorted(t for r,t,_ in v if r!='won'),'potions %.1f'%(sum(p for _,_,p in v)/len(v)))
