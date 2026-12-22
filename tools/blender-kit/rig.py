import sys,pickle
from scene import *
from anim import BONES,PIV,PAR,ORDER,WEEDS
R=pickle.load(open(W_+'anim.pkl','rb'))
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def rig(ob,inst,anims=R):
    s=bpy.context.scene;s.render.fps=30;ad=bpy.data.armatures.new('CrabRig');ar=bpy.data.objects.new('CrabRig',ad);s.collection.objects.link(ar);bpy.context.view_layer.objects.active=ar
    bpy.ops.object.mode_set(mode='EDIT')
    for n,p,v in BONES:
        b=ad.edit_bones.new(n);b.head=v;b.tail=(v[0],v[1]+.12,v[2]);b.roll=0
        if p: b.parent=ad.edit_bones[p]
    bpy.ops.object.mode_set(mode='OBJECT')
    vg={n:ob.vertex_groups.new(name=n) for n in ORDER}
    for n,b,a,z,t in inst:
        ix=list(range(a,z))
        if isinstance(b,str): vg[b].add(ix,1.,'REPLACE');continue
        nm=('weed_'+b[1]) if b[0]=='weed' else ('ant_'+b[1]);base=b[2];w2=ss(.32,.68,t);w0=ss(.14,.0,t) if b[0]=='weed' else 0*t;w1=1-w2-w0
        for i,(x0,x1,x2) in enumerate(zip(w0,w1,w2)):
            for g,x in((base,x0),(nm+'_1',x1),(nm+'_2',x2)):
                if x>.004: vg[g].add([a+i],float(x),'REPLACE')
    ob.parent=ar;m=ob.modifiers.new('rig','ARMATURE');m.object=ar
    rest={b.name:np.array(b.matrix_local) for b in ad.bones};acts={}
    ar.animation_data_create()
    for an,fr in anims.items():
        act=bpy.data.actions.new(an);act.use_fake_user=True;ar.animation_data.action=act;last={}
        for f,D in enumerate(fr):
            for n in ORDER:
                pb=ar.pose.bones[n];pb.rotation_mode='QUATERNION'
                P=D[n]@rest[n];p=PAR[n]
                B=np.linalg.inv(rest[n])@P if p is None else np.linalg.inv(np.linalg.inv(rest[p])@rest[n])@np.linalg.inv(D[p]@rest[p])@P
                q=Matrix(B.tolist()).to_quaternion()
                if n in last and last[n].dot(q)<0: q.negate()
                last[n]=q.copy();pb.rotation_quaternion=q
                if n!='root': pb.keyframe_insert('rotation_quaternion',frame=f)
                if n=='body': pb.location=B[:3,3];pb.keyframe_insert('location',frame=f)
        acts[an]=act
    return ar,acts
def play(ar,act): ar.animation_data.action=act;ar.animation_data.action_slot=act.slots[0]
