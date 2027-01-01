"""sword and wheel for his right side: the left ones mirrored and laid on the right crystals -> hi2.npz (the whole full model with them)"""
from seg import *
import trimesh
from trimesh.ray.ray_pyembree import RayMeshIntersector as RI
m=np.load('m0.npz');gold=m['gold'];x,y,z=P.T;mesh=trimesh.Trimesh(P,T,process=False);ray=RI(mesh)
def grown(q,n):
    a=np.zeros(nw);a[q]=1
    for _ in range(n): a=((A@a)+a>0).astype(float)
    return a>0
def plane(p):
    c=p.mean(0);u,s,v=np.linalg.svd(p-c);return c,v[2],s[2]/np.sqrt(len(p))
def frame(n):   # up stays up
    n=n/np.linalg.norm(n);u=np.array([0,1,0])-n*n[1];u/=np.linalg.norm(u);return np.stack([np.cross(u,n),u,n],1)
ps=parts(gold,1000);sword=[q for q in ps if P[q][:,2].mean()>.25][0];wheel=[q for q in ps if .05<P[q][:,2].mean()<.2][0]
out=[]
for nm,q,at,k in(('sword',sword,None,1.),('wheel',wheel,(.205,.012),.76)):
    g1=grown(q,2);ring=grown(q,7)&~grown(q,4);c,n,e=plane(P[ring]);n=n*np.sign(n[0]);c=P[q].mean(0)-n*((P[q].mean(0)-c)@n);print(nm,'left plane',c.round(3),n.round(2),'flat',round(e,4),'height',np.percentile((P[q]-c)@n,[2,50,98]).round(4))
    cm=c*[-1,1,1];nm_=n*[-1,1,1]
    if at is None: at=(c[1],c[2])
    r=np.ptp(P[q][:,1:],axis=0)/2*k*.9
    a,b=np.meshgrid(np.linspace(-1,1,13),np.linspace(-1,1,13));o=np.stack([np.full(a.size,-1.),at[0]+a.ravel()*r[0],at[1]+b.ravel()*r[1]],1)
    ok=(a.ravel()**2+b.ravel()**2<1.05) if nm=='wheel' else np.ones(a.size,bool);loc,i,f_=ray.intersects_location(o[ok],np.tile([1.,0,0],(ok.sum(),1)),multiple_hits=False)
    med=np.median(loc[:,0]);s=np.abs(loc[:,0]-med)<.03
    for _ in range(6):
        cc,nn,ee=plane(loc[s]);D=(loc-cc)@nn;s=np.abs(D)<max(.004,1.5*np.std(D[s]))
    nn=nn*np.sign(-nn[0]);print('   right hits',len(loc),'on plane',s.sum(),'flat',round(ee,4),nn.round(2),'x',loc[:,0].min().round(3),med.round(3),loc[:,0].max().round(3),'over',np.percentile((loc-cc)@nn,[5,50,95]).round(4))
    ce=np.array([0,at[0],at[1]]);ce[0]=cc[0]-((ce-cc)[1]*nn[1]+(ce-cc)[2]*nn[2])/nn[0]
    Rm=frame(nn)@frame(nm_).T
    face=(g1[T]).all(1);face=np.where(grown(q,1)[T].all(1))[0]
    out.append((nm,c,cm,Rm,k,ce,nn,face))
# in the model's own vertices (with paint places)
tv=d['t'];wt=w[tv];VV=[d['v'].astype(float)];NN=[d['n'].astype(float)];UU=[d['uv'].astype(float)];TT=[tv];n0=len(d['v']);tags=[np.zeros(n0,int)]
key={tuple(sorted(t)) for o in out for t in T[o[7]]}
for idx,(nm,c,cm,Rm,k,ce,nn,face) in enumerate(out):
    ks={tuple(sorted(t)) for t in T[face]};sel=np.array([tuple(sorted(t)) in ks for t in wt[(np.isin(wt,np.unique(T[face]))).all(1)]]);fi=np.where(np.isin(wt,np.unique(T[face])).all(1))[0][sel]
    u,inv=np.unique(tv[fi],return_inverse=True);p=d['v'][u].astype(float)*[-1,1,1];h=(p-cm)@(c*0+ (np.array([-1,1,1])*1))if False else 0
    q=(p-cm)@Rm.T*k+ce+nn*.0005;N=(d['n'][u]*[-1,1,1])@Rm.T
    t=inv.reshape(-1,3)[:,::-1]+n0;n0+=len(u);VV.append(q);NN.append(N);UU.append(d['uv'][u].astype(float));TT.append(t);tags.append(np.full(len(u),idx+1));print(nm,'faces',len(t),q.min(0).round(3),q.max(0).round(3))
v=np.vstack(VV);_,f2,w2=np.unique(np.c_[np.round(v,6),np.concatenate(tags)],axis=0,return_index=True,return_inverse=True)
np.savez('hi2.npz',v=v,n=np.vstack(NN),uv=np.vstack(UU),t=np.vstack(TT),w=w2.ravel(),f=f2,tag=np.concatenate(tags))
