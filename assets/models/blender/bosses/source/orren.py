# ORREN, KEEPER OF DUSK. Big idea: a clock whose body is a birdcage. His face is the dial and his moustache is the clock hands.
from bk import *
LAC=('#0c0a2c','#1f1a58','#3a3194','#5d55c4','#9a92e6');GO=('#43152f','#93452a','#d98a26','#f8c245','#ffeba0');JA=('#06223c','#0c4f66','#158c90','#47c9b8','#b4f0d4');SI=('#30083a','#76124e','#c42c64','#f0647e','#ffb8a4');IV=('#6a3a58','#b98272','#eec990','#ffeabc','#fff5da')
glow('dawn','#ffa030',2.3,1.,.3);glow('dusk','#ff5a24',1.5,1.,.25);glow('eye','#ff4a2a',2.2,1.,.3);glow('edge','#ff7a3c',2.1,1.,.3)
B=bone;B('root',None,(0,0,0));B('float','root',(0,0,1.0));B('waist','float',(0,0,1.95));B('gear','float',(0,0,1.86));B('chest','waist',(0,0,2.45));B('head','chest',(0,-.05,3.42));B('hat','head',(0,.05,4.45))
HC=np.array([0,-.20,4.02]);HT=rot('x',-14);HM=tr(*HC)@HT@sc(1.38);B('mL','head',HC);B('mR','head',HC);AXIS['mL']=AXIS['mR']=HT;B('key','chest',(0,.62,2.70))
SH=(1.00,.06,3.02);EL=(1.56,.26,2.42);WR=(1.34,-.44,2.02);bones2('arm','chest',SH);bones2('fore','arm',EL,True);bones2('hand','fore',WR,True);RD=np.array([.42,-.42,-.80]);RD/=np.linalg.norm(RD)
for k,s in(('L',1),('R',-1)): ik('arm'+k,'fore'+k,'hand'+k,(s*.8,.75,-.3))
FOLLOW['handL']=FOLLOW['handR']='float'
# ---- the cage
CP=[(1.94,.40),(2.04,.66),(2.24,.86),(2.50,.94),(2.76,.88),(2.98,.66),(3.12,.40)]
cr=PchipInterpolator([a for a,_ in CP],[b for _,b in CP])
def bar(a,z0=1.96,z1=3.08,n=9,r=.036): return tube([pol(a,float(cr(z)),z) for z in np.linspace(z0,z1,n)],r,5)
NB=14;AB=[(i+.5)/NB*2*PI for i in range(NB)];door=[a for a in AB if abs((a+PI)%(2*PI)-PI)<.60]
gold=lambda b=.08,s=3,o=None:METAL(GO,b,s,o)
part('bars',mesh=join([bar(a) for a in AB if a not in door]+[moved(ring(.70,.036,28,5),tr(0,0,2.50)),moved(ring(.655,.026,28,5),tr(0,0,2.22)),moved(ring(.60,.026,28,5),tr(0,0,2.83))][:0]+[tube([pol(a,.955,2.50) for a in np.linspace(.62,2*PI-.62,24)],.044,5),tube([pol(a,.86,2.82) for a in np.linspace(.62,2*PI-.62,24)],.034,5)]),paint=gold(.12),bone='chest',w=.6,ao=False)
B('door','chest',pol(-.62,.90,2.5));part('door',mesh=join([bar(a,2.08,2.98,7,.028) for a in door]+[tube([pol(a,float(cr(z))+.012,z) for a in np.linspace(-.58,.58,7)],.030,5) for z in(2.10,2.50,2.94)]),paint=gold(.12),bone='door',w=.6,ao=False)
part('floor',mesh=lathe([(.001,1.99),(.52,1.99),(.64,2.0),(.70,1.95),(.52,1.86),(.30,1.80),(.001,1.80)],20),paint=gold(.02),bone='waist',w=.8,ao=False)
B('sun','chest',(0,.02,2.52));part('sun',mesh=lathe([(.40*np.sin(t),2.52-.40*np.cos(t)) for t in np.linspace(.001,PI-.001,9)],14),bone='sun',mat='dawn',ao=False)
def ray(a): c=np.array([np.sin(a),0,-np.cos(a)]);return tube([np.array([0,.02,2.52])+c*.38,np.array([0,.02,2.52])+c*.62],[.08,.006],4)
part('rays',mesh=join([ray(i/10*2*PI) for i in range(10)]),bone='sun',mat='dawn',ao=False)
part('floorglow',mesh=lathe([(.62,2.02),(.50,2.05),(.001,2.06)][::-1],16),bone='chest',mat='dusk',ao=False)
# ---- three songbirds
def f_bird(p):
    d=smin(ell(p,(0,0,0),(.095,.125,.095)),sphere(p,(0,-.085,.085),.078),.04);d=smin(d,cone(p,(0,.09,.02),(0,.24,.09),.045,.022),.04);return d
def p_bird(cols):
    def f(q,N,Nw,ao,cv):
        L=.45+.28*N[:,2]+.1*(noise(q,.04)-.5);c=ramp(L,*cols);c=mix(c,'#fff0c8',ss(-.02,-.06,q[:,1]+.4*q[:,2])*ss(.05,.0,q[:,2]));x=np.abs(q[:,0]);e=np.hypot(q[:,1]+.125,q[:,2]-.10);c=mix(c,'#fff6e0',ss(.036,.030,e)*(x>.03));return mix(c,'#180c30',ss(.026,.020,e)*(x>.03))
    return f
BP=[(-.42,-.42,2.26),(.46,-.36,2.36),(.02,-.60,2.80)];BC=[('#0c4f66','#1aa6a8','#6af0d8','#d4fff0'),('#8c1c5a','#ff4f84','#ff9ab0','#ffe0d8'),('#8a4a1c','#ffb02e','#ffdf70','#fff6cc')]
for i,(o,c) in enumerate(zip(BP,BC)):
    n=f'bird{i+1}';B(n,'chest',o);BS=tr(*o)@sc(1.55)
    part(n,f_bird,((-.13,-.2,-.13),(.13,.28,.2)),.014,130,None,p_bird(c),[(BS,n)],.9,ao=False);part(n+'beak',mesh=tube([(0,-.15,.085),(0,-.215,.07)],[.026,.004],4),paint=gold(.2),inst=[(BS,n)],w=.4,ao=False)
    for s,k in((1,'L'),(-1,'R')):
        w=(np.array(o)+np.array([s*.12,0,.045]));B(n+'w'+k,n,w);AXIS[n+'w'+k]=np.eye(4)
        part(n+'w'+k,mesh=moved(slab([(0,-.06),(.09,-.075),(.19,-.02),(.21,.05),(.13,.07),(.04,.07)],.022,.006),BS@tr(s*.08,0,.03)@np.diag([s,1,1,1.])),paint=painter(c,.12,9,.05),bone=n+'w'+k,w=.6,ao=False)
# ---- shoulders: a tiled eave like the castle roofs
def eave(R,h,z,seg=16,cur=.10,n=8):   # upturned roof disc
    V=[];Fc=[];rows=[(.24,h),(.45*R,h*.62),(.72*R,h*.22),(R,cur),(R*1.01,cur-.07),(.72*R,h*.22-.09),(.40*R,h*.4-.09)]
    for r,q in rows:
        for k in range(seg*1): a=2*PI*k/seg;c=.5+.5*np.cos(a*n);up=c**3*.10*(r/R)**3;rr=r*(1+.10*c**3*(r/R)**3);V.append((np.sin(a)*rr,-np.cos(a)*rr,z+q+up))
    for i in range(len(rows)-1):
        for k in range(seg): a=i*seg+k;b=i*seg+(k+1)%seg;Fc+=[(a,b+seg,b),(a,a+seg,b+seg)]
    return np.array(V),np.array(Fc)
def p_tile(z0,R,cols=JA,rows=.115,n=18):
    def f(q,N,Nw,ao,cv):
        rh=np.hypot(q[:,0],q[:,1]);th=np.arctan2(q[:,0],-q[:,1]);k=(R-rh)/rows;ro=np.floor(k);u=(th/(2*PI)*n+.5*(ro%2))%1;v=k-ro;lip=v-.35*(2*u-1)**2
        L,_=light(Nw,np.ones(len(q),F),0*rh,q,4,.24);L=L+.04-.22*ss(.25,.0,np.abs(lip-.02))+.12*v+(fbm(q,.2,2)-.5)*.12;c=ramp(L,*cols);c=mix(c,ramp(L+.18,*GO),ss(R*.93,R*.965,rh));return mix(c,ramp(L,*LAC),ss(-.05,-.3,N[:,2])*.9)
    return f
part('eave',mesh=eave(.70,.26,3.10,32,.03,8),paint=p_tile(3.10,.70),bone='chest',w=1.,ao=False)
part('neck',mesh=lathe([(.001,3.28),(.26,3.30),(.30,3.36),(.22,3.42),(.14,3.48),(.14,3.58),(.001,3.60)],12),paint=gold(.0),bone='chest',w=.7,ao=False)
# ---- the dial face
def dial():
    a=lathe([(.001,.10),(.40,.10),(.43,.085),(.44,.05)],28);return moved(a,HM@rot('x',90))
def p_dial(q,N,Nw,ao,cv):
    v=xf(np.linalg.inv(HM),q);x,z=v[:,0],v[:,2];r=np.hypot(x,z);th=np.arctan2(x,z);c=ramp(.86-.65*(r/.44)**2.2+.10*(fbm(q,.12)-.5)+.10*z,*IV)
    u=(th/(2*PI)*12+12)%1;du=np.minimum(u,1-u)*2*PI/12*r;big=np.round(th/(2*PI)*12)%3==0;c=mix(c,'#241a5c',ss(.028,.018,du/np.where(big,1.7,1.))*ss(.275,.29,r)*ss(.392,.378,r));c=mix(c,'#241a5c',ss(.012,.006,np.abs(r-.41))*.8)
    ck=ss(.10,.055,np.hypot(np.abs(x)-.24,(z+.07)*1.3));c=mix(c,'#ff8a78',ck*.55)
    e=ss(1.22,1.02,np.hypot((np.abs(x)-.155)/.105,(z-.085)/.085));return mix(c,'#2a1450',e*.95)
part('dial',mesh=dial(),paint=p_dial,bone='head',w=1.9,ao=False)
part('eyes',mesh=join([moved(slab([(np.cos(a)*.066,max(np.sin(a)*.058,-.05)-(.03*s*np.cos(a) if np.sin(a)>.2 else 0)) for a in np.linspace(0,2*PI,11)[:-1]],.03,.008),HM@tr(s*.155,-.112,.085)@rot('x',90)) for s in(1,-1)]),bone='head',mat='eye',ao=False)
part('dialrim',mesh=join([moved(ring(.46,.052,30,6),HM@tr(0,-.055,0)@rot('x',90)),moved(gear(.60,.50,16,.13),HM@tr(0,.045,0)@rot('x',90))]),paint=gold(.04,5),bone='head',w=.8,sharp=45,ao=False)
part('headback',mesh=moved(lathe([(.001,-.36),(.20,-.34),(.38,-.22),(.46,.0),(.40,.05)],16),HM@rot('x',90)),paint=METAL(LAC,.0,6),bone='head',w=.7,ao=False)
part('knob',mesh=moved(lathe([(.001,.21),(.045,.20),(.065,.16),(.05,.12),(.001,.11)],9),HM@rot('x',90)@tr(0,0,0)),paint=gold(.2,7),bone='head',w=.6,ao=False)
def handshape(L,w,lp=1):   # a clock hand lying in XY, pointing +X: stem, pierced ring, spade
    o=[(-.16*L,0),(-.12*L,w*.5),(0,w*.55),(.30*L,w*.42),(.50*L,w*.38),(.56*L,w*1.15),(.66*L,w*1.75),(.74*L,w*1.35),(.80*L,w*.55),(.88*L,w*.75),(1.0*L,0)];return o+[(x,-y) for x,y in o[-2:0:-1]]
def stache(s): return moved(slab(handshape(.42 if s>0 else .35,.052),.040,.012),HM@tr(0,-.15 if s>0 else -.135,-.045)@rot('y',28 if s>0 else 152)@rot('x',90))
part('mL',mesh=stache(1),paint=painter(LAC,-.05,8,.03),bone='mL',w=1.,ao=False);part('mR',mesh=stache(-1),paint=painter(LAC,-.05,8,.03),bone='mR',w=1.,ao=False)
# ---- steeple hat
part('hat',mesh=moved(eave(.56,.34,0,24,.03,6),tr(0,.10,4.62)@rot('x',-8)@sc(1.30)),paint=(lambda f:lambda q,N,Nw,ao,cv:f(xf(np.linalg.inv(tr(0,.10,4.62)@rot('x',-8)@sc(1.30)),q),N,Nw,ao,cv))(p_tile(0,.56,SI,.10,12)),bone='hat',w=1.,ao=False)
part('spire',mesh=moved(lathe([(.001,.22),(.20,.24),(.23,.34),(.17,.42),(.13,.47),(.21,.60),(.20,.72),(.10,.84),(.045,.94),(.07,1.0),(.06,1.06),(.015,1.14),(.001,1.32)],12),tr(0,.10,4.62)@rot('x',-8)@sc(1.30)),paint=gold(.06,9,lambda c,q,N,L,ao,cv:mix(c,ramp(L+.03,*JA),ss(.085,.065,np.abs(q[:,2]-5.50))*1.)),bone='hat',w=.8,ao=False)
# ---- waist gear, wind-up key
part('wheel',mesh=moved(gear(.74,.60,14,.12),tr(0,0,1.86)),paint=gold(.0,10),bone='gear',w=.7,sharp=40,ao=False);AXIS['key']=np.eye(4)
def keym():
    ms=[tube([(0,.80,2.70),(0,1.36,2.70)],.07,7),moved(lathe([(.10,-.03),(.13,0),(.10,.03)],10),tr(0,.98,2.70)@rot('x',90))]
    for s in(1,-1): ms.append(moved(ring(.25,.075,14,6),tr(s*.31,1.46,2.70)@rot('x',90)))
    return join(ms)
part('key',mesh=keym(),paint=gold(.06,11),bone='key',w=.7,ao=False)
# ---- skirt: lacquer bell panels, silk under them, a pendulum
SP=[(1.84,.36),(1.70,.44),(1.45,.62),(1.15,.80),(.85,.94),(.62,1.10),(.50,1.24)];sr=PchipInterpolator([a for a,_ in SP][::-1],[b for _,b in SP][::-1]);NP=8
def panel(i):
    a0=(i+.5)/NP*2*PI;hw=PI/NP*1.04
    def f(u,v):
        z=1.84-1.36*v-.12*v**3*(1-(2*u-1)**2);a=a0+(2*u-1)*hw*(1-.10*v**6);r=float(sr(max(z,.50)))+.05*(1-(2*u-1)**2);n=pol(a,1,.35);return pol(a,r,z),n
    return patch(f,4,7,.05)
def p_panel(i):
    a0=(i+.5)/NP*2*PI;cols=LAC if i%2 else ('#1c0630','#4a0f4c','#8a2260','#cc4a70','#f29a88')
    def f(q,N,Nw,ao,cv):
        th=(np.arctan2(q[:,0],-q[:,1])-a0+PI)%(2*PI)-PI;v=(1.84-q[:,2])/1.36;u=th/(PI/NP);L,_=light(Nw,np.ones(len(q),F),0*v,q,20+i,.22);L=L+.02+(fbm(q,.25,i)-.5)*.14-.10*v+.12*np.exp(-((u+.35)/.18)**2);c=ramp(L,*cols)
        ed=np.maximum(ss(.80,.88,np.abs(u)),ss(.90,.94,v));hv=(v-.62)*1.36;x=u*.42;c=mix(c,ramp(L+.2,*GO),ed)
        d=np.abs(np.hypot(x,hv)-.155);c=mix(c,ramp(L+.2,*GO),ss(.022,.014,d));c=mix(c,ramp(L+.2,*GO),ss(.020,.012,np.abs(x))*ss(.155,.15,np.abs(hv))*(hv<.01)+ss(.020,.012,np.abs(hv))*(x>0)*(x<.10));return c
    return f
for i in range(NP):
    a=(i+.5)/NP*2*PI;n=f'skirt{i}';B(n,'float',pol(a,.40,1.80));spring(n,pol(a,1.18,.60),1.5,.22,16);part(n,mesh=panel(i),paint=p_panel(i),bone=n,w=.9,ao=False)
part('under',mesh=lathe([(.28,1.75),(.42,1.35),(.52,1.0),(.60,.76),(.50,.78),(.001,.95)],16),paint=painter(LAC,-.12,12,.06),bone='float',w=.35,ao=False)
B('pend','float',(0,0,1.0));spring('pend',(0,0,.35),1.1,.06,40);part('pend',mesh=join([tube([(0,0,1.0),(0,0,.46)],.035,5),moved(lathe([(.001,-.07),(.17,-.055),(.22,0),(.17,.055),(.001,.07)],14),tr(0,0,.36)@rot('x',90))]),paint=gold(.1,13),bone='pend',w=.6,ao=False)
part('pendglow',mesh=moved(lathe([(.001,-.085),(.10,-.07),(.12,0),(.10,.07),(.001,.085)],10),tr(0,0,.36)@rot('x',90)),bone='pend',mat='dawn',ao=False)
RB=[]
for j,a in enumerate((2.45,2.95,3.35,3.85)):
    p=[pol(a,.80,1.05),pol(a,1.12,.72),pol(a,1.45,.62),pol(a,1.80,.50)];pa='float'
    for i in range(2): n=f'silk{j}{i}';B(n,pa,p[i+1] if i else p[0]);spring(n,p[i+2] if i else p[1],1.3+.2*i,.14,45);pa=n
    c=bez([p[0],p[1],p[2],p[3]+np.array([0,0,.12])],9);part(f'silk{j}',mesh=tube(c,[.10,.14,.16,.165,.16,.145,.12,.085,.01],6,flat=.22),paint=painter(SI if j%2 else JA,.05,14+j,.05,.2,lambda q,N:.12*np.sin(q[:,1]*18+q[:,0]*8)),w=.6,ao=False,skin=[(f'silk{j}0',p[0],p[1],.2),(f'silk{j}1',p[1]*.8+p[2]*.2,p[3],.2)])
# ---- arms
fr1=frame(SH,EL);fr2=frame(EL,WR);La=np.linalg.norm(np.subtract(EL,SH));Lf=np.linalg.norm(np.subtract(WR,EL))
def limb(L,r0,r1): return moved(lathe([(.001,0),(r0*.7,.02),(r0,L*.16),(r0*.82,L*.34),(r1*.72,L*.62),(r1,L*.82),(r1*.7,L*.96),(.001,L)],10),rot('y',90))
part('uparm',mesh=moved(limb(La,.17,.13),fr1),paint=METAL(LAC,.03,15),inst=both(I,'arm'),w=.8,ao=False);part('foarm',mesh=moved(limb(Lf,.13,.17),fr2),paint=METAL(SI,.03,16),inst=both(I,'fore'),w=.8,ao=False)
ball=lambda r:lathe([(r*np.sin(t),-r*np.cos(t)) for t in np.linspace(.001,PI-.001,8)],12)
part('elbow',mesh=moved(join([ball(.15),moved(gear(.21,.165,9,.09),rot('y',90))]),tr(*EL)),paint=gold(.06,17),inst=both(I,'fore'),w=.7,sharp=45,ao=False)
part('pauldron',mesh=moved(lathe([(.001,.24),(.12,.22),(.24,.12),(.33,-.04),(.36,-.10),(.28,-.09),(.001,.02)],14),tr(*SH)@tr(.06,0,.06)@rot('y',28)),paint=p_tile(0,.36,LAC,.09,9) if 0 else METAL(LAC,.06,18,lambda c,q,N,L,ao,cv:mix(c,ramp(L+.2,*GO),ss(3.06,3.02,q[:,2]+.3*(q[:,0]-1.06)))),inst=both(I,'arm'),w=.8,ao=False)
part('spike',mesh=moved(lathe([(.09,.20),(.06,.27),(.09,.33),(.02,.44),(.001,.52)],8),tr(*SH)@tr(.06,0,.06)@rot('y',28)),paint=gold(.1,19),inst=both(I,'arm'),w=.5,ao=False)
G_=look_at(np.array(WR),np.array(WR)+RD)   # local +Z along the blade
part('fist',mesh=join([moved(ball(.135),G_@sc3(1,1,1.2))]+[moved(tube([(.10*np.cos(a),.10*np.sin(a),z) for a in np.linspace(-.6,2.6,6)],.045,5),G_) for z in(-.10,0,.10)]),paint=gold(.0,20),inst=both(I,'hand'),w=.6,ao=False)
# ---- the clock-hand swords. left (hour) short and broad, right (minute) long
def sword(L,w):
    X=G_@rot('y',-90)   # local +X along the blade, flat in XY
    ms=[moved(slab(handshape(L,w),.11,.034),X@tr(.10,0,0))];rg=moved(ring(w*1.15,.06,16,6),X@tr(.10+.655*L,0,0));return ms[0],rg,X
def p_sword(L,w):
    Xi=None
    def f(q,N,Nw,ao,cv):
        v=xf(np.linalg.inv(G_@rot('y',-90)),q);x=(v[:,0]-.10)/L;pts=np.array(handshape(L,w));e=np.full(len(q),9.)
        for a,b in zip(pts,np.roll(pts,-1,0)):
            d=b-a;t=np.clip(((v[:,:2]-A(.10,0)-a)@d)/(d@d),0,1);e=np.minimum(e,np.hypot(*(v[:,:2]-A(.10,0)-a-t[:,None]*d).T))
        L_=.36+.25*N[:,2]+.12*np.sin(x*9)+.12*(noise(q,.10)-.5);c=ramp(L_,*LAC);c=mix(c,ramp(.62+.25*N[:,2]+.1*(noise(q,.08)-.5),*GO),ss(.065,.048,e));return mix(c,'#ff9a5c',ss(.80,.98,x)*.55)
    return f
for k,s,L,w in(('L',1,1.80,.26),('R',-1,2.55,.21)):
    m,r,X=sword(L,w);M=I if s>0 else MIR;part('sword'+k,mesh=m,paint=p_sword(L,w),inst=[(M,'hand'+k)],w=1.,sharp=40,ao=False);part('swring'+k,mesh=r,paint=gold(.1,21),inst=[(M,'hand'+k)],w=.6,ao=False)
    part('swedge'+k,mesh=moved(slab([(.60*L,-w*.55),(.655*L,-w*.75),(.71*L,-w*.55),(.71*L,w*.55),(.655*L,w*.75),(.60*L,w*.55)],.13,.02),X@tr(.10,0,0)),inst=[(M,'hand'+k)],mat='edge',ao=False)
CFG['face']=.78;CFG['ground']=False
# ================================================================ CLIPS
W2=2*PI;Z=(0,0,0);RR=RD*np.array([-1,1,1])
def birds(f,n,amp=1.,out=0.,spd=1.):   # flit about inside the cage; out=1 sends them round the warden
    o={}
    for i in range(3):
        n_=f'bird{i+1}';p=np.array(BP[i]);w=W2*f/n*spd;ph=i*2.1;h=np.array([.10*np.sin(w+ph)-p[0]*.25*0,.10*np.cos(w*2+ph),.09*np.sin(2*w+ph)])*amp
        a=W2*(f/22.)+i*W2/3;tgt=np.array([np.sin(a)*2.5,-np.cos(a)*2.5,1.75+.25*np.sin(a*2+i)])-p;o[n_+'.t']=h*(1-out)+tgt*out;o[n_]=(0,0,np.degrees(a)*out+90*out+14*np.sin(w+ph)*(1-out));o[n_+'.s']=(1+.9*out,)*3
        fl=np.sin(f*2.4+i) if out>.05 or np.sin(w*2+ph)>.2 else -.6;o[n_+'wL']=(0,-18-34*fl,0);o[n_+'wR']=(0,18+34*fl,0)
    return o
def drift(f,n,k=1.): w=W2*f/n;return {'float.t':(.03*np.sin(w)*k,0,.07*np.sin(2*w)*k),'gear':(0,0,360*f/n),'key':(0,-360*f/n,0),'sun.s':(1+.06*np.sin(4*w),)*3}
def merge(*ds):
    o={}
    for d in ds:
        for k,v in d.items(): o[k]=np.asarray(o[k],float)+np.asarray(v,float) if k in o and not k.endswith('.s') else v
    return o
def idle(f):
    n=96;w=W2*f/n;s=np.sin;tick=np.floor(f/12)*30+30*ss(8,12,np.array([f%12.]))[0]
    return merge(drift(f,n),birds(f,n),{'chest':(1.5*s(2*w),0,3*s(w)),'head':(0,5*s(w),7*s(w-.7)),'mL':(0,8*s(2*w),0),'mR':(0,-8*s(2*w),0),'hand*.w':(.03*s(w),0,.05*s(2*w-.8)),'hand*':(3*s(2*w-1),0,0)})
clip('idle',96,fn=idle,loop=True,note='hovers, pendulum swinging, birds flitting in the cage')
def walk(f):
    n=36;w=W2*f/n;s=np.sin;return merge(drift(f,n,.6),birds(f,n),{'root':(0,0,0),'float':(9,3*s(w),0),'chest':(3,-3*s(w),4*s(w)),'head':(-8,2*s(w),-3*s(w)),'hand*.w':(.10,.35,.05+.04*s(2*w)),'handL':(34,0,8+3*s(w)),'handR':(34,0,-8+3*s(w)),'_wind':(0,.5,.05),'mL':(0,6*s(2*w),0),'mR':(0,-6*s(2*w),0)})
clip('walk',36,fn=walk,loop=True,note='a glide: leans in, swords trailing')
aR=lambda *r:aims(RR,*r);aL=lambda *r:aims(RD,*r)
clip('attack',38,{'float.t':[(0,Z),(11,(0,.18,.10)),(17,(0,-.40,-.05)),(26,(0,-.3,0)),(38,Z)],'float':[(0,Z),(11,(-5,0,-30)),(17,(10,0,42)),(26,(6,0,38)),(38,Z)],'chest':[(0,Z),(11,(-4,0,-18)),(17,(6,0,20)),(26,(4,0,18)),(38,Z)],'head':[(0,Z),(11,(0,0,40)),(17,(0,0,-46)),(26,(0,0,-40)),(38,Z)],
 'handR.w':[(0,Z),(11,(-.25,.35,.85)),(14,(-.1,-.55,.65)),(17,(.75,-.80,.10)),(26,(.85,-.6,.0)),(38,Z)],'handR':aR((0,None),(11,(-.75,.55,.6)),(14,(-.9,-.6,.15)),(17,(.35,-1,-.25)),(26,(.8,-.7,-.3)),(38,None)),'handL.w':[(0,Z),(11,(.1,-.2,.2)),(17,(.15,.5,.3)),(38,Z)],'mL':[(0,Z),(11,(0,-40,0)),(26,(0,-40,0)),(38,Z)],'mR':[(0,Z),(11,(0,40,0)),(26,(0,40,0)),(38,Z)]},fn=lambda f:merge(birds(f,38),{'key':(0,-720*f/38,0),'gear':(0,0,360*f/38)}),hit=16,note='a long sweep with the minute hand')
M1=42
clip('minute_hands',74,{'float.t':[(0,Z),(12,(0,0,-.15)),(32,(0,0,.55)),(M1-3,(0,0,.62)),(M1,(0,0,-.20)),(56,(0,0,-.12)),(74,Z)],'chest':[(0,Z),(12,(8,0,0)),(32,(-10,0,0)),(M1,(12,0,0)),(56,(8,0,0)),(74,Z)],'head':[(0,Z),(32,(-6,0,0)),(M1,(8,0,0)),(56,(4,0,0)),(74,Z)],
 'hand*.w':[(0,Z),(12,(-.35,-.15,.25)),(26,(-.55,-.10,1.65)),(M1-4,(-.75,-.10,2.05)),(M1-2,(-.1,-.2,1.5)),(M1,(.72,-.02,.42)),(56,(.70,0,.38)),(74,Z)],
 'handL':aL((0,None),(12,(.1,-1,.2)),(26,(-.10,-.25,1)),(M1-4,(-.35,.0,1)),(M1-2,(.8,-.1,.7)),(M1,(1,.0,-.50)),(56,(1,.0,-.48)),(74,None)),'handR':aR((0,None),(12,(-.1,-1,.2)),(26,(.10,-.25,1)),(M1-4,(.35,0,1)),(M1-2,(-.8,-.1,.7)),(M1,(-1,0,-.40)),(56,(-1,0,-.38)),(74,None)),
 'mL':[(0,Z),(20,(0,-62,0)),(M1-3,(0,-118,0)),(M1,(0,-28,0)),(56,(0,-28,0)),(74,Z)],'mR':[(0,Z),(20,(0,62,0)),(M1-3,(0,118,0)),(M1,(0,28,0)),(56,(0,28,0)),(74,Z)],'sun.s':[(0,(1,)*3),(M1-3,(1.35,)*3),(M1,(1,)*3),(74,(1,)*3)]},fn=lambda f:merge(birds(f,74,1,0,2),{'gear':(0,0,360*4*f/74),'key':(0,-360*5*f/74,0)}),hit=M1,note='swords meet at twelve, then drop to a quarter to three: the four-way cross')
C=50
def cho(f):
    o=ss(24,44,np.array([f]))[0]*ss(80,64,np.array([f]))[0];return merge(birds(f,84,1,o,2),{'gear':(0,0,360*3*f/84),'key':(0,-360*3*f/84,0)})
clip('caged_chorus',84,{'float.t':[(0,Z),(14,(0,0,-.12)),(30,(0,0,.38)),(C-3,(0,0,.48)),(C+2,(0,0,.18)),(66,(0,0,.15)),(84,Z)],'chest':[(0,Z),(14,(12,0,0)),(30,(-12,0,0)),(C,(-16,0,0)),(66,(-10,0,0)),(84,Z)],'head':[(0,Z),(14,(10,0,0)),(30,(-10,0,0)),(C,(-14,0,0)),(66,(-8,0,0)),(84,Z)],'door':[(0,Z),(18,Z),(25,(0,0,-118)),(68,(0,0,-118)),(76,Z),(84,Z)],
 'hand*.w':[(0,Z),(14,(-.42,-.12,.35)),(30,(.45,.15,.75)),(C,(.55,.25,1.05)),(66,(.5,.2,.8)),(84,Z)],'handL':aL((0,None),(14,(-.8,-.5,.35)),(30,(1,.1,.45)),(C,(1,.2,.75)),(66,(1,.2,.4)),(84,None)),'handR':aR((0,None),(14,(.8,-.5,.35)),(30,(-1,.1,.45)),(C,(-1,.2,.75)),(66,(-1,.2,.4)),(84,None)),
 'sun.s':[(0,(1,)*3),(14,(.7,)*3),(C-4,(1.75,)*3),(C+3,(2.05,)*3),(66,(1.3,)*3),(84,(1,)*3)],'mL':[(0,Z),(25,(0,-60,0)),(66,(0,-60,0)),(84,Z)],'mR':[(0,Z),(25,(0,60,0)),(66,(0,60,0)),(84,Z)]},fn=cho,hit=C,note='the cage door swings open, the birds stream out and circle, the dawn inside flares')
H=35
clip('broken_hour',70,{'float.t':[(0,Z),(10,(0,0,-.18)),(24,(0,0,.45)),(H-2,(0,0,.45)),(H,(0,0,-.22)),(50,(0,0,-.15)),(70,Z)],'root':[(0,Z),(10,(0,0,-40)),(24,(0,0,90)),(H,(0,0,360+45)),(50,(0,0,360+45)),(66,(0,0,360)),(70,(0,0,360))],'chest':[(0,Z),(10,(4,0,-24)),(H,(6,0,10)),(50,(4,0,0)),(70,Z)],'head':[(0,Z),(10,(0,0,30)),(24,(0,0,-20)),(H,(4,0,0)),(70,Z)],
 'hand*.w':[(0,Z),(10,(-.45,-.25,.4)),(24,(.35,.0,1.1)),(H-3,(.55,-.1,1.0)),(H,(.72,0,.40)),(50,(.70,0,.38)),(70,Z)],'handL':aL((0,None),(10,(-.9,-.6,.3)),(24,(1,-.1,.8)),(H-3,(1,.1,.55)),(H,(1,0,-.50)),(50,(1,0,-.48)),(70,None)),'handR':aR((0,None),(10,(.9,-.6,.3)),(24,(-1,-.1,.8)),(H-3,(-1,.1,.55)),(H,(-1,0,-.40)),(50,(-1,0,-.38)),(70,None)),
 'mL':[(0,Z),(24,(0,-200,0)),(H,(0,-360,0)),(70,(0,-360,0))],'mR':[(0,Z),(24,(0,260,0)),(H,(0,360,0)),(70,(0,360,0))]},fn=lambda f:merge(birds(f,70,1.3,0,3),{'gear':(0,0,360*4*f/70),'key':(0,-360*6*f/70,0)}),hit=H,note='a full spin that stops half an hour late: the slanted cross')
clip('roar',84,{'float.t':[(0,(0,0,0)),(16,(0,0,-.28)),(34,(0,0,.40)),(64,(0,0,.36)),(84,Z)],'chest':[(0,Z),(16,(20,0,0)),(34,(-12,0,0)),(64,(-10,0,0)),(84,Z)],'head':[(0,Z),(16,(24,0,0)),(34,(-10,0,0)),(64,(-8,0,0)),(84,Z)],'hat.t':[(0,Z),(34,(0,0,.16)),(38,(0,0,0)),(46,(0,0,.14)),(50,Z),(58,(0,0,.12)),(62,Z),(84,Z)],
 'hand*.w':[(0,Z),(16,(-.48,-.15,.30)),(34,(.35,-.15,1.15)),(64,(.35,-.15,1.1)),(84,Z)],'handL':aL((0,None),(16,(-.75,-.7,-.2)),(34,(.45,-.35,1)),(64,(.45,-.35,1)),(84,None)),'handR':aR((0,None),(16,(.75,-.7,-.2)),(34,(-.45,-.35,1)),(64,(-.45,-.35,1)),(84,None)),
 'sun.s':[(0,(1,)*3),(16,(.6,)*3),(36,(1.6,)*3),(64,(1.4,)*3),(84,(1,)*3)],'mL':[(0,Z),(16,(0,25,0)),(34,(0,-75,0)),(64,(0,-75,0)),(84,Z)],'mR':[(0,Z),(16,(0,-25,0)),(34,(0,75,0)),(64,(0,75,0)),(84,Z)]},fn=lambda f:merge(birds(f,84,1.4,0,4),{'key':(0,-360*6*f/84,0),'gear':(0,0,360*3*f/84),'head':(0,6*np.sin(f*1.6)*(32<f<64),0)}),note='entrance: bows, then throws both hands to midnight and chimes')
def stun(f):
    w=W2*f/64;s=np.sin;j=6*s(5*w)*(np.cos(w)>.3);return merge(birds(f,64,.3),{'float.t':(.08*s(w),0,-.30+.05*np.cos(2*w)),'float':(8*np.cos(w),9*s(w),0),'chest':(18,8*s(w-.5),6*s(w)),'head':(20,16*s(w-.9)+j,6*np.cos(w)),'hat':(6*np.cos(w-1.4),10*s(w-1.4),0),'hand*.w':(.05,-.1,-.32),'handL':aim(RD,(.75,-.55,-.35)),'handR':aim(RR,(-.75,-.55,-.35)),'mL':(0,50+30*s(w),0),'mR':(0,-50+30*s(w),0),'sun.s':(.62+.10*s(3*w),)*3,'key':(0,18*s(w),0),'gear':(0,0,12*s(w)),'door':(0,0,-30+16*s(w))})
clip('stunned',64,fn=stun,loop=True,note='run down: the key ticks back and forth, the light fades')
