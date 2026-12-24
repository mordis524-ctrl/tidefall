import os,ctypes,numpy as np,cv2
L=ctypes.CDLL(os.environ.get('WK','/tmp/sw/')+'ras.so')
def vnorm(V,F):
    n=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);N=np.zeros_like(V)
    for k in range(3):
        for a in range(3): N[:,a]+=np.bincount(F[:,k],n[:,a],len(V))
    return N/(np.linalg.norm(N,axis=1)[:,None]+1e-12)
def cam(az,el):
    a,e=np.radians(az),np.radians(el);d=np.array([np.sin(a)*np.cos(e),np.sin(e),np.cos(a)*np.cos(e)]);r=np.array([np.cos(a),0,-np.sin(a)]);u=np.cross(d,r);return r,u,d
def shot(V,F,C=None,az=0,el=5,at=(0,0,0),size=2.,px=700,N=None,bg=(.72,.73,.76),lit=True,flat=False):
    V=np.asarray(V,np.float32);F=np.ascontiguousarray(F,np.int32);r,u,d=cam(az,el);q=V-np.asarray(at,np.float32);s=px/size
    P=np.stack([px/2+q@r*s,px/2-q@u*s,50-q@d],1).astype(np.float32)
    if C is None: C=np.full((len(V),3),.7)
    C=np.asarray(C,np.float32)
    if lit:
        if N is None: N=vnorm(V.astype(np.float64),F)
        l=d*.5+u*.7-r*.45;l/=np.linalg.norm(l);k=.35+.75*np.clip(N@l,0,1)+.12*np.clip(-(N@l),0,1);C=C*k[:,None]
    C=np.ascontiguousarray(C,np.float32);img=np.tile(np.asarray(bg,np.float32),(px*px,1)).copy();z=np.full(px*px,1e9,np.float32);i=np.full(px*px,-1,np.int32);p=lambda a:a.ctypes.data_as(ctypes.c_void_p)
    L.ras(p(P),p(C),p(F),ctypes.c_long(len(F)),px,px,p(img),p(z),p(i));return img.reshape(px,px,3),i.reshape(px,px)
def sheet(ims,cols,path):
    h=ims[0].shape[0];rows=-(-len(ims)//cols);S=np.zeros((rows*h,cols*h,3),np.float32)
    for k,m in enumerate(ims): S[k//cols*h:(k//cols+1)*h,k%cols*h:(k%cols+1)*h]=m[:,:,:3]
    cv2.imwrite(path,(np.clip(S,0,1)[:,:,::-1]*255).astype(np.uint8),[cv2.IMWRITE_JPEG_QUALITY,88])
