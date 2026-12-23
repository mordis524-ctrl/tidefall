"""Blender 4.3, game coordinates in metres. Run individual scripts from repo root."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'island'))
from workshop import *

ramps.update({
 'plum':'150f31 32114a 54166c 842d97 bf60ce e59ce9',
 'stone':'281939 4a284b 7e465c b7716d df996e f9cc8a',
 'mint':'0f2544 0e4852 137e6a 3cb579 93e58d f3f7b2',
 'snow':'49304d 86627a b59995 d9bbaa f7dec8 fff3e2',
 'navy':'130f35 1c1853 252a73 324595 577acd b7c0ee'
})
def small_atlas(keys,small):
    pic=full_atlas(keys,False)
    pic.scale(512,512)
    pic.pack()
    return pic
full_atlas=paint.atlas

def finish(name,stand,blocks,standY=0,seconds=None,motion=None):
    folder=OUT/'town'
    folder.mkdir(exist_ok=True)
    if not seconds:paint.atlas=small_atlas
    harbor.HERE=folder
    low=min(p[1] for parts in groups.values() for ps,*_ in parts for p in ps)
    for k,parts in groups.items():
        groups[k]=[([(x,y-low,z) for x,y,z in pts],*rest) for pts,*rest in parts]
    for k,((x,y,z),parent) in bones.items():bones[k]=((x,y-low,z),parent)
    harbor.save=lambda _,animated:export_model('town/'+name,animated)
    harbor.finish_shore(name,{'idle':(seconds,True)} if seconds else None,motion)
    if glow or seconds:pack(folder/(name+'.glb'),glow,rigid=bool(seconds))
    path=folder/(name+'.json')
    data=json.loads(path.read_text()) if seconds else {'clips':{}}
    data.update(stand=stand,blocks=blocks,standY=standY)
    path.write_text(json.dumps(data,indent=2)+'\n')

def flower(x,y,z,r,k='rose',n=5):
    for j in range(n):
        a=j*tau/n
        pts=[(x+sin(a+t)*r*f,y+r*h,z+cos(a+t)*r*f)
             for t,f,h in [(0,.03,0),(-.64,.592,.22),(-.25,1,.328),(.25,1,.328),(.64,.592,.22)]]
        for i in range(1,4):
            face([pts[0],pts[i],pts[i+1]],k,[.273,.514 if i==1 else .945,.603 if i==3 else .857])
    star(x,y+.073*r,z,.442*r,'gold')

def patch(x,z,r,y=0):
    ball(x,y+r*.132,z,r,.175*r,r*.69,'green',8,4)
    for i in range(4):
        a=tau*i/4
        sweep([(x,y+.02,z,.012),(x+r*.46*cos(a),y+r*.59,z+r*.36*sin(a),r*.156),
               (x+r*.86*cos(a),y+r*(1+.38*sin(i*5)),z+r*.64*sin(a),.005)],'green',5,.58)
    for i in range(5):
        a=i*2.41
        ball(x+1.18*r*sin(a),y+.017,z+1.11*r*cos(a),.047,.015,.069,'rose',5,3,.71)
