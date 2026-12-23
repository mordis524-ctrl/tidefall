"""The bell tower of Stairwater, 35 m. The tower IS a stair: one stone ribbon winds up it to the bell.
The bell has no rope. Its rope, thick and red, is tied round the top arches in one enormous wrong-looking knot, and goes up into the sky.
Nodes: body, cloth, bell (swings about its beam), clapper, rope_top (empty: where the model's rope ends and the sky's begins).
Clips: ring (4 s), sway. Run: python3 tools/atelier/redmoon/bell_tower.py
With the word `sky_door` it builds another piece instead: a stair of loose stones to a small lit door that stands on nothing (same origin)."""
import sys;SKY='sky_door' in sys.argv
import grand as g
from grand import *
D=math.radians;W_=1.45;T=2.25;YB=18.5;A0=D(-25);RD=2.9;RT=RD+W_;R0=RT+W_*T;STEPS=60
Y=lambda t:YB*(t/T)**1.04                                   # t = turns climbed
Ro=lambda t:R0-W_*t
Ri=lambda t:Ro(t+1) if t<T-1 else RD
ang=lambda t:A0+t*tau
P=lambda t,r,y:V((r*sin(ang(t)),y,r*cos(ang(t))))
N=76;PAR=.72
def shade(t):return .93+.09*sin(t*23)+.03*sin(t*61)
if SKY:
    # ---- the steps that go on without the tower
    NS=27;a1=ang(T)+D(3);span=D(322)
    def fly(q):
        a=a1+span*q;y=YB+.1+12.15*q**1.03;r=6.0+1.35*sin(min(1,q/.55)*pi/2)-4.0*max(0,(q-.58)/.42)**1.25;return a,y,r
    for i in range(NS):
        a,y,r=fly(i/(NS-1));w=2.0-.3*(i/NS);d=1.06;M=lambda u,v,w_=0:V((r*sin(a),y,r*cos(a)))+V((sin(a),0,cos(a)))*u+V((cos(a),0,-sin(a)))*v+V((0,1,0))*w_
        k=rng.uniform(-.07,.07);o=[(-w/2,-d/2+k),(w/2,-d/2-k),(w/2+.06,d/2-k),(-w/2-.04,d/2+k)]
        ro=lambda s,dy:[M(u*s,v*s,dy) for u,v in o]
        c=tone(.06);T0,T1,T2,T3=ro(.92,.0),ro(1,-.07),ro(.96,-.3),ro(.5,-.62-.2*rng.random())
        add('trim',T0[::-1] if (T0[1]-T0[0]).cross(T0[2]-T0[1]).y<0 else T0,None,mul(c,1.06))
        for A,B,s in((T0,T1,1.1),(T1,T2,.95),(T2,T3,.72)):
            for j in range(4):
                z=[B[j],B[(j+1)%4],A[(j+1)%4],A[j]];n=(z[1]-z[0]).cross(z[2]-z[0]);ce=sum(z,V((0,0,0)))/4-(M(0,0,-.3))
                add('trim' if s>.8 else 'stone',z if n.dot(ce)>0 else z[::-1],None,mul(c,s))
        if i%6==3:lamp(tuple(M(w/2-.28,0,.2)),.8,.8,radius=4)
    # the little door
    a,y,r=fly(1.0);a+=D(19);r-=.05;C=V((r*sin(a),y+.12,r*cos(a)))
    lathe([(.01,-2.7),(.3,-2.3),(.75,-1.5),(1.5,-.75),(2.0,-.3),(1.95,0),(.01,.03)],'stone',11,tuple(C),wob=.08,tint=(1,.97,.95))
    Mz=flat(tuple(C+V((0,.02,-.2))),D(4));DW,DH=1.9,3.3
    voussoirs(Mz,DW,DH,.55,-.5,.25,9,legs=3,bevel=.05)
    q=archline(DW,DH,8);sea=lambda p:SEA(p[0]/DW+.5,p[1]/DH)
    add('glow',[Mz(*p,-.1) for p in q],[sea(p) for p in q]);add('glow',[Mz(*p,-.3) for p in q][::-1],[sea(p) for p in q][::-1])
    prism(Mz,rect(-1.5,-.02,1.5,.16),-.55,.7,'trim',.05)
    hinge=Mz(-DW/2+.03,.16,.2);Mh=flat(tuple(hinge),D(4)-D(112))
    prism(Mh,[(p[0]+DW/2-.05,p[1]) for p in archline(DW-.1,DH-.2,8)],-.06,.07,'wood',.02,(.45,1.0,1.02),back=True)
    for w in(.06,-.12):
        for h in(.6,2.0):prism(Mh,rect(.03,h,1.3,h+.16),w,w+.06,'brass',.02)
    LIGHTS.append([*Mz(0,1.5,1.0),'#2fe8ad',6,1.5]);lamp(tuple(Mz(1.5,.0,.75)),1.,.8,radius=4)
    bush(tuple(C+V((-1.5,.15,.5))),.6,16,None,.7,.75);bush(tuple(C+V((1.6,.0,-.2))),.5,12,None,.7,.7)
    vine(flat(tuple(C+V((.2,-1.6,1.4))),0),[(-1.1,1.4),(-.6,.2)],.3,.2,.7,.6)
    info=[round(float(v),2) for v in C]
    deliver('sky_door',[],[-1.6,8.4],None,dict(origin='bell_tower',door=info),max_lights=4,ao=3,rays=24,ground=False);sys.exit()
# ---- the winding wall, from each step down to the turn below
for i in range(N):
    t0,t1=T*i/N,T*(i+1)/N;nv=6
    def wall(t,q):
        lo=Y(t-1)-.05 if t>=1 else 0.;hi=Y(t)+PAR;y=lo+(hi-lo)*q
        flare=.55*max(0,1-y/2.2)**2 if t<1 else 0
        return P(t,Ro(t)+.12-.3*q+flare+.03*sin(y*2.1+t*17),y)
    for j in range(nv):
        q0,q1=j/nv,(j+1)/nv;p=[wall(t0,q0),wall(t1,q0),wall(t1,q1),wall(t0,q1)]
        add('stone',p,[(t*tau*6.37/5*1.0,-x.y/5) for t,x in zip((t0,t1,t1,t0),p)],mul(shade((t0+t1)/2),1))
    # coping: a fat rounded lip that draws the spiral from far away
    prof=[(-.02,PAR-.12),(.16,PAR-.08),(.18,PAR+.12),(.04,PAR+.22),(-.3,PAR+.2),(-.4,PAR+.02),(-.38,-.05)]
    for (a,b),(c,d) in zip(prof,prof[1:]):
        k='trim' if d>0 else 'stone'
        add(k,[P(t0,Ro(t0)-.2+a,Y(t0)+b),P(t1,Ro(t1)-.2+a,Y(t1)+b),P(t1,Ro(t1)-.2+c,Y(t1)+d),P(t0,Ro(t0)-.2+c,Y(t0)+d)],[(t0*13.5+a,b/2),(t1*13.5+a,b/2),(t1*13.5+c,d/2),(t0*13.5+c,d/2)] if k=='trim' else None,(1.02 if i%3 else .92))
# the drum above the last turn
for i in range(40):
    t0,t1=T-1+i/40,T-1+(i+1)/40
    for j in range(5):
        f=lambda t,q:P(t,RD-.05,Y(t)-.05+(YB-Y(t)+.05)*q)
        p=[f(t0,j/5),f(t1,j/5),f(t1,(j+1)/5),f(t0,(j+1)/5)];add('stone',p,[(t*3.8,-x.y/5) for t,x in zip((t0,t1,t1,t0),p)])
# steps
for i in range(STEPS):
    t0,t1=T*i/STEPS,T*(i+1)/STEPS;y0,y1=Y(t0),Y(t1);c=tone(.05)
    a=lambda t,o:P(t,Ro(t)-.55 if o else Ri(t)-.12,0)
    q=lambda t,o,y:V((a(t,o).x,y,a(t,o).z))
    add('trim',[q(t0,1,y1),q(t1,1,y1),q(t1,0,y1),q(t0,0,y1)],None,mul(c,1.05))
    add('trim',[q(t0,0,y0-.02),q(t0,1,y0-.02),q(t0,1,y1),q(t0,0,y1)],None,mul(c,.74))
end=T   # last riser is flush with the belfry floor
# newel posts with lanterns along the spiral
posts=[.02]+[.02+k/6 for k in range(1,14) if .02+k/6<T-.06]
for k,t in enumerate(posts):
    p=P(t,Ro(t)-.22,Y(t));yaw=ang(t)
    box((p.x,p.y-.1,p.z),(.62,1.35,.62),'trim',yaw,.07);box((p.x,p.y+1.25,p.z),(.8,.2,.8),'trim',yaw,.07)
    lamp((p.x,p.y+1.6,p.z),1.12,1.05,radius=6)
# ---- things on the walls
def face_r(t,y):                                            # where the wall's face really is
    lo=Y(t-1)-.05 if t>=1 else 0.;return Ro(t)+.12-.3*max(0,min(1,(y-lo)/(Y(t)+PAR-lo)))+(.55*max(0,1-y/2.2)**2 if t<1 else 0)
def on(t,dy=0):
    def M(u,v,w=0):q=t+u/(tau*Ro(t));return P(q,face_r(q,v+dy)+.05+w,v+dy)
    return M
def hole(deg):                                              # turns whose wall faces this way
    return [t for t in [(D(deg)-A0)/tau+k for k in range(-1,4)] if .25<t<T]
for deg,h,k in ((0,2.7,1),(38,1.9,0),(-42,1.9,0),(85,2.1,0),(-90,2.1,0),(180,2.2,0)):
    for t in hole(deg):
        if t<.45 or (deg in(38,-42) and t>1.6):continue
        lo=Y(t-1) if t>=1 else 0;y=lo+(Y(t)-lo)*.44
        window(on(t,y),0,0,1.75 if k else 1.0,h+.5*k,shutters=not k and deg in(38,-42),box_=k==1,th=.36 if k else .27,n=9 if k else 7 if abs(deg)<100 else 5,bevel=.03 if abs(deg)<60 else 0)
# arch brackets under the coping (a row of small corbels): reads as a dotted line that climbs
for i in range(48):
    t=.35+(T-.38)*i/47;M=on(t,Y(t)+.28);prism(M,[(-.13,0),(.13,0),(.17,.42),(-.17,.42)],0,.3,'trim',0,.9)
# front door into the tower, at the foot, and the door on the nook
tn=(D(0)-A0)/tau+1
Md=lambda u,v,w=0:P(.985+u/(tau*Ro(.985)),Ro(.985)+.05+w,v)
p=archline(1.7,2.7,7);prism(Md,p,-.1,.5,'wood',.02,(.8,1.0,1.05));voussoirs(Md,1.7,2.7,.42,-.2,.72,9,legs=3,bevel=.05)
for q in(.55,1.5):prism(Md,rect(-.75,q,.45,q+.13),.48,.56,'iron',.02,2.)
ball(tuple(Md(.55,1.15,.6)),.1,'brass',7,4);prism(Md,rect(-1.35,-.05,1.35,.16),-.1,1.15,'trim',.06)
lamp(bracket(tuple(Md(-1.75,2.9,-.2)),tuple(M_normal(Md)),.9),.85,1.,radius=5.5)
tk=T-.82;Mk=lambda u,v,w=0:P(tk+u/(tau*RD),RD-.05+w,Y(tk)+.25+v)
add('glow',[Mk(*q,.04) for q in archline(1.3,2.5,7)],[HONEY(q[0]/1.3+.5,q[1]/2.5) for q in archline(1.3,2.5,7)]);voussoirs(Mk,1.3,2.5,.3,0,.26,9)
# ---- belfry
RB=4.55;YF=YB;HA=6.9;YT=26.45
lathe([(RD,YB-1.7),(RD+.25,YB-1.5),(RD+.3,YB-1.2),(RD+.1,YB-1.1)],'trim',32)
lathe([(RD,YB-1.2),(4.6,YB-.35),(5.0,YB-.3)],'stone',32,tint=.8)
for i in range(20):
    a=tau*i/20;M=flat((RD*sin(a),YB-1.55,RD*cos(a)),a)
    sd=[(0,0),(.55,.12),(1.25,.62),(1.95,.98),(1.95,1.3),(0,1.3)]
    for s in(-1,1):add('trim',[M(s*.24,v,u) for u,v in (sd[::-1] if s<0 else sd)],None,.95)
    for (u0,v0),(u1,v1) in zip(sd[:4],sd[1:5]):add('trim',[M(-.24,v0,u0),M(.24,v0,u0),M(.24,v1,u1),M(-.24,v1,u1)],None,1.)
lathe([(4.7,YB-.3),(5.3,YB-.28),(5.45,YB-.12),(5.42,YB+.05),(5.3,YB+.12),(.01,YB+.12)],'trim',36,tint=1.02)
def hexp(r,k,y):a=D(30+60*k);return V((r*sin(a),y,r*cos(a)))
side=RB                                                     # a hexagon's side equals its radius
op=side-1.12
for k in range(6):
    am=D(60*k);ap=RB*cos(D(30));M=flat((ap*sin(am),YF,ap*cos(am)),am);r=op/2;hs=HA-r
    n=10;arc=[(r*cos(pi*i/n),hs+r*sin(pi*i/n)) for i in range(n+1)];th=.95;top=YT-YF
    ed=side/2
    for w,sg in((0,1),(-th,-1)):
        e=ed if sg>0 else ed-th*.577;f=lambda *q:add('stone',[M(u,v,w) for u,v in (q if sg>0 else q[::-1])],[((u+k*side)/5,-(v+YF)/5) for u,v in (q if sg>0 else q[::-1])],1. if sg>0 else .9)
        for y0,y1 in((0,hs/2),(hs/2,hs)):f((r,y0),(e,y0),(e,y1),(r,y1));f((-e,y0),(-r,y0),(-r,y1),(-e,y1))
        f((r,hs),(e,hs),(e,top),(r,top));f((-e,hs),(-r,hs),(-r,top),(-e,top))
        for a,b in zip(arc,arc[1:]):f(b,a,(a[0],top),(b[0],top))
    out=[(r,0),(r,hs/2)]+arc+[(-r,hs/2),(-r,0)]
    for a,b in zip(out,out[1:]):add('trim',[M(*a,0),M(*a,-th),M(*b,-th),M(*b,0)][::-1],None,.92)
    voussoirs(M,op,HA,.46,-.02,.24,9 if k in(0,1,5) else 5,legs=4 if k in(0,1,5) else 2,bevel=.05 if k in(0,1,5) else 0)
    # balustrade in the opening
    prism(M,rect(-r,.95,r,1.18),-.5,.1,'trim',.05)
    for q in range(5 if k in(0,1,5) else 0):x=(q-2)*op/5;c=M(x,.1,-.2);lathe([(.1,0),(.17,.25),(.08,.55),(.13,.85)],'trim',6,tuple(c))
    # corner: a round column with a big capital
    c=hexp(RB+.02,k,YF)
    lathe([(.6,.1),(.6,.35),(.42,.55),(.36,.8),(.33,5.7),(.42,5.9),(.64,6.45),(.72,6.75),(.72,7.0)],'trim',12,(c.x,YF,c.z),tint=1.03)
    lathe([(.4,5.7),(.5,5.8),(.4,5.9)],'brass',12,(c.x,YF,c.z))
lathe([(4.6,YT-.5),(4.95,YT-.35),(5.05,YT-.1),(4.6,YT+.0)],'trim',36,tint=1.05)
lathe([(4.9,YT-.35),(3.4,YT-.3),(.01,YT-.25)],'wood',24,tint=.6)
# ---- roof: a bent witch's hat of tile
prof=[(r,y+.7) for r,y in [(6.35,25.75),(5.55,26.15),(4.55,27.0),(3.35,28.35),(2.2,29.95),(1.2,31.5),(.42,32.8)]]
cp=np.array([(r,y) for r,y,*_ in curve([(r,y,0) for r,y in prof],6)])
def hat(b):
    x=b*(len(cp)-1);i=min(int(x),len(cp)-2);return cp[i]+(cp[i+1]-cp[i])*(x-i)
for k in range(6):
    def f(a,b,k=k):
        r,y=hat(b);p=hexp(r,k-1,y)*(1-a)+hexp(r,k,y)*a;lift=.35*(abs(2*a-1)**3)*(1-b)**2;return (p.x,p.y+lift,p.z)
    tiles(f,5,11,6.3,8.6,.13)
    e=[V(f(i/6,0)) for i in range(7)]
    for a,b in zip(e,e[1:]):
        add('trim',[a+V((0,-.3,0))-a.normalized()*.0,b+V((0,-.3,0)),b,a],None,1.);add('wood',[a*.86+V((0,YT*.14-.2,0)),b*.86+V((0,YT*.14-.2,0)),b+V((0,-.3,0)),a+V((0,-.3,0))],None,.6)
    sweep([(*(V(f(1,b))+V((0,.16,0))),.2-.07*b) for b in np.linspace(0,1,10)],'trim',6,1.15)
    c=V(f(1,0));ball((c.x,c.y+.18,c.z),.24,'brass',8,5)
    ch=c+V((0,-.3,0));sweep([(*ch,.03),(ch.x,ch.y-.45,ch.z,.03)],'iron',4);lamp((ch.x,ch.y-1.75,ch.z),1.15,.9,radius=5)
for k in(0,2,4):                                            # dormers
    am=D(60*k);y=27.85;r=4.35*cos(D(30));M=flat((r*sin(am),y,r*cos(am)),am)
    prism(M,archline(1.25,1.75,8),-1.4,.28,'stone',.04);window((lambda u,v,w=0,M=M:M(u,v,w+.29)),0,.2,.8,1.3,sill=False,th=.18,n=7,out=.16);
    for q in range(8):
        a0,a1=pi*q/8,pi*(q+1)/8;R=.85;h=1.75-.625
        z=[M(R*cos(a0),h+R*sin(a0),.5),M(R*cos(a1),h+R*sin(a1),.5),M(R*cos(a1),h+R*sin(a1),-1.6),M(R*cos(a0),h+R*sin(a0),-1.6)]
        add('roof',z[::-1] if False else [z[0],z[3],z[2],z[1]],[(0,0),(0,1),(.14,1),(.14,0)],.95)
        add('roof',[M(.63*cos(a0),h+.63*sin(a0),.5),M(R*cos(a0),h+R*sin(a0),.5),M(R*cos(a1),h+R*sin(a1),.5),M(.63*cos(a1),h+.63*sin(a1),.5)],[(0,.1),(0,.2),(.14,.2),(.14,.1)],1.1)
lathe([(r,y+1.5) for r,y in [(.55,31.75),(.6,31.9),(.34,32.05),(.2,32.25),(.36,32.45),(.42,32.65),(.3,32.9),(.1,33.0),(.05,33.2),(.0,33.5)]],'brass',10)
# ---- the bell
BY=24.45
box((0,BY-.12,0),(8.2,.55,.6),'wood',0,.07,.9,True)
LIGHTS+=[[0,YB+.9,2.6,'#ffb050',6.5,.7],[2.4,YB+.9,-1.6,'#ffb050',6,.5],[-2.4,YB+.9,-1.6,'#ffb050',6,.5]]
node('bell',(0,BY,0))
box((0,BY-.5,0),(2.6,.62,.52),'wood',0,.08,1.05,True)
for s in(-1,1):sweep([(s*.55,BY-.95,0,.1),(s*.6,BY-.3,0,.1),(s*.6,BY+.22,0,.1)],'iron',6,2.)
bell=[(.0,-.72),(.55,-.74),(.82,-.86),(.95,-1.1),(1.0,-1.6),(1.08,-2.3),(1.24,-2.85),(1.5,-3.25),(1.68,-3.45),(1.7,-3.58),(1.58,-3.62),(1.42,-3.5),(1.05,-2.9),(.8,-1.6),(.6,-1.1)]
BS=1.24;bell=[(r*BS,-.6+(y+.6)*1.13) for r,y in bell]
lathe([(r,y,1.12 if i<11 else .7) for i,(r,y) in enumerate(bell)][::-1],'brass',26,(0,BY,0))
for y,r in((-1.36,1.24),(-2.92,1.5)):lathe([(r-.03,y-.1),(r+.09,y),(r-.03,y+.1)],'brass',26,(0,BY,0),tint=1.25)
node('clapper',(0,BY-.9,0),'bell')
sweep([(0,BY-.9,0,.07),(0,BY-3.6,0,.09)],'iron',6,2.);ball((0,BY-3.8,0),.4,'iron',9,6,2.)
node()
# ---- the rope: round the arches, through the ring, one huge knot, and away
RR=.36;RC=RB+.5
def hexr(a):                                                # the rope lies on the corner columns and cuts straight between them
    k=round((a-D(30))/D(60));d=a-D(30)-k*D(60);d=abs(d);return max(RC*cos(D(30))/cos(D(30)-d),RC*.87)+.12
def lap(a,y):r=hexr(a);return (r*sin(a),y,r*cos(a))
for t,(y0,y1) in enumerate(((23.35,23.6),(24.15,24.3),(24.95,24.75))):
    n=24;rope([lap(D(14)+(tau-D(28))*i/n,y0+(y1-y0)*i/n-.22*sin(pi*i/n*6)**2-.05*t) for i in range(n+1)],RR,7,1,1.-.04*t,caps=False)
rope([lap(D(200)+D(150)*i/12,23.0+2.6*i/12) for i in range(13)],RR*.96,7,1,.95,caps=False)      # one lap goes the wrong way
KZ=5.55;KY=24.1
def at(u,v,w):return (u,KY+v,KZ+w)
ring_=[at(1.95*cos(t),1.95*sin(t)-.35,.15+.2*sin(t)) for t in np.linspace(0,tau,25)];sweep([(*p,.24) for p in ring_],'iron',7,2.9,caps=False)
for s_ in(-1,1):                                            # the ring is stapled to the two front columns
    sweep([(s_*1.9,KY-.1,KZ+.1,.13),(s_*2.35,KY+.55,RB*cos(D(30))+.2,.15)],'iron',6,2.);box((s_*2.35,KY+.15,RB*cos(D(30))+.15),(.6,.85,.3),'iron',0,.05,2.)
for y0,s_ in((23.35,1),(24.1,1),(24.85,1),(23.6,-1),(24.3,-1),(24.75,-1)):  # the laps come in to the ring
    a=lap(D(14)*s_,y0);rope([a,at(s_*.95,(y0-KY)*.55,.05),at(s_*.35,(y0-KY)*.25,.3),at(-s_*.25,(y0-KY)*-.3,.42)],RR,7,3,1.,caps=False)
# the knot: a big loop, a small loop, one tuck too many
rope([at(-.2,-.9,.0),at(-.9,-.2,.75),at(-.55,.85,1.05),at(.45,1.0,1.1),at(1.0,.2,1.15),at(.55,-.7,1.2),at(-.5,-.75,1.35),at(-1.55,-.6,1.2),at(-2.35,.35,.95),at(-2.1,1.35,.9),at(-1.1,1.25,1.2),at(-.35,.4,1.6),at(.25,-.35,1.75),at(.9,-1.0,1.6),at(1.75,-.95,1.25),at(1.95,-.1,1.15),at(1.2,.45,1.45),at(.2,.35,1.95),at(-.7,-.15,1.85),at(-1.0,-1.1,1.5),at(-.75,-2.3,1.2),at(-.95,-3.5,1.05),at(-.8,-4.5,1.15)],RR*1.12,9,3,1.08,fray=True)
up=V((0,.6,.8)).normalized();S0=V(at(.35,-.2,.9))
end=rope([S0,V(at(.1,.35,1.95)),V(at(0,1.0,2.9))]+[V(at(0,1.0,2.9))+up*k for k in(1.5,3,4.5,6)],RR*1.12,10,3,1.08,caps=False)
node('rope_top',tuple(end));node()
# worn stone where it pulls, and what falls out of it
for k in range(6):
    c=hexp(RB+.1,k,0);n=V((c.x,0,c.z)).normalized()
    for y in(23.35,24.15,24.95):lathe([(.3,-.2),(.46,0),(.3,.2)],'trim',6,(c.x+n.x*.12,y+.0,c.z+n.z*.12),tint=1.12)
for a,r,q in((0,4.95,.62),(9,4.9,.4),(-13,4.9,.5),(60,4.8,.34),(-58,4.8,.38),(25,4.8,.3)):ball((r*sin(D(a)),YB+.1,r*cos(D(a))),q,'trim',8,4,1.1,(1,.32,.8))
for i in range(16):
    a=D(rng.uniform(-40,40));r=rng.uniform(4.6,5.3);box((r*sin(a),YB+.1,r*cos(a)),(rng.uniform(.1,.28),rng.uniform(.08,.2),rng.uniform(.1,.26)),'stone',rng.random()*3,.02)
# ---- wine banners down the shaft
for d_ in(-25,25):
    t=(D(d_)-A0)/tau+2;banner(on(t,Y(t)-.05),0,0,1.3,4.9,.34)
# ---- flowers and ground
vine(lambda u,v,w=0:P(.52+u/(tau*Ro(.5)),Ro(.52)+w,v),[(-.6,.2),(.2,1.6),(-.1,3.2),(.9,4.6)],.75,.17,.95,.7)
vine(lambda u,v,w=0:P(1.0+.93+u/(tau*4),Ro(1.93)+w,v),[(-1,Y(1.93)+.9),(0,Y(1.93)+.7),(.4,Y(1.93)-1.2),(.2,Y(1.93)-2.6)],.5,.17,.85,.75)
vine(lambda u,v,w=0:P(1.16+u/(tau*Ro(1.16)),Ro(1.16)+w,v),[(-2,Y(1.16)+.7),(-1,Y(1.16)+.8),(.2,Y(1.16)+1.0),(.3,Y(1.16)-1.3),(-.1,Y(1.16)-2.6)],.5,.16,.9,.75)
for t,c in((T-.9,26),(T-.7,22)):
    p=P(t,Ro(t)-.85,Y(t)+.5);bush(tuple(p),.6,c,None,.65,.8)
for d_,r,c in((-62,8.4,34),(-90,8.2,22),(62,8.5,30),(24,8.5,16),(140,8.2,16),(-150,8.2,16)):
    bush((r*sin(D(d_)),.3,r*cos(D(d_))),(.85,.65,.7),c,None,.6,.85)
petals_on_ground(7.7,11,60,a0=D(-120),a1=D(110))
def bend(p):
    x,y,z=p;return (x+.42*sin(y/34*pi*1.55)+.045*max(0,y-26.2)**1.3,y,z+.12*sin(y/34*pi*2))
g.warp=bend
def ring(q):
    s=q*4;return (0,0,.34*sin(tau*s/2)*min(1,s/.7)*min(1,(4-s)/.9))
def clap(q):
    s=q*4;return (0,0,.3*sin(tau*(s-.42)/2)*min(1,s/.7)*min(1,(4-s)/.9))
rt=g.warp(end);d_=V(g.warp(end+up))-V(rt)
deliver('bell_tower',[[0,0,15,11.4],[0,0,11.4,15]],[-2.2,9.3],{'ring':(4,{('bell','rotation'):ring,('clapper','rotation'):clap},12,False),'sway':SWAY()},dict(shape='round',radius=7.8,rope=dict(at=[round(float(v),2) for v in rt],dir=[round(float(v),3) for v in d_.normalized()],radius=.4,node='rope_top')),max_lights=8,ao=3,rays=20)
