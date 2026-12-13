"""The form of the otter's head: a few rounded masses that melt into each other.

Distances are in head units (the skull is one unit to each side) from the middle of the skull, along
x (the otter's side), u (chin to crown) and f (out of the face, nose first). Angles are in degrees.

The numbers in FORM were fitted to the face stills in ref/ by fit_head.py, which uses the same
functions as build.py does, so what is fitted is exactly what gets built.
"""
import numpy as np

FORM = {
    # Skull: the big round mass. How far it reaches up and forward (it reaches 1 to each side),
    # how far it tips nose-down, and how boxy it is (2 is an ellipsoid; higher squares it off).
    # skull_power was 2.025 in the face-still fit. 2.25 squares the skull off a little, toward the wide bun
    # of the reference sheet, and flattens the front so the far eye stays in view when the head turns.
    'skull_ru': 0.82, 'skull_rf': 0.957, 'skull_tilt': -11.38, 'skull_power': 2.25,
    # Muzzle: the blunt mass in front of it that carries the nose and mouth.
    # The muzzle, bridge and pads sit about .15 of a unit further back than the face-still fit had them
    # (muzzle_f 0.635, bridge_f 0.513, pad_f 0.638). The reference sheet's face is nearly flat: a short
    # muzzle lets both eyes show beside the nose when the head is seen from an angle.
    'muzzle_u': -0.297, 'muzzle_f': 0.48, 'muzzle_rx': 0.728, 'muzzle_ru': 0.404, 'muzzle_rf': 0.639, 'muzzle_tilt': -9.542,
    'muzzle_power': 2.395,
    # Bridge: fills the slope from the forehead down onto the muzzle.
    'bridge_u': 0.093, 'bridge_f': 0.42, 'bridge_rx': 0.603, 'bridge_ru': 0.35, 'bridge_rf': 0.611, 'bridge_tilt': 26.129,
    # Whisker pad: a soft lobe on each side of the muzzle. pad_turn swings its back end outward.
    'pad_x': 0.459, 'pad_u': -0.373, 'pad_f': 0.50, 'pad_rx': 0.43, 'pad_ru': 0.436, 'pad_rf': 0.515, 'pad_tilt': -8.542, 'pad_turn': -2.587,
    # How crisply the masses meet; lower fills the creases between them.
    'crease': 9.105,
    # Where the marks sit: eyes and ears as directions from the middle of the skull (az: from the nose
    # round to the side; el: up toward the crown), nose and mouth as angles below straight out of the face.
    # Eyes, ears and nose are placed by hand from the owner's illustrated reference sheet, measured from
    # the front with the head one unit to each side: eyes half a unit out, level with the top of the nose.
    # (The face-still fit had them higher: eye_az 35.603, eye_el 19.281, ear_el 12.188, nose_down -15.652.)
    'eye_az': 30.15, 'eye_el': 5.52, 'ear_az': 96.513, 'ear_el': 6.0, 'nose_down': -22.5, 'mouth_down': 26.201,
}

# How large the dark marks are, in head units: the eye's half-width and half-height, how far its wide axis
# leans back from level (degrees), and the nose's half-width and half-height.
# All measured on the owner's illustrated reference sheet: the eye is a small upright oval about .16 of a
# unit across and .22 tall; the nose is as tall as it is wide, about .42 across, and its top sits just
# above the middle of the eyes.
# (Before that sheet: eye_wide 0.22, eye_tall 0.125, eye_slant 60.404, nose_wide 0.26, nose_tall 0.23.)
MARKS = {'eye_wide': 0.085, 'eye_tall': 0.118, 'eye_slant': 8.0, 'nose_wide': 0.20, 'nose_tall': 0.225}


def masses(form):
    """Each mass as centre (x, u, f), radii (x, u, f), tilt, turn, boxiness."""
    g = form.__getitem__
    pad = lambda s: ((s * g('pad_x'), g('pad_u'), g('pad_f')), (g('pad_rx'), g('pad_ru'), g('pad_rf')), g('pad_tilt'), s * g('pad_turn'), 2)
    return [
        ((0, 0, 0), (1.0, g('skull_ru'), g('skull_rf')), g('skull_tilt'), 0, g('skull_power')),
        ((0, g('muzzle_u'), g('muzzle_f')), (g('muzzle_rx'), g('muzzle_ru'), g('muzzle_rf')), g('muzzle_tilt'), 0, g('muzzle_power')),
        ((0, g('bridge_u'), g('bridge_f')), (g('bridge_rx'), g('bridge_ru'), g('bridge_rf')), g('bridge_tilt'), 0, 2),
        pad(1), pad(-1),
    ]


def size(points, form=FORM):
    """Below 1 inside the head, 1 on its surface, above 1 outside. points: (..., 3)."""
    points = np.asarray(points, float)
    each = []
    for (cx, cu, cf), (rx, ru, rf), tilt, turn, power in masses(form):
        dx, du, df = points[..., 0] - cx, points[..., 1] - cu, points[..., 2] - cf
        c, s = np.cos(np.radians(turn)), np.sin(np.radians(turn))
        dx, df = dx * c - df * s, dx * s + df * c
        c, s = np.cos(np.radians(tilt)), np.sin(np.radians(tilt))
        du, df = df * s + du * c, df * c - du * s
        each.append((np.abs(dx / rx) ** power + np.abs(du / ru) ** power + np.abs(df / rf) ** power + 1e-12) ** (1 / power))
    each = np.stack(each)
    nearest = each.min(axis=0)
    crease = form['crease']
    return nearest - np.log(np.exp(-crease * (each - nearest)).sum(axis=0)) / crease


def hit(origins, directions, form=FORM, far=3.2, step=.04):
    """Where rays first meet the surface. origins, directions: (N, 3). A ray that misses returns its nearest pass."""
    origins, directions = np.atleast_2d(np.asarray(origins, float)), np.atleast_2d(np.asarray(directions, float))
    t = np.arange(0, far, step)
    sizes = size(origins[:, None, :] + directions[:, None, :] * t[None, :, None], form)
    inside = sizes < 1
    first = inside.argmax(axis=1)
    found = inside.any(axis=1) & (first > 0)
    lo, hi = t[np.maximum(first - 1, 0)], t[first]
    for _ in range(18):
        mid = (lo + hi) / 2
        deep = size(origins + directions * mid[:, None], form) < 1
        lo, hi = np.where(deep, lo, mid), np.where(deep, mid, hi)
    at = np.where(found, (lo + hi) / 2, t[sizes.argmin(axis=1)])
    return origins + directions * at[:, None]


def toward(az, el, side=1):
    a, e = np.radians(az), np.radians(el)
    return np.array([side * np.sin(a) * np.cos(e), np.sin(e), np.cos(a) * np.cos(e)])


def out_of_face(down):
    a = np.radians(down)
    return np.array([0, -np.sin(a), np.cos(a)])


def muzzle_centre(form=FORM):
    return np.array([0, form['muzzle_u'], form['muzzle_f']])


def on_muzzle(x, down, form=FORM):
    """A point on the front of the muzzle: x to the side, and this many degrees below straight out of the face."""
    out = out_of_face(down)
    return hit(muzzle_centre(form) + np.array([x, 0, 0]) + out * 1.6, -out, form)[0]


def marks(form=FORM):
    """Where the nose, mouth, eyes and ears sit on the surface."""
    found = {'nose': on_muzzle(0, form['nose_down'], form), 'mouth': on_muzzle(0, form['mouth_down'], form)}
    for tag, side in (('L', 1), ('R', -1)):
        for part in ('eye', 'ear'):
            out = toward(form[part + '_az'], form[part + '_el'], side)
            found[f'{part} {tag}'] = hit(out * 2.4, -out, form)[0]
    return found


def normal(point, form=FORM):
    """Which way the surface faces at a point on it."""
    e = 1e-3
    slope = np.array([size(point + step, form) - size(point - step, form) for step in np.eye(3) * e])
    return slope / np.linalg.norm(slope)


def laid(centre, n, long, short, outline, form=FORM, count=48):
    """The edge of a mark laid onto the surface: outline(t) gives how far along `long` and `short` it reaches."""
    t = np.linspace(0, 2 * np.pi, count, endpoint=False)
    a, b = outline(t)
    flat = centre + np.outer(a, long) + np.outer(b, short)
    return hit(flat + n * .6, np.tile(-n, (count, 1)), form)


def eye_axes(side, form=FORM, marks=MARKS):
    """The eye's centre, the way it faces, and its long and short directions on the surface."""
    out = toward(form['eye_az'], form['eye_el'], side)
    centre = hit(out * 2.4, -out, form)[0]
    n = normal(centre, form)
    back = side * np.cross([0, 1, 0], n)        # round the head, away from the nose
    back /= np.linalg.norm(back)
    tall = np.cross(n, back)
    tall = tall if tall[1] > 0 else -tall
    a = np.radians(marks['eye_slant'])
    long = back * np.cos(a) + tall * np.sin(a)
    short = tall - long * (tall @ long)
    return centre, n, long, short / np.linalg.norm(short)


def eye_outline(side, form=FORM, marks=MARKS):
    centre, n, long, short = eye_axes(side, form, marks)
    return laid(centre, n, long, short, lambda t: (marks['eye_wide'] * np.cos(t), marks['eye_tall'] * np.sin(t)), form)


def nose_shape(wide, tall):
    """The outline of the nose: flat across the top, soft corners, a blunt point down toward the philtrum."""
    return lambda t: ((1 + .16 * np.sin(3 * t)) * wide * np.cos(t), (1 + .16 * np.sin(3 * t)) * tall * np.sin(t))


def nose_outline(form=FORM, marks=MARKS):
    centre = on_muzzle(0, form['nose_down'], form)
    n = normal(centre, form)
    up = np.array([0, 1, 0]) - n * n[1]
    return laid(centre, n, np.array([1.0, 0, 0]), up / np.linalg.norm(up), nose_shape(marks['nose_wide'], marks['nose_tall']), form)
