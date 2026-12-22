"""Profile, swept section and blade tools. All distances in tenths of a weapon."""
from paint import *

def shine(rgb,energy=1.24,key='Heart'):
    glow[key]=(rgb,energy)
    return key

def loft(rows,k,sm=True,closed=True):
    # A row is a ring of (position, value, brush). Keep the UVs continuous along the sweep.
    for a,b in zip(rows,rows[1:]):
        for i in range(len(a)):
            ps,vs,ts=zip(a[i-1],a[i],b[i],b[i-1])
            face(ps,k,vs,ts,sm)
    if closed:
        for row in (rows[0],rows[-1]):
            ctr=tuple(np.mean([p for p,v,t in row],axis=0))
            for i,(p,v,t) in enumerate(row):
                q,w,u=row[i-1];face([p,q,ctr],k,[v,w,.5*(v+w)])

def turn(prof,k='gold',n=14,at=(0,0,0),axis='y',ratio=1,phase=0,sm=True):
    x,y,z=at;rows=[]
    for j,(h,r,val) in enumerate(prof):
        row=[]
        for i in range(n):
            a=i*tau/n+phase;u=sin(a)*r;v=cos(a)*r*ratio
            pt={'y':(u,h,v),'x':(h,u,v),'z':(u,v,h)}[axis]
            w=.12*cos(a+.76)+.067*cos(3*a+1.64)+.032*cos(5*a-.4)
            if axis=='z':w=.22*cos(a+.76)
            row.append(((x+pt[0],y+pt[1],z+pt[2]),val+w,j/(len(prof)-1)))
        rows.append(row)
    loft(rows,k,sm)

def ball(x,y,z,rx,ry,rz,k,n=12,m=7,v=.53,sm=True):
    rows=[]
    for j in range(m+1):
        b=(j/m-.5)*pi;row=[]
        for i in range(n):
            a=tau*i/n;u=sin(a)*cos(b);w=cos(a)*cos(b);h=sin(b)
            val=v+.32*h-.21*u+.08*w+.12*max(0,-.57*u+.6*h+.55*w)**12
            row.append(((x+rx*u,y+ry*h,z+rz*w),val,j/m))
        rows.append(row)
    loft(rows,k,sm,False)

def band(y,r,h,k='gold',n=12,**opts):
    turn([(-h*.5,r*.86,.19),(-h*.32,r,.47),(h*.29,r,.64),(h*.5,r*.87,.84)],k,n,at=(0,y,0),**opts)

def sweep(path,k='gold',n=8,depth=1,hard=False,light=.55):
    rows=[];last=None
    for j,(x,y,z,r,*color) in enumerate(path):
        a=Vector(path[max(0,j-1)][:3]);b=Vector(path[min(len(path)-1,j+1)][:3])
        direct=(b-a).normalized()
        guide=Vector((0,0,1)) if last is None else last
        if abs(guide.dot(direct))>.993: guide=Vector((0,1,0))
        u=direct.cross(guide).normalized();v=u.cross(direct);last=v
        row=[]
        for i in range(n):
            t=tau*i/n
            normal=u*sin(t)+v*cos(t)
            p=Vector((x,y,z))+float(r)*(u*sin(t)+v*cos(t)*depth)
            val=(color[0] if color else light)+normal.dot(Vector((-.22,.295,.08)))+.054*cos(t*3+.52)
            row.append((tuple(p),val,j/(len(path)-1)))
        rows.append(row)
    loft(rows,k,not hard)
def curl(points,k='gold',n=8,depth=1,hard=False,light=.55,steps=3):
    # Cubic interpolation of both the path and the width.
    p=np.array(points,float);ps=[]
    for i,(b,c) in enumerate(zip(p,p[1:])):
        a=p[max(0,i-1)];d=p[min(i+2,len(p)-1)]
        for j in range(steps):
            t=j/steps
            ps.append(b+.5*t*((c-a)+t*((2*a-5*b+4*c-d)+t*(-a+3*b-3*c+d))))
    sweep(ps+[p[-1]],k,n,depth,hard,light)

def jewel(x,y,z,w,h,d,k,cut=8):
    for s in (-1,1):
        turn([(0,w,.31),(.27*d,w,.61),(.88*d,w*.64,.91),(d,w*.42,.58)],'gold',cut,(x,y,s*z),'z',h/w,sm=False) if s>0 else turn([(0,w,.31),(-.27*d,w,.61),(-.88*d,w*.64,.91),(-d,w*.42,.58)],'gold',cut,(x,y,-z),'z',h/w,sm=False)
        turn([(.75*d*s,w*.693,.44),(1.34*d*s,w*.44,.72),(1.51*d*s,w*.2,.9)],k,cut,(x,y,s*z),'z',h/w,sm=False)

def grip(top=2.43,k='ink',wrap='teal',r=.26,count=6,pom='teal'):
    turn([(.39,r,.23),(.66,r,.45),(top-.13,r*.92,.48),(top,r*1.09,.24)],k,12)
    h=(top-.5)/count
    for j in range(count):
        rows=[]
        for dy,v in [(0,.28),(.18,.56),(.82,.62),(1,.33)]:
            row=[]
            for i in range(12):
                a=tau*i/12;x=r*(1.025+.022*sin(pi*dy))*sin(a)
                row.append(((x,.49+h*(j+dy)+x*.49,r*1.043*cos(a)),v+.16*cos(a+.9),dy))
            rows.append(row)
        loft(rows,wrap if j%2==0 else k,True,False)
    band(top-.03,r*1.37,.23);band(.55,r*1.48,.225)
    turn([(0,.14,.42),(.085,r*1.23,.67),(.32,r*1.48,.47),(.47,r*1.26,.72)],pom,10,sm=False)
    band(.099,r*1.34,.12,n=10)

def blade(sections,core='steel',edge='steel',trim='gold',stripe=None):
    # Station = height, left and right edges, thickness, optional painted-light shift.
    # Two outer bevels, inset pinstripes and a raised central fuller. Points can be offset for nicks.
    for side in [-1,1]:
        rows=[]
        structure=[(0,0,.87),(.048,.31,.96),(.205,.69,.68),(.226,.715,.27),(.245,.74,.8),
                   (.433,.97,.51),(.5,1,.68),(.567,.97,.39),(.755,.74,.24),(.775,.715,.79),
                   (.795,.69,.34),(.954,.31,.58),(1,0,.91)]
        zones=[edge,edge,core,trim,core,stripe or core,stripe or core,core,trim,core,edge,edge]
        for j,(y,l,r,d,*light) in enumerate(sections):
            t=j/(len(sections)-1)
            rows.append([((l+(r-l)*u,y,side*d*v),color+(light[0] if light else 0)+.037*sin(14*t+u*2),t) for u,v,color in structure])
        for a,b in zip(rows,rows[1:]):
            for i,k in enumerate(zones):
                pts,vs,ts=zip(a[i],a[i+1],b[i+1],b[i])
                face(pts,k,vs,ts)
        for row in [rows[0],rows[-1]]:
            for i in range(len(zones)):
                p,q=row[i][0],row[i+1][0]
                face([p,q,(q[0],q[1],0),(p[0],p[1],0)],core,[.46,.65,.46,.28])

def finish(name,y,lo,hi=10):
    assemble(scale=.1,offset=5)
    save(name)
    raw=(OUT/(name+'.glb')).read_bytes()
    data=json.loads(raw[20:20+struct.unpack_from('<I',raw,12)[0]])
    ya=[data['accessors'][p['attributes']['POSITION']] for mesh in data['meshes'] for p in mesh['primitives']]
    assert abs(min(a['min'][1] for a in ya)+.5)<.0001 and abs(max(a['max'][1] for a in ya)-.5)<.0001
    (OUT/(name+'.json')).write_text(json.dumps(dict(grip=round(y*.1-.5,4),fxFrom=round(lo*.1-.5,4),fxTo=round(hi*.1-.5,4)))+'\n')
