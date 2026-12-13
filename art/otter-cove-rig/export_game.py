"""Export the otter and its clips for the browser: app/public/otter-cove/otter.glb.

The file carries the skin only. The fur layers are drawn by the page from the '_FUR' attribute
(how far the tufts stand off each vertex), and the page supplies the flat materials by name.
Constraints are baked by sampling every frame, and only deforming bones are kept.

Run after animate.py: Blender -b -P export_game.py
"""
import os

import bmesh
import bpy

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.normpath(os.path.join(HERE, '..', '..', 'app', 'public', 'otter-cove', 'otter.glb'))

bpy.ops.wm.open_mainfile(filepath=os.path.join(HERE, 'otter-cove-clips.blend'))
rig, body = bpy.data.objects['Otter'], bpy.data.objects['OtterBody']
mesh = body.data

# Drop the fur layers and the attributes only Blender's review material needs.
bm = bmesh.new()
bm.from_mesh(mesh)
layer = bm.verts.layers.float['Shell']
bmesh.ops.delete(bm, geom=[v for v in bm.verts if v[layer] > 0], context='VERTS')
bm.to_mesh(mesh)
bm.free()
for name in ('Shell', 'Rest', 'Coat'):
    mesh.attributes.remove(mesh.attributes[name])
mesh.attributes['Fur'].name = '_FUR'

# Plain materials: the page replaces them, and only their names and colours need to survive.
for material in mesh.materials:
    colour = material.diffuse_color[:]
    tree = material.node_tree
    tree.nodes.clear()
    shader = tree.nodes.new('ShaderNodeBsdfPrincipled')
    shader.inputs['Base Color'].default_value = colour
    shader.inputs['Roughness'].default_value = 1
    tree.links.new(shader.outputs[0], tree.nodes.new('ShaderNodeOutputMaterial').inputs['Surface'])

bpy.ops.object.select_all(action='DESELECT')
for item in (rig, body):
    item.select_set(True)
bpy.context.view_layer.objects.active = rig
os.makedirs(os.path.dirname(OUT), exist_ok=True)
bpy.ops.export_scene.gltf(
    filepath=OUT, export_format='GLB', use_selection=True, export_yup=True,
    export_texcoords=False, export_normals=True, export_attributes=True, export_materials='EXPORT',
    export_skins=True, export_def_bones=True,
    export_animations=True, export_animation_mode='ACTIONS', export_force_sampling=True,
    export_optimize_animation_size=False, export_frame_range=False,
)
print('Exported', OUT, os.path.getsize(OUT), 'bytes,', len(mesh.vertices), 'vertices')
