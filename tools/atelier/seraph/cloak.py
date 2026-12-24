# HER CLOAK'S CLOTH: a picture of the torn cape the sculpture came with, seen from behind, pulled straight so that both edges are straight lines. The game hangs it on moving strips.
#   cloak.webp   red = how light, alpha = where there is cloth
import os,numpy as np,cv2
from scipy.ndimage import distance_transform_edt
from look import *
WK=os.environ.get('WK','/tmp/sw/');OUT=os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../assets/models/seraph'))+'/'
D=np.load(WK+'raw.npz');V,Fc,C,M,N=[D[k] for k in 'VFCMN'];sat=np.load(WK+'attr.npz')['sat'] if os.path.exists(WK+'attr.npz') else (C.max(1)-C.min(1))/(C.max(1)+.02);met=np.load(WK+'attr.npz')['met'];x,y,z=V.T
m=(met<.2)&(y<.13)&(np.abs(x)<.30)&((sat<.42)|(y<-.03))&(z<.16);f=Fc[m[Fc].all(1)];S=1600
im,i=shot(V,f,np.clip(C,0,1),az=180,el=0,at=(0,-.19,0),size=.68,px=S,N=N,lit=False);nz,_=shot(V,f,N*.5+.5,az=180,el=0,at=(0,-.19,0),size=.68,px=S,N=N,lit=False);a=(i>=0).astype(np.float32)
a=cv2.morphologyEx(a,cv2.MORPH_CLOSE,np.ones((5,5)));rows=np.nonzero(a.sum(1)>20)[0];y0,y1=rows[0],rows[-1];L=np.array([np.nonzero(a[r]>0)[0][0] if a[r].any() else S//2 for r in range(S)],float);R=np.array([np.nonzero(a[r]>0)[0][-1] if a[r].any() else S//2 for r in range(S)],float)
r=np.arange(S);last=y0+int((y1-y0)*.72);wide=np.polyfit(r[y0:last],(R-L)[y0:last],2);mid=(L+R)/2;W=1024;H=1024;out=np.zeros((H,W,4),np.float32);lum=im.mean(2);p=np.percentile(lum[a>0],(4,97));fold=nz[:,:,0]*.0+nz[:,:,1]*.5+nz[:,:,2]*0+(1-nz[:,:,2])*.5
sh=np.clip((lum-p[0])/(p[1]-p[0]),0,1)*.62+np.clip(fold-.35,0,1)*.55;ix=distance_transform_edt(a<=0,return_distances=False,return_indices=True);sh=sh[ix[0],ix[1]]
gy=np.linspace(y0+4,y1,H);wd=np.maximum(np.polyval(wide,np.minimum(gy,last+60)),60)*.985*np.interp(np.linspace(0,1,H),[0,.25,.5],[.42,.70,1.]);mx=(S/2-wd/2)[:,None]+wd[:,None]*np.linspace(0,1,W)[None];my=np.repeat(gy[:,None],W,1);g=lambda q:cv2.remap(q.astype(np.float32),mx.astype(np.float32),my.astype(np.float32),cv2.INTER_LINEAR)
al=g(a);v=np.linspace(0,1,H)[:,None];al=np.where(v<.42,1.,al);s_=g(sh)
# the tears between the strips reach higher than in the sculpture, so that they can move apart
rng=np.random.default_rng(5);u=np.linspace(0,1,W)[None]
for k in range(1,12):
    c=k/12;top=rng.uniform(.30,.55) if k not in(4,8) else .22;kx=np.linspace(0,1,14);j=np.interp(v[:,0],kx,rng.normal(0,.006,14))[:,None];w=np.interp(v[:,0],kx,rng.uniform(.4,1.5,14))[:,None]*.010*np.clip((v-top)/.4,0,1)**.8;al=np.where((np.abs(u-c-j*(v>top))<w)&(v>top),0,al)
al=al.astype(np.float32);nc,lb,st,_=cv2.connectedComponentsWithStats((al>.5).astype(np.uint8));al*=(st[:,4]>1800)[lb];al=cv2.GaussianBlur(al,(0,0),.9);edge=np.clip(cv2.GaussianBlur(al,(0,0),7),0,1);out[:,:,0]=np.clip(s_,0,1);out[:,:,1]=np.clip((1-edge)*2.2,0,1);out[:,:,3]=al
cv2.imwrite(OUT+'cloak.webp',(out[:,:,[2,1,0,3]]*255+.5).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,88]);pv=out[:,:,:1]*al[:,:,None]+.0;cv2.imwrite(WK+'cloak.jpg',np.dstack([out[:,:,0]*al,out[:,:,0]*al,np.maximum(out[:,:,0],out[:,:,1])*al])*255);print(os.path.getsize(OUT+'cloak.webp')//1024,'KB')
