import time,sys,os,importlib,xatlas,fast_simplification as fs
from skimage.measure import marching_cubes
_m=importlib.import_module(os.environ.get('MOD','parts'));globals().update({k:v for k,v in vars(_m).items() if not k.startswith('__')});OUT=os.environ.get('OUT','crab')
SIZE=int(sys.argv[1]) if len(sys.argv)>1 else 1024
T0=time.time();log=lambda *a:print(f'{time.time()-T0:5.0f}s',*a,flush=True)
def vnorm(V,Fc):
    n=np.cross(V[Fc[:,1]]-V[Fc[:,0]],V[Fc[:,2]]-V[Fc[:,0]]);o=np.zeros_like(V);[np.add.at(o,Fc[:,i],n) for i in range(3)];return o/(np.linalg.norm(o,axis=1)[:,None]+1e-12)
def sharp(V,Fc,deg):   # split hard edges so facets stay crisp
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
def dec(V,Fc,n):
    import bpy
    me=bpy.data.meshes.new('d');me.from_pydata(V.tolist(),[],Fc.tolist());ob=bpy.data.objects.new('d',me);bpy.context.scene.collection.objects.link(ob)
    m=ob.modifiers.new('d','DECIMATE');m.ratio=min(1,n/len(Fc));m.use_collapse_triangulate=True;e=ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    v=np.empty(len(e.vertices)*3);e.vertices.foreach_get('co',v);f=np.empty(len(e.polygons)*3,np.int32);e.polygons.foreach_get('vertices',f);bpy.data.objects.remove(ob);return v.reshape(-1,3),f.reshape(-1,3)
for n,p in P.items():
    if p['mesh'] is None:
        lo,hi=map(np.array,p['bb']);h=p['h'];sh=np.ceil((hi-lo)/h).astype(int)+1
        g=np.stack(np.meshgrid(*[lo[i]+h*np.arange(sh[i]) for i in range(3)],indexing='ij'),-1).reshape(-1,3).astype(F)
        d=np.concatenate([p['f'](g[i:i+400000]) for i in range(0,len(g),400000)]).reshape(sh)
        V,Fc,_,_=marching_cubes(d,0,spacing=(h,)*3);V=V+lo;Fc=Fc[:,::-1] if np.einsum('i,i',np.cross(V[Fc[:,1]]-V[Fc[:,0]],V[Fc[:,2]]-V[Fc[:,0]]).ravel(),(V[Fc].mean(1)-V.mean(0)).ravel())<0 else Fc
        V,Fc=dec(V,Fc,p['tris']);V=V.astype(float);Fc=Fc.astype(int)
        fn=p.get('fn')
        N=vnorm(V,Fc);g=grad(p['f'],V.astype(F),max(h,.02)).astype(float);
        N=np.where((N*g).sum(1)[:,None]>.2,g*.7+N*.3,N);N/=np.linalg.norm(N,axis=1)[:,None]
    else:
        V,Fc=p['mesh'];V=V.astype(float);Fc=Fc.astype(int);V,iv=np.unique(np.round(V,5),axis=0,return_inverse=True);Fc=iv.ravel()[Fc];Fc=Fc[(Fc[:,0]!=Fc[:,1])&(Fc[:,1]!=Fc[:,2])&(Fc[:,0]!=Fc[:,2])];N=vnorm(V,Fc)
        if p.get('sharp'): V,Fc,N=sharp(V,Fc,p['sharp'])
    p['V'],p['F'],p['N']=V,Fc,N
tot=sum(len(p['F'])*len(p['inst']) for p in P.values());log('tris',tot,{n:len(p['F']) for n,p in P.items()})
def scale_of(M): return abs(np.linalg.det(M[:3,:3]))**(1/3) if not callable(M) else 1
at=xatlas.Atlas();names=[n for n in P if P[n]['mat']=='atlas']
for n in names: p=P[n];V=p['V'];V=V*(A(1,.17,.17) if n=='weed' else 1);at.add_mesh((V*p['w']*(scale_of(p['inst'][0][0]) if n not in('barn',) else 1/2.2)).astype(F),p['F'].astype(np.uint32))
co=xatlas.ChartOptions();co.max_iterations=2;co.max_cost=3.;po=xatlas.PackOptions();po.resolution=SIZE;po.padding=max(2,SIZE//512);po.bilinear=True;po.bruteForce=False
lo_,hi_=20.,2000.
# find the biggest density that still fits one page
at.generate(co,po);tpu=at.texels_per_unit
log('atlas',at.width,at.height,at.atlas_count,'use',at.utilization[0] if hasattr(at.utilization,'__len__') else at.utilization,'tpu',tpu)
W=max(at.width,at.height)
# world ao grid
G,glo,gsh=globals().get('AOBOX',(.035,A(-2.1,-2.9,-.1),np.array([122,122,122])));AOG=np.full(gsh,.4,F)
gg=np.stack(np.meshgrid(*[glo[i]+G*np.arange(gsh[i]) for i in range(3)],indexing='ij'),-1).astype(F)
for n,p in P.items():
    if p['f'] is None or not p['ao']: continue
    for M,b in p['inst']:
        c=np.array([[x,y,z] for x in(0,1) for y in(0,1) for z in(0,1)]);bb=np.array(p['bb']);w=xf(M,bb[0]+c*(bb[1]-bb[0]));a=np.maximum(((w.min(0)-.2-glo)/G).astype(int),0);e=np.minimum(((w.max(0)+.2-glo)/G).astype(int)+1,gsh)
        s=tuple(slice(i,j) for i,j in zip(a,e));q=gg[s];d=p['f'](xf(np.linalg.inv(M),q.reshape(-1,3)))*scale_of(M);AOG[s]=np.minimum(AOG[s],d.reshape(q.shape[:3]))
AOG=np.minimum(AOG,gg[...,2]) if globals().get('GROUND',True) else AOG      # the ground
def sampAO(pw,nw):
    o=np.zeros(len(pw),F);W_=0
    for d,wt in((.07,1.),(.15,.9),(.28,.7)):
        s=map_coordinates(AOG,((pw+nw*d-glo)/G).T,order=1,mode='nearest');o+=wt*np.clip((d-s)/d,0,1);W_+=wt
    return np.clip(1-1.25*o/W_,0,1)
log('ao grid')
img=np.zeros((SIZE,SIZE,3),F);cov=np.zeros((SIZE,SIZE),bool);out={}
for k,n in enumerate(names):
    p=P[n];vm,idx,uv=at[k];idx=idx.astype(int);p['uvmap'],p['uvF'],p['uv']=vm,idx,uv
    px=uv*np.array([SIZE,SIZE]);V=p['V'][vm];N=p['N'][vm];ys=[];xs=[];ps=[];ns=[]
    for t in idx:
        a=px[t];mn=np.maximum(np.floor(a.min(0)-1).astype(int),0);mx=np.minimum(np.ceil(a.max(0)+1).astype(int),SIZE)
        X,Y=np.meshgrid(np.arange(mn[0],mx[0]),np.arange(mn[1],mx[1]));d=(a[1,0]-a[0,0])*(a[2,1]-a[0,1])-(a[2,0]-a[0,0])*(a[1,1]-a[0,1])
        if abs(d)<1e-9: continue
        x=X+.5-a[0,0];y=Y+.5-a[0,1];u=(x*(a[2,1]-a[0,1])-y*(a[2,0]-a[0,0]))/d;v=(y*(a[1,0]-a[0,0])-x*(a[1,1]-a[0,1]))/d
        e=1.0/np.sqrt(abs(d));m=(u>-e)&(v>-e)&(u+v<1+e)
        if not m.any(): continue
        u=np.clip(u[m],0,1);v=np.clip(v[m],0,1);s=np.maximum(u+v,1);u/=s;v/=s;w=np.stack([1-u-v,u,v],1);ys.append(Y[m]);xs.append(X[m]);ps.append(w@V[t]);ns.append(w@N[t])
    ys=np.concatenate(ys);xs=np.concatenate(xs);q=np.concatenate(ps).astype(F);N=np.nan_to_num(np.concatenate(ns).astype(F));N/=ln(N)[:,None]+1e-9
    key=ys*SIZE+xs;_,u=np.unique(key,return_index=True);ys,xs,q,N=ys[u],xs[u],q[u],N[u]
    M=p['inst'][0][0];rigid=not callable(M);M=M if rigid else np.eye(4)
    if p['f'] is not None:
        f,fd=p['f'],p['fd']
        for _ in range(2): q=q-np.nan_to_num(grad(f,q,.004)*np.clip(f(q),-.02,.02)[:,None])*.9
        g=grad(fd,q,.004);ok=(g*N).sum(1)>-.2;N=np.where(ok[:,None],g,N)
        N=np.nan_to_num(N);cv=np.nan_to_num(np.clip(curv(fd,q,.012)*.55+curv(fd,q,.035)*.45,-1,1))
    else: cv=np.zeros(len(q),F)
    R=M[:3,:3]/scale_of(M);Nw=(N@R.T).astype(F)
    ao=sampAO(xf(M,q),Nw) if rigid and p['ao'] and n!='barn' else np.ones(len(q),F)
    c=p['paint'](q,N,Nw,ao,cv);img[ys,xs]=np.clip(c,0,1);cov[ys,xs]=True;log(n,len(q))
from scipy.ndimage import distance_transform_edt
i=distance_transform_edt(~cov,return_distances=False,return_indices=True);img=img[i[0],i[1]]
import cv2
g=cv2.GaussianBlur(img,(0,0),SIZE/1500);img=np.clip(img+(img-g)*.45,0,1)
img=img**np.array(globals().get('TONE',(1.22,1.42,1.42)),F);lu=(img@A(.3,.59,.11))[...,None];img=np.clip(lu+(img-lu)*1.14,0,1)   # deeper, richer color: the game's light and self-glow brighten it again
cv2.imwrite('atlas.png' if OUT=='crab' else OUT+'_atlas.png',(img[::1,:,::-1]*255+.5).astype(np.uint8));log('coverage',cov.mean())
import pickle
o={}
for n,p in P.items():
    if p['mat']=='atlas': e=dict(V=p['V'][p['uvmap']],N=p['N'][p['uvmap']],F=p['uvF'],uv=p['uv'])
    else: e=dict(V=p['V'],N=p['N'],F=p['F'],uv=np.zeros((len(p['V']),2)))
    e['mat']=p['mat'];
    if n=='rays':
        from scipy.spatial import cKDTree as KT
        e['alpha']=RAYC[KT(P['rays']['mesh'][0]).query(e['V'])[1]]
    e['inst']=[]
    for M,b in p['inst']:
        if callable(M): V=M(e['V']);NN=None
        else:
            V=e['V']@M[:3,:3].T+M[:3,3];NN=e['N']@np.linalg.inv(M[:3,:3]);NN/=np.linalg.norm(NN,axis=1)[:,None]+1e-9
        flip=(not callable(M)) and np.linalg.det(M[:3,:3])<0
        if callable(M):
            # smooth normals on the welded mesh
            Vw=M(p['V']);NN=vnorm(Vw,p['F'])[p['uvmap']]
            if b[0]=='ant' and b[1]=='R': flip=True;NN=-NN
        o_=e['F'][:,::-1] if flip else e['F'];e['inst'].append(dict(V=V,N=NN,F=o_,bone=b,t=e['V'][:,0]))
    o[n]=e
pickle.dump(o,open(OUT+'.pkl','wb'));log('done')
