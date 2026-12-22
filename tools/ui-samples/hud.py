# UI SAMPLES (Blender as a Python module, pip install bpy): ribbons, frames, filigree, scroll, bubble, pearl, post. Writes to /tmp/uisamples/bl/ (make it first).
import sys;sys.path.insert(0,__import__('os').path.dirname(__file__));from lib import *
which=sys.argv[1];scale=int(sys.argv[2]);spp=int(sys.argv[3]);out='/tmp/uisamples/bl/';random.seed(3)
def S(w,h,amb=.6):   # top-down picture, 1 unit = 100 px
    reset(w,h,spp,True,scale);world('#8f93d8',amb);camera((0,0,20),(0,0,0),ortho=max(w,h)/100);GLOSS[0]=True
    light('AREA',(-5,5,8),700,'#fff0d8',4,to=(0,0,0));light('AREA',(5,-3,6),220,'#a8b8ff',4,to=(0,0,0))
def G(): return mat('gold','#eda934',.3,'#ffd97c',3,metal=.35)
def spiral(x,y,a,L,k,r=.03,turns=1.35):
    # a pen curl: starts straight at angle a, then winds in; k = +1 / -1 for the side it turns to
    pts=[];n=34;px,py,an=x,y,a
    for i in range(n+1):
        t=i/n;pts.append((px,py,.05+.03*math.sin(t*3)));st=L/n*(1-.84*t**.8)*1.5;an+=k*turns*2*math.pi/n*(t**1.5)*2.5*.8;px+=st*math.cos(an);py+=st*math.sin(an)
    tube(pts,r,G(),.013,taper=lambda t:1.15-.75*t);ball(pts[-1],r*2.1,G(),ink=.013,seg=16);return pts
def leaf(x,y,a,L,m=None):
    m=m or G();vs=[];fs=[];n=8
    for i in range(n+1):
        t=i/n;w=.24*L*math.sin(math.pi*t**.8);b=.10*L*math.sin(t*3.1)
        for q in(-1,0,1): lx,ly=L*t,q*w+b;vs.append((x+lx*math.cos(a)-ly*math.sin(a),y+lx*math.sin(a)+ly*math.cos(a),.07+(.05*L if q==0 else 0)))
    for i in range(n):
        for q in(0,1): b=i*3+q;fs.append((b,b+3,b+4,b+1))
    mesh(vs,fs,m,ink=.014,solid=.02)
def ribbon(red):
    S(860,170)
    m=mat('rb','#c9273f' if red else '#e9cf9c',.8,'#ea4a56' if red else '#f7e6bf',1.3,(1,.5,1),bump=.05,detail=6);m2=mat('rb2','#8e1730' if red else '#c0a06c',.85);tr=mat('trim','#ffd36a' if red else '#a9834c',.5)
    n=60;W=3.35;H=.36
    f=lambda x:.10*math.sin(x*1.05+.4)
    vs=[];fs=[]
    for i in range(n+1):
        x=-W+2*W*i/n
        for q in(-1,-.82,.82,1): vs.append((x,f(x)+q*H,.45+.05*math.sin(x*2.1)))
    for i in range(n):
        for q in range(3): b=i*4+q;fs.append((b,b+4,b+5,b+1))
    mesh(vs,fs,m,ink=.026,solid=.03)
    for q in(-.8,.8): tube([(-W+2*W*i/30,f(-W+2*W*i/30)+q*H,.50+.05*math.sin((-W+2*W*i/30)*2.1)) for i in range(31)],.012,tr,0)
    for d in(-1,1):   # the folded tails
        x=d*W;y=f(x);mesh([(x,y-H,.40),(x,y+H,.40),(x-d*.42,y-H-.17,.2),(x-d*.42,y+H-.17,.2)],[(0,1,3,2)],m2,ink=.022,solid=.02)
        X0=x-d*.42;vs=[(X0,y-H-.17,.15),(X0,y+H-.17,.15),(x+d*.80,y+H-.10,.12),(x+d*.52,y-.12,.12),(x+d*.80,y-H-.10,.12)];mesh(vs,[(0,4,3,2,1)] if d>0 else [(0,1,2,3,4)],m,ink=.026,solid=.03)
if which=='rib_red': ribbon(True)
if which=='rib_paper': ribbon(False)
if which=='medal':
    S(230,250);g=G();o=tor((0,.12,.05),.82,.075,g,ink=.024,seg=64);tor((0,.12,.09),.70,.022,mat('gd','#a86a1c',.5),ink=0,seg=64)
    for i in range(20): a=i/20*2*math.pi;ball((.82*math.cos(a),.12+.82*math.sin(a),.12),.035,g,ink=.01,seg=10)
    for d in(-1,1): leaf(d*.60,-.52,math.pi/2-d*1.25 if d>0 else math.pi/2+1.25,.46);leaf(d*.5,.80,math.pi/2-d*.75,.36)
if which=='medal_s':
    S(170,180);g=G();tor((0,.08,.05),.60,.06,g,ink=.024,seg=64)
    for i in range(12): a=i/12*2*math.pi;ball((.60*math.cos(a),.08+.60*math.sin(a),.1),.04,g,ink=.012,seg=10)
    for d in(-1,1): leaf(d*.42,-.42,math.pi/2-d*1.25,.34)
if which=='corner':   # filigree that grows out of the bottom left corner
    S(620,420);x,y=-3.1,-2.1
    a=spiral(x+.12,y,1.32,4.3,-1,.05,1.3);b=spiral(x,y+.14,.20,5.4,1,.05,1.25);c=spiral(a[9][0],a[9][1],1.75,1.9,1,.03,1.2);d=spiral(b[10][0],b[10][1],.22,2.9,-1,.032,1.2);e=spiral(b[5][0],b[5][1],.95,1.7,-1,.028,1.2);f=spiral(d[9][0],d[9][1],.35,1.7,1,.026,1.1)
    for i,t in((5,.55),(9,.5),(13,.42)):
        p=a[i];leaf(p[0],p[1],2.5-i*.06,t);leaf(p[0],p[1],.35,t*.8) if i==13 else None;p=b[i];leaf(p[0],p[1],-.6+.05*i if i<13 else 1.6,t*.9)
    for p,cc in((a[-1],'#ff8fb8'),(d[-1],'#ff8fb8'),(c[-1],'#7ad0c8')):
        for i in range(5): q=i/5*2*math.pi+.3;ball((p[0]+.15*math.cos(q),p[1]+.15*math.sin(q),.20),.12,mat('fl'+cc,cc,.6),(1,1,.5),.018,16)
        ball((p[0],p[1],.30),.075,G(),ink=.014,seg=12)
if which=='scroll':
    S(1000,180);m=mat('sc','#efd49c',.9,'#fbe8bd',1.4,(1,2,1),bump=.05,detail=6);n=30;vs=[];fs=[];W=4.45
    for i in range(n+1):
        px=-W+2*W*i/n
        for q in(-1,1): vs.append((px,q*(.44+.018*math.sin(px*5+q)+random.uniform(-.008,.008)),.12))
    for i in range(n): b=i*2;fs.append((b,b+2,b+3,b+1))
    mesh(vs,fs,m,ink=.026,solid=.03)
    for d in(-1,1):
        cyl((d*W,0,.25),.17,1.06,mat('scr','#d9b272',.9,'#ecc98a',2),(math.pi/2,0,0),24,ink=.024)
        for q in(-1,1): cyl((d*W,q*.60,.25),.10,.14,G(),(math.pi/2,0,0),16,ink=.02);ball((d*W,q*.68,.25),.085,G(),ink=.02,seg=16)
def bubblemat(name,c,e=1.0,pw=2.6):
    m=bpy.data.materials.new(name);m.use_nodes=True;nt=m.node_tree;nt.nodes.clear();N=nt.nodes.new;L=nt.links.new;o=N('ShaderNodeOutputMaterial');t=N('ShaderNodeBsdfTransparent');em=N('ShaderNodeEmission');em.inputs[0].default_value=rgb(c);em.inputs[1].default_value=e
    lw=N('ShaderNodeLayerWeight');lw.inputs[0].default_value=.5;p=N('ShaderNodeMath');p.operation='POWER';p.inputs[1].default_value=pw;L(lw.outputs['Facing'],p.inputs[0]);mx=N('ShaderNodeMixShader');L(p.outputs[0],mx.inputs[0]);L(t.outputs[0],mx.inputs[1]);L(em.outputs[0],mx.inputs[2]);L(mx.outputs[0],o.inputs[0]);return m
if which=='bubble':
    S(260,260);ball((0,0,0),1.12,bubblemat('bb','#b8fff4',1.05,2.4),ink=0,seg=64);tor((0,0,0),1.10,.045,mat('br','#7ff0e4',.15,'#e2fffb',2,emit='#7ff0e4',est=.35),ink=.022,seg=80)
    h=mat('hl','#ffffff',.4,emit='#ffffff',est=1.2)
    tube([(.93*math.cos(a),.93*math.sin(a),.6) for a in [math.radians(108+6*i) for i in range(10)]],.05,h,0,taper=lambda t:.25+math.sin(math.pi*t));ball((.93*math.cos(math.radians(98)),.93*math.sin(math.radians(98)),.6),.04,h,ink=0)
    tube([(.95*math.cos(a),.95*math.sin(a),.6) for a in [math.radians(-68+5*i) for i in range(8)]],.022,h,0,taper=lambda t:.25+math.sin(math.pi*t))
if which=='pearl':
    S(230,230);ball((0,0,0),.98,mat('prl','#ffd9e6',.16,'#d8f4ff',1.0,emit='#ffd8f0',est=.10),ink=.03,seg=64);[ball((-.36,.42,.8),.10,mat('hl','#ffffff',.4,emit='#ffffff',est=1),ink=0,seg=12)]
if which=='post':   # a mooring post with a hook, for the lantern rope (mirrored for the other side)
    reset(260,560,spp,True,scale);world('#6a78c8',.7);camera((0,-10,.55),(0,0,.4),ortho=5.6);light('AREA',(-3,-5,5),420,'#ffe6c4',3,to=(0,0,0));light('AREA',(4,1,3),300,'#8fb4ff',2,to=(0,0,0))
    w=mat('wood','#6f4030',.7,'#94593c',2,(1,1,6),bump=.15);box((-.35,0,-.2),(.42,.42,4.3),w,rot=(0,.02,0),bevel=.05,ink=.03,jag=.02);lathe((-.31,0,1.95),[(.36,0),(.38,.08),(.0,.36)],mat('roof','#1f8f94',.45,'#35b5ad',2.4),4,.03,rot=(0,0,math.pi/4))
    for z in(1.12,1.2,1.28): o=box((-.32,0,z),(.50,.50,.085),mat('rope','#e2c08c',.9),bevel=.04,ink=.02)
    tube([(-.3,-.1,1.62),(.35,-.1,1.80),(.62,-.1,1.62),(.58,-.1,1.46)],.045,mat('brass','#e2a63c',.32,'#ffcf66',3,metal=.4),.026)
    for z,s_ in((-1.75,1),(-1.95,-1)): ball((-.35+.27*s_,-.15,z),.16,mat('shl','#ffd0b8',.6),(1,.6,.8),.024,16)
render(out+which+'.png')
