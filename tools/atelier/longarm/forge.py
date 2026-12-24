# THE LONG ARM, sculpting and baking.  python3 forge.py mesh [part,part*]  |  outline <out.png> [gray]  |  bake [size]
# mesh: every shape in long_arm.py becomes triangles (kept in $WK/mesh.pkl, so one part can be redone alone).
# bake: unwraps them and paints color, bumps + corner shadow, and metal/roughness/heat from the full-detail shapes.
import sys,os,time,pickle,numpy as np
WK=os.environ.get('WK','/home/claude/work/longarm/wk/')
from bk import *
import bk,long_arm as LA
T0=time.time();log=lambda *a:print(f'{time.time()-T0:5.0f}s',*a,flush=True)
def vnorm(V,Fc):
    n=np.cross(V[Fc[:,1]]-V[Fc[:,0]],V[Fc[:,2]]-V[Fc[:,0]]);o=np.zeros_like(V);[np.add.at(o,Fc[:,i],n) for i in range(3)];return o/(np.linalg.norm(o,axis=1)[:,None]+1e-12)
def dec(V,Fc,n):
    import bpy
    me=bpy.data.meshes.new('d');me.from_pydata(V.tolist(),[],Fc.tolist());ob=bpy.data.objects.new('d',me);bpy.context.scene.collection.objects.link(ob)
    m=ob.modifiers.new('d','DECIMATE');m.ratio=min(1,n/len(Fc));m.use_collapse_triangulate=True;e=ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    v=np.empty(len(e.vertices)*3);e.vertices.foreach_get('co',v);f=np.empty(len(e.polygons)*3,np.int32);e.polygons.foreach_get('vertices',f);bpy.data.objects.remove(ob);return v.reshape(-1,3),f.reshape(-1,3)
def sculpt(n):
    from skimage.measure import marching_cubes
    from scipy.ndimage import map_coordinates as mc
    p=P[n]
    if p['mesh'] is not None: V,Fc=p['mesh'];V=np.asarray(V,float);Fc=np.asarray(Fc,int);return V,Fc,vnorm(V,Fc)
    lo,hi=map(lambda a:np.array(a,float),p['bb']);h=p['h'];sh=np.ceil((hi-lo)/h).astype(int)+1;k=4;cs=np.ceil((hi-lo)/(h*k)).astype(int)+2
    cg=np.stack(np.meshgrid(*[lo[i]+h*k*np.arange(cs[i]) for i in range(3)],indexing='ij'),-1).reshape(-1,3).astype(F);run=lambda g:np.concatenate([p['f'](g[i:i+200000]) for i in range(0,len(g),200000)])
    cd=run(cg).reshape(cs);ii=np.stack(np.meshgrid(*[np.arange(s) for s in sh],indexing='ij'),-1).reshape(-1,3).astype(np.int32);d=mc(cd,(ii/k).T,order=1,mode='nearest').astype(F);near=np.abs(d)<h*k*1.9
    d[near]=run((lo+ii[near]*h).astype(F));d=d.reshape(sh)
    if d.min()>=0: raise SystemExit(n+' is empty')
    d=np.pad(d,1,constant_values=h);V,Fc,_,_=marching_cubes(d,0,spacing=(h,)*3);V=V+lo-h
    if np.einsum('ij,ij->i',V[Fc[:,0]],np.cross(V[Fc[:,1]],V[Fc[:,2]])).sum()<0: Fc=Fc[:,::-1]
    from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components as cc     # crumbs smaller than 1% go away
    _,l=cc(coo_matrix((np.ones(len(Fc)*2),(np.r_[Fc[:,0],Fc[:,1]],np.r_[Fc[:,1],Fc[:,2]])),shape=(len(V),)*2));c=np.bincount(l);Fc=Fc[c[l[Fc[:,0]]]>c.max()*.01]
    V,Fc=dec(V,Fc,p['tris']);V=V.astype(float);Fc=Fc.astype(int);N=vnorm(V,Fc);g=grad(p['f'],V.astype(F),max(h,.012)).astype(float);N=np.where((N*g).sum(1)[:,None]>.2,g*.6+N*.4,N);N/=np.linalg.norm(N,axis=1)[:,None]+1e-9;return V,Fc,N
def meshes(only=None):
    import fnmatch
    fn=WK+'mesh.pkl';M=pickle.load(open(fn,'rb')) if os.path.exists(fn) else {};todo=[n for n in P if (n not in M if not only else any(fnmatch.fnmatch(n,o) for o in only))]
    for n in todo: t=time.time();M[n]=sculpt(n);log(n,len(M[n][1]),'tris',round(time.time()-t,1),'s')
    M={n:M[n] for n in P if n in M};pickle.dump(M,open(fn,'wb'));log('all',sum(len(m[1]) for m in M.values()));return M
# ---------------------------------------------------------------- a still of the whole man for judging the outline (chain and cloak only roughly laid out here; the game moves the real ones)
def still():
    C=np.array([LA.CLV,(-1.72,.34,1.85),(-1.86,.52,1.10),(-2.02,.86,.44),(-2.36,1.34,.14),(-2.94,1.50,.13),(-3.34,1.02,.13),(-3.26,.30,.20),(-2.86,-.72,.60)]);from scipy.interpolate import splprep,splev
    tck,_=splprep(C.T,s=0);s=np.array(splev(np.linspace(0,1,600),tck)).T;L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(s,axis=0),axis=1))];n=14;o=[]
    for i in range(n): a,b=[np.array([np.interp((i+k)/n*L[-1],L,s[:,j]) for j in range(3)]) for k in(0,1)];M=look_at((a+b)/2,b,(0,.2,1) if abs((b-a)[2])<.8*np.linalg.norm(b-a) else (0,1,0))@rot('z',90*(i%2)+20);o.append(M)
    Vs=[];Fs=[];g=np.random.default_rng(2);A1=[((-1.45,.50,3.86),3.3,.24),((-1.12,.62,3.98),3.75,.26),((-.80,.60,3.98),3.1,.25),((-.48,.56,3.90),3.4,.20),((1.42,.16,3.28),1.9,.20),((1.16,.30,3.46),2.7,.22),((.88,.38,3.58),2.2,.18),((-.22,-.30,2.2),1.3,.13),((.02,-.32,2.2),1.65,.14),((.24,-.26,2.2),1.05,.12)]
    for k,(a,ln_,w) in enumerate(A1):
        rows=14;V=[]
        for r in range(rows+1): u=r/rows;ww=w*(1.15-.35*u if u<.93 else .3);x=a[0]*(1+.12*u)+.05*np.sin(u*7+k);y=a[1]+.16+.60*u**1.5*(k<7)+.07*np.sin(u*6+k*1.7);z=a[2]-ln_*u;V+=[(x-ww*(.75 if u>.4 else 1.),y,z),(x+ww*(.75 if u>.4 else 1.),y+.05,z)]
        f=[];[f.extend([(2*r,2*r+1,2*r+3),(2*r,2*r+3,2*r+2)]) for r in range(rows)];Vs.append(np.array(V));Fs.append(np.array(f))
    return o,join(list(zip(Vs,Fs)))
VW=dict(front=((-.35,-11.2,1.75),(-.72,0,2.5),33),hero=((-.35,-9.5,.9),(-.72,0,2.3),34),q=((-6,-8,2.2),(-.7,0,2.1),30),q2=((5.5,-8,2.2),(-.7,0,2.1),30),side=((-10,-.2,2),(-.4,.2,2.1),30),back=((3,9.5,3),(-.7,0,2.1),30),game=((-.6,-9.5,12.5),(-.6,-.0,1.),45),face=((-.5,-4.2,3.3),(.1,0,3.45),30),top=((.6,-3.4,6.2),(.0,-.2,3.4),30),fist=((-5.6,-4.4,2.4),(-3.05,-1.,.6),30),hand=((3.4,-3.,1.9),(1.3,-.2,1.5),24),legs=((1.5,-5.5,1.6),(0,0,1.1),30))
def outline(out,views,gray=False,size=520,only=None):
    import bpy,addon_utils,cv2;from mathutils import Vector
    bpy.ops.wm.read_factory_settings(use_empty=True);M=pickle.load(open(WK+'mesh.pkl','rb'));Ls,cloak=still();addon_utils.enable('cycles');s=bpy.context.scene;ms={k:m for k,m in M.items() if k in P and P[k]['mat'] in('atlas','heart') and (k[0]!='_')}
    G=rot('z',-14)@rot('x',0);A_=[]
    for k,(V,Fc,N) in ms.items():
        b=P[k]['inst'][0][1]
        if b in('fist','tha','thb') or (b and b[0]=='f' and b[1:2].isdigit()): MM=tr(*LA.FIST)@G@tr(*[-x for x in LA.FIST]);V=V@MM[:3,:3].T+MM[:3,3]
        A_.append((V,Fc))
    A_+=[moved(M['link'][:2],m) for m in Ls]
    def ob(V,Fc,c,nm,smooth=True):
        me=bpy.data.meshes.new(nm);me.from_pydata(V.tolist(),[],np.asarray(Fc).tolist());o=bpy.data.objects.new(nm,me);s.collection.objects.link(o);m=bpy.data.materials.new(nm);m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links
        if gray: n['Principled BSDF'].inputs['Base Color'].default_value=(*c,1);n['Principled BSDF'].inputs['Roughness'].default_value=.42;n['Principled BSDF'].inputs['Metallic'].default_value=.0 if nm=='cloak' else .55
        else: e=n.new('ShaderNodeEmission');e.inputs[0].default_value=(0,0,0,1);l.new(e.outputs[0],n['Material Output'].inputs[0])
        me.materials.append(m);me.polygons.foreach_set('use_smooth',np.full(len(Fc),smooth))
    ob(*join(A_),(.30,.33,.38),'iron')
    if not only: ob(*cloak,(.16,.05,.05),'cloak')
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;bg=w.node_tree.nodes['Background'];bg.inputs[0].default_value=(.20,.22,.30,1) if gray else (.62,.60,.58,1);bg.inputs[1].default_value=.6 if gray else 1.
    if gray:
        for loc_,tg,pw,co,sz in(((-6,-6,9),(0,0,2),1500,(1,.93,.85),3),((7,5,7),(0,0,3),1800,(.6,.75,1),3),((-7,6,4),(0,0,2),900,(1,.6,.5),2)):
            l=bpy.data.lights.new('a','AREA');l.energy=pw;l.color=co;l.size=sz;o=bpy.data.objects.new('a',l);o.location=loc_;s.collection.objects.link(o);o.rotation_euler=(Vector(tg)-o.location).to_track_quat('-Z','Y').to_euler()
    bpy.ops.mesh.primitive_plane_add(size=60,location=(0,0,-.004));m=bpy.data.materials.new('fl');m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links
    if gray: n['Principled BSDF'].inputs['Base Color'].default_value=(.16,.17,.2,1)
    else: e=n.new('ShaderNodeEmission');e.inputs[0].default_value=(.50,.48,.46,1);l.new(e.outputs[0],n['Material Output'].inputs[0])
    bpy.context.object.data.materials.append(m)
    s.render.engine='CYCLES';s.cycles.samples=20 if gray else 4;s.cycles.use_denoising=gray;s.cycles.max_bounces=2;s.render.resolution_x=s.render.resolution_y=size;s.view_settings.view_transform='Standard';s.render.threads_mode='FIXED';s.render.threads=2
    c=bpy.data.cameras.new('c');c.lens_unit='FOV';cam=bpy.data.objects.new('cam',c);s.collection.objects.link(cam);s.camera=cam;im=[]
    for v in views: a,b,f=VW[v];c.angle=np.radians(f);cam.location=a;cam.rotation_euler=(Vector(b)-Vector(a)).to_track_quat('-Z','Y').to_euler();s.render.filepath=WK+'_v.png';bpy.ops.render.render(write_still=True);im.append(cv2.imread(WK+'_v.png'))
    cols=min(4,len(im)) if len(im)!=4 else 2
    while len(im)%cols: im.append(np.zeros_like(im[0]))
    cv2.imwrite(out,np.vstack([np.hstack(im[i:i+cols]) for i in range(0,len(im),cols)]));log('picture',out)
if __name__=='__main__':
    j=sys.argv[1]
    if j=='mesh': meshes(sys.argv[2].split(',') if len(sys.argv)>2 else None)
    elif j=='outline': outline(sys.argv[2],sys.argv[3].split(','),'gray' in sys.argv,int(sys.argv[4]) if len(sys.argv)>4 and sys.argv[4].isdigit() else 520,'nocloak' in sys.argv)
    elif j=='bake': import bake;bake.run(int(sys.argv[2]) if len(sys.argv)>2 else 2048)
