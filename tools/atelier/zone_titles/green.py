"""Meadows, trees, bells and cottages shared by Bellwake Vale and Applebell Green."""
from stage import *
def ground_y(base,amp=.9,seed=0,rise=.05):
    """Height of a rolling meadow: nearly flat by the letters, hills further back."""
    def f(x,z):
        x,z=np.broadcast_arrays(np.asarray(x,float),np.asarray(z,float)); back=np.clip(-z-3,0,80); n=kit.noise(np.stack([x.ravel()*.11+seed,0*x.ravel(),z.ravel()*.09],1)).reshape(x.shape)-.5; m=kit.noise(np.stack([x.ravel()*.6+seed,0*x.ravel()+3,z.ravel()*.6],1)).reshape(x.shape)-.5
        return base+.14*m+back*rise+n*amp*np.clip(back/6,0,4)+.03*np.clip(abs(x)-6,0,30)**1.3
    return f
def meadow(f,ramp_='grass',v=.55,far=70,m=None):
    z=np.r_[np.linspace(7,-6,70),-6-(np.linspace(0,1,60)[1:]**1.7)*far]; x=np.sinh(np.linspace(-2.2,2.2,150))*9; X,Z=np.meshgrid(x,z); Y=f(X,Z); n=kit.fbm(np.c_[X.ravel()*.5,0*X.ravel(),Z.ravel()*.5],3).reshape(X.shape); kit.start('meadow'); kit.grid(np.stack([X,Y,Z],-1),v+.55*(n-.5),ramp_,False,True)
    return piece(m or paint_mat(.9,.1,.10,name='ground'))
def spots(f,n,seed,xr=(-10,10),zr=(-5,4.5),dens=None):
    g=np.random.default_rng(seed); x=g.uniform(*xr,n); z=g.uniform(*zr,n); ok=np.ones(n,bool) if dens is None else dens(x,z)>g.random(n); x,z=x[ok],z[ok]; return np.c_[x,f(x,z),z],g
def blades(name,P,h,stops,m,g,lean=.35,w=.03):
    n=len(P); a=g.random(n)*tau; hh=(h*(.55+.8*g.random(n)))[:,None]; d=np.c_[np.sin(a),0*a,np.cos(a)]; e=np.c_[np.cos(a),0*a,-np.sin(a)]; up=np.array([0,1,0]); ww=w*(.7+.7*g.random(n))[:,None]; V=[P-e*ww,P+e*ww,P+up*hh*.55+d*hh*lean*.35+e*ww*.8,P+up*hh*.55+d*hh*lean*.35-e*ww*.8,P+up*hh+d*hh*lean]; t=.10*(g.random(n)-.5)+.24*(kit.noise(P*np.array([.7,0,.7]))-.5); c=lambda v:cols(v+t,stops); C=[c(.22),c(.22),c(.55),c(.55),c(.90)]; I=np.arange(n)[:,None]; q=lambda *k:np.hstack([I+j*n for j in k]); return mesh(name,np.concatenate(V),np.concatenate([q(0,1,2),q(0,2,3),q(3,2,4)]),np.concatenate(C),m,False)
def bloomtree(c,s,seed,stops,size=.17,n=2600,apples=0,m=None,core='ffd35a',leaf=False,squash=(1.2,.8,1.05),height=1.):
    """A round tree: crooked trunk, bunches of whole flowers (or leaves), dark below and bright on top."""
    g=np.random.default_rng(seed); x,y,z=c; y=float(y); H=2.7*s*height; kit.start('trunk'); bend=g.uniform(-.3,.3); top=(x+bend*s,y+H,z)
    kit.tube([(x,y-.4*s,z),(x+.12*s,y+H*.33,z),(x-.10*s+bend*s*.5,y+H*.66,z),top],'wood',[.46*s,.30*s,.25*s,.2*s],9,.42)
    for k in range(6): a=k*tau/6+g.random()*.6; kit.tube([(x+.1*s*sin(a),y+.5*s,z+.1*s*cos(a)),(x+.5*s*sin(a),y+.12*s,z+.5*s*cos(a)),(x+.95*s*sin(a),y-.18*s,z+.95*s*cos(a))],'wood',[.2*s,.15*s,.05*s],6,.4)
    B_=[(0,.95,.1,1.15)]+[(1.25*sin(k*tau/6+.3),.25+.35*g.random(),.95*cos(k*tau/6+.3),.95+.2*g.random()) for k in range(6)]; P=[];N=[];v=[]
    for k,(a,b_,d,r) in enumerate(B_):
        kit.tube([(top[0],top[1]-.6*s,z),(top[0]+a*s*.6,top[1]+b_*s*.4,z+d*s*.6),(top[0]+a*s,top[1]+b_*s,z+d*s)],'wood',.13*s,5,.4,.05*s)
        p,q,w=crown((top[0]+a*s,top[1]+b_*s,z+d*s),r*s,n//7,seed*13+k,squash); P.append(p);N.append(q);v.append(w+.12*(b_-.3))
        kit.ball((top[0]+a*s,top[1]+b_*s,z+d*s),(r*s*.72*squash[0],r*s*.72*squash[1],r*s*.72*squash[2]),'ivy' if leaf else 'blossom',.12,14,9)
    piece(paint_mat(.8,.15,.2,name='bark')); P,N,v=map(np.concatenate,(P,N,v)); (leafy if leaf else petals)('crown',P,N,size*s,cols(v,stops),m or paint_mat(.7,.15,.05,name='petal'),seed,*(() if leaf else (5,.25,core)))
    if apples:
        i=g.choice(len(P),apples,replace=False); i=i[N[i][:,2]>-.1]; kit.start('fruit')
        for p in P[i]+N[i]*.10*s: apple(p,.13*s)
        piece(gloss())
def gloss(): return paint_mat(.18,.6,.05,name='gloss')
def apple(p,r,pal='apple'):
    with kit.at(*p,s=r): kit.lathe([(-.86,.02,.30),(-.92,.28,.34),(-.75,.66,.45),(-.25,.98,.56),(.25,1.0,.66),(.62,.78,.78),(.78,.42,.80),(.66,.10,.5),(.58,.02,.4)],pal,14); kit.tube([(0,.55,0),(.05,.95,0),(.16,1.25,.02)],'wood',.07,5,.45)
def bell(p,s,pal='gold',roll=0):
    with kit.at(*p,s=s,roll=roll):
        kit.lathe([(-1.0,.80,.35),(-.98,.92,.75),(-.88,.94,.95),(-.78,.80,.55),(-.5,.62,.62),(-.1,.52,.72),(.2,.44,.82),(.42,.28,.9),(.5,.08,.85),(.55,.02,.8)],pal,26); kit.lathe([(-.62,.665,.4),(-.57,.70,.9),(-.52,.65,.45)],pal,26); kit.lathe([(-.99,.78,.12),(-.6,.55,.08),(.2,.05,.05)],pal,20); kit.ball((0,-1.02,0),.17,pal,.6); kit.tube([(.14*sin(a),.65+.14*cos(a),0) for a in np.linspace(0,tau,13)],pal,.05,6,.7)
def cottage(p,s,yaw,roof='rose',wall='plaster',seed=0):
    from kit import flatwall,tiles_plane,window,box,tube,at,leaves
    with at(*p,yaw=yaw,s=s):
        w,d,h=1.5,1.25,1.7; box((0,h/2,0),(2*w,h,2*d),wall,.66,.04)
        with at(0,0,d): flatwall(2*w,.42,'path',.21,.42,seed,.05,.55)
        for sg in (-1,1):
            with at(sg*w,0,0,sg*pi/2): flatwall(2*d,.42,'path',.21,.42,seed+2,.05,.55)
            box((sg*w,h/2,d),(.2,h,.2),'wood',.42,.04)
        for j in range(6): box((0,h+j*.22+.11,d-.12),(2*w*(1-(j+.5)/6.2),.22,.22),wall,.66,.01)
        box((0,h,d+.03),(2*w+.1,.15,.12),'wood',.45,.03)
        for sx in (-.88,.88):
            with at(sx,.62,d+.02): window(.5,.78,'wood','warm',.09,.1); box((0,-.14,.16),(.72,.16,.24),'wood',.5,.03); leaves((0,.02,.18),.22,60,'blossom',40+seed+int(sx*9),.09,.6,(1.6,.6,.7))
        with at(0,0,d+.02): window(.62,1.25,'wood','wood',.1,.12,sill=False,glow=0,bars=False)
        with at(0,h+.42,d): window(.34,.42,'wood','warm',.07,.08,bars=False,sill=False)
        e=.35; tiles_plane((-w-e,h-.3,d+e),(-w-e,h-.3,-d-e),(0,h+1.45,-d-e),(0,h+1.45,d+e),roof,7,8,seed+5,.54,.09); tiles_plane((w+e,h-.3,-d-e),(w+e,h-.3,d+e),(0,h+1.45,d+e),(0,h+1.45,-d-e),roof,7,8,seed+6,.54,.09); tube([(0,h+1.48,d+e+.05),(0,h+1.48,-d-e)],'gold',.07,6,.55)
        for sx in (-1,1): tube([(sx*(w+e+.03),h-.34,d+e+.03),(sx*.02,h+1.45,d+e+.03)],'wood',.075,6,.5)
        box((.85,h+1.25,-.3),(.42,1.2,.42),'path',.5,.05); box((.85,h+1.9,-.3),(.54,.14,.54),'path',.65,.03)
def garland(E,n,seed,reach=.09):
    """Places along the letters' top edges for leaves and flowers."""
    r=np.random.default_rng(seed); T=np.repeat(E,n,0); k=len(T); return np.c_[T[:,0]+r.normal(size=k)*reach,T[:,1]+.04+r.normal(size=k)*reach*.7,r.uniform(-.22,.40,k)],np.c_[r.normal(size=k)*.42,.45+r.normal(size=k)*.35,np.ones(k)],(T[:,1]),r
