"""Rocks along the north shore, the knoll's face with its steps, boulders on the beach and in the shallows."""
from land import *
from kit import *
import kit
W=PLAN['water']; SOLID=[]; STEPS=[]      # [x, z, radius, stands in water]; the posts of the steps have a list of their own, because they are baked with the plots
def one(x,z,s,h,seed,sub=3,v=.5,solid=True,yaw=0,wide=1.):
    g=float(ground('h',x,z)); top=h
    rock((x,(g-.5+top)/2,z),(s*wide,max(.3,(top-g+.5)/2*1.1),s*.92),seed,sub,'crag',v,yaw=yaw,planes=26,soft=46)
    if solid: SOLID.append([round(x,2),round(z,2),round(s*.86*max(1,wide*.92),2),1 if float(ground('coast',x,z))<.3 else 0])
def spread(n,ok,gap,seed):
    r=np.random.default_rng(seed); P=[]
    for _ in range(n):
        x,z=-34+68*r.random(),-32+58*r.random()
        if ok(x,z) and all(hypot(x-a,z-b)>gap for a,b in P): P.append((x,z))
    return P,r
with_steps=lambda x,z:step(x,z)
S=PLAN['steps']; sv=np.array(S['to'],float)-S['from']; sl=np.linalg.norm(sv); su=sv/sl
def step(x,z): d=np.array([x,z])-S['from']; return (d@su)/sl,abs(d[0]*su[1]-d[1]*su[0])
sandy=lambda x,z:np.clip((z+1.2*sin(x)-PLAN['rocky'][0])/(PLAN['rocky'][1]-PLAN['rocky'][0]),0,1)
def build():
    p=start('rocks'); K=PLAN['knoll']; r=np.random.default_rng(3)
    # the knoll's face: tall stones shoulder to shoulder, lower ones leaning at their feet
    n=30
    for i in range(n):
        a=i*tau/n+r.random()*.10; c,s=cos(a),sin(a); q=1/hypot(c/K['r'][0],s/K['r'][1])*(1+.05*sin(a*3+1)+.035*sin(a*5)); 
        for lay,(off,h,sz) in enumerate(((.05,K['top']+.02,(1.02,1.3)),(.72,.80+r.random()*.50,(.72,1.02)),(1.38,.22+r.random()*.32,(.34,.60)))):
            x,z=K['at'][0]+c*(q+off),K['at'][1]+s*(q+off); t,side=step(x,z); siz=sz[0]+(sz[1]-sz[0])*r.random()
            if -.3<t<1.4 and side<S['half']+siz*.85: continue
            if lay==2 and r.random()<.30: continue
            one(x,z,siz,h-(.0 if lay else .22*r.random()),200+i*3+lay,3,.5,yaw=a,wide=1.1)
            if lay==2 and i%2: leaves((x+c*.35,float(ground('h',x+c*.35,z+s*.35))+.06,z+s*.35),.24,24,'ivy' if i%4==1 else 'blossom',1300+i,.10,.55)
    # the north shore: big stones under the turf, smaller ones down to the water
    P,r=spread(9000,lambda x,z:sandy(x,z)<.55 and -1.5<ground('lawn',x,z)<-.45 and ground('knoll',x,z)<-1.6,1.35,5)
    for i,(x,z) in enumerate(P): one(x,z,.95+.5*r.random(),-.16-.25*r.random(),400+i,2 if z<-12 else 3,.5,yaw=r.random()*6,wide=1.1)
    P,r=spread(9000,lambda x,z:sandy(x,z)<.7 and -4.6<ground('lawn',x,z)<-1.7 and -1.6<ground('coast',x,z)<1.6,1.25,6)
    for i,(x,z) in enumerate(P): one(x,z,.6+.55*r.random(),W+.25+.5*r.random(),700+i,2,.47,yaw=r.random()*6)
    # groups that frame the beach, and a few far out in the shallows
    for i,(x,z,s,h) in enumerate([(-27.2,8.4,1.5,.5),(-28.2,10.6,1.0,-.35),(-25.6,6.6,.9,-.2),(-24.2,19.2,1.2,-.1),(-25.8,18.2,.8,-.6),(-22.4,20.9,.7,-.8),
        (24.6,6.2,1.4,.45),(25.6,8.4,1.0,-.3),(23.8,4.3,.8,-.2),(22.4,17.6,1.1,-.3),(23.9,16.2,.75,-.7),(20.9,19.6,.6,-.95),(3.4,21.6,.9,-.75),(4.8,22.5,.6,-1.0),(2.2,22.7,.5,-1.02),(9.8,20.9,.65,-.95),
        (-3.6,24.6,.8,-.85),(-5.1,25.4,.5,-1.0),(-31.8,2.2,1.2,-.4),(-33.2,3.6,.8,-.8),(28.6,-1.5,1.1,-.4),(29.8,.2,.7,-.85),(11.4,9.4,.62,.18),(12.5,10.2,.42,-.2),(-13.2,7.0,.6,.2),(-14.3,7.7,.4,-.2),(-1.2,8.1,.5,.1)]):
        one(x,z,s,h,900+i,3,.52,yaw=i*1.7)
    return p
def block(c,d,pal,v,seed,yaw=0,front=0,r=.07,fine=.085,rough=.030):
    """A cut stone with worn, round edges, chips and a crack or two. Fine enough that the painted grain survives the bake. No underside."""
    h=np.array(d,float)/2; rr=min(r,*(h*.8)); off=np.array([seed*3.7%50,seed*1.9%50,seed*5.3%50]); g=np.random.default_rng(seed); tilt=(g.random(2)-.5)*.05; ca,cn=g.random()*pi,(g.random()-.5)*h[0]
    with kit.at(*c,yaw):
        for ax,sg in ((1,1),(0,1),(0,-1),(2,1),(2,-1)):
            a,b=[k for k in (0,1,2) if k!=ax]; na,nb=[max(4,int(2*h[k]/fine)) for k in (a,b)]
            def spread(n,H): t=np.linspace(-1,1,n); e=rr/H; return np.sort(np.r_[t*(1-e*.9),-1,1,-1+e*.45,1-e*.45])
            A,B=np.meshgrid(spread(na,h[a]),spread(nb,h[b])); P=np.zeros(A.shape+(3,)); P[...,a]=A*h[a]; P[...,b]=B*h[b]; P[...,ax]=sg*h[ax]
            inn=np.clip(P,-(h-rr),h-rr); n=P-inn; n/=np.maximum(np.linalg.norm(n,axis=-1,keepdims=True),1e-9); q=inn+n*rr; S=A.shape; N1=fbm((q.reshape(-1,3)+off)*2.3,3).reshape(S)-.5; N2=fbm((q.reshape(-1,3)+off)*7.,3).reshape(S)-.5
            edge=np.clip(1-n.max(-1)*1.0,0,.3)/.3*(n.max(-1)<.985); line=abs((q[...,0]-cn)*cos(ca)+q[...,2]*sin(ca)+.18*N1+.05*N2); crack=np.exp(-(line/.022)**2)*(g.random()<.45 or ax!=1)*(ax==1)
            q=q+n*(rough*2.0*N1+rough*1.6*N2-.03*edge*np.clip(N1*6,0,1)-.010*crack)[...,None]; q[...,1]+=q[...,0]*tilt[0]+q[...,2]*tilt[1]
            val=v+.10*n[...,1]+.50*N1+.55*N2+.16*edge-(.22 if front<.5 else .10)*crack-.20*(q[...,1]<-h[1]*.4)*(ax!=1); val=val-front*(ax!=1)*np.clip((h[1]-.030-q[...,1])/.035,0,1)+front*.55*np.clip(1-(q[...,2]+h[2])/.13,0,1)*(ax==1)-(front>0)*(ax==1)*.60*np.clip(1-(h[2]-.15-q[...,2])/.17,0,1); val=np.clip(val,.16,.98)
            if front>.5 and ax==1: val=val-.78*np.clip((q[...,2]-h[2]+.30)/.14,0,1)       # the shadow of the next step on this one
            grid(q,val,pal,False,True,0,(sg>0)==(ax!=1))
def steps():
    K=PLAN['knoll']
    # steps: broad worn slabs between two rows of stones, with rope and posts
    # Eight steps, wide at the foot. The front of each is much darker than its worn, pale top: from high above that line is what says "step".
    yaw=atan2(su[0],su[1]); N=8; q=np.random.default_rng(12); deep=sl/N; flare=lambda t:1+.42*np.clip(1-t*1.5,0,1)**2
    for i in range(N):
        t=(i+.5)/N; x,z=S['from']+sv*t*1.04; y=K['top']*(i+1)/N+.10; W=2*S['half']*flare(i/N)-.04; m=2+(i%2); cut=np.sort(np.r_[0,(np.arange(1,m)+(q.random(m-1)-.5)*.40)/m,1])*W-W/2
        with kit.at(x,0,z,yaw):
            for k in range(m):
                a_,b_=cut[k]+.018,cut[k+1]-.018; H=y+.34; lift=.018*(q.random()-.5); block(((a_+b_)/2,y+.012+lift-H/2,.03*(q.random()-.5)),(b_-a_,H,deep+.15),['slab','slab','crag'][(i*2+k)%3],.72+.10*(q.random()-.5),300+i*7+k,0,.98,.08)
            for k in range(3+i%2):       # what grows where nobody treads: moss at the foot of a riser, small leaves at the ends
                e=(-1 if k%2 else 1); leaves((e*(W/2-.10-.18*q.random()),y+.015,deep/2-.02-.08*q.random()),.09+.06*q.random(),9,['ivy','ivy','blossom'][(i+k)%3],880+i*5+k,.06,.60,(1.2,.6,1))
    nx=np.array([su[1],-su[0]])
    # a landing of flat stones in the grass at the foot, so the steps don't just stop
    for k,(a,b,w_,d_) in enumerate(((-.95,-.42,1.05,.62),(.12,-.50,1.0,.70),(1.12,-.38,.95,.58),(-.42,-1.12,.92,.55),(.62,-1.20,.98,.56))):
        x,z=S['from']+su*b+nx*a; g_=float(ground('h',x,z))
        with kit.at(x,0,z,yaw+.12*sin(k*4)): block((0,g_-.10,0),(w_,.34,d_),['slab','crag','slab'][k%3],.70+.08*sin(k*3),420+k,0,.4,.09)
        leaves((x+nx[0]*w_*.5,g_+.03,z+nx[1]*w_*.5),.10,10,'ivy',1500+k,.06,.58,(1.2,.6,1))
    for s in (-1,1):
        L=[]
        for i,t in enumerate(np.linspace(-.08,1.06,10)):
            out=S['half']*flare(max(t,0))+.20; x,z=S['from']+sv*t+nx*s*out; y=K['top']*np.clip(t,0,1); sz=(.40-.16*t)*(1+.28*sin(i*3+s)); one(x,z,sz,y+.16+.10*sin(i*5+s),1000+i+int(s*10),2,.56,False)
            if i%2==1: leaves((x+nx[0]*s*.22,y+.22,z+nx[1]*s*.22),.20,20,'ivy' if i%4==1 else 'blossom',1100+i+int(s*20),.09,.56)
            if i%3==0:
                q_=(x+nx[0]*s*.14,z+nx[1]*s*.14); tube([(q_[0],y-.1+1.05*u,q_[1]) for u in np.linspace(0,1,6)],'wood',[.09,.082,.078,.076,.075,.08],8,.58); ball((q_[0],y+1.02,q_[1]),.12,'gold',.8,9,6); L.append((q_[0],y+.82,q_[1])); STEPS.append([round(q_[0],2),round(q_[1],2),.16,0])
        for a,b in zip(L,L[1:]): tube([(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u-.17*sin(u*pi),a[2]+(b[2]-a[2])*u) for u in np.linspace(0,1,9)],'trim',.035,5,.62)
