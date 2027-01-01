# python3 prep.py   the owner's paintings -> clean ones in /tmp/w/p: aged, star turned around, far islands, and the layers the wall needs
import cv2,numpy as np,os
os.makedirs('/tmp/w/p',exist_ok=True)
rd=lambda n:cv2.imread('pictures/'+n).astype(np.float32)/255
wr=lambda n,a:cv2.imwrite('/tmp/w/p/'+n,(a.clip(0,1)*255+.5).astype(np.uint8))
H,W=756,1344
blur=lambda a,s:cv2.GaussianBlur(a,(0,0),s)
def age(a,dark,sat,warm):                                   # an older look: less color, darker, warmer
    g=a.mean(2,keepdims=True);a=(g+(a-g)*sat).clip(0,1);a=a**dark;return a*np.array([1-warm,1-warm*.35,1],np.float32)
rg=np.random.default_rng(4);grime=sum(cv2.resize(rg.random((3*2**k,5*2**k)).astype(np.float32),(W,H),interpolation=cv2.INTER_CUBIC)*.55**k for k in range(7));grime=(grime-grime.mean())/grime.std()*.22+.5
def dirt(a,k): return a*(1-k*np.clip(grime*1.5-.55,0,1))[...,None]
wr('1.png',dirt(age(rd('1_world.jpg'),1.20,1.04,.05),.26))
wr('2.png',dirt(age(rd('2_wagon.jpg'),1.25,.96,.05),.28))
# 3: the star falls to the right now, like the meteor. Cut out, filled in, kept as a layer of its own
a=rd('3_girl.jpg');m=np.zeros((H,W),np.uint8);cv2.line(m,(166,129),(318,48),255,20);cv2.circle(m,(166,129),21,255,-1)
b=cv2.inpaint((a*255).astype(np.uint8),m,7,cv2.INPAINT_TELEA).astype(np.float32)/255
nz=a[150:215,330:505]-blur(a,6)[150:215,330:505];full=np.tile(nz,(H//65+1,W//175+1,1))[:H,:W];b=b+full*blur((m>0).astype(np.float32),2)[...,None]*.8
wr('3.png',b)
wr('4.png',rd('4_king.png'));wr('5.png',rd('5_meteor.jpg'));wr('7.png',rd('7_wave.jpg'))
# 6: the broken land, and the same land before the cracks got there
a=rd('6_broken.jpg');wr('6.png',a)
g=blur(a.mean(2),.8);loc=blur(a.mean(2),22);dk=((g<loc*.66)|(g<.13)).astype(np.uint8)*255;dk[:150]=0
hsv=cv2.cvtColor(a,cv2.COLOR_BGR2HSV);fire=((hsv[...,0]<32)&(hsv[...,1]>.62)&(hsv[...,2]>.38)).astype(np.uint8)*255;fire[:165]=0
c=cv2.morphologyEx(cv2.bitwise_or(dk,fire),cv2.MORPH_CLOSE,np.ones((5,5),np.uint8))
nn,l,s,_=cv2.connectedComponentsWithStats(c);keep=np.zeros_like(c)
for i in range(1,nn):
    if s[i,4]>420: keep[l==i]=255
for x0,y0,x1,y1 in [(70,385,305,535),(1040,405,1265,555)]: keep[y0:y1,x0:x1]=0          # the two cities stay
keep[:150]=0;cv2.imwrite('/tmp/w/p/6_cracks.png',keep)
d=cv2.dilate(keep,np.ones((9,9),np.uint8));sm=cv2.resize((a*255).astype(np.uint8),None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA);f=cv2.inpaint(sm,cv2.resize(d,(W//2,H//2),interpolation=cv2.INTER_NEAREST),5,cv2.INPAINT_TELEA)
f=cv2.resize(f,(W,H),interpolation=cv2.INTER_CUBIC).astype(np.float32)/255;f=blur(f,2);tx=a[560:640,360:560] if 0 else a[215:255,930:1090];tx=tx-blur(tx,9);tx=np.tile(np.block([[[tx],[tx[:,::-1]]],[[tx[::-1]],[tx[::-1,::-1]]]]),(H//80+1,W//320+1,1))[:H,:W]
f=f+tx*.45;k=blur((d>0).astype(np.float32),1.6)[...,None];wr('6_before.png',a*(1-k)+f*k)
# 8: many more islands toward the horizon, cut out of the same painting
I=cv2.imread('pictures/8_islands.jpg');F=I.astype(np.float32)/255;HZ=217.;rng=np.random.default_rng(5)
SRC=[(315,234,428,259),(463,260,592,290),(813,253,972,284),(1012,234,1132,259),(228,228,305,244),(240,360,315,392),(274,433,402,487),(730,274,783,291),(1134,391,1238,434),(702,540,848,602),(532,525,642,582)]
ROCK=[(176,460,234,527),(1024,411,1098,470),(346,344,371,369),(934,463,988,493)]
def cut(b):
    p=12;x0,y0,x1,y1=max(0,b[0]-p),max(0,b[1]-p),min(W,b[2]+p),min(H,b[3]+p);im=cv2.resize(I[y0:y1,x0:x1],None,fx=3,fy=3,interpolation=cv2.INTER_CUBIC);m=np.zeros(im.shape[:2],np.uint8)
    cv2.grabCut(im,m,((b[0]-x0)*3,(b[1]-y0)*3,(b[2]-b[0])*3,(b[3]-b[1])*3),np.zeros((1,65)),np.zeros((1,65)),6,cv2.GC_INIT_WITH_RECT)
    q=((m==1)|(m==3)).astype(np.uint8);n,l,s,_=cv2.connectedComponentsWithStats(q);q=(l==1+s[1:,4].argmax()).astype(np.uint8);q=cv2.morphologyEx(q,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8))
    x,y,w,h=cv2.boundingRect(q);return im[y:y+h,x:x+w].astype(np.float32)/255,blur(q[y:y+h,x:x+w].astype(np.float32),1.2)
S=[cut(b) for b in SRC];R=[cut(b) for b in ROCK]
OCC=np.zeros((H,W),np.uint8)
for x0,y0,x1,y1 in SRC+ROCK+[(0,245,405,350),(0,250,262,520),(375,190,968,242),(940,255,1344,395),(405,315,930,505),(1110,385,1344,560),(60,505,540,756),(840,510,1344,756),(740,640,890,725),(395,290,465,350),(575,276,612,290),(625,284,655,296),(845,285,905,312),(910,328,945,345),(975,335,1075,385),(950,360,975,372),(35,530,140,582),(415,490,475,520),(988,238,1032,252),(1130,228,1235,250),(168,228,212,242)]: OCC[max(0,y0-2):y1+2,max(0,x0-3):x1+3]=1
lst=[]
for a_,b_,cnt,(w0,w1) in [(236,262,36,(16,54)),(226,236,46,(10,34)),(219.5,226,60,(5,19)),(262,300,22,(12,46))]:
    for w in np.sort(w0+(w1-w0)*rng.random(cnt)**1.9)[::-1]:
        for _ in range(300):
            y=rng.uniform(a_,b_);x=rng.uniform(0,W);rock=y>262 and w<26 and rng.random()<.55;c,al=(R if rock else S)[i:=int(rng.integers(len(R) if rock else (8 if y<262 else len(S))))]
            h=w*al.shape[0]/al.shape[1];h*=1 if y>262 else .8;x0,x1,y0,y1=int(x-w/2-3),int(x+w/2+3),int(y-h-2),int(y+3)
            if x0<0 or x1>W or OCC[max(0,y0):y1,x0:x1].any(): continue
            if y-h<212 and 375<x<968: continue
            OCC[y0:y1,x0:x1]=1;lst.append((y,x,w,h,c,al,rng.random()<.5));break
out=F.copy()
for y,x,w,h,c,al,fl in sorted(lst,key=lambda q:q[0]):
    if fl:c,al=c[:,::-1],al[:,::-1]
    M=np.array([[w/al.shape[1],0,x-w/2],[0,h/al.shape[0],y-h]],np.float32);sc=max(.3,al.shape[1]/w*.42);A=cv2.warpAffine(blur(al,sc),M,(W,H),flags=cv2.INTER_LINEAR);C=cv2.warpAffine(blur(c*al[...,None],sc),M,(W,H),flags=cv2.INTER_LINEAR)
    hz=.10+.38*np.exp(-(y-HZ)/22);tone=np.array([.66,.70,.72],np.float32);o=C*(1-hz)+A[...,None]*tone*hz
    ring=np.zeros((H,W),np.float32)
    if w>11: cv2.ellipse(ring,(int(x*8),int((y+.5)*8)),(int((w/2+2+w*.07)*8),int(max(1.2,w*.075)*8)),0,-15,195,.55,1,cv2.LINE_AA,3)
    out=out*(1-.45*ring[...,None]*(1-A[...,None]));out=out*(1-A[...,None])+o
print('islands added',len(lst));wr('8.png',out)
