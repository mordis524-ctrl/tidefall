"""Tidefall armory. Coordinates in thousandths of a weapon, pommel at z=0.
The material atlas is baked directly into pixels. No procedural nodes at runtime.
Run from this folder with blender -b -P pulse.py (etc)."""
import bpy,bmesh,math,os,random
from math import sin,cos,pi
from mathutils import Vector
import numpy as np
from pathlib import Path
root=Path(__file__).resolve().parents[4]
out=root/'assets/models/armory'
out.mkdir(parents=True,exist_ok=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
random.seed(23)
# base sRGB, perceptual roughness, metallic, glow
swatches=[
('252232',.47,.91,'000000'),('61576a',.34,.91,'000000'),('a59b98',.27,.94,'000000'),('e6e8f3',.23,.90,'000000'),
('3a2623',.78,.04,'000000'),('a87041',.35,.86,'000000'),('35121c',.38,.14,'29010a'),('86142b',.34,.15,'ad0015'),
('8d091b',.32,.1,'ff0414'),('312d36',.55,.65,'000000'),('825443',.39,.83,'000000'),('15101a',.79,.03,'000000'),
('d6c38f',.61,.03,'000000'),('97825b',.68,.04,'000000'),('b39b7b',.57,.1,'000000'),('fff2cc',.49,.04,'000000')]
parts={}; part='Steel'
def rgb(s):return np.array(list(bytes.fromhex(s)))
def atlas(name):
    rng=np.random.default_rng(391)
    N=512; a=np.zeros((4,N,N,4));a[:,:,:,3]=255
    y,x=np.indices((128,128))
    def field(n,m):
        h=rng.standard_normal((n,m))
        u=x*m/128;v=y*n/128
        l=u.astype(int);k=v.astype(int);u-=l;v-=k
        return sum(h[(k+j)%n,(l+i)%m]*(u if i else 1-u)*(v if j else 1-v) for i in range(2) for j in range(2))
    for i,(base,r,m,e) in enumerate(swatches):
        t=a[:,128*(i//4):128*(i//4+1),128*(i%4):128*(i%4+1)]
        dust=field(128,128); age=field(7,7)+.7*field(19,19)+.4*field(54,54)
        grind=field(6,118); score=np.maximum(0,np.cos(x*.4+y*.61+field(3,3)*.5)-.984)*30
        relief=.42*dust+.62*grind+.23*age-score
        if m<.3:relief=.7*dust+.85*age+np.minimum(dust+1.6,0)*4
        fade=(.052*age+.033*relief+.013*dust)*(1 if m>.7 else 1.6)
        if name=="carrionDebt" and i>=12:
            # Dark pores, sutures and ochre stains in the ivory tiles only.
            crack=np.exp(-abs(field(5,6)+.08*field(24,24))*37)
            pits=np.clip((-dust-1.65)*.55,0,.67)
            fade+=.14*age-.7*crack-pits-.075
            relief-=crack*6+pits*8
        if i==3:fade*=.44
        t[0,:,:,:3]=rgb(base)*(1+fade[:,:,None])
        t[1,:,:,0]=255;t[1,:,:,1]=255*r+fade*92;t[1,:,:,2]=m*255
        t[2,:,:,:3]=rgb(e)*np.clip(1+fade[:,:,None]*.75,.45,1.1)
        dy,dx=np.gradient(relief)
        t[3,:,:,0]=128-8*dx;t[3,:,:,1]=128-8*dy;t[3,:,:,2]=254
    mat=bpy.data.materials.new(name);mat.use_nodes=True
    tree=mat.node_tree; shader=tree.nodes.get('Principled BSDF')
    def wire(f,o,b,i):tree.links.new(f.outputs[o],b.inputs[i])
    for i,k in enumerate(['Pigment','RoughMetal','Light','Hammer']):
        img=bpy.data.images.new(name+k,N,N,alpha=False)
        img.colorspace_settings.name='Non-Color' if i in (1,3) else 'sRGB'
        img.pixels.foreach_set((a[i].clip(0,255)/255).astype('f').ravel())
        img.pack()
        tex=tree.nodes.new('ShaderNodeTexImage');tex.image=img;tex.location=(-720,300-i*320)
        if i==1:
            s=tree.nodes.new('ShaderNodeSeparateColor');s.location=(-390,30)
            wire(tex,0,s,0);wire(s,1,shader,'Roughness');wire(s,2,shader,'Metallic')
        elif i==3:
            s=tree.nodes.new('ShaderNodeNormalMap');s.location=(-390,-520)
            wire(tex,0,s,1);wire(s,0,shader,'Normal')
        else:wire(tex,0,shader,'Base Color' if not i else 'Emission Color')
    shader.inputs['Emission Strength'].default_value=1
    return mat
def group(n):
    global part
    part=n
def add(v,f,p,smooth=False):
    V,F,P,S=parts.setdefault(part,([],[],[],[]));j=len(V)
    V.extend(v);F.extend([tuple(j+i for i in face) for face in f])
    P.extend(p if isinstance(p,list) else [p]*len(f));S.extend([smooth]*len(f))
def loft(rows,p,smooth=False):
    n=len(rows[0]);f=[];m=[]
    if type(p)==int:p=[p]*n
    for j in range(len(rows)-1):
        for k in range(n):
            i=n*j+k;h=n*j+(k+1)%n
            f.append((i,h,h+n,i+n));m.append(p[k%len(p)])
    z=n*(len(rows)-1)
    add(sum(rows,[]),f+[tuple(reversed(range(n))),tuple(range(z,z+n))],m+[p[0],p[0]],smooth)
def curve(path,res):
    pts=[np.array(p,dtype=float) for p in path]
    for i,(b,c) in enumerate(zip(pts,pts[1:])):
        a,d=pts[max(0,i-1)],pts[min(i+2,len(pts)-1)]
        for j in range(res):
            t=j/res
            yield .5*(2*b+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3)
    yield pts[-1]
# Tapered section perpendicular to a curved spine. x,z,half-width,half-thickness,depth
def blade(path,p=[3,2,1,0,0,1,2,3],res=3,shape=None,smooth=False):
    shape=shape or [(-1,0),(-.80,.52),(-.48,.82),(.32,1),(.96,.46),(.98,-.46),(.32,-1),(-.48,-.82),(-.80,-.52)]
    pts=list(curve(path,res));rows=[]
    for i,(x,z,w,d,*y) in enumerate(pts):
        a=pts[min(i+1,len(pts)-1)]-pts[max(0,i-1)]
        angle=math.atan2(a[0],a[1]);w=max(.14,w);d=max(.14,d)
        rows.append([(x+u*w*cos(angle),(y or [0])[0]+h*d,z-u*w*sin(angle)) for u,h in shape])
    loft(rows,p,smooth)
def pipe(path,p,n=7,res=2,smooth=True):
    pts=list(curve(path,res));rows=[];u=None
    for i,q in enumerate(pts):
        a=Vector((pts[min(i+1,len(pts)-1)]-pts[max(0,i-1)])[:3]).normalized()
        if u is None:u=Vector((1,0,0)) if abs(a.x)<.85 else Vector((0,1,0))
        v=a.cross(u).normalized();u=v.cross(a).normalized()
        rows.append([tuple(Vector(q[:3])+float(max(.12,q[3]))*(u*cos(t*2*pi/n)+v*sin(t*2*pi/n))) for t in range(n)])
    loft(rows,p,smooth)
def ball(x,y,z,w,d,h,p,n=10,k=6,lean=0):
    rows=[]
    for i in range(k+1):
        a=pi*(.01+.98*i/k);rows.append([(x+lean*cos(a)+w*cos(2*pi*j/n)*sin(a),y+d*sin(2*pi*j/n)*sin(a),z+h*cos(a)) for j in range(n)])
    loft(rows,p,True)
def ring(z,r,h,p,n=12):
    pipe([(0,0,z-h*.5,r*.91),(0,0,z-h*.29,r),(0,0,z+h*.29,r),(0,0,z+h*.5,r*.91)],p,n,1,False)
def grip(lo,hi,r=11,collar=12):
    pipe([(0,0,lo,r),(0,0,(lo+hi)*.5,r*.94),(0,0,hi,r)],4,12,1)
    count=round((hi-lo)/14)
    count=max(3,round(count*.8))
    for i in range(count):
        z=lo+(hi-lo)*(i+.5)/count
        rows=[]
        for j,w in [(-.51,.95),(-.24,1.06),(.49,1)]:
            rows.append([(r*w*cos(t*pi/4),r*w*sin(t*pi/4),z+j*(hi-lo)/count+3*cos(t*pi/4)) for t in range(8)])
        loft(rows,4,True)
    for z in (lo,hi):ring(z,r+2.3,9,2,collar);ring(z,r+2.6,3,5,collar)
def save(name,origins={},gripY=None):
    mat=atlas(name)
    count=0
    for label,(v,f,p,s) in parts.items():
        org=Vector(origins.get(label,(0,0,500)))
        mesh=bpy.data.meshes.new(label)
        mesh.from_pydata([(Vector(q)-org)*.001 for q in v],[],f)
        obj=bpy.data.objects.new(label,mesh);bpy.context.collection.objects.link(obj)
        obj.location=(org-Vector((0,0,500)))*.001
        mesh.materials.append(mat)
        uv=mesh.uv_layers.new(name="Smith")
        for face,c,b in zip(mesh.polygons,p,s):
            face.use_smooth=b
            for j in face.loop_indices:
                x,y,z=v[mesh.loops[j].vertex_index]
                # Project into a padded material tile, with each grind running up the blade.
                u=.5+.426*math.sin(.0107*x+.014*y+.0015*z)
                h=.5+.426*math.sin(.011*z-.005*x+.012*y)
                uv.data[j].uv=((c%4+u)*.25,(c//4+h)*.25)
        bm=bmesh.new();bm.from_mesh(mesh);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(mesh);bm.free()
        count+=sum(len(q.vertices)-2 for q in mesh.polygons)
        mesh.update()
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type=='VIEW_3D':
                sp=area.spaces.active;sp.clip_start=.001;sp.region_3d.view_distance=1.57
                sp.region_3d.view_rotation=(.7071,.7071,0,0);sp.region_3d.view_perspective='ORTHO'
                sp.shading.color_type='TEXTURE'
    if gripY is not None:
        marker=bpy.data.objects.new("Grip",None)
        marker.empty_display_type="CIRCLE";marker.empty_display_size=.015
        marker.location.z=gripY;bpy.context.collection.objects.link(marker)
        marker["gripY"]=gripY
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(Path(__file__).parent/(name+'.blend')),compress=True)
    bpy.ops.export_scene.gltf(filepath=str(out/(name+'.glb')),export_format='GLB',export_extras=True,export_animations=False,export_yup=True,export_materials='EXPORT')
    print('TRIS',name,count)
