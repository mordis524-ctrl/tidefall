"""Blender 4.3, background mode. Pass 1 2 3 after --, or omit for all."""
import bpy as b, bmesh, os, sys
from mathutils import Vector, Quaternion
from math import pi,cos,sin,sqrt,exp,radians
from scipy.interpolate import PchipInterpolator
import numpy as np
root=os.path.dirname(os.path.realpath(__file__))
names=['levy','court','hook']
# Dimensions in thousandths of overall length, aligned to the supplied orthographic plate.
def xyz(x,t,d):return (x/1000,-d/1000,(546-t)/1000)
def metal(label,col,rough,metallic=.97,wear=.12,bump=.015,oxide=False):
    m=b.data.materials.new(label)
    m.diffuse_color=(*col,1)
    m.use_nodes=True
    tr=m.node_tree
    bs=tr.nodes.get('Principled BSDF')
    bs.inputs['Metallic'].default_value=metallic
    bs.inputs['Roughness'].default_value=rough
    bs.inputs['Base Color'].default_value=(*col,1)
    def node(kind,x,y,**kw):
        u=tr.nodes.new('ShaderNode'+kind)
        u.location=(x,y)
        for key,v in kw.items():
            if isinstance(v,b.types.NodeSocket):tr.links.new(v,u.inputs[key])
            else:u.inputs[key].default_value=v
        return u
    pos=node('TexCoord',-1550,0).outputs['Object']
    def calc(op,a,d,x,y):
        u=node('Math',x,y)
        u.operation=op
        for i,v in enumerate([a,d]):
            if isinstance(v,b.types.NodeSocket):tr.links.new(v,u.inputs[i])
            else:u.inputs[i].default_value=v
        return u.outputs[0]
    def noise(size,x,y,vec=pos):
        return node('TexNoise',x,y,Vector=vec,Scale=size,Detail=4.,Roughness=.66).outputs[0]
    def ramp(inp,x,y,pairs):
        u=node('ValToRGB',x,y,Fac=inp)
        cr=u.color_ramp
        cr.elements.remove(cr.elements[1])
        for i,(k,c) in enumerate(pairs):
            el=cr.elements.new(k) if i else cr.elements[0]
            el.position=k
            el.color=(*c,1)
        return u.outputs[0]
    grain=noise(965 if metallic>.6 else 695,-1230,-435)
    forge=noise(106 if oxide else 54,-1230,0)
    tone=ramp(forge,-800,120,[(.22,[c*(1-wear) for c in col]),(.78,[c*(1+wear) for c in col])])
    r=calc('ADD',calc('MULTIPLY',grain,.28,-870,-370),rough-.14,-640,-315)
    if oxide:
        weather=node('Attribute',-1270,600)
        weather.attribute_name='Salt'
        f=calc('ADD',calc('MULTIPLY',weather.outputs['Fac'],.39,-1030,610),forge,-810,630)
        mask=ramp(f,-545,620,[(.69,(0,)*3),(.79,(1,)*3)])
        mix=node('MixRGB',-300,350,Fac=mask,Color1=tone,Color2=(.028,.445,.321,1))
        tone=mix.outputs[0]
        tr.links.new(calc('SUBTRACT',.91,calc('MULTIPLY',mask,.72,-465,810),-230,760),bs.inputs['Metallic'])
    tr.links.new(tone,bs.inputs['Base Color'])
    tr.links.new(r,bs.inputs['Roughness'])
    h=calc('ADD',grain,calc('MULTIPLY',forge,3.2 if oxide else .8,-840,-650),-580,-680)
    tr.links.new(node('Bump',-275,-430,Height=h,Distance=.0006,Strength=bump).outputs[0],bs.inputs['Normal'])
    return m

def mesh(name,v,faces,mats,labels,sharp=None):
    me=b.data.meshes.new(name)
    me.from_pydata(v,[],faces)
    for m in mats:me.materials.append(m)
    for p,j in zip(me.polygons,labels):p.material_index=j;p.use_smooth=True
    bm=bmesh.new()
    bm.from_mesh(me)
    bmesh.ops.recalc_face_normals(bm,faces=bm.faces[:])
    for e in bm.edges:
        if (sharp and sharp(*(i.index for i in e.verts))) or e.calc_face_angle(0)>radians(39):e.smooth=False
    bm.to_mesh(me)
    bm.free()
    me.update()
    ob=b.data.objects.new(name,me)
    b.context.collection.objects.link(ob)
    if num==3 and ('Spine' in name or 'Claw' in name):
        sal=me.attributes.new('Salt','FLOAT','POINT')
        # Local concentrations of verdigris in the root, hammered spine and quillon hollows
        sites=[(-30,832,11,15),(-37,840,10,8),(-19,799,9,8),(-27,644,6,16),(-34,424,7,13),(-14,321,7,11),(6,225,9,13),(39,148,6,9),
               (-84,884,9,9),(-92,898,8,8),(-39,851,10,7),(-19,866,10,7),(90,844,14,6),(77,850,7,5),(105,833,8,10)]
        for a,(x,y,z) in zip(sal.data,v):
            a.value=.018+max(exp(-((x*1000-X)/w)**2-((546-z*1000-Y)/h)**2) for X,Y,w,h in sites)
    return ob
def loft(name,rings,mats,idx,creases=(),closed=False):
    n=len(rings[0]);k=len(rings)
    v=sum(rings,[])
    f=[];labels=[]
    for i in range(k if closed else k-1):
        for j in range(n):
            q=(j+1)%n
            a=i*n;c=((i+1)%k)*n
            f.append([a+j,a+q,c+q,c+j]);labels.append(idx[j%len(idx)])
    if not closed:
        f.extend([list(range(n)),list(range(len(v)-n,len(v)))])
        labels.extend([0,0])
    return mesh(name,v,f,mats,labels,lambda a,c:a%n==c%n and a%n in creases)
def sample(controls,step):
    a=np.array(controls,float)
    fn=PchipInterpolator(a[:,0],a[:,1:],axis=0)
    for i,t in enumerate(a[:,0]):
        if i:
            x=a[i-1,0]
            for s in np.linspace(x,t,max(1,round((t-x)/step))+1)[1:-1]:yield [s,*fn(s)]
        yield [t,*a[i,1:]]
def blade(name,rows,mats,ids,sharp):
    rings=[]
    for t,points in rows:
        rings.append([xyz(x,t,d) for x,d in points]+[xyz(x,t,-d) for x,d in points[::-1]])
    n=len(points)
    loft(name,rings,mats,ids+[1]+ids[::-1]+[1],list(sharp)+[2*n-1-x for x in sharp])
def lathe(name,profile,m,n=16,x=0,aspect=1,across=None,facets=False):
    rings=[]
    for u,r in profile:
        rings.append([xyz(x+r*cos((j+.5)*2*pi/n),u,r*sin((j+.5)*2*pi/n)*aspect) if across is None else
            xyz(x+r*cos((j+.5)*2*pi/n),across+r*sin((j+.5)*2*pi/n),u) for j in range(n)])
    loft(name,rings,[m],[0],range(n) if facets else ())
def rail(name,pts,r,m,n=6):
    rings=[]
    for i,p in enumerate(pts):
        v=Vector(pts[min(i+1,len(pts)-1)])-Vector(pts[max(i-1,0)])
        v.normalize()
        l=v.cross(Vector((0,0,1))).normalized()
        k=l.cross(v)
        rings.append([xyz(*(Vector(p)+r*(l*cos(2*pi*j/n)+k*sin(2*pi*j/n)))) for j in range(n)])
    loft(name,rings,[m],[0])
def quillon(name,ctrl,mats,step,trim=False):
    # Horizontal stations, each with a vaulted face, oblique edge facets and a back face.
    rows=[];gilt=[]
    for x,t,h,d in sample(ctrl,step):
        rows.append([xyz(x,t+h*y,d*z) for y,z in [(-1,.55),(-.71,.94),(0,1),(.66,.94),(1,.52),(1,-.52),(.66,-.94),(0,-1),(-.71,-.94),(-1,-.55)]])
        gilt.append((x,t-.73*h,d*.95))
    loft(name,rows,mats,[1,0,0,1,0,1,0,0,1,0],range(10))
    if trim:
        for s in [-1,1]:rail('Gilt arris',[(x,y,s*z) for x,y,z in gilt[1:-1]],1.05,gold)
def grip(top,bottom):
    h=bottom-top
    profile=[(top+h*t,r) for t,r in [(0,10.6),(.12,12.6),(.34,14.4),(.56,14.1),(.88,11.3),(1,10.8)]]
    lathe('Stitched leather',profile,hide,16,aspect=.91)
    def rad(t):return np.interp(t,*zip(*profile))*.893
    for i in range(20):
        t=top+3+i*(h-6)/20
        rail('Waxed thread',[(-1.5,t,rad(t)),(.1,t+1.5,rad(t)+.35),(1.5,t+3,rad(t+3))],.42,thread,4)

def levy():
    rows=[]
    for t in [46,64,86,103,150,225,231,233,235,239,320,364,370,372,378,510,644,719,725,728,731,770,786,792,794,798,824,842,854]:
        w=.16+19.9*min(1,(t-46)/57)+max(0,t-103)*.012
        if t>842:w-=.4*(t-842)
        l=-w+{233:3.5,370:5,372:3,792:4,794:2}.get(t,0)
        r=w-{728:3.5,725:1}.get(t,0)
        d=min(1,w/20)*(.72+.28*(t-46)/808)
        rows.append((t,[(l,.38*d),(.86*l,1.72*d),(-w*.045,6.5*d),(0,6.66*d),(.045*w,6.5*d),(.86*r,1.72*d),(r,.38*d)]))
    blade('Notched diamond',rows,[steel,honed],[1,0,0,0,0,1],[0,1,2,4,5,6])
    quillon('Straight bar',[(-88,855,6.6,8),(-84,855,6.5,8.5),(-49,855,5,9),(0,855,5.9,14),(49,855,5,9),(84,855,6.5,8.5),(88,855,6.6,8)],[iron,steel],15)
    lathe('Bolster',[(859,24),(863,19),(869,14.7),(877,12.7)],iron)
    lathe('Ferrule',[(876,13),(877,13.9),(880,13.9),(882,12)],steel)
    grip(880,994)
    lathe('Heel',[(990,11.5),(992,12),(1000,11)],iron)
    lathe('Wheel',[(-10,20),(-9,23),(-6,24.8),(6,24.8),(9,23),(10,20)],iron,28,across=1021.2)
    for s in [1,-1]:
        lathe('Peen',[(s*x,y) for x,y in [(9,15),(11,15),(14,13),(17,9),(18,4)]],steel,16,across=1021.2)
        lathe('Lip',[(s*x,y) for x,y in [(8,23.6),(10,23.1),(11,22.6),(11,21),(9,20.7)]],steel,28,across=1021.2)
def court():
    rows=[]
    for t,w in sample([(46,.11),(98,6.3),(213,21.5),(315,33),(378,35),(461,30.6),(555,22),(650,17),(711,18.5),(763,23.5),(802,31),(817,34),(826,28),(843,23),(851,22)],31):
        d=min(1,w/18)*(.76+.24*(t-46)/805)
        a=min(w*.31,5.5+w*.074)*max(.02,min(1,sqrt(max(0,1-((max(0,t-817))/19)**2))))
        lip=min(w*.08,1.55)
        side=[(-w,.32*d),(-.81*w,2.37*d),(-a-lip,6.84*d),(-a,6.78*d),(-.76*a,4.26*d),(-.44*a,3.81*d)]
        rows.append((t,side+[(0,3.66*d)]+[(-x,y) for x,y in side[::-1]]))
    blade('Hollow ground leaf',rows,[steel,honed,blue],[1,0,0,2,2,2,2,2,2,0,0,1],[0,1,2,3,4,8,9,10,11,12])
    ctrl=[(0,857,12,16),(16,857,8,14),(42,856,4.7,9),(65,855,6,8.5),(82,851,7.6,8),(96,843,7,6.8),(106,831,4.6,4),(112,818,.3,.3)]
    quillon('Wing guard',[(-x,*rest) for x,*rest in ctrl[:0:-1]]+ctrl,[iron,gold],10,True)
    lathe('Crown',[(838,4),(839,13),(842,21),(848,30),(851,34),(853,34)],gold,20,aspect=.58)
    lathe('Bellied socket',[(852,33),(856,30),(862,21),(870,15),(878,12)],iron,12,aspect=.65,facets=True)
    lathe('Shoulder band',[(875,12),(876,13.6),(882,13.6),(885,11)],gold)
    grip(882,991)
    lathe('Grip footer',[(986,11.3),(987,12.6),(993,12.6),(995,11)],gold)
    lathe('Octagonal counterweight',[(993,11.5),(1014,22.5),(1016,22.5),(1040,11.7)],steel,8,facets=True)
    lathe('Terminal',[(1038,10.8),(1040,11.7),(1044,10),(1046,7)],gold)
def hook():
    # The re-entrant hook needs an independent border. Triangulate the web
    # between that outline and the continuous secondary bevel without bridging the notch.
    ctrl=[(46,86,86.35),(76,61,75),(117,31,65),(165,2,55),(205,-17,47),
          (234,-28,42),(257,-20.6,38),(285,-21,34),(345,-29,27),(388,-37,22),
          (416,-44,20),(449,-40,17),(533,-38,12),(635,-37,9),(717,-37,12),
          (781,-37,19),(819,-37,27),(839,-37,34),(850,-37,36)]
    spine=[];edge=[]
    for t,l,r in sample(ctrl,18):
        w=r-l
        d=min(1,w/42)*(.78+.22*(t-46)/804)
        bevel=min(w*.41,17+7*sin((t-46)*pi/804))
        k=r-bevel
        if t<=205 or t>=257:
            spine.append([(l,t,.58*d),(l+min(3,w*.15),t,4.16*d)])
        if t==205:
            for x,y,u,v,h in [(-27,224,-24,224,3.6),(-38,243,-35,242,3.2),(-48,266,-44.2,260,2.25),
                (-53,280,-50.7,275,.54),(-44,260,-42.3,257,1.7),
                (-37,249,-36,246,2.55),(-32,244,-31.5,241,3.1),(-28,241.8,-28.4,238.6,3.35),
                (-25,241.6,-24,238.5,3.55),(-22,244,-19.5,241.9,3.7),(-21,248,-18,247,3.9)]:
                spine.append([(x,y,min(.6,h*.40)),(u,v,h)])
        edge.append([(k,t,6.35*d),(k+.07*bevel,t,6.1*d),(r-.13*bevel,t,1.6*d),(r,t,.33*d)])
    v=[];f=[];labels=[]
    def face(p,j):f.append(p);labels.append(j)
    def strip(lines,ids):
        # The two sides of the web share the outer edge strips.
        prev=None;rows=[]
        for row in lines:
            inds=[]
            for sign in [1,-1]:
                inds.append(list(range(len(v),len(v)+len(row))))
                v.extend(xyz(x,t,sign*d) for x,t,d in row)
            if prev:
                for side in range(2):
                    for i,m in enumerate(ids):
                        face(prev[side][i:i+2]+inds[side][i:i+2][::-1],m)
                j=0 if len(ids)==1 else -1
                face([prev[0][j],prev[1][j],inds[1][j],inds[0][j]],ids[-1])
            rows.append(inds);prev=inds
        return rows
    left=strip(spine,[3]);right=strip(edge,[2,1,1])
    for side in range(2):
        # Split into shorter regions so reflections follow changes of section.
        breaks=[(i,j) for i,row in enumerate(spine) for j,col in enumerate(edge)
                if row[0][1]==col[0][1] and (row[0][1]<=205 or row[0][1]>=257)]
        for (i,j),(k,l) in zip(breaks,breaks[1:]):
            face([r[side][-1] for r in left[i:k+1]]+[r[side][0] for r in right[j:l+1][::-1]],0)
    for i in [0,-1]:
        face(left[i][0]+right[i][0]+right[i][1][::-1]+left[i][1][::-1],0)
    ob=mesh('Spine • forged return',v,f,[scale,honed,steel,iron],labels)
    bm=bmesh.new();bm.from_mesh(ob.data)
    bmesh.ops.triangulate(bm,faces=[q for q in bm.faces if len(q.verts)>4],ngon_method='BEAUTY')
    for e in bm.edges:
        if len(e.link_faces)==2:
            e.smooth=e.link_faces[0].material_index==e.link_faces[1].material_index and e.calc_face_angle(0)<.61
    bm.to_mesh(ob.data);bm.free();ob.data.update()
    # Paired outer and inner contours follow the S-shaped quillons around both turns.
    rings=[]
    for x,y,u,v,d in [( -72,938,-71.7,938,.2),(-89,929,-79,932,4),(-99,914,-83,919,7),
          (-99,898,-81,906,8),(-92,880,-76,896,9),(-80,866,-65,886,10),(-62,852,-51,879,11),
          (-45,844,-35,874,13),(-32,841,-23,871,14),(-13,840,-10,869,15),(9,840,13,868,15),
          (30,841,34,866,13),(51,842,57,863,12),(72,842,77,859,10),(88,839,96,855,9),
          (96,836,113,849,8),(101,830,127,842,8),(102,821,128,832,8),
          (101,812,125,819,7),(96,804,119,807,7),(90,799,110,797,6),(82,794,100,791,4),(72,791,72.1,790.8,.15)]:
        rings.append([xyz(x+(u-x)*a,y+(v-y)*a,d*c) for a,c in [(0,.41),(.14,.89),(.52,1),(.86,.92),(1,.41),(1,-.41),(.86,-.92),(.52,-1),(.14,-.89),(0,-.41)]])
    loft('Claw • cast iron',rings,[scale,iron],[1,0,0,1,0,1,0,0,1,0],range(10))
    for x,t,d in [(-55,861,11),(30,854,13)]:
        lathe('Bronze stud',[(-d-5,3),(-d-4,7),(-d,9.4),(d,9.4),(d+4,7),(d+5.5,3)],bronze,14,x,across=t)
    lathe('Throat',[(866,26),(869,22),(877,15),(884,13)],iron,16,aspect=.72)
    lathe('Mouth',[(882,12),(883,14),(887,14),(889,12)],steel)
    grip(887,1001)
    lathe('Footer',[(998,11),(999,12.6),(1004,12.6),(1006,11.4)],iron)
    lathe('Faceted drop',[(1005,12.5),(1024,22.8),(1026,22.4),(1041,10),(1046,2)],iron,8,facets=True)

def studio(oblique=False,small=False):
    scene=b.context.scene
    for ob in list(scene.objects):
        if ob.type!='MESH':b.data.objects.remove(ob,do_unlink=True)
    scene.render.engine='CYCLES'
    scene.cycles.samples=96 if small else (18 if draft else 100)
    scene.cycles.use_denoising=False
    scene.cycles.max_bounces=3;scene.cycles.adaptive_threshold=.026
    scene.render.resolution_percentage=100
    scene.render.resolution_y=h=184 if small else (1024 if draft else 1872)
    scene.render.resolution_x=110 if small else round(h*(.469 if oblique else .347))
    scene.render.image_settings.file_format='PNG'
    scene.render.image_settings.color_mode='RGB'
    scene.view_settings.view_transform='AgX'
    scene.view_settings.look='AgX - Medium High Contrast'
    scene.world=b.data.worlds.new('Studio')
    world=scene.world
    world.use_nodes=True
    tree=world.node_tree
    bg=tree.nodes.get('Background')
    bg.inputs[0].default_value=(.24,.27,.34,1)
    bg.inputs[1].default_value=.5
    def link(kind,x,y,**kwargs):
        obj=tree.nodes.new('ShaderNode'+kind);obj.location=(x,y)
        for k,v in kwargs.items():
            if isinstance(v,b.types.NodeSocket):tree.links.new(v,obj.inputs[k])
            else:obj.inputs[k].default_value=v
        return obj
    # A radial seamless background visible only to the camera, never baked into metal.
    uv=link('TexCoord',-1500,-310).outputs['Window']
    dist=link('VectorMath',-1250,-290)
    dist.operation='DISTANCE'
    tree.links.new(uv,dist.inputs[0]);dist.inputs[1].default_value=(.44,.55,0)
    ramp=link('ValToRGB',-985,-300,Fac=dist.outputs[1])
    ramp.color_ramp.elements[0].color=(.119,.154,.19,1)
    ramp.color_ramp.elements[1].position=.72
    ramp.color_ramp.elements[1].color=(.026,.034,.052,1)
    front=link('Background',-640,-280,Color=ramp.outputs[0])
    mix=link('MixShader',-240,-50)
    tree.links.new(link('LightPath',-620,340).outputs[0],mix.inputs[0])
    tree.links.new(bg.outputs[0],mix.inputs[1]);tree.links.new(front.outputs[0],mix.inputs[2])
    tree.links.new(mix.outputs[0],tree.nodes.get('World Output').inputs[0])
    def panel(name,loc,target,w,h,power,color,roll=0):
        ld=b.data.lights.new(name,'AREA')
        ld.shape='RECTANGLE';ld.size=w;ld.size_y=h;ld.energy=power*.069;ld.color=color
        light=b.data.objects.new(name,ld);b.context.collection.objects.link(light)
        light.location=loc
        light.rotation_euler=((Vector(target)-Vector(loc)).to_track_quat('-Z','Y') @ Quaternion((0,0,1),radians(roll))).to_euler()
    warm=(1,.845,.66);cool=(.59,.783,1)
    s=-1 if oblique else 1
    panel('High box',(-s*.45,-.84,.32),(0,0,.24),.49,.49,19,warm,18)
    panel('Ribbon',(-s*.59,-.76,-.31),(0,0,-.29),.43,.68,10,warm,-32)
    panel('North window',(s*.49,-.86,.02),(0,0,0),.425,1.02,12,cool,24)
    panel('Reflection slit',(s*.16,-.66,-.19),(0,0,-.2),.105,.39,2.7,(.88,.97,1),-52)
    panel('Cross light',(s*.75,.06,.3),(0,0,0),.2,1.33,13,cool)
    panel('Top rim',(-s*.4,.24,.67),(0,0,.16),.4,.7,23,(.95,.94,1))
    panel('Heel light',(-s*.11,-.45,-.368),(0,0,-.378),.24,.087,1.55,(1,.884,.735),-21)
    panel('Hilt rim',(s*.31,-.23,-.42),(0,0,-.39),.09,.32,1.25,(.8,.86,1),8)
    panel('High strip',(-s*.24,-.435,.235),(0,0,.227),.29,.048,2.95,(1,.934,.855),-25)
    panel('Mid strip',(s*.20,-.391,.084),(0,0,.084),.24,.055,2.2,(.84,.94,1),22)
    panel('Tip',(-s*.107,-.318,.461),(0,0,.44),.19,.044,1.42,(.85,.91,1),-30)
    panel('Low strip',(-s*.28,-.51,-.127),(0,0,-.117),.25,.061,2.72,warm,20)
    panel('Bevel accent',(s*.214,-.375,.292),(0,0,.291),.34,.028,2.7,(1,.91,.79),-16)
    panel('Cutting light',(s*.193,-.390,-.166),(0,0,-.165),.27,.038,2.54,warm,-21)
    if oblique:
        panel('Turn fill',(.08,-.67,.33),(0,0,.1),.25,.63,4.6,(.96,.85,.71),-25)
    cam=b.data.cameras.new('Inspection')
    ob=b.data.objects.new('Inspection',cam);b.context.collection.objects.link(ob);scene.camera=ob
    cam.type='ORTHO';cam.ortho_scale=1.096 if not small else 184/(1080*[1.10,1.10,1.14][num-1]/(16*np.tan(radians(27.5))))
    target=Vector((.011 if num==3 else 0,0,0))
    ray=Vector((-.735,-1,.28) if oblique else ((-.14,-1,.1) if small else (0,-1,0)))
    ob.location=target+ray*2.4
    ob.rotation_euler=((-ray).to_track_quat('-Z','Y') @ Quaternion((0,0,1),radians(-10 if oblique else (17 if small else 0)))).to_euler()
    scene.render.filepath=os.path.join(root,'views',names[num-1]+'-'+('small' if small else 'angle' if oblique else 'front')+'.png')
    if not oblique and not small:
        for area in b.context.screen.areas:
            if area.type=='VIEW_3D':
                area.spaces.active.region_3d.view_distance=1.48
                area.spaces.active.region_3d.view_rotation=Quaternion((1,0,0),pi/2)
                area.spaces.active.region_3d.view_perspective='ORTHO'
                area.spaces.active.overlay.show_overlays=False
        b.context.preferences.filepaths.save_version=0
        scene.render.filepath='//../views/'+names[num-1]+'-front.png'
        b.ops.wm.save_as_mainfile(filepath=os.path.join(root,'models',names[num-1]+'.blend'),compress=True)
    b.ops.render.render(write_still=True)
argv=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
draft='draft' in argv
for num in [int(i) for i in argv if i.isdigit()] or [1,2,3]:
    b.ops.wm.read_factory_settings(use_empty=True)
    steel=metal('Quenched steel',(.56,.61,.67),.229 if num!=2 else .177,wear=.31 if num!=2 else .065,bump=.076 if num!=2 else .018)
    honed=metal('Honed bevel',(.61,.66,.71),.173,wear=.086,bump=.028)
    iron=metal('Smoked iron',(.293,.282,.282),.287,wear=.31,bump=.09)
    gold=metal('Warm gilt',(.88,.49,.117),.222)
    bronze=metal('Old red bronze',(.52,.228,.131),.32,.89,.22,.12)
    scale=metal('Blackened steel and verdigris',(.108,.144,.183),.30,.92,.86,.15,True)
    blue=metal('Blued channel',(.095,.131,.22),.232)
    hide=metal('Leather',[(.066,.025,.011),(.008,.019,.061),(.024,.014,.011)][num-1],.54,.025,.54,.31)
    thread=metal('Flax',[(.278,.136,.065),(.129,.17,.243),(.095,.054,.025)][num-1],.68,0,.28,.07)
    [levy,court,hook][num-1]()
    print('Geometry',num,sum(len(o.data.loop_triangles) for o in b.context.scene.objects if o.type=='MESH'),flush=True)
    studio()
    if 'front' not in argv:studio(True);studio(False,True)
