"""Who fights in the Big Ring. Seven bodies in loose parts (no bones): js/ring/bodies.js turns the parts. Front to +z, lowest point at y 0, their own right side is x < 0.
Run: python3 ring_fighters.py [peg quick pinn goat bollard ashgrove nobody]      -> assets/models/blender/redmoon/ring_<id>.glb"""
import sys,subprocess
ALL=['peg','quick','pinn','goat','bollard','ashgrove','nobody'];which=sys.argv[1:] or ALL
if len(which)>1:
    for w in which:
        if subprocess.run([sys.executable,__file__,w]).returncode:sys.exit('failed: '+w)
    sys.exit()
from room_kit import *
W=which[0];rng.seed(5);LN=np.linspace
# ---- paint, in linear light
SKIN=(.98,.62,.44);PALE=(.62,.68,.72);INK=(.05,.035,.09);COAL=(.06,.055,.1);CREAM=(1.12,1.04,.88);STEELB=(.22,.3,.42);RUST=(.5,.2,.09);GOLD=1.25;ROPE_=(.72,.5,.26)
def hx(h,k=1.):c=lin(hexc(h));t=np.array([.93,.75,.5]);return tuple(float(q)*k for q in np.minimum(2.2,c/t))     # a color as it should look on the cream picture
def glow(c,r,cell=GLASS,sq=(1,1,1),at=(.5,.45),n=8,m=5):
    k=len(nodes[cur]['faces']) if False else None;F=__import__('room_kit').g.nodes[__import__('room_kit').g.cur]['faces'];i=len(F);ball(c,r,'glow',n,m,1.,sq)
    for j in range(i,len(F)):m_,P,uv,t,fl,sh=F[j];F[j]=(m_,P,[cell(*at)]*len(P),t,fl,sh)
def limb(P,tint,mat='trim',n=8,caps=True):sweep([(*V(p[:3]),p[3]) for p in P],mat,n,tint,caps)
def fold(f,nu,nv,tint,mat='trim',two=True):surf(f,nu,nv,mat,lambda a,b:(a*1.6,b*.9),tint,two)
def eye(c,r,look=(0,0),white=CREAM,pupil=.52,iris=None,sq=(1,1.1,.6),lid=None):
    x,y,z=c;ball(c,r,'trim',9,6,mul(white,1.25),sq);ball((x+look[0]*r,y+look[1]*r,z+r*.36),r*pupil,'iron',8,5,1.,(1,1.15,.6));glow((x+look[0]*r+r*.2,y+look[1]*r+r*.24,z+r*.68),r*.16)
    if lid:surf(lambda a,b:(x+r*1.13*sin(pi*(a-.5)*1.05)*cos(b*1.2),y+r*.1+r*1.16*sin(b*1.45),z+r*.76*cos(pi*(a-.5)*1.05)*cos(b*1.2)+.004),8,4,'trim',lambda a,b:(a*.2,b*.2),lid)
def hand(c,r,tint,s=1,grip=True):
    x,y,z=c;ball(c,r,'trim',9,6,tint,(1,.95,.85))
    for i in range(4):a=-.55+i*.37;limb([(x+s*sin(a)*r*.3,y-r*.3+i*r*.22,z+r*.6,r*.3),(x-s*r*.15,y-r*.35+i*r*.24,z+r*1.05,r*.29),(x-s*r*.7,y-r*.35+i*r*.23,z+r*.8,r*.24)],tint,n=5) if grip else limb([(x+(i-1.5)*r*.42,y-r*.5,z+r*.2,r*.27),(x+(i-1.5)*r*.52,y-r*1.4,z+r*.4,r*.24),(x+(i-1.5)*r*.5,y-r*2.1,z+r*.75,r*.17)],tint,n=5)
    limb([(x-s*r*.5,y+r*.2,z+r*.3,r*.3),(x-s*r*.95,y+r*.45,z+r*.75,r*.26)],tint,n=5)
def boot(x,y,z,s,tint,h=.3,r=.13,sole=INK):
    lathe([(r*.98,h),(r*1.1,h*.86),(r*.9,h*.55),(r*.92,h*.3)],'trim',9,(x,y,z),tint=tint);ball((x,y+r*.62,z+r*.75),r*1.12,'trim',9,6,tint,(.95,.68,1.55));box((x,y,z+r*.55),(r*1.95,r*.32,r*3.4),'trim',0,.02,sole)
def rivets(P,r=.022,tint=(.5,.55,.7)):
    for p in P:ball(tuple(p),r,'trim',5,3,tint)
def chain(P,r=.05,tint=(.2,.2,.3)):
    P=[V(p) for p in P];L=0
    for i,(a,b) in enumerate(zip(P,P[1:])):
        d=(b-a);m=(a+b)/2;d.normalize();u=d.orthogonal().normalized();v=u.cross(d);u=u if i%2 else v;l=(b-a).length*.72;sweep([(*(m+d*l*cos(t)+u*r*1.5*sin(t)),r*.5) for t in LN(0,tau,9)],'trim',4,tint,False)
def barnacles(pts,r=.04):
    for p in pts:q=V(p);lathe([(r*1.2,0),(r*.7,r*1.1),(r*.45,r*1.1),(r*.35,r*.5)],'trim',6,tuple(q),tint=(.8,.82,.78))
C={}
def out(size=None,**kw):deliver('ring_'+W,[],[0,0],None,dict(body=True,**kw),ao=.7,rays=16,ground=False,light=1.,amb=1.12)

if W=='peg':                                                # PEG TULLY, "Two Pans": as wide as a door, rosy, a wooden spoon in her bun
    BLUE=hx('#3d7fc4');RED=hx('#c8323c')
    node('hip',(0,.62,0))
    fold(lambda a,b:((.40+.17*b+.035*sin(a*tau*9)*b)*sin(a*tau),1.0-.72*b,(.36+.17*b+.035*sin(a*tau*9)*b)*cos(a*tau)),44,7,lambda a,b:mul(BLUE,.75+.35*(.5+.5*sin(a*tau*9))))
    lathe([(.56,.3),(.585,.27),(.56,.24)],'trim',30,(0,0,0),tint=CREAM,ratio=.93)
    node('torso',(0,.98,0),'hip');lathe([(.40,-.02),(.46,.14),(.45,.34),(.36,.52),(.2,.6),(.14,.64)],'trim',22,(0,.98,0),tint=BLUE,ratio=.86)
    lathe([(.415,-.04),(.43,.03),(.41,.1)],'trim',22,(0,.98,0),tint=RED,ratio=.88)
    fold(lambda a,b:((a-.5)*(.62+.2*b),1.36-.98*b,.45+.23*b+.03*sin(b*2.6)-.62*(a-.5)**2*(1.1)),10,10,lambda a,b:mul(CREAM,1.+.06*sin(a*19)))                       # the apron
    for x,y,r in((-.14,1.12,.05),(.17,.86,.07),(.02,.62,.045)):ball((x,y,.45+.23*(1.36-y)/.98+.015-.62*(x/.75)**2),r,'trim',7,4,hx('#c87a3c',.9),(1,.8,.12))
    for s in(-1,1):limb([(s*.2,1.36,.36,.03),(s*.22,1.52,.2,.03),(s*.2,1.58,.0,.03)],CREAM)
    node('head',(0,1.62,.03),'torso');lathe([(.12,1.56),(.12,1.68)],'trim',10,(0,0,.02),tint=SKIN);ball((0,1.82,.04),.215,'trim',14,9,SKIN,(1.06,.98,.95));ball((0,1.73,.13),.13,'trim',10,6,SKIN,(1.15,.7,.8))
    for s in(-1,1):eye((s*.082,1.85,.215),.046,(-s*.12,-.05),iris=1,lid=mul(SKIN,.9));ball((s*.135,1.775,.195),.05,'trim',8,5,hx('#f0705c'),(1,.75,.45));limb([(s*.035,1.94,.235,.01),(s*.085,1.965,.225,.014),(s*.14,1.93,.19,.008)],hx('#7a2f14'));ball((s*.218,1.82,.03),.045,'trim',7,5,SKIN,(.5,1,.8))
    ball((0,1.81,.255),.038,'trim',8,5,hx('#ee8a68'));limb([(-.06,1.735,.235,.008),(0,1.715,.25,.012),(.07,1.745,.23,.008)],hx('#8a2a24'))
    HA=hx('#b8501e');ball((0,1.9,-.02),.225,'trim',14,8,HA,(1.05,.92,1.));[limb([(s*.02,2.09,.13,.05),(s*.13,2.03,.15,.06),(s*.205,1.9,.09,.045)],HA) for s in(-1,1)];ball((0,2.13,-.08),.125,'trim',11,7,HA,(1,.85,1));limb([(-.24,2.2,-.05,.014),(.17,2.1,-.09,.016)],hx('#d8a058'),'wood');ball((.23,2.085,-.1),.045,'wood',8,5,1.7,(1.4,.9,.5))
    for s,n_ in((-1,'R'),(1,'L')):
        node('arm'+n_,(s*.40,1.44,.02),'torso');ball((s*.41,1.43,.02),.145,'trim',10,7,BLUE);limb([(s*.44,1.4,.03,.11),(s*.52,1.22,.08,.1),(s*.53,1.1,.12,.085)],SKIN);lathe([(.135,0),(.14,.05),(.12,.08)],'trim',10,(s*.47,1.24,.05),tint=CREAM)
        node('fore'+n_,(s*.53,1.1,.12),'arm'+n_);limb([(s*.53,1.1,.12,.088),(s*.52,1.0,.26,.095),(s*.5,.98,.38,.07)],SKIN);hand((s*.5,.98,.44),.085,SKIN,s)
        limb([(s*.5,.9,.49,.026),(s*.5,1.22,.5,.03)],hx('#a86a34'),'wood');M=flat((s*.5,1.5,.5));lathe([(.0,0),(.25,0),(.3,.03),(.315,.1),(.3,.1),(.28,.045),(.0,.035)],'trim',20,(0,0,0),tint=(.12,.12,.17)) if False else None
        c=V((s*.5,1.53,.5))                                   # the pan, its flat face to the front
        for i in range(20):
            a,b=tau*i/20,tau*(i+1)/20;P=lambda r,t,z:c+V((r*cos(t),r*sin(t),z))
            for r0,z0,r1,z1,t in((0,.03,.25,.03,(.17,.17,.24)),(.25,.03,.31,-.06,(.26,.26,.34)),(.31,-.06,.33,-.06,(.5,.5,.6)),(.33,-.06,.27,.055,(.13,.13,.19)),(.27,.055,0,.06,(.15,.15,.22))):Q=[P(r0,a,z0),P(r0,b,z0),P(r1,b,z1),P(r1,a,z1)];Q=Q[1:] if r0==0 else Q[:3] if r1==0 else Q;add('trim',Q,None,t,False);add('trim',Q[::-1],None,t)
    for s,n_ in((-1,'R'),(1,'L')):node('leg'+n_,(s*.17,.55,0));limb([(s*.17,.55,0,.1),(s*.18,.2,.01,.09)],CREAM);boot(s*.18,0,0,s,hx('#7a3a20'),.26,.12)
    out()
elif W=='quick':                                            # BARTHOLOMEW QUICK, the Dancing Master: all legs and elbows, a coat with tails, a rose
    MAG=hx('#a81e6e');LIN=CREAM
    for s,n_ in((-1,'R'),(1,'L')):
        node('leg'+n_,(s*.1,1.0,0));limb([(s*.1,1.02,0,.115),(s*.11,.78,.02,.1),(s*.11,.55,.02,.07)],hx('#2c2350'));lathe([(.085,0),(.09,.04),(.078,.07)],'brass',9,(s*.11,.52,.02),tint=1.2)
        node('shin'+n_,(s*.11,.54,.02),'leg'+n_);limb([(s*.11,.54,.02,.068),(s*.112,.38,-.005,.078),(s*.112,.12,.0,.04)],LIN);ball((s*.112,.055,.075),.062,'trim',8,5,INK,(.85,.75,1.9));box((s*.112,0,-.035),(.06,.08,.06),'trim',0,.01,hx('#c8323c'));ball((s*.112,.1,.085),.026,'brass',7,4,1.3)
    node('torso',(0,1.04,0));lathe([(.155,-.04),(.15,.08),(.175,.24),(.205,.4),(.19,.5),(.09,.57)],'trim',18,(0,1.04,0),tint=MAG,ratio=.78);fold(lambda a,b:((a-.5)*(.13+.1*b),1.56-.42*b,.125+.05*sin(b*pi)-.1*(a-.5)**2),6,6,CREAM)
    for i in range(4):ball((.0,1.46-i*.1,.178-.012*i),.018,'brass',6,4,1.4)
    for s in(-1,1):limb([(s*.05,1.6,.1,.03),(s*.115,1.45,.15,.034),(s*.09,1.28,.155,.02)],hx('#6a1048'))
    for j in range(5):ball((.03*sin(j*2.4),1.6-.035*j,.12+.022*j),.052-.004*j,'trim',8,5,CREAM,(1.35,.55,.6))
    for s,n_ in((-1,'R'),(1,'L')):
        node('tail'+n_,(s*.08,1.08,-.09),'torso');fold(lambda a,b:(s*(.01+.17*a+.1*b*a),1.1-.62*b-.1*b*a,-.1-.05*sin(a*pi)-.16*b+.03*sin(b*5+a*3)),6,7,lambda a,b:mul(MAG,.95 if a<.86 else 1) if a<.84 else hx('#e0a530'))
        node('arm'+n_,(s*.2,1.53,0),'torso');ball((s*.205,1.53,0),.085,'trim',10,6,MAG,(1.2,1,1));limb([(s*.21,1.52,0,.07),(s*.26,1.38,.0,.062),(s*.285,1.26,.03,.052)],MAG)
        node('fore'+n_,(s*.285,1.26,.03),'arm'+n_);limb([(s*.285,1.26,.03,.052),(s*.29,1.17,.14,.05),(s*.285,1.13,.24,.055)],MAG);lathe([(.062,0),(.075,.02),(.062,.04)],'brass',10,(s*.285,1.12,.25),tint=1.2);[ball((s*.285+.03*sin(t),1.13+.035*cos(t),.275),.032,'trim',6,4,CREAM) for t in LN(0,5.2,6)];hand((s*.285,1.13,.32),.048,SKIN,s)
        if s<0:                                               # a cane with a long thin sting in it
            limb([(-.285,1.06,.18,.014),(-.285,1.13,.345,.02),(-.285,1.17,.42,.015)],hx('#2c1a14'),'wood');sweep([(-.285+.05*sin(t),1.14+.05*cos(t),.4,.011) for t in LN(0,tau,11)],'brass',5,1.3,False);limb([(-.285,1.17,.42,.013),(-.285,1.42,1.18,.009),(-.285,1.49,1.4,.002)],(1.,1.1,1.35))
    node('head',(0,1.6,.02),'torso');limb([(0,1.56,.0,.06),(0,1.68,.02,.055)],SKIN);ball((0,1.8,.03),.13,'trim',14,9,SKIN,(.92,1.16,.98));ball((0,1.715,.075),.06,'trim',9,6,SKIN,(1.,.9,.9))
    for s in(-1,1):eye((s*.048,1.825,.135),.028,(-s*.1,.05),lid=hx('#7a4a94'));limb([(s*.022,1.875,.148,.007),(s*.055,1.9,.14,.01),(s*.095,1.885,.115,.005)],INK);limb([(s*.006,1.765,.162,.011),(s*.05,1.762,.16,.011),(s*.095,1.79,.135,.006),(s*.1,1.812,.128,.003)],INK);ball((s*.122,1.8,.02),.026,'trim',6,4,SKIN,(.5,1,.8))
    limb([(0,1.83,.15,.014),(0,1.79,.19,.02),(0,1.775,.165,.012)],hx('#f0906c'));limb([(-.025,1.735,.143,.006),(.03,1.74,.143,.007)],hx('#9a2430'))
    HB=hx('#33203a');ball((0,1.86,-.02),.138,'trim',12,7,HB,(1,.92,1));[limb([(q*.05,1.93,.1,.04),(q*.05+.03,2.03,.08,.055),(q*.045+.03,2.08,-.02,.05),(q*.04,2.02,-.1,.03)],HB) for q in(-1.3,-.4,.5,1.4)];limb([(-.05,1.98,.115,.03),(.02,2.07,.13,.04),(.1,2.05,.11,.025),(.12,1.99,.115,.012)],mul(HB,1.5));ball((0,1.74,-.13),.05,'trim',8,5,HB);limb([(0,1.72,-.15,.03),(0,1.6,-.19,.012)],HB)
    ball((.125,1.5,.16),.03,'trim',8,5,hx('#e0203c'));[ball((.125+.024*sin(t),1.5+.024*cos(t),.165),.018,'trim',6,4,hx('#c0142e')) for t in LN(0,5,5)]
    out()
elif W=='pinn':                                             # OTTOLINE PINN, seamstress: a dress wound out of measuring tape, a pincushion for a hat, one needle as long as she is
    TAPE=hx('#f0c02c');GR=hx('#1f6a62')
    node('hip',(0,.95,0));f=lambda t:.13+.33*t**1.35
    fold(lambda a,b:((f(b)+.03*b*sin(a*tau*7+b*2))*sin(a*tau),1.0-.98*b,(f(b)+.03*b*sin(a*tau*7+b*2))*cos(a*tau)*.95),42,12,lambda a,b:mul(GR,.8+.3*(.5+.5*sin(a*tau*7+b*2))))
    nT=150;pt=lambda q:(q,(f(q)+.045+.03*q*sin(q*7*tau*4+q*2)))
    for i in range(nT):                                       # the tape: four turns down the skirt, with its little marks
        a,b=i/nT,(i+1)/nT;P=lambda q,d:V(((f(q)+.05)*sin(q*4*tau),1.0-.92*q-d,(f(q)+.05)*cos(q*4*tau)*.95));Q=[P(a,.085),P(b,.085),P(b,0),P(a,0)];t=TAPE if i%2 else mul(TAPE,.86);add('trim',Q,None,t);add('trim',Q[::-1],None,mul(t,.6))
        if i%2==0:c=[P(a+.0012,.05),P(a+.0028,.05),P(a+.0028,0),P(a+.0012,0)];add('iron',[p*1.0+V((p.x,0,p.z)).normalized()*.004 for p in c],None,1.)
    node('torso',(0,1.02,0),'hip');lathe([(.135,-.03),(.12,.05),(.15,.2),(.175,.34),(.15,.44),(.07,.5)],'trim',18,(0,1.02,0),tint=GR,ratio=.8);[limb([(s*.03,1.52,.06,.022),(s*.075,1.4,.115,.022),(s*.03,1.1,.12,.016)],CREAM) for s in(-1,1)];[ball((0,1.42-.09*i,.135-.008*i),.014,'brass',6,4,1.4) for i in range(4)]
    lathe([(.09,.49),(.11,.53),(.085,.56)],'trim',12,(0,1.02,0),tint=CREAM);lathe([(.142,-.03),(.15,.0),(.14,.04)],'trim',14,(0,1.02,0),tint=hx('#5a2a4a'),ratio=.85);sweep([(.13,1.0,.06,.01),(.2,.8,.12,.012),(.17,.62,.15,.004)],'trim',5,(.8,.9,1.1));sweep([(.13,1.0,.06,.01),(.24,.82,.06,.012),(.24,.62,.07,.004)],'trim',5,(.8,.9,1.1))
    node('head',(0,1.55,.01),'torso');limb([(0,1.52,0,.048),(0,1.64,.01,.044)],PALE);ball((0,1.75,.02),.122,'trim',14,9,(1.,.78,.66),(.92,1.15,.96));ball((0,1.66,.055),.05,'trim',8,5,(1.,.78,.66))
    for s in(-1,1):eye((s*.045,1.775,.118),.03,(0,-.15),lid=hx('#c08a80'));sweep([(s*.047+.045*sin(t),1.772+.045*cos(t),.142,.0065) for t in LN(0,tau,13)],'brass',5,1.3,False);limb([(s*.02,1.85,.125,.006),(s*.08,1.862,.1,.006)],hx('#6a5a68'));limb([(s*.092,1.775,.135,.005),(s*.125,1.78,.02,.005)],GOLD,'brass')
    limb([(0,1.78,.135,.012),(0,1.735,.175,.017),(0,1.722,.15,.01)],(1.,.7,.58));limb([(-.022,1.69,.125,.006),(0,1.686,.13,.007),(.022,1.69,.125,.006)],hx('#a02838'));HG=hx('#8d8794');ball((0,1.8,-.02),.132,'trim',12,7,HG,(1.,1.,1.));ball((0,1.69,-.13),.062,'trim',9,6,HG);[limb([(-.05,1.7+.03*q,-.19+.02*q,.005),(.12,1.72-.03*q,-.15,.005)],(.9,1.,1.2)) for q in(0,1)]
    RD=hx('#d02828')                                          # the hat: a fat red pincushion
    for i in range(8):a=tau*i/8;ball((.09*sin(a),1.965,-.01+.09*cos(a)),.085,'trim',8,6,mul(RD,1.05-.12*(i%2)),(1,.95,1))
    ball((0,2.02,-.01),.075,'trim',9,5,RD,(1,.6,1));[limb([(0,2.045,-.01,.012),(.07*sin(a),2.045,-.01+.07*cos(a),.004)],hx('#3f8a3c')) for a in LN(0,5,5)];lathe([(.2,1.885),(.205,1.9),(.14,1.92)],'trim',16,(0,0,-.01),tint=hx('#2a1a3a'))
    for i,(a,e) in enumerate(((.4,.5),(1.7,.7),(2.9,.4),(3.9,.9),(5.2,.6),(.9,1.1))):d=V((sin(a)*cos(e),sin(e),cos(a)*cos(e)));q=V((0,1.98,-.01));limb([(*(q+d*.12),.005),(*(q+d*.24),.004)],(1.,1.1,1.3),n=4);ball(tuple(q+d*.25),.02,'trim',6,4,[hx('#f0c02c'),hx('#4aa8d8'),CREAM][i%3])
    for s,n_ in((-1,'R'),(1,'L')):
        node('arm'+n_,(s*.165,1.47,0),'torso');ball((s*.17,1.46,0),.08,'trim',9,6,GR,(1.1,1.2,1.1));limb([(s*.18,1.44,0,.05),(s*.24,1.3,.01,.042),(s*.27,1.2,.03,.036)],GR)
        node('fore'+n_,(s*.27,1.2,.03),'arm'+n_);limb([(s*.27,1.2,.03,.036),(s*.275,1.12,.15,.036),(s*.265,1.09,.25,.042)],GR);lathe([(.05,0),(.055,.02),(.045,.035)],'trim',9,(s*.265,1.08,.25),tint=CREAM);hand((s*.265,1.09,.3),.04,(1.,.78,.66),s)
        if s<0:                                               # the needle, with its red thread
            limb([(-.265,.35,.12,.021),(-.265,1.09,.335,.019),(-.265,1.95,.585,.012),(-.265,2.25,.67,.001)],(1.05,1.15,1.4),n=7);sweep([(-.265+.035*sin(t),.31+.085*cos(t),.105,.012) for t in LN(0,tau,13)],'trim',5,(1.05,1.15,1.4),False);sweep([(*q,.009) for q in curve([(-.265,.27,.11),(-.36,.12,.14),(-.42,.3,.0),(-.3,.5,-.12),(-.1,.75,-.16),(.02,1.02,-.17)],5)],'rope',4,1.2,False)
    node('spool',(0,1.28,-.2),'torso');[lathe([(.13,0),(.135,.02),(.12,.04)],'wood',12,(0,y,-.24),tint=1.6) for y in(1.1,1.4)];lathe([(.085,.03),(.11,.08),(.115,.17),(.11,.26),(.085,.31)],'rope',12,(0,1.1,-.24),tint=1.1)
    out()
elif W=='goat':                                             # HUMPHREY. A goat. Entered by mistake, and nobody has managed to get him out
    WO=hx('#f3e6cd');DK=hx('#5a4038');BK=INK
    node('torso',(0,.95,0));ball((0,1.0,-.12),.4,'trim',16,10,WO,(.82,.86,1.45));ball((0,1.05,.3),.33,'trim',14,9,WO,(.9,1.05,.95))
    for i in range(120):                                      # the coat, in locks
        a=rng.uniform(-pi,pi);z=rng.uniform(-.68,.42);r=.345*sqrt(max(.05,1-(z+.12)**2/.42));y=1.0+cos(a)*r*1.0;x=sin(a)*r*.98
        if cos(a)>.55:continue
        d=V((x*.35,-.15-.12*(cos(a)<0),-.05));t=mul(WO,rng.uniform(.82,1.08)*(1 if cos(a)>-.2 else .85));limb([(x*.95,y,z,.05),(x*1.05+d.x*.4,y+d.y*.55,z-.03,.045),(x*1.02+d.x*.6,y+d.y*1.4,z-.05,.004)],t,n=5,caps=False)
    fold(lambda a,b:(.37*sin((a-.5)*3.4)*(1+.02*sin(b*14)),1.03+.385*cos((a-.5)*3.4)-.02,-.62+.78*b),16,8,lambda a,b:[hx('#c0303c'),hx('#2f66b4'),hx('#e8b23a'),hx('#3f9a6a')][0 if .12<b<.88 and .06<a<.94 else 2]);[limb([(s*.33,.86,.14,.03),(0,.62,.2,.028)],hx('#7a3a20')) for s in(-1,1)]
    M=flat((.375,1.06,-.22),pi/2);c=[(.15*cos(tau*i/12),.15*sin(tau*i/12)) for i in range(12)]
    for s in(-1,1):M=flat((s*.375,1.05,-.22),s*pi/2);prism(M,c,-.02,.02,'trim',.01,CREAM);digit(M,9,.22,.03,.016,'iron',1.)
    node('tail',(0,1.2,-.66),'torso');limb([(0,1.18,-.64,.06),(0,1.32,-.74,.07),(0,1.42,-.72,.01)],WO)
    node('neck',(0,1.18,.42),'torso');limb([(0,1.12,.38,.21),(0,1.32,.56,.165),(0,1.46,.66,.15)],WO,n=10);[limb([(.12*sin(a),1.2,.6+.1*cos(a),.06),(.13*sin(a),1.02,.64+.1*cos(a),.05),(.1*sin(a),.86,.62+.08*cos(a),.004)],mul(WO,rng.uniform(.85,1.05)),n=5,caps=False) for a in LN(-1.4,1.4,7)]
    lathe([(.185,0),(.2,.03),(.185,.07)],'trim',14,(0,1.24,.52),tint=hx('#a02838'));lathe([(.0,0),(.03,-.01),(.055,-.06),(.075,-.13),(.07,-.135)][::-1],'brass',10,(0,1.22,.73),tint=1.3)
    node('head',(0,1.48,.66),'neck');ball((0,1.52,.72),.165,'trim',12,8,WO,(.9,.92,1.1));limb([(0,1.5,.78,.14),(0,1.43,.95,.115),(0,1.37,1.08,.088)],WO,n=10);ball((0,1.37,1.1),.09,'trim',9,6,hx('#d8a898'),(1,.8,.7));[ball((s*.035,1.38,1.155),.014,'iron',5,3) for s in(-1,1)]
    for s in(-1,1):
        ball((s*.118,1.555,.82),.045,'trim',9,6,hx('#f0c23a',1.2),(.62,1,1));box((s*.146,1.545,.82),(.012,.016,.062),'iron',0,.003,1.);limb([(s*.1,1.62,.84,.02),(s*.14,1.6,.79,.02)],mul(WO,.7))
        limb([(s*.13,1.52,.66,.05),(s*.3,1.48,.63,.055),(s*.4,1.4,.62,.01)],WO);limb([(s*.16,1.51,.675,.028),(s*.33,1.455,.65,.022)],hx('#e8a090'))
        H=[(s*(.075+.05*t+.13*sin(t*2.6)),1.62+.27*sin(t*2.35),.7-.34*(1-cos(t*2.5))*.75,.075*(1-.8*t)) for t in LN(0,1,12)];limb(H,DK,n=8);[sweep([(p[0]+p[3]*1.12*cos(q),p[1]+p[3]*.8*sin(q),p[2]+p[3]*.8*sin(q),.009) for q in LN(0,tau,9)],'trim',3,mul(DK,1.9),False) for p in H[1:10:2]]
    M2=H=None;limb([(.075,1.66,.68,.05),(.125,1.76,.62,.052)],CREAM);limb([(0,1.31,1.02,.05),(0,1.2,1.05,.035),(.02,1.08,1.02,.003)],mul(WO,.9))
    node('jaw',(0,1.36,.92),'head');limb([(0,1.33,.9,.07),(0,1.3,1.06,.055)],WO);limb([(.02,1.31,1.1,.03),(.12,1.27,1.14,.05),(.2,1.18,1.12,.06)],hx('#8a6a2c'));lathe([(.1,0),(.11,.02),(.05,.03)],'trim',10,(.2,1.13,1.12),tint=hx('#d8a83c'))   # half a straw hat
    for n_,x,z in(('fR',-.19,.3),('fL',.19,.3),('bR',-.2,-.45),('bL',.2,-.45)):node('leg_'+n_,(x,.8,z));limb([(x,.84,z,.12),(x,.55,z+.01,.072),(x,.3,z-.01,.05),(x,.1,z,.052)],WO);lathe([(.062,.1),(.075,.0)],'trim',8,(x,0,z+.01),tint=DK);[limb([(x+.06*sin(a),.62,z+.06*cos(a),.035),(x+.08*sin(a),.42,z+.08*cos(a),.004)],mul(WO,.9),n=4,caps=False) for a in LN(0,5,5)]
    out()
elif W=='bollard':                                          # BOLLARD: he moored ships for thirty years. One of them left without letting go of him
    OIL=hx('#25434c');IR=(.13,.15,.22);IL=(.24,.27,.38);TAR=hx('#241c26')
    for s,n_ in((-1,'R'),(1,'L')):
        node('leg'+n_,(s*.34,1.02,0));limb([(s*.34,1.05,0,.3),(s*.38,.72,.03,.26),(s*.4,.5,.04,.2)],TAR,n=10);node('shin'+n_,(s*.4,.52,.03),'leg'+n_);limb([(s*.4,.55,.03,.2),(s*.41,.3,0,.19)],TAR,n=10);boot(s*.41,0,0,s,(.12,.09,.1),.42,.235,IR);[lathe([(.23,0),(.245,.03),(.23,.06)],'trim',12,(s*.41,y,0),tint=IL) for y in(.34,.2)]
    node('torso',(0,1.05,0));lathe([(.5,-.12),(.56,.1),(.7,.45),(.84,.85),(.8,1.15),(.55,1.38),(.3,1.45)],'trim',22,(0,1.05,-.02),tint=OIL,ratio=.76)
    fold(lambda a,b:((.54+.12*b+.05*sin(a*tau*6))*sin(a*tau),1.05-.5*b-.1*b*sin(a*tau*5.5),(.44+.1*b+.05*sin(a*tau*6))*cos(a*tau)),36,5,lambda a,b:mul(OIL,.75+.3*(.5+.5*sin(a*tau*6))));ball((0,1.62,.3),.5,'trim',14,9,mul(OIL,1.1),(1.05,.95,.62))
    for j,(y0,y1,s) in enumerate(((1.25,2.25,1),(1.45,2.4,-1),(1.2,1.32,1))):                                                                    # wrapped in the chain that took him along
        P=[];N_=22
        for i in range(N_+1):
            t=i/N_;a=(t-.5)*pi*1.1*s;y=y0+(y1-y0)*t;q=(y-1.05);r=float(np.interp(q,[0,.45,.85,1.15,1.38],[.6,.76,.9,.86,.66]));P.append((r*sin(a),y,-.02+r*.76*cos(a)+.05*(abs(a)<1)+.08*max(0,cos(a))*(q<.9)))
        chain(P,.052,IL)
    for s in(-1,1):                                           # iron plates off a ship on his shoulders, barnacles on them
        for k in range(3):lathe([(.36-.05*k,.0),(.37-.05*k,.1),(.25-.05*k,.26),(.06,.32)],'trim',14,(s*(.72+.09*k),2.12-.17*k+.02,-.02),tint=mul(IL,.8+.2*k),a0=(0 if s>0 else pi),a1=(pi if s>0 else tau));rivets([(s*(.72+.09*k)+s*(.37-.05*k)*sin(a),2.2-.17*k,-.02+(.37-.05*k)*cos(a)) for a in LN(.4,2.7,5)],.028)
        ball((s*.72,2.2,-.03),.33,'trim',12,8,IR,(1,.85,.95));barnacles([(s*(.62+.1*q),2.44-.04*q*q,.1*sin(q*4)) for q in range(4)],.055)
    lathe([(.42,1.3),(.5,1.36),(.44,1.48),(.3,1.5)],'trim',18,(0,1.05,.04),tint=IR,ratio=.9)
    node('head',(0,2.35,.18),'torso')                         # the mask: a harbor bell with a slit sawn into it, and rope for a beard
    lathe([(.31,-.18),(.32,-.1),(.29,-.06),(.285,.15),(.25,.31),(.15,.4),(.0,.42)],'trim',20,(0,2.42,.26),tint=IL);lathe([(.325,-.19),(.35,-.16),(.325,-.11)],'trim',20,(0,2.42,.26),tint=IR);lathe([(.297,.16),(.31,.19),(.285,.22)],'trim',20,(0,2.42,.26),tint=IR);box((0,2.44,.535),(.05,.4,.05),'trim',0,.015,IR)
    M=round_(.292,0,0,.26);[add('iron',[M(u0,2.46,.004),M(u1,2.46,.004),M(u1,2.545,.004),M(u0,2.545,.004)],None,.4) for u0,u1 in zip(LN(-.24,.2,12),LN(-.2,.24,12))];[glow((s*.105,2.503,.535),.04,GLASS,(1.35,.7,.5)) for s in(-1,1)]
    rivets([tuple(M(u,y,.0)) for u in(-.36,-.18,.18,.36) for y in(2.62,2.35)],.024);sweep([(.07*sin(t),2.9+.09*cos(t),.26,.028) for t in LN(0,tau,12)],'trim',6,IR,False)
    for i in range(15):a=-1.25+2.5*i/14;L=.42+.22*cos(a)+rng.uniform(-.06,.06);limb([(.3*sin(a),2.27,.26+.29*cos(a),.05),(.33*sin(a)+.03*sin(i*3),2.27-L*.5,.32+.34*cos(a),.052),(.28*sin(a)+.05*sin(i*5),2.27-L,.33+.3*cos(a),.03)],mul(ROPE_,rng.uniform(.55,.95)),n=6);ball((.28*sin(a)+.05*sin(i*5),2.27-L,.33+.3*cos(a)),.045,'trim',6,4,mul(ROPE_,.7))
    for s,n_ in((-1,'R'),(1,'L')):
        node('arm'+n_,(s*.86,2.1,0),'torso');limb([(s*.84,2.12,0,.27),(s*1.0,1.85,.03,.25),(s*1.08,1.6,.08,.2)],mul(OIL,1.1),n=11);lathe([(.25,0),(.27,.05),(.24,.1)],'rope',12,(s*1.02,1.68,.05),tint=.6)
        node('fore'+n_,(s*1.08,1.6,.08),'arm'+n_);limb([(s*1.08,1.62,.08,.2),(s*1.12,1.42,.2,.27),(s*1.1,1.22,.36,.2)],hx('#b87c62',.9),n=11)
        for k in range(5):p=V((s*1.12,1.5-.055*k,.14+.055*k));sweep([(p.x+(.285-.02*abs(k-2))*sin(t),p.y+.1*cos(t)*.7,p.z+(.27)*cos(t),.035) for t in LN(0,tau,15)],'trim',5,mul(ROPE_,.9),False)
        hand((s*1.09,1.15,.46),.19,hx('#a86a54',.9),s);[ball((s*1.09+(i-1.5)*.1,1.2,.6),.055,'trim',6,4,IL) for i in range(4)]
    node('flail',(0,0,0));lathe([(.34,.0),(.36,.06),(.3,.12),(.25,.2),(.24,.56),(.3,.66),(.41,.72),(.43,.82),(.36,.93),(.18,1.0),(.0,1.01)],'trim',18,(0,-.5,0),tint=IL);lathe([(.255,.3),(.29,.36),(.255,.42)],'trim',18,(0,-.5,0),tint=hx('#a02c22'));barnacles([(.26*sin(a),-.42+.1*(i%3),.26*cos(a)) for i,a in enumerate(LN(0,6,9))],.05);sweep([(.1*sin(t),.6+.1*cos(t),0,.032) for t in LN(0,tau,12)],'trim',6,IR,False)
    node('link',(0,0,0));sweep([(.065*sin(t),.105*cos(t),0,.026) for t in LN(0,tau,11)],'trim',5,IL,False)
    out()
elif W=='ashgrove':                                         # THE LATE MR. ASHGROVE: tall, black, very polite. A spade as sharp as his collar, and a small green light that he isn't watching
    BLK=hx('#1b1626',1.);BLK2=hx('#2c2440');GREY=hx('#6a6a80')
    node('hip',(0,1.45,0));K=11
    def coat(a,b):
        t=a*tau;f=.5+.5*sin(t*K);r=.17+.33*b**1.25+.045*f*b;cut=.24*max(0,(b-.72)/.28)*(.4+.6*abs(sin(t*K*.5+1)));return ((r)*sin(t),1.5-1.46*b+cut,(r*.86)*cos(t)-.1*b*b)
    fold(coat,66,13,lambda a,b:mul(BLK if int(a*K*2)%2 else BLK2,.8+.5*(1-b)));[limb([(s*.04,1.48,.16,.012),(s*.075,.9,.27,.014),(s*.14,.35,.39,.012)],GREY) for s in(-1,1)]
    node('torso',(0,1.46,0),'hip');lathe([(.18,-.03),(.165,.1),(.19,.35),(.235,.62),(.24,.74),(.13,.88)],'trim',20,(0,1.46,0),tint=BLK2,ratio=.72);fold(lambda a,b:((a-.5)*(.05+.13*b if b<.6 else .128),2.3-.62*b,.1+.075*sin(b*pi*.9)),5,6,mul(CREAM,.72));limb([(0,2.27,.165,.03),(0,2.1,.185,.045),(0,1.85,.175,.01)],hx('#3a1230'))
    for s in(-1,1):limb([(s*.08,2.32,.1,.03),(s*.15,2.1,.165,.045),(s*.07,1.72,.155,.018)],BLK);fold(lambda a,b:(s*(.06+.13*sin(a*2.4)*(1+.4*b)),2.28+.27*b-.05*a,.13-.3*a+.02*b),8,4,BLK2)          # a collar up to the ears
    lathe([(.24,-.01),(.3,-.06),(.29,.03),(.2,.08)],'trim',18,(0,2.2,-.01),tint=BLK,ratio=.7)
    node('head',(0,2.38,.02),'torso');limb([(0,2.3,0,.055),(0,2.45,.03,.05)],PALE);ball((0,2.6,.05),.135,'trim',16,10,PALE,(.86,1.34,.98));limb([(0,2.52,.1,.085),(0,2.42,.115,.05)],PALE,n=9)
    for s in(-1,1):ball((s*.05,2.625,.148),.043,'iron',9,6,1.,(1,1.2,.5));glow((s*.05,2.62,.172),.0105,SEA);limb([(s*.018,2.69,.168,.01),(s*.06,2.685,.16,.013),(s*.105,2.66,.125,.006)],mul(PALE,.62));limb([(s*.055,2.55,.155,.014),(s*.075,2.47,.135,.008)],mul(PALE,.7));ball((s*.118,2.6,.04),.03,'trim',6,4,PALE,(.4,1.2,.8))
    limb([(0,2.63,.165,.012),(0,2.565,.2,.017),(0,2.55,.175,.01)],mul(PALE,1.1));limb([(-.055,2.49,.157,.005),(-.02,2.478,.172,.007),(.03,2.48,.17,.007),(.07,2.503,.148,.004)],INK)
    lathe([(.27,-.0),(.285,.015),(.19,.05),(.155,.055),(.15,.2),(.165,.42),(.172,.52),(.0,.53)],'trim',22,(0,2.735,.03),tint=BLK);lathe([(.157,.06),(.162,.1),(.156,.15)],'trim',22,(0,2.735,.03),tint=hx('#7a7a94'));limb([(.12,2.83,-.1,.03),(.2,2.7,-.22,.03),(.18,2.45,-.27,.028),(.24,2.2,-.3,.008)],hx('#7a7a94'))
    for i in range(12):a=1.9+2.5*i/11;limb([(.13*sin(a),2.68,.03+.12*cos(a),.022),(.16*sin(a),2.5,.02+.14*cos(a),.018),(.15*sin(a)+.02*sin(i*3),2.36,.03+.15*cos(a),.003)],hx('#8a8a9c'),n=4,caps=False)
    for s,n_ in((-1,'R'),(1,'L')):
        node('arm'+n_,(s*.24,2.18,0),'torso');ball((s*.24,2.17,0),.1,'trim',10,6,BLK);limb([(s*.25,2.15,0,.075),(s*.33,1.85,-.02,.06),(s*.36,1.6,.0,.05)],BLK2)
        node('fore'+n_,(s*.36,1.6,0),'arm'+n_);limb([(s*.36,1.62,0,.052),(s*.37,1.42,.14,.055),(s*.36,1.24,.28,.075)],BLK2);lathe([(.055,0),(.06,.02),(.05,.04)],'trim',9,(s*.36,1.2,.3),tint=CREAM);hand((s*.36,1.18,.33),.048,PALE,s,grip=s<0)
        if s<0:                                               # the spade
            limb([(-.36,.1,.02,.022),(-.36,1.18,.375,.022),(-.36,2.3,.745,.022)],hx('#6a4a34'),'wood');M=flat((-.36,2.28,.74),0,-1.25);B_=[(-.02,0),(.02,0),(.05,.05),(.2,.1),(.215,.4),(.13,.62),(0,.78),(-.13,.62),(-.215,.4),(-.2,.1),(-.05,.05)];tp=lambda u,v,w=0:V((-.36+u,2.28+v*.95-w*.3,.74+v*.314+w*.95));prism(tp,B_,-.012,.018,'trim',.012,(.4,.46,.62),back=True);limb([(*tp(q[0],q[1],.004),.009) for q in B_[3:10]],(1.15,1.25,1.5),n=4)
    node('lamp',(.27,1.42,.14),'hip');sweep([(.2,1.46,.12,.008),(.3,1.44,.18,.008),(.3,1.38,.18,.008)],'trim',4,GREY);lathe([(.05,0),(.055,.015),(.04,.02)],'trim',8,(.3,1.17,.18),tint=GREY);lathe([(.05,.17),(.03,.21),(.008,.24)],'trim',8,(.3,1.17,.18),tint=GREY);glow((.3,1.26,.18),.042,SEA,(1,1.5,1));[limb([(.3+.046*sin(a),1.18,.18+.046*cos(a),.005),(.3+.046*sin(a),1.35,.18+.046*cos(a),.005)],GREY,n=3) for a in LN(0,4.7,4)]
    out()
elif W=='nobody':                                           # NOBODY IN PARTICULAR: a suit of armor that came up with the tide, standing. The parts don't touch. There's a light where the man would be
    PL=(.16,.27,.33);PH=(.3,.44,.5);BR=1.05;KE=hx('#3c5a2c')
    def plate(prof,at,tint,a0=0,a1=tau,ratio=1.,n=18,rim=True):
        lathe(prof,'trim',n,at,a0,a1,tint,ratio=ratio);lathe([(r-.022,y) for r,y in prof][::-1],'trim',n,at,a0,a1,mul(tint,.35),ratio=ratio)
        if rim:
            for r,y in(prof[0],prof[-1]):sweep([(at[0]+r*sin(a0+(a1-a0)*i/n),at[1]+y,at[2]+r*ratio*cos(a0+(a1-a0)*i/n),.018) for i in range(n+1)],'brass',5,BR,False)
    node('torso',(0,1.45,0));plate([(.3,-.1),(.33,.05),(.46,.42),(.5,.66),(.42,.86)],(0,1.45,0),PL,ratio=.74);[limb([(0,1.42,.235,.02),(0,1.8,.36,.03),(0,2.2,.36,.02)],1.1,'brass') for _ in(0,)]
    for s in(-1,1):limb([(s*.1,2.24,.33,.016),(s*.3,2.05,.32,.02),(s*.24,1.72,.3,.014)],1.1,'brass')
    prism(flat((0,2.02,.375),0,-.06),[(.17*cos(tau*i/10),.17*sin(tau*i/10)) for i in range(10)],-.03,.03,'brass',.03,.9);[limb([(0,2.02,.41,.012),(.2*sin(a),2.02+.2*cos(a),.4,.006)],.7,'brass',n=4) for a in LN(0,5.5,8)]
    for k in range(3):plate([(.34+.045*k,.0),(.37+.05*k,-.17)],(0,1.38-.13*k,0),mul(PL,1-.1*k),ratio=.8)
    glow((0,1.95,0),.22,SEA,(1,1.6,.8));glow((0,2.36,.02),.12,SEA,(1.2,.8,1))
    for s in(-1,1):
        for k in range(3):plate([(.31-.03*k,-.05),(.3-.03*k,.08),(.18,.24),(.03,.28)],(s*(.6+.075*k),2.1-.14*k,0),mul(PH,1.-.14*k),rim=k==0,a0=(0 if s>0 else pi)-.35,a1=(pi if s>0 else tau)+.35,n=14)
        barnacles([(s*(.55+.09*q),2.36-.02*q*q,.1*sin(q*5)) for q in range(4)],.05)
    node('head',(0,2.5,.05),'torso')                          # the helm floats a hand over the collar
    plate([(.23,-.1),(.235,.05),(.225,.24),(.17,.38),(.06,.45),(.0,.46)],(0,2.58,.05),PH,ratio=1.08,rim=False);sweep([(.235*sin(t),2.49,.05+.254*cos(t),.022) for t in LN(0,tau,22)],'brass',5,BR,False);limb([(0,2.49,.31,.02),(0,2.8,.3,.022),(0,3.02,.13,.018),(0,3.05,-.05,.014)],1.1,'brass')
    M=round_(.236,0,0,.05);[(add('glow',[M(s*a,2.665,.022+.02),M(s*b,2.69,.022+.02),M(s*b,2.745,.022+.02),M(s*a,2.72,.022+.02)][::s],[SEA(.3+.4*((a-.03)/.17),.55),SEA(.3+.4*((b-.03)/.17),.55),SEA(.3+.4*((b-.03)/.17),.4),SEA(.3+.4*((a-.03)/.17),.4)][::s])) for s in(-1,1) for a,b in zip(LN(.035,.17,5),LN(.069,.204,5))]
    for s in(-1,1):[add('iron',[M(s*u,2.52,.03),M(s*(u+.014),2.52,.03),M(s*(u+.014),2.62,.03),M(s*u,2.62,.03)][::s],None,.5) for u in(.05,.09,.13)]
    for s in(-1,1):                                           # antlers of white coral
        B_=[(s*.17,2.86,.02,.045),(s*.36,3.04,-.04,.04),(s*.5,3.3,-.06,.03),(s*.52,3.58,-.02,.012)];co=(1.15,1.02,.92);limb(B_,co,n=7);[limb([(*p,.028),(p[0]+s*d,p[1]+e,p[2]+f,.018),(p[0]+s*d*1.3,p[1]+e*1.9,p[2]+f*1.5,.006)],co,n=5) for p,d,e,f in(((s*.3,2.98,-.02),.02,.17,.12),((s*.42,3.13,-.05),.2,.08,.03),((s*.49,3.28,-.06),-.14,.16,.02),((s*.51,3.42,-.04),.13,.12,.05))]
    for s,n_ in((-1,'R'),(1,'L')):
        node('arm'+n_,(s*.66,2.1,0),'torso');plate([(.15,.0),(.17,-.15),(.14,-.34)],(s*.72,2.0,.0),PL,n=12);glow((s*.72,1.8,.02),.07,SEA,(1,1.6,1))
        node('fore'+n_,(s*.76,1.6,.02),'arm'+n_);ball((s*.76,1.6,.02),.12,'brass',10,6,.9);limb([(s*.77,1.52,.08,.13),(s*.78,1.36,.2,.17),(s*.77,1.24,.32,.12)],PH,n=11);sweep([(s*.77+.13*sin(t),1.24+.1*cos(t),.33+.08*cos(t),.02) for t in LN(0,tau,14)],'brass',5,BR,False);hand((s*.77,1.17,.44),.115,PL,s);[box((s*.77+(i-1.5)*.06,1.2,.55),(.05,.05,.05),'brass',0,.012,1.) for i in range(4)]
        if s<0:                                               # the sword was an anchor once
            limb([(-.77,.98,.3,.05),(-.77,1.17,.49,.036),(-.77,1.34,.66,.036)],ROPE_,'rope');ball((-.77,.94,.26),.075,'brass',9,6,1.);SW=lambda u,v,w=0:V((-.77+u,1.34+v*.707+w*-.707,.66+v*.707+w*.707))
            limb([(*SW(q*.5,-.1-abs(q)*.0+.16*abs(q)**2,0),.06*(1.2-abs(q)*.9)) for q in LN(-1,1,11)],(.3,.33,.4));[prism(SW,[(s_*.4,.05),(s_*.56,.02),(s_*.52,.25)] if s_>0 else [(s_*.56,.02),(s_*.4,.05),(s_*.52,.25)],-.02,.02,'trim',.01,(.4,.44,.52),back=True) for s_ in(-1,1)]
            BL=[(-.12,.0),(.12,.0),(.135,.5),(.1,1.15),(.115,1.6),(0,2.0),(-.115,1.6),(-.1,1.15),(-.135,.5)];prism(SW,BL,-.02,.03,'trim',.025,(.36,.44,.55),back=True);limb([(*SW(0,.1,.03),.018),(*SW(0,1.6,.03),.01)],(.2,.24,.3));limb([(*SW(q[0]*.98,q[1],.004),.011) for q in BL[1:]],(1.,1.15,1.3),n=4);barnacles([tuple(SW(.07*(-1)**i,.3+.3*i,.03)) for i in range(4)],.035)
    for s,n_ in((-1,'R'),(1,'L')):
        node('leg'+n_,(s*.2,1.1,0));plate([(.17,.02),(.185,-.2),(.14,-.42)],(s*.22,1.06,0),PL,n=12);glow((s*.22,.72,.0),.07,SEA,(1,1.5,1));node('shin'+n_,(s*.22,.6,.02),'leg'+n_);ball((s*.22,.6,.05),.13,'brass',10,6,.9,(1,1,.9));plate([(.13,.52),(.16,.36),(.12,.12)],(s*.22,.0,.0),PH,n=12);ball((s*.22,.09,.09),.13,'trim',9,6,PL,(.95,.75,1.7));box((s*.22,0,.08),(.25,.05,.42),'trim',0,.02,INK);barnacles([(s*.32,.3,.05),(s*.3,.42,.08)],.035)
    node('cape',(0,2.2,-.3),'torso')                          # a fishing net with weed in it
    for i in range(9):
        x=-.52+1.04*i/8;L=1.75+.22*sin(i*2.3);P=[(x*(1+.35*t),2.22-L*t,-.3-.1*sin(t*3)-.25*t*t,.026) for t in LN(0,1,8)];sweep(P,'trim',4,mul(ROPE_,.55));sweep([(p[0],p[1]-.03,p[2]-.02,.05*(.4+.6*sin(j*1.3+i))+.02) for j,p in enumerate(P[2:])],'trim',5,mul(KE,rng.uniform(.8,1.5)))
    for j in range(1,8):t=j/7.6;sweep([((-.52+1.04*i/8)*(1+.35*t),2.22-1.75*t+.05*sin(i*3+j),-.3-.1*sin(t*3)-.25*t*t,.017) for i in range(9)],'trim',3,mul(ROPE_,.5))
    fold(lambda a,b:((a-.5)*1.04*(1+.35*b),2.24-1.6*b-.18*abs(sin(a*13))*b,-.27-.1*sin(b*3)-.22*b*b+.03*sin(a*20)),18,8,lambda a,b:mul(hx('#24474a'),.7+.4*(.5+.5*sin(a*20))))
    out()
