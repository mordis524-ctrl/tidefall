import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from workshop import *

# The stern has sheared away. Planks rise from the sand toward a curled beak.
hull=[(-1.9,1.73,.753),(-.893,1.81,1.08),(.12,1.652,1.346),(1.021,1.239,1.571),
      (1.753,.641,1.865),(2.188,.073,2.267)]
for s in [-1,1]:
    for j,k in enumerate(['cedar','cedar','lagoon','lagoon','brass','cedar']):
        rows=[]
        for i,(z,w,h) in enumerate(hull):
            row=[]
            for v,d,l in [(0,-.125,.142),(0,0,.341),(.849,.019,.596),(1,0,.816),(1,-.125,.426)]:
                t=(v+j)/6
                end=.411*sin(j*4+s)+.217*v if i==0 else 0
                row.append(((s*(w*(.727+.273*t)+d),t*(h+.114*w*s),z*(.819+.181*t)+end),l+.072*cos(i*4+j),i/6))
            rows.append(row)
        loft(rows,k,False)
    sweep([(s*w,h+.114*w*s,z,.099) for z,w,h in hull[1:]],'salt',8)
    for z,w,h in hull[1:-1]:
        rod((s*w*.647,.071,z*.86),(s*(w-.14),h+.114*w*s,z),.115,'cedar',6)
        stud(s*(w-.03),.73*(h+.114*w*s),.956*z,.052,'gold')
    # Splintered ribs and a curled stripe of worn paint.
    sweep([(s*1.273,.06,-1.44,.158),(s*1.58,.913,-1.528,.121),(s*1.703,1.191+.319*s,-1.643,.021)],'salt',6)
    sweep([(s*.141,1.395,2.118,.056),(s*.764,1.164,1.59,.069),(s*1.161,.884,1.047,.068),(s*1.499,.667,.262,.011)],'brass',6)
for i in range(7):
    z=-1.464+i*.426
    w=1.245-.399*max(z,0)**2
    slab((.087*cos(i*5),.291+.139*z,z),(1.91*w,.124,.409),'salt',.351+.054*sin(i*3),(-.139,0,.04))
curl([(0,.128,1.795,.165),(0,1.036,2.016,.172),(0,2.264,2.202,.151),(0,2.624,2.014,.137),(0,2.507,1.806,.081)],'brass',9)
star(0,1.824,2.279,.234,'teal','z')
sweep([(-1.226,.89,.997,.097),(-1.451,2.497,.756,.087),(-1.547,3.021,.742,.057)],'cedar',8)
sweep([(-1.552,2.993,.743,.068),(-1.51,3.225,1.082,.059),(-1.487,3.164,1.504,.054),(-1.482,3.019,1.574,.041)],'brass',7)
lantern(-1.482,2.524,1.574,1.163)
# Moss lies in low mats over the rail, in three uneven clumps with bare wood between.
# Each entry: place along the rail (0 stern, 1 bow) and size. Three small tufts trail down the planks.
rail=[(w,h+.114*w,z) for z,w,h in hull]
for n,(u,k) in enumerate([(.17,.95),(.215,1.2),(.26,.8),(.30,.5),(.47,.55),(.51,.8),(.545,.5),
                          (.69,.7),(.735,1.1),(.785,.85),(.82,.5)]):
    f=u*(len(rail)-1); a=min(int(f),len(rail)-2); f-=a
    x,y,z=[rail[a][m]*(1-f)+rail[a+1][m]*f for m in range(3)]
    ball(x+.02*sin(n*4),y+.055,z,.19*k,.085*k,.27*k,'green',9,4,.47+.1*cos(n*5))
    if n in (1,5,8):
        for q in range(3):
            ball(x+.03-.055*q,y-.13-.17*q,z+.05*sin(n+q),.075*k,.13*k,.13*k*(1-.2*q),'green',7,4,.40-.03*q)
for s in [-1,1]:
    for i in range(6):
        k=[1.15,.55,.0,.95,.62,.0][(i+(s>0)*2)%6]
        if k:ball(s*(1.529+.183*sin(i)),.129*k,-1.459+i*.379+.09*sin(i*5),.303*k,.144*k,.394*k,'green',7,4,.5+.08*cos(i*3))
    for x,z,r in [(1.56,.847,.313),(1.249,1.019,.201),(.685,1.889,.171)]:
        for j in range(5):
            a=(j-2)*.46+.147*s
            sweep([(s*x,.057,z,.052),(s*x+.789*r*sin(a),.104,z+.789*r*cos(a),.264*r),
                   (s*x+r*sin(a),.083,z+r*cos(a),.177*r)],'rose' if s<0 else 'ivory',5)
# A snapped mast with a last shred of cloth crossing the deck.
sweep([(-.461,.308,-.194,.194),(-.174,.89,-.481,.162),(.359,1.365,-.702,.146),(.477,1.561,-.73,.067)],'cedar',8)
for i in [-1,1]:
    rod((.25,1.287,-.688),(.523+.17*i,1.612-.156*i,-.71),.091,'salt',6,.006)
sweep([(-.276,.812,-.392,.104),(-.419,.759,-.23,.148),(-.601,.582,-.021,.114),(-.88,.417,.184,.042)],'berry',7)
coil(.646,.431,.327,.317)
star(.414,.049,2.018,.231,'berry',n=5)
build('wreck_bow',[.053,-2.724],[[0,-.447,3.382,2.757],[0,1.487,1.82,1.302]])
