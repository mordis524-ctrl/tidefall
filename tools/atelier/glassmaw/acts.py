import bpy,numpy as np
bpy.ops.wm.open_mainfile(filepath='Glassmaw_v2.blend',use_scripts=False)
arm=bpy.data.objects['Glassmaw'];sc=bpy.context.scene
import pickle
out={}
for a in list(bpy.data.actions):
    arm.animation_data.action=a
    if hasattr(arm.animation_data,'action_slot') and a.slots: arm.animation_data.action_slot=a.slots[0]
    f0,f1=map(int,a.frame_range); fr=[]
    for f in range(f0,f1+1):
        sc.frame_set(f); d={}
        for b in arm.pose.bones:
            l,q,s=b.matrix_basis.decompose(); d[b.name]=(np.array(l),np.array(b.matrix_basis.to_3x3().normalized()),np.array(s))
        fr.append(d)
    out[a.name]=fr
pickle.dump((out,{b.name:(b.parent.name if b.parent else None,tuple(b.head_local)) for b in arm.data.bones}),open('acts.pkl','wb'))
from math import degrees
from mathutils import Matrix
for n,fr in out.items():
    print('##',n,len(fr))
    for b in('Root','Spine','Neck','Skull','Jaw','Tail.1','Eye1','Upper1F','Shin1F','Foot1F','Upper1H'):
        s=[]
        for k in np.linspace(0,len(fr)-1,7).astype(int):
            l,R,sc_=fr[k][b]; e=Matrix(R).to_euler(); s.append(' '.join(f'{x:.2f}' for x in l)+'|'+' '.join(f'{degrees(x):.0f}' for x in e)+('' if abs(sc_-1).max()<.01 else f'|s{sc_.min():.2f}'))
        if any(x!=s[0] for x in s) or s[0]!='0.00 0.00 0.00|0 0 0': print('  ',b,s)
