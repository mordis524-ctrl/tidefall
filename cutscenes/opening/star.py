import cv2,numpy as np
cap=cv2.VideoCapture('/tmp/s3.mp4');F=[]
while 1:
    ok,x=cap.read()
    if not ok:break
    F.append(x)
N=len(F);H,W=F[0].shape[:2];print(N,W,H)
# find the star: brightest blurred spot in the open sky
P=[]
for x in F:
    g=cv2.GaussianBlur(cv2.cvtColor(x,cv2.COLOR_BGR2GRAY),(0,0),4).astype(float);g[:, 580:]=0;g[290:]=0;g[:, :300]=0
    P.append(np.unravel_index(g.argmax(),g.shape)[::-1])
P=np.array(P,float);t=np.arange(N)
def fit(v):
    k=np.ones(N,bool)
    for _ in range(6):
        c=np.polyfit(t[k],v[k],2);r=abs(np.polyval(c,t)-v);k=r<6
    print('kept',k.sum(),'of',N);return np.polyval(c,t)
X,Y=fit(P[:,0]),fit(P[:,1]);print(X[0],Y[0],X[-1],Y[-1])
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
rng=np.random.default_rng(4);sp=[]
out=cv2.VideoWriter('/tmp/s3fx.avi',cv2.VideoWriter_fourcc(*'FFV1'),24,(W,H))
dx,dy=X[-1]-X[0],Y[-1]-Y[0];n=np.hypot(dx,dy);dx/=n;dy/=n
for i,x in enumerate(F):
    u=i/(N-1);p=u**2.2;im=x.astype(np.float32)/255;cx,cy=X[i],Y[i]
    r=np.hypot(xx-cx,yy-cy);a=-((xx-cx)*dx+(yy-cy)*dy);b=abs((xx-cx)*dy-(yy-cy)*dx)
    fl=1+.05*np.sin(i*1.7)+.03*np.sin(i*2.9)
    core=np.exp(-(r/(6+7*p))**2)*1.6
    halo=np.exp(-r/(16+44*p))*(.45+.75*p)*fl
    wide=np.exp(-r/(90+170*p))*(.05+.38*p)*fl
    L=150+150*p;w=2.2+a.clip(0)/L*5*(1+p)
    tail=np.where(a>0,np.exp(-a/(L*.42))*np.exp(-(b/w)**2),0)*(.75+.35*p)
    # small sparks that fall behind it
    if rng.random()<.35+.5*p: sp.append([cx-dx*6,cy-dy*6,-dx*1.6+rng.normal(0,.5),-dy*1.6+rng.normal(0,.5)+.15,rng.integers(14,30),0])
    s=np.zeros((H,W),np.float32)
    for q in sp:
        q[0]+=q[2];q[1]+=q[3];q[3]+=.02;q[5]+=1
        f=max(0,1-q[5]/q[4]);cv2.circle(s,(int(q[0]*16),int(q[1]*16)),int(1.3*16),float(f),-1,cv2.LINE_AA,4)
    sp=[q for q in sp if q[5]<q[4]];s=cv2.GaussianBlur(s,(0,0),.9)*1.3
    white=np.array([1,.98,.93],np.float32);blue=np.array([1,.80,.60],np.float32);warm=np.array([.62,.85,1],np.float32)
    add=(core)[...,None]*white+(halo+wide)[...,None]*blue+tail[...,None]*(blue*.6+white*.4)+s[...,None]*warm
    # its light on everything below: lifts what is already bright, strongest on the left
    fall=np.exp(-r/620)*1.15*p
    lit=im+im*fall[...,None]*np.array([1.05,.85,.68],np.float32)
    k=.82;lit=np.where(lit>k,k+(1-k)*(1-np.exp(-(lit-k)/(1-k)*.8)),lit);o=1-(1-lit.clip(0,1))*(1-add.clip(0,1))
    # last half second: the light covers everything
    v=max(0,(i-(N-1-13))/13)
    if v>0:
        R=v**1.6*1500;m=(1/(1+np.exp((r-R)/(60+90*v))))*min(1,v*1.5);m=np.maximum(m,v**3)[...,None];o=o*(1-m)+m*np.array([1,.985,.95],np.float32)
    out.write((o.clip(0,1)*255+.5).astype(np.uint8))
out.release()
