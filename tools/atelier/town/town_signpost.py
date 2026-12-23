import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from village import *

# Tops tilt toward the camera so the inlays are visible from above.
rod((0,0,0),(.048,2,0),.148,'cedar',8,.112)
stone(0,.177,0,.474,.354,.449,.326)
rim(0,.368,0,.198,.091)
cap(.048,1.851,0)
for i,(s,k) in enumerate([(1,'mint'),(-1,'wine'),(1,'navy')]):
    h=.643+.586*i
    z=.213+.109*(2-i)
    rod((.043,h,0),(.043,h,z),.11,'cedar',6)
    box((s*.202,h,z),(1.779,.449,.145),k,.036,(-.321,0,.022*s))
    # Prismatic arrowheads and rails.
    rows=[]
    for x,w,t,v in [(.963,.296,.071,.42),(1.046,.317,.097,.683),(1.45,.005,.019,.895)]:
        rows.append([((s*x,h+d*w,z+u*t-.306*d*w),v+.099*d,.5+.311*d) for d,u in [(-1,1),(1,1),(1,-1),(-1,-1)]])
    loft(rows,'brass',False)
    for t in [-1,1]:
        rod((-.631*s,h+.176*t,z+.067-.06*t),(.994*s,h+.176*t,z+.068-.06*t),.021,'brass',5)
    for x in [-.569*s,.874*s]:stud(x,h,z+.077,.038)
    x=.215*s
    def pos(u,v):return x+u,h+v,z+.128-.326*v
    def ink(u,v,a,b,r=.029):rod(pos(u,v),pos(a,b),r,'ivory',6)
    if i==2:
        hoop(*pos(0,.129),.059,.023,'ivory',9,axis='z')
        ink(0,.083,0,-.174)
        ink(-.12,.05,.12,.05)
        sweep([(*pos(u,-.168+2.89*u*u),.028) for u in np.linspace(-.219,.219,9)],'ivory',6)
        for t in [-1,1]:ink(.218*t,-.026,.156*t,-.044)
    if i==1:
        box(pos(-.039,.066),(.388,.128,.07),'brass',.019,(-.324,0,0))
        for t in [-1,1]:ink(-.04,-.06,-.041+.146*t,-.123,.05)
        ink(-.23,.113,.268,.113,.038)
        rod(pos(.11,.078),pos(.428,.151),.078,'ivory',7,.007)
        ink(-.051,.034,-.058,-.126,.079)
        ink(-.219,-.128,.141,-.128,.044)
    if i==0:
        for j in range(6):
            a=j*tau/6
            ball(*pos(.131*sin(a),.117*cos(a)),.087,.081,.054,'rose',8,4,.752)
        stud(*pos(0,0),.091,'gold')
sprig(-.307,.166,.217)
finish('town_signpost',[0,.84],[[0,0,.412,.426]])
