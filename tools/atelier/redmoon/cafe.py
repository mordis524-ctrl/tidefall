"""cafe: a lit counter under a striped awning, a tiled lean-to roof, two tables with chairs. The tables are part of the piece."""
from stone import *
seed(53)
W,Z0,Z1,H=3.0,-2.4,-.6,3.0
s=Wall((-W,0,Z1),2*W,H);s.back(v=.88)
# the counter window: wide, flat topped, three panes of light behind bottles
s.arch(3.55,.95,2.9,1.5,ring=.24,flat=True,deep=.18);s.glass(3.55,.95,2.9,1.5,pic='sheet',flat=True,lead=(2,0),r=3.6,lamp=1.7,bar_=.07)
s.arch(1.05,0,1.05,2.05,ring=.24,n=7);s.door(1.05,0,1.05,2.05,mat='shutter',pal='shutter',v=.72)
s.tiles(1.85,2*W-.1,.35,size=.3,rows=2,d=.1);s.blocks(cell=(.36,.32),v=.76,keep=lambda u,v:1 if v<.5 or v>2.4 else .7);s.corner(0,h=H-.1,v=.82,size=.32);s.corner(2*W,h=H-.1,v=.82,size=.32)
for i in range(5):rock(s.at(2.18+i*.68,.86,.34),(.68,.12,.62),v=.86+J(.06),bevel=.035,jit=.01)
for t,o in((90,(W,0,Z1)),(270,(-W,0,Z0))):
    a=Wall(o,Z1-Z0,5,t,top=lambda x,t=t:H+.72*((x if t==90 else Z1-Z0-x)/(Z1-Z0))*1.35);a.back(v=.86);a.blocks(cell=(.5,.42),v=.74,deep=.06,cut=False,wide=(1,3),tall=(1,1),keep=lambda u,v:.95 if v<.9 else .5)
n=Wall((W,0,Z0),2*W,H+.9,180);n.back();n.blocks(cell=(.8,.7),cut=False,wide=(1,2),tall=(1,1),keep=lambda u,v:.5)
# lean-to roof, high at the back
P=.54;q=sqrt(1+P*P);E=Vector((-W-.35,H+.02,Z1+.42));L=(Z1+.42-Z0+.2)*q
roof(E,(1,0,0),(0,P/q,-1/q),2*W+.7,L,v=.6);by=E.y+L*P/q;ridge((-W-.38,by,Z0-.18),(W+.38,by,Z0-.18),r=.2,step=.5)
add([(W+.35,by,Z0-.25),(-W-.35,by,Z0-.25),(-W-.35,by-.5,Z0-.05),(W+.35,by-.5,Z0-.05)],'paint',tint('wood',.3),reg='wood')
for x in(-W-.35,W+.35):bar((x,E.y-.1,E.z),(x,by-.1,Z0-.2),.1,.18,v=.5)
with place((-1.9,H+.55,-1.7),turn=.1,tilt=(0,-.06)):
    for i in range(3):rock((0,.34*i,0),(.66,.33,.6),v=.72+J(.1),bevel=.05)
    rock((0,1.02,0),(.84,.13,.78),v=.85,bevel=.05);turn([(0,.17,.4),(.3,.14,.6),(.33,.19,.75),(.38,.17,.6)],pal='clay',n=8,at=(0,1.12,0),reg='roof')
# awning on two brass posts, a string of bulbs along its edge
A0,A1=Vector((-.98,2.92,Z1+.15)),Vector((W+.1,2.92,Z1+.15));awning(A0,A1,(0,0,1.3),.55,cols=9,sag=.08)
for x in(-.95,W+.07):tube([(x,0,Z1+1.36),(x+.02,1.2,Z1+1.37),(x,2.24,Z1+1.38)],.045,pal='brass',v=.55,n=6);turn([(0,.13,.4),(.07,.1,.6),(.12,.05,.6)],pal='iron',n=8,at=(x,0,Z1+1.36))
for i in range(8):
    t=(i+.5)/8;x=-.95+t*(W+1.02);y=2.0-.13*sin(pi*((t*2)%1));z=Z1+1.5
    turn([(-.075,.012,1),(-.045,.05,1),(.0,.062,1),(.05,.04,1)],mat='glow',pal='cream',n=6,at=(x,y,z));turn([(.045,.045,.5),(.09,.02,.6)],pal='brass',n=5,at=(x,y,z));lamps((x,y,z),1.7,.28)
tube([(-.95+t/16*(W+1.02),2.1-.13*sin(pi*((t/8)%1)),Z1+1.5) for t in range(17)],.012,v=.4,n=3,caps=False)
for f in faces:
    if f['m']=='glow' and f['uv'][0][1]>512:f['uv']=[px('round',.5,.5,GLOW)]*len(f['P'])
light((1.75,1.5,2.6),r=6.5);light((-1.8,1.1,1.8),r=5)
# the bar, out in the open so its top is seen from above: tiled front, thick wooden top, treats and bottles
CX,CZ,CW=1.75,2.0,2.9
c=Wall((CX-CW/2,0,CZ+.3),CW,.95);c.back(v=.86);c.tiles(.0,CW,.3,size=.29,rows=2,d=.05);c.blocks(cell=(.3,.28),v=.76,tall=(1,1))
for x,t in((CX+CW/2,90),(CX-CW/2,270)):q=Wall((x,0,CZ+.3) if t==90 else (x,0,CZ-.3),.6,.95,t);q.back(v=.8);q.blocks(cell=(.3,.3),v=.74,tall=(1,1),cut=False)
b=Wall((CX+CW/2,0,CZ-.3),CW,.95,180);b.back(v=.5)
for i in range(3):bar((CX-CW/2-.12,.99,CZ-.27+i*.27),(CX+CW/2+.12,.99,CZ-.27+i*.27),.26,.1,v=.66+J(.05))
top=1.04
def bottle(u,w,k,c,h=.34):turn([(0,.055*k,.35),(.02,.065*k,.5),(h*.55,.065*k,.62),(h*.72,.025*k,.7),(h,.028*k,.85)],pal=c,n=7,at=(CX+u,top,CZ+w))
for u,w,k,h in((-1.25,-.12,'clay',.4),(-1.08,.02,'leaf',.46),(-.92,-.14,'brass',.36),(1.0,-.15,'clay',.44)):bottle(u,w,1.35,k,h)
def plate(u,w,n,pal,v,r=.27):
    x,z=CX+u,CZ+w;turn([(0,r*.8,.5),(.03,r,.75),(.05,r*.94,.85)],pal='cream',n=10,at=(x,top,z))
    for i in range(n):a=i*tau/n;ball((x+cos(a)*r*.52,top+.11,z+sin(a)*r*.52),(.095,.075,.095),pal=pal,v=v,n=7,m=4)
    ball((x,top+.2,z),(.095,.075,.095),pal=pal,v=v+.06,n=7,m=4)
plate(-.45,.03,5,'wood',.74);plate(.25,-.03,5,'clay',.6)
x,z=CX+.75,CZ;turn([(0,.09,.4),(.04,.13,.6),(.2,.14,.7),(.27,.06,.8),(.34,.07,.9)],pal='brass',n=9,at=(x,top,z));tube([(x+.1,top+.08,z),(x+.24,top+.14,z),(x+.29,top+.26,z)],.024,pal='brass',v=.7,n=4)
for u in(-.05,.55,1.2):turn([(0,.05,.5),(.1,.07,.85),(.095,.055,.15)],pal='cream',n=8,at=(CX+u,top,CZ+.18))
lantern((CX-1.32,top+.42,CZ+.12),.75,hang=False,lamp=1.4,r=3.4);lantern((CX+1.32,top+.42,CZ+.05),.75,hang=False,lamp=1.4,r=3.4)
for u in(-.75,.35):   # two stools in front
    turn([(0,.2,.4),(.04,.17,.5),(.08,.05,.5),(.5,.05,.6),(.55,.2,.5)],pal='iron',n=8,at=(CX+u,0,CZ+.85));turn([(.55,.2,.4),(.62,.22,.6),(.66,.18,.75)],mat='cloth',pal='cloth',n=9,at=(CX+u,0,CZ+.85),reg='cloth')
# tables and chairs
def chair(at,t):
    with place(at,turn=t):
        for x in(-.2,.2):
            tube([(x,0,.2),(x*.94,.46,.18)],.026,pal='wood',v=.45,n=4,caps=False,reg='wood');tube([(x*1.1,0,-.24),(x*.96,.46,-.18),(x*1.0,1.0,-.27)],.028,pal='wood',v=.5,n=4,reg='wood')
        rock((0,.45,0),(.48,.06,.46),'paint','wood',.62,.02,reg='wood',jit=.01);rock((0,.5,.01),(.42,.07,.4),'cloth','cloth',.66,.03,reg='cloth',jit=.01)
        for y in(.7,.9):bar((-.2,y,-.235),(.2,y,-.235),.03,.12,v=.62)
def table(at,t=0):
    with place(at,turn=t):
        turn([(0,.28,.3),(.05,.24,.55),(.1,.06,.5),(.4,.05,.5),(.66,.07,.6),(.72,.2,.5)],pal='iron',n=8);turn([(.72,.5,.35),(.75,.55,.6),(.79,.55,.85),(.8,.52,.9)],pal='cream',n=14,wob=.01)
        lantern((0,1.06,0),.52,hang=False,lamp=1.0,r=2.6)
        for a,c in((.7,'cream'),(3.9,'cream')):
            x,z=cos(a)*.33,sin(a)*.33;turn([(0,.1,.5),(.015,.13,.8),(.02,.05,.7)],pal='glaze',n=8,at=(x,.8,z));turn([(0,.045,.5),(.09,.065,.85),(.085,.05,.15)],pal=c,n=7,at=(x,.82,z))
table((-1.85,0,.95),.2);chair((-2.72,0,1.0),pi/2+.15);chair((-1.05,0,1.2),-pi/2-.3)
table((-1.55,0,2.75),.1);chair((-2.42,0,2.65),pi/2-.1);chair((-.72,0,2.95),-pi/2+.2)
# flowers
vine([(-W-.05,.1,Z1+.15,.18),(-W-.12,1.2,Z1+.2,.26),(-W-.05,2.3,Z1+.35,.34),(-W+.1,3.1,Z1+.4,.5),(-W+.75,3.45,Z1+.1,.5)],n=64,size=.78,out=(-.3,.3,1))
clump((W+.05,3.05,Z1+.3),(.55,.24,.36),16,.74,trail=3)
pot((-W+.1,0,.15),.95);pot((W+.1,0,.75),.8);pot((-.35,0,-.05),.65,kind='leaf',n=10)
bracket(s,1.8,2.35,out=.42,s=.75)
petals((-2.6,1.9),(.6,.3),5);petals((.2,3.0),(.8,.4),6)
WARP[0]=lambda x,y,z:(x*(1+.03*max(0,1-y/2.5)**2)+.03*max(0,y-.8)*(z<.4),y-(.1*max(0,1-(x/3)**2)*max(0,min(1,(y-3.1)/.8)) if z<0 else 0),z)
finish('cafe',blocks=[[0,-1.4,6.2,2.2],[1.75,2.0,3.1,.8],[-1.85,.95,1.0,1.0],[-1.55,2.75,1.0,1.0]],stand=[1.75,1.3],extra=dict(seats=[[-2.72,1.0],[-1.05,1.2],[-2.42,2.65],[-.72,2.95],[1.0,2.85],[2.1,2.85]]))
