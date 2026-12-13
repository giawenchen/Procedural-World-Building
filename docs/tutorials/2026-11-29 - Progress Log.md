# Progress Log — 2026-11-29

## Otter eyes no longer flatten into a line

**Request (translated):** The eyes look very unnatural now. When it blinks, or when the view changes, the eye turns into a thin flat strip, and it is not clear what that shape is supposed to be. *(Sent with a close crop of the head from a low side angle, showing one eye as a dark horizontal line.)*

![The eye as a line, from the owner's crop](images/2026-11-29/01-owner-eye-slit.png)

**What was wrong.** The eye was a flat mark on the surface, and a blink scaled only its height, down to a tenth. That is the thin line. The same flat mark, seen edge on when the head turns, collapses the same way.

**What changed.**

- `art/otter-cove-rig/build.py`: the dark of the eye is a low lens, so it keeps a shape when seen from the side. The shut eye is a separate short curve, round in section, with its own bone (`Lid.L`, `Lid.R`). That curve rests inside the head and only comes out when the eye shuts. The rig is 51 bones.
- `art/otter-cove-rig/clip.py`: `Clip.eyes` replaces scaling the eye flat. A squint only shortens the eye a little (an openness of .4 leaves it at about three quarters of its height). Shutting, which is anything at .3 or below, swaps the eye for the curve. The keys on either side of that swap hold their value, so the shape jumps instead of passing through the line. Blinks, sleep, the chew, the groom and the wake all go through this.

**Before and after.** Same frame of the idle, the blink. Left is the line. Right is the curve.

![Blink, before and after](images/2026-11-29/02-blink-before-after.png)

The three frames of that blink: open, still open, then shut. Nothing in between is a line.

![Three frames of one blink](images/2026-11-29/04-blink-three-frames.png)

From a low side angle, close to the crop above. Left, the head turned with the eye open. Middle, a blink. Right, a blink while the head is turned.

![Low angle: open, blink, blink with the head turned](images/2026-11-29/03-low-angle-open-blink-turned.png)

Chewing used to narrow the eyes all the way to the same line. Left before, right after: they stay eyes, a little shorter, with the white dot still there.

![Squint while chewing, before and after](images/2026-11-29/05-squint-before-after.png)

**Checks.**

- `build.py` runs: 3801 skin vertices, 51 bones. The rest renders show the open eye, and no lid, from the game view and from the side.
- `animate.py -- each none` runs all nine clips. The clearance check reports nothing passing through on any frame.
- The frames above were inspected. Frame 10 of the idle, the frame between open and shut, is still the open eye.
- All nine clips were rendered at every frame and the preview videos in `art/otter-cove-rig/preview/` were written again from those frames. The videos were not watched through at full speed.
- The bay file `app/public/otter-cove/otter.glb` was not re-exported (still dated November 22). The app is unchanged.

**Known differences that remain.**

- A blink now changes in one frame, then holds shut for two frames. It does not ease through half-closed shapes, because those were the line.
- A squint no longer gets as narrow as it did. Narrower than this and it read as the same line.
- The shut eye is a rounded curve. From some angles it looks thicker than a drawn stroke.
- The open eye stands off the head a little, so the side view keeps a shape. From the front it still reads as the flat oval.

**Next experiment:** Re-export to a scratch file and play a blink in the motion study, to see whether the lid arriving in one frame still reads as a blink at the game's frame rate.

## No short blinks, and a small white eyeball

**Request (translated):** Can it not blink? And can the white of the eye be a small eyeball, like this? *(Sent with a low front crop of the face. Each dark eye has a small white shape in its upper part.)*

**What changed.**

- The short blinks are gone from all nine clips. A blink was a brief shut, a few frames long. Sleep, the idle flop, the long groom close, the roll duck, the wake, and the chew squint still close or narrow the eyes on purpose. Those are held poses, not blinks.
- `art/otter-cove-rig/build.py`: the white of the eye is a small ball on the lens, in the upper part of the dark eye, instead of a flat oval painted across the black. It is weighted to the eye bone, so it follows the eye.

**Before and after.** Same moment of the idle, frame 11, which used to be a blink. Left, the eyes are shut. Right, they stay open, and the white ball is visible in the upper part of each eye.

![Idle frame 11, blink removed](images/2026-11-29/10-idle-frame-11-before-after.png)

From below, close to the crop that came with the request. The white reads as a small ball sitting in the upper part of the black eye.

![Small white ball in the dark eye, from below](images/2026-11-29/06-small-white-eyeball.png)

The game camera shows the same ball, still in the upper part of the eye.

![Small white ball from the game camera](images/2026-11-29/07-white-eyeball-game-view.png)

**Checks.**

- `build.py` runs: 3799 skin vertices, 7317 with fur, 51 bones.
- `animate.py -- each all` runs all nine clips. The clearance check reports nothing passing through on any clip (18 pairs each).
- Frame 11 of the idle was inspected: the eyes are open. Frame 125, the flop, was inspected: the eyes are still shut, which is the held close.
- The two stills above were inspected. From below the ball sits inside the black. From the game camera it sits in the upper part of the near eye.
- All nine preview videos in `art/otter-cove-rig/preview/` were written again from every rendered frame. Swim is looped four times and forage twice, matching the previous lengths. The videos were not watched through at full speed. `preview/idle-float.mp4` (the older file, with a hyphen) was not replaced.
- The bay file `app/public/otter-cove/otter.glb` was not re-exported. The app is unchanged.

**Known differences that remain.**

- The white is a ball, so it reads as a circle. The still that came with the request shows a thinner crescent in the same place.
- From a low angle, the far eye can hide over the crown while its white ball still shows.
- The longer closes are still there: sleep, the flop, grooming, the roll, waking, and the squint while chewing.

**Next experiment:** Play the idle through and see whether the face feels too still without the short blinks.

Local files only; no commit, push or deployment.
