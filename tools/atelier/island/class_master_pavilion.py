import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from workshop import *

# The canopy covers only the back of the circular teaching floor.
turn([(0,2.288,.245),(.094,2.433,.52),(.224,2.433,.433),(.27,2.336,.756)],'ivory',36)
for r,y,k in [(2.406,.164,'brass'),(2.274,.271,'wine'),(2.194,.284,'brass')]:
    hoop(0,y,0,r,.04,k,36)
for i in range(24):
    a=i*tau/24
    rod((.682*sin(a),.267,.682*cos(a)),(2.192*sin(a),.267,2.192*cos(a)),.011,'salt',4)
rim(0,.274,0,.764,.044,'brass',18)
rim(0,.304,0,.688,.033,'wine',18)
star(0,.338,0,.56,'ivory',n=8)
for s in [-1,1]:
    for z,x in [(-.409,2.108),(-1.747,1.278)]:
        upright(s*x,z,3.082,'ivory',.172)
        for y,r in [(.537,.216),(.695,.194),(2.643,.187)]:
            rim(x*s,y,z,r,.096,'wine',9)
    sweep([(s*2.113,2.442,-.409,.117),(s*1.863,2.841,-.409,.085),(s*1.521,3.019,-.409,.059)],'brass',7)
slab((0,3.037,-.424),(4.801,.22,.261),'wine')
slab((0,2.947,-.353),(4.849,.073,.189),'brass')
# Upturned tiled eaves with gold hips.
for side in [-1,1]:
    def roof(t,u):
        return (2.68*u*(1-.476*t),3.118+.979*t**1.52+.398*abs(u)**3*(1-.55*t),-1.099+side*1.205*(1-t))
    for j in range(16):
        u=j/8-1
        rows=[]
        for t in [0,.172,.395,.674,1]:
            rows.append([((x,y+h,z),v+.142*t+.054*cos(4*j),t)
                         for f,h,v in [(0,-.102,.187),(0,0,.324),(.5,.033,.507),(1,0,.376),(1,-.102,.219)]
                         for x,y,z in [roof(t,u+f/8)]])
        loft(rows,'wine',False)
    sweep([(*roof(0,u),.072) for u in np.linspace(-1,1,17)],'brass',7)
    for u in [-1,1]:
        sweep([(*roof(t,u),.075) for t in np.linspace(0,1,8)],'brass',7)
        ball(*roof(0,u),.103,.152,.105,'gold',8,5)
    # Hip end panels.
    for i in range(7):
        a,b=i/7,(i+1)/7
        p,q=roof(a,side),roof(b,side)
        face([p,q,(q[0],q[1],-2.198-q[2]),(p[0],p[1],-2.198-p[2])],'wine',[.29,.564,.62,.431])
sweep([(2.68*u*.524,4.117+.195*abs(u)**3,-1.099,.097) for u in np.linspace(-1,1,11)],'gold',8)
turn([(4.127,.227,.29),(4.271,.143,.77),(4.411,.164,.66),(4.744,.012,.94)],'brass',10,(0,0,-1.099))
# The five marks are raised inlays. Their silhouettes carry the meaning.
for i in range(5):
    a=(i-2)*.714
    x,z=1.621*sin(a),1.621*cos(a)
    rim(x,.311,z,.549,.077,'gold',16)
    rim(x,.362,z,.482,.051,'depth',16)
    def mark(a,b,r=.039,k='ivory'):
        rod((x+a[0],.41,z+a[1]),(x+b[0],.41,z+b[1]),r,k,6)
    if i==0:
        # Long parallel edges and a centered point.
        for s in [-1,1]:
            face([(x,.449,z-.449),(x+s*.089,.439,z-.31),
                  (x+s*.089,.439,z+.078),(x,.484,z+.078)],'ivory',[.98,.81,.584,.952])
        mark((-.228,.094),(.228,.094),.048,'gold')
        mark((0,.108),(0,.321),.052)
        stud(x,.421,z+.328,.071,'brass')
    if i==1:
        # A short sweeping blade with a canted hilt.
        sweep([(x-.044,.442,z+.035,.115),(x+.114,.442,z-.093,.119),
               (x+.18,.442,z-.207,.077),(x+.21,.442,z-.341,.009)],'ivory',6,.755)
        mark((-.217,-.056),(.062,.222),.045,'gold')
        mark((-.084,.078),(-.269,.263),.049)
        stud(x-.258,.437,z+.258,.061,'brass')
    if i==2:
        sweep([(x+.353*cos(a),.411,z-.062-.26*sin(a),.036) for a in np.linspace(0,pi,10)],'gold',6)
        mark((-.353,-.061),(0,.202),.018)
        mark((.353,-.061),(0,.202),.018)
        mark((0,.278),(0,-.417),.027)
        for s in [-1,1]:mark((0,-.413),(s*.089,-.272),.033)
    if i==3:star(x,.402,z,.421,'gold',n=5,tilt=pi)
    if i==4:
        ball(x,.405,z+.096,.232,.062,.184,'ivory',10,5)
        for j in range(4):
            a=(j-1.5)*.754
            ball(x+.318*sin(a),.408,z-.312*cos(a),.074,.05,.101,'ivory',8,4)
for s in [-1,1]:
    joint()
    fern(2.166*s,.094,-1.081,.512)
    joint('pendant'+str(s),(s*1.531,3.204,.062))
    rod((s*1.531,3.211,.062),(s*1.531,2.615,.062),.033,'brass')
    lantern(s*1.531,2.158,.062,1.154)
    rod((s*1.531,1.891,.062),(s*1.531,1.553,.062),.049,'wine',6,.087)
joint()
def sway(c,t):
    return {'pendant'+str(s):((.079*cos(t*tau+s),0,.177*sin(t*tau+s*.719)),) for s in [-1,1]}
build('class_master_pavilion',[0,.166],[[-2.108,-.409,.531,.531],[2.108,-.409,.531,.531],
      [-1.278,-1.747,.49,.49],[1.278,-1.747,.49,.49]],4,sway)
