import sys;from chestscene import *
reset();O=build();sz=int(sys.argv[2]);stage();setup(sz,sz,int(sys.argv[3]))
for o in list(bpy.context.scene.objects):
    if o.type=='LIGHT': bpy.data.objects.remove(o)
chestlights();pl=light('POINT',(0,-.1,1.15),(0,0,0),0,(1,.6,.1),.35);p2=light('POINT',(0,-1.3,.9),(0,0,0),0,(1,.6,.1),.2)
C=dict(front=((-2.6,-6.8,3.9),(0,.12,1.02),29),game=((0,-5.4,7.1),(0,.30,1.0),26),side=((6.6,-1.6,2.2),(0,.15,.95),27))
for jb in sys.argv[1].split(','):
    v,f,r=jb.split(':');c=RAR[r];recolor(c);k=pose(O,float(f));pl.data.energy=60*k;p2.data.energy=3.5+16*k;pl.data.color=p2.data.color=c;O['rays'].hide_render=k<.05
    camera(*C[v]);p=W_+f'ch_{v}_{f}_{r}.png';bpy.context.scene.render.filepath=p;bpy.ops.render.render(write_still=True);bloom(p,k=.6)
