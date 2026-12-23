# picks what stays of the Meshy body: scarf, moss cape, sleeves, mittens, clogs. Saves a small file the shepherd script reads.
import numpy as np,colorsys
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components
D=np.load('shep.npz',allow_pickle=True);V,F,uv,W,px=[D[k] for k in('V','F','uv','W','px')];H,WW=px.shape[:2]
def samp(u): return px[(np.clip(u[...,1],0,.9999)*H).astype(int),(np.clip(u[...,0],0,.9999)*WW).astype(int)]/255.
col=(samp(uv.mean(1))+samp(uv*.6+uv.mean(1)[:,None]*.4).sum(1))/4;c=V[F].mean(1);x,y,z=c.T;ax=abs(x)
PAL=dict(teal=(34,52,72),wine=(80,34,56),plum=(52,42,58),lilac=(120,92,135),green=(70,76,34),gold=(150,112,58),cream=(200,186,170),pink=(150,82,110),red=(140,34,60),wood=(150,92,60),skin=(200,160,140),hair=(150,115,70),cord=(120,80,60))
names=list(PAL);P=np.array([PAL[n] for n in names])/255.;f=lambda a:np.c_[a.mean(-1)*1.2,(a-a.mean(-1,keepdims=True))*2.2];cl=np.array(names)[cKDTree(f(P)).query(f(col))[1]]
is_=lambda *n:np.isin(cl,n)
kill=(z>1.70)|((z>1.60)&is_('teal','red','wine','plum'))                                       # hat
kill|=(ax<.10)&(y<.03)&(z>1.45)&(z<1.70)&~is_('lilac','pink','wine')                            # face
clog=(z<.205)&(is_('wood','gold','cord','hair','skin')|(z<.12));kill|=(z<1.225)&~clog                       # coat and legs
kill|=(ax<.165)&(z<1.52)&~is_('green','lilac')&(z>.3)                                                          # chest, bells, back
kill|=is_('gold','cord','hair')&(ax<.21)&(z>.3)&(y<.03)
keep=~kill
# drop crumbs
n,l=connected_components(coo_matrix((np.ones(keep.sum()*2),(np.r_[F[keep][:,0],F[keep][:,1]],np.r_[F[keep][:,1],F[keep][:,2]])),shape=(len(V),)*2),directed=False);fl=l[F[:,0]];cnt=np.bincount(fl[keep],minlength=n);keep&=cnt[fl]>150
print('kept',keep.sum(),{k:int((cl[keep]==k).sum()) for k in names});K=F[keep];g=np.random.default_rng(1)
# a dense cloud of painted points over the whole body, for the new paint
a=np.linalg.norm(np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]),axis=1);a[~keep]=0;i=g.choice(len(F),500000,p=a/a.sum());r=g.random((len(i),2));m=r.sum(1)>1;r[m]=1-r[m];b=np.c_[1-r.sum(1),r];pt=(V[F[i]]*b[...,None]).sum(1);pc=samp((uv[i]*b[...,None]).sum(1))
u,inv=np.unique(K,return_inverse=True);np.savez_compressed('shep_body.npz',V=V[u].astype(np.float32),F=inv.reshape(-1,3).astype(np.int32),W=W[u],names=D['names'],pt=pt.astype(np.float32),pc=(pc*255).astype(np.uint8))
import matplotlib;matplotlib.use('Agg');import matplotlib.pyplot as plt
fig,axs=plt.subplots(1,3,figsize=(18,9))
for q,(A,B,C) in zip(axs,((0,2,1),(1,2,0),(0,2,-1))):
    if C==-1: o=np.argsort(c[keep][:,1])
    elif C==1: o=np.argsort(-c[keep][:,1])
    else: o=np.argsort(c[keep][:,0])
    q.scatter(c[keep][o][:,A],c[keep][o][:,B],c=col[keep][o]*1.3 if col.max()<.7 else np.clip(col[keep][o]*1.3,0,1),s=3);q.set_aspect('equal')
plt.tight_layout();plt.savefig('cut.png',dpi=55)
