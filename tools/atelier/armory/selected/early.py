"""Finish the two original review scenes. blender -b -P early.py -- levy (or court)."""
import os,sys
sys.path.insert(0,os.path.dirname(__file__))
from smith import *
name=sys.argv[-1]
assert name in ('levy','court')
court=name=='court'
# No luminous pigment. Retain the fourth map for the shared metal loader.
swatches[:]=[(a,b,c,'000000') for a,b,c,e in swatches]
def tile(i,color,r,m=.91):
    swatches[i]=(color,r,m,'000000')
tile(0,'535967',.38)
tile(1,'858e9c' if court else '686865',.34 if court else .48)
tile(2,'c8d6e4' if court else 'abb4b7',.285 if court else .34)
tile(3,'eef2fa',.195,.89)
tile(4,'162440' if court else '47271f',.71,.03)
tile(5,'dfa34d' if court else 'bc7547',.29 if court else .39)
tile(6,'224785',.36,.74)
tile(7,'b1895e' if court else '996a48',.66,.06)
tile(8,'84532c' if court else '5e3b24',.46)
tile(9,'ffd785' if court else 'e6aa6c',.245)
tile(10,'263346',.39,.77)
tile(12,'464853',.42,.84)
tile(13,'f3f4ff',.29,.68)
tile(11,'374c71' if court else '664238',.64,.03)
group('Frame')
with bpy.data.libraries.load(str(Path(__file__).resolve().parent.parent/'models'/(name+'.blend'))) as (src,dst):
    dst.objects=src.objects
# Make room for the second hand. The whole guard moves as a unit, blade tapers to original tip.
def stretch(z):
    if z<54:return z
    if z<166:return z+106*(z-54)/112
    if z<239:return z+106
    return 1000-(1000-z)*(655/761)
for ob in dst.objects:
    if not ob or ob.type!='MESH':continue
    me=ob.data
    V=[]
    for v in me.vertices:
        x,y,z=v.co*1000+Vector((0,0,500))
        if ob.name.startswith('Stitched leather'):
            # Constant cross section on the existing leather rings.
            r=math.hypot(x,y/.91)
            x*=12.55/r;y*=12.55/r
        if ob.name.startswith('Waxed thread'):
            y=11.49+.25*sin(x*1.94)
        if ob.name.startswith('Notched'):
            x*=1.16
            if abs(x)<2:y*=1.13
        if ob.name.startswith('Hollow'):
            x*=1.1+.29*max(0,1-abs(z-658)/305)
        if ob.name.startswith(('Wing guard','Gilt arris')):
            z=191+1.32*(z-191)
        V.append((x,y,stretch(z)))
    F=[];M=[]
    for p in me.polygons:
        idx=list(p.vertices);F.append(idx)
        label=me.materials[p.material_index].name
        m={'Honed bevel':3,'Quenched steel':1,'Smoked iron':0,'Leather':4,'Flax':7,'Blued channel':6,'Warm gilt':5}[label]
        if ob.name.startswith(('Hollow ground','Notched')):
            if m==3:m=13
            if not court and m==1 and max(abs(V[j][0]) for j in idx)<2:m=12
            if m==1 and sum(V[j][0] for j in idx)>0:m=2
            if m==6 and max(abs(V[j][1]) for j in idx)>4.9:m=10
        if ob.name.startswith('Wing guard') and m==0:
            if abs(sum(V[j][0] for j in idx)/len(idx))>43:m=5
        if ob.name.startswith(('Lip','Peen','Gilt arris')):m=9 if not ob.name.startswith('Peen') else 2
        M.append(m)
    add(V,F,M)
# A shallow raised seam around the existing hide.
for j in range(11):
    rows=[]
    for step in [-1,0,1]:
        rows.append([((12.57+.63*(step==0))*cos(a*pi/6),(11.43+.56*(step==0))*sin(a*pi/6),68+18*j+1.24*step+3*cos(a*pi/6)) for a in range(12)])
    loft(rows,[11,4,11] if court else 11,True)
for s in [-1,1]:
    if court:
        # Gilt ferrule, a blue cabochon and split leaves climbing the blue fuller.
        ball(0,16*s,298,13,4,12,9,10,4)
        ball(0,19*s,298,9,4,9,6,10,4)
        blade([(0,301,4,3,15*s),(0,319,5,2,9*s),(0,347,2.8,1.5,4.5*s),(0,446,.15,.14,4*s)],[8,5,9,5,8,5,9,5,8],2)
        for k in [-1,1]:
            blade([(0,310,4,2,14*s),(k*9,316,4,2,8*s),(k*17,330,2,1.6,6*s),(k*16,353,.15,.19,5*s)],[5,8,5,9,8,9,5,8,5],2)
            pipe([(k*10,13*s,297,2),(k*25,12.3*s,301,1.6),(k*52,8.6*s,300,1),(k*72,8.2*s,304,.22)],9,5,2)
            ball(k*82,s*8,303,4,2,4,9,7,3)
            if k>0:pipe([(k*3,4*s,483,.22),(0,4.4*s,460,1.25),(-k*3,4*s,483,.22)],5,4,2)
    else:
        # A copper peen, bolted straight guard and a small double mountain touchmark.
        ball(0,s*18,25,6,2,6,5,8,4)
        for k in [-1,1]:
            for x in [72,78]:
                pipe([(k*x,s*4,291,1.5),(k*x,s*8.4,293,1.4),(k*x,s*8.5,301,1.4),(k*x,s*4,303,1.5)],5,5,2)
            ball(k*31,s*10.5,297,4,2.6,4,5,8,4)
            for z in [331,342]:
                pipe([(0,s*7.57,z,1.2),(k*6,s*6.32,z-6,1.1),(k*12,s*5.27,z-12,.28)],8,4,2)
        ball(0,s*14,297,7,3,7,5,8,4)
        # Dark tapered shoulders under the unsharpened heel.
        for k in [-1,1]:
            blade([(k*38,298,.22,.22,s*11),(k*26,302,3,2,s*10),(k*18,311,3.1,2,s*6),(k*14,337,.2,.2,s*4)],[2,0,12,1,0,1,12,0,2],2)
save(name,gripY=-.29)
