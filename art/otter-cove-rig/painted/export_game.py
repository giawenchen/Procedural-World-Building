"""Export the painted otter and its clips for the browser: app/public/otter-cove/otter-painted.glb.

The file carries the skin, its texture coordinates and the nine clips. The painted coat is not in the
file: the six coats are separate images (app/public/otter-cove/coats/), so one mesh serves every coat
and the page chooses. The earlier otter stays beside it as otter.glb.

Run after `OTTER_RIG=painted Blender -b -P animate.py -- each none`: Blender -b -P painted/export_game.py
"""
import os
import shutil

import bpy

HERE = os.path.dirname(os.path.abspath(__file__))
PUBLIC = os.path.normpath(os.path.join(HERE, '..', '..', '..', 'app', 'public', 'otter-cove'))
OUT = os.path.join(PUBLIC, 'otter-painted.glb')

bpy.ops.wm.open_mainfile(filepath=os.path.join(HERE, 'otter-painted-clips.blend'))
rig, body = bpy.data.objects['Otter'], bpy.data.objects['OtterBody']
mesh = body.data
mesh.attributes.remove(mesh.attributes['Shell'])
# The page's otter material reads a fur length from every part. The painted coat has none.
mesh.attributes['Fur'].name = '_FUR'

# Plain materials: the page replaces them, and only their names need to survive.
for material in mesh.materials:
    tree = material.node_tree
    tree.nodes.clear()
    shader = tree.nodes.new('ShaderNodeBsdfPrincipled')
    shader.inputs['Roughness'].default_value = 1
    tree.links.new(shader.outputs[0], tree.nodes.new('ShaderNodeOutputMaterial').inputs['Surface'])

bpy.ops.object.select_all(action='DESELECT')
for item in (rig, body):
    item.hide_set(False)
    item.select_set(True)
bpy.context.view_layer.objects.active = rig
os.makedirs(PUBLIC, exist_ok=True)
bpy.ops.export_scene.gltf(
    filepath=OUT, export_format='GLB', use_selection=True, export_yup=True,
    export_texcoords=True, export_normals=True, export_attributes=True, export_materials='EXPORT',
    export_skins=True, export_def_bones=True,
    export_animations=True, export_animation_mode='ACTIONS', export_force_sampling=True,
    export_optimize_animation_size=False, export_frame_range=False,
)
coats = os.path.join(PUBLIC, 'coats')
os.makedirs(coats, exist_ok=True)
names = []
for name in sorted(os.listdir(os.path.join(HERE, 'source', 'coats'))):
    if name.startswith('otter_albedo_') and name.endswith('.png'):
        shutil.copyfile(os.path.join(HERE, 'source', 'coats', name), os.path.join(coats, name[len('otter_albedo_'):]))
        names.append(name[len('otter_albedo_'):-4])
print('Exported', OUT, os.path.getsize(OUT), 'bytes,', len(mesh.vertices), 'vertices; coats:', ', '.join(names))
