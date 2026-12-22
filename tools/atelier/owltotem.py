import os,sys
sys.path.insert(0,os.path.dirname(__file__))
from trim import *
# An owl that never looks away: one face in front, one behind, both with lantern eyes.
ramps['plume']='1a0f45 38207f 5b3ac6 8f63ee c79af7 ffe2d2'
eye=shine((1,.52,.02),1.4,'Eyes')
grip(4.5,'ink','violet',.24,8,'violet')
turn([(4.4,.26,.3),(5.0,.27,.6),(5.45,.4,.45)],'wood',12)
band(4.75,.36,.24)
# perch
turn([(-1.05,.12,.4),(-.95,.24,.6),(-.3,.27,.5),(.3,.27,.5),(.95,.24,.6),(1.05,.12,.4)],'gold',9,(0,5.5,0),'x')
ball(0,6.9,0,.98,1.32,.84,'plume',11,6,.5)
ball(0,8.55,0,1.24,1.05,.98,'plume',14,7,.55)
for z in (1,-1):
    # scalloped chest
    for r in range(3):
        m=3-r
        for c in range(m):
            x=(c-(m-1)/2)*.46;y=7.36-r*.45
            q=.84*sqrt(max(.05,1-(x/.98)**2-((y-6.9)/1.32)**2))
            slab([(x-.24,y+.24),(x-.2,y-.1),(x,y-.36),(x+.2,y-.1),(x+.24,y+.24)],.1,'gold' if r%2 else 'cream',None,.06,z*(q+.02),light=.58)
    # face: two gold rims around the lamps
    for d in (1,-1):
        turn([(z*-.1,.62,.3),(z*.1,.64,.52),(z*.2,.56,.78),(z*.22,.46,.4)],'gold',12,(d*.56,8.62,z*.78),'z')
        turn([(z*0,.47,.5),(z*.22,.42,.6),(z*.3,.22,.7),(z*.31,.02,.7)],eye,10,(d*.56,8.62,z*.8),'z')
        ball(d*.52,8.6,z*1.08,.21,.31,.1,'ink',8,4,.3)
        # heavy brows that run into the ear tufts
        sweep([(d*.06,8.62,z*.98,.09),(d*.42,9.12,z*.92,.27),(d*.95,9.52,z*.62,.27),(d*1.32,9.98,z*.3,.04)],'teal',7,.7,True)
        for t in (0,2):   # claws on the perch
            sweep([(d*.42+(t-1)*.15,5.86,z*.24,.12),(d*.42+(t-1)*.15,5.6,z*.38,.12),(d*.42+(t-1)*.15,5.34,z*.3,.03)],'fire',5,1,True)
    sweep([(0,8.62,z*.96,.2),(0,8.3,z*1.2,.17),(0,7.96,z*1.12,.03)],'fire',6,.9,True)
# ear tufts and wings that open like a fan
for d in (1,-1):
    sweep([(d*.62,9.05,0,.4),(d*1.0,9.55,0,.33),(d*1.38,10.08,0,.05)],'plume',8,.8,True,light=.62)
    for i in range(1,5):
        a=[-1.12,-.72,-.3,.13,.55][i];L=[1.45,1.85,2.25,2.6,2.75][i]
        ox,oy=d*(.6+.06*i),6.95+.16*i
        spine((ox,oy,0),(ox+d*L*cos(a),oy+L*sin(a),0),.52,['plume','teal','plume','teal','plume'][i],8,.62,.3+.05*(i%2),.12)
        ex,ey=ox+d*L*.72*cos(a),oy+L*.72*sin(a)
        spine((ex,ey,0),(ox+d*L*1.04*cos(a),oy+L*1.04*sin(a),0),.3,'gold',6,.6,.62,.05)
    ball(d*.86,7.45,0,.5,.62,.5,'plume',9,5,.6)
    jewel(d*.98,7.45,.4,.24,.28,.13,'rose',6)
sweep([(0,4.95,0,.3),(-.42,4.9,.2,.24),(-.7,4.5,.25,.03)],'teal',6,.6,True)
sweep([(0,4.95,0,.3),(.42,4.9,-.2,.24),(.7,4.5,-.25,.03)],'teal',6,.6,True)
fit()
finish('owltotem',3.8,5.7)
