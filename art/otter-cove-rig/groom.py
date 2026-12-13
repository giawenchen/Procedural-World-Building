"""Grooming on the back: a five-and-a-half-second loop.

The paws leave the rock, scrub the cheeks in turn with the eyes squeezed shut, stroke down the
chest twice, and come back to the rock. First pass.
"""
from clip import *  # noqa: F401,F403  (the channel names)
from clip import Clip, WRIST, PAINTED
from mathutils import Vector

N = 132
BEATS = [(0, 'rest'), (3, 'paws up to the cheeks'), (14, 'scrub the cheeks'), (62, 'stroke down the chest'), (106, 'back to the rock')]
POSES = [0, 8, 14, 18, 22, 38, 60, 74, 88, 96, 104, 120]
VIEW = ((0, -.2, .3), 3.8, 40, 28, 30)
LIFT = 0
clip = Clip('groom', N)
key, trail, blink, twitch = clip.key, clip.trail, clip.blink, clip.twitch

key(bob_heave, (0, .011), (66, -.011))
key(bob_roll, (20, 2), (86, -2))
key(bob_pitch, (36, .8), (102, -.8))
key(breath_rise, (0, 0), (40, .018), (52, .016), (132, 0))
key(breath_wide, (0, 1), (40, 1.035), (132, 1))

# Head rises to meet the paws; short neck — keep paws on the cheeks, not through the skull.
key(chest_lift, (3, 0), (14, 5), (62, 5), (78, 6), (104, 5.5), (120, 0))
key(neck_lift, (2, 0), (5, -1.5), (13, 10), (62, 9), (78, 12), (104, 11), (122, 0))
key(head_nod, (1, 0), (4, -3), (12, 15), (16, 13), (60, 13), (76, 19), (104, 18), (116, -2), (124, 0))
key(spine_lift, (4, 0), (16, 2.5), (104, 3), (122, 0))
key(body_pitch, (4, 0), (16, -1.2), (106, -1.2), (124, 0))

# The rock is set down further along the chest, out of the way of the chin, and left there until the end.
AWAY = Vector((0, .17, .012))
key(rock_fore, (1, 0), (4, .01), (11, -AWAY.y - .005), (16, -AWAY.y), (106, -AWAY.y), (118, .008), (126, 0))
key(rock_drop, (1, 0), (11, AWAY.z), (106, AWAY.z), (120, 0))

SCRUBS = 6
# The wrist place that puts a paw on the whisker pad. The painted otter's was measured on its own head,
# curled as it is during the scrub (painted/paw_places.py).
CHEEK = (.341, -.053, .378) if PAINTED else (.365, -.02, .43)
for s, tag in SIDES:
    d = 0 if s > 0 else 4
    home = tuple(WRIST[tag])

    def cheek(fore, up, out=0.0):
        """A wrist place beside the whisker pad, which the curled head has brought down over the chest."""
        return s * (CHEEK[0] + out), CHEEK[1] - fore, CHEEK[2] + up

    clip.reach(tag, (2, home))
    clip.reach(tag, (8, (s * .41, .01, .40)), rock=AWAY)
    # Small circles on the pad: up the cheek, round, and down again.
    for k in range(SCRUBS):
        f = 14 + d + k * 8
        clip.reach(tag, (f, cheek(.02, -.02)), (f + 2, cheek(.035, .012, .012)), (f + 4, cheek(0, .03)), (f + 6, cheek(-.02, .004, -.006)), rock=AWAY, here=PAINTED)
        key(paw_flick[tag], (f, 9), (f + 4, -9))
    # Two long strokes down the side of the chest, the paw dragging behind the wrist.
    clip.reach(tag, (62 + d, cheek(0, 0)), rock=AWAY, here=PAINTED)
    clip.reach(tag, (72, (s * .42, .10, .36)), (84, (s * .43, .27, .30)), (90, (s * .42, .14, .37)),
               (93, (s * .41, .06, .39)), (104, (s * .43, .28, .30)), (112, (s * .38, .12, .37)), rock=AWAY, rest_on='trunk')
    clip.reach(tag, (122, home))
    key(paw_flick[tag], (62 + d, 0), (74, 12), (84, -8), (90, 6), (95, 12), (104, -8), (112, 4), (122, 0))
    key(elbow_out[tag], (2, 0), (10, .06), (60 + d, .06), (74, .02), (104, .02), (122, 0))
    key(shoulder_fore[tag], (2, 0), (12, 6), (60 + d, 6), (84, -5), (93, 3), (104, -5), (122, 0))
    clip.eyes(tag, (11, 1), (15, .14), (58, .14), (64, 1))
    key(ear_back[tag], (11, 0), (15, 26), (58, 26), (64, 0))
for k in range(SCRUBS):
    key(head_tilt, (16 + k * 8, 3), (20 + k * 8, -3))
key(head_tilt, (64, 0), (76, 4), (100, 3), (114, 0))

twitch(66)
clip.sniff(100)
for s, tag in SIDES:
    d = 0 if s > 0 else 3
    key(foot_splay[tag], (20 + d, 0), (26 + d, 9 * s), (44 + d, 7 * s), (60 + d, 0))
trail(tail_swing, [(0, 4), (34, -4), (66, 4), (100, -4)], 5, 1.4)

clip.write()
