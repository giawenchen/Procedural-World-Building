"""Fit the form of the head to the ten face stills in ref/big, all at once.

Two things are read off each still:
  - marks: where the nose, mouth, eyes and ears are, picked by eye (pixels);
  - outline: where the cream head ends against open water, found from the colours. Edges against the
    body, the rock or a dark mark are left out, because the head may carry on behind those.
Then one head (head_form.FORM) and ten cameras are adjusted together until, in every still, the
head's marks fall on the picked marks and its silhouette runs along the outline.

Run: Blender -b -P fit_head.py            writes head-fit.json and preview/face-study/outline-*.png
     Blender -b -P fit_head.py -- write   also writes the fitted numbers into head_form.py
Then run build.py and face_study.py to see the result beside the stills.

Each run starts from the numbers in head_form.py and is held loosely to them, so parts no still shows
(the underside, the back of the head against the body) stay where they were.
"""
import json
import os
import re
import sys
from collections import deque

import bpy
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import common  # noqa: E402
import head_form  # noqa: E402

# still: a first guess at the camera (yaw, pitch, roll), whether it is on the surface, and the marks.
#   yaw: 0 looks straight into the face, + swings the camera to the otter's +X (left) side
#   pitch: + raises the camera toward the crown
#   roll: + turns the head counter-clockwise in the picture
STILLS = {
    '01': ((-4, -12, 17), False, {'nose': (405, 402), 'mouth': (415, 462), 'eye L': (313, 383), 'eye R': (460, 335), 'ear R': (530, 360)}),
    '02': ((-70, -8, 0), False, {'nose': (132, 362), 'mouth': (163, 463), 'eye R': (268, 262), 'ear R': (470, 285)}),
    '03': ((32, -5, 30), False, {'nose': (445, 312), 'mouth': (468, 405), 'eye L': (255, 292), 'ear L': (120, 415)}),
    '04': ((-70, -10, -11), False, {'nose': (170, 315), 'mouth': (172, 412), 'eye R': (335, 240), 'ear R': (525, 305)}),
    '05': ((0, 30, -3), False, {'nose': (355, 522), 'mouth': (345, 578), 'eye L': (228, 385), 'eye R': (478, 385), 'ear R': (545, 262)}),
    '06': ((60, 15, -45), False, {'nose': (385, 505), 'eye L': (305, 370), 'ear L': (140, 245)}),
    '07': ((-115, 0, 34), False, {'ear R': (292, 272)}),
    '08': ((40, 10, 75), True, {'nose': (300, 170), 'mouth': (388, 232), 'eye L': (140, 300), 'ear L': (118, 510)}),
    '09': ((30, 15, 70), True, {'nose': (310, 245), 'mouth': (380, 300), 'eye L': (145, 340), 'ear L': (100, 520)}),
    '10': ((-70, 35, -36), True, {'nose': (135, 255), 'eye R': (295, 322), 'ear R': (458, 503)}),
}
OUTLINE_POINTS = 90     # per still
MARK_WEIGHT = 2.0       # a mark counts for this many outline points
HOLD = .01              # how strongly the form is held to where it started, so unseen parts do not drift

# For each kind of number: how far it is nudged to feel its effect, how far it may reasonably move, and its limits.
KINDS = {'place': (.01, .3, -2.0, 2.0), 'radius': (.01, .3, .15, 1.6), 'angle': (1.0, 20.0, -180, 180),
         'power': (.05, .5, 2.0, 3.2), 'crease': (.3, 5.0, 5.0, 25.0)}


def kind(key):
    if key == 'crease':
        return 'crease'
    if key.endswith('power'):
        return 'power'
    if key.endswith(('tilt', 'turn', '_az', '_el', '_down')):
        return 'angle'
    return 'radius' if key.split('_')[1].startswith('r') else 'place'


# ---------------------------------------------------------------- reading the stills

def read(name):
    image = bpy.data.images.load(os.path.join(HERE, 'ref', 'big', f'face-ref-{name}.png'))
    width, height = image.size
    pixels = np.empty(width * height * 4, np.float32)
    image.pixels.foreach_get(pixels)
    bpy.data.images.remove(image)
    return pixels.reshape(height, width, 4)[::-1, :, :3]        # top row first


def grow(mask, reach):
    """Every pixel within `reach` of the mask."""
    out = mask.copy()
    for dy in range(-reach, reach + 1):
        for dx in range(-reach, reach + 1):
            if dx * dx + dy * dy <= reach * reach:
                moved = np.zeros_like(mask)
                moved[max(dy, 0):mask.shape[0] + min(dy, 0), max(dx, 0):mask.shape[1] + min(dx, 0)] = \
                    mask[max(-dy, 0):mask.shape[0] + min(-dy, 0), max(-dx, 0):mask.shape[1] + min(-dx, 0)]
                out |= moved
    return out


def flood(mask, seeds):
    """The part of the mask joined to the seed pixels."""
    seen = np.zeros_like(mask)
    queue = deque((y, x) for y, x in seeds if mask[y, x])
    for y, x in queue:
        seen[y, x] = True
    while queue:
        y, x = queue.popleft()
        for ny, nx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
            if 0 <= ny < mask.shape[0] and 0 <= nx < mask.shape[1] and mask[ny, nx] and not seen[ny, nx]:
                seen[ny, nx] = True
                queue.append((ny, nx))
    return seen


def outline(name, surface, marks):
    """Pixels along the edge of the cream head where it stands against open water."""
    rgb = read(name)[::2, ::2]          # half size is plenty and keeps the flood fills quick
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    bright = rgb.max(axis=2)
    if surface:     # tan head on sage water
        cream = r + g + b > 1.95
        water = ~cream & (bright > .42) & (r + g + b < 1.85)
    else:           # pale head in teal water
        warmth = r - (g + b) / 2
        cream = (warmth > -.1) & (bright > .62)
        water = (warmth < -.14) & (bright > .45)
    cream = grow(~grow(~cream, 2), 2)       # drop whisker tips and specks
    water = grow(~grow(~water, 4), 4)       # and the thin in-between band around every dark mark, which is not water
    # The head is the cream that the marks sit in or beside.
    seeds = set()
    for x, y in marks.values():
        near = np.argwhere(cream[max(y // 2 - 12, 0):y // 2 + 13, max(x // 2 - 12, 0):x // 2 + 13])
        seeds.update((int(py) + max(y // 2 - 12, 0), int(px) + max(x // 2 - 12, 0)) for py, px in near[:: max(len(near) // 8, 1)])
    head = flood(cream, seeds)
    h, w = head.shape
    border = [(y, x) for y in range(h) for x in (0, w - 1)] + [(y, x) for x in range(w) for y in (0, h - 1)]
    head = ~flood(~head, border)            # fill the eyes, nose and whiskers
    edge = head & grow(~head, 1) & grow(water, 4)
    points = np.argwhere(edge)
    middle = points.mean(axis=0)
    points = points[np.argsort(np.arctan2(points[:, 0] - middle[0], points[:, 1] - middle[1]))]
    points = points[np.linspace(0, len(points) - 1, min(OUTLINE_POINTS, len(points))).astype(int)]
    return points[:, ::-1] * 2.0 + 1.0, rgb.shape[:2]      # (x, y) in full-size pixels


FACING = {'01', '03', '05', '08', '09'}      # stills that see the nose whole, not in profile
ODD_EYES = {'01'}                           # the eyes in this still are far smaller than in the other nine
# The owner asked for the smaller eye of still 01, with less black. So the eye's size is set by hand in
# head_form.MARKS and this fit only reports what the other nine stills measure; it still fits the slant.
KEPT_BY_HAND = {'eye_wide', 'eye_tall'}


def blob(rgb, mark, surface, thin=4, reach=120):
    """The dark shape under a mark: its middle (x, y) and its spread (a 2x2 covariance, pixels squared)."""
    x0, y0 = max(int(mark[0]) - reach, 0), max(int(mark[1]) - reach, 0)
    dark = rgb[y0:int(mark[1]) + reach, x0:int(mark[0]) + reach].max(axis=2) < (.47 if surface else .55)
    dark = grow(~grow(~dark, thin), thin)       # drop the mouth line and whiskers that run into a mark
    found = np.argwhere(dark)
    if not len(found):
        return None
    seed = found[np.argmin(((found - (mark[1] - y0, mark[0] - x0)) ** 2).sum(axis=1))]
    if ((seed - (mark[1] - y0, mark[0] - x0)) ** 2).sum() > 30 ** 2:
        return None
    shape = flood(dark, [tuple(seed)])
    h, w = shape.shape
    border = [(y, x) for y in range(h) for x in (0, w - 1)] + [(y, x) for x in range(w) for y in (0, h - 1)]
    if any(shape[y, x] for y, x in border):     # it runs out of the window: joined to the body, not a mark
        return None
    shape = ~flood(~shape, border)              # fill the glint
    points = np.argwhere(shape)[:, ::-1] + (x0, y0)
    return points.mean(axis=0), np.cov(points.T)


def spread_of(polygon):
    """The same 2x2 covariance for the inside of a polygon given by its corners."""
    x, y = polygon[:, 0] - polygon[:, 0].mean(), polygon[:, 1] - polygon[:, 1].mean()
    xn, yn = np.roll(x, -1), np.roll(y, -1)
    cross = x * yn - xn * y
    area = cross.sum() / 2
    cx, cy = ((x + xn) * cross).sum() / (6 * area), ((y + yn) * cross).sum() / (6 * area)
    xx = ((x * x + x * xn + xn * xn) * cross).sum() / (12 * area) - cx * cx
    yy = ((y * y + y * yn + yn * yn) * cross).sum() / (12 * area) - cy * cy
    xy = ((x * yn + 2 * x * y + 2 * xn * yn + xn * y) * cross).sum() / (24 * area) - cx * cy
    return np.array([[xx, xy], [xy, yy]])


# ---------------------------------------------------------------- the camera

# The head's own axes (side, crown, face) as they lie in the world. They are a left-handed set there,
# so the camera is worked out in the world and brought back, to match what face_study.py renders.
FRAME = np.array([(1, 0, 0), tuple(common.CROWN), tuple(common.FACE)], float)      # rows: x, u, f


def axes(yaw, pitch, roll):
    """The camera's right, up and toward-the-camera directions, in the head's own frame (x, u, f)."""
    y, p, r = np.radians([yaw, pitch, roll])
    away = np.array([np.sin(y) * np.cos(p), np.sin(p), np.cos(y) * np.cos(p)]) @ FRAME
    right = np.cross(-away, FRAME[1])
    right /= np.linalg.norm(right)
    up = np.cross(right, -away)
    right, up = right * np.cos(r) - up * np.sin(r), up * np.cos(r) + right * np.sin(r)
    return FRAME @ right, FRAME @ up, FRAME @ away


DEPTHS = np.linspace(-2.6, 2.6, 40)


def graze(camera, pixels, height, form):
    """For the line of sight through each pixel: the smallest head 'size' it passes through (1 = just touching)."""
    yaw, pitch, roll, cx, cy, share = camera
    right, up, away = axes(yaw, pitch, roll)
    scale = share * height
    a, b = (pixels[:, 0] - cx) / scale, -(pixels[:, 1] - cy) / scale
    start = a[:, None] * right + b[:, None] * up
    sizes = head_form.size(start[:, None, :] + DEPTHS[None, :, None] * away, form)
    depth, least, reach = DEPTHS[sizes.argmin(axis=1)], sizes.min(axis=1), DEPTHS[1] - DEPTHS[0]
    # Close in on the lowest point along each line by fitting a curve through three samples, twice over.
    for reach in (reach, reach / 6, reach / 40):
        before, here, after = (head_form.size(start + (depth + d)[:, None] * away, form) for d in (-reach, 0, reach))
        bend = np.maximum(before - 2 * here + after, 1e-9)
        shift = np.clip((before - after) / (2 * bend), -1, 1)
        depth, least = depth + shift * reach, here - bend * shift ** 2 / 2
    return least


def project(camera, points, height):
    yaw, pitch, roll, cx, cy, share = camera
    right, up, _ = axes(yaw, pitch, roll)
    scale = share * height
    return np.stack([cx + scale * points @ right, cy - scale * points @ up], axis=1)


# ---------------------------------------------------------------- the fit

names = list(STILLS)
sizes, outlines, picked = {}, {}, {}
blobs = {}
for name, (_, surface, marks) in STILLS.items():
    outlines[name], half = outline(name, surface, marks)
    sizes[name] = (half[1] * 2, half[0] * 2)
    # An eye or a nose is a dark shape; its middle is a better mark than a point picked by eye.
    rgb = read(name)
    for mark in list(marks):
        if mark.startswith('eye') or (mark == 'nose' and name in FACING):
            shape = blob(rgb, marks[mark], surface, thin=8 if mark == 'nose' else 4)
            if shape is not None:
                marks[mark] = tuple(float(c) for c in shape[0])
                blobs[(name, mark)] = shape[1]
    picked[name] = (list(marks), np.array(list(marks.values()), float))
    print(f'still {name}: {len(outlines[name])} outline points', flush=True)
    # Save what was read off the still, to check it by eye: outline in red, marks in yellow.
    shown = read(name).copy()
    for points, colour, half_size in ((outlines[name], (1, 0, 0), 3), (picked[name][1], (1, .9, 0), 6)):
        for x, y in points.astype(int):
            shown[max(y - half_size, 0):y + half_size + 1, max(x - half_size, 0):x + half_size + 1] = colour
    debug = bpy.data.images.new('read ' + name, shown.shape[1], shown.shape[0])
    debug.pixels.foreach_set(np.concatenate([shown[::-1], np.ones(shown.shape[:2] + (1,), np.float32)], axis=2).ravel())
    debug.filepath_raw, debug.file_format = os.path.join(HERE, 'preview', 'face-study', f'outline-{name}.png'), 'PNG'
    debug.save()

keys = list(head_form.FORM)
start = np.array([head_form.FORM[k] for k in keys], float)
nudge = np.array([KINDS[kind(k)][0] for k in keys])
spread = np.array([KINDS[kind(k)][1] for k in keys])
low = np.array([KINDS[kind(k)][2] for k in keys])
high = np.array([KINDS[kind(k)][3] for k in keys])
CAMERA_NUDGE = np.array([.5, .5, .5, 1.0, 1.0, .002])


def form_of(values):
    return dict(zip(keys, np.clip(values, low, high)))


def misses(form, where, name, camera):
    """How far this still is from agreeing with the head, as one list: marks first, then outline."""
    width, height = sizes[name]
    mark_names, mark_pixels = picked[name]
    seen = project(camera, np.array([where[m] for m in mark_names]), height)
    off = (seen - mark_pixels) / (camera[5] * height)       # in head units
    return np.concatenate([off.ravel() * MARK_WEIGHT, graze(camera, outlines[name], height, form) - 1])


def first_camera(name):
    """A starting camera: the guess, placed and sized so the head roughly covers the outline."""
    width, height = sizes[name]
    points = outlines[name]
    middle, reach = points.mean(axis=0), np.abs(points - points.mean(axis=0)).max()
    return np.array([*STILLS[name][0], middle[0], middle[1], reach / height / 1.15])


def nudged(residual, steps):
    """Slopes of a residual, measured by nudging each number in turn."""
    def slopes(values, now):
        return np.stack([(residual(values + np.eye(len(values))[i] * steps[i]) - now) / steps[i] for i in range(len(values))], axis=1)
    return slopes


def settle(residual, slopes_of, values, rounds, label=''):
    """Levenberg–Marquardt."""
    damp, calm = 1e-2, 0
    now = residual(values)
    for round_ in range(rounds):
        slopes = slopes_of(values, now)
        normal = slopes.T @ slopes
        for _ in range(8):
            move = np.linalg.solve(normal + damp * np.diag(np.diag(normal) + 1e-9), -slopes.T @ now)
            trial = residual(values + move)
            if trial @ trial < now @ now:
                gain = 1 - (trial @ trial) / (now @ now)
                values, now, damp = values + move, trial, max(damp * .4, 1e-6)
                break
            damp *= 5
        else:
            break
        if label and round_ % 5 == 0:
            print(f'{label} round {round_}: {np.sqrt(now @ now / len(now)):.4f}', flush=True)
        calm = calm + 1 if gain < 1e-4 else 0
        if calm == 4:
            break
    return values


# First each camera alone against the starting head, from a few different turns so none settles the wrong way round.
cameras = {}
start_form = form_of(start)
start_marks = head_form.marks(start_form)
for name in names:
    best = None
    alone = lambda c: misses(start_form, start_marks, name, c)
    for dyaw in (0, -30, 30):
        for dpitch in (0, -20, 20):
            guess = first_camera(name) + np.array([dyaw, dpitch, 0, 0, 0, 0])
            found = settle(alone, nudged(alone, CAMERA_NUDGE), guess, 30)
            score = float(np.sqrt(np.mean(alone(found) ** 2)))
            if abs(found[1]) < 88 and (best is None or score < best[0]):
                best = (score, found)
    cameras[name] = best[1]
    print(f'still {name} alone: off by {best[0]:.3f}  camera {np.round(best[1][:3])}', flush=True)

FORMS = len(keys)
spans, at = {}, 0       # which stretch of the long list of misses belongs to each still
for name in names:
    count = len(picked[name][0]) * 2 + len(outlines[name])
    spans[name] = (at, at + count)
    at += count
HELD = np.sqrt(OUTLINE_POINTS * len(names)) * HOLD


def everything(values):
    form = form_of(values[:FORMS])
    where = head_form.marks(form)
    parts = [misses(form, where, name, values[FORMS + 6 * i:FORMS + 6 * i + 6]) for i, name in enumerate(names)]
    return np.concatenate(parts + [(values[:FORMS] - start) / spread * HELD])


def every_slope(values, now):
    """A change to the form moves every still; a change to one camera moves only its own."""
    slopes = np.zeros((len(now), len(values)))
    for i in range(FORMS):
        moved = values.copy()
        moved[i] += nudge[i]
        slopes[:, i] = (everything(moved) - now) / nudge[i]
    form = form_of(values[:FORMS])
    where = head_form.marks(form)
    for n, name in enumerate(names):
        a, b = spans[name]
        camera = values[FORMS + 6 * n:FORMS + 6 * n + 6]
        for i in range(6):
            moved = camera.copy()
            moved[i] += CAMERA_NUDGE[i]
            slopes[a:b, FORMS + 6 * n + i] = (misses(form, where, name, moved) - now[a:b]) / CAMERA_NUDGE[i]
    return slopes


values = np.concatenate([start] + [cameras[name] for name in names])
print(f'before: {np.sqrt(np.mean(everything(values) ** 2)):.4f}', flush=True)
values = settle(everything, every_slope, values, 80, 'all together')
form = form_of(values[:FORMS])
where = head_form.marks(form)

# Then the size and slant of the eyes, with the head and cameras held: the spread of the laid-on eye,
# seen through each still's camera, against the spread of the dark shape in that still. The nose is left
# as set by hand, because in most stills its dark shape runs into the mouth line.
mark_keys = [k for k in head_form.MARKS if k.startswith('eye')]
shapes = [(name, mark) for (name, mark) in blobs if mark.startswith('eye') and name not in ODD_EYES]


def shape_misses(numbers):
    marks = {**head_form.MARKS, **dict(zip(mark_keys, numbers))}
    edges = {'eye L': head_form.eye_outline(1, form, marks), 'eye R': head_form.eye_outline(-1, form, marks)}
    out = []
    for name, mark in shapes:
        i = names.index(name)
        camera = values[FORMS + 6 * i:FORMS + 6 * i + 6]
        unit = (camera[5] * sizes[name][1]) ** 2
        gap = (spread_of(project(camera, edges[mark], sizes[name][1])) - blobs[(name, mark)]) / unit
        out += [gap[0, 0], gap[0, 1] * 2 ** .5, gap[1, 1]]
    return np.array(out) / .05


numbers = np.array([head_form.MARKS[k] for k in mark_keys], float)
print(f'eye shape before: {np.sqrt(np.mean(shape_misses(numbers) ** 2)):.3f}', flush=True)
numbers = settle(shape_misses, nudged(shape_misses, np.array([.01, .01, 2.0])), numbers, 40)
print(f'eye shape after:  {np.sqrt(np.mean(shape_misses(numbers) ** 2)):.3f}  from {len(shapes)} eyes', flush=True)

measured = {k: round(float(v), 3) for k, v in zip(mark_keys, numbers)}
print('eye as measured in the nine stills:', measured, '- size kept by hand:', {k: head_form.MARKS[k] for k in sorted(KEPT_BY_HAND)}, flush=True)
report = {'marks': {**head_form.MARKS, **{k: v for k, v in measured.items() if k not in KEPT_BY_HAND}}, 'form': {k: round(float(v), 3) for k, v in form.items()}, 'stills': {}}
print('\nstill   yaw pitch  roll   marks off (head units)   outline off (share of head size)')
for i, name in enumerate(names):
    camera = values[FORMS + 6 * i:FORMS + 6 * i + 6]
    width, height = sizes[name]
    off = misses(form, where, name, camera)
    count = len(picked[name][0]) * 2
    marks_off = float(np.sqrt(np.mean((off[:count] / MARK_WEIGHT).reshape(-1, 2) ** 2) * 2))
    outline_off = float(np.sqrt(np.mean(off[count:] ** 2)))
    print(f'{name}    {camera[0]:5.0f} {camera[1]:5.0f} {camera[2]:5.0f}   {marks_off:.3f}                    {outline_off:.3f}')
    report['stills'][name] = {'yaw': float(camera[0]), 'pitch': float(camera[1]), 'roll': float(camera[2]),
                              'centre': [float(camera[3] / width), float(camera[4] / height)], 'share': float(camera[5]),
                              'marks_off': marks_off, 'outline_off': outline_off,
                              'outline': outlines[name].tolist(), 'marks': STILLS[name][2]}
with open(os.path.join(HERE, 'head-fit.json'), 'w') as handle:
    json.dump(report, handle, indent=1)

print('\nFORM = {')
for k in keys:
    print(f"    '{k}': {report['form'][k]},")
print('}')
print('MARKS =', report['marks'])

if 'write' in sys.argv:
    with open(head_form.__file__) as handle:
        source = handle.read()
    for key, value in {**report['form'], **report['marks']}.items():
        source, count = re.subn(rf"'{key}': [-.\d]+", f"'{key}': {value}", source)
        assert count == 1, key
    with open(head_form.__file__, 'w') as handle:
        handle.write(source)
    print('Wrote the fitted numbers into head_form.py')


def radii(cov, unit):
    """Half-length, half-width (head units) and the tilt of the long axis in the picture (degrees)."""
    lengths, turns = np.linalg.eigh(cov)
    return 2 * np.sqrt(lengths[1]) / unit, 2 * np.sqrt(lengths[0]) / unit, np.degrees(np.arctan2(-turns[1, 1], turns[0, 1])) % 180


print('\ndark shape      still: long  short  tilt     model: long  short  tilt   (half-sizes in head units, tilt in the picture)')
fitted = report['marks']
edges = {'nose': head_form.nose_outline(form, fitted), 'eye L': head_form.eye_outline(1, form, fitted),
         'eye R': head_form.eye_outline(-1, form, fitted)}
for name, mark in blobs:
    i = names.index(name)
    camera = values[FORMS + 6 * i:FORMS + 6 * i + 6]
    unit = camera[5] * sizes[name][1]
    a, b = radii(blobs[(name, mark)], unit), radii(spread_of(project(camera, edges[mark], sizes[name][1])), unit)
    print(f'{name} {mark:6}       {a[0]:.2f}  {a[1]:.2f}  {a[2]:4.0f}            {b[0]:.2f}  {b[1]:.2f}  {b[2]:4.0f}')
