import os,sys
sys.path.insert(0,os.path.dirname(__file__))
from trim import *
# Two thunderheads with a bolt leaping from each. The string is the lightning itself.
ramps['storm']='170f3f 33237a 5a3fc0 8b6cf0 bda5ff ffe3dc'
bolt=shine((1,.62,.03),1.45,'Bolt')
wrap(3.95,6.05,.27,'ink','violet',7)
Z=[(.1,6.0),(1.42,7.35),(.42,7.52),(1.02,8.72),(-.42,8.66),(-1.5,9.36),(-1.02,10.05)]
W=[.62,.42,.42,.36,.34,.25,.03]
def ribbon(shrink=0):
    # A tapering zigzag with square corners.
    L=[];R=[]
    for i,(p,w) in enumerate(zip(Z,W)):
        a=np.array(Z[max(0,i-1)],float);b=np.array(p,float);c=np.array(Z[min(len(Z)-1,i+1)],float)
        u=(b-a)/(np.linalg.norm(b-a) or 1);v=(c-b)/(np.linalg.norm(c-b) or 1)
        if i==0:u=v
        if i==len(Z)-1:v=u
        nu=np.array([-u[1],u[0]]);nv=np.array([-v[1],v[0]]);m=(nu+nv)/max(.52,1+nu.dot(nv))
        L.append(tuple(b+m*w));R.append(tuple(b-m*w))
    return R+L[::-1]
for s in (1,-1):
    P=[(x,5+s*(y-5)) for x,y in ribbon()]
    slab(P,.3,'fire','gold',.13,light=.6)
    # dark seam down the middle of the bolt
    for z in (1,-1):
        sweep([(x,5+s*(y-5),z*.3,.1-.012*i) for i,(x,y) in enumerate(Z[1:-1])],'rose',5,.6,True,.4)
    # the thunderhead
    for i,(x,y,r,z) in enumerate([(.02,6.45,.62,0),(.66,6.5,.5,.12),(-.58,6.42,.46,-.05),(.32,6.95,.5,-.2),(-.24,6.86,.5,.24),(.98,6.28,.32,0),(-.95,6.25,.28,.05)]):
        ball(x,5+s*(y-5),z,r,r*.86,r*1.08,['storm','violet','storm'][i%3],11,7,.56 if s==1 else .5)
    band(5+s*1.02,.42,.24)
    jewel(.02,5+s*1.46,.6,.27,.3,.14,'teal',6)
    ball(-1.42,5+s*4.25,0,.27,.27,.34,'violet',9,6)
# the string: a crackling, jagged line, straight enough to draw
pts=[]
for i in range(15):
    y=.8+i*.6;pts.append((-1.45+(.11 if i%2 else -.11)*(0 if i in (0,14) else 1),y,0,.1))
sweep(pts,bolt,6,1,True)
for s in (1,-1):
    sweep([(-1.45,5+s*.12,0,.12),(-1.45,5+s*.42,0,.26),(-1.45,5+s*1.0,0,.03)],bolt,6,1,True)
fit()
finish('recurvebow',5,6.1)
