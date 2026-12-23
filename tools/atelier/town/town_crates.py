import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from village import *

# Half-buried corner shoes, diagonal braces and a woven cloth on the top crate.
for x,y in [(-.684,.66),(.684,.66),(0,1.984)]:
    slab((x,y,0),(1.228,1.194,1.215),'cedar',.367)
    for s in [-1,1]:
        slab((x,y+.586*s,0),(1.298,.124,1.281),'lagoon',.465)
        for j in [-1,1]:
            slab((x+.573*s,y,.563*j),(.136,1.24,.157),'salt')
            slab((x+.592*s,y+.567*j,0),(.142,.135,1.314),'brass')
            for t in [-1,1]:
                slab((x+.578*s,y+.574*j,.578*t),(.185,.173,.186),'brass')
                if t==1:stud(x+.578*s,y+.574*j,.667,.039,'depth')
        for i in [-1,0,1]:
            slab((x,y+.33*i,.594*s),(1.042,.316,.076),'cedar',.428+.046*sin(i*4))
        slab((x,y,.654*s),(1.318,.135,.092),'salt',.541,(0,0,s*.703))
        slab((x+.625*s,y,0),(.088,.137,1.319),'salt',.433,(s*.739,0,0))
        for t in [-1,1]:
            slab((x+.225*t,y+.628,.029),(.431,.054,.969),'cedar',.533)
    star(x,y,.715,.212,'brass','z')
    stud(x,y,.765,.062,'lagoon')
for i in range(12):
    def drape(u,v):
        z,h=[(-.634,2.661),(-.286,2.67),(.142,2.673),(.67,2.666),(.73,2.586),(.763,2.31),(.796,2.173),(.823,2.119)][v]
        return ((u-6)*.078+.064,h+.026*cos(1.89*u)-.138*max(0,(v-4)/3)*cos(u*.54),z+.037*sin(u*2))
    for j in range(7):
        face([drape(i+u,j+v) for u,v in [(0,0),(1,0),(1,1),(0,1)]],
             'ivory' if i in (1,10) or j==6 else 'wine',[.437,.628,.708,.469],smooth=True)
patch(1.03,.641,.197)
sprig(-.731,.697,.167)
groups['body']=[([(x*1.004,max(0,y)*.9856,z) for x,y,z in ps],*rest) for ps,*rest in groups['body']]
finish('town_crates',[0,1.384],[[0,0,2.72,1.36]])
