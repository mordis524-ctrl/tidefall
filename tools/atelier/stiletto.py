import os,sys
sys.path.insert(0,os.path.dirname(__file__))
from forge import *
# Honey sting. A hexagonal amber setting and two pairs of enamel wings.
honey=shine((1,.41,.014),1.51,'Nectar')
grip(3.02,'gold','ink',.302,8,'ink')
blade([(3.29,-.51,.51,.362),(4.18,-.743,.743,.39,-.08),
       (4.86,-.629,.629,.33,.08),(5.051,-.51,.51,.328),
       (7.24,-.542,.542,.29,-.036),(8.92,-.45,.45,.256,.063),
       (9.52,-.394,.394,.241,.137),(10,-.204,.204,.205,.158)],
      'ink','steel','gold','gold')
turn([(2.975,.41,.24),(3.329,.66,.47),(3.949,.702,.462),(4.592,.574,.67),
      (4.98,.47,.32)],'ink',14)
band(4.314,.694,.274)
band(4.763,.563,.24)
for d in [-1,1]:
    for i in range(2):
        a=1 if i==0 else -.625
        k=1 if i==0 else .788
        def wing(x,y,z,r):
            return (x*k*d,3.386+a*y,z,r*k)
        path=[wing(.279,0,0,.28),wing(1.218,.338,0,.471),wing(2.033,.924,0,.63),
              wing(2.471,1.402,0,.42),wing(2.546,1.627,0,.166)]
        curl(path,'gold',10,.71,steps=3)
        for s in [-1,1]:
            sweep([wing(.744,.241,.182*s,.128),wing(1.87,.936,.29*s,.418),
                   wing(2.24,1.253,.27*s,.323),wing(2.394,1.458,.237*s,.149)],
                  'teal' if i else 'steel',8,.672,True)
            x,y,z,r=wing(2.014,1.023,.507*s,.141)
            ball(x,y,z,r,r,r,"cream",8,4,.831)
jewel(0,3.493,.513,.792,.817,.379,honey,6)
for s in [-1,1]:
    sweep([(0,4.649,s*.472,.243),(0,5.247,s*.292,.179),(0,6.132,s*.238,.121)],'gold',8,.73,True)
finish('stiletto',1.758,3.02,4.03)
