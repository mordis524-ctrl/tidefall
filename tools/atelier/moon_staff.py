import os,sys
sys.path.insert(0,os.path.dirname(__file__))
from forge import *
# A gold crescent balancing the pole star between its horns.
star=shine((1,.539,.069),1.39,'Polaris')
grip(4.84,'ink','steel',.227,10,'ink')
turn([(4.63,.236,.23),(5.14,.285,.7),(5.72,.213,.41),(6.1,.452,.69),
      (6.48,.515,.34)],'violet',16)
band(5.16,.336,.256)
band(6.04,.49,.325)
# Build an asymmetric crescent from a broad hollow-channel sweep.
P=[(.92,6.94,0,.129),(-.07,6.57,0,.364),(-1.01,6.92,0,.499),
   (-1.445,7.88,0,.534),(-1.28,8.859,0,.434),(-.53,9.617,0,.321),(.572,9.887,0,.112)]
curl(P,'gold',14,.764,steps=5)
for s in [-1,1]:
    curl([(x,y,s*r*.62,r*.615) for x,y,z,r in P[1:-1]],'ink',9,.51,steps=5)
    for x,y,r in [(-1.36,7.48,.129),(-1.18,8.934,.132)]:
        ball(x,y,s*.41,r,r,r,'cream',9,5,.81)
jewel(-1.442,8.18,.343,.374,.464,.192,'steel',6)
jewel(.028,6.53,.21,.491,.536,.243,'rose',6)
for i in range(4):
    x,y=sin(i*pi/2),cos(i*pi/2)
    sweep([(.44,8.245,0,.43),(.44+x*.329,8.245+y*.38,0,.299),
           (.44+x*.915,8.245+y*1.102,0,.137)],star,8,.85,True)
ball(.44,8.245,0,.411,.411,.4,star)
# Pin the top to the exact export height after spline interpolation.
top=max(v[1] for g in groups.values() for f in g for v in f[0])
for g in groups.values():
    for i,(vs,*props) in enumerate(g):
        g[i]=([(x,min(y,9)+(max(0,y-9)/(top-9)),z) for x,y,z in vs],*props)
finish('moon_staff',3.8,7.1,9.4)
