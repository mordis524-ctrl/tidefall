import os,sys
sys.path.insert(0,os.path.dirname(__file__))
from smith import *
swatches[6:9]=[('0f343b',.38,.1,'00434c'),('06434d',.28,.15,'008d99'),('024a58',.36,.04,'04ccdb')]
swatches[12:]=[('98764c',.63,.04,'000000'),('4c3224',.64,.02,'000000'),('755334',.69,.03,'000000'),('bda070',.52,.04,'000000')]
group('Frame')
# Twisted flutes cut into the staff, stopping at the leather and the flared socket.
def stem(a,b,r):
    rows=[]
    for i in range(8):
        z=a+(b-a)*i/7
        rows.append([((r+[0,2,0,-1][j%4])*cos(j*pi/8+z*.009),(r+[0,2,0,-1][j%4])*sin(j*pi/8+z*.009),z) for j in range(16)])
    loft(rows,[1,2,0,0])
stem(80,323,10);stem(453,738,10)
blade([(0,0,.15,.15),(0,74,18,17),(0,90,12,12),(0,106,10,10)], [3,1,10,0,0,0,10,1,3],1)
grip(316,456,9,collar=8)
for z,r in [(99,14),(286,13),(300,14),(475,14),(488,13),(722,15),(782,19)]:
    ring(z,r,10,1,8);ring(z,r+.7,3,5,8)
blade([(0,715,14,13),(0,755,11,13),(0,783,19,17),(-8,841,17,12),(24,902,23,14)],[2,1,5,1,0,1,5,1,2],2)
for s in [-1,1]:
    for k in [-1,1]:pipe([(k*13,s*7,723,2),(k*7,s*11,746,1.1),(-k*10,s*10,779,2)],2,4,2)
# Arched primary blade. Positive transverse direction is the concave cutting edge.
blade([(-8,841,17,11),(26,877,32,16),(67,892,27,16),(89,907,35,15),(118,927,26,13),(203,958,24,11),(286,976,22,10),(372,970,19,9),(447,944,13,7),(515,894,6,5),(560,825,.3,.2)],
      [2,1,0,1,2,3,3,2,1,0,1,2],3,[(-1,0),(-.92,.46),(-.55,.82),(.40,1),(.55,.84),(.68,.75),(1,0),(.68,-.75),(.55,-.84),(.40,-1),(-.55,-.82),(-.92,-.46)])
# A saddle for the forward-set skull. Keep the haft, ferrule and arc in place.
blade([(2,810,8,9),(32,846,22,20),(65,872,26,23),(101,897,21,22),(145,938,3,5)],[3,2,1,0,5,0,1,2,3],2)
start=len(parts['Frame'][0])
# Skull laid over the ferrule. Local axes of the brow and muzzle.
def pt(u,v,y):
    return (-63+.94*u+.342*v,y,817-.342*u+.94*v)
def bone(p,colors,res=2):
    a=[]
    for x,z,w,h,y in p:
        X,Y,Z=pt(x,z,y);a.append((X,Z,w,h,Y))
    blade(a,colors,res,smooth=True)
ivory=[13,14,12,15,14,12,15,12,14]
bone([(-6,-94,5,4,0),(0,-51,23,12,0),(0,4,47,16,0),(0,42,46,25,0),(0,76,27,19,0),(3,91,9,6,0)],ivory)
for k in [-1,1]:
    bone([(k*13,39,21,16,0),(k*42,80,16,13,0),(k*55,109,10,8,0),(k*56,136,5,5,0),(k*69,158,.24,.21,0)],ivory,3)
    bone([(k*26,34,15,14,0),(k*59,38,9,10,0),(k*75,59,.23,.2,0)],ivory)
    bone([(k*13,-51,10,13,0),(k*12,-87,7,8,0),(k*14,-113,4,5,0),(k*5,-138,.1,.15,0)],ivory,3)
    for i in range(3):
        x=k*(23+6*i);z=-52+i*16
        bone([(x,z+10,6,8,0),(x+k*5,z-2,4,5,0),(x+k*3,z-21+i*3,.2,.2,0)],ivory,3)
for side in [-1,1]:
    bone([(0,99,.3,3,side*10),(0,61,14,12,side*16),(0,16,11,11,side*22),(0,-19,6,9,side*17),(0,-69,.2,1,side*14)],ivory)
    bone([(0,-10,.4,1,side*19),(0,-56,8,2,side*15),(0,-95,3,2,side*7)],11)
    for k in [-1,1]:
        # Recessed, slanted orbits, dark inner lip, raised rim, weathered temples.
        rows=[]
        for r,d in [(1.44,11),(1.18,24),(1.04,30),(.88,27),(.72,21),(.55,18),(.05,18)]:
            row=[]
            for i in range(12):
                t=i*pi/6
                row.append(pt(k*(28+20*r*cos(t)),4+r*(17*sin(t)+8*cos(t)),side*(d+2*sin(t))))
            rows.append(row)
        # Annulus strips with independent pigments. Open center behind the iris.
        for i,c in enumerate([14,12,15,13,11,6]):
            faces=[(j,(j+1)%12,(j+1)%12+12,j+12) for j in range(12)]
            add(rows[i]+rows[i+1],faces,c,True)
        bone([(k*5,15,.4,2,side*30),(k*22,27,7,7,side*29),(k*42,37,9,8,side*24),(k*55,67,.3,.4,side*9)],ivory)
        bone([(k*52,8,6,8,side*11),(k*39,-14,9,6,side*18),(k*18,-32,6,7,side*19),(k*8,-87,.5,.6,side*12)],ivory)
        for i in range(3):
            z=62-i*14;u=k*(9+5*i)
            pipe([(*pt(u,z,side*26),1.2),(*pt(u+k*4,z-6,side*27),.7),(*pt(u+k*3,z-14,side*28),.16)],13,3,1)
        group('Eyes')
        ball(*pt(k*28,4,side*23),12,8,11,7,8,4)
        ball(*pt(k*28,4,side*28),6,3,8,8,7,4)
        group('Frame')
# Cant only the skull toward the bearer so the orbits survive foreshortening.
a=.67
for part,first in [('Frame',start),('Eyes',0)]:
    v=parts[part][0]
    for j in range(first,len(v)):
        x,y,z=v[j];z-=817
        v[j]=(96+(x+63)*1.14,1.08*(y*cos(a)-z*sin(a)),858+1.08*(z*cos(a)+y*sin(a)))
save('carrionDebt',gripY=-.114)
