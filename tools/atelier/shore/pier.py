import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from harbor import *

def piling(x,z,top=1.06):
    turn([(-.65,.135,.09),(.02,.184,.21),(.39,.174,.38),(top-.1,.157,.52),(top,.166,.67),(top+.03,.125,.85)],'cedar',9,(x,0,z))
    for i in range(3):
        h=top-.26+.065*i
        turn([(h-.035,.174,.3),(h,.198,.63),(h+.034,.17,.78)],'lagoon' if i==1 else 'linen',9,(x,0,z))
    turn([(top+.03,.09,.25),(top+.038,.061,.63),(top+.04,.02,.28)],'salt',8,(x,0,z))

def rope(a,b):
    sweep([(*(Vector(a).lerp(Vector(b),i/10)-Vector((0,.19*sin(pi*i/10),0))),.042) for i in range(11)],'linen',6)

def deck(kind):
    # Ports are exactly +/- 1.5 m from the origin. Keep the open edges clear.
    for s in [-1,1]:
        box((s*1.084,.325,0),(.245,.24,2.985),'cedar',.035,v=.31)
    for i in range(10):
        z=(i-4.5)*.3
        box((0,.477,z),(2.994,.158,.294),'cedar' if i%3==0 else 'salt',.022,v=.41+.06*cos(i*7))
        for s in [-1,1]:
            x=s*1.067
            rod((x,.548,z),(x,.567,z),.035,'depth',6)
            q=.071*sin(5*i+s)
            sweep([(x*1.35,.556,z+q,.001),(x*.88,.557,z+.076,.013),(x*.63,.556,z+.05,.011),(x*.17,.557,z+q,.001)],'cedar',4,light=.36)
    for s in [-1,1]:
        if kind=='corner' and s==1:continue
        for t in [-1,1]:
            box((1.385*s,.56,.476*t),(.132,.016,.935),'lagoon',.007,v=.4)
            star(1.385*s,.572,.475*t,.091,'gold')
    for s in [-1,1]:
        if kind=='corner' and s==1:continue
        for t in [-1,1]:piling(1.305*s,1.047*t)
        if kind!='end' or s<0:rope((1.305*s,.896,-1.047),(1.305*s,.896,1.047))
    if kind=='corner':
        piling(1.05,1.29)
        rope((-1.305,.896,1.047),(1.05,.896,1.29))
        coil(-.795,.6,.85,.35)
    if kind=='end':
        for s in [-1,1]:
            sweep([(s*.43,.51,1.17,.064),(s*.43,.79,1.26,.063),(s*.43,.855,1.49,.06),(s*.43,.77,1.65,.063),(s*.43,-.61,1.69,.072)],'lagoon',8)
            rod((s*.43,.528,1.19),(s*.43,.62,1.19),.104,'gold')
        for i in range(5):
            box((0,.49-.253*i,1.673),(.965,.109,.158),'salt',.021)
        # Ring buoy lashed to the seaward piling.
        rod((1.29,.936,1.046),(1.128,.96,1.615),.037,'linen')
        hoop(1.128,.69,1.611,.303,.093,'berry',16,axis='z',sides=7)
        for i in range(4):
            a=i*pi/2+.42
            sweep([(1.128+.303*cos(t),.69+.303*sin(t),1.611,.101) for t in (a-.21,a,a+.21)],'linen',7)
    for x,z,r in [(-.86,-.63,.221),(-.65,-.4,.123)]:
        star(x,.561,z,r,'berry',n=5,tilt=.38)
    finish_shore('dock_'+kind)
