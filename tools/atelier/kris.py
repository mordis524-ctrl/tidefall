import os,sys
sys.path.insert(0,os.path.dirname(__file__))
from forge import *
# A coiled adder unwinds into a ribbon of amethyst.
venom=shine((.51,1,.058),1.17,'Venom')
grip(3.09,'violet','ink',.309,7,'green')
stations=[]
for i in range(25):
    u=i/24
    x=.657*sin(u*3.77*pi-.373)*(.53+.637*sin(u*2.51))
    w=(1.062-.437*u)*min(1,(1-u)*7)+.184
    stations.append((3.23+u*6.77,x-w,x+w,.353-.166*u,.129*cos(14*u+.8)))
blade(stations,'violet','steel','gold','rose')
for d in [-1,1]:
    curl([(d*.065,3.27,0,.412),(d*1.115,3.68,0,.395),(d*1.76,3.477,0,.363),
          (d*1.97,2.914,0,.31),(d*1.701,2.314,0,.237),(d*1.32,2.29,0,.127)],'gold',10,1.097)
    for s in [-1,1]:
        sweep([(d*.36,3.23,s*.382,.314),(d*1.058,3.599,s*.416,.317),
               (d*1.576,3.346,s*.342,.146)],'green',8,.81,True)
        sweep([(d*1.08,4.54,s*.289,.123),(d*.94,3.97,s*.407,.287),
               (d*.362,3.401,s*.408,.204)],'gold',8,.93,True)
    jewel(d*1.838,3.217,.281,.299,.321,.116,'violet',6)
jewel(0,3.694,.384,.826,1.001,.37,venom,4)
for s in [-1,1]:
    curl([(-.44,3.237,.598*s,.126),(.06,3.01,.638*s,.172),(.56,3.293,.59*s,.118)],'ink',8,steps=2)
finish('kris',1.787,2.94,4.49)
