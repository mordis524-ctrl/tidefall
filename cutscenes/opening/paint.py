import cv2,numpy as np
src=cv2.imread('pictures/4_painting.png').astype(np.float32)/255
H,W=src.shape[:2];print(W,H)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
hsv=cv2.cvtColor(src,cv2.COLOR_BGR2HSV);g=cv2.cvtColor(src,cv2.COLOR_BGR2GRAY)
# the king: the big dark shape on the left
poly=np.zeros((H,W),np.uint8)
cv2.fillPoly(poly,[np.array([[322,36],[352,120],[400,120],[436,36],[440,175],[520,190],[560,55],[602,62],[600,110],[548,225],[530,300],[528,400],[500,510],[470,560],[520,665],[440,690],[250,705],[20,720],[20,560],[20,480],[200,330],[300,190],[318,140]])],255)
dark=((g<.24)&(poly>0)).astype(np.uint8)*255
dark=cv2.morphologyEx(dark,cv2.MORPH_CLOSE,np.ones((13,13),np.uint8))
n,l,s,_=cv2.connectedComponentsWithStats(dark);king=(l==1+s[1:,4].argmax())
blur0=lambda a,s:cv2.GaussianBlur(a.astype(np.float32),(0,0),s)
K=cv2.GaussianBlur(king.astype(np.float32),(0,0),2)
Ks=cv2.GaussianBlur(cv2.dilate(king.astype(np.uint8),np.ones((41,41))).astype(np.float32),(0,0),22)   # soft, for moving
Kd=blur0(np.clip((.30-g)/.10,0,1)*K,1.0)
# cracks in him, and the split in the ground
th=cv2.morphologyEx(g,cv2.MORPH_TOPHAT,np.ones((9,9)))
kc=np.clip((th-.07)/.16,0,1)*cv2.erode(king.astype(np.uint8),np.ones((9,9))).astype(np.float32);kc=cv2.GaussianBlur(kc,(0,0),.7)
gp=np.zeros((H,W),np.uint8);cv2.fillPoly(gp,[np.array([[592,604],[632,596],[640,650],[690,680],[735,756],[575,756],[470,756],[470,735],[600,700]])],255)
gc=np.clip((.30-g)/.14,0,1)*(gp>0);gc=cv2.GaussianBlur(gc.astype(np.float32),(0,0),1.2)
eyes=np.exp(-(((xx-371)/11)**2+((yy-168)/6)**2))+np.exp(-(((xx-400)/11)**2+((yy-168)/6)**2))
red=np.clip((hsv[...,1]-.6)/.2,0,1)*(src[...,2]>.6)*(eyes>.12);red=cv2.GaussianBlur(red.astype(np.float32),(0,0),.8)
blur=lambda a,s:cv2.GaussianBlur(a,(0,0),s)
kcg,gcg,redg=blur(kc,7)*2.2,blur(gc,14)*1.6,blur(red,10)*5
rng=np.random.default_rng(9);fps=24;T=5.4;N=int(T*fps);OW,OH=1280,720
E=lambda u:np.clip(u,0,1)**2*(3-2*np.clip(u,0,1))
P=[]
def spawn(kind):
    if kind=='e': return [rng.uniform(20,640),rng.uniform(560,770),rng.normal(.5,.5),-rng.uniform(.9,2.4),rng.uniform(.8,2.1),rng.integers(60,130),0,rng.uniform(0,6),'e']
    return [rng.uniform(690,1330),rng.uniform(300,600),rng.normal(-.25,.25),-rng.uniform(.15,.6),rng.uniform(.6,1.4),rng.integers(60,120),0,rng.uniform(0,6),'g']
for _ in range(60):
    q=spawn('e');q[6]=rng.integers(0,q[5]);q[0]+=q[2]*q[6];q[1]+=q[3]*q[6];P.append(q)
for _ in range(26): q=spawn('g');q[6]=rng.integers(0,q[5]);P.append(q)
vw=cv2.VideoWriter('/tmp/s4fx.avi',cv2.VideoWriter_fourcc(*'FFV1'),fps,(OW,OH))
ang=np.arctan2(yy-318,xx-695);rl=np.hypot(xx-695,yy-318);rh=np.hypot(xx-568,yy-88)
for i in range(N):
    t=i/fps;u=t/T
    # moving paint: cloak waves like smoke, clouds drift, he leans toward them
    low=np.clip((yy-230)/420,0,1);left=np.clip((430-xx)/380,0,1)
    a=Ks*(low**1.5)*(3+15*left)
    dx=a*np.sin(yy*.021-t*2.3+xx*.006)+a*.45*np.sin(yy*.047+t*3.1)
    dy=a*.5*np.sin(xx*.024+t*2.0)
    sky=np.clip((330-yy)/230,0,1)*(1-Ks)*np.clip((xx-10)/120,0,1)*np.clip((W-10-xx)/160,0,1)
    dx+=sky*(9-26*u);dy+=sky*2.0*np.sin(xx*.012+t*1.1)
    k=1+.035*E(u);ox,oy=380,690;dx+=Ks*((ox+(xx-ox)/k)-xx);dy+=Ks*((oy+(yy-oy)/k)-yy)
    def mv(m,b=cv2.BORDER_REFLECT): return cv2.remap(m,xx+dx,yy+dy,cv2.INTER_CUBIC,borderMode=b)
    im=mv(src)
    p1=E((t-.35)/1.0);p2=E((t-1.7)/1.6);p3=E((t-3.4)/1.8);fl=1+.12*np.sin(t*9)+.07*np.sin(t*17.3)
    add=np.zeros_like(im)
    R=np.array([.10,.16,1],np.float32);O=np.array([.10,.42,1],np.float32);G=np.array([.55,.88,1],np.float32)
    add+=(mv(red)*.9+mv(redg)*.95)[...,None]*R*p1*fl
    add+=(mv(kc)*.75+mv(kcg)*.42)[...,None]*O*(.25*p1+.75*p2)*fl
    add+=((gc*1.0)[...,None]*O+(gcg*.75)[...,None]*R)*p2*fl
    rays=np.clip(np.cos(ang*13+t*.55),0,1)**10*np.exp(-rl/210)*np.clip(rl/50,0,1)
    add+=((np.exp(-(rl/34)**2)*.55+np.exp(-rl/85)*.30)*(1+.18*np.sin(t*3.2))+rays*.30)[...,None]*G*(.55+.45*p2)*(1-.7*np.clip(K,0,1))[...,None]
    add+=(np.exp(-rh/75)*.75+np.exp(-rh/260)*.28)[...,None]*O*p3*fl*(1-.75*mv(Kd).clip(0,1))[...,None]    # his raised hand calls something down
    s=np.zeros((H,W),np.float32);d=np.zeros((H,W),np.float32)
    for j,q in enumerate(P):
        q[0]+=q[2]+.5*np.sin(t*2.2+q[7]);q[1]+=q[3];q[6]+=1
        f=np.sin(np.pi*min(1,q[6]/q[5]))*(.7+.3*np.sin(t*11+q[7]));c=(int(q[0]*16),int(q[1]*16))
        if -20<q[0]<W+20 and -20<q[1]<H+20: cv2.circle(s if q[8]=='e' else d,c,int(q[4]*16),float(max(f,0)),-1,cv2.LINE_AA,4)
        if q[6]>=q[5] or q[1]<-10: P[j]=spawn(q[8])
    add+=((s+blur(s,3.5)*1.6)[...,None]*O*(.5+.5*p1)+(d+blur(d,3)*1.3)[...,None]*G*.55)
    im=im*(1-.16*(p2*(xx/W<.52)*np.clip(1-xx/(W*.52),0,1))[...,None])
    o=1-(1-im.clip(0,1))*(1-add.clip(0,1))
    # camera: close on him, then back until we see who he is up against
    c=E((t-.5)/3.3);z=1.62+(1.004-1.62)*c;cx=440+(W/2-440)*c;cy=262+(H/2-262)*c
    pass
    vw_=W/z;vh=vw_*OH/OW;cx=np.clip(cx,vw_/2,W-vw_/2);cy=np.clip(cy,vh/2,H-vh/2)
    sh=p3*1.2;cx=np.clip(cx+sh*np.sin(i*2.1),vw_/2,W-vw_/2);cy=np.clip(cy+sh*np.cos(i*2.9),vh/2,H-vh/2)
    M=np.array([[OW/vw_,0,OW/2-cx*OW/vw_],[0,OH/vh,OH/2-cy*OH/vh]],np.float32)
    f=cv2.warpAffine(o.astype(np.float32),M,(OW,OH),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
    f=f+(f-blur(f,1.4))*.45*(1-c*.6)
    vx,vy=np.linspace(-1,1,OW)[None],np.linspace(-1,1,OH)[:,None];f=f*(1-.24*np.clip(vx**2*.8+vy**2*.7-.35,0,1))[...,None]
    w=max(0,1-t/.55)**1.5
    f=f*(1-w)+w*np.array([1,.985,.95],np.float32)
    vw.write((f.clip(0,1)*255+.5).astype(np.uint8))
vw.release()
