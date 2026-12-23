import os,sys
sys.path.insert(0,os.path.dirname(__file__))
from trim import *
# A river running down a mountain range. The back of the blade is the ridge line, the edge is the clean cut,
# and the river gathers in one bright drop under the point. The runes are made up: they belong to no alphabet.
ramps['slate']='100a30 1a124c 292377 4448b8 7f93ec ffe6cf'
river=shine((.02,.74,1),1.35,'River')
grip(2.5,'ink','teal',.285,6,'violet')
C=lambda y:.07+.2*sin((y-2.9)*1.25)*min(1,(9.6-y)/1.6 if y>8 else 1)-(.0 if y<7.6 else .02*(y-7.6))
g=lambda y:.135+.03*sin(y*2.7)
# the cutting side: one long swept curve up to the point
right=[(1.02,2.75),(1.06,3.5),(1.13,4.3),(1.24,5.1),(1.37,5.9),(1.49,6.7),(1.55,7.45),(1.47,8.15),(1.2,8.8),(.78,9.35),(.3,9.74),(-.2,10)]
# the ridge: four peaks that lean toward the point
left=[(-1.0,2.75),(-1.04,3.7),(-1.62,4.62),(-1.1,4.95),(-1.16,5.5),(-1.86,6.42),(-1.2,6.75),(-1.2,7.2),(-1.78,8.15),(-1.05,8.42),(-.8,9.05),(-.22,10)]
st=[(0,.62,.26,'gold'),(.09,.98,.74,'gold'),(.15,1.0,.42,'slate'),(.42,1.08,.5,'slate'),(.74,.96,.42,'steel'),(.78,.9,.4,'steel'),(.9,.5,.55,'steel'),(1,0,.68,'steel')]
rock=[(0,.62,.26,'gold'),(.09,.98,.74,'gold'),(.15,1.0,.42,'slate'),(.45,1.08,.5,'slate'),(.72,.92,.7,'gold'),(.8,.8,.5,'slate'),(1,0,.72,'slate')]
for d,E,s in ((1,right,st),(-1,left,rock)):
    B=[(C(min(y,9.45))+d*g(min(y,9))*(1 if y<9 else max(.02,1-(y-9)*1.4))-(.14*(y-9) if y>9 else 0),y) for y in [2.75+(i/11)*7.1 for i in range(11)]]+[(-.2,9.94)]
    sheet(B,E,s,.29)
ps=[(C(y),y,0,g(y)+.07+.05*sin((y-2.9)*2.5)**2) for y in np.linspace(2.7,8.75,17)]
sweep(ps+[(C(9.05),9.05,0,.1)],river,8,1.2,False)
# the drop under the point, in a gold setting
def drop(r,z0,z1,k,v):
    for z in (1,-1):
        P=[(-.12+r*sin(a)*(1 if cos(a)<0 else 1-.55*cos(a)),8.98+r*(1.55 if cos(a)>0 else 1)*cos(a)) for a in [i*tau/12 for i in range(12)]]
        rows=[[((x,y,z*z0),v,.2) for x,y in P],[((-.12+(x+.12)*.8,8.98+(y-8.98)*.8,z*z1),v+.2,.8) for x,y in P]]
        loft(rows,k,False)
drop(.46,.1,.36,'gold',.5);drop(.33,.3,.47,river,.6)
# five big carved runes: a dark cut with the light lying in it
def rune(x,y,lines,s=1):
    for z in (1,-1):
        for l in lines:
            pts=[(x+a*s,y+b*s,z*.285) for a,b in l]
            sweep([(*p,.155) for p in pts],'ink',5,.42,False,.18)
            sweep([(p[0],p[1],z*.325,.085) for p in pts],river,4,.8)
arc=lambda r,a,b,n,x=0,y=0:[(x+r*sin(a+(b-a)*i/n),y+r*cos(a+(b-a)*i/n)) for i in range(n+1)]
dot=lambda x,y:[(x,y-.05),(x,y+.05)]
rune(.66,4.3,[[(0,.42),(.3,0),(0,-.42),(-.3,0),(0,.42)]],.88)                     # a star
rune(.7,5.95,[arc(.36,.5,2*pi-1.6,7),dot(.16,.06)])                           # the moon and its follower
rune(.78,7.55,[arc(.36,0,2*pi,7),dot(0,0)])                                   # the sun
rune(-.74,6.3,[[(-.34,-.3),(-.02,.36),(.3,-.3)],dot(-.02,-.2)])               # a peak
rune(-.7,8.0,[[(-.34,.1),(-.12,.3),(.1,.1),(.32,.3)],[(-.34,-.24),(-.12,-.04),(.1,-.24),(.32,-.04)]])   # two waves
# mountains for a guard
for d in (1,-1):
    slab([(d*.1,2.35),(d*1.35,2.3),(d*2.5,2.72),(d*2.02,3.02),(d*1.78,3.98),(d*1.3,3.35),(d*.98,3.42),(d*.62,3.75),(d*.2,3.25)],.47,'slate','gold',.13,light=.52)
    ball(d*2.42,2.75,0,.27,.27,.34,'gold',9,6)
jewel(0,2.72,.36,.58,.62,.3,river,6)
fit()
finish('runeblade',1.55,3.95)
