import cv2,glob,numpy as np
from scipy import ndimage as nd
A=sorted(glob.glob('a2/*.png')); N=len(A); fps=24; H,W=720,1280
pos=[np.array(p,float) for p in ((301,411),(419,329),(870,372))]; off=[1.35,2.15,2.95]
yy,xx=np.mgrid[0:H,0:W].astype(np.float32); ss=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
rng=np.random.default_rng(4)
def noise(sx,sy,seed):
    r=np.random.default_rng(seed); o=np.zeros((H,W*2),np.float32); a=1
    for k in range(5):
        g=r.random((int(H/sy*2**k)+3,int(2*W/sx*2**k)+3)).astype(np.float32); o+=a*cv2.resize(g,(W*2,H),interpolation=cv2.INTER_CUBIC); a*=.5
    return np.clip((o/1.94-.3)/.4,0,1)
n1,n2=noise(520,120,1),noise(300,70,2); n=0
for i,f in enumerate(A):
    im=cv2.imread(f).astype(np.float32)/255; t=i/fps
    for k in range(3):          # find the lamp again in every picture: the yellow spot near where it was
        x,y=pos[k]; x0,y0=int(x)-9,int(y)-11; w=im[y0:y0+22,x0:x0+19]; yel=np.clip(np.minimum(w[...,2],w[...,1])-w[...,0]-.12,0,1)**1.5
        if yel.sum()>.3: gy,gx=np.mgrid[0:22,0:19]; pos[k]=.4*pos[k]+.6*np.array([x0+(gx*yel).sum()/yel.sum(),y0+(gy*yel).sum()/yel.sum()])
        o=off[k]; on=1 if t<o-.3 else (.45+.55*((int(t*24)//2)%2) if t<o else max(0,1-(t-o)/.12))
        if on<1:
            x,y=pos[k]; R=46; x0,y0=int(x)-R,int(y)-R; p=im[y0:y0+2*R,x0:x0+2*R]; q=p.copy(); ry,rx=np.mgrid[0:2*R,0:2*R]; r=np.hypot(rx+x0-x,ry+y0-y)
            body=np.clip((np.minimum(p[...,2],p[...,1])-p[...,0]-.02)*6,0,1)*(r<14); body=np.maximum(body,((p[...,2]>.8)&(p[...,1]>.68)&(r<12)).astype(np.float32)); body=np.clip(cv2.GaussianBlur(cv2.dilate(body.astype(np.float32),np.ones((3,3))),(0,0),.8),0,1)[...,None]
            prof=[]; 
            for a in range(0,R): 
                m=(r>=a)&(r<a+2)&(body[...,0]<.05); prof.append(np.percentile(p[m],35,axis=0) if m.sum()>6 else [np.nan]*3)
            prof=np.array(prof); base=np.nanmean(prof[36:44],0); rr=(46,46,24)[k]; base=np.nanmean(prof[rr-9:rr-1],0); ex=np.clip(prof-base,0,.45); 
            for c in range(3):
                bad=np.isnan(ex[:,c]); ex[bad,c]=np.interp(np.flatnonzero(bad),np.flatnonzero(~bad),ex[~bad,c]) if (~bad).any() else 0
                ex[:,c]=nd.gaussian_filter1d(ex[:,c],1.2)
            top=ex[:,2:3]; ex=np.minimum(ex,top*np.array([.35,.75,1.])); ex=np.minimum.accumulate(ex,axis=0)
            for c in range(3): q[...,c]-=np.interp(r,np.arange(R)+.5,ex[:,c])*(1-ss(rr*.6,rr,r))
            q=q*(1-body)+np.array([.20,.15,.20])*body; im[y0:y0+2*R,x0:x0+2*R]=p*on+np.clip(q,0,1)*(1-on)
            s=t-o          # a thin wisp of smoke
            if 0<s<1.8:
                for j in range(9):
                    b=s-j*.09
                    if 0<b<1.3: cx=x+3*np.sin(b*5+j)*b+2*b; cy=y-7-b*34; al=.15*(1-b/1.3)*min(1,b*6); im+=((np.array([.80,.72,.74])-im)*(al*np.exp(-((xx-cx)**2+(yy-cy)**2)/(2*(2.2+b*6)**2)))[...,None]).astype(np.float32)
    dark=sum(ss(o-.05,o+.35,t) for o in off)/3; g=np.array([1-.10*dark,1-.27*dark,1-.32*dark],np.float32); im=im*g; vig=1-.22*dark*(((xx/W-.5)**2+(yy/H-.5)**2)*2); im*=vig[...,None]
    fk=ss(2.7,4.3,t); sh=int(t*26)%W; m=(.55*n1[:,sh:sh+W]+.45*n2[:,(sh*2)%W:(sh*2)%W+W]); fog=ss(.98-.36*fk,1.06-.18*fk,yy/H+.16*(m-.5))*fk*(.55+.4*m); im+=((np.array([.66,.47,.50])*.92-im)*fog[...,None]).astype(np.float32)
    if t<.35: im*=t/.35
    cv2.imwrite(f'out/{n:04d}.png',(np.clip(im,0,1)*255+rng.random((H,W,1))-.5).clip(0,255).astype(np.uint8)); n+=1
c1=n; B=sorted(glob.glob('b2/p1_*'))+sorted(glob.glob('b2/p2_*'))+sorted(glob.glob('b2/p3_*'))
for i,f in enumerate(B):
    im=cv2.imread(f).astype(np.float32)/255; l=1-ss(0,60,i)*.6; im=im*np.array([1-.05*l,1-.16*l,1-.18*l],np.float32); im=np.clip(im*1.03-.012,0,1)
    if i<6: im*=.25+.75*i/6
    cv2.imwrite(f'out/{n:04d}.png',(im*255).astype(np.uint8)); n+=1
for i in range(14): cv2.imwrite(f'out/{n:04d}.png',np.zeros((H,W,3),np.uint8)); n+=1
print('clip1',c1,'total',n,n/fps,'lamps',[p.round().tolist() for p in pos])
