"""which triangles stretch most, per move: finds bad weights"""
import numpy as np,sys
for n in sys.argv[1]:
    d=np.load(f'{n}_rig.npz');M=np.load(f'{n}_moves.npz');nb=int(d['nb']);v=d['v'][:nb];t=d['t'];t=t[(t<nb).all(1)];pos=d['pos'];ji,jw=d['ji'][:nb],d['jw'][:nb];nm=d['names']
    e=np.unique(np.sort(np.r_[t[:,:2],t[:,1:],t[:,[0,2]]],1),axis=0);L0=np.linalg.norm(v[e[:,0]]-v[e[:,1]],axis=1)
    worst=np.zeros(len(e));wh=[('',0)]*len(e)
    for k in M.files:
        if k.endswith('__g'): continue
        A=M[k]
        for f in range(0,len(A),3):
            q=np.einsum('vkab,vkb,vk->va',A[f][ji][:,:,:,:3],v[:,None]-pos[ji],jw)+np.einsum('vka,vk->va',A[f][ji][:,:,:,3],jw);s=np.linalg.norm(q[e[:,0]]-q[e[:,1]],axis=1)-L0;b=s>worst;worst[b]=s[b]
            for i in np.where(b&(s>.04))[0]: wh[i]=(k,f)
    o=np.argsort(-worst)[:400];seen=[]
    for i in o:
        p=v[e[i]].mean(0)
        if any(np.linalg.norm(p-q)<.09 for q in seen): continue
        seen.append(p)
        if len(seen)>13: break
        a=e[i];print(n,'+%.3f'%worst[i],p.round(2),wh[i],[[(str(nm[j]),round(float(w),2)) for j,w in zip(ji[x],jw[x]) if w>.1] for x in a])
