import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from island import *
from pier import piling,rope
# Same 3 m pitch as the other sections. Boarding is along +X.
for s in [-1,1]:
    box((s*1.084,.325,0),(.245,.24,2.985),'cedar',.035,v=.31)
for i in range(10):
    z=(i-4.5)*.3
    box((0,.477,z),(2.994,.158,.294),'cedar' if i%3==0 else 'salt',.022,v=.41+.06*cos(i*7))
    for s in [-1,1]:
        x=s*1.067
        rod((x,.548,z),(x,.567,z),.035,'depth',6)
        q=.071*sin(5*i+s)
        sweep([(x*1.35,.556,z+q,.001),(x*.88,.557,z+.076,.013),(x*.63,.556,z+.05,.011),(x*.17,.557,z+q,.001)],'cedar',4,light=.36)

for s in [-1,1]:
    piling(-1.305,1.047*s)
    box((-1.385,.56,.476*s),(.132,.016,.935),'lagoon',.007,v=.4)
    star(-1.385,.572,.475*s,.091,'gold')
    # Low braced outriggers stop below the step.
    rod((1.124,-.039,.847*s),(1.93,.244,.847*s),.093,'cedar',7)
    rod((1.143,-.65,1.122*s),(1.143,.362,1.122*s),.141,'cedar',9)
    box((1.747,.293,.988*s),(.617,.128,.16),'lagoon')
    for x in [1.58,1.904]:stud(x,.351,.974*s,.039)
    for x in [1.24,1.393]:
        box((x,.559,.991*s),(.115,.013,.386),'lagoon',.005)
rope((-1.305,.896,-1.047),(-1.305,.896,1.047))
for i in range(6):
    box((1.781,.293,(i-2.5)*.304),(.567,.134,.299),'salt' if i%2 else 'cedar',.019)
box((2.027,.289,0),(.075,.148,1.828),'lagoon',.014)
for s in [-1,1]:
    for x in [.89,1.141]:
        box((x,.568,.147*s),(.089,.025,.38),'gold',.01,(0,-s*.616,0))
coil(-.901,.605,.812,.268)
star(-.981,.573,-.714,.196,'berry',n=5)
deliver('dock_board',[.48,.06],[[-1.305,0,.39,2.52]],water=True,
        deckY=1.206,stepY=1.01,step=[1.78,0,.57,2.12])
