import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from harbor import *

# Brine-scoured roots twisted together above the path.
for s in [-1,1]:
    path=[(2.12,.12,.0,.45),(2.02,.81,-.14,.31),(2.199,1.76,.054,.301),(1.778,2.57,.163,.32),(1.08,3.15,.1,.26),(.38,3.32,-.061,.225),(-.55,3.17,-.173,.14),(-1.44,3.29,-.201,.021)]
    def pt(x,y,z,r,d=0):
        return (s*x,y+.16*s*sin(1.5*y)+d,s*z+.082*s,r)
    curl([pt(*p) for p in path],'salt',10,steps=3)
    curl([pt(x-.08*cos(i),y,z+.19,r*.43) for i,(x,y,z,r) in enumerate(path)],'cedar',7,steps=2)
    for k in [-1,1]:
        sweep([(s*2.12,.78,0,.243),(s*2.35,.242,k*.32,.258),(s*(2.7+.17*k),.113,k*.579,.149),(s*3.1,.063,k*.561,.03)],'salt',8)
    curl([(s*2.13,1.54,.05,.243),(s*2.54,2.27,.076,.194),(s*2.56,2.97+.2*s,.18,.115),(s*2.865,3.36+.32*s,.274,.017)],'salt',8,steps=2)
    sweep([(s*2.54,2.41,.079,.119),(s*2.931,2.51,.014,.097),(s*3.467,2.9,-.097,.022)],'cedar',7)
    sweep([(s*1.67,2.61,.104,.22),(s*1.33,3.5,.161,.111),(s*1.417,3.93,.2,.017)],'salt',7)
    for i in range(4):
        ball(s*(2.07+.282*cos(i*2)),.144,.29+.195*sin(i*2),.26,.162,.28,'rock',7,4)
    for i in range(5):
        x=s*(1.94+.1*i)
        sweep([(x,.079,.625,.045),(x,.35+.24*sin(i),.63,.138),(x+.13*cos(i),.805+.21*sin(i*4),.56,.003)],'green',6,.39)
    for h in [.79,.895,1]:
        hoop(s*2.053,h,-.068*s,.345,.057,'linen',11)
for j in range(3):
    x=(j-1)*.54
    y=2.476+.353*abs(j-1)
    rod((x,3.29,0),(x,y,0),.024,'linen',5)
    turn([(-.203,.01,.36),(-.032,.146,.54),(.064,.12,.86),(.199,.024,.94)],'lagoon',7,(x,y,0),sm=False)
    stud(x,y+.165,0,.077)
    star(x,y,.131,.093,shine((.04,.84,.59),1.04,'SeaGlass'),'z')
sweep([(-1.76+3.52*i/20,3.43-.383*(2*i/20-1)**2,.36*sin(i*1.5),.062) for i in range(21)],'lagoon',6)
for x,y,z in [(-1.73,2.933,-.163),(1.09,3.141,.16),(2.56,2.52,.123)]:
    for j in range(7):
        a=tau*j/7
        sweep([(x,y,z,.04),(x+.27*sin(a),y+.211+.124*sin(3*a),z+.24*cos(a),.16),
               (x+.55*sin(a),y+.27+.2*sin(3*a),z+.41*cos(a),.012)],'lagoon' if j%2 else 'green',5,.6)
    ball(x,y+.306,z,.21,.16,.215,'berry',8,4)
    star(x,y+.467,z,.167,'gold',n=5)
for i in [-1,1]:
    star(i*2.141,.443,.32,.24,'berry','z',5,.74)
# Set the lowest point of the resting prop on the sand.
base=min(p[1] for pts,*_ in groups['body'] for p in pts)
groups['body']=[([(x,y-base,z) for x,y,z in pts],*rest) for pts,*rest in groups['body']]
finish_shore('driftwood_arch')
