"""house_low: one floor, for spots where the street behind must stay in sight. A wide hat of a roof, a big round window, a bench by the door."""
from stone import *
seed(41)
W,D,H=2.45,1.75,2.25;PITCH=.5;sl=sqrt(1+PITCH**2);OV=.5;EY=H+.02;EZ=D+OV;main=lambda z:EY+(EZ-abs(z))*PITCH;RY=main(0)
s=Wall((-W,0,D),2*W,H);s.back(v=.88)
s.arch(1.35,0,1.1,1.95,ring=.25,n=7);s.door(1.35,0,1.1,1.95,mat='shutter',pal='shutter',v=.72,porthole=True)
# a big round window of eleven stones, with a moon in its bars
u0,v0,R=3.5,1.2,.52;s.hole(u0-R-.3,u0+R+.3,v0-R-.3,v0+R+.3)
add([s.at(u0+cos(tau*i/16)*R,v0+sin(tau*i/16)*R,.04) for i in range(16)],'glow',(1,1,1),uv=[px('pane',.5+.48*cos(tau*i/16),.5-.48*sin(tau*i/16),GLOW) for i in range(16)],ao=0)
for i in range(11):
    a0,a1=tau*i/11+.02,tau*(i+1)/11-.02;m=(a0+a1)/2;R1=R+.25*rng.uniform(.9,1.15);vv=.8+J(.09)
    q=[(R,a1),(R,a0),(R1,a0),(R1,a1)];pt=lambda r,a,d:s.at(u0+cos(a)*r,v0+sin(a)*r,d);f=[pt(r,a,.2) for r,a in((R+.03,a0+.03),(R1-.03,a0+.03),(R1-.03,a1-.03),(R+.03,a1-.03))];b=[pt(r,a,0) for r,a in((R,a0),(R1,a0),(R1,a1),(R,a1))]
    for j in range(4):k=(j+1)%4;add([b[j],b[k],f[k],f[j]],'stone',[tint('stone',vv-.28)]*2+[tint('stone',vv+.1*sin(m)*(1 if j==1 else -1 if j==3 else 0)+.05)]*2)
    add(f,'stone',tint('stone',vv+.08*sin(m)))
tube([s.at(u0+cos(a)*.27+.07,v0+sin(a)*.27,.09) for a in(.9+4.5*i/9 for i in range(10))],.026,pal='wood',v=.4,n=4)
for a in(.35,1.6,2.9,4.3,5.5):tube([s.at(u0+.07+cos(a)*.27,v0+sin(a)*.27,.08),s.at(u0+cos(a)*R,v0+sin(a)*R,.08)],.024,pal='wood',v=.4,n=4,caps=False)
lamps(s.at(u0,v0,.5),2.6,1.1)
s.blocks(cell=(.34,.3),v=.76,keep=lambda u,v:1 if v<.7 else .7);s.corner(0,h=H-.1,v=.82,size=.32,step=.46);s.corner(2*W,h=H-.1,v=.82,size=.32,step=.46)
flowerbox(s,u0,.33,wide=1.2,d=.36,n=14)
for t,o in((90,(W,0,D)),(270,(-W,0,-D))):
    a=Wall(o,2*D,4,t,top=lambda x:main(D-x)-.14);a.back(v=.86);a.arch(1.75,.8,.8,1.15,ring=.2,n=4,key=False,jamb=1,plain=True,sill=True);a.glass(1.75,.8,.8,1.15,r=2);a.shutters(1.75,.82,.8,.86,slats=4)
    a.blocks(cell=(.5,.42),v=.74,deep=.06,cut=False,wide=(1,3),tall=(1,1),keep=lambda u,v:.95 if v<.8 else .5)
n=Wall((W,0,-D),2*W,H,180);n.back();n.blocks(cell=(.8,.7),cut=False,wide=(1,2),tall=(1,1),keep=lambda u,v:.5)
upS=(0,PITCH/sl,-1/sl);upN=(0,PITCH/sl,1/sl)
hood=lambda p:abs(p.x+1.1)<.8 and p.y<3.25-abs(p.x+1.1)*.8 and p.z>.6
roof((-W-.45,EY,EZ),(1,0,0),upS,2*W+.9,EZ*sl,v=.58,skip=hood);roof((W+.45,EY,-EZ),(-1,0,0),upN,2*W+.9,EZ*sl,lip=False,seg=3,tw=.6,tl=.7)
ridge((-W-.5,RY+.02,0),(W+.5,RY+.02,0),r=.24,step=.5)
# a pointed little hood over the door
hl=sqrt(1+.8**2);un=lambda p:p.y<main(p.z)-.03
roof((-1.1-.82,3.28-.82*.8,1.0),(0,0,1),(1/hl,.8/hl,0),1.62,.82*hl,skip=un,tw=.4,tl=.4,broken=0);roof((-1.1+.82,3.28-.82*.8,2.62),(0,0,-1),(-1/hl,.8/hl,0),1.62,.82*hl,skip=un,tw=.4,tl=.4,broken=0)
ridge((-1.1,3.3,2.66),(-1.1,3.3,.95),r=.17,step=.4);ball((-1.1,3.52,2.6),(.08,.12,.08))
for sd in(-1,1):bar((-1.1+sd*.8,3.28-.8*.8-.07,2.55),(-1.1,3.21,2.55),.09,.17,mat='shutter',pal='shutter',v=.62,reg='slat');tube([(-1.1+sd*.62,1.75,D+.05),(-1.1+sd*.64,2.1,D+.45),(-1.1+sd*.66,2.6,D+.75)],.05,pal='wood',v=.5,n=4,reg='wood')
add([(-1.1-.55,2.75,2.5),(-1.1+.55,2.75,2.5),(-1.1,3.18,2.5)],'stone',tint('stone',.8),reg='plaster')
lantern((-1.1,2.42,2.42),.8,r=4.4);light((-1.1,1.7,2.7),r=5)
bar((-W-.45,EY-.1,EZ-.05),(W+.45,EY-.1,EZ-.05),.09,.15,v=.45)
for x in(-W-.45,W+.45):bar((x,EY-.1,EZ),(x,RY-.1,0),.1,.18,v=.5);bar((x,EY-.1,-EZ),(x,RY-.1,0),.1,.18,v=.4)
with place((1.35,RY-.55,-.25),turn=-.1,tilt=(0,.07)):
    for i in range(3):rock((0,.33*i,0),(.7-.03*i,.32,.64-.03*i),v=.72+J(.1),bevel=.05)
    rock((0,.99,0),(.88,.13,.82),v=.85,bevel=.05);turn([(0,.17,.4),(.32,.14,.6),(.34,.19,.75),(.4,.17,.6)],pal='clay',n=8,at=(0,1.1,0),reg='roof')
# bench with cushion, step, pots, vines
rock((-1.1,0,D+.4),(1.7,.15,.8),v=.8,bevel=.05,jit=.03)
bar((.25,.44,D+.62),(1.75,.44,D+.62),.46,.09,v=.62) if False else None
pot((-2.25,0,D+.45),.95);pot((.0,0,D+.4),.7,kind='leaf',n=12);pot((2.35,0,D+.5),.75,n=12)
vine([(-2.6,.1,D-.05,.18),(-2.66,1.0,D+.08,.28),(-2.6,1.9,D+.25,.34),(-2.45,2.5,D+.4,.5),(-2.0,2.95,D+.05,.55)],n=62,size=.78,out=(-.3,.35,1))
clump((2.35,2.75,D+.05),(.55,.24,.45),16,.76,trail=2)
bracket(s,4.55,1.9,out=.45,s=.75)
petals((-1.9,D+.85),(.8,.35),6);petals((1.6,D+.75),(1.0,.3),6)
for p in((.5,0,D+.2),(1.9,0,D+.25),(2.65,0,.8)):grass(p)
def warp(x,y,z):
    q=max(0,1-y/2.2);sag=.16*max(0,1-(x/2.4)**2)*min(1,max(0,(y-2.4)/1.0))*(0 if z>1.6 and y>2.6 and abs(x+1.1)<.9 else 1)
    return x*(1+.05*q*q)+.05*y*(.4+.6*(y>2)),y-sag+.10*(abs(x)/2.9)**3*min(1,max(0,(y-2)/.4)),z*(1+.05*q*q)+.02*sin(x*1.3)
WARP[0]=warp
finish('house_low',blocks=[[0,0,5.1,3.8]],stand=[-1.1,3.0])
