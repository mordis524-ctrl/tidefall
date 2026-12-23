import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from village import *

# The rear half-roof leaves the front of the pool open to the game camera.
for j in range(3):
    for i in range(12):
        a=(i+j*.5)*tau/12
        rows=[]
        for b in [a-.246,a,a+.246]:
            h=.35*j
            rows.append([((r*sin(b),h+t,r*cos(b)),v+j*.142,(b-a)*1.72+.5) for r,t,v in
                          [(1.024,0,.217),(1.358,0,.139),(1.42,.067,.233),(1.423,.29,.348),
                           (1.36,.351,.494),(1.059,.354,.426),(1.024,.308,.255)]])
        loft(rows,'stone',False)
turn([(.77,1.12,.219),(.909,1.061,.681),(.933,.221,.844)],shine((.028,.711,.629),1.079,'Pool'),24)
hoop(0,.941,.235,.407,.022,'teal',16,.634)
star(-.418,.957,.521,.146,'snow')
for s in [-1,1]:
    x=1.24*s
    box((x,1.824,-.33),(.223,2.032,.227),'cedar')
    for h in [1.164,2.32]:rim(x,h,-.33,.174,.074,'brass',8)
    rod((x,2.122,-.341),(.606*s,2.938,-.34),.072,'salt',6)
    for i in range(3):
        for k in range(5):
            slab((s*(.289+i*.513),3.346-i*.301,-1.176+k*.412),(.646,.131,.401),'lagoon',.412+.076*cos(i*4+k),(.0,0,-s*.512))
    rod((1.496*s,2.637,.722),(0,3.497,.722),.078,'brass',7)
    stud(x,2.27,.014,.113,'brass')
slab((0,3.498,-.335),(.153,.184,2.235),'brass')
rod((-1.42,2.306,-.225),(1.439,2.306,-.225),.098,'salt',8)
sweep([(.296+i*.027,2.306+.133*cos(i*.9),-.225+.133*sin(i*.9),.044) for i in range(17)],'linen',5)
rod((.516,2.296,-.096),(.516,1.759,-.096),.033,'linen',6)
turn([(0,.192,.276),(.343,.267,.69),(.35,.213,.772),(.072,.161,.158)],'cedar',9,(.516,1.318,-.089))
hoop(.516,1.644,-.089,.266,.031,'brass',10)
hoop(.516,1.638,-.089,.237,.024,'brass',10,.769,'z')
sprig(-.849,1.073,.232)
finish('town_well',[0,1.964],[[0,0,2.747,2.747]])
