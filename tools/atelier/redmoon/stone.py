"""The Stairwater kit: shared sculpting tools so every house, stair and palace wall is one family.
Runs with `python3 tools/atelier/redmoon/<piece>.py` (bpy 5.3.1; bpy.BVHTree does the light baking).

Meters, x right, y up, z toward the viewer (south). Build with the tools below, then call finish('house_a', ...).
- Materials (one per color the game may change): stone, roof, cloth, shutter, flower. Fixed: leaf, paint (wood, iron, brass...), wet, glow.
  A material's color is FACTOR[mat]; the shared picture is almost white; the shade of every corner (tint) does the painting.
- finish() bakes soft contact shade into the tint and the light of lamps() into the tint's alpha.
  js/kit/stairwater.js turns that alpha into lantern light on the walls, so no real lights are needed. Without it the model still looks right.
- Everything passes through WARP last: set WARP to a function of a point to make the piece lean and sag.
"""
import bpy, sys, math, json, struct, random
import numpy as np
from math import sin, cos, pi, tau, sqrt
from mathutils import Vector, Euler
from mathutils.bvhtree import BVHTree
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from atlas import REG, LEAF, GLOW, OUT

FACTOR = {'stone':'#f8cf94','roof':'#ec8a5c','cloth':'#c02744','shutter':'#46b3b4','flower':'#ffffff','leaf':'#ffffff','paint':'#ffffff','wet':'#a08a92','glow':'#ffffff','lit':'#ffffff','ray':'#ffffff','names':'#f8cf94','sway':'#ffffff'}   # lit = shines by itself in its own color, ray = beam of light added on top (black = nothing)
PALETTES = {'roof':{'terracotta':'#ec8a5c','rosewine':'#b5405a','honey':'#dc9a3e'},
            'cloth':{'wine':'#c02744','bay':'#1f9a9c','saffron':'#e59a2c'},
            'shutter':{'teal':'#46b3b4','plum':'#7a4a9c','moss':'#6f9444'},
            'stone':{'honey':'#f8cf94','rose':'#f0b49a','cream':'#f3dcae'},
            'flower':{'magenta':None,'coral':['#8c1f1a','#ff7a4a','#ffe3b0'],'lilac':['#40207e','#9a6cf0','#f1dcff']}}
TINT = {  # dark to light. The darks stay colorful (wine), never gray.
 'stone':'43254a 74485f a87a77 d3ab93 f3dcc0 fffaf0','roof':'3f1838 743046 ac6660 dca48a fbdcbe fffaf0','cloth':'48183c 82405e bd8088 ecc6be fff0e4 ffffff',
 'shutter':'33224e 5a5078 8f97a4 c6d4cc eefae6 ffffff','wood':'2a1330 542436 86432f b8703c dfa35c ffdc9c','iron':'140f2a 2a2146 45395f 6a5f86 a09abf e6dcec',
 'brass':'4a1c34 86402c c1721f eba62e ffd560 fff3b8','cream':'553049 94606a cf9c86 f0cf9e ffeccb fffaf0','leaf':'123a44 1c5c50 3f9058 8cc462 dcec8c fff8c0',
 'deep':'061236 0b2c5c 11648a 22a8a8 86e6c8 f0fff0','reef':'2a1050 7a1f7a d8406e ff8a5c ffd07a fff6d0','kelp':'06263c 0c4c50 1c7e58 5cb35a bfe070 fbffb8','mint':'0c2440 155060 2a8482 3fae9d 96e2cc e6fff6','plum':'1c1038 3c2160 6a3c94 9a68c8 cfa6ee f8e8ff',
 'dust':'2a2342 4a4464 746e8e a49eb6 d2ccda f6f2f2',
 'oak':'171028 33262f 5f4534 936c42 c99c60 f2d698',
 'copper':'3a1430 7c2c36 bc573c ea8c5a ffc496 fff2dc','tin':'262846 4c5676 7f8fab b2c2d2 e0eaec ffffff',
 'pave':'251c40 4a4066 7a6c8c b09cae e2cdca fff6ea',
 'sea':'10203f 1c4a78 2c86b0 5cc4cc aef0dc f4ffee',
 'bloom':'4a0c4a 8e1c62 c94a86 ee9ab4 ffe2dc fffaf0',
 'tint':'5a2a5c 96587c c896a4 ecd0c8 fff4e4 ffffff','clay':'481a34 822f36 bb5434 e08048 f8b272 ffe0ae','soil':'231228 3e2031 5f3436 84503e a8744e cc9c6c','glaze':'5a3a70 8c74a0 c0b4c8 e8e0e4 fffaf4 ffffff'}
TINT = {k:np.array([list(bytes.fromhex(c)) for c in v.split()])/255 for k,v in TINT.items()}
def tint(pal,v):
    v=min(1,max(0,v))*5;i=min(4,int(v));return TINT[pal][i]*(1-v+i)+TINT[pal][i+1]*(v-i)
def blend(a,b,t):return np.array(a)*(1-t)+np.array(b)*t

rng=random.Random(5)
def seed(n):rng.seed(n)
def J(s):return rng.uniform(-s,s)
faces=[];LAMPS=[];LIGHTS=[];WARP=[None];NODES={};PARENT={};NODE=['body'];XF=[None]
UP=Vector((0,1,0))
class node:
    """with node('cat', pivot): faces built inside become their own part, so a clip can move it."""
    def __init__(s,name,pivot=None,parent=None):
        s.n=name
        if pivot is not None or name not in NODES:NODES[name]=tuple(pivot or (0,0,0))
        if parent:PARENT[name]=parent
    def __enter__(s):s.o=NODE[0];NODE[0]=s.n
    def __exit__(s,*a):NODE[0]=s.o
class place:
    """with place((x,y,z), turn=0, scale=1): build a part around the origin and set it down somewhere."""
    def __init__(s,at,turn=0,scale=1,tilt=(0,0)):s.m=(Vector(at),Euler((tilt[0],turn,tilt[1]),'YXZ').to_matrix(),scale)
    def __enter__(s):s.o=XF[0];XF[0]=s if s.o is None else place._join(s.o,s)
    def __exit__(s,*a):XF[0]=s.o
    @staticmethod
    def _join(a,b):
        c=place.__new__(place);c.m=(a.m[0]+a.m[1]@(b.m[0]*a.m[2]),a.m[1]@b.m[1],a.m[2]*b.m[2]);return c
    def __call__(s,p):return s.m[0]+s.m[1]@(Vector(p)*s.m[2])
def world(p):return XF[0](p) if XF[0] else Vector(p)

def px(reg,u,v,book=None):
    x,y,w,h=(book or REG)[reg];return (x+1.5+(w-3)*u,y+1.5+(h-3)*v)
def add(P,mat,tints,uv=None,reg='stone',sm=False,ppm=130,along=None,ao=1,n=None,sw=None,bn=None):
    """One face. tints: one color or one per corner. uv: pixel coordinates, or None = a random window of the region."""
    P=[world(p) for p in P]
    if len(P)<3:return
    N=Vector((0,0,0))
    for a,b in zip(P,P[1:]+P[:1]):N+=a.cross(b)
    if N.length<1e-9:return
    N.normalize()
    if uv is None:
        a=(Vector(along) if along is not None else (P[1]-P[0]));a=a-N*a.dot(N)
        if a.length<1e-6:a=P[1]-P[0]
        a.normalize();b=N.cross(a);U=[p.dot(a) for p in P];V=[-p.dot(b) for p in P]
        x,y,w,h=REG[reg];k=min(ppm,(w-6)/max(1e-6,max(U)-min(U)),(h-6)/max(1e-6,max(V)-min(V)))
        du=(w-6-k*(max(U)-min(U)))*rng.random();dv=(h-6-k*(max(V)-min(V)))*rng.random()
        uv=[(x+3+du+k*(u-min(U)),y+3+dv+k*(q-min(V))) for u,q in zip(U,V)]
    if not isinstance(tints,list):tints=[tints]*len(P)
    faces.append(dict(P=P,m=mat,c=[np.array(t,float) for t in tints],uv=uv,s=sm,node=NODE[0],ao=ao,n=Vector(n).normalized() if n is not None else None,w=sw,bn=bn))   # bn: with rig=True, a bone for every corner (cloth between two ribs). sw: only for the material `sway` (how far each corner swings, 0 to 1)

# ---------- solid shapes ----------
def rock(at,size,mat='stone',pal='stone',v=.6,bevel=.05,rot=(0,0,0),jit=.02,reg='stone',cut=0,ramp=.16,bottom=False,along=None,taper=0,sm=False,sides='nsew'):
    """A hand-cut block: rough corners, one worn top edge. at = middle of its underside. cut>0 also cuts the four upright corners."""
    w,h,d=size;a,c=w/2,d/2;o=Vector(at);M=Euler(rot).to_matrix()
    if cut:e=cut;R=[(-a+e,c),(a-e,c),(a,c-e),(a,-c+e),(a-e,-c),(-a+e,-c),(-a,-c+e),(-a,c-e)];lab='s.e.n.w.'
    else:R=[(-a,c),(a,c),(a,-c),(-a,-c)];lab='senw'
    jj=[(J(jit),J(jit)) for _ in R];b=min(bevel,h*.45,a*.5,c*.5)
    def ring(y,k,q):return [o+M@Vector(((x+p[0]*q)*k[0],y,(z+p[1]*q)*k[1])) for (x,z),p in zip(R,jj)]
    t=1-taper
    A=ring(0,(1,1),1);B=ring(h-b,(t,t),1);C=ring(h,(t*(1-b/a),t*(1-b/c)),1)
    C=[p+Vector((0,J(jit*.5),0)) for p in C]
    v+=J(.05);lo,mi,hi,tp=[tint(pal,v+q*ramp) for q in(-1.5,-.1,1.25,.75)]
    for i in range(len(R)):
        j=(i+1)%len(R)
        if lab[i] in 'nsew' and lab[i] not in sides:continue
        add([A[i],A[j],B[j],B[i]],mat,[lo,lo,mi,mi],reg=reg,sm=sm,along=along);add([B[i],B[j],C[j],C[i]],mat,[mi,mi,hi,hi],reg=reg,sm=sm,along=along)
    add(C,mat,[tint(pal,v+.75*ramp+J(.05)) for _ in C],reg=reg,sm=sm,along=along)
    if bottom:add(A[::-1],mat,lo,reg=reg,along=along)
OLD_BARS=[True]   # the first houses were built with beams whose faces look inward, so their contact shade is darker than meant. room.py turns this off.
def bar(a,b,w,h=None,mat='paint',pal='wood',v=.5,reg='wood',ends=True,upv=None):
    """A straight beam from a to b."""
    a,b=Vector(a),Vector(b);d=(b-a).normalized();g=Vector(upv) if upv else (UP if abs(d.y)<.9 else Vector((0,0,1)))
    s=d.cross(g).normalized();u=s.cross(d);h=h or w;s=s*w/2;u=u*h/2
    A=[a-s-u,a+s-u,a+s+u,a-s+u];B=[p+(b-a) for p in A];k=[-.2,-.02,.18,-.06];v+=J(.04)
    for i in range(4):
        j=(i+1)%4;q=[A[i],B[i],B[j],A[j]];add(q[::-1] if OLD_BARS[0] else q,mat,tint(pal,v+k[i]),reg=reg,along=d)
    if ends:
        for q in(A[::-1],B):add(q if OLD_BARS[0] else q[::-1],mat,tint(pal,v+.1),reg=reg)
def loft(rows,mat,reg='plain',caps=(False,False),sm=True,close=True,ppm=130):
    """Rows of (point, tint)."""
    q=0                                      # outward is outward, however the rings were wound
    for A,B in zip(rows,rows[1:]):
        c=sum((Vector(p) for p,_ in A),Vector((0,0,0)))/len(A);d=sum((Vector(p) for p,_ in B),Vector((0,0,0)))/len(B)
        for i in range(0,len(A),2):
            j=(i+1)%len(A);a,b,e=Vector(A[i][0]),Vector(A[j][0]),Vector(B[i][0]);f=Vector(B[j][0]);q+=(f-a).cross(e-b).dot((a+b+e+f)/4-(c+d)/2)
    if q<0 and close:rows=[r[::-1] for r in rows]
    x,y,w,h=REG[reg];L=max((Vector(rows[-1][0][0])-Vector(rows[0][0][0])).length,.05);ox=rng.random()*.4;oy=rng.random()*.4
    for r,(A,B) in enumerate(zip(rows,rows[1:])):
        n=len(A)
        for i in range(n if close else n-1):
            j=(i+1)%n;q=lambda ii,rr:px(reg,ox+.6*ii/n,oy+.6*rr/(len(rows)-1))
            add([A[i][0],A[j][0],B[j][0],B[i][0]],mat,[A[i][1],A[j][1],B[j][1],B[i][1]],uv=[q(i,r),q(i+1,r),q(i+1,r+1),q(i,r+1)],sm=sm)
    if caps[0]:add([p for p,_ in rows[0]][::-1],mat,[c for _,c in rows[0]][::-1],reg=reg)
    if caps[1]:add([p for p,_ in rows[-1]],mat,[c for _,c in rows[-1]],reg=reg)
def turn(prof,mat='paint',pal='brass',n=10,at=(0,0,0),reg='plain',v=0,squash=1,phase=0,sm=True,caps=(False,True),wob=0):
    """Turned on a wheel: prof = [(height, radius, shade)...]. Painted light from the upper left front."""
    rows=[];x,y,z=at;ww=[1+J(wob) for _ in range(n)]
    for h,r,s in prof:
        rows.append([((x+sin(-a)*r*w,y+h,z-cos(a)*r*w*squash),tint(pal,s+v+.13*cos(a-pi*.8)+.05*cos(3*a+1))) for a,w in((phase-tau*i/n,ww[i]) for i in range(n))])
    loft([r[::-1] for r in rows],mat,reg,caps,sm)
def ball(at,r,mat='paint',pal='brass',v=.6,n=8,m=5,reg='plain',squash=1):
    rx,ry,rz=(r,r,r) if isinstance(r,(int,float)) else r
    turn([(ry*sin((j/m-.5)*pi),rx*max(.02,cos((j/m-.5)*pi)),v+.24*sin((j/m-.5)*pi)) for j in range(m+1)],mat,pal,n,at,reg,squash=rz/rx,caps=(False,False))
def tube(path,r,mat='paint',pal='iron',v=.5,n=5,reg='plain',caps=True):
    """A bent bar along points (x,y,z) or (x,y,z,r)."""
    pts=[Vector(p[:3]) for p in path];rows=[];last=None
    for i,p in enumerate(pts):
        d=(pts[min(i+1,len(pts)-1)]-pts[max(i-1,0)]).normalized();g=last or (Vector((0,0,1)) if abs(d.z)<.9 else UP)
        s=d.cross(g).normalized();u=s.cross(d);last=u;q=path[i][3] if len(path[i])>3 else r
        rows.append([(p+(s*cos(a)+u*sin(a))*q,tint(pal,v+.24*((s*cos(a)+u*sin(a)).dot(Vector((-.3,.8,.45)))))) for a in (tau*k/n for k in range(n))])
    loft(rows,mat,reg,(caps,caps))
def arcpts(n,r,x=0,y=0,z=0,a0=0,a1=pi):return [(x+cos(a0+(a1-a0)*i/n)*r,y+sin(a0+(a1-a0)*i/n)*r,z) for i in range(n+1)]

# ---------- walls ----------
class Wall:
    """A flat side of a building. o = lower left corner seen from outside, turn = 0 south, 90 east, 180 north, 270 west (or any angle)."""
    def __init__(s,o,w,h,turn=0,top=None):
        a=math.radians(turn);s.o=Vector(o);s.w=w;s.h=h;s.ax=Vector((cos(a),0,-sin(a)));s.n=Vector((sin(a),0,cos(a)));s.top=top;s.turn=a;s.holes=[]
    def at(s,u,v,d=0):return s.o+s.ax*u+UP*v+s.n*d
    def roofline(s,u):return min(s.h,s.top(u)) if s.top else s.h
    def hole(s,u0,u1,v0,v1):s.holes.append((u0,u1,v0,v1))
    def back(s,pal='stone',v=.8):
        # Mortar: a dark warm plane behind the blocks, finer where light falls on it.
        nu=max(1,round(s.w/1.3));nv=max(1,round(s.h/1.1))
        for i in range(nu):
            for j in range(nv):
                u0,u1=s.w*i/nu,s.w*(i+1)/nu;v0,v1=s.h*j/nv,s.h*(j+1)/nv
                q=[(u0,min(v0,s.roofline(u0))),(u1,min(v0,s.roofline(u1))),(u1,min(v1,s.roofline(u1))),(u0,min(v1,s.roofline(u0)))]
                add([s.at(*p) for p in q],'stone',[tint(pal,v+.12*(p[1]/max(s.h,3)-.6)+J(.03)) for p in q],reg='plaster',ao=.4)
    def blocks(s,cell=(.3,.28),deep=.09,gap=.022,v=.76,wide=(2,5),tall=(1,3),keep=None,rich=1,lift=.22,cut=True,mat='stone'):
        """Uneven big stones fitted around the holes. keep(u,v) = how likely a stone sits here (the rest shows plaster)."""
        nu=max(1,round(s.w/cell[0]));nv=max(1,round(s.h/cell[1]));cu,cv=s.w/nu,s.h/nv;used=np.zeros((nu,nv),bool)
        for a,b,c,d in s.holes:
            for i in range(nu):
                for j in range(nv):
                    if (i+1)*cu>a+.03 and i*cu<b-.03 and (j+1)*cv>c+.03 and j*cv<d-.03:used[i,j]=1
        off={}   # shared corner offsets so neighbours fit
        def corner(i,j):
            if (i,j) not in off:off[i,j]=(0 if i in(0,nu) else J(.045),0 if j in(0,) else J(.045))
            return i*cu+off[i,j][0],j*cv+off[i,j][1]
        for j in range(nv):
            i=0
            while i<nu:
                if used[i,j]:i+=1;continue
                w=rng.randint(*wide);h=rng.choices(range(tall[0],tall[1]+1),[3,4,2,1][:tall[1]-tall[0]+1])[0]
                k=0
                while k<w and i+k<nu and not used[i+k,j]:k+=1
                if 0<nu-i-k<2 and not used[i+k:nu,j].any():k=nu-i
                w=k
                while h>1 and (j+h>nv or used[i:i+w,j:j+h].any()):h-=1
                used[i:i+w,j:j+h]=1
                q=[corner(i,j),corner(i+w,j),corner(i+w,j+h),corner(i,j+h)]
                if keep and rng.random()>keep((i+w/2)*cu,(j+h/2)*cv):i+=w;continue
                s.stone(q,deep*rng.uniform(.75,1.3),gap,v,lift,cut,rich,mat,i==0,i+w==nu);i+=w
    def stone(s,q,deep,gap,v,lift,cut,rich,mat,first=False,last=False):
        c=[sum(p[0] for p in q)/4,sum(p[1] for p in q)/4]
        P=[]
        for k,(u,t) in enumerate(q):
            u+=gap*(1 if k in(0,3) else -1);t+=gap*(1 if k<2 else -1);t=min(t,s.roofline(u)-.02);P.append((u,t))
        if min(P[2][1],P[3][1])-P[0][1]<.07:return
        if cut:   # knock the corners off
            O=[]
            for k in range(4):
                a,b,d=P[k-1],P[k],P[(k+1)%4];e=rng.uniform(.03,.085)
                for w in(a,d):
                    L=max(1e-6,math.dist(b,w));m=min(e/L,.4);O.append((b[0]+(w[0]-b[0])*m,b[1]+(w[1]-b[1])*m))
            P=O
        k=len(P);cx=sum(p[0] for p in P)/k;cy=sum(p[1] for p in P)/k
        g=v+rng.choice([-.16,-.09,-.03,0,.05,.1,.16])+lift*(cy/max(s.h,2)-.5)
        warm=rng.choice([(1,1,1),(1,.93,.86),(1,.9,.9),(.94,.94,1),(1,1,.9),(1,.86,.78)]) if rich else (1,1,1)
        I=[]
        for (x,y) in P:
            L=max(.05,math.dist((x,y),(cx,cy)));m=max(.3,1-.05/L);I.append((cx+(x-cx)*m,cy+(y-cy)*m))
        hgt=max(p[1] for p in P)-min(p[1] for p in P)
        def col(p,e):return tint('stone',g+e+.2*(p[1]-cy)/max(hgt,.2)-.05*(p[0]-cx))*np.array(warm)
        dd=[deep*rng.uniform(.82,1.1) for _ in P]
        for a in range(k):
            b=(a+1)%k;A,B=s.at(*P[a]),s.at(*P[b]);C,D=s.at(*I[b],dd[b]),s.at(*I[a],dd[a])
            up=(P[a][0]-P[b][0])/max(1e-6,math.dist(P[a],P[b]))   # 1 = this side looks up
            add([A,B,C,D],mat,[col(P[a],-.26),col(P[b],-.26),col(I[b],.16*up+.02),col(I[a],.16*up+.02)],reg='stone')
        add([s.at(*p,dd[a]) for a,p in enumerate(I)],mat,[col(p,.05) for p in I],reg='stone')
    def corner(s,u=0,h=None,v=.7,size=.34,step=.5,y0=0,deep=.13):
        """Big corner stones, long and short in turn. u = 0 left edge, w right edge."""
        h=h or s.h;y=y0;i=0
        while y<h-.12:
            t=min(step*rng.uniform(.85,1.2),h-y);w=size*(1.5 if i%2 else 1)
            c=s.at(w/2-deep*.6 if u<s.w/2 else s.w-w/2+deep*.6,y,0)-s.n*(size*(1.0 if i%2 else 1.5)/2-deep)
            rock(c,(w,t-.03,size*(1.0 if i%2 else 1.5)),v=v+.12*(y/h-.5)+J(.09),bevel=.06,rot=(0,s.turn,0),jit=.03,ramp=.12,sides='sew');y+=t;i+=1
    # openings ------------------------------------------------
    def arch(s,uc,v0,w,h,ring=.26,deep=.2,n=7,v=.74,sill=False,key=True,flat=False,jamb=None,plain=False):
        """Stone surround. h = to the top of the opening; the top is a half circle (or flat)."""
        r=w/2;sp=h-(0 if flat else r);s.hole(uc-r-ring,uc+r+ring,v0,v0+h+(ring if not flat else ring))
        def seg(q,vv,d):
            if plain:
                k=len(q)
                for a in range(k):b=(a+1)%k;up=(q[a][0]-q[b][0])/max(1e-6,math.dist(q[a],q[b]));add([s.at(*q[a]),s.at(*q[b]),s.at(*q[b],d),s.at(*q[a],d)],'stone',[tint('stone',vv-.3)]*2+[tint('stone',vv+.12*up)]*2)
                add([s.at(*p,d) for p in q],'stone',[tint('stone',vv+.04)]*k);return
            c=np.mean(q,axis=0);I=[(p[0]+(c[0]-p[0])*.13,p[1]+(c[1]-p[1])*.13) for p in q];k=len(q)
            for a in range(k):
                b=(a+1)%k;up=(q[a][0]-q[b][0])/max(1e-6,math.dist(q[a],q[b]))
                add([s.at(*q[a]),s.at(*q[b]),s.at(*q[b],d-.035),s.at(*q[a],d-.035)],'stone',[tint('stone',vv-.3)]*2+[tint('stone',vv-.08+.1*up)]*2)
                add([s.at(*q[a],d-.035),s.at(*q[b],d-.035),s.at(*I[b],d),s.at(*I[a],d)],'stone',tint('stone',vv+.1+.14*up))
            add([s.at(*p,d) for p in I],'stone',[tint('stone',vv+.02+.1*(p[1]-c[1])) for p in I])
        g=.012;nj=jamb or max(1,round(sp/.42));ys=[0]+[sp*(i+1+J(.12)*(i<nj-1))/nj for i in range(nj)]
        for sd in(-1,1):
            for a,b in zip(ys,ys[1:]):
                x0,x1=uc+sd*r,uc+sd*(r+ring*rng.uniform(.92,1.16));q=[(min(x0,x1),v0+a+g),(max(x0,x1),v0+a+g),(max(x0,x1),v0+b-g),(min(x0,x1),v0+b-g)];seg(q,v+J(.09),deep+J(.02))
        if flat:
            seg([(uc-r-ring*1.1,v0+sp+g),(uc+r+ring*1.1,v0+sp+g),(uc+r+ring*.95,v0+sp+ring),(uc-r-ring*.95,v0+sp+ring)],v+.05,deep+.03)
        else:
            for i in range(n):
                a0,a1=pi-pi*i/n-.02,pi-pi*(i+1)/n+.02;k=key and i==n//2;R=r+ring*(1.28 if k else rng.uniform(.96,1.1))
                P=lambda q,a:(uc+cos(a)*q,v0+sp+sin(a)*q);am=(a0+a1)/2
                seg([P(r,a0),P(r,am),P(r,a1),P(R,a1),P(R,a0)],v+J(.09)+(.1 if k else 0),deep+(.05 if k else J(.02)))
        if sill:
            c=s.at(uc,v0-.13,.13);rock(c,(w+ring*2+.1,.15,.36),v=v+.1,bevel=.035,rot=(0,s.turn,0),jit=.012);s.hole(uc-r-ring,uc+r+ring,v0-.13,v0)
    def glass(s,uc,v0,w,h,d=.03,pic='arch',flat=False,lead=(1,3),n=8,pal='wood',lamp=1.0,r=2.4,bar_=.045):
        """A lit window with its wooden cross bars. Throws light on the wall and the sill."""
        q=w/2;sp=h-(0 if flat else q);P=[(uc-q,v0),(uc+q,v0)]+([(uc+q,v0+h),(uc-q,v0+h)] if flat else [(uc+cos(pi*i/n)*q,v0+sp+sin(pi*i/n)*q) for i in range(n+1)])
        add([s.at(*p,d) for p in P],'glow',(1,1,1),uv=[px(pic,(p[0]-uc+q)/w,1-(p[1]-v0)/h,GLOW) for p in P],ao=0)
        def stick(a,b,t=bar_):
            a,b=np.array(a),np.array(b);e=(b-a)/np.linalg.norm(b-a);m=np.array([-e[1],e[0]])*t/2
            A=[s.at(*(a-m),d+.05),s.at(*(b-m),d+.05),s.at(*(b+m),d+.05),s.at(*(a+m),d+.05)];B=[s.at(*(a-m),d),s.at(*(b-m),d),s.at(*(b+m),d),s.at(*(a+m),d)]
            add(A,'paint',tint(pal,.44),reg='wood',along=A[1]-A[0]);add([B[0],B[1],A[1],A[0]],'paint',tint(pal,.25),reg='wood');add([A[3],A[2],B[2],B[3]],'paint',tint(pal,.62),reg='wood')
        for i in range(1,lead[0]+1):
            x=uc-q+w*i/(lead[0]+1);stick((x,v0),(x,v0+(h if flat else sp+sqrt(max(0,q*q-(x-uc)**2)))))
        for i in range(1,lead[1]+1):
            y=v0+(h if flat else sp+q*.05)*i/(lead[1]+(1 if flat else 0));stick((uc-q,y),(uc+q,y))
        for sd in(-1,1):stick((uc+sd*(q-.02),v0),(uc+sd*(q-.02),v0+sp),.06)
        if lamp:lamps(s.at(uc,v0+h*.45,.45),r,lamp)
    def shutters(s,uc,v0,w,h,ring=.26,open_=(1.0,1.0),wide=None,d=.17,slats=5,round_=False):
        ww=wide or w*.56
        for sd,o in((-1,open_[0]),(1,open_[1])):
            if o is None:continue
            a=(1-o)*1.4+.12;hx=uc+sd*(w/2+ring*.72);e=Vector(s.ax)*sd*cos(a)+s.n*sin(a);nn=(e.cross(UP) if sd>0 else UP.cross(e)).normalized()
            if nn.dot(s.n)<0:nn=-nn
            O=s.at(hx,v0,d);dv=J(.05);sag=J(.02)
            def P(x,y,q=0):return O+e*x+UP*(y+sag*x)+nn*q
            def F(x0,x1,y0,y1,q0,q1,vv,shade=0):
                A=[P(x0,y0,q0),P(x1,y0,q0),P(x1,y1,q1),P(x0,y1,q1)];A=A if sd>0 else A[::-1]
                c=[tint('shutter',vv+dv-shade)]*2+[tint('shutter',vv+dv+shade)]*2;add(A,'shutter',c if sd>0 else c[::-1],reg='slat',along=e)
            f=.075
            F(0,ww,0,h,-.02,-.02,.2)
            for x0,x1 in((0,f),(ww-f,ww)):
                F(x0,x1,0,h,.035,.035,.82,.08)
            for y0,y1 in((0,f*1.2),(h-f*1.2,h)):F(f,ww-f,y0,y1,.03,.03,.84,.03)
            for k in range(slats):
                y0=f*1.2+(h-f*2.4)*k/slats;y1=f*1.2+(h-f*2.4)*(k+.9)/slats;F(f,ww-f,y0,y1,.035,-.012,.76,.2)
            # rims
            A=[P(0,h,.035),P(ww,h,.035),P(ww,h,-.03),P(0,h,-.03)];add(A if sd>0 else A[::-1],'shutter',tint('shutter',.86),reg='slat')
            A=[P(ww,0,.035),P(ww,0,-.03),P(ww,h,-.03),P(ww,h,.035)];add(A if sd>0 else A[::-1],'shutter',tint('shutter',.42),reg='slat')
    def door(s,uc,v0,w,h,d=.04,pal='wood',mat='paint',v=.5,planks=5,flat=False,porthole=True,reg='slat'):
        q=w/2;sp=h-(0 if flat else q);top=lambda x:v0+(h if flat else sp+sqrt(max(0,q*q-(x-uc)**2)))
        for i in range(planks):
            x0,x1=uc-q+w*i/planks+.008,uc-q+w*(i+1)/planks-.008;m=(x0+x1)/2;vv=v+rng.choice([-.08,-.03,.02,.08]);dd=d+J(.008)
            add([s.at(x0,v0,dd),s.at(x1,v0,dd),s.at(x1,top(x1),dd),s.at(m,top(m),dd),s.at(x0,top(x0),dd)],mat,[tint(pal,vv-.2)]*2+[tint(pal,vv+.1)]*3,reg=reg,along=s.ax)
        add([s.at(uc-q,v0,d-.03),s.at(uc+q,v0,d-.03),s.at(uc+q,v0+sp,d-.03),s.at(uc-q,v0+sp,d-.03)],mat,tint(pal,.05),reg=reg)
        for y in(.22,.66):   # iron straps with a curl
            yy=v0+sp*y;A=[(uc-q,yy-.05),(uc+q*.55,yy-.035),(uc+q*.72,yy),(uc+q*.55,yy+.035),(uc-q,yy+.05)]
            add([s.at(*p,d+.03) for p in A],'paint',[tint('iron',.42)]*2+[tint('iron',.66)]*3,reg='plain')
        c=s.at(uc+q*.62,v0+sp*.52,d+.06);ball(c,.05,v=.72,n=7,m=4)
        if porthole:
            y=v0+sp*.98;R=min(.17,q*.4)
            add([s.at(uc+cos(a)*R,y+sin(a)*R,d+.035) for a in(tau*i/10 for i in range(10))],'glow',(1,1,1),uv=[px('round',.5+.48*cos(tau*i/10),.5-.48*sin(tau*i/10),GLOW) for i in range(10)],ao=0)
            tube([s.at(uc+cos(tau*i/10)*(R+.02),y+sin(tau*i/10)*(R+.02),d+.05) for i in range(11)],.035,pal='brass',v=.62,n=4,caps=False)
    def tiles(s,u0,u1,v0,size=.26,d=.1,rows=1,order=(0,1,2,3,4,5,6,7)):
        """A band of painted tiles."""
        n=max(1,round((u1-u0)/size));k=(u1-u0)/n
        for j in range(rows):
            for i in range(n):
                t=order[(i+j*3)%len(order)];x,y,w,h=REG['glaze'];cx,cy=x+(t%4)*w/4,y+(t//4)*h/2;a,b=u0+i*k+.006,u0+(i+1)*k-.006;c0,c1=v0+j*k+.006,v0+(j+1)*k-.006;vv=.8+J(.1)
                add([s.at(a,c0,d),s.at(b,c0,d),s.at(b,c1,d),s.at(a,c1,d)],'paint',[tint('glaze',vv-.14)]*2+[tint('glaze',vv+.1)]*2,uv=[(cx+3,cy+h/2-3),(cx+w/4-3,cy+h/2-3),(cx+w/4-3,cy+3),(cx+3,cy+3)])
        A=[s.at(u0,v0+rows*k,d),s.at(u1,v0+rows*k,d),s.at(u1,v0+rows*k,0),s.at(u0,v0+rows*k,0)];add(A,'paint',tint('cream',.8),reg='plain');s.hole(u0,u1,v0,v0+rows*k)

# ---------- roofs ----------
def tile(o,ax,up,n,w,l,v,seg=4,lip=True,lift=.07,mat='roof',half=False):
    """One curved clay tile: wide mouth at the low end, tucked under the next one at the high end."""
    r=w*.54;L0=[];L1=[];I=[];hue=rng.choice([(1,1,1),(1,1.04,1),(1,.82,.84),(1,1.2,.95),(.86,.76,1),(1,.93,.86),(1,1.1,1.1)])
    for i in range(seg+1):
        a=pi*(i/seg)-pi/2;x,y=sin(a),cos(a)
        L0.append(o+ax*x*r+n*(y*r*.74+lift));L1.append(o+up*l+ax*x*r*.84+n*(y*r*.66));I.append(o+ax*x*r*.78+n*(y*r*.5+lift))
    c0=[];c1=[]
    for i in range(seg+1):
        a=pi*(i/seg)-pi/2;k=.2*cos(a)-.1*sin(a);c0.append(tint('roof',v+k+.06)*np.array(hue));c1.append(tint('roof',v+k-.24)*np.array(hue))
    ox,oy=rng.random()*.5,rng.random()*.3
    q=lambda i,t:px('roof',ox+.5*i/seg,oy+.68*(1-t))
    for i in range(seg):
        add([L0[i],L0[i+1],L1[i+1],L1[i]],mat,[c0[i],c0[i+1],c1[i+1],c1[i]],uv=[q(i,0),q(i+1,0),q(i+1,1),q(i,1)],sm=True)
    if lip:
        e=tint('roof',v+.26)*np.array(hue);dk=tint('roof',.04)
        for i in range(seg):add([I[i],I[i+1],L0[i+1],L0[i]],mat,[blend(e,dk,.35)]*2+[e]*2,uv=[q(i,0),q(i+1,0),q(i+1,.08),q(i,.08)])
def roof(o,ax,up,w,l,tw=.46,tl=.52,v=.56,lip=True,skip=None,broken=.05,loose=.05,seg=4,under=True,grade=.16,wild=1):
    """Rows of curved tiles. o = the low left corner of the slope, ax = along the eave (left to right seen from outside), up = up the slope.
    skip(point) = leave this tile out (where another roof covers it). broken / loose = share of tiles that are short, slid or gone."""
    o,ax,up=Vector(o),Vector(ax).normalized(),Vector(up).normalized();n=ax.cross(up).normalized()
    nx=max(1,round(w/tw));ny=max(1,round(l/tl));tw,tl=w/nx,l/ny
    if under:
        gx,gy=max(1,round(w/(.5 if skip else 1.2))),max(1,round(l/(.5 if skip else 1.2)))
        for i in range(gx):
            for j in range(gy):
                P=[o+ax*(w*(i+a)/gx)+up*(l*(j+b)/gy)-n*.01 for a,b in((0,0),(1,0),(1,1),(0,1))]
                if skip and skip(sum(P,Vector((0,0,0)))/4-n*.12):continue
                add(P,'roof',tint('roof',.2),reg='plain')
    for j in range(ny):
        shift=J(.03)
        for i in range(nx):
            p=o+ax*(tw*(i+.5)+shift*wild)+up*(tl*j-.04)
            if skip and skip(p+up*tl*.5):continue
            q=rng.random();L=tl*1.22;a2,u2=ax,up;lf=.06+J(.014)
            vv=v+rng.choice([-.24,-.13,-.06,0,.05,.12,.2])*wild+grade*(j/max(1,ny-1)-.5)
            if j==0:p=p-up*(.03+rng.random()*.09*wild)
            if q<broken and j:
                p=p+up*tl*.34;L*=.74                                   # snapped short, the dark shows under it
            elif q<broken+loose:
                t=J(.2);u2=(up+ax*t).normalized();a2=(ax-up*t).normalized();p=p-up*rng.uniform(.03,.14);lf+=.035
            tile(p+n*.0,a2,u2,n,tw*1.02,L,vv,seg,lip,lf)
def cone(c,r,h,rings=5,n=12,v=.58,flare=.12):
    """A round pointed tile roof. c = middle of its eave."""
    c=Vector(c);sl=sqrt(r*r+h*h)
    for i in range(12):a,b=tau*i/12,tau*(i+1)/12;add([c+Vector((sin(a)*r*.96,-.03,cos(a)*r*.96)),c+Vector((sin(b)*r*.96,-.03,cos(b)*r*.96)),c+Vector((0,h*.97,0))],'roof',tint('roof',.2),reg='plain')
    for j in range(rings):
        t=j/rings;k=max(5,round(n*(1-t*.82)));R=r*(1-t);y=h*(t-flare*sin(pi*t)*.5)
        for i in range(k):
            a=tau*(i+.5*(j%2))/k+J(.03);o=Vector((sin(a),0,cos(a)));q=Vector((sin(a),0,cos(a)))*-r+UP*h*(1+flare*(t-.5)*1.6);up=q.normalized();ax=Vector((cos(a),0,-sin(a)));nn=ax.cross(up).normalized()
            p=c+o*R+UP*y-up*(.05+rng.random()*.05*(j==0))
            tile(p,ax,up,nn,tau*R/k*1.06+.02,sl/rings*1.2,v+rng.choice([-.2,-.1,0,.05,.14])+.12*t,4,True,.05)
def ridge(a,b,r=.2,step=.5,v=.66,sag=0,ends=True):
    """Round cap tiles along a ridge from a to b."""
    a,b=Vector(a),Vector(b);k=max(1,round((b-a).length/step));d=(b-a).normalized();s=d.cross(UP).normalized();n=s.cross(d)
    for i in range(k):
        p=a.lerp(b,i/k);tile(p+n*.02,n.cross(d)*-1,d,n,r*2.1,(b-a).length/k*1.2,v+J(.13),5,True,.05)
def flatdeck(pts,mat,pal,v,reg='plain',edge=.1,side=None):
    """A slab from an outline seen from above, counter-clockwise, points (x,y,z) on its top."""
    P=[Vector(p) for p in pts];add(P,mat,[tint(pal,v+J(.05)) for _ in P],reg=reg)
    for a,b in zip(P,P[1:]+P[:1]):add([a-UP*edge,b-UP*edge,b,a],mat,[tint(pal,v-.25)]*2+[tint(pal,v+.05)]*2,reg=reg)
    add([p-UP*edge for p in P[::-1]],mat,tint(pal,.1),reg=reg)

# ---------- things that glow ----------
def lamps(p,r=2.6,k=1.0):LAMPS.append((world(p),r,k))
def light(p,col='#ffb45a',r=5):LIGHTS.append([*(round(float(c),2) for c in world(p)),col,r])
def lantern(at,s=1,hang=True,n=6,lamp=1.5,r=4.2,real=False):
    """The family lantern: six panes of hot glass, an iron cage, a brass brim, a pointed cap and a drop. at = middle of the glass."""
    x,y,z=at
    ring=lambda R,h:[(x+cos(tau*i/n+.26)*R*s,y+h*s,z-sin(tau*i/n+.26)*R*s) for i in range(n)]
    lo,hi=ring(.125,-.19),ring(.185,.15)
    for i in range(n):
        j=(i+1)%n;add([lo[i],lo[j],hi[j],hi[i]],'glow',(1,1,1),uv=[px('lamp',.04,.97,GLOW),px('lamp',.96,.97,GLOW),px('lamp',.96,.03,GLOW),px('lamp',.04,.03,GLOW)],ao=0)
        tube([lo[i],hi[i]],.017*s,pal='iron',v=.45,n=3,caps=False)
    turn([(-.33*s,.012*s,.5),(-.27*s,.05*s,.7),(-.23*s,.13*s,.42),(-.19*s,.15*s,.74)],pal='brass',n=n,at=at,phase=.26,sm=False,caps=(False,True))
    turn([(.14*s,.21*s,.5),(.18*s,.255*s,.75),(.21*s,.2*s,.62)],pal='brass',n=n,at=at,phase=.26,sm=False,caps=(True,False))
    turn([(.2*s,.2*s,.35),(.31*s,.105*s,.55),(.36*s,.1*s,.3),(.45*s,.03*s,.62)],pal='iron',n=n,at=at,phase=.26,sm=False)
    ball((x,y+.48*s,z),.035*s,n=6,m=3)
    if hang:tube([(x+cos(a)*.05*s,y+(.55+.05*sin(a))*s,z) for a in(tau*i/6 for i in range(7))],.013*s,pal='iron',v=.5,n=3,caps=False)
    lamps(at,r,lamp)
    if real:light(at)
def bracket(w,u,v,out=.55,s=1,**k):
    """A curled iron arm on Wall w with the lantern hanging from it."""
    A=[w.at(u,v-.34,.06),w.at(u,v-.1,.2),w.at(u,v+.08,out*.55),w.at(u,v+.1,out*.9),w.at(u,v+.02,out)];tube(A,.024*s,pal='iron',v=.5,n=4)
    tube([w.at(u,v-.42,.05),w.at(u,v+.2,.05)],.035*s,pal='iron',v=.45,n=4);ball(w.at(u,v+.2,.06),.045*s,n=6,m=3)
    c=w.at(u,v-.62*s,out);lantern(tuple(c),s,**k)

# ---------- flowers and leaves ----------
FACE=Vector((0,.8,.6)).normalized()   # where the game camera is
def card(p,s,kind,v,roll=None,face=None,spread=.5,aspect=1,hang=False,bend=.16):
    p=world(p);n=(Vector(face) if face is not None else FACE)
    n=(n+Vector((J(spread),J(spread),J(spread)))).normalized()
    g=UP if abs(n.y)<.95 else Vector((0,0,-1));a=g.cross(n).normalized();b=n.cross(a)
    if not hang:
        t=roll if roll is not None else rng.random()*tau;a,b=a*cos(t)+b*sin(t),b*cos(t)-a*sin(t)
    h=s*aspect/2;w=s/2;P=[p-a*w-b*h,p+a*w-b*h,p+a*w+b*h,p-a*w+b*h];x,y,W,H=LEAF[kind]
    if hang:P=[q-b*h for q in P]
    c=tint('bloom' if kind in('flower','petal') else 'tint',v)
    keep=XF[0];XF[0]=None
    add(P,'leaf' if kind=='leaf' else 'flower',[c*.72]*2+[c]*2,uv=[(x+2,y+H-2),(x+W-2,y+H-2),(x+W-2,y+2),(x+2,y+2)],n=(n+FACE*1.4),ao=.45)
    XF[0]=keep
def clump(c,r,n=26,size=.7,leaf=.5,trail=0,v=0,ground=None):
    """A soft cushion of flowers: dark wine belly, pale top. c = middle, r = (x,y,z) radii."""
    rx,ry,rz=(r,r,r) if isinstance(r,(int,float)) else r;c=Vector(c)
    for i in range(int(n*leaf)):
        a=tau*rng.random();h=rng.uniform(-.9,.55);q=sqrt(max(0,1-h*h))*rng.uniform(.75,1.12);card(c+Vector((cos(a)*q*rx,h*ry,sin(a)*q*rz)),size*rng.uniform(.8,1.2),'leaf',.5+.35*h+v+J(.08),face=Vector((cos(a)*.5,.7+h*.3,sin(a)*.5+.4)))
    for i in range(n):
        a=i*2.4+J(.5);h=1-1.7*(i+.5)/n;q=sqrt(max(0,1-h*h))*rng.uniform(.8,1.02)
        card(c+Vector((cos(a)*q*rx,h*ry,sin(a)*q*rz)),size*rng.uniform(.75,1.15),'flower',.62+.46*h+v+J(.09)+.06*sin(a),face=Vector((cos(a)*.45,.75+h*.3,sin(a)*.45+.45)))
    for i in range(trail):
        a=pi*rng.random();card(c+Vector((cos(a)*rx*.9,-ry*.2,sin(a)*rz)),size*1.1,'sprig',.62+v+J(.1),face=(cos(a)*.4,.25,1),hang=True,aspect=1.25,spread=.2)
def vine(path,n=60,size=.74,wide=.34,leaf=.55,stem=True,v=0,out=(0,.1,1),trail=.12):
    """Climbing flowers along a path of (x,y,z[,width]); shade follows height inside each clump so it reads as cushions."""
    P=[Vector(p[:3]) for p in path];W=[p[3] if len(p)>3 else wide for p in path];o=Vector(out).normalized();N=len(P)-1
    if stem:tube([p+o*.03 for p in P],.05,pal='wood',v=.3,n=4,reg='wood')
    pin=[(_+rng.random())/max(4,n//8) for _ in range(max(4,n//8))]
    for i in range(n):
        base=pin[i%len(pin)];t=min(.999,max(0,base+rng.gauss(0,.055)));k=int(t*N);f=t*N-k;c=P[k].lerp(P[k+1],f);w=W[k]*(1-f)+W[k+1]*f
        a=tau*rng.random();q=sqrt(rng.random());side=o.cross(UP);side=side.normalized() if side.length>.1 else Vector((1,0,0));vv=UP if abs(o.y)<.7 else Vector((0,0,-1))
        dx,dy=cos(a)*q*w,sin(a)*q*w;bulge=sqrt(max(0,1-q*q));p=c+side*dx+vv*dy+o*(.08+w*.55*bulge*rng.uniform(.5,1))
        s=size*rng.uniform(.7,1.15);h=dy/max(w,.05);kind='leaf' if rng.random()<leaf*(.5+.5*q) else 'flower'
        card(p,s,kind,.5+.4*h+.2*bulge-.06*dx/w+v+J(.08),face=o*.8+UP*(.55+.3*h)+side*dx/w*.5)
        if rng.random()<trail:card(p-UP*.05,s*1.05,'sprig',.55+v+J(.1),face=o+UP*.2,hang=True,aspect=1.3,spread=.2)
def petals(c,r,n=10,y=.02,size=.5,v=.7):
    for i in range(n):
        a=tau*rng.random();q=sqrt(rng.random());card((c[0]+cos(a)*q*(r if isinstance(r,(int,float)) else r[0]),y+.004*i,c[1]+sin(a)*q*(r if isinstance(r,(int,float)) else r[1])),size*rng.uniform(.7,1.2),'petal',v+J(.12),face=(0,1,0),spread=.03)
def grass(c,s=.4,n=4):
    for i in range(n):card(Vector(c)+Vector((J(s*.6),s*.18,J(s*.3))),s*rng.uniform(.8,1.2),'leaf',.5+J(.15),spread=.5)
def pot(at,s=1,kind='flower',pal='clay',v=.52,n=16,trail=1):
    x,y,z=at;turn([(0,.17*s,v-.22),(.05*s,.2*s,v),(.27*s,.28*s,v+.06),(.29*s,.33*s,v+.2),(.38*s,.33*s,v+.14),(.4*s,.29*s,v+.22),(.35*s,.26*s,.1)],pal=pal,n=8,at=at,reg='roof',caps=(False,True),wob=.03)
    if kind=='flower':clump((x,y+.58*s,z),(.33*s,.26*s,.33*s),n,.56*s,trail=trail)
    else:
        for i in range(n):a=i*2.4;card((x+cos(a)*.14*s,y+(.5+.24*rng.random())*s,z+sin(a)*.14*s),.52*s,'leaf',.5+.3*(i/n)+J(.08),spread=.8)
def flowerbox(w,uc,v0,wide=.9,d=.36,s=1,n=14):
    """A wooden box under a window on Wall w, brimming over."""
    bar(w.at(uc-wide/2,v0,d),w.at(uc+wide/2,v0,d),.26*s,.22*s,v=.5)
    for i in range(3):clump(tuple(w.at(uc-wide*.33+wide*.33*i,v0+.2*s,d+.04)),(.24*s,.17*s,.2*s),n//3+1,.52*s,leaf=.7,trail=1)

# ---------- little creatures ----------
def fish(at,t,pal='sea',v=.62,L=.42,tip=0):
    with place(at,turn=t,tilt=(0,tip)):
        rows=[(-.5,.005,.01),(-.42,.12,.05),(-.2,.2,.085),(.1,.17,.075),(.32,.06,.03),(.38,.045,.02)]
        loft([[((x*L,.04+sin(tau*k/8)*h*L*.42,cos(tau*k/8)*h*L*.95),tint(pal,v+.26*sin(tau*k/8)-(.15 if abs(cos(tau*k/8))<.3 and k>4 else 0))) for k in range(8)] for x,h,_ in rows],'paint','plain')
        add([(.36*L,.05,0),(.56*L,.05,-.15*L),(.5*L,.05,0),(.56*L,.05,.15*L)],'paint',tint(pal,v+.15),reg='plain')
        ball((-.38*L,.075,.045),.014,pal='iron',v=.1,n=5,m=3)

# ---------- streets ----------
def slab(P,v,mat='wet',th=.09,edge=.035,reg='pave',pal='pave',warm=None,skirt=True):
    """A worn paving stone from its outline (counter-clockwise from above, points on its top)."""
    P=[Vector(p) for p in P];k=len(P);c=sum(P,Vector((0,0,0)))/k;w=np.array(warm if warm is not None else rng.choice([(1,1,1),(1,.92,.88),(.93,.92,1),(1,.97,.88),(1,.86,.84),(.9,.86,.96)]))
    I=[]
    for p in P:
        d=c-p;I.append(p+d*min(.3,edge*1.3/max(d.length,.05))+UP*(edge*.5+J(.006)))
    t=lambda q:tint(pal,q)*w
    for a in range(k):
        b=(a+1)%k;e=P[b]-P[a];south=e.x/max(1e-6,e.length)    # +1 = this side faces the viewer
        if skirt or south>.7:add([P[a]-UP*th,P[b]-UP*th,P[b],P[a]],mat,[t(v-.42)]*2+[t(v-.12)]*2,reg=reg)
        add([P[a],P[b],I[b],I[a]],mat,[t(v+.02+.16*south)]*2+[t(v+.2)]*2,reg=reg)
    add(I,mat,[t(v+J(.05)) for _ in I],reg=reg,along=(1,0,0))
def paving(x0,x1,z0,z1,height,w=(.5,1.1),d=.5,v=.55,gap=.02,mat='wet',shade=None,skirt=False):
    """Rows of uneven flagstones between z0 (far) and z1 (near) on the surface height(x,z). Rows and ends fit neighbours exactly."""
    n=max(1,round((z1-z0)/d));zz=[z0+(z1-z0)*i/n for i in range(n+1)];wob={}
    for r in range(n):
        x=x0
        while x<x1-1e-4:
            q=x+rng.uniform(*w);q=x1 if x1-q<w[0]*.7 else q
            f=lambda a,b,g,h:(a+g,height(a+g,b+h),b+h);j1=0 if x==x0 else J(.03);j2=0 if q==x1 else J(.03)
            a,b=zz[r],zz[r+1];slab([f(x,b,gap+j1,-gap),f(q,b,-gap+j2,-gap),f(q,a,-gap-j2,gap),f(x,a,gap-j1,gap)],v+rng.choice([-.15,-.08,0,0,.07,.13])+(shade((x+q)/2,(a+b)/2) if shade else 0),mat,skirt=skirt);x=q

def flags(x0,x1,z0,z1,height,w=(.8,1.5),v=.55,gap=.018,mat='wet',shade=None):
    """One strip of big irregular flagstones: some whole, some split in two, no brick rows."""
    x=x0
    def put(a,b,c,d,sk=0):
        k=rng.uniform(.03,.07);P=[(a+gap+k,d-gap),(b-gap-k*.6,d-gap),(b-gap,d-gap-k),(b-gap,c+gap+k*.7),(b-gap-k,c+gap),(a+gap+k*.8,c+gap),(a+gap,c+gap+k),(a+gap,d-gap-k*.7)]
        slab([(u,height(u,t),t) for u,t in P],v+rng.choice([-.17,-.09,0,0,.07,.15])+(shade((a+b)/2,(c+d)/2) if shade else 0),mat,skirt=False)
    while x<x1-1e-4:
        q=x+rng.uniform(*w);q=x1 if x1-q<w[0]*.8 else q;r=rng.random();m=z0+(z1-z0)*rng.uniform(.38,.62);h=x+(q-x)*rng.uniform(.35,.65)
        if r<.42:put(x,q,z0,z1)
        elif r<.72:put(x,q,z0,m);put(x,q,m,z1)
        else:put(x,h,z0,z1);put(h,q,z0,m);put(h,q,m,z1)
        x=q

def stairway(a,b,width,n,v=.66,side=None,lamp=False):
    """Solid outside steps from point a (foot, middle of the front edge) up to b. width across. side = +1/-1 adds a low wall on that side."""
    a,b=Vector(a),Vector(b);d=Vector((b.x-a.x,0,b.z-a.z));L=d.length;d/=L;s=d.cross(UP).normalized();t=math.atan2(d.x,d.z)+pi;h=(b.y-a.y)/n
    for i in range(n):
        c=a+d*(L*(i+.5)/n);y=a.y+h*(i+1);dep=L/n+.05
        lo=max(a.y,y-.5) if i>2 else a.y
        rock((c.x,lo,c.z),(width,y-lo,dep),v=v+J(.08),bevel=.04,rot=(0,t,0),jit=.012,ramp=.12)

def nameuv(k,flip=False):
    """Pixel corners of one of the 32 stones with a name on it: lower left, lower right, upper right, upper left."""
    k=k%32;x,y=(k%4)*256,(k//4)*128;return [(x+2,y+126),(x+254,y+126),(x+254,y+2),(x+2,y+2)]

# ---------- cloth ----------
def awning(a,b,out,drop,cols=8,cloth2='cream',scallop=.26,sag=.1,v=.62,rows=3):
    """Striped cloth from the wall edge a-b, reaching out and down. Scalloped front edge. a = left end seen from the front."""
    a,b,out=Vector(a),Vector(b),Vector(out);ax=(b-a)/cols
    def P(i,t,x=0):
        belly=sin(pi*t)*sag+.035*sin(pi*2*(i%1 if i%1 else 0));return a+ax*i+out*t-UP*(drop*t+belly)+UP*.03*sin(i*2.1+t*2)
    for i in range(cols):
        alt=i%2;mat='paint' if alt and cloth2 else 'cloth';pal=cloth2 if alt and cloth2 else 'cloth'
        sub=[0,.5,1]
        for k in range(rows):
            t0,t1=k/rows,(k+1)/rows
            for s0,s1 in zip(sub,sub[1:]):
                up=lambda s:UP*(-.045*sin(pi*s))   # each panel hangs between its seams
                q=[P(i+s0,t1)+up(s0),P(i+s1,t1)+up(s1),P(i+s1,t0)+up(s1),P(i+s0,t0)+up(s0)];vv=lambda s,t:tint(pal,v+(.08 if not alt else .26)+.16*(1-abs(2*s-1))*-.6+.12*(1-t)+(-.06 if t>.8 else 0))
                add(q,mat,[vv(s0,t1),vv(s1,t1),vv(s1,t0),vv(s0,t0)],reg='cloth',sm=True)
        # the hanging scallop
        L=P(i,1);R=P(i+1,1);o=out.normalized()*.02;pts=[L+o,L-UP*scallop*.45+o]+[L.lerp(R,(1-cos(pi*q/4))/2)-UP*scallop*(.45+.55*sin(pi*q/4))+o*(1+1.5*sin(pi*q/4)) for q in(1,2,3)]+[R-UP*scallop*.45+o,R+o]
        cc=[tint(pal,v+.1)]+[tint(pal,v-.16)]*5+[tint(pal,v+.1)];add(pts,mat,cc,reg='cloth');add(pts[::-1],mat,[tint(pal,.18)]*7,reg='cloth')
    for i in range(cols+1):
        if i%2==0:ball(P(i,1)+out.normalized()*.03-UP*(scallop*.45),.028,n=5,m=3)

# ---------- finish ----------
_mk=[0]
def mark(name):
    """Print how many triangles were added since the last mark (to find what is expensive)."""
    t=sum(len(f['P'])-2 for f in faces[_mk[0]:]);_mk[0]=len(faces);print('  ',name,t)
def dirs(n=22):
    g=pi*(3-sqrt(5));o=[]
    for i in range(n):
        u=(i+.5)/n;r=sqrt(u);o.append((r*cos(i*g),r*sin(i*g),sqrt(1-u)))
    return o
def bake(reach=1.0,power=1.0,ground=True):
    D=dirs();V=[];F=[]
    for f in faces:
        k=len(V);V+=f['P'];F.append(tuple(range(k,k+len(f['P']))))
    tree=BVHTree.FromPolygons(V,F);memo={};wine=np.array([.40,.22,.42])
    for f in faces:
        P=f['P'];N=Vector((0,0,0))
        for a,b in zip(P,P[1:]+P[:1]):N+=a.cross(b)
        N.normalize();f['N']=N;n=f['n'] or N;mid=sum(P,Vector((0,0,0)))/len(P);f['a']=[]
        t=n.orthogonal().normalized();s=n.cross(t);foliage=f['m'] in('flower','leaf')
        for i,p in enumerate(P):
            key=(round(p.x,2),round(p.y,2),round(p.z,2),round(n.x,1),round(n.y,1),round(n.z,1),foliage)
            if key not in memo:
                q=p.lerp(mid,.12)+n*.03;occ=0
                if f['ao'] and f['m'] not in('glow','ray'):
                    for x,y,z in D:
                        d=t*x+s*y+n*z;h=tree.ray_cast(q,d,reach)
                        if h[0] is not None:occ+=(1-h[3]/reach)**.8
                        elif ground and d.y<-.05 and -q.y/d.y<reach:occ+=.55*(1-(-q.y/d.y)/reach)
                    occ/=len(D)
                lit=0
                for L,r,k in LAMPS:
                    e=L-q;dist=e.length
                    if dist>r or dist<1e-4:continue
                    e/=dist;g=n.dot(e);g=max(0,.25+.75*g) if not foliage else .35+.5*max(0,g)
                    if g<=0:continue
                    h=tree.ray_cast(q,e,max(0,dist-.4))
                    lit+=k*g*(1-dist/r)**1.6*(1 if h[0] is None else .12)
                memo[key]=(occ,min(1,lit))
            occ,lit=memo[key];o=min(1,occ*.98*f['ao'])**power;c=f['c'][i]
            f['c'][i]=c*(1-o)+c*wine*o;f['a'].append(lit)
            if f.get('w'):f['a'][-1]=f['w'][i]
            if foliage or f['m']=='sway':f['c'][i]=np.clip(f['c'][i]*(1+lit*np.array([.5,.3,.05])),0,1)
def lin(c):c=np.clip(c,0,1);return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
def finish(name,blocks=(),stand=None,clips=None,anim=None,power=1.0,center=True,extra=None,reach=1.0,ground=True,floor=True,rig=False):
    """rig = one skinned mesh: every node is a bone (node(name, pivot, parent)), every face moves with its bone, nothing bends. Light it, warp it, write <name>.glb and <name>.json. anim = {clip:(seconds, {node:[(t, scale xyz or None, turn quaternion or None, move or None)...]})}"""
    bake(reach,power,ground)
    allp=[p for f in faces for p in f['P']]
    if WARP[0]:
        for f in faces:
            f['P']=[Vector(WARP[0](*p)) for p in f['P']];N=Vector((0,0,0))
            for a,b in zip(f['P'],f['P'][1:]+f['P'][:1]):N+=a.cross(b)
            if N.length>1e-12:f['N']=N.normalized()
        for L in LIGHTS:L[:3]=[round(float(c),2) for c in WARP[0](*L[:3])]
    low=min(p.y for f in faces if f['m'] not in('flower','leaf') for p in f['P']) if floor else 0
    # smooth normals where asked
    acc={}
    for f in faces:
        if f['s']:
            for p in f['P']:acc.setdefault((f['node'],round(p.x,3),round(p.y,3),round(p.z,3)),[]).append(f['N'])
    order=[];prims={};BONES=list(NODES)
    if rig and 'body' not in BONES and any(f['node']=='body' for f in faces):BONES.insert(0,'body');NODES['body']=(0,0,0)
    for f in faces:
        key=('body' if rig else f['node'],f['m']);jn=BONES.index(f['node']) if rig else 0
        if key not in prims:prims[key]=dict(ix={},pos=[],nor=[],uv=[],col=[],idx=[],jnt=[])
        g=prims[key];W=1024 if f['m'] not in('flower','leaf','glow') else 512;H=1024 if W==1024 else (256 if f['m']=='glow' else 512);ids=[];piv=(0,0,0) if rig else NODES.get(f['node'],(0,0,0))
        for vi,(p,u,c,a) in enumerate(zip(f['P'],f['uv'],f['c'],f['a'])):
            if rig and f.get('bn'):jn=BONES.index(f['bn'][vi])
            n=f['n'] or f['N']
            if f['s']:
                n=Vector((0,0,0))
                for q in acc[f['node'],round(p.x,3),round(p.y,3),round(p.z,3)]:
                    if q.dot(f['N'])>.35:n+=q
                n.normalize()
            cc=lin(c) if f['m']!='glow' else np.ones(3);foliage=f['m'] in('flower','leaf','ray','lit')
            d=(round(p.x-piv[0],4),round(p.y-low-piv[1],4),round(p.z-piv[2],4),round(n.x*127),round(n.y*127),round(n.z*127),round(u[0]/W*65535),round(u[1]/H*65535),*(int(round(x*255)) for x in cc),255 if foliage else int(round(a*255)))
            d=(*d,jn)
            if d not in g['ix']:g['ix'][d]=len(g['pos']);g['jnt'].append((jn,0,0,0));g['pos'].append(d[:3]);g['nor'].append((*d[3:6],0));g['uv'].append(d[6:8]);g['col'].append(d[8:12])
            ids.append(g['ix'][d])
        for i in range(1,len(ids)-1):
            if len({ids[0],ids[i],ids[i+1]})==3:g['idx']+=[ids[0],ids[i],ids[i+1]]
    buf=bytearray();views=[];accs=[]
    def put(arr,ct,ty,target=None,norm=False,mm=False):
        buf.extend(bytes(-len(buf)%4));views.append(dict(buffer=0,byteOffset=len(buf),byteLength=arr.nbytes,**({'target':target} if target else {})));buf.extend(arr.tobytes())
        a=dict(bufferView=len(views)-1,componentType=ct,count=len(arr),type=ty)
        if norm:a['normalized']=True
        if mm:a.update(min=[float(x) for x in np.atleast_2d(arr.reshape(len(arr),-1)).min(0)],max=[float(x) for x in arr.reshape(len(arr),-1).max(0)])
        accs.append(a);return len(accs)-1
    mats=[];mi={}
    def material(m):
        if m in mi:return mi[m]
        h=FACTOR[m];col=[float(x) for x in lin(np.array([int(h[i:i+2],16)/255 for i in(1,3,5)]))]
        d=dict(name=m,pbrMetallicRoughness=dict(baseColorFactor=[*col,1],metallicFactor=0,roughnessFactor=.35 if m=='wet' else .85,baseColorTexture=dict(index=1 if m in('flower','leaf') else 2 if m=='glow' else 3 if m=='names' else 0)))
        if m in('flower','leaf'):d.update(alphaMode='MASK',alphaCutoff=.42,doubleSided=True)
        if m=='ray':d['alphaMode']='BLEND'
        if m=='glow':d.update(emissiveFactor=[1,1,1],emissiveTexture=dict(index=2))
        mats.append(d);mi[m]=len(mats)-1;return mi[m]
    meshes=[];nodes=[];where={};tris=0
    for nd in dict.fromkeys(k[0] for k in prims):
        ps=[]
        for (a,m),g in sorted(prims.items()):
            if a!=nd or not g['idx']:continue
            big=len(g['pos'])>65535;tris+=len(g['idx'])//3
            ps.append(dict(attributes=dict(POSITION=put(np.array(g['pos'],'<f4'),5126,'VEC3',34962,mm=True),NORMAL=put(np.array(g['nor'],'i1'),5120,'VEC3',34962,True),TEXCOORD_0=put(np.array(g['uv'],'<u2'),5123,'VEC2',34962,True),COLOR_0=put(np.array(g['col'],'u1'),5121,'VEC4',34962,True),**(dict(JOINTS_0=put(np.array(g['jnt'],'u1'),5121,'VEC4',34962),WEIGHTS_0=put(np.tile(np.array([255,0,0,0],'u1'),(len(g['jnt']),1)),5121,'VEC4',34962,True)) if rig else {})),
                indices=put(np.array(g['idx'],'<u4' if big else '<u2'),5125 if big else 5123,'SCALAR',34963),material=material(m)))
            views[accs[ps[-1]['attributes']['NORMAL']]['bufferView']]['byteStride']=4
        meshes.append(dict(name=nd,primitives=ps));where[nd]=len(nodes);nodes.append(dict(name=nd+'_mesh',mesh=len(meshes)-1,skin=0) if rig else dict(name=nd,mesh=len(meshes)-1,translation=[float(x) for x in NODES.get(nd,(0,0,0))]))
    skins=[];top=list(range(len(nodes)))
    if rig:
        base=len(nodes)
        for i,b in enumerate(BONES):
            pp=NODES.get(PARENT.get(b),(0,0,0));where[b]=base+i;kids=[base+j for j,c in enumerate(BONES) if PARENT.get(c)==b];nodes.append(dict(name=b,translation=[float(x-y) for x,y in zip(NODES[b],pp)],**({'children':kids} if kids else {})))
            if b not in PARENT:top.append(base+i)
        M=np.tile(np.eye(4,dtype='<f4'),(len(BONES),1,1))
        for i,b in enumerate(BONES):M[i,3,:3]=[-x for x in NODES[b]]
        skins=[dict(joints=[base+i for i in range(len(BONES))],inverseBindMatrices=put(M.reshape(-1,16),5126,'MAT4'))]
    PICS=['stairwater.webp','stairwater_leaf.webp','stairwater_glow.webp']+(['stairwater_names.webp'] if 'names' in mi else [])
    J_=dict(asset=dict(version='2.0',generator='Tidefall redmoon kit'),extensionsUsed=['KHR_mesh_quantization','EXT_texture_webp'],extensionsRequired=['KHR_mesh_quantization','EXT_texture_webp'],scene=0,scenes=[dict(nodes=top)],**({'skins':skins} if skins else {}),nodes=nodes,meshes=meshes,materials=mats,
        samplers=[dict(magFilter=9729,minFilter=9987,wrapS=33071,wrapT=33071)],images=[dict(uri=u,mimeType='image/webp') for u in PICS],
        textures=[dict(sampler=0,extensions=dict(EXT_texture_webp=dict(source=i))) for i in range(len(PICS))])
    if anim:
        J_['animations']=[]
        for clip,(sec,tracks,*_) in anim.items():
            ch=[];sa=[];times={}
            for nd,keys in tracks.items():
                tk=tuple(k[0] for k in keys)
                if tk not in times:times[tk]=put(np.array([k*sec for k in tk],'<f4').reshape(-1,1),5126,'SCALAR',mm=True)
                t=times[tk]
                for i,path in((1,'scale'),(2,'rotation'),(3,'translation')):
                    if keys[0][i] is None:continue
                    val=np.array([k[i] for k in keys],'<f4')
                    if path=='translation':val=val+np.array(NODES[nd],'<f4')-(np.array(NODES.get(PARENT.get(nd),(0,0,0)),'<f4') if rig else 0)
                    sa.append(dict(input=t,output=put(np.round(np.clip(val,-1,1)*32767).astype('<i2'),5122,'VEC4',norm=True) if i==2 else put(val,5126,'VEC3'),interpolation='LINEAR'));ch.append(dict(sampler=len(sa)-1,target=dict(node=where[nd],path=path)))
            J_['animations'].append(dict(name=clip,channels=ch,samplers=sa))
    buf.extend(bytes(-len(buf)%4));J_.update(bufferViews=views,accessors=accs,buffers=[dict(byteLength=len(buf))])
    head=json.dumps(J_,separators=(',',':')).encode();head+=b' '*(-len(head)%4)
    OUT.mkdir(parents=True,exist_ok=True);(OUT/(name+'.glb')).write_bytes(struct.pack('<4sIII4s',b'glTF',2,28+len(head)+len(buf),len(head),b'JSON')+head+struct.pack('<I4s',len(buf),b'BIN\0')+buf)
    A=np.array([p for f in faces if f['m'] not in('flower','leaf') for p in f['P']]);lo,hi=A.min(0),A.max(0);used={f['m'] for f in faces}
    data=dict(size=[round(float(x),2) for x in hi-lo],blocks=[list(b) for b in blocks],stand=stand,lights=LIGHTS,clips={k:dict(duration=v[0],loop=v[2] if len(v)>2 else True) for k,v in (anim or {}).items()},palettes={k:v for k,v in PALETTES.items() if k in used},triangles=tris)
    data.update(extra or {});(OUT/(name+'.json')).write_text(json.dumps(data,indent=1)+'\n')
    print(name,tris,'triangles',28+len(head)+len(buf),'bytes','size',data['size'],'low',round(low,2),{m:sum(len(g['idx'])//3 for (a,b),g in prims.items() if b==m) for m in used})
def fresh():
    """Start another piece in the same script."""
    faces.clear();LAMPS.clear();LIGHTS.clear();NODES.clear();PARENT.clear();WARP[0]=None
