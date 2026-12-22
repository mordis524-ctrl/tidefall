"""Blender 4.3. Coordinates in game orientation, x right, y up, z towards viewer.
Map value and brush direction to narrow ramps in a single hand-coloured atlas.
"""
import bpy, bmesh, os, sys, math, random, json, struct
import numpy as np
from math import sin,cos,pi,tau,sqrt
from mathutils import Vector
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
OUT=ROOT/'assets/models/blender'
bpy.ops.wm.read_factory_settings(use_empty=True)
ramps={
 'rock':'231939 413361 694f81 9b7e9a d3a18d ffd5ac',
 'gem':'151515 3a3a3a 656565 ababab dddddd ffffff',
 'gold':'481932 832834 be561d e78d22 ffc44d ffe9a3',
 'steel':'161845 283878 456abe 79a8e2 bad9f2 fce9cf',
 'teal':'101d42 13336b 066291 0da5af 4ee5d1 f4ffcc',
 'rose':'35143c 741855 b32160 ee4370 ff9184 ffe6b6',
 'violet':'1f1146 451578 6e30b3 a662e5 e39df1 ffe2cf',
 'wood':'30132f 5e2036 8d3730 c06037 e69852 ffd689',
 'green':'142041 14405e 18756d 58b866 a7de54 fff2a0',
 'fire':'491436 922044 d53926 ff691a ffa52e ffe5a3',
 'ink':'100e2b 1c123a 241f50 313677 4568a0 839ccd',
 'cream':'482449 794258 c17559 dca679 ffd898 fff4dd'
}
glow={}
groups={}
joint='body'
def face(points,palette,values=.6,brush=None,smooth=False):
    if isinstance(values,(int,float)): values=[values]*len(points)
    if brush is None: brush=[.22,.27,.78,.73][:len(points)]
    groups.setdefault(joint,[]).append((points,palette,values,brush,smooth))

def atlas(used,small):
    # Fine broken highlights and broad diagonal brush strokes drawn across each ramp.
    w,h=(256,256) if small else (1024,1024)
    yy,xx=np.mgrid[:h,:w]
    u=xx/(w-1)
    arr=np.ones((h,w,4),np.float32)
    rng=np.random.default_rng(12)
    for i,key in enumerate(used):
        idx=np.where((yy[:,0]*len(used)//h)==i)[0]
        x=u[idx]; y=yy[idx]*len(used)/h-i
        t=y*33+x*14+np.sin(x*9+y*8)*.7
        dabs=np.sin(t)*np.sin(29*x+2*y)+.5*np.cos(t*2.5)+.25*np.sin(7*t)
        v=np.clip(x+.016*dabs+.004*rng.standard_normal(x.shape),0,1)
        rgb=np.array([list(bytes.fromhex(s)) for s in ramps[key].split()])/255
        for c in range(3):
            arr[idx,:,c]=np.interp(v,np.linspace(0,1,len(rgb)),rgb[:,c])
    img=bpy.data.images.new('Dusk',w,h,alpha=False)
    img.colorspace_settings.name='sRGB'
    img.pixels.foreach_set(arr.ravel())
    img.pack()
    return img

def assemble(scale=1,offset=0,small=False):
    used=sorted({f[1] for g in groups.values() for f in g}-glow.keys())
    pic=atlas(used,small)
    mats={}
    def mat(name):
        if name in mats:return mats[name]
        m=bpy.data.materials.new(name);m.use_nodes=True
        tree=m.node_tree;bs=tree.nodes['Principled BSDF']
        if name in glow:
            rgb,strength=glow[name]
            bs.inputs['Base Color'].default_value=(*[c*.27 for c in rgb],1)
            bs.inputs['Emission Color'].default_value=(*rgb,1)
            bs.inputs['Emission Strength'].default_value=strength
        else:
            t=tree.nodes.new('ShaderNodeTexImage');t.image=pic
            tree.links.new(t.outputs[0],bs.inputs['Base Color'])
        mats[name]=m
        return m
    objs={}
    for name,parts in groups.items():
        pts=[];faces=[];uvs=[];which=[];smooth=[]
        for ps,k,vals,bs,sm in parts:
            faces.append(tuple(range(len(pts),len(pts)+len(ps))))
            pts.extend((x*scale,-z*scale,(y-offset)*scale) for x,y,z in ps)
            which.append(k if k in glow else ('Crystal' if k=='gem' else 'Setting' if small else 'Paint'))
            smooth.append(sm)
            row=used.index(k) if k in used else 0
            uvs.extend((max(.008,min(.992,v)),(row+.12+.76*b)/len(used)) for v,b in zip(vals,bs))
        mesh=bpy.data.meshes.new(name);mesh.from_pydata(pts,[],faces)
        ob=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(ob);objs[name]=ob
        layer=mesh.uv_layers.new()
        layer.data.foreach_set('uv',np.array(uvs,dtype='f').ravel())
        keys=list(dict.fromkeys(which))
        for k in keys:mesh.materials.append(mat(k))
        for p,k,sm in zip(mesh.polygons,which,smooth):
            p.material_index=keys.index(k);p.use_smooth=sm
        bm=bmesh.new();bm.from_mesh(mesh)
        bmesh.ops.remove_doubles(bm,verts=list(bm.verts),dist=.000001)
        bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
        bm.to_mesh(mesh);bm.free();mesh.update()
    return objs

def save(name,animated=False):
    path=OUT/(name+'.glb')
    bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',export_yup=True,
        export_image_format='WEBP',export_image_quality=88,export_animations=animated,
        export_animation_mode='NLA_TRACKS',export_force_sampling=True)
    data=path.read_bytes()
    j=json.loads(data[20:20+struct.unpack_from('<I',data,12)[0]])
    triangles=sum(j['accessors'][p['indices']]['count']//3 for m in j['meshes'] for p in m['primitives'])
    print(name,triangles,'triangles',len(data),'bytes',j['images'][0]['mimeType'],[a['name'] for a in j.get('animations',[])])
