"""Author every otter clip, save them in one file, and render review frames.

Run: Blender -b -P animate.py -- [clip name | each] [keys|all|none] [output folder]
With 'each', every clip is checked and its key poses are rendered into one sub-folder per clip;
with a clip name, only that clip is checked and rendered. Every clip is saved either way.
With OTTER_RIG=painted the same clips are written for the painted otter (painted/fit.py).
"""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import bpy  # noqa: E402
import common  # noqa: E402
import clip  # noqa: E402  (opens the rig)
import idle_float  # noqa: E402
import roll  # noqa: E402
import swim  # noqa: E402
import forage  # noqa: E402
import eat  # noqa: E402
import sleep  # noqa: E402
import groom  # noqa: E402
import look  # noqa: E402
import wake  # noqa: E402

CLIPS = {module.clip.name: module for module in (idle_float, roll, swim, forage, eat, sleep, groom, look, wake)}
args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
name = args[0] if args else 'idle_float'
what = args[1] if len(args) > 1 else 'keys'
out = args[2] if len(args) > 2 else os.path.join(common.PREVIEW, 'frames')

for key, module in CLIPS.items():
    if name in (key, 'each'):
        module.clip.report()
CLIPS['idle_float'].clip.use()
bpy.ops.wm.save_as_mainfile(filepath=common.CLIPS_FILE)

if what != 'none':
    for key, module in CLIPS.items():
        if name not in (key, 'each'):
            continue
        folder = os.path.join(out, key) if name == 'each' else out
        view = getattr(module, 'VIEW', None)
        module.clip.review(module.BEATS, module.POSES, what, folder, **({'view': view} if view else {}), lift=getattr(module, 'LIFT', 0))
