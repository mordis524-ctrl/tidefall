from rigx import *
C=Model('icicle_lobber',1.85);part=C.part;C.tone=(1.10,1.10,1.10);C.sat=1.16
C.mat('frost','#22b4ff',1.15);TB=tr(0,-.05,1.18)@rot('x',-13)@tr(0,.05,-1.18)
FUR=('#34347c','#7480c4','#c4c4e4','#f4e6e0','#fff4d8');SKB=('#1a2468','#2c62b4','#4e9edc','#98dcf4','#e4ffff');RED=('#4a0a30','#9c1636','#dc3044','#ff6e58','#ffb890');ICE=('#1a3a94','#2f86e2','#6cd0f6','#c4f6ff','#ffffff');LEA=('#24102c','#6a2e34','#b0623a','#e8a460')
def fur(q,N,Nw,ao,cv,seed=1,base=0.,row=.17,cen=(0,0)):
    L,_=light(Nw,np.maximum(ao,.25),cv,q,seed,up=.26);a=np.arctan2(q[:,0]-cen[0],-(q[:,1]-cen[1]));r=np.hypot(q[:,0]-cen[0],q[:,1]-cen[1])
    zz=np.abs(((a*3.6/PI*3)+.5*np.floor(q[:,2]/row)) %1-.5)*2;t=(q[:,2]/row+.42*zz+.10*(noise(q,.09)-.5))%1;L=L+.02+base+.17*(t-.5)-.12*ss(.10,.0,t)+(noise(q*A(3,3,1),.12)-.5)*.10;return ramp(L,*FUR)
# ---------------------------------------------------------------- the big round body
def f_body(p): return smin(ell(p,(0,.02,.70),(.57,.52,.50)),ell(p,(0,.0,1.08),(.40,.36,.26)),.20)
def p_body(q,N,Nw,ao,cv):
    c=fur(q,N,Nw,ao,cv,2);L,_=light(Nw,np.maximum(ao,.4),cv,q,3);b=ln((q-A(0,-.44,.62))/A(.33,.3,.30));z=np.abs(((np.arctan2(q[:,0],q[:,2]-.62)*4.2))%1-.5)*2;return mix(c,ramp(L+.14,*SKB),ss(1.02,.90,b+.12*z)*(q[:,1]<0))
part('body',f_body,((-.66,-.6,.12),(.66,.62,1.42)),.03,480,None,p_body,[(I4,lambda V:{'jelly':ss(1.0,.60,V[:,2])*ss(.20,.45,V[:,2]),'chest':ss(.75,1.10,V[:,2]),'hips':1-ss(.20,.40,V[:,2])+.02})],1.2)
def fringe():
    r=np.random.default_rng(3);m=[]
    for row,(z,R,n,l) in enumerate(((.47,.470,15,.19),(.34,.375,12,.19))):
        for i in range(n):
            a=(i+.5*row+r.uniform(-.2,.2))/n*2*PI;d=np.array((np.sin(a),-np.cos(a),0));m.append(mv(frame_z(d*np.array((R,R*.92,0))+(0,.02,z),d*(.62-.1*row)+np.array((r.uniform(-.15,.15),0,-1.))),lathe([(.10,-.05),(.075,.06),(.001,l+r.uniform(-.04,.05))],4)))
    return join(m)
pf=lambda q,N,Nw,ao,cv:ramp(.42+.22*Nw[:,2]+.35*(noise(q,.1)-.5),*FUR)
part('fringe',mesh=fringe(),paint=pf,inst=[(I4,'hips')],w=.5,ao=False)
# ---------------------------------------------------------------- head: blue face, heavy brow, big underbite with two ice tusks
def f_head(p):
    x=np.abs(p[:,0]);q=np.stack([x,p[:,1],p[:,2]],1);d=ell(p,(0,-.12,1.34),(.36,.32,.30));d=smin(d,ell(p,(0,-.36,1.24),(.235,.15,.135)),.07);d=smin(d,cone(q,(.045,-.415,1.445),(.235,-.345,1.505),.040,.046),.035);d=smin(d,sphere(p,(0,-.50,1.36),.068),.03);return d
def p_head(q,N,Nw,ao,cv):
    c=fur(q,N,Nw,np.maximum(ao,.4),cv,4,base=.04,row=.13,cen=(0,-.1));L,_=light(Nw,np.maximum(ao,.55),cv,q,5);x=np.abs(q[:,0]);f=ln((np.stack([x,q[:,1],q[:,2]],1)-A(0,-.44,1.31))/A(.265,.24,.185));z=np.abs((np.arctan2(q[:,0],q[:,2]-1.31)*4)%1-.5)*2;m=ss(1.02,.90,f+.10*z);c=mix(c,ramp(L+.10,*SKB),m)
    br=ss(.052,.040,np.abs(q[:,2]-1.438-.30*x))*ss(.255,.235,x)*(q[:,1]<-.38);c=mix(c,ramp(L+.1,*FUR),br);nz=ss(.092,.080,ln(q-A(0,-.51,1.36)));c=mix(c,ramp(L+.0,'#2a1a5a','#5a3a8c','#a878c0'),nz)
    gz=1.235-.9*x*x;c=mix(c,'#141a50',ss(.018,.010,np.abs(q[:,2]-gz))*ss(.185,.17,x)*(q[:,1]<-.42));c=mix(c,'#ff7a9a',ss(.055,.02,np.hypot(x-.20,q[:,2]-1.30))*m*.45)
    e=np.hypot((x-.122),(q[:,2]-1.380)*.95);fr=(q[:,1]<-.30);c=mix(c,'#0c1040',ss(.068,.062,e)*fr);c=mix(c,'#ffe9a8',ss(.058,.052,e)*fr*ss(1.432,1.424,q[:,2]+.35*(x-.11)));c=mix(c,'#0c1040',ss(.030,.025,np.hypot(x-.116,q[:,2]-1.374))*fr);c=mix(c,ramp(L+.1,*FUR),br);return mix(c,ramp(L+.0,'#2a1a5a','#5a3a8c','#a878c0'),nz)
part('head',f_head,((-.44,-.64,.98),(.44,.28,1.72)),.02,480,None,p_head,[(TB,'head')],1.3)
def p_ice(q,N,Nw,ao,cv): return ramp(.50+.32*Nw[:,2]-.16*Nw[:,0]+.22*(noise(q,.09)-.5),*ICE)
part('tusk',mesh=tube(bez([(.125,-.47,1.19),(.15,-.53,1.27),(.135,-.525,1.39)],4),np.array([.045,.038,.024,.003]),5,True),paint=p_ice,inst=[(TB,'head'),(TB@MIR,'head')],w=.6,ao=False,sharp=40)
# ---------------------------------------------------------------- knitted bobble hat
HM=TB@tr(0,-.09,1.50)@rot('x',-10)@rot('y',6)
def p_hat(q,N,Nw,ao,cv):
    L,_=light(Nw,np.maximum(ao,.5),cv,q,7);a=np.arctan2(q[:,0],-q[:,1]);kn=np.abs((a*9/PI*1.5)%1-.5)*2;row=np.abs(((q[:,2]+.02*kn)/.05)%1-.5)*2;c=ramp(L+.03+.14*(row-.5)+.08*(kn-.5),*RED);z=q[:,2];cu=ss(.115,.105,z);c2=ramp(L+.04+.22*(kn-.5),*FUR);c=mix(c,c2,cu);zg=np.abs((a*6/PI)%1-.5)*2;return mix(c,'#fff4e0',ss(.022,.014,np.abs(z-.185-.045*(zg-.5)))*.95)
part('hat',mesh=lathe([(.30,-.01),(.335,.02),(.335,.09),(.305,.115),(.285,.17),(.21,.27),(.10,.335),(.001,.35)],16),paint=p_hat,inst=[(HM,'head')],w=1.,ao=False)
def pom(): r=np.random.default_rng(1);m=ball(.095,8,5);m[0][:]*=(1+.14*(r.random(len(m[0]))-.5))[:,None];return m
part('pom',mesh=pom(),paint=pf,inst=[(HM@tr(0,0,.40),'pom')],w=.6,ao=False)
# ---------------------------------------------------------------- scarf
def p_sc(q,N,Nw,ao,cv): L,_=light(Nw,np.maximum(ao,.5),cv,q,8);a=np.arctan2(q[:,0],-q[:,1]);st=ss(.6,.75,np.abs((a*5/PI)%1-.5)*2);return mix(ramp(L+.05+.10*np.sin(q[:,2]*120),*RED),ramp(L+.1,*FUR),st)
part('scarf',mesh=mv(tr(0,-.06,1.12)@rot('x',8),ring(.365,.085,16,6,.85)),paint=p_sc,inst=[(I4,'chest')],w=.8,ao=False)
ST=[(.22,-.40,1.08),(.27,-.55,.96),(.30,-.60,.74),(.31,-.57,.55)];stc=bez(ST,6)
def stail():
    V=[];Fc=[];
    for i,c_ in enumerate(stc):
        w=.085+.02*i/5
        for dx,dy in((-w,0),(0,-.03),(w,0),(0,.02)): V.append((c_[0]+dx,c_[1]+dy,c_[2]+.02*dx))
    for i in range(5):
        for k in range(4): a=i*4+k;b=i*4+(k+1)%4;Fc+=[(a,b+4,b),(a,a+4,b+4)]
    Fc+=[(20,22,21),(20,23,22)];return np.array(V),np.array(Fc)
part('sctail',mesh=stail(),paint=lambda q,N,Nw,ao,cv:mix(ramp(.52+.2*Nw[:,2]+.10*np.sin(q[:,2]*110)+.1*(q[:,1]<-.5),*RED),ramp(.62+.1*np.sin(q[:,2]*110),*FUR),np.maximum(ss(.5,.65,np.abs((q[:,2]/.17)%1-.5)*2)*(q[:,2]>.66),ss(.62,.60,q[:,2]))),inst=[(I4,lambda V:{'chest':ss(.98,1.06,V[:,2]),'sc1':1-ss(.98,1.06,V[:,2])})],w=.8,ao=False,sharp=70)
# ---------------------------------------------------------------- stumpy legs, blue toes
HIP=(.24,.02,.36);AN=(.27,.0,.13);KN=(.265,-.03,.24)
part('leg',lambda p:limb(p,HIP,KN,AN,.19,.175,.15),bbx(HIP,KN,AN,m=.24),.026,90,None,lambda q,N,Nw,ao,cv:fur(q,N,Nw,np.maximum(ao,.3),cv,9,row=.13,cen=(.26,0)),[(I4,segw([('leg1L',HIP,KN),('leg2L',KN,AN)],4)),(MIR,segw([('leg1R',mx(HIP),mx(KN)),('leg2R',mx(KN),mx(AN))],4))],.6)
def f_foot(p):
    d=ell(p,(.28,-.12,.09),(.17,.24,.10));
    for k in(-1,0,1): d=smin(d,sphere(p,(.28+k*.105,-.32+.03*abs(k),.075),.072),.03)
    return smax(d,-p[:,2],.02)
part('foot',f_foot,((.04,-.45,-.03),(.54,.18,.24)),.02,150,None,lambda q,N,Nw,ao,cv:mix(ramp(light(Nw,np.maximum(ao,.4),cv,q,10)[0]+.10,*SKB),fur(q,N,Nw,np.maximum(ao,.4),cv,11,row=.1,cen=(.28,-.1)),ss(-.20,-.14,q[:,1]+.05*(noise(q,.06)-.5))),[(I4,'footL'),(MIR,'footR')],.75)
# ---------------------------------------------------------------- the ice cannon (local: +z = out of the muzzle), on his right shoulder
CO=np.array((-.50,.04,1.25));CM=frame_z(CO,(-.03,-1,.24))
def cannon():
    rows=[(.001,-.52),(.13,-.50),(.205,-.40),(.225,-.24),(.17,-.18),(.165,.20),(.185,.40),(.25,.58),(.265,.68),(.20,.70),(.15,.60),(.13,.42),(.001,.40)];V,Fc=lathe(rows,7,.2);r=np.random.default_rng(6);V[14:56]+=r.normal(size=(42,3))*.007;return V,Fc
def p_can(q,N,Nw,ao,cv):
    p=xf(np.linalg.inv(CM),q);z=p[:,2];rh=np.hypot(p[:,0],p[:,1]);L=.46+.30*Nw[:,2]-.12*Nw[:,0]+.24*(fbm(q,.16,5)-.5);c=ramp(L,*ICE);vn=np.abs(noise(q,.13,3)-.5);c=mix(c,'#f4ffff',ss(.035,.012,vn)*.65);ins=ss(.60,.52,z)*ss(.17,.155,rh)*(z>.38);c=mix(c,'#0c2a7a',ins*.8);return c
part('cannon',mesh=mv(CM,cannon()),paint=p_can,inst=[(I4,'cannon')],w=1.1,ao=False,sharp=28)
part('bands',mesh=mv(CM,join([mv(tr(0,0,z),ring(r_,.026,10,5,1.4)) for z,r_ in((-.10,.170),(.24,.172))])),paint=lambda q,N,Nw,ao,cv:brass(q,N,Nw,ao,cv,base=.16,verd=1),inst=[(I4,'cannon')],w=.5,ao=False)
part('core',mesh=mv(CM@tr(0,0,.50),lathe([(.001,-.10),(.10,-.03),(.115,.04),(.001,.20)],6)),inst=[(I4,'core')],mat='frost',ao=False)
part('spikes',mesh=join([mv(CM@frame_z(np.array((np.sin(a)*.19,-np.cos(a)*.19,z)),(np.sin(a),-np.cos(a),-.7)),lathe([(.05,-.03),(.001,.18)],4)) for a,z in((.2,-.34),(1.5,-.36),(-1.0,-.33),(2.7,-.35),(-2.2,-.34))]),paint=p_ice,inst=[(I4,'cannon')],w=.6,ao=False,sharp=40)
# spare icicles strapped on his back
QV=[((.18,.40,.98),(.35,.55,1.),.50),((.30,.34,.94),(.75,.45,1.),.40),((.05,.44,.97),(.0,.65,1.),.56),((.17,.47,.86),(.3,1.,.9),.44)]
part('ammo',mesh=join([mv(frame_z(o,n),lathe([(.001,-.16),(.055,-.10),(.075,.0),(.05,l*.55),(.001,l)],5)) for o,n,l in QV]),paint=p_ice,inst=[(I4,'chest')],w=.8,ao=False,sharp=40)
part('strap',mesh=tube([(-.30,-.34,1.08),(.04,-.505,.94),(.40,-.36,.84),(.56,-.02,.84),(.42,.36,.90),(.12,.52,.92)],.045,5,True,.45),paint=lambda q,N,Nw,ao,cv:ramp(.45+.35*Nw[:,2],*LEA),inst=[(I4,'chest')],w=.6,ao=False)
# ---------------------------------------------------------------- arms
SL=(.44,-.06,1.00);WL=(.62,-.36,.66);LA=(.29,.29);EL=tuple(reach(SL,WL,*LA,(1,.6,-.2)))
SR=(-.43,-.08,.98);WR=tuple(xf(CM,np.array([[.02,.225,.12]]))[0]);RA=(.26,.28);ER=tuple(reach(SR,WR,*RA,(-1,.3,-.8)))
def arm(S,E,W,nm):
    S,E,W=[np.array(v,float) for v in(S,E,W)];part('arm'+nm,lambda p:limb(p,S,E,W,.155,.145,.135,.06),bbx(S,E,W,m=.23),.024,120,None,lambda q,N,Nw,ao,cv:fur(q,N,Nw,np.maximum(ao,.3),cv,12,row=.12,cen=(S[0],S[1])),[(I4,segw([('arm1'+nm,S,E),('arm2'+nm,E,W)],4))],.75)
arm(SL,EL,WL,'L');arm(SR,ER,WR,'R')
def f_mit(p): 
    d=ell(p,(.10,0,0),(.135,.12,.125))
    for k in(-1,0,1): d=smin(d,sphere(p,(.205,.0,k*.075),.056),.03)
    return smin(d,cone(p,(.05,-.05,.07),(.12,-.12,.13),.05,.044),.03)
part('hand',f_mit,((-.07,-.22,-.2),(.32,.18,.24)),.018,140,None,lambda q,N,Nw,ao,cv:ramp(light(Nw,np.maximum(ao,.5),cv,q,13)[0]+.10,*SKB),[(frame(WL,np.array(WL)+(-.12,-.6,.1)),'handL'),(frame(WR,np.array(WR)+(-.02,-.3,.55),up=(-1,0,0)),'handR')],.75,ao=False)
# ================================================================ bones
b=C.bone;b('root',None,(0,0,0));b('hips','root',(0,.02,.36));b('chest','hips',(0,.04,.80));b('jelly','hips',(0,.02,.64));b('head','chest',(0,-.04,1.14));b('pom','head',(HM@np.array([0,0,.30,1]))[:3]);b('sc1','chest',(.23,-.46,1.03));b('cannon','chest',CO);b('core','cannon',(CM@np.array([0,0,.46,1]))[:3])
for s,S,E,W in(('L',SL,EL,WL),('R',SR,ER,WR)): b('arm1'+s,'chest',S);b('arm2'+s,'arm1'+s,E);b('hand'+s,'arm2'+s,W)
for s,f in(('L',lambda v:tuple(v)),('R',mx)): b('leg1'+s,'hips',f(HIP));b('leg2'+s,'leg1'+s,f(KN));b('foot'+s,'leg2'+s,f(AN))
C.ik={'L':('leg1L','leg2L','footL',(.2,-1,0)),'R':('leg1R','leg2R','footR',(-.2,-1,0)),'AR':('arm1R','arm2R','handR',(-1,.3,-.8))};C.hold={'AR':'cannon'}
C.aimref={'arm1L':'chest','arm2L':'chest','handL':'chest'};C.dirs={'handL':(-.12,-.6,.1)}
C.spr=[('pom',(HM@np.array([0,0,.46,1]))[:3],3.4,.14,30),('sc1',(.31,-.57,.55),2.0,.2,40)]
dl=np.array(EL)-SL;dl2=np.array(WL)-EL
def P_(t,r,chest,head,can,ct,jel,armL,foot,core=1.): a1,a2=armL;return {'hips':dict(t=t,r=r),'chest':chest,'head':head,'cannon':dict(r=can,t=ct),'jelly':dict(s=(1+jel*.5,1+jel*.5,1-jel)),'core':dict(s=core),'aim':{'arm1L':(a1,0),'arm2L':(a2,0),'handL':(a2,0)},'foot':foot}
Z0={'L':((0,0,0),0),'R':((0,0,0),0)}
def idle(f,n=72):
    u=f/n;w=w_*u;s2=s_(2*w);lk=ss(.45,.55,u)*(1-ss(.80,.90,u))
    return P_((.02*s_(w),0,-.01+.012*s2),(0,1.5*s_(w),0),(2*s2,1.5*s_(w+.6),0),(-2*s2+6*lk,4*s_(w),12*s_(w)*(1-lk)-16*lk),(2.5*s_(2*w-.6),0,2*s_(w)),(0,0,.015*s_(2*w-.9)),.045*s_(2*w-.4),(dl+(.02*s_(w),0,.03*s2),dl2+(0,0,.05*s_(2*w-.8))),Z0,1+.12*s_(4*w))
def walk(f,n=30):
    u=f/n;w=w_*u;a=gait(u,.15,.12);b_=gait(u+.5,.15,.12);r=s_(w+.9)
    return P_((-.06*r,0,.0+.03*c_(2*w+2.2)),(2,-9*r,6*c_(w)),(3,5*s_(w+.5),-9*c_(w)),(2*s_(2*w),7*s_(w+.2),3*c_(w)),(4*s_(2*w+.5),4*s_(w),0),(0,0,.03*s_(2*w+.4)),.06*s_(2*w+2.8),(dl+(0,.28*c_(w),.05),dl2+(0,.10*c_(w),.10)),{'L':((0,a[0],a[1]),a[2]),'R':((0,b_[0],b_[1]),b_[2])},1.)
def run(f,n=17):
    u=f/n;w=w_*u;a=gait(u,.24,.20,.42,34,20);b_=gait(u+.5,.24,.20,.42,34,20);r=s_(w+1.)
    return P_((-.06*r,-.03,.05+.07*c_(2*w+1.9)),(9,-10*r,9*c_(w)),(6,6*s_(w+.6),-14*c_(w)),(-9+5*s_(2*w+.6),9*s_(w+.2),4*c_(w)),(-4+8*s_(2*w+.9),6*s_(w),0),(0,0,.05*s_(2*w+.8)),.11*s_(2*w+3.),(dl+(.10,.40*c_(w),.32),dl2+(.12,.15*c_(w),.34)),{'L':((0,a[0],a[1]),a[2]),'R':((0,b_[0],b_[1]),b_[2])},1.)
FIRE=30;N_=52
_h=pw( # hips t(3) rx, chest rx rz, head rx, cannon rx, cannon y z, jelly, core, armL lift
 (0,0,0,-.01,0,0,0,0,0,0,0,0,1.,0),(8,.02,-.03,-.06,5,4,4,2,6,0,-.02,.08,.9,.3),(20,.02,.05,-.09,-5,-5,6,6,-10,.03,.0,.10,1.5,.8),(FIRE-2,.02,.08,-.11,-9,-8,6,10,-16,.06,.0,.13,2.0,1.),(FIRE,.02,.10,-.10,-10,-9,6,10,-17,.06,.0,.12,2.1,1.),(FIRE+2,.02,.30,.04,-24,-13,-6,-16,-34,.26,.03,-.14,.25,1.5),(FIRE+5,.02,.28,-.10,-18,-8,-4,-6,-20,.20,-.02,.18,.35,1.1),(41,.01,.12,-.05,-5,0,-2,4,2,.08,-.03,-.06,.7,.4),(48,0,.02,-.01,1,1,0,0,2,.0,0,.03,1.,.05),(N_,0,0,-.01,0,0,0,0,0,0,0,0,1.,0))
def attack(f):
    h=_h(f);k=h[12];sh=ss(12,28,np.float64(f))*(f<FIRE)*1.;y=s_(f*2.7);sl=float(ss(FIRE,FIRE+3,np.float64(f))*(1-ss(38,47,np.float64(f))))
    return P_((h[0],h[1],h[2]),(h[3],0,0),(h[4]+.7*sh*y,0,h[5]),(h[6]+1.*sh*y,0,-h[5]),(h[7]+1.2*sh*y,1.2*sh*s_(f*3.9),0),(0,h[8],h[9]),h[10]+.02*sh*y,(dl+k*np.array((.16,-.02,.24)),dl2+k*np.array((-.05,.0,.42))),{'L':((.03*min(k,1),.17*sl,.05*sl*float(bump(f,30,38))),-16*sl),'R':((-.03*min(k,1),.20*sl,0),-12*sl)},h[11])
C.clips={'idle':(idle,72,True),'walking':(walk,30,True),'running':(run,17,True),'attack':(attack,N_,False)}
