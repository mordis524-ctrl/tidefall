"""Paints the start island's ground pictures (no Blender): python3 tools/atelier/isle/paint_ground.py
 ground.webp  tiles. red = sand (ripples and dabs), green = turf (short strokes of grass), blue = soft blotches
 stones.webp  tiles. red = flagstones (0 in the gaps), green = tone of each stone, blue = brushed light on it
 shells.webp  4 x 4 pictures lying on the sand: shells, starfish, pebbles, weed, twigs
 water.webp   tiles. red = soft swell, green = foam lace (bright threads round open cells), blue = short glints
 rock.webp    tiles. red = tone of the chipped faces, green = light on their edges, blue = cracks
 plaza.webp   the compass laid into the middle of the green"""
import numpy as np, cv2
from math import *
from pathlib import Path
OUT=Path(__file__).resolve().parents[3]/'assets/art/island'; OUT.mkdir(exist_ok=True,parents=True)
N=1024; rng=np.random.default_rng(22)
def soft(n,octs,seed):   # tiling noise 0..1
    r=np.random.default_rng(seed); a=np.zeros((n,n),np.float32); w=0
    for o in octs:
        k=r.random((o,o)).astype('f'); k=np.pad(k,2,mode='wrap'); b=cv2.resize(k,None,fx=n/o,fy=n/o,interpolation=cv2.INTER_CUBIC); m=int(2*n/o); b=b[m:m+n,m:m+n]; g=1/o; a+=b[:n,:n]*g; w+=g
    a/=w; return np.clip((a-a.mean())/a.std()*.22+.5,0,1)
def wrapfill(im,pts,val,al=1):
    p=np.asarray(pts,np.float32); lo=p.min(0); hi=p.max(0)
    for ox in (-N,0,N):
        for oy in (-N,0,N):
            if hi[0]+ox<0 or lo[0]+ox>N or hi[1]+oy<0 or lo[1]+oy>N: continue
            q=np.round((p+[ox,oy])*16).astype(np.int32); cv2.fillPoly(im,[q],float(val),cv2.LINE_AA,4)
def dab(x,y,l,w,a,n=9):   # a brush dab: a lens shape
    t=np.linspace(-1,1,n); e=w*(1-t*t)**.7; P=np.r_[np.c_[t*l,e],np.c_[t[::-1]*l,-e[::-1]]]; c,s=cos(a),sin(a); return P@np.array([[c,s],[-s,c]])+[x,y]
# ---- sand
yy,xx=np.mgrid[:N,:N].astype('f'); n1,n2=soft(N,[4,8],1),soft(N,[3,6,12],2)
ph=yy/N*tau*13+ (n1-.5)*17+np.sin(xx/N*tau*2)*1.0; rip=.5+.5*np.sin(ph); rip=rip**1.5
sand=(.50+.20*(rip-.4)*np.clip((n2-.30)*2.6,0,1.2)+.22*(soft(N,[16,32,64],3)-.5)).astype('f')
gx,gy=cv2.Sobel(cv2.GaussianBlur(ph.astype('f'),(0,0),6),cv2.CV_32F,1,0),cv2.Sobel(cv2.GaussianBlur(ph.astype('f'),(0,0),6),cv2.CV_32F,0,1)
for i in range(5200):
    x,y=rng.random(2)*N; j,k=int(y),int(x); a=atan2(gy[j,k],gx[j,k])+pi/2+(rng.random()-.5)*.5; wrapfill(sand,dab(x,y,8+rng.random()*22,1.4+rng.random()*3.2,a),np.clip(sand[j,k]+(rng.random()-.47)*.24,0,1))
sand=cv2.GaussianBlur(sand,(0,0),.8)
for i in range(900):    # grains and tiny pebbles, each with a little shadow
    x,y=rng.random(2)*N; r=1.1+rng.random()**4*4.2; wrapfill(sand,dab(x+r*.5,y+r*.6,r*1.2,r*.8,0),.22); wrapfill(sand,dab(x,y,r*1.15,r*.8,rng.random()*3),.62+.38*rng.random())
# ---- turf: layered short blades, dark at the foot and light at the tip, leaning every way but mostly up the picture
turf=(.24+.16*(soft(N,[8,16,32],4)-.5)).astype('f'); patch=soft(N,[4,8,16],5)
def blade(x,y,L,w,a,v0,v1):
    c,s=sin(a),-cos(a); m=4
    for k in range(m):
        t0,t1=k/m,(k+1)/m+.04; f=lambda t:np.array([x+c*L*t+ (a*8)*t*t,y+s*L*t]); q=np.array([-s,c]); w0,w1=w*(1-t0)**.8,w*max(0,1-t1)**.8
        wrapfill(turf,[f(t0)-q*w0,f(t0)+q*w0,f(t1)+q*w1,f(t1)-q*w1],v0+(v1-v0)*(k+.7)/m)
for lay,(cnt,b,g) in enumerate([(2600,.20,.44),(2600,.28,.62),(2300,.36,.84)]):
    P=rng.random((cnt,2))*N; P=P[np.argsort(P[:,1])]
    for x,y in P:
        v=(patch[int(y),int(x)]-.5)*.5; n=3
        for q in range(n): blade(x+(q-1)*5,y+rng.random()*4,20+rng.random()*24,3.0+rng.random()*2.2,(q-1)*.42+(rng.random()-.5)*.6,np.clip(b+v*.5,.05,1),np.clip(g+v+(rng.random()-.5)*.2,.1,1))
blot=soft(N,[4,8,16,32],6)
def save(name,ch,q=88):
    im=(np.clip(np.dstack(ch[::-1]),0,1)*255).astype('u1'); cv2.imwrite(str(OUT/name),im,[cv2.IMWRITE_WEBP_QUALITY,q]); print(name,(OUT/name).stat().st_size)
save('ground.webp',[sand,turf,blot])
# ---- flagstones: rounded cells with a worn, lighter upper left edge
G=9; pts=np.array([[(i+.5+(rng.random()-.5)*.72)/G,(j+.5+(rng.random()-.5)*.72)/G] for j in range(G) for i in range(G)])*N; ton=rng.random(len(pts))
A=np.concatenate([pts+[ox,oy] for ox in (-N,0,N) for oy in (-N,0,N)]); T=np.tile(ton,9)
wx=(soft(N,[8,16],7)-.5)*34; wz=(soft(N,[8,16],8)-.5)*34; d1=np.full((N,N),1e9,'f'); d2=d1.copy(); own=np.zeros((N,N),int)
for i,(a,b) in enumerate(A):
    if a<-200 or a>N+200 or b<-200 or b>N+200: continue
    d=np.hypot(xx+wx-a,yy+wz-b); c=d<d1; d2=np.where(c,d1,np.minimum(d2,d)); own=np.where(c,i,own); d1=np.where(c,d,d1)
e=(d2-d1)/2; e=cv2.GaussianBlur(np.pad(e,40,mode='wrap'),(0,0),4)[40:-40,40:-40]; mask=np.clip((e-5)/5,0,1); hgt=np.clip((e-5)/20,0,1)**.6
H=cv2.GaussianBlur(np.pad(hgt,40,mode='wrap'),(0,0),2)[40:-40,40:-40]; lit=np.clip(.5+(np.roll(H,-3,0)-np.roll(H,3,0)+np.roll(H,-3,1)-np.roll(H,3,1))*1.5,0,1); lit=lit*.8+.2*soft(N,[16,32,64],9)
tone=T[own]*.7+.3*soft(N,[12,24],10); save('stones.webp',[mask,tone,lit])
# ---- water: no grain in it, so nothing on the sea looks sandy
pad=lambda a,k,s_:cv2.GaussianBlur(np.pad(a,k,mode='wrap'),(0,0),s_)[k:-k,k:-k]
def cells(n,seed,warp,sx=1.):   # distance to the nearest and second nearest point, tiling
    r=np.random.default_rng(seed); p=r.random((n,2))*N; A=np.concatenate([p+[ox,oy] for ox in (-N,0,N) for oy in (-N,0,N)]); from scipy.spatial import cKDTree
    a=(soft(N,[4,8,16],seed+1)-.5)*warp; b=(soft(N,[4,8,16],seed+2)-.5)*warp; d,i=cKDTree(A*[sx,1]).query(np.c_[((xx+a)*sx).ravel(),(yy+b).ravel()],k=2); return d[:,0].reshape(N,N).astype('f'),d[:,1].reshape(N,N).astype('f'),(i[:,0]%n).reshape(N,N)
w1=pad(soft(N,[3,6,12],30),40,3); a,b,_=cells(90,31,150); e1=np.exp(-((b-a)/9.)**2); a,b,_=cells(330,34,70); e2=np.exp(-((b-a)/5.)**2); thick=np.clip((soft(N,[4,8],37)-.35)*2.2,0,1)
lace=pad(np.clip(e1*(.55+.6*thick)+e2*.55*thick,0,1),40,1.6); gl_=np.zeros((N,N),np.float32); gm=soft(N,[4,8],38)
for i in range(1500):
    x,y=rng.random(2)*N
    if gm[int(y),int(x)]<.52: continue
    wrapfill(gl_,dab(x,y,10+rng.random()*30,1.0+rng.random()*2.2,(rng.random()-.5)*.25),.5+.5*rng.random())
save('water.webp',[w1,lace,pad(gl_,40,1.)])
# ---- rock: big chipped planes, smaller chips inside them, a few cracks
a,b,o1=cells(34,41,60,.8); r1=np.random.default_rng(5).random(34); a2,b2,o2=cells(150,44,34,.8); r2=np.random.default_rng(6).random(150)
gx1=np.random.default_rng(7).normal(size=(34,2)); pl=np.clip(((xx%N)/N-.5)*0+.0,0,0); edge1=np.exp(-((b-a)/7.)**2); edge2=np.exp(-((b2-a2)/4.)**2); T1=r1[o1]*.62+r2[o2]*.38
grad=pad((a/np.maximum(b,1)).astype('f'),40,5); tone=pad(np.clip(T1*.8+.2*(1-grad),0,1).astype('f'),40,.9); strokes=cv2.resize(soft(N,[32,64,128],46),(N,N)); tone=tone*.86+.14*strokes
lt=np.clip(pad(np.roll(np.roll(edge1,-3,0),-2,1).astype('f'),40,1.4)*.9+pad(np.roll(edge2,-2,0).astype('f'),40,1.)*.45,0,1); ck=np.clip(pad(np.roll(edge1,3,0).astype('f'),40,1.6)*(soft(N,[4,8,16],47)>.44)+pad(np.roll(edge2,2,0).astype('f'),40,.9)*.30,0,1)
save('rock.webp',[tone,lt,ck])
# ---- things on the sand
C=256; at=np.zeros((C*4,C*4,4),np.float32); hexc=lambda s:np.array([int(s[i:i+2],16) for i in (4,2,0)],float)/255
SS=3
def cell(k,draw):
    im=np.zeros((C*SS,C*SS,3),np.float32); al=np.zeros((C*SS,C*SS),np.float32)
    def put(P,col,shade=None):
        q=np.round(np.asarray(P,float)*SS*16).astype(np.int32); m=np.zeros_like(al); cv2.fillPoly(m,[q],1.,cv2.LINE_AA,4); c=hexc(col); im[:]=im*(1-m[...,None])+c*m[...,None]; al[:]=np.maximum(al,m)
    draw(put); im=cv2.resize(im,(C,C),interpolation=cv2.INTER_AREA); al2=cv2.resize(al,(C,C),interpolation=cv2.INTER_AREA)
    c=np.where(al2[...,None]>.02,im/np.maximum(al2,.02)[...,None],0); sh=cv2.GaussianBlur(np.roll(np.roll(al2,9,1),7,0),(0,0),7)*.5; a=al2+sh*(1-al2); rgb=(c*al2[...,None]+hexc('6b3f78')*(sh*(1-al2))[...,None])/np.maximum(a,1e-3)[...,None]
    j,i=divmod(k,4); at[j*C:(j+1)*C,i*C:(i+1)*C]=np.dstack([rgb,a])
def fan(c0,c1,c2,rib=9,r=92):
    def d(put):
        cx,cy=128,196; put([(cx-26,cy-6),(cx-34,cy+16),(cx+34,cy+16),(cx+26,cy-6)],c0)
        for i in range(rib):
            a0=-1.12+2.24*i/rib; a1=-1.12+2.24*(i+1)/rib; am=(a0+a1)/2; R=r*1.62*(1-.10*abs(am)); f=lambda a,q:(cx+sin(a)*q,cy-cos(a)*q); g=.03
            arc=[f(am+(a1-am)*cos(t),R*(.93+.07*sin(t))) for t in np.linspace(pi,0,9)]; put([(cx,cy)]+arc,c0); arc2=[f(am+(a1-g-am)*cos(t),R*.98*(.93+.07*sin(t))) for t in np.linspace(pi,0,9)]; put([(cx,cy-6)]+arc2,c1); put([f(am-.035,24),f(a0+.05,R*.9),f(am-.01,R*.95),f(am,30)],c2)
        for q in (.45,.68): put([f2 for f2 in [(cx+sin(a)*r*1.62*q,cy-cos(a)*r*1.62*q) for a in np.linspace(-1.05,1.05,20)]]+[(cx+sin(a)*r*1.62*(q-.03),cy-cos(a)*r*1.62*(q-.03)) for a in np.linspace(1.05,-1.05,20)],c0)
    return d
def star(c0,c1,c2):
    def d(put):
        for R,col,w in ((108,c0,40),(98,c1,31)):
            P=[]; 
            for i in range(5):
                a=i*tau/5+.2
                for t,rr in ((-.46,.40),(-.20,.80),(-.07,.98),(.07,.98),(.20,.80),(.46,.40)): P.append((128+sin(a+t*1.0)*R*rr,128-cos(a+t)*R*rr))
            put(P,col)
        for i in range(5):
            a=i*tau/5+.2; q=(cos(a),sin(a)); 
            for t in np.linspace(.12,.84,8): r=7.5*(1.1-t); X,Y=128+sin(a)*98*t,128-cos(a)*98*t; put([(X+r*cos(u),Y+r*sin(u)) for u in np.linspace(0,tau,12)],c2)
            for s in (-1,1):
                for t in np.linspace(.3,.7,4): r=4; X,Y=128+sin(a+s*.16/t*.5)*98*t,128-cos(a+s*.16/t*.5)*98*t; put([(X+r*cos(u),Y+r*sin(u)) for u in np.linspace(0,tau,9)],c2)
    return d
def spiral(c0,c1,c2):
    def d(put):
        for i in range(8):
            t=i/7; X=60+130*t; Y=170-78*t; r=52*(1-t)**.85+7; a=-.54
            for q,col in ((1,c0),(.86,c1)): put([(X+r*q*(.62*cos(u)*cos(a)-sin(u)*sin(a)),Y+r*q*(.62*cos(u)*sin(a)+sin(u)*cos(a))) for u in np.linspace(0,tau,26)],col)
            put([(X-3+r*.6*(.5*cos(u)*cos(a)-sin(u)*sin(a)),Y-r*.3+r*.3*(.62*cos(u)*sin(a)+sin(u)*cos(a))) for u in np.linspace(0,tau,18)],c2)
        put([(52+22*cos(u),188+14*sin(u)) for u in np.linspace(0,tau,20)],c0)
    return d
def stones(seed,cols):
    def d(put):
        r=np.random.default_rng(seed)
        for i in range(6):
            a=r.random()*tau; q=22+52*r.random(); X,Y=128+cos(a)*q*1.1,132+sin(a)*q; s=16+r.random()*22; c=cols[i%len(cols)]; k=r.random(9)*.25+.85; P=np.array([(cos(u)*s*k[j],sin(u)*s*.78*k[j]) for j,u in enumerate(np.linspace(0,tau,9,endpoint=False))]); Q=[]
            for j in range(9):
                p0,p1=P[j],P[(j+1)%9]; Q+=[p0*.85+p1*.15,p0*.5+p1*.5]
            Q=np.array(Q); put(Q+[X,Y],c[0]); put(Q*.86+[X-2,Y-3],c[1]); put(Q*.45+[X-s*.2,Y-s*.24],c[2])
    return d
def weed(c0,c1,seed):
    def d(put):
        r=np.random.default_rng(seed)
        for i in range(9):
            a=-1.5+3*i/8+(r.random()-.5)*.3; L=70+45*r.random(); x,y=128,190; P=[]
            for k in range(12): t=k/11; P.append((x+sin(a)*L*t+9*sin(t*9+i),y-cos(a)*L*t*1.1)) 
            P=np.array(P); w=(9*(1-np.linspace(0,1,12))+3)[:,None]; n=np.gradient(P,axis=0); n=np.c_[-n[:,1],n[:,0]]/np.hypot(n[:,0],n[:,1])[:,None]; put(np.r_[P+n*w,(P-n*w)[::-1]],c0 if i%2 else c1)
    return d
def twig(c0,c1,c2,seed):
    def d(put):
        r=np.random.default_rng(seed); 
        def limb(p,a,L,w):
            q=(p[0]+cos(a)*L,p[1]+sin(a)*L); n=np.array([-sin(a),cos(a)]); p,q=np.array(p),np.array(q); put([p-n*w,p+n*w,q+n*w*.45,q-n*w*.45],c0); put([p-n*w*.8,p+n*w*.25,q+n*w*.1,q-n*w*.4],c1); put([p-n*w*.55,p-n*w*.2,q-n*w*.2,q-n*w*.3],c2); return q,p
        a=-.35; q,p=limb((34,168),a,186,13)
        for t,s,L in ((.35,-1,62),(.55,1,52),(.75,-1,40)): limb(tuple(p+(q-p)*t),a+s*.75,L,6)
    return d
D=[fan('8f3f6a','ff9db4','ffe3d2'),fan('9a5a2c','ffc76b','fff3c4'),fan('5a4a9a','b9a6ee','f3e9ff',7),star('a33a3e','ff8a5c','ffe0a8'),star('6a3a92','c58af0','ffe6ff'),spiral('8a4a5e','ffd2b0','fff8ea'),spiral('2f6f8a','7fd6d2','eafff4'),stones(1,[('5d4a80','9c88bd','dcd0ee'),('7a4f66','c793a0','ffe0d2')]),
   stones(2,[('3f5f86','86aecb','e0f4f6'),('6a4a7e','b295c6','f2e2f6'),('8a5a4a','dca078','ffe8c0')]),weed('14605c','3fae78',3),weed('8a2f52','e06a7c',4),twig('5e3a4e','b98a78','f2d6b6',5),fan('2c7a86','7fe0d0','f0fff0',8,80),star('2d7088','62cfd0','effff2'),stones(5,[('85506a','e6a0ae','fff0e6'),('4c6a92','9cc4dc','f4ffff')]),twig('6a4456','cfa084','fff0d0',9)]
for i,d in enumerate(D): cell(i,d)
cv2.imwrite(str(OUT/'shells.webp'),(np.clip(at,0,1)*255).astype('u1'),[cv2.IMWRITE_WEBP_QUALITY,90]); print('shells',(OUT/'shells.webp').stat().st_size)
# ---- the compass in the green: pale stone, a tide ring and an eight pointed star
S=1024; pl=np.zeros((S*2,S*2,3),np.float32); al=np.zeros((S*2,S*2),np.float32); cx=S
def P(poly,col): q=np.round(np.asarray(poly)*16).astype(np.int32); cv2.fillPoly(pl,[q],tuple(hexc(col).tolist()),cv2.LINE_AA,4); cv2.fillPoly(al,[q],1.,cv2.LINE_AA,4)
def ring(r0,r1,col,n,gap=.012,var=0,seed=0):
    r=np.random.default_rng(seed)
    for i in range(n):
        a0,a1=i*tau/n+gap/ (r1/S),(i+1)*tau/n-gap/(r1/S); c=hexc(col)*(1+(r.random()-.5)*var); c=np.clip(c,0,1); t=np.linspace(a0,a1,8); j=(r.random(2)-.5)*8; poly=np.r_[np.c_[cx+np.cos(t)*(r1+j[0]),cx+np.sin(t)*(r1+j[0])],np.c_[cx+np.cos(t[::-1])*(r0+j[1]),cx+np.sin(t[::-1])*(r0+j[1])]]
        q=np.round(poly*16).astype(np.int32); cv2.fillPoly(pl,[q],tuple(c.tolist()),cv2.LINE_AA,4); cv2.fillPoly(al,[q],1.,cv2.LINE_AA,4)
circ=lambda r:[(cx+cos(t)*r,cx+sin(t)*r) for t in np.linspace(0,tau,120)]
P(circ(990),'8a6f9c'); ring(842,980,'f2cfb8',30,.012,.22,1); ring(700,826,'2fa9b4',44,.010,.28,2)
for i in range(22): # waves on the tide ring
    a=i*tau/22; t=np.linspace(0,1,14); aa=a+t*tau/22; rr=763+34*np.sin(t*tau); w=11*np.sin(t*pi)+2; P(np.r_[np.c_[cx+np.cos(aa)*(rr+w),cx+np.sin(aa)*(rr+w)],np.c_[cx+np.cos(aa[::-1])*(rr-w)[::-1],cx+np.sin(aa[::-1])*(rr-w)[::-1]]],'d8fff0')
ring(664,690,'ffc65a',60,.006,.12,3); P(circ(656),'8a6f9c'); ring(470,652,'fbe6cb',18,.012,.14,4); ring(300,460,'f4d3c4',14,.012,.16,5); P(circ(300),'fbe6cb')
def pt(a,r): return (cx+sin(a)*r,cx-cos(a)*r)
for k,(R,w,c1,c2,off) in enumerate([(520,.36,'c9567c','ff9fae',pi/4),(640,.34,'127a92','58d8cc',0)]):
    for i in range(4):
        a=off+i*pi/2; b=R*.34; P([pt(a,R+16),pt(a+pi/4*1.0,b+16),pt(a,0),pt(a-pi/4,b+16)],'5c3d74'); P([pt(a,R),pt(a+pi/4,b*.92),pt(a,0)],c1); P([pt(a,R),pt(a-pi/4,b*.92),pt(a,0)],c2)
P(circ(118),'5c3d74'); P(circ(106),'ffc65a'); P(circ(74),'fff1b8')
g=cv2.resize(np.dstack([soft(1024,[8,16,32,64],11)]*3).astype('f'),(S*2,S*2)); pl=np.clip(pl*(.80+.40*g),0,1); al*=1
im=np.dstack([pl,al]); im=cv2.resize(im,(S,S),interpolation=cv2.INTER_AREA); cv2.imwrite(str(OUT/'plaza.webp'),(im*255).astype('u1'),[cv2.IMWRITE_WEBP_QUALITY,88]); print('plaza',(OUT/'plaza.webp').stat().st_size)
