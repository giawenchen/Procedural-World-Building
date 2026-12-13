"""Searching the seabed: a two-and-a-half-second loop, belly down with the head end lower.

The forepaws reach away from the chest and feel about, one after the other. The head follows them,
and the hind legs paddle in turn to hold the place. First pass.
"""
from clip import *  # noqa: F401,F403  (the channel names)
from clip import Clip

N = 60
BEATS = [(0, 'reach and feel, near paw'), (30, 'reach and feel, far paw')]
POSES = [0, 10, 20, 30, 40, 50]
VIEW = ((0, .1, 1.0), 4.8, 6, -12, 30)
LIFT = 1.0
clip = Clip('forage', N)
key, trail, blink, twitch = clip.key, clip.trail, clip.blink, clip.twitch

key(body_roll, (0, 182), (30, 177))
key(bob_pitch, (0, -31), (30, -35))
key(bob_heave, (8, .012), (38, -.012))
key(bob_yaw, (15, 3), (45, -3))

# The head looks down at the paws and from one to the other.
key(chest_lift, (0, -3), (30, -1))
key(neck_lift, *[(f, v - HEAD_CURL * .25) for f, v in ((0, -6), (18, -10), (40, -4))])
key(head_nod, *[(f, v - HEAD_CURL * .25) for f, v in ((2, -4), (20, -10), (42, 0))])
for channel, share in ((head_turn, .6), (neck_turn, .4)):
    key(channel, *[(f, v * share) for f, v in ((0, 4), (12, 20), (24, 16), (32, -6), (44, -20), (54, -14))])
key(head_tilt, (12, 5), (44, -5))
key(spine_lift, (0, -3), (30, -5))
key(hips_lift, (6, -6), (36, -10))

# Paws reach ahead of the chest; keep the rock bone short of the cream face.
key(rock_drop, (0, .12), (30, .13))
key(rock_fore, (0, .10), (30, .11))
for s, tag in SIDES:
    d = 0 if s > 0 else 30
    key(paw_up[tag], (d, -.01), (d + 8, .045), (d + 16, .025), (d + 24, -.02))
    key(paw_up[tag], (d + 11, .055), (d + 15, .055), sharp=True)
    key(paw_up[tag], (d + 13, .035))
    key(paw_fore[tag], (d, -.02), (d + 9, .04), (d + 24, -.025))
    key(paw_in[tag], (d, -.03 * s), (d + 10, .0), (d + 24, -.04 * s))
    # The hind flippers trail upward and paddle in turn, each bending from the ankle out to the toe tips.
    key(leg_in[tag], (0, 16))
    key(leg_lift[tag], (d + 4, 9), (d + 34, -7))
    trail(flipper[tag], [(d + 6, 12), (d + 36, -11)], 2, 1.3)
    key(foot_fan[tag], (d + 8, 1.18), (d + 38, .9))
    key(ear_back[tag], (0, 18))
trail(tail_lift, [(4, -12), (34, -18)], 3, 1.1)
trail(tail_swing, [(0, 9), (30, -9)], 4, 1.35)
twitch(22, 'L', 14)

clip.write()
