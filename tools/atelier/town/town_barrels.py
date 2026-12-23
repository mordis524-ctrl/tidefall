import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
from village import *

# The third, shorter barrel sits forward so the apples show between both lids.
for i in [-1,0,1]:
    x=.871*i
    z=-.181 if i else .219
    h=1.56 if i==-1 else 1.448 if i else 1.142
    r=.484 if i else .421
    turn([(0,.84*r,.174),(.216*h,.951*r,.341),(.52*h,r,.514),(.86*h,.941*r,.61),
          (h,.849*r,.742),(h,.749*r,.452),(h-.091,.736*r,.213)],'cedar',12,(x,0,z),sm=False)
    for j in range(0,12,2):
        a=j*pi/6
        sweep([(x+sin(a)*d*r,h*t,z+cos(a)*d*r,.012) for t,d in
               [(.016,.848),(.229,.954),(.521,1),(.86,.941),(.994,.862)]],'cedar',4,light=.23)
    for t in [.159,.853]:
        rim(x,h*t,z,r*.991,.129,'depth',12)
        for j in [-1,1]:stud(x+.678*j*r,h*t,z+r*(.991-.297*abs(j)),.026,'brass')
    if i:
        turn([(0,.383,.311),(.036,.371,.694)],'salt',12,(x,h-.043,z))
        for t in [-1,0,1]:
            rod((x-.339+t*t*.066,h-.006,z+.173*t),(x+.339-t*t*.066,h-.006,z+.173*t),.011,'cedar',4)
        stud(x-.193,h-.024,z+.084,.024,'brass')
    else:
        for j in range(10):
            a=j*2.4
            w=.281 if j<7 else .107
            u,v=x+w*cos(a),z+w*sin(a)
            y=h+.026+.166*(j>=7)+.022*sin(j)
            ball(u,y,v,.134,.138,.134,'berry' if j!=4 else 'green',7,4,.516)
            rod((u,y+.111,v),(u+.026,y+.174,v),.013,'cedar',4)
            sweep([(u,y+.124,v,.017),(u+.081,y+.154,v,.044),(u+.123,y+.139,v,.006)],'green',4)
sprig(-.606,.249,.219)
patch(.618,.297,.184)
groups['body']=[([(x,max(0,y),z) for x,y,z in ps],*rest) for ps,*rest in groups['body']]
finish('town_barrels',[0,1.237],[[0,0,2.721,1.289]])
