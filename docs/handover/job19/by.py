import json,sys,collections
R=json.load(open(sys.argv[1]));g=collections.defaultdict(list)
for r in R:g[r['cls'],r['skill']].append(r)
for k,v in g.items():
    w=[r for r in v if r['won']];n=len(v);by=collections.Counter()
    for r in v:
        for a,b in r['by'].items():by[a[2:]]+=b/n*100
    print(k,f"won {len(w)}/{n}",'win s',[round(r['bossT']) for r in w],'died at',[f"{r['bossT']:.0f}s/{r['log'][-1]['left']:.2f}" for r in v if not r['won']],'pots',sum(r['log'][-1]['pots'] for r in v)/n,{a:round(b) for a,b in by.most_common()})
    t={}
    for r in v:
        for a,b in r.get('big',{}).items(): t[a[2:]]=max(t.get(a[2:],0),b)
    print('   hardest single hits',t)
