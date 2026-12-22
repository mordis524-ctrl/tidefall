import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from harbor import *

# Wrenched-open shipping crate and a little trail of coins.
for s in [-1,1]:
    for i in range(4):
        y=.155+.196*i
        box((0,y,s*.48),(1.27,.193,.11),'cedar',.015,v=.35+.03*i)
        box((s*.6,y,0),(.117,.19,.89),'cedar',.018,v=.37+.03*i)
    for h in [.1,.789]:
        box((0,h,s*.54),(1.48,.155,.137),'lagoon',.019)
        box((s*.67,h,0),(.14,.156,1.025),'lagoon',.017)
    for t in [-1,1]:
        box((s*.628,.45,t*.52),(.152,.89,.173),'salt')
        for h in [.12,.79]:
            box((s*.63,h,t*.53),(.253,.206,.196),'gold')
            stud(s*.63,h,t*.63,.043,'depth')
    box((s*.657,.463,0),(.09,.136,1.058),'salt',.02,(s*.505,0,0))
    box((0,.448,s*.55),(1.245,.153,.113),'salt',.023,(0,0,s*.43))
box((0,.535,0),(1.18,.32,.886),'depth')
for i in range(4):
    z=-.41+.25*i
    box((-.16,.99-z*.055,z-.232),(1.39,.104,.239),'cedar',.021,(.055,-.12,-.139),v=.49+.05*sin(i*4))
for x in [-.65,.334]:
    box((x,1.04-.14*(x+.16),-.232+.12*(x+.16)),(.128,.108,1.03),'lagoon',.02,(.055,-.12,-.139))
hoop(-.23,1.073,-.191,.224,.033,'gold')
star(-.23,1.106,-.191,.22,'gold')
for i in range(8):
    x=.44*sin(i*4.61)
    z=.302+.088*cos(2*i)
    turn([(0,.116,.37),(.043,.121,.72),(.058,.099,.98)],'gold',7,(x,.676+.026*(i%5),z))
for i in range(7):
    turn([(0,.104,.45),(.032,.106,.53),(.046,.092,.79)],'gold',7,(.31+.497*cos(i*1.5),.005+i*.006,.72+.158*sin(i*2)))
for i in range(5):
    ball(-.48-.058*i,.118+.018*sin(i),.64-.167*i,.121,.101,.136,'teal',7,3)
star(-.576,.16,.65,.227,'berry',n=5)
rod((0,.69,.628),(0,.882,.628),.102,'gold',6)
star(0,.784,.735,.153,'gold','z')
stud(0,.784,.775,.065,shine((.03,.86,.76),1.08,'SeaGlass'))
for i in range(3):
    x=.23+.11*i
    sweep([(x,.06,.66,.015),(x,.2+.03*i,.72,.075),(x-.08,.34,.68,.053),(x+.012,.51-.061*i,.68,.004)],'green',5,.42)
for i in range(3):
    ball(-.51+.099*i,1.136,-.415,.055,.047,.072,'teal',6,3)
# Set the lowest point of the resting prop on the sand.
base=min(p[1] for pts,*_ in groups['body'] for p in pts)
groups['body']=[([(x,y-base,z) for x,y,z in pts],*rest) for pts,*rest in groups['body']]
finish_shore('tide_crate')
