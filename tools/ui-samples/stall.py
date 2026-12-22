# UI SAMPLES (Blender as a Python module, pip install bpy): Look 3 Bag scene. Writes to /tmp/uisamples/bl/ (make it first).
import sys;sys.path.insert(0,__import__('os').path.dirname(__file__));from lib import *
scale=int(sys.argv[1]);random.seed(4)
s=reset(1920,1080,int(sys.argv[2]) if len(sys.argv)>2 else 48,False,scale)
# dusk sky as the world: gradient by height
nt=s.world.node_tree;bg=nt.nodes['Background'];tc=nt.nodes.new('ShaderNodeTexCoord');sp=nt.nodes.new('ShaderNodeSeparateXYZ');r=nt.nodes.new('ShaderNodeValToRGB')
nt.links.new(tc.outputs['Generated'],sp.inputs[0]);nt.links.new(sp.outputs[2],r.inputs[0]);nt.links.new(r.outputs[0],bg.inputs[0]);bg.inputs[1].default_value=.8
e=r.color_ramp.elements;e[0].position=0;e[0].color=rgb('#e88a94');e[1].position=.17;e[1].color=rgb('#0f1547');
for p,c in((.025,'#a45aa8'),(.06,'#54449c'),(.105,'#232a74')):
    x=e.new(p);x.color=rgb(c)
camera((0,-9,1.62),(0,0,1.2),fov=32.2)   # horizontal
wood=mat('wood','#6b3b34',.7,'#8e5540',2.6,(1,1,7),bump=.15);woodH=mat('woodH','#6b3b34',.7,'#935a42',2.6,(7,1,1) if 0 else (1,1,1),bump=.1)
plank=[mat('pl%d'%i,c,.75,d,2.2,(1,1,6),bump=.12) for i,(c,d) in enumerate([('#2f5f86','#3b7a9c'),('#29557c','#347093'),('#356a90','#4384a6')])]
brass=mat('brass','#e8a93e',.35,'#ffd070',3,metal=.35);teal=mat('teal','#1f8f94',.6,'#35b5ad',2.4);cream=mat('cream','#ffe9c2',.8,'#ffdca6',2);coral=mat('coral','#e8495f',.75,'#f0627a',2)
rope=mat('rope','#d9b98a',.8);dark=mat('dkw','#3d2230',.8,'#50303a',3,(1,1,6))
# sea and far shore
sea=add('plane',(0,58,-.35),size=1);sea.scale=(200,114,1);fin(sea,mat('sea','#1c3f7a',.12,'#2a6a9c',.9,(.25,2,1),bump=.5),0,0)
moon=ball((-2.55,40,4.35),.62,emi('moon','#fff3d0',1.5),ink=0)
for i in range(70):
    x=random.uniform(-5,5);z=random.uniform(2.4,7.5);ball((x,45,z),random.uniform(.015,.045),emi('st','#fff2d8',2),ink=0,seg=8)
def isle(x,y,w,h,c):
    ball((x,y,-.5),1,mat('isle'+c,c,.9),(w,1.2,h),ink=.05)
isle(3.0,30,2.4,.95,'#3a3b7c');isle(-6,34,4.2,.9,'#4a4690')
# lighthouse on the right isle, seen beside the hero
lx,ly,lz=2.2,29,.35;K=.62
lathe((lx,ly,lz),[(.52*K,0),(.36*K,3.0*K),(.46*K,3.05*K),(.46*K,3.2*K)],mat('lh','#fff0dc',.7),20,.05)
for z in(.7,1.8): lathe((lx,ly,lz),[((.52-.053*z+.012)*K,z*K),((.52-.053*(z+.5)+.012)*K,(z+.5)*K)],coral,20,0)
lathe((lx,ly,lz+3.2*K),[(.27*K,0),(.27*K,.5*K)],emi('lamp','#ffe08a',5),12,.04);lathe((lx,ly,lz+3.7*K),[(.46*K,0),(.0,.5*K)],coral,12,.05)
for d in(-1,1): mesh([(lx,ly+.1,lz+3.45*K),(lx+d*9,ly+.1,lz+3.45*K+1.5),(lx+d*9,ly+.1,lz+3.45*K+.5)],[(0,1,2)],emi('beam','#ffe9b0',1,.14),ink=0)
# cobbles
for j in range(10):
    y=-2.6+j*.42
    for i in range(-9,10):
        x=i*.5+(j%2)*.25+random.uniform(-.03,.03);c=random.choice(['#4b4a78','#565287','#40467a','#625a8c'])
        box((x,y,-.06+random.uniform(-.012,.012)),(.46,.38,.12),mat('cb'+c,c,.8,None),rot=(0,0,random.uniform(-.05,.05)),bevel=.05,ink=.008,jag=.012)
# side walls (pegboards)
pos={'pegs':[],'signs':[],'bowls':[]}
for sx in(-1,1):
    n=6;w=1.62/n
    for i in range(n):
        x=sx*(.80+w*(i+.5));h=1.50+random.uniform(-.02,.02);box((x,.25,.70+h/2),(w*.97,.06,h),plank[(i+(sx>0))%3],bevel=.012,ink=.008,jag=.004)
    for z in(.70,2.19): box((sx*1.61,.19,z),(1.72,.07,.085),wood,bevel=.015,ink=.01)
    # posts
    for x in(.76,2.46): box((sx*x,.12,1.18),(.105,.12,2.5),wood,bevel=.02,ink=.012,jag=.006)
    # counter
    box((sx*1.64,-.28,.605),(1.86,.62,.07),mat('ctop','#9a5b3e',.6,'#b97650',2.4,(1,6,1)),bevel=.02,ink=.012)
    for i in range(7):
        x=sx*(.80+.24*(i+.5));box((x,-.50,.28),(.232,.05,.56),mat('cp%d'%(i%2),['#7c4636','#6d3c33'][i%2],.75,'#8f5642',2.4,(1,1,6)),bevel=.012,ink=.008,jag=.004)
    box((sx*1.64,-.53,.50),(1.80,.05,.05),wood,ink=.008);box((sx*1.64,-.53,.06),(1.80,.05,.07),wood,ink=.008)
# weapon rack on the left: two big brass hooks, a rail with four hooks for the gem lanterns
box((-1.62,.17,1.225),(1.28,.05,.045),brass,ink=.009)
pos['rail']=proj((-1.62,.14,1.225));pos['rail4']=[proj((-1.62+(i-1.5)*.31,.13,1.2)) for i in range(4)]
pos['weapon']=proj((-1.62,.15,1.72))
# nine pegs on the right
for r_ in range(3):
    for c in range(3):
        x=1.61+(c-1)*.50+[0,.0,0][r_];z=2.11-r_*.452
        cyl((x,.16,z),.026,.14,brass,(math.pi/2+.35,0,0),12,ink=.009);ball((x,.09,z+.028),.036,brass,ink=.009);pos['pegs'].append(proj((x,.08,z)))
# bowls on the right counter for the loose stones
for i in range(6):
    x=.93+i*.275;lathe((x,-.36,.64),[(.05,0),(.095,.03),(.118,.085),(.105,.085),(.08,.04),(0,.03)],mat('bw%d'%(i%2),['#2a8f8f','#d9694f'][i%2],.5),24,.009);pos['bowls'].append(proj((x,-.38,.715)))
# slate on the left counter front
box((-1.62,-.60,.275),(1.44,.04,.46),wood,ink=.012,bevel=.02);box((-1.62,-.625,.275),(1.36,.03,.38),mat('slate','#1d2440',.9,'#26304f',3),ink=0,bevel=.01);pos['slate']=[proj((-1.62-.655,-.64,.47)),proj((-1.62+.655,-.64,.08))]
# coin box on the right counter front
box((1.62,-.60,.275),(.92,.05,.30),mat('sb','#a4643f',.7,'#c0804f',2,(7,1,1),bump=.1),ink=.012,bevel=.03);pos['gold']=[proj((1.62-.45,-.63,.41)),proj((1.62+.45,-.63,.14))]
for k in(-1,1): cyl((1.62+k*.39,-.63,.275),.018,.03,brass,(math.pi/2,0,0),10,ink=.006)
# awning: striped cloth, sloping to the front, scalloped edge
W=5.6;N=14;w=W/N
for i in range(N):
    m=[coral,cream][i%2];x0=-W/2+i*w;vs=[];fs=[];seg=8
    prof=[(.45,2.78),(-.1,2.68),(-.55,2.53)]
    for (y,z) in prof:
        for k in range(seg+1): vs.append((x0+w*k/seg,y,z+.02*math.sin(math.pi*k/seg)))
    for k in range(seg+1): vs.append((x0+w*k/seg,-.60,2.40-.085*math.sin(math.pi*k/seg)))
    for a in range(3):
        for k in range(seg): b=a*(seg+1)+k;fs.append((b,b+1,b+seg+2,b+seg+1))
    mesh(vs,fs,m,ink=.011,solid=.015)
# signs under the awning
for i in range(6):
    x=(i-2.5)*.715;z=2.215+(-.012 if i%2 else .006)
    for k in(-1,1): cyl((x+k*.23,-.55,z+.11),.007,.16,rope,ink=.004,v=8)
    o=box((x,-.56,z),(.60,.045,.155),mat('sg%d'%(i%2),['#a4643f','#93563a'][i%2],.7,'#c0804f',2,(7,1,1),bump=.12),bevel=.025,ink=.011,jag=.007)
    pos['signs'].append(proj((x,-.60,z)))
# warm lanterns that hang at the posts and light the stall
def lan(x,y,z,r,c='#ffb545'):
    ball((x,y,z),r,mat('lp'+c,c,.6,'#ffd27a',4,emit='#ff9a2a',est=1.5),(1,1,.9),.01)
    for q in(-.4,0,.4): k=math.sqrt(1-(q/.9)**2);o=tor((x,y,z+q*r),r*k*1.005,r*.018,mat('rib','#a8541c',.7),ink=0)
    lathe((x,y,z+r*.78),[(r*.85,0),(r*.3,r*.4),(0,r*.45)],teal,6,.01);cyl((x,y,z-r*.9),r*.4,r*.16,wood,ink=.008);cyl((x,y,z+r*1.6+.05),.006,r+.1,rope,ink=.003,v=6)
    light('POINT',(x,y-.05,z-.05),9,'#ffab55',.12)
for x in(-.665,.665): lan(x,-.42,1.99,.1)
GLOSS[0]=False
light('AREA',(0,-4.5,3.0),150,'#ffd9a8',3,to=(0,0,1));light('AREA',(-3.5,-4,4),70,'#8fa8ff',3,to=(0,0,1));light('POINT',(0,-1.5,1.5),10,'#ffbe78',.5)
light('SUN',(0,0,5),.8,'#8d9cff',.2,rot=(math.radians(-60),0,math.radians(20)))
pos['feet']=proj((0,-1.2,0));pos['head']=proj((0,-1.2,1.86))
json.dump(pos,open('/tmp/uisamples/bl/stall.json','w'));print(pos)
render('/tmp/uisamples/bl/stall.png')
