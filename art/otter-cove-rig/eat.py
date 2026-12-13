"""Eating on the back: a three-and-a-half-second loop.

Both paws bring the food up from the chest, the head comes down to meet it for three small bites,
the paws lower it again, and the otter chews with half-closed eyes.
Tuned for the short tucked neck: food stops short of the cream face.
"""
from clip import *  # noqa: F401,F403  (the channel names)
from clip import Clip

N = 84
BEATS = [(0, 'hold on the chest'), (5, 'lift to the mouth'), (15, 'three small bites'), (30, 'lower'), (40, 'chew')]
POSES = [0, 8, 14, 17, 22, 27, 34, 42, 52, 64, 76]
VIEW = ((0, -.25, .3), 3.6, 34, 28, 30)
LIFT = 0
clip = Clip('eat', N)
key, trail, blink, twitch = clip.key, clip.trail, clip.blink, clip.twitch

key(bob_heave, (0, .01), (42, -.01))
key(bob_roll, (14, 1.8), (56, -1.8))
key(bob_pitch, (24, .8), (66, -.8))
key(breath_rise, (0, 0), (30, .018), (42, .016), (84, 0))
key(breath_wide, (0, 1), (30, 1.035), (84, 1))

# Soft curl toward the food — short neck cannot take the old deep pecks.
key(spine_lift, (0, 3), (16, 4), (40, 3))
key(hips_lift, (0, 2.5), (18, 3.5), (42, 2.5))
key(chest_lift, (0, 6), (4, 5), (14, 8), (30, 8), (40, 6))
key(neck_lift, (0, 9), (4, 8), (13, 13), (30, 12), (40, 9))
key(body_pitch, (0, -1.2), (16, -1.8), (42, -1.2))
key(body_heave, (0, -.006), (16, -.01), (42, -.006))

# Food lifts toward the mouth but stays clear of the cream face disk.
# The head is large on a short neck: curled like this the mouth is already over the chest. So the food is held
# a little way down the chest, lifts a short way, and the head comes down to it. It stops at the lips.
key(rock_fore, (0, -.17), (4, -.176), (10, -.165), (14, -.155), (28, -.155), (34, -.165), (40, -.172), (48, -.17))
key(rock_drop, (0, .012), (4, .006), (10, .06), (14, .095), (17, .088), (28, .088), (34, .04), (40, .012), (48, .012))
key(rock_tip, (0, 0), (14, -10), (28, -10), (40, 0))
for s, tag in SIDES:
    key(paw_in[tag], (0, -.012 * s))
    # The elbows lift off the water as the paws raise the food, and sink again.
    key(elbow_up[tag], (0, 0), (4, -.01), (14, .05), (28, .05), (40, 0))
    key(shoulder_fore[tag], (0, 0), (14, 5), (28, 5), (40, 0))

# Three small pecks: head meets food, food does not punch through the skull.
key(head_nod, (0, 12), (4, 10), (13, 16), (32, 15), (40, 12), (46, 13))
for bite in (16, 21, 26):
    key(head_nod, (bite, 19), sharp=True)
    key(head_nod, (bite + 2, 16))
    key(rock_rock, (bite - 1, 0), (bite + 1, 4 if bite != 21 else -4), (bite + 4, 0))
    key(rock_drop, (bite, .096), sharp=True)
    for s, tag in SIDES:
        key(paw_flick[tag], (bite - 2, 0), (bite, 7), (bite + 3, 0))

for i, chew in enumerate(range(44, 72, 6)):
    key(head_nod, (chew, 16.5), (chew + 3, 14))
    # The whisker pads work as it chews, one side a touch after the other.
    key(cheek_puff['L'], (chew, .013), (chew + 3, .002))
    key(cheek_puff['R'], (chew + 1, .013 if i % 2 else .009), (chew + 4, .002))
for tag in 'LR':
    key(cheek_puff[tag], (40, 0), (74, 0))
clip.sniff(6)
key(head_nod, (76, 14.5), (80, 13.5))
key(head_tilt, (40, 0), (46, 5), (58, 4), (66, -3), (76, 0))
for tag in 'LR':
    clip.eyes(tag, (12, 1), (15, .55), (28, .55), (32, 1), (42, 1), (46, .4), (68, .4), (73, 1))
twitch(18)
twitch(54, 'R', 18)
for s, tag in SIDES:
    d = 0 if s > 0 else 3
    key(foot_splay[tag], (44 + d, 0), (48 + d, 12 * s), (52 + d, -4 * s), (56 + d, 8 * s), (62 + d, 0))
    key(toe_lift[tag], (46 + d, 0), (50 + d, 14), (54 + d, -5), (58 + d, 8), (64 + d, 0))
trail(tail_swing, [(0, 4), (42, -4), (50, 6), (58, -6), (66, 2)], 4, 1.4)

clip.write()
