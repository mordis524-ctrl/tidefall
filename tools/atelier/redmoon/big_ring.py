"""The Count's Big Ring, below the Count House in Stairwater: an old round cistern. Steep benches, a wall with nine numbers, a stair down from the
west. The floor of the ring is y=0, radius 9, free of everything; the floor itself (sand, chalk, water) is painted by js/ring/floor.js, the crowd is
js/ring/crowd.js. Angles: 0 = south (the camera), 90 = east, 180 = north, -90 = west.
Nodes: lit_1..lit_9 (the count), gong, gate, walls (no shadow). Spots: seats[] = [x, y, z, turn, tier].   Run: python3 big_ring.py"""
from room_kit import *
rng.seed(31);R=9.0;TAU=tau
P=lambda r,a,y=0.:(r*sin(a),y,r*cos(a))
def soft(a,b,x):t=min(1,max(0,(x-a)/(b-a)));return t*t*(3-2*t)
def low(a):                                                 # the south side is lower, so that the camera looks over it
    d=abs(degrees_(a));return .62+.68*soft(48,84,d)
def degrees_(a):return math.degrees((a+pi)%tau-pi)
TOP=[(9.62,0),(10.78,.68),(11.94,1.36),(13.1,2.04),(14.26,2.72)];RUN=1.16;FROM=[0,44,62,76,88]   # tiers: inner radius, height over the first; from which angle on they exist
HALL=1.35;STEPS=10;LAND=3.4;X0=-9.55;X1=-14.6;XE=-17.4     # the stair in the west
def cut(r,a):return sin(a)<0 and abs(r*cos(a))<HALL+.32
PLUM=(.24,.13,.3);TEAL=(.1,.34,.55);WINE=(.62,.1,.14);CREAM=(1.15,1.05,.86);NIGHT=(.2,.235,.52);STAIR=(.72,.6,.95)
def arcs(r0,r1,a0,a1,step):
    """Angles from a0 to a1, leaving the stair free."""
    n=max(1,round((a1-a0)*r1/step));return [(a0+(a1-a0)*i/n,a0+(a1-a0)*(i+1)/n) for i in range(n)]
def fix(r,a,m=None):                                        # a corner beside the stair is moved onto the stair's edge, on the side where the middle m of its piece is
    m=a if m is None else m
    if sin(m)>-.2:return a
    w=-pi/2 if m<0 else 1.5*pi;d=asin_((HALL+.32)/r);return min(a,w-d) if m<w else max(a,w+d)
def asin_(x):return math.asin(max(-1,min(1,x)))
def quad(mat,pts,tint=1.,out=None,uv=None):
    p=[V(x) for x in pts];n=(p[1]-p[0]).cross(p[2]-p[0]);n=n if n.length>1e-7 else (p[2]-p[0]).cross(p[3]-p[0])
    if out is not None and n.dot(V(out))<0:p=p[::-1];uv=uv[::-1] if uv else None
    add(mat,p,uv,tint)
# ---- the wall round the ring: dark boards, a stone cap, a red rope
node('walls')
for a,b in arcs(R,R,-pi,pi,.62):
    q=(a+b)/2;a,b=fix(R,a,q),fix(R,b,q)
    if b-a<.01:continue
    ha,hb=low(a),low(b);t=mul(PLUM,rng.uniform(.8,1.2));g=.006
    for y0,y1 in((-.05,.5),(.5,1.)):quad('wood',[P(R,a+g,ha*y0),P(R,b-g,hb*y0),P(R,b-g,hb*y1-.02),P(R,a+g,ha*y1-.02)],mul(t,1 if y0<0 else 1.15),P(-1,(a+b)/2),[(a*R/1.2,0),(b*R/1.2,0),(b*R/1.2,.5),(a*R/1.2,.5)])
for a,b in arcs(R,R,-pi,pi,1.15):
    q=(a+b)/2;a,b=fix(R+.62,a,q),fix(R+.62,b,q);c=mul(tone(.05),(1.02,.96,.9));h=lambda q:low(q);g=.004
    if b-a<.01:continue
    quad('trim',[P(R-.07,a+g,h(a)-.12),P(R-.07,b-g,h(b)-.12),P(R-.07,b-g,h(b)+.08),P(R-.07,a+g,h(a)+.08)],mul(c,.85),P(-1,a))
    quad('trim',[P(R-.07,a+g,h(a)+.08),P(R-.07,b-g,h(b)+.08),P(R-.0,b-g,h(b)+.14),P(R-.0,a+g,h(a)+.14)],mul(c,1.15),(0,1,0))
    quad('trim',[P(R-.0,a+g,h(a)+.14),P(R-.0,b-g,h(b)+.14),P(R+.62,b-g,h(b)+.14),P(R+.62,a+g,h(a)+.14)],c,(0,1,0))
    quad('trim',[P(R-.07,a+g,h(a)-.12),P(R-.07,b-g,h(b)-.12),P(R+.02,b-g,h(b)-.12),P(R+.02,a+g,h(a)-.12)],mul(c,.5),(0,-1,0))
# ---- the tiers: a walking ledge, a riser with boards, and on it a long bench that four generations have sat hollow
SEATS=[]
for k,(r,up) in enumerate(TOP):
    d0=math.radians(FROM[k]);spans=[(-pi,pi)] if k==0 else [(d0,tau-d0)]
    for A0,A1 in spans:
        for a,b in arcs(r,r+RUN,A0,A1,1.05):
            m=(a+b)/2
            a2,b2=fix(r,a,m),fix(r,b,m);a3,b3=fix(r+RUN,a,m),fix(r+RUN,b,m);b2,b3=max(a2,b2),max(a3,b3)
            if b3-a3<.004:continue
            y=lambda q:low(q)+.12+up;t=mul(NIGHT,rng.uniform(.9,1.1))
            quad('stone',[P(r,a2,y(a)),P(r,b2,y(b)),P(r+RUN,b3,y(b)),P(r+RUN,a3,y(a))],t,(0,1,0))
            if k:quad('wood',[P(r,a2,y(a)-.7),P(r,b2,y(b)-.7),P(r,b2,y(b)),P(r,a2,y(a))],mul(TEAL,rng.uniform(.7,1.)),P(-1,m),[(a*r/1.2,0),(b*r/1.2,0),(b*r/1.2,.6),(a*r/1.2,.6)]);quad('trim',[P(r-.05,a2,y(a)-.09),P(r-.05,b2,y(b)-.09),P(r-.02,b2,y(b)+.03),P(r-.02,a2,y(a)+.03)],mul(CREAM,.8),P(-1,m));quad('trim',[P(r-.02,a2,y(a)+.03),P(r-.02,b2,y(b)+.03),P(r+.13,b2,y(b)+.03),P(r+.13,a2,y(a)+.03)],CREAM,(0,1,0))
        # the back side, where the top tier ends in the air
        # benches
        n=int((A1-A0)*(r+.75)/.80);w=(A1-A0)/n
        for i in range(n):
            m=A0+(i+.5)*w;rb=r+.76
            if cut(rb,m-w*.6) or cut(rb,m+w*.6):continue
            y=low(m)+.12+up;h=.42
            c=mul((.2,.62,.86) if (i//3+k)%5 else (.32,.75,.8),rng.uniform(.75,1.1))
            for q0,q1 in((-.5,0),(0,.5)):
                za,zb=m+w*q0,m+w*q1;dip=lambda q:-.035 if abs(q)<.1 else 0
                quad('wood',[P(rb-.22,za,y+h+dip(q0)),P(rb-.22,zb,y+h+dip(q1)),P(rb+.22,zb,y+h),P(rb+.22,za,y+h)],mul(c,1.12),(0,1,0),[(0,0),(0,.4),(.4,.4),(.4,0)])
                quad('wood',[P(rb-.22,za,y+h+dip(q0)-.11),P(rb-.22,zb,y+h+dip(q1)-.11),P(rb-.22,zb,y+h+dip(q1)),P(rb-.22,za,y+h+dip(q0))],mul(c,.75),P(-1,m),[(0,0),(.4,0),(.4,.1),(0,.1)])
            if i%2==0:quad('wood',[P(rb-.16,m-w*.5,y),P(rb-.16,m-w*.38,y),P(rb-.16,m-w*.38,y+h),P(rb-.16,m-w*.5,y+h)],.5,P(-1,m))
            s=P(rb,m,y+h);SEATS.append([round(s[0],2),round(s[1],2),round(s[2],2),round(atan2(-s[0],-s[2]),2),k])
            if rng.random()<.16:                             # somebody brought a cushion
                box(P(rb,m,y+h-.02),(.5,.09,.42),'cloth',m,.04,rng.choice([1.05,(.5,1.,1.1),(1.2,1.,.5)]))
# where the tiers end: beside the stair, and in the south
for k,(r,up) in enumerate(TOP):
    for s in(-1,1):
        z=s*(HALL+.32)
        if s>0 and FROM[k]>89:continue
        xa,xb=-sqrt(max(.01,r*r-z*z)),-sqrt((r+RUN)**2-z*z);y=low(-pi/2)+.12+up;quad('stone',[(xa,0,z),(xb,0,z),(xb,y,z),(xa,y,z)],mul(NIGHT,1.5),(0,0,-s))
    if k:
        for s in(-1,1):
            a=s*math.radians(FROM[k]);y=low(a)+.12+up;quad('stone',[P(r,a,-.5),P(r+RUN,a,-.5),P(r+RUN,a,y),P(r,a,y)],mul(NIGHT,1.3),(sin(a-s*1.57),0,cos(a-s*1.57)));quad('trim',[P(r-.05,a-s*.012,y-.12),P(r+RUN,a-s*.012,y-.12),P(r+RUN,a-s*.012,y+.05),P(r-.05,a-s*.012,y+.05)],mul(CREAM,.85),(sin(a-s*1.57),0,cos(a-s*1.57)))
        A0,A1=math.radians(FROM[k]),math.radians(FROM[k+1] if k<4 else 0)
        for s in(-1,1):                                      # the back of a row that nothing stands behind
            n=6
            for i in range(n):
                a,b=s*(A0+(A1-A0)*i/n),s*(A0+(A1-A0)*(i+1)/n)
                if k<4:quad('stone',[P(r+RUN,a,-.6),P(r+RUN,b,-.6),P(r+RUN,b,low(b)+.12+up),P(r+RUN,a,low(a)+.12+up)],mul(NIGHT,1.1),P(1,a))
n=24
for i in range(n):
    a,b=-math.radians(FROM[1])*(1-2*i/n),-math.radians(FROM[1])*(1-2*(i+1)/n);quad('stone',[P(TOP[0][0]+RUN,a,-.6),P(TOP[0][0]+RUN,b,-.6),P(TOP[0][0]+RUN,b,low(b)+.12),P(TOP[0][0]+RUN,a,low(a)+.12)],mul(NIGHT,1.1),P(1,a))
# ---- behind the last row: the old cistern. Tall stone, a dark line where the water stood, arches with a glow in them
r=TOP[-1][0]+RUN;d0=math.radians(FROM[-1]-3)
for a,b in arcs(r,r,d0,tau-d0,1.5):
    m=(a+b)/2
    if cut(r+.2,m) and abs(r*cos(m))<HALL+.2:continue
    a2,b2=fix(r,a,m),fix(r,b,m)
    for j,(y0,y1) in enumerate(((3.9,5.4),(5.4,6.9),(6.9,8.4))):
        t=mul(NIGHT,(1.15,.9,.6)[j]);quad('stone',[P(r,a2,y0),P(r,b2,y0),P(r,b2,y1),P(r,a2,y1)],t,P(-1,m),[(a*r/5,-y0/5),(b*r/5,-y0/5),(b*r/5,-y1/5),(a*r/5,-y1/5)])
for i in range(11):
    a=pi+(i-5)*.2
    if cut(r,a):continue
    M=round_(r-.02,a+pi) if False else flat(P(r-.05,a,0),a+pi)
    window(M,0,4.75,.95,2.1,light=HONEY if i%3 else SEA,sill=False,th=.26,n=7,legs=2)
    if i%2:LIGHTS.append([*P(r-1.2,a,5.4),'#ff9a3c',4.5,.7])
node()
# ---- banners with nines, bunting of bandages from lamp to lamp
for i,a in enumerate((pi-.72,pi-.31,pi+.31,pi+.72)):
    M=flat(P(r-.25,a,0),a+pi);prism(M,[(-.62,7.9),(-.62,5.0),(0,4.4),(.62,5.0),(.62,7.9)],0,.06,'cloth',.03,1.05 if i%2 else (.35,.75,.95));digit(M,9,1.25,.12,.085,'trim',1.35)
# ---- the lamps on the wall: iron posts that lean in, a big lantern each
LAMPS=[-52,-116,-167,155,128,90,52]
for d in LAMPS:
    a=math.radians(d);h=low(a)+.12;p=P(R+.42,a,h);q=P(R-.35,a,h+2.75)
    lathe([(.2,0),(.22,.1),(.12,.22),(.09,.4)],'trim',8,p,tint=IRON);sweep([(*c,.075-.03*i/12) for i,c in enumerate(curve([p,P(R+.5,a,h+1.4),P(R+.3,a,h+2.5),P(R-.05,a,h+2.95),q],3))],'iron',6,2.2)
    lamp((q[0],q[1]-1.25,q[2]),1.25,1.1,radius=5.6)
A=[math.radians(d) for d in(-116,-167,-205,-232)]
for a,b in zip(A,A[1:]):
    n=11;f=lambda t:P(R+.05,a+(b-a)*t,low(a)+2.75-.62*4*t*(1-t));sweep([(*f(i/n),.018) for i in range(n+1)],'trim',4,CREAM)
    for i in range(1,n):
        c=V(f(i/n));t=a+(b-a)*i/n;w=.17;col=[1.1,(.4,.9,1.),(1.2,1.05,.55)][i%3];M=flat(tuple(c),t+pi);add('cloth',[M(-w,0,0),M(0,-.42,.03),M(w,0,0)],[(.52,.1),(.6,.4),(.68,.1)],col);add('cloth',[M(w,0,-.01),M(0,-.42,.02),M(-w,0,-.01)],[(.52,.1),(.6,.4),(.68,.1)],mul(col,.7))
# ---- nine numbers, clockwise from the stair. There is no ten: ten is the way out
for k in range(1,10):
    a=-math.radians(113+16.75*(k-1));h=low(a);M=flat(P(R-.06,a,h*.56),a+pi,.0);s=.37
    c=[(s*cos(tau*i/16),s*sin(tau*i/16)) for i in range(16)];prism(M,[(x*1.17,y*1.17) for x,y in c],-.05,.03,'brass',.03,.9);prism(M,c,.0,.045,'trim',0,(.09,.06,.13));digit(M,k,s*1.2,.06,s*.095,'trim',.8)
    node(f'lit_{k}',tuple(M(0,0,.05)));add('glow',[M(x,y,.075) for x,y in c],[GLASS(.5+x/s*.38,.5+y/s*.42) for x,y in c]);digit(M,k,s*1.2,.1,s*.115,'iron',1.3);node()
# ---- the stair down, its two walls with a rope for a rail, the door above
RISE=LAND/STEPS;DX=(X0-X1)/STEPS;node('walls')
for i in range(STEPS):
    x=X0-DX*i;y=RISE*(i+1);c=mul((1.02,.95,.88),rng.uniform(.92,1.06))
    quad('trim',[(x-DX,y,-HALL),(x-DX,y,HALL),(x,y,HALL),(x,y,-HALL)],c,(0,1,0));quad('trim',[(x,y-RISE,HALL),(x,y-RISE,-HALL),(x,y,-HALL),(x,y,HALL)],mul(c,.7),(1,0,0))
quad('stone',[(XE,LAND,-HALL),(XE,LAND,HALL),(X1,LAND,HALL),(X1,LAND,-HALL)],STAIR,(0,1,0))
quad('trim',[(X0,-.02,-HALL),(X0,-.02,HALL),(-R+.1,-.02,HALL),(-R+.1,-.02,-HALL)],.8,(0,1,0))
for s in(-1,1):
    z=s*(HALL+.16)
    for i in range(12):
        xa=-R-.05+(XE+R+.05)*i/12;xb=-R-.05+(XE+R+.05)*(i+1)/12;f=lambda x:max(0,min(1,(X0-x)/(X0-X1)))*LAND;ya,yb=f(xa),f(xb);H=1.02 if s<0 else .34
        c=mul(tone(.05),(.98,.92,.86))
        quad('stone',[(xa,-.05,s*HALL),(xb,-.05,s*HALL),(xb,yb+H,s*HALL),(xa,ya+H,s*HALL)],mul(STAIR,.8),(0,0,-s));quad('trim',[(xa,ya+H,s*(HALL-.05)),(xb,yb+H,s*(HALL-.05)),(xb,yb+H,s*(HALL+.34)),(xa,ya+H,s*(HALL+.34))],c,(0,1,0));quad('stone',[(xa,-.05,s*(HALL+.32)),(xb,-.05,s*(HALL+.32)),(xb,yb+H,s*(HALL+.32)),(xa,ya+H,s*(HALL+.32))],NIGHT,(0,0,s))
        quad('trim',[(xa,ya+H-.12,s*(HALL-.05)),(xb,yb+H-.12,s*(HALL-.05)),(xb,yb+H,s*(HALL-.05)),(xa,ya+H,s*(HALL-.05))],mul(c,.8),(0,0,-s))
for i in range(5):quad('stone',[(XE+.65*i,LAND,-HALL-.02),(XE+.65*(i+1),LAND,-HALL-.02),(XE+.65*(i+1),7.6,-HALL-.02),(XE+.65*i,7.6,-HALL-.02)],mul(STAIR,.62),(0,0,1))
W=flat((XE,0,0),pi/2);grid(W,-3.4,2.6,3.4,7.6,'stone',1.1,mul(STAIR,.75));prism(W,rect(-3.4,7.5,3.4,7.8),-.1,.3,'trim',.05)
node();voussoirs(W,2.0,2.6,.4,-.05,.3,9) if False else None
W2=flat((XE,LAND,0),pi/2);voussoirs(W2,1.9,2.7,.4,-.05,.32,9);add('wood',[W2(*p,.06) for p in archline(1.9,2.7,8)],[(p[0]/1.2,p[1]/1.2) for p in archline(1.9,2.7,8)],TEAL)
for v in(.5,1.4):prism(W2,rect(-.9,v,.9,v+.13),.06,.12,'iron',.02,2.4)
ball(tuple(W2(.6,1.15,.16)),.09,'brass',8,5);lamp(bracket(tuple(W2(-1.75,3.0,.02)),(1,0,0),.8),.75,1.2,radius=5);lamp(bracket(tuple(W2(1.75,3.0,.02)),(1,0,0),.8),.75,1.2,radius=5)
for s in(-1,1):                                             # posts beside the way into the ring
    box((-R-.1,0,s*(HALL+.18)),(.62,1.75 if s<0 else 1.2,.62),'trim',0,.07);box((-R-.1,1.75 if s<0 else 1.2,s*(HALL+.18)),(.76,.18,.76),'trim',0,.06)
ring_=ball((-R-.1,2.12,-(HALL+.18)),.2,'brass',10,6);ball((-R-.1,1.57,HALL+.18),.2,'brass',10,6)
# the gate: a low door of boards, wound with bandage. js/ring moves it: open = turned away
node('gate',(-R-.02,0,-HALL));MG=flat((-R-.02,0,0),pi/2)
for i in range(6):prism(MG,rect(-HALL+.02+i*.449,.1,-HALL+.43+i*.449,1.12+.05*(i%2)),-.05,.05,'wood',.02,mul((.85,.2,.16),rng.uniform(.85,1.15)),back=True)
for v in(.3,.86):prism(MG,rect(-HALL,v,HALL,v+.15),.05,.1,'trim',.02,CREAM);prism(MG,rect(-HALL,v,HALL,v+.15),-.1,-.05,'trim',.02,CREAM,back=True)
node()
# ---- the gong, on a frame of driftwood behind the wall, north east
ag=math.radians(141);yg=low(ag)+.12;g0=P(R+.95,ag,yg);Mg=flat(g0,ag+pi)
for s in(-1,1):sweep([(*Mg(s*1.0,0,0),.1),(*Mg(s*.92,2.2,0),.075)],'wood',6,1.2)
sweep([(*Mg(-1.25,2.12,0),.08),(*Mg(1.25,2.12,0),.08)],'wood',6,1.3)
node('gong',tuple(Mg(0,2.12,0)));[sweep([(*Mg(s*.4,2.12,0),.02),(*Mg(s*.42,1.72,.02),.02)],'trim',3,CREAM) for s in(-1,1)]
for i in range(20):
    a,b=tau*i/20,tau*(i+1)/20;D_=lambda r,t,w:Mg(r*cos(t),1.12+r*sin(t),w)
    for r0,w0,r1,w1,t in((.78,-.02,.72,.07,1.15),(.72,.07,.34,.16,.95),(.34,.16,0,.2,1.3)):Q=[D_(r0,a,w0),D_(r0,b,w0),D_(r1,b,w1),D_(r1,a,w1)];add('brass',Q if r1 else Q[:3],None,t)
node()
# ---- Maude's desk: forty years of a library, stacked, and a speaking trumpet
am=math.radians(-141);ym=low(am)+.12;m0=P(R+.62,am,ym);Mm=flat(m0,am+pi)
BOOK=[WINE,(.14,.3,.6),(.5,.36,.1),(.12,.42,.32),(.4,.16,.4)]
for j in range(6):
    c=Mm(.03*sin(j*2),.21*j,0);box(tuple(c),(1.35-.06*(j%2),.2,.8),'cloth' if False else 'wood',am+pi+.07*sin(j*3),.03,BOOK[j%5]);q=Mm(.03*sin(j*2)+.02,.21*j+.03,.012);box(tuple(q),(1.3-.06*(j%2),.14,.8),'trim',am+pi+.07*sin(j*3),.0,CREAM)
sweep([(*Mm(.98,.0,.05),.035),(*Mm(.98,1.7,.05),.03),(*Mm(.92,1.95,.12),.05),(*Mm(.84,2.06,.32),.11),(*Mm(.8,2.1,.46),.21),(*Mm(.8,2.1,.48),.22)],'brass',10,1.1,False)
# ---- the frame of the big chalk board, north west (js/ring/board.js writes on it)
ab=math.radians(-112) if False else math.radians(-70);
# ---- the band's shelf: a drum, a stool, a case, north east on the second tier
an=math.radians(118);yn=low(an)+.12+TOP[1][1];b0=P(TOP[1][0]+.55,an,yn)
barrel(b0[0],b0[2],yn,.38,.6,(1.2,.4,.3))
# ---- things people left lying about
for i in range(26):
    s=rng.choice(SEATS);a=atan2(s[0],s[2]);y=s[1]-.42;q=P(hypot(s[0],s[2])-.48,a+rng.uniform(-.03,.03),y);k=i%3
    if k==0:bowl(q,.12,1.1,(1.2,.55,.15))
    elif k==1:lathe([(.07,0),(.08,.1),(.07,.2),(.055,.2),(.05,.06),(0,.05)],'trim',7,q,tint=(.3,.7,.8))
    else:lathe([(.05,0),(.08,.03),(.07,.09),(0,.12)],'trim',7,q,tint=(1.6,1.2,.2))
info=dict(room=True,round=True,walkRound=R-.0,floor=[18,18],walk=dict(x=[-17.2,9],z=[-9,9]),noShadow=['walls'],hidden=[f'lit_{k}' for k in range(1,10)],
  heights=[dict(shape='circle',at=[round(P(R+.62,am)[0],2),round(P(R+.62,am)[2],2)],r=.6,y=round(ym+1.26,2)),dict(shape='box',at=[(XE+X1)/2,0],w=X1-XE+.02,d=2.9,y=LAND)]+[dict(shape='box',at=[round(X0-DX*(i+.5),3),0],w=round(DX+.002,3),d=2.9,y=round(RISE*(i+1),3)) for i in range(STEPS)],
  hall=[-17.0,-1.15,-7.4,1.15],
  spots=dict(door=[-16.1,LAND,0,pi/2],fighterA=[-3.4,0,0,pi/2],fighterB=[3.4,0,0,-pi/2],middle=[0,0,0],maude=[*[round(v,2) for v in P(R+.62,am,ym+1.26)],round(am+pi,2)],chair=[*[round(v,2) for v in P(TOP[0][0]+.76,pi,low(pi)+.12)],0],band=[[round(v,2) for v in P(TOP[1][0]+.6,an+q,yn)]+[round(an+q+pi,2)] for q in(-.09,.0,.09)]))
deliver('big_ring',[],[0,0],{'gong':(3,{('gong','rotation'):lambda t:(.34*sin(tau*4*t)*(1-t)**2.2,0,0)},16,False)},info,ao=2.2,rays=18,ground=False,max_lights=16)
import json as J_;f=OUT/'big_ring_seats.json';f.write_text(J_.dumps(SEATS,separators=(',',':'))+'\n');print(len(SEATS),'seats')
