# STONE KIT for the Redmoon giants: beveled blocks, ashlar joints, tiled roofs, painted stone, moss, flowers. Sits on the boss kit (bk.py).
import sys,os
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../../assets/models/blender/bosses/source'))
from bk import *
import bk
HONEY=('#3c1a44','#7f4a58','#bd875f','#e6bd83','#fde6b8');ROSE=('#3a1640','#80435c','#bd7a6c','#e6ab92','#fbd8bd');LILAC=('#241344','#54407a','#8d74a0','#c9aab8','#f2dcd0');OCHRE=('#3c1634','#87442f','#d08a38','#f6c768','#ffeaa8')
MOSS=('#0a2c3a','#12544a','#2f8a4c','#7fb045','#bcd45e');TILE=('#3e0c34','#86203a','#c9432f','#f07a3e','#ffbe78');WOOD=('#2a1036','#5c2a3c','#96533a','#cf8e50','#f5c98a');GREEN=('#04222e','#0a4a50','#14806c','#4fb98e','#bfe8b8');PLASTER=('#5a2848','#a8646a','#e6b086','#fbdcae','#fff2d2')
BLOOM=('#3c0a44','#8c1262','#d42a7c','#ff6aa0','#ffc0cc');IRON=('#0c0a2a','#241f4e','#474a80','#8088ae','#d2cede')
_h=np.random.default_rng(99).random(4096).astype(F)
def hsh(*a): 
    k=0
    for i,v in enumerate(a): k=k*131+np.asarray(v).astype(np.int64)*(7919 if i==0 else 1)
    return _h[(k*2654435761>>7)%4096]
def cbox(h,b,jit=0,g=None):   # beveled box: 44 triangles
    h=np.array(h,float);b=min(b,h.min()*.8);V=[];ix={}
    for s in range(8):
        sg=np.array([1 if s&1 else -1,1 if s&2 else -1,1 if s&4 else -1]);o=(g.normal(size=3)*jit if jit else 0)
        for a in range(3): e=np.full(3,b);e[a]=0;ix[s,a]=len(V);V.append(sg*(h-e)+o)
    V=np.array(V);Fc=[]
    def quad(*q):
        q=list(q);n=np.cross(V[q[1]]-V[q[0]],V[q[2]]-V[q[0]]);c=V[q].mean(0)
        if n@c<0: q=q[::-1]
        for i in range(1,len(q)-1): Fc.append((q[0],q[i],q[i+1]))
    B=[1,2,4]
    for a in range(3):
        u,v=B[(a+1)%3],B[(a+2)%3]
        for s in(0,B[a]): quad(ix[s,a],ix[s|u,a],ix[s|u|v,a],ix[s|v,a])
        for p in(0,u):     # edges along axis a
            for r in(0,v): s=p|r;q=s|B[a];a1,a2=(a+1)%3,(a+2)%3;quad(ix[s,a1],ix[q,a1],ix[q,a2],ix[s,a2])
    for s in range(8): quad(ix[s,0],ix[s,1],ix[s,2])
    return V,np.array(Fc)
class Blocks:
    """a pile of stones: mesh and distance from the same list"""
    def __init__(s,seed=1): s.g=np.random.default_rng(seed);s.L=[]
    def add(s,c,h,R=I,b=.035,jit=.008,turn=1.5): 
        g=s.g;M=tr(*c)@R@rot('z',g.normal()*turn)@rot('x',g.normal()*turn*.5)@rot('y',g.normal()*turn*.5);s.L.append((M,np.array(h,float),min(b,min(h)*.7),jit));return s
    def mesh(s): g=np.random.default_rng(5);return join([moved(cbox(h,b,j,g),M) for M,h,b,j in s.L])
    def each(s,p):
        o=np.empty((len(s.L),len(p)),F)
        for i,(M,h,b,_) in enumerate(s.L): o[i]=box(xf(np.linalg.inv(M),p),(0,0,0),h,b*.8)
        return o
    def f(s,p):
        d=None
        for M,h,b,_ in s.L: e=box(xf(np.linalg.inv(M),p),(0,0,0),h,b*.8);d=e if d is None else np.minimum(d,e)
        return d
    def bb(s,m=.12): V=s.mesh()[0];return tuple(V.min(0)-m),tuple(V.max(0)+m)
    def id(s,p): return s.each(p).argmin(0)
def cells(p,sz=(.30,.34,.19),seed=0,warp=.018):   # uneven courses: distance to the nearest joint, and a number per stone
    q=p+warp*2*(np.stack([noise(p,.21,seed+1),noise(p,.21,seed+9),noise(p,.25,seed+17)],1)-.5);w=q/A(*sz);iz=np.floor(w[:,2]);ox=hsh(iz,seed+3)*.9;oy=hsh(iz,seed+5)*.9
    x=w[:,0]+ox;y=w[:,1]+oy;ix=np.floor(x);iy=np.floor(y);e=lambda t,i,s:np.minimum(t-i,1-t+i)*s
    return e(x,ix,sz[0]),e(y,iy,sz[1]),e(w[:,2],iz,sz[2]),hsh(iz+50,ix+20,iy+20,seed)
def joint(p,sz,seed,N=None):
    ex,ey,ez,r=cells(p,sz,seed);
    if N is not None: ex=np.where(np.abs(N[:,0])>.75,9,ex);ey=np.where(np.abs(N[:,1])>.75,9,ey);ez=np.where(np.abs(N[:,2])>.75,9,ez)
    return np.minimum(np.minimum(ex,ey),ez),r
def tintstone(L,r):   # four families of the same warm stone
    c=ramp(L,*HONEY);c=np.where((r<.17)[:,None],ramp(L,*ROSE),c);c=np.where(((r>.17)&(r<.33))[:,None],ramp(L,*LILAC),c);return np.where((r>.80)[:,None],ramp(L,*OCHRE),c)
def mossy(c,q,N,L,amt=0.,seed=0,sc_=.30):   # moss lies on ledges and creeps down a little
    m=ss(.50,.60,fbm(q,sc_,40+seed)*.62+.30*np.clip(N[:,2],-.4,1)+.10+amt);e=ss(.0,.35,m)*ss(1.,.5,m);c=mix(c,'#2a2050',e*.45);return mix(c,ramp(L+.10+.22*(noise(q,.045,seed)-.5)+.10*np.clip(N[:,2],0,1),*MOSS),m*.95)
def stone(seed=1,base=.0,moss=0.,sz=None,B=None,over=None,line=.75,up=.30):
    def f(q,N,Nw,ao,cv):
        ao=np.maximum(ao,.18);L,rr=light(Nw,ao,cv,q,seed,up);r=hsh(B.id(q)+seed*37) if B is not None else np.full(len(q),.5,F);e=np.full(len(q),9.,F)
        if sz: e,r2=joint(q,sz,seed,N);r=(r2*.75+r*.61)%1 if B is not None else r2
        L=L+base+(hsh((r*997).astype(int),seed)-.5)*.22+(fbm(q,.30,seed)-.5)*.24+(noise(q*A(1,1,2.5),.05,seed)-.5)*.10
        c=tintstone(L,r);ch=ss(.70,.76,noise(q,.075,seed+3))*ss(.35,.6,L);c=mix(c,ramp(L+.16,*HONEY),ch*.6);pit=ss(.76,.80,noise(q,.055,seed+8));c=mix(c,ramp(L-.24,*ROSE),pit*.6)
        if sz: lit=ss(.05,.018,e)*ss(.0,.5,.4+Nw[:,2]-Nw[:,0]*.3);c=mix(c,ramp(L+.22,*HONEY),lit*.35);c=mix(c,'#451a3e',ss(.017,.009,e)*line)
        li=spots(q,.34,.02,.06,seed+4,.55);c=mix(c,ramp(L+.05,'#8a3a2a','#ee8a3a','#ffd070'),li*.42*ss(.1,.5,Nw[:,2]+.6))
        c=mossy(c,q,N,L,moss,seed)
        return over(c,q,N,L,ao,cv) if over else c
    return f
def stonefd(f,sz=None,seed=1,depth=.014,rough=.010):
    def g(p):
        d=f(p)+rough*(fbm(p,.10,seed)-.5)
        if sz: ex,ey,ez,_=cells(p,sz,seed);d=d+depth*np.exp(-(np.minimum(np.minimum(ex,ey),ez)/.014)**2)
        return d
    return g
def tiles(w,l,rows,cols,hz=.022,lift=.035,sag=0.):   # tiled roof lying in x (width), going down +y, z up. origin at the top middle
    V=[];Fc=[];n=cols*2+1;g=np.random.default_rng(int(w*100+rows))
    for r in range(rows):
        y0,y1=l*r/rows-.01,l*(r+1)/rows+.02;b=len(V);j=g.normal(size=n)*.006
        for y,z in((y0,0.),(y1,lift),(y1,lift-.045)):
            for i in range(n): x=-w/2+w*i/(n-1);V.append((x,y+(j[i] if y==y1 else 0),z+(hz if i%2 else 0)*(1 if z>=0 else .6)-sag*(1-(2*i/(n-1)-1)**2)))
        for k in(0,1):
            for i in range(n-1): a=b+k*n+i;Fc+=[(a,a+1,a+n+1),(a,a+n+1,a+n)]
    b=len(V);V+=[(-w/2,-.01,-.03),(w/2,-.01,-.03),(w/2,l+.01,-.02),(-w/2,l+.01,-.02)];Fc+=[(b,b+2,b+1),(b,b+3,b+2)]
    for s in(0,1): x=-w/2 if s==0 else w/2;c=len(V);V+=[(x,-.01,.01),(x,l+.01,lift)];q=(b,c,c+1,b+3) if s==0 else (b+1,b+2,c+1,c);Fc+=[(q[0],q[1],q[2]),(q[0],q[2],q[3])]
    return np.array(V,float),np.array(Fc)
def p_tiles(w,l,rows,cols,seed=0,moss=-.05):
    def f(q,N,Nw,ao,cv):
        cx=np.floor((q[:,0]+w/2)/w*cols);ry=np.floor(np.clip(q[:,1]/l,0,.999)*rows);r=hsh(cx+9,ry+3,seed);u=((q[:,0]+w/2)/w*cols)%1;v=(q[:,1]/l*rows)%1
        L=.34+.20*Nw[:,2]-.10*Nw[:,1]+.34*(r-.5)+.26*v-.42*ss(.75,1.,np.abs(u-.5)*2)+.12*(noise(q,.05,seed)-.5);c=ramp(L,*TILE);c=np.where((r>.86)[:,None],ramp(L+.05,*OCHRE),c);c=np.where((r<.10)[:,None],ramp(L+.03,*ROSE),c)
        c=mix(c,'#3a0c34',ss(.10,.0,v)*.6);return mossy(c,q,N*A(1,1,.4),L,moss,seed,.22)
    return f
def plank(w,h,t,n,seed=0,b=.008):   # upright boards side by side, facing -Y, centered
    g=np.random.default_rng(seed);return join([moved(cbox((w/n/2*.96,t/2,h/2*(1+g.uniform(-.02,.02))),b),tr(-w/2+w*(i+.5)/n,g.normal()*.004,0)) for i in range(n)])
def p_wood(cols=WOOD,base=.05,seed=0,grain=(1,1,.12),n=0,w=1.,over=None):
    def f(q,N,Nw,ao,cv):
        L=.40+.24*Nw[:,2]-.10*Nw[:,1]-.05*Nw[:,0]+base+(noise(q*A(*grain),.022,seed)-.5)*.26+(fbm(q,.16,seed)-.5)*.22
        if n: L=L+.22*(hsh(np.floor((q[:,0]+w/2)/w*n)+4,seed)-.5)
        c=ramp(L,*cols);return over(c,q,N,L,ao,cv) if over else c
    return f
def bloom(seed=0,n=18,R=.15,p=.075,leaf=5):   # a bush of paper flowers: a lumpy painted heart with bracts standing out of it
    g=np.random.default_rng(seed);ms=[];core=lathe([(.001,-R*.62),(R*.62,-R*.42),(R*.86,0),(R*.60,R*.46),(.001,R*.66)],7);core=(core[0]*(1+.16*g.normal(size=(len(core[0]),1))),core[1]);ms.append(core)
    for i in range(n+leaf):
        k0=(i+.5)/(n+leaf);z=.98-1.45*k0;a=i*2.399;d=np.array([np.sqrt(max(0,1-z*z))*np.cos(a),np.sqrt(max(0,1-z*z))*np.sin(a),z]);o=d*R*g.uniform(.72,.95)*np.array([1,1,.8]);M=onto(o,d+g.normal(size=3)*.25,1.,g.uniform(0,360),(.3,.9,.2));lf=(i*7)%(n+leaf)<leaf;k=p*g.uniform(.85,1.2)*(1.35 if lf else 1)
        for j in range(1 if lf else 2):
            a=j*PI+.4;u=np.array([np.cos(a),np.sin(a),0]);v=np.array([-np.sin(a),np.cos(a),0]);V=np.array([[0,0,-k*.25],u*k*.55+v*k*.62+[0,0,k*.30],u*k*1.10+[0,0,k*.60],u*k*.55-v*k*.62+[0,0,k*.30]]);ms.append(moved((V,np.array([(0,2,1),(0,3,2)])),M))
    return join(ms)
def p_bloom(cols=BLOOM,leafn=0.):
    def f(q,N,Nw,ao,cv): r=ln(q);n=noise(q,.06,3);L=.02+2.6*r+.20*Nw[:,2]+.34*(n-.5);c=ramp(L,*cols);c=mix(c,ramp(L,*MOSS),ss(.60,.64,noise(q,.08,21))*.9);f=spots(q,.05,.010,.017,8,1.2);return mix(c,'#ffe08a',f*ss(.35,.5,L)*.8)
    return f
def blades(pts,h=.16,w=.028,n=5,seed=0,lean=.5):   # grass: a few folded blades at each point
    g=np.random.default_rng(seed);ms=[]
    for p in pts:
        for i in range(n):
            a=g.uniform(0,2*PI);d=np.array([np.cos(a),np.sin(a),0]);s=np.array([-d[1],d[0],0]);H=h*g.uniform(.6,1.25);o=np.asarray(p,float)+d*g.uniform(0,.05);t=o+d*H*lean*g.uniform(.5,1.2)+[0,0,H];m=(o+t)/2+[0,0,H*.14]
            ms.append((np.array([o-s*w,o+s*w,m+s*w*.7,m-s*w*.7,t,m-d*w*.5]),np.array([(0,1,2),(0,2,3),(3,2,4),(0,3,5),(3,4,5),(4,2,5),(2,1,5),(1,0,5)])))
    return join(ms)
def boolean(a,*cuts):   # exact cuts with Blender, clean flat faces
    import bpy
    def ob(m): me=bpy.data.meshes.new('b');me.from_pydata(np.asarray(m[0]).tolist(),[],np.asarray(m[1]).tolist());o=bpy.data.objects.new('b',me);bpy.context.scene.collection.objects.link(o);return o
    A_=ob(a);C=[ob(c) for c in cuts]
    for c in C: m=A_.modifiers.new('b','BOOLEAN');m.operation='DIFFERENCE';m.object=c;m.solver='EXACT'
    me=A_.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();me.calc_loop_triangles();V=np.array([v.co[:] for v in me.vertices],float);Fc=np.array([t.vertices[:] for t in me.loop_triangles],int)
    for o in[A_]+C: bpy.data.objects.remove(o)
    return V,Fc
def split(m,ax,vals):   # cut a mesh along planes, so skin and paint have points to work with
    import bpy,bmesh
    b=bmesh.new();vs=[b.verts.new(v) for v in np.asarray(m[0]).tolist()]
    for f in np.asarray(m[1]).tolist():
        try:b.faces.new([vs[i] for i in f])
        except ValueError: pass
    n=[0,0,0];n[ax]=1
    for v in vals:
        c=[0,0,0];c[ax]=v;bmesh.ops.bisect_plane(b,geom=b.verts[:]+b.edges[:]+b.faces[:],plane_co=c,plane_no=n)
    bmesh.ops.triangulate(b,faces=b.faces[:]);b.verts.index_update();V=np.array([v.co[:] for v in b.verts],float);Fc=np.array([[v.index for v in f.verts] for f in b.faces],int);b.free();return V,Fc
def archpts(w,h,n=9): return [(-w,-h),(w,-h)]+[(w*np.cos(a),h-w+w*np.sin(a)) for a in np.linspace(0,PI,n)]   # window outline, half width and half height
def d_arch(u,v,w,h): vv=np.maximum(v-h+w,0);return np.where(v>h-w,np.hypot(u,vv)-w,np.maximum(np.abs(u)-w,-v-h))
