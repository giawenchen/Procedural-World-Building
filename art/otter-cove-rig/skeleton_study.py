"""Draw the skeleton over renders of the rest pose, to check where the joints sit inside the body.

Run after build.py: Blender -b -P skeleton_study.py
Writes preview/skeleton-top.png and preview/skeleton-side.png. Bones that move skin are drawn in orange with a
dot at each joint; the handles that only steer (paw targets and elbow poles) are drawn in blue.
"""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import bpy  # noqa: E402
import numpy as np  # noqa: E402
from bpy_extras.object_utils import world_to_camera_view  # noqa: E402

import common  # noqa: E402

bpy.ops.wm.open_mainfile(filepath=os.path.join(HERE, 'otter-cove-rig.blend'))
scene = bpy.context.scene
rig = next(o for o in scene.objects if o.type == 'ARMATURE')
common.stage(scene, kelp=False)
WIDTH, HEIGHT = 1440, 810
VIEWS = {'skeleton-top': ((0, .32, .1), 4.6, 89, 90, 30), 'skeleton-side': ((0, .32, .1), 4.6, 12, 0, 30)}
BONE, HANDLE, JOINT = (1.0, .55, .1), (.2, .55, 1.0), (1.0, 1.0, 1.0)


def stroke(pixels, a, b, colour, wide):
    """A straight line of round dabs from a to b, in pixels."""
    steps = int(max(abs(b[0] - a[0]), abs(b[1] - a[1]))) + 1
    for t in np.linspace(0, 1, steps):
        dab(pixels, (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t), colour, wide)


def dab(pixels, at, colour, wide):
    x, y = int(round(at[0])), int(round(at[1]))
    r = int(np.ceil(wide))
    for j in range(max(0, y - r), min(HEIGHT, y + r + 1)):
        for i in range(max(0, x - r), min(WIDTH, x + r + 1)):
            if (i - x) ** 2 + (j - y) ** 2 <= wide * wide:
                pixels[j, i, :3] = colour


for name, view in VIEWS.items():
    cam = common.camera(scene, name, *view)
    path = os.path.join(HERE, 'preview', name + '.png')
    common.render(scene, cam, path, WIDTH, HEIGHT)
    image = bpy.data.images.load(path)
    pixels = np.array(image.pixels[:], dtype=np.float32).reshape(HEIGHT, WIDTH, 4)

    def seen(point):
        x, y, _ = world_to_camera_view(scene, cam, rig.matrix_world @ point)
        return x * WIDTH, y * HEIGHT

    for bone in rig.data.bones:
        colour = BONE if bone.use_deform else HANDLE
        stroke(pixels, seen(bone.head_local), seen(bone.tail_local), colour, 2.2 if bone.use_deform else 1.4)
    for bone in rig.data.bones:
        if bone.use_deform:
            dab(pixels, seen(bone.head_local), JOINT, 3.6)
            dab(pixels, seen(bone.head_local), BONE, 2.2)
    image.pixels.foreach_set(pixels.ravel())
    image.filepath_raw = path
    image.file_format = 'PNG'
    image.save()
deform = sum(1 for bone in rig.data.bones if bone.use_deform)
print(f'Skeleton drawn: {len(rig.data.bones)} bones, {deform} move skin, {len(rig.data.bones) - deform} only steer')
