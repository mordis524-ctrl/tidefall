"""Sculpting kit for Stairwater's landmarks. Runs with plain python3 (bpy 5.3.1).
Game axes everywhere: x right, y up, z toward the camera, meters. A piece script adds shapes, then calls deliver().
  Shapes go through a map M(u,v,w) -> world: flat(o,yaw) for flat walls, round_(radius(y)) for round ones, so one window fits both.
  The bake paints shade (plum, never grey) into vertex colors and amber lantern light into their alpha:
  js/kit/stairwater.js (loadPiece) turns that alpha into light on the walls, the same as for the houses (stone.py).
  Pictures are shared files (tex/grand_*.webp, grand_paint.py), so ten landmarks cost one download.
Materials: stone trim roof wood brass cloth flower glow iron water (the game recolors by name)."""
import bpy,bmesh,json,struct,math,random
import numpy as np
from math import sin,cos,pi,tau,sqrt,atan2,hypot
from pathlib import Path
from mathutils import Vector as V, Matrix, Quaternion
from mathutils.bvhtree import BVHTree
ROOT=Path(__file__).resolve().parents[3];OUT=ROOT/'assets/models/blender/redmoon'
SCALE=dict(stone=5,trim=2.6,roof=2,wood=1.2,brass=1.5,cloth=1,flower=1,glow=1,iron=1.5,water=2,rose=1,rope=1,signs=1,wet=2.6,ray=1,quilt=1,sun=1,odds=1,school=1,parlor=1)   # meters across one picture
PIC=dict(iron='trim',wet='trim');PREFIX='grand_'   # another kit (candlewhile/candle.py) puts in its own folder, pictures and shade
LIT=('glow','rose','signs')                          # both export as material `glow`
FACTOR=dict(iron=(.115,.085,.185))                 # iron = the carved strokes under a dark plum
nodes={'body':dict(faces=[],pivot=(0,0,0),parent=None,morphs=None)};cur='body'
LIGHTS=[];warp=None;rng=random.Random(7)

def node(name='body',pivot=None,parent=None,morphs=None):
    global cur
    if name not in nodes:nodes[name]=dict(faces=[],pivot=pivot or (0,0,0),parent=parent,morphs=morphs)
    cur=name
def add(mat,pts,uv=None,tint=1.,flat=False,shade=True):
    """One face. tint = number or (r,g,b), in LINEAR light (.2 is a middle tone: paint strong colors with small numbers). uv in picture units; None = laid on by the face's own plane."""
    P=[V(p) for p in pts]
    if uv is None:
        n=V((0,0,0))
        for i in range(1,len(P)-1):n+=(P[i]-P[0]).cross(P[i+1]-P[0])
        if n.length<1e-9:return
        n.normalize();t=V((n.z,0,-n.x))
        if t.length<.3:t=V((1,0,0));t-=n*n.dot(t)
        t.normalize();b=n.cross(t);s=SCALE[mat];uv=[(p.dot(t)/s,-p.dot(b)/s) for p in P]
    if isinstance(tint,(int,float)):tint=(tint,)*3
    nodes[cur]['faces'].append((mat,P,uv,tint,flat,shade))
def tone(a=.06):x=1+rng.uniform(-a,a);y=rng.uniform(-a,a)*.5;return (x+y,x,x-y)
def mul(a,b):
    a=a if isinstance(a,tuple) else (a,)*3;b=b if isinstance(b,tuple) else (b,)*3
    return tuple(p*q for p,q in zip(a,b))

# ---- maps
def flat(o=(0,0,0),yaw=0,tip=0):
    """yaw 0 faces +z. u right, v up, w out."""
    o=V(o);c,s=cos(yaw),sin(yaw);r=V((c,0,-s));n=V((s*cos(tip),sin(tip),c*cos(tip)));up=n.cross(r)
    return lambda u,v,w=0:o+r*u+up*v+n*w
def round_(rad,a0=0,cx=0,cz=0,ref=None):
    """u = arc meters from angle a0 (0 = south, the camera), measured at radius ref."""
    f=rad if callable(rad) else (lambda y,a:rad)
    def M(u,v,w=0):
        R=ref or f(v,a0);a=a0+u/R;r=f(v,a)+w;return V((cx+r*sin(a),v,cz+r*cos(a)))
    return M

# ---- shapes
def inset(poly,d):
    out=[];n=len(poly)
    for i in range(n):
        a,b,c=[np.array(poly[j%n],float) for j in (i-1,i,i+1)]
        u=(b-a)/(np.linalg.norm(b-a)+1e-9);v=(c-b)/(np.linalg.norm(c-b)+1e-9)
        m=np.array([-u[1]-v[1],u[0]+v[0]]);q=max(.4,1+u[0]*v[0]+u[1]*v[1]);out.append(tuple(b+m/q*d))
    return out
def area(p):return sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(p,p[1:]+p[:1]))/2
def prism(M,poly,w0,w1,mat='trim',bevel=.05,tint=None,uvoff=None,back=False,capmat=None,captint=None):
    """An outline pushed out from w0 to w1 with a cut edge: quoins, arch stones, sills, steps, shields."""
    if area(poly)<0:poly=poly[::-1]
    tint=tone() if tint is None else tint;s=SCALE[mat];o=uvoff or (rng.random(),rng.random());n=len(poly)
    inn=inset(poly,bevel) if bevel else poly;k=1 if w1>w0 else -1
    def uv(p):return (p[0]/s+o[0],-p[1]/s+o[1])
    A=[M(*p,w0) for p in poly];B=[M(*p,w1-bevel*k) for p in poly];C=[M(*p,w1) for p in inn];L=0
    def f(m,pts,u,t):add(m,pts if k>0 else pts[::-1],u if k>0 else u[::-1],t)
    for i in range(n):
        j=(i+1)%n;l=hypot(poly[j][0]-poly[i][0],poly[j][1]-poly[i][1]);d=abs(w1-w0)
        f(mat,[A[i],A[j],B[j],B[i]],[((L)/s+o[0],o[1]),((L+l)/s+o[0],o[1]),((L+l)/s+o[0],o[1]+d/s),(L/s+o[0],o[1]+d/s)],tint);L+=l
        if bevel:f(mat,[B[i],B[j],C[j],C[i]],[uv(poly[i]),uv(poly[j]),uv(inn[j]),uv(inn[i])],mul(tint,1.1))
    if capmat:
        ct=1. if captint is None else captint;xs=[p[0] for p in inn];ys=[p[1] for p in inn]
        f(capmat[0],C,[capmat[1]((p[0]-min(xs))/(max(xs)-min(xs)),(p[1]-min(ys))/(max(ys)-min(ys))) for p in inn],ct)
    else:f(mat,C,[uv(p) for p in inn],tint)
    if back:f(mat,A[::-1],[uv(p) for p in poly][::-1],tint)
def rect(u0,v0,u1,v1):return [(u0,v0),(u1,v0),(u1,v1),(u0,v1)]
def box(c,d,mat='trim',yaw=0,bevel=.05,tint=None,bottom=False,taper=1,roll=0):
    """A block: base center c, size d (w,h,d)."""
    q=Matrix.Rotation(roll,3,'Z');c=V(c);r=Matrix.Rotation(yaw,3,'Y')
    def M(u,v,w=0):
        k=1+(taper-1)*(w/d[1]);return c+r@(q@V((u*k,w,-v*k)))
    prism(M,rect(-d[0]/2,-d[2]/2,d[0]/2,d[2]/2),0,d[1],mat,min(bevel,min(d)*.4),tint,back=bottom)
def lathe(prof,mat='trim',n=20,at=(0,0,0),a0=0,a1=tau,tint=1.,ref=None,ratio=1,wob=0,flat_=False,sub=0):
    """prof = [(r,y[,tint])]. The picture wraps a whole number of times."""
    x,y0,z=at;s=SCALE[mat];R=ref or max(p[0] for p in prof);k=max(1,round((a1-a0)*R/s*(tau/(a1-a0)))) *(a1-a0)/tau if a1-a0<tau-1e-6 else max(1,round(tau*R/s))
    L=0;rows=[]
    for j,p in enumerate(prof):
        if j:L+=hypot(p[0]-prof[j-1][0],p[1]-prof[j-1][1])
        rows.append([((x+(p[0]*(1+wob*sin(3*(a0+(a1-a0)*i/n)+p[1])))*sin(a0+(a1-a0)*i/n),y0+p[1],z+p[0]*ratio*cos(a0+(a1-a0)*i/n)),((.5+.5*i/n if mat=='cloth' else i/n*k),-L/s),p[2] if len(p)>2 else 1.) for i in range(n+1)])
    for a,b in zip(rows,rows[1:]):
        for i in range(n):
            q=[a[i],a[i+1],b[i+1],b[i]];pts=[t[0] for t in q]
            if (V(pts[0])-V(pts[1])).length<1e-5:q=q[1:]
            elif (V(pts[2])-V(pts[3])).length<1e-5:q=q[:3]
            add(mat,[t[0] for t in q],[t[1] for t in q],mul(tint,sum((t[2] if not isinstance(t[2],tuple) else 1) for t in q)/len(q)),flat_)
def sweep(path,mat='wood',n=6,tint=1.,caps=True,flat_=False):
    """path = [(x,y,z,r)]"""
    P=[V(p[:3]) for p in path];rows=[];last=None;L=0;s=SCALE[mat]
    for j,p in enumerate(P):
        d=(P[min(j+1,len(P)-1)]-P[max(j-1,0)]).normalized()
        g=last or (V((0,0,1)) if abs(d.z)<.9 else V((1,0,0)));u=d.cross(g);u.normalize();v=u.cross(d);last=v
        if j:L+=(p-P[j-1]).length
        r=path[j][3];rows.append([(p+(u*sin(tau*i/n)+v*cos(tau*i/n))*r,(i/n*max(1,round(tau*r/s)),L/s)) for i in range(n+1)])
    if mat=='glow':rows=[[(p,GLASS(.3+.4*abs(2*i/n-1),.35+.3*(j%2))) for i,(p,_) in enumerate(r)] for j,r in enumerate(rows)]   # stay in one cell of the light sheet
    for a,b in zip(rows,rows[1:]):
        for i in range(n):
            q=[a[i],a[i+1],b[i+1],b[i]];add(mat,[t[0] for t in q],[(.52+.09*(k_ in(1,2)),t[1][1]*.3) for k_,t in enumerate(q)] if mat=='cloth' else [t[1] for t in q],tint,flat_)
    if caps:
        for row,k in ((rows[0],-1),(rows[-1],1)):
            if path[0 if k==-1 else -1][3]>.03:add(mat,[t[0] for t in row[:-1]][::k],None,tint)
def rope(pts,r=.38,n=9,steps=4,tint=1.,fray=False,caps=True):
    """The red rope along a smooth path of (x,y,z); the strands wind on whatever the thickness."""
    P=[V(p) for p in (curve(pts,steps) if steps>1 else pts)];rows=[];last=None;L=0
    for j,p in enumerate(P):
        d=(P[min(j+1,len(P)-1)]-P[max(j-1,0)]).normalized();g=last or (V((0,0,1)) if abs(d.z)<.9 else V((1,0,0)))
        u=d.cross(g);u.normalize();v=u.cross(d);last=v
        if j:L+=(p-P[j-1]).length
        rows.append([(p+(u*sin(tau*i/n)+v*cos(tau*i/n))*r*(1+.09*cos(3*tau*i/n+3*L/r)),(i/n,L/(tau*r))) for i in range(n+1)])
    for a,b in zip(rows,rows[1:]):
        for i in range(n):
            q=[a[i],a[i+1],b[i+1],b[i]];add('rope',[t[0] for t in q],[t[1] for t in q],tint)
    if caps:
        for row,k in ((rows[0],-1),(rows[-1],1)):add('rope',[t[0] for t in row[:-1]][::k],None,tint)
    if fray:                                              # a tired, brushed-out end with a whipping of brass wire
        e=P[-1];d=(P[-1]-P[-2]).normalized();a=d.orthogonal().normalized();b=d.cross(a)
        for i in range(9):
            t=tau*i/9;o=a*cos(t)+b*sin(t);sweep([(*(e-d*r*.6+o*r*.6),r*.3),(*(e+d*r*1.3+o*r*1.0),r*.24),(*(e+d*r*(2.4+.7*sin(i*5))+o*r*(1.5+.4*cos(i*3))),.01)],'rope',4,1.05)
    return P[-1]
def curve(pts,steps=4):
    p=[np.array(q,float) for q in pts];o=[]
    for i in range(len(p)-1):
        a,b,c,d=p[max(0,i-1)],p[i],p[i+1],p[min(len(p)-1,i+2)]
        for j in range(steps):
            t=j/steps;o.append(tuple(b+.5*t*((c-a)+t*((2*a-5*b+4*c-d)+t*(-a+3*b-3*c+d)))))
    return o+[tuple(p[-1])]
def ball(c,r,mat='brass',n=8,m=5,tint=1.,sq=(1,1,1)):
    lathe([(r*sin(pi*j/m)*sq[0]+1e-6,-r*cos(pi*j/m)*sq[1]) for j in range(m+1)],mat,n,c,tint=tint,ratio=sq[2]/sq[0])
def surf(f,nu,nv,mat,uv,tint=1.,two=False):
    """f(a,b) over 0..1. tint may be a function."""
    g=[[(V(f(i/nu,j/nv)),uv(i/nu,j/nv)) for i in range(nu+1)] for j in range(nv+1)]
    for j in range(nv):
        for i in range(nu):
            q=[g[j][i],g[j][i+1],g[j+1][i+1],g[j+1][i]];t=tint((i+.5)/nu,(j+.5)/nv) if callable(tint) else tint
            p=[a[0] for a in q];u=[a[1] for a in q]
            k=[x for x in range(4) if (p[x]-p[x-1]).length>1e-5]
            if len(k)<3:continue
            add(mat,[p[x] for x in k],[u[x] for x in k],t)
            if two:add(mat,[p[x] for x in k][::-1],[u[x] for x in k][::-1],mul(t,.8))

# ---- building parts
def cell(k):                                            # cells of the light sheet, (0..1, 0..1 up) -> uv
    x,y=k%2,k//2;return lambda u,v:(.5*x+.02+.46*u,.5*y+.48-.46*v)
HONEY,GLASS,SEA,PLAIN=[cell(k) for k in range(4)]
def archline(w,h,n=8,point=0.):
    """Outline of an arched opening: width w, whole height h, foot at v=0. point>0 = pointed."""
    r=w/2;hs=h-r*(1+point);return [(-r,0),(r,0)]+[(r*cos(pi*i/n),hs+r*(1+point)*sin(pi*i/n)**(1-.25*point)) for i in range(n+1)]
def voussoirs(M,w,h,th=.4,w0=-.05,w1=.3,n=9,point=0.,mat='trim',jambs=True,key=True,legs=3,bevel=.04):
    """Arch stones round an opening, every second one proud, with a keystone."""
    r=w/2;hs=h-r*(1+point);R=r+th
    def P(a,q):return (q*cos(a),hs+(q+r*point)*sin(a)**(1-.25*point) if sin(a)>0 else hs)
    for i in range(n):
        a,b=pi*i/n,pi*(i+1)/n;k=.05*(i%2);mid=key and i==n//2
        t=th*(1.5 if mid else 1+.18*(i%2));g=.012
        poly=[P(a+g,r-.02),P(a+g,r+t),P((a+b)/2,r+t*1.03),P(b-g,r+t),P(b-g,r-.02)]
        prism(M,poly,w0,w1+k+(.1 if mid else 0),mat,bevel)
    if jambs:
        for s in (-1,1):
            for i in range(legs):
                y0,y1=hs*i/legs,hs*(i+1)/legs;t=th*(1.22 if i%2 else .95)
                a,b=s*(r-.02),s*(r+t);prism(M,rect(min(a,b),y0+.012,max(a,b),y1-.012),w0,w1+.05*(i%2),mat,bevel)
def window(M,u,v,w=1.,h=1.9,light=HONEY,sill=True,shutters=False,box_=False,th=.24,n=7,out=.2,bevel=.03,legs=2,pane='glow'):
    L=lambda a,b,c=0:M(u+a,v+b,c)
    p=archline(w,h,6);add(pane,[L(*q,.12) for q in p],[light(q[0]/w+.5,q[1]/h) for q in p],1. if pane=='glow' else (1.5,2.1,3.2))
    if pane!='glow':[sweep([(*L(a,b,.14),.03),(*L(c,d,.14),.03)],'trim',4,.7,False) for a,b,c,d in((0,0,0,h*.96),(-w/2,h*.36,w/2,h*.36),(-w/2,h*.68,w/2,h*.68))]
    voussoirs(L,w,h,th,0,out,n,legs=legs,bevel=bevel)
    if sill:prism(L,rect(-w/2-th*1.4,-.24,w/2+th*1.4,.0),0,out+.22,'trim',.05)
    if shutters:
        for s in (-1,1):
            a=s*(w/2+th*.55);b=s*(w/2+th*.55+w*.52)
            prism(L,rect(min(a,b),.04,max(a,b),h*.8),out,out+.09,'wood',.03,(.55,.9,.95))
            for q in (.2,.55):prism(L,rect(min(a,b)+.04,h*q,max(a,b)-.04,h*q+.09),out+.08,out+.13,'wood',.02,(.75,1.05,1.05))
    if box_:
        prism(L,rect(-w/2-.12,-.02,w/2+.12,.28),out,out+.42,'wood',.04)
        for i in range(max(3,int(w*3.4))):card(L((i+.5)/max(3,int(w*3.4))*w*1.15-w*.58,.36+rng.uniform(-.05,.16),out+.3+rng.uniform(-.1,.12)),M_normal(L)+V((0,.8,0)),.75,rng.choice([0,0,2]),.95)
def M_normal(M,u=0,v=0):return (M(u,v,1)-M(u,v,0)).normalized()
def card(p,nrm,size,kind=0,tint=1.,roll=None,drop=None):
    """One painted cluster. kind: 0 blossom, 1 leaves, 2 both, 3 hanging spray."""
    n=V(nrm);n.normalize();r=V((0,1,0)).cross(n)
    if r.length<.05:r=V((1,0,0))
    r.normalize();up=n.cross(r);a=rng.uniform(-.6,.6) if roll is None else roll
    if kind==3:a*=.35
    r,up=r*cos(a)+up*sin(a),up*cos(a)-r*sin(a);h=size/2;p=V(p);x,y=kind%2*.5,kind//2*.5
    add('flower',[p-r*h-up*h,p+r*h-up*h,p+r*h+up*h,p-r*h+up*h],[(x+.01,y+.49),(x+.49,y+.49),(x+.49,y+.01),(x+.01,y+.01)],tint)
def bush(c,r,count,normal=None,flowers=.5,size=.8,lift=.15,squash=.8,top=1.05,low=.5):
    """A clump of cards: dark wine underneath, light on top and toward the camera."""
    c=V(c);r=V(r if isinstance(r,tuple) else (r,r*squash,r))
    for i in range(count):
        z=1-1.35*(i+.5)/count;a=i*2.39996+rng.uniform(-.2,.2);q=sqrt(max(0,1-z*z));d=V((q*cos(a),z,q*sin(a)))
        if normal is not None and d.dot(normal)<-.25:d-=normal*2*d.dot(normal)
        p=c+V((d.x*r.x,d.y*r.y,d.z*r.z))*rng.uniform(.72,1.02)
        k=low+(top-low)*min(1,max(0,.5+.45*d.y+.18*d.z+rng.uniform(-.12,.12)))
        f=rng.random()<flowers;t=(k,k*(.86 if f and k<.75 else 1),k*1.02)
        card(p,d+V((0,.55,.3)),size*rng.uniform(.85,1.2),(0 if rng.random()<.7 else 2) if f else 1,t)
def vine(M,path,spread=.45,step=.3,size=.8,flowers=.55,out=.12):
    """Climber on a wall. path in wall meters (u,v). Leaves under, blossoms over, brighter toward the top of each clump."""
    P=[np.array(q,float) for q in path];L=[np.linalg.norm(b-a) for a,b in zip(P,P[1:])]
    for a,b,l in zip(P,P[1:],L):
        k=max(1,int(l/step))
        for i in range(k):
            q=a+(b-a)*(i+rng.random())/k
            for lay in (0,1):
                du,dv=rng.gauss(0,spread*.6),rng.gauss(0,spread*.5);f=lay and rng.random()<flowers*1.3
                nn=M_normal(M,q[0]+du,q[1]+dv);t=min(1.08,.62+.2*lay+.22*dv/spread+rng.uniform(-.08,.12))
                card(M(q[0]+du,q[1]+dv,out+.16*lay+rng.uniform(0,.1)),nn+V((rng.uniform(-.3,.3),.35+.4*lay,rng.uniform(-.2,.3))),size*rng.uniform(.8,1.2),(rng.choice([0,0,2,3]) if f else 1),(t,t*.94,t))
def petals_on_ground(r0,r1,count,cx=0,cz=0,a0=0,a1=tau,y=.02):
    for i in range(count):
        a=rng.uniform(a0,a1);r=r0+(r1-r0)*rng.random()**1.4;card((cx+r*sin(a),y+.004*(i%7),cz+r*cos(a)),(0,1,.001),rng.uniform(.3,.55),0,rng.uniform(.8,1),rng.uniform(0,6))
def lamp(c,s=1.,power=1.,color='#ffa23c',glass=GLASS,radius=None,n=5,light=True):
    """Hanging or standing lantern, foot of the glass at c. About .9 m tall at s=1. Adds a light to the JSON and the bake."""
    x,y,z=c;at=(x,y,z);L=[]
    lathe([(.02,-.2),(.1,-.13),(.2,-.06),(.25,0),(.2,.02)],'brass',n,[x,y,z] if s==1 else at,tint=.9) if s==1 else None
    q=lambda pr:[(a*s,b*s) for a,b in pr]
    if s!=1:lathe(q([(.02,-.2),(.1,-.13),(.2,-.06),(.25,0),(.2,.02)]),'brass',n,at,tint=.9)
    pr=q([(.19,.02),(.255,.3),(.21,.56)])
    for a,b in zip(pr,pr[1:]):
        for i in range(n):
            t0,t1=tau*i/n,tau*(i+1)/n;v0,v1=(a[1]/(.56*s)),(b[1]/(.56*s))
            add('glow',[(x+a[0]*sin(t0),y+a[1],z+a[0]*cos(t0)),(x+a[0]*sin(t1),y+a[1],z+a[0]*cos(t1)),(x+b[0]*sin(t1),y+b[1],z+b[0]*cos(t1)),(x+b[0]*sin(t0),y+b[1],z+b[0]*cos(t0))],
                [glass(.2,v0),glass(.8,v0),glass(.8,v1),glass(.2,v1)],1.)
    for i in range(n):
        t=tau*(i+.5)/n*1.;t=tau*i/n
        sweep([(x+(a+.012*s)*sin(t),y+b,z+(a+.012*s)*cos(t),.022*s) for a,b in pr[::2]],'brass',3,.8,False)
    lathe(q([(.2,.55),(.34,.56),(.3,.63),(.16,.76),(.07,.9),(.05,.94),(.075,.99),(.0,1.08)]),'brass',n,at)
    if light:LIGHTS.append([x,y+.3*s,z,color,radius or 6*s,power])
def bracket(p,d,s=1.,drop=.35):
    """Iron arm from the wall point p along d; returns where the lamp foot goes."""
    p=V(p);d=V(d).normalized()*s;e=p+d*.75+V((0,.35*s,0))
    sweep([(*q,.045*s) for q in curve([p+V((0,-.35*s,0)),p+d*.28+V((0,.12*s,0)),p+d*.55+V((0,.4*s,0)),e])],'iron',5)
    sweep([(*p,.04*s),(*(p+d*.5+V((0,.36*s,0))),.03*s)],'iron',4);sweep([(*e,.022*s),(*(e-V((0,drop*s,0))),.022*s)],'iron',3)
    f=e-V((0,(drop+1.05)*s,0));return tuple(f)
def tiles(f,nu,nv,wide,long,lip=.12,rows=None,tint=1.,skirt=True):
    """A roof slope f(a,b): a across, b from eave to ridge. Each tile course is its own step, so the edge reads from far."""
    s=SCALE['roof'];rows=rows or nv;R=lambda a,b:V(f(a,b))
    for j in range(rows):
        b0,b1=j/rows,min(1,(j+1.12)/rows);t=tone(.05)
        for i in range(nu):
            a0,a1=i/nu,(i+1)/nu;P=[R(a0,b0),R(a1,b0),R(a1,b1),R(a0,b1)]
            n=(P[1]-P[0]).cross(P[3]-P[0])
            if n.length<1e-9:n=(P[2]-P[1]).cross(P[3]-P[1])
            n.normalize();up=[P[0]+n*lip,P[1]+n*lip,P[2]+n*.02,P[3]+n*.02]
            v0=-(b0*long)/s+.02;v1=-(b1*long)/s;u0,u1=a0*wide/s,a1*wide/s
            k=[0,1,2,3] if (up[2]-up[3]).length>1e-4 else [0,1,2]
            uv=[(u0,v0),(u1,v0),(u1,v1),(u0,v1)];add('roof',[up[x] for x in k],[uv[x] for x in k],mul(t,tint))
            add('roof',[P[0]-n*.03,P[1]-n*.03,up[1],up[0]],[(u0,v0+.09),(u1,v0+.09),(u1,v0),(u0,v0)],mul(t,.72))

def grid(M,u0,v0,u1,v1,mat='stone',step=1.4,tint=1.,w=0,skip=None,flip=False):
    """Flat wall cut in cells, so the bake has corners to paint."""
    nu,nv=max(1,round(abs(u1-u0)/step)),max(1,round(abs(v1-v0)/step));s=SCALE[mat]
    for i in range(nu):
        for j in range(nv):
            a,b,c,d=u0+(u1-u0)*i/nu,u0+(u1-u0)*(i+1)/nu,v0+(v1-v0)*j/nv,v0+(v1-v0)*(j+1)/nv
            if skip and skip((a+b)/2,(c+d)/2):continue
            q=[(a,c),(b,c),(b,d),(a,d)];q=q[::-1] if flip else q;add(mat,[M(*p,w) for p in q],[(p[0]/s,-p[1]/s) for p in q],tint)
def arcade(M,u0,u1,v0,v1,arches,th=.7,mat='stone',back=True,n=8):
    """A wall pierced by arches [(center u, width, height)], all standing on v0."""
    edges=[u0]
    for c,w,h in arches:edges+=[c-w/2,c+w/2]
    edges.append(u1);s=SCALE[mat]
    for a,b in zip(edges[::2],edges[1::2]):
        if b-a>.01:
            grid(M,a,v0,b,v1,mat,1.3)
            if back:grid(M,a,v0,b,v1,mat,2.6,.8,-th,flip=True)
    for c,w,h in arches:
        r=w/2;hs=v0+h-r;arc=[(c+r*cos(pi*i/n),hs+r*sin(pi*i/n)) for i in range(n+1)]
        for a,b in zip(arc,arc[1:]):
            q=[b,a,(a[0],v1),(b[0],v1)];add(mat,[M(*p,0) for p in q],[(p[0]/s,-p[1]/s) for p in q])
            if back:add(mat,[M(*p,-th) for p in q[::-1]],[(p[0]/s,-p[1]/s) for p in q[::-1]],.8)
        o=[(c+r,v0),(c+r,(v0+hs)/2)]+arc+[(c-r,(v0+hs)/2),(c-r,v0)]
        for a,b in zip(o,o[1:]):add('trim',[M(*b,0),M(*b,-th),M(*a,-th),M(*a,0)],None,.95)
def balustrade(M,u0,u1,v,w=0,h=.95,step=.52,posts=True):
    """Rail along u at height v."""
    prism(M,rect(u0,v,u1,v+.16),w-.16,w+.16,'trim',.03,back=True);prism(M,rect(u0,v+h-.2,u1,v+h),w-.22,w+.22,'trim',.05,back=True)
    k=max(1,int((u1-u0)/step))
    for i in range(k):
        p=M(u0+(i+.5)*(u1-u0)/k,v+.14,w);lathe([(.08,0),(.15,.2),(.07,.44),(.12,h-.33)],'trim',5,tuple(p),tint=1.02)
    if posts:
        for u in (u0,u1):p=M(u,v,w);n=M_normal(M);box(tuple(p),(.5,h+.12,.5),'trim',atan2(n.x,n.z),.05);box(tuple(p+V((0,h+.1,0))),(.62,.14,.62),'trim',atan2(n.x,n.z),.05)
def awning(M,u0,u1,v,depth=1.3,drop=.75,n=8):
    """Striped cloth on two iron arms, with a scalloped edge."""
    def f(a,b):return M(u0+(u1-u0)*a,v-drop*b-.12*sin(b*pi),.08+depth*b)
    k=max(4,round((u1-u0)*2))
    for i in range(k):
        a0,a1=i/k,(i+1)/k;U=lambda a:.5+(a*k*.125)%.5 if False else None
        c=.565 if i%2 else .69;uv=lambda a,b:(c+(.11 if a else 0),b*.5)
        for j in range(3):
            b0,b1=j/3,(j+1)/3;q=[f(a0,b1),f(a1,b1),f(a1,b0),f(a0,b0)];t=[uv(0,b1),uv(1,b1),uv(1,b0),uv(0,b0)];add('cloth',q,t,1.08);add('cloth',[p-V((0,.02,0)) for p in q[::-1]],t[::-1],.7)
        e0,e1=f(a0,1),f(a1,1);m=(e0+e1)/2;q=[e0+V((0,-.16,0)),m+V((0,-.3,0)),e1+V((0,-.16,0)),e1,e0];t=[uv(0,.8),(c+.055,.9),uv(1,.8),uv(1,.6),uv(0,.6)];add('cloth',q,t,1.08);add('cloth',[p-M_normal(M)*.02 for p in q[::-1]],t[::-1],.7)
    for u in (u0+.06,u1-.06):sweep([(*M(u,v-drop-.25,.05),.035),(*f((u-u0)/(u1-u0),.97),.035)],'iron',4)
def turret(x,z,r,y0,y1,hat=4.,over=.55,lean=(0,0),n=20,rings=(),flare=.25,corbels=True,nu=14,rows=8,hatmat='roof',wall='stone'):
    """Round tower with a bent tile hat. Returns its wall map (u around from the camera side, v = world height)."""
    k=max(3,round((y1-y0)/1.5));lathe([(r+flare*max(0,1-(i/k)*3)**2,y0+(y1-y0)*i/k) for i in range(k+1)],wall,n,(x,0,z),ref=r)
    for y in rings:lathe([(r-.02,y-.12),(r+.12,y-.1),(r+.16,y+.04),(r+.05,y+.14),(r-.02,y+.14)],'trim',n,(x,0,z))
    if corbels:
        for i in range(int(r*7)):
            M=flat((x+r*sin(i*tau/int(r*7)),y1-.75,z+r*cos(i*tau/int(r*7))),i*tau/int(r*7));prism(M,[(-.11,0),(.11,0),(.17,.5),(-.17,.5)],-.05,over*.62,'trim',.05)
    lathe([(r,y1-.3),(r+over*.72,y1-.26),(r+over*.8,y1-.02),(r,y1+.05)],'trim',n,(x,0,z))
    R=r+over;pr=[(R,y1-.12),(R*.8,y1+hat*.13),(R*.56,y1+hat*.36),(R*.3,y1+hat*.66),(R*.1,y1+hat*.93),(.05,y1+hat)]
    cp=np.array([(a,b) for a,b,_ in curve([(a,b,0) for a,b in pr],5)])
    def c_(y):t=max(0,(y-y1)/hat)**1.7;return x+lean[0]*t,z+lean[1]*t
    def f(a,b):
        q=b*(len(cp)-1);i=min(int(q),len(cp)-2);rr,y=cp[i]+(cp[i+1]-cp[i])*(q-i);cx,cz=c_(y);t=tau*a-pi;return (cx+rr*sin(t),y,cz+rr*cos(t))
    tiles(f,nu,rows,tau*R*.62,hypot(R,hat),.11,rows)
    lathe([(R-.32,y1-.2),(R,y1-.14),(R+.02,y1-.02)],'wood',n,(x,0,z),tint=.7)
    cx,cz=c_(y1+hat);lathe([(.16,-.2),(.2,-.05),(.09,.1),(.2,.3),(.22,.42),(.1,.6),(.05,.75),(.03,1.1),(0,1.35)],'brass',8,(cx,y1+hat,cz))
    return round_(lambda y,a:r+.0+flare*max(0,1-((y-y0)/(y1-y0))*3)**2,0,x,z,ref=r)
BANNERS=[]
def _wave(phase):
    def f(p):
        if not BANNERS:return (0,0,0)
        c,n,h,w=min(BANNERS,key=lambda b:(V((b[0].x-p[0],0,b[0].z-p[2]))).length+abs(b[0].y-b[2]/2-p[1])*.3)
        d=max(0,min(1,(c.y-p[1])/h));side=(p[0]-c.x)*n.z-(p[2]-c.z)*n.x;k=(.045+.05*w)*h**.5*d**.8*sin(d*5.2+side*1.3+phase+c.x*.7);return (n.x*k,0,n.z*k)
    return f
def banner(M,u,v,w,h,out=.18,rod=True,plain=False,node_='cloth'):
    """Hanging cloth from (u,v) down. Lives in its own node with two wave morphs; use SWAY for its clip."""
    was=cur;c=M(u,v,out);n=M_normal(M,u,v);cw=V(warp(c)) if warp else c;BANNERS.append((cw,n,h,w))
    if rod:
        sweep([(*M(u-w*.62,v+.02,out),.06),(*M(u+w*.62,v+.02,out),.06)],'brass',6)
        for s in(-1,1):ball(tuple(M(u+s*w*.64,v+.02,out)),.12,'brass',7,4);sweep([(*M(u+s*w*.45,v+.02,0),.045),(*M(u+s*w*.45,v+.02,out),.045)],'iron',4)
    node(node_,(0,0,0),None,[_wave(0),_wave(pi/2)])
    ny=max(5,int(h*1.6))
    def f(a,b):
        cut=(1-abs(2*a-1))*.09*h if b>.93 else 0
        return M(u+(a-.5)*w,v-b*h+cut,out+.05*sin(a*pi*3)*min(1,b*3)+.03*sin(b*7))
    uv=(lambda a,b:(.75+.12*a,b*h/w*.5)) if plain else (lambda a,b:(.012+.476*a,.012+.976*b))
    for j in range(ny):
        for i in range(4):
            a0,a1,b0,b1=i/4,(i+1)/4,j/ny,(j+1)/ny;p=[f(a0,b1),f(a1,b1),f(a1,b0),f(a0,b0)];q=[uv(a0,b1),uv(a1,b1),uv(a1,b0),uv(a0,b0)]
            add('cloth',p,q,1.1);add('cloth',[x-n*.02 for x in p[::-1]],q[::-1],.8)
    node(was)
def SWAY(sec=4,n=1,node_='cloth'):return (sec,{(node_,'weights'):lambda t:(sin(tau*n*t),cos(tau*n*t))},8,True)

# ---- bake and pack
def lin(c):c=np.asarray(c,float);return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
SHADE=lin([.47,.27,.44]);BASE=.74                    # what a dark corner is tinted with; how bright the paint is
def hexc(h):return np.array([int(h[i:i+2],16) for i in (1,3,5)])/255
def build(ao=2.6,rays=20,ground=True,light=1.,amb=1.):
    """Weld, soften the round shapes, then paint shade and lantern light into the corners."""
    objs={};occ_v=[];occ_f=[]
    W=(lambda p:V(warp(p))) if warp else (lambda p:V(p))
    for i,l in enumerate(LIGHTS):l[:3]=list(W(l[:3]))
    for name,nd in nodes.items():
        vs=[];fs=[]
        for m,P,uv,t,fl,sh in nd['faces']:fs.append(tuple(range(len(vs),len(vs)+len(P))));vs+=[W(p) for p in P]
        nd['pivot']=tuple(W(nd['pivot']));me=bpy.data.meshes.new(name);me.from_pydata([tuple(v) for v in vs],[],fs)
        ul=me.uv_layers.new(name='uv');ul.data.foreach_set('uv',np.array([q for f in nd['faces'] for q in f[2]],'f').ravel())
        at=me.attributes.new('fid','INT','FACE');at.data.foreach_set('value',np.arange(len(fs),dtype='i'))
        bm=bmesh.new();bm.from_mesh(me);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=.0008);bmesh.ops.triangulate(bm,faces=bm.faces);bm.to_mesh(me);bm.free()
        me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));me.set_sharp_from_angle(angle=math.radians(40));me.update();objs[name]=me
        n0=len(occ_v);occ_v+=[v.co.copy() for v in me.vertices]
        fid=[d.value for d in me.attributes['fid'].data]
        occ_f+=[tuple(n0+i for i in p.vertices) for p,f in zip(me.polygons,fid) if nd['faces'][f][0] not in('flower','glow','rose','signs','iron','ray') and nd['faces'][f][5]]
    if ground:
        n0=len(occ_v);occ_v+=[V((x,-.01,z)) for x,z in ((-99,-99),(-99,99),(99,99),(99,-99))];occ_f+=[(n0,n0+1,n0+2),(n0,n0+2,n0+3)]
    tree=BVHTree.FromPolygons(occ_v,occ_f) if occ_f else None
    ga=2.39996;dirs=[(sqrt((i+.5)/rays)*cos(i*ga),sqrt((i+.5)/rays)*sin(i*ga),sqrt(1-(i+.5)/rays)) for i in range(rays)]
    lights=[(V(l[:3]),lin(hexc(l[3])),l[4],l[5]) for l in LIGHTS];data={}
    for name,me in objs.items():
        nd=nodes[name];F=nd['faces']
        if not F:data[name]=dict(co=np.empty((0,3)));continue
        fid=[d.value for d in me.attributes['fid'].data];nl=len(me.loops)
        nor=np.empty(nl*3,'f');me.corner_normals.foreach_get('vector',nor);nor=nor.reshape(-1,3)
        uv=np.empty(nl*2,'f');me.uv_layers[0].data.foreach_get('uv',uv);uv=uv.reshape(-1,2)
        vi=np.empty(nl,'i');me.loops.foreach_get('vertex_index',vi);co=np.empty(len(me.vertices)*3,'f');me.vertices.foreach_get('co',co);co=co.reshape(-1,3)
        fi=np.repeat(np.array(fid),3);col=np.ones((nl,4));col[:,3]=0;mats=np.array([f[0] for f in F])[fi]
        key={}
        for p in me.polygons:
            m,_,_,t,_,sh=F[fid[p.index]];c=p.center
            for l in p.loop_indices:
                if m in LIT:col[l]=(1,1,1,0);continue
                if m=='ray':col[l]=(*t,1);continue
                P=V(co[vi[l]]);n=V(nor[l])
                if m=='flower':
                    occ=1.;li=np.zeros(3)
                    for lp,lc,lr,pw in lights:
                        d=(lp-P).length
                        if d<lr*1.2:li+=lc*pw*(1-d/(lr*1.2))**2*.6
                    tt=np.array(t);col[l,:3]=tt*(np.array([.76,.66,.76])+li*.8);col[l,3]=1;continue
                S=P+(c-P)*.08+n*.03;a=n.orthogonal().normalized();b=n.cross(a);hit=0.
                for x,y,z in dirs:
                    r=tree.ray_cast(S,a*x+b*y+n*z,ao)
                    if r[3] is not None:hit+=1-r[3]/ao*.75
                occ=max(0,1-1.12*hit/rays);li=np.zeros(3);amber=0.
                for lp,lc,lr,pw in lights:
                    d=lp-P;D=d.length
                    if D<lr:
                        d/=D or 1;k=(1-D/lr)**1.6*(.35+.65*max(0,n.dot(d)))
                        if k>.01 and D>.7 and tree.ray_cast(S,d,D-.55)[3] is not None:k*=.12
                        
                        if lc[1]>lc[0] or lc[2]>lc[0] or lc[1]<.15*lc[0]:li+=lc*pw*k*1.5
                        else:amber+=pw*k
                low=min(1,max(0,P.y/3.2)) if ground else 1
                sky=.5+.5*n.y;am=SHADE+(1-SHADE)*(occ*(.72+.28*low)*(.78+.22*sky))**1.1
                col[l,:3]=np.array(t)*(am*BASE*amb+li*light);col[l,3]=min(1,amber*1.5*light)
        # one value per welded corner, so shade runs smooth across faces
        k=np.concatenate([vi[:,None],np.round(nor*4).astype('i'),(mats=='flower')[:,None].astype('i')],1)
        _,inv=np.unique(k,axis=0,return_inverse=True);inv=inv.ravel();cnt=np.bincount(inv)
        keep=mats!='flower'
        sm=np.stack([np.bincount(inv,col[:,i])/cnt for i in range(4)],1)[inv];col=np.where(keep[:,None],sm,col)
        col=np.minimum(col,1)
        data[name]=dict(co=co[vi],nor=nor,uv=uv,col=col,mat=mats)
    return data
PALETTES=dict(roof=dict(terracotta='#ffffff',rosewine='#c08a9c',honey='#ffd98a'),cloth=dict(wine='#ffffff',bay='#4fb0a8',saffron='#ffb04a'),stone=dict(honey='#ffffff',rose='#ffd6cc',cream='#fff6e0'))
def pack(path,data,clips=None):
    """A small GLB: byte normals and colors, pictures as shared files."""
    from collections import OrderedDict
    bin_=bytearray();views=[];acc=[];J=dict(asset=dict(version='2.0',generator='Tidefall atelier'),scene=0,scenes=[dict(nodes=[])],nodes=[],meshes=[],materials=[],textures=[],images=[],samplers=[dict(wrapS=10497,wrapT=10497,magFilter=9729,minFilter=9987)],
        extensionsUsed=['KHR_mesh_quantization','EXT_texture_webp'],extensionsRequired=['KHR_mesh_quantization'])
    def view(b,target=None,stride=None):
        while len(bin_)%4:bin_.append(0)
        v=dict(buffer=0,byteOffset=len(bin_),byteLength=len(b));bin_.extend(b)
        if target:v['target']=target
        if stride:v['byteStride']=stride
        views.append(v);return len(views)-1
    def ac(arr,ct,typ,norm=False,target=34962,stride=None,mm=False):
        a=dict(bufferView=view(arr.tobytes(),target,stride),componentType=ct,count=len(arr),type=typ)
        if norm:a['normalized']=True
        if mm:x=arr.reshape(len(arr),-1);a['min']=[float(q) for q in x.min(0)];a['max']=[float(q) for q in x.max(0)]
        acc.append(a);return len(acc)-1
    mats={};pics={}
    def pic(n):
        if n not in pics:
            J['images'].append(dict(uri=f'tex/{PREFIX}{n}.webp',mimeType='image/webp',name=PREFIX+n));J['textures'].append(dict(sampler=0,extensions=dict(EXT_texture_webp=dict(source=len(J['images'])-1))));pics[n]=len(J['textures'])-1
        return dict(index=pics[n])
    def material(m):
        if m in mats:return mats[m]
        d=dict(name=m,pbrMetallicRoughness=dict(metallicFactor=0,roughnessFactor=.9,baseColorTexture=pic(PIC.get(m,m))))
        if m=='ray':d['pbrMetallicRoughness'].pop('baseColorTexture');d['alphaMode']='BLEND'
        if m in FACTOR:d['pbrMetallicRoughness']['baseColorFactor']=[*[float(x) for x in FACTOR[m]],1]
        if m in LIT:d['name']='glow';d['emissiveTexture']=pic(m);d['emissiveFactor']=[1,1,1]
        if m=='flower':d['name']='flower';d['alphaMode']='MASK';d['alphaCutoff']=.5;d['doubleSided']=True
        J['materials'].append(d);mats[m]=len(J['materials'])-1;return mats[m]
    index={};tris=0
    for name,d in data.items():
        nd=nodes[name]
        if not len(d['co']):J['nodes'].append(dict(name=name));index[name]=len(J['nodes'])-1;continue
        pv=np.array(nd['pivot'],'f');prims=[]
        for m in dict.fromkeys(d['mat']):
            s=d['mat']==m;co=(d['co'][s]-pv).astype('<f4');nq=np.clip(np.round(d['nor'][s]*127),-127,127).astype('i1');uvq=d['uv'][s].astype('<f4');cq=np.round(np.clip(d['col'][s],0,1)*255).astype('u1')
            raw=np.concatenate([np.round(co*2000).astype('i4').view('u1').reshape(len(co),-1),nq.view('u1'),np.round(uvq*4096).astype('i4').view('u1').reshape(len(co),-1),cq],1)
            _,first,inv=np.unique(raw,axis=0,return_index=True,return_inverse=True);inv=inv.ravel();tris+=len(inv)//3
            # keep triangle order tidy for the vertex cache
            order=np.full(len(first),-1);new=[];rem=np.empty(len(inv),'i4')
            for i,x in enumerate(inv):
                if order[x]<0:order[x]=len(new);new.append(first[x])
                rem[i]=order[x]
            pad=lambda a,v:np.concatenate([a,np.full((len(a),1),v,a.dtype)],1)
            at=dict(POSITION=ac(co[new],5126,'VEC3',mm=True),NORMAL=ac(pad(nq[new],0),5120,'VEC3',True,stride=4),TEXCOORD_0=ac(uvq[new],5126,'VEC2'),COLOR_0=ac(cq[new],5121,'VEC4',True,stride=4))
            pr=dict(attributes=at,indices=ac(rem.astype('<u2' if len(new)<65536 else '<u4'),5123 if len(new)<65536 else 5125,'SCALAR',target=34963),material=material(m))
            if nd['morphs']:pr['targets']=[dict(POSITION=ac(np.array([f(q+pv) for q in co[new]],'<f4'),5126,'VEC3',mm=True)) for f in nd['morphs']]
            prims.append(pr)
        me=dict(name=name,primitives=prims)
        if nd['morphs']:me['weights']=[0]*len(nd['morphs'])
        J['meshes'].append(me);J['nodes'].append(dict(name=name,mesh=len(J['meshes'])-1));index[name]=len(J['nodes'])-1
    for name,nd in nodes.items():
        n=J['nodes'][index[name]];par=nd['parent'];p=np.array(nd['pivot'],float)
        if par:p=p-np.array(nodes[par]['pivot'],float);J['nodes'][index[par]].setdefault('children',[]).append(index[name])
        else:J['scenes'][0]['nodes'].append(index[name])
        if abs(p).max()>1e-7:n['translation']=[float(x) for x in p]
        nd['rest']=p
    if clips:
        J['animations']=[]
        for cn,(sec,tracks,fps) in clips.items():
            N=int(round(sec*fps));tm=np.linspace(0,sec,N+1).astype('<f4');ti=ac(tm,5126,'SCALAR',target=None,mm=True);A=dict(name=cn,samplers=[],channels=[])
            for (nn,path_),fn in tracks.items():
                vals=[fn(i/N) for i in range(N+1)]
                if path_=='rotation':
                    vals=[Quaternion(q) if len(q)==4 else (Matrix.Rotation(q[1],3,'Y')@Matrix.Rotation(q[0],3,'X')@Matrix.Rotation(q[2],3,'Z')).to_quaternion() for q in vals];vals=[(q.x,q.y,q.z,q.w) for q in vals]
                if path_=='translation':vals=[tuple(np.array(v)+nodes[nn]['rest']) for v in vals]
                arr=np.array(vals,'<f4')
                o=ac(arr.reshape(-1,1),5126,'SCALAR',target=None) if path_=='weights' else ac(arr,5126,'VEC4' if path_=='rotation' else 'VEC3',target=None)
                A['samplers'].append(dict(input=ti,output=o,interpolation='LINEAR'));A['channels'].append(dict(sampler=len(A['samplers'])-1,target=dict(node=index[nn],path=path_)))
            J['animations'].append(A)
    while len(bin_)%4:bin_.append(0)
    J.update(buffers=[dict(byteLength=len(bin_))],bufferViews=views,accessors=acc);h=json.dumps(J,separators=(',',':')).encode();h+=b' '*(-len(h)%4)
    path.parent.mkdir(parents=True,exist_ok=True);path.write_bytes(struct.pack('<4sIII4s',b'glTF',2,28+len(h)+len(bin_),len(h),b'JSON')+h+struct.pack('<I4s',len(bin_),b'BIN\0')+bytes(bin_));return tris
def deliver(name,blocks,stand,clips=None,info=None,max_lights=6,recenter=False,**kw):
    """Bake, pack, write <name>.glb and <name>.json. clips = {name:(seconds,{(node,'rotation'|'translation'|'scale'|'weights'):f(0..1)},fps,loop)}"""
    import time;t0=time.time();data=build(**kw);allc=np.concatenate([d['co'] for d in data.values() if len(d['co'])]);lo,hi=allc.min(0),allc.max(0)
    tris=pack(OUT/f'{name}.glb',data,{k:v[:3] for k,v in (clips or {}).items()} or None)
    L=sorted(LIGHTS,key=lambda l:-l[4]*l[5])[:max_lights]
    J=dict(size=[round(float(x),2) for x in hi-lo],min=[round(float(x),2) for x in lo],blocks=blocks,stand=stand,lights=[[round(l[0],2),round(l[1],2),round(l[2],2),l[3],round(l[4],1)] for l in L],
        palettes=PALETTES,clips={k:dict(seconds=v[0],loop=v[3] if len(v)>3 else True) for k,v in (clips or {}).items()},triangles=tris,**(info or {}))
    (OUT/f'{name}.json').write_text(json.dumps(J,indent=1)+'\n')
    print(name,tris,'triangles',(OUT/f'{name}.glb').stat().st_size//1024,'KB','size',J['size'],'min',J['min'],'%.0fs'%(time.time()-t0));cnt={}
    for nd in nodes.values():
        for f in nd['faces']:cnt[f[0]]=cnt.get(f[0],0)+len(f[1])-2
    print(cnt)
