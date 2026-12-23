# OLD VINEGAR. Big idea: a cellar barrel that ran away with the vineyard. The barrel itself is split into jagged staves: the top third rides
# up and down on a big wooden press screw, and that is his mouth. Brass tap in the belly, vine arms, grapes for hair, a cork for a nose.
# 1 unit = 1.25 m. He looks down -Y.
from stonekit import *
g=np.random.default_rng(5)
OAK=('#34102c','#7a3030','#c06a34','#eaa552','#ffdc98');BARK=('#2a1238','#64344e','#a4625a','#d49c70','#f6d8a6');SHOOT=('#0c2c34','#1a5c48','#5c9a40','#b4cc58','#f0f0a0')
GRAPE=('#1c0638','#4a1070','#8c2a9c','#cc62b8','#ffc0d8');LEAF=('#0a2a30','#1c5c40','#4f9a3c','#a8cc4c','#f0e88a');BR=('#4a1830','#9a4a20','#e09a24','#ffd048','#fff2a8');WINE=('#22041e','#560a38','#9c1450','#e23a6e');WAX=('#4a0626','#96102e','#dc2a34','#ff6a4c','#ffb894');CORK=('#5a2840','#a06a50','#d8a468','#f6d49a')
glow('wine','#ff2e78',1.1,1.,.35);glow('flame','#ffd27a',1.5,1.,.7)
B=bone;B('root',None,(0,0,0));B('tumble','root',(0,0,1.0));B('hips','tumble',(0,0,.95));B('head','hips',(0,.30,2.10));B('screw','head',(0,0,2.6))
ZC=1.72;HH=1.03;R1=1.0
def rad(z): return R1-.20*np.clip(np.abs((np.asarray(z)-ZC)/HH),0,1.2)**2
SH=(.90,.02,1.78);EL=(1.52,.26,1.28);WR=(1.46,-.42,.66);bones2('arm','hips',SH);bones2('fore','arm',EL,True);bones2('hand','fore',WR,True)
HP=(.42,.04,.84);KN=(.66,-.20,.52);AN=(.58,.04,.20);bones2('thigh','hips',HP);bones2('shin','thigh',KN,True);bones2('foot','shin',AN,True)
for k,s in(('L',1),('R',-1)): ik('arm'+k,'fore'+k,'hand'+k,(s*.8,.75,-.1));ik('thigh'+k,'shin'+k,'foot'+k,(s*.5,-1,.2))
GRIP={'handL':('hips',(1.06,-.34,1.12)),'handR':('hips',(-1.06,-.34,1.12)),'footL':('hips',(.50,-.42,.62)),'footR':('hips',(-.50,-.42,.62))}   # where limbs hold on when he curls up
# ---- staves
NS=18;_g=np.random.default_rng(21);CUTA=2.09+_g.uniform(-.085,.085,NS);CUTB=2.09+_g.uniform(-.085,.085,NS);TOOTH=np.where(np.arange(NS)%2==0,.10,-.10)*(.55+.45*np.cos(np.arange(NS)/NS*2*PI)**2);LOW=.70+_g.uniform(-.02,.03,NS)
def cut(i,u): return (CUTA[i]+TOOTH[i])*(1-u)+(CUTB[i]+TOOTH[i])*u+.035*(1-(2*u-1)**2)*np.sign(TOOTH[i])
def stave(i,top):
    a0=i/NS*2*PI;wd=2*PI/NS*.965;bump_=.010*((i*7)%3-1)
    def fn(u,v):
        z0,z1=((cut(i,u)+.012,2.77) if top else (LOW[i],cut(i,u)-.012));z=z0+(z1-z0)*v;a=a0+(u-.5)*wd;r=rad(z)+bump_-.012*(2*u-1)**2;return pol(a,r,z),np.array([np.sin(a),-np.cos(a),0.])
    return patch(fn,2,2 if top else 5,.085)
def bark_(q,s=1.): return noise(q*A(1,1,.10),.030*s,3)
def p_stave(q,N,Nw,ao,cv):
    a=np.arctan2(q[:,0],-q[:,1])%(2*PI);k=np.floor(a/(2*PI)*NS+.5)%NS;u=(a/(2*PI)*NS+.5)%1;r=hsh(k+3,77);z=q[:,2];rh=np.hypot(q[:,0],q[:,1]);inn=ss(rad(z)-.05,rad(z)-.075,rh)
    L,_=light(Nw,np.maximum(ao,.3),0*ao,q,3,.24);L=L+.10+.30*(r-.5)+.30*(bark_(q)-.5)+.16*(fbm(q*A(1,1,.4),.25,4)-.5)+.12*(1-np.abs(2*u-1))-.05
    c=ramp(L,*OAK);c=np.where((r<.18)[:,None],ramp(L-.03,*BARK),c);kn=spots(q*A(1,1,.7),.5,.015,.04,5,.5);c=mix(c,'#5a2230',kn*.8);c=mix(c,'#ffe2a4',ss(.10,.03,np.minimum(u,1-u))*ss(.45,.8,L)*.6)
    # the cellar's painted seal round the tap: cream ring, wine red inside, nearly rubbed off
    d=np.hypot(np.sin(a)*rad(z),(z-1.42));fr=(np.cos(a)>0)*(1-inn);wear=ss(.62,.50,fbm(q,.16,8));c=mix(c,ramp(L+.16,*PLASTER),fr*wear*ss(.50,.485,d)*ss(.385,.40,d)*.9);c=mix(c,ramp(L-.02,*WAX),fr*wear*ss(.385,.37,d)*.0);c=mix(c,ramp(L+.02,*GREEN),fr*ss(.60,.50,fbm(q,.12,8))*ss(.385,.37,d)*.92);pt=np.abs(((np.arctan2(z-1.42,np.sin(a))/(2*PI)*16)%1)-.5)*2;c=mix(c,ramp(L+.1,*OCHRE),fr*wear*ss(.36,.35,d)*ss(.27,.28,d)*(pt<.5))
    # chalk tally on his left side: four strokes and one across, twice
    au=(a-1.05)*rad(z);v=z-1.62
    for j in range(2):
        o=au-j*.24
        for i in range(4): c=mix(c,'#ffeccc',ss(.013,.007,np.abs(o-i*.045+.02*v))*(np.abs(v)<.095)*(1-inn)*ss(.36,.5,noise(q,.02,4)))
        c=mix(c,'#ffeccc',ss(.013,.007,np.abs(v-(o-.07)*.8))*((o>-.03)&(o<.17))*(1-inn)*ss(.36,.5,noise(q,.02,4)))
    # wine: drips from the mouth, a stain at the bottom
    dr=ss(.52,.66,noise(np.stack([a*6,z*.35,z*0],1).astype(F),1.,3)+.25*ss(1.4,2.05,z)-.12)*ss(1.1,1.9,z)*(z<2.2)*(np.cos(a)>-.35);c=mix(c,ramp(L+.05,*WINE),dr*.62*(1-inn));c=mix(c,ramp(L-.05,*WINE),ss(1.05,.72,z+.12*noise(q,.12))*.55)
    c=mossy(c,q,N*A(1,1,.4),L,-.10,5,.24);e=ss(.02,.05,np.abs(z-2.09))*0;return mix(mix(c,ramp(.22+.5*(z-1.8)+.2*(bark_(q)-.5),*WINE),inn*.92),'#ffdca0',ss(.7,.9,np.abs(N[:,2]))*ss(1.9,2.0,z)*ss(2.32,2.25,z)*.55)
part('staves',mesh=join([stave(i,False) for i in range(NS)]),paint=p_stave,bone='hips',w=1.,ao=False);part('staveup',mesh=join([stave(i,True) for i in range(NS)]),paint=p_stave,bone='head',w=1.15,ao=False)
part('floor',mesh=lathe([(.001,.80),(.74,.80),(.80,.72),(.72,.74),(.001,.74)][::-1],18),paint=p_wood(OAK,-.12,4,(1,.1,1)),bone='hips',w=.6,ao=False)
juice=lathe([(.86,1.86),(.62,1.90),(.30,1.885),(.001,1.91)],18);part('juice',mesh=juice,paint=lambda q,N,Nw,ao,cv:ramp(.52+.8*(noise(q,.16,3)-.5)+.25*np.sin(np.hypot(q[:,0],q[:,1])*22),'#3a0428','#7c0c44','#d0286a','#ff7aa0'),bone='hips',w=.7,ao=False)
# the lid is the press plate: dark grape skins underneath
def p_lid(q,N,Nw,ao,cv):
    b=np.floor(q[:,0]/.19+.5);L=.46+.22*Nw[:,2]+.28*(hsh(b+30,5)-.5)+.28*(noise(q*A(1,.1,1),.03,5)-.5);c=ramp(L,*OAK);c=mix(c,'#3a1230',ss(.012,.005,np.abs((q[:,0]/.19+.5)%1*.19-0))*.8);c=mix(c,ramp(L,*WINE),ss(.1,-.3,N[:,2])*.85);return mossy(c,q,N,L,-.16,8,.25)
part('lid',mesh=lathe([(.001,2.40),(.70,2.40),(.74,2.46),(.755,2.735),(.001,2.75)],18),paint=p_lid,bone='head',w=1.,ao=False)
# hoops
def hoop(z,w=.062,t=.032):
    r0,r1=float(rad(z-w)),float(rad(z+w));o=.012;return lathe([(r0+o,z-w),(r0+o+t,z-w+.01),(r1+o+t,z+w-.01),(r1+o,z+w)],24)
def p_hoop(q,N,Nw,ao,cv):
    a=np.arctan2(q[:,0],-q[:,1]);L=.42+.26*Nw[:,2]-.12*Nw[:,1]+.16*np.sin(a*3+1)**2+.2*(fbm(q,.12,5)-.5);c=ramp(L,*IRON);c=mix(c,ramp(L+.05,'#4a1430','#a2432e','#e8863c'),ss(.52,.64,fbm(q,.14,14))*.8);return mix(c,'#f0e0d8',ss(.028,.018,np.hypot(((a/(2*PI)*9)%1-.5)*2*PI/9,0*a+(q[:,2]*8.0%1-.5)*0))*.0)
part('hoops',mesh=join([hoop(.93),hoop(1.22,.045),hoop(1.90,.045)]),paint=p_hoop,bone='hips',w=.85,ao=False);part('hoopup',mesh=join([hoop(2.32,.040),hoop(2.70)]),paint=p_hoop,bone='head',w=.85,ao=False)
part('rivets',mesh=join([moved(lathe([(.040,0),(.030,.026),(.001,.034)],6),onto(pol(a,float(rad(z))+.045,z),pol(a,1,0))) for z,n,o in((.93,5,.3),(1.22,5,.7),(1.90,5,.2)) for a in np.linspace(-1.5,1.5,n)+o*.2]),paint=METAL(IRON,.22,6),bone='hips',w=.6,ao=False)
part('rivetup',mesh=join([moved(lathe([(.040,0),(.030,.026),(.001,.034)],6),onto(pol(a,float(rad(2.70))+.045,2.70),pol(a,1,0))) for a in np.linspace(-1.5,1.5,5)]),paint=METAL(IRON,.22,6),bone='head',w=.6,ao=False)
# the press screw: a fat wooden thread with a crossbar on top
def screw():
    V=[];Fc=[];seg=10;rows=40;z0,z1=1.75,3.18
    for i in range(rows+1):
        t=i/rows;z=z0+(z1-z0)*t
        for k in range(seg): a=2*PI*k/seg;f=(k/seg-t*8.0+20)%1;V.append(pol(a,.125+.045*(1-abs(2*f-1))**.6,z))
    for i in range(rows):
        for k in range(seg): a=i*seg+k;b=i*seg+(k+1)%seg;Fc+=[(a,b,b+seg),(a,b+seg,a+seg)]
    return np.array(V),np.array(Fc)
part('screw',mesh=screw(),paint=lambda q,N,Nw,ao,cv:mix(ramp(.26+.22*Nw[:,2]+4.2*(np.hypot(q[:,0],q[:,1])-.13)+.24*(noise(q,.05)-.5),*BARK),ramp(.4+3*(np.hypot(q[:,0],q[:,1])-.13),*WINE),ss(2.5,2.3,q[:,2])*.6),bone='screw',w=.8,ao=False)
part('collar',mesh=lathe([(.30,2.65),(.30,2.74),(.24,2.79),(.15,2.79)],12),paint=METAL(BR,.03,9),bone='head',w=.8,ao=False)
part('bar',mesh=join([moved(tube([(-.66,0,0),(-.62,0,0),(-.22,0,.0),(.22,0,.0),(.62,0,0),(.66,0,0)],[.05,.075,.060,.060,.075,.05],7),tr(0,0,3.20)@rot('z',14)@rot('y',5)),lathe([(.001,3.04),(.15,3.06),(.17,3.12),(.17,3.27),(.12,3.33),(.001,3.36)],10)]),paint=p_wood(OAK,.02,11,(.2,1,1),over=lambda c,q,N,L,ao,cv:mix(c,ramp(L,*IRON),ss(.52,.56,np.abs(q[:,0])))),bone='screw',w=.95,ao=False)
# ---- face, on the top staves
def face(a,z,o=0.): r=float(rad(z))+o;M=np.eye(4);n=np.array([np.sin(a),-np.cos(a),0]);M[:3,1]=-n;M[:3,0]=np.cross(-n,(0,0,1));M[:3,2]=(0,0,1);M[:3,3]=pol(a,r,z);return M
EL_=face(.36,2.475,-.055);ER_=face(-.38,2.455,-.055);RL,RR=.235,.200
for k,M in(('L',EL_),('R',ER_)): B('eye'+k,'head',M[:3,3]);B('lid'+k,'head',M[:3,3]);B('brow'+k,'head',M[:3,3]+np.array([0,-.04,.24]))
EP=eyeball(('#5a0a30','#c01858','#ff6a7c'),('#a8743c','#f2d070','#fff4bc'),(.0,-1,.02),40,19,(.24,-1,.48));eyf=lambda p:sphere(p,(0,0,0),.235)
def eyep(q,N,Nw,ao,cv): c=EP(q,N,Nw,ao,cv);v=q/ln(q)[:,None];a=np.degrees(np.arccos(np.clip(-v[:,1],-1,1)));vn=np.abs(((np.arctan2(v[:,0],v[:,2])*2.4+.9*noise(q,.05))%1)-.5);return mix(c,'#d8344a',ss(.10,.02,vn)*ss(44,56,a)*.55)
part('eye',eyf,((-.27,)*3,(.27,)*3),.03,230,None,eyep,[(EL_,'eyeL'),(ER_@sc(RR/RL),'eyeR')],2.2,ao=False)
part('ering',lambda p:ln(np.stack([np.hypot(p[:,0],p[:,2])-.262,p[:,1]-.045],1))-.048,((-.34,-.05,-.34),(.34,.14,.34)),.018,240,None,p_hoop,[(EL_,'head'),(ER_@sc(RR/RL),'head')],1.,ao=False)
f_lid=lambda p:smax(np.abs(ln(p)-.256)-.020,-(p[:,2]*.86+p[:,1]*.5)+.045,.015)
part('elid',f_lid,((-.3,)*3,(.3,)*3),.016,200,None,lambda q,N,Nw,ao,cv:ramp(.50+.22*Nw[:,2]+.45*(bark_(q)-.5)+.12*np.sin(q[:,0]*50),*OAK),[(EL_,'lidL'),(ER_@sc(RR/RL),'lidR')],1.1,ao=False)
# a cork for a nose, dipped in red wax
NM=face(.02,2.22,.0)@rot('x',14)
def f_nose(p): d=cone(p,(0,.10,0),(0,-.24,0),.135,.165);d=smin(d,sphere(p,(0,-.27,.0),.155),.05);return d
part('nose',f_nose,((-.25,-.5,-.25),(.25,.2,.25)),.022,300,lambda p:f_nose(p)+.02*ss(.62,.8,noise(p,.05,3))*ss(-.22,-.1,p[:,1])-.012*ss(-.08,-.14,p[:,1]),lambda q,N,Nw,ao,cv:(lambda L,m:mix(mix(ramp(L+.1,*CORK),'#6a3040',ss(.66,.72,noise(q,.045,3))*.8),ramp(L+.04+.25*ss(.12,.05,np.hypot(q[:,0]+.05,q[:,2]-.09))*ss(-.25,-.35,q[:,1]),*WAX),m))(.44+.32*Nw[:,2]-.12*Nw[:,1]+.1*(noise(q,.06)-.5),ss(-.10,-.13,q[:,1]+.07*(noise(q*A(1,.01,1),.07,5)-.5)*2)),[(NM,'head')],1.4,ao=False)
# mustache: two curled tendrils
def curl(s): t=np.linspace(0,1,16);a=t*2*PI*1.35;r=.17*(1-t)**.8+.03;x=.10+.34*np.minimum(t*2.2,1)-r*np.sin(a)*(t>.35)*.9;z=-.04-.16*np.sin(np.minimum(t*2.2,1)*PI*.6)+r*(1-np.cos(a))*(t>.35)*.9;return tube(np.stack([s*x,-.10-.10*np.sin(t*PI)+.18*t*0,z],1),.052*(1-t)**.75+.016,6)
for s,k in((1,'L'),(-1,'R')): B('stache'+k,'head',tuple(NM[:3,3]+np.array([s*.10,-.08,-.04])));spring('stache'+k,tuple(NM[:3,3]+np.array([s*.55,-.06,-.12])),3.0,.16,22)
def curlpts(s):
    P_=[(.06,-.12,-.05),(.24,-.17,-.15),(.44,-.12,-.17),(.60,.0,-.08),(.64,.06,.06),(.56,.05,.15),(.46,.01,.12),(.46,-.02,.04),(.52,-.02,.03)];c=bez(P_,3) if 0 else np.array(P_);t=np.linspace(0,1,len(c));u=np.linspace(0,1,17);from scipy.interpolate import CubicSpline;return CubicSpline(t,c)(u)*np.array([s,1,1])
part('stache',mesh=tube(curlpts(1),np.linspace(1,.0,17)**.6*.058+.012,6),paint=lambda q,N,Nw,ao,cv:mix(ramp(.44+.3*Nw[:,2]+.3*(noise(q,.04)-.5),*BARK),ramp(.5+.3*Nw[:,2],*SHOOT),ss(.42,.60,q[:,0])),inst=[(tr(*NM[:3,3]),'stacheL'),(tr(*NM[:3,3])@MIR,'stacheR')],w=1.1,ao=False)
# ---- leaves: five points, folded along the middle
def leaf(): P_=[(0,0,0),(.44,.02,.03),(.66,.42,-.04),(.44,.50,.07),(.46,.86,-.05),(.17,.80,.08),(0,1.16,-.10)];V=[(x,y,z) for x,y,z in P_]+[(-x,y,z) for x,y,z in P_[1:-1]]+[(0,.42,-.07)];c=len(V)-1;o=[0,1,2,3,4,5,6,11,10,9,8,7];return np.array(V,float),np.array([(o[i],o[(i+1)%12],c) for i in range(12)])
def p_leaf_(q,N,Nw,ao,cv): x=np.abs(q[:,0]);y=q[:,1];L=.38+.20*Nw[:,2]+.30*(noise(q,.16,3)-.5)+.22*y-.10*ss(.1,.0,x);v=np.minimum(x,np.abs(np.abs(y-.42)-x*.62)*.8);c=ramp(L,*LEAF);c=mix(c,ramp(L+.1,'#7a1430','#d8442e','#ffa040'),ss(.58,.72,noise(q,.30,9)+.20*x));return mix(c,'#f6f0a0',ss(.035,.015,v)*.6)
LF=[]
def putleaf(p,out,s,bn,spin=0): n=np.array(out,float)+np.array([0,0,.55]);LF.append((onto(p,n,s,spin,np.cross(out,(0,0,1)) if abs(out[2])<.9 else (1,0,0)),bn))
def leafat(p,d,s,bn,lift=.5):   # leaf at p, pointing along d, face up
    d=np.array(d,float);d/=np.linalg.norm(d);z=np.array([0,0,1.])*lift+np.array([p[0],p[1],0])*.6;z-=d*(z@d);z/=np.linalg.norm(z);M=np.eye(4);M[:3,1]=d;M[:3,2]=z;M[:3,0]=np.cross(d,z);M[:3,3]=p;LF.append((M@sc(s),bn))
for i,a in enumerate(np.linspace(-2.6,2.6,17)):   # a crown of leaves round the lid, long at the back
    r=.70+.06*(i%2);f=abs(a)<.7;s=g.uniform(.26,.36)*(.82 if f else 1.15);bn='head';leafat(pol(a,r-.10,2.78+.05*(i%2)),pol(a+g.normal()*.3,1,-.25-(.1 if f else .6)*(i%2)),s,bn,.9)
for i in range(22): a=i*2.399;leafat(pol(a,.28+.42*((i*5)%22)/22,2.80+.03*(i%3)),pol(a+g.normal()*.5,1,.22),g.uniform(.27,.38),'head',1.)
for i,a in enumerate(np.linspace(1.2,2*PI-1.2,12)): leafat(pol(a,.80,2.62-.05*(i%2)),pol(a+g.normal()*.25,.5,-1.),g.uniform(.27,.36),'head',.6)
for k,M,s,t in(('L',EL_,1,-10),('R',ER_,-1,14)):   # brows are leaves too
    p=M[:3,3]+np.array([-s*.18,-.20,.20]);LF.append((tr(*p)@rot('y',t)@rot('x',-28)@rot('z',-s*90)@sc3(.30,.36,.36),'brow'+k))
# grapes
def grapes(n=13,seed=2):
    h=np.random.default_rng(seed);ms=[]
    for i in range(n): t=i/n;r=.17*(1-t)**.7+.015;a=i*2.4;ms.append(moved(lathe([(.001,-.085),(.062,-.045),(.080,.012),(.045,.066),(.001,.08)],6),tr(np.cos(a)*r,np.sin(a)*r,-.06-.42*t)@rot('x',h.uniform(-30,30))@sc(h.uniform(.88,1.12))))
    ms.append(tube([(0,0,.10),(.01,0,.0),(0,0,-.12)],[.022,.024,.012],4));return join(ms)
def p_grape(q,N,Nw,ao,cv): L=.36+.34*Nw[:,2]-.12*Nw[:,1]+.5*np.hypot(q[:,0],q[:,1])+.16*(noise(q,.10)-.5);c=ramp(L,*GRAPE);return mix(c,ramp(L*0+.6,*BARK),ss(.02,.05,q[:,2]))
GB=[(pol(1.02,.80,2.66),1.05,'gA','head'),(pol(-1.12,.80,2.68),.95,'gB','head'),(pol(2.1,.80,2.68),1.25,'gC','head'),(pol(-2.2,.80,2.66),1.15,'gD','head'),(pol(3.05,.82,2.70),1.35,'gE','head'),((SH[0]+.12,-.12,SH[2]+.02),.95,'gF','armL'),((-SH[0]-.10,-.14,SH[2]-.02),.85,'gG','armR')];GI=[]
for p,s,b,pa in GB: B(b,pa,p);spring(b,(p[0],p[1],p[2]-.4),1.7,.12,40,.6);d=np.array([p[0],p[1],0]);d/=np.linalg.norm(d);GI.append((tr(*(np.array(p)+d*.10))@sc(s)@rot('z',g.uniform(0,360)),b));[leafat(np.array(p)+d*.06+[0,0,.06],d*.8+np.array([-d[1],d[0],0])*q_+np.array([0,0,-.25]),.27*s,b,.8) for q_ in(-.8,.7)]
part('grapes',mesh=grapes(),paint=p_grape,inst=GI,w=1.,ao=False)
# ---- arms and legs: three vines twisted round each other
def twist(pts,r0,r1,turns,n=16,k=3,sides=5,seed=0):
    c=bez(pts,n);T=np.gradient(c,axis=0);T/=np.linalg.norm(T,axis=1)[:,None];ms=[];h=np.random.default_rng(seed)
    u=np.cross(T[0],(0,0,1.));u/=np.linalg.norm(u);U=[]
    for i in range(n): u=u-T[i]*(u@T[i]);u/=np.linalg.norm(u);U.append(u.copy())
    U=np.array(U);W_=np.cross(T,U)
    for j in range(k): t=np.linspace(0,1,n);a=t*turns*2*PI+j*2*PI/k;R=r0+(r1-r0)*t;ms.append(tube(c+(U*np.cos(a)[:,None]+W_*np.sin(a)[:,None])*(R*.52)[:,None],R*(.66+.10*np.sin(t*9+j*2))*np.where(t>.97,.8,1),sides))
    return join(ms)
def p_vine(q,N,Nw,ao,cv): L=.38+.28*Nw[:,2]-.08*Nw[:,1]+.55*(noise(q*A(1,1,.35),.045,3)-.5)+.20*(fbm(q,.2,7)-.5);c=ramp(L,*BARK);c=mix(c,ramp(L+.08,*SHOOT),ss(.56,.66,fbm(q,.24,12))*.75);return mossy(c,q,N,L,-.19,9,.2)
mid=lambda a,b,t,o=(0,0,0):tuple(np.array(a)*(1-t)+np.array(b)*t+np.array(o))
AP=[(.72,.06,1.80),SH,(1.42,.10,1.76),mid(SH,EL,1.,(.16,.06,.06)),EL,mid(EL,WR,.4,(.05,.0,-.04)),mid(EL,WR,.75),WR]
part('arm',mesh=twist(AP,.185,.150,1.6,18),paint=p_vine,inst=[(I,None),(MIR,'mirror')],w=1.,ao=False,skin=[('armL',(.75,.05,1.80),mid(SH,EL,.92),.25),('foreL',mid(EL,WR,.08),WR,.25)])
HD=frame(WR,np.array(WR)+(-.10,-.72,-.40))@sc(1.15)
def f_hand(p):
    d=ell(p,(.16,0,0),(.26,.24,.17));q=p
    for y,L in((-.17,.46),(.0,.54),(.17,.46)): d=smin(d,horn(q,[(.24,y,.02),(.42,y*1.5,.10),(.24+L*.86,y*1.7,.02),(.24+L,y*1.6,-.16)],.105,.040,6,.03),.05)
    d=smin(d,horn(q,[(.05,-.20,0),(.18,-.42,.02),(.36,-.44,-.05),(.44,-.36,-.12)],.095,.035,5,.03),.05);return d
part('hand',f_hand,((-.2,-.6,-.35),(.95,.45,.35)),.028,460,lambda p:f_hand(p)+.022*(noise(p*A(.35,1,1),.05,3)-.5),lambda q,N,Nw,ao,cv:mix(p_vine(q,N,Nw,ao,cv),ramp(.42+.3*Nw[:,2],*WINE),ss(.50,.74,q[:,0]+.08*(noise(q,.06)-.5))*.65),both(HD,'hand'),1.05)
part('leg',mesh=twist([HP,mid(HP,KN,.6,(.05,-.05,0)),KN,mid(KN,AN,.5),AN],.175,.150,1.1,9),paint=p_vine,inst=[(I,None),(MIR,'mirror')],w=.8,ao=False,skin=[('thighL',HP,KN,.2),('shinL',KN,AN,.2)])
def f_foot(p):
    d=smin(ell(p,(.58,-.02,.15),(.21,.24,.16)),sphere(p,AN,.16),.06)
    for a,L in((-.55,.36),(-.05,.44),(.50,.36),(2.6,.26)): o=np.array([.58,-.05,.12]);e=np.array([np.sin(a),-np.cos(a),0]);d=smin(d,horn(p,[tuple(o),tuple(o+e*L*.6+[0,0,.06]),tuple(o+e*L+[0,0,-.02]),tuple(o+e*(L+.10)+[0,0,-.075])],.105,.035,5,.03),.05)
    return smax(d,-p[:,2]+.005,.03)
part('foot',f_foot,((.05,-.75,-.05),(1.15,.5,.45)),.030,330,None,p_vine,both(I,'foot'),.85)
part('knots',mesh=join([moved(lathe([(.11,-.02),(.10,.05),(.045,.075),(.001,.055)],7),onto(p,n)) for p,n in((mid(SH,EL,.55,(.20,-.02,.10)),(1,-.2,.6)),(mid(EL,WR,.35,(.17,.04,.02)),(1,.2,.2)))]),paint=lambda q,N,Nw,ao,cv:p_vine(q,N,Nw,ao,cv),inst=[(I,'arm'+'L'),(MIR,'armR')],w=.7,ao=False) if 0 else None
for s,k in((1,'L'),(-1,'R')):   # shoots and leaves along the arms
    for t,sp in((.15,1),(.5,-1),(.85,1)): p=np.array(mid(SH,EL,t,(.10,-.08*sp,.14)));p[0]*=s;leafat(p,(s*.6,-.5*sp,.35),.30,'arm'+k,1.)
    for t,sp in((.35,-1),(.7,1)): p=np.array(mid(EL,WR,t,(.10,.02,.12)));p[0]*=s;leafat(p,(s*.8,-.3*sp,.3),.27,'fore'+k,1.)
part('leaves',mesh=leaf(),paint=p_leaf_,inst=LF,w=2.2,ao=False)
# ---- the tap: big, brass, impossible to miss
TZ=1.42;TM=tr(0,-float(rad(TZ))+.02,TZ)@sc(1.22);B('tap','hips',TM[:3,3]);KP=(TM@np.array([0,-.34,.16,1]))[:3];B('tapkey','tap',KP);B('sock_tap','tap',(TM@np.array([0,-.52,-.20,1]))[:3]);B('sock_mouth','head',(0,-.95,2.1));B('flame','head',(-.42-.08,.16,3.20))
YR=rot('x',90)   # lathe axis along -Y
def p_brass(q,N,Nw,ao,cv): L=.40+.36*Nw[:,2]-.16*Nw[:,1]+.14*(fbm(q,.10,3)-.5);c=ramp(L,*BR);return mix(c,ramp(L+.05,'#0d3a4a','#1f8a86','#6fdcb4'),ss(.60,.70,fbm(q,.12,18)+.1*np.clip(-N[:,2],0,1))*.75)
ty=lambda pr,sg,M=I:moved(lathe(pr,sg),M)
part('tap',mesh=join([ty([(.001,-.02),(.20,-.02),(.215,.03),(.16,.07),(.10,.09),(.095,.22),(.13,.25),(.135,.43),(.10,.46),(.001,.47)],12,YR),tube([(0,-.36,0),(0,-.48,-.01),(0,-.53,-.08),(0,-.52,-.19)],[.075,.080,.082,.098],9),ty([(.085,0),(.085,.12),(.055,.15),(.001,.15)],9,tr(0,-.34,.10))]),paint=p_brass,inst=[(TM,'tap')],w=1.5,ao=False)
part('tapkey',mesh=join([tube([(0,0,-.03),(0,0,.12)],.036,7),tube([(-.24,0,.17),(-.17,0,.14),(0,0,.12),(.17,0,.14),(.24,0,.17)],[.062,.044,.046,.044,.062],7)]),paint=lambda q,N,Nw,ao,cv:mix(p_brass(q,N,Nw,ao,cv),ramp(.5+.3*Nw[:,2],*WAX),ss(.16,.18,np.abs(q[:,0]))),inst=[(tr(*KP)@sc(1.45),'tapkey')],w=1.4,ao=False)
part('drop',mesh=ty([(.001,-.10),(.045,-.06),(.040,-.02),(.001,.05)],7,tr(0,-.52,-.24)),inst=[(TM,'tap')],mat='wine',ao=False)
# a candle in a bottle, still burning from the cellar
CM=tr(-.42,.16,2.66)@rot('y',-9)
part('bottle',mesh=ty([(.001,0),(.105,0),(.115,.05),(.115,.20),(.05,.29),(.045,.37),(.06,.38),(.06,.41),(.001,.41)],9),paint=lambda q,N,Nw,ao,cv:mix(ramp(.34+.3*Nw[:,2]-.2*Nw[:,1]+.5*q[:,2],*GREEN),ramp(.6+.3*Nw[:,2],*PLASTER),ss(.50,.56,noise(q*A(1,1,.2),.06,3)+1.1*(q[:,2]-.30))),inst=[(CM,'head')],w=.9,ao=False)
part('candle',mesh=ty([(.050,.40),(.052,.50),(.040,.56),(.001,.55)],7),paint=painter(PLASTER,.2,3,.04),inst=[(CM,'head')],w=.6,ao=False);part('flame',mesh=ty([(.001,.555),(.038,.60),(.034,.655),(.001,.75)],6),inst=[(CM,'flame')],mat='flame',ao=False)
CFG['tone']=(1.,1.10,1.14);CFG['face']=.78
try:
    from vinegar_clips import *
    for c_ in CLIPS.values():
        ks=set(c_['keys'])|set(k for f in range(0,c_['n'],7) for k in (c_['fn'](f) if c_['fn'] else {}))
        for e_,v_ in GRIP.items():
            if {e_+'.h',e_[:-1]+'*.h'}&ks: c_['hold'].setdefault(e_,v_)
except ImportError as e: print('no clips yet',e)
