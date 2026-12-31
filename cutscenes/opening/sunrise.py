# shot 7, the sunrise: python3 sunrise.py [first last]   goes on from the last picture of shot 6 (uses flood.py's own calm()), writes 7_sunrise_fx.avi
import cv2,numpy as np,sys
exec(open('flood.py').read().split('EM=[]')[0])                 # everything flood.py knows: N, CLEAR, the painting E, its water, the moving clouds, the glints
LEN=240                                                         # 10 s
C=lambda r,g,b:np.array([b,g,r],np.float32)
mix=lambda a,b,m:a*(1-m[...,None])+b*m[...,None]
def ramp(v,*st):                                                # colors along a value: (place, color), ...
    p=[s[0] for s in st];return np.dstack([np.interp(v,p,[s[1][k] for s in st]) for k in range(3)]).astype(np.float32)
SX=758.                                                         # the sun, behind the right shoulder of the mountains (x in the painting)
# ---- what is what in the painting
lab=cv2.cvtColor(E8,cv2.COLOR_BGR2LAB).astype(np.float32);l_,a_,b_=lab[...,0]/255,lab[...,1]-128,lab[...,2]-128
ridge=np.array([(28,194),(100,174),(160,158),(200,148),(320,113),(370,130),(430,112),(470,105),(570,68),(690,112),(725,100),(795,122),(865,98),(985,135),(1018,125),(1095,148),(1120,139),(1180,162),(1280,184),(1330,196)],np.float32)/4+[510,145]
line=np.minimum(182.8,np.interp(np.arange(EW),ridge[:,0],ridge[:,1],left=999,right=999))
SKY=S(.7,-.7,ey-line[None]).astype(np.float32)
MT=((ey>np.interp(ex,ridge[:,0],ridge[:,1],left=999,right=999))&(ey<np.interp(ex,[517,560,615,660,710,760,840],[193.5,197,199,201.5,199.5,198,194]))).astype(np.float32);MT=blur(MT,.8)*(1-SKY)
med=cv2.resize(cv2.medianBlur(cv2.resize(E8,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA),61),(EW,EH)).astype(np.float32)
labm=cv2.cvtColor(med.astype(np.uint8),cv2.COLOR_BGR2LAB).astype(np.float32)
lb1=cv2.cvtColor(blur(E8,.8),cv2.COLOR_BGR2LAB).astype(np.float32);l1,a1,b1=lb1[...,0],lb1[...,1]-128,lb1[...,2]-128
fog=S(118,136,l1)*S(3,1,a1)*S(1,-2,b1)
near=np.maximum(S(1.2,3,a1),S(-8.5,-5.5,b1))*(1-fog)*S(262,285,ey)
far=S(9,24,(labm[...,0]-lab[...,0])+1.6*np.clip(b_-labm[...,2]+128,0,40)-1.2*np.clip(lab[...,0]-labm[...,0],0,60))*S(290,262,ey)
big=(S(2,9,b_)*S(-4,-9,a_)*((ex<700)|(ex>800)|(ey>250))+S(3,8,a_)*S(4,9,b_)*(ey>222)*((ex<690)|(ex>815)))*S(205,214,ey)
LAND=np.maximum(near,np.maximum(far,big.clip(0,1)));LAND[ey<184]=0
for x0,y0,x1,y1 in [(505,343,556,368),(798,487,842,512),(578,509,622,526),(545,538,572,552),(610,640,790,712),(130,728,325,756),(0,628,66,674),(60,700,120,756)]: LAND[y0:y1,x0:x1]*=S(95,120,l1[y0:y1,x0:x1])*0 if (x1-x0)<60 and y0<600 else S(1,4,a1[y0:y1,x0:x1])*S(-9,-4,b1[y0:y1,x0:x1])   # reflections, dark water
hard=(LAND>.5).astype(np.uint8);hard=cv2.morphologyEx(hard,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5)))
inv=(1-hard);n_,lb,st,_=cv2.connectedComponentsWithStats(inv,connectivity=4)
for i in range(1,n_):
    if st[i,4]<1500: hard[lb==i]=1                              # holes: the teal and lilac trees
n_,lb,st,_=cv2.connectedComponentsWithStats(hard)
for i in range(1,n_):
    if st[i,4]<5: hard[lb==i]=0
LAND=blur(np.maximum(hard.astype(np.float32),0),.9)*(1-SKY)*(1-MT)
MIST=blur(S(12,45,lab[...,0]-labm[...,0])*S(12,6,np.abs(a_))*S(12,4,b_),2)*S(225,245,ey)*(1-LAND)
SEA=((1-SKY)*(1-MT)*(1-LAND)).astype(np.float32)
dp=np.clip((ey-HZ)/(EH-HZ),0,1)                                 # 0 at the horizon, 1 at the lower edge
# ---- the same painting in full morning light
def day():
    o=E.copy();u=np.clip((HZ-ey)/HZ,0,1);r=np.hypot((ex-SX)/1.75,(ey-168))
    # sky
    clear=ramp(u,(0,C(1.,.86,.62)),(.22,C(1.,.80,.64)),(.5,C(.97,.72,.72)),(.8,C(.80,.68,.86)),(1,C(.68,.66,.90)))
    clear=mix(clear,np.ones_like(o)*C(1.,.87,.56),np.exp(-(r/120)**1.3)*.9)
    blue=S(-5,-14,b_)*S(.36,.46,l_);lm=blur(l_,1.0)
    cl=ramp(lm,(.24,C(.60,.46,.66)),(.36,C(.74,.55,.70)),(.50,C(.93,.68,.68)),(.66,C(1.,.80,.66)),(.82,C(1.,.92,.76)))
    cm=blur(np.maximum(S(.60,.42,l_)*(1-blue),0),1.5);cs=blur(cm,5)
    dx,dy=(SX-ex),(168-ey);q=np.hypot(dx,dy)+1;edge=np.clip(cm-cv2.remap(cs,(ex+dx/q*16).astype(np.float32),(ey+dy/q*16).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT),0,1)
    s=mix(clear,cl,np.clip(S(.70,.45,l_)*(1-blue*.85)+.25,0,1))
    s=s+(E-blur(E,6)).mean(2,keepdims=True)*1.5
    s=mix(s,np.ones_like(o)*C(1.,.90,.66),np.clip(edge*1.5*np.exp(-r/170),0,.85))
    # sea: lighter, clearer, takes the color of the sky far out
    g=E.mean(2,keepdims=True);base=ramp(dp,(0,C(1.,.80,.66)),(.10,C(.93,.76,.72)),(.28,C(.56,.68,.80)),(.6,C(.27,.55,.74)),(1,C(.16,.44,.66)))
    gm=blur(np.where(LAND>.3,0,g[...,0]).astype(np.float32),25)/(blur((LAND<=.3).astype(np.float32),25)+.02)
    w=base*(np.clip(g/(gm[...,None]+.02),.45,1.9)**.80)
    w=1-(1-w.clip(0,1))*(1-(.34*np.exp(-dp/.12))[...,None]*C(1.,.72,.50))
    w=mix(w,ramp(dp,(0,C(1.,.90,.80)),(.4,C(1.,.90,.86)),(1,C(.95,.88,.92))),np.clip(MIST*.62,0,1))
    # land: warm, bright, full colors
    x=np.clip(E*1.0,0,1)**.86;gy=x.mean(2,keepdims=True);x=gy+(x-gy)*1.36;x=x*C(1.24,1.12,.90)+C(.035,.02,.02)
    bx=blur(S(0,5,a1)*S(-9,2,b1)*S(150,120,l1+(a1>9)*30),1)*S(262,285,ey);gc=np.clip(E.mean(2)**.80,0,1);x=mix(x,ramp(gc,(.2,C(.40,.24,.33)),(.42,C(.68,.42,.42)),(.62,C(.92,.68,.55)),(.8,C(1.,.88,.72))),bx*.72)
    tr=blur(np.maximum(S(5,10,a1)*S(12,4,b1)*S(105,125,l1),S(-9,-13,a1)*S(3,-1,b1)),1.2)*S(275,300,ey);v=E.clip(0,1)**.78;gv=v.mean(2,keepdims=True);x=mix(x,(gv+(v-gv)*1.75)*C(1.10,1.02,1.03)+C(.02,.0,.01),tr*.9)   # lilac, pink and teal trees stay lilac, pink and teal
    ang=np.hypot(SX-ex,HZ-ey)+1;d=2+9*dp;edge=np.clip(LAND-cv2.remap(blur(LAND,1.2),(ex+(SX-ex)/ang*d).astype(np.float32),(ey+(HZ-ey)/ang*d).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE),0,1)
    x=1-(1-x.clip(0,1))*(1-(edge*.62)[...,None]*C(1.,.84,.50))
    hz=np.exp(-dp/.075)*.66;x=mix(x,np.ones_like(o)*C(1.,.80,.68),hz)
    m=E**.9*C(1.10,.98,.98);m=mix(m,np.ones_like(o)*C(1.,.80,.72),np.ones((EH,EW),np.float32)*.17)
    o=s*SKY[...,None]+m*MT[...,None]+x*LAND[...,None]+w*SEA[...,None]
    return o.clip(0,1).astype(np.float32)
D=day()
if 'still' in sys.argv:
    cv2.imwrite('/tmp/w/day.png',(D*255).astype(np.uint8));sys.exit()
# the clouds drift to the right: past the left edge the new sky goes on with a piece of its own instead of a mirror (the mirror showed)
PAD=96
def pad(D):
    DP=cv2.copyMakeBorder(D,0,0,PAD,0,cv2.BORDER_REFLECT);hp=D[:,330:330+PAD+60];hp=hp-blur(hp,22);lo=blur(cv2.copyMakeBorder(D[:,:200],0,0,PAD,0,cv2.BORDER_REPLICATE),22)[:,:PAD+60]
    al=np.interp(np.arange(PAD+60),[PAD,PAD+55],[1,0]).astype(np.float32)[None]*S(140,95,ey[:,:1]);DP[:,:PAD+60]=mix(DP[:,:PAD+60],(lo+hp).clip(0,1),al.astype(np.float32));return DP
DP,EP=pad(D),pad(E)
# ---- when the light gets where (seconds): sky from the sun outward, then over the sea toward us, every island a little as a whole
ns=cv2.resize(fbm(H,W,7,4,77),(EW,EH))-.5
side=np.abs(ex-SX)/EW
AS=.2+3.3*np.clip(np.hypot((ex-SX)/900,(ey-170)/330),0,1.2)+ns*.8
AF=2.1+4.3*dp**.72+1.0*side**1.2
nl,ll=cv2.connectedComponents((LAND>.4).astype(np.uint8));cnt=np.bincount(ll.ravel());av=(np.bincount(ll.ravel(),AF.ravel())/cnt).astype(np.float32);own=av[ll];near_=cv2.dilate(np.where(ll>0,own,0).astype(np.float32),np.ones((5,5)))
AL=np.where(near_>0,.55*near_+.45*AF,AF)+ns*.5;AW=AF-.25+ns*.9
AR=(AL*LAND+AW*(1-LAND))*(1-SKY)+AS*SKY;AR=AR*(1-MT)+1.6*MT;WD=1.5*(1-SKY)+3.6*SKY;WD=(WD*(1-MT)+4.*MT).astype(np.float32);AR=AR.astype(np.float32)
# ripples in perspective: one big soft noise, stretched sideways
TX=2048;tn=np.random.default_rng(9).random((TX,TX)).astype(np.float32);tn=cv2.GaussianBlur(np.pad(tn,64,mode='wrap'),(0,0),sigmaX=11,sigmaY=2.4)[64:-64,64:-64];tn=(tn-tn.mean())/tn.std()
RIDGE=S(.25,.9,cv2.remap(SKY,ex,ey-1.6,cv2.INTER_LINEAR))*MT                    # the thin bright line on top of the mountains
ang_=fbm(64,2048,14,4,31)[20];ang_=np.r_[ang_,ang_[::-1]];ang_=(ang_-ang_.min())/(ang_.max()-ang_.min())
GOLD=C(1.,.80,.42);CREAM=C(1.,.95,.78)
scr=lambda o,m,c:1-(1-o)*(1-np.clip(m[...,None]*c,0,1))
def pic(j):                                                     # j = 0 is the picture right after the last one of shot 6
    i=N+j;t=(i-CLEAR)/24;s=(j+1)/24
    z=1+.055*S(.5,LEN/24+2.5,s);X=(700+(xx*K-700)/z).astype(np.float32);Y=(250+(yy*K-250)/z).astype(np.float32)
    get=lambda a,x=X,y=Y:cv2.remap(a,x,y,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    # the same movement as in flood.py
    wm=get(wat);d=np.clip((Y-HZ)/(EH-HZ),0,1);fq=.62/(.05+d*1.05)
    dx=wm*(.5+2.6*d)*np.sin(Y*fq*.8+t*2.1+X*.012);dy=wm*(.25+1.2*d)*np.sin(X*.022/(.35+d)+t*1.6+Y*fq*.35);dx+=S(150,60,Y)*(-3.4*t);mx,my=(X+dx).astype(np.float32),(Y+dy).astype(np.float32)
    big=lambda a:cv2.remap(a,mx,my,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
    pd=lambda a:cv2.remap(a,mx+PAD,my,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT)
    o=big(E);k=S(0,40,j);o=o*(1-k)+pd(EP)*k if k>0 else o;n=pd(DP);sky,sea,mt=get(SKY),get(SEA),get(MT)
    u=(s-get(AR))/get(WD);L=S(0,1,u)
    o=mix(o,n,L)
    ease=S(0,9.0,s);sy=203-60*S(-.8,10.2,s)*1.0;sy=203-62*(S(-1.5,10.5,s)-S(-1.5,10.5,0))/(1-S(-1.5,10.5,0));up=S(.2,5.0,s);out=S(1.5,4.5,s)      # the sun
    rx,ry=X-SX,Y-sy;r=np.hypot(rx,ry)
    crest=np.clip(4*L*(1-L),0,1)*(1-sky)*(1-mt)*S(1.5,3,s);o=scr(o,crest*(.10+.14*get(LAND)),GOLD)   # the front of the light
    # light on the water under the sun
    q=np.sqrt(d+.004);pv=1/np.sqrt(d+.03);smp=lambda kx,ky,vx,vy,x0,y0:cv2.remap(tn,((rx*pv*kx+t*vx+x0)%TX).astype(np.float32),((q*ky+t*vy+y0)%TX).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP)
    r1=smp(.75,1150,9,-13,900,300);r2_=smp(1.05,1420,-12,8,300,900);rp=S(.7,2.0,r1+r2_*.8);rp=rp*S(.01,.07,d)+.36*S(.07,.01,d)
    wd=(24+np.clip(Y-HZ,0,None)*.30)*(.7+.5*out);path=np.exp(-(rx/wd)**2)*sea*np.clip(L*1.2,0,1)*out*(1-.55*d);wide=np.exp(-(rx/(wd*3.2))**2)*sea*L*out*(1-.6*d)
    o=scr(o,path*(.20+.95*rp)+wide*(.08+.26*rp),C(1.,.88,.60))
    m=np.zeros((H,W),np.float32)                                 # the small glints
    for x,y,ph,sp in GL:
        f=max(0,np.sin(t*sp+ph))**5
        if f>.04:
            a,b=((x-700)*z+700)/K,((y-250)*z+250)/K;l=(1.6+9*(y-HZ)/(EH-HZ)+2.4*f)*z
            if -20<a<W+20 and 0<b<H: cv2.line(m,(int((a-l)*8),int(b*8)),(int((a+l)*8),int(b*8)),float(f),1,cv2.LINE_AA,3)
    m=cv2.GaussianBlur(m,(0,0),sigmaX=2.0,sigmaY=.55)*1.25+blur(m,3)*.9;sn=get(sun)
    o=1-(1-o.clip(0,1))*(1-(m[...,None]*np.array([.70,.88,1],np.float32)*((.28+.72*sn)*(1+.5*L))[...,None]).clip(0,1))
    nz=roll(0,120+i*.9);f=S(.50,.95,nz)*S(170,235,yy)*S(420,260,yy)*.20;c=np.array([.86,.86,.84],np.float32)*(1-L[...,None])+C(1.,.86,.70)*L[...,None];f=f*(1+.9*crest)*(1-.55*S(5,9.5,s))
    o=o*(1-f[...,None])+f[...,None]*c
    # the sun itself
    th=(np.arctan2(ry,rx)/(2*np.pi)+.5)*4095;ra=np.interp((th+s*7)%4095,np.arange(4096),ang_)*.6+np.interp((th*1.0+1300-s*11)%4095,np.arange(4096),ang_)*.4;rays=S(.42,.85,ra)*np.exp(-r/300)*S(16,60,r)
    see=sky+mt*.35+(1-sky-mt)*.55
    o=scr(o,(np.exp(-(r/46)**1.15)*.80*out+np.exp(-r/150)*.42*up)*see,GOLD*.75+CREAM*.25)
    o=scr(o,np.exp(-np.abs(Y-176)/16-np.abs(rx)/330)*.40*up*(sky+.5*(1-sky)),C(1.,.86,.56))
    o=scr(o,rays*.34*out*see,C(1.,.86,.58))
    disc=S(19.5,17.0,r)*sky;o=mix(o,np.ones_like(o)*C(1.,.985,.90),disc)
    o=scr(o,get(RIDGE)*np.exp(-np.abs(rx)/90)*.8*out,CREAM)
    b=blur(np.clip(o-.72,0,1),14);o=1-(1-o.clip(0,1))*(1-b*.55*ease)
    return o
if 'look' in sys.argv:
    for j in map(int,sys.argv[2:]): cv2.imwrite(f'/tmp/w/f{j:03d}.png',(pic(j).clip(0,1)*255+.5).astype(np.uint8))
    sys.exit()
# what is left between the last picture of parts/6_flood.mp4 (it is compressed) and this one fades away in half a second
c=cv2.VideoCapture('parts/6_flood.mp4');last=None
while 1:
    ok,x=c.read()
    if not ok:break
    last=x
REST=blur(last.astype(np.float32)/255,.01 if 0 else .4)-blur(pic(-1).clip(0,1).astype(np.float32),.4)
print('left over',np.abs(REST).mean()*255)
j0,j1=(int(sys.argv[1]),int(sys.argv[2])) if len(sys.argv)>2 else (0,LEN)
vw=cv2.VideoWriter('7_sunrise_fx.avi' if len(sys.argv)<=3 else sys.argv[3],cv2.VideoWriter_fourcc(*'FFV1'),24,(W,H))
for j in range(j0,j1):
    q=((pic(j)+REST*S(14,-1,j)).clip(0,1)*255+.5).astype(np.uint8);vw.write(q)
    if j==LEN-1: cv2.imwrite('7_sunrise_end.png',q)
vw.release()
