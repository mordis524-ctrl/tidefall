# real game distance at 1920x1080, cropped: new and old side by side in 4 facings
import sys
from gv import *
n,h,z,old=sys.argv[1],float(sys.argv[2]),sys.argv[3],sys.argv[4];oc=sys.argv[5] if len(sys.argv)>5 else 'run'
with GV(z,1920,1080) as g:
    if old!='-': g.wait(old)
    g.load(n,f'/out/{n}.glb',h)
    for i,y in enumerate((0,.7,-.8,3.1)): g.add(n,x=(i-1.5)*1.9,yaw=y,clip=['idle','running','attack','walking'][i],t=.36)
    if old!='-':
        for i,y in enumerate((0,.7)): g.add(old,x=(i-.5)*1.9,z=2.4,yaw=y,clip=oc)
    g.js('()=>G.game(1)');im=g.shot();cv2.imwrite(f'shots/{n}_dist.jpg',im[330:760,480:1440],[1,92])
