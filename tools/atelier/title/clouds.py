"""Painted moonlit clouds for the night title: heaps of soft puffs, shaded in a few brushed steps. Writes clouds.webp (four in a column)."""
import numpy as np, cv2
from pathlib import Path
from kit import noise
OUT=Path(__file__).resolve().parents[3]/'assets/models/blender/title/clouds.webp'; W,H=1024,384
RAMP=np.array([list(bytes.fromhex(s)) for s in '252a78 3a429c 5a66bf 8794de b9c5f4 e9efff'.split()],float)
def cloud(seed):
    rng=np.random.default_rng(seed); yy,xx=np.mgrid[:H,:W].astype(float); D=np.full((H,W),-1e9); N=np.zeros((H,W,3)); T=np.zeros((H,W))
    n1=noise(np.c_[xx.ravel()/46,yy.ravel()/40,0*xx.ravel()+seed]).reshape(H,W); n2=noise(np.c_[xx.ravel()/17,yy.ravel()/15,0*xx.ravel()+seed+9]).reshape(H,W)
    X=xx+(n1-.5)*26+(n2-.5)*9; Y=yy+(noise(np.c_[xx.ravel()/40,yy.ravel()/44,0*xx.ravel()+seed+20]).reshape(H,W)-.5)*22
    peaks=[(rng.uniform(.25,.75),rng.uniform(.6,1)) for _ in range(3)]
    for i in range(330):
        x=rng.beta(1.7,1.7); env=max(h*np.exp(-((x-c)/.16)**2) for c,h in peaks)*.8+.22; h=rng.random()**.8*env; r=(15+50*(1-h*.75)*rng.random()**1.3)*min(1,.35+3*min(x,1-x)); cx=60+x*(W-120); cy=H-52-h*(H-140); cz=rng.normal()*46-h*30
        q=1-((X-cx)**2+(Y-cy)**2)/r**2; m=q>0; z=np.where(m,cz+r*np.sqrt(np.maximum(q,0)),-1e9); w=z>D; D[w]=z[w]; N[w]=np.stack([(X-cx)/r,-(Y-cy)/r,np.sqrt(np.maximum(q,0))],-1)[w]; T[w]=rng.uniform(-.05,.05)
    a=(D>-1e8).astype(float); up=np.clip((H-52-yy)/(H-120),0,1)
    S=lambda q,k:cv2.GaussianBlur(q,(0,0),k); big=S(N*a[...,None],17)/np.maximum(S(a,17),.05)[...,None]; N=.50*S(N,1.6)+.75*big
    L=N@np.array([.30,.80,.32]); v=.36+.36*L+.24*(up-.3)+T+.10*(n2-.5); v=np.where(a>0,v,0)
    s=np.clip(v*6,0,5.99); k=np.floor(s); f=s-k; v=(k+np.clip((f-.12)/.76,0,1))/6                      # brushed steps
    e=cv2.GaussianBlur(a,(0,0),5); rim=np.clip(1-(e-.5)*2.6,0,1)*a*np.clip(N[:,:,1]*1.3+.25,0,1); v=np.clip(v+.42*rim,0,1)
    x5=v*5; i=np.minimum(x5.astype(int),4); g=(x5-i)[...,None]; c=RAMP[i]*(1-g)+RAMP[i+1]*g
    fl=cv2.erode(a,np.ones((3,3))); al=cv2.GaussianBlur(fl,(0,0),1.1); base=np.clip((H-26-yy-(n1-.5)*50)/74,0,1); al*=base**1.1; al*=np.clip(np.minimum(xx,W-xx)/50,0,1)
    c=np.where(a[...,None]>0,c,RAMP[3]); return np.dstack([c[:,:,::-1],al*255])
im=np.vstack([cloud(s) for s in (3,8,21,34)]).clip(0,255).astype(np.uint8); OUT.parent.mkdir(exist_ok=True,parents=True)
cv2.imwrite(str(OUT),im,[cv2.IMWRITE_WEBP_QUALITY,82]); print(OUT.stat().st_size)
b=np.full((*im.shape[:2],3),(150,50,35),float); al=im[:,:,3:]/255; cv2.imwrite('/home/claude/work/job3-title/clouds.jpg',b*(1-al)+im[:,:,:3]*al)
