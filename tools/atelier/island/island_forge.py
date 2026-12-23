import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from workshop import *

heat=shine((1,.233,.021),1.56,'Ember')
# The work court is open to the player. The roof shelters the tools at back.
for i in range(9):
    slab(((i-4)*.596,.049,-.228),(.587,.098,3.865),'rock',.242+.054*cos(2*i))
for x in [-2.392,2.392]:
    for z in [-1.92,-.564]:
        upright(x,z,2.94,'cedar')
    rod((x,.592,-2),(x,2.534,-.54),.085,'brick')
for i in range(5):
    slab((0,.411+.476*i,-2.027),(5.083,.463,.231),'cedar',.294+.032*i)
for i in range(4):
    t=i/3
    z=-2.074+1.701*t
    y=3.429-.446*t
    for j in range(8):

        slab(((j-3.5)*.689,y+.019*sin(j*7),z),(.687,.195,.721),'brick',.45+.064*sin(i+3*j),(.286,0,0))
slab((0,2.832,-.126),(5.644,.235,.24),'wrought')
slab((0,2.946,-.032),(5.714,.094,.149),'brass')
for s in [-1,1]:
    sweep([(s*2.71,3.526,-2.38,.106),(s*2.71,3.018,-.34,.121),(s*2.823,3.124,.008,.077)],'wrought',7)

# Stacked firebrick hood narrowing into a bent, iron-collared flue.
x=-.81
for i in range(3):
    for j in range(4):
        slab((x+(j-1.5)*.601,.211+.232*i,-.769),(.596,.226,1.964),'rock',.32+.05*sin(i*7+j))
slab((x,.871,-.75),(2.61,.189,2.054),'wrought')
slab((x,1.704,-1.598),(2.316,1.53,.414),'brick',.27)
for s in [-1,1]:
    for i in range(5):
        slab((x+s*.973,1.084+.253*i,-.901),(.454,.249,1.496),'brick',.36+.081*sin(i*2+s))
    slab((x+s*.974,1.11,-.133),(.53,.331,.193),'wrought')
for i in range(9):
    a=(i-4)*.334
    box((x+1.017*sin(a),1.553+.839*cos(a),-.138),(.329,.392,.434),'brick',.026,(0,0,-a),.46+.076*sin(i*3))
slab((x,2.463,-.967),(2.424,.511,1.478),'brick',.371)
slab((x,2.724,-.969),(2.597,.172,1.529),'wrought')
rows=[]
for y,c,r,l in [(2.77,-.834,1.136,.37),(3.288,-1.01,.845,.62),(3.649,-.984,.579,.52),
                 (4.091,-.752,.542,.47),(4.426,-.678,.508,.63),(4.88,-.793,.491,.67)]:
    rows.append([((c+u*r,y,-1.211+v*r*.85),l+.073*u,.5+.4*v) for u,v in [(-1,1),(1,1),(1,-1),(-1,-1)]])
loft(rows,'brick',False)
for y,c,r in [(3.62,-.998,1.37),(4.366,-.696,1.168),(4.864,-.792,1.348)]:
    slab((c,y,-1.211),(r,.171,r*.88),'wrought')
    slab((c,y+.077,-1.211),(r+.02,.049,r*.88+.03),'brass')
slab((-.792,4.979,-1.211),(1.02,.073,.851),'depth',.02)
slab((-.792,5.017,-1.211),(.833,.04,.638),heat)
for j in range(4):
    slab((-.809+.176*(j-1.5),5.059,-1.211),(.059,.057,.8),'wrought')
star(x,2.482,.112,.232,'gold','z')
# Coals expand out of the bed with the downstroke.
for i in range(12):
    ball(x+.262*(i%5-2),1.012,-.114-.329*(i//5),.203,.163,.246,'wrought',7,4)
joint('coals',(x,1.01,-.347))
for j in range(9):
    a=tau*j/9
    ball(x+.514*cos(a),1.121,-.441+.387*sin(a),.171,.116,.161,heat,7,4)
for i in [-1,0,1]:
    gems(x+i*.345,1.082,-.656,.258,.969-.324*abs(i),'fire',.112)
    gems(x+i*.321,1.106,-.444,.145,.678-.168*abs(i),heat,.091)
joint()
# Concertina bellows, brass nozzle and lever.
rod((.11,1.138,-.404),(.91,1.093,-.282),.101,'brass',7,.183)
joint('bellows',(.633,.769,-.4))
for i in range(4):
    turn([(0,.253,.195),(.078,.42,.578),(.134,.269,.31)],'wine',9,(.859,.811+.132*i,-.344),ratio=1.33)
slab((.867,1.393,-.371),(.831,.133,1.129),'salt')
slab((.879,1.462,.174),(.174,.114,1.031),'wrought')
joint()
slab((.866,.453,-.328),(.93,.691,1.092),'cedar')
# Broad horned anvil on a bound stump, with a hammer.
x,z=-1.39,1.317
turn([(0,.598,.21),(.26,.524,.371),(.654,.478,.73)],'cedar',11,(x,0,z))
for y in [.229,.557]:rim(x,y,z,.549,.079,'wrought')
for y,w,d,h in [(.724,.998,.642,.136),(.894,.604,.423,.253),(1.118,1.132,.598,.245)]:
    box((x,y,z),(w,h,d),'wrought',.038,v=.39)
rod((x-.49,1.14,z),(x-1.122,1.206,z),.149,'wrought',9,.019)
slab((x,1.251,z),(1.123,.061,.593),'slate')
star(x,1.11,z+.31,.139,'brass','z')
rod((x-.43,1.324,z+.214),(x+.345,1.359,z-.091),.058,'salt')
box((x+.246,1.401,z-.049),(.232,.244,.476),'wrought',.035,(0,.344,0))
# Water tub with hammered bands.
x,z=2.007,1.147
turn([(0,.429,.21),(.471,.554,.491),(.946,.474,.714),(.957,.391,.47)],'cedar',12,(x,0,z),sm=False)
for y,r in [(.213,.534),(.742,.541),(.938,.488)]:rim(x,y,z,r,.091,'wrought')
turn([(0,.4,.36),(.03,.404,.568),(.033,.016,.918)],'teal',16,(x,.969,z))
hoop(x,1.016,z,.267,.014,'teal',12,.75)
rod((x-.209,1.032,z+.07),(x+.232,1.032,z+.09),.027,'cream')
# Back-wall hammer rack.
for y in [.833,1.988]:slab((1.786,y,-.676),(1.462,.194,.217),'salt')
for i in range(3):
    x=1.301+.459*i
    rod((x,.345,-.509),(x,2.212,-.509),.048,'salt')
    box((x,2.163,-.474),(.399,.245+.072*i,.297),'wrought')
    rim(x,1.983,-.509,.082,.148)
fern(-2.452,.08,.503,.417)
fern(2.513,.092,1.497,.339)
# A hammer insignia faces up toward the camera.
x,z=1.528,-1.254
turn([(0,.646,.2),(.189,.676,.54),(.255,.582,.32)],'wrought',12,(x,3.166,z))
hoop(x,3.421,z,.612,.054,'brass',16)
slab((x-.014,3.485,z+.074),(.137,.101,.787),'brass',.59,(0,-.539,0))
box((x+.178,3.551,z-.228),(.726,.167,.289),'ivory',.045,(0,-.539,0))
for t in [-1,1]:
    for i in range(3):
        stud(-.809+t*(.84+.084*i),1.247+.39*i,.003,.061,'brass')
    for i in range(6):
        stud(t*2.412,.568,-.522+.127*i,.044,'wrought')
for i in range(5):
    a=2.4*i
    ball(2.44+.24*cos(a),.114,1.549+.213*sin(a),.124,.091,.146,'rock',7,4)
fern(2.502,.126,-.179,.396)
def work(c,t):
    pulse=cos(tau*t)
    return {'coals':(None,None,(1+.062*pulse,1+.255*pulse,1+.077*pulse)),
            'bellows':(None,None,(1,1-.217*pulse,1))}
build('island_forge',[.42,1.374],[[0,-1.11,5.178,2.466],[-1.499,1.28,1.659,1.04],[2.012,1.145,1.045,1.034],[.866,.338,.868,.612]],2,work)
