import os,sys
sys.path.insert(0,os.path.dirname(__file__))
from trim import *
# Two cranes stand back to back and hold the string in their beaks. Their crowns are lit and so, softly, is the string.
ramps['sky']='0b1240 143079 1f5fc4 2f97ea 6fd0f5 d8f2e4'
crown=shine((1,.33,.04),1.92,'Crown')
thread=shine((1,.68,.22),1.17,'String')
wrap(4.02,5.98,.27,'rose','ink',7)
for s in (1,-1):
    Y=lambda y:5+s*(y-5)
    def path(ps):return [(p[0],Y(p[1]),*p[2:]) for p in ps]
    band(Y(6.0),.38,.24)
    # body and the long neck
    curl(path([(.03,5.95,0,.26),(.2,6.42,0,.58),(.3,6.9,0,.64),(.42,7.35,0,.42),(.36,7.9,0,.28),(.02,8.42,0,.25),
               (-.44,8.82,0,.27),(-.86,9.08,0,.37),(-1.2,9.12,0,.36)]),'sky',11,.86,steps=2)
    ball(-1.02,Y(9.14),0,.49,.41,.39,'sky',11,7,.6)
    curl(path([(.40,7.55,0,.32),(.21,8.17,0,.28),(-.16,8.57,0,.28),(-.52,8.86,0,.29)]),'ink',10,.9,steps=2,light=.45)
    sweep(path([(-1.28,9.14,0,.26),(-1.72,9.0,0,.22),(-2.12,8.76,0,.15),(-2.42,8.5,0,.06)]),'gold',8,.95)
    ball(-2.06,Y(8.78),0,.17,.15,.2,'gold',8,5,.7)
    for z in (-1,1):
        ball(-1.12,Y(9.18),z*.33,.15,.15,.09,'cream',9,5,.9)
        ball(-1.16,Y(9.18),z*.4,.085,.095,.05,'ink',7,4,.2)
    # each wing: three fat feathers in one clean fan
    for x,y,r,k,l in ((2.2,7.5,.43,'sky',.66),(2.3,6.86,.41,'violet',.6),(1.85,6.32,.36,'ink',.6)):
        sweep(path([(.12,6.86,0,.34),(.12+(x-.12)*.42,6.86+(y-6.86)*.5,0,r),(.12+(x-.12)*.76,6.86+(y-6.86)*.84,0,r*.82),(x,y,0,.07)]),k,9,1.0,light=l)
    ball(.34,Y(6.92),0,.52,.5,.62,'sky',10,6,.62)
    if s:jewel(.34,Y(6.95),.6,.27,.29,.14,'fire',6)
    # the lit crown: three fat plumes standing up from the head
    for x,y,r in ((-1.02,10.22,.3),(-.38,10.12,.32),(.2,9.66,.28)):
        bx=-.98+(x+.98)*.18
        sweep(path([(bx,9.32,0,.24),(bx+(x-bx)*.45,9.32+(y-9.32)*.52,0,r),(x,y,0,.05)]),crown,8,.9)
sweep([(-2.06,y,0,.1) for y in (1.2,5,8.8)],thread,7)
turn([(-.34,.12,.4),(-.22,.19,.6),(.22,.19,.6),(.34,.12,.4)],'rose',8,(-2.06,5,0))
fit()
finish('longbow',5,6.15)
