# shot 10, the ship: python3 ship.py [look i j k ...]   reads clips/10_ship.mp4, writes 10_ship_fx.avi (or /tmp/w/10_*.png)
# The clip is stitched from its clean pieces (at 5.4 s the foam pops away), the water runs faster than Flow made it, the light grows
import cv2,numpy as np,sys,os
N=204;W,H=1280,720;HOR=278;EXTRA=.75;PER=26.
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
blur=lambda a,s:cv2.GaussianBlur(a,(0,0),s)
S=lambda a,b,x:(lambda u:u*u*(3-2*u))(np.clip((x-a)/(b-a),0,1))
c=cv2.VideoCapture('clips/10_ship.mp4');F=[]
while 1:
    k,f=c.read()
    if not k:break
    F.append(f)
# ---- the ship, a rough outline is enough: behind the ropes the sea hardly moves
P=np.array([(362,642),(338,610),(316,560),(312,470),(340,300),(376,196),(424,196),(452,150),(490,88),(600,112),(612,150),(640,196),(716,376),(716,430),(672,470),(655,530),(570,584),(436,636)],np.int32)
ship=cv2.fillPoly(np.zeros((H,W),np.uint8),[P],1);dist=cv2.distanceTransform(1-ship,cv2.DIST_L2,5)
near=S(70,8,dist)                                               # 1 on the ship, 0 out on the water
G=[cv2.cvtColor(f,cv2.COLOR_BGR2GRAY) for f in F]
def pose(i,j):                                                  # how the ship sits in picture j, seen from picture i
    p=cv2.goodFeaturesToTrack(G[i],400,.01,6,mask=cv2.erode(ship,np.ones((9,9))));q,s,_=cv2.calcOpticalFlowPyrLK(G[i],G[j],p,None,winSize=(31,31));s=s[:,0]>0
    return cv2.estimateAffinePartial2D(p[s],q[s],ransacReprojThreshold=2)[0].astype(np.float32)
# ---- pieces of the clip: from, to. Join: picture 95 -> 148 and 183 -> 46 (the foam at the bow is low, the ship sits nearly the same). Each piece melts into the next over X pictures
X=12;R=30;PC=[(4,95),(148,183),(46,130)]
TL=[];s=0
for n,(a,b) in enumerate(PC): TL.append((s,a,b));s+=b-a
CUT=[t[0] for t in TL[1:]]
I2=np.array([[1,0,0],[0,1,0]],np.float32)
def move(M,k):                                                  # part of the way of a small move, only on the ship
    A=I2+(M-I2)*k;return (A[0,0]*xx+A[0,1]*yy+A[0,2]-xx)*near,(A[1,0]*xx+A[1,1]*yy+A[1,2]-yy)*near
JO=[(pose(PC[n][1],PC[n+1][0]),pose(PC[n+1][0],PC[n][1])) for n in range(len(PC)-1)]
def lean(i,n):                                                  # long before and after a join the ship already leans over to the other piece
    mx=my=0
    if n and i<CUT[n-1]+R: k=float(S(-R,R,i-CUT[n-1]));p,q=move(JO[n-1][0],1-k);mx,my=mx+p,my+q
    if n<len(CUT) and i>CUT[n]-R: k=float(S(-R,R,i-CUT[n]));p,q=move(JO[n][1],k);mx,my=mx+p,my+q
    return mx,my
def plate(i):
    """the pictures that make up picture i: which one, how much, the push for the ship"""
    L=[]
    for n,(s,a,b) in enumerate(TL):
        lo=s-(X//2 if n else 0);hi=s+b-a+(X//2 if n<len(CUT) else 0)
        if lo<=i<hi:
            u=1.
            if n and i<s+X//2: u=(i-lo+.5)/X
            if n<len(CUT) and i>=hi-X: u=1-(i-hi+X+.5)/X
            L.append((a+i-s,u,*lean(i,n)))
    return L
def morph(L):                                                   # only in a join: the two ships are bent into each other, no double masts, no double flag
    A,B=[cv2.remap(F[a],xx+mx,yy+my,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT_101) for a,_,mx,my in L];u=float(S(0,1,L[1][1]))
    D=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM);gA,gB=[cv2.cvtColor(q,cv2.COLOR_BGR2GRAY) for q in (A,B)];f,g=D.calc(gA,gB,None),D.calc(gB,gA,None);w=S(.25,.75,u)
    f,g=blur(f,1.5),blur(g,1.5)
    return cv2.remap(A,xx+g[...,0]*u,yy+g[...,1]*u,cv2.INTER_CUBIC).astype(np.float32)*(1-w)+cv2.remap(B,xx+f[...,0]*(1-u),yy+f[...,1]*(1-u),cv2.INTER_CUBIC).astype(np.float32)*w
# ---- how the water runs in the clip
acc=[]
for j in list(range(4,120,6))+list(range(146,188,6)): acc.append(cv2.calcOpticalFlowFarneback(G[j],G[j+1],None,.5,4,25,3,7,1.5,0))
V=np.median(np.array(acc),0);wat=((1-ship)*(yy>HOR+12)).astype(np.float32);wt=blur(wat,22)+1e-4;V=np.dstack([blur(V[...,k]*wat,22)/wt for k in (0,1)])*(S(14,62,dist)*S(HOR+8,HOR+90,yy))[...,None]
rng=np.random.default_rng(3)
def tex(h,w,b,o,seed):
    r=np.random.default_rng(seed);a=np.zeros((h,w),np.float32);t=0
    for i in range(o): z=r.random((int(b*2**i*h/w)+3,int(b*2**i)+3)).astype(np.float32);a+=cv2.resize(z,(w,h),interpolation=cv2.INTER_CUBIC)*.55**i;t+=.55**i
    a/=t;return (a-a.mean())/a.std()
PH=tex(H,W,5,2,5)*.33;PT=tex(H,W,16,2,6);PT=S(-1.6,1.6,PT)*(1-near)+.5*near                                            # every patch of water at its own time, so nothing pulses
T=tex(300,2400,14,5,7);T2=tex(300,2400,30,4,8)
def water(i):
    L=plate(i);o=np.zeros((H,W,3),np.float32);p=i/PER+PH
    for k in (0,.5):
        q=(p+k)%1.;w=(1-np.abs(2*q-1));w=S(.18,.82,w);d=(q-.5)*PER*EXTRA
        for m_,(a,u,mx,my) in enumerate(L):
            if len(L)>1: e=S(0,1,np.clip((L[1][1]*1.75-PT*.75),0,1));u=e if m_ else 1-e          # every patch changes over at its own time
            o+=cv2.remap(F[a],xx-V[...,0]*d+mx,yy-V[...,1]*d+my,cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT_101).astype(np.float32)*(w*u)[...,None]
    if len(L)>1: k=S(24,9,dist)[...,None];o=o*(1-k)+morph(L)*k
    return o
def frame(i):
    t=i/24;o=water(i)
    o+=(o-blur(o,1.6))*.35*(1-near)[...,None]*(yy>HOR+20)[...,None]        # what the melting took from the water
    free=S(3,16,dist);g=S(1.5,7.5,t)
    # mist that really drifts, low in front of the island
    u=((xx*.9+t*11)%2399).astype(np.float32);v=((yy-120)*1.1).astype(np.float32);n1=cv2.remap(T,u,v,cv2.INTER_LINEAR);n2=cv2.remap(T2,((xx*1.1-t*7+900)%2399).astype(np.float32),v,cv2.INTER_LINEAR)
    m=S(-.5,1.7,n1*.7+n2*.45+.2);band=np.exp(-((yy-(272+5*n1))/26)**2)*np.exp(-(np.abs(xx-935)/255)**4);hi=np.exp(-((yy-(228+12*n2))/20)**2)*np.exp(-((xx-925)/150)**2)
    a=np.clip(band*m*.62+hi*m*.40,0,.8)*free;o=o*(1-a[...,None])+np.array([200,226,248],np.float32)*a[...,None]
    # morning light behind it
    r=np.exp(-(((xx-922)/330)**2+((yy-225)/170)**2));o=255-(255-o)*(1-(r*free*g*.34)[...,None]*np.array([.35,.72,1.],np.float32))
    path=np.exp(-((xx-(915-(yy-HOR)*.18))/(70+(yy-HOR)*.38))**2)*S(HOR+4,HOR+40,yy)*S(700,420,yy)*free;l=o.mean(2);hot=S(150,235,l)*path
    o+=(hot*g*46+path*g*7)[...,None]*np.array([.45,.80,1.],np.float32)
    e=S(170,235,l)*(1-free)*(yy<470);o+=(e*g*10)[...,None]*np.array([.3,.75,1.],np.float32)
    # the camera follows a little closer
    z=1.012+.085*S(-2.5,9.5,t);bx,by=1.6*np.sin(t*.9),1.3*np.sin(t*1.15+.6);cx,cy=690,330
    M=np.array([[z,0,cx-z*cx+bx],[0,z,cy-z*cy+by]],np.float32);return cv2.warpAffine(o,M,(W,H),flags=cv2.INTER_CUBIC,borderMode=cv2.BORDER_REFLECT_101).clip(0,255).astype(np.uint8)
if __name__=='__main__':
    if len(sys.argv)>1 and sys.argv[1]=='look':
        os.makedirs('/tmp/w',exist_ok=True)
        for i in map(int,sys.argv[2:]): cv2.imwrite(f'/tmp/w/10_{i:03d}.png',frame(i))
    else:
        vw=cv2.VideoWriter('10_ship_fx.avi',cv2.VideoWriter_fourcc(*'FFV1'),24,(W,H))
        for i in range(N):
            o=frame(i);vw.write(o)
        vw.release();cv2.imwrite('10_ship_end.png',o)
