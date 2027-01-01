# NEWCHESTS: makes the game's three chests out of the sculpted ones (branch `originals`, chests/): the Grand's corners cut free, seaweed, coral and barnacles grown new, one paint, a soft light inside.
#   pip install bpy;  python3 -I tools/chests/clean.py <folder with the three .glb> <folder for the results>
#   then for each: gltf-transform weld a.glb b.glb;  gltf-transform meshopt b.glb assets/models/chests/<name>.glb --level medium.   chests.webp = WalnutBrass.png as webp, quality 88
import bpy,bmesh,sys,math,random
from mathutils import Vector,Matrix
from mathutils.bvhtree import BVHTree
from collections import defaultdict
IN,OUT=sys.argv[-2:]
CORAL=(.02,.23,.77,.98); WEED=(.27,.48,.77,.98); DEEP=(.52,.73,.77,.98); CREAM=(.77,.98,.52,.73); DARK=(.77,.98,.02,.23)
def tile(t,a,b): return (t[0]+(t[1]-t[0])*(a%1.0001),t[2]+(t[3]-t[2])*(b%1.0001))
def parts(me):
    key={}; par=list(range(len(me.vertices)))
    def f(a):
        while par[a]!=a: par[a]=par[par[a]]; a=par[a]
        return a
    for v in me.vertices:
        k=tuple(round(c,4) for c in v.co)
        if k in key: par[f(v.index)]=f(key[k])
        else: key[k]=v.index
    for e in me.edges: par[f(e.vertices[0])]=f(e.vertices[1])
    g=defaultdict(set)
    for v in me.vertices: g[f(v.index)].add(v.index)
    n=defaultdict(int); m=defaultdict(set)
    for p in me.polygons: r=f(p.vertices[0]); n[r]+=1; m[r].add(me.materials[p.material_index].name.split('.')[0])
    return [dict(v=sorted(s),n=n[r],m=m[r]) for r,s in g.items()]
def drop(o,vs):
    bm=bmesh.new(); bm.from_mesh(o.data); bm.verts.ensure_lookup_table(); bmesh.ops.delete(bm,geom=[bm.verts[i] for i in vs],context='VERTS'); bm.to_mesh(o.data); bm.free()
def add(name,verts,faces,uvs,parent,mat,smooth=True):   # verts in world meters, uvs per face corner
    me=bpy.data.meshes.new(name); inv=parent.matrix_world.inverted(); me.from_pydata([inv@Vector(v) for v in verts],[],faces)
    l=me.uv_layers.new(name='UVMap'); i=0
    for p,u in zip(me.polygons,uvs):
        p.use_smooth=smooth
        for k in range(len(p.vertices)): l.data[p.loop_start+k].uv=u[k]
    me.materials.append(mat); o=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o); o.parent=parent; return o
def join(a,bs):
    bpy.ops.object.select_all(action='DESELECT')
    for b in bs: b.select_set(True)
    a.select_set(True); bpy.context.view_layer.objects.active=a; bpy.ops.object.join()

def barnacle(c,ax,r,h,mat,parent,rnd):
    ax=ax.normalized(); a=ax.orthogonal().normalized(); b=ax.cross(a); N=12; V=[];F=[];U=[]
    off=rnd.random()*6; rings=[(1.0,0),(.86,.42),(.62,.86),(.5,1.0),(.38,.93),(.25,.45)]
    for k,(q,z) in enumerate(rings):
        for i in range(N):
            t=i/N*2*math.pi+off; w=q*(1+(.07 if i%2 else -.07)*(k<4)); hh=z*h*(1+.07*math.sin(3*t) if k in (2,3,4) else 1)
            V.append(c+a*(math.cos(t)*w*r)+b*(math.sin(t)*w*r)+ax*hh)
    for k in range(len(rings)-1):
        for i in range(N):
            j=(i+1)%N; F.append((k*N+i,k*N+j,(k+1)*N+j,(k+1)*N+i)); T=CREAM if k<4 else DARK
            U.append([tile(T,x,y) for x,y in ((i/N,k/6),((i+1)/N,k/6),((i+1)/N,(k+1)/6),(i/N,(k+1)/6))])
    F.append(tuple((len(rings)-1)*N+i for i in range(N))); U.append([tile(DARK,.5,.5)]*N)
    return add('barnacle',V,F,U,parent,mat)

def coral(base,mat,parent,tree):
    # branches as strings of balls, melted into one body, then smoothed and thinned out
    mb=bpy.data.metaballs.new('c'); mb.resolution=.0075; mb.render_resolution=.0075; mb.threshold=.35; mo=bpy.data.objects.new('c',mb); bpy.context.scene.collection.objects.link(mo)
    def limb(p,d,l,r0,r1,bend):
        p=Vector(p); d=Vector(d).normalized(); n=max(6,int(l/.008)); tip=None
        for i in range(n+1):
            t=i/n; e=mb.elements.new(); e.co=p; e.radius=(r0+(r1-r0)*t)*1.75; d=(d+Vector(bend)*(l/n)*6).normalized(); p=p+d*(l/n); tip=(p.copy(),d.copy())
        return tip
    B=Vector(base)
    limb(B+Vector((0,0,-.01)),(0,0,1),.035,.040,.027,(0,0,0))
    fan=[((-.22,.05,1),.27,(.08,0,.1)),((.34,-.06,1),.22,(-.05,0,.12)),((-.98,-.12,.62),.21,(.04,0,.45)),((1,.10,.50),.19,(0,0,.5)),((.05,.6,.8),.17,(0,-.1,.25))]
    for d,l,bend in fan:
        r=.0205; p,q=limb(B+Vector((0,0,.012)),d,l*.5,r,.0165,bend)
        e1=limb(p,(q.x+.45,q.y-.05,q.z+.1),l*.5,.0155,.0115,(-.1,0,.3)); p2,q2=limb(p,(q.x-.42,q.y+.1,q.z+.2),l*.36,.0155,.0125,(.05,0,.3))
        limb(p2,(q2.x-.5,q2.y,q2.z+.2),l*.24,.012,.0105,(0,0,.2)); limb(p2,(q2.x+.45,q2.y+.1,q2.z+.3),l*.27,.012,.0105,(0,0,.2))
    dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(mo.evaluated_get(dg)); bpy.data.objects.remove(mo)
    o=bpy.data.objects.new('coral',me); bpy.context.scene.collection.objects.link(o); bpy.context.view_layer.objects.active=o; o.select_set(True)
    m=o.modifiers.new('d','DECIMATE'); m.ratio=min(1,1500/max(1,sum(len(p.vertices)-2 for p in me.polygons))); bpy.ops.object.modifier_apply(modifier='d')
    me=o.data; V=[v.co.copy() for v in me.vertices]; F=[tuple(p.vertices) for p in me.polygons]
    for v in V:
        c=Vector((v.x,0,.45)); d=(v-c); L=d.length; d.normalize(); h=tree.ray_cast(c+d*1.0,-d)
        if h[0] and L<(h[0]-c).length-.012: v[:]=c+d*((h[0]-c).length-.012)
    z0=min(v.z for v in V); z1=max(v.z for v in V)
    def uv(v): h=(v.z-z0)/(z1-z0); return tile(CORAL,.1+.8*min(1,max(0,(v.x-base[0])/.5+.5)),.05+.9*h)
    U=[[uv(V[i]) for i in f] for f in F]; bpy.data.objects.remove(o)
    return add('coral',V,F,U,parent,mat)

def kelp(tree,x0,sway,ph,y0,y1,w,mat,parent,lift,hang):
    # one ribbon that lies on the lid, ruffled at its edges, with a darker rib. It follows the lid by looking straight at it from outside
    C=Vector((0,0,.40)); n=34; A=5; rows=[]; a0=math.atan2(.42,y0); a1=math.atan2(hang,y1)
    for i in range(n+1):
        t=i/n; x=x0+sway*math.sin(t*5.2+ph)+.02*math.sin(t*13+ph); a=a0+(a1-a0)*t
        d=Vector((0,math.cos(a),math.sin(a))); best=None
        hit=[]
        for s in (-.6,0,.6):
            h=tree.ray_cast(Vector((x+s*w,0,.47))+d*1.0,-d); hit.append((h[0]-Vector((x+s*w,0,.47))).length if h[0] else .3)
        rows.append([Vector((x,0,.47)),d,max(hit),t])
    R=[r[2] for r in rows]
    for _ in range(3): R=[max(R[i],(R[max(0,i-1)]+R[i]+R[min(n,i+1)])/3) for i in range(n+1)]
    V=[];F=[];U=[]
    for i,(c,d,_,t) in enumerate(rows):
        wid=w*min(1,(t*7+.18))*min(1,((1-t)*4.5+.06))*(1+.13*math.sin(t*21+ph)); s0=rows[max(0,i-1)][0].x; s1=rows[min(n,i+1)][0].x; slope=(s1-s0)*n/2
        for k in range(A):
            u=k/(A-1)*2-1; ruf=abs(u)**1.5*(.5+.5*math.sin(t*34+ph+(2 if u>0 else 0)))*.021+(.004 if k==2 else 0)
            q=c+d*(R[i]+lift+ruf)+Vector((u*wid,0,0))
            tang=Vector((0,-d.z,d.y)); q+=tang*(u*wid*slope*.9)*(-1)*(-1 if a1>a0 else 1)*-.5
            V.append(q)
    for i in range(n):
        for k in range(A-1):
            F.append((i*A+k,i*A+k+1,(i+1)*A+k+1,(i+1)*A+k)); T=WEED if k in (0,3) or i%1 else WEED
            e=lambda kk,ii:tile(T,.08+.84*((kk/(A-1))),.05+.9*(ii/n)); U.append([e(k,i),e(k+1,i),e(k+1,i+1),e(k,i+1)])
    rib=add('kelp',V,F,U,parent,mat); ob=[rib]
    V2=[];F2=[];U2=[]                                     # the rib
    for i in range(n+1):
        t=i/n; d=rows[i][1]; m=V[i*A+2]+d*.0035; ww=.0042*min(1,(1-t)*5+.1)
        V2+=[m+Vector((-ww,0,0))-d*.003,m+d*.0025,m+Vector((ww,0,0))-d*.003]
    for i in range(n):
        for k in range(2): F2.append((i*3+k,i*3+k+1,i*3+k+4,i*3+k+3)); U2.append([tile(DEEP,.3+.2*k,.05+.9*i/n)]*4)
    ob.append(add('rib',V2,F2,U2,parent,mat)); return ob

def glow(parent,x0,x1,y0,y1,z0,z1,mat):
    # a pool of light that fades up the four walls and towards the corners of the floor: brightness lives in the corner colors, black adds nothing
    e=.006; x0+=e;x1-=e;y0+=e;y1-=e; V=[];C=[];F=[]; nx,ny,nz=10,6,6; cx,cy=(x0+x1)/2,(y0+y1)/2
    for j in range(ny+1):
        for i in range(nx+1):
            x=x0+(x1-x0)*i/nx;y=y0+(y1-y0)*j/ny; q=math.hypot((x-cx)/(x1-x0)*2,(y-cy)/(y1-y0)*2); V.append((x,y,z0+e)); C.append(max(.34,1-.5*q*q))
    for j in range(ny):
        for i in range(nx): a=j*(nx+1)+i; F.append((a,a+1,a+nx+2,a+nx+1))
    def wall(p,q,n):
        s=len(V)
        for k in range(nz+1):
            t=k/nz
            for i in range(n+1):
                u=i/n; V.append((p[0]+(q[0]-p[0])*u,p[1]+(q[1]-p[1])*u,z0+e+(z1-z0-e)*t)); C.append((.34+.16*math.sin(u*math.pi))*(1-t)**1.9)
        for k in range(nz):
            for i in range(n): a=s+k*(n+1)+i; F.append((a,a+1,a+n+2,a+n+1))
    wall((x1,y1),(x0,y1),nx); wall((x0,y0),(x1,y0),nx); wall((x0,y1),(x0,y0),ny); wall((x1,y0),(x1,y1),ny)
    me=bpy.data.meshes.new('Glow'); inv=parent.matrix_world.inverted(); me.from_pydata([inv@Vector(v) for v in V],[],F); ca=me.color_attributes.new('Color','FLOAT_COLOR','POINT')
    for i,c in enumerate(C): ca.data[i].color=(c,c,c,1)
    me.color_attributes.render_color_index=0; me.color_attributes.active_color_index=0; me.materials.append(mat); o=bpy.data.objects.new('Glow',me); bpy.context.scene.collection.objects.link(o); o.parent=parent; return o

for n in ['Traveler','Sunken','Grand']:
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.gltf(filepath=f'{IN}/{n}Chest.glb'); bpy.context.view_layer.update()
    O=bpy.data.objects; box,lid,latch=O['Box'],O['Lid'],O['Latch']
    for o in (box,lid,latch): o.rotation_mode='XYZ'
    gl=O['Glow']; gz=min((gl.matrix_world@v.co).z for v in gl.data.vertices); bpy.data.objects.remove(gl)
    paint=bpy.data.materials.new('Paint'); gem=bpy.data.materials.new('Gem'); light=bpy.data.materials.new('Light')
    rnd=random.Random(7)
    W=box.matrix_world
    # the inside: shoot rays from the middle to the walls
    dg=bpy.context.evaluated_depsgraph_get(); allp=[]
    bt=BVHTree.FromObject(box,dg); bw=W.inverted()
    zs=[(W@v.co).z for v in box.data.vertices]; top=max((W@v.co).z for v in box.data.vertices if abs((W@v.co).x)<.3); ys=[(W@v.co).y for v in box.data.vertices]
    mid=Vector((0,.045 if n=='Grand' else 0,gz+(top-gz)*.55))
    def ray(d): h=bt.ray_cast(bw@mid,Vector(bw.to_3x3()@Vector(d))); return W@h[0]
    ix0,ix1,iy0,iy1,iz=ray((-1,0,0)).x,ray((1,0,0)).x,ray((0,-1,0)).y,ray((0,1,0)).y,ray((0,0,-1)).z
    print('INSIDE',n,[round(a,3) for a in (ix0,ix1,iy0,iy1,iz,top)])
    if n=='Grand':
        me=box.data; cut=[]
        for p in parts(me):
            c=[W@me.vertices[i].co for i in p['v']]
            if (p['n']==108 and max(q.z for q in c)<.22 and min(q.z for q in c)<.01) or p['n']==76: cut+=p['v']
        bpy.ops.object.select_all(action='DESELECT'); box.select_set(True); bpy.context.view_layer.objects.active=box
        for v in me.vertices: v.select=False
        for e in me.edges: e.select=False
        for f in me.polygons: f.select=False
        cs=set(cut)
        for v in me.vertices: v.select=v.index in cs
        for e in me.edges: e.select=e.vertices[0] in cs and e.vertices[1] in cs
        for f in me.polygons: f.select=f.vertices[0] in cs
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.separate(type='SELECTED'); bpy.ops.object.mode_set(mode='OBJECT')
        horn=[o for o in bpy.context.selected_objects if o is not box][0]
        bm=bmesh.new(); bm.from_mesh(horn.data); bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.00005); print('open edges',sum(len(e.link_faces)!=2 for e in bm.edges)); bm.to_mesh(horn.data); bm.free()
        g=.014; lo=(ix0-g,iy0-g,iz-g); hi=(ix1+g,iy1+g,.605); bpy.ops.mesh.primitive_cube_add(size=1,location=[(l+h)/2 for l,h in zip(lo,hi)]); cu=bpy.context.object; cu.scale=[h-l for l,h in zip(lo,hi)]
        m=horn.modifiers.new('b','BOOLEAN'); m.object=cu; m.operation='DIFFERENCE'; m.solver='EXACT'; m.use_self=True; bpy.context.view_layer.objects.active=horn; n0=len(horn.data.polygons); bpy.ops.object.modifier_apply(modifier='b'); print('cut',n0,len(horn.data.polygons)); bpy.data.objects.remove(cu)
        box=O['Box']; join(box,[horn])
    if n=='Sunken':
        extra=[]; kill=[]; spots=[]
        for o in (lid,box):
            me=o.data; M=o.matrix_world; ks=set()
            for p in parts(me):
                c=[M@me.vertices[i].co for i in p['v']]; lo=[min(q[k] for q in c) for k in range(3)]; hi=[max(q[k] for q in c) for k in range(3)]
                cen=sum(c,Vector())/len(c)
                uv=me.uv_layers[0].data; s=set(p['v']); us=[uv[l].uv.copy() for f in me.polygons if f.vertices[0] in s for l in f.loop_indices]; u1=max(u[0] for u in us); v0=min(u[1] for u in us)
                if p['n']==66 and v0<.5: 
                    pass
                    spots.append((cen,(max(hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2]))/2,o)); ks|=s
                elif v0>.74 and u1<.5: ks|=s; print('growth out',p['n'],[round(x,2) for x in lo+hi])
                elif o is lid and p['n']==86: ks|=s
            drop(o,ks)
        bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); ev=lid.evaluated_get(dg).to_mesh(); tree=BVHTree.FromPolygons([lid.matrix_world@v.co for v in ev.vertices],[tuple(p.vertices) for p in ev.polygons])
        ev=box.evaluated_get(dg).to_mesh(); tree2=BVHTree.FromPolygons([box.matrix_world@v.co for v in ev.vertices],[tuple(p.vertices) for p in ev.polygons])
        for c,r,o in spots:
            core=Vector((c.x,0,.40)) if o is lid else Vector((c.x*.6,c.y*.6,c.z)); d=(c-core).normalized(); T=tree if o is lid else tree2
            h=T.ray_cast(c+d*.25,-d); q=h[0]; ax=h[1] if h[1].dot(d)>.5 else d; extra.append((o,barnacle(q-ax*.006,ax,r*1.0,r*1.05,paint,o,rnd)))
        extra.append((lid,coral((-.445,-.15,.665),paint,lid,tree)))
        for a in [(.150,.034,.4,.27,-.345,.052,paint,lid,.005,.055),(.262,.030,1.5,.06,-.34,.040,paint,lid,.009,.075),(.052,.024,3.6,.17,-.335,.034,paint,lid,.008,.13)]:
            extra+=[(lid,k) for k in kelp(tree,*a)]
    # one material for everything but the glowing glass of the Grand
    for o in (box,lid,latch):
        me=o.data; names=[m.name if m else '' for m in me.materials]; idx=[names[p.material_index]=='Sea glass' for p in me.polygons]; me.materials.clear(); me.materials.append(paint); me.materials.append(gem)
        for p,g in zip(me.polygons,idx): p.material_index=int(g)
    if n=='Sunken':
        for o in (lid,box): join(o,[e for q,e in extra if q is o])
    join(lid,[latch])
    for o in (box,lid):
        used={p.material_index for p in o.data.polygons}
        if 1 not in used and len(o.data.materials)>1: o.data.materials.pop(index=1)
    g=glow(box,ix0,ix1,iy0,iy1,iz+.0,top-.03,light)
    tri=sum(len(p.vertices)-2 for o in (box,lid,g) for p in o.data.polygons); print('TRIS',n,tri,'glow',sum(len(p.vertices)-2 for p in g.data.polygons))
    bpy.ops.object.select_all(action='DESELECT')
    for o in (box,lid,g): o.select_set(True)
    bpy.ops.export_scene.gltf(filepath=f'{OUT}/{n.lower()}.glb',export_format='GLB',use_selection=True,export_materials='EXPORT',export_vertex_color='ACTIVE',export_all_vertex_colors=False,export_animations=False)
