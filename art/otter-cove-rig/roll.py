"""The surface roll: from floating on the back, once around the long axis, back to floating.

It starts and ends on the first pose of the floating idle, so the two clips join. The belly-down
glide around frame 30 is the pose a later dive can leave from.

The head does not turn with the body like a log. It looks into the roll first, stays up facing the
camera side while the body turns under it, ducks through quickly, and comes up ahead of the body.
"""
from clip import *  # noqa: F401,F403  (the channel names)
from clip import Clip
import idle_float

END = 84
BELLY_DOWN = 30
BEATS = [(0, 'notice and wind up'), (10, 'roll onto the belly'), (26, 'glide, belly down'), (34, 'duck and roll up'), (50, 'splash down and settle'), (74, 'rest')]
POSES = [0, 9, 14, 18, 22, 28, 33, 38, 42, 46, 50, 56, 62, 70, 84]
clip = Clip('roll', END, loop=False, ends=idle_float.clip.pose(0))
key, trail, blink, twitch = clip.key, clip.trail, clip.blink, clip.twitch

# The roll itself: wind back, drive, slow through the belly-down glide, drive again, overshoot, settle.
key(body_roll, (0, 0), (5, -6), (9, -11), (12, 2), (15, 45), (18, 98), (22, 152), (26, 184), (30, 198), (34, 212),
    (38, 255), (42, 308), (46, 350), (50, 372), (57, 355), (65, 362), (74, 360), (END, 360))

# The head against the body: + ahead of the roll, - behind it. Shared between head and neck.
for channel, share in ((head_turn, .6), (neck_turn, .4)):
    key(channel, *[(f, v * share) for f, v in (
        (0, 0), (4, 14), (9, 30), (13, 34), (17, -10), (20, -50), (24, -80), (28, -90), (32, -84),
        (36, -60), (39, -10), (42, 25), (46, 22), (50, -8), (57, 5), (64, -2), (72, 0))])

# The spine twists: the chest goes first and the hips follow, then the hips swing past as it stops.
key(chest_twist, (4, 0), (9, 3), (13, 10), (18, 6), (24, -4), (30, -2), (36, 8), (42, 6), (50, -6), (57, 2), (64, 0))
key(hips_twist, (4, 0), (9, -3), (13, -12), (18, -10), (24, 4), (30, 3), (36, -9), (42, -8), (50, 6), (57, -3), (64, 0))

# Belly down, the back arches so the head rides above the water; it tucks to duck under, then flops back.
key(chest_lift, (10, 0), (20, -6), (26, -11), (32, -11), (38, -3), (44, 2.5), (52, 0))
key(neck_lift, (4, 0), (9, 3), (14, 0), (22, -12), (27, -20 - HEAD_CURL * .4), (33, -18 - HEAD_CURL * .4), (38, -5), (44, 3), (50, -2), (56, 1), (64, 0))
key(head_nod, (0, 0), (5, 6), (9, 8), (14, 1.5), (22, -9), (28, -15 - HEAD_CURL * .6), (33, -14 - HEAD_CURL * .6), (37, 0), (41, 8), (46, 5), (50, -4), (56, 2), (64, 0))
key(spine_lift, (12, 0), (26, -4), (33, -4), (42, 1.5), (52, 0))
key(hips_lift, (12, 0), (26, -9), (33, -9), (42, 2.5), (52, 0))

# What the water does: the head end dips in the wind-up, rides high through the glide, then splashes down.
key(bob_pitch, (10, -2), (18, 4), (24, 8), (32, 8), (38, 4), (44, -3), (50, -5), (58, 1.5), (66, 0))
key(bob_heave, (8, -.02), (16, 0), (24, .035), (32, .03), (40, 0), (48, -.035), (55, .012), (63, -.004))
key(bob_yaw, (9, -2), (28, 5), (48, 3))

# The rock is hugged tight against the chest for the whole roll.
# It is drawn a little down the chest first, clear of the chin as the head turns into the roll.
key(rock_fore, (2, 0), (8, -.07), (46, -.07), (55, .008), (62, 0))
key(rock_drop, (4, 0), (9, -.006), (46, -.006), (54, .01), (60, 0))
for s, tag in SIDES:
    key(paw_in[tag], (4, 0), (9, -.012 * s), (46, -.012 * s), (56, 0))
    key(elbow_out[tag], (4, 0), (10, -.06), (46, -.06), (54, .03), (62, 0))      # elbows pinned to the ribs
    key(shoulder_fore[tag], (4, 0), (10, -6), (46, -6), (55, 3), (63, 0))

# Hind flippers: press in the wind-up, close up and trail behind through the roll, open again with a wiggle.
for s, tag in SIDES:
    d = 0 if s > 0 else 2
    key(foot_lift[tag], (2 + d, 0), (9 + d, 12), (14 + d, 0))
    key(leg_in[tag], (10 + d, 0), (16 + d, 14), (24 + d, 24), (34 + d, 24), (44 + d, 8), (52 + d, -5), (58 + d, 3), (66 + d, 0))
    key(foot_in[tag], (11 + d, 0), (18 + d, 8), (26 + d, 12), (35 + d, 12), (45 + d, 3), (53 + d, -4), (59 + d, 2), (70 + d, 0))
    # Belly down, the toes trail a little below the surface rather than breaking it.
    trail(flipper[tag][1:], [(12 + d, 0), (20 + d, 7), (36 + d, 5), (48 + d, 14), (56 + d, -6), (62 + d, 5), (70 + d, 0)], 2, 1.3)
    key(foot_fan[tag], (12 + d, 1), (22 + d, .9), (46 + d, .92), (54 + d, 1.25), (62 + d, 1.05), (70 + d, 1))
    key(foot_splay[tag], (52 + d, 0), (57 + d, 18 * s), (61 + d, -6 * s), (65 + d, 12 * s), (70 + d, 0))

# The tail straightens along the surface while the belly is down, and swings behind the turn.
trail(tail_lift, [(14, 0), (20, -6), (26, -12), (33, -12), (40, -4), (48, 6), (56, -2), (64, 0)], 2, 1.0)
trail(tail_swing, [(4, 4), (9, 10), (16, -14), (26, 6), (34, -10), (42, 12), (50, -10), (58, 6), (66, -2)], 2, 1.3)

# Face: a blink as it decides, ears flat and eyes shut for the duck, a shake and a blink after.
for tag in 'LR':
    clip.eyes(tag, (32, 1), (35, .1), (43, .1), (47, 1))
    key(ear_back[tag], (10, 0), (14, 35), (44, 35), (50, -10), (56, 0))
key(head_tilt, (0, 0), (9, 0), (50, 0), (53, 9), (56, -8), (59, 6), (62, -4), (65, 2), (68, 0))
twitch(64)

clip.write()
