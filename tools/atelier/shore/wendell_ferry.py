import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from harbor import *

# Broad, shallow clinker hull. The four standing places occupy the middle bays.
sections=[(-2.42,.49,.79),(-2.12,.94,.64),(-1.48,1.13,.53),(-.68,1.21,.46),(.25,1.21,.45),(1.1,1.1,.52),(1.73,.79,.68),(2.19,.38,.9),(2.48,.07,1.13)]
for s in [-1,1]:
    for j,k in enumerate(['depth','lagoon','lagoon','cedar','gold']):
        rows=[]
        for i,(z,w,h) in enumerate(sections):
            row=[]
            for level,off,val in [(0,-.08,.21),(0,0,.37),(.12,.022,.48),(.88,.04,.67),(1,.022,.88),(1,-.08,.56)]:
                u=(j+level)/5
                row.append(((s*(w*(.6+.4*sqrt(u))+off),-.36+u*(h+.36),z*(.9+.1*u)),val+.07*cos(i*2+j),i/9))
            rows.append(row)
        loft(rows,k,False)
    sweep([(s*(w-.01),h+.024,z,.073) for z,w,h in sections],'cedar',8)
    for z,w,h in sections[1:-1]:
        stud(s*(w+.042),h-.115,z,.035)
        rod((s*(w-.19),.14,z*.96),(s*(w-.08),h,z),.066,'cedar',6)
    # A dovetailed repair across the belt and two proud copper nails.
    box((1.237*s,.154,-.34),(.072,.203,.71),'salt',.023,(.18,0,-.22*s))
    for z in [-.58,-.1]:stud(s*1.284,.154-(z+.34)*.18,z,.041,'depth')
    curl([(s*.04,1.08,2.38,.056),(s*.26,.77,2.25,.057),(s*.69,.46,1.8,.04),(s*.93,.36,1.43,.009)],'gold',6)
box((0,.17,-2.27),(.98,1,.13),'lagoon',.04,(-.21,0,0))
box((0,.774,-2.4),(1.13,.16,.19))
for i in range(15):
    z=-2.09+i*.296
    w=next(w+(b-w)*(z-a)/(c-a) for (a,w,_),(c,b,_) in zip(sections,sections[1:]) if a<=z<=c)
    box((0,.093,z),(min(w*1.65,(w-.19)*1.8),.142,.292),'salt' if i%4 else 'cedar',.016,v=.44+.055*sin(i*8))
    for side in [-1,1]:
        q=z+.07*sin(i*4+side)
        sweep([(w*.68*side,.166,q,.001),(w*.31*side,.166,q+.017,.009),(.08*side,.166,q-.02,.002)],"cedar",4,light=.49)
sweep([(0,-.36,z*.91,w*.65) for z,w,h in sections],'depth',6,.18)
# Foredeck
for i,w in enumerate([1.52,1.24,.84,.42]):
    box((0,.39+.04*i,1.42+.23*i),(w,.12,.225),'cedar',.018)
curl([(0,-.24,2.12,.095),(0,.5,2.35,.095),(0,1.21,2.49,.12),(0,1.51,2.36,.092),(0,1.54,2.18,.073),(0,1.42,2.18,.036)],'gold',8)
ball(0,1.15,2.57,.103,.16,.06,'teal',9,5)
# Fishing gear
coil(-.42,.21,-1.25,.32)
coil(.24,.506,1.57,.231)
x,z=.46,-1.52
turn([(0,.25,.3),(.39,.357,.55),(.41,.31,.85),(.07,.226,.18),(.07,.01,.09)],'salt',16,(x,.165,z))
for i in range(11):
    a=tau*i/11
    rod((x+.25*sin(a),.18,z+.25*cos(a)),(x+.359*sin(a),.56,z+.359*cos(a)),.018,'cedar',4)
for i in range(4):
    hoop(x,.224+.112*i,z,.277+.028*i,.023,'linen',14)
sweep([(x+.34*cos(a),.55+.28*sin(a),z,.021) for a in np.linspace(0,pi,10)],'cedar',5)
turn([(0,.13,.18),(.43,.095,.47),(.46,.122,.8),(.55,.11,.62)],'depth',9,(-.813,.19,-1.43))
sweep([(-.8,.6,-1.4,.046),(-1.04,1.49,-1.63,.037),(-1.43,2.06,-1.85,.023),(-1.84,2.28,-2,.015)],'salt',7)
rod((-1.84,2.28,-2),(-1.84,1.12,-2),.009,'linen',4)
ball(-1.84,1.2,-2,.082,.131,.082,'berry',8,5)
hoop(-1.84,1.2,-2,.081,.018,'linen',10)
ball(-.975,1,-1.465,.115,.115,.05,'gold',9,5)
# Backstay and bowed patchwork sail
rod((0,.14,-1.88),(0,3.54,-1.88),.103,'cedar',10,.056)
for y in [.31,.39,1.74,3.28,3.54]:
    turn([(-.058,.088,.35),(0,.114,.8),(.05,.091,.63)],'gold',9,(0,y,-1.88))
for s in [-1,1]:rod((s*.938,.67,-2.02),(0,3.23,-1.88),.017,'linen',5)
rod((-1.34,3,-1.83),(1.25,3.42,-1.83),.058,'cedar',8)
joint('canvas',(0,3.23,-1.83))
def sheet(u,t,off=0):
    return (u*(1.146-.14*t+.112*sin(t*pi)),3.22+u*.196-t*(1.51+.12*u)+.115*t*u*u,-1.825+.44*sin(pi*t)*(.96-.37*u*u)+.12*t+off)
for i in range(10):
    u=i*.2-1
    for j in range(8):
        t=j/8
        pts=[sheet(u,t),sheet(u+.2,t),sheet(u+.2,t+.125),sheet(u,t+.125)]
        k='berry' if j in (0,6) or i in (0,9) else 'linen'
        if (i in (1,2,3) and j in (4,5)) or (i in (7,8) and j==2):k='lagoon'
        vals=[.46+.3*sin(pi*v)+.048*sin(w*14) for w,v in [(u,t),(u+.2,t),(u+.2,t+.125),(u,t+.125)]]
        face(pts,k,vals,smooth=True)
        face([tuple(Vector(p)-Vector((0,0,.014))) for p in pts[::-1]],k,vals[::-1],smooth=True)
for u in [-1,1]:sweep([(*sheet(u,t),.025) for t in np.linspace(0,1,9)],'gold',5)
sweep([(*sheet(u,1),.041) for u in np.linspace(-1,1,11)],'cedar',6)
star(*sheet(.04,.423,.032),.405,'berry','z')
star(*sheet(.04,.423,.094),.24,'gold','z')
for i in range(5):
    u=-.76+i*.13
    rod(sheet(u-.025,.47,.023),sheet(u+.025,.529,.023),.017,'linen',4)
joint('pennant',(0,3.46,-1.88))
sweep([(0,3.45,-1.88,.115),(.37,3.51,-1.98,.127),(.65,3.42,-1.93,.098),(.91,3.56,-1.86,.005)],'lagoon',6,.25)
joint()
sweep([(.71,.18,1.07,.084),(.81,1.06,1.08,.071),(.84,1.99,1.13,.063)],'cedar',8)
curl([(.83,1.85,1.12,.074),(.82,2.15,1.2,.059),(.8,2.28,1.44,.056),(.77,2.14,1.7,.054),(.77,2,1.67,.034)],'gold',7)
joint('lamp',(.77,2.075,1.67))
lantern(.77,1.685,1.67,.88)
def motion(clip,t):
    u=t*tau
    a=.048*cos(u)
    b=.066*sin(u)
    d=0
    if clip=='sail':
        a=.075*sin(2*u)
        b=.1*sin(2*u-.6)
    if clip=='dock':
        a=.12*sin(2*u)*(1-t)
        b=.13*sin(u)*(1-t)
        d=-.85*(1-t)**3
    return {'body':((a*.59,.012*sin(u),a),(0,b,d)),
            'lamp':((-.14*sin(u-.45),0,-a*1.9),),
            'canvas':((-.085-.06*sin(u),.025*cos(u),0),),
            'pennant':((0,.24*sin(3*u),.14*cos(2*u)),)}
finish_shore('wendell_ferry',{'idle_bob':(4,True),'sail':(2.5,True),'dock':(2,False)},motion)
