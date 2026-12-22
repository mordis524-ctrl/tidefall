from chestscene import *
reset();O=build(RAR['rare']);s=bpy.context.scene;s.render.fps=30;s.frame_start=0;s.frame_end=60
act=bpy.data.actions.new('open')
for o in O.values(): o.animation_data_create();o.animation_data.action=act
for f in range(61):
    pose(O,f)
    for o in O.values():
        for k in('location','rotation_euler','scale'): o.keyframe_insert(k,frame=f)
s.frame_set(0);print('slots',[x.identifier for x in act.slots])
bpy.ops.export_scene.gltf(filepath=W_+'treasure_chest.glb',export_format='GLB',export_image_format='WEBP',export_image_quality=84,export_animation_mode='ACTIONS',export_optimize_animation_size=True,export_force_sampling=True,export_yup=True,export_vertex_color='ACTIVE',export_all_vertex_colors=False)
