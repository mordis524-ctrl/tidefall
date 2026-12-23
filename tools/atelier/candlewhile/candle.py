"""The Candlewhile kit: Stairwater's sculpting tools (../redmoon/grand.py) with this land's own pictures, shadows and shapes.
Everything is wood and leans a little: no stone arches here. Files go to assets/models/blender/candlewhile/ (loadPiece('candlewhile/house_a')).
Materials the game may recolor: stone (= painted boards), roof, cloth, flower (leaves), skin (pumpkins). Fixed: trim, wood, rock, brass, straw, glow, iron, words."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'redmoon'))
import grand as g
g.OUT=g.ROOT/'assets/models/blender/candlewhile';g.PREFIX='candle_'
g.SCALE.update(rock=2.6,skin=1.6,straw=.9,words=1,roof=3.0,trim=2.2)
g.SHADE=g.lin([.22,.33,.46]);g.BASE=.80
g.PALETTES=dict(stone=dict(teal='#ffffff',plum='#e0a8d8',ember='#ffc08c',bone='#fff4d6'),roof=dict(plum='#ffffff',teal='#8fd8d4',ember='#ffb088'),cloth=dict(patch='#ffffff',teal='#a8e4e0'),skin=dict(orange='#ffffff',ghost='#d8f0ff',green='#b8e07c'))
from room_kit import *
import grand as g
CREAM=(1.0,.93,.78);NIGHT=(.05,.10,.16);TEAL=(.075,.27,.46);PLUM=(.27,.12,.30);EMBER=(.95,.36,.08);MUST=(.85,.56,.16);BONE=(.92,.86,.70);MOSSY=(.30,.44,.24);BARK=(.42,.34,.38);DARKW=(.40,.38,.46)
CANDLE='#ffb23c';MOONG='#a8f078'
class xf:
    """with xf(f): everything built inside goes through f(point) -> point (lean it, turn it, put it somewhere)."""
    def __init__(s,f):s.f=f
    def __enter__(s):s.n={k:len(v['faces']) for k,v in nodes.items()};s.l=len(LIGHTS)
    def __exit__(s,*a):
        for k,v in nodes.items():
            for i in range(s.n.get(k,0),len(v['faces'])):q=v['faces'][i];v['faces'][i]=(q[0],[V(s.f(p)) for p in q[1]],*q[2:])
            if k not in s.n:v['pivot']=tuple(s.f(V(v['pivot'])))
        for l in LIGHTS[s.l:]:l[:3]=list(s.f(V(l[:3])))
def at(x,y,z,yaw=0,s=1.,roll=0,tip=0):
    R_=Matrix.Rotation(yaw,3,'Y')@Matrix.Rotation(tip,3,'X')@Matrix.Rotation(roll,3,'Z');o=V((x,y,z));return xf(lambda p:o+R_@(V(p)*s))
def two(q,mat,t,uv=None):add(mat,q,uv,t);add(mat,q[::-1],uv[::-1] if uv else None,mul(t,.82))
def crooked(w,h,k=0):
    """The outline of an opening nobody measured."""
    j=[(.02,-.03,.05,.0),(-.04,.03,.0,.06),(.03,.04,-.02,.05)][k%3];return [(-w/2,0),(w/2,j[0]*h),(w/2*(.92+j[1]),h*(1+j[2])),(w*.02,h*1.13),(-w/2*(.96+j[3]),h*(.96-j[2]))]
def win(M,u,v,w=.9,h=1.3,k=0,lit=True,shutter=None,box_=False,out=.12,frame=.13,t=CREAM):
    L=lambda a,b,c=0:M(u+a,v+b,c);p=crooked(w,h,k);c=(0,h*.5)
    for a,b in zip(p,p[1:]+p[:1]):
        uv=[(c[0]/w+.5,c[1]/h/1.13),(a[0]/w+.5,a[1]/h/1.13),(b[0]/w+.5,b[1]/h/1.13)]
        if lit:add('glow',[L(*c,.05),L(*a,.05),L(*b,.05)],[HONEY(*q) for q in uv])
        else:add('trim',[L(*c,.05),L(*a,.05),L(*b,.05)],None,(.03,.07,.12))
    if not lit:[sweep([(*L(a,b,.07),.022),(*L(c_,d,.07),.022)],'wood',4,.8,False) for a,b,c_,d in((0,0,0,h),(-w/2,h*.4,w/2,h*.42))]
    q=inset(p,-frame)
    for i in range(len(p)):j=(i+1)%len(p);prism(L,[p[i],q[i],q[j],p[j]],0,out,'trim',.025,mul(t,1.06 if i%2 else .96))
    prism(L,[(-w/2-.2,-.2),(w/2+.2,-.17),(w/2+.18,-.04),(-w/2-.2,-.06)],0,out+.16,'trim',.03,t)
    if shutter:
        for s in(-1,1):
            a=s*(w/2+frame+.02);b=a+s*w*.46;x0,x1=min(a,b),max(a,b);d=.05*s;prism(L,[(x0,-.02+d),(x1,-.02-d),(x1,h*.97-d),(x0,h*.97+d)],.02,.10,'wood',.02,shutter);cx,cy=(x0+x1)/2,h*.68;n=9;r=w*.11
            P=[(cx+r*cos(tau*i/8),cy+r*sin(tau*i/8)) for i in range(8)];add('glow' if lit else 'trim',[L(*q_,.108) for q_ in P],[PLAIN(.5,.5)]*8 if lit else None,1. if lit else .05)
            for y in(.18,.42):prism(L,rect(x0+.04,h*y,x1-.04,h*y+.07),.10,.13,'wood',.01,mul(shutter,1.4))
    if box_:
        prism(L,rect(-w/2-.1,-.42,w/2+.1,-.16),out,out+.36,'wood',.03,.9)
        for i in range(max(3,int(w*3.6))):card(L((i+.5)/max(3,int(w*3.6))*w*1.15-w*.58,-.08+rng.uniform(-.05,.12),out+.26),M_normal(L)+V((0,.8,0)),.62,rng.choice([2,2,0]),.98)
    if lit:LIGHTS.append([*L(0,h*.45,.75),CANDLE,2.6+w,.9])
def door(M,u,v,w=1.05,h=2.1,k=1,col=EMBER,lit=True):
    L=lambda a,b,c=0:M(u+a,v+b,c);p=crooked(w,h,k);prism(L,p,0,.07,'wood',.03,col)
    for i in(-1,0,1):prism(L,rect(i*w*.29-.012,.06,i*w*.29+.012,h*.96),.07,.075,'iron',0,.7)
    q=inset(p,-.15)
    for i in range(1,len(p)):j=(i+1)%len(p);prism(L,[p[i],q[i],q[j],p[j]],0,.15,'trim',.03,CREAM)
    ball(tuple(L(w*.33,h*.45,.12)),.06,'brass',7,4,1.2);y=h*.66;[prism(L,[(x+.0,y),(x+.13,y+.02),(x+.12,y+.24),(x+.01,y+.22)],.07,.085,'glow',0) for x in(-.14,.02)] if lit else None
    t=np.linspace(.3,tau-.3,9);sweep([(*L(.09*sin(a),h*.52-.09*cos(a),.11),.018) for a in t],'brass',4,1.2)
    if lit:LIGHTS.append([*L(0,h*.6,.8),CANDLE,2.6,.8])
def boards(M,u0,v0,u1,v1,t,step=1.2):grid(M,u0,v0,u1,v1,'stone',step,t)
def gable(M,w,h,v0,t,n=7,curve_=1.25):
    """Pointed end of a bent roof. Returns half width at height v."""
    f=lambda q:w/2*(1-q)**curve_
    for j in range(n):
        a,b=j/n,(j+1)/n;P=[(-f(a),v0+h*a),(f(a),v0+h*a),(f(b),v0+h*b),(-f(b),v0+h*b)];P=P if b<1 else P[:2]+[(0,v0+h)]
        add('stone',[M(*p,0) for p in P],[(p[0]/5,-p[1]/5) for p in P],t)
    return f
def saddle(cx,cz,w,d,y0,h,over=.45,nu=5,nv=8,lift=.35,curve_=1.25,tint=1.,axis='z',ridge=.25,droop=.3):
    """Bent roof over a w x d body whose gable looks along `axis`. Eaves turn up at the ends, the ridge sags like an old horse."""
    W_=w/2+over;Z=d/2+over
    def P(s,a,b):
        q=2*a-1;z=q*Z;x=s*W_*(1-b)**curve_;y=y0-droop*(1-b)**3+h*b+lift*abs(q)**3*(1-b*.4)-ridge*(1-q*q)*b;return (cx+x,y,cz+z) if axis=='z' else (cx+z,y,cz-x)
    for s in(1,-1):tiles((lambda a,b,s=s:P(s,(1-a) if s>0 else a,b)),nu,nv,2*Z,hypot(W_,h),.10,tint=tint)
    for q in(0,1):                                             # barge boards, cream, with a curl at the foot
        for s in(1,-1):
            L=[V(P(s,q,b)) for b in np.linspace(0,1,9)];sweep([(*(p+V((0,.02,0))),.085) for p in L],'trim',5,CREAM);e=L[0];o=V((s,0,0)) if axis=='z' else V((0,0,-s));sweep([(*e,.085),(*(e+o*.16+V((0,-.02,0))),.075),(*(e+o*.24+V((0,.12,0))),.055),(*(e+o*.14+V((0,.2,0))),.02)],'trim',5,CREAM)
    R_=[V(P(1,q,1)) for q in np.linspace(0,1,8)];sweep([(*(p+V((0,.06,0))),.11) for p in R_],'trim',6,mul(PLUM,1.6));return P
def under(cx,cz,w,d,y0,over,drop=.3):
    """Dark boards under the eaves, so that nothing shows through."""
    W_,Z=w/2+over*.9,d/2+over*.9;add('wood',[(cx-W_,y0-drop*.4,cz-Z),(cx+W_,y0-drop*.4,cz-Z),(cx+W_,y0-drop*.4,cz+Z),(cx-W_,y0-drop*.4,cz+Z)],None,(.18,.2,.3))
def chimney(x,z,y0,y1,s=.8,lean=.12,smoke=True):
    n=5
    for i in range(n):a,b=y0+(y1-y0)*i/n,y0+(y1-y0)*(i+1)/n;box((x+lean*sin(i*1.4),a,z),(s*(1.05 if i%2 else .97),(y1-y0)/n+.02,s*.9),'rock',.08*sin(i*2),.05,1.05)
    x+=lean*sin(n*1.4);box((x,y1,z),(s*1.3,.16,s*1.2),'trim',.06,.04,CREAM);[lathe([(.13,0),(.11,.3+.12*i),(.15,.36+.12*i)],'skin',7,(x-.17+.34*i,y1+.16,z),tint=.8) for i in(0,1)];return (x,y1+.7,z)
def post(x,z,y0,y1,r=.08,t=CREAM,curl=True):
    lathe([(r*1.7,y0),(r*1.7,y0+.12),(r,y0+.2),(r*1.25,y0+(y1-y0)*.45),(r*.85,y1-.25),(r*1.5,y1-.08),(r*1.7,y1)],'trim',7,(x,0,z),tint=t)
def lantern(c,s=1.,lit=True,power=1.,radius=None,kind=0,nm=None):
    """Paper lantern: 0 round, 1 tall, 2 moon-shaped. Hangs from c."""
    x,y,z=c;y-=.12*s;pr=[[(.03,0),(.17,-.05),(.25,-.17),(.25,-.29),(.17,-.41),(.05,-.46)],[(.03,0),(.13,-.04),(.16,-.2),(.16,-.4),(.13,-.54),(.04,-.58)],[(.03,0),(.2,-.06),(.3,-.15),(.3,-.22),(.2,-.31),(.04,-.36)]][kind%3];n=9;cl=[GLASS,GLASS,SEA][kind%3]
    sweep([(x,y+.12*s,z,.012),(x,y,z,.012)],'iron',3,1.5,False)
    for j,(a,b) in enumerate(zip(pr,pr[1:])):
        for i in range(n):
            t0,t1=tau*i/n,tau*(i+1)/n;v0,v1=1+a[1]/.6,1+b[1]/.6;q=[(x+b[0]*s*sin(t0),y+b[1]*s,z+b[0]*s*cos(t0)),(x+b[0]*s*sin(t1),y+b[1]*s,z+b[0]*s*cos(t1)),(x+a[0]*s*sin(t1),y+a[1]*s,z+a[0]*s*cos(t1)),(x+a[0]*s*sin(t0),y+a[1]*s,z+a[0]*s*cos(t0))]
            if lit:u0,u1=(.25,.6) if i%2 else (.4,.75);add('glow',q,[cl(u0,v1),cl(u1,v1),cl(u1,v0),cl(u0,v0)])
            else:add('trim',q,None,(.16,.26,.32))
        if 0<j:sweep([(x+a[0]*s*1.02*sin(t),y+a[1]*s,z+a[0]*s*1.02*cos(t),.009*s) for t in np.linspace(0,tau,n+1)],'iron',3,1.2,False)
    lathe([(.06*s,.02*s),(.1*s,0),(.04*s,-.02*s)],'brass',7,(x,y,z));b=pr[-1];sweep([(x,y+b[1]*s,z,.02*s),(x,y+(b[1]-.16)*s,z,.004)],'cloth',4,1.2)
    if lit:LIGHTS.append([x,y-.25*s,z,[CANDLE,CANDLE,MOONG][kind%3],radius or 4.8*s,power])
# ---- pumpkins
def pumpkin(c,r=.5,sq=.78,ribs=9,lean=.0,tint=1.,stem=1.,seed=0,back=1.):
    """Returns S(a,v,o): a point on the skin at angle a (0 = front) and height share v (-1..1), o in front of it."""
    x,y,z=c;h=r*sq
    def S(a,v,o=0.):
        b=v*pi/2*.985;q=cos(b);rib=1-.10*(1-abs(cos(a*ribs/2)))**1.0*q+.02*sin(a*3+seed);dip=.16*r*(max(0,abs(v)-.55)/.45)**2*(1 if v>0 else -.7);R_=(r*rib+o)*(q**.72);return V((x+R_*sin(a)+lean*(v+1)*h,y+h*(1+sin(b))-dip,z+R_*cos(a)))
    nu,nv=ribs*4,9;surf(lambda a,b:S(a*tau,b*2-1),nu,nv,'skin',lambda a,b:(a*3,-b*.8),lambda a,b:mul(tint,(.70+.42*b)*(1.12 if abs(cos(a*tau*ribs/2))>.6 else .84)))
    t=S(0,1);t=V((x+lean*2*h,t.y,z));sweep([(t.x,t.y-.05*r,t.z,.17*r),(t.x+.05*r,t.y+.16*r*stem,t.z,.11*r),(t.x+.2*r,t.y+.34*r*stem,t.z+.03,.09*r),(t.x+.38*r,t.y+.36*r*stem,t.z+.05,.10*r)],'wood',6,(.55,.75,.4));[sweep([(*S(a,.93,.01),.05*r),(*S(a,.6,.02),.012*r)],'wood',4,(.45,.62,.35),False) for a in np.arange(5)*tau/5+.3];return S
def cut(S,P,k=1.,n_=0,inner=(.05,.012,.02)):
    """A hole cut into the skin: dark rim, light behind. P in face space: x -1..1 across, y -1..1 up."""
    A=lambda p,o:S(p[0]*.95,p[1]*.72,o);c=np.mean(P,axis=0);big=[tuple(c+(np.array(p)-c)*1.0+(np.array(p)-c)/(np.linalg.norm(np.array(p)-c)+1e-6)*.045) for p in P];c=tuple(c)
    if area(P)<0:P=P[::-1];big=big[::-1]
    from mathutils.geometry import tessellate_polygon
    for Q,m,o in((big,'trim',.012),(P,'glow',.02)):
        for t in tessellate_polygon([[V((a,b,0)) for a,b in Q]]):
            q=[Q[i] for i in t];q=q if area(q)>0 else q[::-1];f=[A(p,o) for p in q];add(m,f,[PLAIN(.5+p[0]*.4,.6+p[1]*.3) for p in q] if m=='glow' else None,1. if m=='glow' else inner)
def arcline(x,y,w,h,t,n=9):
    """A curved stroke as an outline: middle (x,y), width w, bend h, thickness t."""
    U=[(x+w*(i/(n-1)-.5),y+h*(1-(2*i/(n-1)-1)**2)) for i in range(n)];T_=[t*(.25+.75*sin(pi*(i+.35)/(n-.3))) for i in range(n)];return [(a,b-q) for (a,b),q in zip(U,T_)]+[(a,b+q) for (a,b),q in zip(U[::-1],T_[::-1])]
def blob(x,y,rx,ry,n=10,a0=0):return [(x+rx*cos(a0+tau*i/n),y+ry*sin(a0+tau*i/n)) for i in range(n)]
FACES=('grin','worried','asleep','surprised','old','gap')
def face(S,k):
    """Six people somebody missed today. None of them is meant to scare you."""
    if k=='grin':[cut(S,arcline(q*.38,.20,.36,.17,.10)) for q in(-1,1)];cut(S,arcline(.02,-.28,1.1,-.26,.14));cut(S,blob(0,-.02,.05,.05,6))
    if k=='worried':[cut(S,blob(q*.34,.12,.12,.16)) for q in(-1,1)];[cut(S,[(q*.2,.52),(q*.24,.45),(q*.54,.33),(q*.52,.41)]) for q in(-1,1)];cut(S,arcline(0,-.42,.55,.14,.07))
    if k=='asleep':[cut(S,arcline(q*.36,.18,.36,-.14,.045)) for q in(-1,1)];cut(S,blob(.08,-.38,.10,.08));cut(S,arcline(q:=.0,-.08,.12,-.05,.03,6))
    if k=='surprised':[cut(S,blob(q*.36,.2,.17,.23)) for q in(-1,1)];cut(S,blob(0,-.42,.15,.2));[cut(S,arcline(q*.36,.62,.3,.07,.03,7)) for q in(-1,1)]
    if k=='old':[cut(S,arcline(q*.36,.10,.26,.09,.05)) for q in(-1,1)];[cut(S,arcline(q*.36,.36,.44,.10,.085)) for q in(-1,1)];cut(S,arcline(0,-.36,.8,-.10,.05));[cut(S,arcline(q*.27,-.16,.42,-.10*1,.06,7)) for q in(-1,1)]
    if k=='gap':
        [cut(S,blob(q*.34,.16,.13,.13,8)) for q in(-1,1)];[cut(S,P) for P in([(-.52,-.16),(-.10,-.24),(-.10,-.52),(-.36,-.42)],[(.10,-.24),(.52,-.16),(.36,-.42),(.10,-.52)])];cut(S,blob(.02,-.04,.04,.05,6))
def leaves(x,z,r,n,y=0.,s0=.4,s1=.7,sq=1.,cx=None):
    for i in range(n):a=rng.uniform(0,tau);q=r*sqrt(rng.random());card((x+q*sin(a),y+.02+.003*(i%9),z+q*sq*cos(a)),(rng.uniform(-.12,.12),1,rng.uniform(0,.15)),rng.uniform(s0,s1),0,rng.uniform(.72,1.0),rng.uniform(0,6))
def ember(c,r,n,size=1.,low=.62,top=1.05):
    """A clump of ember leaves only: dark and red underneath, candle yellow on top."""
    c=V(c);r=V(r)
    for i in range(n):
        z=1-1.45*(i+.5)/n;a=i*2.39996+rng.uniform(-.2,.2);q=sqrt(max(0,1-z*z));d=V((q*cos(a),z,q*sin(a)));p=c+V((d.x*r.x,d.y*r.y,d.z*r.z))*rng.uniform(.72,1.02);k=low+(top-low)*min(1,max(0,.5+.45*d.y+.18*d.z+rng.uniform(-.12,.12)))
        card(p,d+V((0,.55,.3)),size*rng.uniform(.85,1.2),0 if i%6 else 3,(k,k*(.80+.22*k),k*.95))
