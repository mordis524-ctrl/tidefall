import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from commons import *

light=shine((1,.507,.084),1.61,'Marquee')
# Striped pavilion, scalloped valance and a velvet back curtain.
for j in range(16):
    a=tau*j/16
    k='plum' if j%2 else 'ivory'
    for h,r,u,v in [(2.98,2.641,3.26,2.66),(3.26,2.66,3.54,1.74),(3.54,1.74,3.978,.765),(3.978,.765,4.67,.042)]:
        for i in range(4):
            pts=[]
            for t,y,w in [(i,h,r),(i+1,h,r),(i+1,u,v),(i,u,v)]:
                angle=a+t*tau/64
                pts.append((w*sin(angle),y-.156*sin(t*pi/4) if h==y==2.98 else y,-.927+.562*w*cos(angle)))
            face(pts,k,[.391,.461,.767,.669],smooth=True)
    star(2.657*sin(a+.196),3.055,-.927+1.51*cos(a+.196),.091,'gold','z')
    if 4<=j<12:
        for i in range(3):
            b=a+i*tau/48
            face([(r*sin(b+t),y,-.927+.576*r*cos(b+t)) for t,y,r in [(0,.08,2.44),(.131,.08,2.44),(.131,3,2.537),(0,3,2.537)]],
                 'plum',[.16,.28,.539,.342])
for r,y in [(2.673,3.23),(1.787,3.531)]:hoop(0,y,-.927,r,.052,'brass',36,.562)
for s in [-1,1]:upright(s*2.46,-.369,3.2,'ivory')
stud(0,4.699,-.927,.143,'gold')
star(0,4.997,-.927,.342,'gold','z')
# Wheel stands on two splayed feet with an inclined axle.
x,y,z=-1.288,1.732,1.113
for s in [-1,1]:
    rod((x+.772*s,.094,z-.223),(x,1.869,z-.147),.14,'cedar')
    slab((x+.772*s,.085,z),(.48,.17,1.213),'plum')
joint('axle',(x,y,z))
turn([(-.221,1.32,.195),(-.172,1.474,.43),(.046,1.482,.682),(.093,1.319,.844)],'brass',40,(x,y,z),'z')
joint('wheel',(x,y,z),'axle')
for i,k in enumerate(['plum','lagoon','berry','navy','violet']):
    a=tau*i/5
    def pt(u,v,d=.15):
        return (x+u*cos(a)+v*sin(a),y-u*sin(a)+v*cos(a),z+d)
    for l in range(10):
        b=(l-5)*tau/50
        face([pt(0,0,.108),pt(1.29*sin(b),1.29*cos(b),.108),pt(1.29*sin(b+.12567),1.29*cos(b+.12567),.108)],k,[.207,.581,.531])
    rod(pt(0,0),pt(-.761,1.048),.027,'brass',6)
    def line(p,q,r=.044,key='ivory'):rod(pt(*p),pt(*q),r,key,7)
    if i==0:
        for s in [-1,1]:
            face([pt(0,1.204),pt(s*.103,.997),pt(s*.103,.679),pt(0,.679,.232)],'ivory',[.955,.795,.682,.799])
        line((-.23,.641),(.23,.641),.05,'gold')
        line((0,.65),(0,.436))
    if i==1:
        sweep([(*pt(.357*cos(b),.87+.231*sin(b)),.047) for b in np.linspace(0,pi,11)],'gold',7)
        for s in [-1,1]:
            line((s*.351,.87),(0,.562),.021)
            line((0,1.203),(s*.103,1.042),.041)
        line((0,.484),(0,1.196),.03)
    if i==2:
        line((0,.431),(0,1.038),.049,'gold')
        stud(*pt(0,1.013),.155,'teal')
        for s in [-1,1]:line((0,.764),(.202*s,1.054),.036)
    if i==3:
        pts=[pt(0,.482),pt(.337,.905),pt(.166,1.096),pt(-.166,1.096),pt(-.337,.905)]
        for j in range(5):face([pts[j-1],pts[j],pt(0,.911,.294)],'teal',[.424,.827,.994])
    if i==4:star(*pt(0,.834),.361,'gold','z',5)
turn([(.136,.344,.411),(.258,.308,.794),(.283,.181,.401)],'brass',14,(x,y,z),'z')
star(x,y,z+.303,.214,'berry','z')
for i in range(12):
    a=tau*i/12
    p=x+1.394*sin(a),y+1.394*cos(a),z+.168
    joint('bulb'+str(i),p,'axle')
    stud(*p,.106,light)
joint('axle')
sweep([(x,y+1.587,z+.154,.171),(x,y+1.192,z+.162,.006)],'berry',7)
joint()
# Counter, service bell and sealed ribbon parcels.
box((1.329,.49,1.816),(2.204,.961,.858),'plum',.065)
for h in [.146,.841]:slab((1.33,h,2.239),(2.161,.083,.087),'brass')
slab((1.325,1.016,1.78),(2.34,.151,1.059),'ivory')
for i in range(3):
    star(.62+.704*i,.51,2.257,.223,'brass','z',5)
for i,k in enumerate(['lagoon','rose','plum']):
    a,b=1.316+i*.411,1.827-.231*(i%2)
    h=.356+.191*(i%2)
    box((a,1.087+h*.5,b),(.392,h,.402),k)
    for f,g in [(.405,.065),(.069,.417)]:slab((a,1.087+h*.5,b),(f,h+.012,g),'gold')
    for s in [-1,1]:hoop(a+.063*s,1.106+h,b,.072,.021,'linen',8,.638,'z')
turn([(0,.241,.25),(.056,.237,.65),(.079,.184,.38),(.221,.153,.762),(.271,.042,.913)],'brass',14,(.653,1.094,1.814))
stud(.653,1.408,1.814,.068)
# A rug and coin-free prize display behind the attendant.
turn([(0,2.47,.233),(.052,2.492,.369),(.081,2.39,.471)],'plum',28,(0,0,-.193),ratio=.817)
hoop(0,.087,-.193,2.309,.034,'gold',32,.817)
for i in range(7):
    a=-1.25+i*.402
    star(2.11*sin(a),.086,1.707*cos(a)-.193,.122,'linen')
for s in [-1,1]:
    rod((2.461*s,.554,-.366),(2.461*s,2.584,-.366),.156,'plum',10)
    for h in [.58,1.98,2.534]:rim(2.461*s,h,-.366,.177,.091)
patch(2.389,.211,.416)
def spin(c,t):
    p={'axle':((-.342,0,0),),'wheel':((0,0,-tau*t),)}
    for i in range(12):
        f=.782+.307*cos(6*tau*t+i*1.571)
        p['bulb'+str(i)]=(None,None,(f,f,f))
    return p
finish('gambler_booth',[1.211,.59],[[0,-1.62,5.13,1.519],[-1.291,1.101,2.931,1.401],[1.321,1.78,2.351,1.072],[2.46,-.37,.524,.524]],standY=.081,seconds=12,motion=spin)
