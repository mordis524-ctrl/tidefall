# shot 8, the giant in the mist: python3 giant.py [look i j k ...]   reads clips/8_giant.mp4, writes 8_giant_fx.avi (or /tmp/w/8_*.png)
import cv2,numpy as np,sys,os
c=cv2.VideoCapture('clips/8_giant.mp4');F=[]
while 1:
    ok,x=c.read()
    if not ok:break
    F.append(x)
H,W=F[0].shape[:2];yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
blur=lambda a,s:cv2.GaussianBlur(a,(0,0),s)
S=lambda a,b,x:(lambda u:u*u*(3-2*u))(np.clip((x-a)/(b-a),0,1))
P=lambda t,p:float(np.interp(t,*zip(*p)))
# ---- time: slow until the first foot lands (picture 57), then as it came from Flow
SLOW=76;LAST=186;idx=[57*i/SLOW for i in range(SLOW)]+list(range(57,LAST));N=len(idx)
B1=SLOW/24;B2=(SLOW+148-57)/24;B3=(SLOW+161-57)/24            # seconds: first foot, second front foot, back foot
dis=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
def src(p):
    a=int(p);f=p-a
    if f<.04:return F[a].astype(np.float32)/255
    g0,g1=(cv2.cvtColor(F[k],cv2.COLOR_BGR2GRAY) for k in (a,a+1));u=dis.calc(g0,g1,None);v=dis.calc(g1,g0,None)
    A=cv2.remap(F[a],xx-f*u[...,0],yy-f*u[...,1],cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
    B=cv2.remap(F[a+1],xx-(1-f)*v[...,0],yy-(1-f)*v[...,1],cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
    return (A*(1-f)+B*f)/255
# ---- what stands in front of the mist: cliffs, forest, beach, sea (the camera never moves)
med=np.median(np.stack(F[20:56:5]),0).astype(np.uint8);hsv=cv2.cvtColor(med,cv2.COLOR_BGR2HSV).astype(np.float32);lum=med.mean(2)/255;sat=hsv[...,1]/255
fg=((((yy>425)&((lum<.60)|(sat>.40)))|((yy>296)&((xx<262)|(xx>1008))&((sat>.36)&(lum<.74)|(lum<.50))))).astype(np.uint8)
fg[530:]=1;fg=cv2.morphologyEx(fg,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)))
n,l,s,_=cv2.connectedComponentsWithStats(fg);fg=(l==l[700,640]).astype(np.uint8)
n,l,s,_=cv2.connectedComponentsWithStats(1-fg);
for k in range(1,n):
    if s[k,4]<900: fg[l==k]=1
t_=cv2.morphologyEx(fg,cv2.MORPH_CLOSE,np.ones((31,31),np.uint8));fg[300:360,:150]=t_[300:360,:150]
FG=blur(fg.astype(np.float32),1.0)
# ---- the place without the giant: the sky and the hills around him, filled in softly. The mist takes its colors from here
def fill(im,m):                                              # push-pull
    P_=[(im*m[...,None],m)]
    while min(P_[-1][1].shape)>4:
        a,w=P_[-1];P_.append((cv2.resize(blur(a,1.2),None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA),cv2.resize(blur(w,1.2),None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA)))
    o=P_[-1][0]/(P_[-1][1][...,None]+1e-6)
    for a,w in P_[-2::-1]:
        o=cv2.resize(o,(w.shape[1],w.shape[0]),interpolation=cv2.INTER_CUBIC);k=np.clip(w,0,1)[...,None];o=(a/(w[...,None]+1e-6))*k+o*(1-k)
    return o
im0=med.astype(np.float32)/255
gi=np.zeros((H,W),np.uint8)
for k in range(0,192,12):                                     # everywhere he ever is, roughly: gray-violet, not warm
    q=F[k].astype(np.float32)/255;gi|=((q[...,2]-q[...,0]<.105)&(q.mean(2)<.84)&(yy>70)&(yy<505)&(xx>150)&(xx<1050)).astype(np.uint8)
gi=cv2.morphologyEx(gi,cv2.MORPH_OPEN,np.ones((5,5),np.uint8));gi=cv2.dilate(cv2.morphologyEx(gi,cv2.MORPH_CLOSE,np.ones((41,41),np.uint8)),np.ones((15,15),np.uint8))
ok_=blur(cv2.erode((1-gi)*(1-cv2.dilate(fg,np.ones((15,15),np.uint8))),np.ones((21,21),np.uint8)).astype(np.float32),9)
BG=fill(blur(im0,2),ok_).clip(0,1);BG=BG*(1-S(330,400,yy))[...,None]+blur(BG,12)*S(330,400,yy)[...,None];AMB=blur(BG,34)
# ---- soft noise
def fbm(h,w,base,o=5,seed=0,g=.52):
    r=np.random.default_rng(seed);a=np.zeros((h,w),np.float32);t=0
    for i in range(o):
        n=max(2,int(base*2**i));m=max(2,int(n*h/w));z=r.random((m+3,n+3)).astype(np.float32);a+=cv2.resize(z,(w,h),interpolation=cv2.INTER_CUBIC)*g**i;t+=g**i
    a/=t;return ((a-a.mean())/a.std()*.18+.5).astype(np.float32)
TW,TH=3200,1100
T1,T2,T3=fbm(TH,TW,9,5,41,.5),fbm(TH,TW,13,5,42,.5),fbm(TH,TW,26,4,43,.5)
TS=fbm(TH,TW,5,5,44,.55)                                      # for the thin strips, pulled long below
smp=lambda T,X,Y:cv2.remap(T,X.astype(np.float32),Y.astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
wx,wy=(smp(T3,xx*.6+k,yy*.6+k)-.5 for k in (100,300))
def billow(X,Y,t,k):                                           # slowly boiling: two layers drifting apart, bent by a third
    a=smp(C1,X+400+k-t*9+40*wx,Y*1.12+200+t*3+40*wy);b=smp(T2,X+900+k-t*15-70*wy,Y*1.2+260+t*5+70*wx);return a*.66+b*.34
def heaps(R,seed):                                            # round heaps with soft creases, like the clouds in the painting
    r=np.random.default_rng(seed);o=np.zeros((TH,TW),np.float32);t=0;ux,uy=np.meshgrid(np.arange(TW,dtype=np.float32),np.arange(TH,dtype=np.float32));q1,q2=fbm(TH,TW,30,3,seed+1)-.5,fbm(TH,TW,30,3,seed+2)-.5
    for a,q in ((1.,R),(.50,R*.52),(.24,R*.27)):
        m=np.full((TH,TW),255,np.uint8);c=int(TW*TH/(q*q*1.5));m[r.integers(0,TH,c),r.integers(0,TW,c)]=0;d=cv2.distanceTransform(m,cv2.DIST_L2,5)/q
        h=np.sqrt(np.clip(1-(d*.92)**2,0,1));h=cv2.remap(h.astype(np.float32),ux+q1*q*1.5,uy+q2*q*1.5,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT);o+=a*blur(h,q*.10);t+=a
    o/=t;return (o-o.mean())/o.std()*.18+.5
C1,C2=heaps(95,71).astype(np.float32),heaps(70,72).astype(np.float32)
LX,LY=9.,-13.                                                # toward the light
def mistcol(n,nl,D):                                          # painted light: cream where it faces the sun, soft mauve in the folds
    l=np.clip(.50+(n-nl)*1.9+(n-.5)*1.15,0,1);l=blur(l.astype(np.float32),2.4)[...,None]
    hi=np.array([.875,.930,.995],np.float32);sh=np.array([.775,.725,.870],np.float32);w=S(1000,300,np.hypot(xx-960,(yy-330)*1.2))[...,None]
    hi=hi*(1-w*.5)+np.array([.80,.925,1.],np.float32)*w*.5
    return AMB*.24+(sh*(1-l)+hi*l)*.76
over=lambda im,D,c:im*(1-D[...,None])+c*D[...,None]
cx1,cy1=782.,476.;cx3,cy3=478.,470.
hx=np.interp(np.arange(W),[0,180,300,360,470,600,720,775,830,900,985,1060,1160,1280],[318,292,262,240,230,236,224,150,106,96,108,160,226,250]).astype(np.float32)[None].repeat(H,0)
r1=np.hypot(xx-cx1,(yy-cy1)*1.25)
def frame(i):
    t=i/24;im=src(idx[i]);k=idx[i];orig=im
    # Flow's curly cartoon puffs out: bright cream in the valley goes back to the clean valley
    # what lies under them comes from the picture just before they show up: his feet stand still then
    for a,b,c0,c1 in ((58,60,80,94),):
        z=S(a,b,k)*S(c1,c0,k)
        if z>0:
            pl=F[a].astype(np.float32)/255;w=S(.012,.05,blur(im.mean(2)-pl.mean(2),1.5));w=(blur(cv2.dilate(w,np.ones((9,9),np.uint8)),4)*1.2).clip(0,1)*z*S(0,32,yy-345-55*S(400,340,xx)-(40 if a>100 else 0))*S(1090,1050,xx)*S(170,200,xx)
            if a==58: w=w*(1-S(96,104,k)*S(540,575,xx)*S(760,725,xx))      # here the next leg is already moving
            im=over(im,w,pl);im=over(im,z*S(425,460,yy)*.7,blur(im,5))
    z=S(160,164,k)                                             # the second time the curls only get melted into soft mist, the legs stay
    if z>0: w=blur(((im.mean(2)>.765)&(im[...,2]-im[...,0]>.045)).astype(np.float32),4)*S(372,398,yy)*S(1090,1050,xx)*S(170,200,xx)*z;im=over(im,w.clip(0,1),blur(im,13))
    z=S(76,88,k)*S(136,124,k)                                  # what is left of the first puffs, far left and far right, melts too
    if z>0: w=blur(((im.mean(2)>.775)&(im[...,2]-im[...,0]>.05)).astype(np.float32),5)*S(345,372,yy)*np.maximum(S(345,300,xx)*S(170,200,xx),S(835,875,xx)*S(1090,1050,xx))*z;im=over(im,(w*1.15).clip(0,1),blur(im,17))
    ex,ey=966+.4*(k-105),266+.1*(k-105)
    if 96<k<115.5:                                             # his eye stays clear of the birds
        q=np.array([[1,0,.4*(k-115)],[0,1,.1*(k-115)]],np.float32);e_=cv2.warpAffine(F[115],q,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)/255
        im=over(im,np.exp(-(((xx-ex)/17)**2+((yy-ey)/12)**2)**2)*S(96,99,k)*S(115.5,113,k),e_)
    # white birds don't cross his face, and the washed-out dark ones don't stay on his body
    if 60<k<186:
        u8=(im.clip(0,1)*255).astype(np.uint8);md=cv2.medianBlur(u8,23).astype(np.float32)/255;l1=im.mean(2);l2=md.mean(2);rb=im[...,2]-im[...,0];gm=S(.13,.07,md[...,2]-md[...,0])
        w=((l1-l2>.045)&(rb<.16)).astype(np.float32)*S(800,860,xx)*S(1010,985,xx)*S(345,325,yy)*S(200,225,yy)*S(60,75,k)*S(140,130,k)
        w=w*(1-np.exp(-(((xx-ex)/17)**2+((yy-ey)/12)**2)**2))
        if k>148: w=np.maximum(w,((l2-l1>.075)&(yy>225)&(yy<430)&(xx>400)&(xx<940)).astype(np.float32)*S(148,156,k))
        w=np.maximum(w,((l2-l1>.085)&(l1<.50)&(np.hypot((xx-ex-8)/62,(yy-ey-4)/42)<1)&(np.hypot((xx-ex)/19,(yy-ey)/11)>1)).astype(np.float32)*S(96,100,k))
        w=blur(cv2.dilate(w,np.ones((5,5),np.uint8)),1.2).clip(0,1)*gm;im=over(im,w,md)
    birds=np.clip((blur(orig.mean(2),7)-orig.mean(2)-.10)*7,0,1)*(orig.mean(2)<.56)*S(80,86,k)*(1-FG)*(yy>P(k,[(80,475),(100,436),(115,395),(130,360),(145,330)]))*S(475,500,xx)*S(170,150,k);birds=blur(birds.astype(np.float32),.6)
    u=t-B1
    if u<.45: im=over(im,S(765,790,xx)*S(1070,990,xx)*S(345,290,yy)*S(.40,.05,u),BG)
    # ---- 1. the bank that hides him: only the peaks look out, so it is a mountain in the mist
    if u<3.2:
        e=max(0,u);push=150*(1-np.exp(-1.5*e));f=np.exp(-r1/520);dx,dy=(xx-cx1)/(r1+60),(yy-cy1)/(r1+60)
        X,Y=xx-dx*push*f*1.5,yy-dy*push*f+22*e
        n=billow(X,Y,t,0);nl=billow(X+LX,Y+LY,t,0);big=smp(T1,X*.55+1500-t*7,Y*.55+120)
        top=hx+ (big-.5)*150-(n-.5)*105+240*S(1.0,3.1,e)*S(1300,200,r1)
        D=S(-20,52,yy-top)*(.92+.2*(n-.4)).clip(0,1);D=np.maximum(D,S(-10,120,yy-top)*.97)
        if e>0:                                              # the step tears it open, first around the leg, then up to the head
            m=(smp(T2,X*.8+60-t*12,Y*.9+300)*.6+big*.4-.5)*1.9+.5+(n-.5)*.35;late=.42*np.exp(-(((xx-890)/150)**2+((yy-215)/105)**2)**2);thr=1.66*np.clip((e-r1/1100-.05-late)/2.1,0,1);D=D*S(0,.30,m+.42-thr)
        D=np.clip(D,0,1);G=S(.25,.9,D)*(1 if e==0 else 1);im=over(im,G,BG);im=over(im,D*.95,mistcol(n,nl,D))
    # ---- 2. thin strips drifting past the body
    X=xx*.42-t*7;a=smp(TS,X+700,yy*2.3+90+8*np.sin(xx/170+t*.3));st=S(.54,.80,a)*(np.exp(-((yy-306)/30)**2)*.55+np.exp(-((yy-372)/26)**2)*.50)*S(130,300,xx)*S(1120,960,xx);im=over(im,st,AMB*.5+.5*np.array([.85,.87,.955],np.float32))
    # ---- 3. the sea of mist in the valley, and the waves the feet throw up
    def wave(b,cx,g,rise):
        q=t-b
        if q<0:return 0,0
        R=60+470*(1-np.exp(-1.25*q));am=(1-np.exp(-9*q))*np.exp(-1.05*q)*g;d=np.abs(xx-cx);return am*rise*S(R+130,R-70,d)*(.62+.38*np.exp(-((d-R*.8)/90)**2)),am*S(R+130,R-70,d)
    h1,a1=wave(B1,cx1,1.,118);h2,a2=wave(B2,802.,.55,80);h3,a3=wave(B3,cx3,1.,118);hh=np.maximum(np.maximum(h1,h2),h3);aa=np.maximum(np.maximum(a1,a2),a3)
    out=sum((np.tanh((xx-cx)/110)*70*(1-np.exp(-1.2*max(0,t-b)))*g for cx,b,g in ((cx1,B1,1),(cx3,B3,1))),0)
    X,Y=xx*1.25-out,yy*1.5+hh*.7;n=billow(X,Y,t*1.25,800);nl=billow(X+LX*.8,Y+LY*.8,t*1.25,800);big=smp(T2,X*.6+300-t*10,Y*.6+500)
    top=452-hh*1.0+(big-.5)*(60+hh*.8)-(n-.5)*(50+hh*.6)
    D=S(-16,52,yy-top)*np.clip(.74+.7*(n-.45)+.35*aa,0,.97);im=over(im,D,mistcol(n,nl,D))
    # ---- in front again: birds, cliffs, forest, sea
    im=over(im,birds*.92,orig);sw=2.6*sum(np.exp(-1.5*max(0,t-b-.12))*np.sin(9*(t-b-.12))*(t>b+.12)*g for b,g in ((B1,1),(B3,.8)))
    fr=orig
    if abs(sw)>.05: q=S(560,470,yy)*FG*(.6+.8*smp(T3,xx,yy));fr=cv2.remap(orig,(xx+q*sw).astype(np.float32),yy,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    im=over(im,FG,fr)
    # ---- 4. a little of it rolls over the treetops toward us after the steps
    for b,cx,g in ((B1,cx1,1.),(B3,cx3,.9)):
        q=t-b-.35
        if q>0:
            yc=478+62*(1-np.exp(-.9*q));n4=billow(xx*1.1,yy*2.0-q*40,t,1500);v=S(.47,.74,n4)*np.exp(-((yy-yc)/(20+16*min(q,2)))**2)*S(430,120,np.abs(xx-cx))*S(0,.7,q)*np.exp(-.75*q)*.62*g;im=over(im,v,mistcol(n4,n4-.03,v))
    # ---- far morning haze over the edge of the forest, very light: ties front and back together
    im=over(im,FG*np.exp(-((yy-470)/34)**2)*.16*S(150,330,xx)*S(1130,950,xx),AMB*.5+.5*np.array([.86,.89,.96],np.float32))
    # camera: a slow push in, and a small heavy bump at each step
    z=1.012+.030*S(0,N/24,t)+.0;sh=sum((np.exp(-4.2*max(0,t-b))*np.sin(27*(t-b))*(t>=b)*g for b,g in ((B1,4.2),(B2,1.4),(B3,3.6))),0.)
    M=np.array([[z,0,660*(1-z)+sh*.3],[0,z,330*(1-z)+sh]],np.float32);im=cv2.warpAffine(im.astype(np.float32),M,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    return im
g8=np.random.default_rng(8)
enc=lambda im:((im+g8.normal(0,.0035,(H,W,1)).astype(np.float32)).clip(0,1)*255+.5).astype(np.uint8)
if __name__=='__main__':
    print(N,N/24,'steps',B1,B2,B3)
    if len(sys.argv)>1 and sys.argv[1]=='look':
        os.makedirs('/tmp/w',exist_ok=True);cv2.imwrite('/tmp/w/8_fg.png',(FG*255).astype(np.uint8));cv2.imwrite('/tmp/w/8_bg.png',(BG*255).astype(np.uint8))
        for i in map(int,sys.argv[2:]): cv2.imwrite(f'/tmp/w/8_{i:03d}.png',enc(frame(i)))
    else:
        vw=cv2.VideoWriter('8_giant_fx.avi',cv2.VideoWriter_fourcc(*'FFV1'),24,(W,H))
        for i in range(N): vw.write(enc(frame(i)))
        vw.release()
