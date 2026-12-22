import os,sys
sys.path.insert(0,os.path.dirname(__file__))
from forge import *
# A fork of tourmaline sprouts from the open jaws of a brass vice.
core=shine((.014,.94,.79),1.32,'Prism')
grip(4.63,'ink','violet',.235,9,'violet')
turn([(4.55,.24,.22),(4.95,.25,.65),(5.73,.307,.33),(6.22,.56,.7),
      (6.5,.69,.24),(6.92,.72,.64)],'ink',16,sm=False)
band(5.78,.374,.245,'teal')
band(6.21,.601,.26)
band(6.52,.716,.264,'teal')
def shard(x,y,dx,h,w,pal,dz=0):
    rows=[]
    for u,r,v in [(0,.45,.13),(.19,.953,.4),(.6,1,.69),(.72,1,.58),(1,.123/w,.863)]:
        row=[]
        for i in range(8):
            a=tau*i/8
            q=.065*sin(3*a) if u==.72 else 0
            row.append(((x+dx*u+sin(a)*w*r,y+h*(u+q),cos(a)*w*r+dz*u),
                        v-.175*sin(a)+.09*cos(3*a)+(.11 if i==7 else 0),u))
        rows.append(row)
    loft(rows,pal,False)
shard(0,6.52,0,3.48,.749,'teal')
for d in [-1,1]:
    shard(d*.54,6.57,d*1.081,2.25+.22*d,.465,'violet')
    shard(-d*.27,6.67,-d*.53,1.91,.345,'teal',d*1.18)
    curl([(0,6.12,d*.384,.158),(-d*.21,6.56,d*.734,.154),(-d*.66,7.07,d*.847,.182),(-d*.88,7.47,d*.85,.132)],'gold',10,steps=4)
    ball(-d*.597,7.006,d*.931,.21,.21,.21,'violet',12,7)
    sweep([(d*.16,6.25,0,.32),(d*.9,6.53,0,.38),(d*1.35,6.95,0,.26),
           (d*1.65,7.51,0,.137)],'gold',8,1.16,True)
    for s in [-1,1]:
        sweep([(d*.09,6.74,s*.69,.205),(d*.63,7.21,s*.54,.19),
               (d*.948,7.78,s*.374,.128)],'gold',8,.73,True)
    jewel(d*1.17,6.88,.262,.225,.31,.154,'teal',6)
jewel(0,7.24,.577,.585,.941,.23,core,4)
for s in [-1,1]:
    sweep([(0,7.88,.758*s,.124),(0,8.68,.745*s,.154),(0,9.54,.423*s,.109)],core,6,1,True)
finish('crystal_staff',3.8,6.62,9.6)
