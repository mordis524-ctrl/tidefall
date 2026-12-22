# sculpt, lower the triangles, unwrap, paint. usage: python3 build.py <boss> [texture size]   (writes work/<boss>.pkl and _atlas.png)
import sys,os,time,importlib,pickle,xatlas,cv2,numpy as np
from skimage.measure import marching_cubes
from scipy.ndimage import distance_transform_edt
from bk import *
import bk
B=sys.argv[1];SIZE=int(sys.argv[2]) if len(sys.argv)>2 else 1024;WK=os.environ.get('WK','/home/claude/work/');importlib.import_module(B)
T0=time.time();log=lambda *a:print(f'{time.time()-T0:5.0f}s',*a,flush=True)
def vnorm(V,Fc):
    n=np.cross(V[Fc[:,1]]-V[Fc[:,0]],V[Fc[:,2]]-V[Fc[:,0]]);o=np.zeros_like(V);[np.add.at(o,Fc[:,i],n) for i in range(3)];return o/(np.linalg.norm(o,axis=1)[:,None]+1e-12)
def sharp(V,Fc,deg):
    fn=np.cross(V[Fc[:,1]]-V[Fc[:,0]],V[Fc[:,2]]-V[Fc[:,0]]);ar=np.linalg.norm(fn,axis=1)[:,None]+1e-12;u=fn/ar;adj=[[] for _ in V]
    for i,f in enumerate(Fc):
        for v in f: adj[v].append(i)
    c=np.cos(np.radians(deg));key={};VV=[];NN=[];FF=np.empty_like(Fc)
    for i,f in enumerate(Fc):
        for k,v in enumerate(f):
            a=np.array(adj[v]);a=a[u[a]@u[i]>c];n=fn[a].sum(0);n=n/(np.linalg.norm(n)+1e-12);q=(v,*np.round(n,2))
            if q not in key: key[q]=len(VV);VV.append(V[v]);NN.append(n)
            FF[i,k]=key[q]
    return np.array(VV),FF,np.array(NN)
import bpy
def dec(V,Fc,n):
    me=bpy.data.meshes.new('d');me.from_pydata(V.tolist(),[],Fc.tolist());ob=bpy.data.objects.new('d',me);bpy.context.scene.collection.objects.link(ob)
    m=ob.modifiers.new('d','DECIMATE');m.ratio=min(1,n/len(Fc));m.use_collapse_triangulate=True;e=ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    v=np.empty(len(e.vertices)*3);e.vertices.foreach_get('co',v);f=np.empty(len(e.polygons)*3,np.int32);e.polygons.foreach_get('vertices',f);bpy.data.objects.remove(ob);return v.reshape(-1,3),f.reshape(-1,3)
for n,p in P.items():
    if p['mesh'] is None:
        lo,hi=map(np.array,p['bb']);h=p['h'];sh=np.ceil((hi-lo)/h).astype(int)+1
        # coarse pass first, fine only near the surface
        k=4;cs=np.ceil((hi-lo)/(h*k)).astype(int)+2;cg=np.stack(np.meshgrid(*[lo[i]+h*k*np.arange(cs[i]) for i in range(3)],indexing='ij'),-1).reshape(-1,3).astype(F)
        cd=np.concatenate([p['f'](cg[i:i+300000]) for i in range(0,len(cg),300000)]).reshape(cs)
        from scipy.ndimage import zoom,map_coordinates as mc
        ii=np.stack(np.meshgrid(*[np.arange(s) for s in sh],indexing='ij'),-1).reshape(-1,3);d=mc(cd,(ii/k).T,order=1,mode='nearest').astype(F);near=np.abs(d)<h*k*1.9
        g=(lo+ii[near]*h).astype(F);d[near]=np.concatenate([p['f'](g[i:i+300000]) for i in range(0,len(g),300000)]);d=d.reshape(sh)
        if d.min()>=0: raise SystemExit(n+' is empty')
        d=np.pad(d,1,constant_values=h);V,Fc,_,_=marching_cubes(d,0,spacing=(h,)*3);V=V+lo-h
        if np.einsum('ij,ij->i',V[Fc[:,0]],np.cross(V[Fc[:,1]],V[Fc[:,2]])).sum()<0: Fc=Fc[:,::-1]
        V,Fc=dec(V,Fc,p['tris']);V=V.astype(float);Fc=Fc.astype(int);N=vnorm(V,Fc);g=grad(p['f'],V.astype(F),max(h,.02)).astype(float)
        N=np.where((N*g).sum(1)[:,None]>.2,g*.7+N*.3,N);N/=np.linalg.norm(N,axis=1)[:,None]
    else:
        V,Fc=p['mesh'];V=V.astype(float);Fc=np.asarray(Fc).astype(int);V,iv=np.unique(np.round(V,5),axis=0,return_inverse=True);Fc=iv.ravel()[Fc];Fc=Fc[(Fc[:,0]!=Fc[:,1])&(Fc[:,1]!=Fc[:,2])&(Fc[:,0]!=Fc[:,2])]
        N=vnorm(V,Fc)
        if p['sharp']: V,Fc,N=sharp(V,Fc,p['sharp'])
    p['V'],p['F'],p['N']=V,Fc,N
tot=sum(len(p['F'])*len(p['inst']) for p in P.values());log('tris',tot,{n:len(p['F'])*len(p['inst']) for n,p in P.items()})
names=[n for n in P if P[n]['mat']=='atlas'];at=xatlas.Atlas()
for n in names: p=P[n];at.add_mesh((p['V']*p['w']*scl(p['inst'][0][0])).astype(F),p['F'].astype(np.uint32))
co=xatlas.ChartOptions();co.max_iterations=2;co.max_cost=3.;po=xatlas.PackOptions();po.resolution=SIZE;po.padding=max(2,SIZE//512);po.bilinear=True;po.bruteForce=False;at.generate(co,po)
log('atlas pages',at.atlas_count,'texels per unit',round(at.texels_per_unit))
# closeness shadows
bbs=[]
for p in P.values():
    for M,b in p['inst']: w=xf(M,p['V']);bbs.append((w.min(0),w.max(0)))
lo=np.min([a for a,_ in bbs],0)-.15;hi=np.max([a for _,a in bbs],0)+.15;G=float((hi-lo).max()/130);glo=lo.astype(F);gsh=np.ceil((hi-lo)/G).astype(int)+1;AOG=np.full(gsh,.4,F)
gg=np.stack(np.meshgrid(*[glo[i]+G*np.arange(gsh[i]) for i in range(3)],indexing='ij'),-1).astype(F);US=float((hi-lo).max()/4.)
for n,p in P.items():
    if p['f'] is None or not p['ao']: continue
    for M,b in p['inst']:
        c=np.array([[x,y,z] for x in(0,1) for y in(0,1) for z in(0,1)]);bb=np.array(p['bb']);w=xf(M,bb[0]+c*(bb[1]-bb[0]));a=np.maximum(((w.min(0)-.2-glo)/G).astype(int),0);e=np.minimum(((w.max(0)+.2-glo)/G).astype(int)+1,gsh)
        s=tuple(slice(i,j) for i,j in zip(a,e));q=gg[s];d=p['f'](xf(np.linalg.inv(M),q.reshape(-1,3)))*scl(M);AOG[s]=np.minimum(AOG[s],d.reshape(q.shape[:3]))
if CFG.get('ground',True): AOG=np.minimum(AOG,gg[...,2])
def sampAO(pw,nw):
    o=np.zeros(len(pw),F);W_=0
    for d,wt in((.07*US,1.),(.15*US,.9),(.28*US,.7)): s=map_coordinates(AOG,((pw+nw*d-glo)/G).T,order=1,mode='nearest');o+=wt*np.clip((d-s)/d,0,1);W_+=wt
    return np.clip(1-1.25*o/W_,0,1)
log('shadow grid')
img=np.zeros((SIZE,SIZE,3),F);cov=np.zeros((SIZE,SIZE),bool)
for k,n in enumerate(names):
    p=P[n];vm,idx,uv=at[k];idx=idx.astype(int);p['uvmap'],p['uvF'],p['uv']=vm,idx,uv;px=uv*SIZE;V=p['V'][vm];N=p['N'][vm];ys=[];xs=[];ps=[];ns=[]
    for t in idx:
        a=px[t];mn=np.maximum(np.floor(a.min(0)-1).astype(int),0);mx=np.minimum(np.ceil(a.max(0)+1).astype(int),SIZE);X,Y=np.meshgrid(np.arange(mn[0],mx[0]),np.arange(mn[1],mx[1]));d=(a[1,0]-a[0,0])*(a[2,1]-a[0,1])-(a[2,0]-a[0,0])*(a[1,1]-a[0,1])
        if abs(d)<1e-9: continue
        x=X+.5-a[0,0];y=Y+.5-a[0,1];u=(x*(a[2,1]-a[0,1])-y*(a[2,0]-a[0,0]))/d;v=(y*(a[1,0]-a[0,0])-x*(a[1,1]-a[0,1]))/d;e=1.0/np.sqrt(abs(d));m=(u>-e)&(v>-e)&(u+v<1+e)
        if not m.any(): continue
        u=np.clip(u[m],0,1);v=np.clip(v[m],0,1);s=np.maximum(u+v,1);u/=s;v/=s;w=np.stack([1-u-v,u,v],1);ys.append(Y[m]);xs.append(X[m]);ps.append(w@V[t]);ns.append(w@N[t])
    ys=np.concatenate(ys);xs=np.concatenate(xs);q=np.concatenate(ps).astype(F);N=np.nan_to_num(np.concatenate(ns).astype(F));N/=ln(N)[:,None]+1e-9
    _,u=np.unique(ys*SIZE+xs,return_index=True);ys,xs,q,N=ys[u],xs[u],q[u],N[u];M=p['inst'][0][0]
    if p['f'] is not None:
        f,fd=p['f'],p['fd'];z=p['h']/.02
        for _ in range(2): q=q-np.nan_to_num(grad(f,q,.004*z)*np.clip(f(q),-.02*z,.02*z)[:,None])*.9
        g=grad(fd,q,.004*z);ok=(g*N).sum(1)>-.2;N=np.nan_to_num(np.where(ok[:,None],g,N));cv=np.nan_to_num(np.clip(curv(fd,q,.012*z)*.55+curv(fd,q,.035*z)*.45,-1,1))
    else: cv=np.zeros(len(q),F)
    R=M[:3,:3]/scl(M);Nw=(N@R.T).astype(F);ao=sampAO(xf(M,q),Nw) if p['ao'] else np.ones(len(q),F)
    img[ys,xs]=np.clip(p['paint'](q,N,Nw,ao,cv),0,1);cov[ys,xs]=True
log('painted, coverage',round(cov.mean(),2))
i=distance_transform_edt(~cov,return_distances=False,return_indices=True);img=img[i[0],i[1]];g=cv2.GaussianBlur(img,(0,0),SIZE/1500);img=np.clip(img+(img-g)*.45,0,1)
img=img**np.array(CFG.get('tone',(1.22,1.42,1.42)),F);lu=(img@A(.3,.59,.11))[...,None];img=np.clip(lu+(img-lu)*1.14,0,1);cv2.imwrite(WK+B+'_atlas.png',(img[:,:,::-1]*255+.5).astype(np.uint8))
BN={b[0] for b in BONES};o={}
for n,p in P.items():
    if p['mat']=='atlas': e=dict(V=p['V'][p['uvmap']],N=p['N'][p['uvmap']],F=p['uvF'],uv=p['uv'])
    else: e=dict(V=p['V'],N=p['N'],F=p['F'],uv=np.zeros((len(p['V']),2)))
    e['mat']=p['mat'];e['inst']=[]
    if p['alpha']: e['alpha']=p['alpha'](e['V'])
    for M,b in p['inst']:
        V=e['V']@M[:3,:3].T+M[:3,3];NN=e['N']@np.linalg.inv(M[:3,:3]);NN/=np.linalg.norm(NN,axis=1)[:,None]+1e-9
        if p['skin']:
            W=segw(V,p['skin'] if not callable(p['skin']) else p['skin'](V)) if not callable(p['skin']) else p['skin'](V)
            if b=='mirror': W={(k[:-1]+'R' if k.endswith('L') else k):v for k,v in p['skin'](V*np.array([-1,1,1])).items()} if callable(p['skin']) else {(k[:-1]+'R' if k.endswith('L') else k):v for k,v in segw(V*np.array([-1,1,1]),p['skin']).items()}
        else: W={(b if b in BN or b is None or b[:-1] not in BN else b[:-1]):np.ones(len(V))}
        e['inst'].append(dict(V=V,N=NN,F=e['F'][:,::-1] if np.linalg.det(M[:3,:3])<0 else e['F'],W=W))
    o[n]=e
if 'fit' in CFG:   # weapons: made at a handy size, saved one unit tall
    k,off=CFG['fit']
    for e in o.values():
        for i in e['inst']: i['V']=i['V']*k+np.array(off)
pickle.dump(dict(parts=o,glow=GLOW,bones=BONES,cfg=CFG,tris=tot),open(WK+B+'.pkl','wb'));log('done')
