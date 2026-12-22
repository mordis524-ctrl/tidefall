import os,sys
sys.path.insert(0,os.path.dirname(__file__))
from trim import *
# A firefly opening its wing cases. The cases are the two blades and the lamp between them is lit.
lamp=shine((.56,1,.0),1.1,'Lamp')
grip(3.5,'ink','green',.27,8,'violet')
turn([(3.4,.29,.35),(4.3,.27,.6),(5.6,.3,.45)],'violet',12)
band(4.35,.38,.26)
# wing cases as blades
def arc(ps,n=9):
    p=np.array(ps,float);out=[];m=len(p)-1
    for q in range(n):
        t=q/(n-1)*m;i=min(int(t),m-1);t-=i
        a,b,c,d=p[max(0,i-1)],p[i],p[i+1],p[min(m,i+2)]
        out.append(tuple(b+.5*t*((c-a)+t*((2*a-5*b+4*c-d)+t*(-a+3*b-3*c+d)))))
    return out
S=[(0,.5,.3,'gold'),(.07,.86,.72,'gold'),(.12,.86,.5,'teal'),(.32,1.08,.62,'teal'),(.52,.96,.46,'teal'),(.72,.74,.36,'gold'),(.785,.74,.78,'ink'),(.815,.64,.36,'steel'),(.91,.4,.56,'steel'),(1,.06,.8,'steel')]
back=arc([(1.05,9.2),(.78,8.55),(.72,7.7),(.86,6.85),(1.35,5.95)],10)
edge=arc([(2.35,9.98),(3.32,8.95),(3.62,7.55),(3.2,6.0),(2.1,4.75)],10)
for d in (1,-1):
    sheet([(x*d,y) for x,y in back],[(x*d,y) for x,y in edge],S,.36)
    for z in (1,-1):   # painted spots, like a ladybird
        for x,y,r in ((1.62,8.42,.3),(1.95,7.3,.36),(1.72,6.25,.24)):
            turn([(0,r,.4),(z*.1,r*.92,.72),(z*.13,r*.5,.8)],'fire',9,(x*d,y,z*.31),'z')
    # hinges
    sweep([(d*.1,8.35,0,.36),(d*.7,8.6,0,.34),(d*1.25,9.25,0,.2),(d*1.6,9.8,0,.04)],'gold',7,1.1,True)
    sweep([(d*.2,5.75,0,.3),(d*.85,6.0,0,.3),(d*1.5,5.55,0,.2),(d*1.95,4.72,0,.03)],'gold',7,1.1,True)
    # feelers
    curl([(d*.18,9.2,.1,.13),(d*.42,9.62,.12,.12),(d*.72,9.86,.12,.11),(d*.95,9.78,.12,.16)],'ink',6,1,steps=2,light=.6)
# lantern body: lit rings between dark belts
turn([(5.35,.3,.3),(5.6,.46,.5),(5.78,.5,.6)],'gold',12)
for y,r in ((6.05,.6),(6.72,.7),(7.4,.66)):
    ball(0,y,0,r,.44,r*1.02,lamp,12,6)
for y,r in ((5.72,.53),(6.38,.66),(7.06,.7),(7.74,.62)):
    turn([(-.1,r*.9,.3),(-.05,r,.6),(.05,r,.66),(.1,r*.9,.4)],'ink',12,(0,y,0))
ball(0,8.2,0,.66,.55,.64,'ink',12,7,.6)
band(7.86,.66,.2)
ball(0,8.95,0,.46,.42,.5,'rose',12,7,.55)
for d in (1,-1):
    for z in (1,-1):ball(d*.3,9.02,z*.36,.19,.21,.15,'ink',8,5,.5);ball(d*.34,9.1,z*.5,.07,.07,.05,'cream',6,4,.95)
fit()
finish('battleaxe',1.4,5.0)
