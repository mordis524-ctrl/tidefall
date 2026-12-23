"""The Snug, hall of the Kindly Dark, 13.4 x 10 m. No window. Armchairs, black velvet, very good cake, and everything they have put to rest.
Nodes: lulls_drawer (slides out), oldest_note (under glass), clock_hand, smoke_1..4, candle_flame (the only one left), chair_you.
Clips: idle (smoke, the one flame), drawer (3 s). Run: snug.py"""
from room_kit import *
rng.seed(58);X,ZN,ZS=6.7,-5.2,4.8;VEL=(.06,.035,.17);ROSE=(.4,.06,.17);DUSK=(.32,.1,.24);PALE=(1.35,1.0,1.05);CHARS=[(.3,.05,.14),(.1,.06,.2),(.3,.1,.32),(.55,.2,.24),(.05,.1,.2),(.2,.05,.12),(.36,.16,.1)]
pc=lambda u,v:((.012+.976*u)/2,(1.012+.976*v)/2)
node('floor');planks(-X,ZN,X,ZS,0,tint=(.2,.17,.5));disc(0,.1,2.75,.02,'parlor',lambda u,v:pc(.5+.49*u,.5+.49*v),40,4,(.6,.36,.85))
node('walls');M=north_wall(X,ZN,5.4,'trim',(.09,.05,.2))
def pleats(M,u0,u1,v0,v1,n,t,out=.12,swag=0):                # black velvet, floor to ceiling
    surf(lambda a,b:M(u0+(u1-u0)*a,v0+(v1-v0)*b,.05+out*(.5+.5*sin(a*n*tau))*(1-.25*b)),n*4,4,'trim',lambda a,b:(a*n*.3,-b*1.4),lambda a,b:mul(t,.75+1.15*max(0,sin(a*n*tau+.7))**2))
pleats(M,-X,-3.15,0,5.2,6,VEL);pleats(M,3.15,X,0,5.2,6,VEL);pleats(M,-1.6,1.6,3.6,5.2,5,VEL)
prism(M,rect(-X,5.0,X,5.3),0,.3,'wood',.06,(0.28,0.20,0.53));sweep([(-X,4.92,ZN+.24,.05),(X,4.92,ZN+.24,.05)],'brass',5)
for s in(-1,1):
    side_wall(s,X,ZN,ZS,0,'trim',(.09,.05,.2),H=5.4,cap='iron');W=flat((s*X,0,0),-s*pi/2)
    for i in range(7):
        a,b=-5.1+1.05*i,-5.1+1.05*(i+1);h=side_h(b,5.4)-.12;u0,u1=sorted((a*s,b*s))
        if h>.7:pleats(W,u0,u1,0,h,2,VEL,.1)
for i in range(12):                                          # a low dark wall, and at the door two candles, both out
    x=-X-.5+(2*X+1)*(i+.5)/12
    if abs(x)>1.3:box((x,-.6,ZS+.25),(1.17,1.1+rng.uniform(-.03,.03),.5),'trim',0,.07,mul((.17,.1,.3),rng.uniform(.85,1.15)))
for q in(-1,1):
    box((q*1.05,-.6,ZS+.25),(.5,1.45,.55),'trim',0,.07,(.2,.11,.34));lathe([(.11,0),(.12,.02),(.03,.05)],'brass',9,(q*1.05,.85,ZS+.25));lathe([(.08,.03),(.085,.3),(.03,.29)],'trim',8,(q*1.05,.85,ZS+.25),tint=PALE)
    P=[(q*1.05+(.02+.012*i)*sin(i*.8),1.17+.09*i,ZS+.25+.015*sin(i),max(.004,.03*sin(pi*(i+.4)/11)**.8)) for i in range(11)];sweep(P,'trim',5,(1.0,.8,1.35),False)
prism(flat((0,-.02,ZS+.25),pi,pi/2-.001),rect(-1.,-.1,1.,.95),0,.05,'cloth',.01,.35);node()
for i in range(4):                                           # felt slippers: please don't make a sound
    for q in(0,1):x,z=1.55+.48*i+.17*q,4.25;sweep([(x,.06,z+.14,.05),(x,.07,z,.075),(x,.08,z-.12,.085),(x,.05,z-.2,.03)],'trim',6,CHARS[i]);
# ---- the hearth: embers, never a flame
box((0,0,-4.75),(3.0,.14,1.3),'trim',0,.05,DUSK);prism(M,[(-1.5,0),(1.5,0),(1.5,2.5),(1.1,3.7),(-1.1,3.7),(-1.5,2.5)],0,.62,'trim',.08,(.17,.1,.3));Hh=flat((0,.14,ZN+.63))
q=archline(1.7,1.5,8);add('trim',[Hh(*p,.01) for p in q],None,(.02,.01,.02));voussoirs(Hh,1.7,1.5,.26,0,.16,9,legs=2);prism(Hh,rect(-1.75,1.92,1.75,2.08),0,.42,'wood',.04,(0.43,0.34,0.68))
for i in range(15):a=i*2.4;r=.1+.045*i;x=.62*r/.7*sin(a)*1.0;ball((x,.2+.09*(1-r/.75),ZN+.85+.12*cos(a)),rng.uniform(.07,.12),'glow' if False else 'trim',6,3,(.12,.05,.07) if i%3==0 else (.9,.16,.08),(1.2,.7,1.))
for i in range(9):x=-.5+.125*i;add('glow',[(x-.05,.2,ZN+1.0),(x+.05,.2,ZN+1.0),(x+.03,.3+.04*(i%3),ZN+.95),(x-.03,.3+.03*(i%2),ZN+.95)],[(2*.0+((1+.5+.3*sin(i))/3),(1.5+.25)/2)]*4 if False else [GLASS(.12,.15)]*4)
LIGHTS+=[[0,.7,ZN+1.7,'#ff7a50',4.6,1.7],[0,2.2,ZN+1.4,'#ff8a60',3.2,.7]]
# on the mantle: a clock with one hand (the boy fixed the other half), and the oldest note, under glass
Mt=lambda u:(u,2.22,ZN+.86);x,y,z=Mt(-.95);box((x,y,z),(.6,.7,.3),'wood',0,.04,(0.43,0.31,0.58));Ck=flat((x,y+.38,z+.155));prism(Ck,[(.23*cos(tau*i/16),.23*sin(tau*i/16)) for i in range(16)],0,.03,'trim',.01,PALE);[ball(tuple(Ck(.18*cos(tau*i/12),.18*sin(tau*i/12),.035)),.013,'iron',4,3,1.) for i in range(12)];node('clock_hand',tuple(Ck(0,0,.045)));sweep([(*Ck(-.03,-.03,.045),.014),(*Ck(.12,.1,.045),.008)],'iron',4,1.);node();prism(flat((x,y+.7,z)),[(-.34,0),(.34,0),(0,.24)],-.15,.15,'wood',.02,(0.50,0.34,0.63),back=True)
x,y,z=Mt(.9);lathe([(.3,0),(.3,.06),(.27,.08)],'wood',12,(x,y,z),tint=(.8,.5,.6));node('oldest_note',(x,y+.1,z));Nn=flat((x,y+.1,z+.04),-.12,.25);prism(Nn,rect(-.15,0,.15,.24),-.01,.01,'trim',0,PALE,back=True);add('trim',[Nn(-.15,.115,.013),Nn(.15,.115,.013),Nn(.15,.13,.013),Nn(-.15,.13,.013)],None,(.8,.05,.05));node()
for a in np.arange(8)*tau/8:sweep([(x+.26*sin(a),y+.07,z+.26*cos(a),.006),(x+.26*sin(a),y+.36,z+.26*cos(a),.006),(x+.15*sin(a),y+.52,z+.15*cos(a),.006),(x,y+.57,z,.006)],'trim',3,1.5,False)
ball((x,y+.6,z),.04,'brass',6,4);LIGHTS.append([x,y+.5,z+.5,'#ffc0a0',1.3,.9])
# ---- the wall of things that have been ended. Every one of them asked
N=lambda u,v,w=0:M(u,v,w+.2)
for s in(-1,1):
    c=s*2.35
    for k,y in enumerate((1.15,1.95,2.75,3.5)):prism(M,rect(c-.78,y,c+.78,y+.07),0,.46,'wood',.02,(0.40,0.29,0.58))
    for q in(-.82,.76):prism(M,rect(c+q,0,c+q+.07,4.2),0,.48,'wood',.02,(0.37,0.27,0.53))
    prism(M,rect(c-.8,0,c+.8,1.0),0,.5,'wood',.03,(0.34,0.24,0.50))
SHOW=[]
def candle(x,y,z,h,r=.05,smoke=False):
    lathe([(r*.7,0),(r,.02),(r,h),(r*.4,h-.01)],'trim',6,(x,y,z),tint=PALE);sweep([(x,y+h-.01,z,.008),(x+.01,y+h+.05,z,.006)],'iron',3,.8)
for s in(-1,1):
    c=s*2.35;at=lambda u,k:(c+u,(1.22,2.02,2.82,3.57)[k],ZN+.27)
    for i in range(7):x,y,z=at(-.62+.2*i,3);candle(x,y,z+.03*sin(i*4),.16+.1*((i*3)%4)/3)
    if s<0:
        x,y,z=at(-.45,2);lathe([(.12,0),(.16,.05),(.16,.28),(.1,.36),(.11,.4)],'trim',9,(x,y,z),tint=(.35,.2,.5));sweep([(x-.07,y+.15,z+.165,.01),(x,y+.2,z+.17,.01),(x+.07,y+.15,z+.165,.01)],'trim',3,1.5)                 # the last word of an argument
        x,y,z=at(.1,2);box((x,y,z),(.34,.26,.26),'wood',.1,.02,(0.50,0.34,0.53));sweep([(x+.17,y+.13,z+.1,.015),(x+.3,y+.13,z+.1,.015),(x+.3,y+.22,z+.1,.015)],'brass',4)                                                              # nine notes of a song
        x,y,z=at(.55,2);lathe([(.12,0),(.14,.03),(.03,.08),(.03,.2),(.1,.3),(.12,.42),(.11,.42)],'trim',8,(x,y,z),tint=(.3,.4,.6))
        x,y,z=at(-.4,1);[sweep([(x-.12+.24*i,y,z+.05,.055),(x-.12+.24*i,y+.08,z-.05,.07),(x-.12+.24*i,y+.3,z-.1,.075)],'wood',6,(0.43,0.27,0.47)) for i in(0,1)]                                                                                    # the shoes of a long goodbye
        x,y,z=at(.35,1);box((x,y,z),(.5,.42,.08),'wood',-.1,.02,(0.56,0.41,0.63));add('trim',[(x-.18,y+.06,z+.06),(x+.18,y+.06,z+.03),(x+.18,y+.36,z+.03),(x-.18,y+.36,z+.06)],None,PALE);[add('iron',[(x-.14+.1*i,y+.1+.08*j,z+.065-.02*i/3),(x-.08+.1*i,y+.1+.08*j,z+.06-.02*i/3),(x-.08+.1*i,y+.15+.08*j,z+.06-.02*i/3),(x-.14+.1*i,y+.15+.08*j,z+.065-.02*i/3)],None,1.6 if (i+j)%3 else .4) for i in range(3) for j in range(3)]   # a Tuesday
    else:
        x,y,z=at(-.4,2);ball((x,y+.2,z),.2,'trim',9,6,(.45,.3,.6),(1,.95,.9));[sweep([(x+q*.06,y+.22,z+.18,.012),(x+q*.1,y+.21,z+.17,.012)],'iron',3,.8) for q in(-1,1)];sweep([(x-.03,y+.14,z+.19,.01),(x+.03,y+.14,z+.19,.01)],'iron',3,.8)                    # a rumor, asleep
        x,y,z=at(.2,2);lathe([(.16,0),(.14,.12),(.06,.2),(.02,.3)],'brass',9,(x,y,z));x,y,z=at(.58,2);candle(x,y,z,.3,.07)
        x,y,z=at(-.35,1);lathe([(.1,0),(.17,.1),(.17,.24),(.08,.34)],'trim',9,(x,y,z),tint=ROSE);[sweep([(x,y+.33,z,.01),(x+.1*sin(a),y+.5,z+.06*cos(a),.012),(x+.17*sin(a),y+.48,z+.1*cos(a),.03)],'wood',4,.8) for a in(-1.2,-.2,.9)]                              # flowers for somebody who came back
        x,y,z=at(.3,1);[box((x+.02*i,y+.06*i,z),(.4,.055,.28),'trim',.1*i-.1,.01,CHARS[i]) for i in range(5)]
    LIGHTS.append([c,2.6,ZN+1.2,'#ff9a80',2.6,.9])
# ---- the cabinet of little drawers, and Lull's
CX,CZ=-5.55,-1.2;box((CX,0,CZ),(.95,.14,2.5),'wood',0,.03,(0.34,0.24,0.53));box((CX,.14,CZ),(.85,1.75,2.4),'wood',0,.04,(0.31,0.22,0.48));box((CX,1.89,CZ),(1.0,.1,2.6),'wood',0,.03,(0.50,0.35,0.73));Cf=flat((CX+.43,0,CZ),pi/2)
for i in range(4):
    for j in range(4):
        u,v=-.87+.58*i,.3+.4*j;mine=(i,j)==(2,2)
        if mine:node('lulls_drawer',tuple(Cf(u,v,0)));box(tuple(Cf(u,v-.13,-.3)),(.5,.24,.44),'wood',pi/2,.02,(0.43,0.31,0.58));Nn=flat(tuple(Cf(u,v+.02,-.22)),pi/2,.5);prism(Nn,rect(-.14,0,.14,.2),0,.012,'trim',0,PALE)
        prism(Cf,rect(u-.26,v-.17,u+.26,v+.17),0,.05,'wood',.02,(0.59,0.41,0.79) if mine else (.68,.44,.6));ball(tuple(Cf(u,v,.07)),.035,'brass',6,3)
        if mine:node()
for i,(z,h) in enumerate(((-1.95,.3),(-1.7,.2),(-1.5,.36),(-.4,.26))):candle(CX-.1+.12*(i%2),1.99,z,h,.07)
lathe([(.16,0),(.18,.03),(.05,.08)],'brass',9,(CX+.1,1.99,-.85));sweep([(CX+.1,2.02,-.85,.02),(CX+.1,2.2,-.85,.02),(CX+.14,2.42,-.85,.07),(CX+.14,2.5,-.85,.005)],'brass',5)                                        # a snuffer
# ---- armchairs. Each has started to look like somebody
SEAT=[]
def armchair(x,z,yaw,c,nm=None,k=0):
    if nm:node(nm,(x,0,z))
    r=Matrix.Rotation(yaw,3,'Y');q=lambda u,y,w:tuple(V((x,0,z))+r@V((u,y,w)));s=[1.,1.12,.92,1.05,.98,1.1,1.][k%7];hb=[1.25,1.05,1.5,1.15,1.35,1.1,1.3][k%7]
    for u in(-.36,.36):
        for w in(-.32,.36):ball(q(u*s,.06,w),.07,'wood',6,3,.8)
    box(q(0,.1,0),(.95*s,.28,.9),'trim',yaw,.07,mul(c,.8));B_=flat(q(0,.38,.02),yaw)
    surf(lambda a,b:q((a-.5)*.68*s,.52-.09*sin(pi*a)*sin(pi*b),.44-.78*b),6,4,'trim',lambda a,b:(a*.3,b*.3),lambda a,b:mul(c,1.25+.5*sin(pi*a)*sin(pi*b)));surf(lambda a,b:q((a-.5)*.68*s,.38+.14*b,.44),6,1,'trim',lambda a,b:(a*.3,b*.1),mul(c,1.05))
    n=10;prof=lambda t:(cos(pi*t),sin(pi*t));K=flat(q(0,.38,-.3),yaw,D(9));out=[(-.46*s,0),(.46*s,0)]+[(.5*s*cos(pi*i/n),hb-.5+.42*sin(pi*i/n)**.8) for i in range(n+1)];prism(K,out,-.14,.1,'trim',.08,c,back=True)
    for i in range(5):ball(tuple(K(-.26*s+.13*s*i,hb-.52+.1*(i%2),.105)),.022,'brass',5,3,.8)
    for u in(-1,1):sweep([(*q(u*.43*s,.58,-.36),.09),(*q(u*.45*s,.64,-.05),.12),(*q(u*.45*s,.62,.34),.13),(*q(u*.45*s,.6,.46),.1)],'trim',7,mul(c,1.15));sweep([(*q(u*.45*s,.14,.36),.1),(*q(u*.45*s,.6,.38),.115)],'trim',6,mul(c,1.))
    SEAT.append([round(x,2),.46,round(z,2),round(yaw,2)])
    if nm:node()
CH=[(-2.55,-1.75,.75),(2.55,-1.75,-.75),(-3.15,.55,1.45),(3.15,.55,-1.45),(-1.75,2.35,2.6),(1.75,2.35,-2.6)]
for i,(x,z,a) in enumerate(CH):armchair(x,z,a,CHARS[i],'chair_you' if i==3 else None,i)
prism(flat((-3.0,.52,.55),1.45,-1.2),rect(-.3,-.1,.3,.35),0,.05,'cloth',.02,.8);sweep([(2.3,.72,-1.35,.06),(2.0,.66,-1.2,.07),(1.9,.3,-1.1,.06)],'trim',5,ROSE)
# ---- the round table: excellent cake, one slice gone, and the last lit candle
lathe([(.55,0),(.55,.06),(.14,.16),(.1,.5),(.3,.62)],'wood',10,(0,0,.1),tint=(.6,.4,.5));lathe([(.3,.6),(1.0,.62),(1.05,.68),(1.0,.74),(.01,.74)],'wood',20,(0,0,.1),tint=(.75,.48,.6));lathe([(.62,.745),(.6,.752),(.01,.753)],'trim',18,(0,0,.1),tint=(1.2,.8,.9))
lathe([(.2,0),(.24,.03),(.05,.08),(.05,.2),(.4,.26),(.42,.3),(.01,.3)],'trim',14,(-.15,.75,.1),tint=1.3);c0=V((-.15,1.05,.1))
for j,(y0,y1,r,t) in enumerate(((0,.13,.34,(.16,.05,.07)),(.13,.17,.345,PALE),(.17,.3,.34,(.16,.05,.07)),(.3,.36,.35,(1.1,.45,.55)))):
    a0,a1=.5,tau-.25;lathe([(r,y0),(r,y1)],'trim',18,tuple(c0),a0,a1,tint=t);[add('trim',[c0+V((0,y0,0)),c0+V((r*sin(a),y0,r*cos(a))),c0+V((r*sin(a),y1,r*cos(a))),c0+V((0,y1,0))][::q],None,mul(t,1.15)) for a,q in((a0,-1),(a1,1))]
lathe([(.35,.36),(.01,.37)],'trim',18,tuple(c0),.5,tau-.25,tint=(1.25,.55,.65));[ball((c0.x+.27*sin(a),c0.y+.39,c0.z+.27*cos(a)),.04,'trim',6,4,(.7,.04,.1)) for a in np.linspace(.8,5.8,8)]
for x,z,sl in((.5,.45,1),(.62,-.3,0),(-.62,.55,1)):lathe([(.12,0),(.17,.02),(.01,.02)],'trim',10,(x,.75,z),tint=PALE);(prism(flat((x,.775,z),.6+pi,pi/2-.001),[(-.05,-.1),(.05,-.1),(0,.13)],0,.13,'trim',.01,(.2,.06,.08)) if sl else [ball((x+.05*sin(a),.78,z+.05*cos(a)),.012,'trim',4,3,(.2,.06,.08)) for a in(0,1.5,3.6)])
x,z=.38,-.05;lathe([(.12,0),(.13,.02),(.05,.04),(.05,.08)],'brass',9,(x,.75,z));lathe([(.05,.06),(.05,.3),(.02,.29)],'trim',8,(x,.75,z),tint=PALE);node('candle_flame',(x,1.05,z))
for i in range(5):
    a,b=tau*i/5,tau*(i+1)/5
    for (r0,h0),(r1,h1) in(((.012,0),(.04,.06)),((.04,.06),(.0,.19))):q=[(x+r0*sin(a),1.05+h0,z+r0*cos(a)),(x+r0*sin(b),1.05+h0,z+r0*cos(b)),(x+r1*sin(b),1.05+h1,z+r1*cos(b)),(x+r1*sin(a),1.05+h1,z+r1*cos(a))];q=q if r1 else q[:3];add('glow',q,[GLASS(.5,.3+h0*3)]*2+[GLASS(.5,.3+h1*3)]*(len(q)-2))
node();LIGHTS.append([x,1.5,z+.1,'#ffb478',4.8,1.5])
# ---- smoke that never quite finishes, over candles on the floor by the walls
SMK=[(4.9,-3.6),(-4.2,-4.1),(5.5,.7),(-5.4,2.4)]
for k,(x,z) in enumerate(SMK):
    for i in range(6):a=i*2.4;candle(x+.12*sqrt(i)*1.4*sin(a),0,z+.12*sqrt(i)*1.4*cos(a),.75-.1*i+.06*(i%2),.075)
    node(f'smoke_{k+1}',(x,.8,z));n=16;P=[(x+(.03+.013*i)*sin(i*.75+k),.82+.105*i,z+(.02+.008*i)*cos(i*.75+k),max(.004,.034*sin(pi*(i+.4)/n)**.8)) for i in range(n)];sweep(P,'trim',5,(1.0,.8,1.35),False);node()
# a coat stand of pockets: this is where the notes arrive
x,z=5.35,-2.0;sweep([(x,0,z,.06),(x,2.2,z,.05)],'wood',6,(0.50,0.34,0.63));[sweep([(x,.0,z,.05),(x+.35*sin(a),.03,z+.35*cos(a),.04)],'wood',4,.7) for a in(0,2.1,4.2)]
for i,a in enumerate((.2,1.5,-1.1)):
    ux,uz=sin(a),cos(a);sweep([(x,2.0,z,.03),(x+.2*ux,2.12,z+.2*uz,.02)],'brass',4);sweep([(x+.2*ux,2.05,z+.2*uz,.06),(x+.24*ux,1.85,z+.24*uz,.2),(x+.25*ux,1.2,z+.25*uz,.22),(x+.26*ux,.6,z+.26*uz,.28)],'trim',7,CHARS[(i*2+1)%7]);Pk=flat((x+.47*ux,1.1,z+.47*uz),a);prism(Pk,rect(-.13,0,.05,.18),-.03,.02,'trim',.01,mul(CHARS[(i*2+1)%7],1.8));prism(Pk,rect(-.1,.1,.02,.27),-.015,.0,'trim',0,PALE)
box((5.6,0,2.6),(.85,.5,.8),'trim',.2,.08,ROSE);box((5.62,.5,2.6),(.5,.07,.4),'trim',.5,.01,CHARS[4]);box((5.6,.57,2.6),(.46,.06,.36),'trim',.3,.01,CHARS[0])
clips={'idle':(8,{**{(f'smoke_{k}','rotation'):(lambda t,k=k:(.05*sin(tau*t+k),tau*t*(1 if k%2 else -1),.05*cos(tau*t+k))) for k in(1,2,3,4)},('candle_flame','scale'):lambda t:(1+.08*sin(tau*7*t),1+.13*sin(tau*5*t)+.06*sin(tau*11*t),1),('clock_hand','rotation'):lambda t:(0,0,.05*max(0,sin(tau*8*t))**8)},12,True),
 'drawer':(3,{('lulls_drawer','translation'):lambda t:(.36*(min(1,t/.3)**2*(3-2*min(1,t/.3))-max(0,min(1,(t-.72)/.2))),0,0)},16,False)}
deliver('snug',[[0,-4.75,3.0,1.2],[2.35,ZN+.25,1.8,.7],[-2.35,ZN+.25,1.8,.7],[CX,CZ,1.0,2.6],[0,.1,2.1,2.1]]+[[x,z,1.05,1.05] for x,z,_ in CH]+[[x,z,.9,.9] for x,z in SMK]+[[5.35,-2.0,1.0,1.0],[5.6,2.6,1.0,1.0]],[-.4,3.3],clips,
 dict(name='The Snug',room=True,noShadow=['walls','floor'],hidden=[],walk=dict(x=[-6.3,6.3],z=[-4.0,4.5]),spots=dict(door=[0,4.4],lull=[-3.9,-1.0],hearth=[0,-3.4],cake=[-.15,1.4,.1],yourChair=SEAT[3],drawer=[-4.4,-1.0],oldestNote=[.9,2.4,ZN+.9],notes=[4.5,-1.7],seats=SEAT)),ao=1.8,rays=20,ground=False,max_lights=6)
