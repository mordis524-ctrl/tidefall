# python3 look.py <name> <height> <zone> [what]  -> shots/<name>_*.jpg
import sys
from gv import *
n,h,z=sys.argv[1],float(sys.argv[2]),sys.argv[3];what=sys.argv[4] if len(sys.argv)>4 else 'turn,clips'
with GV(z,1000,1000) as g:
    print(g.load(n,f'/out/{n}.glb',h));k=h/1.75
    if 'turn' in what:
        ims=[]
        for cam,yaw in(([0,2.3*k,3.6*k],.35),([0,3.5*k,2.9*k],-.3),([0,2.3*k,3.6*k],3.6),([0,1.0*k,3.9*k],1.57)):
            g.js('()=>G.clear()');g.add(n,yaw=yaw,clip='idle',t=.3);g.cam(cam,[0,.85*k,0],34);ims.append(g.shot())
        cv2.imwrite(f'shots/{n}_turn.jpg',np.vstack([np.hstack(ims[:2]),np.hstack(ims[2:])])[::1,::1],[1,88])
    if 'clips' in what:
        rows=[]
        for c in ('idle','walking','running','attack'):
            d=g.js(f"()=>G.MODELS['{n}'].clips['{c}'].duration");r=[]
            for i in range(8):
                g.js('()=>G.clear()');g.add(n,yaw=.55,clip=c,t=d*i/(8 if c!='attack' else 7.01));g.cam([0,2.6*k,4.0*k],[0,.9*k,0],38);r.append(cv2.resize(g.shot(),(330,330),interpolation=cv2.INTER_AREA))
            rows.append(label(np.hstack(r),c,8,24,.7))
        cv2.imwrite(f'shots/{n}_clips.jpg',np.vstack(rows),[1,85])
    if g.err: print(g.err[:4])
