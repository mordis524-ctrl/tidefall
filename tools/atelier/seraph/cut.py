# CUTS HER APART. raw sculpture (one solid piece, 2.27 million triangles) -> $WK/parts.npz-like pickle of clean pieces of her right half, still in full detail.
# Her material says what is what: metal = armor, saturated violet = feathers, the rest = cloth (thrown away, the game hangs its own).
import os,sys,pickle,numpy as np,cv2,trimesh
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components as cc
from scipy.ndimage import map_coordinates
WK=os.environ.get('WK','/tmp/sw/')
def raw(path):
    if os.path.exists(WK+'raw.npz'): return
    m=trimesh.load(path,force='mesh',process=False);V=np.asarray(m.vertices,np.float64);Fc=np.asarray(m.faces);uv=np.asarray(m.visual.uv);n=np.asarray(m.vertex_normals);mat=m.visual.material
    def samp(im): im=np.asarray(im.convert('RGB')).astype(np.float32)/255;h,w=im.shape[:2];y=(1-uv[:,1])*h-.5;x=(uv[:,0]%1)*w-.5;return np.stack([map_coordinates(im[:,:,k],[y,x],order=1,mode='nearest') for k in(0,1,2)],1)
    c=samp(mat.baseColorTexture);mr=samp(mat.metallicRoughnessTexture);u,inv=np.unique(np.round(V,6),axis=0,return_inverse=True);inv=inv.ravel();k=np.bincount(inv);avg=lambda a:np.stack([np.bincount(inv,a[:,i]) for i in range(3)],1)/k[:,None]
    N=avg(n);N/=np.linalg.norm(N,axis=1)[:,None]+1e-9;np.savez(WK+'raw.npz',V=u.astype(np.float32),F=inv[Fc].astype(np.int32),C=avg(c).astype(np.float32),M=avg(mr).astype(np.float32),N=N.astype(np.float32))
def run():
    D=np.load(WK+'raw.npz');V,Fc,C,M,N=[D[k] for k in 'VFCMN'];n=len(V);x,y,z=V.T
    i=np.r_[Fc[:,0],Fc[:,1],Fc[:,2]];j=np.r_[Fc[:,1],Fc[:,2],Fc[:,0]];A=coo_matrix((np.ones(len(i)*2,np.float32),(np.r_[i,j],np.r_[j,i])),shape=(n,n)).tocsr();A.data[:]=1;dg=np.asarray(A.sum(1)).ravel()
    def sm(a,k):
        a=a.astype(np.float32)
        for _ in range(k): a=.35*a+.65*(A@a)/dg
        return a
    # how bumpy it is: edges stick out (+), seams lie deep (-)
    lap=np.stack([(A@V[:,k])/dg for k in range(3)],1)-V;cv=-(lap*N).sum(1);cv=sm(cv,3);wide=V.copy()
    for _ in range(24): wide=.35*wide+.65*np.stack([(A@wide[:,k])/dg for k in range(3)],1)
    cw=((V-wide)*N).sum(1);cw=sm(cw,2)
    hsv=cv2.cvtColor(C.reshape(-1,1,3),cv2.COLOR_RGB2HSV)[:,0];met=sm(np.clip(M[:,2]*1.6,0,1),14);sat=sm(hsv[:,1],14)
    np.savez(WK+'attr.npz',met=met,sat=sat);arm=met>.20
    def big(mask,least,grow=0):
        mask=mask.copy()
        for g in range(grow): mask|=(A@mask.astype(np.float32))>dg*.5
        f=Fc[mask[Fc].all(1)];k,l=cc(coo_matrix((np.ones(len(f)*2),(np.r_[f[:,0],f[:,1]],np.r_[f[:,1],f[:,2]])),shape=(n,n)),directed=False);c=np.bincount(l,mask,k);return mask&(c>least)[l]
    d=np.array([-.709,-.652,.271]);d/=np.linalg.norm(d);c0=np.array([-.419,-.179,.228]);t=(V-c0)@d;off=np.linalg.norm(V-c0-t[:,None]*d,axis=1);sword=arm&(x<-.2)&(t>-.229)&(off<.075)
    legR=arm&np.where(y>-.17,x<.0015,x<.0225)&(y<.0)&(z>np.where(y<-.36,.058,np.where(y<-.17,.098,.0)))&~((y>-.17)&(z>.185)&(y>-.02));shell=(y>-.105)&(met>.2)
    # the thigh is what lies under the hip plates: smooth, no gold. The plates hang from the belt
    lum=C.mean(1);plate=arm&(y<.075)&(y>-.105)&(x<.0015)
    P={}
    pick=lambda m,least=400:big(m&(x<.0225),least)
    armR=arm&(x<-.074)&~sword&~((y<.075)&(x>-.122));armR|=arm&(x<-.066)&(y>.155)&~sword&(z<.21)
    torso=arm&(x<.0015)&(y>.062)&(x>-.078)&~armR&(z>.135)&(y<.206)&~((sat>.5)&(x<-.05))
    P['sword']=big(sword,500);P['arm']=big(armR,900,2);P['torso']=big(torso,2500,2)
    P['leg']=big(legR&~P['sword']&(y<-.168)&~((x>.0025)&(z<.14)&(y>-.36)),5000,2)
    low=arm&(x<.0015)&(y<.066)&(y>-.174)&(x>-.125)&~P['sword']&~P['arm']&~((x<-.056)&(z>.17)&(y>.012)&(sat>.3))&~((x<-.075)&(z<.10)&(y>-.02))
    plate=(y>-.02)&(z>.1)|(x<-.045+(y+.02)*.563)&(y>-.105)|(y>-.015-(x+.035))&(z>.16)      # the plates that hang from her belt, over the thigh
    P['tas']=big(low&plate,900,1);P['thigh']=big(low&~plate&(y<-.012),1500,1)
    w=(~arm)&(z<.145)&((sat>.30)|(np.abs(x)>.30))&(y>-.12)&~((np.abs(x)<.12)&(y<.05)&(sat<.45))&(x<0);P['wing']=big(w,30000,2)
    return V,Fc,C,N,cv,cw,P
if __name__=='__main__':
    raw(sys.argv[1] if len(sys.argv)>1 else '');V,Fc,C,N,cv,cw,P=run();out={}
    for k,m in P.items():
        f=Fc[m[Fc].all(1)];u,i=np.unique(f,return_inverse=True);out[k]=dict(V=V[u].astype(float),F=i.reshape(-1,3),N=N[u].astype(float),C=C[u].astype(float),cv=cv[u].astype(float),cw=cw[u].astype(float));print(k,len(u),len(f))
    pickle.dump(out,open(WK+'parts.pkl','wb'))
