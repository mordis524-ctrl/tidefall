import os,sys
sys.path.insert(0,os.path.dirname(__file__))
from trim import *
# Two cranes stand back to back and hold the string in their beaks. Their crowns are lit.
ramps['sky']='0b1240 143079 1f5fc4 2f97ea 6fd0f5 d8f2e4'
crown=shine((1,.2,.03),1.45,'Crown')
wrap(4.02,5.98,.27,'rose','ink',7)
for s in (1,-1):
    Y=lambda y:5+s*(y-5)
    def path(ps):return [(p[0],Y(p[1]),*p[2:]) for p in ps]
    band(Y(6.0),.38,.24)
    # body and the long neck
    curl(path([(.03,5.95,0,.26),(.2,6.45,0,.56),(.3,6.95,0,.6),(.42,7.45,0,.4),(.36,8.05,0,.27),(.02,8.62,0,.235),
               (-.44,9.05,0,.25),(-.86,9.33,0,.35),(-1.2,9.38,0,.34)]),'sky',11,.86,steps=2)
    ball(-1.02,Y(9.4),0,.46,.38,.37,'sky',11,7,.6)
    # black throat, gold beak that closes on the string
    curl(path([(.40,7.72,0,.30),(.21,8.36,0,.262),(-.16,8.8,0,.262),(-.52,9.1,0,.27)]),'ink',10,.9,steps=2,light=.45)
    sweep(path([(-1.28,9.4,0,.24),(-1.72,9.24,0,.2),(-2.12,8.98,0,.14),(-2.42,8.72,0,.05)]),'gold',8,.95,True)
    ball(-2.06,Y(9.0),0,.17,.15,.2,'gold',8,5,.7)
    for z in (-1,1):
        ball(-1.12,Y(9.45),z*.31,.13,.13,.09,'cream',9,5,.9)
        ball(-1.15,Y(9.45),z*.375,.07,.08,.05,'ink',7,4,.2)
        # wing feathers, folded down over the body
        for i in range(3):
            sweep(path([(.05+.05*i,7.2-i*.2,z*.42,.18),(.66+.1*i,7.12-.3*i,z*(.52-.06*i),.33),(1.25+.05*i,6.93-.38*i,z*(.42-.08*i),.29),(1.95-.12*i,6.98-.5*i,z*.2,.05)]),
                  ['sky','violet','ink'][i],8,.5,True,light=[.68,.56,.46][i])
        if z>0:jewel(.18,Y(7.05),.5,.25,.27,.13,'fire',6)
    # the lit crown: three plumes swept back
    for i,(x,y,r) in enumerate([(-.5,9.98,.2),(-.08,9.86,.18),(.24,9.55,.15)]):
        curl(path([(-1.0+.12*i,9.6-.03*i,0,.26),(-.86+.28*i,9.84-.06*i,0,r+.08),(x+.22,y+.12-.12*i,0,.05)]),crown,8,.9,steps=2)
cord([(-2.06,.98,0),(-2.06,5,0),(-2.06,9.02,0)],.09)
turn([(-.3,.1,.4),(-.2,.15,.6),(.2,.15,.6),(.3,.1,.4)],'rose',8,(-2.06,5,0))
fit()
finish('longbow',5,6.15)
