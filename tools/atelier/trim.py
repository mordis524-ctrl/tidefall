"""Flat cut plates, axe sheets, bow strings and small helpers for the second weapon set (Dec 22). Runs with `python3 script.py` (bpy 5.3.1) or Blender 4.3."""
from forge import *
LIGHT=(-.5,.76)   # painted light: from the upper left

def inset(poly,d):
    # Mitred inner outline of a counter-clockwise polygon.
    out=[];n=len(poly)
    for i in range(n):
        a,b,c=[np.array(poly[j%n],float) for j in (i-1,i,i+1)]
        u=(b-a)/np.linalg.norm(b-a);v=(c-b)/np.linalg.norm(c-b)
        nu=np.array([-u[1],u[0]]);nv=np.array([-v[1],v[0]])
        m=nu+nv;q=max(.36,1+nu.dot(nv))
        out.append(tuple(b+m/q*d))
    return out

def area(poly):
    return sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(poly,poly[1:]+poly[:1]))/2

def slab(poly,d,k,rim=None,bevel=.12,z=0,light=.55,spread=.16,at=None,rise=0):
    """A plate cut from an outline, the same on both faces. at=(origin,right,up) places it in space; rise = domed middle."""
    if area(poly)<0:poly=poly[::-1]
    rim=rim or k;inn=inset(poly,bevel);n=len(poly)
    ys=[p[1] for p in poly];lo,hi=min(ys),max(ys)
    xs=[p[0] for p in poly];l,r=min(xs),max(xs)
    def put(p,h):
        if not at:return (p[0],p[1],z+h)
        o,u,v=[Vector(q) for q in at];return tuple(o+u*p[0]+v*p[1]+u.cross(v)*h)
    def lit(p):return light+spread*((p[1]-lo)/(hi-lo+1e-6)*1.2-(p[0]-l)/(r-l+1e-6)*.7-.25)
    for i in range(n):
        j=(i+1)%n;a,b=poly[i],poly[j];e=np.array(b)-np.array(a);e=e/(np.linalg.norm(e)+1e-9)
        s=.55+.32*(e[1]*LIGHT[0]-e[0]*LIGHT[1])   # outward normal against the light
        face([put(a,-d*.42),put(b,-d*.42),put(b,d*.42),put(a,d*.42)],rim,[s-.14]*4)
        for g in (1,-1):
            face([put(a,g*d*.42),put(b,g*d*.42),put(inn[j],g*d),put(inn[i],g*d)],rim,[s,s,s+.17,s+.17])
    for g in (1,-1):
        if rise:
            c=np.mean(inn,axis=0)
            for i in range(n):
                p,q=inn[i-1],inn[i];face([put(p,g*d),put(q,g*d),put(c,g*(d+rise))],k,[lit(p),lit(q),light+.13])
        else:face([put(p,g*d) for p in inn],k,[lit(p) for p in inn],[.2+.6*((i*7)%5)/4 for i in range(n)])

def sheet(back,edge,struct,depth):
    """An axe blade: pairs of points from the back to the cutting edge. struct = (share across, thickness, shade, paint of the strip that follows)."""
    n=len(back)
    def ring(i,g):
        a,b=np.array(back[i],float),np.array(edge[i],float);t=i/(n-1)
        return [((*(a+(b-a)*u),g*depth*v),c+.07*sin(t*9+u*3)+.1*(b[1]-a[1])/(abs(b[0]-a[0])+abs(b[1]-a[1])),t) for u,v,c,k in struct]
    for g in (1,-1):
        rows=[ring(i,g) for i in range(n)]
        for a,b in zip(rows,rows[1:]):
            for j in range(len(struct)-1):
                ps,vs,ts=zip(a[j],a[j+1],b[j+1],b[j]);face(ps,struct[j][3],vs,ts,True)
        for row in (rows[0],rows[-1]):
            for j in range(len(struct)-1):
                p,q=row[j][0],row[j+1][0];face([p,q,(q[0],q[1],0),(p[0],p[1],0)],struct[j][3],[.5,.5,.28,.28],None,True)
        for a,b in zip(rows,rows[1:]):
            p,q=a[0][0],b[0][0];face([p,q,(q[0],q[1],0),(p[0],p[1],0)],struct[0][3],[.42,.42,.24,.24],None,True)

def spine(a,b,r,k,n=6,light=.55,depth=1,tip=.02):
    a,b=Vector(a),Vector(b);sweep([(*a,r*.86,light-.18),(*a.lerp(b,.3),r,light),(*b,r*tip,light+.24)],k,n,depth)

def cord(points,r=.085,k='cream',light=.7):
    sweep([(*p,r) for p in points],k,6,1,False,light)

def wrap(lo,hi,r,k,trim,count,at=(0,0),bulge=.12):
    # A bow's handle: a swelling grip with a slanted ribbon, gold collars above and below.
    x,z=at;h=(hi-lo)/count
    rad=lambda y:r*(1+bulge*sin(pi*(y-lo)/(hi-lo)))
    for j in range(count):
        rows=[]
        for u,s,v in ((0,.97,.26),(.16,1.04,.55),(.84,1.04,.62),(1,.97,.3)):
            y=lo+h*(j+u);row=[]
            for i in range(12):
                a=tau*i/12;q=rad(y)*s
                yy=min(hi,max(lo,y+q*.42*sin(a)*sin(pi*(y-lo)/(hi-lo))));row.append(((x+q*sin(a),yy,z+q*cos(a)),v+.15*cos(a+.9),u))
            rows.append(row)
        loft(rows,trim if j%2 else k,True,j in (0,count-1))

def fit(lo=0,hi=10):
    # Pull the whole piece to exactly 0..10 tall. Call before finish(). Returns a function for heights measured before.
    ys=[v[1] for g in groups.values() for f in g for v in f[0]];a,b=min(ys),max(ys);s=(hi-lo)/(b-a)
    print('height was',round(a,2),round(b,2))
    for g in groups.values():
        for i,(vs,*props) in enumerate(g):g[i]=([(x,lo+(y-a)*s,z) for x,y,z in vs],*props)
    return lambda y:lo+(y-a)*s
