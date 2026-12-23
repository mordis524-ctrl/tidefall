import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from village import *

# Full-depth joints on the X boundaries. Courses share the orchard's 4 m pitch.
slab((0,.85,0),(4,1.7,.722),'stone',.169)
for j,breaks in enumerate([[-2,-1.09,.187,1.293,2],[-2,-1.58,-.645,.686,1.52,2],[-2,-.956,.102,1.056,2]]):
    for i,(l,r) in enumerate(zip(breaks,breaks[1:])):
        stone((l+r)/2,.287+.566*j,0,r-l-.008,.568,.874+.044*cos(i+3*j),
              .216+.173*j+.048*sin(i*7+j),0 if l==-2 or r==2 else .031*sin(i))
for i in range(4):
    x=i-1.5
    box((x,1.792,0),(1,.198,1.03),'depth',.043,v=.553)
    star(x,1.899,0,.134,'brass')
    if i%2==0:
        stone(x,2.121-(.229 if i==2 else 0),0,.946,.478,.84,.684)
        slab((x,1.938,.403),(.756,.065,.053),'brass',.64)
for i in range(8):
    x=.263+.142*i
    h=2.125 if x<.94 else 1.891
    star(x,1.899,0,.134,'brass')
    if i%2==0:bloom(x,h,.179,.261+.061*cos(i*4))
    ball(x,h-.107,.409,.208,.168,.196,'green',7,4)
    if i in [0,3,6]:
        sweep([(x,h,.342,.046),(x+.12,h-.311,.537,.04),(x,h-.697,.512,.018)],'green',5)
        for j in range(3):
            ball(x+.081*sin(j*4),h-.226*j-.122,.521,.149,.174,.085,'green',6,3)
        star(x,h-.416,.636,.155,'rose','z',5)
sprig(-1.428,.471,.306)
patch(-.983,.457,.18)
groups['body']=[([(x,max(y,0),z) for x,y,z in ps],*rest) for ps,*rest in groups['body']]
finish('town_wall',[0,1.192],[[0,0,4,1]])
