"""cut the four pressed-together fingers of both hands apart: thin solid blades along the necks between them, boolean on the closed mesh"""
import numpy as np, bpy, bmesh
d=np.load('hi.npz'); u=d['u']; T=d['weld'][d['t']]
T=T[(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,0]!=T[:,2])]
# joints [knuckle, middle, end, tip], left hand (+x); the right one is its mirror
J=dict(Index=[(.2385,.487,.054),(.2415,.465,.0575),(.2402,.447,.059),(.2375,.427,.0615)],
 Middle=[(.240,.488,.039),(.2438,.464,.042),(.2405,.446,.0443),(.2312,.4245,.047)],
 Ring=[(.2385,.488,.026),(.2412,.463,.0275),(.2350,.447,.030),(.2255,.428,.032)],
 Pinky=[(.234,.485,.0135),(.2358,.462,.0145),(.229,.449,.0165),(.2215,.437,.018)])
N=['Index','Middle','Ring','Pinky']; WEB=.4725
def at_y(pts,y):
    p=np.array(pts); ys=p[:,1][::-1]; return np.array([np.interp(y,ys,p[:,0][::-1]),y,np.interp(y,ys,p[:,2][::-1])])
def segd(P,pts):
    best=np.full(len(P),9.)
    for a,b in zip(pts[:-1],pts[1:]):
        a=np.array(a); b=np.array(b); ab=b-a; t=np.clip(((P-a)@ab)/(ab@ab),0,1); best=np.minimum(best,np.linalg.norm(P-a-t[:,None]*ab,axis=1))
    return best
cy=u[T].mean(1)
def section(yc,s):
    t=T[(cy[:,0]*s>.18)&(np.abs(cy[:,1]-yc)<.006)]; P=u[t]; dd=P[...,1]-yc; sel=(dd.min(1)<0)&(dd.max(1)>0); out=[]
    for tri,e in zip(P[sel],dd[sel]):
        pts=[tri[a]+(tri[b]-tri[a])*e[a]/(e[a]-e[b]) for a,b in ((0,1),(1,2),(2,0)) if e[a]*e[b]<0]
        if len(pts)==2: out.append(pts)
    return np.array(out)
blades=[]
for s in (1,-1):
    joints={n:[(s*x,y,z) for x,y,z in J[n]] for n in N}
    for k in range(3):
        A,B=joints[N[k]],joints[N[k+1]]; levels=[]
        for y in np.arange(WEB,.4275,-.0015):
            S=section(y,s)
            if not len(S): continue
            mids=S.mean(1); ends=[]
            da=np.stack([segd(S[:,i],joints[n]) for i in (0,1) for n in N],1).reshape(len(S),2,4); lab=da.argmin(2)
            cross=((lab[:,0]==k)&(lab[:,1]==k+1))|((lab[:,0]==k+1)&(lab[:,1]==k))
            if cross.sum()>=2:
                P=mids[cross]
                front=P[np.argmax(P[:,0]*s)]; back=P[np.argmin(P[:,0]*s)]
                if np.linalg.norm(front-back)<.016: levels.append((y,front,back))
        if not levels: print('no joint',s,k); continue
        print(s,N[k],N[k+1],'joined from',round(levels[0][0],4),'to',round(levels[-1][0],4),'levels',len(levels))
        # smooth the two lines, and run a little past the last level so the blade leaves the skin
        ys=np.array([l[0] for l in levels]); F=np.array([l[1] for l in levels]); Bk=np.array([l[2] for l in levels])
        for arr in (F,Bk):
            for c in (0,2):
                a=arr[:,c].copy()
                for i in range(len(a)): arr[i,c]=np.median(a[max(0,i-2):i+3])
        blades.append((s,k,ys,F,Bk,A,B))
TH=.00085
def blade_mesh(ys,F,Bk,A,B,s):
    rows=[]
    ys2=np.r_[ys[0]+.0006,ys,ys[-1]-.0028]; F2=np.vstack([F[0],F,F[-1]]); B2=np.vstack([Bk[0],Bk,Bk[-1]])
    for y,f,b in zip(ys2,F2,B2):
        f=f.copy(); b=b.copy(); f[1]=b[1]=y
        across=f-b; across/=np.linalg.norm(across)
        n=at_y(B,y)-at_y(A,y); n[1]=0; n-=across*(n@across); n/=np.linalg.norm(n)
        f=f+across*.0012; b=b-across*.0012
        rows.append([f+n*TH/2,f-n*TH/2,b-n*TH/2,b+n*TH/2])
    V=np.array(rows).reshape(-1,3); Fs=[]
    m=len(rows)
    for i in range(m-1):
        for j in range(4): a=i*4+j; b_=i*4+(j+1)%4; Fs.append([a,b_,b_+4,a+4])
    Fs.append([3,2,1,0]); Fs.append([(m-1)*4+j for j in range(4)])
    return V,Fs
bpy.ops.wm.read_factory_settings(use_empty=True)
def obj(name,V,Fs):
    me=bpy.data.meshes.new(name); me.from_pydata([tuple(map(float,p)) for p in V],[],Fs); me.update()
    bm=bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm,faces=bm.faces)
    if bm.calc_volume(signed=True)<0: bmesh.ops.reverse_faces(bm,faces=bm.faces)
    bm.to_mesh(me); bm.free(); o=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(o); return o
body=obj('body',u,[list(map(int,f)) for f in T])
for i,(s,k,ys,F,Bk,A,B) in enumerate(blades):
    V,Fs=blade_mesh(ys,F,Bk,A,B,s); c=obj(f'blade{i}',V,Fs)
    m=body.modifiers.new(f'b{i}','BOOLEAN'); m.operation='DIFFERENCE'; m.solver='MANIFOLD'; m.object=c; c.hide_set(True)
dg=bpy.context.evaluated_depsgraph_get(); ev=body.evaluated_get(dg).to_mesh(); ev.calc_loop_triangles()
V=np.empty(len(ev.vertices)*3); ev.vertices.foreach_get('co',V); V=V.reshape(-1,3)
F=np.empty(len(ev.loop_triangles)*3,np.int32); ev.loop_triangles.foreach_get('vertices',F); F=F.reshape(-1,3)
import scipy.sparse as sp
from scipy.sparse.csgraph import connected_components
A_=sp.coo_matrix((np.ones(len(F)*3),(np.r_[F[:,0],F[:,1],F[:,2]],np.r_[F[:,1],F[:,2],F[:,0]])),(len(V),len(V))); n,lab=connected_components(A_,directed=False); sz=np.bincount(lab[F[:,0]],minlength=n); print('after: parts',n,sorted(sz)[::-1][:6])
big=np.argmax(sz); F=F[lab[F[:,0]]==big]; ids=np.unique(F); mp=np.full(len(V),-1); mp[ids]=np.arange(len(ids)); V=V[ids]; F=mp[F]
E=np.sort(np.vstack([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),1); _,c=np.unique(E[:,0]*10**7+E[:,1],return_counts=True); print('open',(c==1).sum(),'multi',(c>2).sum())
np.savez('cut.npz',v=V,t=F)
import json; json.dump(J,open('fingers.json','w'))
