from rig import *
import cv2,time
job=sys.argv[1].split(',');sz=int(sys.argv[2]);spp=int(sys.argv[3])
from parts import LAMP
reset();ob,inst=mesh();stage();setup(sz,sz,spp);ar,acts=rig(ob,inst)
loc=(LAMP@np.array([0,0,-.55,1]))[:3];pl=light('POINT',loc,(0,0,0),45,(1,.62,.22),.22)
s=bpy.context.scene
for jb in job:
    an,v,fr=(jb.split(':')+['',''])[:3];camera(*VIEWS[v or 'film']);play(ar,acts[an])
    if fr: L=[int(fr)]
    else: L=range(len(R[an])-(an!='slam'))
    os_=W_+f'film_{an}';import os;os.makedirs(os_,exist_ok=True);t=time.time()
    for f in L:
        s.frame_set(f);pl.location=(R[an][f]['lamp']@np.array([*loc,1]))[:3];p=f'{os_}/{f:03d}.png' if not fr else W_+f'final_{v}.png';s.render.filepath=p;bpy.ops.render.render(write_still=True);bloom(p)
    print(jb,len(L),time.time()-t,flush=True)
