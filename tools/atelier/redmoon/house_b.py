"""house_b: narrow and tall, steps climbing across its front to the upper door, and a garden on the roof."""
from stone import *
seed(23)
W,D=1.8,1.9;F=[2.5,2.35,2.0];H=sum(F)
FACE_V=.8
# three floors of plaster over stone, each a touch out of line with the one below
s=Wall((-W,0,D),2*W,H);s.back(v=.88)
s.arch(2.75,.7,.85,1.25,ring=.2,n=5,sill=True);s.glass(2.75,.7,.85,1.25);                                   # behind the steps' foot
s.arch(.86,F[0]+.05,.95,1.95,ring=.22,n=7);s.door(.86,F[0]+.05,.95,1.95,mat='shutter',pal='shutter',v=.72,planks=4)
s.arch(2.62,F[0]+.75,.85,1.25,ring=.2,n=5,sill=True);s.glass(2.62,F[0]+.75,.85,1.25);s.shutters(2.62,F[0]+.78,.85,.95,open_=(.9,1.0))
y3=F[0]+F[1]
s.arch(1.8,y3+.55,1.05,1.3,ring=.2,n=7,sill=True);s.glass(1.8,y3+.55,1.05,1.3,lead=(1,3));s.shutters(1.8,y3+.58,1.05,.95,open_=(1.0,.92))
s.tiles(-.02,2*W+.02,y3+.0,size=.33,d=.09)
patch=lambda u,v:1 if v<1.1 or abs(sin(u*2.1+v*1.3)+.5*sin(v*2.9))>.75 else .12
s.blocks(cell=(.34,.31),keep=patch,v=.8,deep=.07)
s.corner(0,h=H-.2,v=.8,size=.3);s.corner(2*W,h=H-.2,v=.8,size=.3)
flowerbox(s,1.8,y3+.32,wide=1.15,d=.36,n=16)
for t,o in((90,(W,0,D)),(270,(-W,0,-D))):
    a=Wall(o,2*D,H,t);a.back(v=.88)
    for u,v in((1.9,F[0]+.7),(1.2,y3+.5)):
        a.arch(u,v,.8,1.15,ring=.2,n=4,key=False,jamb=1,plain=True,sill=True);a.glass(u,v,.8,1.15,r=2)
    a.shutters(1.9,F[0]+.72,.8,.9,slats=4)
    a.blocks(cell=(.5,.42),keep=lambda u,v:1 if v<1.3 else .4,v=.78,deep=.06,cut=False,wide=(1,3),tall=(1,2))
n=Wall((W,0,-D),2*W,H,180);n.back();n.blocks(cell=(.8,.7),cut=False,wide=(1,2),tall=(1,1),keep=lambda u,v:.6)
# outside steps: foot at the right, landing in front of the upper door
SZ=D+.55
stairway((2.75,0,SZ),(.0,F[0],SZ),1.0,11,v=.72)
rock((-.92,0,SZ),(1.85,F[0]-.18,1.02),v=.62,bevel=.05,ramp=.3);rock((-.92,F[0]-.18,SZ),(1.95,.2,1.14),v=.82,bevel=.05)
k=Wall((-1.84,0,D+1.07),1.84,F[0]-.2);k.arch(.92,0,.95,1.55,ring=.2,deep=.12,n=5);k.door(.92,0,.95,1.55,d=.02,v=.44,planks=4);k.blocks(cell=(.3,.3),v=.74,deep=.07)
fs=Wall((0,0,D+1.06),2.75,F[0],top=lambda u:max(.05,(1-u/2.75)*F[0]-.2));fs.back(v=.84);fs.top=lambda u:(1-u/2.75)*F[0]-.34;fs.blocks(cell=(.42,.38),v=.74,deep=.05,wide=(1,3),tall=(1,1),keep=lambda u,v:1 if v<.9 else .45)
def post(p,h=.8):tube([p,(p[0],p[1]+h,p[2])],.035,v=.5,n=4);ball((p[0],p[1]+h+.05,p[2]),.06,n=6,m=3)
R=[(-1.8,F[0],SZ+.5),(.0,F[0],SZ+.5),(2.55,.28,SZ+.5)]
for p in R:post(p)
for a,b in zip(R,R[1:]):
    tube([Vector(a)+UP*.8,Vector(a).lerp(Vector(b),.5)+UP*.76,Vector(b)+UP*.8],.035,v=.62,n=4)
    for i in range(1,7):q=Vector(a).lerp(Vector(b),i/7);tube([q,q+UP*.78],.016,v=.5,n=3,caps=False)
clump((-1.55,F[0]+.78,SZ+.5),(.42,.28,.28),16,.64,trail=2);clump((.05,F[0]+.8,SZ+.52),(.3,.24,.24),10,.58,trail=2)
for i,x in((2,2.08),(5,1.33),(8,.58)):pot((x,F[0]*(i+1)/11+.0,SZ-.28),.55,kind='flower' if i!=5 else 'leaf',n=9,trail=0)
# the eave: one skirt of tiles all around, then the parapet of the roof garden
E_=H+.02
sl=.62;q=sqrt(1+sl*sl)
for ax,o,w in(((1,0,0),(-W-.38,E_-.12,D+.42),2*W+.76),((0,0,-1),(W+.42,E_-.12,D+.38),2*D+.76),((-1,0,0),(W+.38,E_-.12,-D-.42),2*W+.76),((0,0,1),(-W-.42,E_-.12,-D-.38),2*D+.76)):
    ax=Vector(ax);inn=UP.cross(ax);up=(inn+UP*sl)/q;roof(o,ax,up,w,.62*q,tl=.4,tw=.42,broken=.0,loose=.1,lip=ax.z<=0 or True,seg=3 if ax.x<0 else 4)
T=H+.1
flatdeck([(-W,T,D-.02),(W,T,D-.02),(W,T,-D),(-W,T,-D)],'stone','stone',.6,reg='pave',edge=.1)
paving(-W+.28,W-.28,-D+.28,D-.28,lambda x,z:T+.02,w=(.5,.9),d=.62,v=.66,mat='stone')
for x,z,w,d in((0,D-.12,2*W+.1,.3),(0,-D+.12,2*W+.1,.3),(W-.12,0,.3,2*D-.5),(-W+.12,0,.3,2*D-.5)):
    m=max(1,round(max(w,d)/.75))
    for i in range(m):
        f=(i+.5)/m-.5;rock((x+(f*w if w>d else 0),T,z+(f*d if d>w else 0)),((w/m-.02) if w>d else w,.42+J(.02),(d/m-.02) if d>w else d),v=.78+J(.09),bevel=.05,jit=.012)
# pergola with a cushion of flowers, a hanging lantern, a lemon tree, pots and a stool
P=[(-W+.35,-D+.4),(W-.35,-D+.4),(-W+.35,.35),(W-.35,.35)]
for x,z in P:bar((x,T,z),(x+J(.04),T+1.95,z),.13,v=.55)
for z in(-D+.4,.35):bar((-W+.02,T+1.98,z),(W-.02,T+2.0,z),.13,.16,v=.62)
for i in range(6):x=-W+.3+i*(2*W-.6)/5;bar((x,T+2.12,-D+.1),(x+J(.05),T+2.12,.7),.09,.11,v=.68)
for x,z,r,k in((-1.15,-1.2,.72,20),(-.25,-1.35,.6,14),(.8,-1.2,.66,16),(-1.35,-.2,.55,14)):clump((x,T+2.22,z),(r,.3,r*.75),k,.78,trail=2)
vine([(-W+.3,T,.42,.15),(-W+.3,T+1.0,.45,.2),(-W+.35,T+1.95,.4,.3)],n=14,size=.6)
lantern((.45,T+1.5,.35),.95);light((0,T+1.2,.8),r=4)
pot((1.15,T,.95),1.05,pal='glaze',v=.62,n=0,trail=0,kind='leaf')
tube([(1.15,T+.35,.95),(1.2,T+.8,.93),(1.13,T+1.15,.97)],.05,pal='wood',v=.45,n=5)
for i in range(22):
    a=i*2.4;h=1-1.8*i/22;r=sqrt(1-h*h);card((1.15+cos(a)*r*.42,T+1.42+h*.36,.97+sin(a)*r*.42),.56,'leaf',.62+.32*h,face=Vector((cos(a)*.5,.8,sin(a)*.5+.4)))
for i in range(7):a=i*2.4;ball((1.15+cos(a)*.42,T+1.42+.3*sin(i*1.7),.97+sin(a)*.4),.085,pal='brass',v=.74,n=6,m=4)
pot((-1.2,T,1.25),.8,n=14);pot((-.55,T,1.4),.6,kind='leaf',n=10)
turn([(0,.2,.3),(.05,.22,.5),(.38,.2,.6),(.42,.26,.75)],pal='wood',n=8,at=(.1,T,.75),reg='wood')
clump((.95,T+.42,D-.05),(.5,.18,.2),12,.6,trail=3);clump((-1.6,T+.42,D-.05),(.34,.18,.2),9,.6,trail=3)
# lanterns below, foot stones, petals
bracket(s,1.62,F[0]+2.0,out=.5,s=.9);light((-.2,F[0]+1.4,D+.6),r=4)
bracket(s,3.42,2.1,out=.5,s=.85,lamp=1.3);light((1.7,1.5,D+.6),r=4.5)
vine([(-W-.12,.1,D-.2,.2),(-W-.16,1.6,D-.1,.28),(-W-.1,3.2,D+.05,.32),(-W-.05,4.6,D+.1,.34),(-W+.1,5.6,D+.12,.4)],n=60,size=.74,out=(-.4,.2,1))
petals((-.6,D+1.6),(1.1,.35),7);petals((2.4,D+1.4),(.6,.3),4)
for x in(-1.6,2.2):grass((x,0,D+1.2))
def warp(x,y,z):
    q=max(0,1-y/2.5);b=.07*max(0,y-.5)-.0045*max(0,y-.5)**2
    return x*(1+.05*q*q if abs(x)<2 else 1)+b-.04*sin(y*.9),y+.02*x*min(1,y/3),z-.012*y+.03*sin(y*1.3+x)*min(1,y/2)
WARP[0]=warp
finish('house_b',blocks=[[0,0,3.8,4.0],[.45,2.45,4.7,1.1]],stand=[-.9,4.0])
