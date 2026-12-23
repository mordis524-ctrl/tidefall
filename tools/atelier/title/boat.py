"""Old Wendell's boat for the far water: the finished wendell_ferry.glb turned into baked paint, and a small seated fisherman."""
import bpy
from kit import *
import kit
from layout import *
from pathlib import Path
SRC=Path(__file__).resolve().parents[3]/'assets/models/blender/shore/wendell_ferry.glb'
def imported():
    """The boat's points, triangles, painted color and glow, bow towards +z, straight from its own file."""
    old=set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=str(SRC)); new=[o for o in bpy.data.objects if o not in old]
    ob=next(o for o in new if o.type=='MESH' and o.name.startswith('body')); me=ob.data; me.calc_loop_triangles(); n=len(me.vertices)
    co=np.zeros(n*3,'f'); me.vertices.foreach_get('co',co); co=co.reshape(-1,3); M=np.array(ob.matrix_world); co=co@M[:3,:3].T+M[:3,3]; V=np.stack([co[:,0],co[:,2],-co[:,1]],1)
    T=np.array([list(t.vertices) for t in me.loop_triangles]); L=np.array([list(t.loops) for t in me.loop_triangles]); mi=np.array([t.material_index for t in me.loop_triangles])
    uv=np.zeros(len(me.loops)*2,'f'); me.uv_layers[0].data.foreach_get('uv',uv); uv=uv.reshape(-1,2)[L].reshape(-1,2)
    im=next(i for i in bpy.data.images if i.name.startswith('Dusk')); w,h=im.size; px=np.zeros(w*h*4,'f'); im.pixels.foreach_get(px); px=px.reshape(h,w,4)
    c=lin(px[np.clip((uv[:,1]*h).astype(int),0,h-1),np.clip((uv[:,0]*w).astype(int),0,w-1),:3]); g=np.repeat(np.array(['Honey' in me.materials[i].name for i in mi]),3)
    c[g]=lin(np.array([1,.75,.35])); V=V[T].reshape(-1,3)
    for o in new: bpy.data.objects.remove(o)
    return V,np.arange(len(V)).reshape(-1,3),c,g.astype(float)
def build():
    p=start('boat'); X,Z=BOAT; S=1.2; yaw=1.02
    with at(X,-.12,Z,yaw,S):
        V,F,c,g=imported(); V=V@stack[-1][:3,:3].T+stack[-1][:3,3]; p.ready=(V,F,c,g); light((.77,1.75,1.67),(1,.55,.2),26,.2)
    with at(X-.25,.52,Z+.1,0,S):      # he faces away over the far side
        lathe([(0,.36,.25),(.16,.42,.4),(.45,.36,.5),(.72,.29,.6),(.9,.17,.65),(.98,.08,.5)],'iron',12,wob=.05)
        with at(0,.98,-.09,0,1,-.25): ball((0,.1,0),.17,'path',.6); lathe([(.12,.42,.25),(.15,.44,.6),(.22,.25,.7),(.4,.14,.85),(.43,.02,.9)],'wood',12)
        for s in (-1,1): tube([(s*.27,.68,0),(s*.36,.42,-.22),(s*.1,.42,-.45)],'iron',.095,6,.5)
        rod=[(.05,.36,-.4),(-.5,1.0,-1.1),(-1.2,1.7,-1.9),(-1.75,1.98,-2.5)]; tube(rod,'wood',.034,5,.7,.014); tube([rod[-1],(-1.8,.8,-2.55),(-1.82,-.35,-2.6)],'trim',.012,3,.9)
    p.places['boat']=[X,0,Z]; p.places['boatLamp']=list(world((0,0,0))+0); 
    M=mat(X,-.12,Z,yaw,S); p.places['boatLamp']=(M@np.array([.77,1.75,1.67,1]))[:3].tolist(); return p
