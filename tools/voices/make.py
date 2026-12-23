import json,re
L=json.load(open('/home/claude/work/voicelines.json'));T=json.load(open('tags.json'))
for k,a in L.items():
    t=T[k];assert len(t)>=len(a),(k,len(t),len(a));parts=[]
    for l,g in zip(a,t):
        x=re.sub(r',? ?\{name\}','',l['text']);x=re.sub(r'\b([A-Z]{3,})\b',lambda m:m[1],x);parts.append(f'[{g}] {x}')
    size=0;chunk=[[]]
    for i,p in enumerate(parts):
        if size+len(p)>2700: chunk.append([]);size=0
        chunk[-1].append(i);size+=len(p)+14
    for c,ids in enumerate(chunk):
        name=k+(str(c) if len(chunk)>1 else '');open(name+'.txt','w').write('\n\n[long pause]\n\n'.join(parts[i] for i in ids));json.dump([a[i] for i in ids],open(name+'.json','w'));print(name,len(ids),len(open(name+'.txt').read()))
