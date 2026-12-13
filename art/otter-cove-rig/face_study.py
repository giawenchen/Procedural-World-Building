"""Check the otter's head against the face stills in ref/, one matched camera per still.

fit_head.py works out, for each still, the camera that best lines the head up with the marks and
outline read off that still. This renders the built otter through those cameras and saves each
render beside its still: reference on the left, model on the right. A second copy of each render
(trace-NN.png) has the still's outline drawn over it in red and its marks in yellow, so what is
left over is plain to see.

Run after build.py and fit_head.py: Blender -b -P face_study.py
"""
import json
import math
import os
import subprocess
import sys

import bpy
import numpy as np
from mathutils import Matrix, Vector

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import common  # noqa: E402

bpy.ops.wm.open_mainfile(filepath=os.path.join(HERE, 'otter-cove-rig.blend'))
scene = bpy.context.scene
rig = bpy.data.objects['Otter']
HEAD, R = Vector(rig['head_centre']), rig['head_radius']
FACE, CROWN, SIDE = common.FACE, common.CROWN, Vector((1, 0, 0))
TEAL, SAGE = '#429a98', '#a3a57f'

with open(os.path.join(HERE, 'head-fit.json')) as handle:
    FIT = json.load(handle)['stills']
# Under water the otter swims with its head out in front of its body, so its neck is straightened for those stills.
STRAIGHTEN = {'07': 70}
SURFACE = {'08', '09', '10'}
# The head alone, turned through a half circle and seen from above, to judge its masses without a still.
TURN = [('front', 0, 5), ('three-quarter', -45, 5), ('side', -90, 5), ('behind the eye', -130, 5), ('top', -90, 80)]

water = common.stage(scene, kelp=False)
bpy.data.objects.remove(water)
# Dry coat: lower the water line the materials test against, so the brown reads as it does in the stills.
for material in bpy.data.materials:
    if not material.node_tree:
        continue
    for node in material.node_tree.nodes:
        if node.type == 'MATH' and node.operation == 'SUBTRACT' and not node.inputs[0].is_linked \
                and abs(node.inputs[0].default_value - common.LEVEL) < 1e-6:
            node.inputs[0].default_value = -10.0
background = scene.world.node_tree.nodes['Background']

out = os.path.join(HERE, 'preview', 'face-study')
os.makedirs(out, exist_ok=True)
only = [arg for arg in sys.argv[sys.argv.index('--') + 1:]] if '--' in sys.argv else []
neck, skull = rig.pose.bones['Neck'], rig.pose.bones['Head']


def axes(yaw, pitch, roll, face=FACE, crown=CROWN, side=SIDE):
    """The camera's right, up and back vectors for a view of the head."""
    y, p, r = (math.radians(a) for a in (yaw, pitch, roll))
    away = (face * math.cos(y) + side * math.sin(y)) * math.cos(p) + crown * math.sin(p)    # head to camera
    right = (-away).cross(crown if abs(away.dot(crown)) < .98 else -face).normalized()
    up = right.cross(-away).normalized()
    return right * math.cos(r) - up * math.sin(r), up * math.cos(r) + right * math.sin(r), away


def head_frame(straighten):
    """Straighten the neck by this many degrees, and return where that carries the head."""
    for bone in (neck, skull):
        bone.matrix_basis.identity()
    bpy.context.view_layer.update()
    for bone in (neck, skull):
        pivot = Matrix.Translation(bone.matrix.translation)
        bone.matrix = pivot @ Matrix.Rotation(math.radians(straighten / 2), 4, 'X') @ pivot.inverted() @ bone.matrix
        bpy.context.view_layer.update()
    return skull.matrix @ skull.bone.matrix_local.inverted()


def shoot(name, yaw, pitch, roll, centre, share, colour, straighten, width, height, path, upright=True):
    carried = head_frame(straighten)
    turn = carried.to_3x3()
    right, up, away = axes(yaw, pitch, roll, turn @ FACE, turn @ CROWN, turn @ SIDE)
    tall = R / share            # the stills are small crops of wide frames, so the camera has no perspective
    aim = carried @ HEAD - right * ((centre[0] - .5) * tall * width / height) + up * ((centre[1] - .5) * tall)   # centre = the skull's

    data = bpy.data.cameras.new(name)
    data.type, data.sensor_fit, data.ortho_scale = 'ORTHO', 'VERTICAL', tall
    data.clip_start, data.clip_end = .1, 100
    cam = bpy.data.objects.new(name, data)
    scene.collection.objects.link(cam)
    distance = 20
    matrix = Matrix((right, up, away)).transposed().to_4x4()
    matrix.translation = aim + away * distance
    # Under water the otter swims at any angle and the light still falls from above. Turn the otter, not the
    # light, so the top of the picture is up in the world. On the surface it floats as built.
    stand = (Matrix(((1, 0, 0), (0, 0, -1), (0, 1, 0))) @ Matrix((right, up, away))).to_4x4() if upright else Matrix()
    rig.matrix_world = stand
    cam.matrix_world = stand @ matrix
    background.inputs[0].default_value = common.srgb(colour)
    common.render(scene, cam, path, width, height)


def trace(render, fit, path):
    """A copy of a render with the still's outline (red) and marks (yellow) drawn over it."""
    image = bpy.data.images.load(render)
    width, height = image.size
    pixels = np.empty(width * height * 4, np.float32)
    image.pixels.foreach_get(pixels)
    pixels = pixels.reshape(height, width, 4)[::-1].copy()
    for points, colour, half in ((fit['outline'], (1, 0, 0, 1), 2), (list(fit['marks'].values()), (1, .9, 0, 1), 5)):
        for x, y in points:
            pixels[max(int(y) - half, 0):int(y) + half + 1, max(int(x) - half, 0):int(x) + half + 1] = colour
    image.pixels.foreach_set(pixels[::-1].ravel())
    image.filepath_raw, image.file_format = path, 'PNG'
    image.save()
    bpy.data.images.remove(image)


pairs, traces = [], []
for name, fit in FIT.items():
    reference = os.path.join(HERE, 'ref', 'big', f'face-ref-{name}.png')
    pair, traced = os.path.join(out, f'pair-{name}.png'), os.path.join(out, f'trace-{name}.png')
    pairs.append(pair)
    traces.append(traced)
    if only and name not in only:
        continue
    image = bpy.data.images.load(reference)
    width, height = image.size
    bpy.data.images.remove(image)
    render = os.path.join(out, f'view-{name}.png')
    shoot(name, fit['yaw'], fit['pitch'], fit['roll'], fit['centre'], fit['share'], SAGE if name in SURFACE else TEAL,
          STRAIGHTEN.get(name, 0), width, height, render, upright=name not in SURFACE)
    trace(render, fit, traced)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', reference, '-i', render, '-filter_complex',
                    'hstack=inputs=2,pad=1500:640:(ow-iw)/2:0:color=0x202020', pair], check=True)
# The traced renders, five to a strip.
for i in range(0, len(traces), 5):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', *[x for path in traces[i:i + 5] for x in ('-i', path)], '-filter_complex',
                    ''.join(f'[{k}]scale=-1:400[s{k}];' for k in range(5)) + ''.join(f'[s{k}]' for k in range(5)) + 'hstack=inputs=5',
                    os.path.join(out, f'traces-{i // 5 + 1}.png')], check=True)

# Two pairs to a sheet, reference on the left and the model on the right.
for i in range(0, len(pairs), 2):
    sheet = os.path.join(out, f'sheet-{i // 2 + 1}.png')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', pairs[i], '-i', pairs[i + 1], '-filter_complex', 'vstack=inputs=2', sheet],
                   check=True)

turns = []
for name, yaw, pitch in TURN:
    turns.append(os.path.join(out, f'turn-{name.replace(" ", "-")}.png'))
    shoot('turn ' + name, yaw, pitch, 0, (.42 if yaw else .5, .45), .24, TEAL, 60, 420, 420, turns[-1])
subprocess.run(['ffmpeg', '-v', 'error', '-y', *[x for path in turns for x in ('-i', path)], '-filter_complex',
                f'hstack=inputs={len(turns)}', os.path.join(out, 'turnaround.png')], check=True)
print('Face study written to', out)
