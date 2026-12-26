"""Re-use all the original Hook meshes from the first armory pass."""
import os,sys
sys.path.insert(0,os.path.dirname(__file__))
from smith import *
swatches[0:4]=[('717983',.38,.87,'343b33'),('727982',.33,.9,'252b31'),('93959c',.26,.96,'000000'),('c8d2de',.235,.92,'414b55')]
swatches[6:9]=[('edf1f4',.19,.91,'9299a5'),('198b4e',.61,.13,'06975b'),('4cb190',.63,.14,'15ad65')]
swatches[10]=('ab633a',.38,.8,'000000')
group('Frame')
with bpy.data.libraries.load(str(Path(__file__).resolve().parent.parent/'models/hook.blend')) as (src,dst):
    dst.objects=src.objects
for ob in dst.objects:
    if not ob or ob.type!='MESH':continue
    me=ob.data
    V=[tuple(v.co*1000+Vector((0,0,500))) for v in me.vertices]
    F=[];M=[]
    for p in me.polygons:
        idx=list(p.vertices);F.append(idx)
        label=me.materials[p.material_index].name
        pigment={'Blackened steel and verdigris':0,'Honed bevel':3,'Quenched steel':2,'Smoked iron':1,'Old red bronze':10,'Leather':4,'Flax':14}[label]
        if label=='Honed bevel' and max(abs(V[j][1]) for j in idx)<1.68:pigment=6
        if ob.name.startswith("Spine") and p.material_index==3:pigment=7
        M.append(pigment)
    add(V,F,M)
    if ob.name.startswith('Spine'):
        # One narrow deposit under the lip of the back bevel. Follow the return, including the undercut.
        count=sum(1 for p in me.polygons if p.material_index==3)//3
        for s in [0,2]:
            line=[]
            for i in range(1,count+1):
                x,y,z=V[4*i+s+1]
                thick=(.71+.40*sin(z*.05)+.29*sin(z*.158)+.77*(z<240 or 758<z<820))
                line.append((x+1.65,y,z,max(.42,3.85*thick)))
            pipe(line,7,4,1)
            for a,b in [(8,13),(16,22),(30,33),(47,50),(56,60)]:
                if a>=len(line):continue
                b=min(b,len(line)-1)
                pipe([(x+3.9,y,z,1.68 if a<j<b else .1) for j,(x,y,z,r) in enumerate(line) if a<=j<=b],8,3,1)
    if ob.name.startswith('Claw'):
        for side in [-1,1]:
            for lo,hi,edge in [(1,7,1),(5,12,3),(12,19,1),(15,21,3)]:
                pts=[]
                for i in range(lo,hi+1):
                    x,y,z=V[10*i+(edge if side==1 else 9-edge)]
                    pts.append((x,y,z,.15 if i in (lo,hi) else 2.3+1.04*sin(i*2)))
                pipe(pts,7,4,1)
# Bronze recesses. The oxide thins where the rim is most exposed.
for x,t,h in [(-55,861,11),(30,854,13)]:
    for s in [-1,1]:
        for i in range(16):
            a=i*pi/8;b=a+pi/8
            r=9.45
            pipe([(x+r*cos(k),s*(h+.32),1046-t+r*sin(k),2.48+.73*sin(k*3)) for k in [a,b]],8 if i%5==0 else 7,4,1)
save('hook',gripY=-.362)
