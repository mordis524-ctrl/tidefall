"""Shared Blender lofts and skeletons. Run individual piece scripts from the repo root."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
import paint
from forge import *
from mathutils import Euler

HERE=OUT/'shore'
HERE.mkdir(exist_ok=True)
ramps.update({
 'cedar':'261331 4c1935 883231 af5431 d37938 f5be71',
 'salt':'391d45 77404b 9f6048 c7814c e6a862 ffd890',
 'lagoon':'171333 19205a 134274 087f90 24c3b1 adf9cb',
 'linen':'471e43 813244 b45637 dc9054 f6c782 ffe9ba',
 'berry':'270e3d 591044 a11949 d62d42 fb6644 ffcd75',
 'depth':'0e0925 161039 221c51 2c3273 494997 797cbe'
})
bones={'body':((0,0,0),None)}
def joint(name='body',pivot=None,parent='body'):
    if pivot is not None:bones[name]=(pivot,parent)
    paint.joint=name

def box(at,d,k='cedar',bevel=.025,rot=(0,0,0),v=.55):
    a,b,c=[x/2 for x in d]
    mat=Euler(rot).to_matrix()
    e=min(bevel,a*.58,b*.58,c*.58)
    rows=[]
    for h,t,l in [(-b,e,-.32),(-b+e,0,-.18),(b-e,0,.015),(b,e,.28)]:
        row=[]
        for i,(x,z) in enumerate([(-a+e,c-t),(a-e,c-t),(a-t,c-e),(a-t,-c+e),(a-e,-c+t),(-a+e,-c+t),(-a+t,-c+e),(-a+t,c-e)]):
            row.append((tuple(Vector(at)+mat@Vector((x,h,z))),v+l+.06*cos(i*1.4),.05+.9*(x+a)/(2*a)))
        rows.append(row)
    loft(rows,k,False)

def rod(a,b,r,k='gold',n=7,r2=None,light=.55):
    sweep([(*a,r),(*b,r if r2 is None else r2)],k,n,light=light)

def hoop(x,y,z,r,w,k='gold',n=14,ratio=1,axis='y',sides=5):
    path=[]
    for i in range(n+1):
        a=i*tau/n
        dx,dz=r*sin(a),ratio*r*cos(a)
        path.append((x+dx,y+(dz if axis=='z' else 0),z+(dz if axis=='y' else 0),w))
    sweep(path,k,sides)

def stud(x,y,z,r,k='gold'):
    ball(x,y,z,r,r,r,k,7,4,.59)

def star(x,y,z,r,k='gold',plane='y',n=4,tilt=0):
    rim=[]
    for i in range(n*2):
        a=pi*i/n+tilt
        u=r*(.4 if i%2 else 1)
        p,q=sin(a)*u,cos(a)*u
        rim.append((x+p,y,z+q) if plane=='y' else (x+p,y+q,z))
    for i,p in enumerate(rim):
        for s in [-1,1]:
            tip=(x,y+s*.32*r,z) if plane=='y' else (x,y,z+s*.32*r)
            face([rim[i-1],p,tip],k,[.42,.8,.98 if i%2 else .65])

def lantern(x,y,z,s=1):
    def shape(prof,k):
        turn([(a*s,b*s,l) for a,b,l in prof],k,10,(x,y,z))
    shape([(-.31,.045,.3),(-.24,.19,.4),(-.18,.2,.86),(.18,.2,.4),(.22,.255,.8),(.3,.12,.54),(.38,.055,.8)],'depth')
    # Replace the middle of the enamel housing with luminous glass.
    shape([(-.19,.191,.6),(-.12,.23,.7),(.11,.23,.8),(.18,.196,.7)],shine((1,.37,.035),1.36,'Honey'))
    for h,r in [(-.19,.215),(.19,.255),(.32,.105)]:
        shape([(h-.034,r*.9,.22),(h,r,.83),(h+.032,r*.91,.64)],'gold')
    for i in range(5):
        a=i*tau/5
        sweep([(x+s*r*sin(a),y+s*h,z+s*r*cos(a),s*.019) for h,r in [(-.2,.19),(0,.245),(.2,.21)]],'gold',5)
    hoop(x,y+.405*s,z,.07*s,.019*s,'gold',9,axis='z')

def coil(x,y,z,r):
    sweep([(x+r*(.34+.66*i/44)*sin(i*.48),y+.008*sin(i*.35),z+r*(.34+.66*i/44)*cos(i*.48),.101*r) for i in range(45)],'linen',5)

def xyz(p):
    x,y,z=p
    return Vector((x,-z,y))

def finish_shore(name,clips=None,motion=None,weights=None):
    objects=assemble()
    if clips:
        rig=bpy.data.armatures.new(name)
        arm=bpy.data.objects.new(name,rig)
        bpy.context.collection.objects.link(arm)
        scene=bpy.context.scene
        scene.render.fps=16
        bpy.context.view_layer.objects.active=arm
        bpy.ops.object.mode_set(mode='EDIT')
        for key,(pivot,parent) in bones.items():
            bone=rig.edit_bones.new(key)
            bone.head=xyz(pivot)
            bone.tail=bone.head+Vector((0,.1,0))
            if parent:bone.parent=rig.edit_bones[parent]
        bpy.ops.object.mode_set(mode='OBJECT')
        for key,ob in objects.items():
            mapping={k:ob.vertex_groups.new(name=k) for k in bones}
            for v in ob.data.vertices:
                x,z,y=v.co
                wt=weights(key,x,y,-z) if weights else None
                for k,f in (wt or {key:1}).items():
                    if f>0:mapping[k].add([v.index],float(f),'REPLACE')
            ob.select_set(True)
        bpy.context.view_layer.objects.active=objects['body']
        bpy.ops.object.join()
        mesh=objects['body']
        mesh.parent=arm
        mesh.modifiers.new('Tide','ARMATURE').object=arm
        ad=arm.animation_data_create()
        for clip,(duration,loop) in clips.items():
            act=bpy.data.actions.new(clip)
            ad.action=act
            frames=round(duration*16)
            assert frames==duration*16
            for f in range(frames+1):
                pose=motion(clip,f/frames)
                for k,p in arm.pose.bones.items():
                    angles,offset,scale=(list(pose.get(k,()))+[None]*3)[:3]
                    p.rotation_quaternion=Euler(xyz(angles or (0,0,0)),'XYZ').to_quaternion()
                    p.location=xyz(offset or (0,0,0))
                    sx,sy,sz=scale or (1,1,1)
                    p.scale=(sx,sz,sy)
                    for prop in ['rotation_quaternion','location','scale']:
                        p.keyframe_insert(data_path=prop,frame=f)
            ad.action=None
            track=ad.nla_tracks.new()
            track.name=clip
            track.strips.new(clip,0,act)
            track.mute=True
        for p in arm.pose.bones:p.matrix_basis.identity()
        scene.frame_set(0)
        (HERE/(name+'.json')).write_text(json.dumps({'clips':{k:{'seconds':d,'loop':loop} for k,(d,loop) in clips.items()}},indent=2)+'\n')
    save('shore/'+name,bool(clips))
