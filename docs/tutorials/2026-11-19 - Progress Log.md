# 2026-11-19 - Progress Log

## Surface roll, and the Blender otter playing in the browser

**Request (translated from the user's message):** "I think it is pretty good now. Please continue."

This answered the restyled floating otter from 2026-11-18. The plan agreed before it was: make the surface roll next, and bring the fur edge and waterline look into the web page.

**What changed.**

- The Blender scripts in `art/otter-cove-rig/` were split so several clips can share one rig: `clip.py` (named channels and keying helpers), `idle_float.py` (the idle from yesterday, unchanged), `roll.py` (new), `animate.py` (writes all clips and renders review frames) and `export_game.py` (writes the file the page loads). They replace yesterday's `animate_idle.py`.
- A new hand-keyed clip, `roll`: 84 frames at 24 fps (3.5 s). The beats are: notice and wind up, roll onto the belly, glide belly down, duck the head and roll up, splash down, settle. It starts and ends on the first pose of the idle, so the two clips can follow each other.
- The otter and both clips are exported to `app/public/otter-cove/otter.glb` (525 KB).
- A new page, `app/otter-motion.html` ("Otter motion study"), plays the clips. It rebuilds the Blender look in the browser: flat two-tone colour, eight fur layers with square tufts, a pale veil and a broken white line where the body meets the water, and golden kelp tips. Controls: Roll (or Space), Speed (1×, 0.5×, 0.25×), Pause, and drag to look around. Thin rings spread on the water during the roll and, more faintly, while floating.

**Why.** The earlier otter in the page was moved by formulas, and the user said it looked like a simulated robot. Here the page only plays poses that were set by hand in Blender, so what is reviewed in Blender is what moves in the browser.

**Blender review.** Every second frame from 8 to 56, read left to right, top to bottom:

![Roll: 25 frames from wind-up to splash down](images/2026-11-19/01-roll-key-poses.png)

![Roll clip rendered in Blender](images/2026-11-19/02-roll-loop.gif)

**In the browser.** Floating idle, then six moments of the roll (wind up, on the side, belly down, ducking, rolling up, splash down):

![Motion study page: floating with the rock on the chest](images/2026-11-19/03-motion-study-floating.jpg)

![Motion study page: six moments of the roll](images/2026-11-19/04-motion-study-roll-poses.jpg)

The page with its controls, paused during the belly-down glide:

![Motion study page with the Roll, Speed and Pause controls](images/2026-11-19/05-motion-study-page.jpg)

**Checks.**

- The scripts ran in Blender 5.0.1 without errors. The roll has 400 keys on 46 channels.
- `tests/otter-motion-asset.test.mjs` passes (4 tests): the file has one skin with 29 joints, fur lengths on every part and both clips; the idle is 9 s and closes on its first pose; the roll is 3.5 s and starts and ends on that same pose; the body turns once around.
- `tests/otter-world.test.mjs` still passes (8 tests). `tsc -b` and `oxlint` report nothing for the new files.
- In the browser: the Roll button and the Space key each start the roll, the label changes to "Rolling over" and returns to "Floating, rock on chest" after about 3.5 s, a second roll can follow, and a request during a roll is ignored. Speed and Pause change playback as labelled. One measurement showed 120 frames per second with 35 draw calls and 24,952 triangles. No page errors were seen.

**Limits.**

- The motion was reviewed as still frames and frame strips, not judged in motion. The user has not yet reviewed the roll.
- The roll is authored for appeal. It is not recorded sea otter behaviour, and the page says so.
- The rings on the water are simple circles. There is no splash, spray or wake yet.
- The pats in the idle are still small and hard to read.
- The cove study page (`otter-world.html`) still shows the earlier code-built otter.
- The motion study page runs in the development server only; it is not part of the production build.
- Hovering under water, swimming, dashing and diving have not been started.

**Next experiment:** Branch a dive from the belly-down glide (around frame 30 of the roll), so the roll can end either back on the surface or under water.

Local files only; no commit, push or deployment.

## The Blender otter replaces the bay otter, with seven more keyed clips

**Request (translated from the user's message):** "Now update this into my current project. I want this otter, and the motions and animation should all follow this approach."

"This" was the roll preview from Blender (`art/otter-cove-rig/preview/roll.mp4`), open when the request was made. "My current project" was read as Sekiu's bay in the Birthday Atlas (`?birthdays=1`, then **Bay**). The user has not yet confirmed that reading.

**What changed.**

- Seven new hand-keyed clips, written with the same `clip.py` helpers as the idle and the roll, one script each in `art/otter-cove-rig/`:
  - `swim` (1 s loop): belly down, head up, a wave running from chest to tail, hind feet trailing.
  - `forage` (2.5 s loop): head down, paws pressing and patting in turn, hind legs paddling.
  - `eat` (3.5 s loop): on the back, food lifted to the mouth, three bites, then chewing.
  - `sleep` (6 s loop): eyes shut, head turned, one long breath, one small twitch.
  - `groom` (5.5 s loop): paws leave the rock, scrub the cheeks, stroke the chest, return.
  - `look` (5 s loop): head lifts and turns to each side, with blinks and ear twitches.
  - `wake` (2.75 s, plays once): eyes open, a stretch, a shiver, then the first pose of the idle.
- `clip.py`: choosing a clip now clears every bone first. Without this, a clip that did not key a bone kept the previous clip's value (the first `eat` render showed only a brown back, left over from `forage`).
- `export_game.py` was run again. `app/public/otter-cove/otter.glb` now carries nine clips (1.4 MB). Every clip keys all 29 bones.
- `app/src/otterWorld/otterAsset.ts` (new) loads the file and rebuilds the flat look and fur layers. The motion study page and the bay share it. `flatMaterial.ts` gained a scene tint, an optional coat colour per otter, and a way to shrink the rock out of sight.
- `app/src/OtterClipRig.ts` (new) is the otter the bay uses. For each activity it plays one clip. When the next activity is played the other way up, it turns the otter over with the roll clip: the first part of the roll to go belly down, the second part to come back up. The rock is put away while the chest is turned under, and the clam takes its place when carried. A swimmer tilts along its path. After sleep, the stretch plays before the idle.
- `app/src/BirthdayBayScene.ts`: four small edits. Sekiu and both companions are now `OtterClipRig`; the companions get slightly different coats and fewer fur layers; the otters follow the scene's daylight. The observation steps, the camera, the clam and the labels are unchanged. The earlier rig (`SekiuBlenderRig.ts`) and its tests are untouched.

**Why.** The user asked for this otter and this way of making motion. The scene still decides where the otter goes and what it is doing; the body's motion now comes only from poses set by hand in Blender.

**Before and after.** Same moment of the observation (10.6 s in, "Rubbing her cheeks, then smoothing her fur", Follow view). The before image is a page screenshot with the interface. The after image is the 3D view only, captured from the canvas, so the framing differs slightly.

![Before: the earlier otter in the bay](images/2026-11-19/06-bay-before-surface.jpg)

![After: the Blender otter in the bay](images/2026-11-19/08-bay-after-surface.jpg)

Under water, both at the label "Reaching for the clam". The cameras are not matched: the after image uses the **Dive underwater** view.

![Before: the earlier otter reaching for the clam](images/2026-11-19/07-bay-before-underwater.jpg)

![After: the Blender otter reaching for the clam](images/2026-11-19/09-bay-after-underwater.jpg)

**The observation, stepped through.** Looking around; rolled onto the belly; swimming; diving:

![Look, roll over, swim, dive](images/2026-11-19/10-bay-surface-to-dive.jpg)

Searching; both paws on the shell; rising with the clam; reaching the surface:

![Search, paws on the shell, ascent with the clam](images/2026-11-19/11-bay-search-and-ascent.jpg)

Rolling back up; settled with the clam; eating; swimming away afterwards:

![Roll up, settle, eat, swim away](images/2026-11-19/12-bay-roll-up-and-meal.jpg)

Sleeping; the wake stretch; **Coast view**; the same otters at 20:15 solar time:

![Sleep, wake, coast view, evening light](images/2026-11-19/13-bay-rest-coast-evening.jpg)

The portrait in the **Explore** panel is drawn from a copy of the otter and has no waterline:

![Explore panel portrait](images/2026-11-19/14-bay-portrait.png)

**Blender review.** Four evenly spaced frames from each new clip, one clip per row: swim, forage, eat, groom, look, sleep, wake. Swim and forage are lifted out of the review water so the pose can be read. In Blender the rock stands in for the food and stays visible under the swimmer; in the bay the clam replaces it and the rock is hidden.

![Seven new clips, four frames each](images/2026-11-19/15-new-clips-key-frames.jpg)

Each clip is also rendered as a video for review in motion: `art/otter-cove-rig/preview/swim.mp4`, `forage.mp4`, `eat.mp4`, `groom.mp4`, `look.mp4`, `sleep.mp4` and `wake.mp4`.

**Checks.**

- The scripts ran in Blender 5.0.1 without errors.
- `tests/otter-motion-asset.test.mjs` (7 tests): nine clips with the expected lengths; every clip keys all 29 bones; every loop closes on its own first pose; clips played on the back stay belly up while `swim` and `forage` stay belly down; the wake ends on the first pose of the idle; the earlier idle and roll checks.
- `tests/otter-clip-rig.test.mjs` (5 tests, new) runs the bay's otter on the real file: each activity plays its clip; sleep is followed by one stretch; float to swim goes through the roll and ends belly down with the rock put away; swim to eat rolls back with the food between the paws; no step turns a bone more than 0.2 rad; a diving swimmer points down and a rising one points up; a paused frame changes nothing; `reset()` returns to the idle.
- That test found one fault, now fixed: on the way back up, the cross-fade was still running when the turn began, so the body turned faster than it was keyed. The rig now joins the roll five frames earlier, so the fade is over before the turn.
- All 115 tests in `app/tests` pass. `tsc -b` and `oxlint` report nothing.
- In the browser the observation was stepped at 30 frames per second with a test clock, because the tab was in the background. Stages 0 to 9 advanced in order, the paws came within 0.07 of the clam at "Both paws meet the shell", **Replay observation** restarted it, and no page errors were seen.
- The motion study page (`otter-motion.html`) still loads and rolls after the loader was shared.

**Limits.**

- The seven new clips are first passes. The user has not reviewed them. During development they were checked as still frames and frame strips, not judged in motion.
- All clips are authored for appeal. They are not recorded sea otter behaviour, and the scene is not a live view of Sekiu.
- The real frame rate in the bay was not measured. Each otter draws its fur as extra layers (eight for Sekiu, five for each companion).
- In Follow view the otter sits low in the frame while it searches the seabed, and the camera passes very close to it for a moment during the ascent. The scene's camera was not changed, and the same moments were not compared with the earlier otter.
- After the ascent the otter is nose up for a moment before it rolls onto its back.
- The clam is still the scene's lit prop, not drawn in the flat style.
- **Pause** was checked only in the test, not in the browser.
- Not switched: the shore study (`?shorestudy=1`), the bay composition (`?baystudy=1`), Otter Cove (`?agents=1`) and the cove study page (`otter-world.html`) still show their earlier otters.
- No water trail, bubbles or splash yet.

**Next experiment:** Watch the seven clips in motion and name the one that looks least natural; rework that one first.

Local files only; no commit, push or deployment.
