"""Asleep on the back: a six-second loop.

Eyes closed, the head lolled to one side, slow deep breaths, loose feet, and one small twitch. First pass.
"""
from clip import *  # noqa: F401,F403  (the channel names)
from clip import Clip

N = 144
BEATS = [(0, 'breathe in'), (62, 'breathe out'), (94, 'a small twitch'), (112, 'breathe out')]
POSES = [0, 36, 62, 98, 102, 124]
VIEW = ((0, .3, .15), 4.4, 58, 25, 30)
LIFT = 0
clip = Clip('sleep', N)
key, trail, twitch = clip.key, clip.trail, clip.twitch

key(bob_heave, (0, .011), (72, -.011))
key(bob_roll, (22, 2.2), (94, -2.2))
key(bob_pitch, (40, .9), (112, -.9))
key(bob_yaw, (0, 1.6), (72, -1.6))

# One long breath: in over two and a half seconds, a short hold, out slowly.
key(breath_rise, (0, 0), (60, .026), (70, .0245), (132, 0))
key(breath_wide, (0, 1), (60, 1.055), (70, 1.05), (132, 1))
key(breath_long, (0, 1), (60, 1.03), (132, 1))
# The head rides the breath a little, and lies turned to one side.
key(head_nod, (0, -5), (64, -3.5), (132, -5))
key(neck_lift, (0, -3), (66, -2), (134, -3))
key(head_turn, (0, 11), (72, 12.5))
key(neck_turn, (0, 5), (72, 6))
key(head_tilt, (0, 6), (76, 7.5))
key(rock_drop, (0, -.004), (62, .004), (132, -.004))

for s, tag in SIDES:
    clip.eyes(tag, (0, .1))
    key(ear_back[tag], (0, 8))
    key(foot_splay[tag], (0, 9 * s), (72, 11 * s))
    key(foot_lift[tag], (0, -3))

# A dream: one foot kicks, the toes follow, an ear flicks, the tail answers.
key(foot_lift['L'], (93, -3), (96, 11), (99, -5), (103, 4), (108, -3))
trail(flipper['L'][1:], [(94, 0), (98, 14), (101, -6), (105, 5), (110, 0)], 2, 1.3)
# Each breath out puffs the whisker pads a little.
for tag in 'LR':
    key(cheek_puff[tag], (0, 0), (70, 0), (92, .012), (132, 0))
key(foot_splay['L'], (93, 9), (97, 20), (102, 6), (108, 10))
twitch(97, 'L', 26)
trail(tail_swing, [(0, 3), (72, -3), (96, -3), (101, 5), (107, -5), (114, -1)], 5, 1.4)

clip.write()
