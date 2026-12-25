"""The two peaceful creatures of Bellwake Vale (switch `wanderers`), as bodies with bones and no clips: js/land/foes/wanderBodies.js moves the bones.
wander_meadowback, wander_tiptoe -> assets/models/blender/bellwake/. Built with the tools of tools/atelier/bloomland/bloom_bodies.py, on the same picture.
python3 tools/atelier/bellwake/wander_bodies.py [meadowback tiptoe]      Front is +z, the hero's left is +x, feet on y 0."""
import sys
from pathlib import Path
HERE=Path(__file__).resolve();ALL=['meadowback','tiptoe'];DO=[a for a in sys.argv[1:] if a in ALL] or ALL
B_=HERE.parents[1]/'bloomland'/'bloom_bodies.py';src=B_.read_text();cut=src.index('# ================================================================ BLOWBALL')
sys.argv=[str(B_)];__file__=str(B_);exec(compile(src[:cut],str(B_),'exec'))
MYOUT=HERE.parents[3]/'assets/models/blender/bellwake';K.OUT=MYOUT;MYOUT.mkdir(parents=True,exist_ok=True)
pal(fur='16283c 1f5450 3f8458 86b35a c8d878 f2f2b4',umber='2c1444 5c3254 8e5648 c08a5c e4bf8e fff0d0',ivory='4a3050 8c6a70 c8a88c ecd8b0 fbf0d2 ffffff',teal='1a2a90 0f5cc8 0494cc 12c0cc 52e0d0 b0f6e6',belly='6a5a8c a89ab4 dcd0cc f8eedc fffaf0 ffffff',
    coral='5a1838 a03440 e2583e ff8450 ffb482 ffe6c8',spoon='7a4030 bc7a30 eab23a ffd75c fff0a0 fffce0',hoof='140c28 2a1c3c 48324c 6e4e5c 9c7a78 d0b4a4',nose='3a1a3c 703848 a85c5c d48c7c f0b8a0 ffe2d0',pebble='2a2850 4c4c7a 7a7ca4 a8aac6 d2d6e4 f6faff')
def finish_(name,h):
    out(name,h);p=MYOUT/f'{name}.glb';b=p.read_bytes();n=struct.unpack('<I',b[12:16])[0];g=json.loads(b[20:20+n]);rest=b[20+n:]
    g['images']=[dict(uri='../bloomland/bloom_paint.webp',mimeType='image/webp')];g['asset']['generator']='Tidefall bellwake kit';j=json.dumps(g,separators=(',',':')).encode();j+=b' '*(-len(j)%4)
    p.write_bytes(struct.pack('<4sII',b'glTF',2,20+len(j)+len(rest))+struct.pack('<I4s',len(j),b'JSON')+j+rest)
V=lambda *a:Vector(a)
def lock(P,o,l,w,pal_,v,flare=.32,lean=0):
    """One thick lock of hair: hangs from P, away along o, pointed, lit from above."""
    P=Vector(P);o=Vector(o);o.y*=.4;o.normalize();t=UP.cross(o).normalized();q=v+J(.06);l*=rng.uniform(.82,1.2);T=P+o*l*flare-UP*l+t*(J(.06)+lean*l);M=P+o*(l*flare*.95+.05)-UP*l*.45+t*lean*l*.4;a,b=P-t*w*.5,P+t*w*.5;A,B=M-t*w*.56-o*.045,M+t*w*.56-o*.045;top=P+o*.04+UP*.05
    face([a,A,M,top],[tint(pal_,q-.04),tint(pal_,q+.0),tint(pal_,q+.20),tint(pal_,q+.16)],o,reg='straw',along=T-P,ao=.6,ppm=170);face([top,M,B,b],[tint(pal_,q+.16),tint(pal_,q+.20),tint(pal_,q-.06),tint(pal_,q-.10)],o,reg='straw',along=T-P,ao=.6,ppm=170)
    face([A,T,M],[tint(pal_,q-.02),tint(pal_,q+.26),tint(pal_,q+.16)],o,reg='straw',along=T-P,ao=.3,ppm=170);face([M,T,B],[tint(pal_,q+.14),tint(pal_,q+.26),tint(pal_,q-.08)],o,reg='straw',along=T-P,ao=.3,ppm=170)
def skin(rows,fn,n=16,reg='straw',caps=(True,True),mat='paint'):
    """Rings along z: (z, middle y, half width, half height). fn(point, angle, t) = the color."""
    R=[]
    for i,(z,cy,rx,ry) in enumerate(rows):R.append([(lambda p,a:(p,fn(p,a,i/(len(rows)-1))))(V(sin(tau*k/n)*rx,cy+cos(tau*k/n)*ry,z),tau*k/n) for k in range(n)])
    loft(R,mat,reg,caps)

# ================================================================ MEADOWBACK: he stood still for so long once that something grew
if 'meadowback' in DO:
    fresh();seed(71)
    B={'root':((0,0,0),None),'body':((0,1.10,-.1),'root'),'tree':((-.18,1.98,-.42),'body'),'neck':((0,1.22,.86),'body'),'head':((0,1.10,1.30),'neck'),'jaw':((0,.86,1.40),'head'),'earL':((.33,1.32,1.24),'head'),'earR':((-.33,1.32,1.24),'head'),'tail':((0,1.42,-1.24),'body')}
    LG=[('FL',.50,.62),('FR',-.50,.62),('BL',.52,-.80),('BR',-.52,-.80)]
    for nm,x,z in LG:B['leg'+nm]=((x,.78,z),'root')
    bones(B)
    rows=[(-1.30,1.18,.30,.30),(-1.18,1.16,.62,.54),(-.85,1.18,.88,.74),(-.35,1.20,.97,.80),(.15,1.22,.95,.80),(.60,1.24,.84,.74),(.92,1.22,.62,.58),(1.06,1.18,.36,.36)]
    def ring(z):
        for a,b in zip(rows,rows[1:]):
            if a[0]<=z<=b[0]:t=(z-a[0])/(b[0]-a[0]);return [a[i]+(b[i]-a[i])*t for i in range(4)]
        return rows[0] if z<rows[0][0] else rows[-1]
    def on(z,a,o=0):_,cy,rx,ry=ring(z);return V(sin(a)*(rx+o),cy+cos(a)*(ry+o),z)
    with node('body'):
        skin(rows,lambda p,a,t:tint('umber',.34+.22*cos(a)+.05*sin(a)))
        for a0,l,v,gr in((1.80,.58,.34,0),(1.48,.66,.44,0),(1.16,.60,.54,1),(.86,.40,.60,2)):   # curtains of hair on either side, almost to the ground, green near the top
            for sd in(-1,1):
                n=12
                for i in range(n):
                    z=-1.14+2.08*(i+.5+J(.22))/n;p=on(z,sd*(a0+J(.05)),.0);c=V(0,ring(z)[1],z*.82);lock(p,p-c,l,.25,'fur' if rng.random()<(.10,.12,.34,.75)[gr+(a0<1.6 and gr==0)] else 'umber',v,flare=.26,lean=-.16+J(.10))
        for i in range(7):a=-1.25+2.5*i/6;p=on(-1.16,a);lock(p,V(sin(a)*.6,.1,-1),.66,.30,'fur' if i%3==1 else 'umber',.46)
        for i in range(8):a=-1.3+2.6*i/7;p=on(.93,a);lock(p,V(sin(a),.1,.8),.56,.30,'fur' if i%4==2 else 'umber',.54)
        # the meadow: a low green hill on his back
        gx,gz,N=.70,.92,16;hill=lambda r_,a:V(sin(a)*gx*r_,1.90+.17*(1-r_*r_)+.02*sin(3*a+r_*5),-.22+cos(a)*gz*r_)
        def turf(r_,a):return tint('stem',.62+.12*sin(a*2+r_*7)+.12*(1-r_)-.10*(r_>.95))
        RR=[1.0,.78,.5,.22]
        for A,Bb in zip(RR,RR[1:]):
            for i in range(N):a,b=tau*i/N,tau*(i+1)/N;face([hill(A,a),hill(A,b),hill(Bb,b),hill(Bb,a)],[turf(A,a),turf(A,b),turf(Bb,b),turf(Bb,a)],UP,reg='leaf')
        face([hill(.22,tau*i/N) for i in range(N)],[turf(.2,tau*i/N) for i in range(N)],UP,reg='leaf')
        for i in range(26):                                                                    # its edge hangs over like a rug
            a=tau*i/26;p=hill(1.0,a);o=V(sin(a),.2,cos(a));blade([p-o*.10,p+o*.10+UP*.05,p+o*(.20+J(.04))-UP*(.10+J(.05))],[.075,.085,.004],'stem',.50+J(.1),upv=o,fold=.15,dv=.25)
        for i in range(64):                                                                    # grass
            r_,a=sqrt(rng.random())*.96,rng.random()*tau;p=hill(r_,a)-UP*.02;h=rng.uniform(.13,.27);q=V(J(.08),h,J(.08));s=V(cos(a*3),0,sin(a*3))*.028;face([p-s,p+s,p+q],[tint('stem',.46)]*2+[tint('stem',.90)],V(sin(a),.6,cos(a)+.4),reg='leaf',ao=.2)
        for i in range(17):
            a=i*2.4;r_=.30+.62*((i*7)%10)/10;p=hill(r_,a);h=.13+.05*(i%3);tube([p,p+UP*h],.010,pal='stem',v=.6,n=3);flower(p+UP*h,(sin(a)*.4,1,cos(a)*.4+.25),.095+.02*(i%2),('mag','cream2','butter','mag','corn')[i%5],.66)
        for x,z,r_ in((.42,.20,.15),(.30,.34,.09),(-.44,.30,.11),(.38,-.72,.12)):ball(hill(sqrt((x/gx)**2+((z+.22)/gz)**2),math.atan2(x/gx,(z+.22)/gz))+UP*r_*.35,(r_,r_*.75,r_*.9),pal='pebble',v=.56,n=7,m=4)
        for x,z,h in((.52,-.30,.15),(.44,-.38,.10)):p=hill(.8,math.atan2(x/gx,(z+.22)/gz));tube([p-UP*.02,p+UP*h],.026,pal='cream2',v=.7,n=5);turn([(h-.01,.085,.34),(h+.03,.082,.56),(h+.075,.045,.72),(h+.09,.008,.8)],pal='poppy',n=8,at=tuple(p))
    with node('tree'):                                                                         # one small crooked blossom tree
        o=V(-.18,1.98,-.42);tr=[(o.x+.02,o.y-.08,o.z,.085),(o.x-.05,o.y+.18,o.z+.03,.062),(o.x+.07,o.y+.40,o.z-.02,.050),(o.x+.02,o.y+.60,o.z+.02,.036)];tube(tr,.06,pal='umber',v=.36,n=6,reg='wood')
        tube([(o.x+.06,o.y+.36,o.z,.036),(o.x+.26,o.y+.50,o.z+.06,.026),(o.x+.34,o.y+.62,o.z+.05,.018)],.03,pal='umber',v=.4,n=5,reg='wood');tube([(o.x-.03,o.y+.24,o.z,.030),(o.x-.20,o.y+.42,o.z-.05,.020)],.03,pal='umber',v=.4,n=5,reg='wood')
        for x,y,z,r_ in((.02,.80,.02,.36),(.38,.72,.06,.27),(-.32,.60,-.06,.26),(.14,1.02,-.08,.25),(-.12,.74,.22,.23),(.16,.70,-.26,.24)):
            c=o+V(x,y,z);ball(c,(r_,r_*.78,r_),pal='mag',v=.50,n=9,m=5,reg='petal')
            for i in range(9):d=V(sin(i*2.4)*sqrt(1-(1-1.5*i/9)**2),1-1.5*i/9,cos(i*2.4)*sqrt(1-(1-1.5*i/9)**2));flower(c+V(d.x*r_,d.y*r_*.78,d.z*r_)*.96,d,.125,'mag' if i%4 else 'cream2',.74+.12*d.y)
    with node('neck'):
        skin([(.70,1.22,.50,.50),(.98,1.18,.46,.46),(1.22,1.12,.38,.38)],lambda p,a,t:tint('umber',.36+.22*cos(a)),n=12,caps=(False,False))
        for r_,l,v in((.80,.60,.54),(1.04,.54,.60)):
            for i in range(9):a=-1.9+3.8*i/8;p=V(sin(a)*.47,1.19+cos(a)*.45,r_);lock(p,V(sin(a),cos(a)*.5,.25),l+.08,.24,'fur' if (i+int(r_*5))%5==0 else 'umber',v+.04,flare=.32,lean=J(.12))
    with node('head'):
        hd=[(1.10,1.12,.30,.30),(1.26,1.12,.37,.34),(1.46,1.05,.35,.31),(1.64,.96,.31,.25),(1.80,.90,.33,.21),(1.90,.89,.27,.16)]
        skin(hd,lambda p,a,t:tint('umber',.48+.20*cos(a)+.12*t) if t<.72 else tint('nose',.52+.22*cos(a)),n=12)
        for sd in(-1,1):
            ball((sd*.13,.95,1.895),(.052,.040,.03),pal='nose',v=.12,n=7,m=4)                 # nostrils
            k0=len(faces);ball((sd*.295,1.13,1.475),(.050,.056,.066),pal='gold',v=.7,n=9,m=5);shine(k0,'ember',lambda p:C('ffc94a')*.95);ball((sd*.328,1.125,1.50),(.024,.040,.034),pal='dark',v=.02,n=7,m=4)
            tube([(sd*.27,1.215,1.36,.03),(sd*.335,1.205,1.47,.046),(sd*.29,1.175,1.60,.022)],.04,pal='umber',v=.44,n=5,reg='straw')      # a heavy lid
            hr=[(sd*.20,1.33,1.18,.125),(sd*.42,1.44,1.12,.120),(sd*.66,1.38,1.18,.104),(sd*.84,1.46,1.34,.078),(sd*.86,1.68,1.46,.046),(sd*.78,1.86,1.48,.008)];tube(hr,.1,pal='ivory',v=.56,n=8,reg='wood')
            for t in(1,2,3):x,y,z,r_=hr[t];ball((x,y,z),(r_*1.10,r_*1.10,r_*.6),pal='ivory',v=.38,n=8,m=3)
            iv=[Vector(hr[1][:3])+V(0,.12,0),Vector(hr[1][:3])+V(sd*.08,0,.12),Vector(hr[2][:3])+V(0,-.10,.02),Vector(hr[2][:3])+V(sd*.02,.10,-.02)];tube([tuple(p) for p in iv],.016,pal='stem',v=.45,n=4)
            for i,p in enumerate(iv):d=V(sd*.5,.4-.3*(i%2),.7);blade([p,p+d*.07+UP*.02,p+d*.17],[.02,.055,.004],'stem',.55+.05*i,upv=UP,fold=.2)
        for i in range(9):a=-1.35+2.7*i/8;p=V(sin(a)*.30,1.40+.05*cos(a),1.20+.10*cos(a));lock(p,V(sin(a),.1,1.1),.36 if abs(a)<.5 else .30,.17,'umber' if i%4 else 'fur',.72,flare=.5,lean=J(.2))             # hair in his eyes
        for i in range(5):a=-.9+1.8*i/4;lock(V(sin(a)*.22,1.44,1.12),V(sin(a),.6,-.5),.34,.20,'umber',.74,flare=.7)
        tube([(-.17,.845,1.86,.016),(0,.825,1.925,.020),(.17,.845,1.86,.016)],.02,pal='dark',v=.16,n=4)
    with node('jaw'):
        skin([(1.36,.86,.22,.12),(1.60,.80,.25,.12),(1.78,.795,.24,.10),(1.86,.80,.15,.06)],lambda p,a,t:tint('umber',.46+.14*cos(a)) if t<.6 else tint('nose',.50+.14*cos(a)),n=10)
        for i in range(6):a=-1.1+2.2*i/5;lock(V(sin(a)*.17,.72,1.60+.08*cos(a)),V(sin(a),0,.6),.34,.15,'umber',.62,flare=.25)                                                   # a beard
        for i in range(8):p=V(.13+.05*(i%3),.86,1.80+.03*(i%2));q=p+V(.12+J(.06),-.10+J(.12),.12+J(.06));s=V(0,.02,.012);face([p-s,p+s,q],[tint('stem',.6)]*2+[tint('stem',.95)],V(.5,.4,.8),reg='leaf',ao=0)      # what he is eating
        k0=len(faces);p=V(.24,.80,1.90);flower(p,(.6,.3,.7),.085,'mag',.72)
    for nm,sd in(('L',1),('R',-1)):
        with node('ear'+nm):
            blade([(sd*.31,1.32,1.24),(sd*.46,1.30,1.22),(sd*.60,1.18,1.24),(sd*.64,1.04,1.27)],[.05,.115,.10,.01],'umber',.46,upv=(0,.4,1),fold=.25,reg='straw');lock(V(sd*.52,1.24,1.24),V(sd,0,.4),.26,.13,'umber',.68)
    for nm,x,z in LG:
        with node('leg'+nm):
            turn([(0,.255,.20),(.05,.275,.34),(.15,.25,.40),(.17,.215,.44)],pal='hoof',n=10,at=(x,0,z+.02),reg='plain',caps=(True,True));turn([(.14,.225,.30),(.40,.235,.38),(.70,.29,.44),(.92,.30,.46)],pal='umber',n=10,at=(x,0,z),reg='straw',caps=(False,True))
            for i in range(9):a=tau*i/9;o=V(sin(a),0,cos(a));lock(V(x,.44,z)+o*.225,o,.33,.17,'umber' if i%4 else 'fur',.50,flare=.28)
    with node('tail'):
        tube([(0,1.42,-1.22,.07),(0,1.30,-1.40,.055),(.02,1.02,-1.50,.045),(.02,.80,-1.50,.03)],.05,pal='umber',v=.42,n=6,reg='straw')
        for i in range(6):a=tau*i/6;lock(V(.02,.88,-1.50)+V(sin(a),0,cos(a))*.03,V(sin(a),0,cos(a)),.42,.15,'umber',.62,flare=.22)
    finish_('wander_meadowback',3.0)

# ================================================================ TIPTOE: three of them walk in a line, and none of them knows where to
if 'tiptoe' in DO:
    fresh();seed(72);BY=1.42;HX=.115
    B={'root':((0,0,0),None),'body':((0,BY-.12,0),'root'),'neck':((0,BY+.10,.24),'body'),'neck2':((0,BY+.44,.36),'neck'),'head':((0,BY+.74,.32),'neck2'),'low':((0,BY+.71,.42),'head'),'crest':((0,BY+.86,.28),'head'),'tail':((0,BY+.06,-.32),'body')}
    for nm,sd in(('L',1),('R',-1)):B['wing'+nm]=((sd*.24,BY+.10,.10),'body');B['leg'+nm]=((sd*HX,BY-.20,-.02),'body');B['shin'+nm]=((sd*HX,.70,-.06),'leg'+nm);B['foot'+nm]=((sd*HX,.07,.0),'shin'+nm)
    bones(B);col=lambda up,s=0:(tint('teal',.42+.26*up+s) if up>-.10 else tint('belly',.66+.35*(up+.1)+s))
    with node('body'):
        rw=[(-.40,.06,.03,.03),(-.33,.05,.15,.14),(-.20,.02,.25,.24),(-.02,0,.30,.29),(.16,.01,.27,.28),(.28,.05,.18,.21),(.34,.09,.09,.10)]
        skin([(z,BY+c,rx,ry) for z,c,rx,ry in rw],lambda p,a,t:col(cos(a),.03*sin(p.z*30+a*4)),n=14,reg='petal')
        for z,n in((.14,5),(.0,6),(-.14,6),(-.26,5)):                                          # feathers on his back, like tiles
            for i in range(n):
                a=-1.15+2.3*i/(n-1);q=min(1,(z+.40)/.38);rx,ry=.30*q**.5,.29*q**.5;p=V(sin(a)*rx*1.02,BY+.01+cos(a)*ry*1.02,z);o=V(sin(a),cos(a),0);d=V(0,-.18,-1);blade([p,p+d*.09+o*.035,p+d*.19+o*.02],[.055,.082,.012],'teal',.52+.18*cos(a)+J(.05),upv=o,fold=-.18,reg='petal',dv=.22)
        for i in range(12):a=1.9+2.48*i/11;p=V(sin(a)*.26,BY+cos(a)*.25,.02+.12*sin(i*2.1));o=V(sin(a),cos(a),0);blade([p,p+V(0,-.05,-.08)+o*.03,p+V(0,-.08,-.16)+o*.01],[.05,.07,.01],'belly',.70,upv=o,fold=-.1,reg='petal',dv=.2)     # fluff below
    for nm,sd in(('L',1),('R',-1)):
        with node('wing'+nm):
            for j,(l,y,v) in enumerate(((.40,.0,.40),(.33,.055,.54),(.25,.10,.68))):p=V(sd*(.262+.012*j),BY+.08-y*.2+y*.6,.13);blade([p,p+V(sd*.05,-.05+y*.2,-l*.45),p+V(sd*.02,-.10+y*.5,-l)],[.06,.10,.012],'teal',v,upv=(sd,.15,0),fold=.12,reg='petal',dv=.2)
            blade([V(sd*.30,BY+.02,-.10),V(sd*.315,BY-.02,-.22),V(sd*.28,BY-.03,-.33)],[.02,.05,.006],'gold',.66,upv=(sd,.15,0),fold=.1,reg='petal')
        with node('leg'+nm):
            for i in range(6):a=tau*i/6;o=V(sin(a),0,cos(a));lock(V(sd*HX,BY-.17,-.02)+o*.05,o,.20,.12,'belly',.66,flare=.12)                                # short trousers
            tube([(sd*HX,BY-.20,-.02,.040),(sd*HX,1.0,-.05,.030),(sd*HX,.72,-.06,.030)],.03,pal='coral',v=.50,n=6,reg='plain')
        with node('shin'+nm):
            ball((sd*HX,.70,-.055),(.064,.072,.066),pal='coral',v=.42,n=8,m=5);tube([(sd*HX,.69,-.06,.034),(sd*HX,.40,-.035,.027),(sd*HX,.09,.0,.030)],.03,pal='coral',v=.52,n=6,reg='plain')
            for y in(.56,.46,.36,.26):tube([(sd*HX+sin(a)*.034,y,-.045+.0+cos(a)*.034) for a in np.linspace(0,tau,7)],.008,pal='coral',v=.34,n=3,caps=False)
        with node('foot'+nm):
            ball((sd*HX,.065,.0),(.045,.05,.05),pal='coral',v=.46,n=7,m=4);T_=[V(sd*HX+sin(a)*l,.022,cos(a)*l) for a,l in((-.62,.23),(0,.28),(.62,.23))];c=V(sd*HX,.055,-.01)
            for p in T_:tube([tuple(c)+(.030,),tuple(c.lerp(p,.6)+UP*.012)+(.024,),tuple(p)+(.014,)],.02,pal='coral',v=.54,n=5)
            for a,b in zip(T_,T_[1:]):m=(a+b)/2;m=c.lerp(m,.82);face([c,a,m],[tint('coral',.4),tint('coral',.74),tint('coral',.66)],UP,reg='petal',ao=.2);face([c,m,b],[tint('coral',.4),tint('coral',.66),tint('coral',.74)],UP,reg='petal',ao=.2)
            tube([(sd*HX,.05,-.02,.024),(sd*HX,.025,-.12,.012)],.02,pal='coral',v=.5,n=4)
    NP=[(0,BY+.05,.20,.135),(0,BY+.20,.33,.095),(0,BY+.44,.375,.074),(0,BY+.62,.345,.070),(0,BY+.76,.31,.078)]
    def throat(a,b):
        n=10;R=[]
        for i in range(a,b+1):
            x,y,z,r_=NP[i];p=V(x,y,z);d=(V(*NP[min(i+1,4)][:3])-V(*NP[max(i-1,0)][:3])).normalized();s=V(1,0,0);u=s.cross(d);R.append([(p+(s*sin(tau*k/n)+u*cos(tau*k/n))*r_,tint('teal',.62-.12*cos(tau*k/n)+.05*i) if u.dot(V(0,0,1))*cos(tau*k/n)<.35 else tint('belly',.80)) for k in range(n)])
        loft(R,'paint','petal',(False,False))
    with node('neck'):
        throat(0,2)
        for i in range(8):a=tau*i/8;o=V(sin(a),.15,cos(a));lock(V(0,BY+.16,.27)+o*.10,o,.16,.12,'belly' if cos(a)>-.2 else 'teal',.72,flare=.55)              # a ruff
    with node('neck2'):throat(2,4)
    HC=V(0,BY+.80,.33)
    with node('head'):
        ball(HC,(.135,.13,.15),pal='teal',v=.60,n=12,m=7,reg='petal')
        for sd in(-1,1):
            c=HC+V(sd*.100,.035,.055);d=V(sd*.86,.12,.5).normalized();s=UP.cross(d).normalized();u=d.cross(s);disc=lambda r_,k,mat,colr:(lambda k0:([face([c+d*k,c+d*(k-.012)+(s*cos(tau*i/12)+u*sin(tau*i/12))*r_,c+d*(k-.012)+(s*cos(tau*(i+1)/12)+u*sin(tau*(i+1)/12))*r_],tint('gold',.8),d,reg='plain',ao=0) for i in range(12)],shine(k0,mat,colr)))(len(faces))
            ball(c-d*.012,(.080,.084,.080),pal='dark',v=.10,n=9,m=5);disc(.074,.074,'ember',C('ffc83a')*.95);disc(.058,.080,'ember',C('fff6e0')*.92);disc(.030,.086,'ember',C('140c28'));cc=c;c=cc+u*.014+s*.012;disc(.010,.091,'ember',C('ffffff'));c=cc
        tube([(0,HC.y-.01,HC.z+.10,.052),(0,HC.y-.035,HC.z+.24,.036)],.04,pal='spoon',v=.60,n=8)
        P0=[(0,HC.y-.035,HC.z+.20,.042),(0,HC.y-.05,HC.z+.36,.046),(0,HC.y-.062,HC.z+.47,.088),(0,HC.y-.070,HC.z+.55,.098),(0,HC.y-.078,HC.z+.62,.060)]
        def spoon(P,up,v,th):
            for (x,y,z,w),(x2,y2,z2,w2) in zip(P,P[1:]):
                for sd in(-1,1):
                    m,m2,e,e2=V(0,y+th*up,z),V(0,y2+th*up,z2),V(sd*w,y,z),V(sd*w2,y2,z2);face([m,m2,e2,e],[tint('spoon',v+.18),tint('spoon',v+.18),tint('spoon',v-.06),tint('spoon',v-.06)],UP*up,reg='petal',ao=.2);face([V(0,y,z),V(0,y2,z2),e2,e],tint('coral',.42),UP*-up,reg='plain',ao=.2)
            x,y,z,w=P[-1];face([V(-w,y,z),V(w,y,z),V(0,y+th*up,z)],tint('spoon',v),V(0,0,1),reg='plain',ao=0)
        spoon(P0,1,.60,.030)
        for sd in(-1,1):ball((sd*.018,HC.y-.012,HC.z+.27),(.008,.006,.014),pal='dark',v=.1,n=5,m=3)
    with node('low'):spoon([(x,y-.010,z,w*.92) for x,y,z,w in P0],-1,.46,.020)
    with node('crest'):                                                                        # one feather that has never once stayed down
        pt=[(0,HC.y+.10,HC.z-.04,.016),(0,HC.y+.22,HC.z-.07,.014),(0,HC.y+.33,HC.z-.02,.012),(0,HC.y+.37,HC.z+.07,.010),(0,HC.y+.32,HC.z+.13,.008)];tube(pt,.012,pal='teal',v=.66,n=5);ball((0,HC.y+.295,HC.z+.135),(.046,.050,.046),pal='gold',v=.68,n=8,m=5)
        for sd in(-1,1):blade([V(0,HC.y+.10,HC.z-.05),V(sd*.05,HC.y+.17,HC.z-.13),V(sd*.09,HC.y+.17,HC.z-.22)],[.02,.036,.004],'teal',.56,upv=(0,1,.3),fold=.2,reg='petal')
    with node('tail'):
        for a in(-.55,0,.55):
            d=V(sin(a)*.8,.42+.10*(a==0),-1).normalized();s=d.cross(UP).normalized();p=V(sin(a)*.08,BY+.07,-.32);L=.36+.05*(a==0)
            blade([p,p+d*L*.5,p+d*L*.86],[.045,.100,.115],'teal',.52+.08*(a==0),upv=(0,1,.35),fold=.12,reg='petal',dv=.2)
            q=p+d*L*.84;n=8;u=s.cross(d);rim=[q+s*cos(pi*i/n)*.115+d*sin(pi*i/n)*.12+u*(.012+.014*abs(cos(pi*i/n))) for i in range(n+1)]
            for i in range(n):face([q+u*.0,rim[i],rim[i+1]],[tint('gold',.52),tint('gold',.84),tint('gold',.84)],u if u.y>0 else -u,reg='petal',ao=0);face([q-u*.02,rim[i]-u*.02,rim[i+1]-u*.02],tint('gold',.4),-u if u.y>0 else u,reg='petal',ao=0)
    finish_('wander_tiptoe',2.45)
