# shot 9, the dark ruin: python3 ruin.py [look i j k ...]   reads pictures/9_ruin_flow.png, writes 9_ruin_fx.avi (or /tmp/w/9_*.png)
# One still picture, lit again in here: every picture point gets a rough place in the room (X right, Y up, Z away, meters), then sun beam, gold light, shadows, dust
import cv2,numpy as np,sys,os
im=cv2.imread('pictures/9_ruin_flow.png');H,W=im.shape[:2];yy,xx=np.mgrid[0:H,0:W].astype(np.float32);OW,OH=1280,720;N=156
blur=lambda a,s:cv2.GaussianBlur(a,(0,0),s)
S=lambda a,b,x:(lambda u:u*u*(3-2*u))(np.clip((x-a)/(b-a),0,1))
over=lambda i,D,c:i*(1-D[...,None])+c*D[...,None]
col=lambda r,g,b:np.array([b,g,r],np.float32)
# ---- the room
f,cx,cy,CAM,CEIL=900.,672.,345.,1.6,1.52
poly=lambda *p:cv2.fillPoly(np.zeros((H,W),np.uint8),[np.array(p,np.int32)],1)
floor=np.where(yy>cy+1,f*CAM/np.maximum(yy-cy,1),99);ceil=np.where(yy<cy-1,f*CEIL/np.maximum(cy-yy,1),99)
Z=np.minimum(np.minimum(floor,ceil),np.minimum(4.6*f/np.maximum(np.abs(xx-cx),1),13.7)).astype(np.float32)
for p,z in (((505,240),(545,240),(545,465),(500,465)),11.),(((800,240),(842,240),(850,470),(798,470)),11.),(((418,172),(482,172),(500,188),(500,200),(490,203),(487,212),(486,440),(502,498),(425,498),(436,440),(436,215),(432,200),(418,180)),9.2),(((860,172),(925,172),(925,186),(914,190),(910,210),(907,330),(907,470),(860,470),(859,212),(852,200),(845,198),(845,186)),9.2),(((288,56),(388,56),(415,92),(415,103),(401,108),(396,126),(392,135),(392,505),(412,555),(298,555),(315,505),(315,130),(312,110),(306,88),(288,81)),6.9),(((955,56),(1057,56),(1057,82),(1037,88),(1034,108),(1027,130),(1027,330),(952,330),(951,130),(944,118),(942,108),(928,103),(928,92)),6.9),(((78,0),(210,0),(203,590),(205,640),(205,690),(25,690),(25,625),(65,610),(80,560)),4.4),(((1140,0),(1262,0),(1265,560),(1290,615),(1316,630),(1316,685),(1100,685),(1100,620),(1125,590),(1140,560)),4.25):
    Z[poly(*p)>0]=z
def cut(x0,y0,x1,y1,it=6):
    m=np.zeros((H,W),np.uint8);cv2.grabCut(im,m,(x0,y0,x1-x0,y1-y0),np.zeros((1,65)),np.zeros((1,65)),it,cv2.GC_INIT_WITH_RECT);return ((m==1)|(m==3)).astype(np.uint8)
yb=602+(xx-665)*.226;yt=503+(xx-768)*.146;q=np.clip((yb-yy)/(yb-yt),0,1)
st=poly((769,503),(768,522),(736,529),(733,546),(699,552),(698,570),(666,578),(664,600),(730,617),(857,647),(963,674),(983,673),(1020,657),(1050,632),(1117,592),(1138,570),(1141,500),(1087,493),(875,486))
hs=.53*q;zs=f*(CAM-hs)/np.maximum(yy-cy,60);side=poly((1052,543),(1138,517),(1138,570),(1117,592),(1050,632),(1020,657),(983,673),(972,673),(972,652),(1000,634),(1002,613),(1028,600),(1028,583),(1052,567));Z[st>0]=np.clip(zs,4.2,6.2)[st>0]
chest=poly((876,425),(910,420),(905,330),(1075,326),(1098,342),(1108,372),(1088,428),(1086,506),(1022,524),(876,502));chest=((cut(870,320,1112,528)|poly((880,430),(1084,430),(1084,502),(1022,520),(880,498)))&cv2.dilate(chest,np.ones((7,7),np.uint8))).astype(np.uint8);c_,_=cv2.findContours(chest,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);c_=[max(c_,key=cv2.contourArea)];chest=cv2.drawContours(np.zeros_like(chest),c_,-1,1,-1);Z[chest>0]=5.45
hs_=cv2.cvtColor(im,cv2.COLOR_BGR2HSV).astype(np.float32);gold=blur(((hs_[...,0]>15)&(hs_[...,0]<32)&(hs_[...,1]>105)&(hs_[...,2]>95)&(((yy<430)&(yy>375)&(xx>895)&(xx<1072))|((yy>485)&(yy<690)&(xx>700)&(xx<1110)))).astype(np.float32),1.1)
gem=blur(((hs_[...,0]>92)&(hs_[...,0]<128)&(hs_[...,1]>80)&(yy>388)&(yy<412)&(xx>990)&(xx<1032)).astype(np.float32),.7)
OBJ=[]                                                          # the things of the ones who came before
SH=cut(150,528,270,682);HM=[(74,628,150,716),(243,650,320,728),(418,566,482,630)]
sw=poly((253,476),(272,474),(276,508),(299,512),(299,524),(282,528),(318,628),(314,636),(306,634),(270,532),(256,534),(254,524),(268,512))|poly((358,488),(376,488),(374,520),(382,530),(380,540),(364,536),(346,622),(338,628),(334,622),(350,534),(338,526),(340,516),(360,518))
for m,z in [(SH,4.6),(sw,5.0)]+[(cut(*r),f*CAM/(r[3]-10-cy)) for r in HM]: c_,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);m=cv2.drawContours(np.zeros_like(m),c_,-1,1,-1);OBJ.append(m);Z[m>0]=z
obj=np.clip(sum(OBJ),0,1).astype(np.uint8)
Z=cv2.medianBlur(Z,3);PX,PY=(xx-cx)*Z/f,(cy-yy)*Z/f
# ---- rough normals: floor and steps up, walls to the hall, round things from their outline, plus the painted relief
g=blur(cv2.cvtColor(im,cv2.COLOR_BGR2GRAY).astype(np.float32)/255,1.4);gx,gy=cv2.Sobel(g,cv2.CV_32F,1,0)*.5,cv2.Sobel(g,cv2.CV_32F,0,1)*.5
flat=((np.abs(Z-floor)<.02)|((st>0)&(side==0))).astype(np.float32);NX=np.zeros((H,W),np.float32)
for a,b,c in ((78,205,4.4),(315,393,6.9),(432,490,9.2),(505,545,11),(1140,1265,4.25),(950,1030,6.9),(860,905,9.2),(803,842,11)):
    k=np.abs(Z-c)<.01;NX[k]=np.clip((xx-(a+b)/2)/((b-a)/2),-.95,.95)[k]
for m in OBJ:
    d=cv2.distanceTransform(m,cv2.DIST_L2,5);s=max(3,d.max()*.45);e=blur(m.astype(np.float32),s);k=m>0;NX[k]=np.clip(-cv2.Sobel(e,cv2.CV_32F,1,0)*s*.55,-.9,.9)[k]
NX[(Z<13)&(flat==0)&(NX==0)&(xx<300)]=.8;NX[(Z<13)&(flat==0)&(NX==0)&(xx>1200)]=-.8;NX[(side>0)&(chest==0)]=.75;NX[poly((1026,432),(1088,426),(1088,506),(1024,524))>0]=.75;NX[chest*(NX==0)>0]=0
# ---- light
A=(im.astype(np.float32)/255)**2.2;A=over(A,np.clip(gold,0,1),A*col(1.25,1.05,.7))
C0=np.array([0,CEIL,5.6]);TG=np.array([(978-cx)*5.45/f,(cy-440)*5.45/f,5.45]);DIR=(TG-C0)/np.linalg.norm(TG-C0);LEN=np.linalg.norm(TG-C0);G=np.array([(985-cx)*5.4/f,(cy-405)*5.4/f+.12,5.2])
U=np.cross(DIR,[0,0,1]);U/=np.linalg.norm(U);V=np.cross(DIR,U)
def axis(x,y,z):                                                # place along the beam, and sideways of it
    a=(x-C0[0],y-C0[1],z-C0[2]);return [a[0]*v[0]+a[1]*v[1]+a[2]*v[2] for v in (DIR,U,V)]
def march(L,parallel,n=34,reach=1.6,th=.55):                    # shadows: walk from the point to the light, is something in front?
    o=np.zeros((H,W),np.float32)
    lx,ly,lz=(-L[0],-L[1],-L[2]) if parallel else (L[0]-PX,L[1]-PY,L[2]-Z)
    d=np.sqrt(lx*lx+ly*ly+lz*lz) if not parallel else 1.
    r=np.random.default_rng(3).random((H,W)).astype(np.float32)
    for i in range(n):
        s=(.05+reach*((i+r)/n)**1.4);k=s/d;x,y,z=PX+lx*k,PY+ly*k,Z+lz*k;u,v=cx+x*f/z,cy-y*f/z
        w=cv2.remap(Z,u.astype(np.float32),v.astype(np.float32),cv2.INTER_NEAREST,borderMode=cv2.BORDER_CONSTANT,borderValue=99);o=np.maximum(o,((z-w>.05)&(z-w<th)&(s<d*.93)).astype(np.float32)*(1-.5*i/n))
    return blur(cv2.medianBlur(o,5),1.6)
SS=march(DIR,True,reach=.9);SG=march(G,False,reach=1.3);SG*=(1-chest)*np.where((np.abs(Z-floor)<.02)|(obj>0)|(st>0),1,0);SG=blur(SG,1.2)
pa,pu,pv=axis(PX,PY,Z)
nsun=np.where(flat>0,1.,np.clip(.62-NX*.55,.12,1.1))*(1+np.clip(-(gx*.6+gy)*2.6,-.35,.5));nsun=np.where(chest>0,np.clip(.80-NX*.7,.2,1),nsun)
dx,dy,dz=G[0]-PX,G[1]-PY,G[2]-Z;dG=np.sqrt(dx*dx+dy*dy+dz*dz)+.05
ngold=np.where(flat>0,np.clip(.35+.65*(G[1]+CAM)/dG,0,1),np.clip(NX*dx/dG+.42*np.sqrt(1-NX**2),.05,1.2));ngold=np.where(np.abs(Z-ceil)<.02,.55,ngold)*(1+np.clip((gx*np.sign(dx)*-1-gy*.3)*2.2,-.3,.5))
ngold=np.where(chest>0,.55*S(520,400,yy)+.10,ngold);fall=1/(1+(dG/1.75)**2);ngold,nsun,fall=(blur(q_.astype(np.float32),1.6) for q_ in (ngold,nsun,fall))
KEY=np.exp(-(((xx-300)/330)**2+((yy-640)/150)**2)**1.2)*np.where(obj>0,1.7,np.where(flat>0,.8,.35))
SKY=np.exp(-(PX**2+(Z-5.6)**2)/7.)*np.where(flat>0,1.,.45)*np.where(yy<cy,.5,1)
def tex(h,w,b,o,seed):
    r=np.random.default_rng(seed);a=np.zeros((h,w),np.float32);t=0
    for i in range(o): z=r.random((int(b*2**i*h/w)+3,int(b*2**i)+3)).astype(np.float32);a+=cv2.resize(z,(w,h),interpolation=cv2.INTER_CUBIC)*.55**i;t+=.55**i
    a/=t;return (a-a.mean())/a.std()
T1,T2=tex(1200,1200,9,5,1),tex(1200,1200,60,2,2);smp=lambda T,x,y:cv2.remap(T,(x%1199).astype(np.float32),(y%1199).astype(np.float32),cv2.INTER_LINEAR)
line=np.interp(np.arange(400),np.arange(0,400,16),np.random.default_rng(9).random(25)).astype(np.float32);line=cv2.GaussianBlur(line[None],(0,0),4)[0];line=(line-line.mean())/line.std()
th_,ph_=600-dx/dG*330-dz/dG*140,600-dy/dG*330+dz/dG*90             # direction seen from the gold, without a seam
sky=blur(cv2.morphologyEx(((im[...,0]>205)&(im.mean(2)>195)&(yy<152)&(xx>540)&(xx<805)).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((9,9),np.uint8)).astype(np.float32),1.)
rim=S(1.25,.6,np.hypot((xx-672)/150,(yy-104)/62))*(1-sky)
# the view ray and the beam: where they come closest, how much beam lies on the way
RX,RY=(xx-cx)/f,(cy-yy)/f;rl=np.sqrt(RX**2+RY**2+1);rd=(RX/rl,RY/rl,1/rl);b_=rd[0]*DIR[0]+rd[1]*DIR[1]+rd[2]*DIR[2];w0=-C0;d_=rd[0]*w0[0]+rd[1]*w0[1]+rd[2]*w0[2];e_=float(DIR@w0);den=1-b_*b_
sr,sb=(b_*e_-d_)/den,(e_-b_*d_)/den;Qx,Qy,Qz=rd[0]*sr,rd[1]*sr,rd[2]*sr;ba,bu,bv=axis(Qx,Qy,Qz);dist=np.sign(bu)*np.hypot(bu,bv)
vis=S(-.45,.45,Z*rl-sr)*S(CEIL+.02,CEIL-.55,Qy)*np.interp(sb,[0,LEN,LEN+.5],[1.,.62,.0])
# ---- dust in the air
r9=np.random.default_rng(5);ND=1150;D0=np.stack([r9.uniform(-3.5,3.8,ND),r9.uniform(-1.6,1.5,ND),r9.uniform(2.4,8.5,ND)],1);Dk=int(ND*.45);D0[:Dk]=C0+DIR*r9.uniform(0,LEN,Dk)[:,None]+U*r9.normal(0,.42,Dk)[:,None]+V*r9.normal(0,.42,Dk)[:,None];Dv=r9.normal(0,.045,(ND,3))+[.02,-.018,0];Dp=r9.random((ND,2))*6.28;Ds=r9.lognormal(-.28,.5,ND)
# ---- sparkles: coins, crown, sword, helmet  (x, y, time, size)
SP=[(989,381,1.72,1.15),(1012,379,2.75,.8),(1032,388,3.9,.9),(945,409,2.05,.75),(962,398,3.2,.6),(1000,412,2.35,.6),(920,416,2.95,.7),(1048,414,3.45,.6),(975,421,4.4,.65),(935,402,5.0,.7),(989,381,5.35,.9),(803,508,3.0,.45),(956,562,3.65,.45),(940,594,4.2,.4),(875,663,4.7,.5),(1022,420,5.7,.6),(352,560,4.05,.95),(289,560,4.35,.7),(462,590,3.7,.6),(131,662,4.75,.6)]
def frame(i):
    t=i/24;sun=S(.55,1.5,t)*(.93+.07*np.sin(t*1.7));R=.10+.62*S(.6,1.9,t);wide=S(1.15,2.3,t);front=.3+6.4*S(1.3,4.7,t)
    drift=smp(T1,pu*160+300,pv*160+500+t*9)*.10
    r=np.hypot(pu,pv)+drift*.35;spot=S(R*1.16,R*.80,r)*S(LEN+.75,LEN+.45,pa)*(pa>0)*np.where((side>0)&(chest==0),0,1);halo=np.exp(-(r/(R*1.7))**2)*(pa>.4)
    L=col(.050,.050,.105)*(.75+.55*S(.8,3,t))                              # the dark: cold violet
    L=L[None,None]*(1+.9*np.exp(-dG/3.2)[...,None]*wide)
    L=L+(spot*nsun*(1-.88*SS)*sun*np.where(chest>0,2.35,1.75))[...,None]*col(1.,.88,.64)+(halo*.10*sun)[...,None]*col(1,.88,.72)
    reach=S(front+.9,front-1.0,dG);fl=S(1.15,2.1,smp(T2,th_+t*3.1,ph_+80+t*1.9)+.55*smp(T1,th_*1.2-100-t*5,ph_*1.2-100))*np.where(chest>0,.3,1)*np.where((obj+st)>0,.3,1)
    gl=fall*ngold*(1-.80*SG)*reach*wide*(.95+.05*np.sin(t*3.3))
    L=L+(gl*1.55)[...,None]*col(1.,.62,.24)+(fl*np.minimum(fall*2.4,.42)*reach*wide*.62)[...,None]*col(1.,.74,.32)
    L=L+(gl*obj*2.6*S(3.0,4.6,t)+KEY*S(2.9,4.8,t)*.30*(1-.6*SG))[...,None]*col(1.,.70,.36)+(SKY*sun*wide*.17)[...,None]*col(.80,.84,1.)
    L=L+(rim*(.15+1.3*sun))[...,None]*col(1,.90,.74)
    o=A*L;o=o+(np.clip(gold,0,1)*(.10*S(.9,1.5,t)+spot*sun*.30)*g)[...,None]*col(1.,.66,.18)
    sk=col(.30,.30,.46)*(1-sun)+col(1.5,1.32,1.05)*sun;o=over(o,sky,sk*(.8+.2*A))
    o=over(o,gem*S(.9,1.6,t)*.85,(A*col(.9,1.5,2.6)*(.45+.9*sun)))
    # the beam in the air
    q=np.clip(1-(dist/(R*1.02))**2,0,1);sha=1+.26*np.interp(dist/R*130+200+t*3,np.arange(400),line)+.20*smp(T1,ba*120+500-t*10,dist*150+600+t*6)
    bm=np.sqrt(q)*S(0,.35,q)*vis*np.clip(sha,.3,2)*(R/.72)**.35*sun+.16*np.exp(-(dist/(R*1.8))**2)*vis*sun
    o=o+(bm*.175)[...,None]*col(1.,.75,.43)
    # dust
    P=D0+Dv*t+.03*np.stack([np.sin(t*.8+Dp[:,0]),np.cos(t*.6+Dp[:,1]),0*Dp[:,0]],1);da,du,dv=axis(P[:,0],P[:,1],P[:,2]);ib=S(R*1.05,R*.7,np.hypot(du,dv))*(da>.05)*sun;dg=np.linalg.norm(P-G,axis=1);ig=.16*wide*S(front,front-1,dg)/(1+(dg/1.6)**2)
    u,v=cx+P[:,0]*f/P[:,2],cy-P[:,1]*f/P[:,2];lay=np.zeros((H,W),np.float32)
    for a,b,c,z,s,tw in zip(u,v,ib+ig,P[:,2],Ds,Dp[:,0]):
        if c<.01 or not(3<a<W-3 and 3<b<H-3) or z>Z[int(b),int(a)]:continue
        rr=float(np.clip(1.05*s*5.5/z,.6,2.6));cv2.circle(lay,(int(a*16),int(b*16)),int(rr*16),float(c*(.25+.75*(tw/6.28)**1.6)*(.65+.35*np.sin(t*2.2+tw*9))*min(1,1.5/rr)),-1,cv2.LINE_AA,4)
    lay=blur(lay,.8);o=o+(lay*.75)[...,None]*col(1,.88,.62)
    # sparkles
    sp=np.zeros((H,W),np.float32)
    for x,y,t0,s in SP:
        a=S(0,.16,t-t0)*S(.62,.16,t-t0)
        if a>0:
            X,Y=xx-x,yy-y;k=s*(12+6*a);sp+=a*s*(np.exp(-np.abs(X)/k*2.2-(Y/1.15)**2)+np.exp(-np.abs(Y)/k*2.2-(X/1.15)**2)+.9*np.exp(-(X*X+Y*Y)/(3.2*s+1.5)**2)+.10*np.exp(-(X*X+Y*Y)/(15*s)**2))
    o=o+sp[...,None]*col(1.25,1.05,.66)
    o=o+blur(np.clip(o-.42,0,1.5),7)*.30+blur(np.clip(o-.42,0,1.5),30)*.32
    o=1-np.exp(-o*1.32);o=np.clip(o,0,1)**(1/2.2);l=o.mean(2,keepdims=True);o=l+(o-l)*1.10
    # camera: close on the chest, then it pulls back until one sees who came before
    z=1.80-.785*S(1.35,5.9,t)-.03*S(0,1.6,t)+.03;z=max(z,1.0+.012*(1-S(5.4,6.5,t)));vw,vh=W/z,H/z;x0=np.clip(965-vw/2,0,W-vw);y0=np.clip(425-vh/2,0,H-vh);k=OW/vw
    M=np.array([[k,0,-x0*k],[0,k,-y0*k]],np.float32);o=cv2.warpAffine(o.astype(np.float32),M,(OW,OH),flags=cv2.INTER_CUBIC if k>1 else cv2.INTER_AREA,borderMode=cv2.BORDER_REPLICATE)
    if k>1: o=np.clip(o+(o-blur(o,1.3*k))*.35*(k-1),0,1)
    return o*(1-.16*S(.75,1.25,np.hypot((np.arange(OW)[None]-640)/640,(np.arange(OH)[:,None]-360)/360/1.1)))[...,None]
g8=np.random.default_rng(8);enc=lambda o:((o+g8.normal(0,.005,(OH,OW,1)).astype(np.float32)).clip(0,1)*255+.5).astype(np.uint8)
if __name__=='__main__':
    if len(sys.argv)>1 and sys.argv[1]=='look':
        os.makedirs('/tmp/w',exist_ok=True);cv2.imwrite('/tmp/w/9_dbg.png',np.hstack([cv2.cvtColor((np.clip(4/Z,0,1)*255).astype(np.uint8),cv2.COLOR_GRAY2BGR),cv2.merge([(SS*255).astype(np.uint8),(SG*255).astype(np.uint8),((NX*.5+.5)*255).astype(np.uint8)])]))
        for i in map(int,sys.argv[2:]): cv2.imwrite(f'/tmp/w/9_{i:03d}.png',enc(frame(i)))
    else:
        vw=cv2.VideoWriter('9_ruin_fx.avi',cv2.VideoWriter_fourcc(*'FFV1'),24,(OW,OH))
        for i in range(N): vw.write(enc(frame(i)))
        vw.release()
