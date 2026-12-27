"""EVERSHORE as the Broken Land: one country seen from high up, broken into nine pieces that are the nine letters. The owner's yes, Dec 27.
The cracks between the letters are shared lines, so the pieces still fit together. One old road, one river and one town wall run through the word and are cut at every gap.
The O is the hole where the star came down: burnt ground, trees lying away from it, fine cracks running out from it.
Map places here: X east, Y north, both in units; the game's own directions are x = X, y = height, z = -Y.
python3 tools/atelier/zone_titles/make.py brokenland <raw folder> --mem 6 --only full --out <folder>      not in the game until the owner says so"""
from stage import *
import stage
from types import SimpleNamespace
from scipy.spatial import cKDTree
HT=5.95; GAP=.20; PXM=64; FPX=140; X0,X1,Y0,Y1=-13.2,13.2,-6.9,10.6; CLIFF=.40
CUTS=[(-7.45,-7.45),(-6.05,-5.25),(-3.90,-4.70),(-2.68,-2.48),(-.98,-1.12),(.50,.60),(2.30,2.18),(4.17,4.30),(5.92,5.82),(7.42,7.42)]      # x at the top and at the foot of every crack
DEEP='1ad6da'; FAR='0c62b8'; DARK='0a3550'; PIERCE=[]; CRATER=(3.24,0.,.42,.98); TOWN=(.56,-1.80,.80)
WIDE=[0,.02,.0,.05,.09,.18,.02,.03,.04,0]      # some cracks opened further than others
LIE=[(.02,.03,-.02),(-.05,-.04,.03),(.06,.00,.05),(-.03,.06,-.02),(-.13,-.05,-.05),(.11,.05,.03),(.00,-.02,.0),(-.07,.07,.04),(.03,-.09,-.03)]      # how each piece settled: up or down, tipped east, tipped north
PEAKS=[(-3.66,2.36,1.02,.46),(-3.24,2.58,.62,.34),(-3.93,1.72,.74,.36),(-4.06,1.18,.50,.30),(-3.42,2.02,.40,.24)]
def noise2(X,Y,s,o=3,seed=0): return kit.fbm(np.c_[X.ravel()*s+seed*7.3,Y.ravel()*s+seed*3.1,0*X.ravel()+seed],o).reshape(X.shape).astype(np.float32)-.5
def cut(i,t):
    """The crack left of letter i: a slanted line with its own jags, the same for both neighbours."""
    g=np.random.default_rng(40+i); k=np.linspace(-.3,4.7,12); j=g.uniform(-.10,.10,12); a,b_=CUTS[i]; return b_+(a-b_)*t/4.4+np.interp(t,k,j)*(1 if 0<i<9 else .8)
def letter(i,X,t):
    """Is this place land? a, b = how far from the crack on the left and on the right, t = 0 at the foot of the word, 4.4 at the top."""
    a=X-cut(i,t)-GAP/2-WIDE[i]/2; b=cut(i+1,t)-X-GAP/2-WIDE[i+1]/2; on=(a>0)&(b>0)&(t>0)&(t<4.4); band=lambda lo,hi:(t>lo)&(t<hi); corner=lambda p,q,k:(p+q)<k; top=4.4-t; ch='EVERSHORE'[i]
    if ch=='E': on&=~((a>.56)&(band(.80,1.78)|band(2.60,3.60)))&~((b<.20)&band(1.7,2.7))
    if ch=='V': on&=~((a>.56)&(b>.56)&(t>1.5))
    if ch=='R': on&=~((a>.58)&(b>.52)&band(2.74,3.62))&~((a>.54)&(b>.48)&(t<1.76))&~(b<.30*(1-abs(t-2.12)/.42))&~corner(b,top,.46)
    if ch=='S': on&=~((a>.52)&band(2.60,3.62))&~((b>.52)&band(.78,1.80))&~corner(a,top,.50)&~corner(b,t,.50)&~corner(a,abs(t-1.9),.26)&~corner(b,abs(t-2.5),.26)
    if ch=='H': on&=~((a>.52)&(b>.52)&((t>2.62)|(t<1.78)))
    if ch=='O': on&=~corner(a,top,.52)&~corner(b,top,.52)&~corner(a,t,.52)&~corner(b,t,.52)&~((np.hypot((X-CRATER[0])/CRATER[2],((t/4.4-.5)*HT-CRATER[1])/CRATER[3]))<1)
    return on
def smooth(P,n=400):
    from scipy.interpolate import splprep,splev
    k,_=splprep(np.array(P,float).T,s=0); return np.array(splev(np.linspace(0,1,n),k)).T
ROAD=smooth([(-7.4,-.02),(-6.7,.05),(-5.9,-.05),(-5.25,-.72),(-4.75,-.98),(-4.3,-.55),(-3.9,-.02),(-3.0,.05),(-2.3,-.06),(-1.5,.02),(-.75,.12),(0,-.06),(.8,.02),(1.6,-.02),(2.5,.06),(3.2,.02),(4.0,-.04),(4.7,.05),(5.4,-.02),(6.2,.08),(6.9,-.02),(7.2,.02)])
RIVER=smooth([(-3.62,1.55),(-3.45,1.95),(-3.05,2.10),(-2.55,2.18),(-1.9,2.08),(-1.35,2.16),(-.75,2.12),(-.2,2.05),(.40,2.10),(.78,1.99),(.95,1.55),(.86,1.02),(.95,.52),(1.17,.14),(1.33,-.20),(1.40,-.60),(1.42,-.95)])
FINE=(-8.1,8.1,-3.5,3.5)
def fields(px=PXM,box=(X0,X1,Y0,Y1)):
    x=np.arange(box[0],box[1],1/px); y=np.arange(box[2],box[3],1/px); X,Y=np.meshgrid(x,y); X=X.astype(np.float32); Y=Y.astype(np.float32); F=SimpleNamespace(x=x,y=y,X=X,Y=Y,px=px,o=(box[0],box[2])); PX=px; OX=np.array([box[0],box[2]])
    wx=.13*noise2(X,Y,1.3,3,1)+.07*noise2(X,Y,5,2,2); wy=.13*noise2(X,Y,1.3,3,3)+.07*noise2(X,Y,5,2,4); A,T=X+wx,((Y+wy)/HT+.5)*4.4; F.id=np.full(X.shape,-1,np.int8)
    for i in range(9): F.id[letter(i,A,T)]=i
    m=(F.id>=0).astype(np.uint8); F.sd=(cv2.distanceTransform(m,cv2.DIST_L2,5)-cv2.distanceTransform(1-m,cv2.DIST_L2,5))/PX; F.sd=cv2.GaussianBlur(F.sd,(0,0),px/64)
    q=np.c_[X[::2,::2].ravel(),Y[::2,::2].ravel()]; up=lambda d:cv2.resize(d.reshape(X[::2,::2].shape).astype(np.float32),(X.shape[1],X.shape[0]))
    F.road=up(cKDTree(ROAD).query(q)[0]); rq=cKDTree(RIVER).query(q); F.river=up(rq[0]); F.along=up(rq[1]/399.); F.town=np.hypot(X-TOWN[0],Y-TOWN[1]); F.star=np.hypot((X-CRATER[0]),(Y-CRATER[1])*.62)
    # fine cracks running out from where the star came down
    cr=np.zeros(X.shape,np.float32); g=np.random.default_rng(5)
    for a in (2.55,2.95,3.45,3.8,.42,-.10,-.55,1.75,4.6):
        L_=g.uniform(1.6,4.4); n=int(L_/.16); r=np.linspace(.4,L_,n); w=a+np.cumsum(g.normal(size=n)*.055); P=np.c_[CRATER[0]+np.cos(w)*r,CRATER[1]+np.sin(w)*r*1.2]
        for k in range(n-1): cv2.line(cr,tuple(int(v) for v in ((P[k]-OX)*PX*16)),tuple(int(v) for v in ((P[k+1]-OX)*PX*16)),1.,max(1,round((1 if k>n*.35 else 2)*px/64)),cv2.LINE_AA,4)
    F.crack=cv2.GaussianBlur(cr,(0,0),.7*px/64)
    F.wide=(.006+.034*step(.0,.10,F.along)+.040*step(.05,.32,F.along))*(1+.55*noise2(X,Y,2.6,2,77))      # half the river: thin in the mountains, wider towards the sea
    F.n1=noise2(X,Y,.9,4,11); F.n2=noise2(X,Y,3.2,3,12); F.n3=noise2(X,Y,11,2,13); F.n4=noise2(X,Y,34,2,14); return F
def biome(F,j,w=.45):
    """How much of each kind of country is here (0..1): they melt into each other from west to east."""
    return step(CUTS[j[0]][0]-w,CUTS[j[0]][0]+w,F.X+F.n1*1.2)*(1-step(CUTS[j[1]][0]-w,CUTS[j[1]][0]+w,F.X+F.n1*1.2))
def relief(F):
    sd,n1,n2,n3=F.sd,F.n1,F.n2,F.n3; edge=step(-.004,.045+.03*(n2+.5),sd+.02*n3); inn=step(.06,.42,sd); keep=1-np.exp(-(F.road/.16)**2)
    high=biome(F,(2,3)); h=CLIFF*(.86+.55*n1)+inn*(.10*(n2+.3)+.16*n1)+.012*n3; F.peak=np.zeros_like(h)
    for px,py,ph,pr in PEAKS:
        dx,dy=F.X-px,F.Y-py; r=np.hypot(dx,dy)/pr; an=np.arctan2(dy,dx); rib=.5+.5*np.cos(an*5+px*9+2.2*n2*r+1.5*np.sin(an*2+py)); F.peak=np.maximum(F.peak,ph*np.clip(1-r*(.84+.34*rib)+.16*n2+.05*n3,0,1)**1.15)
    h=h+F.peak*step(.0,.16,sd)*keep
    for i,(up_,ex,ny) in enumerate(LIE): k=F.id==i; cx=(CUTS[i][0]+CUTS[i+1][0])/2; h=h+k*(up_+ex*(F.X-cx)+ny*F.Y/2)
    burnt=np.exp(-(F.star/1.0)**2); rimh=np.exp(-((F.star-.72)/.16)**2)*.12; h=h+rimh*inn-.05*burnt; h-=.075*step(F.wide+.022,F.wide-.004,F.river)*step(.085,.115,F.road); h-=.10*np.clip(F.crack*1.4,0,1)*step(.02,.06,sd)
    flat=np.exp(-(F.road/.075)**4); h=h-.012*flat; beach=step(.10,.26,noise2(F.X,F.Y,.75,2,31))*(1-biome(F,(2,3)))*(abs(F.Y)>HT/2-.55)*(1-.85*biome(F,(4,5),.12)); F.beach=beach
    land=edge*np.maximum(h,.05); land=land*(1-beach)+beach*(edge*.03+step(0,.34,sd)*np.maximum(h,.05)); out=np.clip(-sd,0,9); sea=-.04-.16*step(0,.10,out)-.20*step(.05,.55,out)-1.0*step(.45,2.0,out+1.3*n1+1.5*noise2(F.X,F.Y,.55,3,91))+.12*n1+.05*n2; sea=np.where(F.road<.12,np.maximum(sea,-.075-.05*np.clip(out,0,3)),sea); 
    for no_,(pts,r0) in enumerate(ARMS):      # the sea floor drops away where an arm lies, so it goes on under the land and shows in the gaps
        d_=cKDTree(arm(pts)[0][:,:2]).query(np.c_[F.X[::4,::4].ravel(),F.Y[::4,::4].ravel()])[0].reshape(F.X[::4,::4].shape).astype(np.float32); d_=cv2.resize(d_,(F.X.shape[1],F.X.shape[0])); sea=sea-(sea+1.75)*step(r0*(4.2 if no_==3 else 2.3),r0*(2.9 if no_==3 else 1.15),d_)*(sea>-1.75)
    sea=np.where(np.hypot((F.X-CRATER[0])/.62,(F.Y-CRATER[1])/1.25)<1,-.30,sea); F.h=np.where(sd>0,land,np.minimum(sea,-.03)); return F.h
def colors(F):
    sd,n1,n2,n3=F.sd,F.n1,F.n2,F.n3; gy,gx=np.gradient(F.h,1/F.px); steep=np.hypot(gx,gy); v=np.clip(.5+.9*n2+.5*n3,0,1); mix=lambda a,b_,k:a*(1-k[...,None])+b_*k[...,None]
    grass=ramp(np.clip(v*.8+.1+.5*n1,0,1),even('4c8038 68983e 88b04c acc466')); c=grass
    g=np.random.default_rng(3); ca,sa=cos(.35),sin(.35); U,V=(F.X*ca+F.Y*sa+.10*n1),(-F.X*sa+F.Y*ca+.16*np.sin(F.X*1.7))/.30; ky=np.floor(V).astype(int); wr=.24+.42*g.random(97)[ky%97]; U=U/wr+7.7*g.random(97)[ky%97]; kx=np.floor(U).astype(int); fx,fy=U-kx,V-ky; tone_=g.random((97,97)); t_=tone_[ky%97,kx%97]; plot=ramp(t_,even('6c9c40 d8b444 e6cc70 94b850 b4c060 589044')); plot=plot*(1+.10*np.sin(V*50*np.where(t_>.5,1,0)+U*62*np.where(t_>.5,0,1)))[...,None]; hedge=np.minimum(np.minimum(fx,1-fx)*wr,np.minimum(fy,1-fy)*.30); plot=mix(plot,hexc('3c7a34'),step(.020,.009,hedge)); farm=biome(F,(0,1),.3)*step(.08,.11,sd)*step(-.32,-.22,n1); c=mix(c,plot,np.clip(farm,0,1))
    high=biome(F,(2,3)); c=mix(c,ramp(v,even('4c8850 6aa05a 92b870')),high*.8); snow_=step(.24,.33,F.peak+.12*n2+.03*n3)*step(4.2,2.6,steep*(1-.5*step(.5,.9,F.peak))); rock_=ramp(np.clip(.5+n2+n3,0,1),even('7c7c8c a4a2ac ccc8c8')); c=mix(c,rock_,step(.05,.14,F.peak+.05*n2)); c=mix(c,hexc('f4f6f4'),snow_)
    rust=biome(F,(3,4)); c=mix(c,ramp(v,even('a08438 bc9a44 d4b658')),rust*.7); marsh=biome(F,(4,5),.12); flo=np.clip(marsh+biome(F,(7,8),.12),0,1); c=mix(c,ramp(v,even('4c8038 68983e 88b04c')),flo*.9); moor=biome(F,(5,6),.12); c=mix(c,ramp(v,even('42803e 589448 7cac58')),moor*.85); pool=0*marsh*step(.17,.20,noise2(F.X,F.Y,4.2,2,55))*step(.10,.16,sd)*step(.22,.30,F.road)*step(TOWN[2]+.05,TOWN[2]+.15,F.town); c=mix(c,hexc('3cb4cc'),pool)
    town=step(TOWN[2]+.02,TOWN[2]-.04,F.town); c=mix(c,ramp(v,even('dcc890 f0dca8 fcf0cc')),town*.85); last=biome(F,(8,9)); c=mix(c,ramp(v,even('3e8858 5ca066 88bc74')),last*.8); c=c*(1-.20*step(.06,.24,noise2(F.X,F.Y,.42,3,88)))[...,None]
    s=F.star+.55*n1+.18*n2; ash=ramp(np.clip(.45+n2+.8*n3,0,1),even('2c2828 453e3a 645a50')); scorch=step(1.55,.62,s); dry=step(1.9,1.2,s); c=mix(c,ramp(v,even('a08c50 b49e5a c8b470')),dry*.7*(1-last)); c=mix(c,ash,scorch*.95)
    c=c*(1+.30*F.n4+.16*n3)[...,None]; sand=F.beach*step(.30,.12,sd); c=mix(c,hexc('fbe9b4'),np.clip(sand,0,1)); c=mix(c,hexc('241f20'),np.clip(F.crack*1.5,0,1)*step(.0,.05,sd))
    stone=ramp(np.clip(.55+.5*np.sin(F.h*46+n2*6)*.35+n3*.8,0,1),even('7a6a5c a8947c cdb998 e6d8ba')); stone=mix(stone,ash*1.15,step(1.5,.8,s)); cl=step(1.6,3.2,steep)*step(.16,.10,sd); c=mix(c,stone,cl)
    r=step(.066,.050,F.road+.02*n3); rc=ramp(np.clip(.6+n2+.6*n3,0,1),even('d8c496 ecdcb4 f8eed0')); c=mix(c,hexc('6e6040'),step(.092,.070,F.road)*.55); rgone=1-step(.98,.80,F.star+.10*n2); r*=rgone; c=mix(c,rc,r); up_=step(.072,.082,F.road)*step(.0,.05,F.along); W=F.wide; D=F.river
    bank=step(W+.060,W+.022,D+.05*n3+.04*F.n4)*up_; c=mix(c,ramp(np.clip(.5+n3+n2,0,1),even('b89c62 e2cc94 f4e4b8')),bank*.85); c=mix(c,hexc('6a5638'),step(W+.024,W+.008,D)*step(W-.008,W+.004,D)*up_*.75)
    w=step(W+.004,W-.006,D)*up_; deep_=np.clip(D/W,0,1); fl=kit.fbm(np.c_[F.along.ravel()*60,(D*46).ravel(),(F.n2*2).ravel()],3).reshape(D.shape).astype(np.float32); wc=ramp(np.clip(1-deep_*.95+.35*n3,0,1),even('8ce6ea 48bfe0 1f93d2 1a7cc4')); wc=mix(wc,hexc('eefcff'),step(.60,.72,fl)*.75); c=mix(c,wc,w)
    # under water: the drowned part of the same country, darker with every step down
    far_=step(.45,2.4,-sd+.9*n1+1.5*noise2(F.X,F.Y,.55,3,91))[...,None]; dp=np.clip(-F.h,0,3); under=ramp(np.clip(.5+n2*1.2+.6*n3,0,1),even('7cdccc a8ecd8 e4f6d8')); under=mix(under,hexc('fff4d4')*1.0,r); under=under*(1+.5*noise2(F.X,F.Y,.6,3,71))[...,None]; road_=(r*np.clip(1-np.clip(-sd,0,9)*.9,0,1))[...,None]; fade=np.exp(-dp*np.array([4.2,.70,.62])[:,None,None]).transpose(1,2,0).astype(np.float32); u=lin(under)*fade*(1+1.3*road_)+(lin(hexc(DEEP))*(1-far_)+lin(hexc(FAR))*far_)*(1-fade); ex,ey=F.X-CRATER[0],F.Y-CRATER[1]-.13; hole=(np.hypot(ex/.60,ey/1.25)<1)&(sd<.02); er=np.hypot(ex,ey*1.0); ea=np.arctan2(ey,ex); iris=ramp(np.clip(.62-.55*abs(er-.34)/.34+.34*np.sin(ea*46+n2*9)*.4+.5*n3,0,1),even('1c1a10 5c4a1e a8842e e0bc58')); eye=mix(np.zeros_like(c)+hexc('0b1a20'),iris,step(.60,.52,er)); eye=mix(eye,hexc('c8d0c0')*.55,np.exp(-((er-.61)/.025)**2)*.5); bar=np.maximum(abs(ex)-.20,0); pup=step(.135,.105,np.hypot(bar,ey*(1+.5*abs(ex)))); eye=mix(eye,hexc('020506'),pup); u=np.where(hole[...,None],lin(eye)*2.6,u); land=lin(c); on=step(-.004,.004,sd)[...,None]; return land*on+u*(1-on)
def at_(F,A,x,y): return A[np.clip(((np.asarray(y)-F.o[1])*F.px).astype(int),0,A.shape[0]-1),np.clip(((np.asarray(x)-F.o[0])*F.px).astype(int),0,A.shape[1]-1)]
def scatter(name,P,size,C,m,kind,seed=0):
    """Thousands of tiny trees as one mesh. kind: 'round' or 'pine'."""
    g=np.random.default_rng(seed); n=len(P); s=size*(.65+.7*g.random(n))
    if kind=='round': V0,F0=kit.ico(1); V0=V0*[1,1.05,1]+[0,1.0,0]; sh=.62+.42*V0[:,1]/2
    else: A=np.arange(7)*tau/7; V0=np.vstack([np.c_[np.sin(A),0*A+.2,np.cos(A)],[[0,3.4,0]]])*[.85,1,.85]; F0=np.array([(i,(i+1)%7,7) for i in range(7)]); sh=np.r_[np.full(7,.62),1.25]
    w=np.stack([.75+.6*g.random(n),.7+.7*g.random(n),.75+.6*g.random(n)],1); lump=1+.22*(g.random((n,len(V0),1))-.5)*(kind=='round'); V=(V0[None]*s[:,None,None]*w[:,None]*lump+P[:,None]).reshape(-1,3); F=(F0[None]+np.arange(n)[:,None,None]*len(V0)).reshape(-1,3); return mesh(name,V,F,(C[:,None]*sh[None,:,None]).reshape(-1,3).clip(0,1),m,kind=='round')
def cols(v,s): return lin(ramp(np.clip(v,0,1),even(s)).astype(float))
def grow(F,m):
    g=np.random.default_rng(9); n=520000; x=g.uniform(-7.6,7.6,n); y=g.uniform(-HT/2,HT/2,n); f=lambda A:at_(F,A,x,y); wood=noise2(x[:,None],y[:,None],1.5,3,61)[:,0]; ok=(f(F.sd)>.055)&(f(F.road)>.115)&(f(F.river)>f(F.wide)+.055)&(f(F.town)>TOWN[2]+.05)&(f(F.star)+.55*f(F.n1)>1.25)&(f(F.beach)*(f(F.sd)<.3)<.3)&(f(F.crack)<.1); farm,high,rust,last,marsh=[f(biome(F,j)) for j in ((0,1),(2,3),(3,4),(8,9),(4,5))]
    p=step(-.02,.10,wood)*.55*(1-farm)+.012; p=np.where(high>.5,step(-.16,.02,wood)*.55*(f(F.h)<.72),p); p=np.where(rust>.5,step(-.14,.0,wood)*.62,p); p=np.where(marsh>.5,step(.12,.22,wood)*.12,p); ok&=g.random(n)<p*.62; x,y,high,rust,last=[a[ok] for a in (x,y,high,rust,last)]; P=np.c_[x,at_(F,F.h,x,y)-.01,-y]; u=g.random(len(x)); pine=high>.45
    c=cols(.15+.7*u,'2c6432 407c38 609840 88b04c'); ru=(rust>g.random(len(x)))&~pine; c[ru]=cols(u[ru],'a83828 cc5430 e07434 eca040 c08c38'); la=last>.6; c[la]=cols(u[la],'20705a 388c60 60a870')
    scatter('woods',P[~pine],.0225,c[~pine],m,'round',1); scatter('pines',P[pine],.0215,cols(u[pine],'1c5440 2c6c4c 4a8858'),m,'pine',2); print('trees',len(x))
    kit.start('fallen')      # round the crater every trunk lies away from it
    k=0
    while k<150:
        a=g.random()*tau; r=g.uniform(.62,1.9); X,Y=CRATER[0]+cos(a)*r,CRATER[1]+sin(a)*r*1.5
        if at_(F,F.sd,X,Y)<.10 or at_(F,F.road,X,Y)<.10: k+=.2; continue
        d=np.array([cos(a),sin(a)*1.3]); d/=np.linalg.norm(d); h=float(at_(F,F.h,X,Y)); ln=g.uniform(.09,.17); kit.tube([(X,h+.012,-Y),(X+d[0]*ln,h+.018,-Y-d[1]*ln)],'soot',.0095,4,.25+.5*g.random(),.004); k+=1
    piece(paint_mat(.95,.05,.05,name='soot'))
def flowers(F,m):
    """Meadows on the S and the second R: thousands of little blossoms in loose drifts of one color, grass showing between."""
    g=np.random.default_rng(44); n=420000; x=g.uniform(-7.6,7.6,n); y=g.uniform(-HT/2,HT/2,n); f=lambda A:at_(F,A,x,y); nz=lambda s,q:noise2(x[:,None],y[:,None],s,3,q)[:,0]
    flo=np.clip(f(biome(F,(4,5),.12))+f(biome(F,(7,8),.12)),0,1); a=nz(1.3,71); b=nz(3.2,72); v=(y*.95+x*.35+.55*a)/.17; k=np.floor(v).astype(int); e=v-k
    ok=(flo>g.random(n)*.8+.1)&(f(F.sd)>.05)&(f(F.road)>.10)&(f(F.river)>f(F.wide)+.035)&(f(F.town)>TOWN[2]+.04)&(f(F.star)+.55*f(F.n1)>1.35)&(f(F.crack)<.1)&(e>.10)&(e<.90)&(b>-.13)&(g.random(n)<.80)
    x,y,k=x[ok],y[ok],k[ok]; pal=np.array([lin(hexc(q)) for q in ('ea4c8c','ffc928','fff6ea','4a78e8','f4643c','ff9cc0')],float); stray=g.random(len(x))<.10; q=np.where(stray,g.integers(0,6,len(x)),(k*5+2)%6); S_=x<1.5; pinks=np.array([0,5,0,2,0,5]); q=np.where(S_,np.where(g.random(len(x))<.05,2,pinks[k%6]),q); c=pal[q]*(.80+.40*g.random(len(x)))[:,None]
    scatter('blossoms',np.c_[x,at_(F,F.h,x,y)-.004,-y],.0105,c.clip(0,1),m,'round',5); print('flowers',len(x))
def house(x,y,h,yaw,s,roof,seed):
    """A small house with eaves, a door, windows, a chimney and sometimes a side wing. The roof is two shades, so it reads as a roof from above."""
    g=np.random.default_rng(seed*7+3); L_=1.5*(.85+.4*g.random()); W_=1.0*(.9+.2*g.random()); H_=.80+.35*g.random(); tone_=.56+.16*g.random(); t0=.36+.22*g.random()
    def body(L,W,H,cx=0,cz=0,turn=0):
        with kit.at(cx,0,cz,yaw=turn):
            kit.box((0,H/2,0),(L,H,W),'wall',tone_,.02); e=.17; a,b_=L/2+e,W/2+e; R_=H+.72*W; y=H-.10
            kit.add([(-a,y,b_),(a,y,b_),(-a*.96,R_,0),(a*.96,R_,0)],[(0,1,3),(0,3,2)],np.array([t0,t0,t0+.30,t0+.30]),roof,False); kit.add([(a,y,-b_),(-a,y,-b_),(a*.96,R_,0),(-a*.96,R_,0)],[(0,1,3),(0,3,2)],np.array([t0,t0,t0+.30,t0+.30])-.05,roof,False)
            kit.add([(-L/2,H,W/2),(-L/2,H,-W/2),(-L/2,R_-.1,0)],[(0,1,2),(2,1,0)],tone_+.08,'wall',False); kit.add([(L/2,H,W/2),(L/2,H,-W/2),(L/2,R_-.1,0)],[(0,1,2),(2,1,0)],tone_+.08,'wall',False)
            for sd_ in (-1,1):
                kit.box((0,.24,sd_*(W/2+.012)),(.24,.48,.03),'soot',.30,.0)
                for q in (-.32,.32): kit.box((q*L,.50*H,sd_*(W/2+.012)),(.20,.26,.03),'soot',.18,.0)
            kit.box((0,R_-.01,0),(2*a*.96,.07,.10),roof,t0+.42,.0)
    with kit.at(x,h,-y,yaw=yaw,s=s):
        body(L_,W_,H_)
        if g.random()<.4: body(.8,.7,H_*.8,.28*L_,.62*W_,pi/2)
        kit.box((-.30*L_,H_+.55*W_,.14),(.17,.62,.17),'wall',.34,.0)
def build_town(F):
    """One round town, and the crack goes right through the middle of it."""
    kit.start('town'); g=np.random.default_rng(12); cx,cy,R=TOWN; land=lambda x,y:float(at_(F,F.sd,x,y)); H=lambda x,y:float(at_(F,F.h,x,y))
    for k in range(92):      # the wall
        a=k*tau/92; x,y=cx+R*cos(a),cy+R*sin(a)
        if land(x,y)>.03:
            kit.box((x,H(x,y)+.055,-y),(.058,.18,.074),'wall',.58+.08*g.random(),.008,yaw=a)
            if k%7==0: tower(x,H(x,y),y,.058,.23)
    done=[]
    for r in (.22,.42,.62):
        n=int(tau*r/.185)
        for k in range(n):
            a=k*tau/n+r*3; x,y=cx+r*cos(a),cy+r*sin(a)
            if land(x,y)<.075 or abs(((a-.9+pi)%tau)-pi)<.12: continue
            house(x,y,H(x,y)-.01,a+pi/2+g.normal()*.10,.084*(.9+.25*g.random()),'tile' if g.random()<.78 else 'slate',k+int(r*100))
    for (x,y),s in (((-5.0,-1.65),1),((-5.12,-1.95),1),((-6.95,1.25),1),((-6.9,-1.55),1),((-6.55,-2.15),1),((6.35,1.95),1),((6.1,-1.9),1),((6.45,-2.1),1),((-2.1,-1.5),1),((-2.15,.95),1)):
        for q in range(4):
            u,w=x+g.normal()*.13,y+g.normal()*.12
            if land(u,w)>.08 and at_(F,F.road,u,w)>.1: house(u,w,H(u,w)-.01,g.random()*3,.058,'tile',q)
    # trees in the back yards, and the old clock tower on the square
    for q in range(120):
        a=g.random()*tau; r=(.32,.52,.71)[q%3]+g.normal()*.012; x,y=cx+r*cos(a),cy+r*sin(a)
        if land(x,y)>.06 and r<R-.07:
            k_=.020+.014*g.random(); kit.ball((x,H(x,y)+k_*1.1,-y),k_,'yard',.35+.35*g.random(),7,5)
    piece(paint_mat(.85,.1,.05,name='masonry'))
def tower(x,h,y,r,t):
    with kit.at(x,h-.02,-y): kit.lathe([(0,r,.45),(t,r*.92,.7)],'wall',10,False); kit.lathe([(t,r*1.25,.35),(t+r*2.0,.004,.75)],'slate',10,False)
def piers(F):
    """What is left of the bridges that never got built again: a few old stone feet in the gaps."""
    kit.start('piers'); g=np.random.default_rng(21); wet=at_(F,F.sd,ROAD[:,0],ROAD[:,1]); last=-9
    for (x,y),s in zip(ROAD,wet):
        if s>-.03 or x-last<.085 or np.hypot(x-CRATER[0],y)<1.0 or abs(x)>7.2: continue
        last=x; h=g.uniform(.05,.22); [kit.box((x,h/2-.05,-y+q*.042),(.034,h+.1,.026),'wall',.66,.006,roll=g.normal()*.10,yaw=g.normal()*.2) for q in (-1,1)]
    piece(paint_mat(.9,.08,.05,name='pierm'))
FALLS=[]
def falls(F):
    """Wherever the river runs off a piece it falls into the sea. One arched bridge where the road crosses it."""
    sd=at_(F,F.sd,RIVER[:,0],RIVER[:,1]); g=np.random.default_rng(8); V=[];C=[];Q=[];o=0
    for k in np.where((sd[:-1]>0)&(sd[1:]<=0))[0]:
        p=RIVER[k]; d=RIVER[min(k+4,399)]-RIVER[max(k-10,0)]; d/=np.linalg.norm(d); n_=np.array([-d[1],d[0]]); W=float(at_(F,F.wide,*p))*1.02; q0=p-d*.075; h0=float(at_(F,F.h,*q0))+.014; m,n=22,30; u=np.linspace(-1,1,m); t=np.linspace(0,1,n)
        fall=np.where(t<.22,0,(np.maximum(t-.22,0)/.78)**1.55); out=-.075+.115*np.clip(t/.30,0,1)**.8+.055*t; T_,U=np.meshgrid(t,u,indexing='ij'); st=kit.fbm(np.c_[(U*7).ravel(),(T_*1.6).ravel(),0*U.ravel()+k],3).reshape(U.shape); hh=h0*(1-fall)[:,None]+.004+.018*(st-.5); xy=p[None,None]+d*(out[:,None]+.030*(st-.5)*(T_>.2)+.016*(1-U**2))[...,None]+n_*(U*W*(1+.10*T_))[...,None]
        V.append(np.stack([xy[...,0],hh,-xy[...,1]],-1).reshape(-1,3)); white=np.clip(step(.40,.66,st)*.8+step(.55,1.,T_)*.55+step(.12,.24,T_)*step(.40,.24,T_)*.35,0,1)[...,None]; C.append((lin(hexc('3cb0dc'))*(1-white)+lin(hexc('f4fdff'))*white).reshape(-1,3)); I=np.arange(n*m).reshape(n,m)+o; Q.append(np.stack([I[:-1,:-1],I[:-1,1:],I[1:,1:],I[1:,:-1]],-1).reshape(-1,4)); o+=n*m; e=p+d*.10; FALLS.append((e[0],e[1],W)); print('fall',p.round(2),d.round(2),round(h0,2))
    V=np.concatenate(V); mesh('falls',V,np.concatenate(Q),np.concatenate(C),paint_mat(.35,.4,.0,name='fallm',glow=.5),True,np.full(len(V),.10))
    i=np.argmin(np.where(RIVER[:,0]>.8,cKDTree(ROAD).query(RIVER)[0],9)); x,y=RIVER[i]; j=int(cKDTree(ROAD).query(RIVER[i])[1]); d=ROAD[j+3]-ROAD[j-3]; yaw=np.arctan2(d[1],d[0]); h=float(at_(F,F.h,ROAD[j,0]-.16,ROAD[j,1])); kit.start('bridge')
    with kit.at(ROAD[j,0],h,-ROAD[j,1],yaw=yaw):
        for z in (-.074,.074):
            for q in range(7): u_=(q-3)/3.; kit.box((u_*.165,.012+.018*(1-u_*u_),z),(.052,.050,.026),'wall',.62+.12*g.random(),.003)
            for u_ in (-.215,.215): kit.box((u_,.022,z),(.036,.080,.036),'wall',.78,.004)
    piece(paint_mat(.9,.08,.05,name='bridgem'))
def spray():
    """Drops thrown up where an arm breaks the surface."""
    g=np.random.default_rng(17); V0,F0=kit.ico(1); P=[];R=[]
    for x,y,r in PIERCE:
        for _ in range(170): a=g.random()*tau; d=r+.02+.30*g.random()**2; P.append((x+cos(a)*d,.01+.26*g.random()**2.2*(1-(d-r)*2),-y+sin(a)*d)); R.append(.0045+.013*g.random()**2.5)
    for x,y,W in FALLS:
        for _ in range(110): P.append((x+g.normal()*W*.8,.012+.075*g.random()**1.8,-y+g.normal()*W*.6)); R.append(.0035+.008*g.random()**2.)
    n=len(P); m,t,p=mat('spray',.4,.4); p.inputs['Base Color'].default_value=L('f4fbfa'); p.inputs['Emission Color'].default_value=L('dcefee'); p.inputs['Emission Strength'].default_value=.25; mesh('spray',(V0[None]*np.array(R)[:,None,None]+np.array(P)[:,None]).reshape(-1,3),(F0[None]+np.arange(n)[:,None,None]*len(V0)).reshape(-1,3),None,m,True)
def lighthouse(F):
    x,y=7.10,.10
    while at_(F,F.sd,x,y)<.09: x-=.02
    h=float(at_(F,F.h,x,y)); kit.start('light')
    with kit.at(x,h-.02,-y,s=1.):
        for k in range(4): kit.lathe([(k*.12,.085-.011*k,.7),((k+1)*.12,.085-.011*(k+1),.8)],'tile' if k%2 else 'wall',14)
        kit.lathe([(.48,.066,.5),(.50,.066,.8),(.50,.036,.9),(.57,.036,.95)],'wall',14); kit.lathe([(.57,.060,.35),(.66,.004,.7)],'tile',14)
    piece(paint_mat(.7,.2,.05,name='lightm'))
ARMS=[  # places along each arm: X, Y, height of its middle. They all start under the O
 ([(2.6,1.6,-.75),(1.5,3.0,-.62),(-.4,4.15,-.62),(-2.6,4.35,-.48),(-4.2,3.95,-.22),(-5.05,3.75,.35),(-5.35,3.95,.95),(-5.0,4.2,1.30),(-4.55,4.1,1.18),(-4.6,3.95,.92)],.56),
 ([(3.6,1.4,-.75),(4.5,3.0,-.60),(4.75,3.95,-.35),(4.85,4.15,.35),(5.15,4.2,.95),(5.75,4.15,1.32),(6.32,4.05,1.20),(6.42,3.95,.86),(6.05,3.95,.74)],.52),
 ([(4.6,.2,-.8),(7.3,1.0,-.70),(8.35,1.5,-.60),(8.9,3.4,-.6),(9.2,5.2,-.7)],.40),
 ([(4.4,-1.2,-.8),(6.2,-2.9,-.64),(7.9,-3.35,-.52),(7.7,-4.35,-.42),(6.3,-4.45,-.24),(5.45,-4.2,.25),(5.0,-4.15,.78),(4.65,-4.3,.95),(4.62,-4.42,.72)],.40),
 ([(2.8,-1.2,-.8),(2.2,-3.2,-.62),(1.0,-4.15,-.66),(-1.0,-4.05,-.60),(-2.7,-3.75,-.52),(-4.4,-4.15,-.44),(-5.9,-3.75,-.34),(-6.6,-4.15,-.26)],.56),
 ([(1.0,-.5,-.8),(-3,-1,-.8),(-7.3,-.9,-.62),(-8.2,-.2,-.5),(-8.5,1.4,-.4),(-7.9,2.9,-.3),(-7.2,3.5,-.25)],.34),
 # seven and eight: deep down, only shapes, so that anyone who counts gets to eight
 ([(3.3,1.5,-.95),(3.0,3.2,-.98),(2.2,4.9,-.92),(.6,5.75,-.86),(-1.2,5.6,-.82),(-2.6,6.0,-.78),(-3.3,6.7,-.76)],.46),
 ([(3.6,-1.3,-.95),(4.0,-3.2,-.95),(3.7,-4.5,-.88),(2.5,-5.2,-.82),(.9,-5.15,-.78),(-.6,-5.5,-.74)],.44)]
def arm(pts,n=260):
    from scipy.interpolate import splprep,splev
    k,_=splprep(np.array(pts,float).T,s=0,k=3); u=np.linspace(0,1,n); return np.array(splev(u,k)).T,u
def beast():
    """Something very big lies under the broken land. Mostly a dark shape; a few arms come up. The deeper a part is, the more it takes the color of the water."""
    V=[];C=[];F_=[];o=0; sk=lin(hexc('0a1216')); hi=lin(hexc('5a3a3c')); pale=lin(hexc('c8a894')); deep=lin(hexc(DARK)); g=np.random.default_rng(31); V0,F0=kit.ico(1)
    def tint(c,y,far=0): c=c*(1-far)+lin(hexc('1a7896'))*far; k=np.where(y<0,np.exp(np.minimum(y,0)*2.1),1.)[:,None]; return c*k+(deep*.8*(1-far)+lin(hexc('126a8c'))*far)*(1-k)
    for no_,(pts,r0) in enumerate(ARMS):
        far=.42 if no_>5 else 0; n,m=260,18; T_,u=arm(pts,n); P=np.c_[T_[:,0],T_[:,2],-T_[:,1]]; D=np.gradient(P,axis=0); D/=np.linalg.norm(D,axis=1)[:,None]; r=r0*(1-u)**.80*.92+.026*np.sqrt(np.clip((1-u)/.05,0,1))+.0015; S_=np.cross(D,[0,1,0]); S_/=np.maximum(np.linalg.norm(S_,axis=1),1e-3)[:,None]; U=np.cross(S_,D); A=np.arange(m)*tau/m
        N=np.cos(A)[None,:,None]*S_[:,None]+np.sin(A)[None,:,None]*U[:,None]; bump=1+.05*np.sin(u*170)[:,None]*np.clip(np.sin(A),0,1)[None]; Q=P[:,None]+N*(r[:,None]*bump)[...,None]; w=np.clip(.25+.5*np.sin(A)[None]+.6*(kit.fbm((Q*3.2).reshape(-1,3),3).reshape(n,m)-.4),0,1)[...,None]; c=sk*(1-w)+hi*w; V.append(Q.reshape(-1,3)); C.append(tint(c.reshape(-1,3),Q[...,1].ravel(),far)); I=np.arange(n*m).reshape(n,m)+o; J=np.c_[I,I[:,:1]]; F_.append(np.stack([J[:-1,:-1],J[:-1,1:],J[1:,1:],J[1:,:-1]],-1).reshape(-1,4)); o+=n*m
        for k in np.where((P[:-1,1]<0)&(P[1:,1]>=0))[0]: PIERCE.append((P[k,0],-P[k,2],r[k]))
        s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; at=.6; j=0; sv=[];sc=[];sf=[];q0=0      # two rows of suckers, small towards the tip
        while at<s[-1]-.05:
            i=int(np.searchsorted(s,at)); rr=r[i]
            for row in (-1,1):
                a_=-.05+row*.48; nn=np.cos(a_)*S_[i]+np.sin(a_)*U[i]; p=P[i]+nn*rr*.97; q=V0*rr*.27; q=q-np.outer(q@nn,nn)*.55+p; sv.append(q); sc.append(tint(np.tile(pale*(.65+.35*(V0@nn)[:,None].clip(0,1)),1),q[:,1],far)); sf.append(F0+q0); q0+=len(V0)
            at+=max(rr*.62,.035)
        mesh('suckers',np.concatenate(sv),np.concatenate(sf),np.concatenate(sc).clip(0,1),paint_mat(.35,.5,.05,name='suck'),True)
    mesh('beast',np.concatenate(V),np.concatenate(F_),np.concatenate(C).clip(0,1),paint_mat(.28,.6,.08,name='wetskin'),True)
def boat(x,y,yaw,s):
    kit.start('boat')
    with kit.at(x,0,-y,yaw=yaw,s=s):
        A=np.linspace(-1,1,17); w=.34*(1-abs(A)**2.3*np.where(A>0,1,.55)); P=np.array([[(q*k*(1 if e else .82),.06+.26*e*(1+.35*a*a)-.04,-a) for a,q in zip(A,w)] for k,e in ((-1,1),(-1,.4),(-.45,0),(.45,0),(1,.4),(1,1))]); kit.grid(P,np.array([[.75],[.5],[.3],[.3],[.5],[.75]]),'hull',False,False); kit.grid(P,.5,'hull',False,False,flip=True); D=np.array([[(-q*.93,.25+.09*a*a,-a) for a,q in zip(A,w)],[(q*.93,.25+.09*a*a,-a) for a,q in zip(A,w)]]); kit.grid(D,.72,'hull',False,False); kit.grid(D-[0,.01,0],.72,'hull',False,False,flip=True)
        kit.tube([(0,.2,-.1),(0,1.75,-.05)],'hull',.03,6,.35); m=9; S_=np.zeros((6,m,3))
        for j in range(6):
            for i in range(m): u=i/(m-1)*2-1; v=j/5; S_[j,i]=(.20*(1-u*u)*sin(pi*(.15+.7*v)),.42+1.45*v,.72-(1.05*(u+1)*.5+.18)*(1-.80*v)-.35*v)
        kit.grid(S_,.80+.12*np.sin(np.arange(m)*1.6)[None],'sail',False,True,glow=.13); kit.grid(S_+[0,0,.01],.8,'sail',False,True,glow=.13,flip=True)
    piece(paint_mat(.7,.15,.05,name='boatm'))
class N_:
    """Shader sums written as plain arithmetic."""
    t=None
    def __init__(s,k): s.k=k
    @staticmethod
    def op(o,*a):
        n=node(N_.t,'ShaderNodeMath',operation=o)
        for i,q in enumerate(a):
            if isinstance(q,N_): N_.t.links.new(q.k,n.inputs[i])
            else: n.inputs[i].default_value=float(q)
        return N_(n.outputs[0])
    def __add__(s,o): return N_.op('ADD',s,o)
    __radd__=__add__
    def __mul__(s,o): return N_.op('MULTIPLY',s,o)
    __rmul__=__mul__
    def __sub__(s,o): return N_.op('SUBTRACT',s,o)
    def __rsub__(s,o): return N_.op('SUBTRACT',o,s)
    def abs(s): return N_.op('ABSOLUTE',s)
    def max(s,o): return N_.op('MAXIMUM',s,o)
    def min(s,o): return N_.op('MINIMUM',s,o)
def ss(a,c,x):
    """Soft step from a to c; a may be larger than c."""
    n=node(N_.t,'ShaderNodeMapRange',interpolation_type='SMOOTHSTEP'); N_.t.links.new(x.k,n.inputs[0]); lo,hi,f0,f1=(a,c,0,1) if a<c else (c,a,1,0)
    for q,v in zip((1,2,3,4),(lo,hi,f0,f1)): n.inputs[q].default_value=v
    return N_(n.outputs[0])
def water(F,bx,by,yaw):
    """Clear sea: uneven surf that breaks up into lace, a second broken wave line, ripples, light playing on the shallows, sparkles, and one wake."""
    X,Y=F.X,F.Y; sd,n1,n2,n3=F.sd,F.n1,F.n2,F.n3; dx,dy=sin(yaw),cos(yaw); al=-((X-bx)*dx+(Y-by)*dy); ac=(X-bx)*dy-(Y-by)*dx; ln=np.clip(1-al/2.6,0,1)**1.3*(al>-.05); wk=np.exp(-((abs(ac)-.05-.20*al)/(.020+.026*np.clip(al,0,9)))**2)*ln*.92+np.exp(-(ac/(.05+.03*np.clip(al,0,9)))**2)*ln**2*.62; ring=wk*.95
    for px,py,pr in PIERCE: q=np.hypot(X-px,(Y-py)*1.1)+.30*n2+.14*n3+.12*n1; ring=np.maximum(ring,step(.12,.0,abs(q-pr-.01))*.86+.40*step(.34,.05,abs(q-pr-.14)))
    for px,py,W in FALLS: q=np.hypot(X-px,(Y-py)*1.15)+.10*n2; ring=np.maximum(ring,step(W*2.6,W*.5,q)*1.15)
    calm=step(.80,1.0,np.hypot((X-CRATER[0])/.62,(Y-CRATER[1])/1.18)); eye=1-calm; q_=np.c_[X[::4,::4].ravel(),Y[::4,::4].ravel()]
    for pts,r0 in ARMS:
        T_,u=arm(pts); lo_=np.minimum(T_[:,2],0); o_=stage.S.camera.location; k_=lo_/(o_[2]-lo_); T_=np.c_[T_[:,0]+(T_[:,0]-o_[0])*k_,T_[:,1]+(T_[:,1]-o_[1])*k_]; dd,ii=cKDTree(T_[:,:2]).query(q_);      # where the arm is SEEN through the surface
        rr=(r0*(1-u)**.80*.92+.03)[ii]; k_=step(1.05,1.45,dd/rr).reshape(X[::4,::4].shape).astype(np.float32); calm=np.minimum(calm,.12+.88*cv2.resize(k_,(X.shape[1],X.shape[0])))
    m,t,p=mat('water'); N_.t=t; nd=t.nodes; out=next(n for n in nd if n.type=='OUTPUT_MATERIAL'); lk=t.links.new; geo=node(t,'ShaderNodeNewGeometry'); a=node(t,'ShaderNodeVertexColor',layer_name='paint'); sp=node(t,'ShaderNodeSeparateColor'); lk(a.outputs[0],sp.inputs[0]); dist=N_(sp.outputs[0])*3.; ring_=N_(sp.outputs[1]); calm_=ss(.0,1.,N_(sp.outputs[2]))
    def coords(sx=1,sy=1,rot=0,warp=0,ws=3.):
        mp=node(t,'ShaderNodeMapping'); mp.inputs[3].default_value=(sx,sy,1); mp.inputs[2].default_value=(0,0,rot); lk(geo.outputs['Position'],mp.inputs[0])
        if not warp: return mp.outputs[0]
        nn=node(t,'ShaderNodeTexNoise'); nn.inputs['Scale'].default_value=ws; nn.inputs['Detail'].default_value=2; lk(geo.outputs['Position'],nn.inputs['Vector']); ma=node(t,'ShaderNodeVectorMath',operation='MULTIPLY_ADD'); ma.inputs[1].default_value=(warp,warp,0); lk(nn.outputs[1],ma.inputs[0]); lk(mp.outputs[0],ma.inputs[2]); return ma.outputs[0]
    def ns(s_,det=3,**k): n=node(t,'ShaderNodeTexNoise'); n.inputs['Scale'].default_value=s_; n.inputs['Detail'].default_value=det; lk(coords(**k),n.inputs['Vector']); return N_(n.outputs[0])
    def vo(s_,**k): n=node(t,'ShaderNodeTexVoronoi',feature='DISTANCE_TO_EDGE'); n.inputs['Scale'].default_value=s_; lk(coords(**k),n.inputs['Vector']); return N_(n.outputs[0])
    big=ss(.36,.66,ns(1.7,2)); mid=ns(9,5,warp=.12); fine=ns(34,4); d=dist+(mid-.5)*.075+(fine-.5)*.022
    reach=big*big*.075+.004; surf=ss(.012,-.012,d-reach)*ss(.30,.52,mid+big*.22); rid=(ns(7,3,warp=.10)-.5).abs(); lace=ss(.030,.008,rid)*ss(.10,.015,d-reach)*ss(.44,.60,ns(3.1,3))
    line2=ss(.011,.003,(d-(big*.10+.235)).abs())*ss(.50,.60,ns(2.6,3))*ss(.40,.54,mid); foam=(surf*.96).max(lace*.50).max(line2*.45); foam=foam.max(ss(.34,.66,ring_+(mid-.5)*1.1+(fine-.5)*.4)*ss(.02,.15,ring_)*.94)
    # light on the shallows, long soft swells, and sparkles where the swells face the sun
    shal=ss(1.5,.05,dist+(big-.5)*.5); c1=(ns(2.1,2,warp=.18,ws=2.4)-.5).abs(); c2=(ns(3.4,2,warp=.14,ws=3.3,rot=1.1)-.5).abs(); light=(ss(.060,.0,c1).max(ss(.050,.0,c2)*.7))*shal*calm_*ss(.34,.62,ns(1.1,2))
    swell=ns(2.3,4,sx=.55,sy=2.1,rot=.38,warp=.25); crest=ss(.55,.70,swell); glit=ss(.665,.73,ns(21,2,sx=.42,sy=2.0,rot=.30))*crest
    tr=node(t,'ShaderNodeBsdfTransparent'); gl=node(t,'ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value=.12; gl.inputs['Color'].default_value=L('6cc4e0'); fr=node(t,'ShaderNodeFresnel'); fr.inputs['IOR'].default_value=1.33; bu=node(t,'ShaderNodeBump'); bu.inputs['Strength'].default_value=.55; bu.inputs['Distance'].default_value=.05; lk((swell+mid*.35+fine*.06).k,bu.inputs['Height']); [lk(bu.outputs[0],q.inputs['Normal']) for q in (gl,fr)]
    m1=node(t,'ShaderNodeMixShader'); lk(fr.outputs[0],m1.inputs[0]); lk(tr.outputs[0],m1.inputs[1]); lk(gl.outputs[0],m1.inputs[2])
    def add(sh,col,k): em=node(t,'ShaderNodeEmission'); em.inputs[0].default_value=L(col); lk(k.k,em.inputs[1]); ad=node(t,'ShaderNodeAddShader'); lk(sh.outputs[0],ad.inputs[0]); lk(em.outputs[0],ad.inputs[1]); return ad
    sh=add(m1,'22c8cc',shal*calm_*.075); sh=add(sh,'8cf6ea',light*.095); sh=add(sh,'4cc4e8',crest*calm_*.045); sh=add(sh,'f4ffff',glit*(calm_*.7+.3)*.50)
    df=node(t,'ShaderNodeBsdfDiffuse'); df.inputs['Color'].default_value=L('fbfcf8'); fo=add(df,'eaf6f4',N_.op('ADD',.22,0)); m2=node(t,'ShaderNodeMixShader'); lk(foam.k,m2.inputs[0]); lk(sh.outputs[0],m2.inputs[1]); lk(fo.outputs[0],m2.inputs[2]); lk(m2.outputs[0],out.inputs[0])
    sheet_(np.stack([X,0*X+.002,-Y],-1),np.stack([np.clip(np.maximum(-sd,eye*3),0,3)/3,np.clip(ring,0,1.2),calm],-1),m,None,True)
def sheet_(P,c,m,glow=None,smooth=True,keep=None):
    I=np.arange(P.shape[0]*P.shape[1]).reshape(P.shape[:2]); Q=np.stack([I[:-1,:-1],I[:-1,1:],I[1:,1:],I[1:,:-1]],-1).reshape(-1,4); Q=Q if keep is None else Q[keep.ravel()[Q].any(1)]; return mesh('sheet',P.reshape(-1,3),Q,c.reshape(-1,3),m,smooth,None if glow is None else glow.ravel())
def build(samples):
    d=begin(22,samples=samples); el=radians(60); stage.aim(stage.S.camera,(0,d*1.045*sin(el),d*1.045*cos(el)),(0,0,-.05)); stage.S.cycles.transparent_max_bounces=12
    world(even('9fc4dc c4dbe6 e6ece8'),1.0,('a8d4f8',.75)); [add_ramp(k,s) for k,s in dict(soot='14100f 241d1a 3a302a 54483e 6e6254 8a7e6e',yard='1e4c28 2c6630 3e8036 5c9c40 7cb44a a0cc5c',wall='6a5c4c 8c7c66 b4a286 d4c4a4 ece0c4 fbf4e0',tile='7a2a1c a83c28 dc5434 f07444 e0966a f0c09a',slate='2c343c 445058 5e6c74 7e8c92 a2aeb0 ccd4d2',hull='2e1c12 543420 7e5230 a87442 cc9a60 ecca92',sail='a8906c c8b48c e0d0aa f0e6c8 faf4e0 ffffff').items()]
    W_=fields(); relief(W_); lm=paint_mat(.95,.06,.05,name='land'); cw=colors(W_); gy_,gx_=np.gradient(W_.h,1/W_.px); wall_=np.clip(cv2.GaussianBlur(step(1.0,3.0,np.hypot(gx_,gy_)).astype(np.float32),(0,0),3)*1.5,0,1)*step(.0,-.30,W_.h); wall_=np.where(W_.sd>-.03,1,wall_)[...,None]*.95; k_=step(-.05,-1.4,np.where(W_.sd>-.004,-.07,W_.h))[...,None]; rock_=lin(hexc('7cb4a4'))*(1-k_)+lin(hexc('1296ac'))*k_; wet_=np.hypot((W_.X-CRATER[0])/.62,(W_.Y-CRATER[1])/1.25)>=1.05; cw=np.where(wet_[...,None],(cw*(1-wall_)+rock_*wall_)*.72,cw); wet_=np.where(wet_,.12,0.)      # the sea floor shines a little by itself, or the letters throw hard square shadows on it
    sheet_(np.stack([W_.X,np.where(np.hypot((W_.X-CRATER[0])/.62,(W_.Y-CRATER[1])/1.25)<1,-.7,np.where(W_.sd>0,-.07,-.07+(np.minimum(W_.h,-.07)+.07)*step(.0,-.11,W_.sd))),-W_.Y],-1),cw,lm,wet_)      # the plain sheet lies just under the fine one
    F=fields(FPX,FINE); relief(F); P_=np.stack([F.X,F.h,-F.Y],-1); c_=colors(F); pit=np.hypot((F.X-CRATER[0])/.60,(F.Y-CRATER[1])/1.22)<1; P_[...,1]=np.where(pit,P_[...,1],np.maximum(P_[...,1],-.03)); obs=[sheet_(P_,c_,lm,keep=(F.sd>-.004)|pit)]; old=set(bpy.context.scene.objects); m=paint_mat(.9,.08,.05,name='tiny'); grow(F,m); flowers(F,m); build_town(F); lighthouse(F); falls(F); obs+=[o for o in bpy.context.scene.objects if o not in old and o.type=='MESH' and not o.name.startswith('pier')]; beast(); spray(); bx,by,yaw=-3.62,-3.78,.95; boat(bx,by,-yaw,.25); water(W_,bx,by,yaw)
    # the sun does not reach the sea floor (it lives from the sky and a little glow of its own): the letters' shadows were hard dark squares down there
    floor_=bpy.data.objects['sheet']; land_=bpy.data.collections.new('not_floor'); [land_.objects.link(o) for o in stage.S.objects if o.type=='MESH' and o!=floor_]
    o=sun('key',(-.70,.47,-.30),'fff0cc',6.2,.075); o.light_linking.receiver_collection=land_
    piers(F); return dict(sheet=SimpleNamespace(m=np.zeros((900,1600),np.uint8)),obs=obs,fog=('ffffff',0,1,0),aura=('000000',0,0),exposure=1.5,sweep=lambda:None)
GRADE=dict(q=84,sat=1.06,contrast=.06,bloom=.04,corner='0a4a8c',vignette=.14)
