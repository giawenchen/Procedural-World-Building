"""The floating idle: one nine-second loop at 24 frames per second, built pose to pose.

Rest, lift the head to look at the rock, turn and pat the rock, flop back with eyes closed
and wiggle the hind feet, look toward the camera, settle.
"""
from clip import *  # noqa: F401,F403  (the channel names)
from clip import Clip, WRIST

N = 216
BEATS = [(0, 'rest'), (29, 'look at the rock'), (58, 'turn and pat the rock'), (106, 'flop back'), (150, 'look toward the camera'), (207, 'rest')]
POSES = [0, 31, 39, 57, 68, 78, 80, 94, 117, 130, 161, 200]
clip = Clip('idle_float', N)
key, trail, blink, twitch = clip.key, clip.trail, clip.blink, clip.twitch

# The water: slow heave, roll and pitch on different periods, so the bob never repeats exactly within the loop.
for c, a in enumerate((1, .8, 1.1, .9)):
    key(bob_heave, (c * 54, .012 * a), (c * 54 + 27, -.012 * a))
key(bob_roll, (10, 2.2), (64, -2.6), (118, 1.8), (172, -2.2))
key(bob_pitch, (20, .9), (56, -.8), (92, 1), (128, -.9), (164, .8), (200, -.9))
key(bob_yaw, (40, 2.5), (148, -2.5))

# Breathing: in faster than out. The second breath is deeper and leaves as a sigh when the head flops back.
key(breath_rise, (0, 0), (26, .018), (34, .0165), (72, 0), (104, .024), (110, .023), (150, 0), (176, .018), (184, .0165))
key(breath_wide, (0, 1), (26, 1.035), (34, 1.03), (72, 1), (104, 1.05), (110, 1.047), (150, 1), (176, 1.035), (184, 1.03))
key(breath_long, (0, 1), (26, 1.02), (72, 1), (104, 1.03), (150, 1), (176, 1.02))

# Rest: a moving hold.
key(head_nod, (0, 0), (14, 1.2), (28, 0))

# Whiskers: soft water-driven sway. Outer tips move more and arrive later — static strips looked fake.
for i in (1, 2, 3):
    delay, gain = (i - 1) * 2, 1 + .35 * (i - 1)
    for tag, sign in (('L', 1), ('R', -1)):
        key(whisker_sway[(tag, i)], *[(f + delay, sign * a * gain) for f, a in
            ((0, 0), (18, 8), (40, -6), (62, 5), (90, -4), (120, 6), (150, -5), (180, 3), (215, 0))])
        key(whisker_fan[(tag, i)], *[(f + delay, sign * a * gain * .55) for f, a in
            ((0, 0), (28, 5), (70, -4), (110, 3), (160, -3), (215, 0))])

# 1. Lift the head to look at the rock: press back, lift fast, overshoot, settle.
# Amplitudes are tuned for the short tucked neck — large nods used to drive the face into the rock.
key(head_nod, (31, -4), (35, 12), (39, 22), (46, 19), (60, 20))
key(neck_lift, (29, 0), (32, -2), (36, 7), (40, 12), (47, 10.5), (62, 11))
key(chest_lift, (30, 0), (33, -1), (42, 7), (49, 6))
key(spine_lift, (32, 0), (44, 3.5), (52, 2.5))
key(hips_lift, (34, 0), (46, 3), (54, 2.5))
twitch(36)
key(body_pitch, (33, 0), (43, -1.8), (55, -1.0))
key(body_heave, (33, 0), (42, -.01), (54, -.005))
trail(tail_lift, [(36, 0), (44, -3), (54, 1.5), (64, 0)], 3, 1.5)
# The rock rests under the chin, so the chin would come down on it. As the chest curls the paws draw the rock
# down the chest to where the eyes can see it, and they carry it back up when the head drops again.
HELD = .012
key(rock_fore, (27, 0), (30, .01), (37, -.155), (45, -.14), (104, -.14), (109, -.15), (120, .012), (128, 0))
key(rock_drop, (27, 0), (37, HELD + .01), (45, HELD), (58, HELD))
key(rock_tip, (28, 0), (38, -9), (46, -6), (104, -6), (120, 1.5), (128, 0))

key(head_tilt, (50, 0), (52, -2), (57, 10), (62, 9), (84, 10), (86, 11), (93, -9), (98, -8), (106, -8))

# 2. Turn the rock in both paws, then pat it twice with one paw.
key(rock_yaw, (58, 0), (61, -4), (65, 14), (68, 26), (74, 24), (96, 24), (98, 26), (106, -3), (112, 0))
# Pats: the forelegs are short, so a paw cannot reach the top of the rock. It swings up and out from
# the rock's side, then comes down sharply on the rock's shoulder, where it shows dark against grey.
# The near paw taps twice, then the far paw once.
def pat(tag, start, taps, y):
    s = 1 if tag == 'L' else -1
    home = tuple(WRIST[tag])
    high, on, between = (s * .31, y, .49), (s * .235, y, .45), (s * .27, y, .49)
    land = start + 6
    clip.reach(tag, (start, home), (start + 4, high))
    key(elbow_out[tag], (start, 0), (start + 4, .07))
    key(paw_flick[tag], (start, 0), (start + 3, 12))        # the wrist leads up; the paw hangs back
    for _ in range(taps):
        clip.reach(tag, (land, on), sharp=True)
        key(paw_flick[tag], (land - 1, 8), (land + 1, -9))  # and slaps down a beat after the wrist
        key(rock_drop, (land, HELD - .012), sharp=True)
        key(rock_drop, (land - 2, HELD), (land + 3, HELD))
        clip.reach(tag, (land + 2, between))
        key(paw_flick[tag], (land + 3, 10))
        key(head_nod, (land - 1, 20), (land + 1, 21.5), (land + 3, 20.2))
        land += 4
    clip.reach(tag, (land - 1, between), (land + 5, home))
    key(elbow_out[tag], (land - 1, .07), (land + 6, 0))
    key(paw_flick[tag], (land + 2, -6), (land + 7, 0))


# The rock is turned by now, which swings the far paw toward the chin: that paw pats further down the rock.
pat('L', 74, 2, -.05)
pat('R', 88, 1, .05)
key(body_roll, (58, 0), (68, -2.5), (96, -2), (108, 1), (116, 0))

# 3. Flop back: lift a touch, drop, sink past rest, bob up, settle. Eyes close for a slow breath out.
key(head_nod, (106, 20), (109, 22), (113, 14), (117, -5), (123, 1.5), (131, 0))
key(neck_lift, (107, 11), (110, 12), (114, 7), (118, -2), (124, 1), (131, 0))
key(chest_lift, (108, 6), (119, -1), (126, .4), (133, 0))
key(spine_lift, (108, 2.5), (120, -.4), (130, 0))
key(hips_lift, (108, 2.5), (121, -.8), (131, 0))
key(head_tilt, (118, 0))
key(rock_drop, (106, HELD), (113, HELD + .012), (121, -.006), (129, 0))
key(body_pitch, (108, -1.0), (112, -.5), (119, -2.4), (128, 1.2), (138, -.4), (148, 0))
key(body_heave, (110, -.005), (119, -.018), (128, .006), (138, -.002), (148, 0))
for tag in 'LR':
    clip.eyes(tag, (114, 1), (119, .12), (138, .12), (144, 1))
twitch(119, amount=30)
trail(tail_lift, [(116, 0), (123, 4), (132, -1.5), (142, 0)], 3, 1.55)
# Happy feet: the two feet fan out and back, one after the other, toes arriving late.
for s, tag in SIDES:
    d = 0 if s > 0 else 3
    key(foot_splay[tag], (122 + d, 0), (124 + d, -5 * s), (128 + d, 24 * s), (132 + d, -8 * s), (136 + d, 16 * s), (140 + d, -3 * s), (146 + d, 0))
    key(leg_lift[tag], (120 + d, 0), (127 + d, 12), (140 + d, 9), (150 + d, 0))
    trail(flipper[tag], [(122 + d, 0), (128 + d, 13), (132 + d, -4), (136 + d, 8), (140 + d, -2), (146 + d, 0)], 2, 1.35)
    key(foot_fan[tag], (122 + d, 1), (129 + d, 1.3), (134 + d, .95), (138 + d, 1.2), (148 + d, 1))

# As in the surface-float still: the near flipper drifts up out of the water with its toes curled, then sinks back.
key(leg_lift['L'], (14, 0), (36, 11), (92, 10), (112, 0))
trail(flipper['L'], [(18, 0), (40, 9), (94, 8), (114, 0)], 3, 1.3)
key(foot_fan['L'], (18, 1), (42, 1.12), (96, 1.1), (114, 1))
# The shoulders ride the breath, and the nose works when the rock has its attention.
for tag in 'LR':
    key(shoulder_fore[tag], (0, 0), (26, 3), (72, 0), (104, 4.5), (150, 0), (176, 3))
clip.sniff(42)
clip.sniff(165, .7)

# The tail sculls slowly all the time, each joint later and wider; it swishes once after the flop.
trail(tail_swing, [(0, 4), (54, -4), (108, 4), (124, 7), (132, -8), (141, 5), (150, -2), (176, -4)], 5, 1.4)

# 4. Look toward the camera: blink, turn the other way first, turn, overshoot, hold with a head cock, return.
key(head_turn, (150, 0), (153, -3), (157, 16), (161, 28), (167, 26), (186, 27), (190, 28), (200, -2), (206, 0))
key(neck_turn, (151, 0), (154, -1), (162, 9), (168, 8), (187, 8), (201, -.5), (207, 0))
key(head_nod, (152, 0), (157, 5), (161, 9), (167, 7.5), (188, 7.5), (200, -1), (207, 0))
key(neck_lift, (153, 0), (162, 4), (189, 4), (202, 0))
key(head_tilt, (164, 0), (168, -1), (172, 6), (188, 6), (198, 0))
key(body_roll, (154, 0), (165, 2), (188, 2), (204, 0))
# The jaw swings over the chest as the head turns; the paws ease the rock out of its way.
key(rock_fore, (150, 0), (158, -.07), (166, -.06), (188, -.06), (200, .006), (208, 0))
key(rock_yaw, (152, 0), (162, -7), (188, -6), (202, 0))
twitch(160)
twitch(173, 'L', 16)
twitch(179, 'R', 16)

clip.write()
