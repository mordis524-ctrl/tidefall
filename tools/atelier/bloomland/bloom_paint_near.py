"""The picture of the four small creatures seen from close by (switch nearFoes): python3 tools/atelier/bloomland/bloom_paint_near.py -> assets/models/blender/bloomland/bloom_near.webp
Unlike bloom_paint.webp it has real drawing in it and an alpha channel: hay with loose ends, the umbrellas of the dandelion seeds, frayed cloth. Regions: REG (x, y, w, h).
The square x > 768, y 256 to 512 may only hold what is never painted on a solid body: js/kit/stairwater.js lets everything there sway (here: the seeds, which have a paint of their own)."""
import math, random
from math import sin, cos, pi, tau
from pathlib import Path
import numpy as np, cv2
OUT=Path(__file__).resolve().parents[3]/'assets/models/blender/bloomland'
REG={'kite':(0,0,384,512),'straw':(384,0,384,256),'spiral':(768,0,256,256),'fringe':(384,256,384,256),'seed':(768,256,256,256),
     'petal':(0,512,256,384),'heart':(256,512,256,256),'leaf':(512,512,256,128),'seedside':(768,512,128,256),'eye':(896,512,128,128),'button':(896,640,128,128),
     'weave':(512,640,256,64),'white':(520,712,32,32),'dark':(584,712,32,32),'root':(640,704,128,64),'wood':(256,768,256,128),'cloth':(256,896,256,128),'plain':(512,768,256,256),'bow':(768,768,128,128),'flower':(896,768,128,128),'gum':(768,896,256,128),'skin':(0,896,256,128)}
r=random.Random(23);nr=np.random.default_rng(23);K=2                     # painted twice as big
H=lambda h:np.array([int(h[i:i+2],16) for i in(0,2,4)],float)
def lerp(a,b,t):return np.asarray(a,float)*(1-t)+np.asarray(b,float)*t
def new(w,h,c=(255,255,255),a=255):
    im=np.zeros((h*K,w*K,4),np.uint8);im[...,:3]=np.array(c,np.uint8);im[...,3]=a;return im
def noise(w,h,cell,seed):                                                 # soft clouds, -1 to 1
    g=np.random.default_rng(seed);n=np.zeros((h,w),np.float32);k=1
    for c in cell:n+=cv2.resize(g.uniform(-1,1,(max(2,h//c+1),max(2,w//c+1))).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC)*k;k*=.55
    return n
def line(im,P,w,c,a=1.,taper=(1,1)):
    """A brush line, thick and thin, over whatever is there. im also takes the alpha."""
    lay=np.zeros(im.shape[:2],np.uint8);n=len(P)
    for i in range(n-1):
        t=i/max(1,n-2);k=w*(taper[0]*(1-t)+taper[1]*t);cv2.line(lay,(int(P[i][0]*K*8),int(P[i][1]*K*8)),(int(P[i+1][0]*K*8),int(P[i+1][1]*K*8)),255,max(1,int(round(k*K))),cv2.LINE_AA,3)
    x0=max(0,int(min(p[0] for p in P)*K-w*K-4));x1=int(max(p[0] for p in P)*K+w*K+4);y0=max(0,int(min(p[1] for p in P)*K-w*K-4));y1=int(max(p[1] for p in P)*K+w*K+4)
    put(im,lay,c,a,(slice(y0,y1),slice(x0,x1)))
def put(im,lay,c,a=1.,sl=(slice(None),slice(None))):
    q=im[sl];m=lay[sl].astype(np.float32)[...,None]/255*a;al=q[...,3:]/255.;o=m+al*(1-m);col=(np.asarray(c,np.float32)*m+q[...,:3]*al*(1-m))/np.maximum(o,1e-4);im[sl]=np.concatenate([np.clip(col,0,255),o*255],-1).astype(np.uint8)
def blob(im,c,P,a=1.,blur=0):
    lay=np.zeros(im.shape[:2],np.uint8);cv2.fillPoly(lay,[np.array([[int(x*K*8),int(y*K*8)] for x,y in P])],255,cv2.LINE_AA,3)
    if blur:lay=cv2.GaussianBlur(lay,(0,0),blur*K)
    put(im,lay,c,a)
def oval(x,y,rx,ry,n=40,t0=0,rot=0):return [(x+cos(t0+tau*i/n)*rx*cos(rot)-sin(t0+tau*i/n)*ry*sin(rot),y+cos(t0+tau*i/n)*rx*sin(rot)+sin(t0+tau*i/n)*ry*cos(rot)) for i in range(n)]
def bend(x,y,a,l,b,n=8):return [(x+cos(a)*l*(i/n)-sin(a)*b*l*(i/n)**2,y+sin(a)*l*(i/n)+cos(a)*b*l*(i/n)**2) for i in range(n+1)]
def small(im):
    f=im.astype(np.float32);a=f[...,3:]/255;f[...,:3]*=a;h,w=im.shape[0]//K,im.shape[1]//K;f=cv2.resize(f,(w,h),interpolation=cv2.INTER_AREA);f[...,:3]/=np.maximum(f[...,3:]/255,1e-3);return f
def bleed(f,base):                                                       # color under what is cut away, so no edge turns dark
    a=f[...,3:]/255;f[...,:3]=f[...,:3]*np.minimum(1,a*3)+np.array(base,np.float32)*(1-np.minimum(1,a*3));return f

HAY=['fffbe0','fff0bc','ffe6a0','f6cf86','e2a868','c98a5c'];HDK=['8a4a3a','a4603e','6e3438']
def straw(w,h):                                                          # stalks along x, in bundles with deep shade between them
    im=new(w,h,H('b8785a'));
    for _ in range(260):line(im,bend(r.uniform(-60,w),r.uniform(0,h),r.gauss(0,.05),r.uniform(80,220),r.gauss(0,.05)),r.uniform(5,12),H(r.choice(HAY[2:]+HDK[:1])),.55,(.7,.3))
    for _ in range(620):
        x,y=r.uniform(-60,w),r.uniform(0,h);a=r.gauss(0,.07);l=r.uniform(50,190);b=r.gauss(0,.06);q=r.uniform(1.8,3.6);P=bend(x,y,a,l,b)
        line(im,[(u,v+q*.55) for u,v in P],q,H('7a3c34'),.42,(1,.4));line(im,P,q,H(r.choice(HAY[:4])),.96,(1,.4));line(im,[(u,v-q*.25) for u,v in P],q*.35,H('ffffff'),.5,(1,.2))
    for _ in range(26):line(im,bend(r.uniform(0,w),r.uniform(0,h),r.uniform(-.9,.9),r.uniform(26,70),r.gauss(0,.2)),2.2,H(r.choice(HAY[:2])),1,(1,.3))
    f=small(im);f[...,3]=255;return f
def fringe(w,h):                                                         # the same hay hanging down and coming apart: solid at the top, single ends at the bottom
    im=new(w,h,H('8a4a36'),0);blob(im,H('9a5a3c'),[(0,0),(w,0)]+[(w-i*8,h*(.36+.10*r.random())) for i in range(int(w/8)+1)])
    for d,n in((0,150),(1,190),(2,150)):
        for _ in range(n):
            x=r.uniform(-6,w+6);y=r.uniform(-20,h*(.10+.18*d));l=(h-y)*r.uniform(.45,.99);a=pi/2+r.gauss(0,.10+.03*d);b=r.gauss(0,.07);q=r.uniform(2.6,5.0);P=bend(x,y,a,l,b)
            line(im,[(u+q*.5,v) for u,v in P],q,H('7a3c34'),.5*.9,(1,.35));line(im,P,q,H([HAY[4],HAY[5],HAY[3]][r.randrange(3)] if d==0 else r.choice(HAY[1:5]) if d==1 else r.choice(HAY[:3])),1,(1,.45));line(im,[(u-q*.22,v) for u,v in P],q*.32,H('ffffff'),.5,(1,.2))
    g=np.linspace(1,0,h*K)[:,None];im[...,:3]=np.clip(im[...,:3]*(1-.34*np.clip((g-.72)/.28,0,1)[...,None]),0,255).astype(np.uint8);return bleed(small(im),H('e8bc80'))
def spiral(w,h):                                                         # the end of a round bale: hay rolled up, one turn after the other
    im=new(w,h,H('7a4030'));cx,cy=w/2,h/2;R=w/2
    for t in np.linspace(0,tau*5.6,1500):
        rr=R*(t/(tau*5.6))**.9;q=r.uniform(-.5,.5)*R/7.4;x,y=cx+cos(t)*(rr+q),cy+sin(t)*(rr+q);k=abs(q)/(R/14.8);l=r.uniform(16,52);line(im,[(cx+cos(t+s*l/max(rr,10)/6)*(rr+q),cy+sin(t+s*l/max(rr,10)/6)*(rr+q)) for s in range(7)],r.uniform(2.2,4.2),H(r.choice(HAY[:3] if k<.45 else HAY[2:5])),1-.35*k,(1,.5))
    for t in np.linspace(0,tau*5.6,240):rr=R*(t/(tau*5.6))**.9+R/14.8;u=t+tau*5.6/239;line(im,[(cx+cos(t)*rr,cy+sin(t)*rr),(cx+cos(u)*rr,cy+sin(u)*rr)],3.2,H('6a2e2e'),.62)
    for _ in range(40):a=r.uniform(0,tau);rr=R*r.uniform(.1,.9);line(im,bend(cx+cos(a)*rr,cy+sin(a)*rr,r.uniform(0,tau),r.uniform(14,34),.2),2,H(HAY[0]),1,(1,.3))
    f=small(im);f[...,3]=255;return f
def seed(w,h):                                                           # one umbrella from above: fine hairs, each with a soft feather of its own
    im=new(w,h,(255,255,255),0);cx,cy=w/2,h/2;R=w*.485
    yy,xx=np.mgrid[0:h*K,0:w*K];d=np.hypot(xx/K-cx,yy/K-cy)/R;im[...,3]=(np.clip(1-d,0,1)**1.2*140).astype(np.uint8)
    for i in range(30):
        a=tau*i/30+r.gauss(0,.05);l=R*r.uniform(.84,1.0);P=bend(cx,cy,a,l,r.gauss(0,.05));line(im,P,3.4,(255,255,255),1,(1.1,.8))
        for j in range(9):
            t=.30+.68*j/9;x,y=cx+cos(a)*l*t,cy+sin(a)*l*t
            for s in(-1,1):line(im,bend(x,y,a+s*r.uniform(.45,.8),R*r.uniform(.10,.19),-s*.2,3),1.5,(255,255,255),.55,(1,.6))
    blob(im,(255,236,190),oval(cx,cy,6,6),1,2);f=small(im);f[...,:3]=np.maximum(f[...,:3],240);return bleed(f,(255,255,255))
def seedside(w,h):                                                       # and from the side: a stalk with the umbrella on top
    im=new(w,h,(255,255,255),0);cx=w/2;line(im,[(cx,h),(cx,h*.34)],3.4,(255,232,190),.85,(1.3,.8))
    for i in range(23):
        a=-pi/2+(i/22-.5)*2.35+r.gauss(0,.03);l=w*r.uniform(.46,.56);P=bend(cx,h*.36,a,l,(-1 if a>-pi/2 else 1)*.12);line(im,P,3.0,(255,255,255),.95,(1,.8))
        for j in range(6):x,y=P[2+j];[line(im,bend(x,y,a+s*.6,w*r.uniform(.06,.12),0,2),1.4,(255,255,255),.45) for s in(-1,1)]
    return bleed(small(im),(255,255,255))
def petal(w,h):                                                          # a tulip petal, foot at the bottom, tip at the top: a strong middle, fine veins, a pale worn edge
    yy,xx=np.mgrid[0:h*K,0:w*K];u=(xx/(w*K)-.5)*2;v=1-yy/(h*K);im=new(w,h);base=np.ones((h*K,w*K,3),np.float32)*np.array([246,226,214],np.float32)
    mid=np.exp(-(u/.10)**2);base*=(1-.20*mid*(v<.94))[...,None];edge=np.clip((np.abs(u)-.72)/.28,0,1);base=base*(1-edge[...,None]*.75)+np.array([255,250,226],np.float32)*edge[...,None]*.75
    n=noise(w*K,h*K,(160,70),4);base*=(1+.07*n)[...,None];im[...,:3]=np.clip(base,0,255).astype(np.uint8)
    for i in range(-13,14):
        k=i/13;P=[(w*(.5+.5*k*min(1,.30+1.15*sin(pi*min(1,t*.62+.05)))*(1-.35*t**4)),h*(1-t)) for t in np.linspace(0,.99,14)];line(im,P,2.0 if i%3 else 3.0,H('b04a5c'),r.uniform(.08,.26) if i%3 else .34,(1.3,.4));line(im,[(x+2.6,y) for x,y in P],r.uniform(1,3),H('fffdf0'),r.uniform(.2,.5),(1,.4))
    for _ in range(150):x=r.uniform(0,w);y=r.uniform(0,h);line(im,bend(x,y,-pi/2+(x/w-.5)*.5,r.uniform(16,60),.05),r.uniform(1,2.4),H(r.choice(['fffdf0','fff0dc','b85a68'])),.26,(1,.3))
    for _ in range(9):x=r.choice([r.uniform(2,30),r.uniform(w-30,w-2)]);blob(im,H('9a4a40'),oval(x,r.uniform(20,h*.7),r.uniform(3,8),r.uniform(5,13)),.42,2)      # bruises
    f=small(im);f[...,3]=255;return f
def heart(w,h):                                                          # the head of the dandelion, seen from the front: the little pits where the seeds sit, calm in the middle where his face is
    im=new(w,h,H('fff2d6'));yy,xx=np.mgrid[0:h*K,0:w*K];n=noise(w*K,h*K,(120,48,20),9);im[...,:3]=np.clip(np.array(H('f8e4c4'))*(1+.09*n)[...,None],0,255).astype(np.uint8);cx,cy=w/2,h/2;R=w/2
    for i in range(330):
        a=i*2.39996;d=R*1.36*math.sqrt((i+.5)/330);x,y=cx+cos(a)*d,cy+sin(a)*d;fx,fy=(x-cx)/R,(y-cy)/R;calm=min(1,max(0,(math.hypot(fx/.78,(fy-.10)/.66)-.78)/.30));q=2.6+3.4*d/R
        if calm<.04:continue
        blob(im,H('8c4630'),oval(x+.6,y+1.2,q*1.06,q*.92),.62*calm,.9);blob(im,H('fffbe8'),oval(x-.4,y+q*.86,q*.80,q*.26),.75*calm,.8);blob(im,H('5a2430'),oval(x,y-q*.10,q*.46,q*.36),.55*calm,.6)
    for sd in(-1,1):                                                       # bags under his eyes, and the crease from nose to mouth of somebody who is always cross
        ex=cx+sd*w*.196
        for k,(dy,al) in enumerate(((.115,.55),(.150,.34))):line(im,[(ex+cos(t)*w*(.105+.02*k),cy-h*.03+h*dy+sin(t)*h*.030) for t in np.linspace(.25,pi-.25,10)],2.6,H('9a4a38'),al,(.7,.7))
        line(im,[(cx+sd*w*x,cy+h*y) for x,y in((.045,.02),(.085,.055),(.125,.105),(.145,.165),(.135,.215))],2.8,H('9a4a38'),.46,(.5,.9))
    for _ in range(46):x=cx+r.gauss(0,.26)*w;y=cy+h*r.uniform(-.02,.24);blob(im,H('a85a34'),oval(x,y,r.uniform(1,2.1),r.uniform(1,2)),.42,.4)   # freckles
    line(im,[(cx-7,cy-h*.105),(cx-4,cy-h*.045)],2.6,H('8c4630'),.5);line(im,[(cx+7,cy-h*.11),(cx+4,cy-h*.045)],2.6,H('8c4630'),.5)                      # the frown
    f=small(im);f[...,3]=255;return f
def leaf(w,h):                                                           # along x, the fold in the middle
    im=new(w,h,H('ece8cc'));yy,xx=np.mgrid[0:h*K,0:w*K];v=np.abs(yy/(h*K)-.5)*2;im[...,:3]=np.clip(np.array(H('f0ecd0'))*(1+.10*noise(w*K,h*K,(140,50),3))[...,None]*(1-.14*np.exp(-(v/.12)**2))[...,None],0,255).astype(np.uint8)
    for i in range(-9,10):k=i/9;line(im,[(w*t,h*(.5+.48*k*min(1,.35+2.2*t)*(1-.5*max(0,t-.6)))) for t in np.linspace(0,1,14)],r.uniform(1.2,3),H('6a8c62'),r.uniform(.10,.42),(1,.5));line(im,[(w*t,h*(.5+.48*k*min(1,.35+2.2*t)*(1-.5*max(0,t-.6)))+2.2) for t in np.linspace(0,1,14)],r.uniform(1,3),H('ffffee'),r.uniform(.15,.5),(1,.5))
    line(im,[(0,h/2),(w,h/2)],3.4,H('fffff0'),.8,(1.3,.5))
    for _ in range(8):blob(im,H('b08a50'),oval(r.uniform(w*.3,w),r.choice([r.uniform(0,12),r.uniform(h-12,h)]),r.uniform(3,9),r.uniform(2,6)),.45,1.6)
    f=small(im);f[...,3]=255;return f
def eye(w,h):                                                            # tired, yellow, bloodshot, and it means it: a small pupil
    im=new(w,h,H('fbeec2'));cx,cy=w/2,h/2;yy,xx=np.mgrid[0:h*K,0:w*K];d=np.hypot(xx/K-cx,yy/K-cy)/(w/2);im[...,:3]=np.clip(lerp(H('fff8dc'),H('d89a62'),0)*(1-np.clip((d-.45)/.6,0,1)[...,None]*np.array([.12,.30,.46])),0,255).astype(np.uint8)
    for i in range(17):a=tau*i/17+r.gauss(0,.1);line(im,[(cx+cos(a+s*.05*r.gauss(0,1))*w*.5*(1-.09*s),cy+sin(a+s*.05*r.gauss(0,1))*w*.5*(1-.09*s)) for s in range(5)],1.1,H('c8443a'),.6,(1.2,.4))
    blob(im,H('5a1c20'),oval(cx,cy,25,25));blob(im,H('d8641c'),oval(cx,cy,22,22));blob(im,H('ffb43a'),oval(cx,cy+5,16,14),.9,3)
    for i in range(22):a=tau*i/22;line(im,[(cx+cos(a)*11,cy+sin(a)*11),(cx+cos(a)*20,cy+sin(a)*20)],1.2,H('7a2a1c'),.45)
    blob(im,H('16060e'),oval(cx,cy,10.5,11.5));blob(im,H('ffffff'),oval(cx-9,cy-10,5.2,6),1,.4);blob(im,H('ffe9c0'),oval(cx+8,cy+9,2.4,2.4),.8,.4);f=small(im);f[...,3]=255;return f
def button(w,h):                                                         # full color, it shines: worn horn, a raised rim, four holes, a cross of thread
    im=new(w,h,H('b04a10'));cx,cy=w/2,h/2;q=w/2;blob(im,H('e07a1a'),oval(cx,cy,q*.96,q*.96));blob(im,H('ffc04a'),oval(cx-3,cy-4,q*.88,q*.86),1,1.5);blob(im,H('c8620e'),oval(cx,cy,q*.70,q*.70),1,1);blob(im,H('ffb432'),oval(cx+1.5,cy+3,q*.66,q*.64),1,2.4);blob(im,H('ffe27a'),oval(cx-6,cy-8,q*.34,q*.28),.75,6)
    for _ in range(26):a=r.uniform(0,tau);d=q*r.uniform(.2,.9);line(im,bend(cx+cos(a)*d,cy+sin(a)*d,r.uniform(0,tau),r.uniform(5,16),.1,3),1,H('8a3a10'),.4)
    for x,y in((-1,-1),(1,1),(-1,1),(1,-1)):blob(im,H('2a0a10'),oval(cx+x*q*.25,cy+y*q*.25,q*.12,q*.12))
    for a,b in(((-1,-1),(1,1)),((-1,1),(1,-1))):line(im,[(cx+a[0]*q*.25,cy+a[1]*q*.25),(cx+b[0]*q*.25,cy+b[1]*q*.25)],7,H('3a0e18'));line(im,[(cx+a[0]*q*.24-1,cy+a[1]*q*.24-1),(cx+b[0]*q*.24-1,cy+b[1]*q*.24-1)],2.4,H('8a3040'))
    f=small(im);f[...,3]=255;return f
def kite(w,h):
    """The whole sail in full color, seen from the front. x -.74 to .74, y from +.86 (top) down to -1.02; the spars cross at y .22. Alpha: the frayed hem and what the weather took."""
    X=lambda x:(x/.80*.5+.5)*w;Y=lambda y:(.90-y)/1.96*h;im=new(w,h,H('f6e3c0'),0);T,B,L,Rr,C=(0,.86),(0,-1.02),(.74,.22),(-.74,.22),(0,.22);A=lambda p:(X(p[0]),Y(p[1]))
    P=[('d83a34','ff7a3e',T,L),('e0a838','ffe07a',T,Rr),('2f66c8','6aaef4',B,L),('b42a78','f06aa8',B,Rr)]
    yy,xx=np.mgrid[0:h*K,0:w*K];n=noise(w*K,h*K,(150,60,24),12)
    for d,l,a,b in P:
        lay=np.zeros(im.shape[:2],np.uint8);cv2.fillPoly(lay,[np.array([[int(q*K) for q in A(p)] for p in(C,a,b)])],255,cv2.LINE_AA);t=np.clip(np.hypot((xx/K-X(0))/w*2,(yy/K-Y(.22))/h*1.6)*1.15+.16*n,0,1)[...,None];put2=lerp(H(d),H(l),t);m=lay[...,None]/255.;im[...,:3]=np.clip(im[...,:3]*(1-m)+put2*m,0,255).astype(np.uint8);im[...,3]=np.maximum(im[...,3],lay)
        c=np.array(A(C));e=(np.array(A(a)),np.array(A(b)))
        for i in range(15):                                                  # the pull of the wind: folds that run from the crossing to the hem and from corner to corner
            k=r.uniform(.04,.96);q=e[0]*(1-k)+e[1]*k;s=r.uniform(.12,.5);p0=c*(1-s)+q*s;p1=c*.03+q*.97;mm=(p0+p1)/2+np.array([r.gauss(0,5),r.gauss(0,5)]);line(im,[tuple(p0),tuple(mm),tuple(p1)],r.uniform(3,8),H(d)*.72,.24,(.4,1));line(im,[tuple(p0+[4,2]),tuple(mm+[4,2]),tuple(p1+[4,2])],r.uniform(2,5),H(l)*.4+153,.24,(.3,1))
    for _ in range(12):x=r.uniform(-.55,.55);y=r.uniform(-.7,.7);blob(im,H('6a3a30'),oval(X(x),Y(y),r.uniform(8,30),r.uniform(6,20),rot=r.uniform(0,3)),.13,6)  # damp stains
    al=im[...,3].copy()
    for a,b in((T,L),(L,B),(B,Rr),(Rr,T)):                                   # a sewn hem in worn linen
        p,q=np.array(A(a)),np.array(A(b));d=(q-p)/np.linalg.norm(q-p);nn=np.array([-d[1],d[0]]);nn=nn if np.dot(nn,np.array(A((0,0)))-p)>0 else -nn;line(im,[tuple(p+nn*13),tuple(q+nn*13)],3,H('4a1c30'),.35);line(im,[tuple(p+nn*6),tuple(q+nn*6)],12,H('ead2a8'),1);line(im,[tuple(p+nn*3.4),tuple(q+nn*3.4)],4,H('fff6dc'),.9)
        for i in range(int(np.linalg.norm(q-p)/9)):m=p+d*(i*9+5);line(im,[tuple(m+nn*9),tuple(m+nn*9+d*4.6)],2,H('9a4438'),1)
    im[...,3]=np.where(al>0,im[...,3],0)
    for a,b in((C,T),(C,B),(C,L),(C,Rr)):                                    # seams where the four cloths meet
        p,q=np.array(A(a)),np.array(A(b));line(im,[tuple(p),tuple(q)],9,H('5a2038'),.35)
    for x,y,t,s,c1,c2 in((.47,.30,.3,.115,'e8842a','ffbe5a'),(-.36,-.42,-.25,.125,'4c8c3c','a6d468'),(-.22,.58,.5,.085,'34549a','7ea8e8')):   # patches with fat stitches, none of them neat
        co=[(x+(u*cos(t)-v*sin(t))*s,y+(u*sin(t)+v*cos(t))*s*1.05) for u,v in((-1,-1),(1,-.9),(.92,1),(-.9,.94))];Q=[A(p) for p in co];blob(im,H('3a1428'),[(u+2,v+4) for u,v in Q],.5,2.5);blob(im,H(c1),Q);cxy=np.mean(Q,0);blob(im,H(c2),[tuple(lerp(p,cxy,.16)-np.array([1,2])) for p in Q],.8,4)
        for i in range(4):
            p,q=np.array(Q[i]),np.array(Q[(i+1)%4]);d=q-p;l=np.linalg.norm(d);d/=l;nn=np.array([-d[1],d[0]])
            for k in(.16,.39,.62,.85):m=p+d*l*k+d*r.gauss(0,2);a=nn*(7+r.gauss(0,1.2))+d*r.gauss(0,2.4);line(im,[tuple(m-a+[1,2]),tuple(m+a+[1,2])],3.4,H('3a1428'),.45);line(im,[tuple(m-a),tuple(m+a)],3,H('fff2d2'))
    cut=np.zeros(im.shape[:2],np.uint8)                                      # what is missing: bites in the hem and one tear
    for x,y,s in((.60,.02,.050),(-.50,-.33,.045),(.30,-.60,.050),(-.62,.34,.035),(.40,.50,.035),(-.18,-.78,.03)):cv2.fillPoly(cut,[np.array([[int((a+r.gauss(0,2.4))*K),int((b+r.gauss(0,2.4))*K)] for a,b in oval(X(x),Y(y),s*w*.62,s*h*.42,11)])],255,cv2.LINE_AA)
    im[...,3]=np.minimum(im[...,3],255-cut);return bleed(small(im),H('caa078'))
def weave(w,h):                                                          # rope along x
    im=new(w,h,H('8a4a50'));[line(im,[(x,h*1.06),(x+h*.8,-h*.06)],13,H('f0d8c4')) or line(im,[(x-3,h*1.06),(x+h*.8-3,-h*.06)],5,H('ffffff'),.8) for x in range(-h,w+h,19)];f=small(im);f[...,3]=255;return f
def wood(w,h):
    im=new(w,h,H('e8d2b8'));yy,xx=np.mgrid[0:h*K,0:w*K];im[...,:3]=np.clip(np.array(H('ecd6ba'))*(1+.12*noise(w*K,h*K,(300,120),8))[...,None],0,255).astype(np.uint8)
    for _ in range(90):line(im,bend(r.uniform(-60,w),r.uniform(0,h),r.gauss(0,.025),r.uniform(60,240),r.gauss(0,.03)),r.uniform(1,3.4),H(r.choice(['8a5a48','a87458','fffbe8','fff2d8'])),r.uniform(.25,.6),(1,.3))
    for x,y in((70,40),(190,88)):[line(im,oval(x,y,5+k*5,3+k*2.6)+[(x+5+k*5,y)],1.8,H('7a4438'),.55) for k in range(4)]
    f=small(im);f[...,3]=255;return f
def root(w,h):                                                           # a root: rings around it, dirt in every one
    im=new(w,h,H('f2dcc0'));[line(im,[(x+r.gauss(0,2),-2),(x+r.gauss(0,4),h*.5),(x+r.gauss(0,2),h+2)],r.uniform(1.2,3),H(r.choice(['a05a40','8a4636'])),r.uniform(.15,.5)) or line(im,[(x+4,-2),(x+4+r.gauss(0,3),h*.5),(x+4,h+2)],2.2,H('fffbe6'),.7) for x in np.arange(4,w,9.5)];f=small(im);f[...,3]=255;return f
def cloth(w,h):
    im=new(w,h,H('f0e4da'));im[...,:3]=np.clip(np.array(H('f4e8dc'))*(1+.09*noise(w*K,h*K,(90,40),5))[...,None],0,255).astype(np.uint8);[line(im,bend(r.uniform(-20,w),r.uniform(0,h),r.gauss(0,.12),r.uniform(50,160),r.gauss(0,.08)),r.uniform(3,9),H(r.choice(['b88a98','ffffff','fff6e8'])),.26,(1,.3)) for _ in range(46)]
    for y in range(0,h,5):line(im,[(0,y),(w,y)],.8,H('a07080'),.16)
    f=small(im);f[...,3]=255;return f
def plain(w,h):
    im=new(w,h);im[...,:3]=np.clip(np.array(H('f4e8dc'))*(1+.05*noise(w*K,h*K,(130,60,30),6))[...,None],0,255).astype(np.uint8);f=small(im);f[...,3]=255;return f
def bow(w,h):                                                            # a ribbon end: folds that come out of the knot (left), a frayed end (right)
    im=new(w,h,H('f2e2da'));[line(im,[(0,h*(.5+.12*k)),(w,h*(.5+.5*k)+r.gauss(0,4))],r.uniform(3,8),H('8a4a68'),.36,(1.2,.4)) or line(im,[(0,h*(.5+.12*k)+4),(w,h*(.5+.5*k)+9)],3,H('ffffff'),.65,(1,.6)) for k in np.linspace(-.9,.9,7)]
    lay=np.zeros(im.shape[:2],np.uint8);cv2.fillPoly(lay,[np.array([(0,0)]+[(int((w-(14 if i%2 else 2)-r.uniform(0,6))*K),int(h*i/14*K)) for i in range(15)]+[(0,h*K)])],255,cv2.LINE_AA);im[...,3]=lay;return bleed(small(im),H('f2e2da'))
def flower(w,h):                                                         # a small flower from above, dark heart at (.5,.5): the corners carry its color
    im=new(w,h,(255,255,255),0);cx,cy=w/2,h/2
    for i in range(7):a=tau*i/7;P=[(cx+cos(a+s*.42*k)*w*q,cy+sin(a+s*.42*k)*w*q) for s,k,q in((0,0,.02),(1,.7,.22),(1,1,.38),(1,.5,.48),(0,0,.45),(-1,.5,.49),(-1,1,.38),(-1,.7,.22))];blob(im,H('a87a84'),[(x+1.5,y+3) for x,y in P],.6,1);blob(im,H('fff4ec'),P);line(im,[(cx,cy),(cx+cos(a)*w*.40,cy+sin(a)*w*.40)],4,H('b07a88'),.5,(1.4,.3))
    blob(im,H('3a1626'),oval(cx,cy,13,13));blob(im,H('f0b040'),oval(cx-1,cy-2,8,7),1,1.5);return bleed(small(im),H('f0dcd4'))
def gum(w,h):                                                            # the inside of the tulip: folds running to the throat (left = throat)
    im=new(w,h,H('d8a4a0'));[line(im,[(0,h*(.5+.4*k)),(w,h*(.5+.5*k))],r.uniform(4,10),H(r.choice(['7a3a52','fff0dc','96506a'])),.5,(1,.7)) for k in np.linspace(-1,1,19)];f=small(im);f[...,3]=255;return f
def skin(w,h):                                                           # the brown paper of a bulb, along x = up: long fibers, a torn edge at the far end
    im=new(w,h,H('ecd2ae'));[line(im,bend(r.uniform(-30,w),r.uniform(0,h),r.gauss(0,.03),r.uniform(80,240),r.gauss(0,.03)),r.uniform(1,4),H(r.choice(['8a4a34','fff2d4','a86a44','fffbe8'])),r.uniform(.3,.7),(1,.4)) for _ in range(110)];f=small(im);f[...,3]=255;return f
if __name__=='__main__':
    A=np.zeros((1024,1024,4),np.float32);A[...,:3]=236;A[...,3]=255
    for k,(x,y,w,h) in REG.items():
        if k in('white','dark'):im=np.zeros((h,w,4),np.float32);im[...]=(255,255,255,255) if k=='white' else (255,255,255,255)
        else:im=globals()[k](w,h)
        A[y:y+h,x:x+w]=im
    from PIL import Image
    OUT.mkdir(parents=True,exist_ok=True);Image.fromarray(np.clip(A,0,255).astype(np.uint8),'RGBA').save(OUT/'bloom_near.webp',quality=82,method=6,alpha_quality=80,exact=True);print((OUT/'bloom_near.webp').stat().st_size)
