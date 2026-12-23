import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from commons import *
from glaze import glazing
glazing(.236)
sea=shine((.123,.885,.774),1.194,'Wisp')
lilac=shine((.577,.245,.962),1.184,'Amethyst')
# Sixteen scalloped gores, with the front lifted to form a deep opening.
def canopy(a,v):
    y,r=[(.051,2.677),(1.389,2.438),(2.957,2.317),(3.253,2.513),(3.565,1.59),(4.21,.727),(5.352,.036)][v]
    r*=1+.032*sin(a*16)
    return (r*sin(a),y+.046*cos(8*a),-.786+.581*r*cos(a))
for i in range(64):
    a=i*tau/64
    for v in range(6):
        if v<2 and min(i,63-i)<12:continue
        face([canopy(a+k*tau/64,v+j) for k,j in [(0,0),(1,0),(1,1),(0,1)]],
             ('plum' if i//4%2 else 'navy') if v==2 else 'navy',
             [.272+.052*v,.371+.037*v,.537+.05*v,.44+.04*v],smooth=True)
    if i%8==0:
        sweep([(*canopy(a,v),.039) for v in range(2,7)],'steel',6)
    if i%4==2:
        x,y,z=canopy(a,3)
        star(x,y-.119,z+.039,.124,'snow','z')
for v in [2,3]:
    sweep([(*canopy(i*tau/64,v),.058) for i in range(65)],'steel',6)
for s in [-1,1]:
    upright(2.124*s,.068,3.149,'navy')
    for j in range(4):
        sweep([(s*(1.166+j*.281),3.114,.493,.197),(s*(1.796+.181*j),2.42,.504,.187),
               (s*2.274,1.15,.401,.116),(s*(1.962+.231*j),.049,.512,.192)],'plum' if j<2 else 'navy',8)
    rim(s*2.24,1.157,.401,.277,.129,'steel')
    patch(s*2.334,.865,.377)
# Silver crescent and a trail of stars above the door.
sweep([(.519*cos(a),5.724+.51*sin(a),-.786,.017+.126*sin(pi*i/16)) for i,a in enumerate(np.linspace(.799,5.488,17))],'steel',8)
star(.132,5.751,-.786,.217,sea,'z')
for i in range(11):
    a=(i-5)*.368
    star(1.69*sin(a),3.598,-.786+1.01*cos(a),.092+.057*(i%2),'snow',tilt=a)
# Round moon rug.
turn([(0,1.92,.26),(.061,1.93,.53),(.082,1.815,.452)],'violet',30,(0,0,.566))
for r in [1.829,1.598]:hoop(0,.088,.566,r,.034,'steel',32)
for i in range(20):
    a=i*tau/20
    star(1.72*sin(a),.101,.566+1.72*cos(a),.104,'snow',tilt=a)
# Low altar to the right of the Medium.
x,z=.741,1.394
for y,r,h,k in [(.157,.722,.173,'navy'),(.334,.574,.294,'rock'),(.51,.687,.154,'steel'),(.662,.766,.178,'navy')]:
    rim(x,y,z,r,h,k,12)
hoop(x,.765,z,.692,.047,'steel',18)
for i in range(8):
    a=tau*i/8
    gems(x+.642*sin(a),.711,z+.642*cos(a),.097,.196,'violet')
joint('soul',(x,.751,z))
for s in [-1,1]:
    curl([(x,.801,z,.126),(x+.281*s,1.089,z,.129),(x+.313*s,1.314,z,.092),
          (x+.063*s,1.585,z,.064),(x+.186*s,1.855,z,.005)],lilac,8)
curl([(x,.787,z+.146,.081),(x,1.105,z+.148,.231),(x-.092,1.417,z+.154,.137),
      (x+.136,1.912,z+.126,.084),(x+.037,2.136,z+.116,.005)],sea,10)
joint()
# Three freestanding points of light travel inside straight glass chambers.
for i,(x,z,h) in enumerate([(-1.782,1.223,1.888),(-1.188,.794,2.32),(1.864,1.017,2.184)]):
    joint()
    rod((x,3.148,.126),(x,3.102,z),.048,'steel',7)
    rod((x,3.122,z),(x,h+.391,z),.027,'steel',6)
    turn([(-.441,.146,.55),(-.357,.26,.634),(.302,.26,.702),(.415,.145,.725)],'gem',12,(x,h,z))
    for d in [-.401,.407]:rim(x,h+d,z,.205,.09,'steel')
    hoop(x,h-.316,z,.264,.026,'steel',12)
    sweep([(x-.164,h+d,z+.211,.018) for d in [-.244,.062,.201]],'snow',5)
    joint('jar'+str(i),(x,h,z))
    ball(x,h,z,.128,.144,.129,lilac if i==1 else sea,10,6)
def drift(c,t):
    u=t*tau
    p={'soul':((.072*cos(u),.166*sin(u),.156*sin(u)),None,(1,1+.099*cos(2*u),1))}
    for i in range(3):p['jar'+str(i)]=(None,(0,.147*sin(u+2*i),0))
    return p
finish('spirit_tent',[-.526,1.189],[[0,-1.29,4.882,1.935],[-2.266,.286,.702,.841],[2.266,.286,.702,.841],[.741,1.394,1.47,1.42]],.082,4,drift)
