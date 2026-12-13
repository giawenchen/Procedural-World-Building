"""Build the otter cove character: one skinned mesh and one armature.

The rest pose is the floating base pose: on its back along Y, head toward -Y, belly toward +Z,
face turned up, both paws on the rock, hind feet folded up over the belly.

Run: Blender -b -P build.py
"""
import math
import os
import sys

import bmesh
import bpy
from mathutils import Quaternion, Vector
from mathutils.bvhtree import BVHTree

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import common  # noqa: E402
import head_form  # noqa: E402

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
X, Y, Z = Vector((1, 0, 0)), Vector((0, 1, 0)), Vector((0, 0, 1))


def sstep(x, a, b):
    t = max(0.0, min(1.0, (x - a) / (b - a)))
    return t * t * (3 - 2 * t)


def noise(i, j):
    v = math.sin(i * 127.1 + j * 311.7) * 43758.5453
    return v - math.floor(v)


# ---------------------------------------------------------------- materials and weight groups

PALETTE = [
    # Cream head on a warm chocolate body. Keep the soft belly oval — a hard spotlight
    # on the belly reads as an unfinished blockout.
    ('fur', '#3d2a20'), ('tail', '#2a1c16'), ('cream', '#f2e2b8'), ('ink', '#1a1412'), ('white', '#f3eee6'),
    ('rock', '#9a968c'), ('ear', '#2c201c'), ('whisker', '#bfa77c'),
]
BODY_FUR, LIMB_FUR, HEAD_FUR = .028, .02, .014   # short soft fringe — STYLE-GUIDE: soft shading, not dithered crayon shells
SHELLS = 2
HEAD_SMOOTH = False                              # the stills show a faceted head: flat planes, straight-edged shade
MAT = {name: i for i, (name, _) in enumerate(PALETTE)}

SIDES = [(1, 'L'), (-1, 'R')]
# The back is one chain of short bones from the head to the tail tip, so it bends as a curve.
CHAIN = ['Head', 'Neck', 'Chest', 'Spine', 'Belly', 'Hips', 'Rump', 'Tail.1', 'Tail.2', 'Tail.3', 'Tail.4']
GROUPS = CHAIN + ['Breath', 'Rock', 'Nose']
for _, tag in SIDES:
    GROUPS += [f'{n}.{tag}' for n in ('UpperArm', 'Forearm', 'Paw', 'Leg', 'Foot', 'Toe', 'ToeTip', 'Eye', 'Lid', 'Ear', 'Cheek')]
    GROUPS += [f'Whisker.{tag}.{i}' for i in (1, 2, 3)]
GROUP = {name: i for i, name in enumerate(GROUPS)}

bm = bmesh.new()
deform = bm.verts.layers.deform.verify()
# Layers are made before any geometry: adding a layer later drops references to existing vertices.
paint = bm.verts.layers.float_color.new('Coat')
rest = bm.verts.layers.float_vector.new('Rest')    # where the tuft pattern is anchored, so it does not swim
shell = bm.verts.layers.float.new('Shell')         # 0 on the skin, 1 on the outermost layer of tufts
fur_length = bm.verts.layers.float.new('Fur')


def weigh(vert, weights):
    for name, w in weights.items():
        if w > 1e-4:
            vert[deform][GROUP[name]] = w


# ---------------------------------------------------------------- mesh helpers

def ring(centre, right, up, w, h, segments, power=2.0):
    verts = []
    e = 2 / power
    for j in range(segments):
        a = 2 * math.pi * j / segments
        c, s = math.cos(a), math.sin(a)
        verts.append(bm.verts.new(centre + right * (w * math.copysign(abs(c) ** e, c)) + up * (h * math.copysign(abs(s) ** e, s))))
    return verts


def bridge(a, b, mats, smooth=True):
    n = len(a)
    for j in range(n):
        face = bm.faces.new((a[j], a[(j + 1) % n], b[(j + 1) % n], b[j]))
        face.material_index = mats[j] if isinstance(mats, list) else mats
        face.smooth = smooth


def cap(loop, point, mat, weights, fur=0.0):
    centre = bm.verts.new(point)
    weigh(centre, weights)
    centre[fur_length] = fur
    n = len(loop)
    for j in range(n):
        face = bm.faces.new((loop[j], loop[(j + 1) % n], centre))
        face.material_index = mat
        face.smooth = True


def tube(stations, ref, segments=10, fur=0.0):
    """Loft along stations of (position, half width, half height, weights, material of the next span)."""
    rings = []
    for k, (p, w, h, weights, _) in enumerate(stations):
        t = (stations[min(k + 1, len(stations) - 1)][0] - stations[max(k - 1, 0)][0]).normalized()
        right = t.cross(ref).normalized()
        loop = ring(p, right, right.cross(t).normalized(), w, h, segments)
        for v in loop:
            weigh(v, weights)
            v[fur_length] = fur
        rings.append(loop)
    for k in range(len(rings) - 1):
        bridge(rings[k], rings[k + 1], stations[k][4])
    cap(rings[0], stations[0][0], stations[0][4], stations[0][3], fur)
    cap(rings[-1], stations[-1][0] + (stations[-1][0] - stations[-2][0]) * .25, stations[-2][4], stations[-1][3], fur)


def blob(centre, ax, ay, az, size, mat, weights, subdivisions=2, smooth=True):
    made = bmesh.ops.create_icosphere(bm, subdivisions=subdivisions, radius=1.0)
    faces = set()
    for v in made['verts']:
        p = v.co.copy()
        v.co = centre + ax * (p.x * size[0]) + ay * (p.y * size[1]) + az * (p.z * size[2])
        weigh(v, weights)
        faces.update(v.link_faces)
    for face in faces:
        face.material_index = mat
        face.smooth = smooth
    return made['verts']


def catmull(p0, p1, p2, p3, t):
    return .5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t ** 3)


def limb(joints, sizes, bones, flat, mat, segments=12, fur=0.0, spacing=.028, soft=.055, round_tip=.05):
    """A soft limb lofted along a smooth path through its joints, root first.

    sizes: half width and half height at each joint. bones: the weight group of each span.
    flat: the way the limb's flat side faces at the root. The rings are close together and each
    joint's weights fade over `soft` to either side, so the limb bends as a curve, not a hinge.
    """
    spans, fine = len(joints) - 1, 16
    samples = []
    for i in range(spans):
        quad = [joints[max(i - 1, 0)], joints[i], joints[i + 1], joints[min(i + 2, spans)]]
        samples += [(catmull(*quad, k / fine), i + k / fine) for k in range(fine)]
    samples.append((joints[-1].copy(), float(spans)))
    lengths = [0.0]
    for (a, _), (b, _) in zip(samples, samples[1:]):
        lengths.append(lengths[-1] + (b - a).length)
    total = lengths[-1]
    joint_at = [lengths[i * fine] for i in range(spans + 1)]
    count = max(2, round(total / spacing))
    rings, up, j = [], flat.copy(), 0
    for r in range(count + 1):
        along = total * r / count
        while j < len(samples) - 2 and lengths[j + 1] < along:
            j += 1
        f = (along - lengths[j]) / max(lengths[j + 1] - lengths[j], 1e-9)
        p = samples[j][0].lerp(samples[j + 1][0], f)
        u = samples[j][1] + (samples[j + 1][1] - samples[j][1]) * f
        t = (samples[min(j + 2, len(samples) - 1)][0] - samples[max(j - 1, 0)][0]).normalized()
        up = (up - t * up.dot(t)).normalized()          # carried along the path, so the limb does not twist
        i = min(int(u), spans - 1)
        m = sstep(u - i, 0, 1)
        w, h = (sizes[i][c] + (sizes[i + 1][c] - sizes[i][c]) * m for c in (0, 1))
        end = max(0.0, (along - (total - round_tip)) / round_tip)
        shrink = math.sqrt(max(1 - end * end, .08))     # a rounded end
        loop = ring(p, t.cross(up).normalized(), up, w * shrink, h * shrink, segments)
        ups = [1.0] + [sstep(along, joint_at[k] - soft, joint_at[k] + soft) for k in range(1, spans)] + [0.0]
        weights = {bones[k]: ups[k] * (1 - ups[k + 1]) for k in range(spans)}
        for v in loop:
            weigh(v, weights)
            v[fur_length] = fur
        rings.append((loop, p, t, weights))
    for (a, *_), (b, *_) in zip(rings, rings[1:]):
        bridge(a, b, mat)
    cap(rings[0][0], rings[0][1], mat, rings[0][3], fur)
    cap(rings[-1][0], rings[-1][1] + rings[-1][2] * (round_tip * .25), mat, rings[-1][3], fur)


# ---------------------------------------------------------------- body: neck to tail tip

# y, half width, half height, centre z
BODY = [
    # Read off the surface-float still: a pear, narrow at the shoulders and widest just behind the middle,
    # with almost no neck and a soft merge into the cream head.
    (-.32, .20, .20, .13), (-.24, .31, .24, .10), (-.14, .36, .27, .07), (-.02, .395, .29, .04),
    (.12, .425, .31, .02), (.26, .445, .32, .01), (.40, .455, .325, 0), (.54, .45, .315, 0),
    (.66, .42, .29, -.005), (.76, .37, .25, -.01), (.86, .30, .20, -.015), (.94, .23, .155, -.02),
    # A short flat tail that trails low in the water between the hind flippers.
    (1.00, .17, .11, -.03), (1.07, .14, .075, -.045), (1.14, .12, .055, -.06), (1.22, .10, .045, -.075),
    (1.29, .075, .036, -.085), (1.34, .05, .026, -.09),
]
TAIL_TIP = 1.37
TAIL_TIP_Z = -.09
TAIL_JOINTS = [(.94, -.02), (1.05, -.042), (1.15, -.062), (1.25, -.078), (TAIL_TIP, TAIL_TIP_Z)]
# Where one bone of the chain hands over to the next along the body, and over how far to either side.
CUTS = [(-.28, .05), (-.16, .07), (.04, .09), (.22, .09), (.42, .10), (.68, .10), (.94, .07), (1.05, .05), (1.15, .05), (1.25, .05)]


def spine_weights(y):
    ups = [sstep(y, c - b, c + b) for c, b in CUTS]
    out = {}
    for i, name in enumerate(CHAIN):
        w = (ups[i - 1] if i else 1.0) - (ups[i] if i < len(ups) else 0.0)
        if w > 1e-4:
            out[name] = w
    return out


SEG = 16
profile = []
for i in range(len(BODY) - 1):
    quad = [BODY[max(i - 1, 0)], BODY[i], BODY[i + 1], BODY[min(i + 2, len(BODY) - 1)]]
    for step in range(2):
        profile.append(tuple(catmull(*(q[c] for q in quad), step / 2) for c in range(4)))
profile.append(BODY[-1])

body_rings = []
for y, w, h, zc in profile:
    loop = ring(Vector((0, y, zc)), X, Z, w, h, SEG, 2.0 if y > 1.05 else 2.35)
    for v in loop:
        weights = spine_weights(y)
        # The top of the belly also follows the Breath bone, so breathing swells it.
        top = max(0.0, min(1.0, (v.co.z - zc) / h))
        breath = .45 * math.exp(-((y - .22) / .36) ** 2) * top ** 1.5
        weights = {name: value * (1 - breath) for name, value in weights.items()}
        weights['Breath'] = breath
        weigh(v, weights)
        # Shorter fur under the head and along the tail.
        v[fur_length] = BODY_FUR * (.5 + .5 * sstep(y, -.5, -.2)) * (1 - .35 * sstep(y, 1.0, 1.3))
    body_rings.append(loop)

for k in range(len(body_rings) - 1):
    bridge(body_rings[k], body_rings[k + 1], MAT['fur'])

# Warm chocolate that softens into a pale belly oval, with a cream hood at the neck.
# Soft grey and white on the floating otter also come from the water veil.
PAINTED = .5   # alpha marks painted vertices until the final pass; new vertices start opaque white
FUR, TAIL, WHITE = (Vector(common.srgb(dict(PALETTE)[name])[:3]) for name in ('fur', 'tail', 'white'))
for k, (y, w, h, zc) in enumerate(profile):
    for v in body_rings[k]:
        # Soft pale belly — wider than a pin-prick, never a hard circular spotlight.
        top = max(0.0, min(1.0, (v.co.z - zc) / max(h, 1e-4)))
        belly = (top ** 1.45) * math.exp(-((y - .30) / .50) ** 2) * math.exp(-(v.co.x / .28) ** 2)
        tip = sstep(y, 1.2, 1.38)
        colour = FUR.lerp(WHITE, .55 * belly).lerp(TAIL, sstep(y, 1.0, 1.18)).lerp(WHITE, .45 * tip)
        v[paint] = (*colour, PAINTED)
# Cap under the head stays brown; the cream skull overlaps it so there is no cream/fur seam fringe.
# Soft cream collar under the head — cream blends into the chest, not a hard cut.
cap(body_rings[0], Vector((0, profile[0][0] - .02, profile[0][3] + .02)), MAT['cream'], {'Head': 1})
for k, loop in enumerate(body_rings[:4]):
    y = profile[k][0]
    blend = 1 - sstep(y, -.55, -.15)
    for v in loop:
        if blend > .05:
            for face in v.link_faces:
                if face.material_index == MAT['fur']:
                    face.material_index = MAT['cream'] if blend > .55 else face.material_index
cap(body_rings[-1], Vector((0, TAIL_TIP, TAIL_TIP_Z)), MAT['tail'], {'Tail.4': 1}, BODY_FUR * .65)

# ---------------------------------------------------------------- head and face
# The head is fitted to the ten face stills in ref/ (front, three-quarters, sides, rear, top, floating):
# fit_head.py adjusts the masses in head_form.py until the head's outline and marks line up with every still.
# What the stills show, and the fitted head now has:
#   - One convex egg from above and from the side: a round skull tapering in a straight slope to a blunt
#     muzzle, about 1.1 long : 1 wide : .83 tall.
#   - On each side of the muzzle a big soft whisker pad, running from beside the nose back under the eye.
#     From behind it shows below the eye as a lobe of its own, with a soft crease where it meets the skull.
#   - Around the head, front to back: nose, eye, ear.
#   - The nose is a big dark rounded triangle on the top front of the muzzle.
#   - Under it a short philtrum runs between the pads into a small upturned-V mouth.
#   - Eyes are large dark ovals on the front corners of the skull, just above the pads, each with a pale dot.
#     They stand tall and lean back: seen from the front they are upright, from the side they look long.
#   - Ears are small dark ovals on the sides of the skull, level with the eyes, leaning forward.
#   - Whiskers are short strokes on the pads; the outer tips end in the air beyond the outline.
# Every dark mark is laid onto the cream surface itself, so nothing floats above it.

# Half the width of the skull; head measures below are in units of R. On the owner's illustrated
# reference the floating otter's head is about .65 as wide as its body. The body is .91 wide, so R is .29
# (it was .36, a head .79 as wide as the body). The head's centre moves in along the Head bone to match
# (it was (0, -.54, .22)).
R = .29
FACE, CROWN = common.FACE, common.CROWN
HEAD = Vector((0, -.47, .20))
HEAD_ONLY = {'Head': 1}


def head_at(x, u, f):
    """World position of a point given in the head's own frame: to the side, toward the crown, out of the face."""
    return HEAD + (X * x + CROWN * u + FACE * f) * R


# The head's masses and where its marks sit are in head_form.py, fitted to the stills by fit_head.py.
FORM = head_form.FORM
HEAD_CORE = (0, -.2, .40)                 # a point inside all the masses, from which the surface is measured
HEAD_DETAIL = 4


def toward(v):
    """A direction given in the head's own frame, in the world."""
    return (X * v[0] + CROWN * v[1] + FACE * v[2]).normalized()


HEAD_FROM = len(bm.verts)
made = bmesh.ops.create_icosphere(bm, subdivisions=HEAD_DETAIL, radius=1.0)
head_verts = made['verts']
# The ball is symmetric across its own y, so that becomes the head's side.
directions = [(v.co.y, v.co.x, v.co.z) for v in head_verts]
surface = head_form.hit([[HEAD_CORE[i] + d[i] * 3.0 for i in range(3)] for d in directions], [[-c for c in d] for d in directions])
for v, at in zip(head_verts, surface):
    v.co = head_at(*at)
head_faces = list({face for v in head_verts for face in v.link_faces})
for v in head_verts:
    weigh(v, HEAD_ONLY)
    # A short ragged fringe on the back of the head only; the face stays clean.
    v[fur_length] = HEAD_FUR * sstep(-(v.co - HEAD).dot(FACE) / R, .3, .8)
for face in head_faces:
    face.material_index = MAT['cream']
    face.smooth = HEAD_SMOOTH

slot = {v: i for i, v in enumerate(head_verts)}
skull = BVHTree.FromPolygons([v.co.copy() for v in head_verts], [[slot[v] for v in face.verts] for face in head_faces])


def drop(point, inward, reach=.6):
    """Where a ray toward the head, starting `reach` outside `point`, lands on the cream surface."""
    hit = skull.ray_cast(point - inward * (reach * R), inward)[0]
    return hit if hit is not None else point.copy()


def landing(point, inward):
    """A point on the head, and the way the surface faces there averaged over the facets around it."""
    side = inward.cross(CROWN if abs(inward.dot(CROWN)) < .9 else X).normalized()
    up = side.cross(inward).normalized()
    e = .1 * R
    across = drop(point + side * e, inward) - drop(point - side * e, inward)
    normal = across.cross(drop(point + up * e, inward) - drop(point - up * e, inward)).normalized()
    return drop(point, inward), normal if normal.dot(inward) < 0 else -normal


def decal(centre, normal, long, short, outline, mat, weights, rings=10, segments=32, lift=.005, dome=0.0, tuck=None):
    """A flat-coloured shape laid onto the head.

    Every vertex is dropped onto the surface. The shape sits a hair above it, `dome` raises the middle into a
    lens, and one last loop just outside the outline dips under the surface, so the mark has no edge to lift
    off the head from any angle. `tuck` is how far that last loop dips; it follows `lift` unless set.
    """
    if tuck is None:
        tuck = lift

    def place(t, i, height):
        a, b = outline(2 * math.pi * i / segments)
        v = bm.verts.new(drop(centre + (long * (a * t) + short * (b * t)) * R, -normal) + normal * height)
        weigh(v, weights)
        return v

    middle = place(0, 0, lift + dome * R)
    loops = [[place(k / rings, i, lift + dome * R * (1 - (k / rings) ** 2)) for i in range(segments)] for k in range(1, rings + 1)]
    loops.append([place(1.08, i, -tuck) for i in range(segments)])
    faces = [bm.faces.new((middle, loops[0][i], loops[0][(i + 1) % segments])) for i in range(segments)]
    for a, b in zip(loops, loops[1:]):
        faces += [bm.faces.new((a[i], b[i], b[(i + 1) % segments], a[(i + 1) % segments])) for i in range(segments)]
    for face in faces:
        face.material_index = mat
        face.smooth = True


def stroke(points, inward, half_width, mat, weights, lift=.004):
    """A thin painted line through points given just off the surface; both of its edges are dropped onto the head."""
    # Short steps, so the line follows the facets instead of cutting under them.
    points = [a.lerp(b, i / 4) for a, b in zip(points, points[1:]) for i in range(4)] + [points[-1]]
    rows = []
    for k, p in enumerate(points):
        along = (points[min(k + 1, len(points) - 1)] - points[max(k - 1, 0)]).normalized()
        across = along.cross(inward).normalized() * (half_width * R)
        rows.append([bm.verts.new(drop(p + across * side, inward) - inward * lift) for side in (-1, 1)])
        for v in rows[-1]:
            weigh(v, weights)
    for a, b in zip(rows, rows[1:]):
        bm.faces.new((a[0], a[1], b[1], b[0])).material_index = mat


def hair(points, radius, mat, weights):
    """A whisker: a three-sided sliver through the points, thinning to a point at the tip."""
    rows = []
    for k, p in enumerate(points[:-1]):
        along = (points[k + 1] - points[max(k - 1, 0)]).normalized()
        a = along.cross(FACE).normalized()
        b = along.cross(a)
        r = radius * R * (1 - .5 * k / (len(points) - 1))
        rows.append([bm.verts.new(p + (a * math.cos(i * 2.0944) + b * math.sin(i * 2.0944)) * r) for i in range(3)])
    rows.append([bm.verts.new(points[-1])] * 3)
    for row in rows:
        for v in set(row):
            weigh(v, weights)
    for a, b in zip(rows, rows[1:]):
        for i in range(3):
            corners = (a[i], a[(i + 1) % 3], b[(i + 1) % 3], b[i])
            bm.faces.new(corners if b[0] is not b[1] else corners[:3]).material_index = mat


def cord(points, radius, mat, weights, up):
    """A rounded cord through `points`, the same thickness all the way along. `up` sets which way the sides face."""
    sides = 6
    rows = []
    for k, p in enumerate(points):
        if k == 0:
            along = points[1] - p
        elif k == len(points) - 1:
            along = p - points[k - 1]
        else:
            along = points[k + 1] - points[k - 1]
        along = along.normalized()
        a = along.cross(up).normalized()
        b = along.cross(a)
        rows.append([bm.verts.new(p + (a * math.cos(i * math.tau / sides) + b * math.sin(i * math.tau / sides)) * radius)
                     for i in range(sides)])
    caps = []
    for row, sign in ((rows[0], -1), (rows[-1], 1)):
        centre = sum((v.co for v in row), Vector()) / len(row)
        along = (rows[1][0].co - rows[0][0].co).normalized() * sign
        cap = bm.verts.new(centre + along * radius * .6)
        caps.append(cap)
    for row in rows:
        for v in row:
            weigh(v, weights)
    for v in caps:
        weigh(v, weights)
    for a, b in zip(rows, rows[1:]):
        for i in range(sides):
            face = bm.faces.new((a[i], a[(i + 1) % sides], b[(i + 1) % sides], b[i]))
            face.material_index = mat
            face.smooth = True
    for row, cap, flip in ((rows[0], caps[0], True), (rows[-1], caps[1], False)):
        for i in range(sides):
            corners = (cap, row[(i + 1) % sides], row[i]) if flip else (cap, row[i], row[(i + 1) % sides])
            face = bm.faces.new(corners)
            face.material_index = mat
            face.smooth = True


def oval(a, b):
    return lambda t: (a * math.cos(t), b * math.sin(t))


def rounded_triangle(a, b):
    """The outline of the nose: flat across the top, soft corners, a blunt point down toward the philtrum."""
    return lambda t: ((1 + .16 * math.sin(3 * t)) * a * math.cos(t), (1 + .16 * math.sin(3 * t)) * b * math.sin(t))


def out_of_face(down):
    """The direction out of the face, `down` degrees below straight ahead."""
    return toward(head_form.out_of_face(down))


def on_muzzle(x, down):
    """The point on the front of the muzzle `down` degrees below straight ahead, x to the side."""
    out = out_of_face(down)
    return drop(head_at(*head_form.muzzle_centre()) + (X * x + out * 1.4) * R, -out)


# Nose: a slightly domed pad on the top front of the muzzle.
NOSE_DOWN, NOSE_W, NOSE_H = FORM['nose_down'], head_form.MARKS['nose_wide'], head_form.MARKS['nose_tall']
nose_out = out_of_face(NOSE_DOWN)
nose_at, nose_n = landing(head_at(*head_form.muzzle_centre()) + nose_out * (1.4 * R), -nose_out)
nose_up = (CROWN - nose_n * CROWN.dot(nose_n)).normalized()
decal(nose_at, nose_n, X, nose_up, rounded_triangle(NOSE_W, NOSE_H), MAT['ink'], HEAD_ONLY, dome=.06)

# Philtrum from the point of the nose down between the pads, then a short mouth whose ends turn down a
# little. On the reference sheet the mouth is narrow: about a quarter of a unit across.
LINE = .02
MOUTH_DOWN = FORM['mouth_down']
PHILTRUM = [NOSE_DOWN + 16 + (MOUTH_DOWN - NOSE_DOWN - 16) * i / 4 for i in range(5)]
MOUTH = ((0, MOUTH_DOWN), (.05, MOUTH_DOWN + 2), (.10, MOUTH_DOWN + 5), (.14, MOUTH_DOWN + 9))
LIP = -out_of_face(MOUTH_DOWN - 10)
stroke([on_muzzle(0, down) for down in PHILTRUM], LIP, LINE, MAT['ink'], HEAD_ONLY)
for s, _ in SIDES:
    stroke([on_muzzle(s * x, down) for x, down in MOUTH], LIP, LINE, MAT['ink'], HEAD_ONLY)

# Whiskers: rooted on the outer side of each pad, fanned out and back along the cheek, free at the tips.
WHISKERS = {}
core = head_at(*HEAD_CORE)
for s, tag in SIDES:
    WHISKERS[tag] = []
    for i, (down, rise, length) in enumerate(((NOSE_DOWN + 22, .12, .36), (NOSE_DOWN + 36, -.10, .40), (NOSE_DOWN + 50, -.32, .34)), start=1):
        root = on_muzzle(s * FORM['pad_x'], down)
        heading = (X * s + CROWN * rise - FACE * .55).normalized()
        points = []
        for k in range(5):
            t = k / 4
            p = root + (heading * t - FACE * (.22 * t * t)) * (length * R)
            # Keep the whisker a little clear of the cheek it passes over.
            near, out = skull.find_nearest(p)[:2]
            out = out if out.dot(near - core) > 0 else -out
            clear = (.004 + .03 * t) * R
            points.append(p if (p - near).dot(out) > clear else near + out * clear)
        name = f'Whisker.{tag}.{i}'
        hair(points, .013, MAT['whisker'], {name: .9, 'Head': .1})
        WHISKERS[tag].append((points[0], points[-1], FACE))

EYE_WIDE, EYE_TALL, EYE_SLANT = (head_form.MARKS[k] for k in ('eye_wide', 'eye_tall', 'eye_slant'))
EYE_SLANT = math.radians(EYE_SLANT)
LID_HALF, LID_DIP = .16, .07            # the shut eye's half-length and how far its middle dips, in head units
EYES, EARS = {}, {}
for s, tag in SIDES:
    # Eye: a small round dark bead, set wide and level with the top of the nose, as on the reference sheet.
    out = toward(head_form.toward(FORM['eye_az'], FORM['eye_el'], s))
    at, n = landing(HEAD + out * (2.0 * R), -out)
    back = (CROWN.cross(n) * -s).normalized()
    tall = n.cross(back).normalized()
    tall = tall if tall.dot(CROWN) > 0 else -tall
    wide = (back * math.cos(EYE_SLANT) + tall * math.sin(EYE_SLANT)).normalized()
    tall = (tall - wide * tall.dot(wide)).normalized()
    # A bead as high as it is wide, not a sticker: it stays a round dot from the front, the side and above.
    eye_w = {f'Eye.{tag}': 1}
    DOME = .085
    decal(at, n, wide, tall, oval(EYE_WIDE, EYE_TALL), MAT['ink'], eye_w, dome=DOME)
    # A pin-prick white ball on the upper inner side of the bead. It follows the eye's size.
    bead = EYE_TALL * .26 * R
    side = n.cross(tall)
    spot = at + tall * (EYE_TALL * .34 * R) + side * (s * EYE_WIDE * .30 * R) + n * (DOME * .8 * R + .002)
    blob(spot, wide, tall, n, (bead, bead, bead), MAT['white'], eye_w, 2, True)
    # The shut eye is a short curve, round in section so it stays a curve from every angle. It rests inside
    # the head (its bone is scaled to nothing) and only comes out when the eyes stay shut, as in sleep.
    # It is wider than the small open eye, so a sleeping face still reads from the game camera.
    lid_w = {f'Lid.{tag}': 1}
    spine = []
    for i in range(8):
        t = i / 7 * 2 - 1
        p = at + wide * (LID_HALF * t * R) - tall * (LID_DIP * (1 - t * t) * R)
        spine.append(drop(p, -n) + n * (.033 * R))
    cord(spine, .042 * R, MAT['ink'], lid_w, n)
    EYES[tag] = (at, n, tall)

    # Ear: a small dark nub on the side of the skull, level with the eye, its top leaning forward.
    # Kept clearly smaller than before: beside a small eye, a large dark ear reads as a second eye.
    out = toward(head_form.toward(FORM['ear_az'], FORM['ear_el'], s))
    base, n = landing(HEAD + out * (2.0 * R), -out)
    lean = CROWN * math.cos(math.radians(20)) + FACE * math.sin(math.radians(20))
    tall = (lean - n * lean.dot(n)).normalized()
    blob(base + n * (.03 * R), tall, n.cross(tall), n, (.13 * R, .10 * R, .09 * R), MAT['ear'], {f'Ear.{tag}': 1})
    EARS[tag] = (base, n)

# The nose and the two whisker pads can move a little on their own: a twitch, a puff while chewing.
# Each takes a share of every head vertex near it, by distance alone, so the cream surface and the
# marks painted on it move together and nothing lifts off.
CHEEKS = {}
for s, tag in SIDES:
    out = toward((s * .8, -.35, .5))
    CHEEKS[tag] = landing(head_at(s * FORM['pad_x'], FORM['pad_u'], FORM['pad_f']) + out * (1.2 * R), -out)
SOFT_SPOTS = [('Nose', nose_at, .42 * R, .8)] + [(f'Cheek.{tag}', CHEEKS[tag][0], .5 * R, .7) for _, tag in SIDES]
for v in list(bm.verts)[HEAD_FROM:]:
    extra = {}
    for name, centre, reach, most in SOFT_SPOTS:
        d = (v.co - centre).length / reach
        if d < 1:
            extra[name] = most * (1 - d * d) ** 2
    total = sum(extra.values())
    if total > 1e-3:
        scale = min(1.0, .85 / total)
        kept = 1 - total * scale
        for group, w in list(v[deform].items()):
            v[deform][group] = w * kept
        weigh(v, {name: w * scale for name, w in extra.items()})
# The eye and its lid scale on their own. A share of the head or a cheek would keep a rim behind when they shrink.
LOCKED = {GROUP[f'{name}.{tag}'] for _, tag in SIDES for name in ('Eye', 'Lid')}
for v in bm.verts:
    owned = [g for g in v[deform].keys() if g in LOCKED]
    if owned:
        keep = max(owned, key=lambda g: v[deform][g])
        for g in list(v[deform].keys()):
            del v[deform][g]
        v[deform][keep] = 1.0

# ---------------------------------------------------------------- rock, forelegs, hind flippers

# The rock rests high on the chest, just under the chin.
ROCK = Vector((0, -.02, .445))
rock = blob(ROCK, X, Y, Z, (.2, .165, .115), MAT['rock'], {'Rock': 1}, 1, False)
for i, v in enumerate(rock):
    v.co += (v.co - ROCK) * (.22 * (noise(i, 3) - .5))

# Read off the surface-float and underwater stills:
#   - The forelegs are short soft stubs the colour of the body. Floating, the elbow rests out at the side
#     of the chest on the waterline and the paw comes back in to the flank of the rock.
#   - The hind legs trail out behind in a V: each a broad flat flipper with a pointed tip.
# A little thicker than the earlier float pass, but not cut down to amputated nubs.
ARMS, LEGS = {}, {}
for s, tag in SIDES:
    shoulder, elbow, wrist, tip = Vector((s * .31, -.13, .09)), Vector((s * .44, .04, .135)), Vector((s * .275, -.02, .35)), Vector((s * .215, -.07, .41))
    limb([shoulder, elbow, wrist, tip], [(.125, .125), (.095, .095), (.072, .068), (.078, .056)],
         [f'UpperArm.{tag}', f'Forearm.{tag}', f'Paw.{tag}'], Z, MAT['fur'], 10, LIMB_FUR, round_tip=.07)
    ARMS[tag] = (shoulder, elbow, wrist, tip)

    out = Vector((s * .70, .71, -.06)).normalized()
    hip, ankle = Vector((s * .19, .78, .02)), Vector((s * .35, .95, .085))
    mid = ankle + out * .16
    toe = mid + out * .14
    end = toe + out * .13
    limb([hip, ankle, mid, toe, end], [(.14, .13), (.11, .078), (.15, .044), (.13, .034), (.055, .022)],
         [f'Leg.{tag}', f'Foot.{tag}', f'Toe.{tag}', f'ToeTip.{tag}'], Z, MAT['fur'], 12, LIMB_FUR * .8, round_tip=.07)
    LEGS[tag] = (hip, ankle, mid, toe, end)

bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
# Vertices the coat did not paint: fur parts take the fur colour, everything else stays white.
bm.verts.index_update()
furred = {v.index for face in bm.faces if face.material_index == MAT['fur'] for v in face.verts}
for v in bm.verts:
    if v[paint][3] == PAINTED:
        v[paint] = (*v[paint][:3], 1)
    else:
        v[paint] = (*(FUR if v.index in furred else Vector((1, 1, 1))), 1)
    v[rest] = v.co

# Fur: copies of the skin pushed out along the normals. The material keeps a random share of the
# tufts on each layer, so the outline breaks into small hard steps instead of a smooth curve.
SKIN_VERTICES = len(bm.verts)
bm.normal_update()
# Only where every corner has fur: a copy with a bare corner would lie in the skin there and flicker against it.
skin = [face for face in bm.faces if all(v[fur_length] > 1e-4 for v in face.verts)]
grown = {}
for layer in range(1, SHELLS + 1 if '--skin' not in sys.argv else 1):
    for face in skin:
        loop = []
        for v in face.verts:
            copy = grown.get((v.index, layer))
            if copy is None:
                copy = bm.verts.new(v.co + v.normal * (v[fur_length] * layer / SHELLS), v)
                copy[shell] = layer / SHELLS
                grown[(v.index, layer)] = copy
            loop.append(copy)
        bm.faces.new(loop, face)

mesh = bpy.data.meshes.new('OtterMesh')
bm.to_mesh(mesh)
bm.free()
SHADE = {'cream': .96, 'rock': .82, 'fur': .88, 'tail': .88, 'ink': 1, 'white': 1, 'whisker': 1, 'ear': .9}
for name, code in PALETTE:
    # Keep brown readable in water (game stills stay dark). Face paints stay dry-flat.
    faceish = name in ('cream', 'ink', 'white', 'whisker', 'ear')
    # Cream: the shaded planes are one small step darker than the lit ones, as measured on the stills.
    cream_shade = .90 if name == 'cream' else SHADE.get(name, 1)
    mesh.materials.append(common.flat(
        name, code, coat=name == 'fur', shade=cream_shade,
        lit=.62 if name == 'cream' else (.5 if faceish else .75),
        wet=not faceish, veil=.18, foam=name == 'fur', depth=.9,
    ))
body = bpy.data.objects.new('OtterBody', mesh)
scene.collection.objects.link(body)
for name in GROUPS:
    body.vertex_groups.new(name=name)

# ---------------------------------------------------------------- armature

armature = bpy.data.armatures.new('OtterRig')
rig = bpy.data.objects.new('Otter', armature)
scene.collection.objects.link(rig)
bpy.context.view_layer.objects.active = rig
rig.select_set(True)
bpy.ops.object.mode_set(mode='EDIT')


def bone(name, head, tail, parent=None, connect=False, up=Z, deforms=True):
    b = armature.edit_bones.new(name)
    b.head, b.tail = head, tail
    if parent:
        b.parent = armature.edit_bones[parent]
        b.use_connect = connect
    b.use_deform = deforms
    b.align_roll(up)


V = Vector
bone('Root', V((0, 0, 0)), V((0, -.3, 0)))
# Cog carries the water's bob; Body carries the otter's own shifts of weight.
bone('Cog', V((0, .42, 0)), V((0, .42, .22)), 'Root', up=-Y)
bone('Body', V((0, .42, 0)), V((0, .42, .16)), 'Cog', up=-Y)
# The back: Belly, Spine, Chest, Neck, Head toward the nose; Hips, Rump and four tail bones toward the tail tip.
bone('Belly', V((0, .42, 0)), V((0, .22, .01)), 'Body')
bone('Spine', V((0, .22, .01)), V((0, .04, .02)), 'Belly', True)
bone('Chest', V((0, .04, .02)), V((0, -.14, .06)), 'Spine', True)
bone('Neck', V((0, -.14, .06)), V((0, -.24, .12)), 'Chest', True)
bone('Head', V((0, -.26, .14)), V((HEAD.x, HEAD.y, HEAD.z)), 'Neck', True)
bone('Hips', V((0, .42, 0)), V((0, .68, 0)), 'Body')
bone('Rump', V((0, .68, 0)), V((0, *TAIL_JOINTS[0])), 'Hips', True)
for i, ((y0, z0), (y1, z1)) in enumerate(zip(TAIL_JOINTS, TAIL_JOINTS[1:]), start=1):
    bone(f'Tail.{i}', V((0, y0, z0)), V((0, y1, z1)), f'Tail.{i - 1}' if i > 1 else 'Rump', True)
bone('Breath', V((0, .22, .08)), V((0, .22, .3)), 'Spine', up=-Y)
bone('Rock', ROCK, ROCK + Z * .14, 'Chest', up=-Y)
bone('Nose', nose_at, nose_at + nose_n * .07, 'Head', up=CROWN)
POLES = {}
for s, tag in SIDES:
    shoulder, elbow, wrist, tip = ARMS[tag]
    # Shoulder lets the whole foreleg shrug; the paw follows its target, and the elbow points at its pole.
    bone(f'Shoulder.{tag}', V((s * .12, -.13, .08)), shoulder, 'Chest')
    bone(f'UpperArm.{tag}', shoulder, elbow, f'Shoulder.{tag}', True)
    bone(f'Forearm.{tag}', elbow, wrist, f'UpperArm.{tag}', True)
    bone(f'Paw.{tag}', wrist, tip, f'Forearm.{tag}', True)
    # The paw targets ride on the rock.
    bone(f'IK.Paw.{tag}', wrist, wrist + Z * .07, 'Rock', up=-Y, deforms=False)
    pole = elbow + (elbow - (shoulder + wrist) / 2).normalized() * .35
    bone(f'Pole.Elbow.{tag}', pole, pole + Z * .07, 'Chest', up=-Y, deforms=False)
    upper, fore = armature.edit_bones[f'UpperArm.{tag}'], armature.edit_bones[f'Forearm.{tag}']
    # The roll the solver needs so that the rest pose already points the elbow at the pole.
    aim = (fore.tail - upper.head).cross(pole - upper.head).cross(upper.tail - upper.head)
    angle = upper.x_axis.angle(aim)
    POLES[tag] = -angle if upper.x_axis.cross(aim).angle(upper.tail - upper.head) < 1 else angle
    hip, ankle, mid, toe, end = LEGS[tag]
    bone(f'Leg.{tag}', hip, ankle, 'Rump')
    bone(f'Foot.{tag}', ankle, mid, f'Leg.{tag}', True)
    bone(f'Toe.{tag}', mid, toe, f'Foot.{tag}', True)
    bone(f'ToeTip.{tag}', toe, end, f'Toe.{tag}', True)
    at, n, up = EYES[tag]
    bone(f'Eye.{tag}', at, at + n * .07, 'Head', up=up)
    # The lid's pivot sits inside the skull, so scaling it to nothing hides the curve inside the head.
    bone(f'Lid.{tag}', at - n * .06, at - n * .06 + up * .05, 'Head', up=n)
    base, n = EARS[tag]
    bone(f'Ear.{tag}', base, base + n * .07, 'Head', up=FACE)
    at, n = CHEEKS[tag]
    bone(f'Cheek.{tag}', at, at + n * .07, 'Head', up=CROWN)
    for i, (root, tip, _) in enumerate(WHISKERS[tag], start=1):
        bone(f'Whisker.{tag}.{i}', root, tip, 'Head', up=CROWN)

bpy.ops.object.mode_set(mode='OBJECT')
for pose_bone in rig.pose.bones:
    pose_bone.rotation_mode = 'XYZ'
for _, tag in SIDES:
    ik = rig.pose.bones[f'Forearm.{tag}'].constraints.new('IK')
    ik.target = rig
    ik.subtarget = f'IK.Paw.{tag}'
    ik.chain_count = 2
    ik.pole_target = rig
    ik.pole_subtarget = f'Pole.Elbow.{tag}'
    ik.pole_angle = POLES[tag]
# The constraints must leave the rest pose where it was built.
bpy.context.view_layer.update()
for _, tag in SIDES:
    for name in (f'Forearm.{tag}', f'Paw.{tag}'):
        moved = (rig.pose.bones[name].head - armature.bones[name].head_local).length
        assert moved < 2e-3, f'{name} moved {moved:.4f} when its constraint was added'

body.parent = rig
modifier = body.modifiers.new('Armature', 'ARMATURE')
modifier.object = rig
# Where the head is, for the scripts that frame it: face_study.py matches its cameras to the face stills.
rig['head_centre'] = HEAD[:]
rig['head_radius'] = R
rig['head_face'], rig['head_crown'] = FACE[:], CROWN[:]

# ---------------------------------------------------------------- save and check the rest pose

# The lid is built at its shut shape. It stays hidden inside the head until a clip brings it out.
for _, tag in SIDES:
    rig.pose.bones[f'Lid.{tag}'].scale = (0, 0, 0)
bpy.context.view_layer.update()
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, 'otter-cove-rig.blend'))

common.stage(scene)
out = os.path.join(HERE, 'preview')
os.makedirs(out, exist_ok=True)
views = {
    'rest-game': ((0, -.05, .18), 3.4, 52, 18, 30),
    'rest-side': ((0, .08, .12), 3.2, 8, 0, 28),
    'rest-body': ((0, .55, .1), 3.0, 52, 18, 26),
    'rest-top': ((0, .3, .1), 4.2, 89, 90, 30),
}
for name, (target, distance, elevation, azimuth, fov) in views.items():
    common.render(scene, common.camera(scene, name, target, distance, elevation, azimuth, fov), os.path.join(out, name + '.png'))
print('Built', SKIN_VERTICES, 'skin vertices,', len(mesh.vertices), 'with fur,', len(armature.bones), 'bones')
