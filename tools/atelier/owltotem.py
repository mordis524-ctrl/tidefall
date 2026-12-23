import os,sys
sys.path.insert(0,os.path.dirname(__file__))
from trim import *
# An owl that never looks away: one face in front, one behind, both with great lantern eyes that tip up to the sky.
ramps['plume']='1a0f45 38207f 5b3ac6 8f63ee c79af7 ffe2d2'
ramps['down']='5a2f8c 9a5fd0 d79af0 ffc9d8 ffe0c0 fff0cf'
eye=shine((1,.52,.02),1.42,'Eyes')
grip(4.5,'ink','violet',.24,8,'violet')
turn([(4.4,.26,.3),(5.0,.27,.6),(5.45,.4,.45)],'wood',12)
band(4.75,.36,.24)
turn([(-1.05,.12,.4),(-.95,.24,.6),(-.3,.27,.5),(.3,.27,.5),(.95,.24,.6),(1.05,.12,.4)],'gold',9,(0,5.5,0),'x')
ball(0,6.7,0,.96,1.2,.84,'plume',12,7,.46)
ball(0,8.3,0,1.3,1.02,1.0,'plume',14,8,.5)
# pale cap over the top of the head
ball(0,8.74,0,.98,.78,.84,'down',12,6,.62)
for z in (1,-1):
    # chest: one pale bib with three gold chevrons
    ball(0,6.72,z*.42,.62,.86,.5,'down',10,6,.5)
    for y,w in ((7.12,.42),(6.74,.4),(6.38,.3)):
        sweep([(-w,y+.16,z*.86,.06),(0,y-.12,z*.95,.13),(w,y+.16,z*.86,.06)],'gold',5,.7)
    for d in (1,-1):
        # an eye: a gold cup tipped upward, the lamp, the pupil
        c=Vector((d*.66,8.42,z*.76));n=Vector((d*.16,.46,z)).normalized();u=Vector((1,0,0));u=(u-n*u.dot(n)).normalized();v=n.cross(u)
        def cup(prof,k,m,o=0,sm=True):
            rows=[]
            for j,(h,r,l) in enumerate(prof):
                row=[]
                for i in range(m):
                    a=i*tau/m;p=c+n*h+u*(r*cos(a)+o)+v*(r*sin(a));row.append((tuple(p),l+.18*sin(a)*(1 if v.y>0 else -1),j/max(1,len(prof)-1)))
                rows.append(row)
            loft(rows,k,sm)
        cup([(-.2,.6,.3),(.06,.74,.5),(.2,.7,.8),(.24,.6,.42)],'gold',12)
        cup([(.1,.6,.5),(.3,.52,.6),(.42,.28,.7)],eye,12)
        cup([(.3,.34,.3),(.46,.31,.4),(.52,.12,.55)],'ink',9,-d*.08)
        # brow running out into the ear tuft
        sweep([(d*.04,8.7,z*1.02,.1),(d*.48,9.14,z*.72,.24),(d*1.02,9.52,z*.4,.24),(d*1.42,9.95,z*.1,.05)],'teal',7,.9)
        for t in (0,2):
            sweep([(d*.42+(t-1)*.15,5.86,z*.24,.12),(d*.42+(t-1)*.15,5.6,z*.38,.12),(d*.42+(t-1)*.15,5.34,z*.3,.03)],'fire',5)
    sweep([(0,8.4,z*1.0,.22),(0,8.05,z*1.22,.18),(0,7.7,z*1.12,.03)],'fire',7,.9)
# crest: three bright plumes along the crown of the head
for x,y,r in ((0,10.15,.3),(-.42,9.86,.24),(.42,9.86,.24)):
    sweep([(x*.4,9.1,0,.24),(x*.8,9.5,0,r),(x*1.2,y,0,.05)],'gold' if x==0 else 'rose',8,1,light=.62)
# wings: three fat feathers a side in an open fan
for d in (1,-1):
    for a,L,k,l in ((-.42,1.9,'violet',.5),(.12,2.45,'teal',.55),(.66,2.6,'violet',.62)):
        o=Vector((d*.62,7.0,0));q=Vector((d*cos(a),sin(a),0))
        sweep([(*(o+q*t*L),r) for t,r in ((0,.3),(.34,.52),(.7,.5),(.84,.4))],k,9,.5,light=l)
        sweep([(*(o+q*t*L),r) for t,r in ((.72,.52),(.86,.4),(1.02,.05))],'gold',9,.56,light=.6)
    ball(d*.82,7.1,0,.5,.56,.5,'plume',9,5,.6)
    jewel(d*.95,7.1,.4,.24,.28,.13,'rose',6)
fit()
finish('owltotem',3.8,5.7)
