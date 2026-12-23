import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from workshop import *

light=shine((.025,.719,.51),1.12,'Heartlight')
# Round gallery, with an entire quadrant left open to the work yard.
z0=-.73
turn([(0,2.159,.136),(.135,2.204,.387),(.192,2.12,.512)],'slate',20,(0,0,z0),ratio=.674)
for i in range(24):
    a=i*tau/24
    if min(i,24-i)<5:continue
    x,z=2.01*sin(a),z0+1.326*cos(a)
    tangent=math.atan2(1.326*sin(a),2.01*cos(a))
    slab((x,1.553,z),(.577,2.846,.207),'ivory',.48+.035*cos(i*3),(0,tangent,0))
    for h in [.425,2.759]:
        slab((x,h,z),(.613,.314,.349),'slate',.468,(0,tangent,0))
for s in [-1,1]:
    upright(s*1.854,.026,3.07,'salt',.171)
    for i in range(3):
        slab((s*1.84,.755+.163*i,.106),(.415,.072,.404),'brass')
# Three rows of overlapping faceted slate scales.
for i in range(3):
    y=2.938+.341*i
    r=2.496-.56*i
    turn([(y-.024,r-.103,.27),(y+.047,r,.621),(y+.486,r-.791,.508)],'slate',18,(0,0,z0),ratio=.676,sm=False)
    for j in range(18):
        a=(j+i*.5)*tau/18
        def point(w,h,t):
            return (w*sin(a+t),y+h,z0+.676*w*cos(a+t))
        pts=[point(r-.703,.47,-.163),point(r-.703,.47,.163),
             point(r+.042,.034,.163),point(r+.068,-.052,0),point(r+.042,.034,-.163)]
        for k in range(5):
            face([pts[k-1],pts[k],point(r-.271,.299,0)],'slate',
                 [.31+.069*(k>2),.644,.57+.091*cos(j*5)])
    hoop(0,y-.014,z0,r+.023,.068,'brass',24,.676)
# The growing central stone has a bright core and darker, faceted edges.
rim(0,3.878,z0,.836,.29)
gems(0,3.796,z0,.696,1.998,'teal',.261)
for i in range(6):
    a=tau*i/6
    gems(.612*sin(a),3.792,z0+.543*cos(a),.253,.948+.253*cos(i*4),'lagoon',.281*sin(a))
joint('heart',(0,3.936,z0))
gems(.04,3.936,z0,.701,1.713,light,.202)
for i in range(5):
    a=tau*i/5
    star(.722*sin(a),4.524,z0+.683*cos(a),.139,light,'z')
gems(.153,4.117,z0+.59,.189,1.363,light,.143)
joint()
# Stone wheel and treadle. The inset brass spokes show its rotation.
x,z=-1.71,1.231
for s in [-1,1]:
    slab((x+.411*s,.468,z),(.19,.936,.698),'salt',.458,(0,0,.29*s))
    slab((x,.779,z+.286*s),(1.08,.221,.163),'cedar')
rod((x,.974,z-.473),(x,.974,z+.524),.092,'wrought',10)
joint('wheel',(x,.974,z))
turn([(-.239,.484,.211),(-.18,.596,.409),(.186,.596,.757),(.241,.528,.62)],'rock',24,(x,.974,z),'z')
hoop(x,.974,z+.237,.42,.047,'slate',20,axis='z')
for i in range(6):
    a=i*tau/6
    rod((x,.974,z+.27),(x+.393*sin(a),.974+.393*cos(a),z+.27),.036,'brass',6)
    stud(x+.565*sin(a),.974+.565*cos(a),z+.185,.044,'ivory')
for j in range(12):
    a=j*tau/12
    slab((x+.588*sin(a),.974+.588*cos(a),z),(.052,.044,.356),'brass' if j%3==0 else 'slate',.466,(0,0,-a))
turn([(.227,.134,.316),(.316,.161,.663),(.437,.092,.943)],'brass',10,(x,.974,z),'z')
joint()
# A rimmed four-compartment sorting bench, facing the camera.
for s in [-1,1]:
    for t in [-1,1]:
        slab((1.36+.91*s,.425,1.383+.295*t),(.177,.85,.161),'cedar')
        rim(1.36+.91*s,.198,1.383+.295*t,.127,.097)
slab((1.36,.881,1.383),(2.342,.211,1.027),'salt')
slab((1.36,1.008,1.383),(2.213,.081,.896),'depth')
for i in range(5):
    slab((.283+i*.538,1.065,1.383),(.059,.134,.87),'brass')
for s in [-1,1]:
    slab((1.36,1.082,1.383+.413*s),(2.25,.146,.07),'brass')
for i,k in enumerate(['teal','rose','gold','violet']):
    for j in range(3):
        gems(.554+i*.538+.096*sin(j*4),1.035,1.151+j*.235,.142,.31+.18*sin(j*3+1)**2,k,.053*cos(j*4))
for s in [-1,1]:
    fern(2.244*s,.047,.454,.551)
    for j in range(3):
        gems(s*(2.211+j*.145),.015,.311-j*.23,.194,.646+.33*sin(j*4),'teal',s*.137)
# A low bench at the back holds stone blanks under a hanging brass balance.
slab((0,.585,-1.284),(2.85,.874,.62),'cedar')
slab((0,1.071,-1.25),(3.058,.172,.745),'ivory')
for i in range(5):
    gems(-1.156+i*.192,1.131,-1.142,.196,.325+.274*cos(i*4)**2,'slate')
rod((.604,1.142,-1.134),(.604,2.351,-1.134),.044,'brass')
rod((.063,2.164,-1.134),(1.146,2.164,-1.134),.033,'brass')
for x in [.125,1.085]:
    for s in [-1,1]:rod((x,2.17,-1.134),(x+s*.236,1.614,-1.134),.021,'brass',5)
    turn([(0,.065,.336),(.089,.271,.674),(.14,.271,.894)],'brass',10,(x,1.524,-1.134))
    gems(x,1.663,-1.134,.114,.195,'rose' if x<.4 else 'teal')
for a in [-1.22,-.6,0,.6,1.22]:
    x,z=2.189*sin(a),z0+1.493*cos(a)
    star(x,3.214,z,.159,'brass',tilt=a)
def polish(c,t):
    # Stay under 0.97: above that the core breaks through whole crystal faces at once and pops.
    p=.93+.03*cos(tau*t)
    return {'wheel':((0,0,-2*tau*t),),'heart':(None,None,(p,1+.044*cos(tau*t),p))}
build('stonecutter_hut',[-.392,1.43],[[0,-.926,4.038,2.319],[-1.708,1.251,1.193,.862],[1.36,1.383,2.332,1.029],[-2.3,.095,.68,.901],[2.3,.095,.68,.901]],4,polish)
