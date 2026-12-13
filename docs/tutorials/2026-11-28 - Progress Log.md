# Progress Log — 2026-11-28

## Otter head rebuilt from ten face angles

**Request (translated):** I don't know how to describe it and looking at it is wearing me out. Can you study every face angle I am giving you now and learn how the head should be sculpted? It has to match completely.

The owner supplied ten stills of the game otter's head: front, both three-quarters, both sides, from behind, and from above. They are saved in `art/otter-cove-rig/ref/`.

**What the ten angles show.** Read from the stills themselves, then measured in head widths.

- The head is not a ball and not a flat disk. It is a broad egg: widest behind the eyes, with a short, wide, blunt muzzle.
- Along the side of the head the order is nose, eye, ear. The second dark oval in the side views is the ear, not the far eye.
- The nose is a dark rounded triangle on the very tip of the muzzle. It is the foremost point; the lip and chin fall back under it.
- A short line runs from the nose down to a small upturned-V mouth.
- The "two small puffy bumps" are the two whisker pads on either side of that line. They are not cheek balloons on the sides of the head. From behind, each pad reads as its own lobe with a soft crease behind it.
- The eyes are dark ovals wrapped around the front corners of the head, each with a pale dot near the middle. From the front they look tall; from the side they look long.
- The ears are small dark ovals lying against the sides of the head, behind and slightly below the eyes.
- The whiskers start on the pads, lie back along the cheeks, and end in the air.
- The head is faceted: large flat planes in two close cream tones.
- In the surface float the face points up at the sky, tipped slightly toward the chest.

**What was wrong before.** The head was a flattened ellipsoid whose face pointed up and backward, so from the game camera the features bunched at the far edge. It had no muzzle. The eyes and nose were too small and too close together. The cheek bumps were placed on the sides of the head. The marks were flat disks set near the surface rather than on it.

**What changed.**

- `art/otter-cove-rig/build.py`: the head is now built from fifteen cross-sections running from the back of the head to the nose, with fuller lower corners under the eyes, two whisker pads, and flat facets. Every dark mark (nose, eyes, eye dots, mouth lines) is dropped onto that surface point by point, with an outer edge that dips under it. Whiskers are thin three-sided slivers with free tips. Ears are small ovals on the sides. Cream and whisker colours and the cream shade step were re-sampled from the stills.
- `art/otter-cove-rig/common.py`, `clip.py`: one shared head frame (out of the face, toward the crown) used by both the build and the clips. The face now tilts 12° toward the chest.
- `art/otter-cove-rig/face_study.py` (new): renders the built head from one camera per still and saves each render beside its still. Camera angles are estimates made by eye.

**Before.** The previous head, from the November 23 log:

![Previous head, dry](images/2026-11-23/14-face-otter-oval-dry.png)

![Previous head, side](images/2026-11-23/15-face-otter-oval-side.png)

![Previous head, game view](images/2026-11-23/16-face-otter-oval-game.png)

No matched-angle renders of the previous head exist, because the study script was written during this pass.

**After.** In every sheet the game still is on the left and the new model is on the right.

Front from below, and left side:

![Stills 1 and 2 beside the model](images/2026-11-28/01-face-study-refs-01-02.png)

Three-quarter from below, and left side:

![Stills 3 and 4 beside the model](images/2026-11-28/02-face-study-refs-03-04.png)

Front from above, and right side with the nose down:

![Stills 5 and 6 beside the model](images/2026-11-28/03-face-study-refs-05-06.png)

From behind, and floating face up:

![Stills 7 and 8 beside the model](images/2026-11-28/04-face-study-refs-07-08.png)

Floating face up, and side with the top of the head:

![Stills 9 and 10 beside the model](images/2026-11-28/05-face-study-refs-09-10.png)

Surface float still beside the new rest pose:

![Float still and rest pose](images/2026-11-28/06-float-ref-and-rest-pose.png)

Six clip poses with the new head (sleep, look, swim, idle, groom, eat):

![Clip poses](images/2026-11-28/07-clip-poses-with-new-head.png)

**Checks.**

- `build.py` runs: 2365 skin vertices, 37 bones (same bone names as before).
- `face_study.py` runs and writes ten pairs and five sheets to `art/otter-cove-rig/preview/face-study/`. All five sheets were inspected.
- `animate.py -- each keys` runs for all nine clips. The six poses above were inspected: the head turns, the eyes close, nothing detaches.
- The bay file `app/public/otter-cove/otter.glb` was not re-exported (still dated November 22). The app is unchanged.

**Known differences that remain.**

- From behind (still 7), the game's muzzle hangs as a clearer separate lobe than the model's.
- In the floating close-ups (stills 8 and 9), the game's mouth reads as a line with a cross-stroke; the model's reads as a small Y. The model's eye is slightly larger there, and slightly smaller than the game's in still 10.
- In still 1 the game's eyes are smaller than in the other nine; the model follows the majority.
- When the eyes close they shrink to nothing; no closed-eye line is drawn.
- The clip poses were keyed for the earlier head orientation and have not been re-timed or re-aimed for this one.
- Water tint differs per still, so cream colour was matched to the surface stills only.

**Next experiment:** The owner marks, on any one of the five sheets, the single feature that is still furthest from the still; change only that and re-run `face_study.py`.

Local files only; no commit, push or deployment.

## Otter head fitted to the stills by measurement

**Request (translated):** From this angle the problem shows at once. *(Sent with a crop of the rear-view pair from the sheet above: still 7 beside the first-pass model.)*

**What the rear view showed.** In the still, the head from behind is a round skull with a separate soft lobe hanging below the eye. The first-pass model was one smooth tapering egg with no lobe, and its camera for that still was also rolled wrong, so the nose pointed down. The cameras in the first pass were all set by eye, so shape errors and camera errors could not be told apart.

**What changed.**

- `art/otter-cove-rig/head_form.py` (new): the head is now a few rounded masses that melt into each other — skull, muzzle, a bridge between them, and one whisker pad on each side. All their sizes and positions, and where the eyes, ears, nose and mouth sit, are plain numbers in this file.
- `art/otter-cove-rig/fit_head.py` (new): reads two things off each of the ten stills. First, the outline of the cream head where it stands against open water, found from the colours (edges against the body, the rock or a dark mark are left out). Second, the nose, mouth, eyes and ears: picked by eye, then the eyes and front-facing noses are moved to the middle of their dark shapes. It then adjusts one head and ten cameras together until the head's outline and marks line up with every still. A second step fits the size and lean of the eyes to the dark eye shapes.
- `art/otter-cove-rig/build.py`: builds the head from `head_form.py`. The eyes are now tall ovals that lean back from the nose. The first neck ring is tucked inside the smaller head. Fur copies are only made where every corner of a face has fur; before, bare corners lay in the skin and flickered as a grey patch and a crack on the side of the head.
- `art/otter-cove-rig/face_study.py`: uses the fitted cameras, with no perspective, and also saves each render with the still's outline (red) and marks (yellow) drawn over it.

**Before.** The first-pass sheets earlier in this log (images 01–07) are the before state. For the rear view, left to right: the still, the first pass, the fitted head.

![Rear view: still, first pass, fitted head](images/2026-11-28/14-rear-view-still-first-pass-fitted.png)

**After.** In every sheet the game still is on the left and the fitted model is on the right.

![Stills 1 and 2 beside the fitted model](images/2026-11-28/08-face-fit-refs-01-02.png)

![Stills 3 and 4 beside the fitted model](images/2026-11-28/09-face-fit-refs-03-04.png)

![Stills 5 and 6 beside the fitted model](images/2026-11-28/10-face-fit-refs-05-06.png)

![Stills 7 and 8 beside the fitted model](images/2026-11-28/11-face-fit-refs-07-08.png)

![Stills 9 and 10 beside the fitted model](images/2026-11-28/12-face-fit-refs-09-10.png)

The ten renders with each still's outline in red and its marks in yellow:

![Renders with the stills' outlines and marks drawn over them](images/2026-11-28/13-face-fit-outline-traces.png)

The fitted head alone, from the front round to behind the eye, and from above:

![Turnaround of the fitted head](images/2026-11-28/16-fitted-head-turnaround.png)

Surface float still beside the fitted rest pose:

![Float still and fitted rest pose](images/2026-11-28/15-float-ref-and-fitted-rest-pose.png)

Six clip poses with the fitted head (sleep, look, swim, idle, groom, eat):

![Clip poses with the fitted head](images/2026-11-28/17-clip-poses-with-fitted-head.png)

**Checks.** Numbers are from the last run of `fit_head.py`. One head unit is half the width of the skull.

| Still | Camera yaw, pitch, roll (degrees) | Marks miss by (head units) | Outline misses by (head units) |
|---|---|---|---|
| 01 | 0, −14, 17 | 0.03 | 0.03 |
| 02 | −69, −1, 1 | 0.03 | 0.02 |
| 03 | 25, −16, 23 | 0.04 | 0.02 |
| 04 | −52, −8, −8 | 0.02 | 0.02 |
| 05 | 19, 42, −13 | 0.05 | 0.02 |
| 06 | 58, 36, −39 | 0.01 | 0.01 |
| 07 | −104, −6, 41 | 0.04 | 0.02 |
| 08 | 43, −8, 72 | 0.03 | 0.06 |
| 09 | 26, −15, 57 | 0.04 | 0.02 |
| 10 | −67, 31, −39 | 0.04 | 0.03 |

- Camera angles set by eye in the first pass were up to about 20° off. Examples: still 2 was turned 52° by eye and is 69° fitted; still 6 was pitched 15° by eye and is 36° fitted.
- The fitted head measures about 1.1 long : 1 wide : 0.83 tall.
- Eyes: nine dark eye shapes were compared (still 1 left out). The fitted eye is 0.31 by 0.21 head units and leans 60° back from level. For each of the nine, the model's eye seen through the fitted camera is within 0.02 head units and 5° of the still's.
- `build.py` runs: 2993 skin vertices, 37 bones (same bone names as before).
- `face_study.py` runs. All five sheets, both trace strips and the turnaround were inspected. The grey patch and the crack on the side of the head are gone.
- `animate.py -- each keys` runs for all nine clips without errors. The six poses above were inspected.
- The bay file `app/public/otter-cove/otter.glb` was not re-exported (still dated November 22). The app is unchanged.

**Known differences that remain.**

- Still 8 has the largest outline miss (0.06): the game's muzzle front is blunter there than the model's.
- From behind (still 7) the outline now matches, but the crease between the lobe and the skull is softer than in the game, the model shows more of the eye at the edge, and the model's body covers more of the back of the head.
- In still 1 the game's eyes are about half the size they are in the other nine; the model follows the nine.
- The nose size is still set by hand, because its dark shape runs into the mouth line in most stills. Ear and mouth marks are still picked by eye, to within a few pixels.
- The fit assumes cameras with no perspective, and two hand-set colour rules (one for teal water, one for sage water) to find the outlines.
- Parts that no still shows, such as the underside and the back of the head against the body, are held near their starting values, not measured.
- The two cream tones fall in different places than in the game, and the mouth lines are heavier.
- When the eyes close they shrink to nothing; no closed-eye line is drawn. The clip poses have not been re-aimed for this head.

**Next experiment:** Mark the lobe's crease in still 7 and the blunt muzzle front in still 8 as extra lines for the fit, and see whether one more mass or a boxier muzzle closes those two gaps without loosening the other eight stills.

Local files only; no commit, push or deployment.

## Otter eyes, body, flippers and a finer skeleton

**Request (translated):** The eyes can change: not so much black, and the whole eye can be smaller — study this one carefully. The body can change now too; follow what I gave you. You will see your arms and feet look unnatural, and the feet even tuck in toward the body, which is not how it is. Look carefully at my reference. Build the skeleton properly at the same time. It must be very lively and fine. The skeleton and the motion should be lively and natural, not stuttering, and nothing should pass through anything. *(Sent with two crops: the face seen from below in front, and the lower body of the surface-float still.)*

![The owner's two references](images/2026-11-28/18-owner-refs-eye-and-flippers.png)

**What the references show.**

- Face crop (the same view as still 01): each eye is a small dark oval with one white dot. Read through the fitted camera, it is about 0.17 by 0.09 head units. The model's eye, fitted to the other nine stills, was 0.31 by 0.21.
- Body crop: the trunk is a pear, narrow at the shoulders. The near foreleg is a short dark lobe at the side of the chest on the waterline; no separate paw shows. The rock is large and sits high on the chest under the chin. The hind legs do not lie on the belly. They trail out behind in a V like the flukes of a tail: the far one lies just under the surface and shows grey, the near one is lifted out of the water and shows dark with a foam line at its base. No dark tail shows between them.

**What changed.**

- `art/otter-cove-rig/head_form.py`: the eye is 0.235 by 0.135 head units (was 0.314 by 0.212). `fit_head.py` now reports what the nine stills measure but leaves the eye's size as set by hand; it still fits the eye's lean.
- `art/otter-cove-rig/build.py`:
  - Eye glint is a larger share of the smaller eye and sits toward its upper end. Mouth line is thinner.
  - Body is a pear. The tail is short, flat and low.
  - Rock is larger and sits under the chin.
  - Forelegs and hind flippers are built by one new function, `limb()`: a tube of closely spaced rings along a smooth path through the joints. At each joint the skin hands over from one bone to the next across a short blend, so a bend is a curve and not a crease.
  - Forelegs: shoulder inside the chest, elbow out at the side on the waterline, paw on the flank of the rock.
  - Hind flippers: hip under the rump, then a broad flat blade in three parts, trailing behind at 45° to each side.
  - Skeleton: 49 bones (was 37). The back is now six bones from neck to rump (`Neck`, `Chest`, `Spine`, `Belly`, `Hips`, `Rump`) and the tail four. Each foreleg is `Shoulder`, `UpperArm`, `Forearm`, `Paw`; the paw follows a target that rides on the rock, and the elbow points at a pole handle. Each flipper is `Leg`, `Foot`, `Toe`, `ToeTip`. The face gains `Nose` and two `Cheek` bones, which move a soft patch of the head's skin. The names the app uses (`Rock`, `Body`, `Head`, `Chest`, `Paw.L`, `Paw.R`) are kept.
- `art/otter-cove-rig/clip.py`:
  - New controls for all of the above. A bend of the back, tail or flipper is shared across its bones, each a little later than the one before.
  - `reach()` places a wrist at a point in the otter's own space. `sniff()` twitches the nose.
  - New check, printed for every clip: on every frame, how deep each paw, forearm, flipper and the rock sit inside the head, the trunk, the rock and the opposite limb, compared with the rest pose. A point is inside a part when a ray leaving it crosses that part's closed skin an odd number of times.
- All nine clips were re-posed for the new limbs:
  - The head is large on a short neck, so when it lifts, the chin comes down over the chest. In every clip where the head lifts, the paws now draw the rock a little way down the chest first, and carry it back afterwards.
  - Idle: the near flipper drifts up out of the water as in the still; pats are a wrist that leads and a paw that slaps down a beat later; happy feet run from ankle to toe tip with the toes fanning.
  - Eat: the food lifts a short way and the head comes down to it; it stops at the lips. The whisker pads puff while chewing.
  - Groom: the paws circle on the whisker pads, then make two long strokes down the sides of the chest.
  - Swim and forage: the flippers close up and beat like one fluke, the bend running thigh, ankle, toes, toe tips. The forelegs are short stubs out at the sides, as in the underwater stills.
  - Roll, wake, look, sleep: flippers, shoulders, elbows, nose and cheeks join in.
- `art/otter-cove-rig/skeleton_study.py` (new): draws the bones over a top and a side render of the rest pose.
- `art/otter-cove-rig/animate.py`: with a clip name, only that clip is checked and rendered.

**Before and after.** Same cameras in each pair.

Eyes, still 01. Top row: the still and the model before. Bottom row: the still and the model now.

![Still 01 beside the model, before and after](images/2026-11-28/19-eyes-still-01-before-after.png)

Rest pose, game view. Left before, right after.

![Rest pose before and after](images/2026-11-28/20-rest-pose-before-after.png)

Lower body. Left to right: the owner's crop, before, after.

![Flippers: reference, before, after](images/2026-11-28/21-flippers-ref-before-after.png)

From above. Left before, right after.

![Top view before and after](images/2026-11-28/22-top-view-before-after.png)

From the side. Left before, right after.

![Side view before and after](images/2026-11-28/23-side-view-before-after.png)

The skeleton, from above and from the side. Orange bones move skin; the small blue marks are the handles that only steer.

![Skeleton from above and from the side](images/2026-11-28/24-skeleton-top-and-side.png)

Surface-float still beside frame 78 of the idle, where the head is up, the paws hold the rock and the near flipper is out of the water.

![Float still beside idle frame 78](images/2026-11-28/25-float-ref-and-idle-frame-78.png)

Nine clip poses before this pass (idle 78, idle 130, eat 22; groom 22, look 24, sleep 36; swim 8, forage 20, wake 34):

![Clip poses before the new limbs](images/2026-11-28/26-clip-poses-before-new-limbs.png)

The same nine frames now:

![Clip poses with the new limbs](images/2026-11-28/27-clip-poses-with-new-limbs.png)

Every second frame of three stretches: the idle's pats (frames 72–94), the idle's happy feet (118–140), one swim loop (0–22).

![Every second frame: pats, happy feet, swim](images/2026-11-28/28-every-second-frame-pat-feet-swim.png)

**Checks.**

- `build.py` runs: 3701 skin vertices, 49 bones, of which 45 move skin and 4 only steer. No vertex follows more than 3 bones. The elbow pole is checked at build time: turning it on moves the rest pose by less than 0.002.
- Eyes in still 01 through the fitted camera: the still's are 0.17 by 0.09 and 0.16 by 0.09 head units; the model's now read 0.15 by 0.12. Before they read about 0.22 by 0.16.
- `animate.py -- each all` runs for all nine clips. The clearance check covers 18 pairs on every frame, 930 frames in all. First run after the new limbs: six of the nine clips reported parts passing through others, mostly the rock and paws into the chin (up to 0.23 units deep). Last run: all nine clips report nothing passing through anything. The check allows 0.02–0.03 units of press beyond the rest pose, for soft fur.
- The check itself was wrong twice before it was right. First it treated painted marks on the head as solid; then it trusted face directions, which are mirrored on one side. It now uses only closed pieces of skin and counts ray crossings.
- Speed report for six points (head, paws, toe tips, tail tip) on every frame: in every looping clip the change of speed across the seam is no larger than changes elsewhere in the same loop (the largest is 0.41 units per second at the swim's toe tip, against 0.64 inside that loop). The largest changes of speed in one frame are the pat landings (idle, frames 78 and 92), the toe wiggle after the roll (frame 58), and the dream kick in sleep (frame 95); all are meant to be sharp.
- All nine clips were rendered at every frame and saved as videos in `art/otter-cove-rig/preview/`. The nine poses and the three frame strips above were inspected. The videos were not watched at full speed by the developer.
- `face_study.py` and `fit_head.py` still run.
- The bay file `app/public/otter-cove/otter.glb` was not re-exported (still dated November 22). The app is unchanged, and the app's tests were not run because no app file changed.

**Known differences that remain.**

- The model's eye in still 01 is a little shorter and rounder than the game's (0.15 by 0.12 against 0.17 by 0.09). In the other nine stills the model's eye is now smaller than the game's, by choice.
- The foreleg at rest still reads as a separate upright post from the side. In the still it is a wider, softer lobe that melts into the chest.
- The trunk may be a little stouter than in the float still. This was judged by eye only; the two cameras differ.
- The flipper tips are round. In the still the far flipper comes to a blunt point.
- The rock stands in for whatever is held. In swim it is tucked inside the chest, and that clip leaves it out of the check.
- The clearance check does not cover the chin against the chest, the tail, or the ears and whiskers.
- The white broken line at the waterline belongs to the review stage, not to the otter.
- The export script has not been run with this skeleton. When the bay file is re-exported, the app's rig code and tests must be run against it.

**Next experiment:** Re-export to a scratch file (not the bay file), load it in the motion study page, and play the idle and eat clips there, to see whether the baked paw targets and the shared bends survive export at the game's frame rate.

Local files only; no commit, push or deployment.
