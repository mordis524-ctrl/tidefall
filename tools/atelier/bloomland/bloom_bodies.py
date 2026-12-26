"""The four creatures of the windy flower hills (docs/BLOOMLAND.md), as bodies with bones and no clips: js/land/foes/bloomBodies.js moves the bones.
bloom_blowball, bloom_twolip, bloom_kite, bloom_haymaker -> assets/models/blender/bloomland/. They share one picture (bloom_paint.py).
python3 tools/atelier/bloomland/bloom_bodies.py [blowball twolip kite haymaker]      Front is +z, the hero's left is +x, feet on y 0.
Built with the tools of the Redmoon creatures (stone.py, check_bodies.py). `ember` and `ray` shine by themselves: js gives every creature its own copy."""
import sys, json, struct
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'redmoon'))
MINE=['blowball','twolip','kite','haymaker'];TODO=([a for a in sys.argv[1:] if a in MINE] or MINE) if __name__=='__main__' else [];   # imported by bloom_bodies_near.py: only the tools
sys.argv[1:]=['nothing']
from check_bodies import *
import stone as K
sys.path.insert(0,str(Path(__file__).resolve().parent))
from bloom_paint import REG as MYREG, OUT as MYOUT
K.OUT=MYOUT;K.REG.clear();K.REG.update(MYREG);FACTOR['ember']='#ffffff'
def pal(**kw):
    for k,v in kw.items():TINT[k]=np.array([list(bytes.fromhex(c)) for c in v.split()])/255
pal(poppy='4a0c3a 98194a e2343c ff6238 ff9e46 ffe08c',gold='5a2440 a4513a dd8a2e f9bf45 ffe27c fff7cc',hay='4e1640 9e4032 da8226 f3b536 fcd65c ffee9c',stem='143a44 1f6a52 4aa04e 93cc52 d4ec7a fbffc0',
    corn='1e1a5a 2c3f9e 3f78ee 6aa8ff aed6ff f2fbff',tang='5a1a3a a83a3a ee6e2e ff9a3c ffc870 fff0c0',mag='4a0a4a 98186e e83a90 ff6cae ffb0cc fff0f0',cream2='5a3a60 a07a90 dcbca4 f8e6c0 fffae0 ffffff',butter='6a3440 b0703c e2b03e f8d85a fff09a fffbe0',dark='140614 2a0c26 4a1636 6e2648 9a4058 d08070')
C=lambda h:np.array(list(bytes.fromhex(h)))/255
ease=lambda a,b,x:(lambda t:t*t*(3-2*t))(min(1,max(0,(x-a)/(b-a))))
def shine(k0,mat,col):
    for f in faces[k0:]:f['m']=mat;f['ao']=0;f['c']=[np.array(col(p) if callable(col) else col,float) for p in f['P']]
def face(P,tints,out,mat='paint',**k):
    """One face that looks toward `out`."""
    P=[Vector(p) for p in P];N=Vector((0,0,0))
    for a,b in zip(P,P[1:]+P[:1]):N+=a.cross(b)
    t=tints if isinstance(tints,list) else [tints]*len(P)
    if N.dot(Vector(out))<0:P=P[::-1];t=t[::-1]
    if k.get('reg')=='straw':k.setdefault('ppm',250)
    add(P,mat,t,**k)
def hloft(rows,caps=(False,False)):
    """Hay from rings: every face with its own bit of the picture, so the stalks stay thin."""
    for A,B in zip(rows,rows[1:]):
        ca=sum((p for p,_ in A),Vector((0,0,0)))/len(A);cb=sum((p for p,_ in B),Vector((0,0,0)))/len(B)
        for i in range(len(A)):j=(i+1)%len(A);q=[A[i],A[j],B[j],B[i]];m=(q[0][0]+q[1][0]+q[2][0]+q[3][0])/4;face([p for p,_ in q],[c for _,c in q],m-(ca+cb)/2,reg='straw',along=cb-ca,ppm=230)
    for on,R,s in((caps[0],rows[0],-1),(caps[1],rows[-1],1)):
        if on:face([p for p,_ in R],[c for _,c in R],(rows[-1][0][0]-rows[0][0][0])*s,reg='straw')
def out(name,height):
    LAMPS.clear();K.finish(name,ground=True,floor=False,reach=.35,rig=True,extra=dict(rig=True,creature=True,height=height))
    p=MYOUT/f'{name}.glb';b=p.read_bytes();n=struct.unpack('<I',b[12:16])[0];J_=json.loads(b[20:20+n]);rest=b[20+n:]       # its own picture instead of the city's three
    J_['images']=[dict(uri='bloom_paint.webp',mimeType='image/webp')];J_['textures']=J_['textures'][:1];J_['asset']['generator']='Tidefall bloomland kit'
    for m in J_['materials']:m['pbrMetallicRoughness']['baseColorTexture']['index']=0
    j=json.dumps(J_,separators=(',',':')).encode();j+=b' '*(-len(j)%4);p.write_bytes(struct.pack('<4sII',b'glTF',2,20+len(j)+len(rest))+struct.pack('<I4s',len(j),b'JSON')+j+rest)
    info=json.loads((MYOUT/f'{name}.json').read_text());info.pop('palettes',None);(MYOUT/f'{name}.json').write_text(json.dumps(info));print(name,info['triangles'],info['size'])
def blade(path,w,pal_,v,upv=(0,1,0),fold=.25,reg='leaf',dv=.25,bn=None):
    """A long leaf along a path: two halves with a fold. path = (x,y,z), w = widths."""
    pts=[Vector(p) for p in path];n=len(pts)
    for i in range(n-1):
        d=(pts[min(i+1,n-1)]-pts[max(i-1,0)]).normalized();d2=(pts[min(i+2,n-1)]-pts[i]).normalized();s=d.cross(Vector(upv)).normalized();s2=d2.cross(Vector(upv)).normalized();u,u2=s.cross(d),s2.cross(d2)
        for sd in(-1,1):
            A=[pts[i],pts[i+1],pts[i+1]+s2*sd*w[i+1]+u2*w[i+1]*fold,pts[i]+s*sd*w[i]+u*w[i]*fold];t=i/(n-1);q=v+dv*t+.07*sd;face(A,[tint(pal_,q-.12),tint(pal_,q-.08),tint(pal_,q+.12),tint(pal_,q+.08)],u,reg=reg,along=d,ao=.5)
def flower(at,d,r_,pal_,v,heart='gold',n=5):
    """A small flower that looks along d."""
    d=Vector(d).normalized();s=d.orthogonal().normalized();u=d.cross(s);at=Vector(at)
    for i in range(n):
        a=tau*i/n;o=s*cos(a)+u*sin(a);w=d.cross(o)*r_*.52;face([at,at+o*r_*.62-w+d*r_*.18,at+o*r_+d*r_*.10,at+o*r_*.62+w+d*r_*.18],[tint(pal_,v-.25),tint(pal_,v+.02),tint(pal_,v+.22),tint(pal_,v+.10)],d,reg='petal',ao=0)
    c=at+d*r_*.16;face([c+(s*cos(tau*i/5)+u*sin(tau*i/5))*r_*.30 for i in range(5)],tint(heart,.75),d,reg='plain',ao=0)

# ================================================================ BLOWBALL: a dandelion clock on root legs. He holds his breath, and it doesn't suit him
if 'blowball' in TODO:
    fresh();seed(51);BC=Vector((0,1.03,0));LEG=[(1,.62),(1,2.45),(-1,.62),(-1,2.45)]
    B={'root':((0,0,0),None),'ball':((0,.58,0),'root'),'fluff':(tuple(BC),'ball'),'cheekL':((.17,.90,.33),'ball'),'cheekR':((-.17,.90,.33),'ball'),'brow':((0,1.16,.36),'ball'),'lip':((0,.86,.42),'ball')}
    for i,(sd,a) in enumerate(LEG):B[f'leg{i}']=((sd*sin(a)*.10,.40,cos(a)*.10),'root')
    bones(B)
    for i,(sd,a) in enumerate(LEG):                                    # fat little roots, dirt still on them
        s,c=sd*sin(a),cos(a)
        with node(f'leg{i}'):
            tube([(s*.05,.44,c*.05,.075),(s*.24,.40,c*.24,.085),(s*.38,.20,c*.38,.075),(s*.42,.055,c*.42,.075),(s*.56,.03,c*.56,.05),(s*.66,.05,c*.66,.012)],.05,pal='tang',v=.40,n=6,reg='wood')
            for q in(-.55,.55):tube([(s*.43,.06,c*.43,.045),(s*.52+c*q*.14*sd,.03,c*.52-s*q*.14*sd,.03),(s*.60+c*q*.30*sd,.035,c*.60-s*q*.30*sd,.008)],.03,pal='tang',v=.5,n=4,reg='wood')
    with node('root'):turn([(.24,.05,.12),(.30,.17,.34),(.42,.16,.5),(.56,.10,.60),(.70,.11,.66)],pal='stem',n=9,reg='leaf',caps=(True,False))
    with node('ball'):
        for i in range(8):                                              # the green collar, folded down
            a=tau*i/8+.2;o=Vector((sin(a),0,cos(a)));k=.8+.25*(i%2);blade([Vector((0,.70,0))+o*.08,Vector((0,.69,0))+o*.24*k,Vector((0,.56,0))+o*.37*k,Vector((0,.42,0))+o*.40*k],[.07,.10,.07,.004],'stem',.42,upv=(0,1,0),fold=.2)
        rows=[]                                                         # the seed heart, that is all face: warm brown, freckled, wider below
        for t in np.linspace(-.5,.5,8):
            y=sin(t*pi);r_=cos(t*pi);r_=max(.02,r_);rows.append([(Vector((sin(tau*k/12)*r_*(.37+.03*(y<0)),BC.y-.06+y*.36,.07+cos(tau*k/12)*r_*.36)),tint('gold',.44+.22*y+.10*cos(tau*k/12-.5)+.06*((k+int(t*9))%2))) for k in range(12)])
        loft(rows,'paint','plain',(False,False))
        for sd in(-1,1):                                                # two small, very determined eyes
            ball((sd*.145,1.03,.385),(.075,.088,.05),pal='dark',v=.02,n=8,m=5);kk=len(faces);ball((sd*.145-.022,1.062,.428),(.024,.028,.012),pal='cream2',v=1,n=5,m=3);shine(kk,'ember',C('ffffff')*.8)
        for i in range(9):a=i*2.4;ball((sin(a)*.20,1.27+.03*cos(a*3),.12+cos(a)*.12),.030,pal='gold',v=.82,n=4,m=2)
    with node('brow'):
        for sd in(-1,1):tube([(sd*.035,1.085,.445,.030),(sd*.13,1.15,.435,.046),(sd*.27,1.215,.35,.020)],.03,pal='dark',v=.26,n=5)
    with node('lip'):tube([(-.085,.835,.425,.012),(-.045,.868,.445,.022),(0,.878,.45,.024),(.045,.868,.445,.022),(.085,.835,.425,.012)],.02,pal='dark',v=.18,n=5)
    for nm,sd in(('L',1),('R',-1)):
        with node('cheek'+nm):ball((sd*.185,.895,.325),(.125,.105,.10),pal='poppy',v=.66,n=9,m=5)
    with node('fluff'):                                                 # the clock: every seed has its own small umbrella
        N=66;F=Vector((0,-.05,1)).normalized();k0=len(faces)
        for i in range(N):
            y=1-2*(i+.5)/N;a=i*2.39996;o=Vector((cos(a)*sqrt(1-y*y),y,sin(a)*sqrt(1-y*y)))
            if o.dot(F)>.70 or y<-.84:continue
            R=.70+J(.035);T=BC+o*R;s=o.orthogonal().normalized();u=o.cross(s);w=(s*.5+u*.8).normalized()*.012;q=.225+J(.03)
            add([BC+o*.30-w,BC+o*.30+w,T],'paint',tint('gold',.8),reg='plain');n=8;tw=J(1)
            tip=[T+(s*cos(tau*j/n+tw)+u*sin(tau*j/n+tw))*q+o*.055 for j in range(n)];mid_=[T+(s*cos(tau*(j+.5)/n+tw)+u*sin(tau*(j+.5)/n+tw))*q*.36+o*.012 for j in range(n)]
            for j in range(n):face([T,mid_[j-1],tip[j],mid_[j]],tint('cream2',.9),o,reg='plain')
        def col(p):
            d=(p-BC);l=d.length;h=d.normalized();sky=.5+.5*h.y;c=C('d79ac8')*(1-ease(.12,.62,sky))+C('fff8e2')*ease(.12,.62,sky);c=c*(.90+.14*max(0,h.dot(Vector((-.4,.75,.5)))));g=1-ease(.56,.74,l);return c*(1-g)+C('ffc24a')*g*(.62+.38*sky)
        shine(k0,'ember',lambda p:col(p)*.86)
    out('bloom_blowball',1.75)

# ================================================================ TWO-LIPS: a tulip that never opens. Well, it opens once
if 'twolip' in TODO:
    fresh();seed(52);HY=1.20;bones({'root':((0,0,0),None),'coil':((0,.24,0),'root'),'head':((0,HY,0),'root'),'up':((0,HY+.02,.02),'head'),'low':((0,HY+.02,.02),'head'),'tongue':((0,HY,.08),'head'),'leafL':((.10,.26,0),'root'),'leafR':((-.10,.26,0),'root')})
    with node('root'):                                                  # a bulb that pulled itself out
        turn([(.0,.10,.25),(.05,.25,.40),(.15,.30,.56),(.26,.20,.70),(.34,.09,.84)],pal='tang',n=11,reg='leaf',caps=(True,False),v=-.02)
        for i in range(7):a=tau*i/7+.3;s,c=sin(a),cos(a);tube([(s*.17,.06,c*.17,.035),(s*.32,.045,c*.32,.028),(s*.42+J(.04),.015,c*.42+J(.04),.006)],.03,pal='cream2',v=.55,n=4,reg='wood')
    with node('coil'):                                                  # the spring
        n=36;P=[(sin(t*tau*3.6)*(.19-.06*t),.25+t*.94,cos(t*tau*3.6)*(.19-.06*t),.064-.012*t) for t in np.linspace(0,1,n)];tube(P,.06,pal='stem',v=.52,n=6,reg='leaf',caps=True)
    for nm,sd in(('L',1),('R',-1)):
        with node('leaf'+nm):blade([(sd*.10,.26,0),(sd*.34,.66,.04),(sd*.62,.90,.10),(sd*.92,.86,.17),(sd*1.12,.60,.22)],[.10,.18,.20,.14,.004],'stem',.40,upv=(-sd*.4,.9,0),fold=.3,dv=.3)
    # the bud lies along +z. Six petals: three above, three below. L = along, a = around
    LEN=1.10;prof=lambda t:.085+.325*sin(pi*min(1,t*1.18))**.72*(1-.30*ease(.62,1,t))
    def petalp(a,t,o=0):
        point=abs(((a/(pi/3))%1)-.5)*2;end=LEN*(1-.17*point**1.6);bulge=1+.10*(1-point)*sin(pi*t);r_=(prof(t)*bulge+o);return Vector((cos(a)*r_*1.04,HY+sin(a)*r_*.96,end*t+.02))
    for nm,a0,a1 in(('up',0,pi),('low',pi,tau)):
        with node(nm):
            A=np.linspace(a0+.03,a1-.03,13);T_=[0,.12,.30,.52,.74,.90,1.0]
            for i in range(12):
                for j in range(6):
                    q=[(A[i],T_[j]),(A[i+1],T_[j]),(A[i+1],T_[j+1]),(A[i],T_[j+1])];P=[petalp(*z) for z in q];c=sum(P,Vector((0,0,0)))/4-Vector((0,HY,0));c.z=0
                    def sh(a,t):
                        seam=abs(((a/(pi/3))%1)-.5)*2;y=sin(a);v=.20+.42*ease(0,.5,t)+.16*y+.20*ease(.7,1,t)-.22*seam**3;cc=tint('poppy',v);return cc*(1-.75*(1-ease(.02,.20,t)))+tint('gold',.62+.15*y)*.75*(1-ease(.02,.20,t))
                    face(P,[sh(*z) for z in q],c,reg='petal',sm=True,along=(0,0,1),ao=.6)
                    I=[petalp(a,t,-.045) for a,t in q];face(I,[tint('dark',.10+.45*t**2) for a,t in q],-c,reg='petal',along=(0,0,1),ao=.2)
            for i in range(12):a,b=A[i],A[i+1];face([petalp(a,1),petalp(b,1),petalp(b,1,-.045),petalp(a,1,-.045)],tint('poppy',.86),(0,0,1),reg='petal',ao=0)      # the rim
            for a in(a0+.03,a1-.03):
                for j in range(6):face([petalp(a,T_[j]),petalp(a,T_[j+1]),petalp(a,T_[j+1],-.045),petalp(a,T_[j],-.045)],tint('poppy',.8),(0,-1 if nm=='up' else 1,0),reg='petal',ao=0)
            sg=-1 if nm=='up' else 1                                    # teeth all along the lips, longer in front
            TE=[(s_,t) for s_ in(0,1) for t in((.46,.62,.78,.92) if nm=='up' else (.54,.70,.85))]
            for s_,t in TE:
                a=(a0+.10) if s_ else (a1-.10);c=petalp(a,t,-.03);l=.10+.13*t;w=.052
                b=[c+Vector((0,0,-w)),c+Vector((.045*(1 if c.x<0 else -1),0,0)),c+Vector((0,0,w)),c+Vector((-.03*(1 if c.x<0 else -1),0,0))];tp=c+Vector((-c.x*.10,sg*l,.03))
                for i in range(4):p,q=b[i],b[(i+1)%4];face([p,q,tp],[tint('cream2',.62),tint('cream2',.62),tint('cream2',.98)],(p+q)/2-c,reg='plain',ao=0)
            for a in((a0+a1)/2-.62,(a0+a1)/2,(a0+a1)/2+.62):            # and one behind every tip
                c=petalp(a,.95,-.06);ii=Vector((-cos(a),-sin(a),0));l=.17;s_=Vector((-sin(a),cos(a),0))*.05;zz=Vector((0,0,.045));b=[c-s_,c-zz,c+s_,c+zz];tp=c+ii*l+Vector((0,0,.05))
                for i in range(4):p,q=b[i],b[(i+1)%4];face([p,q,tp],[tint('cream2',.62),tint('cream2',.62),tint('cream2',.98)],(p+q)/2-c,reg='plain',ao=0)
    with node('head'):                                                  # where the stem goes in, and a small ruff
        for i in range(6):a=tau*i/6;o=Vector((cos(a),sin(a),0));blade([Vector((0,HY,-.02))+o*.05,Vector((0,HY,.06))+o*.15,Vector((0,HY,.18))+o*.30,Vector((0,HY,.24))+o*.40],[.05,.075,.05,.003],'stem',.5,upv=(0,0,-1),fold=-.2)
        ball((0,HY,-.02),(.11,.11,.10),pal='stem',v=.5,n=8,m=5)
        k0=len(faces);ball((0,HY,.20),(.22,.20,.10),pal='gold',v=.6,n=9,m=4);shine(k0,'ember',lambda p:C('ffb03a')*.8 if p.z>.26 else C('a0202a')*.7)
    with node('tongue'):
        for x,y,l in((0,-.05,.44),(-.09,.02,.34),(.09,.02,.34)):
            k0=len(faces);tube([(x*.4,HY+y*.4,.20,.020),(x,HY+y,.20+l*.6,.020),(x*1.4,HY+y*1.5,.20+l,.022)],.02,pal='gold',v=.8,n=4);ball((x*1.4,HY+y*1.5,.22+l),.050,pal='gold',v=.9,n=6,m=4);shine(k0,'ember',lambda p:C('ffe27a') if p.z>.45 else C('ff8a2a')*.8)
    out('bloom_twolip',2.1)

# ================================================================ LOOSE KITE: somebody let go of him. He hasn't
if 'kite' in TODO:
    fresh();seed(53);KY=1.95;S_=1.12;N_=8
    B={'root':((0,0,0),None),'kite':((0,KY,0),'root'),'jaw':((0,KY-.20,.12),'kite'),'line':((0,KY-.05,-.10),'kite')};TY=KY-1.02*S_
    for i in range(N_):B[f'tail{i}']=((0,TY-.30*i,-.02),f'tail{i-1}' if i else 'kite')
    bones(B);top,bot,lf,rt=(0,.86),(0,-1.02),(.74,.22),(-.74,.22)
    def sail(x,y):                                                      # full of wind: the middle hangs back, the corners pull forward
        u=abs(x)/.74;w=(y-.22)/(.64 if y>.22 else 1.24);return Vector((x*S_,KY+y*S_,.15*(u**1.5)+.12*w*w-.10*(1-u)*(1-abs(w))))
    PN=[('poppy',.54,top,lf),('butter',.80,top,rt),('corn',.54,bot,lf),('mag',.56,bot,rt)]
    with node('kite'):
        n=5
        for pl,v,a,b in PN:
            g=lambda i,j:(b[0]*i/n+0*j,a[1]*j/n+.22*(1-j/n) if True else 0)
            pts={}
            for i in range(n+1):
                for j in range(n+1-i):s,t=i/n,j/n;x=b[0]*s;y=.22+(a[1]-.22)*t;pts[i,j]=(x,y)
            for i in range(n):
                for j in range(n-i):
                    for tri in([(i,j),(i+1,j),(i,j+1)],[(i+1,j),(i+1,j+1),(i,j+1)]):
                        if tri[1] not in pts or tri[2] not in pts:continue
                        q=[pts[z] for z in tri];P=[sail(*z) for z in q];sh=lambda z:tint(pl,v+.16*(z[1]-.0)-.20*(1-ease(0,.16,abs(z[0])))+.14*ease(.35,.74,abs(z[0]))+.03*((i+j)%2))
                        face(P,[sh(z) for z in q],(0,0,1),reg='cloth',sm=True,along=(0,1,0),ao=.4);face([p-Vector((0,0,.03)) for p in P],[sh(z)*.62 for z in q],(0,0,-1),reg='cloth',along=(0,1,0),ao=.4)
        edge=[]                                                         # the hem, with a bite out of it
        for a,b in((top,lf),(lf,bot),(bot,rt),(rt,top)):edge+=[sail(a[0]+(b[0]-a[0])*k/5,a[1]+(b[1]-a[1])*k/5)+Vector((0,0,-.01)) for k in range(5)]
        tube(edge+[edge[0]],.030,pal='cream2',v=.72,n=4,caps=False,reg='weave')
        bar=lambda p,q,w,v:tube([p,((Vector(p)+Vector(q))/2-Vector((0,0,.03))),q],w,pal='gold',v=v,n=5,reg='wood')
        bar(sail(0,.93)-Vector((0,0,.05)),sail(0,-1.06)-Vector((0,0,.05)),.034,.30);tube([sail(.82,.22)-Vector((0,0,.05)),sail(.4,.22)-Vector((0,0,.05)),sail(0,.22)-Vector((0,0,.06)),sail(-.4,.22)-Vector((0,0,.05)),sail(-.82,.22)-Vector((0,0,.05))],.034,pal='gold',v=.30,n=5,reg='wood')
        for p in(sail(0,.95),sail(.84,.22),sail(-.84,.22)):ball(p-Vector((0,0,.04)),.062,pal='gold',v=.66,n=6,m=4)
        def patch(cx,cy,w,h,t,pl,v):
            c,s=cos(t),sin(t);q=[(cx+(x*c-y*s),cy+(x*s+y*c)) for x,y in((-w,-h),(w,-h*.9),(w*.92,h),(-w*.9,h*.94))];P=[sail(*z)+Vector((0,0,.022)) for z in q];face(P,[tint(pl,v-.1),tint(pl,v),tint(pl,v+.14),tint(pl,v+.04)],(0,0,1),reg='cloth',ao=0)
            for i in range(4):
                a,b=Vector(q[i]),Vector(q[(i+1)%4])
                for k in(.22,.5,.78):m=a.lerp(b,k);d=(b-a).normalized();nn=Vector((-d.y,d.x))*.035;p0,p1=sail(*(m-nn))+Vector((0,0,.03)),sail(*(m+nn))+Vector((0,0,.03));e=Vector((d.x,d.y,0))*.010;face([p0-e,p0+e,p1+e,p1-e],tint('cream2',.9),(0,0,1),reg='plain',ao=0)
        patch(.40,.36,.12,.11,.3,'tang',.66);patch(-.27,-.40,.11,.13,-.25,'stem',.56);patch(-.20,.55,.09,.08,.5,'corn',.5)
        for sd in(-1,1):                                                # two buttons that don't match, and the stitches over them
            c=sail(sd*.23,.12)+Vector((0,0,.05));r_=.125 if sd>0 else .105;turn_=[(sin(tau*i/10)*r_,cos(tau*i/10)*r_) for i in range(10)]
            face([c+Vector((x,y,-.02)) for x,y in((x*1.28,y*1.28) for x,y in turn_)],tint('dark',.12),(0,0,1),reg='plain',ao=0);k0=len(faces);P=[c+Vector((x,y,.012)) for x,y in turn_]
            for i in range(10):face([c+Vector((0,0,.035)),P[i],P[(i+1)%10]],tint('gold',.8),(0,0,1),reg='plain',ao=0)
            shine(k0,'ember',lambda p,c=c,r_=r_:C('ffe88a') if (p-c).length<r_*.5 else C('ffab2e')*.92)
            for x,y in((-.032,.03),(.032,-.03)):face([c+Vector((x+sin(tau*i/5)*.017,y+cos(tau*i/5)*.017,.042)) for i in range(5)],tint('dark',.05),(0,0,1),reg='plain',ao=0)
            tube([sail(sd*.05,.215)+Vector((0,0,.07)),sail(sd*.22,.33)+Vector((0,0,.07)),sail(sd*.40,.37)+Vector((0,0,.05))],.027,pal='dark',v=.14,n=4)
    with node('jaw'):                                                   # a mouth somebody sewed on in a hurry
        M=[(-.30,-.20),(-.20,-.29),(-.10,-.21),(0,-.31),(.10,-.21),(.20,-.29),(.31,-.17)];P=[sail(*z)+Vector((0,0,.045)) for z in M];tube(P,.026,pal='dark',v=.12,n=4)
        for x,y in M:c=sail(x,y)+Vector((0,0,.055));tube([c+Vector((-.022,-.065,0)),c+Vector((.022,.065,0))],.014,pal='dark',v=.2,n=3)
    with node('line'):                                                  # the string, snapped
        tube([(0,KY-.02,-.12),(.02,KY-.22,-.36),(.10,KY-.55,-.46),(.05,KY-.82,-.62),(.16,KY-.98,-.80)],.014,pal='cream2',v=.8,n=3);ball((.0,KY-.02,-.12),.035,pal='gold',v=.7,n=5,m=3)
        for x,z in((.10,-.90),(.24,-.86),(.20,-.94)):tube([(.16,KY-.98,-.80),(x,KY-1.10,z)],.008,pal='cream2',v=.9,n=3)
    BOW=[('mag',.60),('corn',.58),('butter',.66),('poppy',.58)]
    for i in range(N_):
        y=TY-.30*i;w=.075-.004*i
        with node(f'tail{i}'):
            q=[(-w,y+.01),(w,y+.01),(w*.95,y-.31),(-w*.95,y-.31)];z=lambda yy:-.02;v=.60 if i%2 else .74
            for z_,o in((.0,1),(-.012,-1)):face([(x,yy,-.02+z_) for x,yy in q],[tint('cream2' if i%2 else 'poppy',v+.1)]*2+[tint('cream2' if i%2 else 'poppy',v-.08)]*2,(0,0,o),reg='cloth',ao=.2)
            if i%2==1:
                pl,v=BOW[(i//2)%4];k=1.15-.05*i;c=Vector((0,y-.04,.02));ball(c,.052*k,pal=pl,v=v+.1,n=6,m=4)
                for sd in(-1,1):
                    a,b,e=c+Vector((sd*.27*k,.15*k,.03)),c+Vector((sd*.30*k,-.02,.0)),c+Vector((sd*.24*k,-.16*k,.03));m=c+Vector((sd*.16*k,0,.09))
                    for P in([c,a,m],[a,b,m],[b,e,m],[e,c,m]):face(P,[tint(pl,v-.18 if p is c or p is m and 0 else v+.10*(p.y>c.y)) for p in P],(0,0,1),reg='cloth',ao=0);face([p-Vector((0,0,.05)) for p in P],tint(pl,v-.25),(0,0,-1),reg='cloth',ao=0)
            if i==N_-1:
                for sd in(-1,1):face([(0,y-.28,-.02),(sd*w,y-.30,-.02),(sd*w*1.8,y-.50,-.02)],tint('cream2',.8),(0,0,1),reg='cloth',ao=0)
    out('bloom_kite',2.9)

# ================================================================ HAYMAKER: he was stacked, he was tied, and nobody ever came to fetch him
def tuftring(y,R,l,n,pal_,v,at=(0,0),flare=.35,sq=1,w=1.1,skip=None,ph=0):
    """A skirt of hanging straw: wedges side by side, long and short."""
    for i in range(n):
        a=tau*(i+J(.15))/n+ph
        if skip and skip(a):continue
        h=tau/n*w/2;ll=l*rng.uniform(.75,1.3);o=lambda b:Vector((sin(b),0,cos(b)*sq));c=Vector((at[0],y,at[1]))
        P0,P1=c+o(a-h)*R*.90,c+o(a+h)*R*.90;M0,M1,M=c+o(a-h*.85)*(R+ll*flare*.55)-UP*ll*.5,c+o(a+h*.85)*(R+ll*flare*.55)-UP*ll*.5,c+o(a)*(R+ll*flare*.75+.05)-UP*ll*.45;T=c+o(a+J(.05))*(R+ll*flare)-UP*ll;q=v+J(.07)+.10*cos(a-.5)*0+.08*sin(-a)
        top=c+o(a)*R*.97+UP*.03
        T0,T1=T.lerp(M0,.30)-UP*ll*rng.uniform(-.05,.22),T.lerp(M1,.45)-UP*ll*rng.uniform(-.1,.12);K_=M.lerp(T,.12);h_=UP*.0+o(a)*.0
        face([P0,M0,M,top],[tint(pal_,q-.06),tint(pal_,q+.02),tint(pal_,q+.24),tint(pal_,q+.16)],o(a),reg='straw',along=T-top,ao=.7);face([top,M,M1,P1],[tint(pal_,q+.16),tint(pal_,q+.24),tint(pal_,q-.02),tint(pal_,q-.10)],o(a),reg='straw',along=T-top,ao=.7)
        face([M0,T0,K_],[tint(pal_,q+.02),tint(pal_,q+.30),tint(pal_,q+.06)],o(a),reg='straw',along=T-top,ao=.3);face([K_,T1,M1],[tint(pal_,q+.10),tint(pal_,q+.34),tint(pal_,q-.04)],o(a),reg='straw',along=T-top,ao=.3);face([M0.lerp(M,.5),K_,M],[tint(pal_,q+.1),tint(pal_,q+.06),tint(pal_,q+.24)],o(a),reg='straw',along=T-top,ao=.3);face([M,K_,M1.lerp(M,.5)],[tint(pal_,q+.24),tint(pal_,q+.1),tint(pal_,q+.1)],o(a),reg='straw',along=T-top,ao=.3)
def straws(at,d,n=6,l=.3,r=.08,v=.66):
    d=Vector(d).normalized();s=d.orthogonal().normalized();u=d.cross(s);at=Vector(at)
    for i in range(n):a=tau*i/n+J(.4);o=s*cos(a)+u*sin(a);p=at+o*r*.4;e=at+d*l*rng.uniform(.7,1.2)+o*r*rng.uniform(1.2,2.4);w=d.cross(o).normalized()*.026;add([p-w,p+w,e],'paint',[tint('hay',v-.1)]*2+[tint('hay',v+.24)],reg='straw',ao=.2)
if 'haymaker' in TODO:
    fresh();seed(54);SH=1.72;EL=[(1.18,1.28,.16)];FX,FY,FZ=1.30,.52,.34
    B={'root':((0,0,0),None),'body':((0,.55,0),'root'),'chest':((0,1.25,0),'body'),'head':((0,1.90,.14),'chest'),'fork':((.12,1.72,-.60),'chest'),'legL':((.38,.55,0),'root'),'legR':((-.38,.55,0),'root')}
    for nm,sd in(('L',1),('R',-1)):B['arm'+nm]=((sd*.70,SH,.06),'chest');B['fore'+nm]=((sd*1.18,1.26,.16),'arm'+nm);B['fist'+nm]=((sd*FX,.80,FZ),'fore'+nm);B['hot'+nm]=((sd*FX,FY,FZ),'fist'+nm)
    bones(B)
    for nm,sd in(('L',1),('R',-1)):                                     # two sheaves to stand on, tied hard
        with node('leg'+nm):
            turn([(0,.36,.18),(.10,.33,.36),(.32,.22,.46),(.46,.27,.44),(.72,.34,.40)],pal='hay',n=9,at=(sd*.38,0,.02),reg='straw',caps=(True,False),wob=.07);tube([(sd*.38+sin(a)*.235,.34,.02+cos(a)*.235) for a in np.linspace(0,tau,9)],.040,pal='poppy',v=.42,n=4,caps=False,reg='weave')
            tuftring(.17,.28,.18,6,'hay',.44,(sd*.38,.02),flare=.9)
    def rows_(R,at=(0,0),n=12,wob=.05):
        out_=[]
        for y,rx,rz,z,v in R:out_.append([(Vector((at[0]+sin(tau*k/n)*rx*(1+J(wob)),y,z+cos(tau*k/n)*rz*(1+J(wob)))),tint('hay',v+.08*sin(-tau*k/n)+J(.03))) for k in range(n)])
        return out_
    with node('body'):
        hloft(rows_([(.46,.55,.50,0,.14),(.62,.86,.76,0,.24),(.92,.95,.84,.0,.36),(1.30,.88,.78,.02,.42),(1.42,.40,.36,.02,.30)]),(True,True));tuftring(.86,.88,.52,11,'hay',.36,sq=.88,flare=.30);tuftring(1.24,.88,.44,10,'hay',.48,sq=.88,flare=.30,ph=.24)
        tube([(sin(a)*.99,1.00+.03*sin(3*a),cos(a)*.90) for a in np.linspace(0,tau,15)],.050,pal='poppy',v=.44,n=5,caps=False,reg='weave')                      # the band he was tied with
    with node('chest'):
        gap=lambda a:abs(((a+pi)%tau)-pi)<.62
        hloft(rows_([(1.10,.45,.40,.03,.22),(1.18,.86,.74,.03,.40),(1.45,.90,.74,.05,.48),(1.74,.82,.68,.08,.60),(1.98,.60,.52,.10,.72),(2.12,.36,.34,.10,.78)]),(True,True))
        tuftring(1.66,.84,.46,11,'hay',.60,(0,.05),sq=.84,flare=.34,skip=lambda a:abs(((a+pi)%tau)-pi)<.40);tuftring(1.96,.64,.40,9,'hay',.72,(0,.10),sq=.88,flare=.42,ph=.2,skip=gap)
        for sd in(-1,1):straws((sd*.62,1.92,.05),(sd*.8,1,.1),7,.34,.12)
        flower((.56,1.93,.34),(.35,.85,.5),.15,'poppy',.58,'dark');flower((.72,1.76,.44),(.6,.6,.6),.11,'corn',.62);flower((-.66,1.90,.18),(-.5,.9,.3),.13,'corn',.60)
    with node('head'):                                                  # no neck, no face: a hole in the straw, and something in there is awake
        hloft(rows_([(1.80,.42,.40,.30,.42),(2.02,.50,.46,.26,.58),(2.26,.44,.42,.22,.66),(2.46,.26,.26,.18,.74),(2.56,.08,.08,.16,.86)],n=11),(True,True))
        tuftring(2.44,.24,.46,8,'hay',.80,(0,.18),flare=.55,skip=lambda a:abs(((a+pi)%tau)-pi)<.32);straws((0,2.52,.14),(.1,1,-.25),9,.40,.10,.74)
        ci=Vector((0,2.06,.665));hole_=[(sin(tau*i/11)*.37,cos(tau*i/11)*.25-.02*abs(sin(tau*i/11))) for i in range(11)]
        for i in range(11):
            a,b=hole_[i],hole_[(i+1)%11];face([ci+Vector((a[0],a[1],.10-.42*abs(a[0]))),ci+Vector((b[0],b[1],.10-.42*abs(b[0]))),ci+Vector((0,0,.075))],[tint('dark',.16),tint('dark',.16),tint('dark',.0)],(0,0,1),reg='plain',ao=0)
        for i in range(11):                                             # the straw around it, pulled together over the eyes like a brow
            a=tau*i/11;x,y=sin(a),cos(a);p=ci+Vector((x*.37,y*.25,.10-.14*abs(x)));e=ci+Vector((x*.62,y*.44,-.10-.12*abs(x)));t=Vector((-0,0,.12));w=Vector((y,-x,0))*.125;ins=p-Vector((x*.10,y*.07+(.05 if y>.3 else 0),-.07))
            face([e-w,ins,p-w*.8],[tint('hay',.40),tint('hay',.80),tint('hay',.5)],(x,y,1),reg='straw',ao=.2);face([e-w,e+w,ins],[tint('hay',.46+.12*y)]*2+[tint('hay',.86+.1*y)],(x,y,1),reg='straw',ao=.2);face([e+w,p+w*.8,ins],[tint('hay',.40),tint('hay',.5),tint('hay',.80)],(x,y,1),reg='straw',ao=.2)
        for sd in(-1,1):                                                # ember eyes, slanted
            k0=len(faces);c=ci+Vector((sd*.16,-.02,.15));P=[c+Vector(z)*1.18 for z in((-sd*.115,-.050,0),(0,-.082,.0),(sd*.105,.0,-.02),(sd*.13,.098,-.03),(0,.040,.0))];m=c+Vector((0,-.01,.02))
            for i in range(5):face([P[i],P[(i+1)%5],m],tint('gold',.8),(0,0,1),reg='plain',ao=0)
            shine(k0,'ember',lambda p,m=m:C('ffd65a') if (p-m).length<.01 else C('ff3c10'))
            k0=len(faces)
            for i in range(9):a,b=tau*i/9,tau*(i+1)/9;q=c+Vector((0,0,.03));add([q,q+Vector((cos(a)*.27,sin(a)*.20,0)),q+Vector((cos(b)*.27,sin(b)*.20,0))],'ray',[C('ff6a1e')*.55,C('000000'),C('000000')],reg='plain',ao=0)
    with node('fork'):                                                  # it went in years ago. He keeps it, for the day he meets the farmer
        d=Vector((.30,.86,-.62)).normalized();o=Vector((.12,1.72,-.60));tube([o-d*.10,o+d*.55,o+d*1.12],.042,pal='gold',v=.36,n=6,reg='wood');tube([o+d*1.02,o+d*1.16],.054,pal='poppy',v=.52,n=6)
        s=d.cross(Vector((0,0,1))).normalized();tube([o+d*.06-s*.26,o+d*.09,o+d*.06+s*.26],.030,pal='corn',v=.22,n=5)
        for k in(-.26,-.09,.09,.26):tube([o+d*.07+s*k,o-d*.14+s*k*1.05,o-d*.40+s*k*.95],.022,pal='corn',v=.34,n=4)
    for nm,sd in(('L',1),('R',-1)):
        with node('arm'+nm):                                            # arms of twisted straw
            tube([(sd*.60,1.76,.04,.24),(sd*.86,1.66,.08,.235),(sd*1.06,1.44,.12,.20),(sd*1.18,1.24,.16,.18)],.2,pal='hay',v=.50,n=7,reg='straw')
            for t in(.34,.70):p=Vector((sd*.66,1.74,.05)).lerp(Vector((sd*1.17,1.28,.16)),t);ax=Vector((sd*.55,-.6,.12)).normalized();s=ax.orthogonal().normalized();u=ax.cross(s);tube([p+(s*cos(a)+u*sin(a))*(.245-.03*t) for a in np.linspace(0,tau,8)],.030,pal='hay',v=.22,n=4,caps=False,reg='weave')
            tuftring(1.86,.20,.34,5,'hay',.66,(sd*.72,.05),flare=.8,w=1.2)
        with node('fore'+nm):tube([(sd*1.17,1.30,.15,.18),(sd*1.26,1.04,.24,.165),(sd*FX,.80,FZ,.16)],.17,pal='hay',v=.46,n=8,reg='straw');straws((sd*1.24,1.22,.10),(sd*.8,.2,-.6),5,.22,.08)
        with node('fist'+nm):                                           # a round bale for each fist: rolled up, you can count the turns
            R,W=.47,.62;n=12;rim=lambda x,r_,v:[(Vector((sd*FX+x,FY+cos(tau*k/n)*r_,FZ+sin(tau*k/n)*r_)),tint('hay',v+.20*cos(tau*k/n)+.05*(k%2))) for k in range(n)]
            hloft([rim(-W/2,R*.90,.44),rim(-W/2+.06,R,.56),rim(0,R*1.02,.52),rim(W/2-.06,R,.56),rim(W/2,R*.90,.44)])
            for e in(-1,1):
                for j,(r0,r1,v) in enumerate(((.90,.62,.70),(.62,.34,.34),(.34,.0,.72))):
                    for k in range(n):
                        a,b=tau*k/n,tau*(k+1)/n;q=lambda r_,t,dx=0:Vector((sd*FX+e*(W/2+.02*(j%2==0)),FY+cos(t)*R*r_,FZ+sin(t)*R*r_));tw=.0;P=[q(r0,a),q(r0,b),q(r1,b),q(r1,a)] if r1 else [q(r0,a),q(r0,b),q(0,0)]
                        if j==2 and k%2:continue
                        if j==2:P=[q(r0,a),q(r0,b),q(r0,tau*(k+2)/n),q(0,0)]
                        face(P,tint('hay',v+.12*cos(a)),(e,0,0),reg='straw',ao=0)
            for x in(-.15,.15):tube([(sd*FX+x,FY+cos(a)*R*1.03,FZ+sin(a)*R*1.03) for a in np.linspace(0,tau,n+1)],.030,pal='poppy',v=.42,n=3,caps=False,reg='weave')
        with node('hot'+nm):                                            # when he burns: flames out of the bale (scaled to nothing until then)
            k0=len(faces)
            for i in range(5):
                a=tau*i/5;x=(-.2,.02,.22)[i%3];c=Vector((sd*FX+x,FY+cos(a)*R*.86,FZ+sin(a)*R*.86));o=Vector((0,cos(a),sin(a)));l=.34+.16*(i%2)+.18*max(0,cos(a));t=Vector((0,-sin(a),cos(a)));T=c+(o*.7+UP*.6).normalized()*l;s=Vector((1,0,0))*.13;b=[c-s,c+t*.13,c+s,c-t*.13]
                for j in range(4):p,q=b[j],b[(j+1)%4];m_=(p+q)/2+(T-c)*.45+((p+q)/2-c)*.7;face([p,q,m_],[C('ffd84a')]*3,(p+q)/2-c,reg='plain',ao=0);face([p,m_,T],[C('ffd84a')]*3,(p+q)/2-c,reg='plain',ao=0);face([m_,q,T],[C('ffd84a')]*3,(p+q)/2-c,reg='plain',ao=0)
            cc=Vector((sd*FX,FY,FZ));shine(k0,'ember',lambda p,cc=cc:C('ffc23a') if (p-cc).length<.53 else C('ff7a1c') if (p-cc).length<.70 else C('dc220e'))
    out('bloom_haymaker',2.7)
