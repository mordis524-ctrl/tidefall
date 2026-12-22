# THE FROST TROLL. Big idea: he is a walking mountain. Snowy peak, pine woods and a tiny lit cabin on his back.
from bk import *
HIDE=('#06203a','#0c4a5c','#1c7f84','#58b8a8','#b4e6c8');ROCK=('#170f36','#383066','#66608f','#9a94b4','#d2c6cc');SNOW=('#3c4498','#7c94d8','#b4d2f0','#e2ecf0','#fdf2de');PINE=('#04222e','#0a4a44','#1c7a50','#58a85a','#b8d878');BONE=('#5a2840','#a8745c','#e6c088','#fbe8bc','#fff5da');NOSE=('#5a0a34','#a82448','#e85a58','#ff9a80','#ffd2b8')
RAG=('#30083a','#741648','#b83456','#ec6e62','#ffb890');ROPE=('#4a2136','#8a4a34','#d69a4e','#ffe0a0')
glow('cold','#38d4ff',1.05,1.,.3);glow('window','#ffb23c',1.9,1.,.35)
B=bone;B('root',None,(0,0,0));B('hips','root',(0,.18,1.25));B('chest','hips',(0,.05,1.75));B('peak','chest',(0,.45,2.6));B('head','chest',(0,-.80,2.35));B('jaw','head',(0,-1.08,2.02))
WD=np.array([-.34,-.30,.89]);WF=np.array([-.25,-1.,-.3]);WR=np.array((-1.72,-.72,1.10));B('weapon','chest',WR);held('weapon',WD,WF);WD=WD/np.linalg.norm(WD)
SH=(1.12,-.18,2.42);EL=(1.86,.10,1.72);WL=(1.72,-.72,1.10);bones2('arm','chest',SH);bones2('fore','arm',EL,True);bones2('hand','fore',WL,True)
HP=(.52,.20,1.20);KN=(.70,-.22,.72);AN=(.64,.08,.26);bones2('leg','hips',HP);bones2('shin','leg',KN,True);bones2('foot','shin',AN,True)
for k,s in(('L',1),('R',-1)): ik('arm'+k,'fore'+k,'hand'+k,(s*.8,.75,.1));ik('leg'+k,'shin'+k,'foot'+k,(s*.35,-1,.1))
GL=3.2   # hammer length on him
FA=np.array([.28,-.55,-.78]);FA/=np.linalg.norm(FA);LG=np.array([-.55,-.80,.22])   # left fist: across the palm
HOLD['handR']=('weapon',tuple(WR));TWO={'handL':('weapon',tuple(WR+WD*-.50),tuple(LG/np.linalg.norm(LG)))}
bones2('ear','head',(.42,-.95,2.62));B('beard','head',(0,-1.30,1.95));spring('beard',(0,-1.30,1.35),1.8,.2,22);B('rag','hips',(0,-.62,1.10));spring('rag',(0,-.72,.55),1.9,.18,38);B('ragb','hips',(0,.86,1.10));spring('ragb',(0,.95,.55),1.9,.18,34)
# ---- body
def f_body(p):
    x=np.abs(p[:,0]);q=np.stack([x,p[:,1],p[:,2]],1)
    d=smin(ell(p,(0,.10,1.45),(.88,.78,.62)),ell(p,(0,-.05,2.12),(1.12,.86,.72)),.35);d=smin(d,ell(q,(.98,-.10,2.42),(.46,.50,.46)),.22);d=smin(d,ell(q,(.40,-.62,2.10),(.46,.34,.36)),.15)
    return smin(d,ell(p,(0,-.42,1.42),(.62,.44,.44)),.2)
def o_hide(sd,belly=True):
    def f(c,q,N,L,ao,cv):
        if belly: m=ss(-.25,-.62,q[:,1]+.35*np.abs(q[:,0])**2)*ss(2.45,2.2,q[:,2]+.1*noise(q,.2));c=mix(c,ramp(L+.14,'#0c4a5c','#3f9a90','#9ad8b8','#e2f4d0'),m*.85)
        s=spots(q,.24,.02,.075,sd,.8);c=mix(c,ramp(L-.16,*HIDE),s*.7);return c
    return f
SK=[('hips',(0,.15,1.05),(0,.12,1.45),.7),('chest',(0,.05,1.95),(0,-.05,2.35),.8)]
part('body',f_body,((-1.6,-1.15,.75),(1.6,1.1,3.0)),.045,1100,lambda p:f_body(p)+.02*(noise(p,.16)-.5),painter(HIDE,.0,2,.12,.35,aomin=.64,over=o_hide(3)),skin=SK)
# ---- head
def f_head(p):
    x=np.abs(p[:,0]);q=np.stack([x,p[:,1],p[:,2]],1);d=ell(p,(0,-1.05,2.42),(.48,.46,.44));d=smin(d,cone(q,(.0,-1.44,2.60),(.36,-1.30,2.66),.15,.13),.10);d=smin(d,ell(p,(0,-1.22,2.10),(.44,.36,.26)),.14);d=smin(d,ell(q,(.30,-1.30,2.30),(.17,.15,.14)),.08)
    return smax(d,-ell(q,(.205,-1.52,2.445),(.10,.10,.06)),.05)
part('head',f_head,((-.7,-1.75,1.75),(.7,-.5,3.0)),.03,900,lambda p:f_head(p)+.014*(noise(p,.10)-.5),painter(HIDE,.10,4,.09,.25,aomin=.5,over=lambda c,q,N,L,ao,cv:mix(mix(c,ramp(L+.1,*NOSE),ss(.24,.05,ln((q-A(0,-1.35,2.28))*A(.45,1,.9)))*.35),'#0a1436',ss(.115,.07,np.hypot((np.abs(q[:,0])-.205)*.8,(q[:,2]-2.445)*1.25))*(q[:,1]<-1.2)*.9)),bone='head',w=1.3)
part('eye',lambda p:ell(p,(.215,-1.465,2.445),(.105,.07,.062)),((.08,-1.55,2.36),(.34,-1.36,2.53)),.014,90,None,None,[(I,'head'),(MIR,'head')],mat='cold',ao=False)
def f_nose(p): x=np.abs(p[:,0]);q=np.stack([x,p[:,1],p[:,2]],1);d=cone(p,(0,-1.46,2.50),(0,-1.74,2.26),.10,.185);d=smin(d,sphere(q,(.13,-1.62,2.24),.095),.05);return d
part('nose',f_nose,((-.34,-2.0,2.0),(.34,-1.3,2.68)),.022,280,None,painter(NOSE,.08,5,.07,.15),bone='head',w=1.2)
part('brows',mesh=join([moved(tufts(lambda p:ell(p,(.22,-1.44,2.64),(.24,.13,.10)),[(x,-1.62,2.68) for x in(.04,.14,.24,.34,.44)],.24,.085,.25,i,.9),np.diag([s,1,1,1.])) for i,s in((1,1),(2,-1))]),paint=painter(SNOW,.10,6,.05),bone='head',w=.8,ao=False)
part('hair',mesh=tufts(lambda p:ell(p,(0,-1.02,2.50),(.46,.44,.42)),[(x,y,3.0) for x,y in((0,-1.22),(-.20,-1.14),(.20,-1.14),(-.32,-.95),(.32,-.95),(0,-.98),(-.14,-.80),(.14,-.80))],.36,.13,-.35,8,.75),paint=painter(SNOW,.06,7,.05),bone='head',w=.8,ao=False)
part('ear',mesh=moved(patch(lambda u,v:(np.array([v*.62,.10*np.sin(v*2)+.04*(2*u-1)**2,(2*u-1)*.19*np.sin(PI*min(1,v*.86+.14))**.8*(1-v*.55)+.12*v]),np.array([0,-1,0])),4,5,.05),tr(.42,-1.0,2.52)@rot('y',-10)),paint=painter(HIDE,.10,8,.06,over=lambda c,q,N,L,ao,cv:mix(c,ramp(L,*NOSE),ss(.0,-.6,N[:,1])*.55)),inst=both(I,'ear'),w=.8,ao=False)
def f_jaw(p): d=ell(p,(0,-1.26,1.95),(.42,.36,.17));return smax(d,p[:,2]-2.03,.03)
part('jaw',f_jaw,((-.5,-1.7,1.7),(.5,-.8,2.1)),.028,220,None,painter(HIDE,.02,9,.08,.2,aomin=.5),bone='jaw',w=.9)
part('tusks',mesh=join([moved(tube([(.27,-1.48,1.98),(.33,-1.62,2.08),(.36,-1.66,2.26),(.32,-1.64,2.42)],[.085,.085,.06,.008],7),np.diag([s,1,1,1.])) for s in(1,-1)]),paint=painter(BONE,.12,10,.05),bone='jaw',w=.9,ao=False)
g=np.random.default_rng(2)
part('beard',mesh=join([tube([(x,-1.40+.35*x*x,1.92),(x*1.05,-1.46+.3*x*x,1.92-L*.55),(x*1.02,-1.42+.3*x*x,1.92-L)],[.085,.075,.006],5) for x,L in zip(np.linspace(-.36,.36,7),(.36,.55,.68,.86,.72,.52,.38))]),paint=painter(('#1a5aa8','#3fa4dc','#8fdcf0','#d8f6f2'),.10,11,.05,.2,lambda q,N:.25*(1.7-q[:,2])),bone='beard',w=.8,ao=False)
# ---- arms and legs
def f_arm(p):
    d=smin(ell(p,(1.18,-.14,2.38),(.44,.44,.46)),cone(p,SH,EL,.36,.30),.15);return smin(d,smin(cone(p,EL,WL,.33,.30),ell(p,(1.84,-.22,1.52),(.36,.40,.38)),.12),.10)
part('arm',f_arm,((.6,-1.15,.7),(2.3,.6,3.0)),.042,560,None,painter(HIDE,.02,12,.12,.3,aomin=.68,over=o_hide(5,False)),[(I,None),(MIR,'mirror')],1.05,skin=[('armL',SH,(1.70,.02,1.86),.34),('foreL',(1.88,.02,1.62),(1.75,-.55,1.22),.34)])
part('fur',mesh=join([tufts(f_arm,[(1.30+.45*np.cos(a),-.10+.5*np.sin(a),2.35-.1*np.cos(a)) for a in np.linspace(-1.8,2.2,7)],.42,.15,1.0,21,.7),tufts(f_arm,[(1.18+.4*np.cos(a),-.12+.48*np.sin(a),2.72) for a in np.linspace(-1.9,1.9,5)],.38,.15,.8,22,.8)]),paint=painter(SNOW,.0,13,.06,.25,lambda q,N:-.18*ss(2.6,2.0,q[:,2])),inst=both(I,'arm'),w=.8,ao=False)
part('cuff',mesh=moved(lathe([(.30,-.22),(.38,-.20),(.40,-.05),(.40,.05),(.38,.20),(.30,.22)],12),frame(EL,WL)@tr(.62,0,0)@rot('y',90)),paint=METAL(('#0c1030','#26305e','#4a5c94','#8a9ec4','#dcd8d4'),.06,14,lambda c,q,N,L,ao,cv:c),inst=both(I,'fore'),w=.8,sharp=40,ao=False)
part('studs',mesh=join([moved(lathe([(.075,0),(.055,.09),(.001,.17)],6),frame(EL,WL)@tr(.62,0,0)@rot('x',a)@tr(0,0,.39)) for a in range(0,360,60)]),paint=painter(BONE,.1,15,.03),inst=both(I,'fore'),w=.5,ao=False)
def fist(axis,o,tilt):   # a chunky fist wrapped around a shaft
    M=np.eye(4);z=np.array(axis,float);z/=np.linalg.norm(z);x=np.array(tilt,float);x-=z*(x@z);x/=np.linalg.norm(x);M[:3,0]=x;M[:3,1]=np.cross(z,x);M[:3,2]=z;M[:3,3]=o;return M
def f_fist(p):   # shaft along z, knuckles toward +x
    d=ell(p,(-.06,.0,0),(.27,.30,.33))
    for z in(-.24,-.08,.08,.24): d=smin(d,horn(p,[(-.05,-.24,z),(.30,-.30,z),(.36,.02,z*1.02),(.16,.20,z)],.125,.095,6,.03),.035)
    return smin(d,horn(p,[(-.12,.22,.18),(.16,.32,.16),(.30,.16,.10)],.12,.09,5,.03),.03)
part('fist',f_fist,((-.45,-.55,-.5),(.6,.5,.5)),.034,420,None,painter(HIDE,.02,16,.08,.2,aomin=.55,over=lambda c,q,N,L,ao,cv:mix(c,ramp(L+.05,'#0c4a5c','#3f9a90','#9ad8b8'),ss(.25,.42,q[:,0])*.6)),[(fist(WD,WR,(-.2,-1,-.2)),'handR'),(fist(LG,WL,(.2,-.5,-1))@np.diag([1,-1,1,1.]),'handL')],1.)
def f_leg(p): return smin(cone(p,HP,KN,.38,.30),cone(p,KN,AN,.29,.24),.12)
part('leg',f_leg,((.05,-.7,-.05),(1.15,.7,1.7)),.042,190,None,painter(HIDE,-.04,17,.1,.3,aomin=.64,over=o_hide(6,False)),[(I,None),(MIR,'mirror')],.8,skin=[('legL',HP,KN,.3),('shinL',KN,AN,.3)])
part('legfur',mesh=tufts(lambda p:cone(p,KN,AN,.30,.27),[(.66+.4*np.cos(a),-.05+.4*np.sin(a),.52) for a in np.linspace(0,2*PI,8)[:-1]],.34,.13,1.1,23,.55),paint=painter(SNOW,-.02,18,.06),inst=both(I,'shin'),w=.6,ao=False)
def f_foot(p):
    d=smin(ell(p,(.66,-.14,.17),(.32,.50,.19)),sphere(p,AN,.25),.12)
    for x in(-.20,0,.20): d=smin(d,sphere(p,(.67+x*1.1,-.58+.5*abs(x),.14),.135),.05)
    return smax(d,-p[:,2]+.005,.03)
part('foot',f_foot,((.2,-.85,-.05),(1.15,.45,.6)),.034,240,None,painter(HIDE,.0,19,.08,.2,aomin=.5),both(I,'foot'),.8)
part('nails',mesh=join([tube([(.67+x*1.1,-.66+.5*abs(x),.17),(.67+x*1.2,-.80+.5*abs(x),.15),(.67+x*1.2,-.88+.5*abs(x),.04)],[.085,.07,.01],5) for x in(-.20,0,.20)]),paint=painter(BONE,.06,20,.04),inst=both(I,'foot'),w=.5,ao=False)
# ---- belt and rags
bl=[np.array([np.sin(a)*(.86+.02),.10-np.cos(a)*.80,1.16-.06*np.cos(a)]) for a in np.arange(26)/26*2*PI]
part('belt',mesh=tube(bl,.085,6,closed=True),paint=lambda q,N,Nw,ao,cv:ramp(.30+.25*N[:,2]+.42*(1-np.abs((((np.arctan2(q[:,0],q[:,1]-.1)*3.4+q[:,2]*5)%1)-.5)*2)**3),*ROPE),bone='hips',w=.6,ao=False)
def ragm(y,s,w): return patch(lambda u,v:(np.array([(2*u-1)*w*(1-.12*v),y+s*(.10*v+.10*(1-(2*u-1)**2)),1.16-v*(.72-.16*abs(np.sin(u*9)))]),np.array([0,s,0.1])),6,4,.05)
for n,y,s,w in(('rag',-.70,-1,.40),('ragb',.88,1,.46)): part(n,mesh=ragm(y,s,w),paint=painter(RAG,.02,21,.07,.2,over=lambda c,q,N,L,ao,cv:mix(c,'#ffd88a',ss(.03,.018,np.abs(q[:,2]-.66+.04*np.sin(q[:,0]*30))))),bone=n,w=.8,ao=False)
# ---- the mountain
def f_mt(p):
    d=np.minimum(peak(p,(0,.52,1.95),2.55,1.32,3,7),peak(p,(-.82,.42,2.0),1.42,.86,5,6));d=np.minimum(d,peak(p,(.80,.62,1.95),1.72,.90,8,6));d=np.minimum(d,peak(p,(.10,1.15,1.7),1.35,.85,11,6));d=np.minimum(d,peak(p,(.42,-.05,2.2),.92,.62,13,5));d=np.minimum(d,peak(p,(-.48,-.10,2.2),.78,.55,15,5))
    d=smin(d,ell(p,(0,.38,2.25),(1.15,.86,.55)),.10);d=d+.055*(noise(p,.22,5)-.5)
    d=d+.05*np.abs(np.sin(p[:,0]*9+2.2*np.sin(p[:,2]*2+p[:,1]*3)))*ss(3.9,2.6,p[:,2]);return np.maximum(d,-(p[:,2]-1.98+.20*(p[:,1]-.4)-.16*np.sin(p[:,0]*6+p[:,1]*5)))
def snowm(q,N,k=0.): return ss(.46,.52,N[:,2]*.95+.75*(fbm(q*A(1,1,.30),.26,6)-.5)+.30*ss(2.3,3.9,q[:,2])-.10+k)
def p_mt(q,N,Nw,ao,cv):
    L,r=light(Nw,np.maximum(ao,.45),cv,q,30,.34);st=np.sin((q[:,2]+.35*q[:,0]+.25*fbm(q,.5,2))*17);c=ramp(L+.0+.05*st+(fbm(q,.4,3)-.5)*.2-.08*N[:,0],*ROCK);m=snowm(q,N);c=mix(c,'#241a52',ss(.0,.25,m)*ss(.6,.25,m)*.5);s=ramp(L+.10+.10*(noise(q,.3,8)-.5),*SNOW);c=mix(c,s,m)
    v=np.abs(noise(q,.42,11)-.5);c=mix(c,'#3fd4f4',ss(.030,.012,v)*(1-m)*ss(3.4,2.6,q[:,2])*.8);return c
part('mountain',f_mt,((-1.9,-.95,1.5),(1.9,2.1,4.6)),.044,2300,f_mt,p_mt,bone='peak',w=1.1)
# pine trees that stand where the slope lets them
def pine():
    ms=[tube([(0,0,-.05),(0,0,.12)],.030,5)]
    for z,r,h in((.08,.155,.20),(.20,.125,.18),(.32,.085,.20)): ms.append(lathe([(.001,z+h),(r*.45,z+h*.50),(r,z),(r*.35,z+.02)][::-1],6))
    return join(ms)
def p_pine(q,N,Nw,ao,cv): r=np.hypot(q[:,0],q[:,1]);L=.22+.26*Nw[:,2]+.10*Nw[:,0]+.8*q[:,2]*.5+.15*(noise(q,.05)-.5);return mix(ramp(L,*PINE),'#e8f2ee',ss(.10,.35,N[:,2]+.6*(noise(q,.07,3)-.5)-.1)*.85*(q[:,2]>.05))
tr_=[];g=np.random.default_rng(9);tries=0
while len(tr_)<19 and tries<4000:
    tries+=1;x,y=g.uniform(-1.5,1.5),g.uniform(-.65,1.7);z=np.linspace(4.5,1.9,60);d=f_mt(np.stack([np.full(60,x),np.full(60,y),z],1).astype(F));i=np.nonzero(d<0)[0]
    if not len(i): continue
    zz=z[i[0]];n=grad(f_mt,np.array([[x,y,zz]],F),.05)[0]
    if n[2]<.42 or zz>3.35 or zz<2.25 or any(np.hypot(x-a[0],y-a[1])<.27 for a in tr_) or np.hypot(x-.50,y+.12)<.42: continue
    tr_.append((x,y,zz,g.uniform(1.15,1.95)))
part('pines',mesh=pine(),paint=p_pine,inst=[(tr(x,y,z-.03)@rot('z',g.uniform(0,360))@rot('x',g.uniform(-7,7))@sc(s),'peak') for x,y,z,s in tr_],w=.62,ao=False)
# the cabin
_z=np.linspace(4.5,1.9,120);_d=f_mt(np.stack([np.full(120,.50),np.full(120,-.16),_z],1).astype(F));CZ=_z[np.nonzero(_d<0)[0][0]]-.16
CM=tr(.50,-.18,CZ)@rot('z',14)@sc(1.45)
def cabin():
    b=slab([(-.17,-.13),(.17,-.13),(.17,.13),(-.17,.13)],.26,0,.13);gab=(np.array([(-.17,-.13,.26),(.17,-.13,.26),(0,-.13,.42),(-.17,.13,.26),(.17,.13,.26),(0,.13,.42)]),np.array([(0,1,2),(4,3,5)]));return join([b,gab,slab([(.06,.02),(.12,.02),(.12,.08),(.06,.08)],.24,0,.44)])
part('cabin',mesh=cabin(),paint=lambda q,N,Nw,ao,cv:ramp(.42+.25*Nw[:,2]-.10*N[:,1]+.35*(1-np.abs(((q[:,2]*15)%1)-.5)*2)-.2,'#30102a','#6e2c34','#b4603a','#eca45a','#ffd892'),inst=[(CM,'peak')],w=.9,sharp=30,ao=False)
part('roof',mesh=join([(np.array([(s*-.02,-.18,.47),(s*-.02,.18,.47),(s*.25,.18,.23),(s*.25,-.18,.23),(s*-.02,-.18,.53),(s*-.02,.18,.53),(s*.27,.18,.29),(s*.27,-.18,.29)]),(lambda f:f if s>0 else f[:,::-1])(np.array([(0,1,2),(0,2,3),(4,6,5),(4,7,6),(0,3,7),(0,7,4),(1,5,6),(1,6,2),(3,2,6),(3,6,7)]))) for s in(1,-1)]),paint=painter(SNOW,.12,31,.04),inst=[(CM,'peak')],w=.8,sharp=30,ao=False)
part('win',mesh=join([slab([(-.05,-.05),(.05,-.05),(.05,.06),(-.05,.06)],.03,0)]),inst=[(CM@tr(.075,-.135,.15)@rot('x',90),'peak'),(CM@tr(-.075,-.135,.15)@rot('x',90),'peak'),(CM@tr(-.175,0,.15)@rot('z',90)@rot('x',90),'peak')],mat='window',ao=False)
# frozen waterfall and ice crystals
wf=[]
for x0,r in((-.34,.085),(-.24,.105),(-.13,.075)):
    pts=[]
    for y in np.linspace(.10,-.62,8): z=np.linspace(4.5,1.7,140);d=f_mt(np.stack([np.full(140,x0-.10*(y-.1)),np.full(140,y),z],1).astype(F));i=np.nonzero(d<0)[0];pts.append((x0-.10*(y-.1),y-.03,z[i[0]]+.03 if len(i) else pts[-1][2]-.18))
    wf.append(tube(pts,np.linspace(r*.7,r,8)*np.array([.7,1,1,1.1,1,1,.8,.1]),5))
part('fall',mesh=join(wf),bone='peak',mat='cold',ao=False)
CFG['face']=.55
# ================================================================ CLIPS   (weapon.w = where the grip is, weapon.d = shaft direction, weapon.f = striking side)
W2=2*PI;Z=(0,0,0);W0=tuple(WD);
def wp(*r):   # rows: frame, grip shift, shaft direction, face
    return {'weapon.w':[(a,b) for a,b,*_ in r],'weapon.d':[(a[0],a[2] if a[2] is not None else W0) for a in r],'weapon.f':[(a[0],a[3] if len(a)>3 and a[3] is not None else tuple(WF)) for a in r]}
def idle(f):
    n=100;w=W2*f/n;s=np.sin;sn=bump(f,56,64);b=s(2*w)
    return {'hips.t':(.03*s(w),0,.03*b-.01),'chest':(2*b,0,2*s(w)),'peak':(-.8*s(2*w-.6),0,0),'head':(-2.5*s(2*w-.8)-4*sn,2*s(w),9*s(w-.5)),'jaw':(4+3*s(2*w),0,0),'earL':(0,10*s(2*w)+20*sn,0),'earR':(0,-10*s(2*w+.6),0),'handL.w':(.04*s(w),0,.06*s(2*w-.8)),'weapon.w':(.03*s(w),0,.06*s(2*w-.8)),'weapon.d':tuple(np.array(W0)+np.array([.03*s(w),.03*s(2*w-1),0])),'weapon.f':tuple(WF)}
clip('idle',100,fn=idle,loop=True,note='heavy breathing, the whole mountain rises and falls')
def walk(f):
    n=36;w=W2*f/n;s=np.sin;o={'hips.t':(.10*s(w),0,.07*np.cos(2*w)-.04),'hips':(5,6*s(w),7*np.cos(w)),'chest':(5,-3*s(w),-11*np.cos(w)),'peak':(1.5*s(2*w-.6),2*s(w-.5),0),'head':(-7+3*s(2*w),-3*s(w),5*np.cos(w)),'jaw':(5+4*s(2*w),0,0),'earL':(0,14*s(2*w-1),0),'earR':(0,-14*s(2*w-1),0),'handL.w':(.02,-.42*np.cos(w)-.05,.10+.10*s(w)),'weapon.w':(-.05,.30*np.cos(w),.10+.08*s(2*w)),'weapon.d':tuple(np.array(W0)+np.array([.05*s(w),.10*np.cos(w),0])),'weapon.f':tuple(WF)}
    for k,p in(('L',0),('R',.5)):
        a=(f/n+p)%1;st=.58
        if a<st: o['foot'+k+'.w']=(0,-.30+.60*a/st,0);o['foot'+k]=Z
        else: u=(a-st)/(1-st);e=u*u*(3-2*u);o['foot'+k+'.w']=(0,.30-.60*e,.28*s(PI*u));o['foot'+k]=(22*s(PI*u)*(1-1.6*u),0,0)
    return o
clip('walk',36,fn=walk,loop=True,note='ground-shaking stride, the peak lags behind')
clip('attack',42,{**wp((0,Z,None),(12,(-.10,.55,.95),(-.35,.75,.55),(-1,-.3,.3)),(16,(.10,-.30,.85),(-.80,-.30,.35),(0,-1,0)),(19,(.75,-.85,.35),(-.25,-1,.05),(1,-.3,0)),(23,(1.35,-.60,.30),(.75,-.75,.05),(.6,.8,0)),(30,(1.15,-.5,.35),(.6,-.75,.25),(.6,.8,0)),(42,Z,None)),
 'hips':[(0,Z),(12,(-3,0,-14)),(19,(8,0,14)),(24,(6,0,20)),(42,Z)],'chest':[(0,Z),(12,(-4,0,-30)),(19,(10,0,22)),(24,(8,0,34)),(30,(6,0,28)),(42,Z)],'head':[(0,Z),(12,(2,0,36)),(19,(-4,0,-24)),(24,(-2,0,-30)),(42,Z)],'jaw':[(0,Z),(12,(8,0,0)),(18,(22,0,0)),(42,Z)],'hips.t':[(0,Z),(12,(-.05,.12,-.06)),(19,(.05,-.18,-.12)),(42,Z)],
 'handL.w':[(0,Z),(12,(.05,-.35,.35)),(19,(.15,.35,.25)),(42,Z)],'footR.w':[(0,Z),(12,Z),(15,(0,-.15,.16)),(19,(0,-.35,0)),(33,(0,-.35,0)),(38,(0,-.15,.12)),(42,Z)]},hit=18,note='one-handed swat, the melee swing')
Q=27
clip('spike_trail',72,{**wp((0,Z,None),(12,(.75,.30,.55),(-.75,.55,.10),(0,-1,-.5)),(21,(.75,.35,.70),(-.80,.70,-.05),(0,-1,-.5)),(Q-2,(1.1,-.55,.05),(-.45,-.95,-.30),(.2,-.4,-1)),(Q,(1.25,-.75,-.12),(-.15,-1,-.32),(.3,-.2,-1)),(38,(1.55,-.78,-.05),(.55,-1,-.34),(.8,.1,-1)),(50,(1.75,-.55,.0),(1,-.62,-.34),(.6,.6,-1)),(58,(1.3,-.4,.35),(.7,-.5,.6),(.4,-.8,0)),(72,Z,None)),
 'handL.h':[(0,(0,)),(9,(1,)),(54,(1,)),(64,(0,)),(72,(0,))],'hips':[(0,Z),(14,(-2,0,-16)),(Q,(12,0,4)),(50,(10,0,22)),(72,Z)],'chest':[(0,Z),(14,(-4,0,-30)),(Q,(24,0,0)),(38,(24,0,14)),(50,(20,0,32)),(72,Z)],'head':[(0,Z),(14,(0,0,34)),(Q,(-22,0,0)),(50,(-18,0,-26)),(72,Z)],'jaw':[(0,Z),(Q,(24,0,0)),(50,(18,0,0)),(72,Z)],'hips.t':[(0,Z),(14,(0,.12,-.08)),(Q,(0,-.22,-.26)),(50,(.05,-.18,-.22)),(72,Z)],
 'footL.w':[(0,Z),(14,Z),(20,(.05,-.2,.22)),(Q-1,(.08,-.42,0)),(58,(.08,-.42,0)),(65,(0,-.2,.14)),(72,Z)]},hold=TWO,hit=Q,note='rips the hammer through the ground so the spikes run out ahead of him')
Wt=36
ST=(1.72,-1.02,-.16);SD=(.0,-1,-.36);SF=(0,-.3,-1)
def shake(f): return (1 if 52<f<58 or 72<f<79 or 92<f<100 or 110<f<119 else 0)
clip('hammer_slam',150,{**wp((0,Z,None),(12,(1.55,-.05,.10),(-.1,-.35,1),(0,-1,0)),(24,(1.70,.15,1.75),(0,.35,1),(0,-1,.2)),(31,(1.72,.25,2.05),(0,.95,.45),(0,-.5,1)),(Wt-2,(1.72,-.55,1.55),(0,-.75,.9),(0,-1,-.6)),(Wt,ST,SD,SF),(126,ST,SD,SF),(131,(1.70,-.85,.35),(0,-1,.25),(0,-.2,-1)),(137,(1.0,-.35,.45),(-.2,-.5,.8),(0,-1,-.2)),(150,Z,None)),
 'handL.h':[(0,(0,)),(10,(1,)),(134,(1,)),(144,(0,)),(150,(0,))],'hips':[(0,Z),(12,(6,0,0)),(29,(-10,0,0)),(Wt,(20,0,0)),(126,(18,0,0)),(132,(-4,0,0)),(150,Z)],'chest':[(0,Z),(12,(8,0,0)),(29,(-18,0,0)),(Wt,(34,0,0)),(126,(30,0,0)),(132,(-6,0,0)),(150,Z)],'head':[(0,Z),(12,(4,0,0)),(29,(6,0,0)),(Wt,(-26,0,0)),(56,(-20,0,0)),(126,(-22,0,0)),(150,Z)],
 'hips.t':[(0,Z),(12,(0,.02,-.12)),(29,(0,.16,.12)),(Wt,(0,-.28,-.34)),(126,(0,-.25,-.30)),(132,(0,.10,-.02)),(150,Z)],'jaw':[(0,Z),(26,(10,0,0)),(Wt,(28,0,0)),(48,(8,0,0)),(150,Z)],'footL.w':[(0,Z),(26,Z),(31,(.1,-.05,.25)),(Wt,(.12,-.20,0)),(134,(.12,-.20,0)),(142,(0,-.1,.12)),(150,Z)]},
 fn=lambda f:(lambda k:{'chest':(-7*k*np.sin((f%20)/20*PI),0,3*k*np.sin(f*1.9)),'hips.t':(0,.07*k,.04*k),'head':(0,0,8*k*np.sin(f*1.4)+(10*np.sin(f*.12) if 40<f<126 and not k else 0)),'weapon.w':(.02*k*np.sin(f*2.3),0,.02*k*abs(np.sin(f*1.7))),'jaw':(10*k,0,0)})(shake(f)),hold=TWO,hit=Wt,note='overhead slam at 1.2 s, then the hammer is stuck: he tugs at it until 4.2 s')
clip('icefall',60,{**wp((0,Z,None),(10,(.10,.05,.05),(-.10,-.10,1),(0,-1,0)),(18,(.05,.0,1.05),(-.10,.0,1),(0,-1,0)),(24,(.05,-.10,.02),(-.10,-.12,1),(0,-1,0)),(30,(.05,-.05,.85),(-.10,.0,1),(0,-1,0)),(36,(.05,-.10,.02),(-.10,-.12,1),(0,-1,0)),(46,(.05,-.10,.08),(-.10,-.12,1),(0,-1,0)),(60,Z,None)),
 'handL.w':[(0,Z),(18,(.45,.10,1.75)),(24,(.45,-.05,2.05)),(46,(.45,.0,1.95)),(60,Z)],'handL':[(0,Z),(18,(-60,-60,0)),(46,(-60,-60,0)),(60,Z)],'chest':[(0,Z),(10,(8,0,0)),(18,(-14,0,0)),(24,(-8,0,0)),(30,(-16,0,0)),(36,(-10,0,0)),(46,(-12,0,0)),(60,Z)],'head':[(0,Z),(10,(6,0,0)),(18,(-22,0,0)),(46,(-24,0,0)),(60,Z)],'jaw':[(0,Z),(14,(6,0,0)),(18,(30,0,0)),(46,(28,0,0)),(56,Z),(60,Z)],'hips.t':[(0,Z),(10,(0,.04,-.12)),(18,(0,0,.06)),(24,(0,0,-.08)),(30,(0,0,.04)),(36,(0,0,-.10)),(60,Z)]},fn=lambda f:{'peak':(2.2*np.sin(f*2.1)*(20<f<48),2.2*np.sin(f*2.7)*(20<f<48),0)},hit=24,note='pounds the hammer butt twice and roars at the ceiling; the mountain shakes')
A1=84
clip('avalanche',210,{'root.t':[(0,Z),(9,Z),(18,(0,0,1.1)),(30,(0,0,1.5)),(A1-12,(0,0,1.6)),(A1-3,(0,0,.9)),(A1,Z),(210,Z)],**wp((0,Z,None),(9,(.1,.10,-.15),(-.4,.2,.8),None),(18,(1.55,.0,1.95),(0,.3,1),(0,-1,.2)),(60,(1.70,.20,2.15),(0,.7,.8),(0,-1,.4)),(A1-5,(1.72,.25,2.1),(0,1,.35),(0,-.4,1)),(A1,(1.72,-1.02,-.16),SD,SF),(96,(1.72,-.98,-.12),SD,SF),(110,(.7,-.4,.05),(-.8,-.6,.35),(0,-.4,-1)),(196,(.4,-.3,.0),(-.8,-.6,.4),(0,-.4,-1)),(210,Z,None)),
 'handL.h':[(0,(0,)),(8,(0,)),(16,(1,)),(98,(1,)),(108,(0,)),(210,(0,))],'hips.t':[(0,Z),(9,(0,.05,-.42)),(16,Z),(A1-2,Z),(A1+1,(0,-.28,-.46)),(98,(0,-.2,-.34)),(112,(0,0,-.20)),(196,(0,0,-.20)),(210,Z)],'hips':[(0,Z),(9,(14,0,0)),(18,(-8,0,0)),(60,(-4,0,0)),(A1,(24,0,0)),(98,(20,0,0)),(112,(6,0,0)),(210,Z)],'chest':[(0,Z),(9,(18,0,0)),(18,(-18,0,0)),(A1-5,(-20,0,0)),(A1,(34,0,0)),(98,(30,0,0)),(112,(12,0,0)),(196,(12,0,0)),(210,Z)],'head':[(0,Z),(9,(8,0,0)),(18,(-12,0,0)),(60,(20,0,0)),(A1,(-20,0,0)),(98,(-14,0,0)),(112,(12,0,0)),(196,(10,0,0)),(210,Z)],
 'foot*.w':[(0,Z),(10,Z),(17,(.08,.10,.85)),(40,(.10,.10,2.05)),(A1-10,(.10,.05,2.1)),(A1-3,(.12,-.1,1.0)),(A1,(.14,-.05,0)),(200,(.10,-.05,0)),(210,Z)],'foot*':[(0,Z),(10,Z),(17,(35,0,0)),(A1-8,(30,0,0)),(A1,Z),(210,Z)],'jaw':[(0,Z),(12,(30,0,0)),(40,(10,0,0)),(A1,(32,0,0)),(100,(10,0,0)),(196,(12,0,0)),(210,Z)],'handL.w':[(0,Z),(110,(.05,-.05,-.12)),(150,(.02,.02,-.10)),(210,Z)]},
 fn=lambda f:(lambda k,w:{'head':(5*k*np.cos(w),16*k*np.sin(w-.6),6*k*np.sin(w)),'chest':(0,6*k*np.sin(w),4*k*np.cos(w)),'hips.t':(.08*k*np.sin(w),0,0),'peak':(0,3*k*np.sin(w-1),0),'earL':(0,25*k,0),'earR':(0,-25*k,0)})(ss(100,116,np.array([f]))[0]*ss(204,190,np.array([f]))[0],W2*f/52),hold=TWO,hit=A1,note='leaps (off the ground from 0.6 s), lands with the glacier at 2.8 s, then 4 s of dizzy swaying. The game adds the big height itself')
def charge(f):
    if f<22: return {}
    w=W2*(f-22)/16;s=np.sin;k=ss(20,24,np.array([f]))[0]*ss(66,60,np.array([f]))[0];o={'hips.t':(0,0,.10*np.cos(2*w)*k),'hips':(0,5*s(w)*k,8*np.cos(w)*k),'chest':(0,-4*s(w)*k,-8*np.cos(w)*k),'peak':(3*s(2*w)*k,0,0)}
    for l,p in(('L',0),('R',.5)):
        a=((f-22)/16+p)%1;st=.45
        if a<st: y,z=-.42+.84*a/st,0
        else: u=(a-st)/(1-st);y,z=.42-.84*u,.42*s(PI*u)
        o['foot'+l+'.w']=(0,y*k,z*k);o['foot'+l]=(30*k*(z>0)*(y>0),0,0)
    return o
clip('charge',72,{**wp((0,Z,None),(14,(.05,.50,-.05),(-.45,.75,.35),(0,-1,0)),(22,(.0,.55,.0),(-.45,.85,.30),(0,-1,0)),(60,(.0,.55,.05),(-.45,.85,.30),(0,-1,0)),(72,Z,None)),'hips':[(0,Z),(14,(-4,0,0)),(22,(22,0,0)),(60,(22,0,0)),(72,Z)],'chest':[(0,Z),(14,(10,0,0)),(22,(26,0,0)),(60,(26,0,0)),(66,(-8,0,0)),(72,Z)],'head':[(0,Z),(14,(18,0,0)),(22,(16,0,0)),(60,(14,0,0)),(72,Z)],'hips.t':[(0,Z),(14,(0,.22,-.24)),(22,(0,-.15,-.22)),(60,(0,-.15,-.22)),(72,Z)],
 'handL.w':[(0,Z),(14,(.05,-.10,-.10)),(22,(-.35,-.55,.55)),(60,(-.35,-.55,.55)),(72,Z)],'footR.w':[(0,Z),(5,(0,.1,.25)),(8,(0,.35,0)),(12,(0,.1,.25)),(15,(0,.35,0)),(20,(0,.2,0)),(24,Z),(72,Z)],'jaw':[(0,Z),(14,(4,0,0)),(22,(26,0,0)),(60,(26,0,0)),(72,Z)]},fn=charge,hit=22,note='paws the ground for 0.75 s, then runs head-down until 2 s')
clip('roar',84,{**wp((0,Z,None),(12,(.1,.1,-.1),(-.5,.1,.8),None),(26,(-.10,-.05,.95),(-.55,.15,.95),(0,-1,0)),(60,(-.10,-.05,.90),(-.55,.15,.95),(0,-1,0)),(84,Z,None)),'hips.t':[(0,Z),(12,(0,.08,-.26)),(26,(0,-.05,.08)),(60,(0,-.05,.06)),(84,Z)],'chest':[(0,Z),(12,(18,0,0)),(26,(-18,0,0)),(60,(-16,0,0)),(84,Z)],'head':[(0,Z),(12,(16,0,0)),(26,(-16,0,0)),(60,(-14,0,0)),(84,Z)],'jaw':[(0,Z),(12,(2,0,0)),(26,(34,0,0)),(60,(32,0,0)),(70,(6,0,0)),(84,Z)],'handL.w':[(0,Z),(12,(-.1,-.1,-.1)),(26,(.25,-.05,1.0)),(60,(.25,-.05,.95)),(84,Z)],'handL':[(0,Z),(26,(-40,-40,0)),(60,(-40,-40,0)),(84,Z)]},
 fn=lambda f:{'head':(1.5*np.sin(f*2.4)*(26<f<60),0,7*np.sin(f*.35)*(26<f<60)),'peak':(1.6*np.sin(f*2.1)*(26<f<60),1.6*np.sin(f*2.6)*(26<f<60),0)},note='entrance: rises, roars, the mountain rumbles')
def stun(f):
    w=W2*f/60;s=np.sin;return {'hips.t':(.12*s(w),0,-.22+.04*np.cos(2*w)),'hips':(6,5*s(w),0),'chest':(16,7*s(w-.4),6*np.cos(w)),'peak':(0,3*s(w-1.1),0),'head':(14+6*np.cos(w-.9),18*s(w-.8),6*s(w)),'jaw':(14+3*s(2*w),0,0),'earL':(0,26,0),'earR':(0,-26,0),'handL.w':(.05,-.10,-.22+.05*s(w)),'weapon.w':(.10+.04*s(w),-.10,-.20),'weapon.d':(-.75,-.60,.42+.04*s(w)),'weapon.f':(0,-.4,-1),'footL.w':(.08,0,0),'footR.w':(-.08,.05,0)}
clip('stunned',60,fn=stun,loop=True,note='dizzy, leaning on nothing')
CFG['weapons']=[dict(file='frost_troll_hammer.glb',bone='weapon',length=GL,grip=-.5+.105*2.3,dir=tuple(WD),face=tuple(WF))]
