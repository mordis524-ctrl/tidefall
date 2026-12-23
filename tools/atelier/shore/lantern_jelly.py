import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from shoal import *

light=shine((1,.302,.034),1.83,'Apricot')
# Eight melon ribs with a scalloped hem. The little hanging lights follow the tentacles.
profile=[(-.141,.191,.212),(-.162,.679,.291),(-.072,.819,.38),(.054,.787,.458),
         (.293,.737,.586),(.52,.631,.673),(.69,.427,.774),(.763,.209,.83),(.78,.01,.96)]
rows=[]
for j,(y,r,v) in enumerate(profile):
    row=[]
    for i in range(48):
        a=tau*i/48
        fold=cos(8*a)
        d=r*(1+.057*fold)
        row.append(((d*sin(a),y-.061*fold*max(0,1-j*.18),d*cos(a)),v+.115*fold+.04*sin(a*5),j/9))
    rows.append(row)
loft(rows,'violet')
for i in range(8):
    a=(i+.5)*tau/8
    sweep([(.959*r*sin(a),y+.061*max(0,1-j*.18),.959*r*cos(a),.023) for j,(y,r,v) in enumerate(profile) if 2<=j<=7],'gold',6)
    a=i*tau/8
    if i:
        sweep([(r*1.055*sin(a),y,r*1.055*cos(a),d) for y,r,d in [(.038,.793,.011),(.31,.734,.073),(.483,.655,.047),(.639,.487,.005)]],light,7)
    ball(.372*sin(a),.724,.372*cos(a),.052,.048,.057,'gold',7,4)
    for k in [-1,1]:
        b=a+.139*k
        stud(.821*sin(b),.074,.821*cos(b),.034,'linen')
sweep([(.823*(1+.047*cos(8*a))*sin(a),-.064-.053*cos(8*a),.823*(1+.047*cos(8*a))*cos(a),.044) for a in np.linspace(0,tau,65)],'gold',6)
turn([(.693,.173,.22),(.765,.266,.69),(.866,.115,.76),(.893,.061,.94)],'lagoon',12)
hoop(0,1.001,0,.149,.052,'gold',14,axis='z',sides=7)
stud(0,1.002,0,.07,light)
for s in [-1,1]:
    eye(s*.239,.262,.714,.123,'teal')
    ball(s*.423,.153,.674,.095,.044,.053,'rose',8,4)
sweep([(x,.117+.034*(x/.092)**2,.839,.018) for x in np.linspace(-.092,.092,7)],'depth',6)
ball(0,-.177,0,.489,.539,.489,light,14,7)
turn([(-.831,.024,.37),(-.682,.322,.54),(-.587,.336,.89)],'gold',10)
for i in range(8):
    a=tau*(i+.5)/8
    curve=[]
    for j in range(11):
        t=j/10
        r=.595+.189*t+.139*sin(t*tau-.3)
        b=a+.156*sin(tau*t+i)
        curve.append((r*sin(b),-.092-t*(1.34+.275*(i%2)),r*cos(b),.092-.059*t+.025*sin(t*3*pi)))
    joint('lace'+str(i),curve[0][:3])
    joint('bead'+str(i),curve[5][:3],'lace'+str(i))
    joint('lace'+str(i))
    sweep(curve,'teal' if i%2 else 'rose',7)
    joint('bead'+str(i))
    x,y,z,_=curve[-1]
    turn([(-.093,.052,.39),(-.041,.085,.53),(.017,.058,.81)],'gold',7,(x,y,z))
    ball(x,y-.121,z,.087,.117,.087,light,9,5)
    for d in [.146,.267]:
        t=1-d/(1.34+.275*(i%2))
        v=Vector(curve[int(t*10)][:3]).lerp(Vector(curve[int(t*10)+1][:3]),(t*10)%1)
        stud(*v,.063,'linen')
def weights(k,x,y,z):
    if k.startswith('lace'):
        i=int(k[4:])
        t=min(1,max(0,(-y-.092)/(1.34+.275*(i%2))*2.4-.7))
        return {k:1-t,'bead'+str(i):t}
def motion(c,t):
    u=t*tau
    flare=bell(t) if c=='lantern_bloom' else 0
    fast=c=='swim'
    v=.114 if fast else .048
    a=1+v*sin(u)+.12*flare
    p={'body':((.16*fast+.05*sin(u),.31*flare,.059*cos(u)),(0,(.193 if fast else .085)*cos(u)+.547*flare,0),
               (a,1-.84*v*sin(u)-.12*flare,a))}
    for i in range(8):
        theta=tau*(i+.5)/8
        r=.185*sin(u+.65*i)+.78*flare
        h=.334*cos(u+.65*i)+.43*flare
        p['lace'+str(i)]=((.226*fast-r*cos(theta),0,r*sin(theta)),)
        p['bead'+str(i)]=((h*cos(theta),.125*sin(u),-h*sin(theta)),)
    return p
finish_shore('lantern_jelly',{'idle':(3,True),'swim':(1.5,True),'lantern_bloom':(3,False)},motion,weights)
