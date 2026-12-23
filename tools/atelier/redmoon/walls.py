"""Terrace walls: 6 m long, 6 m high, 1 m deep, front face at z +0.5, end to end every 6 m.
wall_terrace (buttress, tiled niche with a lantern, flowers over the top), wall_terrace_plain, wall_terrace_corner (turns from south to east; the corner stands at x +3)."""
from stone import *
ONLY=sys.argv[1:]
L,H=6.0,6.0
FZ=.5
def face(w,cell=(.5,.44),keep=None,cap=True):
    w.back(v=.62)
    w.blocks(cell=cell,v=.72,deep=.13,gap=.026,wide=(2,4),tall=(1,2),keep=keep,lift=.34)
def cap(x0,x1,z=FZ-.3,y=H,turn_=0,o=(0,0,0)):
    n=max(1,round((x1-x0)/.95))
    with place(o,turn=turn_):
        for i in range(n):a=x0+(x1-x0)*i/n;rock((a+(x1-x0)/n/2,y-.3,z+.08),((x1-x0)/n-.016,.32,1.0),v=.88+J(.07),bevel=.07,jit=.012,ramp=.12)
def course(x0,x1,y,z=FZ+.06,h=.2,d=.26,v=.84):
    n=round((x1-x0)/1.0)
    for i in range(n):rock((x0+(x1-x0)*(i+.5)/n,y,z),((x1-x0)/n-.014,h,d),v=v+J(.07),bevel=.05,jit=.01)
def foot(x0,x1):
    n=round((x1-x0)/.75)
    for i in range(n):rock((x0+(x1-x0)*(i+.5)/n,0,FZ+.1),((x1-x0)/n-.016,.5+J(.08),.42),v=.6+J(.1),bevel=.08,jit=.03)
def spill(x,w,n,z=FZ+.18,drop=1,y=H+.02):
    clump((x,y+.08,z),(w,.3,.38),n,.86,leaf=.6,trail=0)
    for i in range(int(3*w*drop)+1):
        dx=J(w*.85);card((x+dx,y-.05-rng.random()*.3,z+.24),1.25,'sprig',.66+J(.08),face=(0,.2,1),hang=True,aspect=1.5,spread=.12)
        if rng.random()<.7*drop:card((x+dx*.9,y-1.35-rng.random()*.3,z+.2),1.0,'sprig',.5+J(.08),face=(0,.2,1),hang=True,aspect=1.45,spread=.12)
if not ONLY or 'wall_terrace' in ONLY:
    fresh();seed(101);w=Wall((-L/2,0,FZ),L,H)
    # niche with painted tiles and a lantern, left of the buttress
    w.arch(1.45,1.35,1.25,2.2,ring=.3,deep=.26,n=7,sill=True);u=.62
    add([w.at(1.45-u,1.35,.03),w.at(1.45+u,1.35,.03),w.at(1.45+u,2.95,.03),w.at(1.45-u,2.95,.03)],'stone',tint('stone',.9),reg='plaster')
    q=.62;add([w.at(1.45+cos(pi*i/10)*q,2.9+sin(pi*i/10)*q,.03) for i in range(11)],'stone',tint('stone',.86),reg='plaster')
    w.tiles(.86,2.04,1.38,size=.3,rows=2,d=.05);lantern(tuple(w.at(1.45,2.62,.3)),1.0,lamp=1.7,r=4.2);tube([w.at(1.45,3.17,.3),w.at(1.45,3.42,.16)],.02,v=.5,n=3)
    light((-3+1.45,2.4,FZ+.6),r=6);clump(tuple(w.at(1.45,1.42,.32)),(.5,.16,.16),9,.5,trail=2)
    w.hole(3.55,4.95,0,5.0);face(w);course(-L/2,L/2,4.35);foot(-3,.45);foot(2.05,3.0);cap(-L/2,L/2)
    # buttress: stepped, leaning into the wall
    y=0
    for i,(ww,d) in enumerate(((1.5,1.25),(1.42,1.12),(1.36,.98),(1.3,.82),(1.24,.66),(1.18,.5),(1.1,.34))):
        h=.72+J(.05);k=2 if i%2 else 1
        for j in range(k):rock((1.25+(j-(k-1)/2)*ww/k,y,FZ+d/2-.1),(ww/k-.018,h-.016,d+.2),v=.68+.03*i+J(.08),bevel=.08,jit=.03);
        y+=h
    rock((1.25,y,FZ+.12),(1.34,.2,.62),v=.92,bevel=.06)
    spill(-2.1,.85,16);spill(1.9,1.05,22);spill(-.4,.45,8,drop=.6)
    vine([(2.75,.2,FZ+.25,.2),(2.7,1.6,FZ+.24,.32),(2.55,3.0,FZ+.24,.38),(2.45,4.4,FZ+.3,.45),(2.3,5.6,FZ+.3,.5)],n=52,size=.84,out=(.05,.2,1))
    petals((-1.6,FZ+.9),(1.0,.35),6);petals((2.2,FZ+.9),(.7,.3),5)
    for x in(-2.7,-.2,2.3):grass((x,0,FZ+.42),.45)
    finish('wall_terrace',blocks=[[0,0,6,1.0],[1.25,.9,1.5,1.2]],extra=dict(run=6),reach=.8)
if not ONLY or 'wall_terrace_plain' in ONLY:
    fresh();seed(202);w=Wall((-L/2,0,FZ),L,H);face(w);course(-L/2,L/2,4.35);foot(-3,3);cap(-L/2,L/2)
    spill(.9,.9,16);clump((-2.3,H+.1,FZ+.1),(.5,.2,.3),8,.7,trail=1)
    # a weep hole with a brass fish spout, a stain of moss under it
    p=w.at(1.6,2.5,.12);turn([(0,.13,.4),(.06,.17,.8),(.1,.1,.5)],pal='brass',n=8,at=(p.x,p.y-.05,p.z)) ;tube([w.at(1.6,2.5,.1),w.at(1.6,2.54,.3),w.at(1.6,2.48,.46)],.075,pal='brass',v=.66,n=6)
    for i in range(4):card(tuple(w.at(1.6+J(.15),2.2-i*.42,.2)),.5-.05*i,'leaf',.46+J(.08),face=(0,.3,1))
    petals((1.0,FZ+.8),(.8,.3),4)
    for x in(-2.2,2.6):grass((x,0,FZ+.42),.45)
    finish('wall_terrace_plain',blocks=[[0,0,6,1.0]],extra=dict(run=6),reach=.8)
if not ONLY or 'wall_terrace_corner' in ONLY:
    # south face from x -3 to 3, east face from z +.5 back to -2.5
    fresh();seed(303);w=Wall((-L/2,0,FZ),L,H);w.blocks_=None;face(w);course(-L/2,L/2,4.35);foot(-3,2.6)
    e=Wall((L/2,0,FZ),3.0,H,90);face(e);w.corner(L,h=H-.35,v=.82,size=.62,step=.72,deep=.18)
    for i in range(3):rock((L/2+.06,4.35,FZ-.5-i),(.26,.2,.98),v=.82+J(.07),bevel=.05,jit=.01);rock((L/2+.1,0,FZ-.55-i),(.42,.5+J(.07),.96),v=.6+J(.1),bevel=.08,jit=.03)
    cap(-L/2,L/2-.72)
    for i in range(3):rock((L/2-.22,H-.3,FZ-.5-.85*i-.42),(1.0,.32,.83),v=.88+J(.07),bevel=.07,jit=.012)
    rock((L/2-.2,H-.3,FZ-.2),(1.12,.4,1.12),v=.94,bevel=.08);S_=(L/2-.2,H+.1,FZ-.2)
    turn([(0,.4,.6),(.1,.42,.85),(.18,.2,.6),(.34,.17,.6),(.42,.3,.8),(.5,.34,.9)],mat='stone',pal='stone',n=10,at=S_);clump((S_[0],S_[1]+.72,S_[2]),(.46,.3,.44),18,.72,trail=3)
    spill(-1.4,.9,16);vine([(3.3,.2,-.9,.2),(3.3,1.8,-1.0,.3),(3.3,3.4,-1.0,.36),(3.3,5.2,-.95,.45)],n=34,size=.8,out=(1,.2,.3))
    bracket(w,3.4,3.3,out=.6,s=1.05);light((.4,2.4,FZ+.7),r=6);petals((-1.2,FZ+.8),(.9,.3),4)
    for x in(-2.4,1.6):grass((x,0,FZ+.42),.45)
    finish('wall_terrace_corner',blocks=[[0,0,6,1.0],[2.5,-1.2,1.0,2.6]],extra=dict(run=6),reach=.8)
