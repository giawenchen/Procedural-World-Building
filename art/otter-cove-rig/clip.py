"""Tools for authoring otter clips as keyed poses.

Importing this module opens otter-cove-rig.blend. It names the rig's channels by what they do,
and provides Clip: a list of keys that becomes one action, with a motion report and review renders.

With OTTER_RIG=painted it opens the painted otter instead (painted/fit.py): the same skeleton under a
different body. The clips are written once, for the cove otter. On the painted otter the paw places
are carried across to its body, and the checks for parts passing through each other ask the painted
otter's own measurements.
"""
import math
import os
import re
import sys

import bpy
import numpy as np
from collections import Counter
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import common  # noqa: E402

PAINTED = common.PAINTED
bpy.ops.wm.open_mainfile(filepath=common.RIG_FILE)
scene = bpy.context.scene
scene.render.fps = common.FPS
rig, body = bpy.data.objects['Otter'], bpy.data.objects['OtterBody']

X, Y, Z = Vector((1, 0, 0)), Vector((0, 1, 0)), Vector((0, 0, 1))
FACE, UP_FACE = common.FACE, common.CROWN   # the head frame build.py uses: out of the face, and toward the crown
SIDES = [(1, 'L'), (-1, 'R')]

# ---------------------------------------------------------------- channels, named by what they do


def rest(bone):
    return rig.data.bones[bone].matrix_local.to_3x3()


def nearest(bone, axis):
    """The bone's own axis that lies closest to a direction in armature space, and its sign."""
    m = rest(bone)
    dots = [m.col[i].dot(axis) for i in range(3)]
    i = max(range(3), key=lambda k: abs(dots[k]))
    return i, 1 if dots[i] > 0 else -1


def turn(bone, axis):
    """Rotation about an armature-space axis, in degrees."""
    i, sign = nearest(bone, axis)
    return (bone, 'rotation_euler', i, sign * math.pi / 180)


def toward(bone, direction):
    """Rotation that swings the bone's tip toward a direction, in degrees."""
    return turn(bone, rest(bone).col[1].cross(direction).normalized())


def slide(bone, axis):
    i, sign = nearest(bone, axis)
    return (bone, 'location', i, sign)


def size(bone, axis):
    return (bone, 'scale', nearest(bone, axis)[0], 1)


def shared(*bones_and_shares, make):
    """One control spread over several bones, so a bend is a curve: (channel, share) pairs."""
    return [(make(bone), share) for bone, share in bones_and_shares]


# Cog carries what the water does to the otter, in world terms. Body carries the otter's own shifts.
bob_heave, bob_roll, bob_pitch, bob_yaw = slide('Cog', Z), turn('Cog', Y), turn('Cog', -X), turn('Cog', Z)
body_pitch, body_heave, body_roll = turn('Body', -X), slide('Body', Z), turn('Body', Y)   # pitch: + raises the head end
# The back. Lifts curl toward the belly; sways bend toward +X; turns are about the long axis, + toward +X.
spine_lift = shared(('Belly', .5), ('Spine', .5), make=lambda b: toward(b, Z))
hips_lift = shared(('Hips', .5), ('Rump', .5), make=lambda b: toward(b, Z))
spine_sway = shared(('Belly', .5), ('Spine', .5), make=lambda b: toward(b, X))
hips_sway = shared(('Hips', .5), ('Rump', .5), make=lambda b: toward(b, X))
chest_lift, neck_lift, head_nod = (toward(b, Z) for b in ('Chest', 'Neck', 'Head'))
head_turn, neck_turn, chest_twist = (turn(b, Y) for b in ('Head', 'Neck', 'Chest'))
hips_twist = shared(('Hips', .5), ('Rump', .5), make=lambda b: turn(b, Y))
head_tilt = turn('Head', Z)
TAIL = [f'Tail.{i}' for i in (1, 2, 3, 4)]
tail_lift = [toward(b, Z) for b in TAIL]
tail_swing = [toward(b, X) for b in TAIL]
breath_rise, breath_wide, breath_long = slide('Breath', Z), size('Breath', X), size('Breath', Y)
rock_yaw, rock_rock, rock_drop = turn('Rock', Z), turn('Rock', Y), slide('Rock', Z)
rock_fore, rock_tip = slide('Rock', -Y), turn('Rock', X)   # toward the head; tipped toward the face

# Forelegs. The paw follows a target that rides on the rock; the elbow points at its pole.
paw_up = {tag: slide(f'IK.Paw.{tag}', Z) for _, tag in SIDES}
paw_in = {tag: slide(f'IK.Paw.{tag}', X) for _, tag in SIDES}          # along +X for both paws
paw_fore = {tag: slide(f'IK.Paw.{tag}', -Y) for _, tag in SIDES}
elbow_out = {tag: slide(f'Pole.Elbow.{tag}', X * s) for s, tag in SIDES}
elbow_up = {tag: slide(f'Pole.Elbow.{tag}', Z) for _, tag in SIDES}
elbow_fore = {tag: slide(f'Pole.Elbow.{tag}', -Y) for _, tag in SIDES}
paw_curl = {tag: toward(f'Paw.{tag}', -X * s) for s, tag in SIDES}    # the paw bends in toward the midline
paw_flick = {tag: toward(f'Paw.{tag}', Z) for _, tag in SIDES}
shoulder_fore = {tag: toward(f'Shoulder.{tag}', -Y) for _, tag in SIDES}
shoulder_lift = {tag: toward(f'Shoulder.{tag}', Z) for _, tag in SIDES}

# Hind flippers. They rest trailing out behind in a V. `in` closes the V; `lift` is toward the belly.
leg_in = {tag: toward(f'Leg.{tag}', -X * s) for s, tag in SIDES}
leg_lift = {tag: toward(f'Leg.{tag}', Z) for _, tag in SIDES}
foot_in = {tag: toward(f'Foot.{tag}', -X * s) for s, tag in SIDES}
foot_splay = {tag: toward(f'Foot.{tag}', X) for _, tag in SIDES}       # toward +X for both feet
foot_lift = {tag: toward(f'Foot.{tag}', Z) for _, tag in SIDES}
toe_lift = {tag: toward(f'Toe.{tag}', Z) for _, tag in SIDES}
tip_lift = {tag: toward(f'ToeTip.{tag}', Z) for _, tag in SIDES}
flipper = {tag: [foot_lift[tag], toe_lift[tag], tip_lift[tag]] for _, tag in SIDES}   # ankle to tip, for trail()
foot_fan = {tag: size(f'Toe.{tag}', rest(f'Toe.{tag}').col[0]) for _, tag in SIDES}   # the toes spread wide

# Face. Shutting an eye is Clip.eyes: the eye swaps for a curved lid instead of being scaled flat.
ear_back = {tag: toward(f'Ear.{tag}', -FACE) for _, tag in SIDES}
whisker_sway = {(tag, i): turn(f'Whisker.{tag}.{i}', UP_FACE) for _, tag in SIDES for i in (1, 2, 3)}
whisker_fan = {(tag, i): turn(f'Whisker.{tag}.{i}', FACE) for _, tag in SIDES for i in (1, 2, 3)}
nose_twitch = turn('Nose', rest('Nose').col[1])                      # the nose turns in place
nose_lift = slide('Nose', UP_FACE)
cheek_puff = {tag: slide(f'Cheek.{tag}', rest(f'Cheek.{tag}').col[1]) for _, tag in SIDES}

# Where each wrist rests on this body, and where the clips say it rests: the clips give paw places
# for the cove otter, so on the painted otter the two differ.
_WRIST_HERE = {tag: rig.data.bones[f'IK.Paw.{tag}'].head_local.copy() for _, tag in SIDES}
WRIST = {tag: Vector(rig[f'classic_wrist_{tag}']) for _, tag in SIDES} if PAINTED else _WRIST_HERE
# The painted otter's rest pose curls its head this many degrees further toward the chest than the cove
# otter's. Belly down, a clip lifts the head back by that much more, so the face still looks ahead.
HEAD_CURL = 20 if PAINTED else 0
# Places the two bodies share, as (place on the cove otter, how far it moves on the painted otter).
_CARRIED = []
if PAINTED:
    for _s, _tag in SIDES:
        _CARRIED += [
            (WRIST[_tag], _WRIST_HERE[_tag] - WRIST[_tag]),                # beside the rock
            (Vector((_s * .60, .05, .10)), Vector()),                      # out at the side, swimming
            (Vector((_s * .42, .20, .33)), Vector((_s * .02, .03, .04))),  # along the side of the chest
        ]


def carry(place):
    """A paw place given for the cove otter, moved to the matching place on the body in this file."""
    place = Vector(place)
    if not _CARRIED:
        return place
    total, moved = 0.0, Vector()
    for at, shift in _CARRIED:
        distance = (place - at).length
        if distance < 1e-6:
            return place + shift
        weight = distance ** -3
        total += weight
        moved += shift * weight
    return place + moved / total


POINTS = {'head': 'Head', 'paw L': 'Paw.L', 'paw R': 'Paw.R', 'toe L': 'ToeTip.L', 'toe R': 'ToeTip.R', 'tail tip': 'Tail.4'}
CHANNEL = re.compile(r'pose\.bones\["(.+)"\]\.(\w+)')
_stage = {}

# ---------------------------------------------------------------- what may not pass through what

_mesh = body.data
_groups = [g.name for g in body.vertex_groups]
_shell = np.array([d.value for d in _mesh.attributes['Shell'].data])


def _owner(vertex):
    """The solid a skin vertex belongs to, and whether it is far enough down a limb to be a probe."""
    weights = {_groups[g.group]: g.weight for g in vertex.groups}
    name = max(weights, key=weights.get)
    side = name[-1] if name[-2:] in ('.L', '.R') else ''
    if name.split('.')[0] in ('UpperArm', 'Forearm', 'Paw'):
        return 'arm ' + side, 'paw ' + side if weights.get(f'Paw.{side}', 0) > .5 else ('forearm ' + side if name.startswith('Forearm') else None)
    if name.split('.')[0] in ('Leg', 'Foot', 'Toe', 'ToeTip'):
        return 'leg ' + side, 'flipper ' + side if weights.get(f'Toe.{side}', 0) + weights.get(f'ToeTip.{side}', 0) > .5 else None
    if name == 'Rock':
        return 'rock', 'rock'
    if name.split('.')[0] in ('Head', 'Eye', 'Lid', 'Ear', 'Whisker', 'Nose', 'Cheek'):
        return 'head', None
    return 'trunk', None


_owners = [_owner(v) if _shell[i] == 0 else (None, None) for i, v in enumerate(_mesh.vertices)]


def _solids():
    """The closed pieces of bare skin, each named for the part that owns most of it.

    Only a closed piece has an inside. Painted marks (eyes, nose, mouth, whiskers) are open sheets lying on the
    head, so they are left out; the largest closed piece of each name is the solid.
    """
    root = list(range(len(_mesh.vertices)))

    def find(a):
        while root[a] != a:
            root[a] = root[root[a]]
            a = root[a]
        return a

    faces = [p for p in _mesh.polygons if all(_shell[v] == 0 for v in p.vertices)]
    for p in faces:
        first = find(p.vertices[0])
        for v in p.vertices[1:]:
            root[find(v)] = first
    pieces = {}
    for p in faces:
        pieces.setdefault(find(p.vertices[0]), []).append(p)
    found = {}
    for piece in pieces.values():
        edges = Counter(key for p in piece for key in p.edge_keys)
        if any(count != 2 for count in edges.values()):
            continue
        name = Counter(_owners[v][0] for p in piece for v in p.vertices).most_common(1)[0][0]
        if len(piece) > len(found.get(name, ())):
            found[name] = piece
    return {name: [list(p.vertices) for p in piece] for name, piece in found.items()}


SOLIDS = _solids()
assert set(SOLIDS) >= ({'rock'} if PAINTED else {'head', 'trunk', 'rock', 'arm L', 'arm R', 'leg L', 'leg R'}), sorted(SOLIDS)
PROBES = {name: np.array([i for i, o in enumerate(_owners) if o[1] == name]) for name in
          ('paw L', 'paw R', 'forearm L', 'forearm R', 'flipper L', 'flipper R', 'rock')}
# probe, the solid it must stay out of, and how deep it may press in beyond the rest pose (soft fur gives a little)
PAIRS = [(probe, solid, .02) for probe in ('paw L', 'paw R', 'forearm L', 'forearm R', 'rock') for solid in ('head',)] + \
        [(probe, 'trunk', .025) for probe in ('paw L', 'paw R', 'flipper L', 'flipper R', 'rock')] + \
        [('paw L', 'rock', .03), ('paw R', 'rock', .03), ('forearm L', 'rock', .03), ('forearm R', 'rock', .03),
         ('paw L', 'arm R', .02), ('paw R', 'arm L', .02), ('flipper L', 'leg R', .02), ('flipper R', 'leg L', .02)]
if PAINTED:
    # The painted otter is one skin, so its head and trunk are not closed pieces with an inside of their own.
    # They are asked instead of the shapes the painted otter was modelled from (painted/source/otter_sdf.py),
    # each carried by one bone: the head by Head, the trunk by Chest for the paws and by Rump for the flippers.
    # One limb against the other is not checked on this body.
    sys.path.insert(0, os.path.join(HERE, 'painted', 'source'))
    import otter_sdf  # noqa: E402
    PAIRS = [pair for pair in PAIRS if pair[1] in ('head', 'trunk', 'rock')]

    def _carried_by(bone, key):
        return bone, Matrix([list(rig[key])[i * 4:i * 4 + 4] for i in range(4)])

    _MODELLED = {'head': _carried_by('Head', 'carry_head'), 'chest': _carried_by('Chest', 'carry_chest'), 'rump': _carried_by('Rump', 'carry_hips')}

    def _depth_modelled(points, probe, solid):
        """How deep posed points sit inside the modelled head or trunk."""
        bone, carried = _MODELLED['head' if solid == 'head' else 'rump' if probe.startswith('flipper') else 'chest']
        back = (rig.pose.bones[bone].matrix @ rig.data.bones[bone].matrix_local.inverted() @ carried).inverted()
        standing = points @ np.array(back.to_3x3()).T + np.array(back.translation)
        parts = otter_sdf.parts(standing.astype(np.float32))
        distance = np.minimum(parts['head'], np.minimum(parts['ear'], parts['nose'])) if solid == 'head' else parts['torso']
        return max(0.0, -float(distance.min()))

    # The painted paw is a round mitten: how far its middle is from the wrist, and how big it is.
    _MITTEN_OUT, _MITTEN = .054, .108

    def _rest_on_trunk(tag, wrist, press=-.005):
        """Move a wrist so that the painted paw rests on the trunk: not hovering over it, not sunk into it.

        The trunk is measured in its rest pose. Clips curl it a little under the paw, which presses the
        paw in further, so the rest pose is given a hair of clearance."""
        carried = _MODELLED['chest'][1]
        back, turn = carried.inverted(), carried.to_3x3()
        along = rest(f'Paw.{tag}').col[1].normalized()
        trunk = lambda at: float(otter_sdf.parts(np.array([at], np.float32))['torso'][0])
        wrist = Vector(wrist)
        for _ in range(4):
            at = np.array(back @ (wrist + along * _MITTEN_OUT))
            slope = Vector([trunk(at + step) - trunk(at - step) for step in np.eye(3) * 1e-3]).normalized()
            wrist = wrist - (turn @ slope) * (trunk(at) - _MITTEN + press)
        return wrist


_RAYS = [Vector((.31, .52, .80)).normalized(), Vector((-.67, .21, -.71)).normalized()]


def _inside(tree, point):
    """Inside a closed piece: a ray leaving the point crosses its skin an odd number of times, whichever way the faces are wound."""
    odd = 0
    for ray in _RAYS:
        start, crossings = point, 0
        while crossings < 64:
            at = tree.ray_cast(start, ray)[0]
            if at is None:
                break
            crossings += 1
            start = at + ray * 1e-5
        odd += crossings % 2
    return odd == len(_RAYS)


def depths():
    """How deep each probe sits inside each solid in the current pose."""
    graph = bpy.context.evaluated_depsgraph_get()
    posed = body.evaluated_get(graph)
    mesh = posed.to_mesh()
    points = np.empty(len(mesh.vertices) * 3)
    mesh.vertices.foreach_get('co', points)
    posed.to_mesh_clear()
    points = points.reshape(-1, 3)
    trees, out = {}, {}
    for probe, solid, _ in PAIRS:
        if PAINTED and solid != 'rock':
            out[(probe, solid)] = _depth_modelled(points[PROBES[probe]], probe, solid)
            continue
        if solid not in trees:
            trees[solid] = BVHTree.FromPolygons([Vector(p) for p in points], SOLIDS[solid])
        deepest = 0.0
        for i in PROBES[probe]:
            p = Vector(points[i])
            if _inside(trees[solid], p):
                deepest = max(deepest, trees[solid].find_nearest(p)[3])
        out[(probe, solid)] = deepest
    return out




class Clip:
    """One action. Keys are (frame, value) pairs on named channels; values are degrees or rig units."""

    def __init__(self, name, length, loop=True, ends=None):
        self.name, self.length, self.loop = name, length, loop
        self.ends = ends or {}       # for clips that do not loop: the pose to start from and return to
        self.keys = {}
        self.action = None
        self.hidden = set()          # probes this clip tucks away on purpose, left out of the clearance check
        self.rock_moved = Vector()   # where the clip keeps the rock, so reach() can still be given the otter's own space

    def key(self, channel, *pairs, sharp=False, hold=False):
        if isinstance(channel, list):       # one control shared between several bones
            for part, share in channel:
                self.key(part, *[(f, v * share) for f, v in pairs], sharp=sharp, hold=hold)
            return
        bone, path, index, unit = channel
        # 'hold' keeps this value until the next key, then jumps. A blink uses it so the eye never
        # passes through the squashed sliver between open and shut.
        mode = 'hold' if hold else 'sharp' if sharp else 'ease'
        for frame, value in pairs:
            # In a loop, frames wrap.
            frame = frame % self.length if self.loop else frame
            self.keys.setdefault((bone, path, index), {})[frame] = (value * unit, mode)

    def trail(self, channels, pairs, delay, gain):
        """Follow-through: each joint down a chain repeats the keys later and larger.

        The amounts are per joint for a chain of three; a longer chain shares them out between more joints.
        """
        for i, channel in enumerate(channels):
            self.key(channel, *[(f + i * delay, v * gain ** i * min(1, 3 / len(channels))) for f, v in pairs])

    def reach(self, tag, *pairs, sharp=False, rock=None, here=False, rest_on=None):
        """Put a paw's wrist at places given in the otter's own space: (frame, (x, y, z)).

        The paw's target rides on the rock. `rock` is how far the clip has slid the rock from its rest place at
        those frames (default: where the clip keeps it throughout), so the places stay true to the body.
        Places are given for the cove otter and carried across to the painted otter; `here` marks places
        already measured on the body in this file. `rest_on='trunk'` then settles the painted paw onto the trunk.
        """
        home = _WRIST_HERE[tag] + (self.rock_moved if rock is None else Vector(rock))
        for frame, place in pairs:
            place = Vector(place) if here else carry(place)
            if PAINTED and rest_on == 'trunk':
                place = _rest_on_trunk(tag, place)
            x, y, z = place
            self.key(paw_in[tag], (frame, x - home.x), sharp=sharp)
            self.key(paw_fore[tag], (frame, home.y - y), sharp=sharp)
            self.key(paw_up[tag], (frame, z - home.z), sharp=sharp)

    def sniff(self, frame, amount=1.0):
        """The nose twitches twice."""
        self.key(nose_twitch, (frame, 0), (frame + 2, 9 * amount), (frame + 4, -7 * amount), (frame + 6, 6 * amount), (frame + 9, 0))
        self.key(nose_lift, (frame, 0), (frame + 2, .006 * amount), (frame + 5, .003 * amount), (frame + 9, 0))

    def eyes(self, tag, *pairs, sharp=False):
        """How open the eye is. 1 is open, about .5 is a squint, .3 and below is shut.

        A squint only shortens the eye. Shutting swaps the eye for a curved lid, and the keys on either
        side of that swap hold their value, so the shape jumps instead of flattening into a line.
        """
        order = sorted(pairs)
        shut = [v <= .3 for _, v in order]
        for i, (frame, openness) in enumerate(order):
            crosses = i + 1 < len(order) and shut[i] != shut[i + 1]
            hold = shut[i] or crosses
            # A squint shortens the eye a little. It never goes on down into a slit; shutting is the lid, below.
            scales = (0, 0, 0) if shut[i] else (1, 1, .62 + .38 * openness)
            for index, scale in enumerate(scales):
                self.key((f'Eye.{tag}', 'scale', index, 1), (frame, scale), sharp=sharp, hold=hold)
            for index in range(3):
                self.key((f'Lid.{tag}', 'scale', index, 1), (frame, 1 if shut[i] else 0), sharp=sharp, hold=hold)

    def blink(self, frame, tags='LR'):
        for tag in tags:
            self.eyes(tag, (frame, 1), (frame + 2, .1), (frame + 3, .1), (frame + 6, 1))

    def twitch(self, frame, tags='LR', amount=22):
        for tag in tags:
            self.key(ear_back[tag], (frame, 0), (frame + 2, amount), (frame + 4, -amount * .25), (frame + 7, 0))

    def write(self):
        """Turn the key list into an action on the rig."""
        for bone in rig.pose.bones:
            bone.location, bone.rotation_euler, bone.scale = (0, 0, 0), (0, 0, 0), (1, 1, 1)
        rig.animation_data_create()
        rig.animation_data.action = None
        if not self.loop:
            for channel in set(self.keys) | set(self.ends):
                value = self.ends.get(channel, 1.0 if channel[1] == 'scale' else 0.0)
                for frame in (0, self.length):
                    self.keys.setdefault(channel, {}).setdefault(frame, (value, 'ease'))
        # A loop also gets each key one loop earlier and later, so the curve is smooth across the seam.
        shifts = (-self.length, 0, self.length) if self.loop else (0,)
        for (bone, path, index), keys in self.keys.items():
            pose_bone = rig.pose.bones[bone]
            for frame, (value, _) in keys.items():
                for shift in shifts:
                    getattr(pose_bone, path)[index] = value
                    pose_bone.keyframe_insert(path, index=index, frame=frame + shift, group=bone)
        self.action = rig.animation_data.action
        self.action.name = self.name
        self.action.use_fake_user = True
        # The clip proper, without the extra loops written for the seam. A loop ends on its first pose.
        self.action.use_frame_range = True
        self.action.frame_start, self.action.frame_end = 0, self.length
        modes = {(f'pose.bones["{bone}"].{path}', index, frame): mode
                 for (bone, path, index), keys in self.keys.items() for frame, (_, mode) in keys.items()}
        for curve in self.curves():
            for point in curve.keyframe_points:
                frame = round(point.co.x) % self.length if self.loop else round(point.co.x)
                mode = modes.get((curve.data_path, curve.array_index, frame), 'ease')
                if mode == 'hold':
                    # Stays put until the next key, then changes at once.
                    point.interpolation = 'CONSTANT'
                else:
                    point.interpolation = 'BEZIER'
                    # Contacts stop dead; everything else eases.
                    kind = 'VECTOR' if mode == 'sharp' else 'AUTO_CLAMPED'
                    point.handle_left_type = point.handle_right_type = kind
            curve.update()
        print(f'{self.name}: {sum(len(k) for k in self.keys.values())} keys on {len(self.keys)} channels, '
              f'{self.length / common.FPS:.2f} s{" loop" if self.loop else ""}')
        return self

    def curves(self):
        return [fc for layer in self.action.layers for strip in layer.strips for bag in strip.channelbags for fc in bag.fcurves]

    def pose(self, frame):
        """Every keyed channel's value at a frame, so another clip can start from it."""
        return {(*CHANNEL.match(c.data_path).groups(), c.array_index): c.evaluate(frame) for c in self.curves()}

    def use(self):
        # A channel this clip does not key must read as rest, not as whatever the last clip left behind.
        for bone in rig.pose.bones:
            bone.location, bone.rotation_euler, bone.scale = (0, 0, 0), (0, 0, 0), (1, 1, 1)
            # Built at its shut shape, and hidden until a clip says otherwise.
            if bone.name.startswith('Lid.'):
                bone.scale = (0, 0, 0)
        rig.animation_data.action = self.action
        if hasattr(rig.animation_data, 'action_slot') and self.action.slots:
            rig.animation_data.action_slot = self.action.slots[0]
        scene.frame_start, scene.frame_end = 0, self.length - 1 if self.loop else self.length

    def report(self):
        """Speed of a few points on every frame: where it peaks, where it changes most, whether anything freezes."""
        self.use()
        count = self.length
        track = {name: [] for name in POINTS}
        for frame in range(count + 2):
            scene.frame_set(frame % count if self.loop else min(frame, count))
            bpy.context.view_layer.update()
            for name, bone in POINTS.items():
                track[name].append((rig.matrix_world @ rig.pose.bones[bone].tail).copy())
        for name, points in track.items():
            speed = [(points[i + 1] - points[i]).length * common.FPS for i in range(count + 1)]
            jump = max(range(count), key=lambda i: abs(speed[i + 1] - speed[i]))
            fastest = max(range(count), key=lambda i: speed[i])
            ends = f'seam speed {speed[count - 1]:.3f} then {speed[count]:.3f}' if self.loop else f'start speed {speed[0]:.3f}, end speed {speed[count - 1]:.3f}'
            print(f'  {name:9s} fastest {speed[fastest]:.2f}/s at f{fastest}, largest speed change {abs(speed[jump + 1] - speed[jump]):.2f}/s at f{jump}, '
                  f'{ends}, frozen frames {sum(1 for v in speed[:count] if v < .002)}')
        self.clearance()

    def clearance(self):
        """On every frame, how far each paw, flipper and the rock press into the head, the trunk and each other, beyond the rest pose."""
        self.use()
        rig.animation_data.action = None
        for bone in rig.pose.bones:
            bone.location, bone.rotation_euler, bone.scale = (0, 0, 0), (0, 0, 0), (1, 1, 1)
        bpy.context.view_layer.update()
        at_rest = depths()
        self.use()
        give = {(probe, solid): allowed for probe, solid, allowed in PAIRS}
        worst, frames = {}, {}
        for frame in range(self.length):
            scene.frame_set(frame)
            for pair, depth in depths().items():
                if pair[0] in self.hidden or pair[1] in self.hidden:
                    continue
                extra = depth - at_rest[pair]
                if extra > give[pair]:
                    frames.setdefault(pair, []).append(frame)
                    if extra > worst.get(pair, (0, 0))[0]:
                        worst[pair] = (extra, frame)
        self.through = through = [(pair, *worst[pair]) for pair in worst]
        if through:
            for (probe, solid), depth, frame in sorted(through, key=lambda t: -t[1]):
                seen = frames[(probe, solid)]
                print(f'  THROUGH   {probe} is {depth:.3f} into the {solid} at f{frame} (f{seen[0]}-f{seen[-1]}, {len(seen)} frames)')
        else:
            print(f'  clear     nothing passes through anything ({len(PAIRS)} pairs checked on {self.length} frames)')

    def review(self, beats, poses, what, out, view=((0, .3, .15), 4.4, 58, 25, 30), lift=0):
        """Render stamped review frames: the listed poses, or every frame when `what` is 'all'.

        `lift` raises the otter clear of the review water, to read poses that are played under water.
        """
        self.use()
        rig.location.z = lift
        if not _stage:
            common.stage(scene)
            _stage['made'] = True
        cam = _stage.get(view) or common.camera(scene, f'Review {len(_stage)}', *view)
        _stage[view] = cam
        render = scene.render
        render.use_stamp = True
        for name in ('date', 'time', 'render_time', 'frame_range', 'memory', 'hostname', 'camera', 'lens', 'scene', 'marker', 'filename', 'sequencer_strip'):
            if hasattr(render, 'use_stamp_' + name):
                setattr(render, 'use_stamp_' + name, False)
        render.use_stamp_frame = True
        render.use_stamp_note = True
        render.stamp_font_size = 26
        os.makedirs(out, exist_ok=True)

        def label(frame):
            return [name for start, name in beats if start <= frame][-1]

        for frame in (range(scene.frame_start, scene.frame_end + 1) if what == 'all' else poses):
            scene.frame_set(frame)
            render.stamp_note_text = label(frame)
            common.render(scene, cam, os.path.join(out, f'f_{frame:04d}.png'))
        rig.location.z = 0
