"""Shared stage for the five zone title pictures (Blender 5.x as a Python module, Cycles on the processor).
Game orientation everywhere: x right, y up, z towards the viewer. The letters stand at z = 0 and the camera frames 16 x 9 units there.
The shapes (towers, rocks, leaves, lanterns) come from tools/atelier/title/kit.py; the letters are built here from font outlines.
See make.py for how to run it."""
import sys,json,math
from pathlib import Path
HERE=Path(__file__).resolve().parent; ROOT=HERE.parents[2]
sys.path.insert(0,str(HERE.parent/'title'))
import bpy, cv2
import numpy as np
from math import *
from mathutils import Vector
import kit
from fontTools.ttLib import TTFont
from fontTools.pens.basePen import BasePen
W0,H0=16.,9.                      # what the camera frames at z = 0
hexc=lambda s:np.array(list(bytes.fromhex(s)),float)/255
lin=kit.lin
def L(s,k=1): return (*(lin(hexc(s))*k),1)
def ramp(v,stops):
    """v 0..1 through sRGB stops [(place, 'hex')]"""
    xs=[a for a,_ in stops]; cs=np.array([hexc(b) for _,b in stops]); return np.stack([np.interp(v,xs,cs[:,i]) for i in range(3)],-1).astype(np.float32)
def even(s): c=s.split(); return [(i/(len(c)-1),q) for i,q in enumerate(c)]
B=lambda p:np.stack([p[...,0],-p[...,2],p[...,1]],-1)         # to Blender
def b(x,y,z): return (x,-z,y)

# ---------------------------------------------------------------- scene
S=None
def guard(limit=1.5):
    """Stops this process by itself before it takes memory away from others (GB)."""
    import threading,time,os
    def watch():
        while True:
            m=int(next(l for l in open('/proc/self/status') if l.startswith('VmRSS')).split()[1])/1e6; guard.top=max(guard.top,m)
            if m>limit: print('STOPPED: memory',round(m,2),'GB',flush=True); os._exit(3)
            time.sleep(.2)
    threading.Thread(target=watch,daemon=True).start()
guard.top=0
def begin(fov=30,cam=(0,0),look=(0,0),sky=None,samples=64):
    """cam/look = x,y of the camera and of its aim on the letters' plane"""
    global S
    bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; S.render.engine='CYCLES'; c=S.cycles; c.device='CPU'; c.samples=samples; c.use_adaptive_sampling=True; c.adaptive_threshold=.03
    c.max_bounces=5; c.diffuse_bounces=2; c.glossy_bounces=2; c.transmission_bounces=2; c.transparent_max_bounces=10; c.sample_clamp_indirect=3; c.sample_clamp_direct=12; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.caustics_reflective=c.caustics_refractive=False; c.debug_use_compact_bvh=True;
    S.render.threads_mode='FIXED'; S.render.threads=2; S.view_settings.view_transform='Raw'; S.render.image_settings.file_format='OPEN_EXR'; S.render.image_settings.color_depth='16'; S.render.image_settings.color_mode='RGBA'
    d=H0/2/tan(radians(fov/2)); cd=bpy.data.cameras.new('cam'); cd.sensor_fit='VERTICAL'; cd.angle=radians(fov); cd.clip_end=2000; o=bpy.data.objects.new('cam',cd); S.collection.objects.link(o); S.camera=o
    p=Vector(b(cam[0],cam[1],d)); t=Vector(b(look[0],look[1],0)); o.location=p; o.rotation_euler=(p-t).to_track_quat('Z','Y').to_euler()
    w=bpy.data.worlds.new('sky'); S.world=w; w.use_nodes=True
    return d
def link(ob): S.collection.objects.link(ob); return ob
def world(stops,strength=1,fill=None):
    """A sky that runs up the picture: stops from straight ahead below the horizon (0) to overhead (1). fill = a plain color for lighting instead."""
    n=S.world.node_tree; N=n.nodes; bg=N['Background']; g=N.new('ShaderNodeTexCoord'); s=N.new('ShaderNodeSeparateXYZ'); r=N.new('ShaderNodeValToRGB'); m=N.new('ShaderNodeMapRange'); m.inputs[1].default_value=-.35; m.inputs[2].default_value=.35
    n.links.new(g.outputs['Generated'],s.inputs[0]); n.links.new(s.outputs[2],m.inputs[0]); n.links.new(m.outputs[0],r.inputs[0]); n.links.new(r.outputs[0],bg.inputs[0]); bg.inputs[1].default_value=strength
    e=r.color_ramp.elements
    while len(e)<len(stops): e.new(.5)
    for q,(a,c) in zip(e,stops): q.position=a; q.color=L(c)
    if fill:
        out=N['World Output']; b2=N.new('ShaderNodeBackground'); b2.inputs[0].default_value=L(fill[0]); b2.inputs[1].default_value=fill[1]; lp=N.new('ShaderNodeLightPath'); mx=N.new('ShaderNodeMixShader')
        n.links.new(lp.outputs['Is Camera Ray'],mx.inputs[0]); n.links.new(b2.outputs[0],mx.inputs[1]); n.links.new(bg.outputs[0],mx.inputs[2]); n.links.new(mx.outputs[0],out.inputs[0])
def aim(o,p,t): p=Vector(b(*p)); o.location=p; o.rotation_euler=(p-Vector(b(*t))).to_track_quat('Z','Y').to_euler()
LIGHTS={}
def sun(name,d,col,e,ang=.1):
    l=bpy.data.lights.new(name,'SUN'); l.energy=e; l.color=L(col)[:3]; l.angle=ang; o=link(bpy.data.objects.new(name,l)); aim(o,d,(0,0,0)); LIGHTS[name]=o; return o
def area(name,p,t,col,e,size=4,size2=None):
    l=bpy.data.lights.new(name,'AREA'); l.energy=e; l.color=L(col)[:3]; l.size=size
    if size2: l.shape='RECTANGLE'; l.size_y=size2
    o=link(bpy.data.objects.new(name,l)); aim(o,p,t); o.visible_camera=False; LIGHTS[name]=o; return o
def lamp(p,col,e,r=.2,name='lamp'):
    l=bpy.data.lights.new(name,'POINT'); l.energy=e; l.color=L(col)[:3]; l.shadow_soft_size=r; o=link(bpy.data.objects.new(name,l)); o.location=b(*p); o.visible_camera=False; return o

# ---------------------------------------------------------------- materials
def mat(name,rough=.7,spec=.35,metal=0,emit=0,**k):
    m=bpy.data.materials.new(name); m.use_nodes=True; m.cycles.emission_sampling='NONE'      # shining corners are not counted as lamps: saves a lot of memory
    p=m.node_tree.nodes['Principled BSDF']; i=p.inputs; i['Roughness'].default_value=rough; i['Specular IOR Level'].default_value=spec; i['Metallic'].default_value=metal
    return m,m.node_tree,p
def node(t,kind,**k):
    n=t.nodes.new(kind)
    for a,v in k.items():
        if a.startswith('i_'): n.inputs[int(a[2:])].default_value=v
        else: setattr(n,a,v)
    return n
_paint=None
def paint_mat(rough=.75,spec=.25,strokes=.16,glow=3.,name='paint',cracks=0):
    """Painted pieces: the color lives on the corners, with soft brush strokes added while rendering. Vertex alpha = shines by itself."""
    m,t,p=mat(name,rough,spec); a=node(t,'ShaderNodeVertexColor',layer_name='paint'); g=node(t,'ShaderNodeNewGeometry')
    mp=node(t,'ShaderNodeMapping'); mp.inputs[3].default_value=(1.3,1.3,3.4); mp.inputs[2].default_value=(.3,.5,.2); t.links.new(g.outputs['Position'],mp.inputs[0])
    n=node(t,'ShaderNodeTexNoise'); n.inputs['Scale'].default_value=1.6; n.inputs['Detail'].default_value=3; n.inputs['Distortion'].default_value=1.2; t.links.new(mp.outputs[0],n.inputs['Vector'])
    r=node(t,'ShaderNodeMapRange'); r.inputs[1].default_value=.3; r.inputs[2].default_value=.7; r.inputs[3].default_value=1-strokes; r.inputs[4].default_value=1+strokes; t.links.new(n.outputs[0],r.inputs[0])
    h=node(t,'ShaderNodeHueSaturation'); t.links.new(a.outputs[0],h.inputs['Color']); t.links.new(r.outputs[0],h.inputs['Value']); t.links.new(h.outputs[0],p.inputs['Base Color'])
    if cracks:      # bare rock: chipped planes with lit rims and dark seams, so big stones never look like clay
        v=node(t,'ShaderNodeTexVoronoi',feature='DISTANCE_TO_EDGE'); v.inputs['Scale'].default_value=cracks; w=node(t,'ShaderNodeVectorMath',operation='MULTIPLY_ADD'); w.inputs[1].default_value=(.5,.5,.5); t.links.new(n.outputs[1],w.inputs[0]); t.links.new(g.outputs['Position'],w.inputs[2]); t.links.new(w.outputs[0],v.inputs['Vector'])
        cr=node(t,'ShaderNodeValToRGB'); e=cr.color_ramp.elements; e[0].position=0; e[0].color=(.42,.38,.5,1); e[1].position=.30; e[1].color=(1,1,1,1); q=e.new(.035); q.color=(.7,.66,.78,1); q=e.new(.07); q.color=(1.45,1.38,1.3,1); t.links.new(v.outputs[0],cr.inputs[0]); mm=node(t,'ShaderNodeMix',data_type='RGBA',blend_type='MULTIPLY'); mm.inputs[0].default_value=1; t.links.new(h.outputs[0],mm.inputs[6]); t.links.new(cr.outputs[0],mm.inputs[7]); t.links.new(mm.outputs[2],p.inputs['Base Color'])
    t.links.new(a.outputs[0],p.inputs['Emission Color']); q=node(t,'ShaderNodeMath',operation='MULTIPLY'); q.inputs[1].default_value=glow; t.links.new(a.outputs[1],q.inputs[0]); t.links.new(q.outputs[0],p.inputs['Emission Strength'])
    bu=node(t,'ShaderNodeBump'); bu.inputs['Strength'].default_value=.25; bu.inputs['Distance'].default_value=.05; t.links.new(n.outputs[0],bu.inputs['Height']); t.links.new(bu.outputs[0],p.inputs['Normal']); return m
def mesh(name,V,F,col,m,smooth=None,glow=None):
    me=bpy.data.meshes.new(name); V=np.asarray(V,float); F=np.asarray(F,int); k=F.shape[1]; me.vertices.add(len(V)); me.vertices.foreach_set('co',B(V).astype('f').ravel()); me.loops.add(len(F)*k); me.loops.foreach_set('vertex_index',F.astype('i').ravel()); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start',np.arange(0,len(F)*k,k,dtype='i'))
    if smooth is not None: me.polygons.foreach_set('use_smooth',np.broadcast_to(smooth,(len(F),)).copy())
    me.update()
    if col is not None: c=me.color_attributes.new('paint','FLOAT_COLOR','POINT'); g=np.zeros(len(V)) if glow is None else glow; c.data.foreach_set('color',np.c_[col,g].astype('f').ravel())
    me.materials.append(m); return link(bpy.data.objects.new(name,me))
def piece(m=None,lights=1.,tint=None):
    """Turn what was built with the kit since kit.start() into a Blender object."""
    global _paint
    p=kit.cur; V,F,val,pal,glow,smooth=kit.collect(p); v=val+.15*(kit.fbm(V*np.array([1.3,2.2,1.3])+5,3)-.5)*(glow<.5); c=kit.ramp(pal,v)
    if tint: c=tint(V,c)
    for q,rgb,e,r in p.lights:
        if lights: l=lamp(q,'ffffff',e*10*lights,float(r)); l.data.color=rgb
    return mesh(p.name,V,F,c,m or paint_mat(),smooth[F[:,0]],glow)
def add_ramp(name,s):
    """A new color ramp for the kit's shapes (six stops, dark to light)."""
    if name in kit.PAL: return
    kit.RAMPS[name]=s; kit.PAL.append(name); kit.TABLE=np.concatenate([kit.TABLE,np.array([[lin(hexc(q)) for q in s.split()]])])
def model(path,p,h=1,yaw=0,pitch=0,roll=0,clip='idle',at=8):
    """One of the game's own models, standing at p, h units tall, in a moment of one of its own moves."""
    old=set(bpy.data.objects); oa=set(bpy.data.actions); bpy.ops.import_scene.gltf(filepath=str(ROOT/'assets/models'/path)); new=[o for o in bpy.data.objects if o not in old]; acts=[a for a in bpy.data.actions if a not in oa]
    act=next((a for a in acts if clip in a.name.lower()),None)
    for o in new:
        if o.animation_data:
            for tr in list(o.animation_data.nla_tracks): o.animation_data.nla_tracks.remove(tr)
            if o.type=='ARMATURE' and act: o.animation_data.action=act; o.animation_data.action_slot=act.slots[0]
    S.frame_set(at); dg=bpy.context.evaluated_depsgraph_get(); pts=[]; ms=[o for o in new if o.type=='MESH' and not o.name.startswith('Icosphere')]
    for o in new:
        if o.type=='MESH' and o not in ms: o.hide_render=True
    for o in ms: e=o.evaluated_get(dg); me=e.to_mesh(); q=np.zeros(len(me.vertices)*3,'f'); me.vertices.foreach_get('co',q); M=np.array(e.matrix_world); pts.append(q.reshape(-1,3)@M[:3,:3].T+M[:3,3]); e.to_mesh_clear()
    pts=np.concatenate(pts); k=h/np.ptp(pts[:,2]); mid=(pts.max(0)+pts.min(0))/2; g=link(bpy.data.objects.new('place',None)); e=link(bpy.data.objects.new('hold',None)); e.parent=g; e.scale=(k,)*3; e.location=(-mid[0]*k,-mid[1]*k,-pts[:,2].min()*k)
    for o in new:
        if o.parent is None: o.parent=e
    g.location=b(*p); g.rotation_euler=(pitch,roll,yaw); return ms

# ---------------------------------------------------------------- letters
class Pen(BasePen):
    def __init__(s,gs,n=10): super().__init__(gs); s.out=[]; s.n=n
    def _moveTo(s,p): s.out.append([p])
    def _lineTo(s,p): s.out[-1].append(p)
    def _curveToOne(s,a,c,d):
        o=np.array(s.out[-1][-1]); a,c,d=map(np.array,(a,c,d))
        for t in np.linspace(0,1,s.n+1)[1:]: s.out[-1].append(tuple((1-t)**3*o+3*(1-t)**2*t*a+3*(1-t)*t*t*c+t**3*d))
    def _closePath(s): pass
def outline(font,ch,_c={}):
    f=_c.get(font) or _c.setdefault(font,TTFont(str(HERE/'fonts'/(font+'.ttf')))); gs=f.getGlyphSet(); n=f.getBestCmap()[ord(ch)]; p=Pen(gs); gs[n].draw(p); u=f['head'].unitsPerEm; out=[]
    for c in p.out:
        c=np.array(c,float)/u; keep=np.r_[True,np.hypot(*np.diff(c,axis=0).T)>1e-5]; c=c[keep]
        if np.hypot(*(c[0]-c[-1]))<1e-4: c=c[:-1]
        if len(c)>2: out.append(c)
    return out,gs[n].width/u
def dense(c,step):
    out=[]
    for i in range(len(c)): a,d=c[i],c[(i+1)%len(c)]; k=max(1,int(np.hypot(*(d-a))/step)); out+= [a+(d-a)*j/k for j in range(k)]
    return np.array(out)
def words(lines):
    """lines: dict(text,font,width,x,y,track,arc,jig,grow={i:scale},patch={i:[extra shapes that close a gap]},foot={i:lowest y}). Returns letters: list of {ch, contours in units, line, i, box}"""
    out=[]
    for li,q in enumerate(lines):
        x=0; row=[]; tr=q.get('track',0)
        for i,ch in enumerate(q['text']):
            c,w=outline(q['font'],ch); np_=len(c); c=[np.c_[p[:,0],np.maximum(p[:,1],q.get('foot',{}).get(i,-9))] for p in c]+[np.array(p,float) for p in q.get('patch',{}).get(i,[])]; k=q.get('grow',{}).get(i,1); dy=q.get('drop',{}).get(i,0); xs=np.concatenate(c)[:,0]
            row.append(([p*k+[x-xs.min()*k,dy] for p in c],(ch,np_),x+np.ptp(xs)*k/2)); x+=np.ptp(xs)*k+q.get('gap',.045)+tr+q.get('kern',{}).get(i,0)
        allp=np.concatenate([p for c,_,_ in row for p in c]); k=q['width']/np.ptp(allp[:,0]); x0=allp[:,0].min(); mid=q['width']/2; rng=np.random.default_rng(q.get('seed',1))
        for i,(c,(ch,np_),cx) in enumerate(row):
            r=(rng.random()-.5)*2*q.get('jig',0); u=((cx-x0)*k-mid)/mid; cen=np.array([(cx-x0)*k-mid,.33*k]); rise=q.get('arc',0)*(1-u*u); ca,sa=cos(r-u*q.get('fan',0)),sin(r-u*q.get('fan',0)); R=np.array([[ca,sa],[-sa,ca]]); jy=(rng.random()-.5)*2*q.get('hop',0)
            pts=[dense(((p-[x0,0])*k-[mid,0]-cen)@R+cen+[q.get('x',0),q['y']+rise+jy],.03) for p in c]; a=np.concatenate(pts); out.append(dict(ch=ch,c=pts[:np_],patch=pts[np_:],line=li,i=i,box=(*a.min(0),*a.max(0))))
    return out
def solid(name,sheet,z0,z1,bevel,m,grow=0,res=4,soft=.012):
    """The letters as one solid shape from depth z0 to z1, its front rounded by bevel. grow = how much wider than the letter itself; soft = how much corners are eased."""
    import contourpy
    cu=bpy.data.curves.new(name,'CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'; cu.extrude=(z1-z0)/2-bevel; cu.bevel_depth=bevel; cu.bevel_resolution=res; q=sheet
    f=cv2.GaussianBlur(q.sd,(0,0),max(1,soft*q.PX)); X=(np.arange(q.w)+.5)/q.PX-W0/2; Y=H0/2-(np.arange(q.h)+.5)/q.PX
    for c in contourpy.contour_generator(X,Y,f).lines(-grow):
        c=c[:-1]; 
        if len(c)<40: continue
        c=cv2.approxPolyDP((c*8000).round().astype(np.int32)[:,None],12,True)[:,0]/8000.; c=dense(c,.06); s=cu.splines.new('POLY'); s.points.add(len(c)-1); s.points.foreach_set('co',np.c_[c,0*c[:,0],0*c[:,0]+1].astype('f').ravel()); s.use_cyclic_u=True
    o=link(bpy.data.objects.new(name,cu)); o.rotation_euler=(pi/2,0,0); o.location=(0,-(z0+z1)/2,0); bpy.context.view_layer.update()
    me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get())); ob=link(bpy.data.objects.new(name,me)); ob.matrix_world=o.matrix_world.copy(); bpy.data.objects.remove(o)
    n=len(me.vertices); co=np.zeros(n*3,'f'); me.vertices.foreach_get('co',co); co=co.reshape(-1,3); _=[me.uv_layers.remove(a) for a in list(me.uv_layers)]; uv=me.uv_layers.new(name='flat'); vi=np.zeros(len(me.loops),'i'); me.loops.foreach_get('vertex_index',vi)
    u=np.stack([(co[vi,0]+W0/2)/W0,(co[vi,1]+H0/2)/H0],-1); uv.data.foreach_set('uv',u.astype('f').ravel()); me.materials.clear(); me.materials.append(m)
    nz=np.zeros(len(me.polygons)*3,'f'); me.polygons.foreach_get('normal',nz); nz=nz.reshape(-1,3)[:,2]; me.polygons.foreach_set('use_smooth',(abs(nz)<.995)&(abs(nz)>.02)); return ob
class Sheet:
    """The flat paint of the letters: numpy pictures laid over the front, PX pixels to a unit."""
    PX=128
    def __init__(s,letters):
        s.w,s.h=int(W0*s.PX),int(H0*s.PX); s.y,s.x=np.mgrid[:s.h,:s.w].astype(np.float32); s.x=(s.x+.5)/s.PX-W0/2; s.y=H0/2-(s.y+.5)/s.PX; s.m=np.zeros((s.h,s.w),np.uint8); s.id=np.zeros((s.h,s.w),np.int16)-1; s.letters=letters
        for i,l in enumerate(letters):
            q=np.zeros_like(s.m); cv2.fillPoly(q,[np.round(np.c_[(c[:,0]+W0/2)*s.PX,(H0/2-c[:,1])*s.PX]*16).astype(np.int32) for c in l['c']],255,cv2.LINE_AA,4); [cv2.fillPoly(q,[np.round(np.c_[(c[:,0]+W0/2)*s.PX,(H0/2-c[:,1])*s.PX]*16).astype(np.int32)],255,cv2.LINE_AA,4) for c in l.get('patch',[])]; s.m=np.maximum(s.m,q); s.id[q>127]=i
        s.din=cv2.distanceTransform((s.m>127).astype(np.uint8),cv2.DIST_L2,5)/s.PX; s.dout=cv2.distanceTransform((s.m<=127).astype(np.uint8),cv2.DIST_L2,5)/s.PX; s.sd=s.din-s.dout
        near,lab=cv2.distanceTransformWithLabels((s.m<=127).astype(np.uint8),cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL); tab=np.zeros(lab.max()+1,np.int16); tab[lab[s.m>127]]=s.id[s.m>127]; s.near=tab[lab]            # letter each pixel belongs to
        bx=np.array([l['box'] for l in letters]); q=bx[s.near]; s.v=np.clip((s.y-q[...,1])/(q[...,3]-q[...,1]),0,1).astype(np.float32); s.u=np.clip((s.x-q[...,0])/(q[...,2]-q[...,0]),0,1).astype(np.float32)
    def noise(s,scale=1,o=3,sx=1,sy=1,seed=0,rot=0):
        k=4; h,w=s.h//k,s.w//k; X=s.x[k//2::k,k//2::k][:h,:w]; Y=s.y[k//2::k,k//2::k][:h,:w]; c,q=cos(rot),sin(rot); X,Y=X*c+Y*q,-X*q+Y*c; n=kit.fbm(np.c_[X.ravel()*scale*sx+seed*7.3,Y.ravel()*scale*sy+seed*3.1,0*X.ravel()+seed],o).reshape(h,w).astype(np.float32); return cv2.resize(n,(s.w,s.h),interpolation=cv2.INTER_CUBIC)
    def cells(s,size,seed=0,jx=1,stretch=1):
        """Voronoi: distance to the nearest edge, cell number, offset to the cell's middle."""
        rng=np.random.default_rng(seed); nx,ny=int(W0/size)+3,int(H0/size*stretch)+3; P=np.stack(np.meshgrid(np.arange(nx),np.arange(ny)),-1).reshape(-1,2)+.5+(rng.random((nx*ny,2))-.5)*.9*jx; P=(P-1)*[size,size/stretch]-[W0/2,H0/2]
        from scipy.spatial import cKDTree
        k=2; X=s.x[::k,::k]; Y=s.y[::k,::k]; d,i=cKDTree(P*[1,stretch]).query(np.c_[X.ravel(),Y.ravel()*stretch],2,workers=2); a,c=P[i[:,0]],P[i[:,1]]; q=np.c_[X.ravel(),Y.ravel()]; mid=(a+c)/2; nn=c-a; nn/=np.linalg.norm(nn,axis=1)[:,None]; e=((mid-q)*nn).sum(1)
        up=lambda A,f=cv2.INTER_LINEAR:cv2.resize(A.reshape(X.shape).astype(np.float32),(s.w,s.h),interpolation=f); return up(e),up(i[:,0],cv2.INTER_NEAREST).astype(int),up(q[:,0]-a[:,0],cv2.INTER_NEAREST),up(q[:,1]-a[:,1],cv2.INTER_NEAREST),len(P)
def step(a,c,x): t=np.clip((x-a)/(c-a),0,1); return t*t*(3-2*t)
def image(name,a,color=True,deep=False):
    h,w=a.shape[:2]; im=bpy.data.images.new(name,w,h,alpha=False,float_buffer=deep); q=np.ones((h,w,4),np.float32); q[...,:3]=a if a.ndim==3 else a[...,None]
    if color: im.colorspace_settings.name='sRGB'; q=np.clip(q,0,1)
    else: im.colorspace_settings.name='Non-Color'; q=q if deep else np.clip(q,0,1)
    im.pixels.foreach_set(q[::-1].ravel()); im.pack(); im.buffers_free(); return im
def sheet_mat(name,color,height=None,rough=.5,spec=.5,metal=0,glow=None,glow_col=None,bump=1.,coat=0):
    """color HxWx3 sRGB, height in units, rough / metal a number or a picture, glow = how strongly it shines (picture)."""
    m,t,p=mat(name,rough if np.isscalar(rough) else .5,spec,metal if np.isscalar(metal) else 0); uv=node(t,'ShaderNodeUVMap'); uv.uv_map='flat'
    def tex(a,c,nm): n=node(t,'ShaderNodeTexImage',image=image(name+nm,a,c,nm=='h'),extension='EXTEND',interpolation='Cubic' if nm=='h' else 'Linear'); t.links.new(uv.outputs[0],n.inputs[0]); return n
    c=tex(color,True,'c'); t.links.new(c.outputs[0],p.inputs['Base Color'])
    if not np.isscalar(rough): t.links.new(tex(rough,False,'r').outputs[0],p.inputs['Roughness'])
    if not np.isscalar(metal): t.links.new(tex(metal,False,'m').outputs[0],p.inputs['Metallic'])
    if glow is not None: t.links.new((tex(glow_col,True,'gc') if glow_col is not None else c).outputs[0],p.inputs['Emission Color']); t.links.new(tex(glow,False,'g').outputs[0],p.inputs['Emission Strength'])
    if height is not None: bu=node(t,'ShaderNodeBump'); bu.inputs['Strength'].default_value=bump; bu.inputs['Distance'].default_value=1; t.links.new(tex(height,False,'h').outputs[0],bu.inputs['Height']); t.links.new(bu.outputs[0],p.inputs['Normal'])
    if coat: p.inputs['Coat Weight'].default_value=coat; p.inputs['Coat Roughness'].default_value=.12
    return m
def pillow(s,w):
    """A rounded front: rises from the edge over w units."""
    q=np.clip(s.din/w,0,1); h=np.sqrt(np.clip(1-(1-q)**2,0,1))*w; return cv2.GaussianBlur(h.astype(np.float32),(0,0),s.PX*w*.12)

# ---------------------------------------------------------------- pictures
def render(path,w,only=None,keep_lights=True):
    """only = objects the camera sees (the rest still throws light and shadow); gives an alpha."""
    S.render.resolution_x=w; S.render.resolution_y=round(w*9/16); S.render.resolution_percentage=100; S.render.filepath=str(path); S.render.film_transparent=only is not None; back=[]
    if only is not None:
        for o in S.objects:
            if o.type=='MESH' and o not in only and o.visible_camera: o.visible_camera=False; back.append(o)
    # in pieces with a margin, so the picture never needs much memory at once
    h=S.render.resolution_y; nx,ny=(1,1) if w<=720 else (2,2) if w<=1280 else (4,4); mg=24; whole=np.zeros((h,w,4),np.float32); r=S.render; r.use_border=nx>1; r.use_crop_to_border=nx>1
    for j in range(ny):
        for i in range(nx):
            x0,x1,y0,y1=w*i//nx,w*(i+1)//nx,h*j//ny,h*(j+1)//ny; a0,a1,b0,b1=max(0,x0-mg),min(w,x1+mg),max(0,y0-mg),min(h,y1+mg); r.border_min_x,r.border_max_x,r.border_min_y,r.border_max_y=a0/w,a1/w,1-b1/h,1-b0/h
            r.filepath=str(path)+'.part.exr'; bpy.ops.render.render(write_still=True); q=load(r.filepath); whole[y0:y1,x0:x1]=q[y0-b0:y1-b0,x0-a0:x1-a0]
    np.save(path,whole.astype(np.float16)); Path(r.filepath).unlink()
    for o in back:o.visible_camera=True
    S.render.film_transparent=False; S.render.use_border=False
def load(path):
    im=bpy.data.images.load(str(path)); w,h=im.size; a=np.zeros(w*h*4,np.float32); im.pixels.foreach_get(a); bpy.data.images.remove(im); return a.reshape(h,w,4)[::-1].copy()
def tone(c,exposure=1.,sat=1.08):
    """Linear light to a picture: a soft shoulder that keeps colors rich instead of washing them to white."""
    c=np.maximum(c*exposure,0); m=c.max(-1,keepdims=True); k=.72; r=np.where(m>k,k+(1-k)*(1-np.exp(-(m-k)/(1-k))),m)/np.maximum(m,1e-6); hot=np.clip((m-1.1)/5,0,1)**.8*.75; q=c*r; q=q*(1-hot)+hot
    g=q@np.array([.25,.6,.15],np.float32); q=np.clip(g[...,None]+(q-g[...,None])*sat,0,1); return kit.srgb(q).astype(np.float32)
def bloom(c,k=.12,thr=.85):
    h,w=c.shape[:2]; q=cv2.resize(np.minimum(np.maximum(c-thr,0),4),(w//4,h//4),interpolation=cv2.INTER_AREA); s=sum(cv2.GaussianBlur(q,(0,0),w/4*f)*a for f,a in ((.006,.5),(.02,.3),(.06,.2))); return c+cv2.resize(s,(w,h))*k*4

# ---------------------------------------------------------------- things that grow on letters
def edges(letters,sheet,up=True,step_=.09,lo=.55,inner=False):
    """Points along the letters' top (or bottom) edges: x, y, how far the edge runs sideways, letter number."""
    out=[]; s=sheet
    for li,l in enumerate(letters):
        big=max(np.ptp(c[:,0])*np.ptp(c[:,1]) for c in l['c'])
        for c in l['c']:
            if np.ptp(c[:,0])*np.ptp(c[:,1])<big*.5 and not inner: continue          # not inside the round of an e or a p
            c=dense(c,step_); d=np.roll(c,-1,0)-np.roll(c,1,0); n=np.stack([d[:,1],-d[:,0]],1); n/=np.linalg.norm(n,axis=1)[:,None]+1e-9; t=c+n*.03; ix=np.clip(((t[:,0]+W0/2)*s.PX).astype(int),0,s.w-1); iy=np.clip(((H0/2-t[:,1])*s.PX).astype(int),0,s.h-1); n[s.m[iy,ix]>127]*=-1
            ok=(n[:,1]>lo) if up else (n[:,1]<-lo); out+= [(x,y,q[0],q[1],li) for (x,y),q in zip(c[ok],n[ok])]
    return np.array(out)
def petals(name,P,N,size,cols,m,seed=0,k=5,cup=.25,core='ffd35a',width=.62):
    """Many small whole flowers as one mesh. P places, N where they look, cols n x 3 (linear) for the petals."""
    rng=np.random.default_rng(seed); n=len(P); N=N/np.linalg.norm(N,axis=1)[:,None]; u=np.cross(N,rng.normal(size=(n,3))); u/=np.linalg.norm(u,axis=1)[:,None]; w=np.cross(N,u); s=(size*(.7+.6*rng.random(n)))[:,None]; V=[];C=[];F=[]; o=0
    for i in range(k):
        a=tau*i/k; d=u*cos(a)+w*sin(a); e=np.cross(N,d); q=[P+N*s*.02,P+d*s*.55+e*s*width*.5+N*s*cup*.5,P+d*s+e*s*width*.22+N*s*cup,P+d*s-e*s*width*.22+N*s*cup,P+d*s*.55-e*s*width*.5+N*s*cup*.5]
        V+=q; C+=[cols*.42,cols*.9,cols*1.12,cols*1.12,cols*.9]; I=np.arange(n)[:,None]+o; F+=[np.hstack([I,I+n,I+2*n]),np.hstack([I,I+2*n,I+3*n]),np.hstack([I,I+3*n,I+4*n])]; o+=5*n
    c=lin(hexc(core))
    for i in range(5): a=tau*i/5; V.append(P+(u*cos(a)+w*sin(a))*s*.17+N*s*.12); C.append(np.tile(c,(n,1)))
    V.append(P+N*s*.2); C.append(np.tile(c*1.2,(n,1))); I=np.arange(n)[:,None]+o
    for i in range(5): F.append(np.hstack([I+5*n,I+i*n,I+((i+1)%5)*n]))
    return mesh(name,np.concatenate(V),np.concatenate(F),np.clip(np.concatenate(C),0,1),m,False)
def leafy(name,P,N,size,cols,m,seed=0,long=1.9):
    """Many pointed leaves, bent along the middle."""
    rng=np.random.default_rng(seed); n=len(P); N=N/np.linalg.norm(N,axis=1)[:,None]; u=np.cross(N,rng.normal(size=(n,3))); u/=np.linalg.norm(u,axis=1)[:,None]; w=np.cross(N,u); s=(size*(.65+.7*rng.random(n)))[:,None]
    V=[P-u*s*long*.5,P+w*s*.5+N*s*.16,P+u*s*long*.5+N*s*-.1,P-w*s*.5+N*s*.16,P+N*s*.02]; C=[cols*.6,cols,cols*1.2,cols*1.05,cols*.7]; I=np.arange(n)[:,None]; f=lambda *a:np.hstack([I+k*n for k in a])
    return mesh(name,np.concatenate(V),np.concatenate([f(0,4,1),f(1,4,2),f(0,3,4),f(3,2,4)]),np.clip(np.concatenate(C),0,1),m,False)
def cols(v,s): return lin(ramp(np.clip(v,0,1),even(s)).astype(float))
def crown(c,r,n,seed,squash=(1.15,.8,1)):
    """Places and directions for a tree crown of overlapping bunches; also a paint value 0..1 (dark belly, bright top)."""
    rng=np.random.default_rng(seed); D=rng.normal(size=(n,3)); D/=np.linalg.norm(D,axis=1)[:,None]; P=D*(r*(.78+.24*rng.random((n,1))))*np.array(squash)+np.array(c); v=.42+.38*D[:,1]+.1*D[:,0]*-1+.12*(rng.random(n)-.5); return P,D*.8+np.array([0,.5,.6])+rng.normal(size=(n,3))*.25,v

def sky_clouds(c,d,xx,yy,puffs,stops,k=1.):
    """Lay the title screen's painted clouds into the open sky. puffs: (which 0-3, x, y, width, strength, flip) in parts of the picture."""
    im=cv2.imread(str(ROOT/'assets/models/blender/title/clouds.webp'),cv2.IMREAD_UNCHANGED); h,w=c.shape[:2]; sky=(d>800).astype(np.float32); sky=cv2.GaussianBlur(sky,(0,0),.7)
    for which,x,y,wd,al,fl in puffs:
        q=im[which*384:(which+1)*384].astype(np.float32)/255; q=q[:,::-1] if fl else q; a=cv2.resize(q,(int(wd*w),int(wd*w*.375)),interpolation=cv2.INTER_AREA if wd*w<1024 else cv2.INTER_CUBIC); lum=np.clip(a[...,:3]@np.array([.15,.55,.3],np.float32),0,1); lum=np.clip((lum-.2)/.72,0,1); col=lin(ramp(lum,even(stops)).astype(float))*k
        x0,y0=int(x*w-a.shape[1]/2),int(y*h-a.shape[0]/2); xa,ya=max(0,x0),max(0,y0); xb,yb=min(w,x0+a.shape[1]),min(h,y0+a.shape[0])
        if xb<=xa or yb<=ya: continue
        sl=(slice(ya-y0,yb-y0),slice(xa-x0,xb-x0)); t=(slice(ya,yb),slice(xa,xb)); m=(a[...,3][sl]*al*sky[t])[...,None]; c[t]=c[t]*(1-m)+col[sl]*m
    return c
def rays(c,xx,yy,src,col,k,seed=1,wide=.9,mask=None,fall=1.1):
    """Soft shafts of light from src (parts of the picture)."""
    a=np.arctan2((yy-src[1])*.5625,xx-src[0]); r=np.hypot((yy-src[1])*.5625,xx-src[0]); g=np.random.default_rng(seed); s=sum(np.sin(a*f+p)*w for f,p,w in zip((13,29,47,71),g.random(4)*6,(.5,.35,.25,.15))); s=step(-.1,1.1,s)*np.exp(-r*fall)*step(.02,.2,r); return c+lin(hexc(col))*(s*k*(1 if mask is None else mask))[...,None]
def crystal(p,d,ln,r,v0,v1,pal,n=6,glow=.5,seed=0):
    """A six sided crystal with a slanted point, built into the current kit piece."""
    rng=np.random.default_rng(seed); d=np.array(d,float); d/=np.linalg.norm(d); a=np.cross(d,[0,0,1.] if abs(d[2])<.9 else [1.,0,0]); a/=np.linalg.norm(a); e=np.cross(d,a); A=np.arange(n)*tau/n+rng.random(); R=r*(.85+.3*rng.random(n)); ring=lambda t,k:np.array(p)+d*ln*t+(np.cos(A)*R*k)[:,None]*a+(np.sin(A)*R*k)[:,None]*e
    tip=np.array(p)+d*ln+a*r*.25*(rng.random()-.5); lo,mi=ring(-.1,.8),ring(.74+.06*rng.random(),1); tone_=(rng.random(n)-.5)*.22
    for i in range(n):
        j=(i+1)%n; q=tone_[i]; kit.add([lo[i],lo[j],mi[j],mi[i]],[(0,1,2),(0,2,3)],[v0+q,v0+q,v1+q,v1+q],pal,False,glow); kit.add([mi[i],mi[j],tip],[(0,1,2)],[v1+q,v1+q,v1+q+.22],pal,False,glow)
def snow(name,P,R,voxel,m):
    """Balls of snow melted into one soft shape."""
    V0,F0=kit.ico(2); V=np.concatenate([V0*np.array(r)+p for p,r in zip(P,R)]); F=np.concatenate([F0+i*len(V0) for i in range(len(P))]); o=mesh(name,V,F,None,m,True); bpy.context.view_layer.objects.active=o; r=o.modifiers.new('r','REMESH'); r.mode='VOXEL'; r.voxel_size=voxel; r.use_smooth_shade=True; q=o.modifiers.new('s','SMOOTH'); q.iterations=6; q.factor=.6; return o
def shard(p,d,ln,r,pal,v=.4,n=6,seed=0,lit=.22,slant=.5,taper=.8,twist=0.,point=.30,tone_=.30):
    """A big carved splinter of ice (or stone): flat planes with a thin worn edge that catches the light, and a slanted point."""
    rng=np.random.default_rng(seed); p=np.array(p,float); d=np.array(d,float); d/=np.linalg.norm(d); a=np.cross(d,[0,0,1.] if abs(d[2])<.9 else [1.,0,0]); a/=np.linalg.norm(a); e=np.cross(d,a); A=np.arange(n)*tau/n+rng.random()*.5+twist; A=A+(rng.random(n)-.5)*.35; R=r*(.86+.28*rng.random(n))
    ring=lambda t,k:p+d*(ln*np.broadcast_to(t,(n,)))[:,None]+(np.cos(A)*R*k)[:,None]*a+(np.sin(A)*R*k)[:,None]*e
    sh=1-point*(.8+.4*rng.random(n)); lo,mi=ring(0,1),ring(sh,taper); tip=p+d*ln+a*r*slant*(rng.random()-.5)+e*r*slant*(rng.random()-.5); tn=(rng.random(n)-.5)*tone_
    def face(q,vs,w):
        q=np.array(q); c=q.mean(0); m=len(q); ins=np.array([q[i]+((q[(i+1)%m]-q[i])/np.linalg.norm(q[(i+1)%m]-q[i])+(q[i-1]-q[i])/np.linalg.norm(q[i-1]-q[i]))*w for i in range(m)]); vs=np.array(vs)
        kit.add(ins,[(0,i,i+1) for i in range(1,m-1)],vs,pal,False)
        for i in range(m): j=(i+1)%m; L_=lit*(.15+1.*rng.random()**1.5); kit.add([q[i],q[j],ins[j],ins[i]],[(0,1,2),(0,2,3)],[vs[i]+L_,vs[j]+L_,vs[j]+L_*.4,vs[i]+L_*.4],pal,False)
    for i in range(n):
        j=(i+1)%n; t=tn[i]; w=r*.055; face([lo[i],lo[j],mi[j],mi[i]],[v-.14+t,v-.14+t,v+.06+t,v+.06+t],w); face([mi[i],mi[j],tip],[v+.08+t,v+.08+t,v+.22+t],w)
