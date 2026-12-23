"""Shared furniture and room tools for the cut-away rooms (doll houses): local13.py, mendery.py, tower_floor.py. Sits on stone.py."""
from stone import *
from mathutils.geometry import tessellate_polygon
OLD_BARS[0]=False
def smooth(a,b,x):t=min(1,max(0,(x-a)/(b-a)));return t*t*(3-2*t)
def ring(n,r,c=(0,0),y=0,ph=0,rz=None):return [(c[0]+sin(tau*i/n+ph)*r,y,c[1]+cos(tau*i/n+ph)*(rz or r)) for i in range(n)]
def disc(c,r,y,mat,pal,v,n=20,rim=None,reg='cloth',rz=None,ph=0):
    """Flat round thing; rim = shade at its edge."""
    P=ring(n,r,c,y,ph,rz)
    for i in range(n):add([(c[0],y,c[1]),P[i],P[(i+1)%n]],mat,[tint(pal,v),tint(pal,v if rim is None else rim),tint(pal,v if rim is None else rim)],reg=reg,along=(1,0,0))
def band(c,r0,r1,y,mat,pal,v,n=24,reg='cloth',alt=None,ph=0):
    """Flat ring; alt = (material, palette, shade) for every second piece."""
    A,B=ring(n,r0,c,y,ph),ring(n,r1,c,y,ph)
    for i in range(n):
        j=(i+1)%n;m,p,w=(mat,pal,v) if not alt or i%2 else alt;add([A[i],B[i],B[j],A[j]],m,tint(p,w+J(.03)),reg=reg)
def flat(pts,y,mat,pal,v,reg='cloth',c=(0,0),s=1,t=0):
    """A flat cut-out lying on the floor from 2D points (x right, z down as seen from above)."""
    P=[(c[0]+(x*cos(t)-z*sin(t))*s,y,c[1]+(x*sin(t)+z*cos(t))*s) for x,z in pts];ar=sum(a[2]*b[0]-b[2]*a[0] for a,b in zip(P,P[1:]+P[:1]))
    P=P if ar>0 else P[::-1]
    for t in tessellate_polygon([[Vector((p[0],p[2],0)) for p in P]]):
        q=[P[i] for i in t];a=(q[1][2]-q[0][2])*(q[2][0]-q[0][0])-(q[1][0]-q[0][0])*(q[2][2]-q[0][2]);add(q if a>0 else q[::-1],mat,tint(pal,v),reg=reg,along=(1,0,0))
def soft(at,size,mat='cloth',pal='cloth',v=.66,rot=(0,0,0),reg='cloth',n=10,puff=.22,round_=3.2,sag=0,lite=False):
    """A stuffed cushion."""
    w,h,d=size;o=Vector(at);M=Euler(rot).to_matrix();rows=[]
    for t,k,vv in((((0,.9,-.26),(.6,1,.02),(1,1-puff*1.4,.18)) if lite else ((0,.86,-.26),(.25,1,-.06),(.8,1-puff*.2,.1),(1,1-puff*1.6,.2)))):
        R=[]
        for i in range(n):
            a=tau*(i+.5)/n;q=(abs(cos(a))**round_+abs(sin(a))**round_)**(-1/round_);x,z=sin(a)*q*w/2*k,cos(a)*q*d/2*k
            R.append((o+M@Vector((x,h*t-(sag*(1-(x/(w/2))**2) if t>.5 else 0),z)),tint(pal,v+vv+.05*cos(a)+J(.012))))
        rows.append(R)
    loft(rows,mat,reg,(False,True))
def planks(x0,x1,z0,z1,w=.42,L=(2.2,4.2),v=.5,pal='wood',gap=.012,y=0,mat='paint',shade=None,odd=None):
    n=round((z1-z0)/w);w=(z1-z0)/n;add([(x0,y-.05,z1),(x1,y-.05,z1),(x1,y-.05,z0),(x0,y-.05,z0)],'paint',tint('soil',.12),reg='plain')
    for r in range(n):
        x=x0-rng.random()*L[0]
        while x<x1:
            q=x+rng.uniform(*L);a,b=max(x,x0)+gap,min(q,x1)-gap;x=q
            if b-a<.15:continue
            za,zb=z0+w*r+gap,z0+w*(r+1)-gap;vv=v+rng.choice([-.12,-.06,0,.04,.09]);k=np.array(rng.choice([(1,1,1),(1,.94,.9),(.95,.92,1),(1,1,.92)]));h=J(.008);m=(a+b)/2
            pp=pal
            if odd and rng.random()<odd[0]:pp,vv=rng.choice(odd[1])
            f=lambda X,Z:tint(pp,vv+(shade(X,Z) if shade else 0))*k
            add([(a,y-.04,zb),(b,y-.04,zb),(b,y+h,zb-.02),(a,y+h,zb-.02)],mat,[tint(pp,vv-.28)*k]*2+[tint(pp,vv+.2)*k]*2,reg='wood',along=(1,0,0))
            for u0,u1 in((a,m),(m,b)):add([(u0,y+h,zb-.02),(u1,y+h,zb-.02),(u1,y+h,za),(u0,y+h,za)],mat,[f(u0,zb),f(u1,zb),f(u1,za),f(u0,za)],reg='wood',along=(1,0,0),ao=.35)
def boards(w,u0,u1,v0,v1,step=.3,mat='shutter',pal='shutter',v=.68,d=.06,cap=True,skip=None):
    """Upright boards on a Wall (wainscot)."""
    n=max(1,round((u1-u0)/step));k=(u1-u0)/n
    for i in range(n):
        a,b=u0+i*k+.008,u0+(i+1)*k-.008
        if skip and skip((a+b)/2):continue
        q=v+rng.choice([-.1,-.04,0,.05,.08]);t=v1+J(.01);e=d+J(.006);add([w.at(a,v0,e),w.at(b,v0,e),w.at(b,t,e),w.at(a,t,e)],mat,[tint(pal,q-.2)]*2+[tint(pal,q+.08)]*2,reg='slat',along=w.ax)
        if cap:c0,c1=u0+i*k,u0+(i+1)*k;add([w.at(c0,v1,d+.06),w.at(c1,v1,d+.06),w.at(c1,v1+.09,d+.06),w.at(c0,v1+.09,d+.06)],'paint',tint('wood',.6),reg='wood',along=w.ax);add([w.at(c0,v1+.09,d+.06),w.at(c1,v1+.09,d+.06),w.at(c1,v1+.09,0),w.at(c0,v1+.09,0)],'paint',tint('wood',.82),reg='wood',along=w.ax)
def dot(p,r,uvc=('round',.5,.5),n=6,m=4,mat='glow'):
    """A small shining bead."""
    k=len(faces);ball(p,r,mat='paint',pal='cream',v=.9,n=n,m=m)
    for f in faces[k:]:f['m']=mat;f['ao']=0;f['c']=[np.ones(3)]*len(f['P']);f['uv']=[px(uvc[0],uvc[1],uvc[2],GLOW)]*len(f['P'])
def lift(k,ao=.35,dv=0):
    """Everything built since face number k gets less contact shade (for the things people should look at)."""
    for f in faces[k:]:f['ao']=min(f['ao'],ao)
def flame(p,s=1):
    k=len(faces);turn([(-.02*s,.012*s,1),(.03*s,.032*s,1),(.12*s,.004*s,1)],pal='cream',n=5,at=p,caps=(False,False))
    for f in faces[k:]:f['m']='glow';f['ao']=0;f['c']=[np.ones(3)]*len(f['P']);f['uv']=[px('round',.5,.5,GLOW)]*len(f['P'])
def candle(p,h=.2,r=.03,pal='cream',v=.86,lit=True,s=1):
    turn([(0,r,v-.15),(h*.85,r*.95,v),(h,r*.7,v+.08)],pal=pal,n=6,at=p)
    if lit:flame((p[0],p[1]+h+.02,p[2]),s)
def mug(p,s=1,pal='mint',v=.6,t=0,full='wood'):
    x,y,z=p;turn([(0,.085*s,v-.2),(.03*s,.1*s,v),(.19*s,.1*s,v+.06),(.21*s,.105*s,v+.2),(.2*s,.085*s,v-.1),(.17*s,.08*s,.2)],pal=pal,n=9,at=p,caps=(False,False));disc((x,z),.085*s,y+.17*s,'paint',full,.3,n=8,reg='plain')
    tube([(x+cos(t)*.09*s,y+.17*s,z-sin(t)*.09*s),(x+cos(t)*.17*s,y+.15*s,z-sin(t)*.17*s),(x+cos(t)*.16*s,y+.07*s,z-sin(t)*.16*s),(x+cos(t)*.09*s,y+.05*s,z-sin(t)*.09*s)],.018*s,pal=pal,v=v+.1,n=4,caps=False)
def book(at,size=(.36,.07,.27),pal='clay',v=.5,t=0):
    w,h,d=size
    with place(at,turn=t):
        rock((0,0,0),(w,h,d),'paint',pal,v,.01,reg='plain',jit=.003);add([(w/2+.002,.012,d/2-.01),(w/2+.002,.012,-d/2+.01),(w/2+.002,h-.012,-d/2+.01),(w/2+.002,h-.012,d/2-.01)],'paint',tint('cream',.86),reg='plain')
        add([(-w/2+.03,.012,d/2+.004),(w/2,.012,d/2+.004),(w/2,h-.012,d/2+.004),(-w/2+.03,h-.012,d/2+.004)],'paint',tint('cream',.8),reg='plain')
def crate(at,s=(.7,.45,.55),v=.55,t=0,open_=False,pal='wood'):
    w,h,d=s;v-=.02
    with place(at,turn=t):
        n=2 if h<.5 else 3
        for i in range(n):
            y=h*(i+.5)/n
            for a,b in(((-w/2,y,d/2),(w/2,y,d/2)),((w/2,y,d/2),(w/2,y,-d/2)),((w/2,y,-d/2),(-w/2,y,-d/2)),((-w/2,y,-d/2),(-w/2,y,d/2))):bar(a,b,.04,h/n-.02,v=v+J(.08),pal=pal,ends=False)
        for x in(-w/2,w/2):
            for z in(-d/2,d/2):bar((x,0,z),(x,h+.01,z),.075,v=v+.14,pal=pal)
        if open_:add([(-w/2,.05,d/2),(w/2,.05,d/2),(w/2,.05,-d/2),(-w/2,.05,-d/2)],'paint',tint(pal,.14),reg='wood')
        else:
            for i in range(3):z=-d/2+d*(i+.5)/3;bar((-w/2-.02,h,z),(w/2+.02,h,z),d/3-.015,.05,v=v+.12+J(.05),pal=pal)
def stool(at,h=.5,r=.24,v=.55,legs=3,cloth=None):
    x,y,z=at
    for i in range(legs):a=tau*i/legs+.5;bar((x+cos(a)*r*1.05,y,z+sin(a)*r*1.05),(x+cos(a)*r*.6,y+h-.04,z+sin(a)*r*.6),.05,v=v-.1,ends=False)
    turn([(h-.06,r*.9,v-.1),(h-.03,r,v+.1),(h,r*.94,v+.22)],pal='wood',n=10,at=at,reg='wood')
    if cloth:turn([(h,r*.86,.5),(h+.05,r*.95,.68),(h+.09,r*.7,.8)],mat=cloth[0],pal=cloth[1],n=10,at=at,reg='cloth')
def note(w,u,v,s=(.26,.32),pal='cream',val=.88,tilt=0,d=.09,pic=None,pin='reef'):
    """A sheet of paper pinned on a Wall, with scribbles (never letters) or a little picture."""
    a,b=s;c,q=cos(tilt),sin(tilt);P=lambda x,y,e=0:w.at(u+x*c-y*q,v+x*q+y*c,d+e+.012*abs(y)*(y<0))
    add([P(-a/2,-b/2),P(a/2,-b/2),P(a/2,b/2),P(-a/2,b/2)],'paint',[tint(pal,val-.12)]*2+[tint(pal,val)]*2,reg='plain')
    if pic:
        for pts,pl,vv in pic:add([P(x*a,y*b,.012) for x,y in pts],'paint',tint(pl,vv),reg='plain')
    else:
        for i in range(3):y=b*(.22-.2*i);x1=a*rng.uniform(.1,.36);add([P(-a*.36,y-.012,.01),P(x1,y-.012,.01),P(x1,y+.012,.01),P(-a*.36,y+.012,.01)],'paint',tint('iron',.34),reg='plain')
    ball(P(0,b/2-.03,.02),.022,pal=pin,v=.55,n=5,m=3)
def bunting(a,b,n,sag=.35,s=.3,cols=(('cloth','cloth',.62),('paint','cream',.86),('paint','mint',.62)),cord='cream'):
    a,b=Vector(a),Vector(b);f=lambda t:a.lerp(b,t)-UP*sag*4*t*(1-t);tube([f(i/(n)) for i in range(n+1)],.012,pal=cord,v=.7,n=3,caps=False);d=(b-a).normalized();o=d.cross(UP).normalized()*.015
    for i in range(n):
        m,p,v=cols[i%len(cols)];c=f((i+.5)/n);w=(b-a).length/n*.42;y=J(.04);T=[c-d*w,c-UP*(s+y)+o*2,c+d*w];add([T[0]+o,T[1]+o,T[2]+o],m,[tint(p,v+.1),tint(p,v-.14),tint(p,v+.06)],reg='cloth');add([T[2],T[1],T[0]],m,tint(p,v-.25),reg='cloth')
def jar(at,s=1,pal='mint',v=.86,cord=None):
    """A jar with a small shining jellyfish in it."""
    x,y,z=at;turn([(-.17*s,.09*s,.5),(-.13*s,.13*s,.7),(.1*s,.13*s,.8),(.16*s,.08*s,.9)],mat='lit',pal=pal,n=8,at=at,caps=(True,True));turn([(.15*s,.09*s,.5),(.21*s,.1*s,.7),(.24*s,.06*s,.7)],pal='brass',n=8,at=at)
    for f in faces[-60:]:
        if f['m']=='lit':f['ao']=0
    if cord:tube([(x,y+.24*s,z),cord],.01,pal='cream',v=.6,n=3,caps=False)
def eyes(p,r=.05,gap=.14,look=(0,0),d=(0,0,1),white='cream'):
    p=Vector(p);d=Vector(d).normalized();s=UP.cross(d).normalized()
    for sd in(-1,1):c=p+s*sd*gap/2;ball(c,r,pal=white,v=.95,n=8,m=5);ball(c+d*r*.78+s*look[0]*r+UP*look[1]*r,r*.45,pal='iron',v=.08,n=6,m=3)
def quat(x=0,y=0,z=0):q=Euler((x,y,z)).to_quaternion();return (q.x,q.y,q.z,q.w)
def key(fn,n=32):return [(i/n,*fn(i/n)) for i in range(n+1)]
def bump(t,a,b,c,d):return smooth(a,b,t)*(1-smooth(c,d,t))
def flame_keys(k=0,n=24):return key(lambda t:((1+.10*sin(tau*(3*t+k)),1+.24*sin(tau*(5*t+k))+.1*sin(tau*(11*t)),1+.1*cos(tau*4*t)),None,None),n)
