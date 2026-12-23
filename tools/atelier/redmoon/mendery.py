"""mendery: the workshop of Good as New, under the bridge of the Hanging Gardens. A river of drawers runs through it.
Inside x -8.5..8.5, z -6..6. Seventeen's place is the armchair in the big window (spot `seat17`). One clip, `live` (16 s)."""
from room import *
seed(1717)
X,Z0,Z1,H=8.5,-6.0,6.0,4.6
WX,WR,WS=1.35,1.75,1.55                                            # the window: middle, half width, height where the round part starts
SILL=.62
PALS=[('wood',.62),('wood',.5),('cream',.8),('mint',.6),('clay',.6),('brass',.66),('sea',.55),('plum',.6),('wood',.72),('leaf',.55),('cloth',.6),('reef',.66)]
def paint(p):return ('cloth' if p=='cloth' else 'paint',p)
def garden(x,z):return .06*sin(x*1.3)+.35*smooth(-7.5,-11,z)
with node('shell'):
    # ---------------------------------------------------------------- the garden behind the window, by night
    gx=[-9.8,-7,-4.6,-2.6,-1,.4,1.8,3.2,4.8,7,9.8];gz=[-12,-10.4,-9.2,-8.2,-7.4,-6.6]
    for a,b in zip(gx,gx[1:]):
        for c,d in zip(gz,gz[1:]):
            sh=lambda x,z:(.44+.08*sin(x*2+z))*(1-.72*smooth(2.6,8,abs(x-WX)))*(1-.7*smooth(-8.6,-12,z))
            add([(x,garden(x,z),z) for x,z in((a,d),(b,d),(b,c),(a,c))],'lit',[tint('kelp',sh(x,z)) for x,z in((a,d),(b,d),(b,c),(a,c))],reg='pave',ao=0,sm=True)
    for i in range(6):x=1.0+.22*sin(i*1.3)+.12*i;z=-6.9-.55*i;disc((x,z),.27,garden(x,z)+.03,'lit','deep',.74-.06*i,n=8,rz=.2,reg='pave')
    for x,z,r,n in((-.1,-7.5,.5,9),(2.9,-7.6,.55,10),(-1.2,-8.4,.7,9),(3.9,-8.7,.7,9),(.3,-9.6,.8,9),(2.2,-10,.8,8)):clump((x,garden(x,z)+r*.55,z),(r,r*.7,r),n,.78,leaf=.8)
    # ---------------------------------------------------------------- floor: old planks, mended with whatever there was
    planks(-X,X,Z0,Z1,w=.5,v=.62,L=(1.5,3.2),odd=(.15,[('cream',.60),('cream',.52),('mint',.44),('wood',.52),('clay',.5),('cream',.64),('plum',.5)]),shade=lambda x,z:.05*max(0,1-math.hypot(x-2,z)/7)-.10*smooth(6,8.5,abs(x)))
    def patch(x,z,w,d,kind):
        y=.016
        if kind=='tile':
            n=round(w/.3);m=round(d/.3)
            for i in range(n):
                for j in range(m):
                    t=(i*3+j*5)%8;gx_,gy,gw,gh=REG['glaze'];cx,cy=gx_+(t%4)*gw/4,gy+(t//4)*gh/2;a,b=x+i*.3+.008,x+(i+1)*.3-.008;c0,c1=z+j*.3+.008,z+(j+1)*.3-.008;add([(a,y,c1),(b,y,c1),(b,y,c0),(a,y,c0)],'paint',tint('glaze',.72+J(.1)),uv=[(cx+3,cy+gh/2-3),(cx+gw/4-3,cy+gh/2-3),(cx+gw/4-3,cy+3),(cx+3,cy+3)],ao=.4)
        else:
            flat([(0,0),(w,0),(w,d),(0,d)],y,'paint',kind[0],kind[1],reg='wood' if kind[0]!='brass' else 'plain',c=(x,z))
            for a,b in((.07,.07),(w-.07,.07),(w-.07,d-.07),(.07,d-.07)):ball((x+a,y+.01,z+b),.028,pal='brass',v=.85,n=5,m=2)
    patch(-.6,3.6,1.5,.9,'tile');patch(5.0,-3.2,.8,.5,('brass',.55));patch(-6.4,.5,.7,1.0,('sea',.5));patch(3.0,4.9,1.0,.5,('mint',.55));patch(-1.0,-2.6,.5,.5,('clay',.62));patch(6.6,1.6,.6,.9,('cream',.72))
    # ---------------------------------------------------------------- north wall: the arch of the bridge, walled in long ago
    w=Wall((-X,0,Z0),2*X,H);cu=X+WX
    add([w.at(0,0),w.at(cu-WR,0),w.at(cu-WR,H),w.at(0,H)],'stone',[tint('stone',.74)]*2+[tint('stone',.92)]*2,reg='plaster',ao=.5);add([w.at(cu+WR,0),w.at(2*X,0),w.at(2*X,H),w.at(cu+WR,H)],'stone',[tint('stone',.74)]*2+[tint('stone',.92)]*2,reg='plaster',ao=.5)
    add([w.at(cu-WR,0),w.at(cu+WR,0),w.at(cu+WR,SILL),w.at(cu-WR,SILL)],'stone',tint('stone',.7),reg='plaster')
    n=12;YS=SILL+WS
    for i in range(n):
        a,b=pi-pi*i/n,pi-pi*(i+1)/n;p=lambda t:(cu+cos(t)*WR,YS+sin(t)*WR);A,B=p(a),p(b);add([w.at(*A),w.at(*B),w.at(B[0],H),w.at(A[0],H)],'stone',tint('stone',.84),reg='plaster',ao=.5)
    w.arch(cu,SILL,2*WR,WS+WR,ring=.36,deep=.26,n=13,sill=False)
    for i in range(5):rock(w.at(cu-WR-.3+(2*WR+.6)*(i+.5)/5,SILL-.16,.16),((2*WR+.6)/5-.012,.17,.52),v=.88+J(.06),bevel=.04,jit=.01)
    for u in(-WR*.36,WR*.36):bar(w.at(cu+u,SILL,.06),w.at(cu+u,YS+sqrt(WR**2-u*u),.06),.075,v=.62)
    for y in(SILL+.78,YS):bar(w.at(cu-WR,y,.06),w.at(cu+WR,y,.06),.075,v=.66)
    for i in range(1,4):a=pi*i/4;tube([w.at(cu+cos(a)*WR*.36,YS+sin(a)*WR*.36,.07),w.at(cu+cos(a)*WR,YS+sin(a)*WR,.07)],.032,pal='wood',v=.6,n=4,caps=False)
    tube([w.at(cu+cos(pi*i/8)*WR*.36,YS+sin(pi*i/8)*WR*.36,.07) for i in range(9)],.034,pal='wood',v=.62,n=4,caps=False)
    # big arch of the bridge over everything, springing from the corners
    k=23;AX,AY=X-.42,H-1.62
    E_=lambda a,o:(X-cos(a)*(AX+o),1.0+sin(a)*(AY+o))
    for i in range(k):
        a0,a1=pi*i/k,pi*(i+1)/k;o1=.44+J(.05);v=.84+J(.1);q=[E_(a0,0),E_(a1,0),E_(a1,o1),E_(a0,o1)][::-1]
        if q[0][1]<0:continue
        c0=(sum(p[0] for p in q)/4,sum(p[1] for p in q)/4);f=[w.at(p[0]+(c0[0]-p[0])*.09,min(H-.3,p[1]+(c0[1]-p[1])*.09),.24) for p in q];b=[w.at(p[0]+(c0[0]-p[0])*.02,min(H-.3,p[1]),0) for p in q]
        if (f[1]-f[0]).cross(f[2]-f[0]).z<0:f=f[::-1];b=b[::-1]
        add(f,'stone',[tint('stone',v+J(.03)) for _ in f],reg='stone')
        for j in range(4):l=(j+1)%4;add([b[j],b[l],f[l],f[j]],'stone',[tint('stone',v-.32)]*2+[tint('stone',v+.02+.1*(f[j].x-f[l].x>0))]*2,reg='stone')
    DU=14.65;w.hole(DU-1.0,DU+1.0,0,2.75);w.hole(0,8.0,0,3.4);w.hole(11.6,13.6,.9,3.6)
    w.blocks(cell=(.5,.42),v=.76,deep=.07,wide=(1,3),tall=(1,1),cut=False,keep=lambda u,v:.34)
    w.arch(DU,0,1.35,2.35,ring=.28,deep=.24,n=7);w.door(DU,0,1.35,2.35,mat='paint',pal='brass',v=.52,planks=5)
    for (a,b,c,d,p) in((-.5,.6,-.05,.95,'mint'),(.12,1.25,.52,1.6,'clay')):add([w.at(DU+a,b,.075),w.at(DU+c,b,.075),w.at(DU+c,d,.075),w.at(DU+a,d,.075)],'paint',tint(p,.62),reg='wood')
    # side walls = the piers of the bridge, stepping down
    top=lambda z:.6+(H-.6)*(1-smooth(-5.0,3.2,z))
    for sd in(-1,1):
        e=Wall((-X,0,Z1),Z1-Z0,H,90,top=lambda u:top(Z1-u)-.1) if sd<0 else Wall((X,0,Z0),Z1-Z0,H,270,top=lambda u:top(Z0+u)-.1)
        e.back(v=.72);e.blocks(cell=(.62,.5),v=.74,deep=.09,wide=(1,3),tall=(1,1),cut=False,keep=lambda u,v:.75)
        z=Z0
        while z<Z1-.05:
            L=min(rng.uniform(.8,1.15),Z1-z);L=Z1-z if Z1-z-L<.4 else L;h=top(z+L/2);rock((sd*(X+.4),h-.34,z+L/2),(.86,.36,L-.02),v=.8+J(.1),bevel=.07,jit=.02)
            xo=sd*(X+.8);add([(xo,-.4,z+L*(sd>0)),(xo,-.4,z+L*(sd<0)),(xo,h-.3,z+L*(sd<0)),(xo,h-.3,z+L*(sd>0))],'stone',[tint('stone',.12)]*2+[tint('stone',.4)]*2,reg='stone');z+=L
    x=-X-.8
    while x<X+.75:
        L=min(rng.uniform(.9,1.35),X+.8-x);L=X+.8-x if X+.8-x-L<.5 else L;rock((x+L/2,-.35,Z1+.3),(L-.02,.60+J(.05),.62),v=.72+J(.1),bevel=.08,jit=.02);x+=L
    x=-X-.8
    while x<X+.75:                                                 # the edge of the bridge above, with its railing broken off
        L=min(rng.uniform(.9,1.35),X+.8-x);L=X+.8-x if X+.8-x-L<.5 else L;rock((x+L/2,H-.3,Z0-.28),(L-.02,.36+J(.03),1.0),v=.86+J(.08),bevel=.08,jit=.02);x+=L
    for x,h in((-8.6,.75),(-7.9,.7),(-7.2,.42),(7.2,.3),(7.9,.7),(8.6,.75)):turn([(0,.13,.5),(.12*h,.13,.72),(.4*h,.15,.76),(.8*h,.07,.7),(h,.13,.85)],mat='stone',pal='stone',n=8,at=(x,H+.04,Z0-.4),caps=(False,True))
    for x,q,n in((-6.3,.7,12),(-4.4,.5,8),(-.9,.5,9),(8.2,.6,9)):clump((x,H+.2,Z0+.0),(q,.26,.36),n,.8,trail=0);[card((x+dx,H-.05,Z0+.32),.95,'sprig',.66+J(.08),face=(0,.3,1),hang=True,aspect=1.3,spread=.12) for dx in(-.4,.1,.5)]
mark('the river of drawers')
# ---------------------------------------------------------------- the river of drawers
def front(o,ax,n,w,h,pal,v,knob='brass'):
    """The face of one drawer: raised, with a knob. o = its lower left corner."""
    g=.018;P=lambda a,b,d:o+ax*a+UP*b+n*d;A=[P(g,g,0),P(w-g,g,0),P(w-g,h-g,0),P(g,h-g,0)];e=.035;B=[P(g+e,g+e,.035),P(w-g-e,g+e,.035),P(w-g-e,h-g-e,.035),P(g+e,h-g-e,.035)];m,p=paint(pal)
    for j,dv in enumerate((-.2,-.06,.16,-.02)):k=(j+1)%4;add([A[j],A[k],B[k],B[j]],m,tint(p,v+dv),reg='wood')
    add(B,m,[tint(p,v-.04)]*2+[tint(p,v+.05)]*2,reg='wood',along=ax);ball(P(w/2,h/2,.06),.03 if h<.25 else .036,pal=knob,v=.8,n=5,m=3)
FILL=[('deep','marble'),('sea','button'),('deep','marble'),('mint','button'),('deep','marble'),('brass','gear'),('sea','marble')]
def inside(c,ax,n,w,d,y,i):
    """What is in an open drawer."""
    pal,kind=FILL[i%len(FILL)];add([c+ax*a+n*b+UP*(y-.05) for a,b in((-w/2,d/2),(w/2,d/2),(w/2,-d/2),(-w/2,-d/2))],'paint',tint(pal,.5),reg='plain')
    for k in range(6):
        p=c+ax*(-w*.3+w*.3*(k%3)+J(.03))+n*(-d*.22+d*.44*(k//3)+J(.03))+UP*(y-.02+J(.015))
        if kind=='marble':ball(p,.068+J(.012),pal=pal,v=(.60 if pal=='deep' else .7)+J(.1),n=6,m=4)
        elif kind=='button':t=J(1);turn([(0,.07,.5),(.028,.075,.72),(.03,.045,.55)],pal=rng.choice([pal,pal,'cream','reef']),n=7,at=p)
        else:turn([(0,.07,.45),(.03,.075,.75)],pal='brass',n=6,at=p,sm=False,phase=rng.random())
def column(c,ax,n,w,d,H_,rows,i,open_=None):
    """One stack of drawers. c = middle of its foot."""
    ax,n,c=Vector(ax),Vector(n),Vector(c);h=H_/rows;pal,v=PALS[(i*7+3)%len(PALS)] if i%3 else ('wood',.56);m,p=paint(pal);o=c-ax*w/2+n*d/2
    add([o+n*0,o+ax*w,o+ax*w+UP*H_,o+UP*H_],'paint',tint('wood',.16),reg='wood')
    for s in(-1,1):a=c+ax*s*w/2;q=[a+n*d/2,a-n*d/2,a-n*d/2+UP*H_,a+n*d/2+UP*H_];add(q if s>0 else q[::-1],'paint',tint('wood',.42),reg='wood')
    for r in range(rows):
        pal,v=PALS[(i*5+r*7+(i*r)%3)%len(PALS)];front(o+UP*h*r+n*.004,ax,n,w,h,pal,v+J(.05))
    return o,h
# along the wall it is a wave
xs=-8.25;i=0;WAVE=[]
while xs<-1.05:
    w_=.50+.06*(i%2);t=(xs+8.25)/7.2;hh=.95+1.5*(.5+.5*cos(t*pi*2.0+.25))**1.3*(1-.35*t);hh=round(hh/.29)*.29+.02
    column((xs+w_/2,0,Z0+.42),(1,0,0),(0,0,1),w_-.012,.62,hh,round(hh/.29),i);add([(xs,hh,Z0+.73),(xs+w_-.012,hh,Z0+.73),(xs+w_-.012,hh,Z0+.05),(xs,hh,Z0+.05)],'paint',tint('wood',.72+J(.05)),reg='wood',along=(1,0,0));WAVE.append((xs+w_/2,hh));xs+=w_;i+=1
# then it leaves the wall and winds through the room, open on top
RP=[(-.85,-5.35),(-.75,-4.4),(-1.5,-3.35),(-3.0,-2.65),(-4.35,-1.75),(-4.75,-.45),(-3.9,.7),(-2.75,1.65),(-2.5,2.9),(-3.3,4.0),(-4.6,4.75),(-5.6,5.55)]
def spline(P,k=8):
    P=[np.array(p,float) for p in P];o=[]
    for i in range(len(P)-1):
        a,b,c,d=(P[max(0,min(len(P)-1,i+j))] for j in(-1,0,1,2))
        for j in range(k):t=j/k;o.append(b+.5*t*((c-a)+t*((2*a-5*b+4*c-d)+t*(-a+3*b-3*c+d))))
    return o+[P[-1]]
S=spline(RP);L=[0]
for a,b in zip(S,S[1:]):L.append(L[-1]+np.linalg.norm(b-a))
def at(s):j=min(len(S)-2,max(0,int(np.searchsorted(L,s))-1));t=(s-L[j])/(L[j+1]-L[j]);p=S[j]+(S[j+1]-S[j])*t;d=S[j+1]-S[j];return p,d/np.linalg.norm(d)
RIV=[];s=.24;i=0;step=.475
while s<L[-1]-.2:
    p,d=at(s);u=s/L[-1];gap=.545<u<.665
    if not gap:
        hh=.86-.44*u+.07*sin(s*2.2);ax=Vector((d[0],0,d[1]));n=ax.cross(UP)*-1;n=n if n.x>0 or n.z>.3 else -n;n=Vector((n.x,0,n.z)).normalized();ax=UP.cross(n);rows=2 if hh>.55 else 1;c=Vector((p[0],0,p[1]));w_=step+.05;dd=.74
        o,h=column(c,ax,n,w_,dd,hh,rows,i+20);b=c-n*dd/2;add([b+ax*w_/2,b-ax*w_/2,b-ax*w_/2+UP*hh,b+ax*w_/2+UP*hh],'paint',tint('wood',.36),reg='wood')
        pal,v=PALS[(i*5+2)%len(PALS)];m,pp=paint(pal);q=.05
        for a0,b0,a1,b1 in((-w_/2,dd/2,w_/2,dd/2-q),(-w_/2,-dd/2+q,w_/2,-dd/2),(-w_/2,dd/2,-w_/2+q,-dd/2),(w_/2-q,dd/2,w_/2,-dd/2)):add([c+ax*a0+n*b0+UP*hh,c+ax*a1+n*b0+UP*hh,c+ax*a1+n*b1+UP*hh,c+ax*a0+n*b1+UP*hh],m,tint(pp,v+.16),reg='wood')
        inside(c,ax,n,w_-2*q,dd-2*q,hh,i);RIV.append((p[0],p[1]))
    s+=step;i+=1
# the ford: three flat stones and a rope across
FORD,d=at(L[-1]*.605);disc((FORD[0],FORD[1]),.42,.03,'paint','mint',.62,n=10,reg='cloth')
# loose drawers that drifted out at the end, and one that is home to a mouse
for x,z,t,k in((-6.55,5.2,.5,3),(-5.0,3.75,-.4,1)):
    with place((x,0,z),turn=t):
        for a,b in(((-.26,.1,.2),(.26,.1,.2)),((.26,.1,.2),(.26,.1,-.2)),((.26,.1,-.2),(-.26,.1,-.2)),((-.26,.1,-.2),(-.26,.1,.2))):bar(a,b,.03,.2,v=.66,ends=False)
        inside(Vector((0,0,0)),Vector((1,0,0)),Vector((0,0,1)),.48,.36,.14,k)
MO=Vector((WAVE[5][0],WAVE[5][1],Z0+.5))
with node('mouse',tuple(MO)):
    ball(MO+Vector((0,.08,0)),(.09,.085,.12),pal='cream',v=.72,n=8,m=5);ball(MO+Vector((0,.12,.13)),(.055,.05,.07),pal='cream',v=.78,n=7,m=4);ball(MO+Vector((0,.12,.2)),.016,pal='bloom',v=.6,n=5,m=3)
    for sd in(-1,1):ball(MO+Vector((sd*.05,.18,.1)),(.045,.045,.015),pal='bloom',v=.75,n=7,m=4);ball(MO+Vector((sd*.028,.145,.18)),.012,pal='iron',v=.05,n=4,m=2)
    tube([MO+Vector((0,.05,-.1)),MO+Vector((.1,.06,-.2)),MO+Vector((.24,.05,-.16))],.012,pal='bloom',v=.7,n=3)
# things standing on the wave
def teapot(at,s,pal,v,crack=True):
    x,y,z=at;turn([(0,.1*s,v-.2),(.04*s,.16*s,v),(.16*s,.18*s,v+.08),(.26*s,.11*s,v+.15),(.29*s,.03*s,v+.1),(.33*s,.03*s,v+.25)],pal=pal,n=10,at=at);tube([(x+.15*s,y+.1*s,z,.035*s),(x+.27*s,y+.17*s,z,.026*s),(x+.31*s,y+.27*s,z,.02*s)],.03,pal=pal,v=v+.05,n=5);tube([(x-.15*s,y+.22*s,z),(x-.29*s,y+.2*s,z),(x-.27*s,y+.08*s,z),(x-.16*s,y+.07*s,z)],.018*s,pal='brass',v=.75,n=4,caps=False)
    if crack:tube([(x-.05*s,y+.25*s,z+.115*s),(x+.02*s,y+.19*s,z+.178*s),(x-.02*s,y+.12*s,z+.182*s),(x+.05*s,y+.05*s,z+.165*s)],.009*s,pal='brass',v=.95,n=3,caps=False)
for j,(k,f) in enumerate(((0,lambda p:teapot(p,1.2,'sea',.6)),(1,lambda p:jar((p[0],p[1]+.2,p[2]),1.1,'brass',.8)),(3,lambda p:teapot(p,1.5,'reef',.62)),(7,lambda p:candle(p,.34,.05)),(9,lambda p:teapot(p,1.0,'cream',.86)),(11,lambda p:pot(p,.6,kind='leaf',n=9)))):
    if k<len(WAVE):f((WAVE[k][0],WAVE[k][1],Z0+.42))
mark('clocks on the wall. Each one is sure.')
# ---------------------------------------------------------------- clocks on the wall. Each one is sure.
def clock(u,v,r,t,pal,pv,pend=None,nm=None):
    c=w.at(u,v,.12);n=16;rows=[]
    ringp=lambda q,d:[w.at(u+cos(tau*i/n)*q,v+sin(tau*i/n)*q,d) for i in range(n)]
    A,B,C=ringp(r*1.18,.03),ringp(r*1.14,.15),ringp(r*.94,.12)
    m,p=paint(pal)
    for i in range(n):
        j=(i+1)%n;up=sin(tau*(i+.5)/n);add([A[i],A[j],B[j],B[i]],m,tint(p,pv-.1+.2*up),reg='wood');add([B[i],B[j],C[j],C[i]],m,tint(p,pv+.14),reg='wood')
    add(C,'paint',[tint('cream',.94) for _ in C],reg='plain')
    for i in range(12):a=tau*i/12;q=[(cos(a)*r*.7,sin(a)*r*.7),(cos(a)*r*.86,sin(a)*r*.86)];s_=.018*r/.3;px_,py=-sin(a)*s_,cos(a)*s_;add([w.at(u+q[0][0]-px_,v+q[0][1]-py,.13),w.at(u+q[1][0]-px_,v+q[1][1]-py,.13),w.at(u+q[1][0]+px_,v+q[1][1]+py,.13),w.at(u+q[0][0]+px_,v+q[0][1]+py,.13)][::-1],'paint',tint('iron',.3),reg='plain')
    for a,l,b in((pi/2-tau*(t%12)/12,.48,.03),(pi/2-tau*(t%1),.74,.02)):px_,py=-sin(a)*b*r/.3,cos(a)*b*r/.3;add([w.at(u-px_,v-py,.145),w.at(u+cos(a)*r*l,v+sin(a)*r*l,.145),w.at(u+px_,v+py,.145),w.at(u-cos(a)*r*.12,v-sin(a)*r*.12,.145)],'paint',tint('iron',.12),reg='plain')
clock(5.55,3.05,.40,9.95,'clay',.6);clock(4.45,2.62,.25,10.2,'mint',.6);clock(3.55,3.0,.30,9.7,'plum',.6);clock(6.55,3.3,.22,10.1,'brass',.62)
for nm,u,v,r,p in(('pend0',5.55,2.42,.11,'brass'),('pend1',3.55,2.52,.09,'brass')):
    c=w.at(u,v+.42,.1)
    with node(nm,tuple(c)):bar(c,c-UP*.62,.018,pal='brass',v=.6,reg='plain',ends=False);turn([(-.03,.05,.5),(0,r,.7),(.03,.05,.8)],pal=p,n=9,at=tuple(c-UP*.66))
mark("Seventeen's place: the armchair in the w")
# ---------------------------------------------------------------- Seventeen's place: the armchair in the window, his drawer, his winding key
SX,SZ=WX,Z0+1.25
turn([(0,1.75,.44),(.012,1.74,.5)],mat='cloth',pal='cloth',n=24,at=(SX,0,SZ+.2),reg='cloth',squash=.72)
with place((SX+.1,0,SZ),turn=-.12):
    for x in(-.36,.36):
        for z in(-.3,.3):turn([(0,.04,.4),(.16,.06,.6)],pal='wood',n=6,at=(x,0,z))
    soft((0,.12,0),(.98,.22,.86),'paint','mint',.5);soft((0,.32,.06),(.72,.14,.7),'paint','brass',.62);soft((0,.32,-.36),(.94,.95,.28),'paint','mint',.58,puff=.35)
    for sd in(-1,1):soft((sd*.45,.3,.02),(.24,.42,.86),'paint','mint',.56,puff=.35)
    add([(.1,.95,-.205),(.36,.98,-.205),(.33,1.2,-.215),(.08,1.18,-.215)],'cloth',tint('cloth',.66),reg='cloth');add([(-.38,.62,-.2),(-.16,.6,-.2),(-.14,.84,-.2),(-.36,.86,-.2)],'paint',tint('cream',.86),reg='cloth')
    soft((.02,.05,.66),(.6,.13,.4),'cloth','cloth',.62);[ball((x,.04,z),(.04,.05,.04),pal='wood',v=.5,n=6,m=3) for x in(-.2,.24) for z in(.54,.78)]
turn([(0,.17,.4),(.05,.14,.5),(.1,.05,.5),(.5,.045,.5),(.54,.3,.62),(.58,.31,.82)],pal='wood',n=12,at=(SX+1.15,0,SZ+.25),reg='wood');mug((SX+1.02,.58,SZ+.3),.85,'cream',.86,t=2);tube([(SX+1.2,.62,SZ+.12),(SX+1.38,.62,SZ+.2)],.022,pal='brass',v=.75,n=5);[tube([(SX+1.38+.07*sd+cos(tau*k/8)*.065,.62,SZ+.2+.03*sd+sin(tau*k/8)*.065) for k in range(9)],.016,pal='brass',v=.8,n=4,caps=False) for sd in(-1,1)]
with place((SX-1.28,0,SZ+.1),turn=.35):                                # the drawer full of notes, all signed "Yours, me"
    rock((0,0,0),(.6,.62,.46),'paint','wood',.58,.02,reg='wood',jit=.004);front(Vector((-.27,.06,.232)),Vector((1,0,0)),Vector((0,0,1)),.54,.24,'brass',.56);rock((0,.33,.2),(.52,.2,.44),'paint','wood',.74,.015,reg='wood',jit=.003);add([(-.23,.535,.4),(.23,.535,.4),(.23,.535,.02),(-.23,.535,.02)],'paint',tint('wood',.3),reg='wood')
    for k in range(9):x=-.19+.047*k;add([(x-.02,.5,.36),(x+.06,.5,.36),(x+.05+J(.02),.62+J(.03),.2),(x-.03,.62,.2)],'paint',tint('cream',.82+J(.12)),reg='plain')
    candle((.17,.62,-.12),.2,.035)
bracket(w,cu-WR-.72,2.9,out=.6,s=.9);light((SX-1.6,2.2,SZ),r=5)
bracket(w,cu+WR+.72,2.9,out=.6,s=.9)
mark('the workbench in the middle, under the b')
# ---------------------------------------------------------------- the workbench in the middle, under the big lamp
BX,BZ=3.1,.35
with place((BX,0,BZ),turn=-.06):
    for x in(-1.25,1.25):rock((x,0,0),(.42,.8,.92),'paint','wood',.7,.02,reg='slat',jit=.006,along=(0,1,0))
    bar((-1.2,.25,-.1),(1.2,.25,-.1),.7,.07,v=.6)
    for j,(p,v) in enumerate((('wood',.68),('wood',.6),('mint',.56),('wood',.72))):bar((-1.65+.05*(j%2),.86,-.42+.28*j),(1.65-.07*(j%2),.86,-.42+.28*j),.27,.12,v=v,pal=p)
    top=.925
    bar((1.5,.78,.6),(1.5,1.12,.6),.14,.2,pal='iron',v=.55,reg='plain');bar((1.5,.78,.76),(1.5,1.12,.76),.1,.2,pal='iron',v=.62,reg='plain');tube([(1.22,.95,.86),(1.78,.95,.86)],.022,pal='brass',v=.75,n=5)       # vise
    # the blue plate with a happy bird, in pieces
    for k in range(6):
        a0,a1=tau*k/6+.1,tau*(k+1)/6+.1;m=(a0+a1)/2;o=(-.45+cos(m)*(.05+.05*(k%3)),.12+sin(m)*(.05+.04*(k%2)));P=[(o[0],o[1])]+[(o[0]+cos(a0+(a1-a0)*q/3)*.27,o[1]+sin(a0+(a1-a0)*q/3)*.27) for q in range(4)]
        flat(P,top+.015+.004*k,'paint','sea',.62,reg='plain');flat([(o[0]+(x-o[0])*.72,o[1]+(z-o[1])*.72) for x,z in P],top+.02+.004*k,'paint','cream',.92,reg='plain')
        if k in(1,2):flat([(o[0]+(x-o[0])*.45,o[1]+(z-o[1])*.45) for x,z in P],top+.026+.004*k,'paint','reef',.7,reg='plain')
    for x,z,p,h in((.15,-.3,'brass',.24),(.42,-.22,'clay',.18),(-1.1,-.3,'mint',.2)):turn([(0,.11,.4),(.03,.12,.6),(h*.9,.11,.7),(h,.125,.85),(h*.92,.09,.2)],pal=p,n=9,at=(x,top,z));bar((x,top+h*.5,z),(x+.12,top+h+.22,z-.05),.03,v=.72)
    ball((.15,top+.24,-.3),(.1,.03,.1),pal='cream',v=.9,n=8,m=3);[ball((.27,top+.2-.06*k,-.29),.022,pal='cream',v=.92,n=5,m=3) for k in range(3)]     # too much glue
    turn([(0,.1,.3),(.03,.1,.6),(.05,.03,.6),(.36,.025,.6)],pal='brass',n=8,at=(.95,top,-.22));tube([(.95,top+.34,-.22),(.85,top+.6,-.1),(.62,top+.66,.02)],.022,pal='brass',v=.7,n=4);turn([(-.12,.17,.55),(-.02,.1,.7),(.05,.04,.8)],pal='reef',n=10,at=(.58,top+.62,.05));dot((.58,top+.5,.05),.05)
    for k in range(3):tube([(-1.35+.13*k,top+.02,.3),(-1.3+.13*k,top+.02,-.05)],.02,pal='wood',v=.75,n=4);rock((-1.3+.13*k,top,-.12),(.09,.07,.06),'paint','iron',.6,.01,reg='plain',jit=0)
    ball((1.0,top+.1,.2),.11,mat='cloth',pal='cloth',v=.7,n=8,m=5,reg='cloth');book((-.95,top,.3),(.42,.05,.3),'plum',.5,.2)
    with place((.25,top,.22),turn=.3):                                     # a music drum, half its pins gone
        loft([[((x,.1+sin(tau*k/10)*.085,cos(tau*k/10)*.085),tint('brass',.6+.22*sin(tau*k/10))) for k in range(10)] for x in(-.2,.2)],'paint','plain',(True,True))
        for k in range(16):a=.4+k*.17;x=-.17+.34*((k*.382)%1);ball((x,.1+sin(a)*.09,cos(a)*.09),.013,pal='cream',v=.95,n=4,m=2)
lamps((BX+.55,1.4,BZ+.05),3.4,1.7);light((BX,1.7,BZ+.2),r=6.5)
stool((BX-.4,0,BZ+1.25),.55,.24,cloth=('cloth','cloth'));stool((BX+1.2,0,BZ+1.35),.4,.2)
mark('kites, tools and the shelf by the door')
# ---------------------------------------------------------------- kites, tools and the shelf by the door
def kite(c,s,t,cols,nm=None):
    c=Vector(c);r=lambda x,y,d=0:c+Vector(((x*cos(t)-y*sin(t))*s,(x*sin(t)+y*cos(t))*s,d+.10*abs(x)*-s));T,B,Lp,R,M=(0,.62),(0,-.85),(-.5,.12),(.5,.12),(0,.12)
    for (a,b,d_),(m,p,v) in zip(((M,T,Lp),(M,R,T),(M,Lp,B),(M,B,R)),cols):q=[r(*a,.04),r(*b),r(*d_)];N=(q[1]-q[0]).cross(q[2]-q[0]);add(q if N.z>0 else q[::-1],m,[tint(p,v+.08),tint(p,v),tint(p,v-.08)],reg='cloth')
    q=[r(-.18,-.2,.03),r(.04,-.24,.045),r(.06,-.0,.05),r(-.14,.02,.03)];add(q,'paint',tint('cream',.86),reg='cloth')          # the patch
    for a,b in((T,B),(Lp,R)):tube([r(*a,.015),r(*M,.055),r(*b,.015)],.014,pal='wood',v=.6,n=3,caps=False)
    P=[r(.12*sin(k*1.4),-.85-.22*k,.03) for k in range(6)];tube(P,.01,pal='cream',v=.7,n=3,caps=False)
    for k in(1,2,3,4,5):
        p=P[k];m,q,v=cols[k%4]
        for sd in(-1,1):add([p,p+Vector((sd*.13*s,.07*s,.02)),p+Vector((sd*.13*s,-.06*s,.02))][::sd],m,tint(q,v+.06),reg='cloth')
C1=[('cloth','cloth',.62),('paint','brass',.7),('paint','mint',.62),('cloth','cloth',.7)];C2=[('paint','sea',.6),('paint','cream',.86),('paint','reef',.66),('paint','sea',.72)];C3=[('paint','plum',.62),('paint','reef',.72),('paint','plum',.72),('paint','brass',.7)]
kite((4.25,3.05,Z0+.5),1.3,.22,C1)
with node('kite1',(7.7,3.9,Z0+.6)):kite((7.7,3.1,Z0+.62),1.15,-.25,C2)
for sd,z,cols,s in((-1,-3.6,C3,1.0),(1,-3.1,C3,1.0)):
    k0=len(faces);kite((0,2.5 if sd<0 else 2.4,0),s,.2*sd,cols)
    for f in faces[k0:]:f['P']=[Vector((sd*(X-.12-p.z),p.y,z-sd*-p.x*1.0)) for p in f['P']]
    for f in faces[k0:]:
        if sd<0:f['P']=f['P'][::-1];f['c']=f['c'][::-1];f['uv']=f['uv'][::-1]
# the shelf by the door: "leave these as they are". One cracked bowl and the plant that holds it together
for y in(1.45,):bar(w.at(11.75,y,.2),w.at(13.35,y,.2),.32,.07,v=.7);[bar(w.at(u,y-.32,.05),w.at(u,y-.04,.3),.05,v=.5) for u in(11.95,13.15)]
p=w.at(12.2,1.49,.22);turn([(0,.09,.4),(.06,.17,.6),(.18,.23,.7),(.2,.21,.85),(.16,.18,.2)],pal='sea',n=11,at=tuple(p));[card((p.x+cos(a)*.1,p.y+.32+.1*sin(a*3),p.z+.03+sin(a)*.06),.4,'leaf',.62+J(.1)) for a in(i*1.05 for i in range(6))];tube([(p.x-.05,p.y+.16,p.z+.2),(p.x+.02,p.y+.08,p.z+.18),(p.x-.03,p.y+.02,p.z+.13)],.012,pal='wood',v=.35,n=3)
mark('counter by the door: the big book of rep')
# ---------------------------------------------------------------- counter by the door: the big book of repairs and a bell
with place((5.35,0,-3.35),turn=.0):
    cw=Wall((-1.05,0,.34),2.1,.98);cw.back('cream',.5)
    for j,(p,v) in enumerate((('wood',.6),('sea',.55),('wood',.7),('clay',.6),('wood',.62),('brass',.6),('wood',.56))):m,pp=paint(p);a=-1.05+.3*j;add([(a+.008,0,.36),(a+.292,0,.36),(a+.292,.95,.36),(a+.008,.95,.36)],m,[tint(pp,v-.2)]*2+[tint(pp,v+.08)]*2,reg='slat',along=(1,0,0))
    for s_ in(-1,1):q=[(s_*1.05,0,.34),(s_*1.05,0,-.3),(s_*1.05,.95,-.3),(s_*1.05,.95,.34)];add(q if s_>0 else q[::-1],'paint',tint('wood',.4),reg='wood')
    for j in range(3):bar((-1.18,1.0,-.24+.27*j),(1.18,1.0,-.24+.27*j),.26,.09,v=.62+J(.04))
    for s_ in(-1,1):add([(-.2,1.06,.24),(-.2+s_*.4,1.10,.24),(-.2+s_*.4,1.10,-.24),(-.2,1.06,-.24)][::s_],'paint',[tint('cream',.74),tint('cream',.94),tint('cream',.94),tint('cream',.74)],reg='plain');[add([(-.2+s_*.2-.14,1.095,y+.01),(-.2+s_*.2+.12+J(.04),1.095,y+.01),(-.2+s_*.2+.12,1.095,y-.01),(-.2+s_*.2-.14,1.095,y-.01)],'paint',tint('iron',.36),reg='plain') for y in(-.14,-.05,.04,.13)]
    turn([(0,.09,.4),(.03,.1,.7),(.08,.07,.85),(.11,.015,.9)],pal='brass',n=9,at=(.5,1.045,.1));teapot((.85,1.045,-.05),.95,'mint',.62)
lantern((5.9,1.62,-3.55),.6,hang=False,lamp=1.3,r=3.2);bar((5.9,1.04,-3.55),(5.9,1.42,-3.55),.06,v=.5)
mark('a whole piano. One key is red. It someti')
# ---------------------------------------------------------------- a whole piano. One key is red. It sometimes plays a note.
with place((6.85,0,.0),turn=-pi/2+.18):
    rock((0,.0,-.22),(2.1,1.55,.5),'paint','wood',.6,.03,reg='wood',jit=.004,along=(1,0,0));bar((-1.12,1.6,-.2),(1.12,1.6,-.2),.6,.09,v=.56);rock((0,.66,.18),(2.1,.16,.5),'paint','wood',.66,.02,reg='wood',jit=.004)
    add([(-.92,1.0,.045),(.0,1.0,.045),(.0,1.45,.045),(-.92,1.45,.045)],'paint',tint('mint',.6),reg='wood');add([(.1,1.0,.045),(.92,1.0,.045),(.92,1.45,.045),(.1,1.45,.045)],'paint',tint('wood',.62),reg='wood')   # one panel is from another piano
    for x in(-.96,.96):bar((x,0,.36),(x,.68,.36),.1,v=.6)
    n=21
    for j in range(n):
        a=-.92+1.84*j/n;b=a+1.84/n-.008;red=j==13
        if red:continue
        add([(a,.862,.42),(b,.862,.42),(b,.862,.1),(a,.862,.1)],'paint',tint('cream',.95),reg='plain');add([(a,.80,.425),(b,.80,.425),(b,.862,.42),(a,.862,.42)],'paint',tint('cream',.7),reg='plain')
        if j%7 not in(2,6):rock((b+.004,.862,.18),(.045,.035,.18),'paint','iron',.3,.005,reg='plain',jit=0)
    for x in(-.62,.7):candle((x,1.645,-.1),.22,.035)
    turn([(0,.19,.35),(.03,.2,.5),(.06,.04,.5),(.4,.045,.5),(.44,.26,.5),(.52,.27,.7)],mat='paint',pal='plum',n=12,at=(-.05,0,.95));add([(-.35,1.12,.06),(.0,1.14,.06),(-.01,1.42,.05),(-.34,1.42,.05)],'paint',tint('cream',.94),reg='plain')
    for r in range(3):add([(-.3,1.2+.08*r,.066),(-.06,1.2+.08*r,.066),(-.06,1.207+.08*r,.066),(-.3,1.207+.08*r,.066)],'paint',tint('iron',.3),reg='plain')
    kp=world((-.92+1.84*13.5/21,.86,.1))
    with node('key',tuple(kp)):a=-.92+1.84*13/21;b=a+1.84/21-.008;add([(a,.864,.42),(b,.864,.42),(b,.864,.1),(a,.864,.1)],'cloth',tint('cloth',.7),reg='plain');add([(a,.80,.425),(b,.80,.425),(b,.864,.42),(a,.864,.42)],'cloth',tint('cloth',.5),reg='plain')
mark('half a boat')
# ---------------------------------------------------------------- half a boat
def boat():
    def sec(t):   # t 0 = the cut, 1 = the bow
        w_=.92*(1-t**2.3)+.02;k=.0+.42*t**2.2;return [(x*w_,y+k*(1 if y>.3 else .75),-2.5*t) for x,y in((-1,.82),(-.86,.42),(-.5,.12),(0,.0),(.5,.12),(.86,.42),(1,.82))]
    ts=[0,.2,.42,.64,.84,1];R=[sec(t) for t in ts];cols=[('sea',.56),('cream',.8),('wood',.62),('wood',.62),('cream',.8),('sea',.56)]
    for i,(A,B) in enumerate(zip(R,R[1:])):
        for j in range(6):
            p,v=cols[j];
            if (i,j) in((1,4),(2,1),(3,4)):p,v=('brass',.7) if i!=2 else ('clay',.64)          # new planks
            q=[A[j],A[j+1],B[j+1],B[j]];add(q,'paint',tint('wood',.66-.05*abs(j-2.5)),reg='wood',along=(0,0,1));o=[(x*1.045,y-.03,z) for x,y,z in q][::-1];add(o,'paint',tint(p,v),reg='wood',along=(0,0,1))
    A=R[0];O=[(x*1.045,y-.03,z+.001) for x,y,z in A]
    for j in range(6):add([O[j],O[j+1],A[j+1],A[j]],'paint',tint('wood',.95),reg='wood')            # the clean cut
    for sd,j in((-1,0),(1,6)):tube([(r[j][0]*1.02,r[j][1]+.03,r[j][2]) for r in R],.05,pal='wood',v=.74,n=5,reg='wood')
    for t in(.28,.62):s_=sec(t);bar((s_[1][0],.52+.1*t,s_[0][2]),(s_[5][0],.52+.1*t,s_[0][2]),.28,.06,v=.76)
with place((5.6,.42,5.05),turn=1.95,scale=.98):boat()
for dx,dz in((-.2,-.05),(-1.6,-.55)):
    x,z=5.4+dx,4.95+dz
    for a in(-.34,.34):bar((x+a*.35,0,z+a),(x+a*.35-a*.2,.5,z+a*.35),.08,v=.6)
    bar((x-.12,.45,z-.36),(x+.12,.45,z+.36),.1,v=.7)
mark('the ward: three little beds. A bear, a t')
# ---------------------------------------------------------------- the ward: three little beds. A bear, a teapot, a boot.
for i,(kind,p) in enumerate((('bear','cloth'),('pot','mint'),('boot','brass'))):
    with place((-7.35,0,.55+1.28*i),turn=pi/2-.06+.05*i):
        bar((-.36,.0,-.62),(-.36,.72,-.62),.06,v=.66);bar((.36,.0,-.62),(.36,.72,-.62),.06,v=.66);bar((-.36,.56,-.62),(.36,.56,-.62),.04,.28,v=.72);bar((-.36,.0,.62),(-.36,.42,.62),.06,v=.66);bar((.36,.0,.62),(.36,.42,.62),.06,v=.66);bar((-.36,.32,.62),(.36,.32,.62),.04,.18,v=.72)
        rock((0,.16,0),(.7,.14,1.2),'paint','cream',.78,.02,reg='cloth',jit=.004);soft((0,.3,-.42),(.52,.13,.3),'paint','cream',.9)
        nm=f'bed{i}'
        if kind=='bear':
            ball((0,.5,-.4),(.17,.16,.15),pal='wood',v=.72,n=10,m=7);ball((0,.47,-.27),(.075,.06,.05),pal='cream',v=.86,n=8,m=4);ball((0,.49,-.225),.022,pal='iron',v=.15,n=5,m=3)
            for sd in(-1,1):ball((sd*.13,.63,-.43),(.065,.065,.035),pal='wood',v=.62,n=8,m=4)
            ball((-.065,.55,-.27),.022,pal='iron',v=.1,n=5,m=3);turn([(-.01,.035,.6),(.012,.036,.85)],mat='cloth',pal='cloth',n=7,at=(.065,.55,-.262));tube([(-.02,.66,-.4),(.1,.66,-.36),(.17,.56,-.34)],.03,pal='cream',v=.95,n=4)
        if kind=='pot':teapot((0,.38,-.38),1.0,'cream',.84);tube([(-.12,.62,-.28),(0,.66,-.3),(.12,.6,-.28)],.03,pal='cream',v=.95,n=4)
        if kind=='boot':
            tube([(0,.5,-.5,.1),(0,.46,-.3,.09),(0,.46,-.12,.1)],.1,pal='wood',v=.55,n=8);tube([(0,.46,-.14,.1),(0,.62,-.1,.085),(0,.66,-.09,.05)],.1,pal='wood',v=.6,n=8);tube([(-.1,.52,-.32),(0,.58,-.32),(.1,.52,-.32)],.03,pal='cream',v=.95,n=4)
        wp=world((0,.3,.2))
        with node(nm,tuple(wp)):
            soft((0,.29,.17),(.76,.17,.84),*paint(p),.6,puff=.3);add([(-.2,.465,.1),(.02,.468,.08),(.04,.468,.3),(-.18,.466,.32)],'paint',tint('cream',.86),reg='cloth')
light((-7.1,1.0,1.7),r=4)
turn([(0,.16,.4),(.05,.05,.5),(.62,.045,.5),(.66,.19,.7),(.7,.2,.85)],pal='wood',n=10,at=(-7.95,0,-.45),reg='wood');lantern((-7.95,1.0,-.45),.7,hang=False,lamp=1.5,r=3.6)
mark('a rocking horse with one wheel, umbrella')
# ---------------------------------------------------------------- a rocking horse with one wheel, umbrellas, rug at the door, yarn
turn([(0,1.15,.4),(.012,1.14,.46)],pal='mint',n=20,at=(6.1,0,-4.75),reg='cloth',squash=.5)
turn([(0,.18,.35),(.3,.2,.55),(.58,.22,.7),(.6,.18,.3)],pal='clay',n=10,at=(7.95,0,-4.1),reg='roof')
for a,p in((.2,'cloth'),(2.0,'sea'),(4.0,'brass')):x,z=7.95+cos(a)*.1,-4.1+sin(a)*.1;m,q=paint(p);tube([(x,.2,z,.05),(x+cos(a)*.1,.8,z+sin(a)*.1,.075),(x+cos(a)*.14,1.1,z+sin(a)*.14,.02)],.06,mat=m,pal=q,v=.6,n=6,reg='cloth' if m=='cloth' else 'plain');tube([(x+cos(a)*.14,1.1,z+sin(a)*.14),(x+cos(a)*.17,1.3,z+sin(a)*.17),(x+cos(a)*.24,1.36,z+sin(a)*.24),(x+cos(a)*.28,1.28,z+sin(a)*.28)],.018,pal='wood',v=.7,n=4)
with place((.6,0,4.55),turn=.5,scale=.95):
    tube([(-.62,.1,.2),(-.3,.03,.2),(.1,.03,.2),(.5,.12,.2)],.045,pal='wood',v=.6,n=5,reg='wood')
    tube([(.3+cos(tau*k/12)*.2,.2+sin(tau*k/12)*.2,-.2) for k in range(13)],.03,pal='brass',v=.7,n=5,caps=False);[tube([(.3,.2,-.2),(.3+cos(a)*.2,.2+sin(a)*.2,-.2)],.012,pal='brass',v=.6,n=3) for a in(.3,1.35,2.4,3.45,4.5,5.55)];tube([(-.5,.05,-.2),(-.3,.02,-.2),(-.1,.05,-.2)],.045,pal='wood',v=.6,n=5,reg='wood')
    for x,z in((-.28,.2),(.28,.2),(-.28,-.2),(.28,-.2)):tube([(x*1.1,.06 if (x,z)!=(.28,-.2) else .2,z),(x*.85,.55,z*.6)],.055,pal='cream',v=.78,n=5)
    ball((0,.68,0),(.42,.21,.2),pal='cream',v=.8,n=12,m=7);tube([(.3,.75,0,.13),(.46,1.0,0,.11),(.52,1.14,0,.11)],.12,pal='cream',v=.82,n=8);tube([(.46,1.17,0,.105),(.62,1.1,0,.09),(.76,1.02,0,.07)],.1,pal='cream',v=.84,n=8)
    for k in range(5):ball((.27+.055*k,.95+.075*k,0),(.075,.075,.045),mat='cloth',pal='cloth',v=.6,n=6,m=4,reg='cloth')
    for sd in(-1,1):ball((.6,1.16,sd*.085),.022,pal='iron',v=.1,n=5,m=3);add([(.44,1.24,sd*.05),(.52,1.24,sd*.08),(.47,1.36,sd*.07)][::sd],'paint',tint('cream',.9),reg='plain')
    soft((-.02,.84,0),(.38,.1,.4),'paint','sea',.6);tube([(-.4,.78,0),(-.56,.7,0),(-.6,.45,0)],.05,mat='cloth',pal='cloth',v=.62,n=5,reg='cloth')
ball((1.9,.13,3.2),.14,pal='mint',v=.66,n=9,m=6,reg='cloth');tube([(1.9+.2*cos(a*.8)*(1+a*.12),.015,3.2+.17*sin(a*.8)*(1+a*.12)+.1*a) for a in range(12)],.014,pal='mint',v=.7,n=3)
mark('what moves')
# ---------------------------------------------------------------- what moves
def tick(ph,f=8):return key(lambda t:(None,quat(0,0,.26*sin(tau*(f*t+ph))),None),96)
anim={'pend0':tick(0),'pend1':tick(.3,10),'kite1':key(lambda t:(None,quat(.05*sin(tau*2*t),.04*sin(tau*3*t),.05*sin(tau*2*t+1)),None),32),
 'key':key(lambda t:(None,quat(0,0,0),(0,-.022*(bump(t,.20,.203,.215,.225)+bump(t,.235,.238,.25,.26)+bump(t,.27,.273,.31,.32)+bump(t,.70,.703,.72,.73)),0)),160),
 'mouse':key(lambda t:(None,quat(0,.9*bump(t,.40,.41,.47,.48)-.8*bump(t,.50,.51,.56,.57),0),(0,-.24*(1-bump(t,.34,.36,.60,.605)),0)),96),
 **{f'bed{i}':key(lambda t,i=i:((1+.01*sin(tau*(4*t+.3*i)),1+.10*(.5+.5*sin(tau*(4*t+.3*i))),1),None,None),48) for i in range(3)}}
blocks=[[-4.65,-5.6,7.3,.8],[1.4,-4.75,1.2,1.0],[2.5,-4.5,.6,.6],[.1,-4.65,.7,.6],[3.1,.35,3.4,1.1],[2.7,1.6,.5,.5],[4.3,1.7,.45,.45],[5.35,-3.35,2.4,.8],[7.05,-.05,1.1,2.4],[5.0,4.75,3.1,2.0],[-7.35,.55,1.4,.8],[-7.35,1.83,1.4,.8],[-7.35,3.11,1.4,.8],[-7.95,-.45,.45,.45],[7.95,-4.1,.5,.5],[.6,4.55,1.3,.7]]
blocks+=[[round(x,2),round(z,2),.8,.8] for x,z in RIV[::2]]
finish('mendery',blocks=blocks,stand=[6.1,-4.4],anim={'live':(16.0,anim)},ground=False,floor=False,reach=.9,
 extra=dict(room=True,walk=[[-8.2,-5.0],[8.2,-5.0],[8.2,5.7],[-8.2,5.7]],exits={'door':[6.15,-5.2]},
  spots={'door':[6.15,-4.5,0],'seat17':[1.45,.46,-4.72,-.12],'seventeen':[.35,-3.3,.2],'pim':[3.0,-.75,0],'bench':[3.4,2.0,3.14],'lull':[-6.2,-2.6,.7],'drawer':[.1,-3.75,3.14],'counter':[5.35,-2.3,3.14],'piano':[5.6,.2,1.6],'ford':[round(float(FORD[0]),2),round(float(FORD[1]),2),0],'ward':[-6.0,1.8,-1.6],'boat':[2.9,4.0,1.6]}))
