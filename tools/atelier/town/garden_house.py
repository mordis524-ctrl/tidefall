import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from commons import *
from glaze import glazing
glazing(.315)
# White glazing bars sit proud of the pale blue glass faces.
for s in [-1,1]:
    for z in [-2.168,-.933,.304]:
        upright(s*2.414,z,2.933,'salt',.128)
        slab((s*1.243,3.591,z),(2.921,.129,.128),'snow',.693,(0,0,-s*.482))
    slab((s*1.255,3.56,-.963),(2.917,.044,2.654),'gem',.501,(0,0,-s*.482))
    slab((s*2.424,1.571,-.922),(.047,2.551,2.422),'gem')
    for h in [.318,1.418,2.81]:slab((s*2.409,h,-.945),(.153,.137,2.753),'snow')
    for j in [1,2]:
        slab((s*.841*j,4.286-.441*j,-.96),(.067,.099,2.713),'snow')
    slab((s*2.56,2.892,-.962),(.183,.185,2.801),'mint')
    rod((s*2.386,2.083,.338),(s*1.693,2.837,.338),.063,'snow')
    for q in [.55,.73]:
        rod((s*1.14,3.68,q-2.458),(s*1.483,3.493,q-2.173),.026,'snow',5)
    for j in range(4):
        x=s*(1.65+.18*j)
        z=.147+.086*cos(j*5)
        sweep([(x,3.07,.414,.055),(x+.053,2.854,.561,.105),(x+.043,2.533+.249*cos(j*3),.629,.007)],'green',5)
for y,k in [(.32,'salt'),(1.485,'snow'),(2.831,'mint')]:
    slab((0,y,-2.182),(4.867,.161,.152),k)
slab((0,1.536,-2.207),(4.803,2.542,.051),'gem')
for x in [-1.19,0,1.19]:slab((x,1.531,-2.169),(.097,2.674,.105),'snow')
slab((0,4.273,-.97),(.249,.228,2.799),'mint')
slab((0,2.911,.298),(4.962,.221,.185),'mint')
face([(-2.45,2.969,.319),(0,4.182,.319),(2.45,2.969,.319)],'gem',[.31,.851,.562])
# Splayed wooden flower racks face the worker.
def pot(x,y,z,k):
    turn([(0,.143,.31),(.259,.193,.52),(.294,.219,.787),(.341,.212,.476)],'brick',7,(x,y,z))
    for a in [0,2,4]:
        sweep([(x,y+.264,z,.029),(x+.119*sin(a),y+.444,z+.119*cos(a),.109),
               (x+.303*sin(a),y+.541,z+.303*cos(a),.006)],'green',5,.49)
    flower(x,y+.545,z,.322,k)
    flower(x+.147,y+.459,z+.12,.149,k)
for j in range(2):
    slab((0,.463+.742*j,-1.657),(4.328,.122,.733),'cedar')
    for s in [-1,1]:slab((1.802*s,.653,-1.657),(.111,1.303,.628),'salt')
    for i in range(6):pot(-1.769+i*.715,.524+.742*j,-1.523,'rose' if (i+j)%2 else 'gold')
for s in [-1,1]:
    for i in range(3):
        x=s*(2.324-.381*i)
        ball(x,2.983,.343,.347,.215,.3,'green',7,4)
        flower(x,3.21,.451,.273,'rose' if i%2 else 'gold')
    patch(s*2.442,.487,.389)
    joint('basket'+str(s),(s*1.985,2.897,.477))
    for u in [-1,1]:rod((s*1.985,2.93,.446),(s*1.985+.263*u,1.965,.509),.024,'linen',5)
    turn([(1.651,.154,.33),(1.878,.331,.56),(1.981,.341,.759)],'salt',10,(s*1.985,0,.509))
    for i in range(7):
        a=i*tau/7
        x,z=s*1.985+.243*cos(a),.509+.218*sin(a)
        ball(x,2.016,z,.224,.183,.217,'green',7,4,.448+.176*cos(i*5))
        flower(x,2.205,z,.216,'rose' if i%2 else 'gold')
    joint()
# Potting bench with two graduated rows of dye bottles.
for x in [-2.073,-.329]:
    for z in [1.336,1.936]:slab((x,.463,z),(.153,.927,.154),'cedar')
for i in range(4):slab((-1.213,.935,1.243+.27*i),(2.516,.128,.262),'salt',.452+.033*i)
slab((-1.667,1.07,1.38),(1.523,.166,.39),'mint')
for j in range(2):
    for i,k in enumerate(['rose','fire','gold','green','teal','violet']):
        x=-2.292+i*.252
        z=1.378+j*.422
        y=1.151-.159*j
        turn([(0,.091,.224),(.062,.111,.442),(.258-.055*j,.114,.651),(.316-.055*j,.052,.821),(.392-.055*j,.053,.568)],k,8,(x,y,z))
        rod((x,y+.379-.055*j,z),(x,y+.447-.055*j,z),.062,'ivory',6)
pot(-.582,1,1.993,'rose')
# Watering can and an empty bolster bed.
turn([(0,.301,.209),(.462,.279,.641),(.51,.219,.446)],'mint',12,(-.331,1.003,1.487))
hoop(-.361,1.526,1.487,.216,.046,'brass',12,axis='z')
rod((-.145,1.169,1.486),(.257,1.608,1.491),.122,'green',8,.051)
rod((.251,1.604,1.489),(.317,1.666,1.489),.139,'brass',8)
x,z=1.712,1.491
ball(x,.174,z,.753,.172,.602,'rose',16,6)
hoop(x,.282,z,.657,.154,'rose',18,.751,'y',7)
ball(x,.271,z,.529,.101,.371,'linen',12,5)
# Roof pinwheel.
rod((.701,3.176,.414),(.701,4.387,.465),.076,'salt')
for i in range(5):
    ball(1.712+.065*(i-2),.243,2.076,.035,.035,.034,'linen',6,3)
joint('vanes',(.701,4.217,.616))
for i in range(4):
    a=i*pi/2
    def p(u,v):return (.701+u*cos(a)+v*sin(a),4.217-u*sin(a)+v*cos(a),.626)
    rod(p(0,0),p(0,.864),.044,'brass',6)
    face([p(0,.209),p(.253,.391),p(.294,.764),p(0,.864)],'ivory' if i%2 else 'mint',[.348,.553,.917,.744])
stud(.701,4.217,.659,.157,'gold')
def breeze(c,t):
    p={'vanes':((0,0,tau*t),)}
    for s in [-1,1]:p['basket'+str(s)]=((.067*cos(tau*t+s),0,.112*sin(tau*t+s)),)
    return p
finish('garden_house',[.71,.835],[[0,-1.629,4.948,1.17],[-2.389,-.396,.318,1.952],
       [2.389,-.396,.318,1.952],[-1.213,1.648,2.516,1.087],[1.712,1.491,1.438,1.163],[-2.34,.688,.28,.126]],seconds=6,motion=breeze)
