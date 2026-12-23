# THE LONGLEGS ARCH. Big idea: one arch of the aqueduct got up and walks. Its face is a little house front at the end of the channel:
# two shuttered windows (eyes), a rain spout (nose), a door with a balcony (jaw). While it sleeps a curtain of water hides it all.
# 1 unit = 3 m. It looks down -Y. Everything at rest = asleep: legs straight, shutters closed, a plain ruin.
from stonekit import *
U=3.0;BX=.95;ZD=3.55;YF=-2.74;YB=2.30;CH=.30            # half width, deck height, face plane, back end, half width of the channel
g=np.random.default_rng(11)
glow('window','#ff9420',.85,1.,.12);glow('flame','#ffd27a',1.35,1.,.6)
B=bone;B('root',None,(0,0,0));B('hips','root',(0,1.45,2.75));B('chest','hips',(0,0,3.1));B('head','chest',(0,-2.0,3.05));B('jaw','head',(0,YF+.02,2.78))
EX=.47;EZ=3.40;EW=.185;EH=.27
bones2('brow','head',(EX,YF+.02,3.74));bones2('shA','head',(EX+EW+.012,YF-.012,EZ));bones2('shB','head',(EX-EW-.012,YF-.012,EZ));bones2('eye','head',(EX,YF+.115,EZ+.20))
LX=.60;LY=1.60;ZH=2.52;ZK=1.36;ZA=.24
HP={'f':(LX,-LY,ZH),'b':(LX,LY,ZH)};KN={'f':(LX,-LY-.012,ZK),'b':(LX,LY+.012,ZK)};AN={'f':(LX,-LY,ZA),'b':(LX,LY,ZA)}
for e,p in(('f','chest'),('b','hips')):
    bones2(e+'up',p,HP[e]);bones2(e+'lo',e+'up',KN[e],True);bones2(e+'ft',e+'lo',AN[e],True)
    for k in 'LR': ik(e+'up'+k,e+'lo'+k,e+'ft'+k,(0,-1 if e=='f' else 1,.05))
def by(V,w=.42): t=ss(-w,w,np.asarray(V)[:,1]);return {'hips':t,'chest':1-t}
def on(y): return 'chest' if y<0 else 'hips'
# ---------------------------------------------------------------- legs: piers of uneven stone
def legup():
    b=Blocks(3);n=5
    for i in range(n):
        z=ZK+.13+(ZH+.10-ZK-.13)*(i+.5)/n;t=(z-ZK)/(ZH-ZK);hx=.205+.055*t;hy=.255+.075*t;h=(ZH+.10-ZK-.13)/n/2
        if i%2: s=.12*(-1)**(i//2);b.add((0,-hy/2+s*.5-.006,z),(hx+.012,hy/2+s*.5-.004,h*.985),b=.036);b.add((0,hy/2+s*.5+.006,z),(hx-.004,hy/2-s*.5-.004,h*.97),b=.036)
        else: b.add((-hx/2-.006,0,z),(hx/2+.010,hy+.012,h*.97),b=.036);b.add((hx/2+.006,0,z),(hx/2-.002,hy-.006,h*.985),b=.036)
    b.add((0,0,ZK+.085),(.262,.312,.052),b=.03);return b
def leglo():
    b=Blocks(4);n=5;top=ZK-.12;bot=ZA+.05
    b.add((0,0,ZK-.075),(.250,.300,.050),b=.03)
    for i in range(n):
        z=bot+(top-bot)*(i+.5)/n;t=(z-bot)/(top-bot);hx=.255-.045*t;hy=.300-.045*t;h=(top-bot)/n/2
        if i%2==0: s=.10*(-1)**(i//2);b.add((0,-hy/2+s*.5-.006,z),(hx+.006,hy/2+s*.5-.004,h*.98),b=.036);b.add((0,hy/2+s*.5+.006,z),(hx+.014,hy/2-s*.5-.004,h*.97),b=.036)
        else: b.add((-hx/2-.006,0,z),(hx/2,hy+.010,h*.985),b=.036);b.add((hx/2+.006,0,z),(hx/2+.010,hy-.004,h*.97),b=.036)
    return b
def foot():
    b=Blocks(6);b.add((-.02,.02,.20),(.315,.355,.075),b=.035);b.add((0,0,.065),(.375,.40,.068),b=.035)
    for x,y,s,r in((-.24,-.43,1.,14),(.02,-.49,1.15,-4),(.27,-.41,.95,-16)): b.add((x,y,.085*s),(.115*s,.135*s,.088*s),rot('z',r)@rot('x',8),b=.045,jit=.014)
    b.add((.05,.43,.07),(.16,.09,.07),b=.04);return b
def legpart(n,b,o,bn,moss,base,shift):   # the stones are built around the leg's own middle; all four legs share them, the back ones turned round
    f=b.f;T=lambda e:tr(LX,(-LY if e=='f' else LY),0)@(I if e=='f' or n=='foot' else rot('z',180))
    part(n,f,b.bb(),mesh=b.mesh(),fd=stonefd(f,None,shift),paint=stone(shift,base,moss,None,b,over=o),inst=[(T('f'),'f'+bn+'L'),(MIR@T('f'),'f'+bn+'R'),(T('b'),'b'+bn+'L'),(MIR@T('b'),'b'+bn+'R')],w=1.)
def o_low(c,q,N,L,ao,cv): return mix(c,ramp(L-.05,*LILAC),ss(.9,.2,q[:,2])*.35)
legpart('legup',legup(),None,'up',-.09,.02,21);legpart('leglo',leglo(),o_low,'lo',-.03,.0,23);legpart('foot',foot(),o_low,'ft',.05,-.02,25)
def f_knee(p): return np.maximum(np.hypot(p[:,1],p[:,2])-.215,np.abs(p[:,0])-.225)-.02
KM=moved(lathe([(.001,-.245),(.20,-.245),(.235,-.21),(.235,.21),(.20,.245),(.001,.245)],10),rot('y',90))
part('knee',f_knee,((-.3,-.3,-.3),(.3,.3,.3)),mesh=KM,fd=stonefd(f_knee,None,5),paint=stone(27,-.06,.10,None,None,over=lambda c,q,N,L,ao,cv:mix(c,'#3a1838',ss(.03,.012,np.abs(np.hypot(q[:,1],q[:,2])-.13))*(np.abs(N[:,0])>.7)*.8)),inst=[(tr(s*LX,y,ZK),e+'lo'+k) for e,y in(('f',-LY),('b',LY)) for s,k in((1,'L'),(-1,'R'))],w=.8)
part('hip',f_knee,((-.3,-.3,-.3),(.3,.3,.3)),mesh=moved(lathe([(.001,-.24),(.22,-.24),(.22,.24),(.001,.24)],8),rot('y',90)),paint=stone(28,-.10,.0),inst=[(tr(s*LX,y,ZH)@sc(1.06),e+'up'+k) for e,y in(('f',-LY),('b',LY)) for s,k in((1,'L'),(-1,'R'))],w=.45)
# ---------------------------------------------------------------- the span
AA=1.20;AR=.66;ZS=2.55
def arcz(a): return np.array([np.cos(a)*AA,ZS+np.sin(a)*AR])
def spanmesh():
    pr=[(-2.02,2.47),(-AA,2.47)]+[tuple(arcz(PI-a)) for a in np.linspace(0,PI,19)]+[(AA,2.47),(YB-.10,2.47),(YB-.04,2.95),(YB-.12,3.2),(YB,ZD)]+[(y,ZD) for y in np.linspace(1.6,-1.6,9)]+[(-2.02,ZD)]
    v,f=slab(pr,2*BX);v=np.stack([v[:,2],v[:,0],v[:,1]],1)
    ar=[(-.33,1.8)]+[(np.cos(PI-a)*.33,2.58+np.sin(a)*.33) for a in np.linspace(0,PI,11)]+[(.33,1.8)];cv,cf=slab(ar,8);cut=(np.stack([cv[:,0],-cv[:,2],cv[:,1]],1),cf)
    tv,tf=cbox((CH,4,.16),.03);return split(boolean((v,f),cut,(tv+[0,0,ZD+.02],tf)),1,(-.6,-.3,0,.3,.6))
def f_span(p):
    d=box(p,(0,(YB-2.02)/2,(2.47+ZD)/2),(BX,(YB+2.02)/2,(ZD-2.47)/2),.01);q=np.stack([p[:,1]/AA,(p[:,2]-ZS)/AR],1);d=np.maximum(d,-np.where(p[:,2]>ZS,(ln(q)-1)*AR*-1*-1,np.maximum(np.abs(p[:,1])-AA,-9))) if 0 else np.maximum(d,-np.where(p[:,2]>ZS,(ln(q)-1)*AR,np.abs(p[:,1])-AA))
    d=np.maximum(d,-np.where(p[:,2]>2.58,np.hypot(p[:,0],p[:,2]-2.58)-.33,np.abs(p[:,0])-.33));return np.maximum(d,-np.maximum(np.abs(p[:,0])-CH,ZD-.14-p[:,2]))
SS=(.42,.40,.185)
def o_span(c,q,N,L,ao,cv):
    x,y,z=q.T;ch=(np.abs(x)<CH+.01)&(z<ZD-.02)&(z>ZD-.2)
    wet=ramp(L+.3*(fbm(q*A(1,.4,1),.12,3)-.5),'#041a38','#07455c','#12857e','#5fd0a0');c=np.where(ch[:,None],wet,c)
    # the old painted frieze under the cornice: teal steps and little moons on cream, mostly worn away
    side=np.abs(N[:,0])>.8;v=(z-3.33)/.085;u=y/.17;wear=ss(.33,.43,fbm(q,.26,31)+.05*(noise(q,.05)-.5));inb=side&(np.abs(v)<1)
    st=(np.abs((u%1)-.5)*2)<(v*.5+.5);moon=np.hypot(((u+.5)%1)-.5,(v-.25)*.5)<.17;fc=np.where(st[:,None],ramp(L+.08,*GREEN),ramp(L+.18,*PLASTER));fc=np.where((moon&st)[:,None],ramp(L+.2,*OCHRE),fc);fc=np.where((np.abs(np.abs(v)-.93)<.10)[:,None],ramp(L+.05,*TILE),fc)
    c=mix(c,fc,(inb*wear*.92).astype(F))
    # damp runs below the joints of the channel
    d=ss(.60,.78,noise(np.stack([x*0,y*7,z*.5],1).astype(F),1.,5))*side*ss(2.6,3.3,z);c=mix(c,ramp(L-.04,'#0a2a44','#146a70','#5ab08a'),d*.42)
    return mix(c,ramp(L-.10,*LILAC),ss(-.3,-.8,N[:,2])*.55)
part('span',f_span,((-1.05,-2.1,2.4),(1.05,2.4,3.7)),mesh=spanmesh(),fd=stonefd(f_span,SS,31),paint=stone(31,.02,-.09,SS,over=o_span),skin=by,w=.92)
# ring stones of the big arch, cornice, parapet, channel walls: real blocks that break the outline
def ringst():
    b=Blocks(7);n=13;A_=np.linspace(0,PI,241);L=np.cumsum(np.r_[0,np.linalg.norm(np.diff(np.array([arcz(a) for a in A_]),axis=0),axis=1)])
    for i in range(n):
        a=np.interp((i+.5)/n*L[-1],L,A_);c=arcz(a);t=np.array([-np.sin(a)*AA,np.cos(a)*AR]);t/=np.linalg.norm(t);nr=np.array([t[1],-t[0]]);k=i==n//2;R=np.eye(4);R[:3,0]=(1,0,0);R[:3,1]=(0,t[0],t[1]);R[:3,2]=(0,nr[0],nr[1])
        if np.linalg.det(R[:3,:3])<0: R[:3,0]*=-1
        w=L[-1]/n/2*.965;h=.105+(.05 if k else .02*(i%2));b.add((BX-.03+(.03 if k else 0),c[0]+nr[0]*(h-.03),c[1]+nr[1]*(h-.03)),(.09,w*(1.12 if k else 1),h),R,b=.026,turn=.8)
    return b
RS=ringst();part('ring',RS.f,RS.bb(),mesh=RS.mesh(),fd=stonefd(RS.f,None,41),paint=stone(41,.10,-.10,None,RS),inst=[(I,None),(MIR,None)],skin=by,w=1.)
def topst():
    b=Blocks(8);r=np.random.default_rng(8);y=-1.98
    while y<YB-.1:   # cornice
        l=min(r.uniform(.30,.46),YB+.02-y);b.add((BX,y+l/2,ZD-.055+r.normal()*.006),(.085+r.uniform(0,.02),l/2*.965,.058),b=.022,turn=.9);y+=l
    y=-1.95
    while y<YB-.15:   # low wall, with teeth missing
        l=r.uniform(.24,.38);k=r.random()
        if not .38<y<1.12 and k>.24: h=r.uniform(.07,.125) if k>.4 else .045;b.add((BX-.055,y+l/2,ZD+h),(.066,l/2*.95,h),b=.028,turn=2.5)
        y+=l
    return b
def chanst():
    b=Blocks(9);r=np.random.default_rng(12);y=-2.0
    while y<YB-.02: l=min(r.uniform(.34,.54),YB+.05-y);h=.085+r.uniform(-.018,.018);b.add((CH+.065,y+l/2,ZD+h-.03),(.068,l/2*.965,h),b=.026,turn=1.6);y+=l
    return b
TS=topst();part('top',TS.f,TS.bb(),mesh=TS.mesh(),fd=stonefd(TS.f,None,43),paint=stone(43,.06,-.03,None,TS),inst=[(I,None),(MIR,None)],skin=by,w=.85)
CS=chanst();part('chan',CS.f,CS.bb(),mesh=CS.mesh(),fd=stonefd(CS.f,None,45),paint=stone(45,.06,.01,None,CS),inst=[(I,None),(MIR,None)],skin=by,w=.85)
# the torn back end: stones that still reach for the next arch
def torn():
    b=Blocks(10);r=np.random.default_rng(4)
    for i in range(6):
        z=2.56+i*.172
        for x in((-.80,-.50,.50,.80) if i<3 else (-.80,-.42,.0,.42,.80)):
            if r.random()<.66: l=r.uniform(.04,.17)*(1.4 if i in(4,5) else 1);b.add((x+r.normal()*.03,YB-.10+l/2,z),(r.uniform(.13,.19),.10+l/2,.080),b=.03,turn=2.5)
    b.add((0,YB+.13,ZD-.155),(.25,.17,.045),rot('x',-7),b=.03);return b
TN=torn();part('torn',TN.f,TN.bb(),mesh=TN.mesh(),fd=stonefd(TN.f,None,47),paint=stone(47,.0,.0,None,TN),bone='hips',w=.8)
# ---------------------------------------------------------------- the head: a little gatehouse at the end of the channel
HZ0=2.74;HZ1=3.84;HY1=-2.0;HX=.99
def winmesh(x,z,w,h,y0,y1,n=9): v,f=slab([(x+a,z+b) for a,b in archpts(w,h,n)],y1-y0);return np.stack([v[:,0],-v[:,2]+(y0+y1)/2,v[:,1]],1),f
MW=.40
def headmesh():
    b=cbox((HX,(HY1-YF)/2,(HZ1-HZ0)/2),.03);b=(b[0]+[0,(HY1+YF)/2,(HZ0+HZ1)/2],b[1]);v,f=slab([(-MW,2.80),(MW,2.80)]+[(MW*np.cos(a),2.93+.155*np.sin(a)) for a in np.linspace(0,PI,11)],.9);mo=(np.stack([v[:,0],-v[:,2]+YF,v[:,1]],1),f)
    n=cbox((CH,1.2,.36),.03);return split(boolean(b,winmesh(EX,EZ,EW,EH,YF-.1,YF+.23),winmesh(-EX,EZ,EW,EH,YF-.1,YF+.23),mo,(n[0]+[0,-2.4,ZD-.14+.36],n[1])),2,(3.1,3.5))
def eyed(p): return d_arch(np.abs(p[:,0])-EX,p[:,2]-EZ,EW,EH)
def mouthd(p): x=np.abs(p[:,0]);z=p[:,2];return np.where(z>2.93,(np.hypot(x/MW,(z-2.93)/.155)-1)*.155,np.maximum(x-MW,2.80-z))
def f_head(p):
    d=box(p,(0,(HY1+YF)/2,(HZ0+HZ1)/2),(HX,(HY1-YF)/2,(HZ1-HZ0)/2),.02);d=np.maximum(d,-np.maximum(eyed(p),p[:,1]-(YF+.23)));d=np.maximum(d,-np.maximum(mouthd(p),p[:,1]-(YF+.45)));return np.maximum(d,-np.maximum(np.abs(p[:,0])-CH,ZD-.14-p[:,2]))
HS=(.34,.34,.165)
def o_head(c,q,N,L,ao,cv):
    x,y,z=q.T;front=y<YF+.02;e=eyed(q);m=mouthd(q)
    # old plaster, most of it still on the face, a rosy blush under the eyes
    pl=ss(.47,.40,fbm(q,.30,61)+.10*ss(3.2,2.8,z)+.09*ss(.62,.98,np.abs(x)))*(N[:,1]<-.7);p=ramp(L+.10+.14*(noise(q,.09,3)-.5),*PLASTER);p=mix(p,'#e86a5a',ss(.24,.06,np.hypot((np.abs(x)-.66)*.9,(z-3.06)*1.35))*.55);ed=ss(.0,.4,pl)*ss(1.,.6,pl);c=mix(c,p,pl*.95);c=mix(c,'#7a2f4a',ed*.55)
    # window frames: pale stone, then a run of teal tiles with gold dots
    r1=front*ss(.052,.046,e)*ss(-.006,.0,e);r2=front*ss(.110,.104,e)*ss(.050,.056,e);ang=np.arctan2(z-EZ,np.abs(x)-EX);k=(ang/(2*PI)*20)%1;tl=ramp(L+.06+.2*(hsh(np.floor(ang/(2*PI)*20)+40)-.5),*GREEN);tl=mix(tl,'#ffd070',ss(.024,.016,np.hypot((k-.5)*.10,e-.080)));tl=mix(tl,'#062038',ss(.40,.47,np.abs(k-.5)))
    c=mix(c,tl,r2*ss(.62,.55,noise(q,.10,71)));sv=(ang/(2*PI)*13)%1;c=mix(c,mix(ramp(L+.20,*PLASTER),'#7a3a4c',ss(.44,.48,np.abs(sv-.5))),r1)
    c=mix(c,'#1a0a2e',ss(.004,-.004,e)*(y>YF+.01)*.85)
    r3=front*ss(.066,.060,m)*ss(-.006,.0,m);sv=(np.arctan2(z-2.8,x)/PI*11)%1;c=mix(c,mix(ramp(L+.18,*OCHRE),'#7a3a3c',ss(.42,.47,np.abs(sv-.5))),r3)
    ins=ss(.004,-.006,m)*(y>YF+.012);c=mix(c,ramp(.55-1.6*(y-YF)+.2*(L-.4),'#14061e','#3c0f34','#8a2a36','#d8643a'),ins)
    ch=(np.abs(x)<CH+.01)&(z<ZD+.05)&(z>ZD-.17)&(y>YF+.01);c=np.where(ch[:,None],ramp(L+.3*(fbm(q*A(1,.4,1),.12,3)-.5),'#041a38','#07455c','#12857e','#5fd0a0'),c)
    d=ss(.55,.75,noise(np.stack([x*8,z*.6,z*0],1).astype(F),1.,5))*front*ss(.42,.2,np.abs(x))*ss(3.0,3.6,z);return mix(c,ramp(L-.02,'#0a2a44','#146a70','#5ab08a'),d*.5)
part('head',f_head,((-1.05,-2.85,2.65),(1.05,-1.9,3.9)),mesh=headmesh(),fd=stonefd(f_head,HS,51),paint=stone(51,.04,-.13,HS,over=o_head),bone='head',w=1.35)
def quoin():
    b=Blocks(14);n=6
    for i in range(n): z=HZ0+.09+i*.180;l=(.20,.12)[i%2];w=(.075,.125)[i%2];b.add((HX-w+.03,YF+l-.035,z),(w,l,.084),b=.028,turn=.8)
    for x,h in((.86,.10),(.62,.055),(.40,.075)): b.add((x,YF+.10,HZ1+h-.02),(.118,.15,h),b=.03,turn=2)       # crown stones
    for y in(-2.42,-2.16): b.add((.93,y,HZ1+.045),(.10,.115,.06),b=.03,turn=3)
    return b
QS=quoin();part('quoin',QS.f,QS.bb(),mesh=QS.mesh(),fd=stonefd(QS.f,None,53),paint=stone(53,.12,-.05,None,QS),inst=both(I,'head'),w=1.)
def corb():   # corbels under the gatehouse, like a beard of teeth
    b=Blocks(15)
    for x in(-.78,-.52,.52,.78): b.add((x,YF+.12,HZ0-.045),(.085,.13,.075),b=.03);b.add((x,YF+.20,HZ0-.165),(.070,.09,.065),b=.03)
    b.add((0,-2.28,HZ0-.02),(.93,.25,.05),b=.03);return b
CB=corb();part('corbel',CB.f,CB.bb(),mesh=CB.mesh(),fd=stonefd(CB.f,None,55),paint=stone(55,-.02,-.02,None,CB),bone='head',w=.75)
LP=Blocks(16).add((0,YF-.06,ZD-.115),(.27,.17,.045),rot('x',9),b=.035).add((-.27,YF-.02,ZD-.02),(.06,.14,.10),b=.035).add((.27,YF-.02,ZD-.02),(.06,.14,.10),b=.035)   # the lip the water runs over
part('lip',LP.f,LP.bb(),mesh=LP.mesh(),fd=stonefd(LP.f,None,57),paint=stone(57,.02,.16,None,LP),bone='head',w=.8)
# the nose: an old rain spout, and it drips
def f_nose(p):
    x=np.abs(p[:,0]);q=np.stack([x,p[:,1],p[:,2]],1);d=horn(p,[(0,YF+.08,3.33),(0,YF-.10,3.36),(0,YF-.27,3.34),(0,YF-.37,3.23)],.062,.088,7,.04);d=smin(d,ell(p,(0,YF-.33,3.215),(.092,.10,.088)),.05);d=smin(d,ell(q,(.088,YF-.27,3.185),(.052,.068,.050)),.035);d=smin(d,cone(p,(0,YF+.02,3.10),(0,YF-.16,3.27),.035,.05),.05)
    d=smax(d,-cone(p,(0,YF+.1,3.42),(0,YF-.40,3.375),.036,.040),.015);return smax(d,-ell(q,(.066,YF-.335,3.135),(.028,.040,.034)),.015)
part('nose',f_nose,((-.25,-3.3,3.0),(.25,-2.55,3.6)),.014,620,stonefd(f_nose,None,58,rough=.012),stone(59,.14,-.10,None,over=lambda c,q,N,L,ao,cv:mix(mix(c,ramp(L+.1,'#5a1440','#c84a4a','#ff9a78','#ffd8b0'),ss(YF-.16,YF-.36,q[:,1])*.62),ramp(L,'#0a2a44','#1b8078','#86d8a8'),ss(3.415,3.39,q[:,2])*ss(.045,.03,np.abs(q[:,0]))*(N[:,2]>.2)*.7)),bone='head',w=1.5)
# eyebrows: two small tiled roofs over the windows
BRM=tr(EX,YF+.05,3.775)@rot('y',7)@rot('z',180)@rot('x',-30);part('brow',mesh=tiles(.56,.27,3,7,.024,.032),paint=p_tiles(.56,.27,3,7,3,-.12),inst=[(BRM,'browL'),(MIR@BRM,'browR')],w=1.25,ao=False)
part('browwood',mesh=join([moved(cbox((.018,.11,.02),.006),tr(EX+s*.22,YF-.07,3.70)@rot('x',30)) for s in(-1,1)]+[tube([(EX+s*.22,YF-.01,3.56),(EX+s*.22,YF-.14,3.68)],.014,4,False) for s in(-1,1)]),paint=p_wood(WOOD,0,2),inst=both(I,'brow'),w=.5,ao=False)
# eyes: a lit room behind each window, with a lantern hanging in it
def pane(x,z,w,h,y): P2=archpts(w,h,9);V=np.array([(x,y,z)]+[(x+a,y,z+b) for a,b in P2]);n=len(P2);return V,np.array([(0,1+i,1+(i+1)%n) for i in range(n)])
part('pane',mesh=pane(EX,EZ,EW-.004,EH-.004,YF+.215),inst=both(I,'head'),mat='window',ao=False)
LO=np.array([EX,YF+.115,EZ+.02]);PR=.092
part('pupil',mesh=moved(lathe([(.001,-.115),(.055,-.10),(PR,-.03),(PR,.045),(.05,.105),(.02,.12),(.012,.19),(.001,.20)],10),tr(*LO)),paint=p_wood(('#07061c','#141036','#2c2656','#5a4f86'),.0,3,(1,1,1)),inst=both(I,'eye'),w=1.4,ao=False)
part('spark',mesh=moved(lathe([(.001,-.052),(.040,-.03),(.050,.01),(.026,.05),(.001,.075)],6),tr(EX+.018,YF+.032,EZ+.035)),inst=both(I,'eye'),mat='flame',ao=False)
# shutters: the eyelids. Closed at rest
def shutter(sx):   # half of the arched window: hinge at x=0, reaches to sx*EW
    v,f=slab([(0,-EH),(sx*(EW-.004),-EH)]+[(sx*(EW-EW*np.sin(a)),EH-EW+EW*np.cos(a)) for a in np.linspace(0,PI/2,6)],.028,.006)
    return join([(np.stack([v[:,0],-v[:,2],v[:,1]],1),f)]+[moved(cbox((EW/2-.03,.010,.022),.005),tr(sx*EW/2,-.018,z)@rot('x',24)) for z in np.linspace(-EH+.07,.08,4)])
def p_shut(q,N,Nw,ao,cv): c=p_wood(GREEN,.06,6)(q,N,Nw,ao,cv);u=np.abs(q[:,0]);fr=np.minimum(np.minimum(u,EW-u),q[:,2]+EH);c=mix(c,ramp(.55+.3*(noise(q,.05)-.5)+.2*Nw[:,2],*GREEN),ss(.032,.026,fr)*.7);c=mix(c,'#0a2038',ss(.030,.034,fr)*ss(.042,.036,fr)*.7);return mix(c,ramp(.5+.3*Nw[:,2],*WOOD),ss(.60,.66,fbm(q,.10,9))*.75)
for n,sx in(('shA',1),('shB',-1)): part(n,mesh=moved(shutter(-sx),tr(EX+sx*EW,YF-.012,EZ)),paint=(lambda o:lambda q,N,Nw,ao,cv:p_shut(q-o,N,Nw,ao,cv))(A(EX+sx*EW,YF-.012,EZ)),inst=both(I,n),w=1.35,ao=False)
# the jaw: a balcony. Its stone posts are the teeth
JY=YF-.30;posts=[(x,JY) for x in np.linspace(-.42,.42,7)]+[(s*.42,YF-y) for s in(-1,1) for y in(.10,.20)]
part('teeth',mesh=join([moved(lathe([(.040,-.005),(.036,.025),(.024,.035),(.047,.080),(.020,.145),(.038,.170),(.038,.190)],6),tr(x,y,2.80)) for x,y in posts]),paint=stone(61,.24,-.25),bone='jaw',w=1.1,ao=False)
JB=Blocks(17).add((0,YF-.16,2.765),(.50,.185,.038),b=.022,turn=0).add((0,JY,3.012),(.49,.045,.030),b=.018,turn=0).add((-.45,YF-.15,3.012),(.040,.16,.028),b=.016,turn=0).add((.45,YF-.15,3.012),(.040,.16,.028),b=.016,turn=0).add((-.30,YF-.09,2.69),(.045,.12,.05),rot('x',-24),b=.02).add((.30,YF-.09,2.69),(.045,.12,.05),rot('x',-24),b=.02)
part('jaw',JB.f,JB.bb(),mesh=JB.mesh(),fd=stonefd(JB.f,None,62),paint=stone(63,.12,-.12,None,JB),bone='jaw',w=1.1)
# earrings: iron arms with lanterns
def lantern(gl=False):
    if gl: return lathe([(.001,-.215),(.060,-.205),(.074,-.10),(.001,-.095)],6)
    ms=[tube([(0,0,.0),(0,0,-.06)],.012,4),lathe([(.001,-.045),(.03,-.055),(.105,-.092),(.10,-.105),(.001,-.105)],6),lathe([(.001,-.245),(.05,-.24),(.088,-.215),(.088,-.200),(.001,-.200)],6)]
    for i in range(6): a=(i+.5)/6*2*PI;ms.append(tube([pol(a,.080,-.10),pol(a,.070,-.205)],.011,3,False))
    return join(ms)
def arm(L): return tube([(0,0,-.16),(.05,0,.0),(L*.5,0,.10),(L,0,.06),(L+.05,0,.0),(L+.01,0,-.03)],[.022,.022,.020,.018,.016,.010],5)
EA=tr(HX-.03,-2.30,HZ1-.10);EAt=(EA@np.array([.30,0,-.02,1]))[:3];bones2('ear','head',EAt)
for k in 'LR': spring('ear'+k,((1 if k=='L' else -1)*EAt[0],EAt[1],EAt[2]-.2),1.5,.10,45,.5)
p_iron=p_wood(IRON,.02,8,(1,1,1));part('eararm',mesh=arm(.29),paint=p_iron,inst=[(EA,'head'),(MIR@EA,'head')],w=.7,ao=False)
LSP=[(tr(*EAt)@sc(1.25),'earL'),(MIR@tr(*EAt)@sc(1.25),'earR')]
# ---------------------------------------------------------------- the people who lived on its back
HO=np.array([.93,.76,ZD]);HW=.27;HL=.36;HH=.40;B('house','hips',HO);HM=tr(*HO)@rot('y',5)@rot('z',4)
hb=cbox((HW,HL,HH/2),.02);gab=(np.array([(-HW,-HL,HH),(HW,-HL,HH),(0,-HL,HH+.25),(-HW,HL,HH),(HW,HL,HH),(0,HL,HH+.25)]),np.array([(0,1,2),(5,4,3),(0,2,5),(0,5,3),(1,4,5),(1,5,2)]))
HWIN=[('f',-.03,.18,.070,.095),('b',.02,.20,.065,.09),('s',-.15,.17,.065,.09),('s',.15,.17,.065,.09)]
def hwin(q):
    d=np.full(len(q),9.,F)
    for k,u0,z0,w,h in HWIN: u=(q[:,1] if k=='s' else q[:,0])-u0;s=q[:,0]>HW-.02 if k=='s' else (q[:,1]<-HL+.02 if k=='f' else q[:,1]>HL-.02);d=np.where(s,np.minimum(d,d_arch(u,q[:,2]-z0,w,h)),d)
    return d
def p_house(q,N,Nw,ao,cv):
    L,_=light(Nw,ao,cv,q,71);L=L+.12+.22*(fbm(q,.12,4)-.5);c=ramp(L,'#6a2440','#c4566a','#f79a86','#ffd2ae','#fff0d6');br=ss(.56,.60,fbm(q,.16,12)+.12*ss(.12,.0,q[:,2]));bj,r=joint(q,(.10,.10,.055),5,N);bk_=mix(tintstone(L+.2*(r-.5),r),'#4a1c3e',ss(.010,.005,bj)*.8);c=mix(c,bk_,br)
    e=hwin(q);c=mix(c,ramp(L+.1,*GREEN),ss(.030,.024,e));dr=(q[:,0]<-HW+.02)*ss(.0,-.006,np.maximum(np.abs(q[:,1]+.08)-.075,q[:,2]-.25));c=mix(c,ramp(L+.1*np.sin(q[:,1]*160),*TILE),dr);return mix(c,ramp(L,*WOOD),((np.abs(q[:,2]-HH)<.016)*(np.abs(N[:,2])<.6)).astype(F))
fh=lambda p:np.minimum(box(p,(0,0,HH/2),(HW,HL,HH/2),.01),box(p,(0,0,HH+.05),(HW*.6,HL,.08),.01))
part('house',fh,((-.4,-.5,-.1),(.4,.5,.8)),mesh=join([(hb[0]+[0,0,HH/2],hb[1]),gab]),paint=p_house,inst=[(HM,'house')],w=1.35)
def hpane(k,u0,z0,w,h): v,f=pane(u0,z0,w,h,0);return (np.stack([0*v[:,0]+HW+.006,v[:,0],v[:,2]],1) if k=='s' else v+[0,(-1 if k=='f' else 1)*(HL+.006),0]),f
part('hglass',mesh=join([hpane(*w) for w in HWIN]),inst=[(HM,'house')],mat='window',ao=False)
RA=np.degrees(np.arctan2(.25,HW));RL=.47
part('roof',mesh=tiles(2*HL+.18,RL,4,9,.026,.034,.03),paint=p_tiles(2*HL+.18,RL,4,9,1,-.10),inst=[(HM@tr(0,0,HH+.285)@rot('z',s*90)@rot('x',-RA),'house') for s in(1,-1)],w=1.3,ao=False)
part('ridge',mesh=join([moved(lathe([(.001,-.07),(.048,-.07),(.040,.07),(.001,.07)],7),tr(0,y,HH+.30-.028*(1-(y/.42)**2))@rot('x',90)) for y in np.linspace(-.39,.39,7)]),paint=lambda q,N,Nw,ao,cv:ramp(.40+.3*Nw[:,2]+.4*(hsh(np.floor((q[:,1]+.45)/.13)+3)-.5),*TILE),inst=[(HM,'house')],w=.8,ao=False)
CP=Blocks(20).add((.10,.20,HH+.24),(.075,.085,.20),b=.02).add((.10,.20,HH+.46),(.098,.108,.030),b=.015).add((.10,.20,HH+.35),(.082,.092,.022),b=.012);part('chimney',CP.f,CP.bb(),mesh=CP.mesh(),paint=stone(73,.08,-.08,(.09,.10,.06),None),inst=[(HM,'house')],w=1.)
part('struts',mesh=join([moved(cbox((.24,.024,.026),.008),tr(BX+.10,HO[1]+y,ZD-.015)) for y in(-.28,0,.28)]+[tube([(BX+.0,HO[1]+y,ZD-.36),(BX+.29,HO[1]+y,ZD-.02)],[.026,.026],5) for y in(-.28,0,.28)]),paint=p_wood(WOOD,.0,9,(1,1,1)),bone='house',w=.6,ao=False)
# washing line, still up
P0=np.array([.80,.36,ZD+.40]);P1=np.array([.82,-.98,ZD+.42]);B('wash','chest',(.81,-.3,ZD+.42));spring('wash',(.81,-.3,ZD+.10),1.1,.10,40,.6)
line=lambda t:P0*(1-t)+P1*t-np.array([0,0,.10*4*t*(1-t)]);part('line',mesh=join([tube([line(t) for t in np.linspace(0,1,9)],.007,3),moved(tube([(0,0,0),(.01,0,.27),(0,0,.50)],[.026,.022,.020],5),tr(P1[0],P1[1],ZD-.03)@rot('x',5)),tube([P1+[0,0,-.03],P1+[0,-.10,.02]],.012,4)]),paint=p_wood(WOOD,.1,12,(1,1,.2)),skin=by,w=.5,ao=False)
def cloth(t0,t1,h,kind): return patch(lambda u,v:(line(t0+(t1-t0)*u)+np.array([.025*np.sin(u*7+v*3)*v,0,-h*v*(1 if kind!=1 else 1-.25*np.sin(u*PI))]),np.array([1,.1,0])),5,3,.012)
CLO=[(.13,.34,.26,0),(.39,.50,.20,0),(.56,.74,.30,1),(.79,.90,.19,0)];CC=[('#4a1030','#a82a4a','#f0605a','#ffb0a0'),('#0a3450','#15808a','#5fd0b8','#d0f4dc'),('#8a5a70','#e0a894','#fbe2bc','#fff6de'),('#5a2a10','#c0701c','#ffbe40','#fff0b0')]
def p_cloth(q,N,Nw,ao,cv):
    t=(P0[1]-q[:,1])/(P0[1]-P1[1]);L=.62+.10*Nw[:,2]+.22*np.sin(t*60)+.25*(noise(q,.10)-.5);o=np.zeros((len(q),3),F)
    for (a,b,h,k),c in zip(CLO,CC): m=(t>a-.02)&(t<b+.02);w=ramp(L,*c);w=np.where((((ZD+.42-q[:,2])/.05)%2<.55)[:,None]&(h>.22 and k==0),ramp(L+.1,*PLASTER),w);o=np.where(m[:,None],w,o)
    return o
part('cloth',mesh=join([cloth(*c) for c in CLO]),paint=p_cloth,bone='wash',w=1.,ao=False)
# umbrella pine, leaning out over the side
PT=np.array([-.66,1.42,ZD-.03]);B('pine','hips',PT);spring('pine',PT+(-.15,.05,.7),1.5,.22,7,0)
part('trunk',mesh=join([tube([PT,PT+(-.02,.02,.20),PT+(-.13,.03,.42),PT+(-.17,.05,.70)],[.085,.062,.052,.045],7),tube([PT+(-.10,.03,.36),PT+(.06,-.12,.52),PT+(.18,-.24,.62)],[.042,.036,.03],5)]+[tube([PT+(0,0,.05),PT+(np.cos(a)*.10,np.sin(a)*.10,.02),PT+(np.cos(a)*.21,np.sin(a)*.2,.0)],[.05,.035,.01],5) for a in(.4,1.9,3.3,4.9)]),paint=p_wood(('#2a0c34','#6a2a44','#b2553e','#e8965a','#ffd09a'),.04,14,(1,1,.4)),bone='pine',w=.9,ao=False)
LOB=[((-.20,.06,.80),(.52,.50,.17)),((-.44,.22,.74),(.32,.30,.13)),((.22,-.30,.70),(.33,.32,.13)),((-.06,-.14,.90),(.36,.34,.13))]
def f_pine(p):
    q=p-PT.astype(F);d=None
    for c,r in LOB: e=ell(q,c,r);d=e if d is None else smin(d,e,.06)
    return d+.075*(noise(p*A(1,1,1.3),.13,4)-.5)+.03*(noise(p,.06,8)-.5)
def p_leaf(cols,s=.05,z0=0.,zk=.9): return lambda q,N,Nw,ao,cv:ramp(.30+.30*Nw[:,2]+zk*(q[:,2]-z0)-(1-ao)*.35+.42*(noise(q,s,5)-.5)+.25*(noise(q,s*2.6,9)-.5)+np.clip(cv,-.5,.5)*.4,*cols)
part('needles',f_pine,(tuple(PT+(-.92,-.80,.45)),tuple(PT+(.72,.70,1.2))),.034,980,None,p_leaf(('#062436','#0b5048','#1f8c50','#7cbc4c','#d8e07a'),.045,ZD+.72,1.1),bone='pine',w=.95)
# small cypresses by the neck, like feathers behind an ear
CY=[(.72,-1.52,.80,8),(-.74,-1.18,.62,-9),(-.70,-.62,.48,-4)];B('cyA','chest',(CY[0][0],CY[0][1],ZD));B('cyB','chest',(CY[1][0],-.9,ZD));spring('cyA',(CY[0][0],CY[0][1],ZD+.7),1.9,.16,14);spring('cyB',(CY[1][0],-.9,ZD+.6),2.1,.16,14)
f_cyp=lambda p:np.maximum((np.hypot(p[:,0],p[:,1])-.135*np.sin(PI*np.clip(p[:,2],0.001,.999)**.62)**.8)*.8+.045*(noise(p*A(1,1,.5),.085,3)-.5),np.abs(p[:,2]-.5)-.5)
part('cyp',f_cyp,((-.2,-.2,-.04),(.2,.2,1.08)),.026,215,None,p_leaf(('#041c34','#0a4046','#17704c','#57a04c','#b4d468'),.04,.1,.42),[(tr(x,y,ZD-.02)@rot('y',t)@sc(h),'cyA' if i==0 else 'cyB') for i,(x,y,h,t) in enumerate(CY)],1.,ao=False)
# a nest on a broken post, and the one neighbor who never moved out
NP=np.array([-.72,-1.72,ZD]);PS=Blocks(21).add(tuple(NP+(0,0,.10)),(.105,.105,.12),b=.025).add(tuple(NP+(.01,0,.30)),(.090,.090,.09),b=.025);part('post',PS.f,PS.bb(),mesh=PS.mesh(),paint=stone(75,.10,.02,None,PS),bone='chest',w=.8)
NZ=ZD+.40;part('nest',mesh=moved(join([tube([pol(a,.10+.05*(i%3)/3,.02*(i%4)-.02),pol(a+.7,.165+.02*(i%2),.045+.015*(i%3)),pol(a+1.4,.13,.03*(i%3))],[.016,.02,.012],4) for i,a in enumerate(np.linspace(0,2*PI,13)[:-1])]+[lathe([(.001,-.03),(.13,-.02),(.17,.03),(.12,.05),(.001,.02)],10)]),tr(NP[0],NP[1],NZ)),paint=p_wood(('#3a1830','#80483c','#c88a4c','#f0c880'),.02,16,(1,1,1)),bone='chest',w=.8,ao=False)
BD=NP+(0,.0,NZ-NP[2]+.03);B('bird','chest',BD);B('birdhead','bird',BD+(0,-.05,.13))
fb=lambda p:smin(ell(p,(0,.01,.07),(.082,.125,.082)),cone(p,(0,.10,.09),(0,.21,.12),.045,.012),.04)
def p_bird(q,N,Nw,ao,cv): L=.62+.24*Nw[:,2]+.2*(noise(q,.04)-.5);c=ramp(L,'#6a4a7a','#d0a0a4','#fbe0c4','#fffaf0');return mix(c,ramp(L-.1,'#1a1440','#3c3a7a','#7a80b8'),ss(.03,.07,q[:,1]+.3*(np.abs(q[:,0])-.05)))
part('bird',fb,((-.12,-.18,-.04),(.12,.26,.2)),.016,130,None,p_bird,[(tr(*BD)@sc(1.25),'bird')],1.2,ao=False)
part('birdhead',mesh=join([moved(lathe([(.001,-.052),(.036,-.036),(.052,0),(.036,.036),(.001,.052)],8),tr(0,-.10,.19)),tube([(0,-.04,.10),(0,-.09,.15),(0,-.10,.19)],[.04,.034,.03],6),tube([(0,-.14,.185),(0,-.27,.150)],[.024,.003],5)]),paint=lambda q,N,Nw,ao,cv:mix(mix(ramp(.7+.24*Nw[:,2],'#6a4a7a','#d0a0a4','#fbe0c4','#fffaf0'),'#ff7a3a',ss(-.146,-.155,q[:,1])),'#160a2a',ss(.014,.010,ln(np.stack([np.abs(q[:,0])-.043,q[:,1]+.118,q[:,2]-.200],1)))),inst=[(tr(*BD)@sc(1.25),'birdhead')],w=1.3,ao=False)
# lamps along the walk
LN=[(-.55,-.02,.58,'lampA'),(.52,1.75,.52,'lampB')]
for x,y,h,n in LN: e=(x+(.17 if x<0 else -.17),y,ZD+h);B(n,on(y),e);spring(n,(e[0],e[1],e[2]-.2),1.7,.10,45,.5);LSP.append((tr(*e)@sc(1.05),n))
part('lampost',mesh=join([tube([(x,y,ZD-.02),(x,y,ZD+h*.6),(x+(.03 if x<0 else -.03),y,ZD+h*.98),(x+(.12 if x<0 else -.12),y,ZD+h+.05),(x+(.17 if x<0 else -.17),y,ZD+h)],[.030,.022,.020,.017,.012],5) for x,y,h,n in LN]),paint=p_iron,skin=by,w=.6,ao=False)
part('lantern',mesh=lantern(),paint=p_iron,inst=LSP,w=.9,ao=False);part('lampglow',mesh=lantern(True),inst=LSP,mat='flame',ao=False)
# timber splints on one shin: somebody tried to mend it once
TX=tr(LX,-LY,0);sp=[moved(cbox((.040,.026,.42),.012),tr(np.sin(a)*.285,-np.cos(a)*.325,.80)@rot('z',np.degrees(a))@rot('y',t)) for a,t in((-.42,3),(.35,-4),(1.35,3),(2.3,-3))]
part('splint',mesh=moved(join(sp),TX),paint=p_wood(WOOD,.10,31,(1,1,.1)),bone='floL',w=.8,ao=False)
rr=lambda z,k:[(np.sign(np.cos(a))*abs(np.cos(a))**.55*.325*k,np.sign(np.sin(a))*abs(np.sin(a))**.55*.365*k,z+.012*np.sin(a*3)) for a in np.linspace(0,2*PI,15)[:-1]]
part('rope',mesh=moved(join([tube(rr(z,1),.028,4,closed=True) for z in(.58,.63,.99,1.04)]+[tube([(-.18,-.385,.62),(-.22,-.44,.55),(-.20,-.42,.44)],[.024,.022,.012],4)]),TX),paint=lambda q,N,Nw,ao,cv:ramp(.40+.24*Nw[:,2]+.30*np.sin((np.arctan2(q[:,1]+LY,q[:,0]-LX)*30+q[:,2]*160)),'#4a2136','#8a4a34','#d69a4e','#ffe0a0'),bone='floL',w=.6,ao=False)
# flowers spilling over the sides in chains, and grass on every ledge
CL=[]
for n,(x,y,k) in enumerate([(BX+.05,-1.30,4),(BX+.04,-.55,2),(BX+.05,1.62,3),(-BX-.05,.35,4),(-BX-.04,-.95,3),(-BX-.05,1.95,3)]):
    p=on(y);v='vine'+'ABCDEF'[n]+'v';B(v,p,(x,y,ZD-.12));spring(v,(x,y,ZD-.6),1.3,.14,32,.4)
    for i in range(k): CL.append((tr(x+np.sign(x)*.035*i+g.normal()*.015,y+g.normal()*.08,ZD+.07-.165*i)@rot('y',np.sign(x)*min(70,i*35))@rot('z',g.uniform(0,360))@sc((1.35,1.2,1.0,.78)[i]*g.uniform(.92,1.08)),p if i==0 else v))
for x,y,s in((.60,-.42,.8),(.55,1.30,.75),(-.80,.62,.9),(.86,-1.72,.85),(-.62,2.05,.8)): CL.append((tr(x,y,ZD+.03)@rot('z',g.uniform(0,360))@sc(s),on(y)))
CL+=[(tr(-.80,YF+.10,HZ1+.10)@rot('y',-25)@sc(1.05),'head'),(tr(-1.0,YF+.16,HZ1-.10)@rot('y',-70)@sc(.85),'head')]
part('bloom',mesh=bloom(3,17,.150,.068,5),paint=p_bloom(),inst=CL,w=1.05,ao=False)
gp=[(s*g.uniform(.46,.86),y,ZD) for s in(-1,1) for y in g.uniform(-1.9,2.2,9)]+[(s*(CH+.07)+g.normal()*.03,y,ZD+.13) for s in(-1,1) for y in g.uniform(-1.9,2.2,4)]
part('grass',mesh=blades(gp,.13,.030,3,3),paint=lambda q,N,Nw,ao,cv:ramp(.30+2.6*(q[:,2]-ZD-.02)+.25*(noise(q,.2)-.5),*MOSS),skin=by,w=.55,ao=False)
part('grass2',mesh=blades([(np.cos(a)*.36,np.sin(a)*.40-.02,.13) for a in(.3,1.2,2.5,3.9,5.3)],.15,.032,3,4),paint=lambda q,N,Nw,ao,cv:ramp(.25+2.6*(q[:,2]-.12),*MOSS),inst=[(tr(s*LX,y,0),e+'ft'+k) for e,y in(('f',-LY),('b',LY)) for s,k in((1,'L'),(-1,'R'))],w=.6,ao=False)
# sockets for the game: no geometry, only places (js/fx/giantWater.js looks them up by name)
for n_,pr_,v_ in(('sock_lip','head',(0,YF-.24,ZD-.05)),('sock_drip','head',(0,YF-.36,3.12)),('sock_mouth','head',(0,YF-.1,2.95)),('sock_chanf','chest',(0,-2.0,ZD-.02)),('sock_chanb','hips',(0,YB,ZD-.02)),('sock_tail','hips',(0,YB+.30,ZD-.12)),('sock_smoke','house',(HM@np.array([.10,.20,HH+.52,1]))[:3])): B(n_,pr_,v_)
CFG['tone']=(1.,1.10,1.18);CFG['cy']=-.2;CFG['face']=.80
try: from longlegs_clips import *
except ImportError as e: print('no clips yet',e)
