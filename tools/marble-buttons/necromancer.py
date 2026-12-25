"""The Necromancer's four buttons. python3 necromancer.py raiseskeleton,bonerush,bonearmor,armyofthedead 1024 56   then marble.py as in the README."""
from summoner import *
W=GLOW['necromancer'];BN=['#5a4a50','#a8947c','#e6d6ae','#fff6da','#ffffff']
GH=['#0a3a26','#1c8a48','#5ce07a','#c0ffb0','#f6fff0']
def grave(at=(0,0),halo='#2fbf5a',hk=.55,hr=.85):back('#24363a','#121c26','#070a12',halo,at,hk,hr)
def bone_():return paint('bone',BN,.55,noise=.12,scale=6,edge='#ffffff',rim='#9dff9a',rimk=1.,self=.42,lift=.07)
def bone(name,a,b,r,mat,k0=1.45,k1=1.45,line=.013,par=None):
    """a bone: a waisted shaft with a knuckle at each end"""
    a=Vector(a);b=Vector(b);ts=np.linspace(0,1,26).tolist();sm=lambda t:math.exp(-(t/.11)**2)
    return tube(name,[a.lerp(b,t) for t in ts],[r*(.80+(k0-.80)*sm(t)+(k1-.80)*sm(1-t))*(.55 if t in (0,1) else 1.) for t in ts],mat,18,line=line,par=par)
def smooth2(p):
    """a closed soft outline through these points"""
    n=len(p);return [tuple((Vector((*p[int(u)%n],0))*(1-(u%1))**2*.5+Vector((*p[(int(u)+1)%n],0))*(.5+(u%1)-(u%1)**2)+Vector((*p[(int(u)+2)%n],0))*(u%1)**2*.5)[:2]) for u in np.linspace(0,n,65)[:-1].tolist()]
def ghostfire(name,licks,base,z,dens=.75,line=0):
    fl=grad(name,(0,-.8,0),(0,.95,0),[(0,'#0c5a36'),(.4,'#1f9a50'),(.8,'#8aff8a'),(1,'#f0ffe0')],dens);o=[orb(name,(x,y,z),r,fl,line=0) for x,y,r in base]
    for i,(p,r) in enumerate(licks):o.append(tongue(f'{name}{i}',[(x,y,z) for x,y in p],r,fl,line=0,pw=.9))
    return fuse(name,o,fl,.0145,line,6)
def raiseskeleton():
    studio('#b0ffa0');grave((.0,.0),'#3fd86a',.75,.90);b=bone_()
    for i,(x,y,r) in enumerate(((-.30,-.10,.42),(.32,-.05,.44),(.0,.30,.46),(.02,-.40,.46))):mist(f'g{i}',(x,y,-.75+.01*i),r,GH[:4],.55,i+2.,1.1,.8)
    # wrist, palm, then four fingers and a thumb, clawing up and forward
    w=Vector((-.02,-.30,.08));bone('ulna',(-.11,-.86,.0),(-.085,-.30,.05),.070,b);bone('radius',(.09,-.86,.02),(.065,-.29,.06),.078,b)
    fuse('wrist',[orb('w',(x,y,z),r,b,line=0) for x,y,z,r in ((-.10,-.24,.08,.066),(.0,-.215,.10,.070),(.095,-.225,.09,.066),(-.05,-.165,.10,.060),(.055,-.16,.10,.060))],b,.011,.014,3)
    F=(((-.13,-.15),(-.28,.08),(-.42,.28),(-.47,.45),(-.38,.55)),((-.045,-.12),(-.10,.18),(-.15,.45),(-.13,.66),(-.03,.75)),((.045,-.12),(.09,.18),(.15,.46),(.20,.68),(.29,.76)),((.12,-.15),(.25,.09),(.38,.31),(.46,.47),(.53,.50)))
    for i,p in enumerate(F):
        z=(.10,.14,.24,.38,.52);r=(.064,.062,.055,.048)
        for j in range(4):
            a=Vector((*p[j],z[j]));c=Vector((*p[j+1],z[j+1]))
            if j<3:bone(f'f{i}{j}',a,a.lerp(c,.97),r[j],b)
            else:crystal(f'c{i}',a,c-a,(c-a).length*1.45,.056,b,i,.013)
    T=((.12,-.22,.12),(.36,-.12,.20),(.58,.02,.30),(.70,.18,.42))
    bone('t0',T[0],T[1],.064,b);bone('t1',T[1],T[2],.056,b);crystal('t2',T[2],Vector(T[3])-Vector(T[2]),.27,.054,b,2,.013)
    # the ground it broke through
    dirt=paint('dirt',['#120c18','#2c2230','#4e3c44','#7a6258','#b09a80'],.85,noise=.24,scale=8,rim='#9dff9a',rimk=1.2,self=.22);rg=np.random.default_rng(6);o=[]
    for x,y,r in ((-.62,-.86,.24),(-.36,-.78,.20),(-.20,-.82,.20),(.20,-.82,.20),(.38,-.78,.20),(.64,-.86,.24),(.0,-.96,.24)):o.append(orb('d',(x,y,.16),r,dirt,line=0))
    fuse('mound',o,dirt,.016,.018,3)
    for i,(x,y,dx,dy,L,r) in enumerate(((-.40,-.60,-.7,.8,.13,.055),(-.62,-.52,-.8,.6,.09,.042),(.40,-.58,.6,.9,.13,.055),(.66,-.50,.8,.7,.09,.040),(.24,-.50,.2,1,.08,.036))):crystal(f'clod{i}',(x,y,.4),(dx,dy,.2),L,r,dirt,i,.012)
    shards([((px,py,.5),(0,1,0),l,.022) for px,py,l in ((-.66,.04,.13),(.70,-.34,.13),(-.52,-.44,.12),(.42,.80,.11))],glow('sp',W[0],1.3))
def bonerush():
    studio('#b0ffa0');grave((.15,.12),'#3fd86a',.65,.85);b=bone_()
    a=math.radians(41);d=Vector((C(a),S(a),0));x=Vector((-S(a),C(a),0));c=Vector((.0,-.01,.12))
    # ghost fire streaming back from the point
    P=lambda u,w:tuple((c+d*u+x*w)[:2])
    g1=grad('g1',tuple(c+d*.4),tuple(c-d*1.05),[(0,'#4fe070'),(.45,'#1f9a50'),(1,'#0a4a34')],.80);g2=grad('g2',tuple(c+d*.4),tuple(c-d*.8),[(0,'#f4ffd8'),(.4,'#b4ff9a'),(1,'#3cc862')],.85)
    def blaze(name,R,L_,m,z,line):
        o=[orb(name,(*P(.30,0),z),R,m,line=0)]
        for i,(w0,L,w1,r,k_) in enumerate(L_):o.append(tongue(f'{name}{i}',[(*P(.34,w0),z),(*P(.02,w0*1.5),z),(*P(L*.45,(w0*1.4+w1)*.5+k_),z),(*P(L*.76,w1-k_*.7),z),(*P(L,w1),z)],r,m,line=0,pw=1.))
        fuse(name,o,m,.0115,line,4)
    blaze('out',.23,((.0,-1.06,.0,.20,.02),(.16,-.62,.40,.15,.03),(-.16,-.70,-.38,.15,-.03),(.12,-.90,.22,.16,-.05),(-.12,-.96,-.20,.16,.05)),g1,-.42,.018)
    blaze('in',.165,((.0,-.80,.02,.15,-.02),(.12,-.44,.27,.10,.02),(-.12,-.52,-.25,.10,-.02)),g2,-.12,0)
    # one long bone, its front end ground to a point
    ts=np.linspace(0,1,70).tolist();A=c-d*.80;B=c+d*.86
    def rad(t):
        r=.070+.030*math.exp(-((t-.06)/.07)**2)
        if t>.56:u=(t-.56)/.44;r=(.070+.058*S(PI*min(1,u*2.2)/2 if u<.227 else PI/2)*1.)*(1 if u<.227 else (1-(u-.227)/.773)**.92)+.0015
        return r
    shaft=tube('shaft',[A.lerp(B,t)+x*.022*S(PI*t) for t in ts],[rad(t) for t in ts],b,26,line=0)
    kn=[shaft]+[orb('k',A+d*u+x*w,r,b,line=0) for u,w,r in ((-.01,.075,.098),(-.01,-.075,.098),(.05,.0,.080))];fuse('spear',kn,b,.0105,.018,2)
    ln=glow('crack','#5a4638',1.)
    for i,(u0,u1,w0,w1) in enumerate(((.28,.60,.012,-.004),(.34,.50,-.040,-.022),(-.34,-.12,.020,.030),(-.50,-.36,-.020,-.012))):
        p0,p1=c+d*u0+x*(w0+.02),c+d*u1+x*(w1+.02);tube(f'cr{i}',[p0.lerp(p1,t)+x*.008*S(t*14)+Vector((0,0,rad(((p0.lerp(p1,t)-A).dot(d))/1.66)+.002)) for t in np.linspace(0,1,12).tolist()],.006,ln,6,line=0)
    cloth=paint('wrap',GH,.7,noise=.12,scale=10,self=.36,rim='#f0ffe0')
    for i in range(4):o=c-d*(.06+i*.062);tube(f'w{i}',[o-d*.024,o+d*.024],[.094]*2,cloth,18,line=.011)
    shards([((px,py,.5),(C(a),S(a),0),l,.024) for px,py,l in ((.70,.18,.16),(.26,.68,.15),(-.10,-.66,.14),(.30,-.36,.13),(-.74,-.04,.11))],glow('sp',W[0],1.3))
def bonearmor():
    studio('#b0ffa0');grave((.0,.0),'#3fd86a',.70,.80);b=bone_()
    for i,(x,y,r) in enumerate(((.0,.02,.40),(.0,-.26,.34))):mist(f'heart{i}',(x,y,-.30+.01*i),r,['#2fbf5a','#7dff8a','#d8ffc0','#ffffff'],.95,i+4.,.85,.35)
    B=pivot((0,0,0),(0,-.02,0),1.0)
    # spine behind, breastbone in front, and the cage between them
    fuse('spine',[orb('v',(x_,.40-.135*i,-.34),r_,b,line=0) for i in range(10) for x_,r_ in ((0,.082),(-.075,.045),(.075,.045))],b,.0125,.015,2,par=B)
    fuse('sternum',[orb('s',(0,y,z),r,b,line=0) for y,z,r in ((.40,.30,.105),(.33,.32,.090),(.24,.335,.072),(.15,.345,.070),(.06,.35,.070),(-.03,.35,.066),(-.11,.345,.052),(-.18,.335,.034))],b,.0115,.016,5,par=B)
    RB=((.33,.40,.30,.050),(.20,.50,.17,.054),(.05,.555,.02,.056),(-.10,.555,-.13,.054),(-.25,.49,-.17,.050))
    for q in (1,-1):
        for i,(y,w,ye,r) in enumerate(RB):
            fr=(.055,ye+.02,.345) if i<4 else (.17,-.27,.33)
            p=smooth([(.05*q,y+.10,-.34),(w*.62*q,y+.115,-.30),(w*q,y+.02,-.02),(w*.74*q,y-.085,.24),(fr[0]*q,fr[1]-.03,fr[2])],40)
            tube(f'rib{q}{i}',p,[r*(.82+.18*S(PI*t)) for t in np.linspace(0,1,40)],b,16,par=B,line=.015)
        tube(f'fl{q}',smooth([(.05*q,-.30,-.34),(.30*q,-.31,-.24),(.40*q,-.42,.0),(.30*q,-.52,.16)],24),[.046*(1-.75*t)+.004 for t in np.linspace(0,1,24)],b,14,par=B,line=.014)
        # collar bone and a shoulder guard with spikes
        bone(f'col{q}',(.08*q,.47,.26),(.50*q,.56,.10),.050,b,par=B)
        # a shoulder guard of three bone plates laid over each other, with a spike
        for k_,(x_,y_,a_,L,wd_) in enumerate(((.50,.30,-62,.33,.100),(.49,.40,-40,.35,.108),(.46,.50,-16,.35,.112))):
            t=math.radians(a_);D_=Vector((q*C(t),S(t),0));o=Vector((q*(x_-.10),y_+.05,.10+.07*k_));blade(f'pl{q}{k_}',smooth([o,o+D_*L*.4+Vector((0,.035,.07)),o+D_*L*.75+Vector((0,.01,.04)),o+D_*L],20),lambda u,w=wd_:w*(S(PI*min(1,.18+u*.82))**.6)+.004,.05,b,sec=[(-1,0),(-.6,.75),(0,1),(.6,.75),(1,0),(0,-.3)],thin=.06,par=B,line=.015)
    shards([((px,py,.5),(0,1,0),l,.022) for px,py,l in ((-.74,-.20,.13),(.74,-.24,.14),(-.40,-.74,.12),(.44,-.72,.12))],glow('sp',W[0],1.3))
def armyofthedead():
    studio('#b0ffa0');grave((.05,.0),'#3fd86a',.75,.95);b=bone_()
    for i,(x,y,r) in enumerate(((-.60,-.60,.34),(-.20,-.74,.34),(.24,-.74,.34),(.62,-.58,.34))):mist(f'g{i}',(x,y-.10,.50+.01*i),r*.84,GH,.90,i+6.,1.25,.7)
    # a pole of bone with a cross bar, and a torn cloth hanging from it
    P=pivot((0,-10,-5),(.02,.0,.0),1.0);bone('pole',(0,-1.0,-.12),(0,.86,-.12),.050,b,par=P);bone('bar',(-.56,.66,-.02),(.56,.66,-.02),.050,b,par=P);crystal('tip',(0,.84,-.12),(0,1,0),.17,.070,b,0,.014).parent=P
    cl=paint('cloth',['#06281e','#0f5a38','#1f9a54','#6fe08a','#d8ffc8'],.75,noise=.12,scale=4,rim='#c8ffb0',edge='#d8ffc8',self=.32,lift=-.02);v=[];f=[];nx=60;ny=44
    rg=np.random.default_rng(12);teeth=[.0,.20,.03,.26,.06,.17,.0,.24,.05,.28,.02,.16,.0]
    def low(q):k=(q+1)/2*(len(teeth)-1);i=min(int(k),len(teeth)-2);return -.66+(teeth[i]*(1-(k-i))+teeth[i+1]*(k-i))*1.1-.10*(1-abs(q))
    for i in range(ny+1):
        for j in range(nx+1):
            q=j/nx*2-1;u=i/ny;y=.62+(low(q)-.62)*u;x=q*(.48-.03*S(PI*u)+.03*u);v.append((x+.02*S(u*7),y,.03+.055*S(q*6.5+u*2.2)*(.25+u)+.02*S(u*8)))
    for i in range(ny):
        for j in range(nx):k=i*(nx+1)+j;f.append((k,k+1,k+nx+2,k+nx+1))
    N_=len(v);F=f+[tuple(N_+q for q in g[::-1]) for g in f];ed=[j for j in range(nx+1)]+[i*(nx+1)+nx for i in range(1,ny+1)]+[ny*(nx+1)+j for j in range(nx-1,-1,-1)]+[i*(nx+1) for i in range(ny-1,0,-1)]
    F+=[(ed[i],ed[(i+1)%len(ed)],N_+ed[(i+1)%len(ed)],N_+ed[i]) for i in range(len(ed))];obj('banner',v+[(x,y,z-.03) for x,y,z in v],F,cl,True,par=P,line=.018)
    g=paint('cord',LEATHER,.6,noise=.16,scale=14)
    for x in (-.40,-.14,.14,.40):tube(f'loop{x}',[(x-.026,.66,-.02),(x+.026,.66,-.02)],[.074]*2,g,16,par=P,line=.011)
    # the skull on it, made of bone, not painted on
    k=[orb('s',(x,y,z),r,b,line=0) for x,y,z,r in ((0,.20,.10,.265),(-.09,.24,.10,.215),(.09,.24,.10,.215),(-.175,.06,.13,.095),(.175,.06,.13,.095),(0,.0,.16,.150),(-.075,-.09,.18,.085),(.075,-.09,.18,.085),(0,-.10,.19,.085),(-.105,.185,.285,.075),(.105,.185,.285,.075))]
    fuse('skull',k,b,.0105,.020,4,par=P)
    dk=glow('dark','#0a120e',1.);ey=glow('eye','#a8ff9a',1.25)
    def flat(name,cx,cy,rx,ry,z,m,rot=0.):
        a=math.radians(rot);p=[(rx*C(t),ry*S(t)) for t in np.linspace(0,2*PI,33)[:-1]];return obj(name,[(cx+x*C(a)-y*S(a),cy+x*S(a)+y*C(a),z) for x,y in p],[tuple(range(32))],m,par=P,line=0)
    for q in (1,-1):
        obj(f'soc{q}',[(q*x_,y_,.42) for x_,y_ in smooth2(((.030,.040),(.040,.085),(.110,.130),(.190,.165),(.205,.110),(.180,.045),(.120,.012),(.060,.012)))],[tuple(range(64))],dk,par=P,line=0);flat(f'eye{q}',.112*q,.078,.036,.020,.43,ey,24*q)
    obj('nose',[(-.034,-.030,.42),(.034,-.030,.42),(.0,.036,.42)],[(0,1,2)],dk,par=P,line=0)
    for i in range(5):x=-.088+.044*i;slab(f'tooth{i}',[(x-.0185,-.115),(x+.0185,-.115),(x+.016,-.205+.012*abs(i-2)),(x-.016,-.205+.012*abs(i-2))],.285,.02,paint('tooth',['#8a7a68','#d8c8a0','#fff6d8','#ffffff','#ffffff'],.4,self=.42),par=P,line=.010,bevel=.006)
    shards([((px,py,.6),(0,1,0),l,.022) for px,py,l in ((-.76,.02,.13),(.76,.06,.13),(.70,-.30,.11),(-.68,-.30,.11))],glow('sp',W[0],1.3))
if __name__=='__main__':run(globals())
