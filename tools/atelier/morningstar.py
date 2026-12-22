import os,sys
sys.path.insert(0,os.path.dirname(__file__))
from trim import *
# A hedgehog rolled up for a nap. Every spine it owns is tipped with a morning star.
ramps['quill']='2a0f4d 571b86 9732bd dd4fc0 ff93b8 ffe0c4'
dawn=shine((1,.58,.03),1.22,'Dawn')
grip(4.2,'ink','teal',.29,8,'rose')
turn([(4.1,.31,.35),(4.9,.29,.6),(5.5,.36,.42),(5.95,.66,.6)],'ink',12)
turn([(5.9,.6,.3),(6.2,.98,.5),(6.52,1.2,.72),(6.6,1.1,.4)],'gold',10,sm=False)
band(4.45,.41,.26);band(5.72,.56,.2,'teal')
c=Vector((0,7.72,0))
ball(*c,1.5,1.5,1.4,'quill',16,10,.42)
# face peeping out of the ball on the striking side
f=Vector((-1.2,7.5,0))
ball(-1.12,7.5,0,.82,.86,.84,'cream',13,8,.5)
sweep([(-1.55,7.36,0,.52),(-2.02,7.3,0,.33),(-2.35,7.38,0,.2)],'cream',10,1,light=.56)
ball(-2.45,7.44,0,.22,.2,.22,'ink',9,6,.42)
for z in (1,-1):
    # sleepy eyes, blush and ears
    curl([(-1.86,7.78,z*.3,.05),(-1.72,7.66,z*.5,.085),(-1.5,7.66,z*.64,.085),(-1.36,7.8,z*.7,.05)],'ink',6,1,steps=2,light=.35)
    ball(-1.5,7.28,z*.62,.2,.16,.13,'rose',8,5,.66)
    ball(-.98,8.34,z*.66,.27,.3,.16,'wood',9,6,.66)
    ball(-1.05,8.34,z*.76,.15,.18,.1,'rose',8,5,.6)
    # small paws holding the collar
    ball(-1.0,6.5,z*.5,.34,.26,.27,'cream',9,6,.6)
# spines on a spiral over the back
n=30;k=0
for i in range(n):
    y=1-2*(i+.5)/n;r=sqrt(1-y*y);a=i*2.39996
    d=Vector((r*sin(a),y,r*cos(a)))
    if d.dot(Vector((-.94,-.08,0)).normalized())>.48 or d.y<-.66:continue
    k+=1;L=.98+.16*sin(i*1.7);p=c+Vector((d.x*1.2,d.y*1.2,d.z*1.1));q=c+d*(1.45+L)
    m=p.lerp(q,.66)
    sweep([(*p,.44,.34),(*p.lerp(q,.3),.4,.5),(*m,.21,.74)],'quill' if k%3 else 'violet',6,1,True)
    sweep([(*p.lerp(q,.6),.235),(*p.lerp(q,.74),.215),(*q,.02)],dawn,6,1,True)
print(k,'spines')
fit()
finish('morningstar',1.4,5.9)
