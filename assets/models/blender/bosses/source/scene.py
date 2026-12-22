# load a built boss into Blender, with bones and clips. usage: python3 scene.py <boss> export <out.glb> [quality] | view <views> <size> <samples> [clip:frame]
import bpy,sys,os,math,json,struct,pickle,importlib,time,numpy as np
from mathutils import Matrix,Vector
WK=os.environ.get('WK','/home/claude/work/')
def nodes(m): m.use_nodes=True;return m.node_tree.nodes,m.node_tree.links
def srgb(h): h=h.lstrip('#');return [((c+.055)/1.055)**2.4 if c>.04045 else c/12.92 for c in(int(h[i:i+2],16)/255 for i in(0,2,4))]
def load(name,D):
    M=[];order=['atlas']+list(D['glow']);m=bpy.data.materials.new(name);n,l=nodes(m);b=n['Principled BSDF'];t=n.new('ShaderNodeTexImage');t.image=bpy.data.images.load(WK+name+'_atlas.png');l.new(t.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.62;b.inputs['Metallic'].default_value=0;M.append(m)
    for k,g in D['glow'].items():
        m=bpy.data.materials.new('glow_'+k);n,l=nodes(m);b=n['Principled BSDF'];c=srgb(g['color']);b.inputs['Base Color'].default_value=(*[x*g.get('base',1) for x in c],1);b.inputs['Emission Color'].default_value=(*c,1);b.inputs['Emission Strength'].default_value=g['strength'];b.inputs['Roughness'].default_value=.4
        if g['alpha']<1: b.inputs['Alpha'].default_value=g['alpha'];m.surface_render_method='BLENDED'
        M.append(m)
    V=[];N=[];Fc=[];UV=[];MI=[];W={};o=0
    for pn,e in D['parts'].items():
        for i in e['inst']:
            V.append(i['V']);N.append(i['N']);Fc.append(np.asarray(i['F']).astype(int)+o);UV.append(e['uv']);MI.append(np.full(len(i['F']),order.index(e['mat'])))
            for b,w in i['W'].items(): W.setdefault(b,[]).append((o,w))
            o+=len(i['V'])
    V=np.vstack(V);N=np.nan_to_num(np.vstack(N));Fc=np.vstack(Fc);UV=np.vstack(UV);MI=np.concatenate(MI);me=bpy.data.meshes.new(name);me.from_pydata(V.tolist(),[],Fc.tolist())
    for m in M: me.materials.append(m)
    me.polygons.foreach_set('material_index',MI.astype(np.int32));me.polygons.foreach_set('use_smooth',np.ones(len(Fc),bool));uv=me.uv_layers.new(name='UVMap');li=np.empty(len(me.loops),np.int32);me.loops.foreach_get('vertex_index',li);u=UV[li].copy();u[:,1]=1-u[:,1];uv.data.foreach_set('uv',u.astype(np.float32).ravel())
    me.normals_split_custom_set_from_vertices(N.tolist());me.update();ob=bpy.data.objects.new(name,me);bpy.context.scene.collection.objects.link(ob);ob['z']=(float(V[:,2].min()),float(V[:,2].max()));return ob,W
def rig(ob,W,bones,anims):
    s=bpy.context.scene;s.render.fps=30;ad=bpy.data.armatures.new('Rig');ar=bpy.data.objects.new('Rig',ad);s.collection.objects.link(ar);bpy.context.view_layer.objects.active=ar;bpy.ops.object.mode_set(mode='EDIT')
    for n,p,v in bones:
        b=ad.edit_bones.new(n);b.head=v;b.tail=(v[0],v[1]+.12,v[2]);b.roll=0
        if p: b.parent=ad.edit_bones[p]
    bpy.ops.object.mode_set(mode='OBJECT');PAR={n:p for n,p,_ in bones}
    for n,p,_ in bones:
        g=ob.vertex_groups.new(name=n)
        for o,w in W.get(n,[]):
            if np.all(w==1): g.add(list(range(o,o+len(w))),1.,'REPLACE')
            else:
                for i in np.nonzero(w>.004)[0]: g.add([o+int(i)],float(w[i]),'REPLACE')
    for b in W:
        if b not in PAR: raise SystemExit('skin uses unknown bone '+str(b))
    ob.parent=ar;m=ob.modifiers.new('rig','ARMATURE');m.object=ar;rest={b.name:np.array(b.matrix_local) for b in ad.bones};acts={};ar.animation_data_create()
    for pb in ar.pose.bones: pb.rotation_mode='QUATERNION'
    for an,fr in anims.items():
        act=bpy.data.actions.new(an);act.use_fake_user=True;ar.animation_data.action=act;nf=len(fr)
        for n,p,_ in bones:
            Rn=rest[n];iR=np.linalg.inv(Rn);loc=np.empty((nf,3));qt=np.empty((nf,4));sz=np.empty(nf);last=None
            pre=None if p is None else np.linalg.inv(np.linalg.inv(rest[p])@Rn);ip=None if p is None else np.linalg.inv(rest[p])
            for f,D in enumerate(fr):
                Pm=D[n]@Rn;B=iR@Pm if p is None else pre@(ip@np.linalg.inv(D[p]))@Pm;k=abs(np.linalg.det(B[:3,:3]))**(1/3);q=Matrix((B[:3,:3]/k).tolist()).to_quaternion()
                if last is not None and last.dot(q)<0: q.negate()
                last=q;qt[f]=q;loc[f]=B[:3,3];sz[f]=k
            def curve(path,ix,v):
                fc=act.fcurve_ensure_for_datablock(ar,f'pose.bones["{n}"].{path}',index=ix);fc.keyframe_points.add(nf);fc.keyframe_points.foreach_set('co',np.stack([np.arange(nf),v],1).ravel());fc.keyframe_points.foreach_set('interpolation',np.ones(nf,np.int32));fc.update()
            for i in range(4): curve('rotation_quaternion',i,qt[:,i])
            if np.abs(loc).max()>1e-4:
                for i in range(3): curve('location',i,loc[:,i])
            if np.abs(sz-1).max()>1e-3:
                for i in range(3): curve('scale',i,sz)
        acts[an]=act
    return ar,acts
def play(ar,act): ar.animation_data.action=act;ar.animation_data.action_slot=act.slots[0]
def look(ob,t): ob.rotation_euler=(Vector(t)-ob.location).to_track_quat('-Z','Y').to_euler()
def lamp(kind,loc,target,power,col,size=2.):
    l=bpy.data.lights.new(kind,kind);l.energy=power;l.color=col;l.size=size;o=bpy.data.objects.new(kind,l);o.location=loc;bpy.context.scene.collection.objects.link(o);look(o,target)
def stage(H):
    s=bpy.context.scene;w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;bg=w.node_tree.nodes['Background'];bg.inputs[0].default_value=(.17,.14,.36,1);bg.inputs[1].default_value=.95;k=H/3.6
    bpy.ops.mesh.primitive_plane_add(size=60*k,location=(0,0,-.005));m=bpy.data.materials.new('floor');n,l=nodes(m);n['Principled BSDF'].inputs['Base Color'].default_value=(.08,.07,.16,1);n['Principled BSDF'].inputs['Roughness'].default_value=.5;bpy.context.object.data.materials.append(m)
    lamp('AREA',(-4.5*k,-5*k,7*k),(0,0,1.4*k),760*k*k,(1,.86,.68),3*k);lamp('AREA',(5*k,-4*k,3.5*k),(0,0,1.4*k),330*k*k,(.55,.62,1),4*k);lamp('AREA',(2.5*k,6*k,5.5*k),(0,0,1.8*k),560*k*k,(1,.45,.62),2.5*k)
VIEWS=dict(front=(0,-1,.12),side=(1,-.05,.12),hero=(-.55,-1,.28),hero2=(.62,-1,.3),back=(.35,1,.35),game=(0,-1,1.32),face=(-.25,-1,.1))
def main():
    name,job=sys.argv[1:3];bpy.ops.wm.read_factory_settings(use_empty=True);D=pickle.load(open(WK+name+'.pkl','rb'));importlib.import_module(name);import bk
    ob,W=load(name,D);t=time.time();R={}
    want=None if job=='export' else [a.split(':')[0] for a in sys.argv[6:]]
    for k,c in bk.CLIPS.items():
        if want is None or k in want: R[k]=bk.solve(c)
    # the game pins the sideways movement of any bone called hips (js/models.js), so ours is called pelvis
    nm=lambda b:'pelvis' if b=='hips' else b;W={nm(b):v for b,v in W.items()};R={k:[{nm(b):m for b,m in d.items()} for d in v] for k,v in R.items()};BN=[(nm(n),p and nm(p),v) for n,p,v in bk.BONES]
    if not bk.BONES:
        ar,acts=None,{}
    else: ar,acts=rig(ob,W,BN,R)
    print('rigged',round(time.time()-t,1),flush=True)
    if job=='export': export(name,D,sys.argv[3],int(sys.argv[4]) if len(sys.argv)>4 else 84,bk);return
    import addon_utils;addon_utils.enable('cycles');s=bpy.context.scene;H=ob['z'][1];stage(H);size,spp=int(sys.argv[4]),int(sys.argv[5]);s.render.engine='CYCLES';s.cycles.samples=spp;s.cycles.use_denoising=True;s.cycles.max_bounces=3;s.render.resolution_x=s.render.resolution_y=size;s.view_settings.view_transform='Standard'
    c=bpy.data.cameras.new('c');c.lens_unit='FOV';c.angle=math.radians(28);cam=bpy.data.objects.new('cam',c);s.collection.objects.link(cam);s.camera=cam;ims=[]
    poses=sys.argv[6:] or [None]
    for ps in poses:
        if ps: a,f=ps.split(':');play(ar,acts[a]);s.frame_set(int(f))
        elif ar: ar.animation_data.action=None;[setattr(b,'matrix_basis',Matrix()) for b in ar.pose.bones]
        for v in sys.argv[3].split(','):
            z=1.
            if '@' in v: v,z=v.split('@');z=float(z)
            d=Vector(VIEWS[v]).normalized();wd=max(max(abs(c_[0]) for c_ in ob.bound_box)*2,H);tz=H*(.5 if v!='face' else bk.CFG.get('face',.7));dist=wd*1.25/(2*math.tan(math.radians(14)))*z*(.45 if v=='face' else 1);cam.location=Vector((0,bk.CFG.get('cy',0),tz))+d*dist;look(cam,(0,bk.CFG.get('cy',0),tz));p=f'{WK}{name}_{v}.png';s.render.filepath=p;bpy.ops.render.render(write_still=True);ims.append(p)
            import cv2;im=cv2.imread(p);ims[-1]=im
    n=len(ims);cols=min(n,4);import cv2
    while len(ims)%cols: ims.append(np.zeros_like(ims[0]))
    cv2.imwrite(WK+name+'_sheet.jpg',np.vstack([np.hstack(ims[i:i+cols]) for i in range(0,len(ims),cols)]),[1,88]);print('views',round(time.time()-t,1))
def export(name,D,out,Q,bk):
    bpy.context.scene.frame_set(0)
    bpy.ops.export_scene.gltf(filepath=out,export_format='GLB',export_image_format='WEBP',export_image_quality=Q,export_animation_mode='ACTIONS',export_optimize_animation_size=True,export_optimize_animation_keep_anim_armature=False,export_force_sampling=True,export_yup=True,export_apply=False,export_skins=bool(bk.BONES),export_animations=bool(bk.BONES),export_influence_nb=4,export_tangents=False)
    squeeze(out,bk.CLIPS);yup=lambda v:[round(float(v[0]),4),round(float(v[2]),4),round(float(-v[1]),4)]
    info=dict(bk.CFG.get('json',{}))
    if bk.CLIPS: info['clips']={k:{'seconds':round(c['n']/30,2),'loop':c['loop'],**({'hit':round(c['hit']/30,2)} if c['hit'] else {}),'note':c['note']} for k,c in bk.CLIPS.items()}
    if 'weapons' in bk.CFG: info['weapons']=[dict(file=w['file'],bone=w['bone'],length=w['length'],grip=round(w['grip'],3),dir=yup(w['dir']),face=yup(w['face'])) for w in bk.CFG['weapons']]
    if 'game' in bk.CFG: info['game']=bk.CFG['game']
    json.dump(info,open(out[:-4]+'.json','w'),indent=1)
CT={5120:('i1',1),5121:('u1',1),5122:('<i2',2),5123:('<u2',2),5125:('<u4',4),5126:('<f4',4)};NC=dict(SCALAR=1,VEC2=2,VEC3=3,VEC4=4,MAT4=16)
def thin(v,tol):   # keep only the keys a straight line cannot rebuild
    n=len(v);keep=np.zeros(n,bool);keep[[0,n-1]]=True;st=[(0,n-1)]
    while st:
        a,b=st.pop()
        if b-a<2: continue
        t=(np.arange(a+1,b)-a)[:,None]/(b-a);e=np.abs(v[a+1:b]-(v[a]*(1-t)+v[b]*t)).max(1);i=e.argmax()
        if e[i]>tol: k=a+1+i;keep[k]=True;st+=[(a,k),(k,b)]
    return keep
def squeeze(out,clips):
    b=open(out,'rb').read();l=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+l]);bn=b[28+l:]
    def rd(i): a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];t=CT[a['componentType']];n=NC[a['type']];return np.frombuffer(bn,t[0],a['count']*n,v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,n)
    nb=bytearray();bvs=[];acc=[]
    def put(arr,ty,ct,norm=False,mm=False,target=None):
        while len(nb)%4: nb.append(0)
        raw=arr.tobytes();bv=dict(buffer=0,byteOffset=len(nb),byteLength=len(raw))
        if target: bv['target']=target
        nb.extend(raw);bvs.append(bv);a=dict(bufferView=len(bvs)-1,componentType=ct,count=len(arr),type=ty)
        if norm: a['normalized']=True
        if mm: a['min']=[float(x) for x in arr.min(0)];a['max']=[float(x) for x in arr.max(0)]
        acc.append(a);return len(acc)-1
    for m in j['meshes']:
        for p in m['primitives']:
            at=p['attributes'];n={};n['POSITION']=put(rd(at['POSITION']).copy(),'VEC3',5126,mm=True,target=34962);q=np.round(rd(at['NORMAL'])*127).astype('i1');n['NORMAL']=put(np.hstack([q,np.zeros((len(q),1),'i1')]),'VEC3',5120,True,target=34962);bvs[-1]['byteStride']=4
            if 'TEXCOORD_0' in at and not j['materials'][p['material']]['name'].startswith('glow_'): n['TEXCOORD_0']=put(np.round(np.clip(rd(at['TEXCOORD_0']),0,1)*65535).astype('<u2'),'VEC2',5123,True,target=34962)
            if 'JOINTS_0' in at:
                n['JOINTS_0']=put(rd(at['JOINTS_0']).astype('u1'),'VEC4',5121,target=34962);w=rd(at['WEIGHTS_0']).astype('f8');w=np.round(w/w.sum(1)[:,None]*255).astype(int);w[np.arange(len(w)),w.argmax(1)]+=255-w.sum(1);n['WEIGHTS_0']=put(w.astype('u1'),'VEC4',5121,True,target=34962)
            ix=rd(p['indices']);p['attributes']=n;p['indices']=put(ix.astype('<u2') if ix.max()<65536 else ix.astype('<u4'),'SCALAR',5123 if ix.max()<65536 else 5125,target=34963)
    for s in j.get('skins',[]): s['inverseBindMatrices']=put(rd(s['inverseBindMatrices']).copy(),'MAT4',5126)
    tc={}
    for a in j.get('animations',[]):
        ch=[];sm=[];mx=0
        for c in a['channels']:
            s=a['samplers'][c['sampler']];v=rd(s['output']).astype('f8');nd=j['nodes'][c['target']['node']];pth=c['target']['path'];t=rd(s['input']);mx=max(mx,float(t[-1,0]))
            rest=np.array(nd.get(pth,dict(translation=[0,0,0],rotation=[0,0,0,1],scale=[1,1,1])[pth]))
            if pth!='rotation' and np.abs(v-rest).max()<2e-4: continue
            if pth=='rotation' and np.abs(v-rest).max()<2e-4: continue
            k=thin(v,.0022 if pth=='rotation' else .0025) if len(v)>2 else np.ones(len(v),bool);t=t[k];v=v[k];key=t.tobytes()
            if key not in tc: tc[key]=put(t.copy(),'SCALAR',5126,mm=True)
            o=put(np.round(np.clip(v,-1,1)*32767).astype('<i2'),'VEC4',5122,True) if pth=='rotation' else put(v.astype('<f4'),'VEC3',5126);sm.append(dict(input=tc[key],output=o,interpolation='LINEAR'));ch.append(dict(sampler=len(sm)-1,target=c['target']))
        a['channels']=ch;a['samplers']=sm
    kb=0
    for i in j.get('images',[]):
        v=j['bufferViews'][i['bufferView']];raw=np.frombuffer(bn,'u1',v['byteLength'],v.get('byteOffset',0))
        while len(nb)%4: nb.append(0)
        bvs.append(dict(buffer=0,byteOffset=len(nb),byteLength=len(raw)));nb.extend(raw.tobytes());i['bufferView']=len(bvs)-1;kb+=len(raw)//1024
    while len(nb)%4: nb.append(0)
    j['bufferViews']=bvs;j['accessors']=acc;j['buffers']=[dict(byteLength=len(nb))];js=json.dumps(j,separators=(',',':')).encode();js+=b' '*(-len(js)%4)
    open(out,'wb').write(struct.pack('<4sII',b'glTF',2,20+len(js)+8+len(nb))+struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(nb),b'BIN\0')+bytes(nb));tr_=sum(j['accessors'][p['indices']]['count']//3 for m in j['meshes'] for p in m['primitives'])
    print('GLB KB',os.path.getsize(out)//1024,'texture KB',kb,'tris',tr_,'joints',len(j['skins'][0]['joints']) if j.get('skins') else 0,'clips',[a['name'] for a in j.get('animations',[])])
if __name__=='__main__': main()
