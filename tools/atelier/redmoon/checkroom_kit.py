"""Parts shared by every chamber of "Just for Now", the checkroom under the market (docs/design/redmoon-dungeon.md).
Sizes, gates, hooks, loads and props are read from js/data/dungeons/checkroom.js, so the pictures and the rules can't drift apart.
The only red thing down here is the rope (material `cloth`). Everything else: brown, brass, deep green, dust.

Moving parts are nodes, moved by the game (js/kit/checkroom.js does it): gate_<id>, load_<id>, cord_<id>, wall_<id>, rope_<hook>_tight / rope_<hook>_slack, lamp<n>_on.
"""
import subprocess
from room import *
ROOT=Path(__file__).resolve().parents[3]
DATA={r['id']:r for r in json.loads(subprocess.check_output(['node','--input-type=module','-e',f"import {{ROOMS}} from '{ROOT}/js/data/dungeons/checkroom.js';console.log(JSON.stringify(ROOMS))"]))}
H=4.2                                                                  # north wall
CLOTHS=[('leaf',.30),('leaf',.38),('sea',.42),('plum',.42),('wood',.46),('wood',.6),('brass',.5),('cream',.62),('deep',.5),('iron',.5)]
LEATHER=[('oak',.36),('oak',.5),('wood',.56),('wood',.66),('leaf',.26),('leaf',.34),('sea',.36),('plum',.36),('cream',.52),('iron',.4),('brass',.42),('oak',.62)]
pick=lambda l:l[rng.randrange(len(l))]
def cut(P,z0,z1,mat='paint',pal='wood',v=.5,reg='plain',rim=None,back=False):
    """A shape cut out of a board: P = outline (x, y) seen from the front, z0 back, z1 front."""
    if sum(a[0]*b[1]-b[0]*a[1] for a,b in zip(P,P[1:]+P[:1]))<0:P=P[::-1]
    lo=min(p[1] for p in P);hi=max(p[1] for p in P);t=lambda p:tint(pal,v-.08+.16*(p[1]-lo)/max(hi-lo,.01))
    for tr in tessellate_polygon([[Vector((x,y,0)) for x,y in P]]):
        q=[P[i] for i in tr]
        if (q[1][0]-q[0][0])*(q[2][1]-q[0][1])-(q[2][0]-q[0][0])*(q[1][1]-q[0][1])<0:q=q[::-1]
        add([(*p,z1) for p in q],mat,[t(p) for p in q],reg=reg,along=(1,0,0))
        if back:add([(*p,z0) for p in q[::-1]],mat,tint(pal,v-.2),reg=reg)
    if z1-z0>.004:
        for a,b in zip(P,P[1:]+P[:1]):up=-(b[0]-a[0])/max(1e-6,math.dist(a,b));add([(*a,z0),(*b,z0),(*b,z1),(*a,z1)],mat,tint(rim or pal,v-.14+.22*up),reg=reg)
def rect(x0,x1,y0,y1,z,mat,pal,v,reg='plain'):add([(x0,y0,z),(x1,y0,z),(x1,y1,z),(x0,y1,z)],mat,[tint(pal,v-.06)]*2+[tint(pal,v+.04)]*2,reg=reg)
def oval(cx,cy,rx,ry,n=10,a0=0):return [(cx+cos(a0+tau*i/n)*rx,cy+sin(a0+tau*i/n)*ry) for i in range(n)]
def tag(p,s=1,l=.16,mark=True):
    """A number tag on a string, hanging from p, swinging. The number is a few strokes, never real figures."""
    x,y,z=p;w=.055*s;h=.17*s;t=J(.35);c,q=cos(t),sin(t);P=lambda a,b,e=0:(x+a*c+e*q,y-l-b,z+a*q*-1+e*c)
    col=tint('cream',.86+J(.08));W=lambda *b:[min(1,(l+k)/(l+h))*.9 for k in b]
    add([P(-.006,0),P(.006,0),(x+.006,y,z),(x-.006,y,z)],'sway',tint('cream',.5),reg='plain',sw=[*W(0,0),0,0],ao=.3)
    add([P(-w,h),P(w,h),P(w,.03*s),P(w*.45,0),P(-w*.45,0),P(-w,.03*s)],'sway',[col*.9]*2+[col]*4,reg='plain',sw=W(h,h,.03,0,0,.03),ao=.3)
    if mark:
        for i in range(rng.choice([1,2,2,3])):a=-w*.62+i*w*.5;add([P(a,h*.78,.004),P(a+w*.28,h*.78,.004),P(a+w*.34,h*.36,.004),P(a+w*.08,h*.36,.004)],'sway',tint('deep',.2),reg='plain',sw=W(h*.78,h*.78,h*.36,h*.36),ao=.3)
# Things on the boards are small on the screen: they're built with fewer sides (FINE[0] < 1) than the ones on top of a shelf.
FINE=[1.0];_ball,_tube,_turn=ball,tube,turn
def ball(at,r,mat='paint',pal='brass',v=.6,n=8,m=5,**k):q=FINE[0];_ball(at,r,mat,pal,v,max(4,round(n*q)),max(2 if q<1 and n<8 else 3,round(m*q)) if m>2 else m,**k)
def tube(path,r,mat='paint',pal='iron',v=.5,n=5,**k):
    if FINE[0]<1:n=3;path=path[::2]+([path[-1]] if len(path)%2==0 else []) if len(path)>7 else path
    _tube(path,r,mat,pal,v,n,**k)
def turn(prof,mat='paint',pal='brass',n=10,**k):_turn(prof,mat,pal,max(5,round(n*FINE[0])),**k)
# ---------------------------------------------------------------- luggage
def case(w=.7,h=.45,d=.22,pal='wood',v=.5,straps=True,label=True,back=False):
    rock((0,0,0),(w,h,d),'paint',pal,v,.03,reg='plain',jit=.004,sides='nsew' if back else 'sew');zf=d/2+.006;m='brass' if pal!='brass' else 'wood'
    if straps:
        for x in(-w*.29,w*.29):
            k=.028;sp,sv=('iron',.26) if v>.42 else ('cream',.46);add([(x-k,.02,zf),(x+k,.02,zf),(x+k,h-.02,zf),(x-k,h-.02,zf)],'paint',tint(sp,sv),reg='plain');add([(x-k,h+.006,zf-.02),(x+k,h+.006,zf-.02),(x+k,h+.006,-d/2+.02),(x-k,h+.006,-d/2+.02)],'paint',tint(sp,sv+.14),reg='plain');rect(x-k*.8,x+k*.8,h*.62,h*.62+.05,zf+.006,'paint',m,.76)
    else:
        for sx in(-1,1):
            for y0,y1 in((.0,.09),(h-.09,h)):rect(*sorted((sx*w/2,sx*(w/2-.09))),y0+.004,y1-.004,zf,'paint',m,.66)
    if label and rng.random()<.8:a,b=J(w*.12),h*rng.uniform(.25,.55);p,q=pick([('mint',.7),('cream',.86),('sea',.6),('brass',.72),('leaf',.6)]);rect(a-.07,a+.07,b-.05,b+.05,zf+.008,'paint',p,q)
    tube([(-w*.13,h,0),(-w*.1,h+.06,0),(w*.1,h+.06,0),(w*.13,h,0)],.016,pal='wood',v=.34,n=3,caps=False)
def stack(n=3,w=.75,d=.42,back=False):
    y=0
    for i in range(n):
        p,v=pick(LEATHER);h=rng.uniform(.15,.23);ww=w*(1-.09*i)*rng.uniform(.92,1.05)
        with place((J(.03),y,J(.02)),turn=J(.10)):
            rock((0,0,0),(ww,h,d),'paint',p,v,.028,reg='plain',jit=.004,sides='nsew' if back else 'sew');zf=d/2+.006
            for x in(-ww*.3,ww*.3):rect(x-.025,x+.025,.012,h-.012,zf,'paint','iron' if v>.42 else 'cream',.3);add([(x-.025,h+.005,zf-.02),(x+.025,h+.005,zf-.02),(x+.025,h+.005,-d/2+.02),(x-.025,h+.005,-d/2+.02)],'paint',tint('iron' if v>.42 else 'cream',.42),reg='plain')
            tube([(-.09,h*.5,zf),(-.06,h*.42,zf+.05),(.06,h*.42,zf+.05),(.09,h*.5,zf)],.014,pal='brass',v=.6,n=3,caps=False)
        y+=h
    return y
def trunk(w=.95,h=.42,d=.5,pal='wood',v=.44,lid=True):
    rock((0,0,0),(w,h,d),'paint',pal,v,.02,reg='wood',jit=.004,along=(1,0,0));n=5
    if lid:loft([[((x,h+sin(pi*k/n)*d*.30,cos(pi*k/n)*d/2),tint(pal,v+.02+.24*sin(pi*k/n+.3))) for k in range(n+1)] for x in(-w/2,-w*.2,w*.2,w/2)],'paint','wood',(True,True),sm=False,close=False)
    for x in(-w*.38,0,w*.38):
        rect(x-.035,x+.035,.01,h,d/2+.008,'paint','brass',.5)
        if lid:
            for k in range(n):a,b=pi*k/n,pi*(k+1)/n;q=lambda t:(h+sin(t)*(d*.30+.008),cos(t)*(d/2+.008));(y0,z0),(y1,z1)=q(a),q(b);add([(x-.035,y0,z0),(x+.035,y0,z0),(x+.035,y1,z1),(x-.035,y1,z1)],'paint',tint('brass',.5+.24*sin((a+b)/2)),reg='plain')
    rect(-.07,.07,h-.12,h+.03,d/2+.016,'paint','brass',.76);[tube([(sx*w/2,h*.62,-.09),(sx*(w/2+.05),h*.5,0),(sx*w/2,h*.62,.09)],.016,pal='iron',v=.5,n=3,caps=False) for sx in(-1,1)]
def hatbox():
    p,v=pick(CLOTHS);r=rng.uniform(.19,.25);h=rng.uniform(.2,.28);turn([(0,r,v-.14),(h*.72,r,v+.02),(h*.73,r*1.06,v-.06),(h,r*1.06,v+.14)],pal=p,n=10,reg='cloth');zz=r*1.07
    for a in(0,pi/2):c,s=cos(a),sin(a);add([(-c*zz-s*.02,h+.006,-s*zz+c*.02),(-c*zz+s*.02,h+.006,-s*zz-c*.02),(c*zz+s*.02,h+.006,s*zz-c*.02),(c*zz-s*.02,h+.006,s*zz+c*.02)][::-1],'paint',tint('cream',.86),reg='plain')
    for sd in(-1,1):add([(0,h+.02,0),(sd*.11,h+.07,.05),(sd*.12,h+.05,-.05)][::sd],'paint',tint('cream',.92),reg='plain')
def parcel():
    w,h,d=rng.uniform(.3,.5),rng.uniform(.18,.34),.32;rock((0,0,0),(w,h,d),'paint',pick(['cream','wood']),.58+J(.06),.02,reg='plain',jit=.01,sides='sew');z=d/2+.008;x=J(.05);rect(x-.012,x+.012,0,h,z,'paint','leaf',.3);rect(-w/2,w/2,h*.5-.012,h*.5+.012,z,'paint','leaf',.3);add([(x-.012,h+.008,d/2),(x+.012,h+.008,d/2),(x+.012,h+.008,-d/2),(x-.012,h+.008,-d/2)],'paint',tint('leaf',.4),reg='plain')
def books_():
    y=0
    for i in range(rng.randint(3,5)):
        w,h,d=rng.uniform(.3,.42),rng.uniform(.045,.08),.27;p,v=pick(CLOTHS)
        with place((J(.02),y,0),turn=J(.12)):rock((0,0,0),(w,h,d),'paint',p,v,.006,reg='plain',jit=.002,sides='sew');rect(-w/2+.03,w/2-.004,.01,h-.01,d/2+.003,'paint','cream',.76)
        y+=h
def cage(s=1,bird=True,open_=False,pal='brass',door=True):
    turn([(0,.22*s,.4),(.04*s,.24*s,.62),(.06*s,.21*s,.5)],pal=pal,n=9);n=9
    for i in range(n):a=tau*i/n;P=[(sin(a)*.215*s,.05*s,cos(a)*.215*s),(sin(a)*.215*s,.36*s,cos(a)*.215*s),(sin(a)*.12*s,.50*s,cos(a)*.12*s),(0,.54*s,0)];tube(P,.009*s,pal=pal,v=.62,n=3,caps=False)
    tube([(sin(tau*i/9)*.217*s,.30*s,cos(tau*i/9)*.217*s) for i in range(10)],.009*s,pal=pal,v=.6,n=3,caps=False);ball((0,.56*s,0),.03*s,pal=pal,v=.75,n=5,m=3)
    if bird:c=pick([('brass',.76),('sea',.62),('mint',.7),('cream',.9)]);ball((0,.17*s,.02),(.05*s,.055*s,.075*s),pal=c[0],v=c[1],n=7,m=4);ball((0,.235*s,.07*s),.036*s,pal=c[0],v=c[1]+.06,n=6,m=4);add([(-.012*s,.235*s,.1*s),(.012*s,.235*s,.1*s),(0,.228*s,.135*s)],'paint',tint('brass',.7),reg='plain')
def cello():
    B=[(-.02,0),(-.2,.03),(-.27,.16),(-.24,.3),(-.155,.38),(-.15,.45),(-.2,.52),(-.2,.63),(-.12,.71),(-.035,.72)];P=B+[(-x,y) for x,y in B[::-1]]
    cut(P,-.09,.07,pal='wood',v=.6,reg='wood',rim='wood');cut([(-.03,.42),(.03,.42),(.025,1.1),(-.025,1.1)],.07,.1,pal='iron',v=.3);ball((0,1.15,.05),(.035,.06,.05),pal='wood',v=.5,n=6,m=4)
    for sd in(-1,1):cut([(sd*.1,.28),(sd*.115,.28),(sd*.1,.42),(sd*.085,.42)],.07,.074,pal='iron',v=.05);[tube([(sd*.02,1.06+.06*k,.05),(sd*.08,1.07+.06*k,.05)],.01,pal='wood',v=.4,n=3) for k in(0,1)]
    cut([(-.06,.3),(.06,.3),(.05,.34),(-.05,.34)],.07,.11,pal='cream',v=.8);cut([(-.04,.05),(.04,.05),(.03,.24),(-.03,.24)],.07,.09,pal='iron',v=.3);[tube([(x,.2,.095),(x,1.08,.105)],.004,pal='cream',v=.95,n=3,caps=False) for x in(-.018,0,.018)]
def umbrella(p,q,pal,v,open_=False):
    p,q=Vector(p),Vector(q);d=q-p;tube([(*p,.008),(*p.lerp(q,.12),.03),(*p.lerp(q,.6),.045),(*p.lerp(q,.66),.012),(*p.lerp(q,.9),.012)],.02,pal=pal,v=v,n=5,reg='cloth');e=p.lerp(q,.9);s=Vector((d.z,0,-d.x));s=(s.normalized() if s.length>.05 else Vector((1,0,0)))*.05;u=d.normalized()*.06;tube([e,e+u,e+u*1.5+s,e+u+s*2,e+u*.3+s*2],.014,pal='wood',v=.62,n=4)
def umbrellas_():
    for i in range(3):p,v=pick(CLOTHS[:8]);umbrella((-.12+.12*i+J(.03),.0,.03),(-.2+.2*i+J(.06),.78+J(.08),-.1),p,v)
def sled():
    for sd in(-1,1):tube([(-.42,.05,sd*.14),(.2,.03,sd*.14),(.4,.08,sd*.14),(.5,.22,sd*.13),(.44,.3,sd*.12)],.022,pal='iron',v=.55,n=4)
    for i in range(3):bar((-.4,.2,-.13+.13*i),(.34,.2,-.13+.13*i),.11,.03,v=.62+J(.05))
    for x in(-.25,.2):bar((x,.17,-.16),(x,.17,.16),.05,.04,v=.45);[bar((x,.05,sd*.14),(x,.17,sd*.13),.035,v=.45,ends=False) for sd in(-1,1)]
    tube([(.44,.3,-.12),(.55,.34,0),(.44,.3,.12)],.012,pal='cream',v=.7,n=3,caps=False)
def dress():
    """A wedding dress in a box. The lid doesn't close any more."""
    rock((0,0,0),(.95,.2,.5),'paint','cream',.6,.02,reg='plain',jit=.004)
    with place((-.3,.16,-.2),turn=.12,tilt=(-.5,.05)):rock((0,0,0),(1.0,.07,.52),'paint','cream',.72,.02,reg='plain',jit=.004)
    for i in range(7):
        x=-.4+.13*i;q=lambda t,k:(x+k*.13+.02*sin(i*2+t*4),[.2,.27,.25,.12,.0][t]+.03*sin(i*1.9+k*2.2),[-.1,.05,.26,.33,.42][t]+.02*sin(i*3+k*2.2))
        for t in range(4):add([q(t+1,0),q(t+1,1),q(t,1),q(t,0)],'paint',[tint('tint',.86+.10*(i%2)-.05*t)]*2+[tint('tint',.95)]*2,reg='cloth',sm=True)
        ball((x+.065,.02,.43),(.04,.03,.03),pal='tint',v=.98,n=5,m=3)
    for x in(.1,.2,.3):ball((x,.29,.05),.035,pal='tint',v=1,n=6,m=3)
def globe():turn([(0,.13,.4),(.03,.11,.55),(.06,.03,.5),(.14,.025,.6)],n=9);ball((0,.32,0),.165,pal='sea',v=.6,n=11,m=7);[ball((x,y,z),(a,b,.03),pal='leaf',v=.6,n=6,m=3) for x,y,z,a,b in((-.06,.36,.13,.06,.05),(.08,.28,.125,.05,.07))];tube([(cos(a)*.19,.32+sin(a)*.19,0) for a in(-1.2+2.9*i/8 for i in range(9))],.012,pal='brass',v=.7,n=4)
def mantel():
    p,v=pick([('wood',.42),('leaf',.3),('plum',.4)]);cut([(-.2,0),(.2,0),(.2,.08),(.15,.1),(.15,.26),(.1,.34),(0,.38),(-.1,.34),(-.15,.26),(-.15,.1),(-.2,.08)],-.08,.08,pal=p,v=v,reg='wood');cut(oval(0,.23,.1,.1,12),.08,.09,pal='cream',v=.92);a=rng.random()*tau;cut([(-.008,.23),(.008,.23),(sin(a)*.07,.23+cos(a)*.07)],.09,.094,pal='iron',v=.1);cut([(-.006,.225),(.006,.235),(sin(a+2)*.05,.23+cos(a+2)*.05)],.09,.094,pal='iron',v=.1)
def boots():
    p,v=pick([('wood',.36),('iron',.36),('leaf',.26)])
    for sd in(-1,1):tube([(sd*.09,.38,-.05,.062),(sd*.09,.2,-.05,.055),(sd*.09,.08,-.04,.06),(sd*.1,.045,.06,.055),(sd*.11,.035,.14,.04)],.06,pal=p,v=v,n=6)
def horn():
    rock((0,0,0),(.4,.16,.36),'paint','wood',.5,.02,reg='wood',jit=.004);rows=[]
    for i in range(6):
        t=i/5;c=Vector((-.04-.06*sin(t*2.4),.2+.36*t,-.1+.26*t*t));r=.025+.2*t**1.8;dn=Vector((-.15,.4,.8));s=dn.cross(UP).normalized();u=s.cross(dn).normalized();rows.append([(c+(s*cos(tau*k/9)+u*sin(tau*k/9))*r,tint('brass',.44+.36*t+.05*(k%2))) for k in range(9)])
    loft(rows,'paint','plain')
def painting(kind=None):
    k=rng.randrange(4) if kind is None else kind;w,h=(.42,.52) if k==3 else (.62,.46);cut([(-w/2-.05,0),(w/2+.05,0),(w/2+.05,h+.1),(-w/2-.05,h+.1)],-.03,.02,pal='brass',v=.6);z=.024;rect(-w/2,w/2,.05,h*.5,z,'paint','sea' if k<2 else 'leaf',.46);rect(-w/2,w/2,h*.5,h+.05,z,'paint',('brass','deep','sea','plum')[k],(.72,.3,.72,.42)[k])
    if k==0:cut([(-.03+.12,h*.4),(.05+.12,h*.4),(.035+.12,h*.8),(-.015+.12,h*.8)],z,z+.004,pal='cream',v=.9);rect(.1,.16,h*.8,h*.87,z+.006,'paint','iron',.3);dot((.13,h*.84,z+.012),.016,n=5,m=3);cut([(.05,h*.38),(.24,h*.38),(.2,h*.46),(.08,h*.46)],z+.004,z+.008,pal='iron',v=.4)          # a lighthouse
    if k==1:cut(oval(.1,h*.75,.07,.07),z,z+.004,pal='cream',v=.95);cut([(-.16,h*.42),(.02,h*.42),(-.01,h*.36),(-.13,h*.36)],z,z+.005,pal='wood',v=.5);cut([(-.07,h*.45),(.0,h*.45),(-.07,h*.72)],z,z+.005,pal='cream',v=.86)
    if k==2:cut([(-w/2,h*.45),(-.1,h*.7),(.05,h*.52),(.18,h*.78),(w/2,h*.45)],z,z+.004,pal='plum',v=.5);cut([(-.2,h*.35),(-.1,h*.35),(-.1,h*.48),(-.15,h*.56),(-.2,h*.48)],z,z+.006,pal='cream',v=.85)
    if k==3:cut(oval(0,h*.5+.02,.12,.15),z,z+.004,pal='wood',v=.62);[cut(oval(sd*.12,h*.52,.045,.11),z,z+.008,pal='wood',v=.4) for sd in(-1,1)];[cut(oval(sd*.045,h*.58,.016,.018,6),z,z+.01,pal='iron',v=.05) for sd in(-1,1)];cut(oval(0,h*.46,.03,.022,6),z,z+.012,pal='iron',v=.1);cut([(-.14,.06),(.14,.06),(.1,h*.27),(-.1,h*.27)],z,z+.006,pal='sea',v=.4)     # a dog, in his good coat
def shine_jar():jar((0,.17,0),1.05,pick(['mint','brass','kelp']),.8)
def bear():
    p,v=pick([('wood',.66),('cream',.7),('wood',.5)]);ball((0,.13,0),(.12,.13,.1),pal=p,v=v,n=8,m=5);ball((0,.32,.01),(.1,.095,.09),pal=p,v=v+.04,n=8,m=5);ball((0,.3,.085),(.045,.035,.03),pal='cream',v=.84,n=6,m=3)
    for sd in(-1,1):ball((sd*.08,.4,0),.035,pal=p,v=v-.06,n=5,m=3);ball((sd*.1,.05,.1),(.05,.045,.08),pal=p,v=v-.02,n=6,m=3);ball((sd*.035,.345,.09),.012,pal='iron',v=.05,n=4,m=2);ball((sd*.13,.17,.05),(.04,.09,.04),pal=p,v=v,n=5,m=3)
def boat():
    bar((-.2,.02,0),(.2,.02,0),.12,.04,v=.45);cut([(-.24,.12),(.22,.12),(.3,.2),(-.27,.19)],-.045,.045,pal='wood',v=.5,reg='wood',back=False);tube([(0,.18,0),(0,.58,0)],.01,pal='wood',v=.5,n=3)
    cut([(.02,.22),(.2,.22),(.02,.54)],-.004,.004,pal='cream',v=.84,reg='cloth',back=True);cut([(-.02,.22),(-.16,.22),(-.02,.48)],-.004,.004,pal='cream',v=.72,reg='cloth',back=True)
def carpet():
    p,v=pick([('leaf',.36),('sea',.42),('plum',.42)]);loft([[((x,.13+sin(tau*k/9)*.13,cos(tau*k/9)*.13),tint(p,v+.2*sin(tau*k/9+.5)+(.2 if i in(1,3) else 0))) for k in range(9)] for i,x in enumerate((-.6,-.5,-.42,.42,.5,.6))],'paint','cloth',(True,True));[tube([(x,.13+sin(tau*k/8)*.136,cos(tau*k/8)*.136) for k in range(9)],.012,pal='cream',v=.7,n=3,caps=False) for x in(-.2,.2)]
def drum():p,v=pick([('leaf',.36),('sea',.45)]);turn([(0,.2,.6),(.03,.205,.75),(.035,.19,v),(.24,.19,v+.05),(.245,.205,.7),(.28,.2,.8),(.281,.17,.9)],pal=p,n=11);disc((0,0),.17,.284,'paint','cream',.9,n=11);[tube([(sin(a)*.195,.03,cos(a)*.195),(sin(a+.28)*.195,.25,cos(a+.28)*.195)],.008,pal='cream',v=.8,n=3,caps=False) for a in(tau*i/9 for i in range(9))]
def plant():
    turn([(0,.09,.3),(.16,.13,.5),(.19,.14,.62)],pal='wood',n=8);[card((J(.14),.3+J(.1),J(.08)+.04),.38,'leaf',.55+J(.12)) for _ in range(5)];card((.08,.16,.16),.5,'leaf',.5)
def wheel():R=.33;tube([(cos(tau*i/14)*R,R+.02+sin(tau*i/14)*R,0) for i in range(15)],.022,pal='iron',v=.5,n=4,caps=False);[tube([(0,R+.02,0),(cos(tau*i/8)*R,R+.02+sin(tau*i/8)*R,0)],.005,pal='cream',v=.7,n=3,caps=False) for i in range(8)];ball((0,R+.02,0),.035,n=6,m=3)
def tophat():p,v=pick([('iron',.34),('leaf',.25),('plum',.34)]);turn([(0,.17,v),(.02,.18,v+.12),(.03,.105,v),(.2,.11,v+.05),(.215,.1,v+.2)],pal=p,n=10);turn([(.032,.109,.6),(.065,.111,.7)],pal='brass',n=10,caps=(False,False));cut([(.08,.05),(.13,.1),(.17,.34),(.1,.24)],.06,.066,pal=pick(['mint','sea','cream']),v=.76,back=True)
def helmet():
    """Somebody's diving helmet."""
    turn([(0,.19,.4),(.05,.2,.62),(.08,.15,.5)],pal='brass',n=10);ball((0,.22,0),.17,pal='brass',v=.56,n=11,m=7);cut(oval(0,.23,.085,.085,10),.12,.175,pal='brass',v=.74);cut(oval(0,.23,.062,.062,10),.17,.18,mat='lit',pal='deep',v=.6);[ball((sd*.17,.22,0),(.03,.06,.06),pal='brass',v=.7,n=6,m=3) for sd in(-1,1)]
def dummy():turn([(0,.16,.4),(.04,.13,.55),(.06,.025,.5),(.42,.025,.5)],pal='wood',n=8);turn([(.42,.10,.5),(.5,.14,.6),(.62,.105,.6),(.78,.155,.7),(.9,.12,.72),(.95,.045,.72),(1.02,.045,.76)],pal=pick(['cream','wood']),n=10,reg='cloth',squash=.7);tube([(-.13,.86,.02),(-.02,.72,.12),(.1,.56,.08)],.02,pal='sea',v=.6,n=4)
def accordion():
    for x,w in((-.2,.1),(.2,.1)):rock((x,0,0),(w,.34,.22),'paint','sea',.42,.015,reg='plain',jit=.003);rect(x-.03,x+.03,.05,.29,.116,'paint','cream',.86)
    for i in range(7):x=-.15+.043*i;bar((x,.02,0),(x+.021,.3,0),.02,.19,v=.5+.16*(i%2),pal='cream',ends=True,upv=(0,0,1))
def goose():ball((0,.17,0),(.13,.11,.19),pal='cream',v=.84,n=9,m=6);tube([(0,.22,.13,.05),(0,.36,.19,.035),(0,.45,.18,.035)],.04,pal='cream',v=.88,n=6);ball((0,.47,.2),(.042,.042,.055),pal='cream',v=.9,n=6,m=4);cut([(-.02,.455),(.02,.455),(0,.48)],.24,.3,pal='brass',v=.7);[ball((sd*.035,.485,.215),.009,pal='iron',v=.05,n=4,m=2) for sd in(-1,1)];rock((0,0,0),(.26,.05,.3),'paint','wood',.42,.01,jit=0,reg='wood');turn([(.415,.05,.6),(.45,.048,.75)],pal='leaf',n=7,at=(0,0,.185))
def ladder():
    for x in(-.17,.17):bar((x,0,.1),(x,1.5,-.12),.05,.04,v=.55)
    for i in range(5):y=.2+.28*i;bar((-.17,y,.1-.22*y/1.5),(.17,y,.1-.22*y/1.5),.035,v=.65)
def cradle():
    cut([(-.34,.12),(.34,.12),(.38,.36),(-.38,.36)],-.2,.2,pal='wood',v=.55,reg='wood',back=True);[tube([(x,.09,-.24),(x,.02,0),(x,.09,.24)],.025,pal='wood',v=.45,n=4) for x in(-.26,.26)];soft((0,.3,0),(.66,.13,.36),'paint','mint',.72);soft((-.22,.38,0),(.2,.07,.26),'paint','cream',.92,lite=True)
def urn():p,v=pick([('sea',.6),('cream',.84),('leaf',.45),('brass',.6)]);turn([(0,.08,v-.2),(.05,.1,v),(.2,.16,v+.06),(.34,.11,v),(.38,.06,v),(.44,.085,v+.16)],pal=p,n=10)
def shoes_box():rock((0,0,0),(.34,.13,.2),'paint',*pick([('cream',.7),('mint',.55),('wood',.6)]),.01,reg='plain',jit=.002,sides='sew')
def nut():ball((0,.13,0),(.1,.13,.1),pal='wood',v=.5,n=7,m=5)
ITEMS={'case':(.72,.55,lambda:case(.7,rng.uniform(.4,.48),.24,*pick(LEATHER),straps=rng.random()<.65)),'smallcase':(.5,.42,lambda:case(.46,.33,.2,*pick(LEATHER),straps=rng.random()<.5)),'stack':(.85,.62,lambda:stack(3)),'stack2':(.8,.44,lambda:stack(2)),
 'trunk':(1.05,.6,lambda:trunk(v=.36+.2*rng.random(),pal=pick(['wood','wood','leaf','sea']))),'hatbox':(.52,.36,hatbox),'parcel':(.5,.36,parcel),'books':(.44,.36,books_),'cage':(.52,.62,cage),'cello':(.6,1.25,cello),'umbrellas':(.55,.95,umbrellas_),'sled':(1.0,.36,sled),'dress':(1.05,.55,dress),
 'globe':(.42,.54,globe),'mantel':(.46,.4,mantel),'boots':(.4,.4,boots),'horn':(.55,.72,horn),'painting':(.76,.62,painting),'jar':(.34,.44,shine_jar),'bear':(.36,.45,bear),'boat':(.6,.62,boat),'carpet':(1.25,.28,carpet),'drum':(.46,.3,drum),'plant':(.44,.55,plant),'wheel':(.74,.72,wheel),
 'tophat':(.4,.4,tophat),'helmet':(.46,.42,helmet),'dummy':(.42,1.05,dummy),'accordion':(.56,.38,accordion),'goose':(.4,.54,goose),'ladder':(.5,1.55,ladder),'cradle':(.84,.5,cradle),'urn':(.38,.46,urn),'shoes':(.4,.16,shoes_box)}
COMMON=['case']*7+['smallcase']*5+['stack']*4+['stack2']*3+['trunk']*2+['parcel']*3+['hatbox']*3+['books']*3+['shoes']*2+['boots','jar','urn']
RARE=[k for k in ITEMS if k not in COMMON];ONCE=('dress','cello','sled','cradle','bear','goose','helmet','horn')   # at most once on a shelf
def filler(x0,x1,y,z,hmax,rare=.45,tags=.6,seen=None,must=(),depth=.5,fine=.62):
    """A row of things between x0 and x1 on a board at height y, facing +z. Never the same rare thing twice in a row (seen remembers)."""
    x=x0+rng.random()*.12;seen=seen if seen is not None else [];must=list(must)
    while x<x1-.3:
        ok=lambda k:ITEMS[k][1]<=hmax and x+ITEMS[k][0]<=x1+.02
        if must and ok(must[0]):k=must.pop(0)
        else:
            l=[k for k in RARE if ok(k) and k not in seen[-9:] and not(k in ONCE and k in seen[-40:])];c=[k for k in COMMON if ok(k)]
            if not c and not l:break
            k=pick(l) if l and (rng.random()<rare or not c) else pick(c)
        w,h,f=ITEMS[k];seen.append(k)
        FINE[0]=fine
        with place((x+w/2,y,z+J(.03)),turn=J(.12)):f()
        FINE[0]=1.0
        if rng.random()<tags:tag((x+w*rng.uniform(.3,.7),y+min(h,hmax)*.72,z+depth*.5+.03),1.25)
        x+=w+rng.uniform(.02,.12)
# ---------------------------------------------------------------- suitcases with a little life in them
def lined(w,d,h,pal,v,lin,lv,lid=.78):
    """An open suitcase lying down: hollow, its lid standing up behind."""
    e=.035
    for q in([(-w/2,d/2),(w/2,d/2)],[(w/2,d/2),(w/2,-d/2)],[(w/2,-d/2),(-w/2,-d/2)],[(-w/2,-d/2),(-w/2,d/2)]):
        (x0,z0),(x1,z1)=q;add([(x0,0,z0),(x1,0,z1),(x1,h,z1),(x0,h,z0)],'paint',[tint(pal,v-.16)]*2+[tint(pal,v+.04)]*2,reg='plain');i0,i1=(x0*(1-e*2/w),z0*(1-e*2/d)),(x1*(1-e*2/w),z1*(1-e*2/d));add([(x0,h,z0),(x1,h,z1),(i1[0],h,i1[1]),(i0[0],h,i0[1])],'paint',tint('brass',.62),reg='plain');add([(i1[0],h*.25,i1[1]),(i0[0],h*.25,i0[1]),(i0[0],h,i0[1]),(i1[0],h,i1[1])],'paint',tint(lin,lv-.08),reg='cloth')
    H_=d*lid;b=-d/2-.01
    add([(-w/2,h,b),(w/2,h,b),(w/2,h+H_,b-.12),(-w/2,h+H_,b-.12)],'paint',[tint(lin,lv-.06)]*2+[tint(lin,lv+.06)]*2,reg='cloth')
    for a,c in(((-w/2,h,b+.02),(-w/2,h+H_,b-.1)),((w/2,h,b+.02),(w/2,h+H_,b-.1)),((-w/2,h+H_,b-.1),(w/2,h+H_,b-.1))):bar(a,c,.05,.12,pal=pal,v=v+.06,reg='plain',ends=False)
    return h*.3,(lambda x,y,q=.02:(x,h+y*H_,b-.12*y+q))                 # floor height, and a point on the lid
def life(kind,s=1.0):
    """w about 1.0, d .7. Kinds: sea, room, night, garden, stage, stairs, snow, supper, train."""
    pal,v=pick([('wood',.42),('leaf',.28),('wood',.55),('plum',.34)]);w,d,h=1.0,.68,.2;k0=len(faces)
    if kind=='sea':
        f,L=lined(w,d,h,pal,v,'sea',.5)
        for i in range(6):
            for j in range(4):x0,x1=-.46+.153*i,-.46+.153*(i+1);z0,z1=-.3+.15*j,-.3+.15*(j+1);y=lambda x,z:h*.6+.014*sin(x*22+z*9);add([(x0,y(x0,z1),z1),(x1,y(x1,z1),z1),(x1,y(x1,z0),z0),(x0,y(x0,z0),z0)],'lit',[tint('deep',.46+.05*sin(i*2+j*3))]*4,reg='pave',ao=0)
        with place((.24,h*.6,-.12),scale=.9):turn([(0,.14,.3),(.05,.09,.42)],pal='pave',n=7,sm=False);turn([(.04,.055,.8),(.13,.05,.9),(.131,.05,.5),(.2,.045,.55),(.201,.045,.92),(.3,.04,.95)],pal='cream',n=8);dot((0,.335,0),.036,n=6,m=4);turn([(.36,.05,.5),(.4,.012,.6)],pal='iron',n=7);lamps((0,.4,.1),.9,1.0)
        with place((-.2,h*.6,.1),turn=.5,scale=.55):boat()
        for x,y in((-.3,.75),(-.12,.6),(.05,.8)):p=L(x,y);add([p,(p[0]+.05,p[1]+.02,p[2]),(p[0]+.1,p[1],p[2]),(p[0]+.05,p[1]+.008,p[2])],'paint',tint('cream',.95),reg='plain')
    if kind=='room':
        f,L=lined(w,d,h,pal,v,'mint',.55);add([(-.46,f,.3),(.46,f,.3),(.46,f,-.3),(-.46,f,-.3)],'paint',tint('wood',.62),reg='wood');disc((.02,.05),.17,f+.006,'paint','sea',.55,n=12)
        with place((-.27,f,-.1)):rock((0,0,0),(.24,.09,.38),'paint','wood',.5,.01,jit=0);soft((0,.08,.03),(.23,.06,.3),'paint','leaf',.5,lite=True,n=8);soft((0,.09,-.14),(.16,.05,.08),'paint','cream',.95,lite=True,n=6);rock((0,0,-.2),(.26,.22,.03),'paint','wood',.55,.01,jit=0)
        with place((.3,f,-.15)):turn([(0,.07,.4),(.13,.015,.5),(.14,.09,.7),(.15,.09,.8)],pal='wood',n=8);turn([(.15,.03,.6),(.2,.012,.6)],n=6);dot((0,.225,0),.035,n=6,m=4);turn([(.21,.055,.45),(.27,.028,.6)],pal='leaf',n=7);lamps((0,.25,.08),.9,1.1)
        with place((.17,f,.08),turn=-.7):rock((0,.07,0),(.13,.03,.13),'paint','wood',.6,.005,jit=0);bar((-.05,.0,-.06),(-.05,.24,-.07),.02,v=.6);bar((.05,.0,-.06),(.05,.24,-.07),.02,v=.6);bar((-.06,.2,-.065),(.06,.2,-.065),.015,.07,v=.66)
        a,b=L(-.16,.3),L(.1,.8);cut([(a[0],a[1]),(b[0],a[1]),(b[0],b[1]),(a[0],b[1])],a[2]-.02,a[2],pal='brass',v=.6);cut([(a[0]+.03,a[1]+.03),(b[0]-.03,a[1]+.03),(b[0]-.03,b[1]-.03),(a[0]+.03,b[1]-.03)],a[2],a[2]+.01,mat='lit',pal='deep',v=.5)
    if kind=='night':
        f,L=lined(w,d,h,pal,v,'deep',.22);add([(-.46,f,.3),(.46,f,.3),(.46,f,-.3),(-.46,f,-.3)],'paint',tint('leaf',.2),reg='pave')
        for i,(x,y) in enumerate(((-.38,.8),(-.25,.55),(-.1,.86),(.04,.62),(.36,.9),(.4,.5),(-.4,.35),(.14,.4),(-.17,.3))):dot(L(x,y),.011+.005*(i%2),n=4,m=2)
        q=L(.24,.7);ball(q,(.075,.075,.02),mat='lit',pal='cream',v=.95,n=10,m=5)
        with place((-.1,f,.02),turn=.2):rock((0,0,0),(.2,.14,.16),'paint','cream',.6,.005,jit=0);[add([(sd*.13,.13,.1),(0,.25,.1),(0,.25,-.1),(sd*.13,.13,-.1)][::-sd],'paint',tint('leaf',.34),reg='plain') for sd in(-1,1)];cut([(-.1,.14),(.1,.14),(0,.24)],-.08,.08,pal='cream',v=.55);rect(-.03,.03,.05,.1,.084,'paint','brass',.9);dot((0,.075,.086),.022,n=5,m=3);lamps((0,.1,.3),.7,.9)
        for x,z in((.22,-.1),(.32,.08),(-.34,-.12)):turn([(0,.07,.3),(.12,.04,.4),(.121,.055,.34),(.24,.005,.5)],pal='leaf',n=6,at=(x,f,z))
    if kind=='garden':
        f,L=lined(w,d,h,pal,v,'leaf',.4);add([(-.46,f+.03,.3),(.46,f+.03,.3),(.46,f+.03,-.3),(-.46,f+.03,-.3)],'paint',tint('leaf',.5),reg='pave');[disc((-.3+.13*i,.12*sin(i*1.3)),.05,f+.036,'paint','cream',.7,n=7) for i in range(6)]
        for i in range(9):card((-.4+.1*i,f+.12+J(.03),-.22+J(.04)),.26,'leaf',.62+J(.1))
        for x,z in((-.38,.2),(.38,.18),(.1,.22)):card((x,f+.1,z),.2,'leaf',.68)
        for i in range(9):a=(-.42+.1*i,f+.17+J(.04),-.12+J(.08));ball(a,.022,pal=pick(['brass','cream','sea']),v=.84,n=5,m=3)
        with place((.22,f+.03,.04),turn=-.3):bar((-.1,.05,0),(.1,.05,0),.05,.015,v=.7);bar((-.1,.1,-.03),(.1,.1,-.03),.012,.05,v=.7);[bar((x,0,0),(x,.05,0),.015,v=.5) for x in(-.08,.08)]
    if kind=='stage':
        f,L=lined(w,d,h,pal,v,'plum',.3);[bar((-.45,f+.02,-.2+.09*i),(.45,f+.02,-.2+.09*i),.085,.03,v=.6+J(.05)) for i in range(5)]
        for sd in(-1,1):
            for i in range(4):x=sd*(.46-.055*i);p,q=L(x,0),L(x,.95);tube([(p[0],f+.05,p[2]+.05),(q[0]+sd*.01,q[1],q[2]+.04)],.036,pal='leaf',v=.36+.08*(i%2),n=4,reg='cloth',caps=False)
        for i in range(7):p=L(-.36+.12*i,.93);ball((p[0],p[1],p[2]+.05),(.065,.06,.02),pal='leaf',v=.5,n=5,m=2)
        with place((.02,f+.04,-.02),scale=.8):turn([(0,.08,.5),(.14,.04,.7),(.2,.03,.7)],pal='brass',n=8);ball((0,.245,0),.04,pal='cream',v=.86,n=7,m=4);turn([(.27,.05,.6),(.28,.05,.7),(.281,.03,.6),(.33,.026,.7)],pal='iron',n=7);tube([(.03,.17,.02),(.13,.24,.05)],.012,pal='brass',v=.7,n=4);tube([(-.03,.17,.02),(-.12,.22,.06)],.012,pal='brass',v=.7,n=4)
        [dot((-.36+.18*i,f+.05,.25),.022,n=5,m=3) for i in range(5)];lamps((0,.35,.25),.9,1.2)
    if kind=='stairs':
        f,L=lined(w,d,h,pal,v,'wood',.3)
        for i in range(6):a=.42-.13*i;y=h*.8-.0*i;s_=i/5;add([(-.42+.08*i,y-.002*i,.26-.075*i),(.42-.08*i,y-.002*i,.26-.075*i),(.42-.08*(i+1),y-.002*i,.26-.075*(i+1)),(-.42+.08*(i+1),y-.002*i,.26-.075*(i+1))],'paint',[tint('cream',.74-.5*s_)]*2+[tint('cream',.6-.5*s_)]*2,reg='plain')
        [add([(sd*.42,h*.8,.26),(sd*.46,h*.8,.3),(sd*.46,h*.8,-.3),(-sd*.0,h*.8,-.3),(0,h*.8,-.19)][::sd],'paint',tint('wood',.3),reg='wood') for sd in(1,-1)];add([(-.46,h*.8,.3),(.46,h*.8,.3),(.42,h*.8,.26),(-.42,h*.8,.26)],'paint',tint('wood',.34),reg='wood');add([(-.03,h*.79,-.17),(.03,h*.79,-.17),(.03,h*.79,-.24),(-.03,h*.79,-.24)],'glow',(1,1,1),uv=[px('round',*q,GLOW) for q in((.2,.8),(.8,.8),(.8,.2),(.2,.2))],ao=0);lamps((0,h+.1,-.15),.7,.9)
    if kind=='snow':
        f,L=lined(w,d,h,pal,v,'sea',.72)
        for x,z,r in((-.25,-.1,.26),(.2,-.16,.3),(.0,.12,.3)):_turn([(0,r,.7),(r*.24,r*.82,.86),(r*.42,r*.35,.96)],pal='tint',n=9,at=(x,f,z),squash=.7)
        for x,z in((-.33,.02),(.3,-.02),(.38,.12)):turn([(0,.06,.36),(.1,.035,.5),(.101,.05,.4),(.2,.004,.9)],pal='leaf',n=6,at=(x,f+.06,z))
        with place((-.02,f+.12,.12),turn=.4,scale=.3,tilt=(0,.15)):sled()
        [ball((*L(x,y)[:2],L(x,y)[2]),.012,pal='tint',v=1,n=4,m=2) for x,y in((-.3,.7),(-.1,.5),(.1,.8),(.3,.6),(.0,.3),(.38,.25))]
    if kind=='supper':
        f,L=lined(w,d,h,pal,v,'cream',.6);add([(-.46,f,.3),(.46,f,.3),(.46,f,-.3),(-.46,f,-.3)],'paint',tint('sea',.44),reg='cloth')
        with place((0,f,0)):turn([(0,.09,.4),(.12,.02,.5)],pal='wood',n=7);turn([(.12,.2,.86),(.135,.205,.95)],pal='cream',n=12,reg='cloth');[turn([(.136,.05,.7),(.142,.055,.9)],pal='sea',n=8,at=(x,0,.02)) for x in(-.11,.11)];candle((0,.137,-.03),.08,.012,s=.6);lamps((0,.32,.05),.8,1.2)
        for sd in(-1,1):
            with place((sd*.3,f,0),turn=-sd*pi/2):rock((0,.08,0),(.13,.025,.13),'paint','wood',.62,.004,jit=0);[bar((x,0,-.06),(x,.25,-.07),.018,v=.6) for x in(-.05,.05)];bar((-.06,.2,-.065),(.06,.2,-.065),.014,.08,v=.68)
    if kind=='train':
        f,L=lined(w,d,h,pal,v,'leaf',.42);add([(-.46,f+.02,.3),(.46,f+.02,.3),(.46,f+.02,-.3),(-.46,f+.02,-.3)],'paint',tint('leaf',.42),reg='pave');[tube([(cos(tau*i/18)*a,f+.03,sin(tau*i/18)*b) for i in range(19)],.006,pal='brass',v=.7,n=3,caps=False) for a,b in((.36,.22),(.31,.17))]
        ball((0,f,-.02),(.18,.14,.1),pal='leaf',v=.6,n=9,m=5)
        for i,(a,p,v_) in enumerate(((.9,'sea',.5),(1.35,'brass',.6),(1.8,'wood',.55),(2.25,'mint',.6))):
            with place((cos(a)*.335,f+.035,sin(a)*.195),turn=-a*1.0):
                rock((0,.012,0),(.05,.055,.12),'paint',p,v_,.006,jit=0)
                if i==0:turn([(.06,.014,.5),(.1,.018,.7)],n=6,at=(0,0,-.03))
    for q in faces[k0:]:q['ao']=min(q['ao'],.6)
LIVES=['sea','room','night','garden','stage','stairs','snow','supper','train']
# ---------------------------------------------------------------- shelves
def shelf(L,h=2.2,levels=3,D=.55,rare=.45,top=True,seen=None,lives=(),back=True,must=(),tophmax=.6,v=.44,ends=True):
    """A shelf along x, middle at 0, front to +z. Things on every board, and on top."""
    hs=[.1]+[.1+(h-.1)*(i+1)/levels for i in range(levels)];n=max(1,round(L/1.7));seen=[] if seen is None else seen;must=list(must)
    if back:add([(-L/2,0,-D/2),(L/2,0,-D/2),(L/2,h,-D/2),(-L/2,h,-D/2)],'paint',[tint('oak',.10)]*2+[tint('oak',.20)]*2,reg='wood')
    for i in range(n+1):x=-L/2+L*i/n;bar((x,0,D/2-.05),(x,h,D/2-.05),.1,.1,v=v+.02+J(.03),pal='oak');bar((x,0,-D/2+.05),(x,h,-D/2+.05),.1,.1,v=v-.1,ends=False,pal='oak')
    for j,y in enumerate(hs):
        m=max(1,round(L/3.2))
        for i in range(m):a,b=-L/2+L*i/m+.004,-L/2+L*(i+1)/m-.004;bar((a,y-.03,0),(b,y-.03,0),D+.06,.07,v=v+.12+J(.05) if j<levels else v+.2,pal='oak',upv=(0,1,0))
        if j<levels:filler(-L/2+.08,L/2-.08,y+.006,0,hs[j+1]-y-.1,rare*(.62 if j<levels-1 else .8),.4,seen,must=must[j::levels],depth=D)
        for _ in range(int(L*.4)):tag((J(L/2-.2),y-.05,D/2+.05),1.2,l=rng.uniform(.06,.14))
    if top:
        x=-L/2+.6
        for q in lives:
            t=x+rng.random()*.2
            with place((min(t,L/2-.6),h+.006,0),turn=J(.12)):life(q)
            if x>-L/2+.7:filler(x-.65,x-.6,h+.006,0,tophmax,rare,.5,seen,depth=D)
            x+=L/max(1,len(lives))
        spans=[(-L/2+.05,L/2-.05)] if not lives else [(-L/2+.6+L/len(lives)*i+.85,min(L/2-.05,-L/2+.6+L/len(lives)*(i+1)-.6)) for i in range(len(lives))]
        for a,b in spans:
            if b-a>.4:filler(a,b,h+.006,0,tophmax,rare*.8,.5,seen,depth=D,fine=.8)
def shelf2(at,size,h=2.2,levels=3,seen=None,lives=(),must=((),())):
    """A free-standing shelf with two faces, running north to south. at, size as in the data."""
    w,d=size;seen=[] if seen is None else seen
    with place((at[0],0,at[1])):
        for sd in(1,-1):
            with place((sd*w/4,0,0),turn=sd*pi/2):shelf(d,h,levels,w/2,seen=seen,top=False,must=must[(1-sd)//2])
        for z in(-d/2,d/2):[add([(-w/2,0,z),(w/2,0,z),(w/2,h,z),(-w/2,h,z)][::1 if z>0 else -1],'paint',[tint('oak',.3)]*2+[tint('oak',.46)]*2,reg='wood',along=(0,1,0))]
        with place((0,0,d/2)):rect(-.17,.17,1.35,1.75,.02,'paint','brass',.6);rect(-.13,.13,1.4,1.7,.03,'paint','leaf',.24);cut(oval(0,1.55,.075,.09,10),.03,.045,pal='brass',v=.78);cut(oval(0,1.55,.045,.06,10),.045,.05,pal='leaf',v=.24)
        n=max(1,len(lives));k=d/n
        for i in range(n):
            z=-d/2+k*(i+.5)
            if i<len(lives):
                with place((0,h+.006,z),turn=J(.1)):life(lives[i])
            for zz in(z-k/2+.3,z+k/2-.35):
                with place((J(.1),h+.006,zz),turn=J(.15)):
                    if abs(zz-z)>.55:w_,hh,f=ITEMS[pick([q for q in COMMON+RARE if ITEMS[q][1]<.62 and ITEMS[q][0]<1.0])];f();tag((w_*.2,hh*.75,.3),1.2)
def sheet_(at,size,v=.8,t=0,bumps=()):
    """A dust sheet over something. You can guess what."""
    w,h,d=size;n=18
    with place(at,turn=t):
        def R(y,k,fold):
            P=[]
            for i in range(n):a=tau*i/n;q=(abs(cos(a))**5+abs(sin(a))**5)**-.2;f=1+fold*(.5+.5*sin(a*7+1));P.append(((sin(a)*q*w/2*k*f,y+(.03*sin(a*7) if y<.06 else 0),cos(a)*q*d/2*k*f),tint('tint',v-.26*(1-y/h)+.05*sin(a*7+2.4)+.03*cos(a))))
            return P
        loft([R(.02,1.12,.10),R(h*.4,1.04,.06),R(h*.82,1.0,.02),R(h*.96,.95,0),R(h,.8,0)],'paint','cloth',(False,True))
# ---------------------------------------------------------------- lamp, gate, hook, rope
LAMPN=[0]
def glamp(at,h=2.25,s=1,rays=True,block=None):
    """A brass lamp with a green glass shade. Its light is a node of its own (moths like it, and it can go out)."""
    x,z=at;i=LAMPN[0];LAMPN[0]+=1
    turn([(0,.24*s,.35),(.05,.26*s,.6),(.1,.09*s,.55),(.2,.05*s,.6),(h*.5,.035*s,.6),(h*.52,.06*s,.8),(h*.54,.035*s,.6),(h,.03*s,.7)],pal='brass',n=9,at=(x,0,z))
    turn([(h-.12,.36*s,.34),(h-.09,.37*s,.62),(h+.06,.26*s,.50),(h+.14,.1*s,.66),(h+.17,.05*s,.8)],pal='leaf',n=12,at=(x,0,z));turn([(h-.135,.355*s,.7),(h-.11,.375*s,.8)],n=12,at=(x,0,z),caps=(False,False));ball((x,h+.21,z),.05*s,v=.8,n=6,m=4)
    with node(f'lamp{i}_on',(x,h,z)):
        [add([(x,h-.13,z),(x+sin(a)*.33*s,h-.13,z+cos(a)*.33*s),(x+sin(a+tau/12)*.33*s,h-.13,z+cos(a+tau/12)*.33*s)],'glow',(1,1,1),uv=[px('round',.5,.5,GLOW)]*3,ao=0) for a in(tau*k/12 for k in range(12))]
        dot((x,h-.17,z),.085*s,n=7,m=4)
        if rays:
            c=np.array((.40,.26,.09))
            for k in range(10):
                a,b=tau*k/10,tau*(k+1)/10
                if cos((a+b)/2)<-.35:continue
                q=lambda t,r,y:(x+sin(t)*r*s,y,z+cos(t)*r*s);add([q(a,.95,.35),q(b,.95,.35),q(b,.34,h-.13),q(a,.34,h-.13)],'ray',[c*0]*2+[c*.55]*2,reg='plain',ao=0)
            for k in range(14):a,b=tau*k/14,tau*(k+1)/14;add([(x,.022,z),(x+sin(a)*1.7*s,.022,z+cos(a)*1.7*s),(x+sin(b)*1.7*s,.022,z+cos(b)*1.7*s)],'ray',[c*.75,c*0,c*0],reg='plain',ao=0)
    lamps((x,h-.3,z),4.8,1.7);light((x,h-.35,z),r=6.5)
    return [x,z,.5,.5]
MOVES={};ROPES={};SIGNS=[]
def wheel_(p,ax='x',r=.13):
    """A brass pulley wheel."""
    p=Vector(p);n=9
    for d,rr,v in((0,r,.62),):
        for sd in(-1,1):
            P=[p+(Vector((sd*.045,sin(tau*i/n)*rr,cos(tau*i/n)*rr)) if ax=='x' else Vector((cos(tau*i/n)*rr,sin(tau*i/n)*rr,sd*.045))) for i in range(n)];N=(P[1]-P[0]).cross(P[2]-P[0]);o=Vector((sd,0,0)) if ax=='x' else Vector((0,0,sd));add(P if N.dot(o)>0 else P[::-1],'paint',[tint('brass',.5+.25*sin(tau*i/n+.6)) for i in range(n)],reg='plain')
        tube([p+(Vector((0,sin(tau*i/n)*rr*.9,cos(tau*i/n)*rr*.9)) if ax=='x' else Vector((cos(tau*i/n)*rr*.9,sin(tau*i/n)*rr*.9,0))) for i in range(n+1)],.035,pal='brass',v=.6,n=4,caps=False)
def rope(P,r=.05,v=.66,n=5,mat='cloth',pal='cloth'):tube(P,r,mat=mat,pal=pal,v=v,n=n,reg='cloth',caps=True)
def hang(a,b,sag,n=6):a,b=Vector(a),Vector(b);return [a.lerp(b,i/n)-UP*sag*4*(i/n)*(1-i/n) for i in range(n+1)]
def gate(g,turn_,w=3.0,h=2.72,south=False,posts=4.35,name=None,face_=None):
    """A barred gate in a frame, standing on g['at']. Local: +z into the room. The bars are a node; the game lifts it by MOVES."""
    x,z=g['at'];h=1.25 if south else h;posts=1.45 if south else posts;nm='gate_'+g['id'];band_=g['kind']=='let'
    with place((x,0,z),turn=turn_):
        for sd in(-1,1):
            rock((sd*(w/2+.16),0,.12),(.44,.34,.5),v=.62,bevel=.05);bar((sd*(w/2+.14),.3,.12),(sd*(w/2+.14),posts,.12),.24,.3,v=.42,pal='oak');bar((sd*(w/2+.0),.05,.12),(sd*(w/2+.0),posts-.05,.12),.06,.12,pal='iron',v=.46,reg='plain',ends=False)
        if not south:
            bar((-w/2-.34,posts,.12),(w/2+.34,posts,.12),.3,.34,v=.5,pal='oak');bar((-w/2-.42,posts+.2,.12),(w/2+.42,posts+.2,.12),.38,.07,v=.64,pal='oak');wheel_((0,posts-.06,.32),'z',.16)
            for sd in(-1,1):wheel_((sd*w*.36,posts-.08,.3),'z',.11)
        p0=world((0,0,0))
        with node(nm,tuple(p0)):
            m=7 if not south else 8
            for i in range(m):a=-w/2+.12+(w-.24)*i/(m-1);bar((a,.05,.12),(a,h,.12),.07,pal='iron',v=.42+.06*(i%2),reg='plain',ends=False);cut([(a-.05,.06),(a+.05,.06),(a,-.02)],.1,.14,pal='iron',v=.5)
            for y in((.35,h*.55,h-.1) if not south else (.2,h-.08)):bar((-w/2+.03,y,.13),(w/2-.03,y,.13),.09,.13,v=.54,pal='oak')
            for y in((.35,h*.55,h-.1) if not south else (.2,h-.08)):
                for i in range(0,m,2):a=-w/2+.12+(w-.24)*i/(m-1);ball((a,y,.19),.03,v=.8,n=5,m=3)
            if not south:      # its own big tag, and a lucky brass number that isn't one
                cut([(-.27,h*.42),(.27,h*.42),(.27,h*.72),(.16,h*.82),(-.16,h*.82),(-.27,h*.72)],.17,.2,pal='cream',v=.8);cut(oval(0,h*.76,.035,.035,8),.2,.205,pal='brass',v=.7)
                if name:name(h*.57)
            if band_:rock((0,h*.24,.17),(w-.1,.13,.05),'cloth','cloth',.62,.01,reg='cloth',jit=0)
            if not south:tube([(0,h,.12),(0,h+.4,.2)],.03,pal='iron',v=.5,n=4)
    MOVES[nm]=dict(y=round(h-.12 if not south else 1.4,2),hide=bool(south))
def passage(at,turn_,w=3.0,depth=2.6,h=2.9,v=.5,warm=True,floor_='oak'):
    """What one sees through a gate: a short dark hall, going blue, with a bit of light at the end."""
    with place((at[0],0,at[1]),turn=turn_):
        a=w/2+.05;dk=(.05,.08,.2);t=lambda q,k:blend(tint(floor_,q),dk,k)
        for i in range(3):
            z0,z1=.3-(depth+.3)*i/3,.3-(depth+.3)*(i+1)/3;k0,k1=i/3*.9,(i+1)/3*.9;add([(-a,.004,z0),(a,.004,z0),(a,.004,z1),(-a,.004,z1)],'paint',[t(v,k0)]*2+[t(v,k1)]*2,reg='wood',ao=.3)
            for sd in(-1,1):q=[(sd*a,0,z0),(sd*a,0,z1),(sd*a,h,z1),(sd*a,h,z0)];add(q if sd<0 else q[::-1],'paint',([t(v-.15,k0),t(v-.15,k1),t(v-.1,k1),t(v-.1,k0)]) if sd<0 else ([t(v-.15,k0),t(v-.15,k1),t(v-.1,k1),t(v-.1,k0)][::-1]),reg='wood',ao=.3)
        add([(-a,0,-depth),(a,0,-depth),(a,h,-depth),(-a,h,-depth)],'lit',[tint('deep',.12)]*2+[tint('deep',.04)]*2,reg='plain',ao=0)
        if warm and depth>1:dot((a-.5,1.7,-depth+.3),.07);lamps((a-.5,1.6,-depth+.5),2.6,1.0)
def hook(c,turn_=0,dead=False,gate_=None):
    """A cleat on a stout post: iron horns, a brass plate, a wheel on top. The stone at its foot is worn. Returns where the rope leaves it."""
    x,z=c['at']
    with place((x,0,z),turn=turn_):
        rock((0,0,0),(.62,.16,.62),v=.6,bevel=.06,cut=.1);disc((0,.75),.5,.012,'stone','stone',.72,n=10,rim=.5,rz=.34)
        rock((0,.14,0),(.3,1.35,.3),'paint','leaf',.26,.03,reg='slat',jit=.004,along=(0,1,0));turn([(1.48,.2,.5),(1.54,.22,.75),(1.6,.12,.7)],pal='brass',n=8)
        rect(-.1,.1,.95,1.25,.16,'paint','brass',.62);tube([(-.24,1.04,.24),(-.1,1.0,.26),(.1,1.0,.26),(.24,1.04,.24)],.042,pal='iron',v=.62,n=6);bar((0,1.0,.14),(0,1.0,.28),.09,pal='iron',v=.5,reg='plain');wheel_((0,1.68,.0),'z',.1)
        return world((0,1.74,0)),world((0,1.0,.28))
class Perimeter:
    """The way the rope goes along the walls. top(z) = height of the side walls."""
    def __init__(s,w,d,top):s.w,s.d,s.top=w,d,top;s.C=[(-w/2,-d/2),(w/2,-d/2),(w/2,d/2),(-w/2,d/2)];s.L=[w,d,w,d];s.T=2*(w+d)
    def project(s,p):
        x,z=p;w,d=s.w/2,s.d/2;o=[(z+d,x+w),(w-x,s.w+z+d),(d-z,s.w+s.d+w-x),(x+w,2*s.w+s.d+d-z)];return min(o)[1]
    def point(s,u,inset=.30):
        u%=s.T;w,d=s.w/2,s.d/2
        if u<=s.w:return Vector((max(-w+inset,min(w-inset,-w+u)),3.5,-d+inset))
        u-=s.w
        if u<=s.d:z=max(-d+inset,min(d-inset,-d+u));return Vector((w-inset,min(3.5,s.top(z)-.42),z))
        u-=s.d
        if u<=s.w:return Vector((max(-w+inset,min(w-inset,w-u)),1.0,d-inset))
        u-=s.w;z=max(-d+inset,min(d-inset,d-u));return Vector((-w+inset,min(3.5,s.top(z)-.42),z))
    def way(s,a,b,step=4.2):
        u,v=s.project(a),s.project(b);f=(v-u)%s.T;g=f-s.T;south=lambda k:any(s.w+s.d+.5<(u+k*i/40)%s.T<2*s.w+s.d-.5 for i in range(1,40));k=f if (abs(f)<abs(g) or south(g)) and not (south(f) and not south(g)) else g
        cor=[c for c in(0,s.w,s.w+s.d,2*s.w+s.d,s.T,s.T+s.w,-s.d,-s.d-s.w) if min(u,u+k)+.4<c<max(u,u+k)-.4];stops=sorted([u,u+k]+cor,reverse=k<0);o=[stops[0]]
        for p,q in zip(stops,stops[1:]):n=max(1,round(abs(q-p)/step));o+=[p+(q-p)*(i+1)/n for i in range(n)]
        return [s.point(t) for t in o]
def line(cid,way,start,cl,end,v=.66):
    """The red rope of one hook, twice: tight and slack. way = pulleys on the walls, start = top of the post, cl = the horns, end = above the gate."""
    P=[start]+way+[end];
    for p in way:wheel_(p,'z',.11);tube([p,p+UP*.22],.025,pal='iron',v=.5,n=4)
    with node(f'rope_{cid}_tight'):
        for a,b in zip(P,P[1:]):rope([a,a.lerp(b,.5)-UP*.03,b],.055,.72)
        rope([cl+Vector((0,0,.03)),Vector((cl.x,start.y-.1,cl.z)),start],.055,.72);rope([cl+Vector((cos(t)*(.12-.002*i),(.05*sin(t*1.0)+.012*(i%3)),.03+.05*sin(t))) for i,t in enumerate(k*.9 for k in range(15))],.045,.66)
    with node(f'rope_{cid}_slack'):
        for i,(a,b) in enumerate(zip(P,P[1:])):rope(hang(a,b,min(1.0,.16*(b-a).length+.1)),.048,.46)
        e=start+Vector((.26,-.6,.18));rope([start,start+Vector((.2,-.1,.1)),e,e-UP*.95,(e.x+.25,.05,e.z+.15),(e.x+.5,.05,e.z+.05),(e.x+.45,.05,e.z+.35)],.048,.46)
    ROPES[cid]=dict(tight=f'rope_{cid}_tight',slack=f'rope_{cid}_slack',path=[[round(c,2) for c in p] for p in P])
# ---------------------------------------------------------------- walls
def run(o,L,turn_,gaps=(),top=None,h=H,v=.6,stones=.5,wains=True,low=False,outer=True):
    """One wall from its left end (seen from inside), with holes for gates: gaps = [(middle, width, height)]."""
    base=Wall(o,L,h,turn_);cuts=sorted(gaps);u=0;secs=[]
    for m,w,gh in cuts:secs.append((u,m-w/2,0));secs.append((m-w/2,m+w/2,gh));u=m+w/2
    secs.append((u,L,0));tp=top or (lambda u:h)
    for a,b,y0 in secs:
        if b-a<.05:continue
        w=Wall(tuple(base.at(a,y0)),b-a,h-y0,turn_,top=lambda u,a=a,y0=y0:tp(u+a)-.1-y0)
        if max(tp(a),tp(b))-y0<.3:continue
        w.back(v=v+.06)
        if y0==0 and wains and not low:boards(w,0,b-a,0,1.25,step=.36,mat='paint',pal='leaf',v=.25,cap=True,skip=lambda u,a=a:tp(u+a)<1.75);w.hole(0,b-a,0,1.36)
        w.blocks(cell=(.56,.42),v=v,deep=.08,wide=(1,3),tall=(1,1),cut=False,keep=lambda u,v:stones)
def capstones(a,b,topf,out,v=.62,skip=()):
    """The top of a wall between two points; out = unit vector away from the room."""
    a,b,out=Vector(a),Vector(b),Vector(out);L=(b-a).length;d=(b-a)/L;t=math.atan2(-d.z,d.x);u=0
    while u<L-.05:
        q=min(rng.uniform(.8,1.2),L-u);q=L-u if L-u-q<.45 else q;m=u+q/2;h=topf(m)
        if not any(s0<m<s1 for s0,s1 in skip):
            c=a+d*m+out*.36;rock((c.x,h-.34,c.z),(q-.02,.36,.8),v=v+J(.09),bevel=.07,jit=.02,rot=(0,t,0));e0,e1=a+d*u+out*.74,a+d*(u+q)+out*.74;Q=[Vector((e0.x,-.5,e0.z)),Vector((e1.x,-.5,e1.z)),Vector((e1.x,h-.3,e1.z)),Vector((e0.x,h-.3,e0.z))];N=(Q[1]-Q[0]).cross(Q[2]-Q[0]);add(Q if N.dot(out)>0 else Q[::-1],'stone',[tint('stone',.08)]*2+[tint('stone',.3)]*2 if N.dot(out)>0 else [tint('stone',.3)]*2+[tint('stone',.08)]*2,reg='stone')
        u+=q
def motes(w,d,n=54,nodes=3,y=(.4,3.6)):
    """Dust in the light: tiny sparks in slow groups. Returns tracks for the clip."""
    tr={}
    for k in range(nodes):
        nm=f'dust{k}'
        with node(nm,(0,0,0)):
            for i in range(n//nodes):
                x,z,yy=J(w/2-.6),J(d/2-.6),rng.uniform(*y);s=rng.uniform(.012,.028);c=np.array((.75,.55,.25))*rng.uniform(.4,1);add([(x-s,yy,z),(x,yy-s*.8,z+s*.6),(x+s,yy,z),(x,yy+s*.8,z-s*.6)],'ray',[c]*4,reg='plain',ao=0)
        tr[nm]=key(lambda t,k=k:(None,None,(.5*sin(tau*t+k*2),.22*sin(tau*2*t+k),.35*cos(tau*t+k))),24)
    return tr
# ---------------------------------------------------------------- the heavy things (loads of room 3, the hoist)
def bathtub(v=.86):
    ov=lambda k,y,vv,w=.95,d=.52:[((sin(tau*i/18)*w*k*(1+.06*(sin(tau*i/18)>0)),y+(.12*max(0,sin(tau*i/18))**3 if y>.6 else 0),cos(tau*i/18)*d*k),tint('cream',vv+.09*cos(tau*i/18)-.06*sin(tau*i/18))) for i in range(18)]
    loft([ov(.6,.18,v-.5),ov(.84,.28,v-.3),ov(.96,.52,v-.14),ov(1.0,.78,v-.06),ov(1.08,.83,v+.08),ov(1.07,.88,v+.12),ov(.97,.86,v),ov(.88,.6,v-.25),ov(.62,.4,v-.3)],'paint','plain',(True,False));disc((0,0),.62,.42,'paint','cream',.55,n=14,rz=.32)
    for sx in(-.6,.6):
        for sz in(-.3,.3):tube([(sx,.3,sz,.06),(sx*1.12,.16,sz*1.2,.05),(sx*1.16,.05,sz*1.35,.075)],.06,pal='brass',v=.6,n=6)
    tube([(1.02,.86,-.05),(1.05,1.12,-.05),(.9,1.18,-.03),(.84,1.08,-.02)],.032,pal='brass',v=.66,n=5);[ball((1.0,1.0,-.05+q),.045,pal='brass',v=.8,n=6,m=3) for q in(-.1,.1)]
def piano(back=True):
    rock((0,0,-.18),(1.75,1.28,.42),'paint','wood',.44,.03,reg='wood',jit=.004,along=(1,0,0));bar((-.94,1.32,-.16),(.94,1.32,-.16),.54,.08,v=.6);rock((0,.56,.16),(1.75,.13,.42),'paint','wood',.5,.02,reg='wood',jit=.004);[bar((x,0,.3),(x,.56,.3),.09,v=.56) for x in(-.8,.8)]
    for a,b in((-.78,-.05),(.05,.78)):rect(a,b,.84,1.18,.036,'paint','leaf',.3);cut([(a+.08,.88),(b-.08,.88),(b-.08,1.14),(a+.08,1.14)],.036,.045,pal='wood',v=.54)
    n=18
    for j in range(n):
        a=-.78+1.56*j/n;b=a+1.56/n-.008;add([(a,.735,.36),(b,.735,.36),(b,.735,.08),(a,.735,.08)],'paint',tint('cream',.95),reg='plain');rect(a,b,.68,.735,.363,'paint','cream',.72)
        if j%7 not in(2,6):rock((b+.004,.735,.15),(.04,.03,.15),'paint','iron',.3,.004,reg='plain',jit=0)
    for x in(-.5,.55):turn([(1.36,.05,.5),(1.4,.02,.6),(1.5,.03,.7)],n=6,at=(x,0,-.1));candle((x,1.5,-.1),.12,.02,lit=False)
def tallclock():
    rock((0,0,0),(.72,.5,.44),'paint','wood',.44,.03,reg='wood',jit=.004);rock((0,.5,0),(.54,1.15,.36),'paint','wood',.5,.02,reg='wood',jit=.004,along=(0,1,0));rock((0,1.65,0),(.74,.62,.46),'paint','wood',.46,.03,reg='wood',jit=.004);cut([(-.4,2.27),(.4,2.27),(.3,2.4),(.12,2.36),(0,2.52),(-.12,2.36),(-.3,2.4)],-.18,.22,pal='wood',v=.56,reg='wood',back=True)
    rect(-.17,.17,.62,1.52,.186,'paint','leaf',.2);tube([(0,1.5,.2),(.03,.86,.2)],.012,v=.7,n=3);cut(oval(.035,.82,.075,.075,10),.195,.215,pal='brass',v=.76);cut(oval(0,1.95,.24,.24,14),.23,.25,pal='brass',v=.66);cut(oval(0,1.95,.2,.2,14),.25,.255,pal='cream',v=.93);[cut([(sin(a)*.165-.01,1.95+cos(a)*.165-.01),(sin(a)*.165+.01,1.95+cos(a)*.165-.01),(sin(a)*.165,1.95+cos(a)*.165+.02)],.255,.258,pal='iron',v=.2) for a in(tau*i/12 for i in range(12))]
    for a,l in((-.5,.11),(1.05,.16)):cut([(-cos(a)*.012,1.95+sin(a)*.012),(cos(a)*.012,1.95-sin(a)*.012),(sin(a)*l,1.95+cos(a)*l)],.258,.262,pal='iron',v=.1)
def stove_(lit=False):
    for x in(-.42,.42):
        for z in(-.26,.26):ball((x,.07,z),(.06,.09,.06),pal='iron',v=.5,n=6,m=3)
    rock((0,.12,0),(1.1,.72,.74),'paint','iron',.42,.05,reg='plain',jit=.004,cut=.07);rock((0,.84,0),(1.22,.08,.86),'paint','iron',.6,.03,reg='plain',jit=.004);q=[(-.28,.26),(.28,.26),(.28,.56),(0,.7),(-.28,.56)]
    if lit:add([(x,y,.38) for x,y in q],'glow',(1,1,1),uv=[px('sheet',.5+x,1-y,GLOW) for x,y in q],ao=0);lamps((0,.5,.8),3.0,1.6)
    else:cut(q,.37,.38,pal='iron',v=.12)
    [bar((x,.26,.39),(x,.66,.39),.03,pal='iron',v=.52,reg='plain',ends=False) for x in(-.14,0,.14)];tube([(-.3,.24,.4),(-.3,.58,.4),(0,.74,.4),(.3,.58,.4),(.3,.24,.4),(-.3,.24,.4)],.03,pal='brass',v=.66,n=4)
    for x in(-.28,.28):disc((x,.02),.2,.926,'paint','iron',.34,n=10)
def wardrobe(open_=False):
    rock((0,.1,0),(1.5,1.95,.66),'paint','wood',.46,.03,reg='wood',jit=.004,along=(0,1,0));rock((0,0,0),(1.6,.12,.74),'paint','wood',.38,.03,reg='wood',jit=.004);cut([(-.82,2.05),(.82,2.05),(.7,2.2),(.3,2.24),(0,2.42),(-.3,2.24),(-.7,2.2)],-.34,.4,pal='wood',v=.58,reg='wood',back=True)
    for sd in(-1,1):rect(*sorted((sd*.04,sd*.7)),.2,1.96,.336,'paint','wood',.56,reg='wood');cut([(sd*.12,1.1),(sd*.62,1.1),(sd*.62,1.7),(sd*.37,1.88),(sd*.12,1.7)],.336,.35,pal='leaf',v=.32);cut([(sd*.12,.3),(sd*.62,.3),(sd*.62,.98),(sd*.12,.98)],.336,.35,pal='leaf',v=.28);ball((sd*.075,1.08,.37),.03,v=.8,n=6,m=3)
    cut(oval(0,2.2,.09,.09,8),.4,.42,pal='brass',v=.75)
LOADS={'bathtub':(bathtub,.9,1.25),'piano':(piano,1.36,1.25),'grandfatherClock':(tallclock,2.5,1.15),'stove':(stove_,.93,1.35),'wardrobe':(wardrobe,2.4,1.2)}
def begin(sd):fresh();MOVES.clear();ROPES.clear();SIGNS.clear();LAMPN[0]=0;seed(sd)
def done(name,room,blocks,spots,anim=None,**x):
    r=DATA[room];w,d=r['size'];ex={'gate_'+g['id']:g['at'] for g in r['gates']}
    ex.update(x.pop('exits',{}));finish(name,blocks=[[round(float(c),2) for c in b] for b in blocks],stand=r['start'],anim=anim,ground=False,floor=False,reach=.8,
     extra=dict(room=True,dungeon='checkroom',id=room,floor=[w,d],round=bool(r.get('round')),walk=[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]],exits=ex,spots={'door':[*r['start'],3.14],**spots},moves=dict(MOVES),ropes=dict(ROPES),signs=list(SIGNS),
      hooks={c['id']:dict(at=c['at'],hooked=bool(c.get('hooked'))) for c in r['cleats']},lampNodes=[f'lamp{i}_on' for i in range(LAMPN[0])],**x))
def coat(at,l=1.15,pal='leaf',v=.36,nm=None,turn_=0):
    """A coat on a hanger. It swings a little. at = the rail above it."""
    x,y,z=at
    with place(at,turn=turn_):
        tube([(0,0,0),(0,-.1,0),(-.24,-.2,0)],.012,pal='brass',v=.7,n=3);tube([(0,-.1,0),(.24,-.2,0)],.012,pal='brass',v=.7,n=3);W=[(.02,.05,.0),(.25,.1,.2),(.24,.13,.5),(.27,.15,.8),(.33,.18,l)];n=9;rows=[]
        for w_,d_,dy in W:rows.append([((sin(tau*i/n)*w_,-.14-dy,cos(tau*i/n)*d_*(1+.12*sin(i*4))),tint(pal,v-.10*dy/l+.12*cos(tau*i/n)+.05*(i%2)),dy/l) for i in range(n)])
        for A,B in zip(rows,rows[1:]):
            for i in range(n):j=(i+1)%n;add([B[i][0],B[j][0],A[j][0],A[i][0]],'sway',[B[i][1],B[j][1],A[j][1],A[i][1]],reg='cloth',sm=True,sw=[B[i][2],B[j][2],A[j][2],A[i][2]])
        for sd in(-1,1):
            P=[(sd*.22,-.3,0,.075,.12),(sd*.31,-.62,.03,.07,.45),(sd*.33,-.92,.06,.075,.75)];R=[[((px_+cos(tau*k/6)*r*.8,py+.02*sin(tau*k/6),pz+sin(tau*k/6)*r),tint(pal,v-.02+.12*sin(tau*k/6)),q) for k in range(6)] for px_,py,pz,r,q in P]
            for A,B in zip(R,R[1:]):
                for i in range(6):j=(i+1)%6;add([B[i][0],B[j][0],A[j][0],A[i][0]][::1],'sway',[B[i][1],B[j][1],A[j][1],A[i][1]],reg='cloth',sm=True,sw=[B[i][2],B[j][2],A[j][2],A[i][2]])
            add([(sd*.02,-.2,.12),(sd*.13,-.24,.13),(sd*.06,-.5,.16)][::sd],'sway',tint(pal,v+.16),reg='cloth',sw=[.1,.1,.35])
        for k in range(3):q=.38+.18*k;add([(-.02,-q-.02,.165+.02*k),(.02,-q-.02,.165+.02*k),(.02,-q+.02,.165+.02*k),(-.02,-q+.02,.165+.02*k)],'sway',tint('brass',.8),reg='plain',sw=[q*.8]*4)
def chest(at,turn_=0,s=1.0,pal='leaf',v=.32):
    """A trunk with a prize in it. The lid is the node `chest_lid`: turn it by MOVES."""
    with place((at[0],0,at[1]),turn=turn_,scale=s):
        w,h,d=1.15,.5,.66;rock((0,0,0),(w,h,d),'paint',pal,v,.03,reg='wood',jit=.004,along=(1,0,0));[rect(x-.045,x+.045,.01,h,d/2+.01,'paint','brass',.62) for x in(-.4,0,.4)];add([(-w/2+.06,h+.004,d/2-.06),(w/2-.06,h+.004,d/2-.06),(w/2-.06,h+.004,-d/2+.06),(-w/2+.06,h+.004,-d/2+.06)],'glow',(1,1,1),uv=[px('round',*q,GLOW) for q in((.2,.8),(.8,.8),(.8,.2),(.2,.2))],ao=0)
        pv=world((0,h,-d/2))
        with node('chest_lid',tuple(pv)):
            n=6;q=lambda t,k=1:(h+sin(t)*.27*k,cos(t)*d/2*k);loft([[((x,q(pi*k/n)[0],q(pi*k/n)[1]),tint(pal,v+.02+.26*sin(pi*k/n+.3))) for k in range(n+1)] for x in(-w/2,0,w/2)],'paint','wood',(True,True),sm=False,close=False)
            for x in(-.4,0,.4):
                for k in range(n):(y0,z0),(y1,z1)=q(pi*k/n,1.02),q(pi*(k+1)/n,1.02);add([(x-.045,y0,z0),(x+.045,y0,z0),(x+.045,y1,z1),(x-.045,y1,z1)],'paint',tint('brass',.55+.25*sin(pi*(k+.5)/n)),reg='plain')
            rect(-.09,.09,h-.13,h+.05,d/2+.03,'paint','brass',.8);tag((.3,h+.12,d/2-.02),1.5)
    MOVES['chest_lid']=dict(turnX=-1.75,about=round(turn_,3))
def shell(room,zfull,floor=None,north=True,v=.6,stones=.4,south_gaps=()):
    """Floor, walls with holes for the gates, stones on top. zfull = the side walls are tall down to here, then they step down toward the camera."""
    r=DATA[room];w,d=r['size'];X,Z=w/2,d/2;top=lambda z:.62+(H-.62)*(1-smooth(zfull,max(zfull+.5,min(Z-.6,zfull+4.2)),z));G=r['gates'];N=[g for g in G if abs(g['at'][1]+Z)<.01];S=[g for g in G if abs(g['at'][1]-Z)<.01];W_=[g for g in G if abs(g['at'][0]+X)<.01];E=[g for g in G if abs(g['at'][0]-X)<.01]
    with node('shell'):
        if floor:floor()
        if north:run((-X,0,-Z),w,0,[(g['at'][0]+X,3.1,2.9) for g in N],None,v=v,stones=stones);capstones((-X-.74,0,-Z),(X+.74,0,-Z),lambda u:H,(0,0,-1),v=v+.04)
        run((-X,0,Z),d,90,[(Z-g['at'][1],3.1,2.9) for g in W_],lambda u:top(Z-u),v=v,stones=stones);run((X,0,-Z),d,270,[(g['at'][1]+Z,3.1,2.9) for g in E],lambda u:top(u-Z),v=v,stones=stones)
        capstones((-X,0,Z),(-X,0,-Z),lambda u:top(Z-u),(-1,0,0),v=v+.04);capstones((X,0,-Z),(X,0,Z),lambda u:top(u-Z),(1,0,0),v=v+.04)
        sk=[(X+.74+x-1.75,X+.74+x+1.75) for x in[g['at'][0] for g in S]+list(south_gaps)];capstones((-X-.74,0,Z),(X+.74,0,Z),lambda u:.62,(0,0,1),v=v+.04,skip=sk)
        for x in[g['at'][0] for g in S]+list(south_gaps):
            for i in range(3):z0,z1=Z+.8*i,Z+.8*(i+1);k0,k1=i/3,(i+1)/3;c=lambda k:blend(tint('oak',.5),(.05,.08,.18),k);add([(x-1.6,.0,z1),(x+1.6,.0,z1),(x+1.6,.0,z0),(x-1.6,.0,z0)],'paint',[c(k1)]*2+[c(k0)]*2,reg='wood',ao=.3)
        dp=2.6 if w>8 else .7                                             # beside a very small room the camera would see the hall's outside
        for g in N:passage(g['at'],0)
        for g in W_:passage(g['at'],pi/2,depth=dp)
        for g in E:passage(g['at'],-pi/2,depth=dp)
    for g in N:gate(g,0)
    for g in W_:gate(g,pi/2,posts=3.55)
    for g in E:gate(g,-pi/2,posts=3.55)
    for g in S:gate(g,pi,south=True)
    return Perimeter(w,d,top)
def rig_line(room,P,cid,gate_id,over=None):
    r=DATA[room];c=[c for c in r['cleats'] if c['id']==cid][0];g=[g for g in r['gates'] if g['id']==gate_id][0];X,Z=r['size'][0]/2,r['size'][1]/2;x,z=c['at'];tn=0 if abs(z)>X-abs(x)+.0 and z<0 else 0
    a,b=hook(c,tn);gx,gz=g['at'];south=abs(gz-Z)<.01;side=abs(abs(gx)-X)<.01;way=P.way(c['at'],g['at'])
    end=Vector((gx,1.45,gz-.12)) if south else Vector((gx-math.copysign(.44,gx),3.5,gz)) if side else Vector((gx,4.3,gz+.44))
    line(cid,way,a,b,end)
def loose(room,P,u0,u1,sag=.45):
    """A stretch of the Line that nobody pulls on: it hangs along the wall from pulley to pulley. u = meters around the room from the north-west corner."""
    n=max(1,round(abs(u1-u0)/3.6));Q=[P.point(u0+(u1-u0)*i/n) for i in range(n+1)]
    for p in Q:wheel_(p,'z',.11);tube([p,p+UP*.22],.025,pal='iron',v=.5,n=4)
    for a,b in zip(Q,Q[1:]):rope(hang(a,b,sag),.045,.5)
def floorboards(w,d,v=.46,tone='oak',L=(1.6,3.6),worn=()):
    """Old boards, lighter where feet have gone for a hundred years. worn = [(x0,z0,x1,z1)...]"""
    def sh(x,z):
        o=0
        for x0,z0,x1,z1 in worn:
            q=Vector((x1-x0,z1-z0,0));t=max(0,min(1,((x-x0)*q.x+(z-z0)*q.y)/max(q.length_squared,1e-6)));o=max(o,1-math.hypot(x-x0-q.x*t,z-z0-q.y*t)/1.5)
        return .16*max(0,o)-.07*smooth(w/2-2.2,w/2,abs(x))-.07*smooth(d/2-2.2,d/2,-z)
    planks(-w/2,w/2,-d/2,d/2,w=.42,v=v,pal=tone,L=L,shade=sh)
if __name__=='__main__':                                               # a sheet with everything on it, to look at
    begin(9);x=-6;z=-3.2
    for k,(w,h,f) in ITEMS.items():
        with place((x+w/2,0,z)):f();tag((0,h*.75,.3),1.2)
        x+=w+.25
        if x>5.4:x=-6;z+=1.05
    for i,k in enumerate(LIVES):
        with place((-5.4+1.32*i,0,2.3)):life(k)
    for i,k in enumerate(('bathtub','piano','grandfatherClock','stove','wardrobe')):
        with place((-4.4+2.3*i,0,3.9)):LOADS[k][0]()
    finish('checkroom_sheet',ground=True,floor=False,reach=.6)
