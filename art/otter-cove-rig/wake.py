"""Waking with a stretch: two and three-quarter seconds, played once after sleep.

Eyes open slowly, the legs push out and the back arches with the eyes squeezed shut,
then everything lets go with a small shiver. It ends on the first pose of the idle. First pass.
"""
from clip import *  # noqa: F401,F403  (the channel names)
from clip import Clip
import idle_float

END = 66
BEATS = [(0, 'eyes open'), (10, 'stretch'), (24, 'hold the stretch'), (38, 'let go'), (46, 'shiver and settle')]
POSES = [0, 8, 16, 24, 34, 42, 47, 50, 58, 66]
VIEW = ((0, .3, .15), 4.4, 58, 25, 30)
LIFT = 0
clip = Clip('wake', END, loop=False, ends=idle_float.clip.pose(0))
key, trail, blink, twitch = clip.key, clip.trail, clip.blink, clip.twitch

# Starts as the sleeper lies: eyes shut, head to one side.
for tag in 'LR':
    clip.eyes(tag, (0, .1), (4, .1), (9, .7), (12, 1), (20, 1), (24, .14), (36, .14), (42, 1))
    key(ear_back[tag], (0, 8), (10, 0), (22, 30), (36, 30), (44, -8), (50, 0))
key(head_turn, (0, 11), (8, 9), (20, 0))
key(neck_turn, (0, 5), (20, 0))

# The stretch: wind up small, push out long, hold, release past rest, settle.
# The chest rises and the hips press down, so the head stays clear of the water.
key(spine_lift, (8, 0), (11, 1), (22, -3), (35, -3.5), (45, 2), (54, -.5), (62, 0))
key(chest_lift, (8, 0), (11, 1), (22, -2), (35, -2.5), (45, 2.5), (54, 0))
key(neck_lift, (0, -3), (9, 0), (12, 2), (23, -3), (35, -4), (45, 3.5), (54, -1), (62, 0))
key(head_nod, (0, -5), (7, 2), (11, 5), (23, -5), (35, -6.5), (45, 6), (53, -2), (62, 0))
key(hips_lift, (8, 0), (22, -6), (35, -7), (46, 2), (56, 0))
key(body_heave, (10, 0), (24, .022), (36, .025), (46, -.016), (55, .005), (64, 0))
key(body_pitch, (10, 0), (24, 3.5), (36, 4), (46, -1.2), (56, 0))
key(bob_heave, (0, .011), (33, -.008), (66, .012))
key(rock_drop, (12, 0), (24, .03), (36, .036), (45, -.006), (53, 0))
for s, tag in SIDES:
    d = 0 if s > 0 else 2
    # The V opens wide, the flippers press down and back, and the toes spread: a long stretch to the toe tips.
    key(leg_in[tag], (9 + d, 0), (12 + d, 3), (23 + d, -12), (35 + d, -14), (45 + d, 4), (53 + d, -2), (60 + d, 0))
    key(leg_lift[tag], (11 + d, 0), (25 + d, -7), (36 + d, -9), (47 + d, 3), (56 + d, 0))
    trail(flipper[tag], [(13 + d, 0), (27 + d, -8), (37 + d, -10), (46 + d, 6), (52 + d, -2), (60 + d, 0)], 2, 1.3)
    key(foot_fan[tag], (13 + d, 1), (27 + d, 1.3), (37 + d, 1.32), (47 + d, .95), (56 + d, 1))
    # The forelegs stretch too: shoulders push toward the chin and the elbows flare.
    key(shoulder_fore[tag], (10 + d, 0), (24 + d, 10), (36 + d, 12), (46 + d, -3), (56 + d, 0))
    key(elbow_out[tag], (10 + d, 0), (24 + d, .10), (36 + d, .12), (47 + d, -.02), (58 + d, 0))
    key(foot_splay[tag], (16 + d, 0), (28 + d, 15 * s), (37 + d, 18 * s), (47 + d, -4 * s), (56 + d, 0))
trail(tail_lift, [(12, 0), (24, -13), (36, -16), (46, 5), (55, -1.5), (62, 0)], 2, 1.25)

# Let go with a shiver of the head.
key(head_tilt, (0, 6), (14, 0), (43, 0), (45, 7), (47, -6), (49, 5), (51, -3), (53, 1.5), (56, 0))
twitch(47)
clip.sniff(56)

clip.write()
