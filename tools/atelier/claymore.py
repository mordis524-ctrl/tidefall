import os,sys
sys.path.insert(0,os.path.dirname(__file__))
from trim import *
# A cathedral window you can swing: coloured panes in gold lead, with a lit rose window at its foot.
rose=shine((1,.5,.03),1.28,'Rose')
ramps.update(ruby='4a0726 8c0b34 d51643 ff3f5e ff8a83 ffd9b8',azure='0b1a5c 1236a0 1766e0 2ea4f5 7fdcf6 e6f6d8',amber='5a1a1c a2370f ea6f0d ffa51f ffd05c fff0b0',emerald='06303c 07604f 0f9d5a 3fd169 a4ef7a f6fbb4',plum='260c56 4c1691 7d2fd0 b160f0 dea0f6 ffe0dd')
grip(2.75,'ink','rose',.215,8,'gold')
half=lambda y:1.2-.22*min(1,max(0,(y-3)/5.6)) if y<8.5 else .98*(10-y)/1.5
# steel frame with a cutting edge, a gold inner rim and a dark bed for the glass
ys=[3.2,3.9,5,6,7,8,8.5,9.1,9.6,10]
for d in (1,-1):
    sheet([(0,y) for y in ys],[(d*max(.02,half(y)),y) for y in ys],[(0,.8,.3,'ink'),(.72,.8,.34,'gold'),(.755,1.12,.82,'gold'),(.81,1.05,.42,'steel'),(.9,.6,.58,'steel'),(1,.05,.8,'steel')],.21)
# panes: a leaded lattice, sunrise colours climbing the blade
w=lambda y:.69*half(y)
def pane(ps,k,l):slab(ps,.245,k,k,.055,light=l,spread=.3)
m=.035
rowsY=[4.7,5.6,6.5,7.4,8.3]
cols=[('azure','plum'),('plum','ruby'),('ruby','plum'),('amber','ruby'),('ruby','amber'),('amber','emerald')]
for i,y in enumerate(rowsY):
    y2=y+.9;c=y+.45;W0,W1,Wc=w(y),w(min(y2,9.05)),w(c);k1,k2=cols[i]
    q=.33
    pane([(0,y+m*1.6),(q,c),(0,y2-m*1.6),(-q,c)],['emerald','azure','amber','emerald','azure','ruby'][i],.62)
    for d in (1,-1):
        pane([(d*.06,y+m),(d*(W0-m),y+m),(d*(Wc-m),c-m),(d*(q+m*1.4),c-m)],k1,.5)
        pane([(d*(q+m*1.4),c+m),(d*(Wc-m),c+m),(d*(W1-m),y2-m),(d*.06,y2-m)],k2,.56)
pane([(-.36,9.24),(.36,9.24),(0,9.74)],'azure',.62)
# rose window
turn([(-.34,.9,.3),(-.31,1.02,.7),(-.1,1.1,.4),(.1,1.1,.4),(.31,1.02,.7),(.34,.9,.3)],'gold',18,(0,3.86,0),'z')
turn([(-.33,.86,.5),(.33,.86,.5)],'ink',18,(0,3.86,0),'z')
for z in (1,-1):
    for i in range(8):
        a=i*tau/8+pi/8;c,s=cos(a),sin(a)
        ball(.56*s,3.86+.56*c,z*.33,.21,.21,.1,rose if i%2==0 else 'ruby',7,4,.62)
    turn([(0,.27,.4),(z*.1,.24,.7),(z*.15,.12,.9)],rose,8,(0,3.86,z*.33),'z')
# quillons with trefoil ends
for d in (1,-1):
    sweep([(0,2.92,0,.36),(d*.7,3.02,0,.32),(d*1.45,3.42,0,.27),(d*2.02,3.98,0,.23)],'gold',8,.95,True)
    for x,y in ((1.98,4.42),(2.5,4.02),(2.42,3.62)):
        turn([(-.2,.2,.4),(-.12,.3,.66),(.12,.3,.66),(.2,.2,.4)],'gold',8,(d*x,y,0),'z')
        for z in (1,-1):ball(d*x,y,z*.18,.16,.16,.1,'azure',6,3,.6)
    jewel(d*1.1,3.22,.26,.2,.24,.11,'ruby',6)
ball(0,2.95,0,.5,.36,.45,'gold',10,6)
fit()
finish('claymore',1.6,4.95)
