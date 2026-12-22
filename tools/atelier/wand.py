import os,sys
sys.path.insert(0,os.path.dirname(__file__))
from forge import *
# A festival pinwheel. Five folded paper sails wind around a brass hub.
spark=shine((.068,1,.72),1.42,'Pin')
grip(3.86,'teal','ink',.308,7,'rose')
turn([(3.68,.31,.37),(4.43,.39,.57),(4.9,.261,.69),(5.8,.29,.51),
      (6.62,.405,.72),(7.66,.373,.26)],'rose',14)
band(4.34,.46,.32)
band(6.28,.45,.42)
for i in range(5):
    a=i*tau/5
    def spin(path):
        return [(x*cos(a)+y*sin(a),7.65+y*cos(a)-x*sin(a),z,r) for x,y,z,r in path]
    sweep(spin([(-.13,.15,0,.29),(-.34,.97,.02,.644),(-.34,1.61,.12,.702),
                (.107,2.04,.21,.372),(.87,2.205,.21,.139)]),'rose' if i%2==0 else 'teal',10,.45,True)
    for s in [-1,1]:
        curl(spin([(-.143,.27,s*.268,.193),(-.58,.97,s*.309,.221),
                   (-.61,1.51,s*.26,.206),(-.177,1.99,s*.206,.168),
                   (.77,2.191,.21,.12)]),'gold',8,.69,steps=2)
    x,y,z,r=spin([(-.16,1.536,.389,.171)])[0]
    ball(x,y,z,r,r,r,'cream',8,5,.8)
jewel(0,7.65,.215,.842,.842,.442,spark,10)
top=max(v[1] for g in groups.values() for f in g for v in f[0])
for g in groups.values():
    for i,(vs,*props) in enumerate(g):
        g[i]=([(x,y*10/top,z) for x,y,z in vs],*props)
finish('wand',2.16*10/top,6.88*10/top,8.44*10/top)
