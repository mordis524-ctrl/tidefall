"""Rocks along the north shore, the knoll's face with its steps, boulders on the beach and in the shallows."""
from land import *
from kit import *
import kit
W=PLAN['water']; SOLID=[]      # [x, z, radius, stands in water]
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
        for lay,(off,h,sz) in enumerate(((.05,K['top']+.02,(1.02,1.3)),(.85,.55+r.random()*.55,(.5,.85)))):
            x,z=K['at'][0]+c*(q+off),K['at'][1]+s*(q+off); t,side=step(x,z); siz=sz[0]+(sz[1]-sz[0])*r.random()
            if -.3<t<1.4 and side<S['half']+siz*.85: continue
            if lay and r.random()<.35: continue
            one(x,z,siz,h-(.0 if lay else .22*r.random()),200+i*2+lay,3,.5,yaw=a,wide=1.1)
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
def steps():
    K=PLAN['knoll']
    # steps: broad worn slabs between two rows of stones, with rope and posts
    yaw=atan2(su[0],su[1]); N=8
    for i in range(N):
        t=(i+.5)/N; x,z=S['from']+sv*t*1.04; y=K['top']*(i+1)/N
        with kit.at(x,0,z,yaw): box((.04*sin(i*5),y-.14,0),(2*S['half']-.14+.1*sin(i*3),.3,sl/N+.16),'slab',.62+.09*sin(i*4),.05,.03*sin(i*7))
    nx=np.array([su[1],-su[0]])
    for s in (-1,1):
        L=[]
        for i,t in enumerate(np.linspace(-.06,1.06,8)):
            x,z=S['from']+sv*t+nx*s*(S['half']+.18); y=K['top']*np.clip(t,0,1); one(x,z,.30+.08*sin(i*3+s),y+.10+.06*sin(i*5),1000+i+int(s*10),2,.55,False)
            if i%2==0 or i==7:
                q=(x+nx[0]*s*.12,z+nx[1]*s*.12); tube([(q[0],y-.1,q[1]),(q[0],y+.95,q[1])],'wood',.075,7,.55); ball((q[0],y+1.02,q[1]),.12,'gold',.8,9,6); L.append((q[0],y+.82,q[1])); SOLID.append([round(q[0],2),round(q[1],2),.16,0])
        for a,b in zip(L,L[1:]): tube([(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u-.17*sin(u*pi),a[2]+(b[2]-a[2])*u) for u in np.linspace(0,1,9)],'trim',.035,5,.62)
