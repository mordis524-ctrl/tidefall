"""Skill buttons: one studio for the whole set. x right, y up, z toward the camera. The button is the circle of radius 1."""
import bpy, math, random, sys, os
import numpy as np
from mathutils import Vector, Matrix, Euler
OUT=os.path.dirname(os.path.abspath(__file__))
def lin(h,a=1):
    h=h.lstrip('#');c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c)+(a,)
GLOW={'rogue':('#ffe6f0','#ff8fb8','#e04a86'),'ranger':('#f6ffd8','#b8f07a','#6fc23a'),'summoner':('#e2fff2','#7dffbf','#24d07e'),'necromancer':('#efffe0','#9dff9a','#2fbf5a'),'mage':('#f4eaff','#c7a6ff','#8f63ff'),'warrior':('#ffeaa6','#ffae34','#e8541a'),'shared':('#f4fbff','#9ad2ff','#3a78e8')}
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True);random.seed(4);np.random.seed(4)

class N:
    """tiny helper to wire shader nodes"""
    def __init__(s,name):
        s.m=bpy.data.materials.new(name)
        try:s.m.use_nodes=True
        except Exception:pass
        s.t=s.m.node_tree;s.t.nodes.clear();s.out=s.t.nodes.new('ShaderNodeOutputMaterial')
    def n(s,typ,**k):
        q=s.t.nodes.new('ShaderNode'+typ)
        ins=k.pop('ins',{})
        for a,b in k.items():setattr(q,a,b)
        for a,b in ins.items():
            if hasattr(b,'is_output'):s.t.links.new(b,q.inputs[a])
            else:q.inputs[a].default_value=b
        return q
    def math(s,op,a,b=None,clamp=False):
        q=s.n('Math',operation=op,ins={0:a,**({1:b} if b is not None else {})});q.use_clamp=clamp;return q.outputs[0]
    def ramp(s,f,stops,ease='LINEAR'):
        q=s.n('ValToRGB',ins={0:f});r=q.color_ramp;r.interpolation=ease
        while len(r.elements)<len(stops):r.elements.new(.5)
        for e,(p,c) in zip(r.elements,stops):e.position=p;e.color=c if isinstance(c,tuple) else lin(c)
        return q.outputs[0]
    def mix(s,f,a,b,mode='MIX'):
        q=s.n('Mix',data_type='RGBA',blend_type=mode)
        for sock,v in ((q.inputs[0],f),(q.inputs[6],a),(q.inputs[7],b)):
            if hasattr(v,'is_output'):s.t.links.new(v,sock)
            else:sock.default_value=v if not isinstance(v,str) else lin(v)
        return q.outputs[2]
    def end(s,sh):s.t.links.new(sh,s.out.inputs[0]);return s.m
KEY=Vector((-.62,.70,.38)).normalized()
def paint(name,cols,rough=.42,metal=0.,band=0,lift=0,edge=None,rim='#ffb347',rimk=.7,noise=.10,scale=5,self=.26,stretch=(1,1,1)):
    """Painted light: the color comes from which way a face looks, dark plum creases, a light line on edges, a colored rim."""
    k=N(name);g=k.n('NewGeometry');d=k.n('VectorMath',operation='DOT_PRODUCT',ins={0:g.outputs['Normal'],1:KEY}).outputs['Value']
    co=k.n('TexCoord').outputs['Object'];mp=k.n('Mapping',ins={'Vector':co,'Scale':stretch}).outputs[0]
    no=k.n('TexNoise',ins={'Vector':mp,'Scale':scale,'Detail':3.}).outputs[0]
    f=k.math('ADD',k.math('MULTIPLY_ADD',d,.52),0);f.node.inputs[0].links[0].from_node.inputs[2].default_value=.40
    f=k.math('ADD',f,k.math('MULTIPLY',k.math('SUBTRACT',no,.5),noise*2.2+0));f=k.math('ADD',f,lift)
    if band:
        gp=k.n('SeparateXYZ',ins={0:g.outputs['Position']});q=k.math('ADD',k.math('MULTIPLY',gp.outputs[0],.55),k.math('MULTIPLY',gp.outputs[1],1.))
        wv=k.math('SINE',k.math('ADD',k.math('MULTIPLY',q,9.5),k.math('MULTIPLY',no,1.6)));wv=k.math('MULTIPLY',k.math('POWER',k.math('MAXIMUM',wv,0.),3.),band);f=k.math('ADD',f,wv)
    n=len(cols);c=k.ramp(f,[(.04+.9*i/(n-1),x) for i,x in enumerate(cols)])
    ao=k.n('AmbientOcclusion',samples=6,ins={'Distance':.16}).outputs['AO']
    c=k.mix(k.math('POWER',ao,2.2),k.mix(.75,c,'#1c0d2e','MULTIPLY'),c)
    bv=k.n('Bevel',samples=6,ins={'Radius':.014}).outputs[0]
    e=k.math('SUBTRACT',1.,k.n('VectorMath',operation='DOT_PRODUCT',ins={0:bv,1:g.outputs['Normal']}).outputs['Value'])
    e=k.math('MULTIPLY',k.math('MULTIPLY',e,k.math('MULTIPLY',no,22.)),k.math('ADD',k.math('MULTIPLY',d,.5),.55),True)
    c=k.mix(e,c,edge or cols[-1])
    p=k.n('BsdfPrincipled',ins={'Base Color':c,'Roughness':rough,'Metallic':metal}).outputs[0]
    em=k.n('Emission',ins={'Color':c,'Strength':self}).outputs[0]
    lw=k.math('POWER',k.n('LayerWeight',ins={'Blend':.5}).outputs['Facing'],2.6)
    rd=k.n('VectorMath',operation='DOT_PRODUCT',ins={0:g.outputs['Normal'],1:Vector((.8,-.35,.1)).normalized()}).outputs['Value']
    rm=k.n('Emission',ins={'Color':lin(rim),'Strength':k.math('MULTIPLY',k.math('MULTIPLY',lw,k.math('MAXIMUM',rd,0.)),rimk*3)}).outputs[0]
    a=k.n('AddShader',ins={0:p,1:em}).outputs[0];return k.end(k.n('AddShader',ins={0:a,1:rm}).outputs[0])
def glow(name,col,s=3.):
    k=N(name);return k.end(k.n('Emission',ins={'Color':lin(col),'Strength':s}).outputs[0])
def ink(col='#140a24'):
    k=N('ink');g=k.n('NewGeometry').outputs['Backfacing']
    return k.end(k.n('MixShader',ins={0:g,1:k.n('BsdfTransparent').outputs[0],2:k.n('Emission',ins={'Color':lin(col)}).outputs[0]}).outputs[0])
def obj(name,v,f,mat,smooth=False,par=None,line=.017,bevel=0,sub=0,mats=None):
    me=bpy.data.meshes.new(name);me.from_pydata([tuple(map(float,p)) for p in v],[],f);me.validate();me.update()
    o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);me.materials.append(mat)
    import bmesh
    b=bmesh.new();b.from_mesh(me);bmesh.ops.remove_doubles(b,verts=b.verts,dist=1e-5);bmesh.ops.recalc_face_normals(b,faces=b.faces);b.to_mesh(me);b.free()
    if smooth:
        for p in me.polygons:p.use_smooth=True
    if sub:m=o.modifiers.new('s','SUBSURF');m.levels=m.render_levels=sub
    if bevel:m=o.modifiers.new('b','BEVEL');m.width=bevel;m.segments=2;m.limit_method='ANGLE';m.angle_limit=.6
    if par:o.parent=par
    if line:
        h=bpy.data.objects.new(name+'_ink',me.copy());h.data.materials.clear();h.data.materials.append(INK[0]);bpy.context.collection.objects.link(h)
        for p in h.data.polygons:p.use_smooth=True
        for m in o.modifiers:
            q=h.modifiers.new(m.name,m.type)
            for a in ('levels','render_levels') if m.type=='SUBSURF' else ('width','segments','limit_method','angle_limit'):setattr(q,a,getattr(m,a))
        q=h.modifiers.new('hull','DISPLACE');q.strength=line;q.mid_level=0
        h.visible_shadow=h.visible_diffuse=h.visible_glossy=False;h.parent=o
    return o
INK=[None]
def frames(path):
    P=[Vector(p) for p in path];T=[(P[min(i+1,len(P)-1)]-P[max(i-1,0)]).normalized() for i in range(len(P))]
    u=T[0].orthogonal().normalized();R=[]
    for t in T:
        u=(u-t*u.dot(t)).normalized();R.append((u,t.cross(u)))
    return P,T,R
def tube(name,path,rad,mat,seg=20,caps=True,**k):
    P,T,R=frames(path);v=[];f=[];r=rad if hasattr(rad,'__len__') else [rad]*len(P)
    for p,(a,b),q in zip(P,R,r):
        for j in range(seg):
            t=2*math.pi*j/seg;v.append(p+(a*math.cos(t)+b*math.sin(t))*q)
    n=len(P)
    for i in range(n-1):
        for j in range(seg):f.append((i*seg+j,i*seg+(j+1)%seg,(i+1)*seg+(j+1)%seg,(i+1)*seg+j))
    if caps:f+= [tuple(range(seg))[::-1],tuple(range((n-1)*seg,n*seg))]
    return obj(name,v,f,mat,k.pop('smooth',True),**k)
def lathe(name,prof,mat,at=(0,0,0),axis=(0,1,0),seg=32,**k):
    a=Vector(axis).normalized();return tube(name,[Vector(at)+a*(h+i*1e-5) for i,(r,h) in enumerate(prof)],[max(r,1e-4) for r,h in prof],mat,seg,**k)
def ball(name,at,r,mat,**k):
    n=10;return lathe(name,[(r*math.sin(math.pi*i/n),-r*math.cos(math.pi*i/n)) for i in range(n+1)],mat,at,**k)
FULLER=[(-1,0),(-.62,.70),(-.36,.92),(-.24,.52),(0,.40),(.24,.52),(.36,.92),(.62,.70),(1,0),(.62,-.7),(0,-.8),(-.62,-.7)]
def blade(name,path,wid,h,mat,face=(0,0,1),sec=None,thin=.09,**k):
    """A steel blade along a path: sharp both sides, a raised ridge, hard facets. wid(t) = half width."""
    P=[Vector(p) for p in path];n=len(P);v=[];f=[];fz=Vector(face)
    sec=sec or [(-1,0),(-.60,.8),(-.12,.98),(.12,.98),(.60,.8),(1,0),(.60,-.8),(-.60,-.8)];m=len(sec)
    for i,p in enumerate(P):
        t=(P[min(i+1,n-1)]-P[max(i-1,0)]).normalized();s=t.cross(fz).normalized();w=wid(i/(n-1));w=(w,w) if not hasattr(w,'__len__') else w
        for a,b in sec:v.append(p+s*a*(w[1] if a>0 else w[0])+fz*b*h*min(1,max(w)/thin))
    for i in range(n-1):
        for j in range(m):f.append((i*m+j,i*m+(j+1)%m,(i+1)*m+(j+1)%m,(i+1)*m+j))
    f+=[tuple(range(m))[::-1],tuple(range((n-1)*m,n*m))]
    return obj(name,v,f,mat,**k)
def sweep(name,fn,cols,n=140,m=14,streak=26,strength=2.2,fade=(.0,.25,.93,1),hard=.30,power=1.,seed=0,dens=1.):
    """A painted ribbon of light. fn(u,v)->point. u along (0 tail, 1 head), v across (0 soft side, 1 bright edge)."""
    v=[];f=[];uv=[]
    for i in range(n+1):
        for j in range(m+1):v.append(fn(i/n,j/m));uv.append((i/n,j/m))
    for i in range(n):
        for j in range(m):a=i*(m+1)+j;f.append((a,a+1,a+m+2,a+m+1))
    me=bpy.data.meshes.new(name);me.from_pydata([tuple(map(float,p)) for p in v],[],f);L=me.uv_layers.new(name='uv')
    for l in me.loops:L.data[l.index].uv=uv[l.vertex_index]
    for p in me.polygons:p.use_smooth=True
    o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o)
    k=N(name);s=k.n('SeparateXYZ',ins={0:k.n('UVMap').outputs[0]});U,V=s.outputs[0],s.outputs[1]
    no=k.n('TexNoise',ins={'Vector':k.n('CombineXYZ',ins={0:k.math('MULTIPLY',U,2.2),1:k.math('MULTIPLY',V,streak),2:float(seed)}).outputs[0],'Scale':1.,'Detail':2.}).outputs[0]
    b=k.math('ADD',V,k.math('MULTIPLY',k.math('SUBTRACT',no,.5),1.1))
    col=k.ramp(b,[(.22,cols[2]),(.62,cols[1]),(1.02 if .0 else .98,cols[0])])
    al=k.math('MULTIPLY',k.ramp(b,[(hard-.10,(0,0,0,1)),(hard+.16,(.75,.75,.75,1)),(.8,(1,1,1,1))]),k.ramp(k.math('ADD',U,k.math('MULTIPLY',k.math('SUBTRACT',no,.5),.35)),[(fade[0],(0,0,0,1)),(fade[1],(1,1,1,1)),(fade[2],(1,1,1,1)),(fade[3],(.0,.0,.0,1))]))
    al=k.math('MULTIPLY',al,dens,True)
    sh=k.n('MixShader',ins={0:al,1:k.n('BsdfTransparent').outputs[0],2:k.n('Emission',ins={'Color':col,'Strength':strength}).outputs[0]}).outputs[0]
    me.materials.append(k.end(sh));o.visible_shadow=False;return o
def shards(pts,mat,name='spark'):
    for i,(p,d,L,w) in enumerate(pts):
        p=Vector(p);d=Vector(d).normalized();s=d.cross(Vector((0,0,1))).normalized();z=Vector((0,0,1))
        v=[p-d*L*.35,p+s*w,p+z*w*.7,p-s*w,p-z*w*.7,p+d*L*.65]
        obj(f'{name}{i}',v,[(0,1,2),(0,2,3),(0,3,4),(0,4,1),(5,2,1),(5,3,2),(5,4,3),(5,1,4)],mat,line=0)
def back(center='#4a2a5e',mid='#24153f',edge='#0d0820',halo='#c8641e',at=(0,0),hk=.55,hr=.75):
    """The dark ground behind every button, with a soft glow of the class behind the object."""
    v=[(-3,-3,-1.4),(3,-3,-1.4),(3,3,-1.4),(-3,3,-1.4)]
    k=N('back');co=k.n('TexCoord').outputs['Object']
    def ln(x,y):return k.n('VectorMath',operation='LENGTH',ins={0:k.n('VectorMath',operation='SUBTRACT',ins={0:co,1:(x,y,-1.4)}).outputs[0]}).outputs['Value']
    no=k.n('TexNoise',ins={'Vector':co,'Scale':2.2,'Detail':3.,'Distortion':.6}).outputs[0]
    r=k.math('ADD',ln(0,0),k.math('MULTIPLY',k.math('SUBTRACT',no,.5),.55))
    c=k.ramp(k.math('DIVIDE',r,1.55),[(.0,center),(.5,mid),(1,edge)],'EASE')
    h=k.ramp(k.math('DIVIDE',k.math('ADD',ln(*at),k.math('MULTIPLY',k.math('SUBTRACT',no,.5),.3)),hr*1.25),[(0,(1,1,1,1)),(1,(0,0,0,1))],'EASE')
    c=k.mix(k.math('MULTIPLY',h,hk),c,halo);o=obj('back',v,[(0,1,2,3)],k.end(k.n('Emission',ins={'Color':c}).outputs[0]),line=0)
    o.visible_diffuse=o.visible_glossy=o.visible_shadow=False
def lamp(at,col,e,size=1.6):
    l=bpy.data.lights.new('l','AREA');l.energy=e;l.size=size;l.color=lin(col)[:3];o=bpy.data.objects.new('l',l);bpy.context.collection.objects.link(o)
    o.location=at;o.rotation_euler=(-Vector(at)).to_track_quat('-Z','Y').to_euler();return o
def pivot(rot=(0,0,0),at=(0,0,0),s=1):
    e=bpy.data.objects.new('piv',None);bpy.context.collection.objects.link(e);e.location=at;e.rotation_euler=[math.radians(a) for a in rot];e.scale=(s,)*3;return e
def studio(rim='#ffb347'):
    reset();INK[0]=ink()
    lamp((-2.4,3,3.4),'#ffeccb',62);lamp((3,-1.2,2.4),'#7a63ff',12);lamp((2.6,2.2,-1),rim,90,1.);lamp((-2.6,-1.8,.2),rim,22,1.)
    w=bpy.data.worlds.new('w');bpy.context.scene.world=w;w.use_nodes=True
    b=w.node_tree.nodes.get('Background') or w.node_tree.nodes.new('ShaderNodeBackground');b.inputs[0].default_value=lin('#6a5a9a');b.inputs[1].default_value=.22
    c=bpy.data.cameras.new('c');o=bpy.data.objects.new('c',c);bpy.context.collection.objects.link(o);o.location=(0,0,7);c.sensor_width=36;c.lens=36*7/2.;bpy.context.scene.camera=o
def shoot(name,px=512,samples=40):
    import cv2
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=samples;s.cycles.use_denoising=True;s.cycles.max_bounces=4;s.cycles.transparent_max_bounces=24
    s.render.resolution_x=s.render.resolution_y=px;s.view_settings.view_transform='Standard';s.render.image_settings.file_format='PNG'
    raw=f'{OUT}/raw_{name}.png';s.render.filepath=raw;bpy.ops.render.render(write_still=True)
    im=cv2.imread(raw).astype(np.float32)/255          # a soft shine around whatever is bright
    q=cv2.resize(im,(px//4,px//4),interpolation=cv2.INTER_AREA);lum=q.max(2,keepdims=True);b=q*np.clip((lum-.80)/.20,0,1)
    g=sum(cv2.GaussianBlur(b,(0,0),px/4*k)*w for k,w in ((.012,.35),(.035,.35),(.09,.40)))
    g=cv2.resize(g,(px,px),interpolation=cv2.INTER_CUBIC);im=1-(1-np.clip(im,0,1))*(1-np.clip(g*.55,0,1))
    y,x=np.mgrid[0:px,0:px]/(px-1)*2-1;v=np.clip((np.hypot(x,y)-.72)/.6,0,1)[...,None];im=im*(1-.55*v)
    cv2.imwrite(f'{OUT}/{name}.png',(im*255).clip(0,255).astype(np.uint8))
STEEL=['#100e33','#25357a','#5279bd','#a4c8ee','#f6fbff'];GOLD=['#3a0f22','#84301a','#cf7418','#f7ae2e','#ffe48a'];LEATHER=['#260f22','#55231f','#8d4425','#c4753a','#eeb46c']
STONE=['#140f2b','#2e284f','#51497a','#7f779f','#bdb3c6'];BONE=['#34142c','#84503a','#d39f62','#f8e0b0','#fffdf2'];RED=['#3a0a26','#7d1330','#c8283a','#f2574a','#ffb08a']
