import os,sys
sys.path.insert(0,os.path.dirname(__file__))
from trim import *
# A river cuts a mountain in two. It rises between the peaks of the guard and winds out through the broken tip.
ramps['slate']='100a30 1d1552 2f2a86 4a4fc0 7f93ec ffe6cf'
river=shine((.01,.68,1),1.24,'River')
grip(2.5,'ink','teal',.285,6,'violet')
C=lambda y:.36*sin((y-2.7)*1.22)*(1 if y<9 else 1-.25*(y-9))
g=lambda y:.15+.035*sin(y*2.7)+.07*max(0,(y-8.2)/1.8)
YS=[2.75+.52*i for i in range(14)]
OL=lambda y:1.04+.1*sin(y*.9)+(.34 if 4.3<y<4.6 else 0)
for d in (1,-1):
    rows=[]
    end=10 if d>0 else 9.15
    ys=[y for y in YS if y<end-.45]+[end]
    for i,y in enumerate(ys):
        o=.98+.12*(y/10)
        if y>7.9:o*=1-.62*((y-7.9)/(end-7.9))**1.5
        a=C(y)+d*g(y);b=d*o
        if i==len(ys)-1:b=a+d*.1
        rows.append((a,b,y))
    st=[(0,.62,.26,'gold'),(.1,.98,.74,'gold'),(.17,1.0,.5,'slate'),(.42,1.08,.62,'slate'),(.62,.94,.4,'steel'),(.66,.9,.5,'steel'),(.84,.5,.64,'steel'),(1,.05,.8,'steel')]
    sheet([(a,y) for a,b,y in rows],[(b,y) for a,b,y in rows],st,.27)
    # carved runes, one on each bank
    for z in (1,-1):
        for y in ((3.95,6.55) if d>0 else (5.25,7.75)):
            x=(C(y)+d*g(y)+d*.99)/2-.02*d
            sweep([(x,y-.36,z*.27,.075),(x,y+.36,z*.27,.075)],river,4,.9,True)
            sweep([(x,y+.3,z*.27,.07),(x+d*.2,y+.04,z*.27,.075),(x,y-.1,z*.27,.06)],river,4,.9,True)
# the river, wide pools at its bends
ps=[(C(y),y,0,g(y)+.075+.05*sin((y-2.7)*2.44)**2) for y in np.linspace(2.7,9.55,19)]
sweep(ps+[(C(9.95),9.95,0,.05)],river,8,1.15,False)
# mountains for a guard
for d in (1,-1):
    slab([(d*.1,2.35),(d*1.35,2.3),(d*2.5,2.72),(d*2.02,3.02),(d*1.78,3.98),(d*1.3,3.35),(d*.98,3.5),(d*.62,4.25),(d*.2,3.25)],.47,'slate','gold',.13,light=.52)
    ball(d*2.42,2.75,0,.27,.27,.34,'gold',9,6)
jewel(0,2.72,.36,.58,.62,.3,river,6)
fit()
finish('runeblade',1.55,3.95)
