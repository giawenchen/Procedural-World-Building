"""Fit the painted sea otter onto the otter cove skeleton: painted/otter-painted-rig.blend.

The painted otter (painted/source/) was modelled standing, with a small skeleton of its own, in a
separate pipeline. The clips in this folder are keyed on the otter cove skeleton, whose rest pose
floats on its back with both paws on the rock. This script joins the two:

  1. it lays the painted otter into that floating rest pose with its own skeleton and keeps the shape;
  2. it moves the cove skeleton's joints onto the painted otter's joints. Bone names, parents and the
     rule that sets each bone's roll are unchanged, so a keyed rotation still means the same movement;
  3. it weights the painted mesh to the cove bones, adds a shut-eye curve for each eye, and keeps the rock;
  4. it keeps the earlier skin beside it (ClassicSkin), which clip.py uses to carry paw targets across.

Run after build.py: Blender -b -P painted/fit.py
"""
import math
import os
import sys

import bmesh
import bpy
import numpy as np
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree

HERE = os.path.dirname(os.path.abspath(__file__))
RIG_DIR = os.path.dirname(HERE)
sys.path.insert(0, RIG_DIR)
sys.path.insert(0, os.path.join(HERE, 'source'))
import common  # noqa: E402
import otter_sdf as O  # noqa: E402  (the painted otter's own measurements, standing)

X, Y, Z = Vector((1, 0, 0)), Vector((0, 1, 0)), Vector((0, 0, 1))
SIDES = [(1, 'L'), (-1, 'R')]
# Standing to floating: the head goes toward -Y and the belly toward +Z. It is a half turn, so nothing
# is mirrored; the standing otter's .L side lands on the cove skeleton's .R side.
TO_FLOAT = Matrix(((-1, 0, 0, 0), (0, 0, -1, 1.04), (0, -1, 0, 0), (0, 0, 0, 1)))
TURN = TO_FLOAT.to_3x3()
# The floating pose, as turns about the standing otter's side-to-side axis (degrees, + curls toward the belly).
# The head end curls up out of the water and the rump lifts a little, as in the painted otter's own float.
CURL = [('hips', -4), ('tail1', -62), ('tail2', -10), ('spine', 4), ('chest', 7), ('neck', 9), ('head', 12)]
FLIPPER_SPLAY, FLIPPER_RISE = 30, 12      # the hind flippers trail in a V, their tips a little toward the surface


def ss(a, b, x):
    t = np.clip((np.asarray(x, float) - a) / (b - a), 0.0, 1.0)
    return t * t * (3 - 2 * t)


# ---------------------------------------------------------------- the cove rig, and what is kept from its mesh

bpy.ops.wm.open_mainfile(filepath=os.path.join(RIG_DIR, 'otter-cove-rig.blend'))
scene = bpy.context.scene
rig, classic = bpy.data.objects['Otter'], bpy.data.objects['OtterBody']
classic_rest = {b.name: (b.head_local.copy(), b.tail_local.copy()) for b in rig.data.bones}
classic_head = {key: rig[key] if isinstance(rig[key], float) else Vector(rig[key]) for key in ('head_centre', 'head_radius', 'head_face', 'head_crown')}

groups = [g.name for g in classic.vertex_groups]
shell = [d.value for d in classic.data.attributes['Shell'].data]
skin_verts = [i for i, v in enumerate(classic.data.vertices) if shell[i] == 0]
slot = {v: i for i, v in enumerate(skin_verts)}
skin_faces = [[slot[v] for v in p.vertices] for p in classic.data.polygons if all(shell[v] == 0 for v in p.vertices)]
skin_points = [classic.data.vertices[i].co.copy() for i in skin_verts]
rock_material = classic.data.materials[[m.name for m in classic.data.materials].index('rock')]
rock_index = groups.index('Rock')
rock_verts = [i for i in skin_verts if any(g.group == rock_index and g.weight > .5 for g in classic.data.vertices[i].groups)]
rock_slot = {v: i for i, v in enumerate(rock_verts)}
rock_points = [classic.data.vertices[i].co.copy() for i in rock_verts]
rock_faces = [[rock_slot[v] for v in p.vertices] for p in classic.data.polygons if all(v in rock_slot for v in p.vertices)]
CLASSIC_ROCK = classic_rest['Rock'][0]
classic_mesh = classic.data
bpy.data.objects.remove(classic)
bpy.data.meshes.remove(classic_mesh)
# Only the rock's material is kept, so the painted otter's materials can take the plain names the page looks for.
for material in list(bpy.data.materials):
    if material != rock_material:
        bpy.data.materials.remove(material)


def mesh_object(name, points, faces, material=None, smooth=True):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata([tuple(p) for p in points], [], faces)
    mesh.update()
    for polygon in mesh.polygons:
        polygon.use_smooth = smooth
    if material:
        mesh.materials.append(material)
    item = bpy.data.objects.new(name, mesh)
    scene.collection.objects.link(item)
    return item


# The earlier skin stays in the file, unseen. clip.py measures paw targets against it.
classic_skin = mesh_object('ClassicSkin', skin_points, skin_faces)
classic_skin.hide_render = True

# ---------------------------------------------------------------- the painted otter, laid into the floating pose

with bpy.data.libraries.load(os.path.join(HERE, 'source', 'sea-otter-rigged.blend'), link=False) as (_, wanted):
    wanted.objects = ['OtterRig', 'SeaOtter']
new_rig, new_body = wanted.objects
for item in (new_rig, new_body):
    scene.collection.objects.link(item)
new_rig.animation_data_clear()
for bone in new_rig.pose.bones:
    for constraint in list(bone.constraints):
        bone.constraints.remove(constraint)
    bone.location, bone.scale = (0, 0, 0), (1, 1, 1)
    bone.rotation_mode = 'QUATERNION'
    bone.rotation_quaternion = (1, 0, 0, 0)
bpy.context.view_layer.update()

mesh = new_body.data
COUNT = len(mesh.vertices)
standing = np.empty(COUNT * 3, np.float32)
mesh.vertices.foreach_get('co', standing)
standing = standing.reshape(-1, 3).astype(float)
new_groups = [g.name for g in new_body.vertex_groups]
given = np.zeros((COUNT, len(new_groups)), np.float32)
for v in mesh.vertices:
    for g in v.groups:
        given[v.index, g.group] = g.weight
given = {name: given[:, i].astype(float) for i, name in enumerate(new_groups)}


def turn(name, rotation):
    """Turn a bone of the painted otter's own skeleton about its joint, in the standing otter's axes."""
    bone = new_rig.pose.bones[name]
    bpy.context.view_layer.update()
    pivot = Matrix.Translation(bone.matrix.translation)
    bone.matrix = pivot @ rotation.to_4x4() @ pivot.inverted() @ bone.matrix
    bpy.context.view_layer.update()


def aim(name, direction):
    """Point a bone along a direction given in the floating pose."""
    bone = new_rig.pose.bones[name]
    bpy.context.view_layer.update()
    turn(name, (bone.tail - bone.head).rotation_difference(TURN.inverted() @ direction).to_matrix())


def joint(name, end='head'):
    """Where a joint of the painted otter's skeleton lies in the floating pose."""
    return TO_FLOAT @ getattr(new_rig.pose.bones[name], end)


def carried(name):
    """How a bone carries a point of the standing rest pose into the floating pose."""
    return TO_FLOAT @ new_rig.pose.bones[name].matrix @ new_rig.data.bones[name].matrix_local.inverted()


def posed():
    """The painted mesh as its own skeleton now holds it, in the floating pose."""
    shape = new_body.evaluated_get(bpy.context.evaluated_depsgraph_get())
    points = np.empty(COUNT * 3, np.float32)
    shape.data.vertices.foreach_get('co', points)
    points = points.reshape(-1, 3).astype(float)
    return points @ np.array(TURN).T + np.array(TO_FLOAT.translation)


new_body.modifiers['Armature'].use_deform_preserve_volume = True
for name, degrees in CURL:
    turn(name, Matrix.Rotation(math.radians(degrees), 3, 'X'))
for suffix, side in (('.L', 1), ('.R', -1)):
    # Standing, the foot points forward. Trailing, it points back and out, with its sole down.
    turn('foot' + suffix, Matrix.Rotation(math.radians(-FLIPPER_SPLAY * side), 3, 'Y') @ Matrix.Rotation(math.radians(90 - FLIPPER_RISE), 3, 'X'))

triangles = [list(p.vertices) for p in mesh.polygons]
painted_faces = [list(p.vertices) for p in mesh.polygons if p.material_index == 0]
trunk = BVHTree.FromPolygons([Vector(p) for p in posed()], painted_faces)
HEAD = carried('head')
# How the head, the chest and the rump carry the standing shape into the floating pose. clip.py uses
# these to ask the painted otter's own measurements whether a paw has gone into the head or the body.
CARRY = {name: [value for row in carried(bone) for value in row] for name, bone in (('head', 'head'), ('chest', 'chest'), ('hips', 'hips'))}
FACE, CROWN = (HEAD.to_3x3() @ -Y).normalized(), (HEAD.to_3x3() @ Z).normalized()
HEAD_CENTRE = HEAD @ Vector(O.HEAD_C)
HEAD_RADIUS = O.HEAD_R[0]

# The rock rests on the chest, clear of the chin.
chin = HEAD @ Vector((0, -.30, 1.43))
rock_y = chin.y + .25
chest_top = trunk.ray_cast(Vector((0, rock_y, 2)), -Z)[0]
ROCK = Vector((0, rock_y, chest_top.z + .095))

# Each paw comes in to the flank of the rock; the elbow rests out at the side of the chest.
ARMS = {}
for s, tag in SIDES:
    suffix = '.R' if s > 0 else '.L'
    paw_along = Vector((-s * .72, -.15, .68)).normalized()
    wrist = ROCK + Vector((s * .285, .0, -.02)) - paw_along * .054
    shoulder = joint('upperarm' + suffix)
    upper, fore = (new_rig.data.bones[name + suffix].length for name in ('upperarm', 'forearm'))
    reach = wrist - shoulder
    span = min(reach.length, (upper + fore) * .999)
    along = reach.normalized()
    wrist = shoulder + along * span
    near = (upper * upper - fore * fore + span * span) / (2 * span)
    pole = Vector((s * 1.0, .8, -.25))
    out = (pole - along * pole.dot(along)).normalized()
    elbow = shoulder + along * near + out * math.sqrt(max(upper * upper - near * near, 0))
    aim('upperarm' + suffix, elbow - shoulder)
    aim('forearm' + suffix, wrist - joint('forearm' + suffix))
    aim('paw' + suffix, paw_along)
    ARMS[tag] = tuple(joint(name + suffix, end) for name, end in (('upperarm', 'head'), ('forearm', 'head'), ('paw', 'head'), ('paw', 'tail')))

floating = posed()
JOINT = {name: (joint(name), joint(name, 'tail')) for name in new_rig.pose.bones.keys()}
new_body.modifiers.clear()
new_body.parent = None
new_body.matrix_world = Matrix()
mesh.vertices.foreach_set('co', floating.astype(np.float32).ravel())
mesh.update()
bpy.data.objects.remove(new_rig)
surface = BVHTree.FromPolygons([Vector(p) for p in floating], painted_faces)


def on_face(x, z):
    """The point of the face the standing otter shows at (x, z) seen from the front, and the way the skin faces there."""
    start = HEAD @ Vector((x, -1.5, z))
    hit, normal = surface.ray_cast(start, -FACE)[:2]
    return hit, normal


# ---------------------------------------------------------------- eyes, glints and whiskers: which vertices are which

def pieces(material):
    """The separate pieces drawn with one material, each as a sorted list of vertex numbers."""
    root = {}

    def find(a):
        while root.setdefault(a, a) != a:
            root[a] = root[root[a]]
            a = root[a]
        return a

    for polygon in mesh.polygons:
        if polygon.material_index == material:
            first = find(polygon.vertices[0])
            for v in polygon.vertices[1:]:
                root[find(v)] = first
    found = {}
    for v in root:
        found.setdefault(find(v), []).append(v)
    return [sorted(piece) for piece in found.values()]


EYES, WHISKERS = {}, {}
for piece in pieces(1):
    centre = Vector(floating[piece].mean(axis=0))
    EYES['L' if centre.x > 0 else 'R'] = {'verts': list(piece), 'centre': centre}
cream = pieces(2)
smallest = min(len(piece) for piece in cream)
glint_faces = set()
for piece in cream:
    centre = Vector(floating[piece].mean(axis=0))
    tag = 'L' if centre.x > 0 else 'R'
    if len(piece) == smallest:
        EYES[tag]['verts'] += piece
        EYES[tag]['glint'] = set(piece)
        continue
    spread = floating[piece]
    tip = spread[np.argmax(np.linalg.norm(spread - np.array(HEAD_CENTRE), axis=1))]
    root_at = spread[np.argmax(np.linalg.norm(spread - tip, axis=1))]
    WHISKERS.setdefault(tag, []).append({'verts': piece, 'root': Vector(root_at), 'tip': Vector(tip)})
for tag in WHISKERS:
    WHISKERS[tag].sort(key=lambda w: -w['root'].dot(CROWN))      # top whisker first
assert len(EYES) == 2 and all(len(WHISKERS[tag]) == 3 for _, tag in SIDES), (EYES.keys(), {k: len(v) for k, v in WHISKERS.items()})
glints = set().union(*(EYES[tag]['glint'] for _, tag in SIDES))

for s, tag in SIDES:
    eye = EYES[tag]
    eye['normal'] = surface.find_nearest(eye['centre'])[1]
    if eye['normal'].dot(eye['centre'] - HEAD_CENTRE) < 0:
        eye['normal'] = -eye['normal']
    eye['tall'] = (CROWN - eye['normal'] * CROWN.dot(eye['normal'])).normalized()
    eye['wide'] = eye['normal'].cross(eye['tall']).normalized()
    eye['at'] = surface.ray_cast(eye['centre'] + eye['normal'] * .2, -eye['normal'])[0]

EARS, CHEEKS = {}, {}
for s, tag in SIDES:
    # The half turn puts the standing otter's -x side on the floating otter's +x side.
    centre = HEAD @ Vector((-s * .365, .03, 1.675))
    normal = (centre - HEAD_CENTRE)
    normal = (normal - CROWN * normal.dot(CROWN) * .6).normalized()
    EARS[tag] = (centre - normal * .035, normal)
    CHEEKS[tag] = on_face(-s * .125, 1.54)
nose_at, nose_normal = on_face(0, 1.622)

# ---------------------------------------------------------------- the cove skeleton, moved onto the painted otter

bpy.context.view_layer.objects.active = rig
bpy.ops.object.select_all(action='DESELECT')
rig.select_set(True)
bpy.ops.object.mode_set(mode='EDIT')
edit = rig.data.edit_bones


def place(name, head, tail, up=Z, connect=None):
    bone = edit[name]
    if connect is not None:
        bone.use_connect = connect
    bone.head, bone.tail = head, tail
    bone.align_roll(up)


ORIGIN = Vector(classic_rest['Body'][0])
assert (JOINT['spine'][0] - ORIGIN).length < 1e-4, JOINT['spine'][0]
spine_mid = (JOINT['spine'][0] + JOINT['spine'][1]) / 2
place('Belly', ORIGIN, spine_mid)
place('Spine', spine_mid, JOINT['chest'][0])
place('Chest', JOINT['chest'][0], JOINT['neck'][0])
place('Neck', JOINT['neck'][0], JOINT['head'][0])
place('Head', JOINT['head'][0], HEAD_CENTRE)
back = (JOINT['hips'][1] - JOINT['hips'][0]).normalized()
place('Hips', ORIGIN, ORIGIN + back * .26)
place('Rump', ORIGIN + back * .26, ORIGIN + back * .52)
# The tail: four bones of equal length along the painted tail, which starts under the rump.
tail_line = [JOINT['tail1'][0], JOINT['tail1'][1], JOINT['tail2'][1] + (JOINT['tail2'][1] - JOINT['tail2'][0]).normalized() * .10]
tail_lengths = [0.0] + [(b - a).length for a, b in zip(tail_line, tail_line[1:])]
tail_lengths = np.cumsum(tail_lengths)


def along_tail(t):
    at = t * tail_lengths[-1]
    i = 0 if at <= tail_lengths[1] else 1
    return tail_line[i].lerp(tail_line[i + 1], (at - tail_lengths[i]) / (tail_lengths[i + 1] - tail_lengths[i]))


for i in range(4):
    place(f'Tail.{i + 1}', along_tail(i / 4), along_tail((i + 1) / 4), connect=False if i == 0 else None)
BREATH = Vector((0, .46, .08))
place('Breath', BREATH, BREATH + Z * .22, up=-Y)
place('Rock', ROCK, ROCK + Z * .14, up=-Y)
place('Nose', nose_at, nose_at + nose_normal * .07, up=CROWN)
POLES, LEGS = {}, {}
for s, tag in SIDES:
    suffix = '.R' if s > 0 else '.L'
    shoulder, elbow, wrist, tip = ARMS[tag]
    place(f'Shoulder.{tag}', Vector((s * .12, shoulder.y, shoulder.z)), shoulder)
    place(f'UpperArm.{tag}', shoulder, elbow)
    place(f'Forearm.{tag}', elbow, wrist)
    place(f'Paw.{tag}', wrist, tip)
    place(f'IK.Paw.{tag}', wrist, wrist + Z * .07, up=-Y)
    pole = elbow + (elbow - (shoulder + wrist) / 2).normalized() * .35
    place(f'Pole.Elbow.{tag}', pole, pole + Z * .07, up=-Y)
    upper, fore = edit[f'UpperArm.{tag}'], edit[f'Forearm.{tag}']
    # The roll the solver needs so that the rest pose already points the elbow at the pole.
    target = (fore.tail - upper.head).cross(pole - upper.head).cross(upper.tail - upper.head)
    angle = upper.x_axis.angle(target)
    POLES[tag] = -angle if upper.x_axis.cross(target).angle(upper.tail - upper.head) < 1 else angle

    hip, ankle = JOINT['thigh' + suffix][0], JOINT['foot' + suffix][0]
    trail = (JOINT['foot' + suffix][1] - ankle).normalized()
    mid, toe, end = ankle + trail * .16, ankle + trail * .30, ankle + trail * .43
    place(f'Leg.{tag}', hip, ankle)
    place(f'Foot.{tag}', ankle, mid)
    place(f'Toe.{tag}', mid, toe)
    place(f'ToeTip.{tag}', toe, end)
    LEGS[tag] = (ankle, trail)

    eye = EYES[tag]
    place(f'Eye.{tag}', eye['centre'], eye['centre'] + eye['normal'] * .07, up=eye['tall'])
    # The lid's pivot sits inside the skull, so scaling it to nothing hides the curve inside the head.
    place(f'Lid.{tag}', eye['centre'] - eye['normal'] * .07, eye['centre'] - eye['normal'] * .07 + eye['tall'] * .05, up=eye['normal'])
    base, normal = EARS[tag]
    place(f'Ear.{tag}', base, base + normal * .07, up=FACE)
    at, normal = CHEEKS[tag]
    place(f'Cheek.{tag}', at, at + normal * .07, up=CROWN)
    for i, whisker in enumerate(WHISKERS[tag], start=1):
        place(f'Whisker.{tag}.{i}', whisker['root'], whisker['tip'], up=CROWN)
bpy.ops.object.mode_set(mode='OBJECT')
for _, tag in SIDES:
    rig.pose.bones[f'Forearm.{tag}'].constraints['IK'].pole_angle = POLES[tag]
bpy.context.view_layer.update()
for _, tag in SIDES:
    for name in (f'Forearm.{tag}', f'Paw.{tag}'):
        moved = (rig.pose.bones[name].head - rig.data.bones[name].head_local).length
        assert moved < 2e-3, f'{name} moved {moved:.4f} when its joints were moved'

# ---------------------------------------------------------------- weights: the painted otter's own, handed to the cove bones

weights = {}
for s, tag in SIDES:
    suffix = '.R' if s > 0 else '.L'
    for theirs, ours in (('paw', 'Paw'), ('forearm', 'Forearm'), ('upperarm', 'UpperArm'), ('thigh', 'Leg')):
        weights[f'{ours}.{tag}'] = given[theirs + suffix]
    # One painted foot becomes three flipper bones, so the flipper bends along its length when it kicks.
    ankle, trail = LEGS[tag]
    along = (floating - np.array(ankle)) @ np.array(trail)
    foot = given['foot' + suffix]
    weights[f'Foot.{tag}'] = foot * (1 - ss(.11, .21, along))
    weights[f'Toe.{tag}'] = foot * ss(.11, .21, along) * (1 - ss(.25, .35, along))
    weights[f'ToeTip.{tag}'] = foot * ss(.25, .35, along)
# Two painted tail bones become four.
tail = given['tail1'] + given['tail2']
points = [np.array(p) for p in tail_line]
best, where = np.full(COUNT, np.inf), np.zeros(COUNT)
for i in range(2):
    span = points[i + 1] - points[i]
    t = np.clip((floating - points[i]) @ span / (span @ span), 0, 1)
    distance = np.linalg.norm(floating - (points[i] + t[:, None] * span), axis=1)
    closer = distance < best
    best[closer] = distance[closer]
    where[closer] = ((tail_lengths[i] + t * (tail_lengths[i + 1] - tail_lengths[i])) / tail_lengths[-1])[closer]
steps = [ss(.25 * k - .08, .25 * k + .08, where) for k in (1, 2, 3)]
weights['Tail.1'] = tail * (1 - steps[0])
weights['Tail.2'] = tail * steps[0] * (1 - steps[1])
weights['Tail.3'] = tail * steps[1] * (1 - steps[2])
weights['Tail.4'] = tail * steps[2]
# The trunk: the painted otter has one bone where the cove skeleton has two, above and below the middle.
height = standing[:, 2]
weights['Rump'] = given['hips'] * (1 - ss(.26, .46, height))
weights['Hips'] = given['hips'] * ss(.26, .46, height)
weights['Belly'] = given['spine'] * (1 - ss(.66, .86, height))
weights['Spine'] = given['spine'] * ss(.66, .86, height)
weights['Chest'], weights['Neck'], weights['Head'] = given['chest'], given['neck'], given['head'].copy()
# The top of the belly also follows the Breath bone, so breathing swells it.
body_share = given['hips'] + given['spine'] + given['chest']
breath = .45 * np.exp(-((floating[:, 1] - BREATH.y) / .36) ** 2) * np.clip(floating[:, 2] / .36, 0, 1) ** 1.5 * body_share
for name in ('Rump', 'Hips', 'Belly', 'Spine', 'Chest'):
    weights[name] = weights[name] * (1 - breath)
weights['Breath'] = breath

# Ears take their own bone, fading into the head around their base.
for s, tag in SIDES:
    q = np.linalg.norm((standing - np.array((-s * .365, .03, 1.675))) / np.array((.062, .042, .066)), axis=1)
    ear = (1 - ss(.9, 1.9, q)) * weights['Head']
    weights[f'Ear.{tag}'] = ear
    weights['Head'] = weights['Head'] - ear
# Whiskers follow their own bones, with a little of the head.
for _, tag in SIDES:
    for i, whisker in enumerate(WHISKERS[tag], start=1):
        share = np.zeros(COUNT)
        share[whisker['verts']] = .9
        weights[f'Whisker.{tag}.{i}'] = share
        weights['Head'] = weights['Head'] * (1 - share)
# The nose and the two whisker pads can move a little on their own: a twitch, a puff while chewing.
# Each takes a share of every head vertex near it, by distance alone.
soft = [('Nose', nose_at, .15, .8)] + [(f'Cheek.{tag}', CHEEKS[tag][0], .18, .7) for _, tag in SIDES]
extra = {name: np.where(d < 1, most * (1 - d * d) ** 2, 0.0) * (given['head'] > .5)
         for name, centre, reach, most in soft for d in [np.linalg.norm(floating - np.array(centre), axis=1) / reach]}
total = sum(extra.values())
scale = np.minimum(1.0, .85 / np.maximum(total, 1e-9))
kept = 1 - total * scale
for name in list(weights):
    weights[name] = weights[name] * kept
for name, share in extra.items():
    weights[name] = share * scale
# The eye scales on its own. A share of the head or a cheek would keep a rim behind when it shrinks.
for _, tag in SIDES:
    own = np.zeros(COUNT)
    own[EYES[tag]['verts']] = 1
    for name in weights:
        weights[name] = weights[name] * (1 - own)
    weights[f'Eye.{tag}'] = own

# The page blends at most four bones on a vertex.
names = sorted(weights)
table = np.stack([weights[name] for name in names], axis=1)
order = np.argsort(-table, axis=1)
keep = np.zeros_like(table, dtype=bool)
np.put_along_axis(keep, order[:, :4], True, axis=1)
table = np.where(keep & (table > 1e-4), table, 0)
assert table.sum(axis=1).min() > .5, 'a vertex has lost its bones'
table = table / table.sum(axis=1, keepdims=True)

new_body.vertex_groups.clear()
for column, name in enumerate(names):
    used = np.nonzero(table[:, column])[0]
    if not len(used):
        continue
    group = new_body.vertex_groups.new(name=name)
    for i in used:
        group.add([int(i)], float(table[i, column]), 'REPLACE')

# ---------------------------------------------------------------- materials, lids and the rock

painted, ink, whisker_cream = mesh.materials[:3]
painted.name, ink.name, whisker_cream.name = 'painted', 'ink', 'whisker'
white = whisker_cream.copy()
white.name = 'white'
mesh.materials.append(white)
for polygon in mesh.polygons:
    if polygon.material_index == 2 and polygon.vertices[0] in glints:
        polygon.material_index = 3


def cord(spine, radius, up):
    """A rounded cord through `spine`, the same thickness all the way along."""
    sides, points, faces = 6, [], []
    for k, p in enumerate(spine):
        along = (spine[min(k + 1, len(spine) - 1)] - spine[max(k - 1, 0)]).normalized()
        a = along.cross(up).normalized()
        b = along.cross(a)
        points += [p + (a * math.cos(i * math.tau / sides) + b * math.sin(i * math.tau / sides)) * radius for i in range(sides)]
    for k in range(len(spine) - 1):
        for i in range(sides):
            faces.append((k * sides + i, k * sides + (i + 1) % sides, (k + 1) * sides + (i + 1) % sides, (k + 1) * sides + i))
    for row, sign in ((0, -1), (len(spine) - 1, 1)):
        along = (spine[1] - spine[0]).normalized() if sign < 0 else (spine[-1] - spine[-2]).normalized()
        points.append(spine[row] + along * (sign * radius * .6))
        tip = len(points) - 1
        for i in range(sides):
            ring = (row * sides + i, row * sides + (i + 1) % sides)
            faces.append((tip, ring[1], ring[0]) if sign < 0 else (tip, ring[0], ring[1]))
    return points, faces


extras = []
LID_HALF, LID_DIP, LID_RADIUS = .05, .017, .0085
for _, tag in SIDES:
    # The shut eye is a short curve on the skin where the eye was. It rests inside the head (its bone is
    # scaled to nothing) and only comes out when the eyes stay shut, as in sleep.
    eye = EYES[tag]
    spine = []
    for i in range(9):
        t = i / 8 * 2 - 1
        p = eye['at'] + eye['wide'] * (LID_HALF * t) - eye['tall'] * (LID_DIP * (1 - t * t) - LID_DIP * .4)
        spine.append(surface.ray_cast(p + eye['normal'] * .2, -eye['normal'])[0] + eye['normal'] * (LID_RADIUS * .7))
    lid = mesh_object(f'Lid {tag}', *cord(spine, LID_RADIUS, eye['normal']), ink)
    lid.vertex_groups.new(name=f'Lid.{tag}').add(list(range(len(lid.data.vertices))), 1.0, 'REPLACE')
    extras.append(lid)
rock = mesh_object('Rock', [p - CLASSIC_ROCK + ROCK for p in rock_points], rock_faces, rock_material, smooth=False)
rock.vertex_groups.new(name='Rock').add(list(range(len(rock.data.vertices))), 1.0, 'REPLACE')
extras.append(rock)

bpy.ops.object.select_all(action='DESELECT')
for item in extras:
    item.select_set(True)
new_body.select_set(True)
bpy.context.view_layer.objects.active = new_body
bpy.ops.object.join()
body = new_body
body.name, body.data.name = 'OtterBody', 'OtterMesh'
# The clip scripts and the export expect these two. The painted coat has no fur layers.
for name in ('Shell', 'Fur'):
    body.data.attributes.new(name, 'FLOAT', 'POINT')
for name in [g.name for g in rig.data.bones if g.use_deform]:
    if name not in body.vertex_groups:
        body.vertex_groups.new(name=name)
body.parent = rig
body.modifiers.new('Armature', 'ARMATURE').object = rig

# What the other scripts read from the rig.
rig['head_centre'], rig['head_radius'] = HEAD_CENTRE[:], HEAD_RADIUS
rig['head_face'], rig['head_crown'] = FACE[:], CROWN[:]
rig['painted'] = True
for key, value in classic_head.items():
    rig['classic_' + key] = value if isinstance(value, float) else value[:]
for _, tag in SIDES:
    rig[f'classic_wrist_{tag}'] = classic_rest[f'IK.Paw.{tag}'][0][:]
rig['classic_rock'] = CLASSIC_ROCK[:]
for name, values in CARRY.items():
    rig['carry_' + name] = values

for _, tag in SIDES:
    rig.pose.bones[f'Lid.{tag}'].scale = (0, 0, 0)
bpy.context.view_layer.update()
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, 'otter-painted-rig.blend'))

low, high = floating.min(axis=0), floating.max(axis=0)
print('Fitted', COUNT, 'painted vertices,', len(body.data.vertices), 'in all;', len([b for b in rig.data.bones if b.use_deform]), 'deforming bones')
print('  reaches x %.2f..%.2f, y %.2f..%.2f, z %.2f..%.2f' % (low[0], high[0], low[1], high[1], low[2], high[2]))
print('  head centre', [round(v, 3) for v in HEAD_CENTRE], 'rock', [round(v, 3) for v in ROCK], 'chin', [round(v, 3) for v in chin])
for _, tag in SIDES:
    print('  arm', tag, [[round(v, 3) for v in p] for p in ARMS[tag]])
