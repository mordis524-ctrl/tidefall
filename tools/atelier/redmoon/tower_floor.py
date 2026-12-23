"""One round floor of the Tower Nobody Finished as a kit, 17 m across inside, in three looks: a (honest stone), b (timber, plaster and patches), c (night blue and brass).
Pieces per look: tower_floor_X, tower_wall_X, tower_window_X, tower_step_l_X, tower_step_r_X, tower_low_X, tower_up_X, tower_down_X, tower_plug_X. Shared: tower_clouds.
Everything is built around the middle of the room, so every piece goes to 0,0,0. A wall piece covers 30 degrees and is built at the north; turn it by k * -30 degrees (rotation.y) for place k (clockwise from the north).
js/kit/towerFloor.js puts a whole floor together. The window has a node `island`: scale it to make your island smaller on every floor."""
from room import *
RI,H,SEG=8.5,4.2,pi/6
def P(t,y=0,d=0):q=RI-d;return Vector((sin(t)*q,y,-cos(t)*q))          # t = angle clockwise from north, d = distance in from the wall
HOLE=(-1.72,-1.02,1.0,2.55)                                            # stair going down: angles, distances from the wall
NAMES_=[0]
def quad(q,mat,t,uv=None,reg='stone',**k):
    """Four points, any order around; turned so that the face looks at the room (or up)."""
    n=(q[1]-q[0]).cross(q[2]-q[0]);c=sum(q,Vector((0,0,0)))/4;want=Vector((-c.x,2.5,-c.z)) if k.pop('up',False) is False else UP
    if n.dot(want)<0:q=q[::-1];t=t[::-1] if isinstance(t,list) else t;uv=uv[::-1] if uv else uv
    add(q,mat,t,uv=uv,reg=reg,**k)
def stones(t0,t1,y0,y1,v=.72,nc=8,L=1.15,deep=.10,skip=(),names=.8,cols=((1,1,1),(1,.94,.88),(.95,.94,1.02),(1,.9,.84)),pal='stone',top=None,mat='stone'):
    """Courses of beveled stones on the inside of the curve. skip = windows (angle0, angle1, y0, y1)."""
    h=(y1-y0)/nc
    for c in range(nc):
        n=max(1,round((t1-t0)*RI/L));off=.5*(c%2)
        for i in range(n+(c%2)):
            a=max(t0,t0+(t1-t0)*(i-off)/n);b=min(t1,t0+(t1-t0)*(i+1-off)/n);lo,hi=y0+h*c,y0+h*(c+1)
            if (b-a)*RI<.25:continue
            if top:hi=min(hi,top((a+b)/2));
            if hi-lo<.14 or any(a<s[1]-.01 and b>s[0]+.01 and lo<s[3]-.02 and hi>s[2]+.02 for s in skip):continue
            g=.014;e=.05;f=e/RI;d=deep*rng.uniform(.75,1.25);s=v+rng.choice([-.13,-.06,0,.03,.08,.12])+.08*(lo/H-.5);k=np.array(rng.choice(cols));st=lambda q:tint(pal,q)*k
            O=[P(a+g/RI,lo+g),P(b-g/RI,lo+g),P(b-g/RI,hi-g),P(a+g/RI,hi-g)];I=[P(a+f,lo+e,d),P(b-f,lo+e,d),P(b-f,hi-e,d),P(a+f,hi-e,d)]
            for j,dv in enumerate((-.36,-.1,.16,-.12)):m=(j+1)%4;quad([O[j],O[m],I[m],I[j]],mat,[st(s+dv-.1)]*2+[st(s+dv)]*2)
            if rng.random()<names and mat=='stone':uv=nameuv(rng.randrange(32));x0,yy,x1,y2=uv[0][0]+9,uv[0][1]-8,uv[2][0]-9,uv[2][1]+8;quad(I,'names',[st(s-.03)]*2+[st(s+.08)]*2,uv=[(x0,yy),(x1,yy),(x1,y2),(x0,y2)])
            else:quad(I,mat,[st(s-.03)]*2+[st(s+.08)]*2)
def back_(t0,t1,y0,y1,v,pal='stone',mat='stone',n=3,skip=(),d=0,reg='plaster',dark=.12):
    for i in range(n):
        a,b=t0+(t1-t0)*i/n,t0+(t1-t0)*(i+1)/n
        for lo,hi in zip((y0,(y0+y1)/2),((y0+y1)/2,y1)):quad([P(a,lo,d),P(b,lo,d),P(b,hi,d),P(a,hi,d)],mat,[tint(pal,v-dark*(1-lo/H))]*2+[tint(pal,v-dark*(1-hi/H))]*2,reg=reg,ao=.6)
def cap(t0,t1,y,v,pal='stone',mat='stone',n=4,th=.85):
    for i in range(n):
        a,b=t0+(t1-t0)*i/n+.002,t0+(t1-t0)*(i+1)/n-.002;yy=y+J(.02);s=v+J(.06);A=[P(a,yy,.12),P(b,yy,.12),P(b,yy,-th),P(a,yy,-th)];B=[p-UP*.26 for p in A];T=[P(a+.004,yy+.05,.07),P(b-.004,yy+.05,.07),P(b-.004,yy+.05,-th+.06),P(a+.004,yy+.05,-th+.06)]
        for j in range(4):
            m=(j+1)%4
            for lo,hi,c0,c1 in((B,A,s-.3,s-.04),(A,T,s-.02,s+.14)):q=[lo[j],lo[m],hi[m],hi[j]];c=sum(q,Vector((0,0,0)))/4;o=sum(A,Vector((0,0,0)))/4;nn=(q[1]-q[0]).cross(q[2]-q[0]);q=q if nn.dot(c-o)>0 or (hi is T and nn.y>0) else q[::-1];add(q,mat,[tint(pal,c0)]*2+[tint(pal,c1)]*2 if nn.dot(c-o)>0 else [tint(pal,c1)]*2+[tint(pal,c0)]*2,reg='stone')
        q=T if (T[1]-T[0]).cross(T[2]-T[0]).y>0 else T[::-1];add(q,mat,tint(pal,s+.1),reg='stone')
def outer(t0,t1,y,v=.3,n=4):
    for i in range(n):a,b=t0+(t1-t0)*i/n,t0+(t1-t0)*(i+1)/n;q=[P(b,-1.4,-.85),P(a,-1.4,-.85),P(a,y-.2,-.85),P(b,y-.2,-.85)];nn=(q[1]-q[0]).cross(q[2]-q[0]);c=sum(q,Vector((0,0,0)))/4;add(q if nn.dot(Vector((c.x,0,c.z)))>0 else q[::-1],'stone',[tint('stone',.12)]*2+[tint('stone',v+.12)]*2,reg='stone')
def star(t,y,d,r,pal='brass',v=.78,n=5,mat='paint',inner=.42):
    c=P(t,y,d);ax=Vector((cos(t),0,sin(t)));nn=Vector((-sin(t),0,cos(t)));R=[c+ax*(sin(pi*i/n)*r*(inner if i%2 else 1))+UP*(cos(pi*i/n)*r*(inner if i%2 else 1)) for i in range(2*n)]
    for i in range(2*n):
        q=[R[i],R[(i+1)%(2*n)],c+nn*r*.22];m=(q[1]-q[0]).cross(q[2]-q[0]);add(q if m.dot(nn)>0 else q[::-1],mat,[tint(pal,v-.12+.2*(i%2)),tint(pal,v),tint(pal,v+.14)],reg='plain')
def beam(t,y0,y1,w=.28,d=.2,v=.5,pal='wood'):bar(P(t,y0,d*.4),P(t,y1,d*.4),w,d,v=v,pal=pal,upv=(-sin(t),0,cos(t)),reg='wood' if pal=='wood' else 'plain')
def arcbar(t0,t1,y,w,h,d,v,pal='wood',n=4,reg='wood'):
    for i in range(n):bar(P(t0+(t1-t0)*i/n,y,d),P(t0+(t1-t0)*(i+1)/n,y,d),w,h,v=v+J(.03),pal=pal,ends=False,reg=reg)
def wallface(L,t0,t1,skip=(),top=None,seg=0):
    """The dressed inside of a wall between two angles, in look L."""
    if L=='a':
        back_(t0,t1,0,H if not top else top((t0+t1)/2),.5);stones(t0,t1,0,H-.1,.72,9,skip=skip,top=top)
    if L=='b':
        if not top:back_(t0,t1,0,H,.92)
        else:
            n=4
            for i in range(n):a,b=t0+(t1-t0)*i/n,t0+(t1-t0)*(i+1)/n;quad([P(a,0),P(b,0),P(b,top(b)),P(a,top(a))],'stone',[tint('stone',.8)]*2+[tint('stone',.92)]*2,reg='plaster')
        stones(t0,t1,0,.92,.7,2,L=.95,skip=skip,names=.6,top=top);yy=lambda t:H-.12 if not top else top(t)-.08
        if not top:arcbar(t0,t1,.98,.12,.16,.08,.52);arcbar(t0,t1,H-.2,.2,.26,.1,.48)
        for t in(t0+.012,t1-.012) if seg==0 else (t0+.012,):
            if yy(t)>1.1:beam(t,.9,yy(t))
        if not skip and not top:
            m=(t0+t1)/2;beam(m,.98,H-.3,.2,.16);bar(P(t0+.03,1.05,.07),P(m,H-.35,.07),.18,.13,v=.5,ends=False,upv=(0,0,1));bar(P(t1-.03,1.05,.07),P(m,H-.35,.07),.18,.13,v=.5,ends=False,upv=(0,0,1))
            for t,y,p,v,s in((t0+.14,3.2,'mint',.6,.34),(t1-.12,2.9,'cloth',.62,.3)):q=[P(t-s/2/RI,y-s*.5,.02),P(t+s/2/RI,y-s*.45,.02),P(t+s/2/RI,y+s*.5,.02),P(t-s/2/RI,y+s*.45,.02)];quad(q,'cloth' if p=='cloth' else 'paint',tint(p,v),reg='cloth')
    if L=='c':
        n=4
        for i in range(n):
            a,b=t0+(t1-t0)*i/n,t0+(t1-t0)*(i+1)/n
            for j in range(3):
                lo,hi=H*j/3,H*(j+1)/3
                if top:lo,hi=min(lo,top((a+b)/2)),min(hi,top((a+b)/2))
                if hi-lo>.05:quad([P(a,lo),P(b,lo),P(b,hi),P(a,hi)],'paint',[tint('deep',.34-.09*j)]*2+[tint('deep',.27-.08*j)]*2,reg='plaster',ao=.6)
        arcbar(t0,t1,.62,.10,.10,.07,.62,'brass',reg='plain')
        for i in range(5):                                             # a skirting of plum panels
            a,b=t0+(t1-t0)*i/5+.004,t0+(t1-t0)*(i+1)/5-.004;quad([P(a,.0,.05),P(b,.0,.05),P(b,.57,.05),P(a,.57,.05)],'paint',[tint('plum',.30+J(.04))]*2+[tint('plum',.44+J(.04))]*2,reg='slat')
        if not top:
            arcbar(t0,t1,H-.22,.14,.16,.08,.62,'brass',reg='plain')
            for _ in range(15):
                t=rng.uniform(t0+.03,t1-.03);y=rng.uniform(1.0,H-.5)
                if any(s[0]-.02<t<s[1]+.02 and y<s[3]+.15 for s in skip):continue
                star(t,y,.03,rng.choice([.07,.09,.13,.2]),n=rng.choice([4,4,5]),v=.72+J(.1))
CAP={'a':('stone','stone',.84),'b':('paint','wood',.62),'c':('paint','plum',.56)}
def top_cap(L,t0,t1,y,n=4):m,p,v=CAP[L];cap(t0,t1,y,v,p,m,n)
def done(name,**x):finish(name,ground=False,floor=False,reach=.8,extra=dict(tower=True,**x))
def hang(t,y,s=1,r=4.2):
    """The look's own lamp on the wall."""
    a=P(t,y+.5,.05);b=P(t,y+.62,.55*s);tube([a,a.lerp(b,.5)+UP*.12,b],.03,pal='iron',v=.5,n=4);lantern((b.x,b.y-.66*s,b.z),s,lamp=1.7,r=r);light((b.x,b.y-1.6,b.z),r=6)
def build(L):
    S=SEG/2;rng.seed(ord(L));wood=dict(a=.58,b=.62,c=.4)[L]
    # ---------------------------------------------------------------- floor
    fresh();rng.seed(ord(L)*7);n=60;hole=lambda t,d0,d1:HOLE[0]-.001<t<HOLE[1]+.001 and d1>HOLE[2]+.001 and d0<HOLE[3]-.001
    if L in'ab':
        rings=[0,.42,HOLE[2],1.52,2.04,HOLE[3],3.1,3.65,4.2,4.75,5.3]
        for r0,r1 in zip(rings,rings[1:]):                             # planks laid in rings
            k=max(10,round(tau*(RI-(r0+r1)/2)/1.7));off=rng.random()
            cuts=sorted([-pi+tau*((i+off)%k)/k for i in range(k)]+[HOLE[0],HOLE[1]]);cuts=[cuts[0]]+[b for a,b in zip(cuts,cuts[1:]) if b-a>.03 or b in HOLE];cuts=[c for i,c in enumerate(cuts) if c in HOLE or all(abs(c-h)>.05 for h in HOLE)]
            for a,b in zip(cuts,cuts[1:]+[cuts[0]+tau]):
                m=(a+b)/2;m=m-tau if m>pi else m
                if hole(m,r0,r1):continue
                pal,v=('wood',wood+rng.choice([-.1,-.04,0,.05,.09]))
                if L=='b' and rng.random()<.16:pal,v=rng.choice([('cream',.6),('mint',.46),('clay',.5),('plum',.5),('cream',.68)])
                k2=np.array(rng.choice([(1,1,1),(1,.94,.9),(.95,.92,1)]));e=.012;g=e/(RI-r1);w_=max(1,math.ceil((b-a)/.13))
                for q in range(w_):
                    A,Bb=a+g+(b-a-2*g)*q/w_,a+g+(b-a-2*g)*(q+1)/w_;Q=[P(A,0,r0+e),P(Bb,0,r0+e),P(Bb,0,r1-e),P(A,0,r1-e)];quad(Q,'paint',[tint(pal,v)*k2]*4,reg='wood',along=Vector((cos(m),0,sin(m))),up=True,ao=.35)
        for i in range(n):a,b=-pi+tau*i/n,-pi+tau*(i+1)/n;[quad([P(a,-.03,d0),P(b,-.03,d0),P(b,-.03,d1),P(a,-.03,d1)],'paint',tint('soil',.12),reg='plain',up=True,ao=0) for d0,d1 in((0,HOLE[2]),(HOLE[2],HOLE[3]),(HOLE[3],RI-.05)) if not(d0==HOLE[2] and b>HOLE[0]+.01 and a<HOLE[1]-.01)]
    if L=='a':                                                         # in the middle a mosaic: a hand with a stone in it, going up
        band((0,0),2.9,3.2,.004,'paint','brass',.6,n=36,reg='plain');disc((0,0),2.9,.004,'stone','stone',.72,n=32,rim=.62,reg='pave')
        for i in range(16):a=tau*i/16;flat([(-.16,-2.84),(.16,-2.84),(.10,-2.2),(-.10,-2.2)],.010,'paint',('sea','clay')[i%2],.52,c=(0,0),t=a)
        for i,(y,w_) in enumerate(((1.35,1.5),(.75,1.25),(.15,1.0),(-.45,.72),(-1.05,.42))):flat([(-w_,y-.25),(w_,y-.25),(w_,y+.25),(-w_,y+.25)],.012,'stone','stone',.92-.05*i,c=(0,0));flat([(-w_+.05,y+.16),(w_-.05,y+.16),(w_-.05,y+.25),(-w_+.05,y+.25)],.016,'stone','stone',.5,c=(0,0))
        flat([(-.32,-1.42),(.32,-1.42),(.0,-1.95)],.014,'cloth','cloth',.6,c=(0,0))
    if L=='b':                                                         # a round rag rug, coiled from everybody's old shirts
        cols=[('cloth','cloth',.6),('paint','cream',.82),('paint','mint',.56),('paint','brass',.62),('paint','sea',.5),('cloth','cloth',.52),('paint','cream',.76),('paint','plum',.52),('paint','reef',.6)]
        for i in range(9):r0=2.95-.33*i;m,p,v=cols[i];band((0,0),max(.0,r0-.33),r0,.012,m,p,v,n=36,alt=(m,p,v-.10))
    if L=='c':                                                         # dark tiles, a big compass of stars in brass
        for (d0,d1),k in(((0,HOLE[2]),40),((HOLE[2],HOLE[3]),36),((HOLE[3],3.9),30),((3.9,5.2),24)):
            cuts=sorted(set([round(-pi+tau*i/k,4) for i in range(k)]+([HOLE[0],HOLE[1]] if d0==HOLE[2] else [])))
            for i,(a,b) in enumerate(zip(cuts,cuts[1:]+[cuts[0]+tau])):
                m=(a+b)/2
                if hole(m,d0,d1):continue
                if d0==HOLE[2] and b-a<.02:continue
                g=.012/(RI-d1);v=.30+.07*(i%2)+J(.03);quad([P(a+g,0,d0+.012),P(b-g,0,d0+.012),P(b-g,0,d1-.012),P(a+g,0,d1-.012)],'paint',[tint('deep',v+.06),tint('deep',v+.06),tint('deep',v),tint('deep',v)],reg='pave',up=True,ao=.35)
        for i in range(n):a,b=-pi+tau*i/n,-pi+tau*(i+1)/n;[quad([P(a,-.02,d0),P(b,-.02,d0),P(b,-.02,d1),P(a,-.02,d1)],'paint',tint('brass',.34),reg='plain',up=True,ao=0) for d0,d1 in((0,HOLE[2]),(HOLE[2],HOLE[3]),(HOLE[3],RI-.05)) if not(d0==HOLE[2] and b>HOLE[0]+.01 and a<HOLE[1]-.01)]
        disc((0,0),3.3,.004,'paint','deep',.24,n=36,rim=.34,reg='pave');band((0,0),3.18,3.34,.010,'paint','brass',.62,n=40,reg='plain');band((0,0),1.35,1.43,.010,'paint','brass',.6,n=30,reg='plain')
        for i in range(8):
            t=tau*i/8;l=3.0 if i%2==0 else 2.0
            for sd in(-1,1):flat([(0,-l),(sd*.30,-.62),(0,0)],.014,'paint','brass' if sd>0 else 'cream',.72 if sd>0 else .82,c=(0,0),t=t,reg='plain')
        disc((0,0),.5,.02,'cloth','cloth',.56,n=16);[ball((sin(a)*r,.012,cos(a)*r),(.045,.012,.045),pal='brass',v=.8,n=6,m=3) for a,r in((.4,2.3),(1.3,2.7),(2.0,2.2),(2.9,2.6),(3.7,2.4),(4.4,2.75),(5.4,2.3),(6.0,2.7))]
    done('tower_floor_'+L,look=L,radius=RI,hole=dict(angles=HOLE[:2],from_wall=HOLE[2:]))
    # ---------------------------------------------------------------- walls
    fresh();rng.seed(ord(L)*7+1);wallface(L,-S,S);top_cap(L,-S,S,H);outer(-S,S,H)
    if L=='a':
        for t,y in((-.13,2.7),):hang(t,y,.95)
    if L=='b':hang(.0,2.65,.9)
    if L=='c':
        hang(.0,2.6,.95);
    done('tower_wall_'+L)
    fresh();rng.seed(ord(L)*7+2);ww,y0,hh=2.3,.95,2.55;skip=((-ww/2/RI-.028,ww/2/RI+.028,y0-.2,y0+hh+.2),);q=ww/2;sp=y0+hh-q;K=10
    # the wall has a real hole: dress the sides, then the arch
    for a,b in((-S,-q/RI),(q/RI,S)):
        if L=='a':back_(a,b,0,H,.96,n=1,dark=.04)
        if L=='b':back_(a,b,0,H,.92,n=1)
        if L=='c':[quad([P(a,H*j/3),P(b,H*j/3),P(b,H*(j+1)/3),P(a,H*(j+1)/3)],'paint',[tint('deep',.34-.09*j)]*2+[tint('deep',.27-.08*j)]*2,reg='plaster') for j in range(3)]
    m_,p_,v_=dict(a=('stone','stone',.92),b=('stone','stone',.92),c=('paint','deep',.12))[L];lowc=dict(a=('stone','stone',.72),b=('stone','stone',.8),c=('paint','plum',.3))[L]
    quad([P(-q/RI,0),P(q/RI,0),P(q/RI,y0),P(-q/RI,y0)],lowc[0],tint(*lowc[1:]),reg='plaster')
    E=lambda i:(-cos(pi*i/K)*q/RI,sp+sin(pi*i/K)*q)
    for i in range(K):(a,ya),(b,yb)=E(i),E(i+1);quad([P(a,ya),P(b,yb),P(b,H),P(a,H)],m_,tint(p_,v_),reg='plaster')
    if L=='a':stones(-S,S,0,H-.1,.74,9,L=.52,skip=skip,names=.45)
    if L=='b':
        stones(-S,S,0,.92,.7,2,L=.95,skip=((-9,-9,0,0),),names=.6);arcbar(-S,S,H-.2,.2,.26,.1,.48);[beam(t,.9,H-.12) for t in(-S+.012,S-.012)]
    if L=='c':
        arcbar(-S,S,.62,.10,.10,.07,.62,'brass',reg='plain');arcbar(-S,S,H-.22,.14,.16,.08,.62,'brass',reg='plain');[quad([P(a,.0,.05),P(b,.0,.05),P(b,.57,.05),P(a,.57,.05)],'paint',[tint('plum',.30)]*2+[tint('plum',.44)]*2,reg='slat') for a,b in((-S+2*S*i/5+.004,-S+2*S*(i+1)/5-.004) for i in range(5))];[star(t,y,.03,r,v=.74,n=4) for t,y,r in((-.21,2.9,.13),(.2,3.1,.1),(.22,1.7,.17),(-.2,1.5,.08),(0,3.75,.14))]
    fr=dict(a=('stone','stone',.84),b=('paint','wood',.6),c=('paint','brass',.62))[L]
    def frame(a0,y_0,a1,y_1,o0,o1,dd,v):                              # one stone of the surround
        A=[P(a0,y_0,0),P(a1,y_1,0),P(a1*(1+o1[0]),y_1+o1[1],0),P(a0*(1+o0[0]),y_0+o0[1],0)];c=sum(A,Vector((0,0,0)))/4;n_=Vector((0,0,1));F=[p.lerp(c,.08)+n_*dd for p in A];quad(F,fr[0],[tint(fr[1],v+J(.03)) for _ in F],reg='stone' if L!='b' else 'wood')
        for j in range(4):m=(j+1)%4;qq=[A[j],A[m],F[m],F[j]];nn=(qq[1]-qq[0]).cross(qq[2]-qq[0]);cc=sum(qq,Vector((0,0,0)))/4;qq=qq if nn.dot(cc-c)>0 else qq[::-1];add(qq,fr[0],[tint(fr[1],v-.25+.25*max(0,(cc-c).normalized().y))]*4,reg='stone' if L!='b' else 'wood')
        # and the thickness of the wall
        qq=[P(a0,y_0,0),P(a1,y_1,0),P(a1,y_1,-.62),P(a0,y_0,-.62)];nn=(qq[1]-qq[0]).cross(qq[2]-qq[0]);cc=sum(qq,Vector((0,0,0)))/4;qq=qq if nn.dot(Vector((0,y0+hh*.5,-RI))-cc)>0 else qq[::-1];add(qq,fr[0],tint(fr[1],v-.22),reg='stone')
    for i in range(K):(a,ya),(b,yb)=E(i),E(i+1);u=lambda j:(-cos(pi*j/K)*.0+abs(cos(pi*j/K))*.24,sin(pi*j/K)*.32+.0);frame(a if abs(a)>1e-6 else 1e-6,ya,b if abs(b)>1e-6 else 1e-6,yb,u(i),u(i+1),.2,fr[2]+J(.06))
    for sd in(-1,1):
        for j in range(3):ya,yb=y0+(sp-y0)*j/3+.01,y0+(sp-y0)*(j+1)/3-.01;frame(sd*q/RI,ya,sd*q/RI,yb,(.24,0),(.24,0),.2,fr[2]+J(.06))
    arcbar(-q/RI-.05,q/RI+.05,y0-.08,.5,.16,.02,fr[2]+.1,fr[1],n=3,reg='plaster')
    for x in(-q*.36,q*.36):bar(P(x/RI,y0,-.3),P(x/RI,sp+sqrt(q*q-x*x),-.3),.07,v=.5)
    for y in(y0+.72,sp):bar(P(-q/RI,y,-.3),P(q/RI,y,-.3),.07,v=.55)
    # outside: air, a red moon road on the water, and one small island with a light on it
    zb=-RI-2.5
    for i in range(8):
        a,b=-1.95+3.9*i/8,-1.95+3.9*(i+1)/8
        for (l0,h0,c0,c1) in((-3.4,-1.2,.20,.30),(-1.2,.9,.30,.42),(.9,1.5,.42,.36)):add([(a,l0,zb),(b,l0,zb),(b,h0,zb),(a,h0,zb)],'lit',[tint('deep',c0)]*2+[tint('deep',c1)]*2,reg='pave',ao=0)
        add([(a,1.5,zb),(b,1.5,zb),(b,2.35,zb),(a,2.35,zb)],'lit',[tint('reef',.34)]*2+[tint('reef',.10)]*2,reg='plain',ao=0)
    for i in range(9):y=1.42-.30*i;w_=.16+.055*i;x=.95+J(.10);add([(x-w_,y-.05,zb+.02),(x+w_,y-.05,zb+.02),(x+w_*.8,y+.05,zb+.02),(x-w_*.8,y+.05,zb+.02)],'lit',tint('reef',.62-.03*i),reg='plain',ao=0)
    add([(.95+cos(tau*i/18)*.30,1.72+sin(tau*i/18)*.30,zb+.02) for i in range(18)],'lit',tint('reef',.66),reg='plain',ao=0)
    with node('island',(-.55,.15,zb+.05)):
        c=Vector((-.55,.15,zb+.05));add([c+Vector((cos(tau*i/14)*.72,sin(tau*i/14)*.40,0)) for i in range(14)],'lit',tint('deep',.70),reg='plain',ao=0);add([c+Vector((cos(tau*i/14)*.60,sin(tau*i/14)*.31,.01)) for i in range(14)],'lit',tint('brass',.66),reg='plain',ao=0);add([c+Vector((cos(tau*i/12)*.42,.03+sin(tau*i/12)*.21,.02)) for i in range(12)],'lit',tint('kelp',.56),reg='plain',ao=0)
        for x,y,s,p,v in((-.18,.10,.13,'reef',.5),(.12,.02,.16,'bloom',.62),(.0,.18,.10,'kelp',.7)):add([c+Vector((x+cos(tau*i/8)*s,y+sin(tau*i/8)*s,.03)) for i in range(8)],'lit',tint(p,v),reg='plain',ao=0)
        dot(tuple(c+Vector((.30,.02,.05))),.055)
    if L=='b':
        w=Wall((-1.2,0,-RI),2.4,H);flowerbox(w,1.2,y0-.36,wide=2.1,d=.42,n=16)
    top_cap(L,-S,S,H);outer(-S,-q/RI,H,n=1);outer(q/RI,S,H,n=1)
    lamps((0,2.0,-RI+1.2),2.6,.45)
    done('tower_window_'+L,island='scale node `island`: 1 on the first floor, about .85 less each floor above')
    for nm,sg in(('l',-1),('r',1)):                                    # the wall steps down toward the viewer. l = west side, r = east side
        fresh();rng.seed(ord(L)*7+3);tp=lambda t:H-(H-.62)*smooth(-S*.9,S*.95,t*sg);tq=lambda t:tp(-S+SEG*(min(5,int((t+S)/SEG*6))+.5)/6)-.12
        wallface(L,-S,S,top=tq,seg=1)
        for i in range(6):a,b=-S+SEG*i/6,-S+SEG*(i+1)/6;y=tp((a+b)/2);top_cap(L,a,b,y,1);outer(a,b,y,n=1)
        for i in range(5):                                             # the upright bits between the steps
            t=-S+SEG*(i+1)/6;ya,yb=tp(t-SEG/12),tp(t+SEG/12);lo,hi=min(ya,yb)-.1,max(ya,yb)-.2
            if hi-lo>.05:
                qq=[P(t,lo,.0),P(t,lo,-.85),P(t,hi,-.85),P(t,hi,.0)];nn=(qq[1]-qq[0]).cross(qq[2]-qq[0]);dirn=Vector((cos(t),0,sin(t)))*sg;qq=qq if nn.dot(dirn)>0 else qq[::-1];m,p,v=CAP[L];add(qq,m,tint(p,v-.25),reg='stone')
        done(f'tower_step_{nm}_'+L)
    fresh();rng.seed(ord(L)*7+4);S2=S;wallface(L,-S,S,top=lambda t:.5) if L!='c' else [quad([P(a,.0,.0),P(b,.0,.0),P(b,.5,.0),P(a,.5,.0)],'paint',[tint('plum',.30)]*2+[tint('plum',.44)]*2,reg='slat') for a,b in((-S+SEG*i/5,-S+SEG*(i+1)/5) for i in range(5))]
    top_cap(L,-S,S,.62);outer(-S,S,.62);done('tower_low_'+L)
    # ---------------------------------------------------------------- the stair up: from the east along the wall to the north-east
    fresh();rng.seed(ord(L)*7+5);T0,T1=1.50,.50;ns=15;mt,pl,vv=dict(a=('stone','stone',.78),b=('paint','wood',.62),c=('paint','deep',.44))[L];rgs=dict(a='pave',b='wood',c='pave')[L];post=[]
    for i in range(ns):
        a,b=T0+(T1-T0)*i/ns,T0+(T1-T0)*(i+1)/ns;y=(H+.05)*(i+1)/ns;lo=max(0,y-.62) if i>1 else 0;s=vv+J(.07);d0,d1=.12,1.72;A=[P(b-.004,y,d0),P(a+.004,y,d0),P(a+.004,y,d1),P(b-.004,y,d1)]
        quad(A,mt,[tint(pl,s+.14)]*4,reg=rgs,up=True,along=Vector((sin(a),0,-cos(a))));f=lambda q,c0,c1,o:add(q if (q[1]-q[0]).cross(q[2]-q[0]).dot(o)>0 else q[::-1],mt,[tint(pl,c0)]*2+[tint(pl,c1)]*2 if (q[1]-q[0]).cross(q[2]-q[0]).dot(o)>0 else [tint(pl,c1)]*2+[tint(pl,c0)]*2,reg='stone' if L=='a' else 'wood')
        o=Vector((-sin(a),0,cos(a)));e=Vector((cos(a),0,sin(a)))
        f([P(a,lo,d1),P(b,lo,d1),P(b,y,d1),P(a,y,d1)],s-.42,s+.02,o);f([P(a,max(0,y-H/ns-.02),d0),P(a,max(0,y-H/ns-.02),d1),P(a,y,d1),P(a,y,d0)],s-.30,s-.02,e)
        if L=='c':q=[P(a-.0,y+.004,d0),P(a,y+.004,d1),P(a-.012,y+.004,d1),P(a-.012,y+.004,d0)];quad(q,'paint',tint('brass',.7),reg='plain',up=True)
        if i%3==1:post.append(P((a+b)/2,y,d1-.1))
    for p in post:bar(p,p+UP*.95,.09,v=.55,pal='wood' if L!='c' else 'brass',ends=False,reg='wood' if L!='c' else 'plain');ball(p+UP*1.0,.075,pal='brass',v=.75,n=6,m=4)
    for a,b in zip(post,post[1:]):tube([a+UP*.88,a.lerp(b,.5)+UP*.86,b+UP*.88],.035,mat='cloth' if L=='c' else 'paint',pal='cloth' if L=='c' else 'wood',v=.6,n=5,caps=False)
    a=P(T1-.10,H+.02,.9);lamps((a.x,H+1.0,a.z+.5),2.6,1.3)
    done('tower_up_'+L,angles=[T1,T0],width=1.72)
    # ---------------------------------------------------------------- the stair down: a hole in the west of the floor
    fresh();rng.seed(ord(L)*7+6);a0,a1,d0,d1=HOLE;ns=8;D=2.3
    for i in range(ns):
        a,b=a1+(a0-a1)*i/ns,a1+(a0-a1)*(i+1)/ns;y=-D*(i+.6)/ns;k=.5*(1-i/ns);quad([P(a,y,d0),P(b,y,d0),P(b,y,d1),P(a,y,d1)],mt,tint(pl,(vv+.1)*(.30+.7*(1-i/ns))),reg=rgs,up=True,ao=0);q=[P(b,y,d0),P(b,y,d1),P(b,y-D/ns,d1),P(b,y-D/ns,d0)]
    for d,sd in((d0,1),(d1,-1)):                                         # sides of the hole
        for i in range(4):
            a,b=a0+(a1-a0)*i/4,a0+(a1-a0)*(i+1)/4;q=[P(a,-D-.4,d),P(b,-D-.4,d),P(b,0,d),P(a,0,d)];o=Vector((-sin(a),0,cos(a)))*sd;ok=(q[1]-q[0]).cross(q[2]-q[0]).dot(o)>0;add(q if ok else q[::-1],mt,[tint(pl,.06)]*2+[tint(pl,vv-.2)]*2 if ok else [tint(pl,vv-.2)]*2+[tint(pl,.06)]*2,reg='stone' if L=='a' else 'wood',ao=0)
    q=[P(a0,-D-.4,d0),P(a0,-D-.4,d1),P(a0,0,d1),P(a0,0,d0)];e=Vector((cos(a0),0,sin(a0)));ok=(q[1]-q[0]).cross(q[2]-q[0]).dot(e)>0;add(q if ok else q[::-1],mt,[tint(pl,.05)]*2+[tint(pl,vv-.25)]*2 if ok else [tint(pl,vv-.25)]*2+[tint(pl,.05)]*2,reg='stone',ao=0)
    pts=[P(a1-.02,0,d1+.08)]+[P(a1+(a0-a1)*i/4,0,d1+.08) for i in range(1,5)]+[P(a0-.012,0,(d0+d1)/2),P(a0-.012,0,d0-.05)]
    for p in pts:bar(p,p+UP*.95,.09,v=.55,pal='wood' if L!='c' else 'brass',ends=False,reg='wood' if L!='c' else 'plain');ball(p+UP*1.0,.075,pal='brass',v=.75,n=6,m=4)
    for a,b in zip(pts,pts[1:]):tube([a+UP*.88,a.lerp(b,.5)+UP*.84,b+UP*.88],.035,mat='cloth' if L=='c' else 'paint',pal='cloth' if L=='c' else 'wood',v=.6,n=5,caps=False);tube([a+UP*.45,b+UP*.45],.022,pal='cream',v=.6,n=3,caps=False)
    p=pts[0];lantern((p.x,p.y+1.38,p.z),.7,hang=False,lamp=1.4,r=3)
    done('tower_down_'+L)
    fresh();rng.seed(ord(L)*7+7);n=6
    for i in range(n):
        for u in range(3):a,b=a0+(a1-a0)*i/n,a0+(a1-a0)*(i+1)/n;e0,e1=d0+(d1-d0)*u/3,d0+(d1-d0)*(u+1)/3;quad([P(a+.002,0,e0+.01),P(b-.002,0,e0+.01),P(b-.002,0,e1-.01),P(a+.002,0,e1-.01)],'paint',tint('wood',wood+J(.08)) if L!='c' else tint('deep',.33+J(.05)),reg='wood' if L!='c' else 'pave',up=True,ao=.35)
    done('tower_plug_'+L)
for L in(sys.argv[1] if len(sys.argv)>1 else 'abc'):build(L)
# ---------------------------------------------------------------- clouds under the tower: you are high up
fresh();seed(88);an={}
for i in range(9):
    t=tau*i/9+.3;r=15.5+3*sin(i*2.3);c=(sin(t)*r,-5.5-1.6*(i%3),-cos(t)*r)
    with node(f'cloud{i}',c):
        for k in range(5):q=1.5+J(.5);turn([(-.35*q,.35*q,.20),(-.1*q,.95*q,.30),(.2*q,.92*q,.42),(.5*q,.55*q,.52),(.62*q,.12*q,.56)],mat='lit',pal='pave',n=9,at=(c[0]+(k-2)*1.25,c[1]+.35*sin(k*2),c[2]+J(.7)),squash=.7)
    an[f'cloud{i}']=key(lambda t,i=i:(None,None,(1.6*sin(tau*t+i),.25*sin(tau*2*t+i),0)),24)
for f in faces:f['ao']=0
finish('tower_clouds',ground=False,floor=False,anim={'drift':(40.0,an)},extra=dict(tower=True))
