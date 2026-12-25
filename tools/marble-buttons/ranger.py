"""The Ranger's four buttons. python3 ranger.py piercingshot,arrowrain,quickstep,starvolley 1024 56   then marble.py as in the README."""
from mage import *
W=GLOW['ranger'];LEAF=['#0f3a1e','#23702a','#54ac30','#a4de4c','#f0ffb0'];WOOD=['#2a1220','#5e2c20','#9a5628','#d08f44','#f4cf86']
def wood(at=(0,0),halo='#5a9a2a',hk=.50,hr=.9):back('#1f4636','#112a2c','#07101a',halo,at,hk,hr)
def smooth(P,n):
    P=[Vector(p) for p in P]
    def cr(t):
        t=float(t)*(len(P)-1);i=min(int(t),len(P)-2);f=t-i;a,b,c,d=(P[max(0,min(len(P)-1,i+q))] for q in (-1,0,1,2));return b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)))
    return [cr(t) for t in np.linspace(0,1,n)]
def leafshape(name,path,wid,mat,line=.013,h=.03,fold=.10):
    """a leaf: two halves that tilt up from a middle rib"""
    P=smooth(path,28);return blade(name,P,lambda t:wid*(S(PI*min(1,t**.72))**.85)+.002,h,mat,sec=[(-1,.55),(-.5,.95),(-.06,.25),(.06,.25),(.5,.95),(1,.55),(.5,.1),(0,-.5),(-.5,.1)],thin=.05,line=line)
def arrow(a,b,s=1.,z0=0.,z1=0.,head=True,fl='g'):
    """a long slim arrow from its nock a to its tip b"""
    a=Vector((*a,z0));b=Vector((*b,z1));d=(b-a).normalized();x=d.cross(Vector((0,0,1))).normalized();L=(b-a).length
    w=paint('shaft',WOOD,.55,noise=.12,scale=9,self=.34,lift=.08);g=paint('gold',GOLD,.28,.35,edge='#fff6cf',noise=.05)
    st=paint('steel',STEEL,.28,.2,edge='#ffffff',noise=.03,band=.14,lift=.08,self=.32,rim='#c8ff8a');fe=paint('feather',['#2f7a1c','#6cba28','#a8e63c','#dcfc70','#ffffdc'],.6,noise=.08,scale=8,self=.42,lift=.05,edge='#f6ffd0',rim='#f0ffb0')
    tube('shaft',[a,b-d*.26*s],[.026*s]*2,w,14,line=.012)
    if head:
        hl=.32*s;P=[b-d*hl*(1-t) for t in np.linspace(0,1,14).tolist()]
        blade('head',P,lambda t:(.030+.066*(t/.22) if t<.22 else .096*(1-(t-.22)/.78)**.85)*s+.0015,.045*s,st,sec=FULLER,thin=.05,line=.014)
        tube('sock',[b-d*(hl+.05*s),b-d*(hl-.03*s)],[.040*s,.036*s],g,14,line=.010)
    for q in (1,-1):                       # feathers: each vane slants back
        for i in range(5):
            o=a+d*(.05+.052*i)*s;p=[o+x*q*.02*s,o+x*q*.075*s-d*.035*s,o+x*q*.115*s-d*.10*s]
            blade(f'v{q}{i}',p,lambda t:.040*s*(1-.55*t),.016,fe,line=.010)
    tube('nock',[a-d*.02*s,a+d*.03*s],[.034*s]*2,g,12,line=.010)
    return a,b,d,x
def streak(name,a,b,wd,z,cols=W,seed=0,s=1.05,dens=.9):
    a=Vector((*a,z));b=Vector((*b,z));x=(b-a).normalized().cross(Vector((0,0,1)))
    return sweep(name,lambda u,v:a.lerp(b,u)+x*(v-.5)*wd*(.25+.75*u),cols,strength=s,streak=5,seed=seed,fade=(0,.55,.95,1.02),hard=.18,n=60,dens=dens)
def piercingshot():
    studio('#c8ff7a');wood((.25,.25),'#8fc832',.60,.80)
    a=(-.75,-.61);b=(.665,.555);D=Vector((b[0]-a[0],b[1]-a[1],0)).normalized()
    ax=Vector((D.x*.62,D.y*.62,.78)).normalized();c=Vector((-.12,-.06,-.08));u=ax.cross(Vector((0,0,1))).normalized();v_=ax.cross(u)
    wd=paint('planks',WOOD,.6,noise=.14,scale=6,stretch=(1,5,1),self=.30,lift=.0);wd2=paint('planks2',WOOD,.6,noise=.14,scale=6,stretch=(1,5,1),self=.24,lift=-.12);ir=paint('iron',STEEL,.35,.3,noise=.05,edge='#ffffff',self=.24,lift=-.03)
    R=.455
    # a round shield of planks, burst open in the middle
    for i in range(6):
        y0=-R+i*R/3+.006;y1=y0+R/3-.012;pts=[]
        for y in np.linspace(y0,y1,8):pts.append((math.sqrt(max(0,R*R-y*y)),y))
        for y in np.linspace(y1,y0,8):pts.append((-math.sqrt(max(0,R*R-y*y)),y))
        n=len(pts);V=[c+v_*p[0]+u*p[1]+ax*h for h in (-.03,.03) for p in pts];obj(f'pl{i}',V,[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(k,(k+1)%n,n+(k+1)%n,n+k) for k in range(n)],wd if i%2 else wd2,line=.010,bevel=.008)
    tube('rim',[c+(v_*C(t)+u*S(t))*R for t in np.linspace(0,2*PI,73).tolist()],.050,ir,14,caps=False,line=.015)
    for i in range(8):t=2*PI*i/8+.2;ball(f'riv{i}',c+(v_*C(t)+u*S(t))*R+ax*.05,.026,paint('gold',GOLD,.28,.35,edge='#fff6cf',noise=.05),line=.008)
    dark=glow('dark','#120812',1.);k=18;rg=np.random.default_rng(2);pts=[c+ax*.036+(v_*C(2*PI*i/k)+u*S(2*PI*i/k))*(.18 if i%2 else .11)*rg.uniform(.85,1.15) for i in range(k)];obj('hole',pts,[tuple(range(k))],dark,line=0)
    for i in range(9):                     # splinters thrown forward
        t=2*PI*i/9+.3;r=(v_*C(t)+u*S(t));crystal(f'spl{i}',c+ax*.05+r*.13,r*.9+ax*.55+D*.35,.20+.06*(i%3),.034,wd,i,.010)
    # the arrow: tail behind the shield, front half through it
    arrow(a,(b[0],b[1]),1.50,-.62,.62)
    streak('st',(-.10,-.04),(.66,.55),.34,.02,('#ffffff','#e0ffa0','#8fd84a'),2,1.05,.95)
    shards([((px,py,.7),(dx,dy,0),l,.024) for px,py,dx,dy,l in ((.42,-.10,.8,-.3,.15),(.18,.52,.1,1,.14),(.60,.14,1,.1,.13),(.30,-.42,.5,-.8,.12),(-.12,.66,-.3,1,.11))],glow('sp',W[0],1.3))
def arrowrain():
    studio('#c8ff7a');back('#17404a','#0c2030','#060c18','#7ab82e',(.0,-.60),.65,.70)
    dx=.16                                    # they lean a little, tips down
    for i,(x,y,L,s,z) in enumerate(((.46,-.24,.80,1.16,-.25),(-.50,-.36,.80,1.16,-.05),(.0,-.72,1.10,1.50,.25))):
        a=(x+dx*L,y+L);arrow(a,(x,y),s,z,z)
        streak(f't{i}',(x+dx*L*1.25+.02,y+L*1.25),(x+dx*.36,y+.30),.30,z-.12,('#ffffff','#e0ffa0','#8fd84a'),i,1.0,.80)
    def ring(r0,wd,cx,cy,z):return lambda u,v:(cx+(r0+wd*v)*C(2*PI*u),cy+(r0+wd*v)*S(2*PI*u)*.32,z)
    sweep('g1',ring(.24,.10,.0,-.72,-.1),W,strength=1.1,streak=2,fade=(-2,-1,2,3),hard=.25,m=8)
    sweep('g2',ring(.46,.07,.0,-.72,-.2),(W[1],W[2],'#2f7a2a'),strength=.9,streak=2,fade=(-2,-1,2,3),hard=.25,m=8,dens=.75)
    shards([((px,py,.4),(ddx,dy,0),l,.022) for px,py,ddx,dy,l in ((-.28,-.60,-.8,.7,.14),(.28,-.60,.8,.7,.14))],glow('sp',W[0],1.3))
def quickstep():
    studio('#c8ff7a');back('#17404a','#0c2030','#060c18','#1f6a5a',(.05,.0),.45,.95)
    lf=paint('leaf',['#3f8a1e','#7cc428','#b8ec3e','#e8ff7a','#ffffdc'],.45,noise=.06,scale=6,edge='#ffffe0',rim='#f0ffb0',self=.42,lift=.06)
    # one broad leaf, tipped forward, with a rib and side veins
    path=[(-.38,-.40,.05),(-.12,-.18,.12),(.18,.12,.16),(.56,.52,.10)];P=smooth(path,40)
    def wid(t):return .315*(S(PI*t**.62)**.78)*(1-.0*t)+.003
    v=[];f=[];m=16
    for i,p in enumerate(P):
        t=i/39;d=(P[min(39,i+1)]-P[max(0,i-1)]).normalized();x=d.cross(Vector((0,0,1))).normalized();tooth=1+.05*abs(((t*9)%1)*2-1)*(0<t<1)
        for j in range(m+1):
            q=j/m*2-1;v.append(p+x*q*wid(t)*tooth+d*(-.0)+Vector((0,0,.12*abs(q)**1.2-.05*abs(q)**3+.018*C(t*9*2*PI+abs(q)*5)*abs(q))))
    for i in range(39):
        for j in range(m):a=i*(m+1)+j;f.append((a,a+1,a+m+2,a+m+1))
    n=len(v);back_=[Vector(p)-Vector((0,0,.03)) for p in v];F=f+[tuple(n+q for q in g[::-1]) for g in f]
    ed=[i*(m+1) for i in range(40)]+[39*(m+1)+j for j in range(1,m+1)]+[i*(m+1)+m for i in range(38,-1,-1)]+[j for j in range(m-1,0,-1)]
    F+=[(ed[i],ed[(i+1)%len(ed)],n+ed[(i+1)%len(ed)],n+ed[i]) for i in range(len(ed))];obj('leaf',v+back_,F,lf,True,line=.018)
    rib=paint('rib',['#2f7a1c','#4f9a22','#7cc42e','#b4e24e','#e8ffa0'],.5,self=.36,noise=.04)
    tube('rib',[Vector((-.62,-.60,.02))]+[p+Vector((0,0,.03)) for p in P[:37]],[.034]+[.030*(1-.8*i/36) for i in range(37)],rib,12,line=.010)
    for i in range(1,8):
        t=i/9.5+.04;k_=int(t*39);p=P[k_];d=(P[k_+1]-P[k_]).normalized();x=d.cross(Vector((0,0,1))).normalized()
        for q in (1,-1):
            w=wid(t)*.80;tube(f'vn{i}{q}',[p+Vector((0,0,.03)),p+x*q*w*.55+d*w*.32+Vector((0,0,.095)),p+x*q*w+d*w*.72+Vector((0,0,.125))],[.012,.009,.002],rib,8,line=0)
    # gusts: long lines of wind that end in a curl
    def gust(pts,wd,z,seed,name):
        G=smooth([(x,y,z) for x,y in pts],140)
        def fn(u,v):
            i=min(138,int(u*139));p=G[i].lerp(G[i+1],u*139-i);d=(G[i+1]-G[i]).normalized();x=d.cross(Vector((0,0,1)));return p+x*(v-.5)*wd*(.35+.65*S(PI*min(1,u*1.02))**.7)
        sweep(name,fn,('#ffffff','#e6fff2','#7fd8b8'),strength=1.05,streak=3,seed=seed,fade=(0,.25,.95,1.02),hard=.16,n=200,dens=.95)
    gust(((-.92,.02),(-.55,.10),(-.22,.36),(.06,.62),(.02,.80),(-.16,.76),(-.12,.62)),.085,-.2,1,'g1')
    gust(((-.90,-.26),(-.50,-.12),(.05,-.34),(.52,-.30),(.76,-.08),(.64,.10),(.50,.0),(.58,-.09)),.10,.42,2,'g2')
    gust(((-.60,-.72),(-.18,-.58),(.26,-.66),(.52,-.58),(.54,-.44),(.42,-.44)),.075,.42,3,'g3')
    shards([((px,py,.5),(1,.5,0),l,.020) for px,py,l in ((.74,.32,.12),(-.70,-.44,.13),(.30,.76,.11))],glow('sp',W[0],1.3))
def starvolley():
    studio('#d8ff9a');wood((.30,.25),'#a8c83a',.60,.85)
    a=math.radians(42);d=Vector((C(a),S(a),0));x=Vector((-S(a),C(a),0));c=Vector((-.02,-.02,.0))
    bw=paint('bow',WOOD,.45,noise=.12,scale=8,self=.34,lift=.06,rim='#f0ffb0');g=paint('gold',GOLD,.28,.35,edge='#fff6cf',noise=.05);gr=paint('grip',LEAF,.6,noise=.12,scale=12,self=.32)
    # the bow, bent hard: belly toward the target, tips curling forward again
    H=[(.30,.0),(.27,.20),(.15,.42),(-.07,.62),(-.20,.72),(-.22,.82),(-.14,.88)]
    for q in (1,-1):
        P=smooth([c+d*u+x*w*q for u,w in H],40);tube(f'limb{q}',P,[.058*(1-.62*(i/39))+.004 for i in range(40)],bw,16,line=.017)
        tube(f'cap{q}',[P[31],P[34]],[.040,.036],g,14,line=.010);tube(f'r{q}',[P[9],P[12]],[.066,.064],g,14,line=.011);e=P[33]
        tube(f'str{q}',[e,c-d*.56+Vector((0,0,.05))],[.0095]*2,glow('string','#f8ffe0',1.1),8,line=.007)
    tube('hold',[c+d*.302+x*t for t in (-.12,0,.12)],[.066,.070,.066],gr,16,line=.014)
    # the arrow, with a star for a head
    e=c+d*.62;arrow(tuple((c-d*.60)[:2]),tuple(e[:2]),1.,.10,.10,head=False)
    p=[];sc=c+d*.70
    for i in range(10):r=.265 if i%2==0 else .118;t=PI*i/5+a;p.append((sc.x+r*C(t),sc.y+r*S(t)))
    n=10;V=[(px,py,.10) for px,py in p]+[(sc.x,sc.y,.26),(sc.x,sc.y,-.02)];F=[(i,(i+1)%n,n) for i in range(n)]+[((i+1)%n,i,n+1) for i in range(n)]
    obj('star',V,F,paint('star',['#c8601a','#f0941e','#ffc02e','#ffdf6a','#fff6c0'],.25,noise=.02,edge='#ffffff',self=.50,lift=.02,rim='#fff6c0'),line=.018)
    for i,(o,w_) in enumerate(((.20,.055),(-.20,.055),(.0,.10))):
        q=c+d*-.05+x*o*1.0;t=c+d*.62+x*o*.55;streak(f's{i}',tuple(q[:2]),tuple(t[:2]),w_,-.12,('#fffbe0','#ffe07a','#b8d84a'),i,1.,.75)
    shards([((px,py,.4),(dx,dy,0),l,.022) for px,py,dx,dy,l in ((.80,.28,1,-.2,.13),(.34,.82,-.1,1,.13),(-.60,-.20,1,.9,.10),(.10,-.72,1,.9,.10))],glow('sp','#fff6c0',1.3))
if __name__=='__main__':run(globals())
