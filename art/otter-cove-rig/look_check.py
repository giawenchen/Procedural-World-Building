"""Fixed cameras for judging the face and the head-to-body proportion of the built otter.

The same five views every time, so a change can be compared with the render before it:
the game camera, the face from straight in front, from three-quarters, from the side, and the
whole otter from above with no perspective (for measuring head against body).

Run after build.py: Blender -b -P look_check.py -- <folder name under preview/look-check>
With OTTER_RIG=painted it looks at the painted otter instead, and writes under painted/preview/look-check.
"""
import math
import os
import subprocess
import sys

import bpy
from mathutils import Matrix, Vector

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import common  # noqa: E402

bpy.ops.wm.open_mainfile(filepath=common.RIG_FILE)
scene = bpy.context.scene
rig = bpy.data.objects['Otter']
HEAD, R = Vector(rig['head_centre']), rig['head_radius']
FACE, CROWN, SIDE = common.FACE, common.CROWN, Vector((1, 0, 0))
tag = sys.argv[sys.argv.index('--') + 1] if '--' in sys.argv else 'now'
out = os.path.join(common.PREVIEW, 'look-check', tag)
os.makedirs(out, exist_ok=True)

common.stage(scene)
game = os.path.join(out, 'game.png')
common.render(scene, common.camera(scene, 'game', (0, -.05, .18), 3.4, 52, 18, 30), game)

# Dry coat for the studies: lower the water line the materials test against.
for material in bpy.data.materials:
    if not material.node_tree:
        continue
    for node in material.node_tree.nodes:
        if node.type == 'MATH' and node.operation == 'SUBTRACT' and not node.inputs[0].is_linked \
                and abs(node.inputs[0].default_value - common.LEVEL) < 1e-6:
            node.inputs[0].default_value = -10.0
for name in ('Water', 'KelpTips'):
    if name in bpy.data.objects:
        bpy.data.objects.remove(bpy.data.objects[name])


def shoot(name, aim, away, up, tall, width, height):
    """A camera with no perspective: `away` runs from the subject to the camera, `tall` is the height it sees."""
    away = away.normalized()
    right = up.cross(away).normalized()
    up = away.cross(right).normalized()
    data = bpy.data.cameras.new(name)
    data.type, data.sensor_fit, data.ortho_scale = 'ORTHO', 'VERTICAL', tall
    data.clip_start, data.clip_end = .1, 100
    cam = bpy.data.objects.new(name, data)
    scene.collection.objects.link(cam)
    matrix = Matrix((right, up, away)).transposed().to_4x4()
    matrix.translation = Vector(aim) + away * 20
    cam.matrix_world = matrix
    path = os.path.join(out, name + '.png')
    common.render(scene, cam, path, width, height)
    return path


turn = lambda degrees: FACE * math.cos(math.radians(degrees)) + SIDE * math.sin(math.radians(degrees))
# The face views keep the same size on screen whatever the head's size, so the features can be compared.
face_views = [
    shoot('face-front', HEAD, FACE, CROWN, R * 3.2, 540, 540),
    shoot('face-three-quarter', HEAD, turn(40) + CROWN * .12, CROWN, R * 3.2, 540, 540),
    shoot('face-side', HEAD, turn(90), CROWN, R * 3.2, 540, 540),
]
# The whole otter from above, head to the left, at a fixed scale.
top = shoot('body-top', (0, .22, .1), Vector((0, 0, 1)), Vector((-1, 0, 0)), 1.5, 1200, 600)

subprocess.run(['/opt/homebrew/bin/ffmpeg', '-v', 'error', '-y', *[x for path in face_views for x in ('-i', path)],
                '-filter_complex', 'hstack=inputs=3', os.path.join(out, 'faces.png')], check=True)
print('Look check written to', out)
