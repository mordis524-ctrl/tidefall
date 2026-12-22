# sculpt -> lower triangles -> unwrap -> paint.  usage: python3 build.py <module> [bake size] [texture size]
import sys,time,importlib,pickle,xatlas,cv2,bpy
from base import *
from skimage.measure import marching_cubes
from scipy.ndimage import distance_transform_edt
MOD=sys.argv[1];SIZE=int(sys.argv[2]) if len(sys.argv)>2 else 1024;TEX=int(sys.argv[3]) if len(sys.argv)>3 else 512
C=importlib.import_module(MOD).C;P=C.P;T0=time.time();OUT='/home/claude/work/out/'+C.name
log=lambda *a:print(f'{time.time()-T0:5.0f}s',*a,flush=True)
def vnorm(V,Fc):
    n=np.cross(V[Fc[:,1]]-V[Fc[:,0]],V[Fc[:,2]]-V[Fc[:,0]]);o=np.zeros_like(V);[np.add.at(o,Fc[:,i],n) for i in range(3)];return o/(np.linalg.norm(o,axis=1)[:,None]+1e-12)
def sharp(V,Fc,deg):
    fn=np.cross(V[Fc[:,1]]-V[Fc[:,0]],V[Fc[:,2]]-V[Fc[:,0]]);u=fn/(np.linalg.norm(fn,axis=1)[:,None]+1e-12);adj=[[] for _ in V]
    for i,f in enumerate(Fc):
        for v in f: adj[v].append(i)
    c=np.cos(np.radians(deg));key={};VV=[];NN=[];FF=np.empty_like(Fc)
    for i,f in enumerate(Fc):
        for k,v in enumerate(f):
            a=np.array(adj[v]);a=a[u[a]@u[i]>c];n=fn[a].sum(0);n=n/(np.linalg.norm(n)+1e-12);q=(v,*np.round(n,2))
            if q not in key: key[q]=len(VV);VV.append(V[v]);NN.append(n)
            FF[i,k]=key[q]
    return np.array(VV),FF,np.array(NN)
def dec(V,Fc,n):
    me=bpy.data.meshes.new('d');me.from_pydata(V.tolist(),[],Fc.tolist());ob=bpy.data.objects.new('d',me);bpy.context.scene.collection.objects.link(ob)
    m=ob.modifiers.new('d','DECIMATE');m.ratio=min(1,n/len(Fc));m.use_collapse_triangulate=True;e=ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    v=np.empty(len(e.vertices)*3);e.vertices.foreach_get('co',v);f=np.empty(len(e.polygons)*3,np.int32);e.polygons.foreach_get('vertices',f);bpy.data.objects.remove(ob);return v.reshape(-1,3),f.reshape(-1,3)
scl=lambda M:abs(np.linalg.det(M[:3,:3]))**(1/3)
for n,p in P.items():
    if p['mesh'] is None:
        lo,hi=map(np.array,p['bb']);h=p['h'];sh=np.ceil((hi-lo)/h).astype(int)+1
        g=np.stack(np.meshgrid(*[lo[i]+h*np.arange(sh[i]) for i in range(3)],indexing='ij'),-1).reshape(-1,3).astype(F)
        d=np.concatenate([p['f'](g[i:i+400000]) for i in range(0,len(g),400000)]).reshape(sh)
        e_=min(d[0].min(),d[-1].min(),d[:,0].min(),d[:,-1].min(),d[:,:,0].min(),d[:,:,-1].min())
        if e_<0: log('WARNING',n,'cut by its box')
        d=np.pad(d,1,constant_values=1.);V,Fc,_,_=marching_cubes(d,0,spacing=(h,)*3);V=V+lo-h
        if np.einsum('i,i',np.cross(V[Fc[:,1]],V[Fc[:,2]]).ravel(),V[Fc[:,0]].ravel())<0: Fc=Fc[:,::-1]
        V,Fc=dec(V,Fc,p['tris']);V=V.astype(float);Fc=Fc.astype(int);N=vnorm(V,Fc);g=grad(p['f'],V.astype(F),max(h,.02)).astype(float)
        if (N*g).sum()<0: Fc=Fc[:,::-1];N=-N
        N=np.where((N*g).sum(1)[:,None]>.2,g*.7+N*.3,N);N/=np.linalg.norm(N,axis=1)[:,None]
        if p['sharp']: V,Fc,N=sharp(V,Fc,p['sharp'])
    else:
        V,Fc=p['mesh'];V=V.astype(float);Fc=Fc.astype(int);V,iv=np.unique(np.round(V,5),axis=0,return_inverse=True);Fc=iv.ravel()[Fc];Fc=Fc[(Fc[:,0]!=Fc[:,1])&(Fc[:,1]!=Fc[:,2])&(Fc[:,0]!=Fc[:,2])];N=vnorm(V,Fc)
        if p['sharp']: V,Fc,N=sharp(V,Fc,p['sharp'])
    p['V'],p['F'],p['N']=V,Fc,N
tot=sum(len(p['F'])*len(p['inst']) for p in P.values());log('TRIS',tot,{n:len(p['F'])*len(p['inst']) for n,p in P.items()})
at=xatlas.Atlas();names=[n for n in P if P[n]['mat']=='atlas']
for n in names: p=P[n];at.add_mesh((p['V']*p['w']*scl(p['inst'][0][0])).astype(F),p['F'].astype(np.uint32),p['N'].astype(F))
co=xatlas.ChartOptions();co.max_iterations=2;co.max_cost=3.;po=xatlas.PackOptions();po.resolution=SIZE;po.padding=max(3,int(3*SIZE/TEX));po.bilinear=True;at.generate(co,po)
log('atlas',at.width,at.height,'pages',at.atlas_count,'tpu',round(at.texels_per_unit,1))
def wbb(p,M): c=np.array([[x,y,z] for x in(0,1) for y in(0,1) for z in(0,1)]);bb=np.array(p['bb'] if p['bb'] is not None else (p['V'].min(0)-.03,p['V'].max(0)+.03));return xf(M,bb[0]+c*(bb[1]-bb[0]))
al=np.vstack([wbb(p,M) for p in P.values() for M,b in p['inst']]);glo=al.min(0)-.15;G=float((al.max(0)-al.min(0)+.3).max()/110);gsh=np.ceil((al.max(0)+.15-glo)/G).astype(int)+1;AOG=np.full(gsh,.4,F)
gg=np.stack(np.meshgrid(*[glo[i]+G*np.arange(gsh[i]) for i in range(3)],indexing='ij'),-1).astype(F)
for n,p in P.items():
    if not p['ao']: continue
    for M,b in p['inst']:
        w=wbb(p,M);a=np.maximum(((w.min(0)-.2-glo)/G).astype(int),0);e=np.minimum(((w.max(0)+.2-glo)/G).astype(int)+1,gsh);s=tuple(slice(i,j) for i,j in zip(a,e));q=gg[s].reshape(-1,3)
        if p['f'] is not None: d=p['f'](xf(np.linalg.inv(M),q))*scl(M)
        else:   # hand-built mesh: signed distance from the nearest surface sample
            Vw=xf(M,p['V']);tri=Vw[p['F']];r=np.random.default_rng(0);k=np.repeat(np.arange(len(tri)),10);u=r.random((len(k),2));u=np.where(u.sum(1)[:,None]>1,1-u,u);pt=(tri[k,0]+(tri[k,1]-tri[k,0])*u[:,:1]+(tri[k,2]-tri[k,0])*u[:,1:]).astype(F)
            nn=np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]);nn/=np.linalg.norm(nn,axis=1)[:,None]+1e-12;nn=nn*(np.sign(np.linalg.det(M[:3,:3])));dd,i=cKDTree(pt).query(q,workers=-1);sg=((q-pt[i])*nn[k[i]]).sum(1);d=np.where(sg<0,-np.minimum(dd,.05),dd)
        AOG[s]=np.minimum(AOG[s],d.reshape(gg[s].shape[:3]))
if C.ground: AOG=np.minimum(AOG,gg[...,2]-getattr(C,'gz',0.))
def sampAO(pw_,nw):
    o=np.zeros(len(pw_),F);W_=0
    for d,wt in((.07,1.),(.14,.9),(.25,.7)):
        s=map_coordinates(AOG,((pw_+nw*d-glo)/G).T,order=1,mode='nearest');o+=wt*np.clip((d-s)/d,0,1);W_+=wt
    return np.clip(1-1.15*o/W_,0,1)
log('ao')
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
    if p['f'] is not None and not p.get('facet'):
        f,fd=p['f'],p['fd']
        for _ in range(2): q=q-np.nan_to_num(grad(f,q,.004)*np.clip(f(q),-.02,.02)[:,None])*.9
        g=grad(fd,q,.004);ok=(g*N).sum(1)>-.2;N=np.nan_to_num(np.where(ok[:,None],g,N));cv=np.nan_to_num(np.clip(curv(fd,q,.012)*.55+curv(fd,q,.035)*.45,-1,1))
    else: cv=np.zeros(len(q),F)
    Nw=(N@(M[:3,:3]/scl(M)).T).astype(F);ao=sampAO(xf(M,q),Nw) if p['ao'] else np.ones(len(q),F);c=p['paint'](q,N,Nw,ao,cv);img[ys,xs]=np.clip(c,0,1);cov[ys,xs]=True
i=distance_transform_edt(~cov,return_distances=False,return_indices=True);img=img[i[0],i[1]]
img=cv2.resize(img,(TEX,TEX),interpolation=cv2.INTER_AREA);g=cv2.GaussianBlur(img,(0,0),.7);img=np.clip(img+(img-g)*.5,0,1)
img=img**np.array(C.tone,F);lu=(img@A(.3,.59,.11))[...,None];img=np.clip(lu+(img-lu)*C.sat,0,1);cv2.imwrite(OUT+'_atlas.png',(img[...,::-1]*255+.5).astype(np.uint8));log('painted, coverage',round(float(cov.mean()),2))
o=[]
for n,p in P.items():
    A_=p['mat']=='atlas';V0=p['V'][p['uvmap']] if A_ else p['V'];N0=p['N'][p['uvmap']] if A_ else p['N'];Fc=p['uvF'] if A_ else p['F'];uv=p['uv'] if A_ else np.zeros((len(V0),2))
    for M,b in p['inst']:
        V=V0@M[:3,:3].T+M[:3,3];NN=N0@np.linalg.inv(M[:3,:3]);NN/=np.linalg.norm(NN,axis=1)[:,None]+1e-9
        W={b:np.ones(len(V))} if isinstance(b,str) else b(V)
        s=sum(W.values());W={k:v/s for k,v in W.items()};o.append(dict(name=n,V=V,N=NN,F=Fc[:,::-1] if np.linalg.det(M[:3,:3])<0 else Fc,uv=uv,mat=p['mat'],W=W))
pickle.dump(o,open(OUT+'.pkl','wb'));log('done')
