# THE FROST TROLL'S HAMMER. Big idea: a block of frozen lake with a fish still inside, roped to a pine trunk.
from bk import *
ICE=('#0a2a5a','#12589a','#1f94c8','#62cbe6','#c4f2f0');WOOD=('#260b22','#5a2430','#96502f','#cf8c48','#f5cc86');SNOW=('#43489a','#7f92d4','#b8d0ee','#e4ecf0','#fdf2de');ROPE=('#4a2136','#8a4a34','#d69a4e','#ffe0a0');FE=('#0c1030','#26305e','#4a5c94','#8a9ec4','#d8dce0')
glow('cold','#38d4ff',1.05,1.,.3)
# 10 units tall, standing up, head on top (z 7.1 to 10)
HZ=8.35
def f_block(p):
    q=np.stack([p[:,0],p[:,1],p[:,2]-HZ],1);d=box(q,(0,0,0),(2.15,1.25,1.30),.12);g=np.random.default_rng(5)
    for i in range(14):
        v=g.normal(size=3)*np.array([1,1,1]);v/=np.linalg.norm(v);k=np.abs(v)@np.array([2.15,1.25,1.30]);d=np.maximum(d,q@A(*v)-k*g.uniform(.74,.86))
    return d
def fish(x,z):   # painted fish skeleton and body; 1 inside
    u=x/.98;b=.46*np.sqrt(np.clip(1-u*u,0,1))*(1-.25*u);body=(np.abs(z)<b)*1.;t=((u<-.80)&(u>-1.35)&(np.abs(z)<(-.72-u)*.75+.04))*1.;return np.maximum(body,t),b,u
def p_block(q,N,Nw,ao,cv):
    L=.36+.26*N[:,2]-.06*N[:,1]+.55*np.clip(cv,0,.6)+(fbm(q,.8,3)-.5)*.35;c=ramp(L,*ICE);r=noise(q@rot('y',35)[:3,:3].astype(F)*A(.25,1,1),.35,4);c=mix(c,'#9ff0f4',ss(.70,.80,r)*.45)
    s=np.sign(N[:,1]);x=q[:,0]*-s;z=q[:,2]-HZ+.06*np.sin(x*3);m,b,u=fish(x-.12,z);m=m*(np.abs(N[:,1])>.6);hal=fish((x-.1)*.86,z*.80)[0]*(np.abs(N[:,1])>.6)
    c=mix(c,'#0d3a78',hal*.55);fc=ramp(.62-.9*np.abs(z)/.55+.25*(z>0)+.15*np.sin(x*16)*np.cos(z*22),'#8a2a3a','#ff7a3a','#ffb84a','#ffe89a');c=mix(c,fc,m*.92);e=np.hypot(x-.12-.58,z-.09);c=mix(c,'#fff4d8',ss(.13,.11,e)*m);c=mix(c,'#0b1230',ss(.075,.055,e)*m)
    return mix(c,ramp(L+.35,*SNOW),ss(.55,.75,N[:,2]+.25*(noise(q,.4)-.5))*.95)
part('block',f_block,((-2.4,-1.5,6.8),(2.4,1.5,9.9)),.075,620,None,p_block,w=1.25)
def f_shaft(p): th=np.arctan2(p[:,0],p[:,1]);r=np.hypot(p[:,0]-.05*np.sin(p[:,2]*1.1),p[:,1]);return np.maximum(r-(.31+.018*np.sin(p[:,2]*2.2)+.03*np.maximum(0,p[:,2]-4.5)*.3+.012*np.sin(th*7)),np.maximum(-p[:,2]+.35,p[:,2]-7.4))*.9
def p_shaft(q,N,Nw,ao,cv):
    th=np.arctan2(q[:,0],q[:,1]);pl=noise(np.stack([np.sin(th)*1.2,np.cos(th)*1.2,q[:,2]*.33],1).astype(F),.22,2);L=.30+.2*N[:,2]-.10*N[:,1]+.16*N[:,0]+(pl-.5)*.7;c=ramp(L,*WOOD);w=ss(1.35,1.42,q[:,2])*ss(3.55,3.48,q[:,2]);k=np.abs(((q[:,2]*2.6+th/(2*PI))%1)-.5)*2;return mix(c,ramp(.30+.55*(1-k**3)+.15*N[:,2],'#30083a','#7a1650','#c83a5e','#ff8a78'),w)
part('shaft',f_shaft,((-.6,-.6,.25),(.6,.6,7.5)),.055,420,None,p_shaft,w=1.)
part('stub',mesh=join([tube([(0,0,z),(np.sin(a)*.5,np.cos(a)*.5,z+.18),(np.sin(a)*L,np.cos(a)*L,z+.42)],[.17,.13,.09],6) for a,z,L in((.6,4.6,.95),(3.6,5.5,.85))]),paint=painter(WOOD,.05,4,.06,.3),w=.7,ao=False)
part('butt',mesh=lathe([(.001,.0),(.30,.02),(.46,.22),(.46,.46),(.34,.60),(.001,.62)],10),paint=METAL(FE,.06,5),w=.8,sharp=40,ao=False)
def band(x): return tube([(x+dx,y,HZ+z) for dx,y,z in((0,-1.36,-1.42),(.05,-1.40,0),(0,-1.34,1.42),(-.04,0,1.50),(0,1.34,1.42),(.05,1.40,0),(0,1.36,-1.42),(.03,0,-1.50))],.15,6,closed=True)
def p_rope(q,N,Nw,ao,cv): k=np.abs(((q@A(1.,2.2,2.2)*1.3)%1)-.5)*2;return ramp(.30+.22*N[:,2]+.45*(1-k**3),*ROPE)
part('ropes',mesh=join([band(-1.32),band(1.32),tube([pol(a,.42,z) for a,z in zip(np.linspace(0,6*PI,40),np.linspace(6.35,7.0,40))],.14,5)]),paint=p_rope,w=.8,ao=False)
g=np.random.default_rng(3)
def shard(o,d,L,r): d=np.array(d,float);d/=np.linalg.norm(d);o=np.array(o,float);return tube([o-d*.3,o+d*L*.55,o+d*L],[r,r*.8,.01],5)
part('shards',mesh=join([shard((s*2.0,y,HZ+z),(s,y*.35,z*.4),L,r) for s,y,z,L,r in((1,-.5,.5,.85,.30),(1,.55,-.35,.75,.28),(1,.1,-.95,.5,.2),(1,.15,.35,1.0,.34),(-1,.5,.45,.85,.30),(-1,-.5,-.35,.75,.28),(-1,-.1,-.9,.5,.2),(-1,-.1,.3,1.0,.34))]),mat='cold',ao=False)
part('drips',mesh=join([shard((x,y,HZ-1.2),(0,0,-1),L,.13) for x,y,L in((-1.7,-.7,.75),(-1.25,-.9,.5),(1.4,-.8,.8),(1.85,.3,.55),(-1.6,.8,.65),(1.0,.9,.5))]),paint=painter(ICE,.25,7,.05),w=.6,ao=False)
CFG['fit']=(.1,(0,0,-.5));CFG['ground']=False
CFG['json']=dict(grip=-.5+.105*2.3,fxFrom=.21,fxTo=.5,hold='haft')
