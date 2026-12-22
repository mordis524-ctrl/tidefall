# THE DROWNED CAPTAIN. Big idea: his hair is a breaking wave and his own ship still sails on top of it.
from bk import *
SKIN=('#052a38','#0c5a5e','#2a9484','#74c8a4','#cdeeca');COAT=('#26062e','#5e0e34','#a81c3a','#de4640','#ff9672');GO=('#43152f','#93452a','#d98a26','#f8c245','#ffeba0');NAVY=('#070a26','#141c52','#26408a','#4c7cbc','#a4cce0');CR=('#5a3452','#a87876','#e6be94','#fce4b8','#fff4da')
WAVE=('#04264a','#0a5a7e','#1c9aa4','#66d4c0','#c8f4dc');FOAM=('#1c6a94','#5cb4c4','#aee4dc','#e6f4e4','#fff6e0');WOOD=('#22091e','#52202c','#8a4430','#c07a42','#eebc7a');LEA=('#1c0a20','#4a2030','#86442e','#c2783e','#f0b87a')
glow('sea','#3af0b8',1.45,1.,.3);glow('lamp','#ffb23c',1.8,1.,.35)
B=bone;B('root',None,(0,0,0));B('hips','root',(0,.05,1.32));B('chest','hips',(0,.0,1.70));B('head','chest',(0,-.12,2.72));B('ship','head',(0,-.05,3.42));spring('ship',(0,-.05,4.6),1.6,.16,14);B('sail','ship',(0,.0,3.75));B('flag','ship',(0,.08,5.02));spring('flag',(0,.62,5.05),2.4,.14,50)
AD=np.array([-.38,.42,.82]);AD/=np.linalg.norm(AD);AFc=np.array([-.9,-.35,-.2]);WR=np.array((-1.30,-.72,1.92));B('weapon','chest',WR);held('weapon',AD,AFc)
SH=(.92,.02,2.36);EL=(1.40,.12,1.78);WL=(1.36,-.72,1.86);bones2('arm','chest',SH);bones2('fore','arm',EL,True);bones2('hand','fore',WL,True);LT=(1.36,-.80,1.70);B('lantern','handL',LT);spring('lantern',(1.36,-.80,.9),1.25,.09,60)
HP=(.36,.05,1.25);KN=(.44,-.10,.72);AN=(.44,.08,.22);bones2('leg','hips',HP);bones2('shin','leg',KN,True);bones2('foot','shin',AN,True)
for k,s in(('L',1),('R',-1)): ik('arm'+k,'fore'+k,'hand'+k,(s*.8,.75,-.35));ik('leg'+k,'shin'+k,'foot'+k,(s*.25,-1,.1))
AL=2.9;HOLD['handR']=('weapon',tuple(WR));TWO={'handL':('weapon',tuple(WR+AD*-.42),(0,-.9,.35))}
# ---- the proud chest and coat
def f_torso(p):
    x=np.abs(p[:,0]);q=np.stack([x,p[:,1],p[:,2]],1);d=smin(ell(p,(0,-.12,2.05),(.82,.64,.66)),ell(p,(0,.02,1.50),(.60,.50,.42)),.30);d=smin(d,ell(q,(.70,.04,2.36),(.34,.36,.30)),.18);return smin(d,cone(p,(0,-.06,2.5),(0,-.12,2.78),.30,.24),.12)
def p_torso(q,N,Nw,ao,cv):
    L,_=light(Nw,np.maximum(ao,.6),cv,q,2);L=L+(fbm(q,.3,2)-.5)*.12;x=np.abs(q[:,0]);z=q[:,2];c=ramp(L,*COAT);front=q[:,1]<-.05;op=.13+.33*ss(1.55,2.45,z)-.10*ss(2.45,2.6,z);inn=ss(op+.012,op-.012,x)*front;ed=ss(.055,.040,np.abs(x-op-.045))*front
    v=ramp(L+.02,*NAVY);v=mix(v,ramp(L+.12,*CR),ss(.02,-.02,x-(.02+.30*ss(1.95,2.5,z))));bt=ss(.045,.034,np.hypot(x-.11,((z+.02)%.19)-.095))*(z<1.98)*(z>1.3);v=mix(v,ramp(L+.3,*GO),bt);c=mix(c,v,inn);c=mix(c,ramp(L+.22,*GO),ed)
    la=ss(.02,-.02,x-op-.09-.20*ss(1.75,2.35,z)*ss(2.52,2.38,z))*(1-inn)*(1-ed)*front*(z>1.7);c=mix(c,ramp(L-.02,*NAVY),la);c=mix(c,ramp(L+.2,*GO),ss(.022,.012,np.abs(x-op-.09-.20*ss(1.75,2.35,z)*ss(2.52,2.38,z)))*front*(z>1.72))
    b2=ss(.05,.038,np.hypot(x-op-.20*ss(1.75,2.35,z)-.0,((z+.05)%.21)-.105))*front*(z>1.85)*(z<2.4);c=mix(c,ramp(L+.35,*GO),b2);return mix(c,ramp(L+.05,*SKIN),ss(2.60,2.66,z))
part('torso',f_torso,((-1.15,-.95,1.0),(1.15,.8,2.95)),.034,900,None,p_torso,skin=[('hips',(0,0,1.25),(0,0,1.50),.5),('chest',(0,-.05,1.85),(0,0,2.4),.6)],w=1.25)
part('collar',mesh=patch(lambda u,v:(lambda a:(np.array([np.sin(a)*(.36+.26*v),.02+np.cos(a)*(.34+.22*v),2.50+.44*v*(1-.35*abs(u*2-1)**3)]),np.array([np.sin(a),np.cos(a),-.2])))((u*2-1)*2.05),12,3,.055),paint=painter(COAT,.05,3,.06,over=lambda c,q,N,L,ao,cv:mix(mix(c,ramp(L,*NAVY),(N[:,0]*q[:,0]+N[:,1]*q[:,1]<0)*1.),ramp(L+.2,*GO),ss(2.84,2.87,q[:,2]+.12*(np.abs(np.arctan2(q[:,0],q[:,1]))/2.05)**3))),bone='chest',w=.9,ao=False)
part('cravat',mesh=join([tube([(x,-.60-.02*i,2.52),(x*1.4,-.76,2.36),(x*1.9,-.80,2.18-.04*i)],[.10,.12,.03],6,flat=.6) for i,x in enumerate((-.14,.14,0))]),paint=painter(CR,.05,4,.06),bone='chest',w=.7,ao=False)
# belt with a compass buckle, sash
bl=lambda z,r:[np.array([np.sin(a)*(.60+r),.01-np.cos(a)*(.52+r),z]) for a in np.arange(24)/24*2*PI]
part('belt',mesh=tube(bl(1.36,.02),.085,6,closed=True,flat=1.),paint=painter(LEA,.02,5,.05),bone='hips',w=.6,ao=False)
part('buckle',mesh=moved(join([lathe([(.20,-.03),(.235,0),(.20,.05),(.16,.03),(.001,.03)],14),slab([(0,.15),(.04,.04),(.15,0),(.04,-.04),(0,-.15),(-.04,-.04),(-.15,0),(-.04,.04)],.08,0,.04)]),tr(0,-.60,1.38)@rot('x',82)),paint=METAL(GO,.12,6),bone='hips',w=.8,ao=False)
# coat tails: 6 swinging panels, open at the front
for i in range(6):
    a0=.62+(i+.5)/6*(2*PI-1.24);hw=(2*PI-1.24)/12*1.12;n=f'coat{i}';B(n,'hips',pol(a0,.52,1.34));spring(n,pol(a0,.92,.55),1.7,.2,30)
    def fn(u,v,a0=a0,hw=hw): a=a0+(2*u-1)*hw*(1+.10*v);r=.56+.46*v**1.1+.03*(1-(2*u-1)**2);return pol(a,r,1.38-v*(.92+.10*abs(np.sin(u*5+a0*3)))),pol(a,1,.35)
    def pc(q,N,Nw,ao,cv,a0=a0,hw=hw,i=i):
        L,_=light(Nw,np.ones(len(q),F),0*q[:,0],q,10+i,.22);r=np.hypot(q[:,0],q[:,1]);out=(N[:,0]*q[:,0]+N[:,1]*q[:,1])>0;v=(1.38-q[:,2])/.98;c=ramp(L+.02-.12*v+(fbm(q,.3,i)-.5)*.16,*COAT);u=np.abs((np.arctan2(q[:,0],-q[:,1])-a0+PI)%(2*PI)-PI)/hw
        c=mix(c,ramp(L-.05,*NAVY),(~out)*1.);c=mix(c,ramp(L+.2,*GO),ss(.80,.84,v)*ss(.93,.89,v)*out);c=mix(c,'#1c5a5e',ss(.86,1.05,v+.15*(noise(q,.10)-.5))*.55);return c
    part(n,mesh=patch(fn,4,4,.05),paint=pc,bone=n,w=.85,ao=False)
part('hipfill',mesh=lathe([(.50,1.40),(.62,1.15),(.52,.95),(.001,.92)],14),paint=painter(NAVY,-.1,7,.05),bone='hips',w=.3,ao=False)
# epaulettes with fringe
part('epau',mesh=join([moved(lathe([(.001,.10),(.24,.08),(.33,.0),(.34,-.06),(.24,-.08),(.001,-.02)],14),tr(.96,.02,2.62)@rot('y',24)),moved(join([tube([pol(a,.31,-.03),pol(a,.37,-.14),pol(a,.36,-.27)],[.038,.044,.022],5) for a in np.linspace(-.2,PI+.2,14)]),tr(.96,.02,2.62)@rot('y',24)@sc3(1,1,1))]),paint=METAL(GO,.08,8),inst=both(I,'arm'),w=.8,ao=False)
# ---- arms
def f_arm(p): return smin(smin(sphere(p,(.92,.02,2.34),.31),cone(p,SH,EL,.28,.23),.1),cone(p,EL,(1.38,-.34,1.82),.23,.24),.08)
part('arm',f_arm,((.5,-.75,1.4),(1.8,.5,2.8)),.032,300,None,painter(COAT,.0,9,.1,.25,aomin=.6),[(I,None),(MIR,'mirror')],.95,skin=[('armL',SH,(1.30,.09,1.90),.3),('foreL',(1.40,.05,1.78),(1.38,-.4,1.82),.3)])
part('cuff',mesh=moved(lathe([(.20,-.16),(.30,-.15),(.40,.10),(.42,.16),(.36,.17),(.22,.10)],14),frame(EL,WL)@tr(.52,0,0)@rot('y',90)),paint=painter(NAVY,.04,11,.05,over=lambda c,q,N,L,ao,cv:mix(c,ramp(L+.2,*GO),ss(-.47,-.50,q[:,1]))),inst=both(I,'fore'),w=.8,ao=False)
def f_fist(p):
    d=ell(p,(-.05,.0,0),(.17,.19,.20))
    for z in(-.14,-.045,.05,.14): d=smin(d,horn(p,[(-.03,-.15,z),(.19,-.19,z),(.23,.02,z*1.02),(.10,.13,z)],.078,.06,6,.02),.022)
    return smin(d,horn(p,[(-.08,.14,.11),(.10,.20,.10),(.19,.10,.06)],.075,.055,5,.02),.02)
def fist(axis,o,tilt): M=np.eye(4);z=np.array(axis,float);z/=np.linalg.norm(z);x=np.array(tilt,float);x-=z*(x@z);x/=np.linalg.norm(x);M[:3,0]=x;M[:3,1]=np.cross(z,x);M[:3,2]=z;M[:3,3]=o;return M@sc(1.12)
part('fist',f_fist,((-.3,-.4,-.32),(.36,.36,.32)),.022,340,None,painter(SKIN,.06,12,.07,.15,aomin=.6),[(fist(AD,WR,(-.2,-1,.2)),'handR'),(fist((0,-.9,.35),WL,(.3,-.3,-1))@np.diag([1,-1,1,1.]),'handL')],1.)
# ---- legs: a sea boot and a spyglass for a peg leg
def f_leg(p): return smin(cone(p,HP,KN,.25,.20),sphere(p,KN,.205),.06)
part('thigh',f_leg,((.05,-.4,.4),(.75,.4,1.6)),.034,130,None,painter(CR,-.12,13,.08,.2,aomin=.5),both(I,'leg'),.6)
def f_boot(p): d=smin(cone(p,(.44,-.06,.62),(.44,.05,.22),.23,.17),ell(p,(.45,-.14,.13),(.19,.33,.14)),.08);d=smin(d,np.maximum(np.abs(np.hypot(p[:,0]-.44,p[:,1]+.07)-.245)-.05,np.abs(p[:,2]-.66)-.09),.03);return smax(d,-p[:,2]+.005,.02)
part('boot',f_boot,((.1,-.6,-.03),(.8,.35,.85)),.026,260,None,painter(LEA,-.02,14,.06,.2,over=lambda c,q,N,L,ao,cv:mix(c,ramp(L+.2,*GO),ss(.035,.025,np.abs(q[:,2]-.27))*(q[:,1]>-.35))),[(I,'footL')],.9)
part('peg',mesh=lathe([(.001,.0),(.135,.0),(.15,.03),(.15,.12),(.115,.14),(.125,.30),(.155,.31),(.155,.37),(.135,.38),(.155,.55),(.19,.56),(.19,.63),(.17,.64),(.22,.80),(.001,.82)],12),paint=METAL(GO,.02,15,lambda c,q,N,L,ao,cv:mix(c,ramp(L,*LEA),((q[:,2]>.385)*(q[:,2]<.55)+(q[:,2]>.145)*(q[:,2]<.30))*1.)),inst=[(tr(-.44,0,0),'footR')],w=.8,sharp=40,ao=False)
# ---- head
HO=np.array([0,-.16,3.0])
def f_head(p):
    x=np.abs(p[:,0]);q=np.stack([x,p[:,1],p[:,2]],1);d=ell(p,(0,-.14,3.02),(.42,.42,.42));d=smin(d,ell(p,(0,-.26,2.80),(.36,.34,.24)),.12);d=smin(d,ell(q,(.24,-.42,2.94),(.13,.12,.11)),.06);d=smin(d,horn(p,[(0,-.50,3.10),(0,-.68,3.02),(0,-.66,2.92)],.075,.115,5,.03),.05)
    d=smin(d,cone(q,(.05,-.52,3.20),(.30,-.44,3.24),.055,.06),.05);return smax(d,-ell(q,(.165,-.555,3.10),(.085,.08,.055)),.03)
part('head',f_head,((-.6,-.95,2.5),(.6,.4,3.5)),.024,650,None,painter(SKIN,.10,16,.08,.2,aomin=.55,over=lambda c,q,N,L,ao,cv:mix(mix(c,'#062038',ss(.11,.06,np.hypot((np.abs(q[:,0])-.165)*.85,(q[:,2]-3.10)*1.2))*(q[:,1]<-.35)*.95),'#e8705a',ss(.16,.04,ln(q-A(0,-.72,2.95)))*.45)),bone='head',w=1.4)
part('eye',lambda p:ell(p,(.165,-.50,3.10),(.070,.055,.044)),((.06,-.6,3.02),(.28,-.4,3.18)),.012,80,None,None,[(I,'head'),(MIR,'head')],mat='sea',ao=False)
foam=lambda sd,k=0.,z0=2.9,z1=3.6:painter(WAVE,.10+k,sd,.07,.18,lambda q,N:.16*np.sin(q[:,0]*13+q[:,2]*15+q[:,1]*11)+.10*N[:,2],over=lambda c,q,N,L,ao,cv:c)
def pf(w0,w1,axis,sd):   # wave colour at the root, foam at the curling tip
    def f(q,N,Nw,ao,cv):
        t=axis(q);s=np.sin(q[:,0]*15+q[:,1]*13+q[:,2]*17);L=.40+.28*N[:,2]-.08*N[:,1]+.10*s+.12*(noise(q,.09,sd)-.5);k=ss(w0,w1,t+.10*(noise(q,.10,sd)-.5)+.03*s);return mix(ramp(L+.02,*WAVE)*1.,ramp(L+.18,*FOAM),k)
    return f
# moustache and sideburns: breaking foam
def ms(s): return tube([(s*.03,-.68,2.86),(s*.16,-.74,2.83),(s*.34,-.70,2.74),(s*.54,-.58,2.72),(s*.68,-.48,2.86),(s*.64,-.46,3.00),(s*.55,-.48,2.95)],[.07,.115,.125,.105,.08,.05,.008],7)
part('tache',mesh=join([ms(1),ms(-1)]),paint=lambda q,N,Nw,ao,cv:ramp(.52+.28*N[:,2]-.10*N[:,1]+.12*np.sin(np.abs(q[:,0])*26+q[:,2]*14),*FOAM),bone='head',w=1.1,ao=False)
part('beard',mesh=join([tube([(x,-.50,2.78),(x*1.15,-.66,2.60),(x*.9,-.70,2.40-.12*(1-abs(x)*4)),(x*.5+.05,-.80,2.30-.14*(1-abs(x)*4))],[.11,.115,.075,.008],6) for x in(-.20,0,.20)]),paint=pf(2.75,2.40,lambda q:-q[:,2]+5.15,17),bone='head',w=.8,ao=False)
# hair: a ring of curling waves the ship sits in
def curl(a,h,out,r,sd=0):   # one breaker, rolling outward from the skull
    c=np.array([0,-.10,0]);d=np.array([np.sin(a),-np.cos(a),0]);up=np.array([0,0,1.]);fr=float(ss(1.35,.75,np.array([abs((a+PI)%(2*PI)-PI)]))[0]);b=lambda o,z:c+d*o*(1-.10*fr)+up*(z+.24*fr*ss(3.7,3.0,np.array([z]))[0]);r=r*(1-.12*fr)
    return tube([b(.30,3.02),b(.42,3.22),b(.44,3.22+h*.6),b(.44+out*.45,3.22+h),b(.44+out,3.22+h*.88),b(.44+out*1.18,3.22+h*.55),b(.44+out*.98,3.22+h*.38)],[r*1.15,r*1.35,r*1.3,r*1.12,r*.85,r*.5,.01],7)
cr=[curl(a,.32+.10*np.cos(a*2+.4)+(.06 if abs(a)<.4 else 0),.30+.06*np.sin(a*3),.150) for a in np.arange(11)/11*2*PI+.0]
part('hair',mesh=join(cr),paint=pf(3.38,3.62,lambda q:q[:,2]*.9+.30*(np.hypot(q[:,0],q[:,1]+.1)-.5)+.34,18),bone='head',w=1.,ao=False)
part('hairb',mesh=join([tube([(x,.22,3.15),(x*1.3,.46,2.86),(x*1.5,.56,2.55),(x*1.7,.74,2.40),(x*1.6,.88,2.52)],[.15,.17,.14,.09,.008],7) for x in(-.26,0,.26)]+[tube([(s*.38,-.12,3.1),(s*.52,-.20,2.90),(s*.52,-.26,2.68),(s*.62,-.34,2.60)],[.11,.12,.08,.008],6) for s in(1,-1)]),paint=pf(2.95,2.55,lambda q:-q[:,2]+5.5,19),bone='head',w=.8,ao=False)
# ---- the ship: prow forward
SZ=3.52
def hull():   # rows along the ship, ring of points each
    V=[];Fc=[];n=9;ys=np.linspace(-1.18,.92,12)
    for j,y in enumerate(ys):
        t=(y+1.18)/2.10;w=.50*np.sin(np.clip(t*.80+.006,0,1)*PI)**.62*(1-.10*t);keel=.30*np.sin(np.clip(t+.02,0,1)*PI)**.5+.05;top=.36+.32*(1-t)**3+.34*ss(.62,.80,np.array([t]))[0]
        for k in range(n):
            u=k/(n-1)*2-1;ang=u*PI/2;V.append((np.sin(ang)*w*(1.10 if abs(u)>.99 else 1),y+(-.18*(top)*(1-t)**4 if abs(u)>.5 else 0),SZ+(top if abs(u)>.99 else -keel*np.cos(ang)**.8+(top*abs(u)**2.4)*.86)))
    m=len(ys)
    for j in range(m-1):
        for k in range(n-1): a=j*n+k;Fc+=[(a,a+1,a+n+1),(a,a+n+1,a+n)]
        a=j*n;b=j*n+n-1;V.append(((V[a][0]+V[b][0])/2,V[a][1],V[a][2]-.10))
    V.append(((0),V[(m-1)*n][1],V[(m-1)*n][2]-.10))
    dk=m*n
    for j in range(m-1): a=j*n;b=j*n+n-1;Fc+=[(a,a+n,dk+j+1),(a,dk+j+1,dk+j),(b,dk+j,dk+j+1),(b,dk+j+1,b+n)]
    c=len(V);V.append((0,ys[-1]+.02,SZ+.2));a=(m-1)*n
    for k in range(n-1): Fc.append((a+k,a+k+1,c))
    Fc+=[(a+n-1,dk+m-1,c),(dk+m-1,a,c)];return np.array(V,float),np.array(Fc)
def p_hull(q,N,Nw,ao,cv):
    z=q[:,2]-SZ;y=q[:,1];t=(y+1.18)/2.10;top=.36+.32*(1-t)**3+.34*ss(.62,.80,t);h=z/np.maximum(top,.1);L,_=light(Nw,np.ones(len(q),F),0*z,q,20,.24);pk=((z+.4)/.085);pl=np.abs((pk%1)-.5)*2;L=L+.02+(np.random.default_rng(2).random(40)[np.clip(pk.astype(int),0,39)]-.5)*.14-.20*ss(.86,1.,pl)+(noise(q*A(1,.3,1),.10)-.5)*.2
    c=ramp(L,*WOOD);deck=N[:,2]>.6;c=mix(c,ramp(L+.10,*LEA),deck*1.);c=mix(c,ramp(L+.04,*COAT),(np.abs(h-.55)<.19)*(~deck)*1.);c=mix(c,ramp(L+.2,*GO),((np.abs(h-.80)<.07)+(np.abs(h-.32)<.045))*(~deck)*1.)
    gp=np.maximum(np.abs(((y+.62)%.30)-.15)/.075,np.abs(h-.55)/.13);ok=(y>-.70)*(y<.50)*(~deck);c=mix(c,ramp(L+.1,*GO),ss(1.35,1.25,gp)*ok);c=mix(c,'#ffb23c',ss(1.0,.9,gp)*ok);return mix(c,ramp(L+.1,*WAVE),ss(.05,-.12,z+.06*np.sin(y*14))*.85)
part('hull',mesh=hull(),paint=p_hull,bone='ship',w=1.25,sharp=50,ao=False)
part('rail',mesh=join([tube([(s*(.535*np.sin(np.clip(((y+1.18)/2.10)*.80+.006,0,1)*PI)**.62*(1-.10*((y+1.18)/2.10))+.02),y-.18*(.36+.32*(1-(y+1.18)/2.10)**3)*(1-(y+1.18)/2.10)**4,SZ+.38+.32*(1-(y+1.18)/2.10)**3+.34*ss(.62,.80,np.array([(y+1.18)/2.10]))[0]) for y in np.linspace(-1.16,.92,12)],.045,5) for s in(1,-1)]+[tube([(0,-1.12,SZ+.40),(0,-1.45,SZ+.62),(0,-1.78,SZ+.80)],[.075,.055,.02],6)]),paint=METAL(GO,.08,21),bone='ship',w=.6,ao=False)
part('figure',mesh=join([tube([(0,-1.10,SZ+.20),(0,-1.34,SZ+.26),(0,-1.46,SZ+.44),(0,-1.40,SZ+.56)],[.10,.12,.09,.03],7),tube([(.05,-1.28,SZ+.32),(.26,-1.16,SZ+.44),(.42,-.98,SZ+.40)],[.05,.075,.01],5,flat=.4),tube([(-.05,-1.28,SZ+.32),(-.26,-1.16,SZ+.44),(-.42,-.98,SZ+.40)],[.05,.075,.01],5,flat=.4)]),paint=METAL(GO,.12,22),bone='ship',w=.6,ao=False)
part('stern',mesh=join([slab([(-.13,.0),(-.02,.0),(-.02,.16),(-.13,.13)],.03),slab([(.02,.0),(.13,.0),(.13,.13),(.02,.16)],.03)]),inst=[(tr(0,.95,SZ+.36)@rot('x',90)@sc3(1.5,1.4,1),'ship')],mat='lamp',ao=False)
part('decklamp',mesh=join([lathe([(.001,-.09),(.075,-.05),(.085,.03),(.04,.10),(.001,.13)],8)]),inst=[(tr(0,.84,SZ+.98),'ship'),(tr(0,-1.30,SZ+.86),'ship')],mat='lamp',ao=False)
part('mast',mesh=join([tube([(0,-.0,SZ+.1),(0,.02,SZ+.9),(0,.08,SZ+1.62)],[.060,.050,.022],7),tube([(-.62,-.03,SZ+1.26),(0,-.05,SZ+1.30),(.62,-.03,SZ+1.26)],[.022,.038,.022],6),tube([(-.76,-.03,SZ+.60),(0,-.05,SZ+.62),(.76,-.03,SZ+.60)],[.022,.038,.022],6),tube([(0,.84,SZ+.62),(0,.84,SZ+.92)],.022,5)]),paint=painter(WOOD,.06,23,.05),bone='ship',w=.6,ao=False)
def sail(u,v):
    w=.58+.16*v;x=(2*u-1)*w*(1-.05*np.sin(v*PI));tear=.10*abs(np.sin(u*7.5+.6))**1.5*(v>.9);b=-.34*np.sin(v*PI*.92)*(1-.55*(2*u-1)**2)-.05;return np.array([x,b,SZ+1.24-.64*v+tear]),np.array([0,-1,.0])
def p_sail(q,N,Nw,ao,cv):
    x=q[:,0];z=q[:,2]-(SZ+.95);L=.56+.22*N[:,2]-.14*N[:,1]*0+.16*np.sin(x*11+z*3)*.5+.18*(fbm(q,.2,4)-.5)-.25*ss(-.18,-.36,z);c=ramp(L,*CR);r=np.hypot(x,z);m=ss(.022,.012,np.abs(r-.215));zz=z-.0
    m=np.maximum(m,ss(.026,.016,np.abs(x))*(np.abs(zz)<.14));m=np.maximum(m,ss(.022,.012,np.abs(np.hypot(x,zz-.02)-.12))*(zz<-.02));m=np.maximum(m,ss(.02,.01,np.abs(zz-.08))*(np.abs(x)<.07));return mix(c,ramp(L-.1,*COAT),m*.9)
part('sail',mesh=patch(sail,8,6,.035),paint=p_sail,bone='sail',w=1.2,ao=False)
part('flag',mesh=patch(lambda u,v:(np.array([.05*np.sin(u*6),.08+.55*u,SZ+1.58-.24*v*(1-.35*u)+.03*np.sin(u*6)]),np.array([1.,0,0])),6,2,.025),paint=painter(COAT,.12,24,.05),bone='flag',w=.6,ao=False)
# barnacles and weed: a little wear
def barn(): seg=7;V,Fc=lathe([(1.,-.15),(.80,.40),(.52,.80),(.34,.70),(.24,.35),(.001,.30)],seg);return V,Fc
p_b=lambda q,N,Nw,ao,cv:mix(ramp(.40+.40*q[:,2]+.15*N[:,0],'#4a2f63','#9a7f9d','#e3cdbd','#fff0d8'),'#4b1640',ss(.42,.30,np.hypot(q[:,0],q[:,1]))*(q[:,2]>.2))
bi=[]
for (x,y,z),s in (((-.62,-.42,2.30),.085),((-.74,-.30,2.38),.06),((-.55,-.52,2.16),.05),((.50,.40,1.95),.09),((.62,.30,2.05),.06),((-.30,.60,2.10),.08)): o,n=snap(f_torso,(x,y,z));bi.append((onto(o,n,s),'chest'))
part('barn',mesh=barn(),paint=p_b,inst=bi,w=1.4,ao=False)
# the ship sits back on the wave with its prow up; the head is a little larger than life
SM=tr(0,.36,.20)@about((0,-.1,3.45),rot('x',-9))@about((0,-.1,3.45),sc(.93));HS=about((0,-.10,2.72),sc(1.24))
for p_ in P.values(): p_['inst']=[((SM if b in('ship','sail','flag') else HS if b=='head' else I)@M,b) for M,b in p_['inst']]
_m=lambda v:tuple((SM@np.array([*v,1]))[:3]);BONES[:]=[(n,p,_m(v) if n in('ship','sail','flag') else v) for n,p,v in BONES];SPR[:]=[(n,np.array(_m(t)) if n in('ship','flag') else t,*r_) for n,t,*r_ in SPR]
CFG['face']=.66;CFG['weapons']=[dict(file='drowned_captain_anchor.glb',bone='weapon',length=AL,grip=-.5+.32,dir=tuple(AD),face=tuple(AFc)),dict(file='drowned_captain_lantern.glb',bone='lantern',length=1.05,grip=.455,dir=(0,0,1),face=(1,0,0))]
# ================================================================ CLIPS
W2=2*PI;Z=(0,0,0);W0=tuple(AD);FC=tuple(AFc)
def wp(*r): return {'weapon.w':[(a[0],a[1]) for a in r],'weapon.d':[(a[0],a[2] if a[2] is not None else W0) for a in r],'weapon.f':[(a[0],a[3] if len(a)>3 and a[3] is not None else FC) for a in r]}
def idle(f):
    n=100;w=W2*f/n;s=np.sin;b=s(2*w);return {'hips.t':(.04*s(w),0,.02*b-.01),'hips':(0,2*s(w),3*s(w)),'chest':(-3+2*b,-2*s(w),-2*s(w)),'head':(2*s(2*w-.8),-2*s(w),12*s(w-.5)),'sail.s':(1+.03*s(2*w),)*3,'handL.w':(.03*s(w),-.03*s(2*w),.06*s(2*w-.6)),'weapon.w':(.03*s(w),0,.04*s(2*w-.8)),'weapon.d':tuple(np.array(W0)+np.array([.03*s(w),.03*s(2*w),0])),'weapon.f':FC,'_wind':(.12*s(w),.10+.08*s(2*w),0)}
clip('idle',100,fn=idle,loop=True,note='chest out, anchor on his shoulder, the ship riding the swell')
def walk(f):
    n=34;w=W2*f/n;s=np.sin;o={'hips.t':(.06*s(w),0,.06*np.cos(2*w)-.03),'hips':(2,5*s(w),7*np.cos(w)),'chest':(-2,-4*s(w),-10*np.cos(w)),'head':(1+2*s(2*w),-3*s(w),4*np.cos(w)),'handL.w':(.03,-.16*np.cos(w),.05*s(2*w)),'weapon.w':(0,.10*np.cos(w),.05*s(2*w)),'weapon.d':tuple(np.array(W0)+np.array([.06*s(w),.06*np.cos(w),0])),'weapon.f':FC,'_wind':(0,.30,0)}
    for k,p in(('L',0),('R',.5)):
        a=(f/n+p)%1;st=.58
        if a<st: o['foot'+k+'.w']=(0,-.27+.54*a/st,0);o['foot'+k]=Z
        else: u=(a-st)/(1-st);e=u*u*(3-2*u);o['foot'+k+'.w']=(0,.27-.54*e,.24*s(PI*u));o['foot'+k]=((22 if k=='L' else 8)*s(PI*u)*(1-1.5*u),0,0)
    return o
clip('walk',34,fn=walk,loop=True,note='a swaggering march, peg leg and boot')
clip('attack',40,{**wp((0,Z,None),(11,(-.10,.45,.55),(-.65,.75,.40),(-.6,-.6,.2)),(15,(.0,-.35,.35),(-1,-.30,.12),(0,-1,0)),(18,(.75,-.62,.0),(-.20,-1,-.02),(1,-.2,0)),(22,(1.25,-.35,-.05),(.85,-.62,.0),(.6,.8,0)),(28,(1.10,-.3,.05),(.75,-.6,.2),(.6,.8,0)),(40,Z,None)),
 'hips':[(0,Z),(11,(0,0,-18)),(18,(4,0,14)),(24,(4,0,24)),(40,Z)],'chest':[(0,Z),(11,(-6,0,-30)),(18,(10,0,18)),(23,(8,0,36)),(28,(6,0,30)),(40,Z)],'head':[(0,Z),(11,(0,0,40)),(18,(0,0,-22)),(23,(0,0,-44)),(40,Z)],'hips.t':[(0,Z),(11,(0,.10,-.05)),(18,(0,-.16,-.10)),(40,Z)],'handL.w':[(0,Z),(11,(-.1,-.1,.1)),(20,(.2,.45,.2)),(40,Z)],'footR.w':[(0,Z),(11,Z),(14,(0,-.14,.14)),(18,(0,-.32,0)),(31,(0,-.32,0)),(36,(0,-.14,.1)),(40,Z)]},hit=17,note='anchor sweep, the melee swing')
Q=24
clip('anchor_throw',56,{**wp((0,Z,None),(9,(-.05,.10,.45),(-.5,.8,.4),(-1,-.2,0)),(18,(.05,.55,.75),(-.35,1,.15),(-1,-.2,0)),(Q-2,(.10,-.25,.95),(-.15,-.35,1),(-1,0,0)),(Q,(.20,-.75,.55),(-.05,-1,.35),(-1,0,0)),(Q+5,(.45,-2.6,.85),(.0,-1,.05),(-1,0,0)),(Q+13,(.70,-4.9,-1.05),(.05,-.75,-.75),(-1,0,0)),(56,(.70,-4.9,-1.10),(.05,-.75,-.78),(-1,0,0))),
 'handR.h':[(0,(1,)),(Q,(1,)),(Q+2,(0,)),(56,(0,))],'handR.w':[(0,Z),(Q,(.20,-.75,.55)),(Q+4,(.35,-.62,.10)),(56,(.38,-.62,.02))],'hips':[(0,Z),(18,(-4,0,-26)),(Q,(8,0,16)),(56,(4,0,14)),],'chest':[(0,Z),(18,(-14,0,-34)),(Q,(18,0,22)),(34,(14,0,20)),(56,(8,0,16))],'head':[(0,Z),(18,(6,0,46)),(Q,(-10,0,-26)),(56,(-6,0,-22))],'hips.t':[(0,Z),(18,(0,.18,-.08)),(Q,(0,-.22,-.16)),(56,(0,-.18,-.14))],
 'footL.w':[(0,Z),(16,Z),(20,(.02,-.25,.24)),(Q-1,(.04,-.46,0)),(56,(.04,-.46,0))],'handL.w':[(0,Z),(18,(.1,-.35,.35)),(Q,(.25,.40,.10)),(56,(.2,.35,.10))]},hit=Q,note='winds up and hurls: leaves his hand at 0.8 s, lands at 1.25 s. The game hides this anchor and flies its own, chain included')
clip('anchor_yank',18,fn=lambda f:{'root':(0,0,0),'hips.t':(0,-.10,.28),'hips':(52,0,0),'chest':(8,3*np.sin(W2*f/18),0),'head':(-46,0,0),'weapon.w':(.55,-1.55,.05),'weapon.d':(-.1,-1,-.25),'weapon.f':(-1,0,0),'handL.h':(1,),'foot*.w':(0,1.05,.62),'foot*':(60,0,0),'footL':(8*np.sin(W2*f/18),0,0),'footR':(-8*np.sin(W2*f/18),0,0),'_wind':(0,1.5,.1)},loop=True,hold=TWO,note='flying in, dragged by the chain (loop while he moves)')
def wr(f): 
    k=max(0,np.sin((f%17)/17*PI))**1.5*(f<51);return {'chest':(-16*k,0,3*np.sin(f*1.7)*k),'hips.t':(0,.12*k,-.05*k),'weapon.w':(.012*np.sin(f*2.2)*k,.02*k,.02*k),'head':(8*k,0,5*np.sin(f*1.3)*k)}
clip('anchor_wrench',78,{**wp((0,(.95,-1.05,-.62),(0,-.55,-.85),(-1,0,0)),(51,(.95,-1.05,-.62),(0,-.55,-.85),(-1,0,0)),(56,(.95,-.55,.35),(0,-1,-.1),(-1,0,0)),(62,(.7,-.1,.75),(-.2,-.1,1),(-1,0,0)),(78,Z,None)),'handL.h':[(0,(1,)),(58,(1,)),(68,(0,)),(78,(0,))],'hips':[(0,(16,0,0)),(51,(12,0,0)),(56,(-14,0,0)),(78,Z)],'chest':[(0,(26,0,0)),(51,(20,0,0)),(56,(-18,0,0)),(64,(-8,0,0)),(78,Z)],'head':[(0,(-14,0,0)),(56,(6,0,0)),(78,Z)],'hips.t':[(0,(0,-.12,-.26)),(51,(0,.02,-.22)),(56,(0,.18,-.06)),(78,Z)],
 'footL.w':[(0,(.05,-.42,0)),(56,(.05,-.42,0)),(66,(0,-.2,.14)),(74,Z),(78,Z)],'footR.w':[(0,(-.05,.20,0)),(66,(-.05,.20,0)),(72,(0,.1,.1)),(78,Z)]},fn=wr,hold=TWO,hit=54,note='three heaves, then it pops free: 2.2 s of free hits')
clip('tide_surge',110,{**wp((0,Z,None),(16,(-.20,-.15,.05),(-.55,.0,.9),None),(66,(-.25,-.10,.95),(-.35,.10,1),None),(72,(.05,-.55,.35),(-.2,-1,.35),(-1,0,0)),(88,(.05,-.50,.25),(-.2,-1,.25),(-1,0,0)),(110,Z,None)),'handL.w':[(0,Z),(16,(-.30,-.10,.10)),(40,(.25,.05,1.15)),(66,(.30,.10,1.45)),(72,(-.10,-.55,.50)),(88,(-.08,-.50,.40)),(110,Z)],'handL':[(0,Z),(66,(40,0,0)),(72,(-20,0,0)),(110,Z)],
 'chest':[(0,Z),(16,(12,0,0)),(66,(-18,0,0)),(72,(18,0,0)),(88,(14,0,0)),(110,Z)],'head':[(0,Z),(16,(10,0,0)),(66,(-16,0,0)),(72,(-4,0,0)),(110,Z)],'hips.t':[(0,Z),(16,(0,0,-.18)),(66,(0,.05,.05)),(72,(0,-.18,-.14)),(88,(0,-.15,-.10)),(110,Z)],'footL.w':[(0,Z),(66,Z),(69,(0,-.2,.18)),(72,(0,-.38,0)),(94,(0,-.38,0)),(102,(0,-.18,.1)),(110,Z)]},fn=lambda f:{'_wind':(0,.25+.6*(20<f<72),.1),'head':(0,5*np.sin(f*.2)*(20<f<66),0)},hit=72,note='draws the sea up slowly, then throws it forward at 2.4 s')
clip('call_the_crew',54,{**wp((0,Z,None),(10,(0,.1,-.15),None),(18,(-.05,-.05,.10),None),(54,Z,None)),'handL.w':[(0,Z),(8,(-.25,-.10,-.35)),(16,(-.05,-.05,1.45)),(22,(.40,.05,1.35)),(28,(-.35,-.1,1.42)),(34,(.40,.05,1.35)),(40,(-.05,-.05,1.35)),(54,Z)],'chest':[(0,Z),(8,(14,0,-10)),(16,(-14,0,8)),(38,(-14,0,0)),(54,Z)],'head':[(0,Z),(8,(10,0,0)),(16,(-20,0,14)),(27,(-20,0,-20)),(38,(-18,0,16)),(54,Z)],'hips.t':[(0,Z),(8,(0,0,-.16)),(16,(0,0,.05)),(54,Z)],'footR.w':[(0,Z),(12,Z),(17,(0,-.04,.26)),(20,Z),(24,(0,-.04,.26)),(27,Z),(31,(0,-.04,.26)),(34,Z),(54,Z)]},hit=16,note='swings the lantern overhead and stamps his peg leg on the deck three times')
def bro(f):
    o={}
    for t in(54,99,144): k=np.exp(-((f-t-3)/5.)**2) if f>=t-8 else 0;o['chest']=np.add(o.get('chest',(0,0,0)),(20*k,0,0));o['weapon.w']=np.add(o.get('weapon.w',(0,0,0)),(0,-.45*k,-.75*k));o['weapon.d']=np.add(o.get('weapon.d',(0,0,0)),(0,-1.9*k,-.7*k));o['hips.t']=np.add(o.get('hips.t',(0,0,0)),(0,-.08*k,-.12*k));o['head']=np.add(o.get('head',(0,0,0)),(-8*k,0,0))
    o['_wind']=(0,.4,.1);return o
clip('broadside',172,{**wp((0,Z,None),(14,(.05,.05,-.10),None),(34,(-.05,-.25,1.35),(-.12,-.05,1),(-1,0,0)),(156,(-.05,-.25,1.35),(-.12,-.05,1),(-1,0,0)),(172,Z,None)),'handL.w':[(0,Z),(34,(-.45,.15,-.25)),(156,(-.45,.15,-.25)),(172,Z)],'chest':[(0,Z),(14,(10,0,0)),(34,(-12,0,0)),(156,(-12,0,0)),(172,Z)],'head':[(0,Z),(14,(6,0,0)),(34,(-14,0,0)),(156,(-14,0,0)),(172,Z)],'hips.t':[(0,Z),(14,(0,0,-.16)),(34,(0,0,.05)),(156,(0,0,.05)),(172,Z)],'footL.w':[(0,Z),(26,Z),(31,(0,-.15,.24)),(36,(.02,-.26,.0)),(158,(.02,-.26,0)),(166,(0,-.12,.1)),(172,Z)]},fn=bro,hit=54,note='anchor to the sky, then three orders to fire: 1.8, 3.3 and 4.8 s')
clip('salute',90,{**wp((0,Z,None),(12,(-.10,.05,-.70),(-.10,.10,1),None),(78,(-.10,.05,-.70),(-.10,.10,1),None),(90,Z,None)),'handL.w':[(0,Z),(10,(.1,-.1,.4)),(18,(-.92,.28,1.42)),(72,(-.92,.28,1.42)),(78,(-.55,-.1,1.35)),(90,Z)],'handL':[(0,Z),(18,(-50,-60,30)),(72,(-50,-60,30)),(90,Z)],'chest':[(0,Z),(18,(-10,0,0)),(72,(-10,0,0)),(90,Z)],'head':[(0,Z),(18,(-8,0,0)),(72,(-8,0,0)),(90,Z)],'hips.t':[(0,Z),(18,(0,0,.06)),(72,(0,0,.06)),(90,Z)],'footL.w':[(0,Z),(10,(.0,0,.12)),(14,(-.12,0,0)),(80,(-.12,0,0)),(85,(0,0,.08)),(90,Z)]},fn=lambda f:{'head':(0,0,1.5*np.sin(f*.2)),'_wind':(.1*np.sin(f*.1),.2,0)},note='stands to attention for his ship: 3 s of free hits')
clip('roar',84,{**wp((0,Z,None),(14,(.1,0,-.20),None),(26,(-.25,-.10,1.15),(-.35,.10,1),None),(58,(-.25,-.10,1.10),(-.35,.10,1),None),(84,Z,None)),'handL.w':[(0,Z),(14,(-.35,-.05,-.1)),(26,(.25,.10,1.05)),(58,(.25,.10,1.0)),(84,Z)],'chest':[(0,Z),(14,(18,0,0)),(26,(-20,0,0)),(58,(-18,0,0)),(84,Z)],'head':[(0,Z),(14,(18,0,0)),(26,(-18,0,0)),(58,(-16,0,0)),(84,Z)],'hips.t':[(0,Z),(14,(0,.05,-.22)),(26,(0,0,.06)),(84,Z)]},fn=lambda f:{'head':(0,0,8*np.sin(f*.4)*(26<f<58)),'chest':(1.5*np.sin(f*1.1)*(26<f<58),0,0),'_wind':(0,.2+.5*(24<f<60),0)},note='entrance: anchor and lantern high, a storm in his sails')
def stun(f):
    w=W2*f/60;s=np.sin;return {'hips.t':(.12*s(w),0,-.16+.03*np.cos(2*w)),'hips':(4,6*s(w),0),'chest':(18,8*s(w-.4),6*np.cos(w)),'head':(16+5*np.cos(w-.9),20*s(w-.8),8*s(w)),'handL.w':(-.05,.15,-.55+.05*s(w)),'weapon.w':(.10,-.02,-.62),'weapon.d':(-.18+.05*s(w),-.28,1),'weapon.f':FC,'footL.w':(.08,0,0),'footR.w':(-.08,.04,0),'_wind':(.3*s(w),0,0)}
clip('stunned',60,fn=stun,loop=True,note='seasick: the ship pitches hard, he leans on the anchor')
