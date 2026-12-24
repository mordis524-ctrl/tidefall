# bones, clips and pictures into assets/models/seraph/.   python3 ship.py [1 = the pictures, too]
import bpy,sys,os,pickle,json,cv2,time,numpy as np
import clips,bk,bones as B
import scene as S
WK=os.environ.get('WK','/tmp/sw/');OUT=os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../assets/models/seraph'))+'/';os.makedirs(OUT,exist_ok=True)
FLIP=np.array([-1.,1,1])
def gather():
    D=pickle.load(open(WK+'low.pkl','rb'));V=[];N=[];Fc=[];U=[];M=[];W={};o=0;order=['body','wing']
    for name,q in D.items():
        w=B.hold(name,q['V'])
        if name=='arm':      # her shoulder plate is a plate of its own: cut loose from the arm, so nothing between them can stretch
            top=(w['cap'][q['F']].mean(1)>.5);old=[];new=[];n=0
            for m in(top,~top): u,j=np.unique(q['F'][m],return_inverse=True);old.append(u);new.append(j.reshape(-1,3)+n);n+=len(u)
            i=np.concatenate(old);k=len(old[0]);q={**q,'V':q['V'][i],'N':q['N'][i],'uv':q['uv'][i],'F':np.vstack(new)};w=B.hold(name,q['V']);r=1-w['cap'];c=np.arange(len(i))<k;rest=np.where(r>1e-3,r,1)
            w={b:np.where(c,0.,np.where(r>1e-3,x/rest,1. if b=='up' else 0.)) for b,x in w.items() if b!='cap'};w['cap']=c*1.
        for side in('R','L'):
            v=q['V'] if side=='R' else q['V']*FLIP;n=q['N'] if side=='R' else q['N']*FLIP;f=q['F'] if side=='R' else q['F'][:,::-1]
            V.append(B.to_b(v));N.append(np.stack([n[:,0],-n[:,2],n[:,1]],1));Fc.append(f+o);U.append(q['uv']);M.append(np.full(len(f),order.index(q['mat'])))
            for b,x in w.items(): W.setdefault(b if b in B.ONCE else b+side,[]).append((o,np.asarray(x,float)))
            o+=len(v)
    V,N,Fc,U,M=np.vstack(V),np.vstack(N),np.vstack(Fc),np.vstack(U),np.concatenate(M);m=np.abs(V[:,0])<1e-6;N[m,0]=0;N/=np.linalg.norm(N,axis=1)[:,None]+1e-9;return V,N,Fc,U,M,W
def reach(k,fr):      # her hands can't reach farther than her arms: the sword comes along. A hand that has let go (handL.h under .5) leaves its sword alone
    P0={n:np.append(v,1.) for n,_,v in bk.BONES};far=0;fn=bk.CLIPS[k]['fn']
    for f,D in enumerate(fr):
        c=fn(f) if fn else {}
        for s_ in 'RL':
            h=float(np.clip(c.get(f'hand{s_}.h',(1,))[0],0,1));g=(D['hand'+s_]@P0['hand'+s_]-D['sword'+s_]@P0['hand'+s_])[:3]*h;far=max(far,np.linalg.norm(g));D['sword'+s_]=bk.tr(*g)@D['sword'+s_]
    print(k,'farthest reach put right by',round(far,2),'m')
if __name__=='__main__':
    t=time.time();bpy.ops.wm.read_factory_settings(use_empty=True);V,N,Fc,U,M,W=gather();me=bpy.data.meshes.new('seraph');me.from_pydata(V.tolist(),[],Fc.tolist())
    for k in('body','wing'): m=bpy.data.materials.new(k);m.use_nodes=True;me.materials.append(m)
    me.polygons.foreach_set('material_index',M.astype(np.int32));me.polygons.foreach_set('use_smooth',np.ones(len(Fc),bool));uv=me.uv_layers.new(name='UVMap');li=np.empty(len(me.loops),np.int32);me.loops.foreach_get('vertex_index',li);u=U[li].copy();u[:,1]=1-u[:,1];uv.data.foreach_set('uv',u.astype(np.float32).ravel())
    me.normals_split_custom_set_from_vertices(N.tolist());me.update();ob=bpy.data.objects.new('seraph',me);bpy.context.scene.collection.objects.link(ob)
    R={k:bk.solve(c) for k,c in bk.CLIPS.items()};
    for k,fr in R.items(): reach(k,fr)
    # is anything stretched? every edge of her against the same edge at rest
    W4=np.zeros((len(V),len(bk.BONES)));ix={n:i for i,(n,_,_) in enumerate(bk.BONES)}
    for b,l in W.items():
        for o_,w in l: W4[o_:o_+len(w),ix[b]]=w
    W4/=W4.sum(1)[:,None];E=np.unique(np.sort(np.r_[Fc[:,:2],Fc[:,1:]],1),axis=0);L0=np.linalg.norm(V[E[:,0]]-V[E[:,1]],axis=1);Vh=np.c_[V,np.ones(len(V))];ok=L0>.02
    for k,fr in R.items():
        worst=[]
        for D in fr[::4]: X=np.einsum('vb,bij,vj->vi',W4,np.stack([D[n] for n,_,_ in bk.BONES]),Vh)[:,:3];worst.append(np.linalg.norm(X[E[:,0]]-X[E[:,1]],axis=1)[ok]/L0[ok])
        q=np.max(worst,0);i=np.argsort(-q)[:4];print(k,'edges stretched more than 1.6 times:',int((q>1.6).sum()),'of',len(q),'worst',q[i].round(2),[max(ix,key=lambda n:W4[E[ok][j,0],ix[n]]) for j in i],[((V[E[ok][j,0]]/5+[0,-.16,-.538])[[0,2,1]]).round(3).tolist() for j in i[:3]],'middle of them all',((V[E[ok][q>1.6,0]]/5+[0,-.16,-.538])[:,[0,2,1]]*[1,1,-1]).round(2)[::60].tolist())
    print('clips solved',round(time.time()-t,1),flush=True);S.rig(ob,W,bk.BONES,R);bpy.context.scene.frame_set(0);o=OUT+'seraph.glb'
    bpy.ops.export_scene.gltf(filepath=o,export_format='GLB',export_image_format='NONE',export_animation_mode='ACTIONS',export_optimize_animation_size=True,export_optimize_animation_keep_anim_armature=False,export_force_sampling=True,export_yup=True,export_apply=False,export_skins=True,export_animations=True,export_influence_nb=4,export_tangents=False)
    S.squeeze(o,bk.CLIPS);y=lambda v:[round(float(v[0]),4),round(float(v[2]),4),round(float(-v[1]),4)]
    json.dump(dict(height=4.3,points={n:y(v) for n,_,v in bk.BONES},blade={k:y(np.array(dict((n,v) for n,_,v in bk.BONES)['sword'+k])+np.array(bk.HELD['sword'+k][0])*2.62) for k in 'RL'},clips={k:{'seconds':round(c['n']/30,2),'loop':c['loop'],**({'hit':[round(h/30,3) for h in c['hit']] if isinstance(c['hit'],list) else round(c['hit']/30,3)} if c['hit'] else {}),'note':c['note']} for k,c in bk.CLIPS.items()}),open(OUT+'seraph.json','w'),indent=1)
    if len(sys.argv)>1:
        for p in('body','wing'):
            for n,q in(('paint',88),('normal',86)): cv2.imwrite(OUT+f'{p}_{n}.webp',cv2.imread(WK+f'{p}_{n}.png'),[cv2.IMWRITE_WEBP_QUALITY,q])
    print({f:os.path.getsize(OUT+f)//1024 for f in os.listdir(OUT)},round(time.time()-t,1))
