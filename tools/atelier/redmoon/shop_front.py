"""shop_front: an open shop. Deep striped awning, shelves behind, a counter out front, room for a shopkeeper between them (stand).
The goods are separate little pieces (goods.py) so any shop can lay out its own: put them on the JSON's `slots`."""
from stone import *
seed(67)
W,Z0,Z1,H=2.7,-1.9,-.7,3.05
s=Wall((-W,0,Z1),2*W,H);s.back(v=.88)
# a wide open arch into a lit room with shelves
s.arch(2.7,.0,3.3,2.55,ring=.3,deep=.24,n=9,jamb=2)
q=1.65;P=[(2.7-q,.02),(2.7+q,.02)]+[(2.7+cos(pi*i/10)*q,.9+sin(pi*i/10)*q) for i in range(11)]
add([s.at(*p,.02) for p in P],'glow',(1,1,1),uv=[px('sheet',(p[0]-2.7+q)/(2*q),1-p[1]/2.6,GLOW) for p in P],ao=0);lamps(s.at(2.7,1.3,.6),4,1.7)
for y in(.55,1.15,1.75):
    r=q if y<.9 else sqrt(max(0,q*q-(y-.9)**2));bar(s.at(2.7-r,y,.12),s.at(2.7+r,y,.12),.22,.06,v=.5)
    k=int(r*2/.24)
    for i in range(k):
        u=2.7-r+.2+i*(2*r-.35)/max(1,k-1);c=rng.choice(['clay','brass','glaze','leaf','clay','iron']);h=rng.uniform(.18,.36);w=rng.uniform(.06,.09)
        p=s.at(u,y+.03,.14);turn([(0,w*.7,.35),(h*.3,w,.5),(h*.7,w*.8,.55),(h*.85,w*.45,.7),(h,w*.55,.8)],pal=c,n=6,at=p)
s.blocks(cell=(.36,.32),v=.76,keep=lambda u,v:1 if v<.7 else .7);s.corner(0,h=H-.1,v=.82,size=.34);s.corner(2*W,h=H-.1,v=.82,size=.34)
for t,o in((90,(W,0,Z1)),(270,(-W,0,Z0))):
    a=Wall(o,Z1-Z0,5,t,top=lambda x,t=t:H+.75*((x if t==90 else Z1-Z0-x)/(Z1-Z0)));a.back(v=.86);a.blocks(cell=(.42,.42),v=.74,deep=.06,cut=False,wide=(1,2),tall=(1,1),keep=lambda u,v:.95 if v<.9 else .5)
n=Wall((W,0,Z0),2*W,H+.75,180);n.back();n.blocks(cell=(.8,.7),cut=False,wide=(1,2),tall=(1,1),keep=lambda u,v:.5)
P=.58;qq=sqrt(1+P*P);E=Vector((-W-.35,H+.05,Z1+.42));L=(Z1+.42-Z0+.2)*qq
roof(E,(1,0,0),(0,P/qq,-1/qq),2*W+.7,L,v=.6);by=E.y+L*P/qq;ridge((-W-.38,by,Z0-.18),(W+.38,by,Z0-.18),r=.2,step=.5)
add([(W+.35,by,Z0-.25),(-W-.35,by,Z0-.25),(-W-.35,by-.5,Z0-.05),(W+.35,by-.5,Z0-.05)],'paint',tint('wood',.3),reg='wood')
for x in(-W-.35,W+.35):bar((x,E.y-.1,E.z),(x,by-.1,Z0-.2),.1,.18,v=.5)
# carved board above the arch: a brass moon over waves, no letters
c=s.at(2.7,2.86,.34)
awning((-W+.05,2.95,Z1+.2),(W-.05,2.95,Z1+.2),(0,0,1.45),.6,cols=11,sag=.1,scallop=.3)
for x in(-W+.08,W-.08):
    tube([(x,0,Z1+1.72),(x+.02,1.2,Z1+1.7),(x,2.26,Z1+1.68)],.05,pal='wood',v=.55,n=6,reg='wood');turn([(0,.14,.4),(.07,.11,.6),(.12,.06,.6)],pal='iron',n=8,at=(x,0,Z1+1.72));ball((x,2.36,Z1+1.68),.08,n=7,m=4)
# counter: tiled front, sloping display trays at both ends
CZ=2.05;CW=2.7
c=Wall((-CW/2,0,CZ+.32),CW,.92);c.back(v=.86);c.tiles(0,CW,.28,size=.3,rows=2,d=.05,order=(5,0,3,1,6,4,2,7));c.blocks(cell=(.3,.26),v=.76,tall=(1,1))
for x,t in((CW/2,90),(-CW/2,270)):w=Wall((x,0,CZ+.32) if t==90 else (x,0,CZ-.32),.64,.92,t);w.back(v=.8);w.blocks(cell=(.32,.3),v=.74,tall=(1,1),cut=False)
Wall((CW/2,0,CZ-.32),CW,.92,180).back(v=.5)
for i in range(3):bar((-CW/2-.14,.96,CZ-.28+i*.28),(CW/2+.14,.96,CZ-.28+i*.28),.27,.1,v=.66+J(.05))
for sd in(-1,1):   # low trays beside it, tipped toward the street
    with place((sd*2.25,0,CZ+.15),turn=-sd*.22):
        for x in(-.42,.42):bar((x,0,-.3),(x,.72,-.3),.08,v=.45);bar((x,0,.32),(x,.45,.32),.08,v=.45)
        add([(-.5,.5,.42),(.5,.5,.42),(.5,.78,-.4),(-.5,.78,-.4)],'paint',tint('wood',.42),reg='wood')
        for a,b in(((-.52,.55,.44),(.52,.55,.44)),((-.52,.84,-.42),(.52,.84,-.42)),((-.52,.55,.44),(-.52,.84,-.42)),((.52,.55,.44),(.52,.84,-.42)),((0,.55,.44),(0,.84,-.42))):bar(a,b,.05,.13,v=.6)
lantern((-CW/2-.02,1.42,CZ-.1),.8,hang=False,lamp=1.5,r=3.6);lantern((CW/2+.02,1.42,CZ-.1),.8,hang=False,lamp=1.5,r=3.6)
lantern((-1.3,2.02,Z1+1.85),.6);lantern((1.3,2.02,Z1+1.85),.6);light((0,1.6,CZ+.5),r=7)
vine([(W+.05,.1,Z1+.15,.18),(W+.12,1.2,Z1+.2,.26),(W+.05,2.3,Z1+.35,.34),(W-.05,3.2,Z1+.35,.5),(W-.6,3.55,Z1,.45)],n=60,size=.78,out=(.3,.3,1))
clump((-W,3.2,Z1+.25),(.5,.24,.36),14,.74,trail=2)
pot((-W-.05,0,.1),.95);pot((W+.1,0,.35),.75,kind='leaf',n=12)
petals((-1.4,CZ+.9),(1.0,.3),6);petals((1.7,CZ+.95),(.9,.3),5)
WARP[0]=lambda x,y,z:(x*(1+.03*max(0,1-y/2.5)**2)+.035*max(0,y-.8)*(z<.6),y-(.1*max(0,1-(x/2.7)**2)*max(0,min(1,(y-3.1)/.8)) if z<0 else 0),z)
finish('shop_front',blocks=[[0,-1.3,5.6,1.3],[0,2.05,3.0,.8],[-2.25,2.2,1.1,1.0],[2.25,2.2,1.1,1.0],[-2.62,1.0,.2,.2],[2.62,1.0,.2,.2]],stand=[0,1.2],
    extra=dict(slots=[[-.95,1.02,2.05],[-.32,1.02,2.05],[.32,1.02,2.05],[.95,1.02,2.05],[-2.48,.66,2.2],[-2.02,.66,2.25],[2.02,.66,2.25],[2.48,.66,2.2]]))
