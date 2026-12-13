"""Colour variants of the otter albedo (same strokes, different named palettes).

usage: python3 paint_variants.py palettes.json OUT_DIR [variant ...]
Run inside the model pipeline folder (needs otter_sdf.py and bake_pos/bake_nrm/bake_valid.npy
from blender_prep.py).  Every variant is painted in one pass with the identical stroke layout,
so only the colours differ; the "classic_adult" palette reproduces the approved v3 texture.

Flat gouache-style albedo.

Large, flat, overlapping brush patches in a few close tones, painted directly on
the surface (every texel knows its 3D position).  No lighting, no fine fur.
"""
import json, os, sys, time
import numpy as np
from scipy.spatial import cKDTree
from scipy import ndimage
from PIL import Image
import otter_sdf as O

rng = np.random.default_rng(11)
t0 = time.time()
P = np.load("bake_pos.npy")
Nm = np.load("bake_nrm.npy")
valid = ndimage.binary_erosion(np.load("bake_valid.npy"), iterations=1)
TEX = P.shape[0]
rows, cols = np.nonzero(valid)
p = P[rows, cols].astype(np.float32)
n = Nm[rows, cols].astype(np.float32)
n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-6)
NT = len(p)


def ss(a, b, x):
    t = np.clip((x - a) / (b - a), 0.0, 1.0)
    return t * t * (3 - 2 * t)


def chunked(fn, arr, nmax=300000):
    outs = [fn(arr[i:i + nmax]) for i in range(0, len(arr), nmax)]
    return {k: np.concatenate([o[k] for o in outs]) for k in outs[0]}


d = chunked(O.parts, p)
x, y, z = p[:, 0], p[:, 1], p[:, 2]
ax = np.abs(x)
pm = O.mirror(p)

# ---- palettes ---------------------------------------------------------------
# Each variant gives four close tones (dark -> light) for every colour family, plus a
# seven-step face ramp (muzzle -> edge of the face mask) and the mouth ink colour.
FAMILIES = ["body", "dark", "nose", "head", "bib", "arm", "paw", "ear"]
cfg = json.load(open(sys.argv[1]))
OUT_DIR = sys.argv[2]
names = sys.argv[3:] or list(cfg["variants"])
os.makedirs(OUT_DIR, exist_ok=True)
NV = len(names)
PALA = np.zeros((NV, len(FAMILIES), 4, 3), np.float32)      # (variant, family, tone, rgb)
RAMP_C = np.zeros((NV, 7, 3), np.float32)
INK = np.zeros((NV, 3), np.float32)
for vi, name in enumerate(names):
    v = cfg["variants"][name]
    for fi, f in enumerate(FAMILIES):
        PALA[vi, fi] = np.float32(v["families"][f]) / 255.0
    RAMP_C[vi] = np.float32(v["face_ramp"]) / 255.0
    INK[vi] = np.float32(v["ink"]) / 255.0

# ---- which colour family each texel belongs to ----------------------------
fam = np.zeros(NT, np.int8)                             # body
sh, wr = np.float32(O.SHOULDER), np.float32(O.WRIST)
arm_t = ((pm - sh) @ (wr - sh)) / float(np.sum((wr - sh) ** 2))
on_arm = np.minimum(d["arm"], d["paw"]) < d["torso"]
paw_r = np.linalg.norm(pm - np.float32(O.PAW_C), axis=1)
fam[on_arm & (paw_r < 0.125)] = 1                       # mitten paws
fam[(d["flipper"] < np.minimum(d["torso"], d["tail"]) + 0.01) & (z < 0.2)] = 1   # feet
fam[(d["tail"] < d["torso"]) & (y > 0.47)] = 1          # tail tip
fam[d["ear"] < d["head"] + 0.004] = 1
is_nose = (d["nose"] < d["head"]) & (d["nose"] < 0.03)
fam[is_nose] = 4
base0 = fam == 0
is_ear = d["ear"] < d["head"] + 0.004

# one coherent face mask: a smooth field that is 0 at the muzzle and grows outwards
# over the cheeks towards crown, ears, neck and the back of the head
on_head = (d["head"] < d["torso"] + 0.03) & (z > 1.28)
mask = np.sqrt((x / 0.365) ** 2 + ((z - 1.60) / 0.275) ** 2) + 1.05 * ss(-0.24, 0.20, y) + 2.0 * ss(0.10, 0.28, y)
mask = np.where(on_head, mask, 3.0)
RAMP_X = np.float32([0.0, 0.50, 0.74, 0.90, 1.03, 1.16, 1.28])


def ramp(m):
    """mask value(s) -> colours, shape (variant, len(m), 3)"""
    return np.stack([[np.interp(m, RAMP_X, RAMP_C[vi, :, k]) for k in range(3)] for vi in range(NV)]
                    ).transpose(0, 2, 1).astype(np.float32)


in_mask = (mask < 1.28) & base0

# tone: lighter on top / front, darker low down; quantised into four flat tones
tone_v = 0.50 + 0.26 * n[:, 2] + 0.10 * (-n[:, 1]) - 0.22 * (1 - ss(0.05, 0.55, z)) + 0.10 * ss(0.9, 1.3, z) * base0
# painted separation between arm and body: a dark tone in the crease, a lighter arm face
# (rigged mesh: A-pose rest) the flank the relaxed arm rests on and the inner face of the
# arm are a tone darker, the outer face of the arm a little lighter
inner = n[:, 0] * -np.sign(x) * 0.67 - n[:, 2] * 0.74
crease = (~on_arm) & (O.rest_arm(p) < 0.012) & (z < 1.0) & base0
tone_v = tone_v + on_arm * (0.10 - 0.36 * ss(0.15, 0.75, inner)) - 0.34 * crease
tone_v = np.where(on_head & base0, 0.58, tone_v)   # brown part of the head: one calm tone
tone_v = np.where(is_nose, 0.30 + 0.45 * ss(0.2, 0.9, n[:, 2]), tone_v)


def quant(v):
    return np.clip(np.digitize(v, [0.30, 0.52, 0.74]), 0, 3)


# colour families (regions are fixed geometry; a palette decides whether they differ):
#   body, dark = feet + tail tip, nose, head = head outside the face mask,
#   bib = neck + upper chest (where real otters grizzle), arm = forelimbs, paw, ear
bib = np.maximum(ss(1.10, 1.20, z), ss(0.82, 0.95, z) * ss(0.08, -0.08, y)) > 0.5
paw_zone = (fam == 1) & on_arm
famn = np.zeros(NT, np.int8)
famn[fam == 1] = 1
famn[base0 & bib] = 4
famn[base0 & on_arm] = 5
famn[base0 & on_head] = 3
famn[paw_zone] = 6
famn[is_ear] = 7
famn[is_nose] = 2
fam = famn

T = PALA[:, fam, quant(tone_v)]                     # (variant, texel, rgb)
T[:, in_mask] = ramp(mask[in_mask])

# ---- stroke flow: downwards, fanning out from the nose on the head --------
flow = np.zeros_like(p)
flow[:] = (0, 0, -1)
flow[:, :2] += 0.3 * p[:, :2]
hd = p - np.float32([0.0, -0.42, 1.60])
hd /= np.maximum(np.linalg.norm(hd, axis=1, keepdims=True), 1e-5)
hd[:, 2] -= 0.5
w_h = on_head.astype(np.float32)[:, None]
flow = flow * (1 - w_h) + hd * w_h
arm_f = np.tile(wr - sh, (NT, 1)); arm_f[:, 0] *= np.sign(x)
flow[on_arm] = arm_f[on_arm]

tree = cKDTree(p)
img = T.copy()
label = is_nose.astype(np.int8) + 2 * is_ear.astype(np.int8)
print("setup %.1fs" % (time.time() - t0), "texels", NT)


def stroke(ci, idx, L, W, angle_sd, tone_sd):
    c, nn = p[ci], n[ci]
    f = flow[ci]
    t = f - (f @ nn) * nn
    if t @ t < 1e-6:
        t = np.cross(nn, np.float32([1, 0, 0]))
    t /= np.linalg.norm(t)
    b = np.cross(nn, t)
    a = rng.normal(0, angle_sd)
    t, b = np.cos(a) * t + np.sin(a) * b, -np.sin(a) * t + np.cos(a) * b
    rel = p[idx] - c
    u, v, w = rel @ t, rel @ b, rel @ nn
    Wi = W * rng.uniform(0.7, 1.25)
    Li = L * rng.uniform(0.65, 1.0)
    uu, vv = u / Li, v / Wi
    # blocky flat-brush footprint whose trailing end breaks into a ragged fringe
    ph = rng.uniform(0, 100, 2)
    fringe = (0.14 * np.sin(vv * 5.0 + ph[0]) + 0.06 * np.sin(vv * 11.0 + ph[1])) * ss(-0.3, 0.9, uu)
    e_ = np.abs(uu + fringe) ** 3 + np.abs(vv) ** 3
    al = 1 - ss(0.80, 1.0, e_)
    al = al * ss(0.05, 0.5, n[idx] @ nn) * (1 - ss(0.3 * L, 0.6 * L, np.abs(w))) * (label[idx] == label[ci])
    mi = mask[idx]
    if in_mask[ci]:
        # face strokes take their colour from the smooth mask and may not wander far across it
        mc = mask[ci] + rng.normal(0, 0.035)
        col = ramp(np.float32([mc]))[:, 0] * np.exp(rng.normal(0, 0.008))
        al = al * (1 - ss(0.16, 0.34, np.abs(mi - mask[ci])))
    else:
        tone = quant(tone_v[ci] + rng.normal(0, tone_sd * (0.35 if on_head[ci] else 1.0)))
        col = PALA[:, fam[ci], tone] * np.exp(rng.normal(0, 0.012))
        al = al * ss(1.02, 1.26, mi)                 # brown strokes stay out of the face
    img[:, idx] += (col[:, None, :] - img[:, idx]) * (0.94 * al)[None, :, None]


def paint_layer(count, L, W, angle_sd, tone_sd, subset=None):
    pool = np.arange(NT) if subset is None else np.nonzero(subset)[0]
    centers = rng.choice(pool, size=count, replace=True)
    batch = max(8, int(2.0e6 / max(1.0, NT * (L * 1.05) ** 2 * 0.45)))
    for b0 in range(0, count, batch):
        cs = centers[b0:b0 + batch]
        lists = tree.query_ball_point(p[cs], L * 1.05, return_sorted=False, workers=4)
        for ci, idx in zip(cs, lists):
            stroke(ci, np.fromiter(idx, dtype=np.int64, count=len(idx)), L, W, angle_sd, tone_sd)


headzone = on_head & ~is_nose
paint_layer(1000, 0.26, 0.15, 0.30, 0.16, subset=~on_head)
paint_layer(1400, 0.17, 0.10, 0.30, 0.14, subset=~on_head)
# head: broad layered strokes that follow the form, big ones first
paint_layer(450, 0.17, 0.10, 0.30, 0.10, subset=headzone)
paint_layer(900, 0.115, 0.07, 0.30, 0.10, subset=headzone)
paint_layer(700, 0.08, 0.05, 0.30, 0.10, subset=in_mask)
paint_layer(120, 0.05, 0.03, 0.5, 0.15, subset=is_nose)
paint_layer(300, 0.08, 0.04, 0.25, 0.03, subset=crease)
paint_layer(120, 0.05, 0.035, 0.4, 0.08, subset=is_ear)
print("strokes %.1fs" % (time.time() - t0))


# ---- small crisp face details ---------------------------------------------
def seg_dist(px, pz, a, b):
    a = np.float32(a); b = np.float32(b)
    ab = b - a
    t = np.clip(((px - a[0]) * ab[0] + (pz - a[1]) * ab[1]) / float(ab @ ab), 0, 1)
    return np.hypot(px - (a[0] + t * ab[0]), pz - (a[1] + t * ab[1]))


fz = (y < -0.25) & (ax < 0.2)
mouth_pts = [(0.0, 1.556), (0.0, 1.512), (0.024, 1.497), (0.046, 1.503)]
dm = np.full(NT, 9.0, np.float32)
for a, b in zip(mouth_pts[:-1], mouth_pts[1:]):
    dm = np.minimum(dm, seg_dist(ax, z, a, b))
mw = 0.95 * (1 - ss(0.0065, 0.011, dm)) * fz
img = img + (INK[:, None, :] - img) * mw[None, :, None]

img = np.clip(img, 0, 1)
_, (ir, ic) = ndimage.distance_transform_edt(~valid, return_indices=True)
for vi, name in enumerate(names):
    tex = np.zeros((TEX, TEX, 3), np.float32)
    tex[rows, cols] = img[vi]
    tex = tex[ir, ic]
    path = os.path.join(OUT_DIR, "otter_albedo_%s.png" % name)
    Image.fromarray((tex[::-1] * 255 + 0.5).astype(np.uint8)).save(path)
    print("wrote", path)
print("done %.1fs" % (time.time() - t0))
