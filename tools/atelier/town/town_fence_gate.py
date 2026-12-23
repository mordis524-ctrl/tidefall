import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from rails import *

posts()
# Two leaves swing inward with their tips over two metres apart.
for s in [-1,1]:
    for h in [.45,1.057]:
        box((s*1.262,h,-.808),(.118,.129,1.31),'cedar',.024,(0,s*.174,0))
        rod((s*1.371,h,-.116),(s*1.371,h,-.326),.108,'brass',7)
    for i in range(5):
        x,z=s*(1.312-.045*i),-.341-.245*i
        h=1.246+.148*cos(i*pi*.5)
        box((x,h*.5+.129,z),(.129,h-.142,.204),'salt',.026,(0,s*.174,0),.449+.065*sin(i*5))
        slab((x,h+.082,z),(.144,.094,.218),'brass',.563,(0,s*.174,0))
        stud(x-s*.071,1.05,z,.034,'brass')
    rod((s*1.371,.417,-.312),(s*1.173,1.049,-1.331),.07,'cedar',6)
    # Enamel top strip, latch and small gold hinges.
    sweep([(s*(1.312-.045*i),1.354+.148*cos(i*pi*.5),-.341-.245*i,.055) for i in range(5)],'lagoon',6)
    for y in [.461,1.062]:
        rim(s*1.382,y,-.185,.105,.142,'brass',7)
        rod((s*1.38,y,-.247),(s*1.344,y,-.609),.049,'brass',6)
    star(s*1.396,.86,.171,.13,'lagoon','z')
    stud(s*1.128,1.278,-1.328,.077,'brass')
finish('town_fence_gate',[0,.515],[[s*1.296,-.623,.47,1.683] for s in [-1,1]])
