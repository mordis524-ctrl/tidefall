# shot 6, the flood: python3 flood.py [first last]   reads clips/6_flood.mp4 (or 6.mp4), writes 6_flood_fx.avi
import cv2,numpy as np,sys,os
SRC=next(p for p in ('clips/6_flood.mp4','6.mp4') if os.path.exists(p))
c=cv2.VideoCapture(SRC);F=[]
while 1:
    ok,x=c.read()
    if not ok:break
    F.append(x)
H,W=F[0].shape[:2];yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
blur=lambda a,s:cv2.GaussianBlur(a,(0,0),s)
S=lambda a,b,x:(lambda u:u*u*(3-2*u))(np.clip((x-a)/(b-a),0,1))
rng=np.random.default_rng(11)
def fbm(h,w,base,o=5,seed=0):
    r=np.random.default_rng(seed);a=np.zeros((h,w),np.float32);t=0
    for i in range(o):
        n=max(2,int(base*2**i));m=max(2,int(n*h/w));g=r.random((m+3,n+3)).astype(np.float32)
        a+=cv2.resize(g,(w,h),interpolation=cv2.INTER_CUBIC)*.55**i;t+=.55**i
    a/=t;return ((a-a.min())/(a.max()-a.min())).astype(np.float32)
# painted puffs: a heap of soft balls with light on them
def puff(seed,n=384):
    r=np.random.default_rng(seed);y,x=np.mgrid[0:n,0:n].astype(np.float32);y=(y/n-.5)*2;x=(x/n-.5)*2
    X,Y=x+(fbm(n,n,3,4,seed*7+1)-.5)*.30,y+(fbm(n,n,3,4,seed*7+2)-.5)*.30;L=np.full((n,n),.35,np.float32);A=np.zeros((n,n),np.float32)
    B=[]
    for _ in range(26): a=r.uniform(0,6.283);d=.52*r.random()**.6;B.append((np.sin(a)*d,np.cos(a)*d,r.uniform(.17,.34)*(1.2-d)))
    for by,bx,R in sorted(B):                                # high ones first, so each ball's light top lies over the shadow of the one behind it
        q=np.hypot(X-bx,Y-by)/R;v=np.clip(.62-.36*(Y-by)/R-.16*(X-bx)/R,0,1);e=S(1.0,.62,q)*.92;L=L*(1-e)+v*e;A=1-(1-A)*(1-S(1.0,.50,q)*.9)
    L=blur(L.astype(np.float32),4.0)+(fbm(n,n,8,4,seed+90)-.5)*.10
    return np.dstack([L.clip(0,1),blur((A*S(1.0,.60,np.hypot(x,y))).astype(np.float32),7)]).astype(np.float32)
SP=[puff(s) for s in range(12)]
def stamp(L,A,s,cx,cy,r,al,rot,lum):
    if al<=.004 or r<3:return
    M=cv2.getRotationMatrix2D((192,192),rot,r/192);M[0,2]+=cx-192;M[1,2]+=cy-192
    x0,x1,y0,y1=int(max(0,cx-r)),int(min(W,cx+r+1)),int(max(0,cy-r)),int(min(H,cy+r+1))
    if x1<=x0 or y1<=y0:return
    M[0,2]-=x0;M[1,2]-=y0;p=cv2.warpAffine(SP[s],M,(x1-x0,y1-y0),flags=cv2.INTER_AREA if r<192 else cv2.INTER_LINEAR);a=p[...,1]*al
    L[y0:y1,x0:x1]=L[y0:y1,x0:x1]*(1-a)+(p[...,0]*.62+.38*lum)*a;A[y0:y1,x0:x1]=1-(1-A[y0:y1,x0:x1])*(1-a)
# ---- times (in finished pictures, 24 a second)
idx=[];p=5.
while p<118: idx.append(p);p+=1.42-.22*S(20,50,p)
kT=lambda k:next(i for i,q in enumerate(idx) if q>=k)
t0=kT(46);COVER=t0+48;CLEAR=COVER+3;CALM=CLEAR+40;N=CALM+104
print('frames',N,N/24,'steam',t0/24,'covered',COVER/24,'clearing',CLEAR/24,'calm',CALM/24)
# ---- the flat steam out: sky from a later picture, the rest filled in
plate=F[117].astype(np.uint8)
VENT=[(288,372),(450,452),(730,512),(895,440),(1002,360)]
def steam(k):                                                # where Flow's flat steam is in picture k: the column, and the five small ones
    if k<30: return None
    V=cv2.cvtColor(F[k],cv2.COLOR_BGR2HSV);w=((V[...,1]<np.interp(k,[48,58],[80,42]))&(V[...,2]>np.interp(k,[46,56],[125,178]))).astype(np.uint8)
    lo=np.interp(k,[44,48,52,56,60,80,96],[24,52,68,84,100,140,150]);up=np.interp(k,[44,50,56,60,80,96],[24,60,125,155,250,270])
    hw=lo+(up-lo)*S(290,170,yy);col=(np.abs(xx-652-np.clip(k-60,0,30)*.5)<hw)&(yy<476)&(k>=44)
    m=cv2.morphologyEx((w*col).astype(np.uint8),cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(17,17) if k>50 else (9,9)))
    v=np.zeros((H,W),np.uint8)
    if k<58:
        h=np.interp(k,[36,56],[50,118]);hw=np.interp(k,[36,52,57],[22,42,16])
        for x,y in VENT: v[((xx-x)/hw)**2+((yy-(y-h*.52))/(h*.56))**2<1]=1
    v=cv2.morphologyEx((w*v).astype(np.uint8),cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)))
    return cv2.dilate(np.maximum(m,v),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)))
skyw=S(285,262,yy)
def clean(k):
    m=steam(k);clean.m=None
    if m is None or not m.any(): return F[k]
    clean.m=m.astype(np.float32);a=(blur(clean.m,3)*skyw)[...,None];o=(F[k]*(1-a)+plate*a)
    g=blur(cv2.cvtColor(F[k],cv2.COLOR_BGR2GRAY).astype(np.float32)/255*clean.m,7)/(blur(clean.m,7)+.02);clean.L=np.clip((g-.62)/.34,0,1)
    return o.astype(np.uint8)
# ---- steam: a column out of the crater, small ones out of the cracks, then a wall of mist rolling out over everything
CX,CY=668,452;Q=[]
def add(t,x,y,vx,vy,r0,r1,life,al,lum,z): Q.append(dict(t=t,x=x,y=y,vx=vx,vy=vy,r0=r0,r1=r1,life=life,al=al,lum=lum,z=z,s=int(rng.integers(12)),rot=rng.uniform(0,360),dr=rng.uniform(-.5,.5)))
for x,y in VENT:
    v0=kT(36)+rng.integers(0,4)
    for t in np.arange(v0,t0+4,1.4): add(t,x+rng.normal(0,6),y+rng.normal(0,3),rng.normal(0,.5),-rng.uniform(2.2,4.2),9,rng.uniform(34,60),rng.integers(20,34),.62,rng.uniform(.4,.8),1)
for t in np.arange(t0-1,COVER+2,.50):
    u=max(0,t-t0-10)/38;h=rng.random();add(t,CX+rng.normal(0,14+60*u),CY+rng.normal(0,6+20*u),rng.normal(0,.5+1.8*h+2.6*u),-(4+23*h),24+30*u,70+95*h+rng.uniform(-15,25)+170*u,60,.84,rng.uniform(.1,1),2)
for t in np.arange(t0+22,COVER+3,.13):                      # rolling out over the ground, close pieces bigger and faster
    a=rng.uniform(0,6.283);sp=rng.uniform(12,30);d=np.sin(a);pr=1+.55*max(0,d)
    add(t,CX+np.cos(a)*170,CY-20+d*55,np.cos(a)*sp*1.35,d*sp*.62*pr-1.2,48,rng.uniform(160,290)*pr,60,.74,rng.uniform(.25,.95),3+d)
Q.sort(key=lambda q:(q['z'],q['t']))
tex=[fbm(H,int(W*1.5),b,6,s) for b,s in ((5,501),(4,502),(9,503))]
def roll(n,sx): s=int(sx)%(int(W*1.5)-W);return tex[n][:,s:s+W]
def pal(L,warm,cold,glow):
    sh=np.array([.50,.41,.42],np.float32)*(1-cold)+np.array([.64,.57,.53],np.float32)*cold;hi=np.array([.86,.90,.96],np.float32)*(1-cold)+np.array([.88,.87,.86],np.float32)*cold
    l=S(.08,.95,L)[...,None];col=sh*(1-l)+hi*l;return col*(1-glow[...,None]*.75)+glow[...,None]*.75*np.array([.30,.62,1.],np.float32)*(.55+.6*l)
# ---- the many islands (isles.py), made alive, and a slow pull back
from wat import water
P6=next(p for p in ('pictures/6_islands_many.png','6_islands_many.png') if os.path.exists(p));E8=cv2.imread(P6);E=E8.astype(np.float32)/255;EH,EW=E.shape[:2]
ey,ex=np.mgrid[0:EH,0:EW].astype(np.float32);wat=water(E8).astype(np.float32);wat[285:345,0:48]=0;wat*=S(188,200,ey);K=EW/W;HZ=184;FX,FY=650.,392.
sun=np.exp(-((ex-752)/(34+np.clip(ey-HZ,0,None)*.34))**2)*np.exp(-np.clip(ey-HZ,0,None)/150);gz=wat.copy();gz[200:300,690:840]=1;gz[232:268,738:800]=0;gz[205:216,690:712]=0
r2=np.random.default_rng(5);GL=[]
while len(GL)<560:
    x,y=r2.uniform(0,EW-1),198+(r2.random()**1.7)*550
    if gz[int(min(EH-1,y)),int(x)]>.9 and r2.random()<.06+.94*sun[int(min(EH-1,y)),int(x)]: GL.append((x,y,r2.uniform(0,6.28),r2.uniform(2.2,5.0)))
PULL=4.6
def zoom(t): return 1+1.35*(1-min(1,t/PULL))**2.0
def calm(t):
    z=zoom(t);X=FX+(xx*K-FX)/z;Y=FY+(yy*K-FY)/z                  # where every point of the finished picture lies in the painting
    wm=cv2.remap(wat,X,Y,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);d=np.clip((Y-HZ)/(EH-HZ),0,1);fq=.62/(.05+d*1.05)
    dx=wm*(.5+2.6*d)*np.sin(Y*fq*.8+t*2.1+X*.012);dy=wm*(.25+1.2*d)*np.sin(X*.022/(.35+d)+t*1.6+Y*fq*.35);dx+=S(150,60,Y)*(-3.4*t)
    o=cv2.remap(E,X+dx,Y+dy,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
    if z>1.02: o=o+(o-blur(o,1.6))*min(.8,(z-1)*1.1)               # a little sharper while it is enlarged
    m=np.zeros((H,W),np.float32)
    for x,y,ph,sp in GL:
        f=max(0,np.sin(t*sp+ph))**5
        if f>.04:
            u,v=((x-FX)*z+FX)/K,((y-FY)*z+FY)/K;L=(1.6+9*(y-HZ)/(EH-HZ)+2.4*f)*z
            if -20<u<W+20 and 0<v<H: cv2.line(m,(int((u-L)*8),int(v*8)),(int((u+L)*8),int(v*8)),float(f),1,cv2.LINE_AA,3)
    m=cv2.GaussianBlur(m,(0,0),sigmaX=2.0,sigmaY=.55)*1.25+blur(m,3)*.9;sn=cv2.remap(sun,X,Y,cv2.INTER_LINEAR)
    return 1-(1-o.clip(0,1))*(1-(m[...,None]*np.array([.70,.88,1],np.float32)*(.28+.72*sn[...,None])).clip(0,1))
EM=[]
a0,a1=(int(sys.argv[1]),int(sys.argv[2])) if len(sys.argv)>2 else (0,N)
vw=cv2.VideoWriter('6_flood_fx.avi',cv2.VideoWriter_fourcc(*'FFV1'),24,(W,H))
sh=np.random.default_rng(3)
for i in range(N):
    j1,j2=sh.normal(0,1,2);t=i/24
    if i<a0 or i>=a1: continue
    if i<CLEAR: k=int(round(idx[min(i,len(idx)-1)]));im=clean(k).astype(np.float32)/255
    else: im=calm((i-CLEAR)/24)
    cold=S(COVER-8,CLEAR+10,i)
    if i>=kT(34) and i<CALM+30:
        L=np.full((H,W),.5,np.float32);A=np.zeros((H,W),np.float32);cl=S(CLEAR,CALM-4,i)
        for q in Q:
            g=i-q['t']
            if g<0:continue
            u=g/q['life']
            if q['z']==1 and u>1:continue
            e=1-np.exp(-2.6*u);dist=(1-np.exp(-g*.045))/.045
            al=q['al']*S(0,.10,u)*(S(1,.45,u) if q['z']==1 else S(1.05,.45,u) if q['z']==2 else 1)*(1-cl)
            stamp(L,A,q['s'],q['x']+q['vx']*dist,q['y']+q['vy']*dist,q['r0']+(q['r1']-q['r0'])*e,al,q['rot']+q['dr']*g,q['lum'])
        if i<CLEAR and clean.m is not None:                   # Flow's flat steam keeps its place and shape, but gets soft edges and painted light
            mm=S(.18,.92,blur(clean.m,7))*(1-.35*skyw);T0=np.clip(clean.L*.60+.34+(roll(2,i*2)-.5)*.7,0,1);L=np.where(A>.02,L,0)*A+T0*(1-A);A=1-(1-A)*(1-mm)
        dd=np.hypot((xx-CX)/1.45,(yy-CY+60)*1.05);b=S(COVER-14,COVER,i);wall=S(0,.35,b*1.9-dd/640-.25*roll(0,i*1.5)) if b>0 else 0
        T1=roll(0,i*2.2)*.5+roll(1,90+i*1.2)*.5;L=L*(1-wall*(1-A)) + T1*wall*(1-A) if b>0 else L;A=1-(1-A)*(1-wall)
        if cl>0:                                              # clearing: opens from the middle, thin veils stay longest over the water
            nz=roll(1,300+i*2.6)*.6+roll(2,i*4.0)*.4;thr=cl*1.62-.14-.35*np.clip(dd/700,0,1)
            veil=S(-.10,.42,nz-thr+.10);A=np.maximum(A*veil,0);L=L*(1-cl)+(.35+.55*nz)*cl
            A=S(0,1,A)**1.1
        glow=np.exp(-np.hypot((xx-640)/1.5,(yy-470))/115)*S(t0+22,t0+2,i)
        for x,y in VENT: glow=np.maximum(glow,np.exp(-np.hypot(xx-x,(yy-y)*1.1)/26)*S(t0+16,t0,i)*.9)
        A=blur(A,1.2);im=im*(1-A[...,None])+pal(L,0,cold,glow)*A[...,None]
    if i>=CLEAR:                                              # a little low mist drifts on over the far water
        nz=roll(0,120+i*.9);f=S(.50,.95,nz)*S(170,235,yy)*S(420,260,yy)*.20*S(1.35,1.02,zoom((i-CLEAR)/24));im=im*(1-f[...,None])+f[...,None]*np.array([.86,.86,.84],np.float32)
    if i<t0+14:                                               # embers
        for _ in range(4): EM.append([rng.uniform(450,860),rng.uniform(380,470),rng.normal(.4,1.2),-rng.uniform(3,8),rng.uniform(.8,2.0),rng.integers(20,46),0])
    m=np.zeros((H,W),np.float32)
    for q in EM:
        ox,oy=q[0],q[1];q[0]+=q[2]+.6*np.sin(i*.3+q[4]*9);q[1]+=q[3];q[3]*=.985;q[6]+=1;f=max(0,1-q[6]/q[5])
        cv2.line(m,(int(ox*16),int(oy*16)),(int(q[0]*16),int(q[1]*16)),float(f),max(1,int(round(q[4]))),cv2.LINE_AA,4)
    EM=[q for q in EM if q[6]<q[5]]
    if m.any(): add_=((m+blur(m,4)*1.4)*S(COVER-6,t0+8,i))[...,None]*np.array([.16,.52,1],np.float32);im=1-(1-im.clip(0,1))*(1-add_.clip(0,1))
    if i<CLEAR:                                               # shake: from the hit, then when the sea falls into the crater
        a=9*np.exp(-t*1.5)+1.2+4.5*np.exp(-((i-kT(60))/13)**2);a*=S(CLEAR,COVER-6,i);z=1+.03*S(CLEAR,COVER,i)
        sx,sy=np.clip(j1*a,-(z-1)*W/2,(z-1)*W/2),np.clip(j2*a*.8,-(z-1)*H/2,(z-1)*H/2)
        im=cv2.warpAffine(im,np.array([[z,0,W/2*(1-z)+sx],[0,z,H/2*(1-z)+sy]],np.float32),(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
    w=S(17,0,i)
    if w>0: im=im*(1-w)+w*np.array([.97,1,1],np.float32);im=np.where(True,im,im)
    out=(im.clip(0,1)*255+.5).astype(np.uint8);vw.write(out)
    if i==N-1: cv2.imwrite('6_many_islands_end.png',out)
vw.release()
