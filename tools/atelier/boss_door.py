"""The boss door: ONE door for every major boss room. Run python3 tools/atelier/boss_door.py (or blender -b -P).
Its leaves are the folded wing cases of tools/atelier/vesperlock.py, built from the same code, so the two always match.
Nodes: LeafL and LeafR (origins on their hinges: turn them about y to open), Frame (stone arch, sill, steps), Dark (what you
see behind an open door). +Z faces the hero. 6.4 m wide, 6 m high. Zone touches (frost, soot, weed) are added in the game.
"""
import os,sys
here=os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0,here)
src=open(os.path.join(here,'vesperlock.py')).read()
src=src[:src.index("\npart('Root',(0,1.82,0))")]
# closed, where they stand when he sleeps: no spread bind pose
a=src.index("    groups[name]=[([bind(p)");src=src[:a]
exec(compile(src,'vesperlock.py','exec'))
from mathutils import Euler
ramps.update({
 'wall':'141232 262250 40386f 645a92 9285b0 d2c4d0',
 'worn':'1b1638 332b5c 544a80 7d719f a99bbd e9dcd8',
 'moss':'0f2a38 17473f 2a6f4c 57a058 a3cf69 e8f3a4'})
rng=random.Random(5)
for s in (-1,1):shell(s)
for s,n in ((-1,'LeafL'),(1,'LeafR')):groups[n]=groups.pop('Case'+str(s))
paint.joint='Frame'
# ---- the arch: one row of cut stones, each with its own tilt and tone, twice as deep as it is thick
inner=[(2.26,.0),(2.28,.72),(2.29,1.42),(2.29,2.1),(2.27,2.72),(2.13,3.3),(1.74,3.88),(1.09,4.3),(.36,4.72)]
outer=[(3.12,.0),(3.2,.74),(3.12,1.46),(3.2,2.16),(3.17,2.92),(2.94,3.74),(2.4,4.5),(1.55,5.05),(.52,5.56)]
def stone(pts,z,th,k,v,bevel=.07,s=1):plate(pts,z,th,k,bevel,v,s)
for s in (-1,1):
    for i in range(len(inner)-1):
        p=[inner[i],inner[i+1],outer[i+1],outer[i]]
        out=.05*((i*7+(s>0))%3)
        g=.012+.02*((i*3)%2)                       # alternate stones stand proud: the arch reads as cut blocks from above too
        cx=[(x-(.0 if j<2 else -.07*(i%2)),y+(.0 if j<2 else .07*(i%2))) for j,(x,y) in enumerate(p)]
        stone(cx,-1.02-.09*(i%2),1.58+out+.09*(i%2),'wall' if i%2 else 'worn',.44+.05*((i*5)%3-1),.045+g,s)
        # a flat worn face with a shallow carved groove
        if i in (1,3,5,7):
            q=[(inner[i][0]+.2,inner[i][1]+.13),(inner[i+1][0]+.2,inner[i+1][1]-.1),(outer[i+1][0]-.19,outer[i+1][1]-.13),(outer[i][0]-.19,outer[i][1]+.12)]
            stone(q,.53+out,.07,'worn',.56,.16,s)
    # brass band that frames the leaves, in the shade of the arch
    mirrored([(2.23,.1,.3,.075),(2.255,2.66,.3,.075),(2.11,3.26,.3,.075),(1.7,3.83,.3,.075),(1.03,4.25,.3,.075),(.04,4.7,.3,.08)],s,'brass',7)
    # buttress with a stepped cap and an unlit witch lamp
    for y0,y1,w,d,k in [(0,.42,.62,.74,'wall'),(.42,.6,.55,.66,'worn'),(.6,2.5,.42,.5,'wall'),(2.5,2.72,.56,.64,'worn'),(2.72,2.98,.4,.46,'wall')]:
        x0=3.42
        plate([(x0-w,y0),(x0+w,y0),(x0+w*.97,y1),(x0-w*.97,y1)],-.75-d*.4,d*2.1,k,.07,.46 if k=='wall' else .57,s)
    med(s*3.42,1.62,.2,.27,.46,'void',8,.12)
    med(s*3.42,1.62,.3,.13,.26,'glass',4,.08)
    turn([(2.98,.16,.4),(3.06,.27,.7),(3.12,.2,.5),(3.17,.1,.45)],'brass',8,(s*3.42,0,-.42),sm=False)
    turn([(3.15,.15,.55),(3.38,.25,.75),(3.62,.2,.62)],LIGHT,8,(s*3.42,0,-.42),sm=False)
    turn([(3.6,.2,.4),(3.66,.32,.75),(3.74,.24,.5),(3.98,.05,.85),(4.12,.02,.9)],'brass',8,(s*3.42,0,-.42),sm=False)
    for j in range(4):
        a=pi/4+j*pi/2;sweep([(s*3.42+.2*sin(a),3.13,-.42+.2*cos(a),.03),(s*3.42+.29*sin(a),3.38,-.42+.29*cos(a),.03),(s*3.42+.24*sin(a),3.66,-.42+.24*cos(a),.03)],'brass',5)
# keystone: a shut eye over the seam
plate([(-.42,4.66),(.42,4.66),(.62,5.72),(0,6.02),(-.62,5.72)],-1.12,1.9,'worn',.08,.6)
plate([(-.24,4.98),(0,4.86),(.24,4.98),(.34,5.42),(0,5.64),(-.34,5.42)],.77,.12,'claret',.15,.5)
for s in (-1,1):mirrored([(0,5.17,.93,.04),(.16,5.22,.93,.06),(.31,5.33,.9,.03)],s,'brass',6)
# sill and two worn steps, hollowed in the middle by many feet
def step(w,y0,y1,z0,z1,k,v):
    rows=[];n=10
    for y,ins,l in [(y0,0,-.2),(y1-.05,0,.02),(y1,.05,.2)]:
        row=[]
        for u,e in [(-1,1),(1,1),(1,-1),(-1,-1)]:
            row.append(((u*(w-ins),y,(z1-ins) if e>0 else z0),v+l,.5+.4*u))
        rows.append(row)
    loft(rows,k,False)
step(2.95,-.02,.05,-1.5,.95,'worn',.56);step(3.3,-.05,.02,-.2,1.35,'wall',.5)
# moss in the cracks and a few fallen chips tie it to the ground
for i in range(22):
    s=-1 if i%2 else 1;x=s*(2.3+rng.random()*1.7);z=.62+rng.random()*.6
    r=.07+rng.random()*.13
    ball(x,.04,z,r*1.5,r*.6,r,'moss' if i%3 else 'wall',7,4,.5+.12*rng.random(),False)
def cushion(x,y,z,r):                                # moss that hugs the top of a stone
    for j in range(5):
        a=j*2.4;ball(x+r*.9*sin(a),y+.01*j,z+r*.8*cos(a),r*(.8-.08*j),r*.34,r*(.66-.06*j),'moss',7,4,.42+.07*j,False)
for x,y,z,r in [(2.55,4.47,-.2,.26),(2.75,4.06,-.7,.2),(-1.62,5.08,-.35,.3),(-1.1,5.32,-.05,.18),(-3.35,2.99,-.05,.17),(3.6,2.99,-.75,.16),(-2.95,.06,.75,.2),(3.1,.05,.72,.22),(.35,5.86,-.6,.16)]:cushion(x,y,z,r)
paint.joint='Dark'
glow['Beyond']=((.004,.003,.012),1)
poly=[(-x,y) for x,y in inner]+[(0,4.95)]+list(reversed(inner))
for p,q in zip(poly,poly[1:]+poly[:1]):face([(p[0]*1.05,p[1],-1.49),(q[0]*1.05,q[1],-1.49),(0,2,-1.49)],'Beyond')
objs=assemble()
for n,s in (('LeafL',-1),('LeafR',1)):
    ob=objs[n];h=Vector((s*2.13,.1,0))         # hinge in Blender space: x, -z, y
    ob.data.transform(Matrix.Translation(-h));ob.location=h
save('boss_door')
