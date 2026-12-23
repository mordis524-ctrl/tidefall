"""Things on the street of Candlewhile. Run: street.py [names]
porch_lamp   nodes lit / asleep: a dark one wears a nightcap. pumpkin_a..d: nodes face_grin, face_worried, face_asleep, face_surprised, face_old, face_gap: show one.
candy_table  the bowl never empties. fence (3 m, repeats), gate (clip open), leaf_pile (clip rise: the leaves go up), street_sign, bunting (6 m, clip sway), well (clip crank)."""
import sys,subprocess
ALL=['porch_lamp','pumpkin_a','pumpkin_b','pumpkin_c','pumpkin_d','candy_table','fence','gate','leaf_pile','street_sign','bunting','well']
which=sys.argv[1:]
if len(which)!=1:
    for w in which or ALL:
        if subprocess.run([sys.executable,__file__,w]).returncode:sys.exit(1)
    sys.exit()
from candle import *
import candle
which=which[0];rng.seed(3+ALL.index(which)*5)
if which=='porch_lamp':
    P=curve([(0,-.2,0),(.05,.8,.02),(-.06,1.7,0),(.08,2.5,-.02),(.38,2.95,0),(.72,2.88,.02),(.82,2.7,.02)],4);sweep([(*p,r) for p,r in zip(P,np.linspace(.11,.04,len(P)))],'wood',7,(.75,.8,1.0));sweep([(*p,r) for p,r in zip(curve([(.02,1.9,0),(.25,2.25,0),(.42,2.9,0)],3),np.linspace(.05,.03,7))],'wood',5,(.75,.8,1.0))
    for i in range(6):a=i*tau/6;ball((.26*sin(a),.06,.26*cos(a)),.17,'rock',6,4,1.,(1,.7,1))
    x,y,z=.82,2.66,.02;lathe([(.05,.0),(.2,-.05),(.24,-.12),(.1,-.12)],'brass',9,(x,y,z));n=8;pr=[(.17,-.13),(.25,-.36),(.21,-.6),(.12,-.68)]
    for i in range(n):sweep([(x+(a+.01)*sin(tau*i/n),y+b,z+(a+.01)*cos(tau*i/n),.013) for a,b in pr],'iron',3,1.3,False)
    lathe([(.13,-.66),(.16,-.7),(.08,-.78),(.02,-.86)],'brass',9,(x,y,z))
    def glass(k,m,t):
        for a,b in zip(pr,pr[1:]):
            for i in range(n):
                t0,t1=tau*i/n,tau*(i+1)/n;v0,v1=1+(a[1]+.13)/.6,1+(b[1]+.13)/.6;q=[(x+b[0]*k*sin(t0),y+b[1],z+b[0]*k*cos(t0)),(x+b[0]*k*sin(t1),y+b[1],z+b[0]*k*cos(t1)),(x+a[0]*k*sin(t1),y+a[1],z+a[0]*k*cos(t1)),(x+a[0]*k*sin(t0),y+a[1],z+a[0]*k*cos(t0))];add(m,q,[GLASS(.25,v1),GLASS(.75,v1),GLASS(.75,v0),GLASS(.25,v0)] if m=='glow' else None,t)
    glass(.96,'trim',(.10,.19,.26));node('lit',(x,y-.4,z));glass(1.,'glow',1.);LIGHTS.append([x,y-.4,z,CANDLE,6.5,1.4])
    for i in range(3):a=i*2.2+.4;p=V((x+.42*sin(a),y-.3+.12*i,z+.42*cos(a)));two([p,p+V((.07,.05,.03)),p+V((.03,-.04,.05))],'trim',CREAM);two([p,p+V((-.07,.05,.03)),p+V((-.03,-.04,.05))],'trim',CREAM)
    node('asleep',(x,y,z));P=curve([(x,y-.16,z),(x+.0,y+.06,z),(x+.08,y+.26,z),(x+.28,y+.32,z+.03),(x+.42,y+.14,z+.05)],3);sweep([(*p,r) for p,r in zip(P,np.linspace(.27,.04,len(P)))],'cloth',9,1.1);ball(tuple(P[-1]),.075,'trim',7,5,CREAM);lathe([(.27,-.2),(.3,-.16),(.27,-.1)],'trim',10,(x,y,z),tint=CREAM);node()
    leaves(0,.1,.6,6,s1=.55);deliver('porch_lamp',[[0,0,.6,.6]],[0,1.6],None,dict(hidden=['asleep']),ao=1.2,rays=22)
if which.startswith('pumpkin'):
    k=which[-1];S=dict(a=lambda:pumpkin((0,-.04,0),.62,.8,9,.03),b=lambda:pumpkin((0,-.03,0),.42,1.2,8,.10,(1.,.92,.8),1.3,2),c=lambda:pumpkin((0,-.05,0),.78,.56,11,.0,(1.02,.86,.72),.8,4),d=lambda:pumpkin((0,-.03,0),.46,.95,7,-.09,(1.05,1.05,1.25),1.6,1))[k]()
    for f in FACES:node('face_'+f,tuple(S(0,0)));face(S,f)
    node();p=S(0,0,.35);LIGHTS.append([p.x,p.y,p.z,CANDLE,2.2,1.1]);r=dict(a=.62,b=.42,c=.78,d=.46)[k];leaves(0,.1,r*1.5,7,s0=.3,s1=.5)
    P=curve([(-r*.6,.05,-r*.6),(-r*1.2,.07,-r*.1),(-r*1.25,.05,r*.6),(-r*.8,.04,r*1.05)],4);sweep([(*q,.028) for q in P],'wood',4,(.4,.62,.32),False);card((-r*1.25,.12,.1),(-.3,1,.3),r*.7,1,.95);sweep([(-r*.8+.06*cos(a)*(1+a*.12),.05+a*.012,r*1.05+.06*sin(a)*(1+a*.12),.012) for a in np.linspace(0,11,16)],'wood',3,(.4,.62,.32),False)
    deliver(which,[[0,0,r*1.7,r*1.7]],[0,r+1.2],None,dict(faces=['face_'+f for f in FACES],hidden=['face_'+f for f in FACES[1:]]),ao=.9,rays=22,max_lights=1)
if which=='candy_table':
    lathe([(.62,.70),(.68,.74),(.66,.78),(.01,.78)],'wood',16,tint=.9);[sweep([(.5*sin(a),.0,.5*cos(a),.045),(.28*sin(a),.36,.28*cos(a),.04),(.46*sin(a),.72,.46*cos(a),.045)],'wood',5,.85) for a in(.4,2.5,4.6)];n=16
    for i in range(n):
        a,b=tau*i/n,tau*(i+1)/n;d=lambda t:.30+.09*sin(t*4+1);uv=lambda t,v:(.02+.44*(t/tau),v);add('cloth',[(0,.795,0),(.69*sin(a),.79,.69*cos(a)),(.69*sin(b),.79,.69*cos(b))],[(.24,.24),(.24+.2*sin(a),.24+.2*cos(a)),(.24+.2*sin(b),.24+.2*cos(b))],1.);q=[(.74*sin(a),.79-d(a),.74*cos(a)),(.74*sin(b),.79-d(b),.74*cos(b)),(.69*sin(b),.79,.69*cos(b)),(.69*sin(a),.79,.69*cos(a))];add('cloth',q,[uv(a,.75),uv(b,.75),uv(b,.55),uv(a,.55)],mul(1.,1.05 if i%2 else .85));add('cloth',q[::-1],[uv(a,.55),uv(b,.55),uv(b,.75),uv(a,.75)],.5)
    lathe([(.16,0),(.18,.03),(.10,.07),(.30,.18),(.44,.36),(.46,.40),(.42,.39),(.01,.30)],'trim',16,(0,.8,0),tint=(.30,.52,.60));sweep([(.455*sin(t),1.2,.455*cos(t),.02) for t in np.linspace(0,tau,17)],'brass',4,1.,False)
    cc=[(1.0,.18,.05),(1.1,.65,.08),(.42,.13,.45),(.12,.5,.5),(1.2,1.05,.8),(.45,.7,.15)]
    for i in range(46):
        a=i*2.4;r=.055*sqrt(i);h=1.42-.75*r*r*1.6-.12*r;p=(r*sin(a)*1.0,h,r*cos(a));c=cc[i%6];t=i%4
        if t==0:ball(p,.06,'trim',6,4,c)
        elif t==1:ball(p,.05,'trim',6,4,c,(1.3,.8,.8));d=V((sin(i),.2,cos(i))).normalized();[two([V(p)+d*s*.05,V(p)+d*s*.12+V((0,.045,0)),V(p)+d*s*.12-V((0,.035,0))],'trim',mul(c,1.3)) for s in(-1,1)]
        elif t==2:lathe([(.0,-.03),(.055,-.02),(.055,.02),(0,.03)],'trim',7,p,tint=c)
        else:lathe([(.05,-.05),(.03,.01),(0,.07)],'trim',6,p,tint=(1.1,.8,.25))
    for x,z,i in((.52,.2,1),(-.45,.35,2),(.3,.5,0)):ball((x,.83,z),.045,'trim',6,4,cc[i])
    sweep([(-.36,.8,-.35,.05),(-.36,1.0,-.35,.045)],'trim',7,CREAM);flame(-.36,.99,-.35,.2,.06);LIGHTS.append([-.3,1.3,.1,CANDLE,2.8,1.2]);Sg=flat((.05,.80,.62),.0,D(18));prism(Sg,[(-.2,0),(.2,.02),(.19,.17),(-.19,.16)],0,.02,'wood',.01,1.5);[sweep([(*Sg(-.14+.09*i,.04,.03),.008),(*Sg(-.14+.09*i,.12,.03),.008)],'trim',3,(.05,.02,.08)) for i in range(4)];sweep([(*Sg(-.17,.05,.035),.008),(*Sg(.16,.11,.035),.008)],'trim',3,(.05,.02,.08))
    deliver('candy_table',[[0,0,1.4,1.4]],[0,1.7],None,dict(bowl=[0,1.35,0]),ao=.9,rays=22,max_lights=1)
def picket(x,h,k,z=0,t=CREAM):
    L=lambda u,v,w=0:V((x+u+.05*sin(k*2.1)*v,v,z+w+.02*sin(k)));w=.105+.012*(k%3)
    tip=[[(w,h),(0,h+.16),(-w,h)],[(w,h),(w*.9,h+.10),(0,h+.17),(-w*.9,h+.10),(-w,h)],[(w,h),(w*.35,h+.04),(w*.5,h+.12),(0,h+.2),(-w*.5,h+.12),(-w*.35,h+.04),(-w,h)]][k%3];prism(L,[(-w,.05),(w,.05)]+tip,-.03,.03,'trim',.015,t,back=True)
if which=='fence':
    for i in range(11):picket(-1.36+.272*i,.92+.13*sin(i*1.9)+.05*(i%2),i,0,mul(CREAM,rng.uniform(.82,1.05)) if i!=7 else mul(EMBER,.9))
    for y in(.34,.80):sweep([(-1.5,y,-.06,.045),(-.5,y+.03,-.06,.045),(.5,y-.02,-.06,.045),(1.5,y,-.06,.045)],'wood',5,.9)
    sweep([(-1.5,-.2,-.05,.09),(-1.48,1.15,-.05,.08)],'wood',7,(.75,.8,1.));ball((-1.48,1.24,-.05),.12,'skin',9,6,1.,(1,.8,1));vine(flat((0,0,.05)),[(.5,.1),(.9,.6),(1.3,.9)],.18,.14,.42,.4);leaves(0,.25,1.3,12,s0=.3,s1=.5,sq=.35)
    deliver('fence',[[0,0,3,.35]],[0,1.4],None,dict(repeat=3),ao=.9,rays=20,ground=True)
if which=='gate':
    for s in(-1,1):
        P=curve([(s*.95,-.2,0),(s*1.02,.9,0),(s*.9,1.9,.02),(s*.55,2.75,0),(s*.02,3.05+.05*s,0)],4);sweep([(*p,r) for p,r in zip(P,np.linspace(.15,.07,len(P)))],'wood',8,(.75,.8,1.));[sweep([(*p,r) for p,r in zip(curve(q,3),np.linspace(.06,.015,7))],'wood',5,(.75,.8,1.)) for q in([(s*1.0,1.5,0),(s*1.3,1.9,.1),(s*1.35,2.3,.05)],[(s*.75,2.4,0),(s*.98,2.8,-.1),(s*.85,3.2,-.05)],[(s*.3,2.95,0),(s*.4,3.3,.1),(s*.2,3.5,.1)])]
        for i in range(5):a=i*tau/5;ball((s*.95+.22*sin(a),.05,.22*cos(a)),.16,'rock',6,4,1.,(1,.7,1))
        ember((s*1.05,2.75,0),(.55,.35,.4),24,.6);ember((s*.45,3.25,0),(.5,.28,.35),20,.6)
    lantern((0,2.95,.0),1.15,True,1.3,6,0);node('leaf',(-.86,0,0))
    for i in range(6):x=-.72+.28*i;picket(x,.95+.28*sin(pi*(i+.5)/6),i+2,0)
    for y in(.32,.82):sweep([(-.86,y,-.06,.04),(.0,y+.03,-.06,.04),(.8,y,-.06,.04)],'wood',5,.9)
    M=flat((-.02,.98,.05));prism(M,blob(0,0,.17,.17,14),0,.03,'trim',.01,(1.2,1.0,.55));prism(M,blob(.06,.02,.13,.13,12),.03,.036,'trim',0,PLUM);node();leaves(0,.5,1.4,14,s0=.35,s1=.55)
    deliver('gate',[[-.98,0,.4,.4],[.98,0,.4,.4]],[0,1.8],{'open':(1.5,{('leaf','rotation'):lambda t:(0,1.7*(min(1,t)**2*(3-2*min(1,t))),0)},16,False)},dict(clear=1.6,closed=[0,0,1.6,.3]),ao=1.1,rays=20,max_lights=1)
if which=='leaf_pile':
    ember((0,.18,0),(1.5,.85,1.25),120,.8);leaves(0,.1,2.3,34,s0=.35,s1=.65)
    for s in(-1,1):sweep([(s*.2+.1,.32,1.0,.12),(s*.24+.1,.30,1.35,.11),(s*.26+.1,.22,1.52,.12),(s*.30+.1,.52,1.62,.09)],'wood',7,(.7,.35,.3) if s<0 else (.3,.55,.7));sweep([(.35,.95,-.35,.02),(.62,1.75,-.25,.02)],'wood',4,1.2);[sweep([(.62,1.72,-.25,.03),(.62+q*.13,1.35+.75,-.25+.03*q,.012)],'wood',3,1.2) for q in np.linspace(-1.4,1.4,6)]      # two boots that don't match, and a rake
    node('leaves_up',(0,0,0));[card((rng.uniform(-1.2,1.2),rng.uniform(.2,3.2),rng.uniform(-1.,1.)),(rng.uniform(-1,1),.5,rng.uniform(.2,1)),rng.uniform(.22,.36),0,rng.uniform(.8,1),rng.uniform(0,6)) for i in range(16)];node()
    deliver('leaf_pile',[],[0,2.6],{'rise':(6,{('leaves_up','translation'):lambda t:(.25*sin(tau*t),2.2*t,.2*cos(tau*t)),('leaves_up','rotation'):lambda t:(0,1.2*t,0),('leaves_up','scale'):lambda t:(max(.001,min(1,t*8,(1-t)*5)),)*3},10,True)},None,ao=1.,rays=14)
if which=='street_sign':
    P=curve([(0,-.2,0),(.06,.9,0),(-.05,1.9,.02),(.05,3.1,0)],4);sweep([(*p,r) for p,r in zip(P,np.linspace(.12,.08,len(P)))],'wood',8,(.75,.8,1.));lathe([(.11,3.08),(.13,3.12),(.0,3.36)],'roof',8);[ball((.24*sin(a),.05,.24*cos(a)),.16,'rock',6,4,1.,(1,.7,1)) for a in np.arange(6)*tau/6]
    for i,(y,yaw,L_,s,r) in enumerate(((2.72,.10,1.5,1,.05),(2.20,-.16,1.35,-1,-.06),(1.70,.20,1.1,1,.09),(1.24,-.08,1.0,-1,-.03))):
        M0=flat((0,y,.0),yaw);c_,s_=cos(r),sin(r);M=lambda u,v,w=0:M0(u*c_-v*s_,u*s_+v*c_,w+.12);x0,x1=(-.28,L_) if s>0 else (-L_,.28);P=[(x0,-.17),(x1,-.18),(x1+.24,.0),(x1,.19),(x0,.17)] if s>0 else [(x0,-.18),(x1,-.17),(x1,.17),(x0,.19),(x0-.24,0)];prism(M,P,-.03,.03,'trim',.015,mul(CREAM,.95),back=True)
        a,b=x0+.04,x1-.02;add('words',[M(a,-.14,.034),M(b,-.14,.034),M(b,.15,.034),M(a,.15,.034)],[(.03,(i+.82)/4),(.97,(i+.82)/4),(.97,(i+.18)/4),(.03,(i+.18)/4)],1.05);[ball(tuple(M(q,0,.04)),.025,'iron',5,3,1.2) for q in(-.05,.06)]
    ball((.09,3.42,.0),.14,'trim',8,5,(.05,.06,.09),(1.2,.9,.9));ball((.22,3.56,.02),.09,'trim',7,5,(.05,.06,.09));sweep([(.29,3.56,.03,.03),(.40,3.53,.04,.004)],'brass',4);sweep([(-.02,3.42,0,.06),(-.26,3.36,0,.02)],'trim',5,(.05,.06,.09));add('glow',[(.245,3.59,.095),(.275,3.575,.09),(.255,3.555,.095)],[PLAIN(.5,.5)]*3)     # somebody watching
    lantern((.62,1.52,.18),.62,True,1.1,3.6,2);leaves(0,.2,.9,9);deliver('street_sign',[[0,0,.6,.6]],[0,1.8],None,dict(says=['ONE MORE HOUSE','HERE, AGAIN','HOME (crossed out)','LATER']),ao=1.1,rays=20,max_lights=1)
if which=='bunting':
    for s in(-1,1):P=curve([(s*3.0,-.2,0),(s*3.08,1.6,0),(s*2.98,3.0,0),(s*3.05,3.9,0)],3);sweep([(*p,r) for p,r in zip(P,np.linspace(.10,.05,len(P)))],'wood',6,(.75,.8,1.));ball((s*3.05,3.98,0),.10,'skin',8,5);[ball((s*3.0+.2*sin(a),.04,.2*cos(a)),.14,'rock',6,3,1.,(1,.7,1)) for a in np.arange(4)*tau/4]
    node('line',(0,3.8,0));f=lambda t:V((-3.05+6.1*t,3.85-.85*4*t*(1-t),.0));sweep([(*f(t),.014) for t in np.linspace(0,1,15)],'iron',3,1.6,False)
    for i in range(11):
        t=(i+.5)/11;p=f(t);s=.27+.03*(i%2);c=[(.30,.10,.42),(1.2,1.0,.5),(.36,.14,.40),(1.0,.33,.06)][[0,1,0,3,0,1,2,0,1,0,3][i]];M=flat((p.x,p.y-.02,p.z),.12*sin(i*2),D(34));k=[0,1,0,2,0,1,2,0,1,0,2][i]
        if k==0:Q=[(0,-.35),(.25,-.55),(.45,-.42),(.75,-.6),(1.25,-.25),(1.05,.35),(.62,.12),(.32,.18),(.22,.45),(.08,.3),(-.08,.3),(-.22,.45),(-.32,.18),(-.62,.12),(-1.05,.35),(-1.25,-.25),(-.75,-.6),(-.45,-.42),(-.25,-.55)]
        if k==1:Q=[(.8*cos(a),.8*sin(a)-.2) for a in np.linspace(.75,tau-.75,12)]+[(.28+.52*cos(a),.55*sin(a)-.2) for a in np.linspace(tau-1.35,1.35,8)]
        if k==2:Q=[(((.85 if j%2==0 else .38)*sin(tau*j/10)),(.85 if j%2==0 else .38)*cos(tau*j/10)-.25) for j in range(10)]
        L=lambda a,b,w=0:M(a*s,b*s-.27*s-.03,w);prism(L,Q,-.012,.012,'trim',0,c,back=True)
        if k==0:[add('glow',[L(q*.11+a,.02+b,.016) for a,b in((-.05,-.03),(.05,-.03),(0,.06))],[PLAIN(.5,.5)]*3) for q in(-1,1)]
        if i in(2,5,8):lantern(tuple(f(t+.045)),.62,True,.9,3.6,(i//3)%3)
    node();deliver('bunting',[[-3,0,.3,.3],[3,0,.3,.3]],[0,1.5],{'sway':(5,{('line','rotation'):lambda t:(.10*sin(tau*t),0,.012*sin(tau*t+1))},10,True)},dict(span=6),ao=.8,rays=16,max_lights=3)
if which=='well':
    n=14
    for r_ in range(4):
        for i in range(n):a=tau*(i+.5*(r_%2))/n;box((1.0*sin(a),-.1+.25*r_,1.0*cos(a)),(.47,.25,.34),'rock',a,.05,rng.uniform(.88,1.12))
    lathe([(1.22,.88),(1.26,.94),(1.22,1.02),(.80,1.02),(.78,.9)],'trim',20,tint=mul(CREAM,.92));disc(0,0,.86,.42,'trim',lambda u,v:(u,v),20,1,(.01,.025,.05));disc(.12,.05,.34,.43,'glow',lambda u,v:SEA(.5+.45*u,.5+.4*v),14,2);LIGHTS.append([0,.9,.2,MOONG,2.0,1.1])   # there's a moon in it. There isn't one like it in the sky
    for s in(-1,1):sweep([(s*1.02,.7,0,.09),(s*1.08,1.9,.02,.08),(s*.98,2.65,0,.075)],'wood',7,(.75,.8,1.))
    P=saddle(0,0,2.3,1.25,2.6,1.0,.32,4,4,.16,1.2,axis='x',ridge=.12,droop=.1,tint=(.8,1.05,1.12));[gable(flat((s*1.12,0,0),s*pi/2),1.25,.95,2.6,mul(MUST,1.),3,1.2) for s in(-1,1)];node('drum',(0,2.15,0));sweep([(-1.25,2.15,0,.05),(1.35,2.15,0,.05)],'wood',6,1.);[sweep([(-.3+.6*t/20,2.15+.12*sin(t*1.6),.12*cos(t*1.6),.028) for t in np.linspace(0,20,50)],'straw',4,1.,False)];sweep([(1.35,2.15,0,.035),(1.4,1.85,0,.035),(1.65,1.83,0,.04)],'iron',5,1.6);node()
    sweep([(.12,2.1,.13,.02),(.12,1.45,.13,.02)],'straw',4,1.,False);lathe([(.15,0),(.2,.3),(.21,.32),(.17,.3),(.01,.22)],'wood',10,(.12,1.08,.13),tint=.95);sweep([(.12+.19*cos(a),1.38+.15*sin(a),.13,.012) for a in np.linspace(0,pi,7)],'iron',3,1.6,False)
    lantern((-.78,2.58,.42),.75,True,1.,4.2,1);bush((1.25,.25,.7),(.35,.3,.35),12,None,.4,.5);leaves(0,0,2.0,18,s0=.35,s1=.55);deliver('well',[[0,0,2.5,2.5]],[0,2.4],{'crank':(3,{('drum','rotation'):lambda t:(tau*2*t,0,0)},14,True)},None,ao=1.3,rays=22,max_lights=2)
