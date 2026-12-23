"""Houses of Candlewhile. Run: houses.py [house_a house_b house_c mask_shop]
house_a  Mrs. Applewhite's, first on the left: tall, narrow, bending down to look at who is knocking. Porch for the candy table.
house_b  wide and low under a hat of a roof that has slipped over one eye. A round corner room.
house_c  a house that leans, and the crutch somebody made for it.
mask_shop  the Tailor of Faces. Thirteen faces in the window, and one hook with nothing on it.
Each: y=0 ground, front +z, porch floor height in the JSON (`porch`), nodes porch_lit (hide it and the house says: we're asleep now)."""
import sys,subprocess
ALL=['house_a','house_b','house_c','mask_shop']
which=sys.argv[1:]
if len(which)!=1:
    for w in which or ALL:
        if subprocess.run([sys.executable,__file__,w]).returncode:sys.exit(1)
    sys.exit()
from candle import *
import candle
which=which[0];rng.seed(7+ALL.index(which)*3);PF=.55
def body(cx,cz,w,d,y0,y1,t,corner=CREAM,back=True):
    for yaw,a,b,o in((0,w,d,d/2),(pi/2,d,w,w/2),(-pi/2,d,w,w/2),(pi,w,d,d/2)):
        if yaw==pi and not back:continue
        M=flat((cx+o*sin(yaw),0,cz+o*cos(yaw)),yaw);boards(M,-a/2,y0,a/2,y1,t,1.25 if yaw!=pi else 2.4);prism(M,rect(-a/2-.05,y0-.06,a/2+.05,y0+.16),0,.09,'trim',.03,corner)
    for sx in(-1,1):
        for sz in(-1,1):box((cx+sx*w/2,y0,cz+sz*d/2),(.26,y1-y0,.26),'trim',.04*sx,.04,corner)
def stilts(cx,cz,w,d,y,n=3):
    for i in range(n):
        for s in(-1,1):x=cx-w/2+.25+(w-.5)*i/(n-1);z=cz+s*(d/2-.25);box((x,-.3,z),(.42,y+.3,.42),'rock',rng.uniform(-.2,.2),.06,1.)
    add('wood',[(cx-w/2,y-.02,cz-d/2),(cx+w/2,y-.02,cz-d/2),(cx+w/2,y-.02,cz+d/2),(cx-w/2,y-.02,cz+d/2)],None,.25)
    box((cx,0,cz-d/2+.3),(w-.6,y,.1),'wood',0,.01,.3)
def porch(cx,z0,w,d,y,roof=True,steps=0.,rail=True,h=2.55,gap=1.3,tint=1.,cover=.56):
    """Deck from z0 to z0+d, steps at x=steps."""
    n=round(w/.42)
    for i in range(n):x=cx-w/2+w*(i+.5)/n;box((x,y-.1,z0+d/2),(w/n-.02,.1+rng.uniform(-.008,.012),d+rng.uniform(-.03,.06)),'wood',0,.012,mul(DARKW,rng.uniform(1.4,2.1)))
    box((cx,y-.24,z0+d-.08),(w,.16,.1),'trim',0,.02,CREAM);[box((cx-w/2+.2+(w-.4)*i/2,-.3,z0+d-.2),(.22,y+.1,.22),'wood',0,.03,.7) for i in range(3)]
    m=3
    for i in range(m):yy=y*(m-i)/(m+1);box((steps+.03*sin(i*3),yy-.13,z0+d+.2+.32*i),(gap+.12*i,.12,.36),'wood',.03*sin(i*5),.02,mul(DARKW,1.9));box((steps,0,z0+d+.2+.32*i),(gap*.8,yy-.1,.12),'wood',0,.01,.5)
    PX=[cx-w/2+.12,steps-gap/2-.06,steps+gap/2+.06,cx+w/2-.12];zf=z0+d-.14
    for x in PX:post(x,zf,y,y+1.02,.075);ball((x,y+1.1,zf),.085,'skin' if x in(PX[0],PX[3]) else 'trim',7,5)
    zr=z0+d*cover-.05
    if roof:[post(x,zr,y,y+h,.07) for x in(PX[0],PX[3])]
    if rail:
        for a,b in((PX[0],PX[1]),(PX[2],PX[3])):
            if b-a<.5:continue
            box(((a+b)/2,y+.82,zf),(b-a,.09,.12),'trim',0,.02,CREAM);k=max(1,round((b-a)/.3));[sweep([(a+(b-a)*(i+.5)/k,y,zf,.03),(a+(b-a)*(i+.5)/k+.04*sin(i*2.3),y+.84,zf,.03)],'trim',4,CREAM,False) for i in range(k)]
    if roof:
        f=lambda a,b:(cx+(a-.5)*(w+.7),y+h+.08+.95*b-.16*sin(b*pi)+.14*abs(2*a-1)**3*(1-b),zr+.42-(zr+.44-z0)*b);tiles(f,5,3,w+.7,d*cover+.8,.09,tint=tint)
        box((cx,y+h-.02,zr),(w+.3,.16,.16),'trim',0,.03,CREAM);k=round((w+.5)/.34)
        for i in range(k):x=cx-(w+.5)/2+(w+.5)*(i+.5)/k;prism(flat((x,y+h+.12,zr+.40)),[(-.15,.03),(.15,.03),(.13,-.1),(0,-.24),(-.13,-.1)],0,.03,'trim',.0,CREAM if i%2 else mul(EMBER,1.))
        for s in(-1,1):q=[(cx+s*(w/2+.2),y+h,z0),(cx+s*(w/2+.2),y+h,zr+.2),(cx+s*(w/2+.2),y+h+.85,z0)];two(q,'stone',CREAM)
        add('wood',[(cx-w/2,y+h-.04,z0),(cx+w/2,y+h-.04,z0),(cx+w/2,y+h-.04,zr+.2),(cx-w/2,y+h-.04,zr+.2)],None,(.2,.22,.32))
    return zf
def lit_lamp(x,y,z,s=1.05,kind=0):
    """The porch light. Lit means come in."""
    node('porch_lit',(x,y,z));lantern((x,y,z),s,True,1.3,5.5,kind);node('porch_dark',(x,y,z))
    with at(x,y-.12*s,z,0,.985):lantern((0,.12*s,0),s,False,kind=kind)
    node()
def done(name,blocks,stand,sm,extra=None,**kw):
    deliver(name,blocks,stand,None,dict(porch=PF,smoke=[round(float(v),2) for v in sm],hidden=['porch_dark'],**(extra or {})),ao=2.4,rays=20,max_lights=6,**kw)

if which=='house_a':
    t=TEAL;body(0,-.6,4.4,4.2,PF,3.5,t);body(.12,-.6,4.0,3.9,3.5,6.0,mul(t,1.12));stilts(0,-.6,4.4,4.2,PF);box((.06,3.4,-.6),(4.75,.2,4.5),'trim',0,.05,CREAM)
    M=flat((0,0,1.5));M2=flat((.12,0,1.36));under(.12,-.6,4.0,3.9,6.05,.5);P=saddle(.12,-.6,4.0,3.9,6.0,4.1,.5,5,10,.45,1.35,ridge=.3)
    gable(flat((.12,0,1.36)),4.0,3.95,6.0,mul(t,1.25),8,1.35);gable(flat((.12,0,-2.55),pi),4.0,3.95,6.0,t,8,1.35)
    zf=porch(0,1.5,4.7,1.75,PF,steps=.75);door(M,.75,PF,1.05,2.05,1,EMBER);win(M,-1.15,PF+.85,.95,1.15,0)
    win(M2,-.95,4.05,.85,1.3,1,shutter=mul(EMBER,.75));win(M2,.95,4.1,.8,1.25,2,shutter=mul(EMBER,.75));win(M2,0,6.75,.75,1.05,0)
    for s,o in((1,2.2),(-1,2.2)):W=flat((s*o,0,-.6),s*pi/2);win(W,.5*s,PF+1.0,.8,1.1,1);win(flat((.12+s*2.0,0,-.6),s*pi/2),-.3,4.1,.8,1.2,2,box_=s<0)
    # an attic face in the gable: two round windows and a sill, if you look too long
    [prism(M2,blob(q*.62,8.15,.19,.19,10),0,.08,'trim',.03,CREAM) for q in(-1,1)];[add('glow',[M2(a,b,.085) for a,b in blob(q*.62,8.15,.13,.13,10)],[PLAIN(.5,.5)]*10) for q in(-1,1)]
    sm=chimney(1.25,-1.6,6.6,10.4,.72);lathe([(.1,0),(.13,.1),(.05,.2),(.16,.42),(.05,.6),(.02,1.1),(0,1.2)],'brass',8,tuple(V(P(1,1,1))+V((0,.05,-.1))));lit_lamp(-.35,PF+2.5,2.95);vine(M,[(-2.1,PF),(-2.0,2.2),(-1.7,3.6)],.28,.17,.7,.35);vine(M2,[(-1.9,3.8),(-1.85,5.2),(-1.5,5.9)],.25,.18,.65,.35)
    leaves(-1.6,4.2,1.3,16);leaves(2.2,3.6,1.1,12);bush((-2.7,.3,2.4),(.5,.42,.5),20,None,.5,.6)
    g.warp=lambda p:(p[0]+.30*sin(max(0,p[1]-.6)*.42)+.012*max(0,p[1]-5)**2,p[1]+.045*sin(p[0]*1.3),p[2]+.018*max(0,p[1]-3)**1.7)
    done('house_a',[[0,.1,4.6,5.6]],[.75,5.4],sm,dict(candyTable=[-1.15,2.5]))
if which=='house_b':
    t=mul(PLUM,1.25);body(-.4,-.8,6.4,4.4,PF,3.35,t);stilts(-.4,-.8,6.4,4.4,PF,4);M=flat((0,0,1.4));under(-.4,-.8,6.4,4.4,3.4,.6)
    def P(s,a,b):q=2*a-1;x=q*(3.9-1.15*b);z=s*2.95*(1-b)**1.5;return (-.4+x+.9*b**1.5,3.35-.25*(1-b)**3+3.3*b+.4*abs(q)**3*(1-b)-.35*(1-q*q)*b,-.8+z)
    for s in(1,-1):tiles((lambda a,b,s=s:P(s,a if s>0 else 1-a,b)),8,9,7.2,4.6,.11,tint=mul((.72,.95,1.1),1.1))
    for q in(0,1):                                             # gable ends
        L=[V(P(1,q,b)) for b in np.linspace(0,1,9)];L2=[V(P(-1,q,b)) for b in np.linspace(0,1,9)]
        for i in range(8):Q=[L[i]*.97+L2[i]*.03,L2[i]*.97+L[i]*.03,L2[i+1],L[i+1]];Q=[p+V((.35 if q==0 else -.35,0,0)) for p in Q];Q=Q if i<7 else Q[:3];add('stone',Q if q==1 else Q[::-1],[(p.z/5,-p.y/5) for p in (Q if q==1 else Q[::-1])],t)
        for l in(L,L2):sweep([(*p,.09) for p in l],'trim',5,CREAM)
    sweep([(*(V(P(1,a,1))+V((0,.08,0))),.13) for a in np.linspace(0,1,9)],'trim',6,mul(TEAL,2.2))
    # the slipped brim: a dormer like a raised eyebrow
    for x,k,w in((-2.1,0,1.1),(.5,2,.9)):
        Md=flat((x,3.62,1.02));pr=archline(w+.55,1.55,9);prism(Md,pr,-1.6,.0,'stone',.0,mul(t,1.2));win(Md,0,.25,w*.8,.85,k)
        for i in range(8):
            a0,a1=pi*i/8,pi*(i+1)/8;R_=(w+.55)/2+.16;hh=1.55-(w+.55)/2;q=[Md(R_*cos(a0),hh+R_*sin(a0),.28),Md(R_*cos(a0),hh+R_*sin(a0),-1.9),Md(R_*cos(a1),hh+R_*sin(a1),-1.9),Md(R_*cos(a1),hh+R_*sin(a1),.28)];add('roof',q,[(i/8,0),(i/8,.7),((i+1)/8,.7),((i+1)/8,0)],(.72,.95,1.1));sweep([(*Md(R_*cos(a0),hh+R_*sin(a0),.28),.06),(*Md(R_*cos(a1),hh+R_*sin(a1),.28),.06)],'trim',4,CREAM)
    # round corner room under its own pointed cap
    cx,cz,r=3.15,.75,1.35;W=round_(r,0,cx,cz);n=16
    for i in range(n):
        for j in range(3):a,b=tau*i/n,tau*(i+1)/n;y0,y1=.25+1.15*j,.25+1.15*(j+1);add('stone',[(cx+r*sin(a),y0,cz+r*cos(a)),(cx+r*sin(b),y0,cz+r*cos(b)),(cx+r*sin(b),y1,cz+r*cos(b)),(cx+r*sin(a),y1,cz+r*cos(a))],[(a*r/5,-y0/5),(b*r/5,-y0/5),(b*r/5,-y1/5),(a*r/5,-y1/5)],mul(MUST,.95))
    lathe([(r+.12,-.1),(r+.12,.3),(r,.36)],'rock',16,(cx,0,cz));lathe([(r,3.5),(r+.18,3.58),(r+.2,3.75),(r,3.8)],'trim',16,(cx,0,cz),tint=CREAM);[win(W,a*r,1.25,.72,1.35,k) for k,a in enumerate((-.15,.95,-1.2,2.0))]
    pr=np.array([(p[0],p[1]) for p in curve([(r+.5,3.5,0),(r+.05,4.0,0),(.85,5.1,0),(.42,6.3,0),(.12,7.4,0)],4)])
    def hat(a,b):q=b*(len(pr)-1);i=min(int(q),len(pr)-2);rr,y=pr[i]+(pr[i+1]-pr[i])*(q-i);e=max(0,(y-4)/3.4)**2;th=tau*a-pi;return (cx+rr*sin(th)+.75*e,y,cz+rr*cos(th)+.1*e)
    tiles(hat,13,9,8.2,4.6,.09,tint=(1.15,.75,.62));e=V(hat(0,1));sweep([(*e,.12),(e.x+.18,e.y+.25,e.z,.09),(e.x+.45,e.y+.3,e.z,.06),(e.x+.55,e.y+.1,e.z,.05)],'roof',6,(1.15,.75,.62));ball((e.x+.57,e.y-.02,e.z),.12,'brass',7,5,1.3)
    zf=porch(-1.2,1.4,4.4,1.6,PF,steps=-1.0,h=2.35,tint=mul((.72,.95,1.1),1.1));door(M,-1.0,PF,1.15,1.95,0,TEAL and (.16,.5,.52));win(M,-2.75,PF+.8,1.0,1.1,1);win(M,.75,PF+.8,.95,1.1,2)
    for s,o in((-1,-3.6),):W=flat((o,0,-.8),s*pi/2);win(W,-.9,PF+.95,.9,1.15,0,shutter=(.16,.5,.52));win(W,1.0,PF+.95,.85,1.15,2,shutter=(.16,.5,.52))
    sm=chimney(-2.3,-1.9,4.4,7.5,.85);lit_lamp(.35,PF+2.3,2.72,1.1,1)
    leaves(-1.2,4.4,1.6,20);leaves(3.4,2.8,1.0,12);bush((1.3,.3,2.0),(.55,.45,.45),18,None,.6,.6);bush((-3.9,.3,1.8),(.5,.4,.5),16,None,.3,.6)
    g.warp=lambda p:(p[0]-.10*sin(max(0,p[1])*.5)-.012*max(0,p[1]-3)**1.6,p[1]+.05*sin(p[0]*.9+1)-.02*p[0]*min(1,max(0,p[1]-1)/2),p[2])
    done('house_b',[[-.4,-.1,6.6,6.0],[3.15,.75,2.8,2.8]],[-1.0,4.9],sm,dict(candyTable=[-2.75,2.25]))
if which=='house_c':
    t=MUST;body(0,-.5,4.2,3.8,PF,3.2,t);stilts(0,-.5,4.2,3.8,PF);box((0,3.12,-.5),(4.9,.22,4.4),'trim',0,.05,mul(PLUM,1.9));body(0,-.42,4.7,4.0,3.3,5.5,mul(t,1.1));M=flat((0,0,1.4));M2=flat((0,0,1.58))
    for x in(-1.9,-.6,.6,1.9):prism(flat((x,2.75,1.4)),[(-.09,.0),(.09,.0),(.1,.42),(-.1,.42)],0,.42,'trim',.03,CREAM)
    under(0,-.42,4.7,4.0,5.55,.45);P=saddle(0,-.42,4.7,4.0,5.5,2.9,.45,6,8,.35,1.15,axis='x',tint=(1.2,.72,.60));[gable(flat((s*2.35,0,-.42),s*pi/2),4.0,2.75,5.5,t,6,1.15) for s in(-1,1)];[win(flat((s*2.35,0,-.42),s*pi/2),0,5.9,.7,.95,1) for s in(-1,1)]
    door(M,-.9,PF,1.05,1.95,2,mul(PLUM,1.9));win(M,.95,PF+.8,1.1,1.1,0,shutter=(.12,.38,.42));win(M2,-1.25,3.75,.9,1.15,1,box_=True);win(M2,1.15,3.75,1.0,1.15,2,box_=True)
    for s in(-1,1):win(flat((s*2.1,0,-.5),s*pi/2),.2*s,PF+.95,.8,1.1,1);win(flat((s*2.35,0,-.42),s*pi/2),0,3.8,.85,1.15,0)
    zf=porch(-.9,1.4,2.5,1.35,PF,steps=-.9,h=2.12,gap=1.15,tint=(1.2,.72,.60));lit_lamp(-1.85,PF+2.1,2.55,.95,0);sm=chimney(-1.2,-.9,6.6,9.2,.7)
    vine(M2,[(2.2,3.4),(2.15,4.6),(1.7,5.3)],.25,.18,.65,.35);leaves(-.9,3.9,1.2,14);leaves(3.6,1.2,1.3,16)
    LN=lambda p:(p[0]+.135*max(0,p[1]-.4)+.02*max(0,p[1]-4)**1.5,p[1]-.06*max(0,p[0])*min(1,max(0,p[1])/3),p[2]);g.warp=lambda p:LN(p) if not(len(p)>3) else p
    # the crutch: a whole tree, padded with a quilt where it hurts
    un=lambda x,y,z:(x-.135*max(0,y-.4)-.02*max(0,y-4)**1.5,y,z)
    a=V((3.05,5.0,.2));b=V((4.75,-.2,.75));
    sweep([(*un(*b),.2),(*un(*b.lerp(a,.5)),.17),(*un(*b.lerp(a,.88)),.15)],'wood',7,(1.1,.95,.85));top=b.lerp(a,.9);[sweep([(*un(*b.lerp(a,.55)),.1),(*un(*(b.lerp(a,.75)+V((0,0,q*.32)))),.1),(*un(*(top+V((0,.1,q*.55)))),.1)],'wood',6,(1.1,.95,.85)) for q in(-1,1)]
    sweep([(*un(*(top+V((0,.18,-.8)))),.16),(*un(*(top+V((0,.22,0)))),.2),(*un(*(top+V((0,.18,.8)))),.16)],'cloth',8,1.);[sweep([(*un(*(top+V((.17*sin(k),.2+.17*cos(k),q*.5)))),.03) for k in np.linspace(0,tau,9)],'straw',4,1.,False) for q in(-1,1)];m=b.lerp(a,.35);lantern(un(*(m+V((.0,.05,.3)))),.8,True,.9,4);lathe([(.36,-.1),(.34,.12),(.2,.2)],'rock',9,un(*b),tint=1.)
    done('house_c',[[.3,.0,4.6,5.2],[4.6,.7,.8,.8]],[-.9,4.6],sm,dict(candyTable=[-1.7,2.1]))
if which=='mask_shop':
    t=(.30,.13,.33);body(0,-.7,6.2,4.4,PF,3.75,mul(t,1.1));stilts(0,-.7,6.2,4.4,PF,4);M=flat((0,0,1.5));under(0,-.7,6.2,4.4,3.8,.5);P=saddle(0,-.7,6.2,4.4,3.75,3.7,.5,5,10,.5,1.3,tint=(.8,1.05,1.12),ridge=.3);f=gable(M,6.2,3.55,3.75,mul(t,1.35),8,1.3);gable(flat((0,0,-2.9),pi),6.2,3.55,3.75,t,8,1.3)
    # the big window, and the faces in it
    WX,WW=-1.05,3.5;prism(M,rect(WX-WW/2-.18,PF+.55,WX+WW/2+.18,PF+2.85),0,.1,'trim',.04,CREAM)
    for i in range(5):
        for j in range(2):a,b,c,d=WX-WW/2+WW*i/5,WX-WW/2+WW*(i+1)/5,PF+.7+1.0*j,PF+.7+1.0*(j+1);add('glow',[M(a,c,.11),M(b,c,.11),M(b,d,.11),M(a,d,.11)],[PLAIN(.1+.16*i,.3*j),PLAIN(.26+.16*i,.3*j),PLAIN(.26+.16*i,.3*j+.3),PLAIN(.1+.16*i,.3*j+.3)])
    for x in np.linspace(WX-WW/2,WX+WW/2,4):prism(M,rect(x-.05,PF+.6,x+.05,PF+2.8),.1,.2,'trim',.02,CREAM)
    prism(M,rect(WX-WW/2-.3,PF+.42,WX+WW/2+.3,PF+.62),0,.5,'trim',.04,CREAM);[LIGHTS.append([WX+q,PF+1.6,2.7,CANDLE,3.6,1.2]) for q in(-1.1,0,1.1)]
    def mask(M,u,v,k,s=.3,w=.2):
        """Paper faces. k picks one: moon, cabbage, kettle, owl, fish, sun, leaf, nobody."""
        L=lambda a,b,c=0:M(u+a*s,v+b*s,w+c*s);ey=lambda q=.32,y=.12,rx=.15,ry=.12:[add('trim',[L(a,b,.3) for a,b in blob(z*q,y,rx,ry,8)],None,(.02,.03,.06)) for z in(-1,1)];dome=lambda P,c,m='trim',h=.26:prism(L,P,0,h,m,.10/ max(.3,s)*.3,c)
        if k==0:dome([(cos(a),sin(a)) for a in np.linspace(.6,tau-.6,14)]+[(.35+.62*cos(a),.72*sin(a)) for a in np.linspace(tau-1.1,1.1,8)],(1.2,1.1,.7));add('trim',[L(a,b,.3) for a,b in blob(-.42,.2,.13,.09,8)],None,(.02,.03,.06));sweep([(*L(-.62,-.35,.28),.05*s),(*L(-.4,-.42,.3),.05*s)],'trim',4,(.02,.03,.06))
        if k==1:[dome([(p[0]*q,p[1]*q) for p in [(cos(a)*(1+.1*sin(a*7)),sin(a)*(1+.1*sin(a*7+1))) for a in np.linspace(0,tau,16)[:-1]]],mul((.28,.55,.2),1+.35*i),h=.1+.09*i) for i,q in enumerate((1.05,.82,.62))];ey(.25,.1,.12,.1)
        if k==2:dome(blob(0,-.1,.85,.8,12),(.35,.5,.58));dome([(-.5,.6),(.5,.6),(.4,.78),(-.4,.78)],(.5,.66,.72));sweep([(*L(.75,-.1,.2),.13*s),(*L(1.1,.15,.25),.1*s),(*L(1.25,.42,.25),.08*s)],'trim',6,(.35,.5,.58));ey(.3,.0)
        if k==3:dome([(-.8,.95),(-.45,.7),(.45,.7),(.8,.95),(.85,.0),(.5,-.75),(0,-1),(-.5,-.75),(-.85,0)],(.55,.33,.2));[add('trim',[L(a,b,.29) for a,b in blob(q*.36,.2,.3,.3,10)],None,(1.2,1.05,.75)) for q in(-1,1)];ey(.36,.2,.13,.13);prism(L,[(-.13,.0),(.13,.0),(0,-.32)],.26,.5,'skin',.02)
        if k==4:dome([(-1.05,0),(-.4,.62),(.35,.5),(.72,.08),(1.15,.5),(1.05,0),(1.15,-.5),(.72,-.08),(.35,-.5),(-.4,-.62)],(.12,.45,.55));ey(.3,.12,.12,.12)
        if k==5:dome([((1.12 if i%2 else .78)*cos(tau*i/18),(1.12 if i%2 else .78)*sin(tau*i/18)) for i in range(18)],(1.25,.62,.10));ey(.28,.12);sweep([(*L(-.3,-.22,.3),.05*s),(*L(0,-.36,.32),.06*s),(*L(.3,-.22,.3),.05*s)],'trim',4,(.4,.08,.03))
        if k==6:dome([(0,1.1),(.35,.55),(.95,.6),(.7,.05),(.85,-.5),(.3,-.45),(0,-1.05),(-.3,-.45),(-.85,-.5),(-.7,.05),(-.95,.6),(-.35,.55)],(1.0,.33,.06));ey(.27,.12,.13,.1)
        if k==7:dome(blob(0,0,.72,.95,14),(1.35,1.25,1.1));ey(.26,.15,.11,.08)
    for i in range(12):mask(M,WX-WW/2+.38+.55*(i%6)+(.0),PF+(2.2 if i<6 else 1.25)+.06*sin(i*2),[5,3,0,1,4,6,7,2,6,5,3,0][i],.235+.02*(i%2),.16)
    # one hook with nothing on it
    door(M,2.05,PF,1.1,2.1,0,mul(TEAL,1.7));mask(M,2.05,PF+2.75,7,.27,.05);nail(M,2.75,PF+1.9,.02)
    awn=lambda a,b:M(-3.0+6.0*a,PF+3.34-.5*b-.05*sin(b*pi),.12+.62*b);k=16
    for i in range(k):
        a0,a1=i/k,(i+1)/k;c=.52 if i%2 else .645
        for j in range(3):b0,b1=j/3,(j+1)/3;q=[awn(a0,b1),awn(a1,b1),awn(a1,b0),awn(a0,b0)];uv=[(c,b1*.6),(c+.09,b1*.6),(c+.09,b0*.6),(c,b0*.6)];add('cloth',q,uv,1.1);add('cloth',[p-V((0,.02,0)) for p in q[::-1]],uv[::-1],.6)
        e0,e1=awn(a0,1),awn(a1,1);m_=(e0+e1)/2;q=[e0+V((0,-.1,0)),m_+V((0,-.3,0)),e1+V((0,-.1,0)),e1,e0];uv=[(c,.7),(c+.045,.8),(c+.09,.7),(c+.09,.6),(c,.6)];add('cloth',q,uv,1.1);add('cloth',q[::-1],uv[::-1],.7)
    zf=porch(0,1.5,6.2,1.5,PF,roof=False,rail=False,steps=1.9,gap=1.7);lit_lamp(.95,PF+2.7,2.95,1.1,2)
    win(M,-1.35,4.35,.8,1.0,1);win(M,1.35,4.35,.8,1.0,2);mask(M,0,5.75,0,.62,.03)
    # the sign: a face as big as a door, half laughing, half not
    node('sign',(3.35,4.05,2.15));sweep([(2.9,4.1,1.5,.05),(3.2,4.3,2.3,.045),(3.35,4.2,2.9,.035)],'iron',5,1.6);Sg=flat((3.35,2.95,2.35),.35);prism(Sg,blob(0,.35,.55,.72,16),-.06,.06,'trim',.04,(1.3,1.15,.85),back=True);prism(Sg,[(0,1.07)]+[(.55*sin(a),.35+.72*cos(a)) for a in np.linspace(0,pi,9)][1:-1]+[(0,-.37)],.06,.075,'trim',0,(.85,.25,.07));[sweep([(3.35+q,4.2,2.55-q*.3,.015),(3.35+q,3.9,2.4-q*.3,.015)],'iron',3,1.5) for q in(-.2,.2)]
    [add('trim',[Sg(a,b,.085) for a,b in blob(q*.23,.5,.10,.13 if q<0 else .06,8)],None,(.02,.03,.07)) for q in(-1,1)];sweep([(*Sg(-.28,.14,.09),.03),(*Sg(-.12,.02,.09),.035),(*Sg(0,.0,.09),.035),(*Sg(.12,.02,.09),.035),(*Sg(.28,-.1,.09),.03)],'trim',4,(.02,.03,.07));node()
    for s in(-1,1):W=flat((s*3.1,0,-.7),s*pi/2);win(W,.9*s,PF+1.1,.9,1.2,0,shutter=mul(EMBER,.8));win(W,-1.0*s,PF+1.1,.9,1.2,2,shutter=mul(EMBER,.8))
    sm=chimney(-1.9,-1.8,5.2,9.0,.8);leaves(0,4.4,2.0,20);lathe([(.32,0),(.36,.1),(.3,.7),(.34,.75)],'wood',10,(-2.75,PF,2.45),tint=.9);[sweep([(-2.75+.12*sin(a),PF+.7,2.45+.12*cos(a),.02),(-2.75+.3*sin(a),PF+1.25,2.45+.3*cos(a),.02)],'wood',4,1.1) for a in(0,1.6,3.3,4.7)];[mask(flat((-2.75+.3*sin(a),PF+1.05,2.45+.3*cos(a)),a*.4),0,.25,k,.2,.0) for a,k in((0,6),(1.6,5),(4.7,7))]
    g.warp=lambda p:(p[0]+.10*sin(p[1]*.55)-.008*max(0,p[1]-4)**2,p[1]+.05*sin(p[0]*1.1),p[2]+.02*max(0,p[1]-4)**1.6)
    done('mask_shop',[[0,.1,6.4,5.8]],[1.9,4.6],sm,dict(hook=[2.75,2.45,1.75]))
