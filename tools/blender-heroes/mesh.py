"""Blender modelling helpers. Artist coordinates are millimetres, +Y up, +Z forward.
Write Blender loop normals and weights against the unmodified source bind matrices."""
import bpy, numpy as np, struct, json, io
from math import *
from pathlib import Path
from mathutils import Vector as V
from PIL import Image

root=Path(__file__).resolve().parents[2]
out=root/'assets/models/blender/heroes/mage.glb'
out.parent.mkdir(exist_ok=True,parents=True)
src=(root/'assets/models/hero_summoner.glb').read_bytes()
length=struct.unpack_from('<I',src,12)[0]
rig=json.loads(src[20:20+length])
acc=rig['accessors'][rig['skins'][0]['inverseBindMatrices']]
offset=28+length+rig['bufferViews'][acc['bufferView']].get('byteOffset',0)+acc.get('byteOffset',0)
bind=np.frombuffer(src,dtype='<f',offset=offset,count=acc['count']*16).reshape(-1,4,4)
bones=[rig['nodes'][i]['name'].removeprefix('mixamorig:') for i in rig['skins'][0]['joints']]
joint={k:V(p*1000) for k,p in zip(bones,np.linalg.inv(bind)[:,3,:3])}
verts=[]; faces=[]; weights=[]; uv=[]; materials=[]
def vertex(p,w,t):
    i=len(verts)
    verts.append((p[0]/1000,-p[2]/1000,p[1]/1000))
    weights.append({w:1} if isinstance(w,str) else w)
    uv.append((t[0]/1024,1-t[1]/1024))
    return i

def quad(a,b,c,d,mat=0,rev=False):
    faces.append((d,c,b,a) if rev else (a,b,c,d))
    materials.append(mat)

def bridge(first,second,mat=0,rev=False):
    for a,b,c,d in zip(first,first[1:],second[1:],second):
        quad(a,b,c,d,mat,rev)

def blend(a,b,t):
    t=max(0,min(1,t))
    return {a:1-t,b:t}

def sweep(points,n,box,axis=(1,0,0),gold=0):
    """Sweep elliptical sections along a path with parallel transported frames."""
    u=V(axis)
    last=None
    for i,(pos,rx,rz,w) in enumerate(points):
        d=(points[min(i+1,len(points)-1)][0]-points[max(0,i-1)][0]).normalized()
        u=(u-u.dot(d)*d).normalized()
        v=u.cross(d)
        row=[]
        for k in range(n+1):
            a=tau*k/n
            p=pos+rx*sin(a)*u+rz*cos(a)*v
            row.append(vertex(p,w,(box[0]+box[2]*k/n,box[1]+box[3]*i/(len(points)-1))))
        if last: bridge(last,row,int(gold and i>=gold))
        last=row

def build(im):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    mesh=bpy.data.meshes.new('Comet')
    mesh.from_pydata(verts,[],faces)
    ob=bpy.data.objects.new('Mage',mesh)
    bpy.context.collection.objects.link(ob)
    for name in bones: ob.vertex_groups.new(name='mixamorig:'+name if not name.startswith('Bone_') else name)
    for i,w in enumerate(weights):
        for name,val in w.items():
            if val>0: ob.vertex_groups[bones.index(name)].add([i],val,'REPLACE')
    layer=mesh.uv_layers.new()
    for name in ('Night sky','Sunfire'): mesh.materials.append(bpy.data.materials.new(name))
    for f,slot in zip(mesh.polygons,materials):
        f.material_index=slot
        f.use_smooth=True
        for l in f.loop_indices: mesh.uv_layers[0].data[l].uv=uv[mesh.loops[l].vertex_index]
    # Weld coincident seam normals without merging vertices on separate UV islands.
    mesh.update()
    from collections import defaultdict
    sums=defaultdict(lambda:V((0,0,0)))
    key=lambda v:tuple(round(x,6) for x in v.co)
    for v in mesh.vertices: sums[key(v)]+=v.normal
    mesh.normals_split_custom_set_from_vertices([sums[key(v)].normalized() for v in mesh.vertices])
    mesh.calc_loop_triangles()
    data=bytearray()
    doc=dict(asset={'version':'2.0','generator':'Blender / Tidefall'},nodes=rig['nodes'],skins=rig['skins'],
             scenes=rig['scenes'],scene=0,bufferViews=[],accessors=[],meshes=[{'name':'Comet','primitives':[]}])
    def block(buf):
        start=len(data)
        data.extend(buf)
        data.extend(bytes(-len(data)%4))
        doc['bufferViews'].append(dict(buffer=0,byteOffset=start,byteLength=len(buf)))
        return len(doc['bufferViews'])-1
    def array(a,kind='VEC3',dtype='<f',bounds=False):
        arr=np.array(a,dtype=dtype)
        field=dict(bufferView=block(arr.tobytes()),count=len(a),type=kind,
                   componentType={'<f':5126,'<H':5123,'B':5121}[dtype])
        if bounds: field.update(min=arr.min(0).tolist(),max=arr.max(0).tolist())
        doc['accessors'].append(field)
        return len(doc['accessors'])-1
    doc['skins'][0]['inverseBindMatrices']=array(bind,'MAT4')
    for slot in range(2):
        indices=[]; pos=[]; normals=[]; tex=[]; ids=[]; wt=[]; seen={}
        for tri in mesh.loop_triangles:
            if tri.material_index!=slot: continue
            for l in tri.loops:
                idx=mesh.loops[l].vertex_index
                if idx not in seen:
                    seen[idx]=len(pos)
                    v=mesh.vertices[idx]
                    x,y,z=v.co
                    pos.append([x,z,-y])
                    x,y,z=mesh.corner_normals[l].vector
                    normals.append([x,z,-y])
                    u,t=uv[idx]
                    tex.append([u,1-t])
                    groups=[(g.group,g.weight) for g in v.groups]
                    assert 1<=len(groups)<=4
                    ids.append([i for i,w in groups]+[0]*(4-len(groups)))
                    wt.append([w/sum(x[1] for x in groups) for i,w in groups]+[0]*(4-len(groups)))
                indices.append(seen[idx])
        attrs=dict(POSITION=array(pos,bounds=True),NORMAL=array(normals),TEXCOORD_0=array(tex,'VEC2'),
                   JOINTS_0=array(ids,'VEC4','B'),WEIGHTS_0=array(wt,'VEC4'))
        doc['meshes'][0]['primitives'].append(dict(material=slot,attributes=attrs,indices=array(indices,'SCALAR','<H')))
    buf=io.BytesIO()
    im.save(buf,'WEBP',quality=96,method=6)
    doc.update(images=[dict(mimeType='image/webp',bufferView=block(buf.getvalue()))],
               textures=[dict(extensions={'EXT_texture_webp':{'source':0}})],
               extensionsUsed=['EXT_texture_webp'],extensionsRequired=['EXT_texture_webp'],
               materials=[dict(name='Night sky',pbrMetallicRoughness=dict(baseColorTexture={'index':0},metallicFactor=0)),
                          dict(name='Sunfire',emissiveFactor=[1,.48,.075],
                               pbrMetallicRoughness=dict(baseColorFactor=[.94,.48,.055,1],metallicFactor=0))],
               buffers=[dict(byteLength=len(data))])
    js=json.dumps(doc,separators=(',',':')).encode()
    js+=b' '*(-len(js)%4)
    out.write_bytes(struct.pack('<4sIII4s',b'glTF',2,28+len(js)+len(data),len(js),b'JSON')+js+
                    struct.pack('<I4s',len(data),b'BIN\0')+data)
    print(len(mesh.loop_triangles),'triangles',out.stat().st_size,'bytes')
