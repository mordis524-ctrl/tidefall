import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from rails import *

posts()
for s in [-1,1]:
    y=.83+s*.31
    box((0,y,0),(2.782,.184,.172),'cedar',.036,(0,0,.021*s),.561)
    grain(0,y,.091,2.544)
    sweep([(u,y+.093+.021*u*s,.02*cos(6*u),.011) for u in np.linspace(-1.281,1.281,8)],'salt',5)
    for x in [-.933,.87]:stud(x,y+.021*s*x,.079,.036,'wrought')
finish('town_fence',[0,.91],[[0,0,3.1,.33]])
