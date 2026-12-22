"""Rigid plate rig, two-link legs, clip timing and cue sheet for Vesperlock."""
from forge import *
from math import radians as rad,acos,atan2
from vesper_pack import pack
from mathutils import Quaternion,Euler,Matrix

def xyz(p):
    x,y,z=p
    return Vector((x,-z,y))
def rot(x=0,y=0,z=0):
    return Euler((rad(x),-rad(z),rad(y)),'XYZ').to_quaternion()
def rig(objects,bones):
    arm=bpy.data.armatures.new('Vesperlock')
    model=bpy.data.objects.new('ShutGate',arm)
    bpy.context.collection.objects.link(model)
    ctx=bpy.context
    ctx.view_layer.objects.active=model
    bpy.ops.object.mode_set(mode='EDIT')
    for name,(point,parent) in bones.items():
        b=arm.edit_bones.new(name)
        b.head=xyz(point)
        b.tail=b.head+Vector((0,.22,0))
        if parent:b.parent=arm.edit_bones[parent]
    bpy.ops.object.mode_set(mode='OBJECT')
    bpy.ops.object.select_all(action='DESELECT')
    for name,ob in objects.items():
        ob.vertex_groups.new(name=name).add(list(range(len(ob.data.vertices))),1,'REPLACE')
        ob.select_set(True)
    ctx.view_layer.objects.active=ob
    bpy.ops.object.join()
    ob.name='Chancel'
    ob.parent=model
    ob.modifiers.new('Carapace','ARMATURE').object=model
    return model

# Feet are targets in the sagittal plane. Fold the upper leg forward and
# counter-rotate the foot to keep the soles level through the kneel.
def pose(drop=.061,bow=3,turn=0,nod=-6,arm=(-1,13,-23),left=None,right=None,
         span=0,fold=None,step=(0,0),other=(0,0),rise=0,lean=0,roll=0,look=0):
    loc={'Root':xyz((0,rise-drop,lean))}
    q={'Mantle':rot(bow,turn,roll),'Mask':rot(nod,look)}
    for d in [-1,1]:
        k=str(d)
        z,h=step if d<0 else other
        leg=1.58-drop-h
        bend=math.degrees(acos(min(1,math.hypot(leg,z-lean)/1.58)))
        thigh=-bend-math.degrees(atan2(z-lean,leg))
        q['Hip'+k]=rot(thigh)
        q['Knee'+k]=rot(bend*2)
        q['Boot'+k]=rot(-thigh-2*bend)
        swing,out,elbow=(left if d<0 else right) or arm
        q['Arm'+k]=rot(swing,0,d*out)
        q['Claw'+k]=rot(elbow)
        # Fold coordinates denote absolute position while the case clears the body.
        if fold:
            x,y,z,a=fold
            loc['Case'+k]=xyz((d*(x-2.34),y-2.93+drop-rise,z+1.13-lean))
            q['Case'+k]=rot(0,0,d*a)
        else:
            loc['Case'+k]=xyz((d*(.19+max(0,span)*.019),.165+span*.006,-.325))
            # Carry the wing pair with the winding torso, clear of the elbows.
            base=xyz((d*2.34,1.11,-1.13))
            twist=rot(0,turn)
            loc['Case'+k]=twist @ (base+loc['Case'+k])-base
            q['Case'+k]=twist @ rot(0,0,-span*d)
    return q,loc

rest=pose()
sleep=pose(.734,5,0,46,(-33,3,-14),fold=(1.07,2.294,2.412,43))
crack=pose(.734,5,0,41,(-33,3,-14),fold=(1.34,2.353,2.442,43))
unseal=pose(.64,3,0,23,(-33,3,-14),fold=(3.677,2.578,2.18,36))
clear=pose(.431,1,0,5,(-24,0,-12),fold=(3.94,2.7,-.048,32))
spread=pose(.296,-6,0,-6,(-19,6,-26),fold=(3.49,2.98,-1.389,19))
tower=pose(.012,-9,0,-12,(-22,45,-22),span=13)
sag=pose(.458,19,0,22,(-26,18,-26),span=-17)
deep=pose(.537,21,0,27,(-28,19,-27),span=-16)
clips={}
def clip(name,keys,hit,note,loop=False):
    clips[name]=(keys,dict(seconds=keys[-1][0]/24,loop=loop,hit=None if hit is None else hit/24,note=note))
clip('asleep',[(0,sleep),(72,sleep)],None,'Both wings locked. Keep the gate completely still.',True)
clip('wake',[(0,sleep),(10,sleep),(15,crack),(24,crack),(34,unseal),(42,clear),(50,spread),
             (62,tower),(68,pose(.212,9,arm=(-9,22,-31),span=3)),(84,rest)],None,
     'Release the lock, take the doors off their hinges, rise. No contact damage.')
clip('idle',[(0,rest),(17,pose(.102,5,nod=-4,arm=(3,12,-25),span=-4)),
             (42,pose(.027,0,nod=-7,arm=(-3,15,-26),span=4,look=6)),(56,pose(.045,2,look=2)),(72,rest)],
     None,'Wings breathe behind the helmet.',True)
walk=[]
for i in range(13):
    a=i*pi/6
    step=(.389*cos(a),.254*max(0,-sin(a)))
    other=(-.389*cos(a),.254*max(0,sin(a)))
    walk.append((3*i,pose(.115+.046*cos(2*a),7,7*cos(a),-9,
                 left=(18*cos(a),16,-25),right=(-18*cos(a),16,-25),
                 span=3*cos(2*a),step=step,other=other,roll=2*sin(a))))
clip('walk',walk,None,'In place. Two heavy steps every 1.5 seconds.',True)
clip('attack',[(0,rest),(12,pose(.157,-3,-23,3,left=(21,36,-49))),
               (17,pose(.201,-4,-26,6,left=(26,38,-47))),
               (22,pose(.29,14,18,-13,left=(-89,1,-19),lean=.23)),
               (26,pose(.312,18,22,-10,left=(-69,3,-13),lean=.2)),(40,rest)],22,
     'Basic. Draw back the right claw and stab straight through the short lane.')
clip('key_turn',[(0,rest),(14,pose(.16,2,35,-6,right=(-28,63,-68),span=-5)),
                 (22,pose(.218,-3,39,-3,right=(-51,62,-43),span=-6)),
                 (27,pose(.18,8,0,-12,right=(-82,32,-19),span=7)),
                 (30,pose(.191,11,-27,-7,right=(-96,16,-13),span=9)),
                 (36,pose(.267,19,-38,-9,right=(-82,10,-11),span=5)),(54,rest)],30,
     'Q. Shoulder winds outward. Rake across the marked fan with the left talons.')
clip('bar_the_way',[(0,rest),(15,pose(.168,2,arm=(-22,52,-36),span=8)),
                     (23,pose(.099,-8,nod=-6,arm=(-37,68,-56),span=13)),
                     (30,pose(.184,12,nod=-13,arm=(-83,1,-24),span=-14)),
                     (36,pose(.201,15,nod=-7,arm=(-72,1,-22),span=-16)),(57,rest)],30,
     'W. Both arms spread, then snap parallel. The two marked strips close in.')
clip('threshold',[(0,rest),(11,pose(.342,17,nod=6,arm=(-18,28,-33),span=-16)),
                  (18,pose(.043,-2,nod=4,arm=(-70,32,-48),span=11,rise=.63)),
                  (28,pose(.084,1,nod=8,arm=(-121,22,-32),span=14,rise=1.024)),
                  (35,pose(.05,8,nod=-3,arm=(-65,21,-26),span=1,rise=.34)),
                  (38,pose(.422,18,nod=-7,arm=(-24,21,-24),span=-13)),
                  (43,pose(.355,14,nod=-7,arm=(-26,18,-19),span=-9)),(62,rest)],38,
     'E. Jump vertically and strike the marked floor on landing. The clip supplies height.')
clip('last_entry',[(0,rest),(10,spread),(17,clear),(23,unseal),(34,crack),(39,sleep),(48,sleep),
                   (53,unseal),(58,clear),(62,spread),
                   (66,pose(.01,-9,nod=-18,arm=(-58,58,-42),span=16,rise=.13)),(75,tower),(94,rest)],66,
     'R. Become the door, hold, then burst open. The light crosses the arena on frame 66.')
clip('roar',[(0,rest),(11,pose(.247,16,nod=13,arm=(-22,13,-45),span=-8)),
             (18,pose(.018,-12,nod=-24,arm=(-6,49,-49),span=13)),(26,tower),
             (33,pose(.048,-6,nod=-14,arm=(-14,37,-27),span=8)),(51,rest)],None,
     'Head thrown back, wings flung out. No damage.')
clip('stunned',[(0,sag),(21,deep),(42,sag)],None,'Head and shoulders fall forward. Free hits.',True)

def animate(objects,bones):
    model=rig(objects,bones)
    sc=bpy.context.scene
    sc.render.fps=24
    sc.frame_start=0
    sc.frame_end=94
    anim=model.animation_data_create()
    for name,(keys,meta) in clips.items():
        action=bpy.data.actions.new(name)
        anim.action=action
        prev={}
        for t,(turns,moves) in keys:
            for b in model.pose.bones:
                k=b.name
                if k in turns:
                    q=turns[k].copy()
                    if k in prev and prev[k].dot(q)<0:q.negate()
                    prev[k]=q
                    b.rotation_quaternion=q
                    b.keyframe_insert('rotation_quaternion',frame=t)
                if k in ('Root','Case1','Case-1'):
                    b.location=moves[k]
                    b.keyframe_insert('location',frame=t)
        anim.action=None
        track=anim.nla_tracks.new()
        track.name=name
        track.strips.new(name,0,action)
        track.mute=True
    for b in model.pose.bones:b.matrix_basis=Matrix.Identity(4)
    sc.frame_set(0)
    dest=OUT/'bosses/vesperlock.glb'
    bpy.ops.export_scene.gltf(filepath=str(dest),export_format='GLB',export_yup=True,
        export_image_format='WEBP',export_image_quality=84,export_animations=True,
        export_animation_mode='NLA_TRACKS',export_force_sampling=True,export_optimize_animation_size=True)
    pack(dest)
    dest.with_suffix('.json').write_text(json.dumps({'clips':{k:m for k,(_,m) in clips.items()}},indent=2)+'\n')
