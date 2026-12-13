"""Swimming belly down: a one-second loop.

The hind flippers close up behind and beat together like one fluke, a wave runs from the chest to
the toe tips, the head stays level and looks ahead, and the forelegs trail along the flanks.
"""
from clip import *  # noqa: F401,F403  (the channel names)
from clip import Clip
from mathutils import Vector

N = 24
BEATS = [(0, 'kick down'), (9, 'glide'), (14, 'recover')]
POSES = [0, 4, 8, 12, 16, 20]
VIEW = ((0, .1, 1.0), 4.6, 6, -12, 30)
LIFT = .9
clip = Clip('swim', N)
# Nothing is carried while swimming: the rock is tucked away inside the chest.
clip.hidden = {'rock'}
clip.rock_moved = Vector((0, 0, -.27))
key, trail, blink = clip.key, clip.trail, clip.blink
# Where a painted wrist rests while swimming: on the chest, a little closer together than around the rock.
TUCK = (.27, .05, .38)

# Belly down, with a small sway from side to side.
key(body_roll, (0, 183), (12, 177))
key(bob_heave, (2, .012), (14, -.012))
key(bob_pitch, (4, 2), (16, -2))


def wave(channel, amount, lag, base=0):
    """One swing each way per loop; later joints get a later `lag`, so the bend travels tailward."""
    key(channel, (lag, base + amount), (lag + 12, base - amount))


# Lifting the head back is what lets the face look ahead; the wave grows toward the tail.
wave(chest_lift, 2, 0, -10)
wave(neck_lift, -1.5, 0, -22 - HEAD_CURL * .4)
wave(head_nod, -2, 2, -18 - HEAD_CURL * .6)
wave(spine_lift, 4, 3, -2)
wave(hips_lift, 8, 6, 2)
for i, channel in enumerate(tail_lift):
    wave(channel, 10 * 1.3 ** i, 9 + 2 * i, -5)
trail(tail_swing, [(0, 2), (12, -2)], 2, 1.2)

# The hind flippers close the V and beat together. The bend runs down each one: thigh, ankle, toes, toe tips,
# each a little later and a little wider, and the toes spread on the power stroke and close on the way back.
for s, tag in SIDES:
    d = 0 if s > 0 else 1
    key(leg_in[tag], (0, 26))
    key(foot_in[tag], (0, 10))
    wave(leg_lift[tag], 8, 7 + d)
    wave(foot_lift[tag], 15, 9 + d)
    wave(toe_lift[tag], 20, 11 + d)
    wave(tip_lift[tag], 24, 13 + d)
    key(foot_fan[tag], (9 + d, 1.2), (21 + d, .88))
    if PAINTED:
        # The painted otter's forelegs are as thick as they are long. Held out at the sides they read as pegs
        # stuck into the flank, so they stay folded on the chest, as a sea otter swims, and the paws paddle a
        # little under the chest with each beat. The roll's belly-down glide holds the same place.
        # The two paws take turns: one reaches a little ahead and off the chest while the other draws back onto it.
        a = 0 if s > 0 else 12
        clip.reach(tag, (4 + a, (s * (TUCK[0] + .02), TUCK[1] - .08, TUCK[2] + .05)), here=True)
        clip.reach(tag, (16 + a, (s * TUCK[0], TUCK[1] + .05, TUCK[2])), here=True, rest_on='trunk')
        key(elbow_out[tag], (4 + a, .0), (16 + a, -.05))
        key(paw_flick[tag], (7 + a, 10), (19 + a, -8))
    else:
        # Forelegs out at the sides as short stubs, as in the underwater stills, sculling a little with each beat.
        clip.reach(tag, (4 + d, (s * .60, .0, .13)), (16 + d, (s * .57, .13, .07)))
        key(elbow_out[tag], (0, .10))
        key(paw_flick[tag], (7 + d, 10), (19 + d, -12))
    key(ear_back[tag], (0, 32))

key(rock_drop, (0, clip.rock_moved.z))

clip.write()
