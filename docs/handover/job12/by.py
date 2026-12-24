import json,sys,collections
R=json.load(open(sys.argv[1]));g=collections.defaultdict(list)
for r in R:g[r['cls'],r['skill']].append(r)
for k,v in g.items():
    w=[r for r in v if r['won']];n=len(v);by=collections.Counter()
    for r in v:
        for a,b in r['by'].items():by[a[2:]]+=b/n*100
    print(k,f"won {len(w)}/{n}",'win s',[round(r['bossT']) for r in w],'died at',[f"{r['bossT']:.0f}s/{r['log'][-1]['left']:.2f}" for r in v if not r['won']],'pots',sum(r['log'][-1]['pots'] for r in v)/n,{a:round(b) for a,b in by.most_common()},'biggest',{k[2:]:round(max(r.get('big',{}).get(k,0) for r in v)*100) for k in {q for r in v for q in r.get('big',{})}})
