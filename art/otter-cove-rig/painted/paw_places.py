"""Measure paw places on the painted otter while it grooms.

Prints, for a few frames of the scrub, the wrist place that would rest each paw on the whisker pad
(groom.py keeps the result as CHEEK), and, for the chest strokes, how far each paw is from the trunk.
A negative distance is inside the body.

Run after the clips are written: OTTER_RIG=painted Blender -b -P painted/paw_places.py
"""
import os
import sys

import bpy
import numpy as np
from mathutils import Vector

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import clip  # noqa: E402  (opens the painted rig)
import common  # noqa: E402

assert clip.PAINTED, 'run with OTTER_RIG=painted'
rig, body, modelled = clip.rig, clip.body, clip.otter_sdf
with bpy.data.libraries.load(common.CLIPS_FILE, link=False) as (source, wanted):
    wanted.actions = ['groom']
rig.animation_data_create()
rig.animation_data.action = wanted.actions[0]
if hasattr(rig.animation_data, 'action_slot') and wanted.actions[0].slots:
    rig.animation_data.action_slot = wanted.actions[0].slots[0]


def head_distance(points):
    parts = modelled.parts(np.asarray(points, np.float32).reshape(-1, 3))
    return np.minimum(parts['head'], np.minimum(parts['ear'], parts['nose']))


def carried(part):
    """How one bone now carries the painted otter's standing shape."""
    bone, at_rest = clip._MODELLED[part]
    return rig.pose.bones[bone].matrix @ rig.data.bones[bone].matrix_local.inverted() @ at_rest


for frame in (22, 30, 46):
    bpy.context.scene.frame_set(frame)
    for s, tag in clip.SIDES:
        # A ray from the middle of the standing head out through the cheek beside the muzzle.
        # The floating otter's +x side is the standing otter's -x side.
        centre = np.array(modelled.HEAD_C)
        out = np.array((-s * .66, -.68, -.33))
        out /= np.linalg.norm(out)
        steps = np.linspace(0, 1, 2001)
        on = centre + out * steps[np.argmax(head_distance(centre + out * steps[:, None]) > 0)]
        slope = np.array([(head_distance(on + step) - head_distance(on - step))[0] for step in np.eye(3) * 1e-3])
        slope /= np.linalg.norm(slope)
        middle = carried('head') @ Vector(on + slope * .092)
        paw = rig.pose.bones[f'Paw.{tag}']
        wrist = middle - (paw.tail - paw.head).normalized() * .054
        print(f'frame {frame} {tag}: wrist would rest the paw on the cheek at', [round(v, 3) for v in wrist], 'and is at', [round(v, 3) for v in paw.head])

for frame in (72, 78, 84, 90, 96, 104):
    bpy.context.scene.frame_set(frame)
    posed = body.evaluated_get(bpy.context.evaluated_depsgraph_get())
    mesh = posed.to_mesh()
    points = np.empty(len(mesh.vertices) * 3)
    mesh.vertices.foreach_get('co', points)
    posed.to_mesh_clear()
    points = points.reshape(-1, 3)
    back = carried('chest').inverted()
    gaps = []
    for probe in ('paw L', 'paw R'):
        standing = points[clip.PROBES[probe]] @ np.array(back.to_3x3()).T + np.array(back.translation)
        gaps.append(f"{probe} {modelled.parts(standing.astype(np.float32))['torso'].min():+.3f}")
    print(f'frame {frame}: from the trunk,', ', '.join(gaps))
