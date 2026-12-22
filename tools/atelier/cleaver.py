import os,sys
sys.path.insert(0,os.path.dirname(__file__))
from trim import *
# A toadstool growing sideways out of its branch. The cap is ground to an edge and the gills shine.
ramps['cap']='3b0b2c 7f0f34 cf1f33 f4483a ff8a5c ffd9a0'
gill=shine((.02,1,.5),1.13,'Gills')
ramps['bark']='1c0f33 3d1b45 6b2f4d 9a4f52 cc8a66 ffd9a0'
grip(3.9,'ink','rose',.29,7,'green')
curl([(0,3.8,0,.3),(.05,5,0,.3),(.2,6.2,0,.36),(.12,7.4,0,.44),(-.05,8.6,0,.4),(.12,9.4,0,.3),(.5,9.98,0,.09)],'bark',10,1,steps=2)
band(4.5,.4,.26)
# stub of a snapped twig, with a leaf
sweep([(.1,5.5,0,.24),(.62,5.86,0,.2),(.86,6.12,0,.16)],'bark',7)
for z in (1,-1):
    sweep([(.72,6.0,z*.1,.08),(1.25,5.86,z*.22,.3),(1.75,5.4,z*.18,.03)],'green',6,.4,True)
# stem holding the cap
turn([(0,.46,.3),(-.45,.5,.6),(-.95,.72,.5)],'cream',12,(.02,7.75,0),'x',ratio=1)
# the lit gills behind the cap
Y=[9.72,9.4,8.75,7.75,6.75,6.1,5.78]
G=[.12,.34,.52,.58,.52,.34,.12]
sweep([(-.98,y,0,r) for y,r in zip(Y[::-1],G[::-1])],gill,10,1.25)
for i in range(9):   # dark fins between them
    y=6.1+i*.413;h=.62*sqrt(max(.05,1-((y-7.75)/2.15)**2))
    slab([(-1.3,y-.055),(-.56-.1*abs(i-4)*.4,y-.05),(-.56-.1*abs(i-4)*.4,y+.05),(-1.3,y+.055)],h*1.18,'cap',None,.03,light=.4)
# cap: a domed half moon, thick at the back, sharp at the front
n=13;back=[];edge=[]
for i in range(n):
    t=i/(n-1);a=-pi/2+pi*t
    back.append((-1.08-.04*cos(a),7.75+2.2*sin(a)*.985));edge.append((-1.12-2.15*cos(a)**.8 if 0<i<n-1 else -1.3,7.75+2.25*sin(a)))
S=[(0,.62,.2,'cap'),(.04,.95,.42,'cap'),(.3,1.0,.6,'cap'),(.52,.82,.5,'cap'),(.68,.56,.42,'gold'),(.735,.55,.82,'ink'),(.77,.48,.4,'steel'),(.89,.28,.62,'steel'),(1,.05,.8,'steel')]
sheet(back,edge,S,.66)
for z in (1,-1):
    for x,y,r,h in ((-1.72,8.55,.37,.56),(-1.95,7.42,.44,.55),(-1.52,6.42,.3,.56),(-1.38,9.22,.2,.5),(-2.02,8.02,.13,.56)):
        turn([(z*-.1,r,.45),(z*.05,r*.96,.8),(z*.11,r*.6,.92)],'cream',10,(x,y,z*h),'z',phase=x)
# a little one on the other side
sweep([(.1,8.05,0,.2),(.6,8.2,0,.2),(.9,8.5,0,.22)],'cream',8)
turn([(-.1,.3,.3),(-.02,.56,.5),(.22,.5,.6),(.46,.27,.7),(.52,.05,.8)],'cap',11,(.98,8.6,0))
for a in (0,2.1,4.2):ball(.98+.36*sin(a),8.86,.36*cos(a),.13,.1,.13,'cream',7,4,.85)
fit()
finish('cleaver',1.4,5.5)
