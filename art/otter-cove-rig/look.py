"""Looking around on the back: a five-second loop.

The head lifts, looks to one side, holds with a head cock, swings across to the other side,
holds again, and settles back. First pass.
"""
from clip import *  # noqa: F401,F403  (the channel names)
from clip import Clip

N = 120
BEATS = [(0, 'rest'), (4, 'lift the head'), (15, 'look to one side'), (56, 'look to the other side'), (96, 'settle')]
POSES = [0, 8, 14, 24, 36, 52, 60, 68, 84, 100, 112]
VIEW = ((0, .3, .15), 4.4, 58, 25, 30)
LIFT = 0
clip = Clip('look', N)
key, trail, blink, twitch = clip.key, clip.trail, clip.blink, clip.twitch

key(bob_heave, (0, .011), (60, -.011))
key(bob_roll, (18, 2.2), (78, -2.2))
key(bob_pitch, (32, .9), (92, -.9))
key(breath_rise, (0, 0), (30, .018), (40, .0165), (78, 0), (104, .014))
key(breath_wide, (0, 1), (30, 1.035), (78, 1), (104, 1.028))

# Lift for the short tucked neck — smaller nods keep the cream face clear of the chest.
key(neck_lift, (4, 0), (7, -2), (14, 10), (20, 8), (94, 7.5), (110, -1), (116, 0))
key(head_nod, (4, 0), (7, -3), (13, 14), (19, 11), (94, 10), (106, -2), (113, 0))
key(chest_lift, (6, 0), (16, 5), (22, 4.5), (96, 4.5), (112, 0))
key(spine_lift, (8, 0), (18, 2.5), (98, 2.5), (114, 0))
key(body_pitch, (8, 0), (18, -1.3), (98, -1.1), (112, .5), (118, 0))

# The jaw swings out over the chest with each look; the paws keep the rock a little down the chest, clear of it.
key(rock_fore, (2, 0), (5, .008), (12, -.10), (18, -.09), (96, -.09), (108, .008), (116, 0))
key(rock_drop, (2, 0), (12, .01), (96, .01), (110, 0))
key(rock_yaw, (22, 0), (30, 6), (52, 6), (66, -6), (90, -6), (104, 0))

TURN = [(14, 0), (17, -4), (24, 30), (29, 26), (50, 27), (54, 29), (58, 10), (64, -28), (69, -24), (88, -25), (92, -26), (102, 2), (108, 0)]
for channel, share in ((head_turn, .62), (neck_turn, .38)):
    key(channel, *[(f + (0 if channel is head_turn else 1), v * share) for f, v in TURN])
key(head_tilt, (28, 0), (31, -1), (36, 6), (50, 6), (58, 0), (68, 0), (71, 1), (76, -6), (88, -6), (98, 0))
key(body_roll, (18, 0), (30, 2.5), (52, 2.5), (68, -2.5), (90, -2.5), (108, 0))
key(chest_twist, (20, 0), (30, 3), (52, 3), (68, -3), (90, -3), (106, 0))

clip.sniff(30)
clip.sniff(72)
twitch(26)
twitch(40, 'L', 16)
twitch(66)
twitch(80, 'R', 16)
for s, tag in SIDES:
    key(foot_lift[tag], (20, 0), (30, 4), (96, 4), (110, 0))
trail(tail_swing, [(0, 4), (30, 6), (60, -6), (94, -2)], 5, 1.4)
trail(tail_lift, [(10, 0), (20, -3), (32, 1), (98, 0), (108, 3), (116, 0)], 3, 1.4)

clip.write()
