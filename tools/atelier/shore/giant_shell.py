import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from harbor import *

# Two fluted fans with continuous scalloped edges, joined at the hinge.
for upper in [False,True]:
    def rib(i,t,inside):
        a=(i/36-.5)*2.73
        flute=.5-.5*cos(i*pi*.5)
        l=(1.29+.57*cos(a)+.102*flute)*t
        x=.85*l*sin(a)
        z=l*cos(a)
        cup=(.35+.12*flute)*sin(pi*t)**.7+.12*t
        h=(cup-inside*.099)*(.53+.47*cos(a))
        if upper:
            return (x,.336+.9*z+.436*h,-.64+.436*z-.9*h)
        return (x,.439-h,-.64+z)
    for inside in [0,1]:
        for i in range(36):
            for j in range(6):
                pts=[];vs=[]
                for u,v in [(i,j),(i+1,j),(i+1,j+1),(i,j+1)]:
                    t=.045+.955*v/6
                    pts.append(rib(u,t,inside))
                    vs.append(.25+.475*t-.103*cos(u*pi*.5)+.11*inside)
                face(pts,'rose' if inside else 'violet',vs,smooth=True)
    rim=[(*rib(i,1,.5),.065) for i in range(37)]
    sweep(rim,'linen',6)
    for i in [0,36]:
        sweep([(*rib(i,t,.5),.057) for t in np.linspace(.03,1,7)],'linen',6)
    if upper:
        for i in range(2,36,4):
            x,y,z=rib(i,.76,1)
            stud(x,y,z+.026,.044,'gold')
ball(0,.35,-.61,.42,.216,.236,'violet',10,6)
ball(0,.586,.485,.411,.418,.411,'teal',18,11,.612)
star(-.117,.786,.842,.123,shine((.184,1,.823),1.22,'Pearl'),'z')
for i in range(5):
    a=.55+i*.5
    stud(.51*cos(a),.272,.454+.49*sin(a),.079+.022*sin(i*4),'cream')
# Set the lowest point of the resting prop on the sand.
base=min(p[1] for pts,*_ in groups['body'] for p in pts)
groups['body']=[([(x,y-base,z) for x,y,z in pts],*rest) for pts,*rest in groups['body']]
finish_shore('giant_shell')
