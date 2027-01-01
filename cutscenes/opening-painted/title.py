# the title over the home island: python3 title.py   -> /tmp/w/title.avi (from TITLE to LEN)   or  python3 title.py look 68 70.5 ...
# The camera tilts up from the lighthouse into the sky (the sky above the picture is made here), the letters light up one after the other, a blue butterfly lands on them.
import cv2,numpy as np,sys,os
from PIL import Image,ImageDraw,ImageFont
from times import *
from end import load
S=lambda a,b,v:(lambda u:u*u*(3-2*u))(np.clip((v-a)/(b-a),0,1))
W,H=1280,720;UP=300;C=lambda r,g,b:np.array([b,g,r],np.float32);blur=lambda a,s:cv2.GaussianBlur(a,(0,0),s)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);rng=np.random.default_rng(3)
def fbm(h,w,a,b,o,seed,g=.55):
    r=np.random.default_rng(seed);n=sum(cv2.resize(r.random((a*2**k+1,b*2**k+1)).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC)*g**k for k in range(o));return ((n-n.mean())/n.std()).astype(np.float32)
V=load('/tmp/w/end.avi')                                    # shots 8 to 11 as end.py made them, the last picture stays
# ---- more sky: the colors of the top edge go on, a little deeper, with soft streaks like the ones below
ey,ex=np.mgrid[0:UP,0:W].astype(np.float32);d=(UP-ey)/UP                       # 1 at the very top
WX=fbm(UP,W,3,4,4,5)*26;ST=blur(fbm(UP,W+400,5,3,5,9),3)
def sky(f,t):
    top=blur(cv2.resize(f[:26].mean(0,keepdims=True),(W,1)).repeat(60,0),40)[30:31]
    b=top*(1-d[...,None]*C(.34,.25,.10));m=cv2.remap(f,(ex+WX*d).astype(np.float32),np.clip((UP-ey)*.62+WX*.35*d,0,330).astype(np.float32),cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
    det=(m-blur(m,55))*(1-.45*d[...,None]);k=S(0,.9,(UP-ey)/46)[...,None]
    s=cv2.remap(ST,(ex+t*3.5+60).astype(np.float32),ey,cv2.INTER_LINEAR);near=m*(1-d[...,None])+b*d[...,None]
    o=near*(1-k)+(b*.45+near*.55+det*.5)*k+(np.clip(s-.35,0,1.6)*.030*k[...,0])[...,None]*C(1.,.86,.92);return o
# ---- the letters
L=cv2.imread('title/logo-evershore.webp',-1).astype(np.float32)/255;LW=930;LH=int(LW*L.shape[0]/L.shape[1]);L[...,:3]*=L[...,3:];L=cv2.resize(L,(LW,LH),interpolation=cv2.INTER_AREA);LX,LY=(W-LW)//2,62
full=np.zeros((H,W,4),np.float32);full[LY:LY+LH,LX:LX+LW]=L;A=full[...,3];body=(A>.55).astype(np.uint8)
# ---- the line under it
def text(s,size,track):
    f=ImageFont.truetype('title/Fraunces_700Bold.ttf',size*3);w=sum(f.getlength(c)+track*3 for c in s)-track*3;im=Image.new('L',(W*3,size*6),0);dr=ImageDraw.Draw(im);x=(W*3-w)/2
    for c in s: dr.text((x,size),c,font=f,fill=255);x+=f.getlength(c)+track*3
    return np.asarray(im.resize((W,size*2),Image.LANCZOS)).astype(np.float32)/255,w/3
SUB,SW=text('ISLES OF DISCOVERY',34,11);SY=LY+LH+6
sub=np.zeros((H,W),np.float32);sub[SY:SY+SUB.shape[0]]=SUB;mid=SY+34/3+24
orn=np.zeros((H,W),np.float32)
for s in (-1,1):                                            # a fine line on both sides that gets thinner
    x0,x1=W/2+s*(SW/2+26),W/2+s*(SW/2+150)
    for k in range(60): u=k/60;cv2.line(orn,(int((x0+(x1-x0)*u)*8),int(mid*8)),(int((x0+(x1-x0)*(u+1/60))*8),int(mid*8)),float((1-u)**.8),2,cv2.LINE_AA,3)
    cv2.fillPoly(orn,[(np.array([[x0-s*9,mid],[x0-s*2,mid-6],[x0+s*5,mid],[x0-s*2,mid+6]])*8).astype(np.int32)],1.,cv2.LINE_AA,3)
halo=blur(np.maximum(A,np.maximum(sub,orn)),26);halo=(halo/halo.max())
# ---- the butterfly: two pairs of wings, blue with dark tips, seen a little from the side
def wing(n=260):
    im=np.zeros((n,n,4),np.float32);q=lambda p:(np.array(p)*n*8).astype(np.int32);sm=lambda p:q(cv2.approxPolyDP(np.array(p,np.float32),0,True)[:,0])
    def shape(ctrl):                                        # closed smooth outline (Catmull-Rom)
        P=np.array(ctrl,float);o=[];m=len(P)
        for i in range(m):
            a,b,c,d_=P[(i-1)%m],P[i],P[(i+1)%m],P[(i+2)%m]
            for u in np.linspace(0,1,14,endpoint=False): o.append(.5*((2*b)+(c-a)*u+(2*a-5*b+4*c-d_)*u*u+(3*b-a-3*c+d_)*u**3))
        return np.array(o)
    for ctrl in ([(.03,.55),(.20,.60),(.47,.70),(.60,.86),(.44,.97),(.22,.93),(.09,.74)],[(.03,.52),(.20,.27),(.55,.06),(.90,.04),(.93,.20),(.78,.45),(.50,.60),(.22,.60)]):
        o=shape(ctrl);m=np.zeros((n,n),np.float32);cv2.fillPoly(m,[q(o)],1.,cv2.LINE_AA,3);di=cv2.distanceTransform((m>.5).astype(np.uint8),cv2.DIST_L2,5)/n;yy_,xx_=np.mgrid[0:n,0:n]/n;r=np.hypot(xx_-.03,yy_-.54)
        edge=S(.055,.012,di)*.92+S(.62,.95,r)*.5;edge=np.clip(edge,0,1)[...,None];c=C(.10,.42,.98)*(1-S(.05,.75,r)[...,None])+C(.36,.82,1.)*S(.05,.75,r)[...,None];c=c*(1.12-.25*S(0,.2,np.abs(di-.07))[...,None])
        vein=np.zeros((n,n),np.float32)
        for e in o[::9]: cv2.line(vein,tuple(q((.03,.54))),tuple(q(e)),1.,1,cv2.LINE_AA,3)
        c=c*(1-.28*blur(vein,.8)[...,None]);c=c*(1-edge)+C(.03,.05,.16)*edge
        dots=np.zeros((n,n),np.float32)
        for e in o[6::12]:
            p=np.array((.03,.54))*.10+e*.90
            if np.hypot(p[0]-.03,p[1]-.54)>.42: cv2.circle(dots,tuple(q(p)),int(.011*n*8),1.,-1,cv2.LINE_AA,3)
        c=c*(1-dots[...,None])+C(.85,.95,1)*dots[...,None];im[...,:3]=im[...,:3]*(1-m[...,None])+c*m[...,None];im[...,3]=np.maximum(im[...,3],m)
    return im
WG=cv2.resize(wing(520),(84,84),interpolation=cv2.INTER_AREA)
def fly(o,x,y,size,ang,flap,al):                            # flap 0 = wings flat open, 1 = closed upward
    lay=np.zeros((H,W,4),np.float32);n=WG.shape[0];ca,sa=np.cos(ang),np.sin(ang)
    for s,sh in ((-1,.80),(1,1.)):
        wd=size*(1-.86*flap)*s;ht=size*(1+.10*flap);src=np.float32([[0.03*n,.54*n],[n,.54*n],[.03*n,0]]);sk=-.28*size*flap
        loc=np.float32([[0,0],[wd,sk],[0+wd*.05,-ht*.56]]);dst=np.float32([[x+p[0]*ca-p[1]*sa,y+p[0]*sa+p[1]*ca] for p in loc]);M=cv2.getAffineTransform(src,dst);w=cv2.warpAffine(WG,M,(W,H),flags=cv2.INTER_AREA);w[...,:3]*=sh;lay=lay*(1-w[...,3:])+w
    b=np.zeros((H,W),np.float32);p0=np.array([x-sa*-size*.20,y-ca*size*.20]);p1=np.array([x+sa*-size*.24,y+ca*size*.24]);cv2.line(b,tuple(int(v*8) for v in p0),tuple(int(v*8) for v in p1),1.,max(2,int(size*.07)),cv2.LINE_AA,3)
    for s in (-1,1): q=p0+np.array([s*size*.13*ca+size*.17*sa,-size*.17*ca+s*size*.13*sa]);cv2.line(b,tuple(int(v*8) for v in p0),tuple(int(v*8) for v in q),.8,1,cv2.LINE_AA,3)
    lay=lay*(1-b[...,None]);lay[...,:3]+=C(.05,.05,.12)*b[...,None];lay[...,3]+=b
    gl=blur(lay[...,3],size*.35);o=1-(1-o)*(1-(gl*.28*al)[...,None]*C(.35,.7,1.));return o*(1-lay[...,3:]*al)+lay[...,:3]*al
LAND=np.array([W/2+LW*.452,LY+LH*.438])                     # on the last letter
def bpos(t):
    u=np.clip((t-BF)/(BL-BF),0,1);e=1-(1-u)**1.7;P=np.array([[1330,470],[1060,330],[1180,90],LAND],float);p=((1-e)**3)*P[0]+3*(1-e)**2*e*P[1]+3*(1-e)*e*e*P[2]+e**3*P[3];k=(1-u)**.6
    return p+np.array([16*np.sin(t*5.1),20*np.sin(t*7.3+1)])*k*(u<1)
T0=TITLE+2.05;BF=T0+1.55;BL=T0+3.75                         # first letter, the butterfly comes, it lands
DUST=[(rng.uniform(0,W),rng.uniform(0,H),rng.uniform(-14,-3),rng.uniform(-12,-2),rng.uniform(.8,2.2),rng.uniform(0,6)) for _ in range(70)]
GOLD,CREAM=C(1,.80,.42),C(1,.95,.82)
def pic(t):
    f=V[int(np.clip(round(t*24)-int(round(T8*24)),0,len(V)-1))].astype(np.float32)/255
    big=np.vstack([sky(f,t),f]);e=S(TITLE+.15,TITLE+3.5,t);z=1+.030*S(TITLE,LEN+1,t);cy=UP+H/2-238*e;cx=W/2
    o=cv2.remap(big,((xx-W/2)/z+cx).astype(np.float32),((yy-H/2)/z+cy).astype(np.float32),cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT).clip(0,1)
    sy=(UP+395-cy)*z+H/2;r=np.hypot((xx-470)/1.5,yy-sy);glow=np.exp(-r/210)*.30*S(TITLE+.5,T0+1.2,t);o=1-(1-o)*(1-glow[...,None]*C(1,.78,.45))        # the morning gets brighter
    u=t-T0-np.clip((xx-LX)/LW,0,1)*1.05;o=o*(1-(halo*.34*S(-.1,.9,u))[...,None]*C(.55,.75,.45))                                                                  # a little shade behind the gold
    u=t-T0-np.clip((xx-LX)/LW,0,1)*1.05;a=S(0,.60,u).astype(np.float32);hot=(a*np.exp(-np.clip(u-.18,0,None)*2.6)).astype(np.float32)               # the light runs from the first letter to the last
    ly=full*a[...,None];rise=(1-S(0,1.5,t-T0))*9;ly=cv2.warpAffine(ly,np.float32([[1,0,0],[0,1,rise]]),(W,H));o=o*(1-ly[...,3:])+ly[...,:3]
    h=hot*A;o=1-(1-o.clip(0,1))*(1-((h*.62)[...,None]*CREAM+(blur(h,9)*.75+blur(h,30)*.6)[...,None]*GOLD).clip(0,1))
    for st in (T0+2.0,T0+5.0):                                                                                                          # light runs over the gold
        w=np.exp(-(((xx+yy*.55)-(LX-120+(t-st)/1.25*(LW+360)))/34)**2)*A*(0<t-st<1.3);o=1-(1-o)*(1-(w*.62)[...,None]*CREAM)
    u=S(0,1.1,t-T0-1.25);m=(np.maximum(sub,orn*S(0,1,(t-T0-1.5)/1.0)))*u;sh=blur(m,2.2);o=o*(1-(sh*.95)[...,None]*C(.55,.70,.55));o=o*(1-m[...,None])+m[...,None]*(C(1,.985,.92));gl=u*np.exp(-max(t-T0-2.2,0)*1.6);o=1-(1-o.clip(0,1))*(1-(blur(m,7)*.5*gl)[...,None]*GOLD)
    s=np.zeros((H,W),np.float32)
    for x,y,vx,vy,r_,p in DUST: cv2.circle(s,(int(((x+vx*t)%W)*8),int(((y+vy*t+120*e)%H)*8)),int(r_*8),float((.35+.35*np.sin(t*2.3+p))*S(TITLE+.6,T0+.8,t)),-1,cv2.LINE_AA,3)
    o=1-(1-o.clip(0,1))*(1-((s+blur(s,3)*1.2)*.55)[...,None]*CREAM)
    if t>BF:
        x,y=bpos(t);v=bpos(t+.04)-bpos(t-.04);on=t>=BL
        fp=.5+.5*np.sin((t-BF)*2*np.pi*(8.2-3.2*S(BF,BL,t))) if not on else .28+.60*(.5+.5*np.cos((t-BL)*2*np.pi*.55))*S(0,.5,t-BL)+.22*(1-S(0,.5,t-BL))
        o=fly(o,x,y-4,40,(.30*np.clip(v[0]/6,-1,1)) if not on else -.18*S(0,.4,t-BL),float(np.clip(fp,0,1)),S(BF,BF+.3,t))
    o=o*(1-S(LEN-.95,LEN-.08,t));return (o.clip(0,1)*255+.5).astype(np.uint8)
if __name__=='__main__':
    if sys.argv[1:2]==['look']:
        os.makedirs('/tmp/w/T',exist_ok=True)
        for t in map(float,sys.argv[2:]): cv2.imwrite(f'/tmp/w/T/{t:05.2f}.png',pic(t))
    else:
        vw=cv2.VideoWriter('/tmp/w/title.avi',cv2.VideoWriter_fourcc(*'FFV1'),24,(W,H))
        for i in range(int(TITLE*24),int(LEN*24)): vw.write(pic(i/24))
        vw.release()
