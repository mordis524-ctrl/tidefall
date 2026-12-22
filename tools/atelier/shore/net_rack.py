import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from harbor import *

# A net with a loose belly and a cord weighted with cork floats.
def knot(u,v):
    return (2.64*(u-.5)*(.82+.18*v),.47+1.59*v-.36*sin(pi*u),.685-.72*v+.13*sin(6*u+2*v))
for s in [-1,1]:
    x=s*1.284
    sweep([(x,.0,0,.176),(x,.62,.031,.124),(x,1.48,.015,.139),(x,2.29,0,.124)],'cedar',9)
    rod((x,.04,.659),(x,1.2,0),.083,'salt')
    rod((x,.04,-.43),(x,1.3,0),.073,'cedar')
    for h in [1.87,1.964,2.05,2.155]:
        turn([(h-.047,.15,.3),(h,.172,.67),(h+.05,.157,.83)],'linen' if h<2.1 else 'lagoon',8,(x,0,0))
    for z in [.58,.19,-.26]:
        ball(x+s*.12,.118,z,.21,.122,.19,'rock',7,4)
rod((-1.57,2.005,0),(1.57,2.005,0),.106,'salt',9)
for direction in [1,-1]:
    for origin in range(-5,10):
        line=[]
        for j in range(6):
            u=(origin+j)/9
            if 0<=u<=1:line.append((*knot(u if direction==1 else 1-u,j/5),.021))
        if len(line)>1:sweep(line,'lagoon',4)
for v in [0,1]:
    sweep([(*knot(i/9,v),.037) for i in range(10)],'linen',6)
for u in [0,1]:
    sweep([(*knot(u,i/5),.035) for i in range(6)],'linen',5)
for i in range(1,9):
    x,y,z=knot(i/9,1)
    ball(x,y,z,.099,.14,.105,'berry' if i%2 else 'gold',8,4)
for u in [.22,.74]:
    x,y,z=knot(u,.52)
    star(x,y,z+.06,.208,'fire','z',5,.4)
coil(-.884,.06,.87,.28)
for x in [-.934,.909]:
    sweep([(x,1.84,.05,.026),(x,2.03,.126,.03),(x,2.126,0,.03),(x,1.96,-.114,.027)],'linen',6)
for i in range(4):
    x=1.25+.14*i
    sweep([(x,.08,.55,.041),(x-.057,.32,.64,.104),(x+.075,.65-i*.083,.58,.054),(x,.79-i*.088,.52,.006)],'green',6,.41)
# Set the lowest point of the resting prop on the sand.
base=min(p[1] for pts,*_ in groups['body'] for p in pts)
groups['body']=[([(x,y-base,z) for x,y,z in pts],*rest) for pts,*rest in groups['body']]
finish_shore('net_rack')
