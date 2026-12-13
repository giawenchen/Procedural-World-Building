"""Signed-distance description of the sea otter character.

Pure numpy so it runs both in system Python (meshing, texture painting)
and inside Blender's Python (skin weights, feature placement).
Axes: +Z up, the otter faces -Y, ground plane at z = 0.
"""
import numpy as np

F = np.float32


def _v(*a):
    return np.array(a, dtype=F)


def ell(p, c, r):
    c = _v(*c)
    r = _v(*r)
    q = (p - c) / r
    k0 = np.sqrt((q * q).sum(-1))
    q2 = q / r
    k1 = np.sqrt((q2 * q2).sum(-1))
    return k0 * (k0 - 1.0) / np.maximum(k1, 1e-6)


def rcone(p, a, b, r1, r2, flat=1.0):
    """Round cone from a (radius r1) to b (radius r2); `flat` squashes it in Z."""
    a = _v(*a)
    b = _v(*b)
    if flat != 1.0:
        zc = 0.5 * (a[2] + b[2])
        p = p.copy()
        p[..., 2] = zc + (p[..., 2] - zc) / flat
        a = a.copy(); b = b.copy()
        a[2] = zc + (a[2] - zc) / flat
        b[2] = zc + (b[2] - zc) / flat
    ba = b - a
    l2 = float(ba @ ba)
    rr = r1 - r2
    a2 = l2 - rr * rr
    il2 = 1.0 / l2
    pa = p - a
    y = pa @ ba
    z = y - l2
    w = pa * l2 - ba * y[..., None]
    x2 = (w * w).sum(-1)
    y2 = y * y * l2
    z2 = z * z * l2
    k = np.sign(rr) * rr * rr * x2
    d1 = np.sqrt(x2 + z2) * il2 - r2
    d2 = np.sqrt(x2 + y2) * il2 - r1
    d3 = (np.sqrt(x2 * a2 * il2) + y * rr) * il2 - r1
    d = np.where(np.sign(z) * a2 * z2 > k, d1, np.where(np.sign(y) * a2 * y2 < k, d2, d3))
    return d * min(flat, 1.0)


def smin(a, b, k):
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0.0, 1.0)
    return b + (a - b) * h - k * h * (1.0 - h)


def smax(a, b, k):
    return -smin(-a, -b, k)


def mirror(p):
    q = p.copy()
    q[..., 0] = np.abs(q[..., 0])
    return q


# ---- key landmarks shared with rigging / painting -------------------------
HEAD_C = (0.0, -0.01, 1.60)
HEAD_R = (0.375, 0.345, 0.29)
EYE_X, EYE_Z = 0.165, 1.675
NOSE_C = (0.0, -0.43, 1.62)
# rest pose is an A-pose so the arms are free limbs; REST_* is the approved relaxed pose
SHOULDER = (0.30, 0.0, 1.13)
ELBOW = (0.505, 0.0, 0.955)
WRIST = (0.660, -0.02, 0.805)
PAW_C = (0.698, -0.03, 0.768)
PAW_TIP = (0.765, -0.045, 0.705)
REST_SHOULDER = (0.295, 0.0, 1.12)
REST_ELBOW = (0.475, 0.015, 0.915)
REST_WRIST = (0.455, -0.135, 0.745)
REST_PAW_C = (0.445, -0.170, 0.705)
HEEL = (0.29, 0.02, 0.085)
TOE = (0.29, -0.34, 0.085)
TAIL_A = (0.0, 0.28, 0.30)
TAIL_B = (0.0, 0.56, 0.22)


def parts(p):
    """Distances of the individual part groups (not yet clipped by the ground)."""
    p = np.asarray(p, dtype=F)
    m = mirror(p)

    belly = ell(p, (0.0, -0.01, 0.52), (0.445, 0.39, 0.46))
    chest = ell(p, (0.0, 0.00, 1.02), (0.335, 0.30, 0.36))
    torso = smin(belly, chest, 0.16)
    neck = ell(p, (0.0, 0.0, 1.30), (0.30, 0.275, 0.20))
    torso = smin(torso, neck, 0.10)
    leg = ell(m, (0.24, -0.04, 0.20), (0.20, 0.21, 0.20))
    torso = smin(torso, leg, 0.08)

    head = ell(p, HEAD_C, HEAD_R)
    muzzle = ell(p, (0.0, -0.265, 1.555), (0.195, 0.155, 0.125))
    head = smin(head, muzzle, 0.07)

    nose = ell(p, (0.0, -0.405, 1.618), (0.088, 0.055, 0.062))
    ear = ell(m, (0.365, 0.03, 1.675), (0.062, 0.042, 0.066))

    uarm = rcone(m, SHOULDER, ELBOW, 0.150, 0.122)
    farm = rcone(m, ELBOW, WRIST, 0.122, 0.098)
    arm = smin(uarm, farm, 0.05)
    paw = ell(m, PAW_C, (0.108, 0.114, 0.108))

    flipper = ell(m, (0.29, -0.15, 0.085), (0.205, 0.255, 0.088))
    tail = rcone(p, TAIL_A, TAIL_B, 0.165, 0.128, flat=0.85)

    return dict(torso=torso, head=head, nose=nose, ear=ear, arm=arm, paw=paw,
                flipper=flipper, tail=tail, uarm=uarm, farm=farm)


def rough(p):
    """Small high-frequency wobble: gives the silhouette a ragged, painted edge."""
    x, y, z = p[..., 0], p[..., 1], p[..., 2]
    a = np.sin(83 * x + 2.9 * np.sin(47 * z)) * np.sin(71 * y + 2.3 * np.sin(53 * x)) * np.sin(89 * z + 2.7 * np.sin(61 * y))
    b = np.sin(151 * x + 1.7 * z * 40) * np.sin(139 * y - 60 * x) * np.sin(163 * z + 50 * y)
    return 0.0085 * a + 0.004 * b


def combine(d, ground_z):
    body = smin(d["torso"], d["head"], 0.085)
    body = smin(body, d["tail"], 0.06)
    body = smin(body, d["flipper"], 0.035)
    # upper arm melts into the shoulder, forearm and paw just rest on the belly
    body = smin(body, d["uarm"], 0.075)
    limb = smin(d["farm"], d["paw"], 0.045)
    body = smin(body, limb, 0.012)
    body = smin(body, d["ear"], 0.02)
    return body


def sdf(p):
    p = np.asarray(p, dtype=F)
    d = parts(p)
    body = combine(d, None)
    body = smin(body, d["nose"], 0.012)
    return smax(body, -p[..., 2], 0.02)


def sdf_chunked(p, n=400000):
    out = np.empty(len(p), dtype=F)
    for i in range(0, len(p), n):
        out[i:i + n] = sdf(p[i:i + n])
    return out


# a few short cream whiskers (right side, mirrored): (x, z, sweep_out, sweep_down, length)
WHISKERS = [
    (0.105, 1.585, 1.00, -0.12, 0.15),
    (0.125, 1.553, 0.95, -0.38, 0.16),
    (0.100, 1.525, 0.80, -0.62, 0.13),
]


def rest_arm(p):
    """Where the arm lies against the body in the approved relaxed pose (for painted shading)."""
    m = mirror(np.asarray(p, dtype=F))
    d = smin(rcone(m, REST_SHOULDER, REST_ELBOW, 0.150, 0.122), rcone(m, REST_ELBOW, REST_WRIST, 0.122, 0.098), 0.05)
    return smin(d, ell(m, REST_PAW_C, (0.108, 0.114, 0.108)), 0.045)
