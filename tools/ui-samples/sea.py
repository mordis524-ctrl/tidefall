# UI SAMPLES (Blender as a Python module, pip install bpy): Look 1 Bag scene. Writes to /tmp/uisamples/bl/ (make it first).
import sys;sys.path.insert(0,__import__('os').path.dirname(__file__));from lib import *
scale=int(sys.argv[1]);random.seed(9);s=reset(1920,1080,int(sys.argv[2]),False,scale)
nt=s.world.node_tree;bg=nt.nodes['Background'];tc=nt.nodes.new('ShaderNodeTexCoord');sp=nt.nodes.new('ShaderNodeSeparateXYZ');r=nt.nodes.new('ShaderNodeValToRGB')
nt.links.new(tc.outputs['Generated'],sp.inputs[0]);nt.links.new(sp.outputs[2],r.inputs[0]);nt.links.new(r.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=1
e=r.color_ramp.elements;e[0].position=0;e[0].color=rgb('#7fe0d8');e[1].position=.9;e[1].color=rgb('#0a1640')
for p,c in((.03,'#2f9fb0'),(.1,'#1c5f8e'),(.28,'#123468')):
    x=e.new(p);x.color=rgb(c)
cam=camera((0,-11.3,4.6),(0,0,1.0),fov=41)
# still night water with slow ripples
w=add('plane',(0,80,0),size=1);w.scale=(260,190,1);wm=mat('w','#06304a',.06,'#0a4a62',.35,(.3,1,1),bump=.22,detail=2);wm.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value=.6;fin(w,wm,0,0)
moon=ball((0,120,43),9,emi('moon','#fff6da',7),ink=0)
for i in range(45):
    x=random.uniform(-70,70);z=random.uniform(12,62);ball((x,125,z),random.uniform(.08,.22),emi('st','#e8fbff',2),ink=0,seg=8)
def at(px,py):
    bpy.context.view_layer.update();f=[cam.matrix_world@v for v in cam.data.view_frame(scene=s)];tr,br,bl,tl=f
    p=tl+(tr-tl)*(px/1920)+(bl-tl)*(py/1080);o=cam.matrix_world.translation;d=p-o;t=-o.z/d.z;q=o+d*t
    return q.x,q.y,(q-o).length
F=1920/(2*math.tan(math.radians(20.5)))
def G(px,py,R): x,y,d=at(px,py);return x,y,R*d/F
glass=mat('pad','#5fe0d0',.12,'#8ff5e2',1.6,trans=.0,alpha=.62,emit='#2fd0c8',est=.18)
rim=mat('rim','#d8fff6',.15,emit='#8ffff0',est=.55);vein=mat('vein','#c8fff2',.3,emit='#a8fff0',est=.35)
def pad(x,y,R,turn,big=False):
    # a lily pad blown in glass: a disc with one notch and a turned-up rim
    n=60;a0=.22;vs=[(0,0,.03)];rings=[(.35,.03),(.7,.035),(.93,.06),(1.0,.13)]
    for rr,z in rings:
        for i in range(n+1):
            a=turn+a0+(2*math.pi-2*a0)*i/n;wv=1+.01*math.sin(a*9);vs.append((R*rr*wv*math.cos(a),R*rr*wv*math.sin(a),z*(.6 if R<.35 else 1)))
    fs=[(0,1+i,2+i) for i in range(n)]
    for k in range(3):
        for i in range(n): b=1+k*(n+1)+i;c=b+n+1;fs.append((b,c,c+1,b+1))
    mesh(vs,fs,glass,(x,y,0),ink=0,solid=.012)
    e=vs[1+3*(n+1):];tube([(x+p[0],y+p[1],p[2]) for p in [vs[0]]+[tuple(q) for q in e]+[vs[0]]],.016 if R<.35 else .021,rim,.012)
    for i in range(9):
        a=turn+a0+(2*math.pi-2*a0)*(i+.5)/9;tube([(x+R*t*math.cos(a+.05*math.sin(t*5)),y+R*t*math.sin(a+.05*math.sin(t*5)),.045+.02*t) for t in(.06,.4,.86)],.006,vein,0)
def lotus(x,y,z,R,c1='#ff8fc4',c2='#ffd0e8'):
    m=mat('lot'+c1,c1,.5,c2,2.5,emit=c1,est=.35)
    for ring,(n,op,ln) in enumerate(((8,.35,1),(7,.8,.85),(5,1.2,.65))):
        for i in range(n):
            a=(i+.5*(ring%2))/n*2*math.pi;vs=[];fs=[];S=6
            for k in range(S+1):
                t=k/S;wd=math.sin(math.pi*min(1,t*.93+.05))**.8*.23*R*ln*1.5;ro=R*ln*t*math.cos(op*t);zz=R*ln*t*math.sin(op*t)*1.1
                for q in(-1,0,1): vs.append((ro*math.cos(a)-q*wd*math.sin(a),ro*math.sin(a)+q*wd*math.cos(a),zz+(.12*wd if q else 0)))
            for k in range(S):
                for q in(0,1): b=k*3+q;fs.append((b,b+1,b+4,b+3))
            mesh(vs,fs,m,(x,y,z),ink=.007,solid=.006)
    ball((x,y,z+.22*R),.2*R,emi('pist','#ffe27a',1.6),ink=.006);light('POINT',(x,y,z+R*.9),3.5,'#ff9ad0',.1)
pos={'items':[],'gems':[],'stones':[]}
def P(x,y,R): a=proj((x,y,.05));b=proj((x+R,y,.05));f=proj((x,y-R,.05));return a+[round(b[0]-a[0],1),round(f[1]-a[1],1)]
hx,hy,hR=G(960,950,250);pad(hx,hy,hR,-math.pi/2+2.6,True);pos['hero']=[960,950]
for j,(py,R,xs) in enumerate(((405,84,(1300,1500,1706)),(590,92,(1262,1478,1700)),(780,98,(1318,1540,1764)))):
    for i,px in enumerate(xs):
        qy=py+[12,-12,10][i]*(-1 if j==1 else 1);pad(*G(px,qy,R),random.uniform(0,6.28));pos['items'].append([px,qy,R])
pad(*G(400,560,200),.6,True);pos['weapon']=[400,560,200]
for i in range(4): px,py=205+i*132,718+[0,14,14,0][i];pad(*G(px,py,58),random.uniform(0,6.28));pos['gems'].append([px,py,58])
for i in range(6): px,py=1282+i*106,952+[0,10,0,10,0,10][i];pad(*G(px,py,47),random.uniform(0,6.28));pos['stones'].append([px,py,47])
for px,py,R,c in((702,636,46,0),(1868,500,44,0),(92,470,48,1),(1160,520,36,1),(1838,1040,40,1),(690,360,30,0),(1105,330,24,0)):
    x,y,r=G(px,py,R);lotus(x,y,.02,r,*(('#b79bff','#e4d6ff') if c else ('#ff8fc4','#ffd0e8')))
for i in range(46):
    x,y=random.uniform(-6,6),random.uniform(-1.5,9);ball((x,y,random.uniform(.25,1.9)),random.uniform(.008,.017),emi('ff','#fff0a8',5),ink=0,seg=8)
for k in(1.22,1.45): o=tor((hx,hy,.005),k*hR,.007,rim,ink=0,seg=96)
GLOSS[0]=False
light('AREA',(0,-5,5),140,'#d8f4ff',4,to=(0,0,0));light('AREA',(-5,3,4),120,'#7fc0ff',3,to=(0,0,0));light('SUN',(0,0,9),.7,'#fff0d0',.1,rot=(math.radians(-50),0,0))
json.dump(pos,open('/tmp/uisamples/bl/sea.json','w'));print(pos)
render('/tmp/uisamples/bl/sea.png')
