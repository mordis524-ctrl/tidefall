import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from shoal import *
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'island'))
from island import deliver

# Raised radial scutes under a miniature blossom garden.
ramps['rose']='3b0929 80123c c6265d f05186 ff9eb5 ffe0ce'
ball(0,-.036,0,1.09,.41,1.31,'linen',14,6)
turn([(-.04,1.07,.25),(.11,1.229,.42),(.29,1.109,.36),(.64,.807,.48),(.793,.29,.64),(.798,.012,.67)],'lagoon',16,ratio=1.17)
hoop(0,.124,0,1.174,.083,'gold',20,1.18, sides=5)
for i in range(10):
    a=tau*i/10
    rows=[]
    for h,r,w,l in [(.202,1.164,.245,.31),(.316,1.117,.303,.47),(.561,.937,.3,.62),(.72,.617,.211,.68),(.728,.548,.04,.75)]:
        rows.append([((sin(a+w*u)*r,h+d,1.17*cos(a+w*u)*r),l+v,w+.35*u+.22)
                     for u,d,v in [(-1,-.065,-.15),(-1,0,.01),(0,.094,.12),(1,0,.01),(1,-.073,-.19)]])
    loft(rows,'teal' if i%2 else 'lagoon',False)
    ball(1.055*sin(a),.476,1.23*cos(a),.052,.036,.052,'gold',6,3)
ball(0,.736,-.123,.751,.196,.841,'green',11,5)
sweep([(0,.74,-.132,.18),(-.177,1.001,-.188,.149),(-.192,1.244,-.31,.108),(.079,1.51,-.36,.096),(.184,1.632,-.361,.063)],'cedar',8)
for x,y,z,r in [(.13,1.74,-.411,.459),(-.472,1.494,-.188,.376),(.51,1.476,-.341,.309)]:
    rod((-.16,1.134,-.223),(x,y,z),.081,'cedar',7,.047)
    # Each canopy is a bowl of overlapping five-petal sprays, graduating
    # from deep wine at the rim to pale tips in the light.
    ball(x,y,z,r*.94,r*.54,r*.83,'rose',9,4,.307)
    for j in range(18):
        theta=j*2.4
        t=(j/18)**.5
        radius=r*(.486+.092*sin(5*j))
        cx=x+r*t*cos(theta)
        cy=y+r*(.66-.713*t*t)
        cz=z+r*.9*t*sin(theta)
        for k in range(5):
            a=tau*k/5+theta
            def petal(offset,f):
                dx=radius*f*sin(a+offset)
                dz=radius*f*cos(a+offset)
                return cx+dx,cy+.34*f*radius-.61*t*(dx*cos(theta)+dz*sin(theta)),cz+dz
            tip=.988-.4*t**2+.05*sin(j)
            face([(cx,cy,cz),petal(-.57,.68),petal(0,1),petal(.57,.69)],
                 'rose',[.39-.27*t,tip-.16,tip,tip-.08])
        if j<3:star(cx,cy+.026,cz,.047,'gold',n=4)
for i in range(9):
    a=tau*i/9
    leaf(.466*sin(a),.798,.479*cos(a)-.119,a,.364+.116*sin(i*4))
for x,y,z in [(.3,.99,.377),(-.35,1.063,.275),(-.572,.937,-.542)]:
    rod((x,.78,z),(x,y,z),.047,'linen',6)
    ball(x,y,z,.144,.097,.138,'fire',8,4)
    stud(x-.04,y+.085,z,.025,'linen')
joint('neck',(0,0,1))
ball(0,.117,1.342,.397,.314,.574,'green')
ball(0,.236,1.712,.544,.438,.565,'green',12,6)
ball(0,.089,1.979,.421,.249,.352,'linen')
sweep([(x,.111+.057*(x/.384)**2,1.98+.352*sqrt(1-(x/.424)**2),.021) for x in np.linspace(-.38,.38,9)],'cedar',5)
for s in [-1,1]:
    joint('neck')
    for i in range(3):
        x=.102+.096*i
        sweep([(s*x,-.041,2.178,.043),(s*(x+.05),-.188,2.153,.042),(s*(x+.065),-.345+.044*i,2.101,.008)],'linen',6)
    for i in range(2):
        sweep([(s*x,.575+.035*i-.22*(x-.19),2.013-.09*i-.22*x,.015) for x in [.17,.27,.36]],'lagoon',5)
    eye(s*.332,.344,2.066,.154)
    sweep([(s*.194,.484,2.055,.021),(s*.34,.522,2.026,.061),(s*.52,.418,1.965,.026)],'green',7)
    for i in range(3):stud(s*(.439+.051*i),.203+.033*i,2.004-i*.113,.041,'teal')
    stud(s*.084,.247,2.273,.025,'cedar')
    for back in [False,True]:
        x=.778*s
        z=-.811 if back else .709
        joint(('rear' if back else 'arm')+str(s),(x,0,z))
        r=.69 if back else 1
        rows=[]
        for u,v,w,h in [(0,0,.212,.15),(.43,.041,.377,.184),(.85,-.073,.371,.14),(1.155,-.352,.236,.101),(1.365,-.839,.028,.019)]:
            rows.append([((x+s*u*r,-.094*r*u+h*sin(a)*r,z+(v+w*cos(a))*r),.452+.341*sin(a)+.099*cos(a),u*.659) for a in np.arange(8)*tau/8])
        loft(rows,'green',True)
        for j in range(3):
            ball(x+s*r*(.592+.175*j),r*(.119-j*.037),z+r*(.159-.151*j),.123*r,.031*r,.101*r,'lagoon',6,3)
joint('neck')
for x,y,z,r in [(0,.671,1.765,.139),(.178,.633,1.685,.092),(-.178,.633,1.685,.092)]:
    ball(x,y,z,r,.029,r,'lagoon',8,4,.431)
joint()
sweep([(0,-.098,-1,.211),(0,-.07,-1.344,.138),(.116,-.116,-1.736,.01)],'green',8)
def motion(c,t):
    u=t*tau
    speed=1 if c=='swim' else .27
    nod=bell(t) if c=='greet' else 0
    p={'body':((.035*sin(u),.051*sin(u),.042*cos(u)),(0,.058*sin(u),0)),
       'neck':((-.067*sin(u)-.45*nod+.19*nod*sin(3*u),.106*cos(u)+.193*nod,0),(0,.05*nod,.12*nod))}
    for s in [-1,1]:
        p['arm'+str(s)]=((.22*speed*cos(u),s*.396*speed*cos(u),s*(.453*speed*sin(u)+.26*nod)),)
        p['rear'+str(s)]=((0,.29*speed*cos(u),s*.24*speed*sin(u+1.17)),)
    return p
deliver('garden_turtle',[0,2.98],[],{'idle':(4,True),'swim':(2.5,True),'greet':(3,False)},motion,shore=True,water=True)
from pack import pack
pack(OUT/'shore/garden_turtle.glb', glow, rigid=True)
