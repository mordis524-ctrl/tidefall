# THE FORGE TYRANT. Big idea: the furnace is the king. Its door is his mouth, its chimneys are his crown.
from bk import *
IR=('#0e0818','#281a34','#4e3a56','#866a78','#ccae9e');GO=('#43152f','#93452a','#d98a26','#f8c245','#ffeba0');RED=('#26062e','#64102e','#ac2032','#e64e3a','#ffa070');CO=('#3a1030','#80352a','#c06a3a','#eaa262','#ffdcae');FUR=('#1a1028','#3c2c46','#6e5a6e','#a8949a','#e0cfc0')
glow('hot','#ff4a0a',1.7,1.,.25);glow('core','#ffa41e',2.1,1.,.3);glow('pilot','#4ac8ff',2.0,1.,.3)
B=bone;B('root',None,(0,0,0));B('hips','root',(0,.0,1.0));B('body','hips',(0,.0,1.45));B('jaw','body',(0,-.95,1.42));B('crown','body',(0,0,3.05))
WD=np.array([-.30,-.28,.91]);WD/=np.linalg.norm(WD);WF=np.array([-.2,-1.,-.25]);WR=np.array((-1.72,-.78,1.42));B('weapon','body',WR);held('weapon',WD,WF)
SH=(1.30,.02,2.62);EL=(1.94,.16,1.98);WL=(1.72,-.78,1.42);bones2('arm','body',SH);bones2('fore','arm',EL,True);bones2('hand','fore',WL,True)
HP=(.55,.02,1.05);KN=(.76,-.20,.66);AN=(.72,.06,.26);bones2('leg','hips',HP);bones2('shin','leg',KN,True);bones2('foot','shin',AN,True)
for k,s in(('L',1),('R',-1)): ik('arm'+k,'fore'+k,'hand'+k,(s*.85,.7,.0));ik('leg'+k,'shin'+k,'foot'+k,(s*.4,-1,.1))
HL=3.15;HOLD['handR']=('weapon',tuple(WR));LG=np.array([-.55,-.80,.22]);LG/=np.linalg.norm(LG);TWO={'handL':('weapon',tuple(WR+WD*-.46),tuple(LG))}
# ---- the furnace
PR=[(.82,.62),(.95,.92),(1.25,1.12),(1.62,1.24),(2.0,1.26),(2.40,1.16),(2.75,.98),(3.0,.80),(3.12,.72)];Rz=PchipInterpolator([a for a,_ in PR],[b for _,b in PR]);RZ=lambda z:Rz(np.clip(z,.82,3.12)).astype(F)
MZ=1.78;MW=.80   # mouth centre and half width (angle)
def ang(p): return np.arctan2(p[:,0],-p[:,1])
def mouthd(p):   # below 0 inside the mouth outline, on the skin
    a=ang(p);u=a*1.22;v=p[:,2]-MZ+.16*(u/.95)**2*0-.10*np.abs(u)**1.5;return np.maximum(np.abs(u)-MW*1.2,np.abs(v)-(.36-.10*(np.abs(u)/.95)**2))
def f_furn(p):
    rh=np.hypot(p[:,0],p[:,1]);R=RZ(p[:,2]);d=np.maximum((rh-R)*.9,np.maximum(p[:,2]-3.12,.82-p[:,2]));m=mouthd(p);d=np.maximum(d,-np.maximum(np.maximum(m,-(rh-R+.42)),-(-p[:,1])));lip=np.maximum(np.abs(m)-.075,np.abs(rh-R)-.085);d=np.where(p[:,1]<0,smin(d,lip,.03),d)
    x=np.abs(p[:,0]);e=np.stack([x,p[:,1],p[:,2]],1);d=smax(d,-ell(e,(.40,-1.06,2.545),(.26,.22,.115)),.03)
    for z in(1.12,2.86): d=np.minimum(d,np.maximum(np.abs(p[:,2]-z)-.07,np.abs(rh-R)-.055))
    return d
def o_furn(c,q,N,L,ao,cv):
    a=ang(q);z=q[:,2];rh=np.hypot(q[:,0],q[:,1]);R=RZ(z);m=mouthd(q);fr=q[:,1]<0;c=mix(c,ramp(L+.18,*GO),(np.abs(z-1.12)<.075)+(np.abs(z-2.86)<.075)>0);lp=(np.abs(m)<.085)*fr*(rh>R-.05);c=mix(c,ramp(L+.16,*GO),lp*1.)
    n=np.where(np.abs(z-1.99)<.95,16,14);u=((a/(2*PI)*16)%1-.5)*2*PI/16*R
    for zr in(1.12,2.86): d=np.hypot(u,z-zr);c=mix(c,'#fff0b8',ss(.042,.030,d)*(rh>R));
    sm=np.minimum(np.abs(((a/(2*PI)*8+.5)%1)-.5)*2*PI/8*R,9);sq=ss(.022,.010,sm)*(np.abs(m)>.1)*(z<2.8)*(z>1.2)*((~fr)|(np.abs(a)>1.0));c=mix(c,'#120818',sq*.8);d=np.hypot(sm-.075,((z*4.2)%1-.5)/4.2);c=mix(c,ramp(L+.25,*CO),ss(.032,.022,d)*(z>1.25)*(z<2.75)*((np.abs(a)>1.05)))
    c=add(c,'#ff5a1a',ss(.34,.06,m)*(rh>R-.1)*fr*np.where(lp>0,.05,.42));ins=ss(R-.10,R-.20,rh);c=mix(c,'#ff7a1e',ins*fr*.9);ey=ln((np.stack([np.abs(q[:,0]),q[:,1],q[:,2]],1)-A(.40,-1.0,2.545))*A(1,.5,2.1));c=mix(c,'#0c0618',ss(.36,.26,ey)*fr*.9)
    cr=np.abs(noise(q,.34,9)-.5);return mix(c,'#ff6a1e',ss(.018,.006,cr)*ss(1.7,1.2,z)*(np.abs(m)>.12)*.75)
part('furnace',f_furn,((-1.45,-1.45,.72),(1.45,1.45,3.25)),.036,2300,f_furn,painter(IR,.03,2,.12,.5,aomin=.55,over=o_furn),bone='body',w=1.2)
part('fire',mesh=patch(lambda u,v:(lambda a,z:(pol(a,float(RZ(z))-.33-.08*np.sin(u*17)*np.sin(v*9),z),pol(a,1,0)))((2*u-1)*.92,MZ-.42+.86*v),10,5,.02),mat='hot',bone='body',ao=False)
part('coals',mesh=join([tube([pol(a,.80,1.42),pol(a+.05,.86,1.42+h*.5),pol(a-.04,.84,1.42+h)],[.13,.11,.01],5) for a,h in((-.62,.36),(-.38,.50),(-.12,.40),(.14,.56),(.40,.42),(.64,.34))]),mat='core',bone='body',ao=False)
def tooth(a,z,L,up,off=.02,w=.10):   # an iron fang on the grate
    r=float(RZ(z))+off;return tube([pol(a,r,z-up*.10),pol(a,r+.03,z+up*L*.45),pol(a,r-.02,z+up*L)],[w,w*.92,.02],4)
part('fangs',mesh=join([tooth(a,2.12-.02*abs(k),L,-1) for k,(a,L) in enumerate(((-.70,.26),(-.42,.36),(-.14,.40),(.14,.40),(.42,.36),(.70,.26)))]),paint=METAL(GO,.02,4),bone='body',w=.7,sharp=40,ao=False)
part('jawfangs',mesh=join([tooth(a,1.40+.03*abs(a),L,1,.05) for a,L in((-.60,.34),(-.29,.42),(0,.44),(.29,.42),(.60,.34))]),paint=METAL(GO,.02,5),bone='jaw',w=.7,sharp=40,ao=False)
part('jaw',mesh=patch(lambda u,v:(lambda a,z:(pol(a,float(RZ(z))+.10+.04*np.sin(v*PI),z),pol(a,1,-.1)))((2*u-1)*.80,1.16+.34*v+.10*abs(2*u-1)**1.5),12,3,.10),paint=painter(IR,.06,6,.08,.4,over=lambda c,q,N,L,ao,cv:mix(mix(c,ramp(L+.2,*GO),(q[:,2]>1.42+.10*(np.abs(ang(q))/.8)**1.5)*1.),'#fff0b8',ss(.045,.032,np.hypot(((ang(q)/.27+.5)%1-.5)*.27*1.25,q[:,2]-1.28-.10*(np.abs(ang(q))/.8)**1.5)))),bone='jaw',w=1.,ao=False)
part('eye',lambda p:smax(ell(p,(.40,-1.02,2.54),(.19,.09,.085)),(p[:,2]-2.545-.30*(p[:,0]-.36)),.02),((.18,-1.2,2.4),(.62,-.9,2.68)),.016,110,None,None,[(I,'body'),(MIR,'body')],mat='pilot',ao=False)
bones2('brow','body',(.40,-1.08,2.70));AXIS['browL']=AXIS['browR']=np.eye(4)
part('brow',mesh=tube([(.07,-1.20,2.555),(.24,-1.22,2.64),(.46,-1.14,2.76),(.70,-.96,2.86),(.80,-.84,2.98)],[.07,.115,.12,.09,.015],6),paint=METAL(GO,.06,7),inst=both(I,'brow'),w=.8,sharp=50,ao=False)
part('nose',mesh=join([moved(slab([(-.10,-.12),(.10,-.12),(.13,.0),(0,.20),(-.13,.0)],.12,.03),tr(0,-1.16,2.36)@rot('x',72))]),paint=METAL(GO,.08,8),bone='body',w=.7,ao=False)
# ---- crown of chimneys
part('band',mesh=lathe([(.62,3.04),(.80,3.02),(.88,3.10),(.86,3.26),(.92,3.34),(.86,3.42),(.70,3.40),(.60,3.20)],22),paint=METAL(GO,.02,9,lambda c,q,N,L,ao,cv:mix(c,'#ff5a2a',ss(.085,.070,np.abs(((ang(q)/(2*PI)*11)%1-.5)*2*PI/11*.87)+np.abs(q[:,2]-3.18))*1.)),bone='crown',w=.9,ao=False)
ST=[(a,.66,h) for a,h in zip(np.arange(7)/7*2*PI,(.52,.74,.92,.80,.80,.92,.74))]
def stack(h,r=.17): return lathe([(r*1.02,0),(r*.86,.10),(r*.84,h*.62),(r*.80,h*.74),(r*1.38,h*.88),(r*1.42,h),(r*.95,h),(r*.80,h*.82),(.001,h*.80)],9)
part('stacks',mesh=join([moved(stack(h),tr(*pol(a,r,3.30))@rot('z',np.degrees(a))@rot('x',9)) for a,r,h in ST]+[moved(stack(1.25,.27),tr(0,0,3.24))]),paint=METAL(CO,.0,10,lambda c,q,N,L,ao,cv:add(mix(mix(c,'#2f9a86',ss(.60,.70,fbm(q,.16,5))*.75),'#1c0e22',ss(.0,.0,q[:,2])*0),'#ff6a1e',ss(.6,-.2,N[:,2])*0)),bone='crown',w=.8,ao=False)
ball0=lambda r:lathe([(r*np.sin(t),-r*np.cos(t)) for t in np.linspace(.001,PI-.001,6)],8)
def flame(o,h,r,b=0,c=0): o=np.array(o,float);return tube([o,o+np.array([b*.35,c*.3,h*.28]),o+np.array([-b*.45,-c*.4,h*.60]),o+np.array([b,c,h])],[r*.72,r,r*.62,.008],6)
FL=[]
for i,(a,r,h) in enumerate(ST+[(0,0,1.25)]):
    o=pol(a,r+(h*.16 if r else 0),3.30+h*.92);n=f'flame{i}';B(n,'crown',o);FL.append(n);k=.62 if r else 1.05;part(n,mesh=flame(o,.52*k+.12,.15*k+.035,.07*(-1)**i,.05),bone=n,mat='hot',ao=False)
for i,(a,r,h) in enumerate(ST+[(0,0,1.25)]): k=.62 if r else 1.05;part(f'flcore{i}',mesh=moved(ball0(.17*k+.03),tr(*(pol(a,r+(h*.16 if r else 0),3.30+h*.92)+np.array([0,0,.03])))@sc3(1,1,1.25)),bone=f'flame{i}',mat='core',ao=False)
# ---- shoulders: two anvils
AV=tr(1.42,.02,2.92)@rot('y',20)@rot('z',0)
def f_anvil(p):   # horn along +x
    d=box(p,(-.05,0,.16),(.42,.34,.13),.04);d=smin(d,cone(p,(.32,0,.16),(.90,0,.24),.20,.02),.06);w=.24+.55*np.abs(p[:,2]+.10)**1.5;d=smin(d,np.maximum(np.maximum(np.abs(p[:,0]+.05)-w,np.abs(p[:,1])-w*.85),np.abs(p[:,2]+.10)-.22),.04);return np.minimum(d,box(p,(-.05,0,-.34),(.44,.38,.08),.04))
part('anvil',f_anvil,((-.6,-.5,-.5),(1.0,.5,.4)),.026,360,None,painter(IR,.08,11,.08,.3,aomin=.6,over=lambda c,q,N,L,ao,cv:mix(mix(c,'#ffe2c8',ss(.18,.4,cv)*.5),ramp(L+.2,*GO),(q[:,2]<-.26)*1.)),both(AV,'arm'),.95)
# ---- arms: iron, hot at the joints
fr1=frame(SH,EL);fr2=frame(EL,WL);La=np.linalg.norm(np.subtract(EL,SH));Lf=np.linalg.norm(np.subtract(WL,EL))
ball=lambda r:lathe([(r*np.sin(t),-r*np.cos(t)) for t in np.linspace(.001,PI-.001,8)],12)
part('uparm',mesh=moved(lathe([(.001,.0),(.30,.02),(.35,.22),(.32,La*.62),(.36,La*.72),(.36,La*.84),(.22,La*.90),(.001,La*.9)],12),fr1@rot('y',90)),paint=painter(IR,.05,12,.08,.3,over=lambda c,q,N,L,ao,cv:c),inst=both(I,'arm'),w=.9,sharp=50,ao=False)
part('elbow',mesh=moved(ball(.27),tr(*EL)),inst=both(I,'fore'),mat='hot',ao=False)
part('foarm',mesh=moved(lathe([(.001,.14),(.26,.14),(.40,.20),(.42,.34),(.36,.44),(.34,Lf*.62),(.44,Lf*.78),(.46,Lf*.90),(.30,Lf*.93),(.001,Lf*.93)],12),fr2@rot('y',90)),paint=painter(IR,.05,13,.08,.3,over=lambda c,q,N,L,ao,cv:(lambda t:mix(c,ramp(L+.18,*GO),((np.abs(t-.27)<.075)+(np.abs(t-Lf*.86)<.075)>0)*1.))((q-A(*EL))@A(*fr2[:3,0]))),inst=both(I,'fore'),w=.95,sharp=50,ao=False)
part('spikes',mesh=moved(join([moved(lathe([(.09,0),(.06,.14),(.001,.30)],6),tr(Lf*.50,0,0)@rot('x',a)@tr(0,0,.32)) for a in(-40,0,40)]),fr2),paint=METAL(GO,.1,14),inst=both(I,'fore'),w=.5,ao=False)
def f_fist(p):
    d=box(p,(-.06,.0,0),(.25,.28,.33),.10)
    for z in(-.24,-.08,.08,.24): d=smin(d,horn(p,[(-.05,-.24,z),(.32,-.30,z),(.38,.02,z*1.02),(.16,.20,z)],.115,.095,6,.03),.02)
    return smin(d,horn(p,[(-.12,.22,.18),(.16,.32,.16),(.30,.16,.10)],.12,.09,5,.03),.03)
def fist(axis,o,tilt): M=np.eye(4);z=np.array(axis,float);z/=np.linalg.norm(z);x=np.array(tilt,float);x-=z*(x@z);x/=np.linalg.norm(x);M[:3,0]=x;M[:3,1]=np.cross(z,x);M[:3,2]=z;M[:3,3]=o;return M
part('fist',f_fist,((-.45,-.55,-.5),(.6,.5,.5)),.034,420,None,painter(IR,.10,16,.08,.2,aomin=.6,over=lambda c,q,N,L,ao,cv:add(c,'#ff5a1a',ss(-.10,-.45,cv)*.55)),[(fist(WD,WR,(-.2,-1,-.2)),'handR'),(fist(LG,WL,(.2,-.5,-1))@np.diag([1,-1,1,1.]),'handL')],1.)
# ---- stove legs with lion paws
part('hipsm',mesh=lathe([(.001,1.02),(.62,1.0),(.70,.90),(.62,.78),(.34,.70),(.001,.68)],16),paint=painter(IR,-.05,17,.06),bone='hips',w=.5,ao=False)
part('leg',lambda p:smin(cone(p,HP,KN,.30,.29),cone(p,KN,AN,.27,.20),.10),((.1,-.6,-.05),(1.2,.5,1.45)),.04,150,None,painter(IR,.0,18,.08,.3,aomin=.55),[(I,None),(MIR,'mirror')],.7,skin=[('legL',HP,KN,.3),('shinL',KN,AN,.3)])
part('knee',mesh=moved(lathe([(.001,.16),(.15,.13),(.25,.0),(.20,-.06),(.001,-.02)],8),tr(.78,-.42,.70)@rot('x',80)),paint=METAL(GO,.06,19),inst=both(I,'shin'),w=.6,ao=False)
def f_paw(p):
    d=smin(ell(p,(.74,-.12,.17),(.31,.44,.18)),sphere(p,AN,.24),.12)
    for x in(-.20,0,.20): d=smin(d,sphere(p,(.75+x*1.1,-.52+.5*abs(x),.15),.145),.03)
    return smax(d,-p[:,2]+.005,.03)
part('paw',f_paw,((.3,-.8,-.05),(1.2,.4,.6)),.034,230,None,METAL(GO,-.04,20),both(I,'foot'),.8)
part('nails',mesh=join([tube([(.75+x*1.1,-.62+.5*abs(x),.18),(.75+x*1.2,-.77+.5*abs(x),.16),(.75+x*1.2,-.84+.5*abs(x),.04)],[.075,.06,.01],5) for x in(-.20,0,.20)]),paint=painter(IR,.05,21,.03),inst=both(I,'foot'),w=.4,ao=False)
# ---- royal collar and a burning cape
part('collar',mesh=join([tube([pol(a,float(RZ(z))+.10,z) for a,z in zip(np.linspace(.95,2*PI-.95,24),2.80+.12*np.cos(np.linspace(.95,2*PI-.95,24)))],.23,8)]),paint=painter(FUR,.04,22,.08,.12,over=lambda c,q,N,L,ao,cv:mix(c,'#ff6a1e',spots(q,.22,.025,.045,3,1.)*.95)),bone='body',w=.8,ao=False)
for i in range(4):
    a0=PI+(i-1.5)*.46;hw=.27;n=f'cape{i}';m=n+'b';B(n,'body',pol(a0,1.28,2.72));B(m,n,pol(a0,1.52,1.60));spring(n,pol(a0,1.52,1.60),1.4,.22,34);spring(m,pol(a0,1.66,.45),1.7,.18,42)
    def fn(u,v,a0=a0,hw=hw): a=a0+(2*u-1)*hw*(1+.12*v);z=2.76-2.42*v;return pol(a,1.30+.36*v+.05*np.sin(u*PI)-.03*np.cos(u*2*PI)*v,z-.14*v**4*abs(np.sin(u*7+i*2))),pol(a,1,.15)
    def pc(q,N,Nw,ao,cv,a0=a0,i=i):
        L,_=light(Nw,np.ones(len(q),F),0*q[:,0],q,30+i,.22);out=(N[:,0]*q[:,0]+N[:,1]*q[:,1])>0;v=(2.76-q[:,2])/2.42;u=((np.arctan2(q[:,0],-q[:,1])-a0+PI)%(2*PI)-PI);c=ramp(L+.04-.16*v+.10*np.cos(u*22)+(fbm(q,.3,i)-.5)*.16,*RED);c=mix(c,ramp(L-.12,*RED),(~out)*1.)
        e=v+.16*(fbm(q,.18,7)-.5);c=mix(c,'#1a0a18',ss(.80,.92,e));c=mix(c,'#ff8a2a',ss(.035,.0,np.abs(e-.84)));c=mix(c,'#ff6a1e',spots(q,.12,.008,.018,i)*ss(.7,.95,v));w_=np.abs(np.abs(u)-.0);cr=(np.abs(u)<.11)*(np.abs(v-.42)<.035)+(np.abs(np.abs(u)-.09)<.028)*(v>.30)*(v<.42)+(np.abs(u)<.024)*(v>.28)*(v<.42);return mix(c,ramp(L+.2,*GO),(cr>0)*out*1.)
    part(n,mesh=patch(fn,4,8,.05),paint=pc,w=.8,ao=False,skin=[(n,pol(a0,1.30,2.7),pol(a0,1.48,1.85),.3),(m,pol(a0,1.54,1.45),pol(a0,1.66,.4),.3)])
CFG['face']=.55;CFG['weapons']=[dict(file='forge_tyrant_hammer.glb',bone='weapon',length=HL,grip=-.5+.235,dir=tuple(WD),face=tuple(WF))]
# ================================================================ CLIPS
W2=2*PI;Z=(0,0,0);W0=tuple(WD);FC=tuple(WF)
def wp(*r): return {'weapon.w':[(a[0],a[1]) for a in r],'weapon.d':[(a[0],a[2] if a[2] is not None else W0) for a in r],'weapon.f':[(a[0],a[3] if len(a)>3 and a[3] is not None else FC) for a in r]}
def fire(f,k=1.): return {n+'.s':(max(.05,k*(1+.20*np.sin(W2*f/10+i*1.9)+.10*np.sin(W2*f/5+i*2.7))),)*3 for i,n in enumerate(FL)}
def mrg(*ds):
    o={}
    for d in ds:
        for k,v in d.items(): o[k]=np.asarray(o[k],float)+np.asarray(v,float) if k in o else v
    return o
def idle(f):
    n=80;w=W2*f/n;s=np.sin;b=s(2*w);return mrg(fire(f),{'hips.t':(.03*s(w),0,.02*b-.01),'body':(1.5*b,0,3*s(w)),'body.s':(1+.018*b,)*3,'jaw':(7+6*b,0,0),'jaw.t':(0,0,-.03-.03*b),'crown':(0,1.5*s(w-.6),0),'browL':(0,-3*b,0),'browR':(0,3*b,0),'handL.w':(.03*s(w),0,.05*s(2*w-.8)),'weapon.w':(.03*s(w),0,.05*s(2*w-.8)),'weapon.d':tuple(np.array(W0)+np.array([.03*s(w),.03*s(2*w-1),0])),'weapon.f':FC})
clip('idle',80,fn=idle,loop=True,note='breathes like bellows, fire flickering in the crown')
def walk(f):
    n=30;w=W2*f/n;s=np.sin;o=mrg(fire(f),{'hips.t':(.12*s(w),0,.07*np.cos(2*w)-.03),'hips':(0,8*s(w),5*np.cos(w)),'body':(4,-2*s(w),-9*np.cos(w)),'jaw':(8+6*s(2*w),0,0),'jaw.t':(0,0,-.05-.03*s(2*w)),'crown':(3*s(2*w-.7),3*s(w-.6),0),'handL.w':(.02,-.36*np.cos(w),.06+.08*s(w)),'weapon.w':(-.03,.26*np.cos(w),.06+.06*s(2*w)),'weapon.d':tuple(np.array(W0)+np.array([.05*s(w),.08*np.cos(w),0])),'weapon.f':FC})
    for k,p in(('L',0),('R',.5)):
        a=(f/n+p)%1;st=.58
        if a<st: o['foot'+k+'.w']=(0,-.26+.52*a/st,0);o['foot'+k]=Z
        else: u=(a-st)/(1-st);e=u*u*(3-2*u);o['foot'+k+'.w']=(0,.26-.52*e,.25*s(PI*u));o['foot'+k]=(20*s(PI*u)*(1-1.6*u),0,0)
    return o
clip('walk',30,fn=walk,loop=True,note='rolls from foot to foot like a stove that learned to walk')
JW=lambda *r:{'jaw':[(a,(v*.5,0,0)) for a,v in r],'jaw.t':[(a,(0,-v*.0012,-v*.0032)) for a,v in r]}
ff=lambda k:(lambda f:fire(f,k(f) if callable(k) else k))
clip('attack',42,{**wp((0,Z,None),(12,(-.10,.60,.95),(-.35,.75,.55),(-1,-.3,.3)),(16,(.10,-.30,.80),(-.80,-.35,.30),(0,-1,0)),(19,(.80,-.80,.25),(-.20,-1,.05),(1,-.3,0)),(23,(1.40,-.55,.20),(.80,-.70,.05),(.6,.8,0)),(30,(1.20,-.5,.25),(.65,-.70,.25),(.6,.8,0)),(42,Z,None)),**JW((0,6),(12,10),(18,30),(30,14),(42,6)),
 'hips':[(0,Z),(12,(-2,0,-14)),(19,(5,0,14)),(24,(4,0,20)),(42,Z)],'body':[(0,Z),(12,(-6,0,-26)),(19,(10,0,20)),(24,(8,0,32)),(42,Z)],'hips.t':[(0,Z),(12,(-.05,.12,-.05)),(19,(.05,-.18,-.10)),(42,Z)],'handL.w':[(0,Z),(12,(.05,-.35,.30)),(19,(.15,.35,.20)),(42,Z)],'footR.w':[(0,Z),(12,Z),(15,(0,-.15,.16)),(19,(0,-.32,0)),(33,(0,-.32,0)),(38,(0,-.15,.1)),(42,Z)]},fn=ff(1.),hit=18,note='hammer swat, the melee swing')
def spit(f): k=sum(np.exp(-((f-t)/1.7)**2) for t in(10,17,24));return mrg(fire(f,1+.5*k),{'body':(-9*k,0,0),'jaw':(20*k,0,0),'jaw.t':(0,-.04*k,-.11*k),'hips.t':(0,.08*k,0),'body.s':(1+.05*k,)*3})
clip('magma_lob',42,{**wp((0,Z,None),(6,(.0,.1,-.05),None),(24,(-.05,.1,.10),None),(42,Z,None)),'body':[(0,Z),(6,(14,0,0)),(9,(-14,0,-14)),(17,(-14,0,0)),(25,(-14,0,14)),(42,Z)],'hips.t':[(0,Z),(6,(0,-.05,-.18)),(10,(0,.04,.04)),(26,(0,.04,.04)),(42,Z)],'jaw':[(0,(6,0,0)),(6,(0,0,0)),(28,(8,0,0)),(42,(6,0,0))],'handL.w':[(0,Z),(6,(-.1,-.05,-.1)),(10,(.2,.2,.3)),(26,(.2,.2,.25)),(42,Z)]},fn=spit,hit=10,note='three coughs, three magma blobs out of the furnace: 0.33, 0.57 and 0.8 s')
W_=32
clip('flame_sweep',66,{**wp((0,Z,None),(20,(-.05,.30,.0),(-.5,.35,.85),None),(W_,(-.15,.30,.05),(-.55,.35,.8),None),(50,(-.05,.25,.05),(-.5,.35,.8),None),(66,Z,None)),'body':[(0,Z),(20,(-20,0,-24)),(W_-3,(-24,0,-34)),(W_,(-6,0,-46)),(41,(-6,0,0)),(50,(-6,0,46)),(54,(-2,0,40)),(66,Z)],'body.s':[(0,(1,)*3),(W_-4,(1.13,)*3),(W_,(1.0,)*3),(50,(.96,)*3),(66,(1,)*3)],**JW((0,6),(12,2),(W_-4,0),(W_,46),(50,44),(56,12),(66,6)),'hips.t':[(0,Z),(24,(0,.16,.02)),(W_,(0,-.16,-.18)),(50,(0,-.16,-.18)),(66,Z)],'hips':[(0,Z),(W_,(4,0,-10)),(50,(4,0,10)),(66,Z)],
 'handL.w':[(0,Z),(24,(.25,.25,.25)),(W_,(.20,.40,.05)),(50,(.2,.4,.05)),(66,Z)],'browL':[(0,Z),(W_,(0,16,0)),(50,(0,16,0)),(66,Z)],'browR':[(0,Z),(W_,(0,-16,0)),(50,(0,-16,0)),(66,Z)],'footL.w':[(0,Z),(22,Z),(27,(.05,-.15,.18)),(W_,(.08,-.25,0)),(56,(.08,-.25,0)),(62,(0,-.1,.1)),(66,Z)]},fn=ff(lambda f:1+.9*float(ss(8,W_,np.array([f]))[0]*ss(60,50,np.array([f]))[0])),hit=W_,note='swells for 1.05 s, then breathes fire from right to left')
E_=20
clip('floor_eruption',54,{**wp((0,Z,None),(9,(1.55,-.05,1.35),(0,.35,1),(0,-1,.2)),(16,(1.72,.10,1.70),(0,.75,.7),(0,-.6,1)),(E_-1,(1.72,-.60,1.25),(0,-.8,.8),(0,-1,-.6)),(E_,(1.72,-.95,-.10),(0,-1,-.42),(0,-.3,-1)),(34,(1.72,-.92,-.08),(0,-1,-.40),(0,-.3,-1)),(44,(1.0,-.45,.30),(-.2,-.6,.7),(0,-1,-.2)),(54,Z,None)),'handL.h':[(0,(0,)),(7,(1,)),(38,(1,)),(47,(0,)),(54,(0,))],'body':[(0,Z),(15,(-20,0,0)),(E_,(30,0,0)),(34,(26,0,0)),(54,Z)],'hips':[(0,Z),(15,(-6,0,0)),(E_,(14,0,0)),(34,(12,0,0)),(54,Z)],'hips.t':[(0,Z),(15,(0,.14,.12)),(E_,(0,-.24,-.24)),(34,(0,-.2,-.2)),(54,Z)],**JW((0,6),(14,16),(E_,36),(34,18),(54,6)),
 'footL.w':[(0,Z),(13,Z),(17,(.05,-.10,.2)),(E_,(.08,-.22,0)),(44,(.08,-.22,0)),(50,(0,-.1,.1)),(54,Z)]},fn=ff(lambda f:1+.8*np.exp(-((f-24)/6)**2)),hold=TWO,hit=E_,note='brands the floor with the hammer and the tiles light up')
def cat(f): k=float(ss(26,34,np.array([f]))[0]*ss(84,74,np.array([f]))[0]);return mrg(fire(f,1+1.3*k),{'body':(0,2*np.sin(f*2.3)*k,3*np.sin(f*1.1)*k),'crown':(2*np.sin(f*2.9)*k,2*np.sin(f*2.1)*k,0)})
clip('cataclysm',96,{**wp((0,Z,None),(12,(.1,.1,-.2),(-.4,.1,.9),None),(26,(-.10,-.05,1.35),(-.35,.10,1),(0,-1,0)),(74,(-.10,-.05,1.30),(-.35,.10,1),(0,-1,0)),(96,Z,None)),'handL.w':[(0,Z),(12,(-.15,-.1,-.15)),(26,(.15,.05,1.45)),(74,(.15,.05,1.40)),(96,Z)],'handL':[(0,Z),(26,(-55,-45,0)),(74,(-55,-45,0)),(96,Z)],'body':[(0,Z),(12,(18,0,0)),(26,(-20,0,0)),(74,(-18,0,0)),(96,Z)],'hips.t':[(0,Z),(12,(0,0,-.26)),(24,(0,0,.10)),(36,(0,0,-.10)),(74,(0,0,-.06)),(96,Z)],**JW((0,6),(12,0),(26,48),(74,46),(84,10),(96,6)),
 'footL.w':[(0,Z),(20,Z),(28,(.05,-.05,.55)),(35,(.05,-.02,0)),(84,(.05,-.02,0)),(90,(0,0,.08)),(96,Z)],'footL':[(0,Z),(28,(-14,0,0)),(35,Z),(96,Z)],'browL':[(0,Z),(26,(0,18,0)),(74,(0,18,0)),(96,Z)],'browR':[(0,Z),(26,(0,-18,0)),(74,(0,-18,0)),(96,Z)]},fn=cat,hit=35,note='stamps, arms to the sky, the whole crown roars into flame')
def ovh(f): k=float(ss(6,16,np.array([f]))[0]*ss(105,94,np.array([f]))[0]);return mrg(fire(f,1-.86*k),{'body.s':(.035*k*np.sin(f*.45),)*3,'jaw':(6*k*np.sin(f*.45),0,0),'body':(2*k*np.sin(f*.45),0,2*np.sin(f*1.9)*k*(f<40)),'hips.t':(0,0,.03*k*np.sin(f*.45))})
clip('overheat',108,{**wp((0,Z,None),(6,(.0,.15,.35),(-.4,.2,.9),None),(18,(.35,-.42,-.45),(-.55,-.85,-.06),(0,-.3,-1)),(92,(.35,-.42,-.45),(-.55,-.85,-.06),(0,-.3,-1)),(108,Z,None)),'body.s':[(0,(1,)*3),(6,(1.10,)*3),(16,(.96,)*3),(94,(.96,)*3),(108,(1,)*3)],'body':[(0,Z),(6,(-18,0,0)),(16,(24,0,0)),(92,(22,0,0)),(108,Z)],'hips.t':[(0,Z),(6,(0,0,.08)),(16,(0,-.05,-.34)),(92,(0,-.05,-.32)),(108,Z)],**JW((0,6),(6,48),(16,38),(92,34),(108,6)),'handL.w':[(0,Z),(6,(.3,.1,.5)),(16,(-.35,-.05,-.42)),(92,(-.35,-.05,-.40)),(108,Z)],'browL':[(0,Z),(16,(0,-26,0)),(92,(0,-26,0)),(108,Z)],'browR':[(0,Z),(16,(0,26,0)),(92,(0,26,0)),(108,Z)]},fn=ovh,hit=6,note='boils over, then sags with his door hanging open and his crown almost out: 3.5 s of free hits')
clip('roar',84,{**wp((0,Z,None),(12,(.1,.1,-.15),(-.5,.1,.8),None),(24,(.0,-.10,.55),(-.25,-.10,1),(0,-1,0)),(28,(.0,-.12,-.05),(-.25,-.12,1),(0,-1,0)),(36,(.0,-.10,.50),(-.25,-.10,1),(0,-1,0)),(40,(.0,-.12,-.05),(-.25,-.12,1),(0,-1,0)),(66,(.0,-.10,.0),(-.25,-.10,1),None),(84,Z,None)),'body':[(0,Z),(12,(18,0,0)),(28,(-16,0,0)),(66,(-15,0,0)),(84,Z)],'body.s':[(0,(1,)*3),(20,(1.10,)*3),(30,(1.04,)*3),(66,(1.02,)*3),(84,(1,)*3)],'hips.t':[(0,Z),(12,(0,.04,-.24)),(26,(0,0,.06)),(84,Z)],**JW((0,6),(12,0),(26,50),(64,48),(74,10),(84,6)),'handL.w':[(0,Z),(12,(-.1,-.1,-.1)),(26,(.30,.05,.85)),(66,(.30,.05,.80)),(84,Z)],'handL':[(0,Z),(26,(-50,-30,0)),(66,(-50,-30,0)),(84,Z)],'browL':[(0,Z),(26,(0,16,0)),(66,(0,16,0)),(84,Z)],'browR':[(0,Z),(26,(0,-16,0)),(66,(0,-16,0)),(84,Z)]},fn=lambda f:mrg(fire(f,1+1.0*float(ss(18,28,np.array([f]))[0]*ss(76,64,np.array([f]))[0])),{'body':(1.5*np.sin(f*2.3)*(26<f<64),0,5*np.sin(f*.4)*(26<f<64))}),note='entrance and new phase: two hammer knocks, then the furnace door flies open')
def stun(f):
    w=W2*f/60;s=np.sin;return mrg(fire(f,.6),{'hips.t':(.12*s(w),0,-.16+.03*np.cos(2*w)),'hips':(4,8*s(w),0),'body':(14+4*np.cos(w),8*s(w-.5),8*s(w)),'jaw':(16+5*s(2*w),0,0),'jaw.t':(0,-.03,-.09),'crown':(6*np.cos(w-1),10*s(w-1),0),'crown.t':(.06*s(w-1),0,.03),'browL':(0,-22,0),'browR':(0,10,0),'handL.w':(.05,-.10,-.28+.05*s(w)),'weapon.w':(.12+.04*s(w),-.10,-.36),'weapon.d':(-.55,-.80,.12+.04*s(w)),'weapon.f':(0,-.3,-1),'footL.w':(.08,0,0),'footR.w':(-.08,.05,0)})
clip('stunned',60,fn=stun,loop=True,note='rattled, crown slipping')
