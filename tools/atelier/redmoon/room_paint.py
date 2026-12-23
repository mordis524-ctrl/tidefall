"""Pictures for the rooms: quilt (the Count House ring), sun (its ceiling), parlor (Merry's map, tide pool, rug and odds board).
Run: python3 tools/atelier/redmoon/room_paint.py [quilt sun parlor]"""
from grand_paint import *
from PIL import ImageFont
def mask(n,draw,S=3):
    im=Image.new('L',(n*S,n*S),0);draw(ImageDraw.Draw(im),n*S);return np.asarray(im.resize((n,n),Image.LANCZOS),np.float32)/255
def mix(a,b,m):return a*(1-m[...,None])+b*m[...,None]
def smooth(P,k=8):
    P=[np.array(p,float) for p in P];o=[]
    for i in range(len(P)-1):
        a,b,c,d=P[max(0,i-1)],P[i],P[i+1],P[min(len(P)-1,i+2)]
        for t in np.linspace(0,1,k,endpoint=False):o.append(tuple(b+.5*t*((c-a)+t*((2*a-5*b+4*c-d)+t*(-a+3*b-3*c+d)))))
    return o+[tuple(P[-1])]
JACKETS=['3a1230 6a2038 a03a40 c96a50 eaa070','4a2438 8a4a38 c07c40 e0a858 f6d490','241a40 3c3468 5c5a90 8c8cb4 c8c4d8','1c2a3c 24504c 41785a 74a068 b8c890','4c2c40 8c5c58 c49478 e4c29c f8e6c4','30183c 583058 8a5078 b87c90 e4b4b0']
def quilt(n=1024,seed=300):
    """11.2 m of old fighting jackets sewn into one round floor: nine petals, eighteen patches, a nine of bandage in the middle."""
    rng=np.random.default_rng(seed);yy,xx=(np.mgrid[:n,:n].astype(np.float32)+.5)/n*2-1;w1=noise(n,n,40,40,seed)*.004;w2=noise(n,n,40,40,seed+1)*.004
    x,y=xx+w1,yy+w2;r=np.hypot(x,y);a=(np.arctan2(y,x)+np.pi/2)%(2*np.pi);st=strokes(n,n,seed+2,.6,1.);fine=noise(n,n,1.2,1.2,seed+5);blot=noise(n,n,60,60,seed+6)
    def cloth_(k,pat,u,v,puff):
        val=.5+.1*st+.03*fine+.06*blot+.17*(puff-.6)
        if pat==1:val=val+.13*np.sign(np.sin(u*150))
        if pat==2:val=val+.1*np.sign(np.sin(u*95))+.1*np.sign(np.sin(v*95))
        if pat==3:val=val+.3*(np.hypot((u*17)%1-.5,(v*17+np.floor(u*17)*.5)%1-.5)<.2)
        if pat==4:val=val+.16*(np.minimum((u*11+v*11)%1,(u*11-v*11)%1)<.11)
        return ramp(val,JACKETS[k].split())
    out=np.zeros((n,n,3),np.float32);seam=np.full((n,n),9.,np.float32)
    def patch(d,k,pat,u,v):                                    # d = distance inside the patch
        nonlocal out,seam
        m=np.clip(d/.0025,0,1);puff=np.clip(d/.045,0,1)**.6;out[:]=mix(out,cloth_(k,pat,u,v,puff),m);seam=np.where(d>0,d,seam)
    cs,sn=np.cos,np.sin
    for i in range(18):                                        # background wedges, then the outer ring
        for r0,r1,z in((.27,.64,0),(.64,.93,1)):
            am=(i+.5+.0*z)*2*np.pi/18;b=((a-am+np.pi)%(2*np.pi))-np.pi;d=np.minimum(np.minimum(r-r0,r1-r),(np.pi/18-np.abs(b))*r);u,v=x*cs(am)+y*sn(am),-x*sn(am)+y*cs(am)
            patch(d,[2,5,0,2,5,3][i%6] if z==0 else [0,1,3,4,5,2,1,0,4][(i*5)%9],0 if z==0 else int(rng.integers(0,5)),u,v)
    for i in range(9):                                         # nine petals
        am=i*2*np.pi/9;b=((a-am+np.pi)%(2*np.pi))-np.pi;px,py=r*cs(b),r*sn(b);h=np.where(px<.55,.05+.27*(px-.2),.1445*np.sqrt(np.clip(1-((px-.55)/.13)**2,0,1)));d=np.where((px>.22)&(px<.68),h-np.abs(py),-1);patch(d,[1,0,4,3,1,5,4,0,3][i],[0,1,3,2,4,1,0,3,2][i],px,py)
    patch(.31-r,4,0,x,y);patch(np.minimum(r-.93,1.02-r),0,0,x,y)
    ang=np.sin(np.arctan2(y,x)*150)>0;stitch=np.exp(-((seam-.013)/.0028)**2)*(np.sin((x*1.3+y)*330)+np.sin((x-y*1.2)*290)>-.3)
    out=mix(out,rgb('fbe6bd')*np.ones_like(out),stitch*.75);out=out*(1-.62*np.exp(-(seam/.0045)**2))[...,None]
    P=[(.565,.445),(.52,.405),(.455,.42),(.435,.475),(.47,.525),(.53,.52),(.565,.465),(.565,.445),(.572,.53),(.55,.6),(.5,.64),(.45,.635)];P=smooth([(.5+(p[0]-.503)*.98,.5+(p[1]-.52)*.98) for p in P],6)
    def band(wd,c=255):
        def f(d,q):
            pts=[(p[0]*q,p[1]*q) for p in P];d.line(pts,fill=255,width=int(wd*q),joint='curve')
            for p in pts:e=wd*q/2;d.ellipse([p[0]-e,p[1]-e,p[0]+e,p[1]+e],fill=255)
        return f
    m0,m1=mask(n,band(.062)),mask(n,band(.046));out=mix(out,out*.35,m0*.9);out=mix(out,ramp(.68+.1*st+.05*noise(n,n,3,3,seed+9),['7a2838','b04438','d8764a','f0a860','ffd090']),m1)
    L=np.array(P);idx=np.zeros((n,n),np.float32);best=np.full((n,n),9.,np.float32)
    for i,(px,py) in enumerate(L):q=np.hypot((xx+1)/2-px,(yy+1)/2-py);idx=np.where(q<best,i,idx);best=np.minimum(best,q)
    out=mix(out,out*.6,m1*((idx+best*40)%3<.55));wear=np.exp(-((r-.42)/.3)**2)*np.clip(blot*.5+.4,0,1);out=out*(1-.18*wear[...,None])+rgb('f0cfa0')*.18*wear[...,None]
    save('quilt',out*.93,82)
def sun(n=1024,seed=330):
    """The painted ceiling of the Count House. Whoever painted it had never seen the sun. It has eyebrows."""
    yy,xx=(np.mgrid[:n,:n].astype(np.float32)+.5)/n*2-1;r=np.hypot(xx,yy);a=np.arctan2(yy,xx);st=strokes(n,n,seed,.5,1.6);b=noise(n,n,70,70,seed+1)
    out=ramp(.42+.16*st+.1*b+.28*(1-r),['120c30','241a5a','44308a','7a4aa8','c878b0'])
    rng=np.random.default_rng(seed)
    for i in range(70):
        t,q=rng.uniform(0,6.28),rng.uniform(.74,1.);s=rng.uniform(.006,.016);d=np.abs(xx-q*np.cos(t))+np.abs(yy-q*np.sin(t));out=mix(out,rgb('ffe6a0')*np.ones_like(out),np.clip((s-d)/.004,0,1))
    wob=.5+.5*np.cos(a*9+.6*np.sin(r*9));ray=.43+.27*wob**1.6+.05*np.sin(a*3+1);m=np.clip((ray-r)/.008,0,1);out=mix(out,ramp(.35+.75*(r-.4)/.4+.2*st,['fff0a8','ffd050','ff9a2e','e8602c','b83434']),m)
    m=np.clip((.44-r)/.006,0,1);out=mix(out,ramp(.88-.95*np.hypot(xx+.1,yy+.14)+.13*st,['c04020','ee7a24','ffb030','ffd860','fff4b0']),m);out=out*(1-.55*np.exp(-((r-.44)/.012)**2))[...,None]
    def feat(d,q):
        T=lambda P:[((p[0]+1)/2*q,(p[1]+1)/2*q) for p in smooth(P)];W=lambda P,w:(d.line(T(P),fill=255,width=int(w*q/2),joint='curve'),[d.ellipse([p[0]-w*q/4,p[1]-w*q/4,p[0]+w*q/4,p[1]+w*q/4],fill=255) for p in T(P)])
        W([(-.27,-.1),(-.2,-.175),(-.11,-.17),(-.05,-.12)],.062);W([(.06,-.16),(.13,-.225),(.22,-.215),(.28,-.13)],.066)
        W([(-.21,-.02),(-.155,.015),(-.1,-.015)],.022);W([(.11,-.03),(.165,.005),(.22,-.03)],.022);W([(-.02,-.05),(.035,.07),(-.02,.085)],.02);W([(-.15,.17),(-.05,.235),(.08,.23),(.17,.14)],.028);W([(.155,.115),(.19,.15)],.018)
    f=mask(n,feat);out=mix(out,ramp(.35+.3*st,['3a1020','7a2424','b04428','d06c38']),f)
    for s in(-1,1):q=np.hypot((xx-s*.27)/1.2,yy-.09);out=mix(out,rgb('ff7a48')*np.ones_like(out),np.clip(1-q/.085,0,1)*.7)
    save('sun',out,84)
def parlor(S=512,seed=360):
    """Four cells for Merry's house. Top left: the race map. Top right: the tide pool's eight coves. Below: the rug, the odds board."""
    out=np.zeros((S*2,S*2,3),np.float32);yy,xx=(np.mgrid[:S,:S].astype(np.float32)+.5)/S;st=strokes(S,S,seed,.6,.8);b=noise(S,S,30,30,seed+1);X,Y=xx*2-1,yy*2-1;r=np.hypot(X,Y);a=np.arctan2(Y,X)
    # the map: sea at the foot, terraces, a tower at the top; five dotted roads that never cross
    land=np.clip((.86+.05*np.sin(xx*9)-yy)/.006,0,1);m=ramp(.55+.12*st+.09*b,['a86a44','d8a468','f0cc90','fbe6bc','fff4da']);sea=ramp(.5+.2*np.sin(yy*90+3*np.sin(xx*12))+.1*st,['0a5a66','12857e','2cb89a','90e4c0']);m=mix(sea,m,land)
    for k in range(6):d=np.abs(yy-(.76-.115*k+.018*np.sin(xx*7+k*2)));m=mix(m,rgb('b4663c')*np.ones_like(m),np.clip(1-d/.004,0,1)*.65*land)
    def ink(d,q):
        for k in range(5):
            P=smooth([(.12+.19*k+.03*np.sin(k*2+t*7),.93-.8*t) for t in np.linspace(0,1,9)],5)
            for i in range(0,len(P)-1,2):d.line([(P[i][0]*q,P[i][1]*q),(P[i+1][0]*q,P[i+1][1]*q)],fill=255,width=int(.011*q))
        for x,y in((.21,.62),(.4,.48),(.6,.67),(.79,.44),(.3,.3),(.69,.26)):d.polygon([(x*q+u*q,y*q+v*q) for u,v in((-.028,0),(-.028,-.03),(0,-.06),(.028,-.03),(.028,0))],fill=255)
        d.rectangle([.0*q,.112*q,q,.122*q],fill=255)
        for i in range(24):
            if i%2:d.rectangle([i/24*q,.085*q,(i+1)/24*q,.1*q],fill=255)
    m=mix(m,rgb('6a1c34')*np.ones_like(m),mask(S,ink)*.88);e=np.minimum(np.minimum(xx,1-xx),np.minimum(yy,1-yy));m=mix(m,ramp(.5+.15*st,['7a1c30','b83040','e06048']),np.clip((.022-e)/.004,0,1));out[:S,:S]=m
    # the pool: eight coves, each with its own creature laid in shell and stone
    K=8;A=(a/(2*np.pi)*K)%K;s=np.floor(A).astype(int);pal=['0a4a5c 148088 5cc8b0 d8f4d0','3a1c5a 6a4698 a890d0 e8dcf4','6a1c38 b03c50 ee8070 ffd0b0','5c3a18 b07a2c f0b84c fff0b0'];tl=.1*np.random.default_rng(3).standard_normal((40,40)).astype(np.float32)[np.floor(r*24).astype(int)%40,np.floor(A*5).astype(int)%40]
    p=np.zeros((S,S,3),np.float32)
    for i in range(K):p=np.where((s==i)[...,None],ramp(.45+.1*st+tl+.12*np.sin(r*30),pal[i%4].split()),p)
    g=np.minimum((r*24)%1,1-(r*24)%1);p=p*(1-.3*np.clip(1-g/.1,0,1))[...,None];div=np.minimum(A%1,1-A%1)*r*2*np.pi/K;p=mix(p,rgb('f4dca8')*np.ones_like(p),np.clip((.018-div)/.006,0,1))
    def beasts(d,q):
        C=lambda i,R=.68:(q*(.5+.5*R*np.cos((i+.5)*2*np.pi/K)),q*(.5+.5*R*np.sin((i+.5)*2*np.pi/K)));u=q*.05
        def el(c,x,y,w,h=None):h=h or w;d.ellipse([c[0]+(x-w)*u,c[1]+(y-h)*u,c[0]+(x+w)*u,c[1]+(y+h)*u],fill=255)
        def ln(c,P,w):P=[(c[0]+x*u,c[1]+y*u) for x,y in smooth(P)];d.line(P,fill=255,width=int(w*u),joint='curve')
        c=C(0);[d.polygon([(c[0]+u*(1.4 if j%2==0 else .55)*np.sin(j*np.pi/5),c[1]-u*(1.4 if j%2==0 else .55)*np.cos(j*np.pi/5)) for j in range(10)],fill=255)]
        c=C(1);el(c,0,.1,1.,.65);[ln(c,[(sx*.8,0),(sx*1.3,-.5),(sx*1.0,-1.)],.32) for sx in(-1,1)];[ln(c,[(sx*.7,.4),(sx*1.3,.4+.35*j)],.18) for sx in(-1,1) for j in(0,1,2)]
        c=C(2);ln(c,[(-1.3,.7),(-.6,-.6),(.2,.5),(.9,-.5),(1.3,-.9)],.42)
        c=C(3);el(c,.15,0,.95,.55);d.polygon([(c[0]-1.5*u,c[1]-.6*u),(c[0]-.6*u,c[1]),(c[0]-1.5*u,c[1]+.6*u)],fill=255)
        c=C(4);el(c,0,-.35,.85,.75);[ln(c,[(.5*j,.2),(.5*j+.15,.8),(.5*j-.1,1.4)],.22) for j in(-1,0,1)]
        c=C(5);ln(c,[(1.*np.cos(t)*t/7,1.*np.sin(t)*t/7) for t in np.linspace(.5,8.5,14)],.26);ln(c,[(-1.3,1.05),(.8,1.1),(1.5,.6)],.3)
        c=C(6);el(c,0,0,1.);[d.line([(c[0]+u*.9*np.cos(t),c[1]+u*.9*np.sin(t)),(c[0]+u*1.5*np.cos(t),c[1]+u*1.5*np.sin(t))],fill=255,width=int(.16*u)) for t in np.linspace(0,6.28,15)]
        c=C(7);d.pieslice([c[0]-1.2*u,c[1]-1.0*u,c[0]+1.2*u,c[1]+1.4*u],200,340,fill=255);el(c,0,.35,.28)
    p=mix(p,rgb('fff2cc')*np.ones_like(p),mask(S,beasts)*.95);p=mix(p,ramp(.6+.15*st,['8a3a20','d8842c','ffcc60']),np.clip((.2-r)/.006,0,1));out[:S,S:]=p
    # the rug
    q=ramp(.45+.14*st+.05*b,['30081f','5c1030','901c3c','b83244']);w=np.cos(a*12)
    for lo,hi,c in((.88,.93,'e8b050'),(.5,.53,'e8b050')):q=mix(q,rgb(c)*np.ones_like(q)*(.9+.2*st[...,None]),np.clip((np.minimum(r-lo,hi-r))/.004,0,1))
    d=np.minimum(r-.56,.85-r)-.05*(1-w);q=mix(q,ramp(.5+.15*st,['0a4048','106c6c','30a48c']),np.clip(d/.006,0,1));d=.42-r*(1+.16*np.cos(a*8));q=mix(q,ramp(.5+.15*st,['a85a28','e09a3c','ffd880']),np.clip(d/.006,0,1));d=.2-r*(1+.1*np.cos(a*8+3));q=mix(q,ramp(.5+.12*st,['30081f','6c1434','a82840']),np.clip(d/.006,0,1));out[S:,:S]=q
    # the odds, told straight
    o=ramp(.35+.12*st+.1*b,['0c2430','12383e','1c5450','3a7868']);f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf',10) if Path('/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf').exists() else None
    def board(d,z):
        F=lambda s:ImageFont.truetype(f.path,int(s*z)) if f else ImageFont.load_default(int(s*z))
        d.text((.5*z,.105*z),'HONEST ODDS',font=F(.082),fill=255,anchor='mm');d.line([(.1*z,.17*z),(.9*z,.168*z)],fill=255,width=int(.007*z))
        for k,(t,y) in enumerate((('1 in 5',.31),('1 in 8',.53),('15 in 36',.75))):d.text((.37*z,y*z),t,font=F(.115),fill=255,anchor='lm')
        d.text((.5*z,.915*z),'(A tie? We both say thank you.)',font=F(.044),fill=255,anchor='mm')
        c=(.2*z,.31*z);P=smooth([(c[0]+.065*z*np.cos(t)*t/8-.0*z,c[1]-.01*z+.065*z*np.sin(t)*t/8) for t in np.linspace(.5,9,14)]);d.line(P,fill=255,width=int(.014*z));d.line(smooth([(c[0]-.09*z,c[1]+.065*z),(c[0]+.06*z,c[1]+.065*z),(c[0]+.1*z,c[1]+.01*z)]),fill=255,width=int(.018*z))
        c=(.2*z,.53*z);d.ellipse([c[0]-.085*z,c[1]-.085*z,c[0]+.085*z,c[1]+.085*z],outline=255,width=int(.012*z));[d.line([c,(c[0]+.08*z*np.cos(t),c[1]+.08*z*np.sin(t))],fill=255,width=int(.007*z)) for t in np.arange(8)*np.pi/4]
        for i,(dx,dy) in enumerate(((-.05,-.03),(.045,.03))):
            c=((.2+dx)*z,(.75+dy)*z);e=.045*z;d.rounded_rectangle([c[0]-e,c[1]-e,c[0]+e,c[1]+e],radius=.012*z,outline=255 if i else 255,width=int(.009*z),fill=None if i==0 else 255)
            for u,v in((-.4,-.4),(.4,.4),(0,0)):g=.008*z;d.ellipse([c[0]+u*e-g,c[1]+v*e-g,c[0]+u*e+g,c[1]+v*e+g],fill=0 if i else 255)
    o=mix(o,rgb('fff0cc')*np.ones_like(o),np.clip(mask(S,board)*(.86+.2*noise(S,S,2,2,seed+8)),0,1));out[S:,S:]=o
    save('parlor',out,86)
if __name__=='__main__':
    import sys
    fs=dict(quilt=quilt,sun=sun,parlor=parlor)
    for k in (sys.argv[1:] or fs):fs[k]()
