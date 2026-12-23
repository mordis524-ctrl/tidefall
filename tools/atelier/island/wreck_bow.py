import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from workshop import *


# Cut away the stern and heel the whole forecastle to port.
def heel(p):
    x,y,z=p
    a=pi/12
    return (x*cos(a)-y*sin(a)+.46,max(.014,y*cos(a)+x*sin(a)-.334),z)
hull=[(-3.73,3.36,2.96),(-2.92,3.39,3.035),(-2.14,3.39,3.104),(-1.24,3.208,3.18),
      (-.36,2.947,3.306),(.416,2.448,3.502),(1.122,1.83,3.774),(1.759,1.016,4.091),(2.157,.091,4.482)]
def shell(s,i,t):
    z,w,h=hull[i]
    return s*w*(.705+.295*t**.55),h*t,z-.446*(1-t)
for s in [-1,1]:
    for j,k in enumerate(['cedar','cedar','cedar','lagoon','lagoon','lagoon','brass','cedar','lagoon']):
        start=1 if j%3!=1 else 2
        cuts=[(start,8)]
        if s==1 and 1<=j<=5:cuts=[(start,4 if j in (1,5) else 3),(6 if j in (1,5) else 7,8)]
        for lo,hi in cuts:
            rows=[]
            for i in range(lo,hi+1):
                row=[]
                for v,d,l in [(0,-.124,.16),(0,0,.331),(.87,.041,.61),(1,0,.81),(1,-.124,.391)]:
                    x,y,z=shell(s,i,(j+v)/9)
                    if i==lo:z+=.381*sin(j*4+s)+.311*v-.321
                    if i==hi and hi<8:z+=.286*sin(j*7+v*2)
                    row.append(((x+s*d,y,z),l+.055*cos(i*4+j),i/9))
                rows.append(row)
            loft(rows,k,False)
    sweep([(s*w,h,z,.139) for z,w,h in hull[1:]],'salt',8)
    for i in [0,1,2,3,5,7]:
        if i==5 and s==1:continue
        sweep([(x-s*.161,y,z,.163 if t<1 else .079) for t in [.02,.34,.67,1,1.125+.066*sin(i*4)]
               for x,y,z in [shell(s,i,t)]],'cedar',7,hard=True,light=.352)
        if i>1:stud(*shell(s,i,.713),.084,'wrought')
    for i in [1,2,3]:
        x,y,z=shell(s,i,.93)
        sweep([(x,y,z,.159),(x+s*.078,y+.66,z-.467,.079),(x+s*.141,y+.893,z-.778,.008)],'salt',5)
    sweep([(*shell(s,i,.831+.032*cos(i*1.7)),.075) for i in range(2,9)],'gold',6)
    for i in [2,3,4,6,7]:
        x,y,z=shell(s,i,1)
        rod((x,y,z),(x,y+.437,z),.083,'cedar',7)
    sweep([(x,y+.44,z,.085) for i in range(2,8) for x,y,z in [shell(s,i,1)]],'brass',7)
# Set-back beams below the torn deck and inside the breach.
# The shadowed hold is behind the ribs, so the sand does not show through.
slab((1.127,1.24,-.388),(.231,1.869,3.11),'depth',.14)
slab((1.489,.364,-.402),(.857,.174,2.15),'wrought',.144)
for i in range(4):rod((1.631,.223,-2.63+i*.86),(2.241,2.88,-2.19+i*.86),.134,'wrought',6)
for y in [.453,1.21,2.072]:rod((1.62,y,-2.91),(1.306,y,.738),.16,'cedar',6,light=.188)
for i in range(7):
    z=-3.67+.67*i
    rod((-2.39,1.811,z),(2.557-.66*max(z,0),1.811,z),.136,'cedar',6,light=.319)
for i in range(12):
    x=(i-5.5)*.418
    a=-2.831+.723*sin(i*4)+(.91 if i%3==1 else 0)
    b=1.622-.198*x*x
    slab((x,2.015,(a+b)/2),(.403,.192,b-a),'salt',.384+.072*sin(i*8))
for x in [-2.28,-1.677,1.743,2.349]:
    rod((x,.163,-3.914),(x,1.802,-3.683),.161,'cedar',6)
    rod((x,1.66,-3.653),(x+.241,2.38+.41*cos(x*8),-3.851),.147,'salt',6,.004)
for z in [-3.94,-3.31]:rod((-2.658,.19,z),(2.748,.19,z),.188,'cedar',6)
curl([(0,.16,1.801,.196),(0,2.138,2.07,.163),(0,4.457,2.213,.201),(0,4.943,2.18,.159),(0,5.035,1.856,.066)],'brass',8)
star(0,3.412,2.264,.431,'gold','z')
star(0,3.412,2.381,.242,'teal','z')
sweep([(0,3.062,.324,.247),(0,4.369,2.26,.197),(-.293,4.449,3.655,.159),(-.797,4.188,4.515,.143)],'cedar',10)
for i in range(3):
    rod((-.723,4.24,4.376),(-.921+.121*cos(2*i),4.14+.124*i,4.892-.131*i),.086,'salt',6,.006)
for z in [2.38,2.51,2.64,3.84]:
    x=-.209*(z-2.26)
    y=4.37+.057*(z-2.26)
    rod((x,y,z),(x-.025,y+.006,z+.114),.257 if z<3 else .214,'linen',9)
for s in [-1,1]:rod((-.517,4.342,4.03),(s*2.284,3.45,.469),.043,'linen',5)
# Mast and shredded sail.
sweep([(-.283,.12,-1.466,.402),(-.175,2.01,-1.404,.354),(.17,5.36,-1.543,.241)],'cedar',10)
for i in range(5):
    a=tau*i/5
    rod((.16+.149*sin(a),5.182,-1.54+.14*cos(a)),(.25+.259*sin(a),5.531+.602*abs(cos(a)),-1.44+.26*cos(a)),.113,'salt',5,.011)
rod((-2.791,4.963,-1.61),(2.313,4.431,-1.521),.144,'cedar',9,.086)
for y in [4.53,4.668,4.803,5.035]:hoop(.099,y,-1.531,.283,.071,'linen',11)
def cloth(i,t):
    u=i/16
    h=[2.33,2.14,1.825,2.45,1.369,.82,1.82,1.37,1.492,1.79,1.56,1.234,.55,1.37,2.19,1.843,1.23][i]
    return (-2.668+4.735*u+.289*t,4.983-.515*u-t*h,-1.502+.44*sin(2.361*t)+.158*sin(i*1.725)*t)
for i in range(16):
    if i in (5,12):continue
    for j in range(5):
        face([cloth(i+di,(j+dj)/5) for di,dj in [(0,0),(1,0),(1,1),(0,1)]],
             'berry' if j==1 or i==0 else 'linen',[.371+.31*abs(sin(i)),.779,.676,.451],smooth=True)
for i in [0,4,6,11,13,16]:sweep([(*cloth(i,j/5),.033) for j in range(6)],'salt',5)
rod((.148,5.22,-1.56),(-3.16,3.1,-2.853),.044,'linen',6)
sweep([(-2.32,3.461,.399,.117),(-2.622,5.153,.864,.106),(-2.735,5.192,1.806,.078)],'brass',8)
# Moss lies in low mats over the rail, in three uneven clumps with bare wood between.
# Each entry: place along the rail (0 stern, 1 bow) and size. Three small tufts trail down the planks.
rail=[(w,h,z) for z,w,h in hull]
for n,(u,k) in enumerate([(.17,.95),(.215,1.2),(.26,.8),(.30,.5),(.47,.55),(.51,.8),(.545,.5),
                          (.69,.7),(.735,1.1),(.785,.85),(.82,.5)]):
    f=u*(len(rail)-1); a=min(int(f),len(rail)-2); f-=a
    x,y,z=[rail[a][m]*(1-f)+rail[a+1][m]*f for m in range(3)]
    ball(x+.02*sin(n*4),y+.055,z,.366*k,.161*k,.533*k,'green',9,4,.47+.1*cos(n*5))
    if n in (1,5,8):
        for q in range(3):
            ball(x+.03-.055*q,y-.13-.17*q,z+.05*sin(n+q),.143*k,.224*k,.239*k*(1-.2*q),'green',7,4,.40-.03*q)

groups['body']=[([heel(p) for p in ps],*rest) for ps,*rest in groups['body']]
x,y,z=heel((-2.735,5.192,1.806))
lantern(x,y-.797,z,1.787)
# A crescent dune banks up against the low side.
ramps['sand']='642641 973d4a bd6747 db935b eeb779 ffdb96'
for x,z,rx,rz,h in [(-2.29,-.86,2.03,3.521,1.334),(-2.198,1.066,1.876,1.665,.763),(.15,.485,2.471,2.26,.471),(1.298,-2.667,2.475,1.723,.358)]:
    ball(x,.021,z,rx,h,rz,'sand',18,8,.484)
for s in [-1,1]:
    for i in range(6):
        k=[1.15,.55,.0,.95,.62,.0][(i+(s>0)*2)%6]
        if k:
            x=s*(3.45+.19*sin(i))
            z=-2.771+i*.55
            ball(x,.15*k,z,.494*k,.193*k,.589*k,'green',7,4)
            ball(x,.029,z,.672*k,.079*k,.68*k,'sand',9,4)
    for x,z,r in [(3.15,2.183,.396),(2.664,2.51,.324),(1.191,2.698,.25)]:
        for j in range(5):
            a=(j-2)*.46+.147*s
            sweep([(s*x,.057,z,.052),(s*x+.789*r*sin(a),.104,z+.789*r*cos(a),.264*r),
                   (s*x+r*sin(a),.083,z+r*cos(a),.177*r)],'rose' if s<0 else 'ivory',5)

for i in range(8):
    x=-2.021-.168*i
    z=1.517+.19*cos(i*2)
    y=.764-.037*i+.158*sin(i*2)
    ball(x,y,z,.392,.262,.321,'green',8,4,.5+.097*sin(i))
    sweep([(x,.47,z,.026),(x-.105,y+.346,z+.116,.141),(x+.134,y+.723+.153*cos(3*i),z+.103,.01)],'lagoon',5,.49)
for i in range(3):
    slab((-1.749+i*.352,.08,2.335+.112*i),(.274,.127,1.15-.143*i),'salt',.43,(0,-.941,.047))
for i in range(5):
    z=-1.511+i*.565
    ball(-3.64, .93-.132*sin(3*i),z,.274,.227,.395,'green',8,4,.527+.051*cos(i))
coil(-.442,.118,2.776,.389)
star(-1.181,.054,2.911,.347,'berry',n=5)
groups['body']=[([(x,max(0,y),z) for x,y,z in ps],*rest) for ps,*rest in groups['body']]
deliver('wreck_bow',[1.13,3.467],[[0,-2,7.34,4.34],[-.614,.986,5.79,1.872],[-.64,2.085,2.289,.619]],standY=0)
pack(OUT/'island/wreck_bow.glb',glow)
