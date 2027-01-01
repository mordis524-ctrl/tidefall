"""which point belongs to the upper, which to the lower jaw, and the faces where Meshy has melted a tooth to the other jaw -> teeth.npz (jaw label, cut faces)"""
from seg import *
from scipy.sparse.csgraph import dijkstra,maximum_flow
tooth=np.load('q.npz')['tooth'];x,y,z=P.T;ax=abs(x)
lw=np.interp(z,[.655,.90,.95],[-.097,-.153,-.153]);uw=np.interp(z,[.655,.72,.90,.95],[-.088,-.062,-.064,-.07]);zone=(z>.655)&(ax<.135)&(y>-.225)
K=sp.coo_matrix(sp.triu(A));ei,ej=K.row,K.col;dp=P[ej]-P[ei];ln=np.linalg.norm(dp,axis=1)+1e-9
W=sp.coo_matrix((ln*(zone[ei]&zone[ej]),(ei,ej)),shape=(nw,nw)).tocsr();W.eliminate_zeros()
dj=dijkstra(W,False,np.where(zone&(y<lw-.004)&~tooth)[0],min_only=True);du=dijkstra(W,False,np.where(zone&(y>uw+.004)&~tooth)[0],min_only=True);jaw=zone&(dj<du)
a=P[T];f=np.cross(a[:,1]-a[:,0],a[:,2]-a[:,0]);N=np.zeros_like(P);[np.add.at(N,T[:,k],f) for k in range(3)];N/=np.linalg.norm(N,axis=1,keepdims=True)+1e-20;conc=-((N[ej]-N[ei])*dp).sum(1)/ln
sub=zone&((z>.74)&(ax>.028)|(z>.795));big=smooth(tooth,2)>.5;src=sub&~big&(y>uw+.002)&(du<dj)|sub&(z<.785)&(y>-.0885);snk=sub&~big&(y<lw-.002)&(dj<du)
ix=np.where(sub)[0];inv=np.full(nw,-1);inv[ix]=np.arange(len(ix));e=sub[ei]&sub[ej];cap=(1+300*np.exp(-np.clip(conc[e],-.1,.8)*12)*ln[e]/.0025).astype(np.int32);I,J_=inv[ei[e]],inv[ej[e]];S_,E_=len(ix),len(ix)+1;s0=inv[np.where(src)[0]];k0=inv[np.where(snk)[0]]
G=sp.csr_matrix((np.r_[cap,cap,np.full(len(s0)+len(k0),10**7)].astype(np.int32),(np.r_[I,J_,np.full(len(s0),S_),k0],np.r_[J_,I,s0,np.full(len(k0),E_)])),shape=(len(ix)+2,)*2);fl=maximum_flow(G,S_,E_);res=G-fl.flow;res.data=(res.data>0).astype(float);res.eliminate_zeros()
o=g.breadth_first_order(res,S_,return_predecessors=False);o=o[o<len(ix)];jaw2=jaw.copy();jaw2[ix]=True;jaw2[ix[o]]=False
near=smooth(tooth,6)>.02;L=jaw2[T];x3=(L.any(1)&~L.all(1))&sub[T].all(1)&(near[T].any(1)|(P[T][:,:,2].min(1)>.79));c=P[T[x3]].mean(1)
for g_ in np.unique(np.round(c[:,[0,2]]/.02),axis=0): k=(np.round(c[:,[0,2]]/.02)==g_).all(1);print('cut at x',round(g_[0]*.02,2),'z',round(g_[1]*.02,2),k.sum(),c[k,1].min().round(3),c[k,1].max().round(3))
np.savez('teeth.npz',jaw=jaw2,cutface=x3)
import trimesh
col=np.where(jaw2[:,None],np.array([[90,170,255]]),np.array([[255,150,90]])).astype('u1');col[~zone]=[150,150,150];col[tooth]=(col[tooth]*.6+100).clip(0,255).astype('u1');k=(P[T][:,:,2]>.6).all(1)&~x3;m=trimesh.Trimesh(P,T[k],process=False,vertex_colors=np.c_[col,np.full(nw,255)]);m.export('teeth.glb')
