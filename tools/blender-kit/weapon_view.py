# Beauty pictures of a weapon: python3 weapon_view.py front,side,hero,hilt 1200 44   (OUT=<name>)
import sys;from scene import *
reset();ob,inst=mesh();bpy.data.materials['LampCore'].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=2.4;bpy.data.materials['LampCore'].node_tree.nodes['Principled BSDF'].inputs['Emission Color'].default_value=(1,.62,.20,1);setup(int(sys.argv[2]),int(sys.argv[2]),int(sys.argv[3]));s=bpy.context.scene;bpy.data.materials['Crab'].node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.36
w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;bg=w.node_tree.nodes['Background'];bg.inputs[0].default_value=(.075,.07,.19,1);bg.inputs[1].default_value=1.0
light('AREA',(-9,-12,14),(0,0,5),1350,(1,.92,.80),5);light('AREA',(11,-8,3),(0,0,5),620,(.50,.65,1),6);light('AREA',(5,11,10),(0,0,6),1500,(1,.62,.45),4)
light('AREA',(-3,-8,-8),(0,0,4),350,(.4,.7,1),5)
light('POINT',(0,-1.0,2.96),(0,0,0),34,(1,.6,.2),.3);light('POINT',(0,1.0,2.96),(0,0,0),34,(1,.6,.2),.3)
V=dict(front=((0,-30,5),(0,0,4.95),20.5,0),side=((30,0,5),(0,0,4.95),20.5,0),hero=((-9,-24,2.5),(0,0,4.95),23,-32),hilt=((-4,-13,4.6),(0,0,2.75),27,0))
for v in sys.argv[1].split(','):
    l,t,f,r=V[v];R_=Matrix.Translation((0,0,4.95))@Matrix.Rotation(math.radians(-r),4,'Y')@Matrix.Translation((0,0,-4.95));ob.matrix_world=R_;camera(l,t,f);p=W_+f'{OUT}_{v}.png';s.render.filepath=p;bpy.ops.render.render(write_still=True);bloom(p,k=.7)
