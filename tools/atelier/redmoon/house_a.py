"""house_a: two floors, arched door, lit windows, flower balcony under its own little gable, tiled roof with a saddle in it."""
from stone import *
seed(11)
W,D=2.6,2.0;F1=2.7;F2=4.95;S=2.3          # half width, half depth, floor lines, the upper floor leans out to S
PITCH=.68;EZ=2.78;EY=4.82                  # eave line of the south slope
main=lambda z:EY+(EZ-z)*PITCH if z>0.15 else EY+(EZ-.15)*PITCH-(.15-z)*PITCH
GX,GW,GY=-1.0,1.42,6.28                    # the little gable: middle, half width with overhang, ridge height
gab=lambda x:GY-abs(x-GX)*.86
# ground floor
s=Wall((-W,0,D),2*W,F1);s.back()
s.arch(3.72,.0,1.2,2.15,ring=.27,deep=.2,n=7);s.door(3.72,.0,1.2,2.15)
s.arch(1.55,.85,1.0,1.3,ring=.22,n=5,sill=True);s.glass(1.55,.85,1.0,1.3);s.shutters(1.55,.88,1.0,1.02,ring=.24,open_=(.93,1.0))
s.blocks(cell=(.34,.31))
flowerbox(s,1.55,.62,wide=1.15,d=.36)
# upper floor on its beam
u=Wall((-W,F1,S),2*W,F2-F1);u.back(v=.56)
u.arch(1.6,.12,1.0,1.85,ring=.2,n=5);u.glass(1.6,.12,1.0,1.85,pic='arch',lead=(1,3));u.shutters(1.6,.15,1.0,1.4,open_=(1.0,.9),slats=7)
u.arch(3.95,.62,.85,1.2,ring=.2,n=5,sill=True);u.glass(3.95,.62,.85,1.2);u.shutters(3.95,.65,.85,.92,open_=(.96,1.0))
u.blocks(cell=(.34,.31),v=.82,deep=.06)
flowerbox(u,3.95,.4,wide=1.0,d=.34)
g=Wall((GX-1.12,F2,S),2.24,1.3,top=lambda x:(1.12-abs(x-1.12))*.86+.12);g.back(v=.56)
R=.24;c=(1.12,.5)
add([g.at(c[0]+cos(a)*R,c[1]+sin(a)*R,.05) for a in(tau*i/12 for i in range(12))],'glow',(1,1,1),uv=[px('round',.5+.48*cos(tau*i/12),.5-.48*sin(tau*i/12),GLOW) for i in range(12)],ao=0)
for i in range(9):
    a=tau*i/9;q=g.at(c[0]+cos(a)*(R+.09),c[1]+sin(a)*(R+.09),0);rock(q-UP*.0+g.n*0,(.2,.1,.17),rot=(pi/2,0,0) if False else (0,0,a-pi/2),v=.72+J(.1),bevel=.03,jit=.01,bottom=False)
g.hole(.7,1.54,.1,.92);g.blocks(cell=(.26,.24),v=.76,deep=.06,tall=(1,2),wide=(1,3));lamps(g.at(*c,.5),1.6,.7)
# floor beam and painted tiles
bar((-W-.12,F1-.03,S-.04),(W+.12,F1-.04,S-.04),.24,.3,v=.46)
for i in range(6):bar((-W+.2+i*(2*W-.4)/5,F1-.2,D-.1),(-W+.2+i*(2*W-.4)/5,F1-.2,S+.12),.16,.18,v=.42)
u.tiles(-.1,2*W+.1,-.2,size=.32,d=.12)
# sides and back
for t,o in((90,(W,0,D)),(270,(-W,0,-D))):
    a=Wall(o,2*D,F1,t);a.back()
    if t==90:
        a.arch(2.4,.95,.85,1.15,ring=.2,n=4,key=False,jamb=1,plain=True,sill=True);a.glass(2.4,.95,.85,1.15,r=2);a.shutters(2.4,.98,.85,.9)
    a.blocks(cell=(.5,.42),cut=False,wide=(1,3),tall=(1,2))
for t,o in((90,(W,F1,S)),(270,(-W,F1,-D))):
    dep=S+D;zz=(lambda x:S-x) if t==90 else (lambda x:-D+x)
    a=Wall(o,dep,4.0,t,top=lambda x:main(zz(x))-F1-.12);a.back(v=.56)
    k=1.9 if t==90 else dep-1.9
    a.arch(k,.7,.8,1.2,ring=.2,n=4,key=False,jamb=1,plain=True,sill=True);a.glass(k,.7,.8,1.2,r=2);a.shutters(k,.72,.8,.94)
    a.blocks(cell=(.5,.44),v=.72,deep=.06,cut=False,wide=(1,3),tall=(1,2))
n=Wall((W,0,-D),2*W,F2,180);n.back();n.blocks(cell=(.8,.7),cut=False,wide=(1,2),tall=(1,1))
# corner stones
for x,t,o,w in((0,0,(-W,0,D),2*W),(1,0,(-W,0,D),2*W)):s.corner(x*2*W,h=F1-.18,size=.36)
u.corner(0,h=F2-F1-.1,v=.76,size=.3);u.corner(2*W,h=F2-F1-.1,v=.76,size=.3)
# roof
sl=sqrt(1+PITCH**2);upS=(0,PITCH/sl,-1/sl);upN=(0,PITCH/sl,1/sl);RZ=.15;RY=main(RZ)
hide=lambda p:abs(p.x-GX)<GW and p.y<gab(p.x)-.02
roof((-3.0,EY,EZ),(1,0,0),upS,6.0,(EZ-RZ)*sl,skip=hide)
roof((3.0,EY+.3,-D-.42),(-1,0,0),upN,6.0,(RZ+D-.02)*sl,lip=False,broken=.03,seg=3,tw=.6,tl=.7)
ridge((-3.05,RY+.02,RZ),(3.05,RY+.02,RZ),r=.23,step=.5)
gl=sqrt(1+.86**2);under=lambda p:p.y<main(p.z)-.02
GL=GW*gl;GZ=2.86;GB=1.0
roof((GX-GW,GY-GW*.86,GB),(0,0,1),(1/gl,.86/gl,0),GZ-GB,GL,skip=under,broken=.02)
roof((GX+GW,GY-GW*.86,GZ),(0,0,-1),(-1/gl,.86/gl,0),GZ-GB,GL,skip=under,broken=.02)
ridge((GX,GY+.02,GZ+.04),(GX,GY+.02,GB-.25),r=.2,step=.42)
tube([(GX,GY+.2,GZ-.2),(GX,GY+.95,GZ-.2)],.028,v=.55,n=4);ball((GX,GY+.42,GZ-.2),.085,n=7,m=4)
with place((GX,GY+.8,GZ-.2),turn=.35,tilt=(-.5,0)):   # a brass flying fish tells the wind
    F=[(-.34,.02),(-.12,-.13),(.16,-.1),(.3,-.02),(.52,-.17),(.46,.02),(.54,.2),(.3,.06),(.14,.12),(-.12,.14)]
    for sd in(1,-1):add([(x,y,.02*sd) for x,y in F[:4]+F[7:]][::sd],'paint',[tint('brass',.55+y*1.4) for x,y in F[:4]+F[7:]][::sd],reg='plain');add([(x,y,.02*sd) for x,y in F[3:8]][::sd],'paint',tint('brass',.5),reg='plain');add([(-.05,.1,.02*sd),(.12,.1,.02*sd),(.24,.36,.12*sd)][::sd],'paint',tint('brass',.8),reg='plain')
for sd in(-1,1):   # gable boards, painted like the shutters
    bar((GX+sd*(GW-.02),GY-GW*.86-.08,GZ-.08),(GX,GY-.08,GZ-.08),.09,.2,mat='shutter',pal='shutter',v=.6,reg='slat')
bar((-3.0,EY-.09,EZ-.06),(GX-GW,EY-.09,EZ-.06),.09,.16,v=.42);bar((GX+GW,EY-.09,EZ-.06),(3.0,EY-.09,EZ-.06),.09,.16,v=.42)
for x in(-3.0,3.0):
    bar((x,EY-.1,EZ),(x,RY-.1,RZ),.1,.2,v=.5);bar((x,EY+.2,-D-.42),(x,RY-.1,RZ),.1,.2,v=.4)
# chimney, a little drunk
with place((1.3,5.55,.25),turn=.14,tilt=(0,-.06)):
    for i in range(4):rock((0,.33*i,0),(.72-.03*i,.32,.66-.03*i),v=.6+J(.1),bevel=.05,)
    rock((0,1.3,0),(.92,.14,.86),v=.78,bevel=.05)
    for x,z in((-.24,-.2),(.24,-.2),(-.24,.2),(.24,.2)):rock((x,1.44,z),(.16,.2,.16),v=.6,bevel=.02)
    for sd in(1,-1):add([(-.5,1.62,.5*sd),(.5,1.62,.5*sd),(.5,1.86,0),(-.5,1.86,0)][::sd],'roof',[tint('roof',.5)]*2+[tint('roof',.75)]*2,reg='roof')
    lamps((0,1.5,.5),.8,.8)
# balcony
B0,B1,BZ=-2.12,.12,S+.98;by=F1+.1
for x in(B0+.3,B1-.3):
    rock((x,by-.62,S+.12),(.26,.24,.34),v=.55,bevel=.04);rock((x,by-.4,S+.3),(.28,.26,.62),v=.62,bevel=.04)
for i in range(4):rock((B0+(B1-B0)*(i+.5)/4,by-.16,(S+BZ)/2),((B1-B0)/4-.02,.2,BZ-S+.06),v=.7+J(.1),bevel=.045,jit=.012)
def rail(a,b,k):
    a,b=Vector(a),Vector(b);tube([a+UP*.86,b+UP*.86],.042,v=.62,n=5);tube([a+UP*.12,b+UP*.12],.028,v=.45,n=4)
    for i in range(k):
        p=a.lerp(b,(i+.5)/k);o=(b-a).cross(UP).normalized()*-1
        tube([p+UP*.1,p+UP*.3+o*.09,p+UP*.52+o*.05,p+UP*.86],.02,v=.55,n=3,caps=False)
c=[(B0+.06,by,S+.1),(B0+.06,by,BZ-.06),(B1-.06,by,BZ-.06),(B1-.06,by,S+.1)]
rail(c[0],c[1],3);rail(c[1],c[2],8);rail(c[2],c[3],3)
for p in c[1:3]:tube([p,(p[0],p[1]+1.0,p[2])],.045,v=.5,n=5);ball((p[0],p[1]+1.06,p[2]),.085)
for x,q,k in((-1.95,.34,15),(-.02,.3,13)):clump((x,by+.86,BZ+.02),(q*1.1,.28,.3),k,.66,trail=2)
pot((-1.8,by+.04,S+.4),.62);
# lanterns
bracket(s,2.62,2.28,out=.55,s=.95);LIGHTS.append([-W+2.62,1.7,D+.55,'#ffb45a',5])
bracket(s,4.95,2.2,out=.5,s=.8)
# door step, pots, vines, ground
rock((1.12,0,D+.42),(1.9,.16,.85),v=.72,bevel=.05,jit=.03,cut=.1);rock((1.12,.16,D+.26),(1.5,.13,.5),v=.78,bevel=.05,jit=.03,cut=.08)
pot((.12,0,D+.42),.95);pot((2.28,0,D+.5),.8,kind='leaf',n=14)
vine([(2.8,.1,D-.1,.2),(2.86,1.3,D,.28),(2.78,2.5,S+.05,.32),(2.8,3.6,S+.1,.36),(2.75,4.7,S+.35,.42),(2.45,5.15,S+.2,.55)],n=74,size=.78,out=(.35,.25,1))
clump((2.15,5.5,1.95),(.75,.3,.55),20,.8,trail=0)
pot((-2.35,0,D+.55),1.0,n=12,trail=2)
petals((1.9,D+.9),(1.0,.5),9);petals((-1.6,D+.75),(.9,.4),6)
for i in range(9):   # rough foot stones
    x=-W+.2+i*.62
    if .4<x<1.9:continue
    rock((x+J(.08),0,D+.1),(.5+J(.1),.24+J(.08),.3),v=.42+J(.08),bevel=.06,jit=.05)
for p in((-2.2,0,D+.32),(-.6,0,D+.3),(2.65,0,D+.36),(2.8,0,1.2)):grass(p)
# lean, flare at the foot, a saddle in the roof
def warp(x,y,z):
    q=max(0,1-y/2.7);x*=1+.05*q*q;z=z*(1+.05*q*q) if z<2.15 else z
    sag=.30*max(0,1-(x/3.1)**2)*min(1,max(0,(y-4.6)/1.4)) if not(z>1.0 and abs(x-GX)<1.5) else 0
    lift=.10*(abs(x)/3)**3*min(1,max(0,(y-4.4)/.5))
    return x+.055*max(0,y-1)+.03*sin(y*1.1),y-sag+lift+.012*x*min(1,y/2),z+.03*sin(x*1.2+y*.7)*min(1,y/2)
WARP[0]=warp
finish('house_a',blocks=[[0,.1,5.4,4.5]],stand=[1.12,3.4])
