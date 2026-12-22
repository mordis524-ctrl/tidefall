"""From repository root run blender -b -t 4 -P tools/atelier/tidestones.py -- 1"""
import os,sys
sys.path.insert(0,os.path.dirname(__file__))
from paint import *
rank=int(sys.argv[-1])
rng=random.Random(86)
def loop(r,z,n=10,phase=0,pos=(0,0),stretch=1):
    return [(pos[0]+sin(a)*w,pos[1]+cos(a)*w*stretch,z) for i in range(n)
            for a,w in [(phase+i*tau/n,r[i] if isinstance(r,list) else r)]]
def rim(a,b,k,light,faceted=False):
    for i in range(len(a)):
        j=(i+1)%len(a);p=[a[i],a[j],b[j],b[i]]
        v=light(i) if callable(light) else light
        if faceted:
            t=rng.uniform(.09,.22)
            face([p[0],p[1],p[3]],k,[v[0],v[1],v[3]])
            face(p[1:],k,[v[1]+t,v[2]+t,v[3]+t])
        else:face(p,k,v)
def cap(a,k,lo,hi,mid=None):
    c=mid or (0,0,a[0][2])
    def v(p):return lo+(hi-lo)*(.5+p[1]-.32*p[0])
    for i,b in enumerate(a):
        face([c,a[i-1],b],k,[v(c),v(a[i-1]),v(b)])
def gem(edge,table,h=.42):
    n=len(edge);a=[(x,y,.04) for x,y,z in edge]
    b=[(x*.54,y*.54,-.28) for x,y,z in a]
    rim(b,a,'gem',[.47,.38,.2,.15],True);cap(b,'gem',.2,.55)
    rim(a,edge,'gem',[.08,.18,.25,.14])
    def flash(i):
        v=[.63,.27,.08,.46,.24,.55,.13,.35,.58,.71][i%10]
        return [v+.11,v-.05,v+.22,v+.07]
    rim(edge,table,'gem',flash,True)
    inner=[(.935*x,.935*y,h+.016) for x,y,z in table]
    rim(table,inner,'gem',lambda i:[.98,.82,.65,.78] if i%5 in (0,4) else [.47,.65,.64,.54])
    cap(inner,'gem',.77,.53)
def rock(outer,opening):
    n=len(outer);p=loop(outer,.02,n,.07)
    q=[(x*.89,y*.89,-.28) for x,y,z in p];cap(q,'rock',.12,.42)
    rim(q,p,'rock',[.07,.24,.29,.16],True)
    a=[(x*.88+rng.uniform(-.05,.05),y*.88,.18+rng.uniform(0,.08)) for x,y,z in p]
    b=[(x*1.04,y*1.04,.27+rng.uniform(-.05,.04)) for x,y,z in opening]
    def chips(i):
        x,y,z=p[i];v=.43+y*.24-.16*x+rng.uniform(-.15,.08)
        return [v-.12,v-.04,v+.12,v+.18]
    rim(p,a,'rock',chips,True);rim(a,b,'rock',chips,True)
    rim(b,opening,'rock',[.31,.2,.06,.1])
    for i in (0,2,5,7,9):
        x,y,z=a[i];X,Y,Z=b[i]
        tip=(x*.37+X*.63,y*.37+Y*.63,z*.37+Z*.63+.012)
        face([(x,y,z+.01),(x+.04,y+.02,z+.022),tip],'rock',[.95,.76,.48])
if rank==1:
    edge=loop([.49,.54,.44,.51,.5,.46,.56,.48,.53,.44],.22,10,-.03)
    rock([.81,.91,.84,.88,.78,.82,.91,.84,.92,.74],edge)
    gem(edge,loop([.36,.37,.35,.34,.38,.32,.36,.35,.39,.32],.42,10,-.03))
def rubble(x,y,r,s):
    base=loop([r,r*.98,r*.86,r*1.22,r*.86],.105,5,s,(x,y),.86)
    top=loop(r*.58,.32,5,s+.2,(x-.014,y+.03),.84)
    rim(base,top,'rock',[.14,.19,.51,.43],True)
    cap(top,'rock',.49-y*.13,.85-y*.13,(x-.014,y+.03,.36))
    cap(base,'rock',.14,.34,(x,y,.105))
if rank==1:
    for args in [(-.62,.29,.163,.4),(-.7,.08,.096,-.3),(.51,-.399,.158,.45),(.42,-.56,.091,.7),(.17,.672,.104,-.6)]:
        rubble(*args)

if rank==2:
    edge=[(0,.933,.26),(.551,.645,.26),(.667,.259,.26),(.63,-.16,.26),
          (.352,-.31,.26),(.01,-.377,.26),(-.39,-.33,.26),(-.632,-.16,.26),
          (-.689,.26,.26),(-.56,.646,.26)]
    gem(edge,[(x*.73,y*.77,.42) for x,y,z in edge])
    # The broken bank wraps the lower half, exposing the roof of the crystal.
    rock([.49,.57,.696,.927,.86,.89,.92,.84,.65,.53],[(x*.895,y*.91,.18) for x,y,z in edge])
    for k in [(-.679,-.21,.182,.19),(-.454,-.475,.166,.64),(-.22,-.529,.101,-.27),
              (.591,-.279,.202,-.44),(.737,-.14,.106,.12),(.44,-.45,.142,.24),(.18,-.47,.158,.62),(-.099,-.402,.118,.24)]:
        rubble(*k)

def bezel(r,w,n,phase=0):
    # Round burnished outer lip, undercut, bright bevel, dark inner seat.
    profile=[(r-w,-.16,.24),(r-.04,-.13,.31),(r,.03,.35),(r,.12,.53),
             (r-w*.27,.24,.94),(r-w*.81,.25,.71),(r-w,.18,.29),(r-w,-.16,.24)]
    for (ra,za,va),(rb,zb,vb) in zip(profile,profile[1:]):
        def band(i):
            def l(j):
                a=phase+tau*j/n
                return .16*cos(a+.7)+.107*cos(5*a+.3)
            return [va+l(i),va+l(i+1),vb+l(i+1),vb+l(i)]
        rim(loop(ra,za,n,phase),loop(rb,zb,n,phase),'gold',band)
def sparkle(x,y,r,z=.46,k='gold'):
    p=loop([r,r*.21,r*.74,r*.21]*2,z,8,0,(x,y))
    for i,t in enumerate(p):face([p[i-1],t,(x,y,z+.025)],k,[.89,1,1])
if rank==3:
    bezel(.839,.179,32)
    gem(loop(.739,.248,12),loop(.487,.42,12,pi/12))
    sparkle(-.56,.54,.103,.264)

def claw(angle,l=1):
    # Gilded leaf-shaped talon with raised midrib and two grooves.
    def row(r,z,w,h):
        return [((r*sin(angle)+f*w*cos(angle))*l,(r*cos(angle)-f*w*sin(angle))*l,z+t*h)
                 for f,t in [(-1,0),(-.52,.62),(-.38,.44),(0,1),(.38,.44),(.52,.62),(1,0),(0,-1)]]
    prev=None
    for coord,v in [((.682,-.18,.015,.01),.27),((.967,.018,.074,.06),.48),
                    ((1.026,.19,.139,.055),.67),((.94,.31,.194,.078),.85),
                    ((.82,.367,.182,.1),.65),((.655,.414,.114,.075),.77),
                    ((.536,.433,.014,.014),.96)]:
        ring=row(*coord)
        if prev:
            def shade(i):
                p=[-.22,.06,-.5,.25,-.46,.09,-.29,-.38]
                a=p[i];b=p[(i+1)%8]
                return [old+a,old+b,v+b,v+a]
            rim(prev,ring,'gold',shade)
        else:cap(ring,'gold',.24,.31,tuple(np.mean(ring,axis=0)))
        old=v;prev=ring
    cap(ring,'gold',.94,.99,tuple(np.mean(ring,axis=0)))
if rank==4:
    bezel(.866,.196,16)
    gem(loop([.948,.773]*4,.245,8),loop(.51,.42,8))
    for i in range(4):claw(pi*.25+i*pi/2)
    sparkle(-.59,.59,.135,.49)

if rank==5:
    edge=loop([.937,.469,.796,.469]*4,.262,16)
    gem(edge,loop([.456,.391]*8,.42,16))
    # Miniature sunburst under the crown. Diamond satellites are separate crystals.
    for a,b,v in [([.967,.536,.86,.536],[.941,.495,.818,.495],[.48,.94,.66,.95]),
                  ([.941,.495,.818,.495],[.77,.417,.67,.417],[.9,.78,.44,.64])]:
        rim(loop(a*4,.082 if a[0]>.95 else .172,16),loop(b*4,.172 if a[0]>.95 else .133,16),'gold',v)
    outer=loop([.967,.536,.86,.536]*4,.082,16)
    back=loop([.84,.45,.74,.45]*4,-.092,16)
    rim(outer,back,'gold',[.45,.37,.23,.28])
    cap(back,'gold',.21,.7)
    for i in range(8):
        a=pi/8+i*pi/4;x,y=.811*sin(a),.811*cos(a)
        r=[.128,.075,.147,.075]
        p=loop(r,.275,4,a,(x,y))
        for j,q in enumerate(p):
            face([p[j-1],q,(x,y,.392)],'gem',[.4,.8,[.99,.39,.17,.97][j]])
            face([p[j-1],q,(x,y,.117)],'gem',[.42,.64,.21])
    for x,y,r in [(-.667,.683,.123),(.652,-.68,.092),(.655,.659,.053),(-.68,-.645,.06)]:
        sparkle(x,y,r,.38)
    sparkle(-.292,.341,.122,.453,'gem')

assemble(small=True)
save('tidestone_'+str(rank))
