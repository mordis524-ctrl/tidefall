"""Things for the rare events of Bellwake (js/strange/). Run python3 tools/atelier/strange.py
walker.glb: one lantern walker, 1.9 m, nodes Body and Lamp (the lamp swings from the top of its pole).
relics.glb: what comes out of the ground when the rain goes up, and the thief's receipt: Coins, Gem, Boot, Fish, Scroll.
"""
import os,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from forge import *
import paint
from mathutils import Matrix
ramps.update({
 'dusk':'171a4a 252c78 3d4fae 6480dd 9db7f7 e3ecff',
 'lining':'2a1450 4a2386 7d3fc0 b173e8 dfb2fb fff0ff',
 'brass':'381533 6b2f3a a3562f d88b38 f7bf5c ffe9a8',
 'leather':'2a1230 55213a 833a35 b5623d e09a58 ffd99a',
 'paper':'8a5a4a b98363 dcb07f f3d6a0 fdeec4 fffbe6',
 'scale':'0f2350 13507e 1b8aa6 3cc6bb 9ff0c8 f4ffdc',
 'dark':'08061c 0d0a2a 161040 241a5e 3b2f86 5b50ac'})
HONEY=shine((1,.44,.07),1.7,'Honey'); EYES=shine((1,.86,.42),1.6,'Eyes')
def cloth(prof,k,n=26,folds=7,deep=.1,at=(0,0,0),lean=0,open_=0,phase=0,inner=None):
    # a robe: rings (height, rx, rz, value). The folds grow toward the hem and turn a little on the way down.
    rows=[];top=prof[-1][0];low=prof[0][0]
    for j,(h,rx,rz,val) in enumerate(prof):
        f=(top-h)/(top-low);row=[]
        for i in range(n):
            a=i*tau/n;w=cos(a*folds+phase+f*.9);r=1+deep*f*w
            x=sin(a)*rx*r;z=cos(a)*rz*r
            row.append(((at[0]+x,at[1]+h+.05*f*f*cos(a*folds*.5+1),at[2]+z+lean*(h-low)),val+.2*w*(.35+f)+.12*cos(a-.5),.1+.8*j/(len(prof)-1)))
        rows.append(row)
    loft(rows,k,True,False)
def fresh():
    groups.clear();glow.clear()
    for o in list(bpy.data.objects):bpy.data.objects.remove(o)
def put(name):
    global HONEY,EYES
    (OUT/'strange').mkdir(exist_ok=True);save('strange/'+name)

# ---------- the walker ----------
paint.joint='Body'
cloth([(.0,.47,.5,.2),(.04,.5,.53,.62),(.14,.46,.49,.34),(.42,.385,.4,.42),(.78,.31,.31,.5),(1.08,.255,.24,.6),(1.26,.215,.2,.7)],'dusk',30,8,.13)
cloth([(.015,.515,.545,.35),(.05,.53,.56,.8),(.085,.5,.53,.55)],'brass',30,8,.13)                       # gold hem
cloth([(.02,.4,.42,.1),(.3,.33,.33,.2)],'lining',24,8,.1)                                             # the lining, seen from the side
cloth([(.98,.4,.37,.3),(1.02,.42,.39,.72),(1.16,.36,.33,.5),(1.3,.27,.25,.62),(1.4,.17,.17,.75)],'lining',28,7,.12,phase=1) # shoulder cape
cloth([(.965,.415,.385,.5),(1.0,.432,.402,.85),(1.03,.41,.38,.6)],'brass',28,7,.12,phase=1)
# hood: a deep pointed cowl that tips forward, with a dark hollow and two small eyes
def hood():
    rows=[]
    for j,(t,r,y,z,v) in enumerate([(0,.215,1.4,.2,.75),(1,.25,1.45,.13,.5),(2,.27,1.52,.0,.56),(3,.25,1.6,-.12,.6),(4,.175,1.7,-.24,.68),(5,.085,1.78,-.36,.74),(6,.012,1.76,-.47,.85)]):
        row=[]
        for i in range(18):
            a=i*tau/18;x=sin(a)*r*.92;h=cos(a)*r*(1.12 if cos(a)>0 else .92)
            row.append(((x,y+h,z+.05*cos(a)*(1-t/6)),v+.2*cos(a-.4)+.06*cos(5*a),.1+.8*t/6))
        rows.append(row)
    loft(rows,'dusk',True,False)
    for (r0,r1,k,dz,v) in [(.215,.243,'brass',.012,.75)]:
        ring=[]
        for r in (r0,r1,r1-.004):
            ring.append([((sin(i*tau/18)*r*.92,1.4+cos(i*tau/18)*r*(1.12 if cos(i*tau/18)>0 else .92),.2+.05*cos(i*tau/18)+(dz if r==r0 else -.02 if r!=r1 else .0)),v+.15*cos(i*tau/18),.5) for i in range(18)])
        loft(ring,k,True,False)
    ball(0,1.4,.085,.185,.205,.11,'dark',12,7,.3)
hood()
for s in (-1,1):ball(s*.066,1.42,.196,.02,.03,.013,EYES,7,5)
# sleeves folded round the pole
for s in (-1,1):
    curl([(s*.27,1.17,.02,.1),(s*.33,1.02,.2,.115),(s*.19,1.0,.37,.1),(s*.05+.03,1.03,.44,.065)],'dusk',10,1.15)
    sweep([(s*.09+.02,1.012,.41,.098),(s*.06+.03,1.025,.44,.098)],'brass',10)
ball(.03,1.035,.46,.06,.055,.05,'dark',8,5,.5)
curl([(.03,.28,.52,.022),(.03,1.0,.46,.026),(.04,1.72,.44,.024),(.06,1.95,.52,.022),(.07,1.99,.66,.02),(.07,1.93,.76,.018)],'leather',7)
curl([(.07,1.93,.76,.018),(.07,1.87,.78,.02),(.07,1.86,.72,.014)],'brass',6)
turn([(-.03,.04,.4),(0,.05,.8),(.04,.03,.6)],'brass',8,(.05,1.86,.47))
# beads at the throat: one bright accent
for i in range(5):ball((i-2)*.055,1.245-.018*(2-abs(i-2)),.235+.012*(2-abs(i-2)),.02,.02,.02,'brass',6,4,.75)
paint.joint='Lamp'
def ringed(prof,k,n=10):turn([(a,b,l) for a,b,l in prof],k,n,(0,0,0))
sweep([(0,0,0,.01),(0,-.07,0,.012)],'brass',6)
ringed([(-.07,.03,.6),(-.1,.14,.8),(-.13,.2,.55),(-.145,.185,.35)],'dusk',8)
ringed([(-.14,.2,.8),(-.155,.206,.7),(-.17,.17,.4)],'brass',8)
ringed([(-.165,.12,.7),(-.25,.168,.9),(-.36,.16,.9),(-.44,.11,.7)],HONEY,10)
for i in range(5):
    a=i*tau/5;sweep([(.128*sin(a),-.165,.128*cos(a),.011),(.178*sin(a),-.25,.178*cos(a),.012),(.17*sin(a),-.36,.17*cos(a),.012),(.118*sin(a),-.445,.118*cos(a),.011)],'brass',5)
ringed([(-.43,.12,.4),(-.455,.135,.8),(-.48,.08,.6),(-.53,.02,.8)],'brass',8)
sweep([(0,-.53,0,.012),(0,-.63,0,.022),(0,-.72,0,.004)],'lining',6)
objs=assemble()
objs['Lamp'].location=Vector((.07,-.76,1.9))
put('walker')

# ---------- the relics ----------
fresh();HONEY=shine((1,.62,.12),1.1,'Honey');AQUA=shine((.12,.9,.95),1.2,'Aqua')
paint.joint='Coins'
def coin(x,y,z,r,tx,tz,v=.6):
    M=Matrix.Rotation(tx,4,'X')@Matrix.Rotation(tz,4,'Z')
    rows=[]
    for h,q,l in [(-.028,r*.96,.3),(-.018,r,.55),(.018,r,.75),(.028,r*.95,.95),(.028,r*.8,.6),(.02,r*.76,.4),(.02,0.001,.55)]:
        rows.append([(tuple(Vector((x,y,z))+(M@Vector((sin(i*tau/16)*q,h,cos(i*tau/16)*q)))),v-.6+l+.12*cos(i*tau/16-.6),.5) for i in range(16)])
    loft(rows,'gold',False,False);p=Vector((x,y,z))
    star=[tuple(p+(M@Vector((sin(i*pi/5)*(r*.5 if i%2==0 else r*.2),.034,cos(i*pi/5)*(r*.5 if i%2==0 else r*.2))))) for i in range(10)]
    c=tuple(p+(M@Vector((0,.05,0))))
    for i in range(10):face([star[i-1],star[i],c],'gold',[.7,.95,1])
for x,y,z,r,a,b in [(0,-.1,0,.19,.1,.05),(.03,-.04,.01,.18,-.12,.1),(-.02,.03,.0,.19,.15,-.1),(.17,.05,.05,.17,1.05,.3),(-.17,.0,.08,.17,.9,-.6),(.02,.15,-.04,.17,-.5,.35),(-.08,.2,.08,.13,1.2,.1)]:coin(x,y,z,r,a,b)
ball(.1,.02,-.15,.05,.05,.05,AQUA,6,4)
paint.joint='Gem'
turn([(-.34,.02,.35),(-.12,.2,.45),(.05,.25,.7),(.2,.17,.9),(.3,.09,.98)],'scale',7,sm=False)
turn([(-.22,.035,.8),(-.05,.12,.9),(.08,.15,.95),(.17,.09,.9)],AQUA,6,(0,.02,.1),sm=False)
for i in range(4):
    a=i*tau/4+.4;turn([(-.2,.01,.3),(-.05,.07,.5),(.09,.06,.8),(.2,.01,.95)],'lining',5,(.24*sin(a),-.12,.24*cos(a)),sm=False)
turn([(-.2,.24,.25),(-.14,.29,.6),(-.08,.25,.45)],'brass',9,sm=False)
paint.joint='Boot'
rows=[]
for y,z,rx,rz,v in [(-.3,.12,.145,.3,.15),(-.24,.12,.16,.31,.55),(-.16,.1,.15,.27,.5),(-.06,.02,.14,.19,.45),(.08,-.03,.135,.16,.55),(.24,-.03,.15,.17,.6),(.32,-.03,.175,.19,.8)]:
    rows.append([((sin(i*tau/14)*rx,y+(.05*max(0,cos(i*tau/14)) if y<-.1 else 0),z+cos(i*tau/14)*rz),v+.16*cos(i*tau/14-.7),.5) for i in range(14)])
loft(rows,'leather',True,True)
turn([(.29,.17,.5),(.33,.21,.85),(.39,.2,.75),(.42,.17,.5)],'paper',14,(0,0,-.03))
loft([[((sin(i*tau/14)*rx,y,.12+cos(i*tau/14)*rz),v,.5) for i in range(14)] for y,rx,rz,v in [(-.36,.15,.32,.1),(-.35,.165,.335,.4),(-.3,.165,.335,.6),(-.29,.15,.31,.7)]],'dark',False,True)
for y in (-.12,.0,.12):
    sweep([(-.09,y,.17-y*.35,.016),(0,y+.02,.215-y*.4,.02),(.09,y,.17-y*.35,.016)],'gold',5)
turn([(-.02,.045,.5),(0,.06,.9),(.02,.03,.8)],'brass',8,(.13,.13,.02),'x')
ball(-.1,-.27,.33,.05,.03,.05,'green',7,4,.6);ball(.09,.39,.1,.045,.03,.04,'green',7,4,.7)
paint.joint='Fish'
rows=[]
for z,rx,ry,y,v in [(.42,.02,.03,-.03,.6),(.36,.1,.12,-.02,.55),(.22,.165,.22,0,.55),(.03,.17,.245,.01,.5),(-.16,.12,.18,.02,.5),(-.32,.05,.075,.03,.5),(-.38,.03,.05,.03,.5)]:
    rows.append([((sin(i*tau/14)*rx,y+cos(i*tau/14)*ry,z),(.28 if cos(i*tau/14)>.3 else .62 if cos(i*tau/14)>-.4 else .92)+.07*cos(z*40),.5) for i in range(14)])
loft(rows,'scale',True,True)
def fin(pts,k='rose'):
    for s in (-1,1):face([(x+s*.008,y,z) for x,y,z in (pts if s>0 else pts[::-1])],k,[.45,.7,.95,.75][:len(pts)] if s>0 else [.75,.95,.7,.45][-len(pts):])
fin([(0,.03,-.34),(0,.26,-.6),(0,.03,-.5),(0,-.02,-.36)]);fin([(0,.03,-.34),(0,-.22,-.58),(0,.03,-.5),(0,.06,-.36)])
fin([(0,.22,.14),(0,.4,.0),(0,.3,-.2),(0,.17,-.16)])
for s in (-1,1):
    face([(s*.15,-.05,.12),(s*.36,-.16,-.02),(s*.3,-.06,-.12),(s*.15,.02,.0)],'rose',[.5,.8,.95,.6]);face([(s*.15,.02,.0),(s*.3,-.06,-.12),(s*.36,-.16,-.02),(s*.15,-.05,.12)],'rose',[.6,.95,.8,.5])
    ball(s*.125,.07,.24,.05,.062,.055,'cream',9,6,.95);ball(s*.155,.065,.262,.028,.036,.03,'dark',8,5,.15);ball(s*.17,.085,.275,.009,.011,.009,'cream',5,4,1)
    sweep([(s*.05,.165,.285,.016),(s*.13,.15,.27,.022),(s*.17,.1,.23,.012)],'dark',5,light=.2)     # very offended eyebrows
sweep([(-.075,-.075,.375,.012),(0,-.05,.405,.016),(.075,-.075,.375,.012)],'rose',5,light=.4)           # and the mouth to match
paint.joint='Scroll'
rows=[]
for i in range(9):
    z=-.36+i*.09;y=.03+.05*sin(i*.9)
    rows.append((z,y,.62+.18*cos(i*1.1)))
for s in (1,-1):
    for (z0,y0,v0),(z1,y1,v1) in zip(rows,rows[1:]):
        q=[(-.28,y0+s*.006,z0),(-.28,y1+s*.006,z1),(.28,y1+s*.006,z1),(.28,y0+s*.006,z0)];v=[v0,v1,v1+.05,v0+.05]
        face(q if s>0 else q[::-1],'paper',v if s>0 else v[::-1])
for z,y in [(-.4,.08),(.4,.075)]:
    sweep([(-.31,y,z,.055),(.31,y,z,.055)],'paper',10,light=.7);sweep([(-.36,y,z,.03),(-.3,y,z,.03)],'brass',8);sweep([(.3,y,z,.03),(.36,y,z,.03)],'brass',8)
def yat(z):
    i=max(0,min(7.99,(z+.36)/.09));j=int(i);return rows[j][1]+(rows[j+1][1]-rows[j][1])*(i-j)+.016
for k,(z,a,b) in enumerate([(-.24,-.18,.16),(-.15,-.18,.2),(-.06,-.18,.08),(.03,-.18,.19),(.12,-.18,.02)]):
    sweep([(a,yat(z),z,.008),((a+b)/2,yat(z)+.002,z+.012,.012),(b,yat(z),z,.007)],'dark',5,.4,light=.35)
turn([(0,.075,.4),(.02,.085,.7),(.035,.05,.9)],'rose',9,(.13,yat(.24)-.01,.24))
objs=assemble();put('relics')
