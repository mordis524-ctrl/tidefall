import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from village import *

def posts():
    for s in [-1,1]:
        x=1.396*s
        box((x,.769,0),(.271,1.411,.273),'salt',.034,(s*.066,0,0),.472)
        stone(s*1.351,.131,0,.398,.262,.392,.32)
        z=s*.049
        cap(x,1.441,z,.154)
        for y in [.316,1.366]:
            slab((x,y,(y-.77)*s*.066),(.308,.071,.309),'brass',.526)
        for j in [-1,1]:
            sweep([(x+.051*j+.018*sin(6*i),.399+i*.217,.139+s*.066*(i*.217-.371),.009 if i in [1,2,3] else .001) for i in range(5)],'cedar',4)
        for y in [.535,1.123]:stud(x,y,.141+(y-.77)*s*.066,.045,'gold')
    sprig(-1.179,.172,.186)
    patch(1.21,.173,.173)
    groups['body']=[([(x,max(0,y),z) for x,y,z in ps],*rest) for ps,*rest in groups['body']]
