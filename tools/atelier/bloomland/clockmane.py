# CLOCKMANE. Big idea: a lion as big as a barn whose mane is a dandelion. Gold petals first, then a white seed clock of twelve tufts, then bald.
# Dandelion = "lion's tooth": his fangs, the leaves on his spine and the bud on his tail are all dandelion.
# 1 unit = 1.6 m. He looks down -Y. The game turns sets of the mane on and off by the size of bones: petal1..12 (gold), tuft1..12 (seeds, at the hours of a clock).
import sys,os
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../redmoon'))
from stonekit import *
g=np.random.default_rng(17)
COAT=('#4a1c3c','#94432f','#d9803a','#f6b45a','#ffe2a0');CREAM=('#8a4a4c','#d99a72','#fbdcaa','#fff4d8','#fffdf0');GOLD=('#a83a0c','#f08a0c','#ffc414','#ffe432','#fffbb0');LEAF=('#0c3a2c','#1f7040','#55a83a','#a4d84a','#eefa9c');NOSE=('#4a1438','#a03050','#e8647a','#ffb0b0');CLAW=('#7a4a58','#e8c8a0','#fff8e4');SEED=('#5a2a20','#a05a30','#e0a050')
glow('seed','#fffaf0',.55,1.,.62);glow('puff','#fff1c8',.62,1.,.50);glow('dew','#fff2a0',1.1,1.,.6)
B=bone;B('root',None,(0,0,0));B('hips','root',(0,.95,1.60));B('chest','hips',(0,.10,1.64));B('neck','chest',(0,-.72,1.95));B('head','neck',(0,-1.05,2.34))
SH=(.52,-.62,1.62);EL=(.64,-.34,.92);PW=(.62,-.62,.20);bones2('arm','chest',SH);bones2('fore','arm',EL,True);bones2('paw','fore',PW,True)
HP=(.46,1.08,1.50);KN=(.66,.72,.92);FT=(.62,1.22,.20);bones2('thigh','hips',HP);bones2('shin','thigh',KN,True);bones2('foot','shin',FT,True)
for k,s in(('L',1),('R',-1)): ik('arm'+k,'fore'+k,'paw'+k,(s*.35,1,0));ik('thigh'+k,'shin'+k,'foot'+k,(s*.45,-1,.1))
TP=[(0,1.50,1.82),(0,1.92,1.98),(0,2.32,1.92),(0,2.68,1.76),(0,3.02,1.78),(0,3.30,1.98)]
for i in range(5): B(f'tail{i+1}','hips' if i==0 else f'tail{i}',TP[i])
# ---- body
def fur_(q,s=.09,l=.35): return noise(q*A(1,l,1),s,3)
def f_body(p):
    q=p*A(1,1,1);x=np.abs(q[:,0]);s=np.stack([x,q[:,1],q[:,2]],1)
    d=smin(ell(p,(0,.95,1.52),(.60,.74,.58)),ell(p,(0,-.32,1.58),(.72,.84,.74)),.35);d=smin(d,ell(p,(0,.34,1.36),(.56,.85,.50)),.25);d=smin(d,ell(s,(.46,-.52,1.46),(.30,.40,.52)),.16);d=smin(d,ell(s,(.42,1.02,1.32),(.32,.54,.54)),.16)
    return smin(d,cone(p,(0,-.55,1.80),(0,-1.0,2.26),.54,.44),.22)
def coat(q,N,Nw,ao,cv,cream=0.,base=0.):
    L,_=light(Nw,np.maximum(ao,.66),np.clip(cv,-.18,1),q,4,.30);L=L+base+.06+(fur_(q,.07,.22)-.5)*.13+(fur_(q,.03,.3)-.5)*.10+.03+(fbm(q,.45,2)-.5)*.08+.03;c=ramp(L,*COAT);return mix(c,ramp(L+.10,*CREAM),cream) if np.ndim(cream) else c
def p_body(q,N,Nw,ao,cv):
    belly=ss(1.25,.95,q[:,2]+.16*(noise(q,.16,7)-.5)*2)*.9;bib=ss(-.75,-.98,q[:,1])*ss(2.2,1.7,q[:,2]);c=coat(q,N,Nw,ao,cv,np.maximum(belly,bib))
    # meadow on his back: he has slept here a long time
    top=ss(.62,.80,Nw[:,2]+.45*(fbm(q,.30,11)-.5))*ss(-.62,-.35,q[:,1])*ss(.44,.30,np.abs(q[:,0])+.12*(noise(q,.2,3)-.5));L=.42+.30*Nw[:,2]+.40*(noise(q*A(1,.4,1),.05,9)-.5);c=mix(c,'#6a3a28',ss(.0,.5,top)*ss(1.,.5,top)*.5);c=mix(c,ramp(L,*LEAF),top)
    f=spots(q,.13,.012,.026,6,1.);return mix(c,np.where((hsh((q[:,0]*7).astype(int)+90,(q[:,1]*7).astype(int)+90)>.5)[:,None],hexc('#fff6e0'),hexc('#ff8ab0')),f*top)
part('body',f_body,((-1.,-1.7,.6),(1.,1.9,2.9)),.040,2300,lambda p:f_body(p)+.030*(noise(p*A(1,.4,1),.12,3)-.5),p_body,w=1.25,skin=lambda V:segw(V,[('hips',(0,1.5,1.55),(0,.55,1.55),.6),('chest',(0,.05,1.6),(0,-.65,1.65),.7),('neck',(0,-.95,2.05),(0,-1.1,2.3),.42)],6))
f_ruff=lambda p:np.minimum(1,1)
# ---- legs
def stripe(q,N,Nw,ao,cv,z): return coat(q,N,Nw,ao,cv,ss(z,z-.30,q[:,2]+.12*(noise(q,.1,5)-.5)*2))
def f_arm(p): d=smin(cone(p,SH,EL,.33,.25),cone(p,EL,PW,.235,.205),.10);return smin(d,cone(p,(PW[0],PW[1]+.02,.50),(PW[0],PW[1],.26),.20,.25),.08)
part('arm',f_arm,((.05,-1.1,.02),(1.15,.15,2.1)),.032,620,lambda p:f_arm(p)+.026*(noise(p*A(1,1,.4),.09,3)-.5),lambda q,N,Nw,ao,cv:stripe(q,N,Nw,ao,cv,.62),[(I,None),(MIR,'mirror')],1.05,skin=[('armL',SH,EL,.3),('foreL',tuple(np.array(EL)*.8+np.array(PW)*.2),PW,.22)])
def f_thigh(p): d=smin(cone(p,HP,KN,.43,.29),cone(p,KN,FT,.26,.18),.14);return smin(d,cone(p,(FT[0],FT[1],.46),(FT[0],FT[1]-.02,.24),.18,.23),.08)
part('leg',f_thigh,((-.1,.2,.02),(1.2,1.75,2.1)),.034,620,lambda p:f_thigh(p)+.026*(noise(p*A(1,1,.4),.09,3)-.5),lambda q,N,Nw,ao,cv:stripe(q,N,Nw,ao,cv,.55),[(I,None),(MIR,'mirror')],1.05,skin=[('thighL',HP,KN,.4),('shinL',tuple(np.array(KN)*.8+np.array(FT)*.2),FT,.24)])
def f_paw(p):
    d=ell(p,(0,-.06,-.01),(.31,.36,.205))
    for x,y in((-.21,-.30),(-.075,-.39),(.075,-.39),(.21,-.30)): d=smin(d,ell(p,(x,y,-.045),(.095,.145,.125)),.045)
    return smax(d,-p[:,2]-.185,.03)
def p_paw(q,N,Nw,ao,cv): return coat(q,N,Nw,ao,cv,np.clip(ss(.14,-.06,q[:,2]+.1*(noise(q,.08,5)-.5))+ss(-.10,-.25,q[:,1]),0,1),.02)
PM=[(tr(PW[0],PW[1],PW[2])@sc(1.12),'pawL'),(MIR@tr(PW[0],PW[1],PW[2])@sc(1.12),'pawR'),(tr(FT[0],FT[1],FT[2])@sc(1.02),'footL'),(MIR@tr(FT[0],FT[1],FT[2])@sc(1.02),'footR')]
part('paw',f_paw,((-.45,-.7,-.3),(.45,.45,.35)),.024,430,None,p_paw,PM,1.3)
part('claws',mesh=join([tube(bez([(x,y-.10,-.01),(x*1.05,y-.20,.03),(x*1.1,y-.27,-.09)],5),np.array([.045,.045,.036,.022,.004]),5) for x,y in((-.21,-.30),(-.075,-.39),(.075,-.39),(.21,-.30))]),paint=lambda q,N,Nw,ao,cv:ramp(.75+.25*Nw[:,2]-1.6*np.clip(-q[:,1]-.55,0,1),*CLAW),inst=PM,w=.7,ao=False)
# ---- head
HC=np.array([0,-1.32,2.44]);HM=tr(*HC)
def f_head(p):
    x=np.abs(p[:,0]);s=np.stack([x,p[:,1],p[:,2]],1);d=ell(p,(0,.02,.06),(.60,.52,.56));d=smin(d,cone(p,(0,-.20,.20),(0,-.60,.04),.27,.22),.14);d=smin(d,ell(s,(.36,-.18,-.10),(.27,.26,.24)),.14)
    d=smin(d,ell(s,(.155,-.60,-.10),(.205,.20,.165)),.05);d=smin(d,ell(s,(.24,-.36,.30),(.20,.15,.10)),.08)
    d=smax(d,-ell(s,(.245,-.545,.135),(.14,.13,.13)),.05);return smax(d,-box(p,(0,-.55,-.36),(.34,.42,.115),.06),.04)
def p_head(q,N,Nw,ao,cv):
    x=np.abs(q[:,0]);mz=np.clip(ss(.56,.40,np.hypot(x*.85,(q[:,2]+.12)*1.15))*ss(-.34,-.46,q[:,1]),0,1);br=ss(.17,.12,np.hypot((x-.245),(q[:,2]-.33)*1.5))*ss(-.2,-.3,q[:,1]);c=coat(q,N,Nw,ao,cv,np.maximum(mz,br*.85),.05)
    ey=np.hypot((x-.245)*1.,(q[:,2]-.13))/.185;c=mix(c,'#5a1a34',ss(.99,.90,ey)*ss(-.25,-.36,q[:,1])*.9);tear=ss(.040,.018,np.abs(x-.155-.25*np.clip(.02-q[:,2],0,1)*.3))*ss(.06,.0,q[:,2])*ss(-.16,-.04,q[:,2])*ss(-.35,-.45,q[:,1]);c=mix(c,'#7a2a34',tear*.0)
    bl=ss(.17,.05,np.hypot(x-.42,(q[:,2]+.06)))*ss(-.1,-.3,q[:,1]);c=mix(c,'#ff7a6a',bl*.45);fw=ss(.030,.012,np.abs(np.abs(q[:,0])-.05-.10*np.clip(q[:,2]-.34,0,1)))*ss(.30,.36,q[:,2])*ss(.60,.50,q[:,2])*ss(0,-.15,q[:,1]);c=mix(c,'#94432f',fw*.7)
    wh=spots(q,.075,.008,.014,3,1.)*mz*ss(.07,.12,x);c=mix(c,'#7a3a3a',wh*.8);mo=ss(-.20,-.25,q[:,2])*ss(-.10,-.2,q[:,1])*ss(-.1,-.4,N[:,2]);return mix(c,ramp(.35+.3*noise(q,.1),'#3a0a2c','#8a2040','#d84a5a'),mo)
part('head',f_head,((-.8,-1.0,-.7),(.8,.7,.8)),.026,2100,lambda p:f_head(p)+.018*(noise(p*A(1,.5,1),.08,3)-.5),p_head,[(HM,'head')],2.)
B('jaw','head',HC+(0,-.10,-.22))
def f_jaw(p): d=ell(p,(0,-.40,-.375),(.265,.36,.115));d=smin(d,ell(p,(0,-.66,-.36),(.17,.13,.11)),.06);d=smin(d,cone(p,(.26,-.05,-.25),(.20,-.35,-.36),.10,.09),.08);d=smin(d,cone(p,(-.26,-.05,-.25),(-.20,-.35,-.36),.10,.09),.08);return smax(d,-ell(p,(0,-.42,-.255),(.215,.30,.085)),.03)
part('jaw',f_jaw,((-.45,-1.,-.6),(.45,.15,-.1)),.022,560,None,lambda q,N,Nw,ao,cv:mix(coat(q,N,Nw,ao,cv,np.ones(len(q)),-.04),ramp(.45+.3*noise(q,.08),'#4a0c30','#b03048','#f0707a'),ss(.3,.6,N[:,2])*ss(.24,.20,np.abs(q[:,0]))*ss(-.76,-.70,q[:,1])),[(HM,'jaw')],1.5)
part('tongue',mesh=tube(bez([(0,-.18,-.33),(0,-.42,-.27),(0,-.66,-.31)],6),np.array([.10,.13,.14,.13,.10,.05]),7,flat=.4),paint=lambda q,N,Nw,ao,cv:ramp(.55+.3*N[:,2]-ss(.03,.0,np.abs(q[:,0]))*.3,'#8a1c48','#e0506c','#ff9a98'),inst=[(HM,'jaw')],w=.8,ao=False)
fang=lambda x,y,z,l,r,dn:tube(bez([(x,y,z),(x*1.02,y-.02,z+dn*l*.5),(x*.96,y+.02,z+dn*l)],5),r*np.array([1,.95,.75,.45,.06]),6)
part('teethup',mesh=join([fang(s*.17,-.70,-.20,.23,.052,-1) for s in(-1,1)]+[fang(s*x,-.745,-.22,.075,.030,-1) for s in(-1,1) for x in(.04,.10)]+[fang(s*(.235+.02*i),-.60+.12*i,-.21,.10,.038,-1) for s in(-1,1) for i in range(3)]),paint=lambda q,N,Nw,ao,cv:ramp(.62+.3*Nw[:,2]-2.2*np.clip(q[:,2]+.25,0,1),*CLAW),inst=[(HM,'head')],w=1.,ao=False)
part('teethlo',mesh=join([fang(s*.135,-.70,-.31,.15,.042,1) for s in(-1,1)]+[fang(s*.05,-.735,-.31,.06,.028,1) for s in(-1,1)]+[fang(s*(.20+.01*i),-.56+.13*i,-.32,.08,.034,1) for s in(-1,1) for i in range(3)]),paint=lambda q,N,Nw,ao,cv:ramp(.75+.2*Nw[:,2],*CLAW),inst=[(HM,'jaw')],w=1.,ao=False)
f_nose=lambda p:smax(smin(ell(p,(0,-.74,.075),(.155,.10,.085)),ell(p,(0,-.76,.01),(.075,.08,.08)),.05),-np.minimum(sphere(p,(.085,-.835,.045),.030),sphere(p,(-.085,-.835,.045),.030)),.01)
part('nose',f_nose,((-.25,-.95,-.12),(.25,-.55,.22)),.016,240,None,lambda q,N,Nw,ao,cv:mix(ramp(.42+.42*Nw[:,2]+.25*(noise(q,.05)-.5),*NOSE),'#fff0ea',ss(.045,.02,np.hypot(q[:,0]+.06,q[:,2]-.125))*.8),[(HM,'head')],1.6,ao=False)
EYL=HM@tr(.245,-.475,.135)@rot('z',14);EYR=MIR@EYL@MIR;EP=eyeball(('#6a3a06','#e8a010','#fff06a'),('#c88a6c','#fbe6c0','#fffdf2'),(0,-1,-.02),43,19,(.30,-1,.46))
for k,M in(('L',EYL),('R',EYR)): B('eye'+k,'head',M[:3,3]);B('lid'+k,'head',M[:3,3]);B('brow'+k,'head',M[:3,3]+np.array([0,-.06,.19]))
part('eye',lambda p:sphere(p,(0,0,0),.165),((-.2,)*3,(.2,)*3),.022,200,None,EP,[(EYL,'eyeL'),(EYR,'eyeR')],2.4,ao=False)
f_lid=lambda p:smax(np.abs(ln(p)-.184)-.018,-(p[:,2]*.80+p[:,1]*.6)+.035,.012)
part('elid',f_lid,((-.23,)*3,(.23,)*3),.013,190,None,lambda q,N,Nw,ao,cv:mix(ramp(.52+.26*Nw[:,2]+.2*(noise(q,.05)-.5),*COAT),'#4a1430',ss(.045,.02,np.abs(q[:,2]*.80+q[:,1]*.6-.035))*.9),[(EYL,'lidL'),(EYR,'lidR')],1.2,ao=False)
f_brow=lambda p:smin(cone(p,(-.13,0,-.03),(.05,-.02,.035),.050,.068),cone(p,(.05,-.02,.035),(.21,.06,.02),.068,.022),.03)
part('brow',f_brow,((-.25,-.15,-.15),(.3,.2,.15)),.016,130,None,lambda q,N,Nw,ao,cv:ramp(.34+.3*Nw[:,2]+.35*(noise(q*A(.4,1,1),.04)-.5),*GOLD),[(EYL@tr(0,-.075,.19),'browL'),(MIR@EYL@tr(0,-.075,.19),'browR')],1.2,ao=False)
for k,s in(('L',1),('R',-1)): B('ear'+k,'head',HC+(s*.44,-.02,.46))
f_ear=lambda p:smax(ell(p,(0,0,.14),(.21,.12,.23)),-ell(p,(0,-.11,.15),(.135,.095,.155)),.03)
part('ear',f_ear,((-.3,-.25,-.15),(.3,.25,.45)),.020,230,None,lambda q,N,Nw,ao,cv:mix(coat(q,N,Nw,ao,cv,0.),ramp(.5+.3*Nw[:,2]+.4*(noise(q*A(1,1,.3),.04)-.5),'#a03a48','#f0907a','#ffd8b0'),ss(.16,.10,np.hypot(q[:,0],(q[:,2]-.15)*.85))*ss(-.02,-.06,q[:,1])),both(HM@tr(.44,-.02,.44)@rot('y',28)@rot('x',-6),'ear'),1.2,ao=False)
part('whisk',mesh=join([tube(bez([(s*.24,-.66,-.08-.05*i),(s*.52,-.74,-.02-.10*i),(s*.86,-.60,-.06-.17*i)],5),np.array([.014,.013,.011,.008,.002]),3) for s in(-1,1) for i in range(3)]),paint=lambda q,N,Nw,ao,cv:ramp(.8+0*q[:,0],*CREAM),inst=[(HM,'head')],w=.4,ao=False)
# ---- the mane. Its own frame: x = his left, y = up, z = forward. The face of a clock, twelve o'clock on top
TILT=14;MF=tr(0,-1.10,2.46)@rot('x',90-TILT);hour=lambda h:-h*30.
for h in range(1,13):
    a=np.radians(h*30);p=(MF@np.array([np.sin(a)*.62,np.cos(a)*.62,0,1]))[:3];tip=(MF@np.array([np.sin(a)*1.4,np.cos(a)*1.4,0,1]))[:3];B(f'petal{h}','head',p);spring(f'petal{h}',tuple(tip),2.6,.16,13);B(f'tuft{h}','head',p);spring(f'tuft{h}',tuple(tip),1.7,.12,15)
def strap(r0,L,w,z0,lift,curl,n=5,th=.022):   # one flat petal: along +y, a diamond in section, teeth at the end
    V=[];Fc=[];t=np.linspace(0,1,n);W=w*np.interp(t,[0,.25,.75,1],[.55,.92,1.,.72])
    for i in range(n): y=r0+L*t[i]*np.cos(np.radians(lift));z=z0+L*(np.sin(np.radians(lift))*t[i]-curl*t[i]**2);V+=[(-W[i],y,z),(0,y,z+th),(W[i],y,z),(0,y,z-th)]
    for i in range(n-1):
        for k in range(4): a=i*4+k;b=i*4+(k+1)%4;Fc+=[(a,b,b+4),(a,b+4,a+4)]
    e=(n-1)*4;y,z=V[e+1][1],V[e][2];V+=[(-W[-1]*.55,y+w*.75,z-.01),(W[-1]*.55,y+w*.75,z-.01),(0,y+w*.25,z)];c=len(V)-3
    Fc+=[(e,e+1,c+2),(e,c+2,c),(e+3,e,c),(e+3,c,c+2),(e+1,e+2,c+2),(e+2,c+1,c+2),(e+2,e+3,c+1),(e+3,c+2,c+1)];V=np.array(V,float);Fc=np.array(Fc);f=Fc[2];nn=np.cross(V[f[1]]-V[f[0]],V[f[2]]-V[f[0]]);m=V[f].mean(0)-V[:4].mean(0);return V,(Fc if nn@m>0 else Fc[:,::-1])
def p_petal(r0,L,dk=0.):
    def f(q,N,Nw,ao,cv): t=(q[:,1]-r0)/L;l=.16+.62*np.clip(t,0,1.1)+.16*(noise(q*A(1,.12,1),.03,4)-.5)+.10*N[:,2]-ss(.022,.0,np.abs(q[:,0]))*.13+dk;return ramp(l,*GOLD)
    return f
LAY=[(36,.56,.86,.112,-.10,-7,.10,0),(30,.54,.72,.108,.05,14,.06,.5),(24,.52,.50,.092,.17,34,.0,.25)]
for j,(n,r0,L,w,z0,lift,curl,o) in enumerate(LAY):
    ins=[]
    for i in range(n): h=(i+o)/n*12;hh=int(round(h))%12 or 12;ins.append((MF@rot('z',hour(h)+g.normal()*1.6)@rot('x',g.normal()*3.)@sc3(1,g.uniform(.93,1.06),1),f'petal{hh}'))
    part(f'gold{j}',mesh=strap(r0,L,w,z0,lift,curl),paint=p_petal(r0,L,(-.10,-.02,.06)[j]),inst=ins,w=1.5,ao=False)
# the green cup behind it, with leaves curled back
part('cup',mesh=moved(lathe([(.001,-.46),(.42,-.40),(.62,-.16),(.60,.02),(.50,.06)],20),MF),paint=lambda q,N,Nw,ao,cv:ramp(.36+.32*Nw[:,2]+.25*(noise(q,.10)-.5),*LEAF),bone='head',w=.7,ao=False)
def jag(L=1.,w=.24,n=6,bend=.35,cup=.08):   # a dandelion leaf: teeth that point back to the root
    P_=[(0,0)];tt=np.linspace(0,1,n+1)
    for i in range(n): t0,t1=tt[i],tt[i+1];k=np.sin(PI*(.15+.80*(i+.5)/n))**.8;P_+=[(w*k*1.,t0*L+.02*L),(w*k*.34,t1*L-.03*L)]
    P_.append((0,L*1.08));mid=[(0,y) for _,y in P_];V=[];z=lambda x,y:cup*abs(x)/w*1.0-bend*(y/L)**2
    V=[(x,y,z(x,y)) for x,y in P_]+[(-x,y,z(x,y)) for x,y in P_]+[(0,y,z(0,y)-.012) for _,y in P_];m=len(P_);Fc=[]
    for i in range(m-1): Fc+=[(2*m+i,i,i+1),(2*m+i,i+1,2*m+i+1),(2*m+i,m+i+1,m+i),(2*m+i,2*m+i+1,m+i+1)]
    return np.array(V,float),np.array(Fc)
def p_leaf(q,N,Nw,ao,cv): x=np.abs(q[:,0]);L=.34+.22*Nw[:,2]+.34*(noise(q,.12,3)-.5)+1.0*x;c=ramp(L,*LEAF);c=mix(c,'#f2f7b0',ss(.030,.012,x)*.8);return mix(c,ramp(L,'#7a5a1c','#e0a83a','#fff08a'),ss(.72,.95,noise(q,.22,8)+.22*q[:,1])*.7)
LF=[(MF@rot('z',i*360/13+9)@tr(0,.52,-.20)@rot('x',g.uniform(-34,-20))@sc(g.uniform(.72,.92)),'head') for i in range(13)]
for i in range(9):   # the ridge down his back
    y=-.42+i*.235;o,n_=snap(f_body,(0,y,2.6));d=np.array([g.normal()*.35,.9,.62]);d/=np.linalg.norm(d);z=n_-d*(n_@d);z/=np.linalg.norm(z);M=np.eye(4);M[:3,1]=d;M[:3,2]=z;M[:3,0]=np.cross(d,z);M[:3,3]=o-n_*.05;LF.append((M@sc((.42,.55,.62,.66,.62,.58,.52,.46,.40)[i]),'chest' if y<.45 else 'hips'))
part('leaves',mesh=jag(),paint=p_leaf,inst=LF,w=1.5,ao=False)
# little dandelions growing on him
BT=[];
for x,y in((.30,-.18),(-.34,.24),(.28,.72),(-.22,1.12),(-.30,-.40)): o,n_=snap(f_body,(x,y,2.5));BT.append((onto(o+n_*.02,n_+np.array([0,-.2,.5]),g.uniform(.9,1.3)),'chest' if y<.45 else 'hips'))
part('button',mesh=join([tube([(0,0,-.05),(.01,0,.10)],.018,4),lathe([(.03,.09),(.11,.12),(.125,.155),(.07,.185),(.001,.19)],9)]),paint=lambda q,N,Nw,ao,cv:mix(ramp(.4+.3*Nw[:,2],*LEAF),ramp(.45+3.*(np.hypot(q[:,0],q[:,1])-.02)+.3*(noise(q,.03)-.5),*GOLD),ss(.105,.12,q[:,2])),inst=BT,w=.8,ao=False)
# what is under all of it: a bald, dimpled dome
f_bald=lambda p:ell(p,(0,0,0),(.60,.60,.33))
part('bald',f_bald,((-.75,-.75,-.45),(.75,.75,.45)),.030,420,lambda p:f_bald(p)+.02*spots(p,.13,.03,.045,5,1.),lambda q,N,Nw,ao,cv:(lambda d:mix(mix(ramp(.50+.32*Nw[:,2]+.2*(noise(q,.09)-.5),'#7a5a48','#c8b070','#f0e6a8','#fffbe0'),'#8a7a40',ss(.0,.5,d)*ss(1.,.4,d)*.6),'#6a4a34',d*.85))(spots(q,.13,.022,.034,5,1.)),[(MF@tr(0,.02,-.06),'head')],1.3,ao=False)
# ---- seeds: a stalk with a star of down. Eight a tuft, twelve tufts
def seed(R=.30,sp=8,lift=.10):
    ms=[tube([(0,0,-.42),(0,0,0)],[.010,.012],3,False)];V=[(0,0,0)];Fc=[]
    for i in range(sp):
        a=i/sp*2*PI;d=lambda r,b,z:(np.sin(a+b)*r,np.cos(a+b)*r,z);b=len(V);V+=[d(R*.62,-.30,lift*.62),d(R,0,lift),d(R*.62,.30,lift*.62)];Fc+=[(0,b+1,b),(0,b+2,b+1)]
    ms.append((np.array(V,float),np.array(Fc)));return join(ms)
SI=[]
for h in range(1,13):
    for k,(th,da) in enumerate(((52,0),(70,-9),(72,8),(90,0),(91,-14),(108,-7),(110,8),(127,0))):
        a=np.radians(h*30+da);t=np.radians(th);d=np.array([np.sin(t)*np.sin(a),np.sin(t)*np.cos(a),np.cos(t)]);r=(1.12 if th<60 else 1.30)+g.normal()*.03;SI.append((MF@tr(0,0,-.12)@onto(d*r,d,g.uniform(.94,1.12),g.uniform(0,90)),f'tuft{h}'))
part('seeds',mesh=seed(),inst=SI,mat='seed',ao=False)
part('puffs',mesh=(lambda m:(m[0]*np.array([.31,.42,.42]),m[1]))(lathe([(.001,-1.),(.62,-.72),(1.,0),(.66,.70),(.001,1.)],7)),inst=[(MF@tr(0,0,-.10)@rot('z',hour(h))@tr(0,.80,0),f'tuft{h}') for h in range(1,13)],mat='puff',ao=False)
part('pips',mesh=lathe([(.001,-.10),(.030,-.05),(.026,.02),(.001,.06)],5),paint=lambda q,N,Nw,ao,cv:ramp(.5+.4*Nw[:,2],*SEED),inst=[(M@tr(0,0,-.34),b) for i,(M,b) in enumerate(SI) if i%8 in(0,1,2)],w=.4,ao=False)
# ---- tail, with a bud that never opened
part('tail',mesh=tube(bez([(0,1.35,1.70),(0,1.65,1.98),(0,2.1,2.05),(0,2.5,1.72),(0,2.95,1.60),(0,3.34,2.02)],15),np.linspace(.19,.085,15),8),paint=lambda q,N,Nw,ao,cv:mix(ramp(.44+.32*Nw[:,2]+.3*(fur_(q,.07)-.5),*COAT),ramp(.5+.3*Nw[:,2],*LEAF),ss(2.6,3.1,q[:,1]+.2*(noise(q,.1)-.5))),w=.9,ao=False,skin=lambda V:segw(V,[(f'tail{i+1}',TP[i],TP[i+1],.12) for i in range(5)],4))
TM=onto(np.array(TP[5])-np.array([0,.03,.05]),(0,.62,.78),1.25,0,(1,0,0))
part('bud',mesh=join([lathe([(.05,-.08),(.15,.0),(.19,.12),(.15,.28),(.11,.34)],10),lathe([(.10,.28),(.135,.40),(.09,.50),(.001,.54)],10)]),paint=lambda q,N,Nw,ao,cv:mix(ramp(.40+.3*Nw[:,2]+.4*(np.abs(((np.arctan2(q[:,0],q[:,1])/(2*PI)*10)%1)-.5)),*LEAF),ramp(.35+2.2*(q[:,2]-.27),*GOLD),ss(.29,.33,q[:,2]+.03*np.sin(np.arctan2(q[:,0],q[:,1])*10))),inst=[(TM,'tail5')],w=1.1,ao=False)
part('budleaf',mesh=join([moved(jag(.42,.10,3,-.10,.04),rot('z',i*60)@tr(0,.10,.02)@rot('x',(-20,24)[i%2])) for i in range(6)]),paint=p_leaf,inst=[(TM,'tail5')],w=1.,ao=False)
# places for the game
B('sock_mouth','head',HC+(0,-.95,-.24));B('sock_mane','head',(MF@np.array([0,0,.0,1]))[:3]);B('sock_bud','tail5',TP[5]);B('sock_nose','head',HC+(0,-.9,.1))
CFG['tone']=(1.02,1.12,1.16);CFG['face']=.68;CFG['cy']=.4;UNIT=1.6;CFG['json']={'unit':UNIT}
HOLD.update({})
# what the still copy for far away is made of (far.py): part -> triangles kept, or ('lod', mesh, every nth copy). Not named = left out
FAR=dict(body=210,arm=44,leg=44,paw=26,head=170,jaw=20,ear=14,nose=8,tail=26,bud=16,cup=None,gold0=('lod',(np.array([(-.30,.50,-.10),(.30,.50,-.10),(.36,1.05,-.12),(0,1.52,-.18),(-.36,1.05,-.12),(0,.75,-.02)],float),np.array([(0,1,5),(1,2,5),(2,3,5),(3,4,5),(4,0,5)])),2,'#ffc81c'),
 gold1=('lod',(np.array([(-.28,.44,.08),(.28,.44,.08),(.27,.95,.17),(0,1.26,.20),(-.27,.95,.17),(0,.7,.17)],float),np.array([(0,1,5),(1,2,5),(2,3,5),(3,4,5),(4,0,5)])),2,'#ffd62c'),gold2=('lod',(np.array([(-.24,.42,.18),(.24,.42,.18),(.16,.90,.44),(-.16,.90,.44)],float),np.array([(0,1,2),(0,2,3)])),2,'#ffe85a'),
 leaves=('lod',(np.array([(-.2,.25,.05),(.2,.25,.05),(0,1.05,-.35),(0,0,0)],float),np.array([(3,1,0),(0,1,2)])),1),elid=10,brow=8)
FAR_HIDE=('seeds','puffs','pips')
try: from clockmane_clips import *
except ImportError as e: print('no clips yet',e)
