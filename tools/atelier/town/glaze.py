"""Keep panes on the paint atlas but give only their material alpha."""
from commons import *

def glazing(opacity):
    ramps['gem']='1e1e58 17486e 2a7794 6ccbd5 aff7e4 fdf6e1'
    mesh_builder=harbor.assemble
    def glass_meshes():
        models=mesh_builder()
        glass=bpy.data.materials['Crystal']
        glass.surface_render_method='BLENDED'
        glass.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value=opacity
        return models
    harbor.assemble=glass_meshes
