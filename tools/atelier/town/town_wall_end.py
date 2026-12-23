import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from village import *

# Corner plinth just wider than the orchard coping.
for i in range(4):
    d=1.093+.131*(i==0)
    stone(0,.256+i*.506,0,d,.507,d,.238+.124*i,.019*sin(5*i))
box((0,2.046,0),(1.237,.182,1.237),'depth',.043)
stone(0,2.237,0,1.114,.246,1.114,.619)
for s in [-1,1]:
    for t in [-1,1]:stud(.494*s,2.115,.494*t,.076)
rim(0,2.415,0,.399,.136,'brass')
lantern(0,2.921,0,1.311)
star(0,1.727,.569,.22,'brass','z')
sprig(-.349,.62,.224)
bloom(.507,.25,.507,.253)
finish('town_wall_end',[0,1.273],[[0,0,1.236,1.236]])
