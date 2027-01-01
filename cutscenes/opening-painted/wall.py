# the painted wall, the first 44 s: python3 wall.py [a b out.avi]   or  python3 wall.py look 2.5 7.1 ...  (pictures to /tmp/w/L)
# One long wall with seven paintings side by side. A torch walks along it: real relief, real falloff, gold that shines. What moves in the paint is done per painting (p0 to p6).
import cv2,numpy as np,sys,os
from scipy.interpolate import RBFInterpolator
from times import warp,WSPEAK as SPEAK,WHIT as HIT,WDARK as DARK,WAGAIN as AGAIN,WREAL as REAL   # the wall's own clock, see times.py
cv2.setNumThreads(1)
P='/tmp/w/p/';H,W=756,1344;OW,OH=1280,720;GAP=180;PX=W+GAP;MY=220;CH=H+2*MY;CW=7*PX+600;X0=300
S=lambda a,b,v:(lambda u:u*u*(3-2*u))(np.clip((v-a)/(b-a),0,1))
blur=lambda a,s:cv2.GaussianBlur(a,(0,0),s)
C=lambda r,g,b:np.array([b,g,r],np.float32)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);oy,ox=np.mgrid[0:OH,0:OW].astype(np.float32)
rd=lambda n,f=1:cv2.imread(P+n,f).astype(np.float32)/255
def fbm(h,w,a,b,o,seed,g=.55):
    r=np.random.default_rng(seed);n=sum(cv2.resize(r.random((a*2**k+1,b*2**k+1)).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC)*g**k for k in range(o));return ((n-n.mean())/n.std()).astype(np.float32)
# ---------- the bare wall
rng=np.random.default_rng(11)
n1=fbm(CH,CW,3,28,7,1);n2=fbm(CH,CW,9,90,6,2)
wall=np.ones((CH,CW,3),np.float32)*C(.50,.45,.37)*(1+.13*n1+.05*n2)[...,None]
wh=.9*n1+.5*n2                                              # its height
J=np.zeros((CH,CW),np.float32)                              # old stone blocks under the plaster
for k,y in enumerate(range(20,CH,235)):
    cv2.line(J,(0,y),(CW,y+6),1,3,cv2.LINE_AA)
    for x in range(-200+(k%2)*260,CW,520): cv2.line(J,(x+int(rng.integers(-60,60)),y),(x+int(rng.integers(-60,60)),y+235),1,3,cv2.LINE_AA)
J=cv2.remap(J,np.mgrid[0:CH,0:CW][1].astype(np.float32)+4*n2,np.mgrid[0:CH,0:CW][0].astype(np.float32)+4*n1,cv2.INTER_LINEAR)
wall*=(1-.45*blur(J,1.6))[...,None];wh-=6*blur(J,2.2)
def lines(n,seed,x0,x1,y0,y1,L,w):                          # wandering cracks
    r=np.random.default_rng(seed);m=np.zeros((CH,CW),np.float32)
    for _ in range(n):
        p=np.array([r.uniform(x0,x1),r.uniform(y0,y1)]);a=r.uniform(0,6.28)
        for _ in range(int(r.integers(6,L))):
            a+=r.normal(0,.55);q=p+np.array([np.cos(a),np.sin(a)])*r.uniform(8,26);cv2.line(m,tuple(int(v*8) for v in p),tuple(int(v*8) for v in q),1,w,cv2.LINE_AA,3);p=q
    return m
c=lines(150,3,0,CW,0,CH,22,1);wall*=(1-.5*c)[...,None];wh-=5*blur(c,.8)
# the cracks of the hit run out of the painting over the wall
HX,HY=X0+4*PX+672,MY+405;big=np.zeros((CH,CW),np.float32);r=np.random.default_rng(8)
def branch(p,a,L,w,d=0):
    a0=a
    while L>0:
        a+=r.normal(0,.62)-.25*(a-a0);s=r.uniform(7,24);q=p+np.array([np.cos(a),np.sin(a)*.8])*s;cv2.line(big,tuple(int(v*8) for v in p),tuple(int(v*8) for v in q),1,max(1,int(w)),cv2.LINE_AA,3);L-=s;p=q
        if d<2 and r.random()<.12: branch(p,a+r.choice([-1,1])*r.uniform(.4,1),L*.5,w*.6,d+1)
        w*=.975
for k in range(17): 
    a=k/17*6.283+r.normal(0,.1);branch(np.array([HX+np.cos(a)*560,HY+np.sin(a)*310]),a,r.uniform(420,900),5)
inside=np.zeros((CH,CW),np.float32);inside[MY+26:MY+H-26,X0+4*PX+26:X0+4*PX+W-26]=1;big*=1-blur(inside,9)
cy,cx=np.mgrid[0:CH,0:CW].astype(np.float32);bigd=np.hypot(cx-HX,(cy-HY)*1.2);bigs=blur(big,1.0);del cx,cy
gr=lambda h:(cv2.Sobel(h,cv2.CV_32F,1,0,ksize=3)/8,cv2.Sobel(h,cv2.CV_32F,0,1,ksize=3)/8)
wgx,wgy=gr(blur(wh,1.0));bgx,bgy=gr(-9*blur(big,1.3))
# ---------- fine grain, tiled, for what the pictures are too coarse for
G=1024;q=np.random.default_rng(5).random((G,G)).astype(np.float32);q=np.pad(q,32,mode='wrap');g1=blur(q,1.1);g2=blur(q,3.2);g1,g2=[(a-a.mean())/a.std() for a in (g1,g2)];grain=(g1*.6+g2*.7)[32:-32,32:-32]
ggx,ggy=gr(np.pad(grain,4,mode='wrap'));ggx,ggy=ggx[4:-4,4:-4].copy(),ggy[4:-4,4:-4].copy()
# ---------- the paintings
class Pan:
    def __init__(s,f,slot,seed):
        s.a=rd(f);s.x=X0+slot*PX
        e=np.minimum(np.minimum(xx,W-1-xx),np.minimum(yy,H-1-yy));n=fbm(H,W,8,14,6,seed);s.al=blur(S(5,13,e-9*np.clip(n,-1.2,2.6)),.7)
        l=s.a.mean(2);h=(blur(l,.7)-blur(l,7))*5+np.clip(blur(l,7)-blur(l,40),-.1,.1)*6;s.gx,s.gy=gr(h*s.al*1.6+2.2*blur(s.al,1.5)+.4*n)
        b,g,r=s.a[...,0],s.a[...,1],s.a[...,2];sat=(s.a.max(2)-s.a.min(2))/(s.a.max(2)+.02);s.gold=blur((S(.42,.62,sat)*S(.42,.6,r)*S(.02,.10,r-g)*S(.16,.10,r-g-.14)).astype(np.float32),.8)
        s.sea=blur(S(.015,.05,b-r)*S(.0,.03,b-g+.03),1.4).astype(np.float32)
pan=[Pan('1.png',0,1),Pan('2.png',1,2),Pan('3.png',2,3),Pan('4.png',3,4),Pan('5.png',4,5),Pan('6.png',4,5),Pan('7.png',5,7),Pan('8.png',6,8)]
MV=None
def mv(a,dx,dy):
    global MV
    X,Y=(xx+dx).astype(np.float32),(yy+dy).astype(np.float32);MV=(X,Y) if a.ndim==3 else MV;return cv2.remap(a,X,Y,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
RT=0.                                                       # the film's own time: fire, sparks, dust and water never go into slow motion when a painting is held longer
flick=lambda t:1+.07*np.sin(RT*9.1)+.05*np.sin(RT*17.3+1)+.035*np.sin(RT*31.7+2)
AMB,GLD,RED=C(1,.47,.12),C(1,.84,.45),C(1,.16,.08)
Z3=lambda:np.zeros((H,W,3),np.float32)
def flow(p,t,k=1.):                                         # painted water that starts to move
    t=RT;m=p.sea*k;return m*(2.6*np.sin(yy*.055+t*2.6+xx*.013)+1.4*np.sin(xx*.045-t*2.0)),m*(1.5*np.sin(xx*.037+t*2.2+yy*.02))
# p0 the old world: the ten gold circles light up one after the other
SUNS=[(119,225),(241,185),(362,154),(486,134),(610,120),(748,120),(871,134),(981,155),(1103,185),(1225,225)]
def p0(t):
    p=pan[0];im=mv(p.a,*flow(p,t,1));ad=Z3();a=SPEAK[1]+3.15
    for i,(x,y) in enumerate(SUNS):
        u=t-a-i*.165;k=S(0,.28,u)
        if k<=0: continue
        pop=1+1.1*np.exp(-max(u,0)*4.5);x0,x1,y0,y1=max(0,x-190),min(W,x+190),max(0,y-190),min(H,y+190);X,Y=xx[y0:y1,x0:x1]-x,yy[y0:y1,x0:x1]-y;r=np.hypot(X,Y);th=np.arctan2(Y,X)
        ray=np.clip(np.cos(th*12+t*.5+i),0,1)**6*np.exp(-np.clip(r-32,0,None)/42)*S(30,40,r)
        m=(S(33,30,r)*k)[...,None];im[y0:y1,x0:x1]=im[y0:y1,x0:x1]*(1-m*.8)+m*.8*C(1.0,.70,.20)*(.92+.16*(1-r/60))[...,None]
        ad[y0:y1,x0:x1]+=((S(34,29,r)*.20+np.exp(-np.clip(r-28,0,None)/24)*.34*S(190,120,r)+ray*.34)*k*pop*(.92+.08*np.sin(t*5+i)))[...,None]*C(1,.66,.20)
    return im,ad
def sunglow(x,y,R,k,t):
    r=np.hypot(xx-x,yy-y);th=np.arctan2(yy-y,xx-x);return ((S(R+2,R-2,r)*.45+np.exp(-np.clip(r-R,0,None)/60)*.30+np.clip(np.cos(th*9+t*.4),0,1)**5*np.exp(-np.clip(r-R,0,None)/95)*S(R-2,R+10,r)*.25)*k)[...,None]*GLD
def p1(t):
    p=pan[1];tr=S(330,120,yy)*S(1000,1100,xx)+S(460,200,yy)*S(480,380,xx)
    dx,dy=flow(p,t,1.1);dx=dx+tr*1.6*np.sin(t*1.5+yy*.02);return mv(p.a,dx,dy),sunglow(834,127,37,.30+.70*S(8.3,9.4,t),t)
# p2 the star
SA,SB=(150,42),(352,142);TWR=[(x,y) for x,y in [(96,66),(147,65),(311,132),(232,205),(510,78),(478,191),(631,181),(692,128),(578,214),(412,178),(79,214),(668,45)]]
win3=None
def p2(t):
    global win3
    p=pan[2]
    if win3 is None: win3=blur((p.gold>.25).astype(np.float32)*(yy>365)*(yy<410)*(xx>340)*(xx<615),1.2)
    im=mv(p.a,*flow(p,t,1.2));ad=(blur(win3,7)*.9+win3*.5)[...,None]*AMB*flick(t*1.0)
    for i,(x,y) in enumerate(TWR):
        r=np.hypot(xx[y-40 if y>40 else 0:y+40,max(0,x-40):x+40]-x,yy[y-40 if y>40 else 0:y+40,max(0,x-40):x+40]-y);ad[y-40 if y>40 else 0:y+40,max(0,x-40):x+40]+=(np.exp(-r/5.5)*.55*(.5+.5*np.sin(RT*3.1+i*2.1)))[...,None]*GLD
    u=(t-11.75)/1.15
    if u>0:
        e=min(u,1)**1.25;hx,hy=SA[0]+(SB[0]-SA[0])*e,SA[1]+(SB[1]-SA[1])*e;tl=np.zeros((H,W),np.float32);L=150*min(1,u*3);dx_,dy_=(SB[0]-SA[0])/225.4,(SB[1]-SA[1])/225.4
        for k in range(40):
            a,b=k/40,(k+1)/40;cv2.line(tl,(int((hx-dx_*L*a)*8),int((hy-dy_*L*a)*8)),(int((hx-dx_*L*b)*8),int((hy-dy_*L*b)*8)),float((1-a)**1.6),3 if a<.35 else 2,cv2.LINE_AA,3)
        r=np.hypot(xx-hx,yy-hy);fl=1+.9*S(.9,1.25,u)*np.exp(-max(0,u-1.25)*1.6);cr=np.exp(-np.abs(xx-hx)/2.2-np.abs(yy-hy)/22)+np.exp(-np.abs(yy-hy)/2.2-np.abs(xx-hx)/22)
        ad+=((tl*.9+blur(tl,5)*1.5)+(np.exp(-(r/7)**2)*1.1+np.exp(-r/30)*.55+cr*.8)*fl)[...,None]*C(1,.9,.6)
    return im,ad
# p3 the Demon King and the gods, the way it was made for the first opening (../opening/paint.py)
K=None
def king():
    global K
    src=pan[3].a;hsv=cv2.cvtColor(src,cv2.COLOR_BGR2HSV);g=cv2.cvtColor(src,cv2.COLOR_BGR2GRAY);poly=np.zeros((H,W),np.uint8)
    cv2.fillPoly(poly,[np.array([[322,36],[352,120],[400,120],[436,36],[440,175],[520,190],[560,55],[602,62],[600,110],[548,225],[530,300],[528,400],[500,510],[470,560],[520,665],[440,690],[250,705],[20,720],[20,560],[20,480],[200,330],[300,190],[318,140]])],255)
    d=cv2.morphologyEx(((g<.24)&(poly>0)).astype(np.uint8)*255,cv2.MORPH_CLOSE,np.ones((13,13),np.uint8));n,l,s,_=cv2.connectedComponentsWithStats(d);k=(l==1+s[1:,4].argmax())
    Kk=blur(k.astype(np.float32),2);Ks=blur(cv2.dilate(k.astype(np.uint8),np.ones((41,41))).astype(np.float32),22)
    th=cv2.morphologyEx(g,cv2.MORPH_TOPHAT,np.ones((9,9)));kc=blur((np.clip((th-.07)/.16,0,1)*cv2.erode(k.astype(np.uint8),np.ones((9,9)))).astype(np.float32),.7)
    gp=np.zeros((H,W),np.uint8);cv2.fillPoly(gp,[np.array([[592,604],[632,596],[640,650],[690,680],[735,756],[575,756],[470,756],[470,735],[600,700]])],255);gc=blur((np.clip((.30-g)/.14,0,1)*(gp>0)).astype(np.float32),1.2)
    ey=np.exp(-(((xx-371)/11)**2+((yy-168)/6)**2))+np.exp(-(((xx-400)/11)**2+((yy-168)/6)**2));red=blur((np.clip((hsv[...,1]-.6)/.2,0,1)*(src[...,2]>.6)*(ey>.12)).astype(np.float32),.8)
    K=dict(K=Kk,Ks=Ks,kc=kc,kcg=blur(kc,7)*2.2,gc=gc,gcg=blur(gc,14)*1.6,red=red,redg=blur(red,10)*5,ang=np.arctan2(yy-318,xx-695),rl=np.hypot(xx-695,yy-318),rh=np.hypot(xx-568,yy-88))
def p3(T):
    if K is None: king()
    t=T-13.9;u=t/3.8;Ks=K['Ks'];low=np.clip((yy-230)/420,0,1);left=np.clip((430-xx)/380,0,1);a=Ks*(low**1.5)*(3+15*left)
    dx=a*np.sin(yy*.021-t*2.3+xx*.006)+a*.45*np.sin(yy*.047+t*3.1);dy=a*.5*np.sin(xx*.024+t*2.0);sky=np.clip((330-yy)/230,0,1)*(1-Ks)*np.clip((xx-10)/120,0,1)*np.clip((W-10-xx)/160,0,1)
    dx=dx+sky*(6-18*u);k=1+.035*S(0,1,u);dx=dx+Ks*((380+(xx-380)/k)-xx);dy=dy+Ks*((690+(yy-690)/k)-yy)
    dx,dy=dx.astype(np.float32),dy.astype(np.float32);im=mv(pan[3].a,dx,dy);m=lambda q:mv(K[q],dx,dy);f=1+.12*np.sin(t*9)+.07*np.sin(t*17.3);p_1,p_2,p_3=S(0,.7,t),S(.9,2.2,t),S(1.9,3.1,t)
    rl,rh=K['rl'],K['rh'];ad=(m('red')*.9+m('redg')*.95)[...,None]*RED*p_1*f+(m('kc')*.75+m('kcg')*.42)[...,None]*AMB*(.25*p_1+.75*p_2)*f+((K['gc'])[...,None]*AMB+(K['gcg']*.75)[...,None]*RED)*p_2*f
    ray=np.clip(np.cos(K['ang']*13+t*.55),0,1)**10*np.exp(-rl/210)*np.clip(rl/50,0,1)
    ad+=((np.exp(-(rl/34)**2)*.55+np.exp(-rl/85)*.30)*(1+.18*np.sin(t*3.2))+ray*.30)[...,None]*GLD*(.45+.55*p_2)*(1-.7*K['K'].clip(0,1))[...,None]
    r=np.hypot(xx-1060,yy-347);ad+=((np.exp(-(r/34)**4)*.22+np.exp(-r/70)*.16)*p_2)[...,None]*GLD                     
    ad+=(np.exp(-rh/75)*.75+np.exp(-rh/260)*.28)[...,None]*AMB*p_3*f*(1-.75*K['K'].clip(0,1))[...,None];return im,ad
# p4 the meteor, then the broken land in the same place
ME=None
def p4(t):
    global ME
    if t>=HIT: return broken(t)
    p=pan[4];a=p.a
    if ME is None:
        pts=np.array([(150,150),(250,205),(330,290),(430,318),(540,330),(640,370),(765,412)],np.float32);best=np.full((H,W),1e9,np.float32);al=np.zeros((H,W),np.float32);L=np.r_[0,np.cumsum(np.hypot(*np.diff(pts,axis=0).T))]
        for i in range(6):
            A,B=pts[i],pts[i+1];d=B-A;u=np.clip(((xx-A[0])*d[0]+(yy-A[1])*d[1])/(d@d),0,1);r=np.hypot(xx-A[0]-u*d[0],yy-A[1]-u*d[1]);w=r<best;al[w]=((L[i]+u*(L[i+1]-L[i]))/L[-1])[w];best=np.minimum(best,r)
        rm=np.hypot(xx-765,yy-412);w=np.maximum(S(400,170,rm),al**2.2*S(210,60,best));sk=np.interp(np.arange(W),[0,100,210,300,415,500,590,640,800,870,950,1010,1130,1200,1250,1344],[540,520,492,540,530,565,568,580,585,565,545,565,510,540,535,560]);sk=np.array([sk[max(0,i-25):i+150].min() for i in range(W)],np.float32)[None];w=w*S(0,1,(np.maximum(sk,566*(np.abs(xx-750)<125))-yy)/36);hsv=cv2.cvtColor(a,cv2.COLOR_BGR2HSV)
        fm=S(.40,.62,a[...,1])*S(.55,.72,hsv[...,1])*(hsv[...,0]<45)+S(.62,.8,a[...,2])*S(.3,.45,a[...,1])*(hsv[...,0]<48);fm=blur((np.clip(fm,0,1)*(best<175)*(yy<540)).astype(np.float32),.8)
        hp=np.ones((H,W),np.uint8);cv2.fillPoly(hp,[np.array([[200,40],[480,70],[655,130],[640,160],[625,205],[575,228],[500,245],[440,215],[330,130],[200,120]])],0);w=w*S(0,55,cv2.distanceTransform(hp,cv2.DIST_L2,5))
        ME=dict(w=blur(w.astype(np.float32),4),al=al,best=best,fm=fm,fg=blur(fm,16)*1.5,rm=rm,hot=blur((S(120,90,rm)*S(.16,.08,a.mean(2))).astype(np.float32),1))
    u=np.clip((t-18.4)/(HIT-18.4),0,1);go=-88*(1-u**1.7)+34*S(.86,1,u)**2;w=ME["w"];go=np.float32(go);k=S(200,40,ME['best'])*(1-S(120,90,ME['rm']))*S(560,500,yy)
    X,Y=xx-go*w,yy-go*.5*w                                   # where does every point come from: the weight belongs to the painting, not to the screen
    for _ in range(16): X,Y=X.astype(np.float32),Y.astype(np.float32);q=cv2.remap(w,X,Y,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);X=X-.42*(X+go*q-xx);Y=Y-.42*(Y+go*.5*q-yy)
    dx=(X-xx)+k*(5*np.sin(ME['al']*26-t*11+yy*.02)+2.5*np.sin(ME['al']*50-t*17));dy=(Y-yy)+k*(4*np.sin(ME['al']*30-t*12.5+1))
    dx,dy=dx.astype(np.float32),dy.astype(np.float32);im=mv(a,dx,dy);f=1+.16*np.sin(t*13)+.10*np.sin(t*23.1);h=.55+1.0*u**2;rm=mv(ME['rm'],dx,dy)
    ad=(mv(ME['fm'],dx,dy)*.42+mv(ME['fg'],dx,dy)*.50)[...,None]*AMB*f*h+(mv(ME['hot'],dx,dy)*(.15+.85*u))[...,None]*C(1,.38,.08)*f
    ad+=(np.exp(-np.clip(rm-95,0,None)/150)*(.10+.34*u**2))[...,None]*C(1,.34,.10)*f
    ad+=(S(470,620,yy)*np.exp(-((xx-790)/420)**2)*.26*u**2*a.mean(2))[...,None]*AMB*3*f                                # the land below catches the fire
    return im,ad
BR=None
def broken(t):
    global BR
    p=pan[5]
    if BR is None:
        ck=blur((rd('6_cracks.png',0)>.5).astype(np.float32),.7);a=p.a;hsv=cv2.cvtColor(a,cv2.COLOR_BGR2HSV);fi=blur((S(.55,.75,hsv[...,1])*S(.35,.6,a[...,2])*(hsv[...,0]<42)*(yy>165)).astype(np.float32),.8);rc=np.hypot(xx-672,(yy-405)*1.25)
        BR=dict(ck=ck,ckg=blur(ck,9)*1.6,fi=fi,fg=blur(fi,22)*1.3,rc=rc+55*fbm(H,W,8,14,4,77),b=rd('6_before.png'),r0=rc)
    u=t-HIT;R=150+1050*np.clip(u/.95,0,1)**.8;k=S(R,R-90,BR['rc']);im=BR['b']*(1-k[...,None])+p.a*k[...,None];edge=np.exp(-((BR['rc']-R+45)/70)**2)*(u<1.3)
    f=1+.13*np.sin(t*11)+.08*np.sin(t*19.7);cool=np.exp(-np.clip(u-.35,0,None)*.95);ad=(BR['ck']*k*(.95*edge+.80*cool)*S(900,250,BR['rc'])**.5)[...,None]*AMB*f+(BR['ckg']*k*(.45*edge+.34*cool))[...,None]*C(1,.34,.08)*f
    ad+=(BR['fi']*.40+BR['fg']*.55)[...,None]*AMB*f*(.35+1.1*np.exp(-u*1.5));return im,ad
# p5 the wave
WV=None
def p5(t):
    global WV
    p=pan[6]
    if WV is None:
        m=np.zeros((H,W),np.uint8);cv2.fillPoly(m,[np.array([[380,640],[560,620],[680,520],[725,400],[690,320],[600,275],[510,390],[420,365],[395,290],[420,230],[470,140],[600,80],[760,60],[900,90],[1010,190],[1180,370],[1344,420],[1344,756],[200,756]])],255);w=blur(m.astype(np.float32)/255,14)
        ho=blur(((p.a[...,2]>.55)&(p.a[...,1]>.42)&(p.a[...,0]<.42)&(yy>440)&(yy<605)&(xx<680)&(m==0)).astype(np.float32),.8);lo=S(600,680,yy)*S(700,400,xx);WV=dict(w=w,ho=ho,hg=blur(ho,8)*2.4,up=np.clip((640-yy)/560,0,1)*w,sea=np.maximum(w,lo))
    w=WV['w'];lean=10*S(25.4,28.6,t);q=WV['sea'];cv=(xx*.012+yy*.02)
    dx=(WV['up']**1.3*lean*1.9+q*(3.2*np.sin(cv*2.2-t*3.1)+1.8*np.sin(yy*.05+t*2.3))).astype(np.float32);dy=(-WV['up']**1.3*lean*.5+q*(2.8*np.sin(xx*.021+t*2.4)+1.2*np.sin(xx*.05-t*3.2))).astype(np.float32)
    im=mv(p.a,dx,dy);im=im*(1+.10*WV['sea'][...,None]*C(-.9,.25,.9));ad=Z3();tb=SPEAK[6]+1.5                                                                            # "Tidefall": the windows go out, one after the other
    for x0,x1,t0 in [(530,690,tb),(345,520,tb+.28),(200,345,tb+.52),(0,200,tb+.80)]:
        s=slice(max(0,x0-10),x1);ad[:,s]+=((WV['ho']*.75+WV['hg']*.55)[:,s]*(1-S(0,.22,t-t0)))[...,None]*AMB*flick(t*1.4+x0);h=(WV['ho'][:,s]*S(0,.22,t-t0))[...,None];im[:,s]=im[:,s]*(1-h*.72)
    l=p.a.mean(2);gl=np.clip(np.sin(cv*3.0-t*4.2+3*l)-.55,0,1)*2.2*S(.30,.55,l)*w;ad+=(mv(gl.astype(np.float32),dx,dy)*.10)[...,None]*C(.62,.88,1)
    return im,ad
def p6(t):
    p=pan[7];k=.5+1.0*S(29,31,t);return mv(p.a,*flow(p,t,k)),Z3()
ANIM=[p0,p1,p2,p3,p4,p5,p6]
# ---------- camera: time, painting, x, y in it, zoom (screen points for one painting point; .955 = the whole painting)
F=.958
CAM=[(0,0,560,500,1.42),(1.2,0,585,480,1.40),(4.7,0,672,384,1.0),(6.75,0,672,376,F),(7.65,1,620,415,1.10),(10.15,1,760,418,1.16),(11.1,2,690,360,1.0),(13.15,2,560,330,1.12),(14.05,3,470,262,1.42),(16.5,3,672,378,F),(17.15,3,676,378,F),(18.05,4,520,300,1.14),(HIT-.02,4,800,425,1.34)]
CAM2=[(HIT,4,690,410,1.16),(HIT+.55,4,672,385,.86),(AGAIN-.06,4,672,380,.82)]
CAM3=[(AGAIN-.05,5,700,370,1.20),(28.15,5,672,378,F+.02),(29.05,6,672,378,F),(40,6,672,378,F)]
def path(tab,t):
    ts=[c[0] for c in tab];v=np.array([(X0+c[1]*PX+c[2],MY+c[3],c[4]) for c in tab],float);i=int(np.clip(np.searchsorted(ts,t,'right')-1,0,len(ts)-2));u=S(ts[i],ts[i+1],t);return v[i]*(1-u)+v[i+1]*u
def cam(t): return path(CAM if t<HIT else CAM2 if t<AGAIN-.055 else CAM3,t)
# ---------- the torch: time, painting, x, y, how bright, how far it reaches
TOR=[(0,0,560,640,0,420),(.35,0,560,640,0,420),(.75,0,560,620,1.15,430),(2.6,0,690,540,1.2,640),(4.4,0,672,420,1.10,980),(6.7,0,900,420,1.10,1000),(7.5,1,300,470,1.12,700),(8.9,1,700,500,1.15,900),(10.2,1,1080,480,1.25,900),(10.95,2,980,430,1.15,560),(12.0,2,700,360,1.2,620),(13.2,2,480,330,1.2,640),(14.0,3,330,420,1.15,470),(15.6,3,640,420,1.35,860),(17.1,3,800,420,1.35,980),(18.0,4,420,330,1.1,560),(21.0,4,700,440,1.15,720),(HIT,4,760,470,1.15,800),(HIT+.5,4,672,470,1.0,820),(HIT+1.1,4,672,500,.7,760),(DARK,4,672,540,0,600),(AGAIN,5,300,640,0,420),(AGAIN+.35,5,360,600,1.5,560),(26.9,5,600,480,2.05,800),(28.2,5,800,430,2.0,900),(29.0,6,420,480,1.15,700),(30.2,6,672,420,1.25,900),(31.5,6,690,330,1.5,1200),(33.5,6,690,260,1.6,1500),(40,6,690,260,1.6,1500)]
def torch(t):
    ts=[c[0] for c in TOR];i=int(np.clip(np.searchsorted(ts,t,'right')-1,0,len(ts)-2));u=S(ts[i],ts[i+1],t);a,b=[np.array([X0+c[1]*PX+c[2],MY+c[3],c[4],c[5]],float) for c in (TOR[i],TOR[i+1])];v=a*(1-u)+b*u
    v[0]+=7*np.sin(RT*5.3)+4*np.sin(RT*11.9);v[1]+=6*np.sin(RT*6.1+1)+4*np.sin(RT*13.7);return v
# ---------- from the painted islands to the real ones: the same places in both pictures
PA=np.array([(677,152),(385,216),(962,216),(0,217),(1344,217),(575,350),(470,400),(545,450),(740,462),(875,410),(785,350),(525,274),(892,268),(140,300),(110,440),(1240,340),(1062,445),(1275,500),(300,620),(1075,620),(820,685),(587,553),(0,756),(1344,756),(672,756),(0,0),(1344,0),(672,0)],float)
RE=np.array([(620,153),(500,182),(800,182),(0,180),(1280,180),(510,305),(330,370),(495,455),(750,450),(905,385),(745,300),(325,238),(875,242),(100,312),(100,445),(1150,300),(1080,480),(1215,490),(225,570),(900,600),(620,655),(515,512),(0,720),(1280,720),(640,720),(0,0),(1280,0),(640,0)],float)
gy_,gx_=np.mgrid[0:OH+1:24,0:OW+1:32].astype(float);GP=np.c_[gx_.ravel(),gy_.ravel()]
def warpgrid(src,dst):                                      # for every screen point: where to look in the picture
    f=RBFInterpolator(src,dst,kernel='thin_plate_spline',smoothing=30)(GP).reshape(*gx_.shape,2).astype(np.float32);M=np.array([[1/32.,0,0],[0,1/24.,0]]);return [cv2.remap(f[...,k],ox/32,oy/24,cv2.INTER_LINEAR) for k in (0,1)]
cap=None;RF={}
def real(j):
    global cap
    if not RF:
        cap=cv2.VideoCapture('../opening/parts/7_sunrise.mp4');k=0
        while 1:
            ok,f=cap.read()
            if not ok: break
            if k>=40: RF[k]=f
            k+=1
    j=float(np.clip(j,40,238.9));a=int(j);u=j-a;x=RF[a].astype(np.float32)/255;return x if u<.02 else x*(1-u)+RF[a+1].astype(np.float32)/255*u
RN=fbm(OH,OW,6,10,5,33)
# ---------- sparks, dust, falling plaster
rs=np.random.default_rng(21)
EMB=[dict(t0=rs.uniform(.5,42),x=rs.normal(0,90),y=rs.normal(40,40),vx=rs.normal(0,16),vy=-rs.uniform(45,130),l=rs.uniform(.7,1.7),r=rs.uniform(.7,1.7),p=rs.uniform(0,6)) for _ in range(520)]
MOT=[(rs.uniform(0,OW),rs.uniform(0,OH),rs.uniform(-9,9),rs.uniform(-10,4),rs.uniform(.6,1.5),rs.uniform(0,6)) for _ in range(90)]
CHP=[dict(t0=HIT+rs.uniform(0,.7),x=rs.uniform(0,OW),y=rs.uniform(-60,OH*.7),vx=rs.normal(0,40),vy=rs.uniform(-60,60),r=rs.uniform(1.5,7.5),a=rs.uniform(0,6),w=rs.normal(0,6),s=rs.uniform(.25,.62)) for _ in range(150)]
def frame(rt):
    global RT
    RT=rt;t=float(warp(rt))
    cx,cyy,z=cam(t);sh=0
    if t>=HIT: sh=17*np.exp(-(t-HIT)*3.0)
    elif t>21.5: sh=1.8*S(21.5,HIT,t)
    i=int(t*24+.5);r_=np.random.default_rng(i);cx+=sh*r_.normal()*.6/z;cyy+=sh*r_.normal()*.6/z;cx+=1.5*np.sin(t*.9);cyy+=1.2*np.sin(t*1.3)
    wx=((ox-OW/2)/z+cx).astype(np.float32);wy=((oy-OH/2)/z+cyy).astype(np.float32);mo=S(REAL,REAL+2.3,t) if t>REAL-.01 else 0
    if t>28.2:
        now=(1-mo)*np.c_[(X0+6*PX+PA[:,0]-cx)*z+OW/2,(MY+PA[:,1]-cyy)*z+OH/2]+mo*RE
        if mo>0: a,b=warpgrid(now,PA);wx,wy=a+X0+6*PX,b+MY
    get=lambda a,I=cv2.INTER_LINEAR:cv2.remap(a,wx,wy,I,borderMode=cv2.BORDER_REPLICATE)
    col=get(wall);gx,gy=get(wgx),get(wgy);gold=np.zeros((OH,OW),np.float32);em=np.zeros((OH,OW,3),np.float32)
    lo,hi=wx.min(),wx.max()
    for s in range(7):
        x0=X0+s*PX
        if hi<x0 or lo>x0+W: continue
        im,ad=ANIM[s](t);p=pan[[0,1,2,3,4,6,7][s]] if not(s==4 and t>=HIT) else pan[5];mx,my=wx-x0,wy-MY
        g=lambda a,I=cv2.INTER_LINEAR:cv2.remap(a,mx,my,I,borderMode=cv2.BORDER_CONSTANT,borderValue=0)
        al=g(p.al)[...,None];a3=al[...,0];im=cv2.remap(im.astype(np.float32),mx,my,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).clip(0,1);col=col*(1-al)+im*al;pgx,pgy=[cv2.remap(q_,MV[0],MV[1],cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT) for q_ in (p.gx,p.gy)] if s in (3,4,5) and not(s==4 and t>=HIT) else (p.gx,p.gy);gx=gx*(1-a3)+g(pgx);gy=gy*(1-a3)+g(pgy);gold=gold+g(p.gold)*a3;em+=g(ad.astype(np.float32))*al
    if 17<t<AGAIN:
        if t>=HIT:
            d=get(bigd);R=450+1300*np.clip((t-HIT-.05)/.8,0,1)**.8;k=S(R,R-60,d);b=get(bigs)*k;col=col*(1-.80*b[...,None]);gx+=get(bgx)*k;gy+=get(bgy)*k;e=b*np.exp(-np.clip(t-HIT-.15,0,None)*2.3)*S(1100,350,d);em+=(e+blur(e,7)*1.2)[...,None]*AMB*.8
    gs=1.45;gxf=cv2.remap(ggx,(wx*gs)%G,(wy*gs)%G,cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP);gyf=cv2.remap(ggy,(wx*gs)%G,(wy*gs)%G,cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP);gf=cv2.remap(grain,(wx*gs)%G,(wy*gs)%G,cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP)
    flat=1-S(.15,.8,mo);nx,ny=-(gx*1.05+gxf*.30)*flat,-(gy*1.05+gyf*.30)*flat;il=1/np.sqrt(nx*nx+ny*ny+1);col=col*(1+.030*gf*flat)[...,None]
    def light(x,y,h,R):
        lx,ly=x-wx,y-wy;d2=lx*lx+ly*ly;l=1/np.sqrt(d2+h*h);return np.clip((nx*lx+ny*ly+h)*il*l,0,1)*1.10/(1+d2/(R*R))**1.25,lx*l,ly*l,h*l
    tx,ty,ti,tr=torch(t);f=flick(t) if t<REAL else 1+(flick(t)-1)*flat
    D,lx,ly,lz=light(tx,ty,250,tr*1.05);near=D[...,None]*ti*f
    gr_=col.mean(2,keepdims=True);vivid=gr_+(col-gr_)*(1+.34*np.clip(near,0,1.1));dw=float(S(28.5,29.6,t));vivid=vivid+(vivid-vivid.mean(2,keepdims=True))*.30*dw;out=vivid*(near*(C(1.17,1.01,.84)*(1-dw)+C(1.06,1.03,1.02)*dw)+C(.052,.056,.080)*(1.0 if t>.4 else S(0,.4,t)*.6+.4))
    hz=lz+1;hl=1/np.sqrt(lx*lx+ly*ly+hz*hz);sp=np.clip((nx*1.7*lx+ny*1.7*ly+hz)*hl/np.sqrt((nx*nx+ny*ny)*2.9+1),0,1)
    out+=(gold*(sp**26)*near[...,0]*.5)[...,None]*GLD+((sp**60)*near[...,0]*.05*flat)[...,None]*C(1,.9,.7)
    if 17.9<t<HIT:                                          # the meteor lights the wall, then the crater does
        u=S(18.4,HIT,t);D2,*_=light(X0+4*PX+650+120*u,MY+360+60*u,160,330+200*u);out+=vivid*(D2*(.25+.75*u*u)*f)[...,None]*C(1.1,.50,.16)
    if HIT<=t<AGAIN:
        u=t-HIT;D2,*_=light(HX,HY+20,150,420);k=(1.5*np.exp(-u*1.6)+.42*S(1.75,1.2,u))*(1+.12*np.sin(t*13));out+=vivid*(D2*k)[...,None]*C(1.15,.48,.13);em*=.10+.90*S(AGAIN-.10,DARK-.35,t)
    dim=np.clip(.35+near*.8,0,1) if t<HIT else 1
    em=em*dim;out=1-(1-np.clip(out,0,1.0)*.985)*(1-np.clip(em,0,.97)) if out.max()<=1 else 1-np.clip(1-np.minimum(out,.72)-.28*(1-np.exp(-np.clip(out-.72,0,None)/.28)),0,1)*(1-np.clip(em,0,.97))
    # sparks from the torch, dust in its light
    s1=np.zeros((OH,OW),np.float32);sx,sy=(tx-cx)*z+OW/2,(ty-cyy)*z+OH/2
    if ti>.1 and mo<.9:
        for e in EMB:
            u=RT-e['t0']
            if 0<u<e['l']:
                px,py=sx+e['x']+e['vx']*u+10*np.sin(u*5+e['p']),sy+e['y']+e['vy']*u
                if 0<px<OW and 0<py<OH: cv2.circle(s1,(int(px*8),int(py*8)),int(e['r']*8),float(np.sin(np.pi*u/e['l'])*(.7+.3*np.sin(RT*21+e['p']))),-1,cv2.LINE_AA,3)
        for a in MOT:
            px,py=(a[0]+a[2]*RT-cx*z*.25)%OW,(a[1]+a[3]*RT)%OH;cv2.circle(s1,(int(px*8),int(py*8)),int(a[4]*8),float(.22*(.5+.5*np.sin(RT*1.7+a[5]))*min(1,D[int(py),int(px)]*ti)),-1,cv2.LINE_AA,3)
        g=((s1+blur(s1,3)*1.4)*(1-mo))[...,None]*C(1,.66,.28);out=1-(1-out.clip(0,1))*(1-g.clip(0,1))
    if HIT<=t<AGAIN:
        u=t-HIT;du=np.exp(-u*1.1)*S(0,.25,u)*.16*(1+.35*cv2.remap(RN,(ox*.8+t*40)%(OW-1),(oy*.8+u*60)%(OH-1),cv2.INTER_LINEAR));l=np.clip(ti*.8+np.exp(-u*1.8),0,1);out=out+(du*l)[...,None]*C(.9,.68,.45)
        for c_ in CHP:
            v=t-c_['t0']
            if v>0:
                px,py=c_['x']+c_['vx']*v,c_['y']+c_['vy']*v+700*v*v
                if -20<py<OH+20:
                    an=c_['a']+c_['w']*v+np.array([0,1.3,2.4,3.5,4.9]);q=np.c_[px+np.cos(an)*c_['r']*np.array([1,.8,1.1,.7,.95]),py+np.sin(an)*c_['r']*np.array([1,.9,.7,1,.8])];cv2.fillPoly(out,[(q*8).astype(np.int32)],tuple(float(v_) for v_ in C(.85,.72,.55)*c_['s']*l),cv2.LINE_AA,3)
        fl=min(1,np.exp(-u*11)*1.5);out=1-(1-out.clip(0,1))*(1-fl*C(1,.86,.58))
    if t>HIT-.16 and t<HIT: u=S(HIT-.16,HIT,t);out=1-(1-out.clip(0,1))*(1-u*.75*C(1,.82,.55))
    # a slow shutter while the camera runs along the wall
    if abs(t-HIT)>.6 and abs(t-AGAIN)>.2:
        v=(cam(t+.02)[0]-cam(t-.02)[0])/.04*z/24*.5;k=int(abs(v))|1
        if k>=3: out=cv2.blur(out.astype(np.float32),(k,1))
    vx,vy=np.linspace(-1,1,OW)[None],np.linspace(-1,1,OH)[:,None];out=out*(1-.26*(1-mo)*np.clip(vx**2*.8+vy**2*.7-.35,0,1))[...,None]
    if mo>0 or t>REAL-.4:                                   # the light from the horizon turns paint into the world
        if t<REAL+2.9:
            a,b=warpgrid(now,RE);rl=cv2.remap(real((2.15+(t-REAL)*1.02)*24),a,b,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
            r=np.hypot((ox-690)/1.25,(oy-200)*1.1)+42*RN;R=-120+1050*np.clip((t-REAL+.3)/2.7,0,1)**1.15;k=S(R,R-170,r)[...,None];ed=np.exp(-((r-R+70)/62)**2)*S(REAL-.3,REAL+.3,t)*S(REAL+2.9,REAL+2.3,t);out=out*(1-k)+rl*k;out=1-(1-out.clip(0,1))*(1-(ed*.52)[...,None]*C(1,.85,.52))
        else: out=real((2.15+(t-REAL)*1.02)*24)
    return (out.clip(0,1)*255+.5).astype(np.uint8)
if __name__=='__main__':
    a=sys.argv[1:]
    if a and a[0]=='look':
        os.makedirs('/tmp/w/L',exist_ok=True)
        for t in map(float,a[1:]): cv2.imwrite(f'/tmp/w/L/{t:06.2f}.jpg',frame(t))
    else:
        i0,i1=int(a[0]),int(a[1]);vw=cv2.VideoWriter(a[2],cv2.VideoWriter_fourcc(*'FFV1'),24,(OW,OH))
        for i in range(i0,i1): vw.write(frame(i/24))
        vw.release()
