"""The four big crystals become real glass: treasures off the outside, the crystals cut free along their creases, the body closed below them.
-> glass_hi.npz: P2 (points with the treasures smoothed away), flat (where), cut (which crystal a point belongs to, 0 = body), planes of the treasures"""
from seg import *
from scipy.sparse.linalg import spsolve
from scipy.sparse.csgraph import maximum_flow,dijkstra
m=np.load('m0.npz');cr,gold=m['cr'],m['gold']
def grow(a,n):
    a=a.astype(float)
    for _ in range(n): a=((A@a)+a>0).astype(float)
    return a>0
# 1. treasures away: the skin is stretched flat over the place
P2=P.copy();flat=np.zeros(nw,bool);info=[];ps=sorted(parts(gold,1000),key=lambda q:-P[q][:,2].mean())   # sword, wheel, then crowns
L_=sp.diags(np.asarray(A.sum(1)).ravel())-A
for q in ps:
    a=np.zeros(nw,bool);a[q]=True;g1=grow(a,5 if len(info)<2 else 7);ring=grow(g1,2)&~g1;c=P[q].mean(0);r=P[ring];cc=r.mean(0);u,s,v=np.linalg.svd(r-cc);n=v[2]*np.sign(v[2]@(c-cc));info.append((q,g1,cc,n));flat|=g1
from matplotlib.path import Path
from scipy.spatial import ConvexHull
def frame(n): u=np.array([0,1,0])-n*n[1];u/=np.linalg.norm(u);return np.stack([np.cross(u,n),u,n],1)
for k,(q,g1,cc,n) in enumerate(info):       # also what the treasure hid: everything inside its outline on that side of the crystal
    if k==0: flat|=grow(g1,4);continue
    F=frame(n);h2=(P[q]-cc)@F[:,:2];c2=h2.mean(0);hl=h2[ConvexHull(h2).vertices];hl=c2+(hl-c2)*(1.10 if k==1 else 1.16);a=(P-cc)@F;ins=(np.abs(a[:,2])<.07)&Path(hl).contains_points(a[:,:2])&(np.linalg.norm(P-P[q].mean(0),axis=1)<.13);ins&=(a[:,2]>-.030 if k>1 else a[:,2]>-.02)
    w=ins|g1;pc=parts(w,20);keep=np.zeros(nw,bool)
    for z_ in pc:
        if g1[z_].any(): keep[z_]=True
    flat|=keep;print('treasure',k,int(g1.sum()),'->',int(keep.sum()))
fi=np.where(flat)[0];bi=np.where(~flat)[0];LL=L_[fi][:,fi].tocsc();rhs=-L_[fi][:,bi]@P[bi]
for k in range(3): P2[fi,k]=spsolve(LL,rhs[:,k])
def normals(V):
    a=V[T];f=np.cross(a[:,1]-a[:,0],a[:,2]-a[:,0]);N=np.zeros_like(V);[np.add.at(N,T[:,k],f) for k in range(3)];return N/(np.linalg.norm(N,axis=1,keepdims=True)+1e-20)
N=normals(P2)
for _ in range(2): N=.5*N+.5*(R@N)
N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-12
# 2. cheapest cut around each crystal, creases are cheap
cut=np.zeros(nw,int);K=sp.coo_matrix(sp.triu(A));ei,ej=K.row,K.col;dp=P2[ej]-P2[ei];ln=np.linalg.norm(dp,axis=1)+1e-9;conc=-((N[ej]-N[ei])*dp).sum(1)/ln      # >0 in a crease
W=sp.coo_matrix((ln,(ei,ej)),shape=(nw,nw)).tocsr()
yb=np.interp(P[:,2],[-.95,-.60,-.35,-.20,0,.5,.65],[-.215,-.13,-.07,-.03,.035,.05,.04])
for c_,(n,tip,base,h,far) in enumerate((('sword',(-.017,.302,.22),(-.01,.045,.43),.108,.30),('wheel',(.059,.296,-.084),(.05,.03,.12),.19,.20),('crownL',(.12,.189,-.266),(.11,0,-.08),.15,.17),('crownR',(-.121,.17,-.23),(-.11,0,-.06),.14,.15)),1):
    t=np.argmin(np.linalg.norm(P-tip,axis=1));a=np.array(tip)-base;a/=np.linalg.norm(a);u=(P2-P2[t])@a;k=np.where(u>-h)[0];_,l=g.connected_components(A[k][:,k],directed=False);src=np.zeros(nw,bool);src[k[l==l[np.searchsorted(k,t)]]]=True
    D=dijkstra(W,False,np.where(src)[0][::7],min_only=True,limit=far);near=np.isfinite(D)&(P2[:,1]>yb-.035);near=near|src;sink=near&((D>far*.9)|(P2[:,1]<yb-.02))
    ix=np.where(near)[0];inv=np.full(nw,-1);inv[ix]=np.arange(len(ix));e=near[ei]&near[ej];cap=(1+400*np.exp(-np.clip(conc[e],-.1,.6)*16)*ln[e]/.0025).astype(np.int32)
    I,J_=inv[ei[e]],inv[ej[e]];S_,E_=len(ix),len(ix)+1;big=10**7;s0=inv[np.where(src)[0]];k0=inv[np.where(sink&~src)[0]]
    i=np.r_[I,J_,np.full(len(s0),S_),k0];j=np.r_[J_,I,s0,np.full(len(k0),E_)];v=np.r_[cap,cap,np.full(len(s0)+len(k0),big)].astype(np.int32);G=sp.csr_matrix((v,(i,j)),shape=(len(ix)+2,)*2);f=maximum_flow(G,S_,E_);res=(G-f.flow);res.data=(res.data>0).astype(float);res.eliminate_zeros()
    o=g.breadth_first_order(res,S_,return_predecessors=False);o=o[o<len(ix)];cut[ix[o]]=c_;q=ix[o];print(n,'cost',f.flow_value,'points',len(q),P2[q].min(0).round(3),P2[q].max(0).round(3),'near',len(ix))
np.savez('glass_hi.npz',P2=P2,flat=flat,cut=cut,cc=np.array([i[2] for i in info]),nn=np.array([i[3] for i in info]),**{f'g{k}':i[0] for k,i in enumerate(info)},**{f'r{k}':np.where(i[1])[0] for k,i in enumerate(info)})
# look
import trimesh
pal=np.array([[120,100,130],[255,140,40],[40,200,90],[250,220,60],[80,160,255]],'u1');col=pal[cut].copy();col[flat&(cut>0)]=(col[flat&(cut>0)]*.75).astype('u1')
mm=trimesh.Trimesh(P2,T,process=False,vertex_colors=np.c_[col,np.full(nw,255)]);mm.export('cut.glb')
