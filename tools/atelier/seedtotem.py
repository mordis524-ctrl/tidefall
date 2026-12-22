import os,sys
sys.path.insert(0,os.path.dirname(__file__))
from trim import *
# The moment a giant seed wakes up: the shell splits, the heart lights and two leaves throw themselves open.
ramps['leaf']='0c2f3d 0b5a48 1f9a45 63cf3f b5ec55 fff6a6'
heart=shine((.5,1,.01),1.1,'Heart')
grip(4.4,'ink','green',.24,9,'rose')
turn([(4.3,.27,.3),(4.9,.3,.6),(5.3,.42,.42),(5.6,.62,.6)],'wood',12)
band(4.62,.38,.24)
# roots winding down the shaft
for i in range(3):
    ps=[]
    for j in range(8):
        a=i*tau/3+j*.55;r=.62-.26*min(1,j/3);ps.append((sin(a)*r,5.55-j*.27,cos(a)*r,.17-.017*j))
    sweep(ps,'wood',6,1,False,.62)
# lit seed
turn([(5.5,.4,.4),(5.9,.78,.5),(6.5,.98,.6),(7.1,.86,.7),(7.6,.5,.8),(8.0,.12,.9)],heart,14)
# split shell: four thick petals, striped outside
for i in range(4):
    a=i*pi/2+pi/4;c,s=cos(a),sin(a);big=1
    k=1.0 if big else .8
    out=[(.35,5.45,.42),(1.0,5.9,.66),(1.46,6.5,.66),(1.66,7.15,.48),(2.05,7.75,.05)]
    rows=[]
    for j,(r,y,w) in enumerate(out):
        r*=k if j>1 else 1;row=[]
        prof=[(-1,0),(-.62,.16),(-.3,.25),(0,.29),(.3,.25),(.62,.16),(1,0),(.5,-.06),(0,-.09),(-.5,-.06)]
        for u,h in prof:
            rad=r-(.42*w*abs(u)**2)+h*.9;x=rad*c-u*w*s;z=rad*s+u*w*c
            row.append(((x,y,z),.5+.22*(1-abs(u))-.18*(h<0)+.1*(j/4)-.12*x/1.6,j/4))
        rows.append(row)
    for p,q in zip(rows,rows[1:]):
        for m in range(10):
            pal='rose' if m in(6,7,8,9) else ('gold' if m in (0,5) else ('violet' if m in(1,4) else 'rose'))
            ps,vs,ts=zip(p[m-1],p[m],q[m],q[m-1]);face(ps,['gold','violet','rose','rose','violet','gold','rose','rose','rose','rose'][m-1],vs,ts,True)
    for e in (rows[0],rows[-1]):face([p for p,v,t in e],'rose',.5,[.5]*10)
# sprout with two big leaves and a curl
curl([(0,7.7,0,.22),(.05,8.3,0,.21),(-.03,8.85,0,.2),(.1,9.3,0,.19),(.42,9.62,0,.17),(.72,9.4,0,.15),(.6,9.08,0,.14),(.36,9.14,0,.17)],'leaf',8,1,steps=2,light=.72)
for d in (1,-1):
    top=[(d*.02,8.45),(d*.62,9.12),(d*1.42,9.62),(d*2.3,9.72),(d*2.98,9.35)];low=[(d*.05,8.2),(d*.7,8.1),(d*1.5,8.12),(d*2.35,8.45),(d*3.0,9.25)]
    mid=[((a[0]+b[0])/2,(a[1]+b[1])/2) for a,b in zip(top,low)]
    for A,B,pal in ((mid,top,'leaf'),(mid,low,'leaf')):
        sheet(A,B,[(0,1,.86,'gold'),(.1,.9,.72,pal),(.55,.75,.56,pal),(1,.1,.34,pal)],.17)
    ball(d*1.55,8.92,.2,.16,.16,.12,heart,8,5);ball(d*1.55,8.92,-.2,.16,.16,.12,heart,8,5)
fit()
finish('seedtotem',3.8,5.6)
