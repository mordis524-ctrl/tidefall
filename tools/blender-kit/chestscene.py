import os;os.environ.setdefault('OUT','chest')
from scene import *
HZ,HY=.88,.62
RAR=dict(common=(.80,.92,1.),magic=(.10,.38,1.),rare=(1.,.60,.06),epic=(.58,.12,1.),legendary=(1.,.24,.02))
def build(col=(1.,.60,.06)):
    M={};m=bpy.data.materials.new('Chest');n,l=nodes(m);b=n['Principled BSDF'];t=n.new('ShaderNodeTexImage');t.image=bpy.data.images.load(W_+'chest_atlas.png');l.new(t.outputs[0],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.42;M['atlas']=m
    for k,nm in(('glow','Glow'),('gem','GlowGem'),('rays','GlowRays')):
        m=bpy.data.materials.new(nm);n,l=nodes(m);b=n['Principled BSDF'];b.inputs['Roughness'].default_value=.4;M[k]=m
        if k=='rays':
            m.surface_render_method='BLENDED';v=n.new('ShaderNodeVertexColor');v.layer_name='Fade';l.new(v.outputs['Alpha'],b.inputs['Alpha'])
    G={}
    for n,e in D.items():
        for i in e['inst']: G.setdefault(i['bone'],[]).append((n,e,i))
    root=bpy.data.objects.new('TreasureChest',None);bpy.context.scene.collection.objects.link(root);O={'root':root}
    for g,L in G.items():
        V=[];N=[];Fc=[];UV=[];MI=[];AL=[];o=0;used=[]
        for n,e,i in L:
            k=e['mat']
            if k not in used: used.append(k)
            V.append(i['V']);N.append(i['N']);Fc.append(np.asarray(i['F']).astype(int)+o);UV.append(e['uv']);MI+= [used.index(k)]*len(i['F']);AL.append(e.get('alpha',np.ones(len(i['V']))));o+=len(i['V'])
        V=np.vstack(V);N=np.nan_to_num(np.vstack(N));Fc=np.vstack(Fc);UV=np.vstack(UV);AL=np.concatenate(AL);pv=np.array((0,HY,HZ)) if g=='lid' else np.array((0,0,.87)) if g=='seam' else np.array((0,0,.55)) if g in('rays','loot') else np.zeros(3)
        nm={'base':'Base','lid':'Lid','loot':'Treasure','rays':'LightRays','seam':'SeamLight'}[g];me=bpy.data.meshes.new(nm);me.from_pydata((V-pv).tolist(),[],Fc.tolist())
        for k in used: me.materials.append(M[k])
        me.polygons.foreach_set('material_index',np.array(MI,np.int32));me.polygons.foreach_set('use_smooth',np.ones(len(Fc),bool));li=np.empty(len(me.loops),np.int32);me.loops.foreach_get('vertex_index',li)
        if 'atlas' in used: uv=me.uv_layers.new(name='UVMap');u=UV[li].copy();u[:,1]=1-u[:,1];uv.data.foreach_set('uv',u.astype(np.float32).ravel())
        if g=='rays':
            ca=me.color_attributes.new('Fade','FLOAT_COLOR','POINT');c=np.ones((len(V),4),np.float32);c[:,3]=AL;ca.data.foreach_set('color',c.ravel());me.color_attributes.active_color=ca
        me.normals_split_custom_set_from_vertices(N.tolist());me.update();print('mesh',nm,'BAD' if me.validate() else 'ok',len(Fc))
        ob=bpy.data.objects.new(nm,me);ob.location=pv;ob.parent=root;bpy.context.scene.collection.objects.link(ob);O[g]=ob
    recolor(col);return O
def recolor(c,glow=2.2,rays=1.5,gem=.75):
    for n,s in(('Glow',glow),('GlowRays',rays),('GlowGem',gem)):
        b=bpy.data.materials[n].node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*[x*(1 if n=='GlowGem' else .4) for x in c],1);b.inputs['Emission Color'].default_value=(*c,1);b.inputs['Emission Strength'].default_value=s;b.inputs['Roughness'].default_value=.12 if n=='GlowGem' else .4
E3=lambda k:k*k*(3-2*k)
def pose(O,f):   # f in frames at 30 per second; opens between 12 and 30
    t=f/30;an=min(f/12,1);sh=math.sin(f*2.6)*.030*an*(f<12)
    sq=1-.10*E3(min(max((f-7)/5,0),1))*(1-min(max((f-12)/3,0),1))+.09*math.exp(-max(f-13,0)/4)*math.sin(max(f-13,0)*.75)*(f>13)
    O['root'].scale=(1/math.sqrt(sq),1/math.sqrt(sq),sq);O['root'].rotation_euler=(0,sh,0);O['root'].location=(0,0,.0)
    a=0
    if f>12: u=(f-12)/30;a=112*(1-math.exp(-u*7.5)*math.cos(u*13))
    a+=2.2*abs(math.sin(f*1.7))*an*(f<=12);O['lid'].rotation_euler=(-math.radians(a),0,0)
    r=0 if f<13 else 1-math.exp(-(f-13)/4.5)*math.cos((f-13)*.33);O['rays'].scale=(max(.55+.45*r,.01) if r>0 else .01,max(r,.01),max(r,.01))
    O['seam'].scale=(1,1,1 if f<12 else max(1-(f-12)/4,.001))
    p=0 if f<13 else math.exp(-(f-13)/5.5)*math.sin((f-13)*.55);O['loot'].scale=(1,1,1+.45*max(p,-.25));O['loot'].location=(0,0,.55+.10*max(p,0)*1.)
    return min(max((f-12)/8,0),1)
def chestlights():
    light('AREA',(-4,-5,6),(0,0,.7),430,(1,.90,.76),2.6);light('AREA',(5,-3,2.5),(0,0,.7),150,(.55,.65,1),3);light('AREA',(2,5,4.5),(0,0,.9),420,(1,.55,.62),2)
