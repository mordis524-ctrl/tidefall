"""The Count House, hall of the Ninth Count. 20 x 14 m. The ring floor is y=0 (radius 5.6, free of everything), the hall round it y=.42.
Nine posts carry the numbers round the ring, clockwise from the west. Where the tenth would stand there is no post: that is the way out.
Nodes to light the count: lit_1..lit_9 (ring) and board_1..board_9 (wall). Clips: count, stir, gong, uncover.
count_ceiling: the painted sun with eyebrows, seen only from the floor of the ring. Run: count_house.py [hall ceiling]"""
import sys,subprocess
which=sys.argv[1:]
if len(which)!=1:
    for w in which or ['hall','ceiling']:
        if subprocess.run([sys.executable,__file__,w]).returncode:sys.exit(1)
    sys.exit()
from room_kit import *
rng.seed(12);CX,CZ,R,UP=0,.75,5.6,.42
if which[0]=='ceiling':
    # a shallow plaster dome 7.6 m up, face down, with eight ribs and a wooden rim
    n=48;rr=[0,1.4,2.8,4.2,5.4,6.2];h=lambda r:8.6-1.5*(r/6.2)**2
    for i in range(n):
        a,b=tau*i/n,tau*(i+1)/n
        for p,q in zip(rr,rr[1:]):
            P=[(p,a),(q,a),(q,b),(p,b)] if p else [(0,a),(q,a),(q,b)];Q=[(CX+r*sin(t),h(r),CZ+r*cos(t)) for r,t in P];uv=[(.5+.5*r/6.2*sin(t),.5-.5*r/6.2*cos(t)) for r,t in P];nn=(V(Q[1])-V(Q[0])).cross(V(Q[2])-V(Q[1]));k=1 if nn.y<0 else -1;add('sun',Q[::k],uv[::k],1.15)
    ringband(CX,CZ,6.15,6.9,6.7,7.2,36,'wood',bevel=.0)
    lathe([(6.15,7.15),(6.1,6.95),(6.2,6.8),(6.6,6.75),(6.9,6.9)],'trim',48,(CX,0,CZ))
    for i in range(9):a=tau*(i+.5)/9;lamp((CX+6.45*sin(a),5.7,CZ+6.45*cos(a)),.9,.8,radius=5)
    deliver('count_ceiling',[],[0,0],None,dict(origin='count_house',show='only while the hero lies on the ring floor and the camera looks up'),ao=1.5,rays=16,ground=False,max_lights=4);sys.exit()
X,ZN,ZS=10,-7,7;P_=lambda r,a,y=0:(CX+r*sin(a),y,CZ+r*cos(a))
# ---- floors
node('floor');disc(CX,CZ,R+.02,0,'quilt',lambda u,v:(.5+.5*u,.5+.5*v),54,7)
planks(-X,ZN,X,ZS,UP,hole=(CX,CZ,6.12),tint=(.4,.36,.62));ringband(CX,CZ,R,R+.28,0,.21,44);ringband(CX,CZ,R+.28,6.14,.2,UP,46)
# ---- walls: honey stone above, dark boards below where the nails are
node('walls');M=north_wall(X,ZN,6.4,y0=UP)
for i in range(22):
    x=-5.55+.5*i;prism(M,rect(x+.01,UP,x+.49,3.85),0,.09,'wood',.02,mul((.13,.46,.62),rng.uniform(.8,1.15)))
prism(M,rect(-5.7,3.83,5.6,4.05),0,.24,'trim',.05);prism(M,rect(-X,UP,X,UP+.3),0,.16,'wood',.04,.8)
for x in(-9.7,-5.75,5.65,9.7):box((x,UP,ZN+.2),(.42,5.9,.4),'wood',0,.06,.85);box((x,5.95,ZN+.35),(.6,.4,.7),'trim',0,.06)
prism(M,rect(-X,5.75,X,6.05),0,.3,'wood',.05,.85)
VIO=lambda a,b:((2.5-.4+.8*a)/3,(.5+.4-.8*b)/2)
for x in(-7.7,):window(M,x,2.6,1.3,2.4,light=VIO,th=.28,n=9,pane='signs',box_=False)
for s in(-1,1):
    side_wall(s,X,ZN,ZS,UP)
    W=flat((s*X,0,0),-s*pi/2)
    for z in(-3.2,.2):
        if not(s>0 and z<-2):window((lambda u,v,w=0,W=W,z=z,s=s:W(-s*-z*-1*-1+u,v,w)) if False else flat((s*X,1.55 if z<-2 else 1.15,z),-s*pi/2),0,0,1.0,1.9 if z<-2 else 1.35,light=VIO,th=.24,n=7,pane='signs')
    for z in(-5.3,-1.4,2.6):box((s*(X-.18),UP,z),(.36,max(.3,side_h(z)-UP+.1),.4),'wood',0,.05,.85)
low_wall(X,ZS,(-8.6,-6.2));node()
prism(flat((-7.4,UP-.02,ZS+.3),pi,pi/2-.001),rect(-.95,-.1,.95,.95),0,.05,'cloth',.01,.7);box((-7.4,-.3,ZS+.35),(1.9,UP+.28,.8),'trim',0,.05)
# ---- the ring: nine posts wound with bandage, their numbers tilted up to be read; the ropes are old bandages knotted end to end
TH=lambda j:D(-54-36*j)
def plate(M,k,s,pre):
    c=[(s*1.0*cos(tau*i/14),s*1.0*sin(tau*i/14)) for i in range(14)];prism(M,[(x*1.16,y*1.16) for x,y in c],-.1,.02,'wood',.03,.95,back=True);prism(M,c,.0,.03,'trim',0,(.09,.06,.13));digit(M,k,s*1.18,.05,s*.085,'trim',.75)
    node(f'{pre}_{k}',tuple(M(0,0,.05)));add('glow',[M(x*.98,y*.98,.09) for x,y in c],[GLASS(.5+x/s*.38,.5+y/s*.42) for x,y in c]);digit(M,k,s*1.18,.11,s*.1,'iron',1.3);node()
for j in range(1,10):
    a=TH(j);p=P_(5.98,a,UP);lathe([(.19,0),(.2,.1),(.13,.2),(.115,.95),(.17,1.05),(.17,1.12)],'wood',8,p);lathe([(.128,.42),(.155,.5),(.13,.56),(.155,.64),(.13,.7)],'trim',8,p,tint=1.15)
    M_=flat((p[0],UP+1.42,p[2]+.02),0,D(38));plate(M_,j,.34 if j<9 else .42,'lit');LIGHTS.append([p[0],UP+1.6,p[2]+.5,'#ffb050',2.6,.75])
for j in range(1,9):
    for y,d in((UP+.92,.16),(UP+.52,.12)):
        A=[P_(5.98-.02,TH(j)+(TH(j+1)-TH(j))*t,y-d*4*t*(1-t)) for t in np.linspace(0,1,9)];sweep([(*q,.042+.012*(i%2)) for i,q in enumerate(A)],'trim',5,(1.1,1.,.86) if j%2 else (1.12,.92,.8))
        q=A[3+j%3];ball(q,.085,'trim',6,4,1.1,(1.3,.8,.9));sweep([(*q,.035),(q[0]+.06,q[1]-.2,q[2],.03),(q[0]+.1,q[1]-.3,q[2]+.03,.01)],'trim',4,1.05)
for s in(-1,1):                                             # the gap where ten would be: two bare rope ends hung up, a worn step
    a=D(-54+s*36);
for q in(-1,0,1):box(P_(6.42,D(-54)+q*.075,UP),(.46,.05,.5),'wood',D(-54)+q*.075,.02,1.35)
# ---- benches: seats worn into bowls by four generations of the same people
CROWD=[]
def bench(r,a0,a1,seats,h,back=False):
    n=seats*4;yb=UP;zf=lambda t:.5-.5*cos(tau*t*seats)
    f=lambda a,b:P_(r-.24+.48*b,a0+(a1-a0)*a,yb+h-.055*zf(a)*sin(pi*min(1,.15+b*.8)))
    surf(f,n,3,'wood',lambda a,b:(b*.4+.05,a*seats*.4),lambda a,b:(.95+.5*zf(a)*sin(pi*b)))
    for q,o in((-.24,-1),(.24,1)):surf(lambda a,b:P_(r+q,a0+(a1-a0)*(a if o<0 else 1-a),yb+(h-.0)*(b)*1.0 if False else yb+h-.13+.13*b),n//2,1,'wood',lambda a,b:(b*.1,a*seats*.4),.7)
    for i in range(seats+1):t=a0+(a1-a0)*min(.985,max(.015,i/seats));box(P_(r,t,yb),(.13,h-.1,.42),'wood',t,.03,.75)
    for i in range(seats):t=a0+(a1-a0)*(i+.5)/seats;p=P_(r,t,yb+h-.04);CROWD.append([round(p[0],2),round(p[1],2),round(p[2],2),round(atan2(CX-p[0],CZ-p[2]),2),'sit'])
bench(7.05,D(42),D(104),6,.46);bench(8.0,D(48),D(100),6,.72)
for i in range(9):box(P_(8.0,D(50+6*i),UP),(.75,.26,.62),'trim' if i%2 else 'stone',D(50+6*i),.04,.9)
bench(7.05,D(-81),D(-116),4,.46);bench(8.0,D(-84),D(-108),3,.72)
for t in(-140,-158,-176,166,150):p=P_(6.5,D(t),UP);CROWD.append([round(p[0],2),UP,round(p[2],2),round(atan2(CX-p[0],CZ-p[2]),2),'lean'])
# ---- the wall of nails
N=lambda u,v,w=0:M(u,v,w+.09)
def at(u,v,w=.18):return N(u,v,w)
def line(P,mat,tint=1.,n=5):sweep([(*N(a,b,c),r) for a,b,c,r in P],mat,n,tint)
SI=(1.1,1.15,1.35);
IT=[0,0,0,0,1.]
def hang(U,V,s=1.45):                                       # everything after this is measured from its own nail
    IT[:]=[0,0,U,V,s];b=N(U,V);sweep([(*b,.035),(*N(U,V+.05,.2),.035)],'trim',5,STEEL);ball(tuple(N(U,V+.055,.21)),.06,'trim',6,3,STEEL)
def I(u,v,w=.2):return N(IT[2]+u*IT[4],IT[3]+v*IT[4],.1+w*.75*IT[4])
def line(P,mat,tint=1.,n=5):sweep([(*I(a,b,c),r*IT[4]) for a,b,c,r in P],mat,n,tint)
def blob(u,v,w,r,mat,t=1.,n=8,m=5,sq=(1,1,1)):ball(tuple(I(u,v,w)),r*IT[4],mat,n,m,t,sq)
def flatp(P,w0,w1,mat,t=1.,b=.015):prism(I,P,w0,w1,mat,b,t)
S2=(.75,.95,1.35);DW=(.95,.62,.5)
hang(-4.75,2.9,1.15);line([(-.3,-1.95,.16,.04),(.25,.35,.2,.04)],'wood',1.35);line([(.25,.35,.2,.1),(.31,.6,.2,.085),(.4,.86,.2,.005)],'trim',S2,4);line([(.2,.2,.2,.055),(.26,.4,.2,.055)],'cloth',1.1)                      # a spear
hang(-3.75,3.2);line([(.2*sin(t),-.22+.24*cos(t),.2,.05) for t in np.linspace(-2.6,2.6,11)],'trim',S2,5);[blob(.2*sin(t),-.22+.24*cos(t),.26,.014,'iron',1.,4,3) for t in(-1.8,-1,1,1.8)]                           # a horseshoe
hang(-3.75,1.95,1.6);line([(.085*sin(t),-.12+.085*cos(t),.22,.022) for t in np.linspace(0,tau,13)],'brass',1.6,5);flatp(rect(-.2,-.46,.2,-.3),0,.05,'trim',1.25)                                                       # a wedding ring
hang(-2.6,3.35);line([(0,0,.2,.035),(0,-1.1,.2,.055)],'trim',STEEL,6);line([(-.42,-.72,.2,.01),(-.33,-1.02,.2,.055),(0,-1.2,.2,.075),(.33,-1.02,.2,.055),(.42,-.72,.2,.01)],'trim',STEEL,6);line([(-.25,-.25,.2,.04),(.25,-.25,.2,.04)],'wood',1.3)   # an anchor
hang(-1.5,3.3);line([(0,.03,.2,.028),(0,-.8,.18,.028)],'wood',1.4);blob(0,-.92,.18,.16,'trim',S2,9,5,(1,.75,.6))                                                                                                     # a ladle (somebody else's)
hang(-1.2,1.75,1.6);line([(0,-.03,.21,.014),(0,-.16,.21,.012)],'trim',S2,4);blob(0,-.2,.21,.04,'trim',S2,6,4,(.8,1.2,.5))                                                                                             # one very small spoon
hang(1.25,3.25);flatp([(-.28,-.55),(.28,-.55),(.28,-.16),(-.28,-.16)],.12,.17,'trim',1.35);line([(-.27,-.17,.18,.01),(0,-.39,.19,.012),(.27,-.17,.18,.01)],'wood',.9,3);blob(0,-.38,.19,.06,'cloth',1.3,7,4,(1,1,.4))   # a letter
hang(1.45,2.05);line([(0,-.05,.2,.11),(-.02,-.35,.2,.1),(-.03,-.48,.2,.115)],'wood',DW,7);line([(-.06,-.55,.2,.1),(.15,-.57,.24,.095),(.28,-.57,.24,.05)],'wood',DW,7);line([(0,.0,.2,.12),(0,-.06,.2,.12)],'trim',1.2,7)   # one left boot
hang(2.35,3.35);line([(0,.05,.2,.022),(-.02,-1.02,.2,.022)],'wood',1.4);line([(-.02,-.08,.2,.03),(-.02,-.4,.2,.14),(-.02,-.8,.2,.1),(-.02,-1.03,.2,.02)],'cloth',1.1,7);line([(0,.05,.2,.024),(.08,.2,.2,.024),(.16,.1,.2,.024)],'wood',1.5)       # an umbrella
hang(3.35,3.25);line([(0,-.02,.2,.02),(0,-.28,.2,.12),(0,-.6,.2,.15),(0,-.92,.2,.09),(0,-1.05,.2,.03)],'trim',(.22,.55,.75),8);[line([(0,-1.03,.2,.03),(q*.15,-1.24,.2,.06)],'trim',(.22,.55,.75),4) for q in(-1,1)];blob(.07,-.3,.3,.032,'trim',1.5,6,4);blob(.075,-.3,.33,.016,'iron',1.,4,3)   # a fish
hang(3.6,1.45,1.3);line([(-.5,-.38,.2,.025),(-.38,-.3,.2,.055),(.38,.12,.2,.055),(.5,.18,.2,.025)],'wood',1.6,7);line([(-.36,-.28,.2,.09),(.36,.1,.2,.09)],'wood',1.45,8)                                                 # a rolling pin
hang(.4,2.35);node('your_ladle',tuple(I(0,0)));line([(0,.02,.2,.03),(.02,-.75,.18,.03)],'brass',1.2);blob(.03,-.88,.18,.17,'brass',1.15,9,5,(1,.7,.55));blob(.1,-.86,.27,.055,'iron',1.4,6,3);node()                         # the dented one, hung later
hang(-.45,2.2);line([(0,.0,.22,.016),(-.02,-.42,.22,.016)],'trim',1.2);box(tuple(I(-.02,-.7,.24)),(.6,.4,.3),'roof',.1,.04,1.)                                                                                       # a brick on a string
nail(N,0,3.35);node('small_bell',tuple(N(0,3.4,.22)));q=N(0,3.3,.22);lathe([(0,0),(.04,-.02),(.07,-.1),(.12,-.2),(.11,-.21)][::-1],'brass',9,tuple(q),tint=1.25);ball((q.x,q.y-.2,q.z),.03,'iron',5,3,2.);node('cover',tuple(N(0,3.45,.22)))
def cov(a,b):t=(.5-a)*2;return N(t*(.16+.42*b),3.52-1.0*b-.1*abs(t)*(1-b)+.05*sin(a*19)*b,.3+.05*sin(a*15)*b-.06*abs(t))
surf(cov,10,4,'trim',lambda a,b:(a*.4,b*.4),lambda a,b:mul((1.5,1.4,1.4),1.1-.2*(sin(a*19)>0)),two=True);node()
# the big board above: nine plates, each a little larger, and then an empty hook, which nobody mentions
for k in range(1,10):
    x=-4.75+(k-1)*1.02+.012*k*k;s=.34+.018*k;plate(flat((x,4.9,ZN+.12),0,D(8)),k,s,'board')
nail(M,5.25,5.2,.05)
for x in(-4.2,-2.05,.2,2.57,3.77):lamp(bracket(tuple(M(x,4.62,.02)),(0,0,1),.75),.62,1.2,radius=4.6)
# ---- Constance's corner
KX,KZ=7.5,-5.15
box((KX,UP,KZ),(2.7,.62,2.1),'stone',0,.08);box((KX,UP+.6,KZ),(2.9,.16,2.3),'trim',0,.05)
for s in(-1,1):box((KX+s*1.25,UP+.7,ZN+.75),(.4,2.2,1.4),'stone',0,.06)
prism(M,[(KX-1.6,3.2),(KX+1.6,3.2),(KX+1.6,3.6),(KX+.8,5.3),(KX+.7,6.4),(KX-.7,6.4),(KX-.8,5.3),(KX-1.6,3.6)],0,1.35,'stone',.12);prism(M,rect(KX-1.75,3.08,KX+1.75,3.3),0,1.55,'wood',.06,.9)
F_=flat((KX,UP,KZ+1.05));q=[(x*1.3,y*.5+.08) for x,y in archline(.8,1.,6)];add('glow',[F_(*p,.02) for p in q],[GLASS(.5+p[0]*.7,p[1]*.9) for p in q]);LIGHTS.append([KX,1.0,KZ+1.7,'#ff8a30',5.5,1.7]);LIGHTS.append([KX,2.9,KZ+.9,'#ff9a3c',4.5,.9])
py=UP+.76;lathe([(.55,0),(.88,.16),(1.0,.55),(.94,.95),(1.06,1.06),(1.04,1.14),(.9,1.12),(.88,.95)],'trim',18,(KX,py,KZ),tint=IRON);lathe([(.9,.93),(.01,.96)],'trim',18,(KX,py,KZ),tint=(1.05,.5,.16))
for i in range(11):a=i*2.4;r=.2+.055*i;ball((KX+r*sin(a),py+.96,KZ+r*cos(a)),rng.uniform(.05,.1),'trim',6,3,[(1.2,.5,.12),(1.3,1.1,.7),(.4,.7,.2)][i%3],(1,.6,1))
for s in(-1,1):sweep([(*q,.05) for q in curve([(KX+s*1.0,py+.75,KZ),(KX+s*1.28,py+.8,KZ),(KX+s*1.28,py+.5,KZ),(KX+s*.98,py+.45,KZ)],3)],'trim',5,IRON)
node('ladle',(KX,py+.95,KZ));sweep([(KX+.35,py+.8,KZ+.1,.045),(KX+.85,py+2.0,KZ+.32,.04),(KX+.95,py+2.15,KZ+.36,.05)],'wood',6,1.2);ball((KX+.33,py+.85,KZ+.1),.16,'trim',8,4,S2,(1,.6,1));node()
node('gong',(4.85,4.35,-6.15));GX=4.85;sweep([(GX,4.35,-6.15,.025),(GX,3.62,-6.0,.025)],'iron',4,2.4);Mg=flat((GX,2.95,-5.95),0,D(6))
for i in range(16):
    a,b=tau*i/16,tau*(i+1)/16;P=lambda r,t,w:Mg(r*cos(t),r*sin(t),w)
    for r0,w0,r1,w1,t in((.72,0,.66,.07,1.1),(.66,.07,.3,.17,.95),(.3,.17,0,.2,1.15)):Q=[P(r0,a,w0),P(r0,b,w0),P(r1,b,w1),P(r1,a,w1)];add('brass',Q if r1 else Q[:3],None,t)
    add('brass',[P(.72,b,0),P(.72,a,0),P(0,0,.04)],None,.6)
ball(tuple(Mg(0,0,.27)),.09,'iron',7,4,2.2);ball(tuple(Mg(.3,-.2,.13)),.1,'brass',6,3,.7,(1,1,.3));node();sweep([(GX,4.35,ZN+.1,.05),(GX,4.42,-6.05,.05)],'iron',5,2.4)
for k,x in enumerate((9.2,9.55)):                            # onions, plaited
    sweep([(x,3.6-.4*k,ZN+.35,.02),(x,2.0-.4*k,ZN+.35,.02)],'trim',4,.8,False)
    for i in range(9):ball((x+.09*(1 if i%2 else -1),3.4-.4*k-.17*i,ZN+.42),.105,'trim',7,4,(1.15,.55,.22) if i%3 else (.9,.4,.55),(1,.9,1))
T_=flat((X,0,-4.0),-pi/2)
for y in(1.75,2.45):prism(T_,rect(-1.3,y,1.3,y+.09),0,.42,'wood',.02,1.)
for i in range(7):
    for j in range(1+(i%3)):bowl((X-.22,1.84+.085*j,-5.1+.36*i),.16,[(1.2,1.05,.85),(.35,.7,.75),(1.1,.5,.35)][(i+j)%3])
for i in range(5):lathe([(.09,0),(.12,.1),(.1,.24),(.05,.3),(.06,.34)],'trim',7,(X-.22,2.54,-4.95+.45*i),tint=[(1.1,.75,.3),(.4,.7,.6)][i%2])
box((8.7,UP,-2.55),(1.7,.82,.85),'wood',-.06,.05);box((8.7,UP+.82,-2.55),(1.85,.12,1.),'wood',-.06,.03,1.25)
for x,z,c in((8.2,-2.6,(1.2,.95,.5)),(8.42,-2.35,(1.25,1.,.6)),(8.1,-2.3,(1.15,.55,.22))):ball((x,UP+1.03,z),.11,'trim',7,4,c)
box((8.95,UP+.95,-2.5),(.5,.02,.12),'trim',.5,.0,(1.1,1.2,1.4));box((9.25,UP+.95,-2.35),(.22,.05,.06),'wood',.5,.01,.8)
barrel(9.4,-1.2,UP);lathe([(.32,0),(.4,.2),(.34,.55),(.2,.68),(.26,.78)],'trim',9,(6.0,UP,-3.55),tint=(.95,.8,.6));ball((6.0,UP+.72,-3.55),.17,'trim',7,3,(1.2,.6,.25))
# ---- the supper table, and the bad chair
TX,TZ=-7.75,-5.15;box((TX,UP+.72,TZ),(3.3,.12,1.15),'wood',0,.04,1.15,True)
for s in(-1,1):box((TX+s*1.35,UP,TZ),(.16,.72,.9),'wood',0,.03,.8)
for i,(x,z) in enumerate(((-8.9,-5.45),(-8.1,-4.85),(-7.4,-5.45),(-6.6,-4.9),(-9.0,-4.85),(-6.5,-5.5))):bowl((x,UP+.84,z),.15,[(1.2,1.05,.85),(.35,.7,.75)][i%2],(1.05,.5,.16) if i%3 else None)
lathe([(.06,0),(.09,.06),(.05,.12),(.07,.17)],'trim',7,(-7.75,UP+.84,-5.0),tint=1.35);box((-7.9,UP+.84,-5.35),(.55,.16,.26),'trim',.3,.06,(1.1,.62,.28));lamp((-7.1,UP+.86,-5.15),.5,1.1,radius=3.6)
for x in(-8.7,-7.75,-6.8):lathe([(.17,.5),(.21,.55),(.2,.6),(.01,.61)],'wood',9,(x,UP,-4.15),tint=1.1);[sweep([(x+.12*sin(t),UP+.52,-4.15+.12*cos(t),.03),(x+.2*sin(t),UP,-4.15+.2*cos(t),.028)],'wood',4,.85) for t in(0,2.1,4.2)]
bc=V((-5.35,UP,-5.2));tl=.13;QQ=lambda x,y,z:tuple(bc+V((x*cos(tl)-y*sin(tl),y*cos(tl)+x*sin(tl)+.05,z)))
for x,z in((-.2,-.2),(.2,-.2),(-.2,.2),(.2,.2)):sweep([(*QQ(x,.5,z),.032),(*QQ(x*1.1,.03 if x<0 else -.0,z*1.1),.03)],'wood',4,.9)
box(QQ(0,.48,0),(.52,.07,.5),'wood',0,.02,1.2,True,roll=tl);[sweep([(*QQ(x,.5,-.22),.03),(*QQ(x*1.05,1.12,-.3),.028)],'wood',4,.95) for x in(-.21,0,.21)];sweep([(*QQ(-.27,1.1,-.3),.045),(*QQ(.27,1.1,-.3),.045)],'wood',5,1.1)
# ---- coats, buckets, a towel somebody folded
W=flat((-X,0,-1.0),pi/2)
for i in range(4):
    u=-.9+.62*i;nail(W,u,2.05-.0*i);c=[(.75,.2,.16),(.55,.45,.2),(.2,.32,.42),(.62,.42,.5)][i];sweep([(*W(u,2.08,.16),.05),(*W(u,1.9,.18),.17),(*W(u,1.4,.18),.2),(*W(u,1.05,.18),.24)],'trim',7,mul(c,1.))
for z in(4.1,4.75):lathe([(.2,0),(.27,.42),(.29,.44),(.25,.42),(.23,.3),(.01,.3)],'wood',9,(-9.45,UP,z));sweep([(-9.72,UP+.42,z,.015),(-9.45,UP+.68,z,.015),(-9.18,UP+.42,z,.015)],'iron',4,2.4,False)
box((-5.15,UP+.0,5.5),(.5,.09,.32),'trim',.3,.03,(1.35,1.25,1.2));box((-5.15,UP+.09,5.5),(.46,.07,.3),'trim',.34,.03,(1.3,.7,.6));barrel(9.3,4.9,UP,.45,.95);bowl((9.3,UP+.95,4.9),.18,(1.1,.5,.35))
bush((9.35,UP+.35,6.1),.42,16,None,.6,.6)
# ---- clips
on=lambda k:(lambda t:(1,1,1) if t*10>=k-.001 else (.001,.001,.001))
clips={'count':(10,{(f'{p}_{k}','scale'):on(k) for p in('lit','board') for k in range(1,10)},10,False),
 'stir':(4,{('ladle','rotation'):lambda t:(0,tau*t,0)},8,True),
 'gong':(3,{('gong','rotation'):lambda t:(.32*sin(tau*2.2*t)*(1-t)**1.6*(1 if t>.0 else 0),.1*sin(tau*5*t)*(1-t)**2,0)},16,False),
 'uncover':(2,{('cover','translation'):lambda t:(.25*max(0,t-.3),-2.75*max(0,min(1,(t-.3)/.7))**1.8,.35*min(1,max(0,t-.15)*2)),('cover','rotation'):lambda t:(-.9*max(0,t-.3),0,.5*max(0,t-.3)),('small_bell','rotation'):lambda t:(0,0,.5*sin(tau*4*t)*max(0,t-.4)*(1-t)*2.5)},16,False)}
posts=[[round(P_(5.98,TH(j))[0],2),round(P_(5.98,TH(j))[2],2)] for j in range(1,10)]
blocks=[[KX,-5.7,3.0,2.7],[TX,TZ,3.4,1.3],[8.75,-2.55,2.0,1.1],[9.4,-1.2,.9,.9],[9.3,4.9,.9,.9],[-9.45,4.4,.7,1.4],[7.6,1.2,1.2,5.4],[6.6,4.2,1.4,1.6],[-7.5,1.1,1.6,3.0],[6.0,-3.55,.8,.8]]
deliver('count_house',blocks,[0,2.2],clips,dict(room=True,noShadow=['walls','floor'],hidden=['your_ladle'],walk=dict(x=[-9.8,9.8],z=[-6.6,6.8]),heights=[dict(shape='circle',at=[CX,CZ],r=R,y=0),dict(shape='circle',at=[CX,CZ],r=5.88,y=.21),dict(y=UP)],
 ring=dict(at=[CX,CZ],r=R,fence=5.98,gap=dict(at=[round(v,2) for v in P_(5.98,D(-54))[::2]],width=2.6),posts=posts),
 spots=dict(door=[-7.4,6.3],constance=[KX-.4,-3.3],fighterA=[-2.6,CZ],fighterB=[2.6,CZ],floorOfTheRing=[CX,CZ],wall=[0,-5.9],pot=[KX,round(py+1.,2),KZ],badChair=[-5.35,-5.2],gong=[GX,-5.4],yourNail=[.25,2.1,-6.7],crowd=CROWD)),ao=2.2,rays=20,ground=False,max_lights=8)
