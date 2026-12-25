"""The Mage's four buttons. python3 mage.py firebolt,frostnova,arcstep,stormfall 1024 56   then marble.py as in the README."""
from kit import *
W=GLOW['mage'];C=math.cos;S=math.sin;PI=math.pi
HOT=('#fffbe0','#ffc23a','#f0561a');ICE=['#14306e','#2566bb','#56aeea','#a9e4ff','#ffffff']
CLOTH=['#4a1a86','#8038cc','#b066f2','#d6a4ff','#f8e8ff'];ARC=('#ffffff','#b9ecff','#4aa0ff')
CLOUD=['#2a1c66','#5644ac','#907fe0','#cfc2ff','#ffffff']
def ground(at=(0,0),halo='#8f4fe8',hk=.55,hr=.85):back('#3d2a78','#1f1550','#0b0722',halo,at,hk,hr)
def fire(name,stops,s=1.15,sw=.5,axis=None):
    """flat bright fire, hottest where it faces you, with a little swirl"""
    k=N(name);f=k.n('LayerWeight',ins={'Blend':.5}).outputs['Facing'];co=k.n('NewGeometry').outputs['Position']
    no=k.n('TexNoise',ins={'Vector':co,'Scale':4.2,'Detail':2.,'Distortion':1.2}).outputs[0]
    f=k.math('ADD',f,k.math('MULTIPLY',k.math('SUBTRACT',no,.5),sw))
    return k.end(k.n('Emission',ins={'Color':k.ramp(f,stops),'Strength':s}).outputs[0])
def tongue(name,path,R,mat,line=.013,pw=.75):
    """a lick of flame: fat near its root, running out to a point"""
    P=[Vector(p) for p in path];n=len(P)
    # smooth the path
    def cr(t):
        t=float(t)*(n-1);i=min(int(t),n-2);f=t-i;a,b,c,d=(P[max(0,min(n-1,i+j))] for j in (-1,0,1,2))
        return b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)))
    ts=np.linspace(0,1,34);r=[R*max(.004,(math.sin(PI*min(1,t/.36)/2)**.8 if t<.36 else (1-(t-.36)/.64)**pw)) for t in ts]
    return tube(name,[cr(t) for t in ts],r,mat,18,line=line)
def crystal(name,a,d,L,r,mat,roll=0,line=.012):
    """a six sided spike of ice"""
    d=Vector(d).normalized();a=Vector(a);u=d.orthogonal().normalized();u.rotate(Matrix.Rotation(roll,3,d));w=d.cross(u);v=[];f=[]
    pr=((0,.62),(.60,1.),(.80,.80))
    for h,q in pr:
        for j in range(6):
            t=PI*j/3;k=1. if j%2 else .82;v.append(a+d*L*h+(u*C(t)+w*S(t))*r*q*k)
    v.append(a+d*L)
    for i in range(len(pr)-1):
        for j in range(6):f.append((i*6+j,i*6+(j+1)%6,(i+1)*6+(j+1)%6,(i+1)*6+j))
    m=(len(pr)-1)*6;f+=[(m+j,m+(j+1)%6,len(v)-1) for j in range(6)]+[tuple(range(6))[::-1]]
    return obj(name,v,f,mat,line=line)
def slab(name,poly,z,h,mat,par=None,line=.018,bevel=.012):
    n=len(poly);v=[(x,y,z-h) for x,y in poly]+[(x,y,z+h) for x,y in poly]
    return obj(name,v,[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)],mat,par=par,line=line,bevel=bevel)
def grad(name,a,b,stops,s=1.2):
    """bright color running from point a to point b"""
    k=N(name);a=Vector(a);b=Vector(b);d=(b-a)/((b-a).length_squared)
    q=k.n('VectorMath',operation='DOT_PRODUCT',ins={0:k.n('VectorMath',operation='SUBTRACT',ins={0:k.n('NewGeometry').outputs['Position'],1:a}).outputs[0],1:d}).outputs['Value']
    return k.end(k.n('Emission',ins={'Color':k.ramp(q,stops),'Strength':s}).outputs[0])

def orb(name,at,r,mat,n=36,**k):
    """a finer ball than the kit's"""
    return lathe(name,[(r*S(PI*i/n),-r*C(PI*i/n)) for i in range(n+1)],mat,at,seg=72,**k)
def fuse(name,parts,mat,vox=.02,line=.016,soft=6,par=None):
    """melts several shapes into one, so only the outside gets an ink line"""
    dg=None;v=[];f=[]
    for o in parts:
        n=len(v);v+=[tuple(o.matrix_basis@q.co) for q in o.data.vertices];f+=[tuple(n+i for i in p.vertices) for p in o.data.polygons]
    for o in parts:bpy.data.objects.remove(o)
    me=bpy.data.meshes.new('t');me.from_pydata(v,[],f);t=bpy.data.objects.new('t',me);bpy.context.collection.objects.link(t)
    m=t.modifiers.new('r','REMESH');m.mode='VOXEL';m.voxel_size=vox;m=t.modifiers.new('s','SMOOTH');m.iterations=soft;m.factor=.5
    bpy.context.view_layer.update();e=t.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    V=[tuple(q.co) for q in e.vertices];F=[tuple(p.vertices) for p in e.polygons];bpy.data.objects.remove(t)
    return obj(name,V,F,mat,True,line=line,par=par)

def firebolt():
    studio('#ff9a4a');ground((.12,.10),'#a8401e',.62,.95)
    a=math.radians(42);d=Vector((C(a),S(a),0));x=Vector((-S(a),C(a),0));c=Vector((.23,.20,.10))
    red=grad('red',c+d*.4,c-d*1.15,[(0,'#ff9a2e'),(.35,'#fb6a1c'),(.7,'#dd2f1c'),(1,'#a3143a')],.92)
    org=grad('org',c+d*.4,c-d*.95,[(0,'#ffd35a'),(.45,'#ffae2c'),(.8,'#ff7a1c'),(1,'#f0501a')],.95)
    yel=grad('yel',c+d*.4,c-d*.75,[(0,'#fff6cc'),(.5,'#ffec9a'),(1,'#ffc43a')],1.)
    def flame(name,R,licks,m,z,line):
        """one flame: a round head and licks that all grow out of it and wave a little"""
        o=[orb(name+'h',c+Vector((0,0,z)),R,m,line=0)]
        for i,(side,L,r,cu) in enumerate(licks):
            p0=c+x*side*R*.62+d*R*.1+Vector((0,0,z));p1=p0-d*R*.75+x*side*R*.12;e=c-d*L+x*(side*R*.80+cu)+Vector((0,0,z))
            q1=p1.lerp(e,.40)+x*(cu*-1.1);q2=p1.lerp(e,.75)+x*(cu*.35);o.append(tongue(f'{name}{i}',[p0,p1,q1,q2,e],r,m,line=0,pw=.9))
        return fuse(name,o,m,.0105,line,6)
    flame('red',.44,((.0,1.30,.27,.05),(.80,.84,.20,.05),(-.80,.92,.20,-.04),(.44,1.02,.22,-.05),(-.46,1.14,.22,.05)),red,-.45,.020)
    flame('org',.375,((.06,1.06,.21,-.05),(.66,.70,.15,.04),(-.62,.84,.16,-.03)),org,.0,.0)
    flame('yel',.325,((.02,.82,.15,.04),(.60,.52,.09,.02),(-.56,.62,.10,-.02)),yel,.42,.0)
    # the ball: molten, with bands that turn around it
    k=N('core');co=k.n('TexCoord').outputs['Object'];sw=k.n('VectorMath',operation='SUBTRACT',ins={0:co,1:c+Vector((.05,.05,.84))}).outputs[0]
    r=k.math('DIVIDE',k.n('VectorMath',operation='LENGTH',ins={0:k.n('VectorMath',operation='MULTIPLY',ins={0:sw,1:(1,1,0)}).outputs[0]}).outputs['Value'],.33)
    u=k.n('SeparateXYZ',ins={0:sw});an=k.math('ARCTAN2',u.outputs[1],u.outputs[0])
    no=k.n('TexNoise',ins={'Vector':co,'Scale':5.,'Detail':2.}).outputs[0]
    w=k.math('SINE',k.math('ADD',k.math('MULTIPLY',an,3.),k.math('ADD',k.math('MULTIPLY',r,7.),k.math('MULTIPLY',no,2.4))))
    f=k.math('ADD',k.math('MULTIPLY',r,.82),k.math('MULTIPLY',k.math('MULTIPLY',w,r),.27))
    col=k.ramp(f,[(.06,'#fffdf0'),(.26,'#fff0a0'),(.46,'#ffc030'),(.68,'#ff7a18'),(.92,'#d8341a')])
    orb('ball',c+d*.03+Vector((0,0,.84)),.305,k.end(k.n('Emission',ins={'Color':col,'Strength':.92}).outputs[0]),line=0)
    shards([((px,py,.3),(C(a),S(a),0),l,.022) for px,py,l in ((-.66,-.10,.14),(-.06,-.66,.15),(-.22,.36,.12),(.46,-.36,.11))],glow('sp','#ffcf70',1.2))

def spike(name,a,d,L,r,mat,roll=0,line=.013):
    """a sharp splinter of ice: widest near the root, a long point, one side cut deeper"""
    d=Vector(d).normalized();a=Vector(a);z=Vector((0,0,1));u=d.cross(z).normalized();w=u.cross(d).normalized();v=[];f=[]
    sec=((-1,0),(-.42,.62),(.16,.95),(.66,.55),(1,0),(0,-.7));pr=((0,.45),(.26,1.),(.62,.66))
    for h,q in pr:
        for (p,s_) in sec:v.append(a+d*L*(h+.05*p*(1 if roll%2 else -1)*(h>0))+u*p*r*q*(1 if roll%2 else -1)+w*s_*r*q)
    v.append(a+d*L);n=len(sec)
    for i in range(len(pr)-1):
        for j in range(n):f.append((i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j))
    m=(len(pr)-1)*n;f+=[(m+j,m+(j+1)%n,len(v)-1) for j in range(n)]+[tuple(range(n))[::-1]]
    return obj(name,v,f,mat,line=line)
def frostnova():
    studio('#a98cff');ground((0,0),'#2f6cf0',.75,1.0)
    cols=['#1238a0','#1f74e0','#46b8ff','#a6ecff','#ffffff']
    ice=paint('ice',cols,.10,noise=.04,scale=4,rim='#c7a6ff',edge='#ffffff',self=.52,lift=.05)
    ice2=paint('ice2',cols,.12,noise=.04,scale=4,rim='#c7a6ff',edge='#d6f6ff',self=.36,lift=-.16)
    # the wave of cold rolling out under the spikes
    for q in (1,-1):                                    # two mirrored halves, so the ring has no seam
        def ring(u,v,q=q):t=PI*u;r=.70+.17*v+.02*C(t*9);t=q*t+.20;return (r*C(t),r*S(t),-.45)
        sweep(f'ring{q}',ring,('#e8fbff','#7fd0ff','#2f6cf0'),strength=1.,streak=5,fade=(-2,-1,2,3),hard=.30,dens=.85,m=8,n=120)
    L1=(.93,.70,.86,.74,.92,.68,.88,.72);off=(.0,.06,-.05,.05,.03,-.06,.04,-.03)
    for i in range(8):
        t=2*PI*(i+.5)/8+.20+off[i];spike(f'b{i}',(.10*C(t),.10*S(t),-.22),(C(t),S(t),.02),.58,.088,ice2,i)
    for i in range(8):
        t=2*PI*i/8+.20+off[i];spike(f'a{i}',(.05*C(t),.05*S(t),.0),(C(t),S(t),.10),L1[i],.118 if i%2==0 else .095,ice,i,.015)
    # the burst itself: a white hot-cold middle
    k=N('mid');co=k.n('TexCoord').outputs['Object'];r=k.n('VectorMath',operation='LENGTH',ins={0:k.n('VectorMath',operation='MULTIPLY',ins={0:co,1:(1,1,0)}).outputs[0]}).outputs['Value']
    m=k.end(k.n('MixShader',ins={0:k.ramp(r,[(.03,(1,1,1,1)),(.25,(0,0,0,1))],'EASE'),1:k.n('BsdfTransparent').outputs[0],2:k.n('Emission',ins={'Color':lin('#eafcff'),'Strength':1.15}).outputs[0]}).outputs[0])
    obj('mid',[(-.4,-.4,.5),(.4,-.4,.5),(.4,.4,.5),(-.4,.4,.5)],[(0,1,2,3)],m,line=0).visible_shadow=False
    shards([((r*C(t),r*S(t),.3),(C(t),S(t),0),l,.020) for r,t,l in ((.80,.62,.14),(.78,2.20,.13),(.80,3.75,.14),(.78,5.32,.13))],glow('sp','#ffffff',1.3))

def arcstep():
    studio('#7fc4ff');ground((.45,.10),'#2f6cf0',.70,.85)
    B=pivot((0,0,0),(-.035,-.24,.10),1.04);B.rotation_mode='YXZ';B.rotation_euler=(math.radians(16),math.radians(20),math.radians(-13))
    cl=paint('cloth',CLOTH,.75,noise=.10,scale=4,rim='#9fd8ff',edge='#f2e4ff',self=.42,lift=.08);g=paint('gold',GOLD,.28,.35,edge='#fff6cf',noise=.05)
    dk=paint('dark',['#160b33','#2a1656','#432a80','#6a4cb0','#a58ae0'],.7,noise=.1,self=.3);sole=paint('sole',LEATHER,.6,noise=.16,scale=14)
    #       front            back           half width.   leg, ankle, foot, then the toe rolls up and back over itself
    SEC=[((.215,.70),(-.265,.66),.225),((.150,.52),(-.235,.48),.190),((.095,.34),(-.205,.30),.160),((.070,.19),(-.190,.12),.143),((.110,.07),(-.205,-.04),.142),
         ((.220,-.02),(-.170,-.195),.155),((.350,-.075),(.000,-.225),.166),((.480,-.110),(.190,-.232),.165),((.610,-.105),(.400,-.228),.142),((.715,-.050),(.590,-.195),.108),
         ((.765,.055),(.725,-.090),.078),((.740,.150),(.815,.060),.057),((.665,.185),(.780,.205),.042),((.625,.135),(.660,.265),.028)]
    def at(k):
        k=max(0,min(len(SEC)-1.0001,k));n=int(k);f=k-n;p=[SEC[max(0,min(len(SEC)-1,n+q))] for q in (-1,0,1,2)]
        cr=lambda a,b,c,d:b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)))
        v=[cr(*z) for z in zip(*[(*x[0],*x[1],x[2]) for x in p])];return Vector((-v[0],v[1],0)),Vector((-v[2],v[3],0)),max(.012,v[4])   # it faces left, away from the shine
    def part(name,k0,k1,off,mat,n=10,line=.015,seg=40,fold=0,skew=0):
        v=[];f=[]
        for r in range(n):
            u=r/(n-1);F,K,w=at(k0+(k1-k0)*u);o=off+fold*math.sin(u*PI*3.)**2*(1-abs(2*u-1))
            c=(F+K)/2;q=(F-K)/2;L=q.length;q=q/max(L,1e-6)
            for m in range(seg):
                t=2*PI*m/seg;y=S(t)*(L+o);v.append(c+q*y+Vector((0,skew*S(t)*(1 if u<.5 else 1),C(t)*(w+o))))
        for r in range(n-1):
            for m in range(seg):f.append((r*seg+m,r*seg+(m+1)%seg,(r+1)*seg+(m+1)%seg,(r+1)*seg+m))
        f+=[tuple(range(seg))[::-1],tuple(range((n-1)*seg,n*seg))];return obj(name,v,f,mat,True,par=B,line=line)
    part('boot',.1,12.95,0,cl,70,.017)
    part('cuff',-.15,.95,.040,paint('fold',['#5a4aa8','#8f86dc','#c9c4fa','#f0eeff','#ffffff'],.8,noise=.08,self=.40,lift=.05),14,.016);part('cufflip',-.18,.02,.062,g,4,.012);part('cufflow',.86,1.02,.060,g,4,.012)
    part('hole',-.19,-.17,.030,paint('in',['#0d0720','#160c2e','#20143c'],.8),2,0)
    part('strap',3.15,3.50,.026,g,5,.012);F,K,w=at(3.32);ball('gem',(F+K)/2+Vector((.0,0,w+.040)),.060,paint('gem',ICE,.1,edge='#ffffff',self=.5),par=B,line=.013)
    # soft sole
    xs=np.linspace(-.20,.60,26);v=[];f=[];sg=20
    for i,xx in enumerate(xs):
        wd=float(np.interp(xx,[-.20,-.12,.05,.25,.45,.60],[.06,.155,.165,.175,.155,.10]));y0=float(np.interp(xx,[-.20,0,.2,.4,.52,.60],[-.195,-.225,-.232,-.226,-.21,-.185]))
        th=float(np.interp(xx,[-.20,-.03,.02,.60],[.085,.085,.045,.035]))
        for m in range(sg):
            t=2*PI*m/sg;cs,sn=C(t),S(t);v.append((-xx,y0-th*.5+.02+sn*(abs(sn)**-.5 if sn else 1)*th*.6,cs*(abs(cs)**-.5 if abs(cs)>1e-6 else 0)*wd))
    for r in range(len(xs)-1):
        for m in range(sg):f.append((r*sg+m,r*sg+(m+1)%sg,(r+1)*sg+(m+1)%sg,(r+1)*sg+m))
    f+=[tuple(range(sg))[::-1],tuple(range((len(xs)-1)*sg,len(xs)*sg))];obj('sole',v,f,sole,True,par=B,line=.013)
    F,K,w=at(13);ball('bell',F.lerp(K,.5)+Vector((.02,-.035,0)),.058,g,par=B,line=.012)
    # the wing: three feathers of lightning from the heel
    def zig(o,ang,L,wd,k=.5):
        q=[(0,-.32),(.36,-.62),(.33,-.12),(.70,-.42),(.66,.02),(1.,.10),(.58,.52),(.62,.14),(.26,.52),(.30,.12),(0,.38)];t=math.radians(ang)
        return [(o[0]+L*u*C(t)+wd*v*S(t),o[1]+L*u*S(t)+wd*v*C(t)) for u,v in q]
    BOLT=[(0,-.42),(0,.42),(.26,.16),(.26,.62),(.56,.10),(.56,.48),(1,-.36),(.63,-.14),(.63,-.55),(.33,-.10),(.33,-.66)]
    for i,(o,an,L,wd,z) in enumerate((((.12,.0),52,.96,.26,-.30),((.08,-.20),25,.88,.25,-.22),((.08,-.38),-3,.74,.21,-.14))):
        t=math.radians(an);slab(f'w{i}',[(o[0]+L*u*C(t)+wd*v*S(t),o[1]+L*u*S(t)-wd*v*C(t)) for u,v in BOLT],z,.03,grad(f'g{i}',(*o,0),(o[0]+L*C(t),o[1]+L*S(t),0),[(0,'#ffffff'),(.35,'#fff2a0'),(1,'#ffc52e')],1.0),line=.019)
    def trail(u,v):return (.92-1.35*u,-.66+.08*u+.10*(v-.5)*math.sin(PI*u)**.6,-.3)
    sweep('trail',trail,('#ffffff','#ffe88a','#b070ff'),strength=1.1,streak=4,fade=(0,.35,.8,1.0),n=60,dens=.9)
    shards([((px,py,.3),(dx,dy,0),l,.020) for px,py,dx,dy,l in ((-.60,.10,-.5,1,.13),(.02,.74,.3,1,.13),(.46,-.72,1,-.1,.13),(-.40,-.68,1,-.1,.13))],glow('sp','#fff3b0',1.3))

def stormfall():
    studio('#b48cff');ground((0,-.35),'#7a4af0',.60,.95)
    cm=paint('cloud',CLOUD,.85,noise=.10,scale=3,rim='#c7a6ff',edge='#ffffff',self=.34,lift=.02);cb=paint('cloudb',CLOUD,.85,noise=.10,scale=3,rim='#c7a6ff',self=.18,lift=-.22)
    B1=((-.40,.50,-.45,.22),(-.08,.64,-.45,.25),(.32,.58,-.45,.23));B2=((-.54,.22,-.05,.20),(-.30,.38,-.05,.25),(.05,.47,-.05,.29),(.38,.36,-.05,.23),(.58,.21,-.05,.17),(-.24,.15,.06,.18),(.02,.14,.08,.18),(.28,.14,.06,.18))
    fuse('back1',[orb(f'k{i}',(x,y,z),r,cb,line=0) for i,(x,y,z,r) in enumerate(B1)],cb,.014,.018,14)
    fuse('front1',[orb(f'c{i}',(x,y,z),r,cm,line=0) for i,(x,y,z,r) in enumerate(B2)],cm,.014,.020,14)
    P=[(-.17,.34),(.21,.34),(.07,.06),(.31,.06),(.05,-.30),(.23,-.30),(-.20,-.88),(-.06,-.44),(-.25,-.44),(-.06,-.08),(-.31,-.08)]
    slab('bolt',P,.42,.05,grad('bg',(0,.34,0),(0,-.88,0),[(0,'#fff9d8'),(.4,'#ffe676'),(1,'#ffb62e')],1.22),line=.022,bevel=.014)
    Q=[(x*.42+ox,y) for (x,y),ox in zip([(-.17,.25),(.21,.25),(.07,.03),(.31,.03),(.05,-.28),(.23,-.28),(-.20,-.70),(-.06,-.40),(-.25,-.40),(-.06,-.05),(-.31,-.05)],[0]*11)]
    slab('boltcore',Q,.485,.004,glow('wc','#fffef2',1.3),line=0,bevel=0)
    def splash(u,v):t=2*PI*u;r=.30+.13*v;return (-.20+r*C(t)*1.25,-.80+r*S(t)*.34,-.1+.0*S(t))
    sweep('sp1',splash,('#fff9d8','#ffd95a','#a060f0'),strength=1.1,streak=2,fade=(-2,-1,2,3),hard=.25,m=8)
    for i,(x,y0,y1) in enumerate(((-.60,-.06,-.38),(-.42,-.22,-.56),(.52,-.04,-.38),(.42,-.38,-.68),(.68,-.24,-.50))):
        sweep(f'rain{i}',(lambda u,v,x=x,y0=y0,y1=y1:(x-.12*u+(v-.5)*.035,y0+(y1-y0)*u,-.2)),('#efe6ff','#c7a6ff','#8f63ff'),strength=1.0,streak=2,fade=(0,.4,.9,1.0),n=30,hard=.1)
    shards([((px,py,.2),(dx,dy,0),l,.022) for px,py,dx,dy,l in ((-.52,-.70,-1,.8,.14),(.12,-.72,1,.7,.14),(-.32,-.62,-.5,1,.11))],glow('sp','#fff0a8',1.3))
def mist(name,at,r,cols,dens=.9,seed=0.,sx=1.,rough=.75,s=1.):
    """a soft puff of smoke, no ink: a card that fades out along a ragged edge"""
    x,y,z=at;k=N(name);co=k.n('TexCoord').outputs['Object'];p=k.n('VectorMath',operation='SUBTRACT',ins={0:co,1:(x,y,z)}).outputs[0];p=k.n('VectorMath',operation='MULTIPLY',ins={0:p,1:(1/(r*sx),1/r,0)}).outputs[0]
    q=k.n('VectorMath',operation='ADD',ins={0:p,1:(seed*3.7,seed*1.9,seed)}).outputs[0];no=k.n('TexNoise',ins={'Vector':q,'Scale':1.5,'Detail':4.,'Distortion':.9}).outputs[0]
    l=k.n('VectorMath',operation='LENGTH',ins={0:p}).outputs['Value'];f=k.math('ADD',l,k.math('MULTIPLY',k.math('SUBTRACT',no,.5),rough*2))
    u=k.n('SeparateXYZ',ins={0:p});lit=k.math('ADD',k.math('ADD',k.math('MULTIPLY',u.outputs[1],.34),k.math('MULTIPLY',u.outputs[0],-.20)),k.math('ADD',k.math('MULTIPLY',k.math('SUBTRACT',no,.5),1.5),.5))
    al=k.math('MULTIPLY',k.math('MULTIPLY',k.ramp(f,[(.50,(1,1,1,1)),(.88,(0,0,0,1))],'EASE'),k.ramp(l,[(.80,(1,1,1,1)),(1.,(0,0,0,1))],'EASE')),dens)
    n=len(cols);m=k.end(k.n('MixShader',ins={0:al,1:k.n('BsdfTransparent').outputs[0],2:k.n('Emission',ins={'Color':k.ramp(lit,[(.12+.76*i/(n-1),c) for i,c in enumerate(cols)]),'Strength':s}).outputs[0]}).outputs[0])
    o=obj(name,[(x-r*sx,y-r,z),(x+r*sx,y-r,z),(x+r*sx,y+r,z),(x-r*sx,y+r,z)],[(0,1,2,3)],m,line=0);o.visible_shadow=o.visible_diffuse=o.visible_glossy=False;return o
def run(g):
    a=sys.argv[1:];px=int(a[1]) if len(a)>1 else 512;sm=int(a[2]) if len(a)>2 else 32
    for n in a[0].split(','):g[n]();shoot(n,px,sm);print('done',n,flush=True)
if __name__=='__main__':run(globals())
