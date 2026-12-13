# December 1 — Softer materials and connected swimming

**Request (translated):** Colours are separated, but rocks still resemble simple blocks, kelp feels stiff, and the upright otter pose is unnatural. Refine the existing materials and motion without adding objects.

**Changes.** The existing rock instances now use irregular rounded shoulders, broad painted patches, sparse pale strokes and restrained seams. These are procedural surface marks, not hand-painted texture maps. Kelp straps have more cross-sections, cupped surfaces and varying twist. Current bends them progressively from their anchored roots; travelling phase offsets let the tips lag. The depth-shadow pass uses the same deformation and is released with the habitat.

The imported skeletal clips remain. The runtime layer limits steep travel pitch, distributes a small bend through the spine, counter-rotates the neck/head and eases into turn banking. The extra offsets are removed before each mixer update to prevent accumulation. Playback speed uses actual three-dimensional displacement. Diving begins before horizontal arrival; surfacing follows a forward arc instead of a vertical elevator. Foraging sheds residual travel pitch faster and has a small counter-tilt. Existing food, energy, current and collision rules remain.

**Before.** Captured November 30 before these edits from the user's paused preview. Its Follow camera and 950 × 731 viewport differ from the new 1280 × 720 Dive verification. The user's experiment was not reset. These are development views, not a matched ecological comparison.

![Before: previous rock and kelp treatment](images/2026-11-30/soft-motion-before.jpg)

**After.** Actual running Washington/June-noon preview, during ascent after collecting a meal. The pale sand, cooler rocks and ochre blades remain separated. No objects were added.

![After: rounded painted rocks, twisting kelp and an ascending swimmer](images/2026-12-01/soft-material-forage.jpg)

**Checks.** Production build and targeted lint passed. Eighteen real-rig, motion and ecology-agent tests passed, including continuous banking, bounded ascent/descent pitch, paused joints, held-food alignment, forward surfacing and deterministic replay. A missing newline in the new kelp vertex shader was found in browser verification and corrected; after a clean reload the plants and their inventory thumbnail render again. The build retains the existing postcard mixed-import warning.

**Limits.** The brush treatment remains a procedural approximation of the supplied painted reference. The screenshots do not establish motion quality alone: the browser was observed through diving, foraging and ascent, while automated checks cover continuity. No claim is made that all seeds, seasons or manual camera angles match the reference. The existing character mesh and keyed clips were not reauthored.

**Next experiment:** Record a fixed-camera side view of one full forage-and-surface cycle to assess silhouette and tip lag without camera motion. Local changes only; no commit, push or deployment.

**Documentation check.** Both JPEG files exist and were inspected during capture. The canonical note opens through the Obsidian vault quick switcher. Its window became unavailable before scrolling to the embedded after-image, so that final in-vault image check remains unverified. The clean browser reload reported no console errors after the shader fix.


## Second pass — directed brushwork, leaf recovery and visible articulation

**Request (translated, paraphrased):** Rock paint still looks like spots; kelp is stiff; ascent moves the whole animal diagonally. Study the four references, refine the existing content and provide actual moving evidence. The held clam is too small relative to the otter: use the stone grip as the scale reference.

**Reference reading.** The supplied underwater stills separate cream sand, cool grey-blue or mauve rock, ochre/burgundy broad algae and clear cyan water. Large curved silhouettes carry the composition. A few directional pale edges describe rock turns; small circular stains do not. Plant density gathers on rock shoulders with clear sandy routes between stands. The surface reference combines broad folded blades with broken water highlights. These are pose and art-direction references, not evidence of the exact animation timings.

**Implemented.** Rock material now uses tapered directional strokes, broken pale edges and two restrained fracture strokes instead of noise patches. The clam, crab and small stone share a quieter dragged-stroke treatment. The held clam previously had an extra 0.36 scale and another 12% reduction during eating. It now matches the authored stone's approximately 0.40 model-unit width; its centre is corrected and its size stays constant while eating. This is a readability choice, not a biological size claim.

Kelp blades now open from narrow attachments into broader cupped leaves, with tip fold-back, variable width, twist and delayed current response. Deformation also drives the shadow pass. No new prop types or decorative objects were added. The existing plant placement still samples depth, rocky substrate, biomass and obstacle clearance.

The seabed generator now combines shallow shelves, a reef bench, an outer pocket and a curved sandy connection instead of one narrow trench. The same generated bed feeds substrate, local flow, planting, food patches and movement. This remains a bounded illustrative bay, not an infinite world or surveyed bathymetry. Broad kelp habitat context: [NOAA Olympic Coast kelp](https://olympiccoast.noaa.gov/science/habitat/kelp.html) and [seafloor habitats](https://olympiccoast.noaa.gov/science/habitat/seafloor.html). Tropical decorative species from the reference are not added as Washington habitat claims.

The actual imported skeleton now layers a phase-delayed swimming cycle through chest, spine, hips and tail; the head counters the bend, and root pitch is reduced. The authored clips remain. An initial recording exposed foreground-rock camera obstruction; the final camera also checks its interpolated sight line against rendered terrain.

**Evidence.** The baseline is a paused surface frame; it is not a matched underwater material comparison. The video is captured directly from the running BirthdayBayScene canvas at normal simulation speed. It is not generated animation. The review page is a development-only entry, outside the product UI.

![Before: paused surface preview](images/2026-12-01/stroke-motion-before.jpg)

[Actual continuous runtime recording](images/2026-12-01/habitat-motion-final.mp4)

![After: frame from the actual recording](images/2026-12-01/stroke-motion-final.jpg)

**Checks and limits.** The real-GLB rig, habitat, ecology-agent and movement suite passed 23/23 checks. After the held-clam correction, the seven rig tests and two coastal-prop tests passed again, including hinge movement and sloping-bed clearance. Production build passes; its existing mixed static/dynamic postcard import warning remains. Reference fidelity is still an art review, not established by these tests. The crab silhouette and otter source mesh were not rebuilt in this pass. The ecology's generic held-meal mesh is still a clam even when the food accounting represents urchins; species-specific carried food is an unresolved mismatch. No commit, push or publication.

**Next experiment:** Compare a fixed side-on camera with Follow during the same seeded ascent, then review grip contact through the entire eating clip rather than one attractive frame.

**Final capture metadata:** 44.762 seconds, 1280 × 720, 889 recorded frames (approximately 19.9 fps). The MP4 is a resized H.264 encode of the canvas recording with original timestamps, no interpolation or speed change. Frame 12 shows the underwater forage without the earlier foreground occlusion; frame 25 shows the held clam beside the face. Both were inspected. The paused browser preview reports no console errors. Obsidian opens the canonical daily note, but its live view still showed the earlier section; this pass's newly appended image rendering was not verified in-vault.

![Held clam at the authored stone-grip scale](images/2026-12-01/clam-grip-final.jpg)


## Otter face and head-to-body proportion from an illustrated reference

**Request (translated):** First follow this one's face and its head-to-body proportion. Please get it right this time: look carefully, think carefully, and change it carefully.

The owner's reference is an illustrated sheet of four sea otters. Only its face and its proportion were used in this pass.

![Owner reference: illustrated sea otters](images/2026-12-01/otter-face-ratio-reference.jpg)

**What was measured on the reference.** Pixel counts on the image, not estimates by eye.

- The floating otter's head is about 0.65 as wide as its body. The model's head was 0.79 as wide as its body.
- With the head one unit to each side: the eyes are small upright ovals, about 0.16 across and 0.22 tall, half a unit out from the middle. They are level with the top of the nose.
- The nose is as tall as it is wide, about 0.42 across. A short line runs down from it to a narrow mouth.
- The ears are small dark nubs on the edge of the head, level with the eyes.
- The face is nearly flat. In the turned heads, both eyes still show beside the nose.

**What changed (preview only).**

- `art/otter-cove-rig/build.py`: the head's half-width is 0.29 instead of 0.36, and its centre moves in along the Head bone. Each eye is a small round bead with a pin-prick white dot. The shut-eye curve is wider than the open eye, so a sleeping face still reads. The mouth is narrower. The ears are smaller.
- `art/otter-cove-rig/head_form.py`: eyes, ears and nose are placed from the reference measurements. The muzzle, bridge and whisker pads sit about 0.15 of a unit further back. The skull is squared off a little.
- `art/otter-cove-rig/look_check.py` (new): five fixed cameras, so every later change can be compared with the render before it.
- Not changed: coat colours, the pale belly, limbs, fur shells, and every clip's keys. `export_game.py` was not run. The bay `otter.glb` still has the larger head.

Face from straight in front. Left: the reference. Middle: before. Right: after.

![Face: reference, before, after](images/2026-12-01/otter-face-reference-before-after.png)

Head against body, from above with no perspective. Left: the reference's floating otter, turned to lie the same way. Top right: before. Bottom right: after.

![Head and body: reference, before, after](images/2026-12-01/otter-head-body-reference-before-after.png)

The same game camera. Left: before. Right: after.

![Game camera before and after](images/2026-12-01/otter-game-view-before-after.png)

Front, three-quarter and side. Top row: before. Bottom row: after.

![Face turnaround before and after](images/2026-12-01/otter-face-turnaround-before-after.png)

Four clips on the new head: sleep, groom, eat, look.

![Clips with the smaller head](images/2026-12-01/otter-clips-with-smaller-head.png)

**Checks.**

- `build.py` finished: 3775 skin vertices, 7265 with fur, 51 bones. Head width 0.58 against body width 0.91 is 0.64.
- `animate.py -- each`: all nine clips reported that nothing passes through anything. Stills of sleep, groom, eat, look, idle, swim and roll were inspected.
- `preview/idle_float.mp4` was rendered again: 216 frames, 9.0 seconds. Frames 11, 100 and 125 were inspected. The video was not watched at speed. The earlier file is kept as `preview/look-check/before/idle_float.mp4`.
- The other eight preview videos still show the earlier head.
- The six image files exist and were inspected. The note was opened in Obsidian; how the images render there was not checked.

**Known differences that remain.**

- The reference head is tan, with ochre strokes on the cheeks and forehead, and it has no whiskers. The model's head is still plain cream with whiskers.
- The reference body is one dark brown. The model still has the pale grey belly and the white fringe at the waterline.
- At rest the model's face points at the sky. From the game camera the far eye sits at the edge of the head. The reference otters turn their faces toward the viewer. The pose was not changed.
- The groom clip reaches for the cheeks at fixed places. It passed the clearance check and the paw sits beside the cheek in frame 18, but the contact was not measured.

**Going back.** The earlier values are written beside the new ones in `head_form.py` and `build.py` (head half-width 0.36, head centre `(0, -.54, .22)`, the fitted eye, ear, nose, muzzle and skull numbers).

**Next experiment:** Judge the face and the proportion from these stills first. If they hold, change one more thing only: the body coat, to one dark brown without the grey belly, again as a preview.

Local files only; no commit, push, deployment or glb export.


## Unified habitat pass — environment and props in the running bay

**User request, translated:** Apply the four supplied references across the environment, otter and food together; the environment still looked unchanged. Keep the held clam readable and comparable to the stone. Show real motion rather than only a still.

**Reference decisions.** The four references separate cream sand, cool blue-grey rock, ochre ribbon kelp and selected muted rose foreground shapes. Their density comes from clusters and open routes, not uniform scatter. The broad painted planes matter more than small texture. Costumes, shipwrecks and tropical-looking coral were not copied into the temperate habitat.

**Implemented.** The shoreline slope is broader. Existing rock types now form flattened ledges, overlapping reef shoulders and smaller fragments; top and underside colours are blocked in and the paint follows directed strokes instead of spots. The terrain preserves warm sand beside cool exposed substrate. Kelp uses narrower cupped straps, reduced axial twist, drooping tips and delayed current motion; ochre and muted rose stands separate visually. Low ribbon meadows have dense interiors and feathered edges, rooted against the sampled bed. Existing red growth and open cup clusters are grounded along rock skirts.

The crab has a matte carapace wash and tapered joint profiles. Clam paint has a broken growth ridge, a thin lighter rim and darker hinge. The held clam retains the corrected native stone-grip scale. The main otter has a darker coat for separation from sand; the duplicate actor-attached white waterline is disabled so the water's own contact effect can read. Resource urchin height now scales with its body to remove the small-animal ground gap.

**Procedural connection.** The same seeded terrain, substrate, flow obstacles and ecology still govern placement, bending, food search and travel. This is a bounded illustrative coastal habitat, not a reconstructed real aquarium or a surveyed coastline. Object counts of existing vegetation/rock types changed; no new prop category was introduced.

**Before — actual main application.** This was captured during the Dive camera transition. It is useful as a baseline, but it is not a pixel-matched comparison with the underwater frame below.

![Main application baseline](images/2026-12-01/unified-environment-before.jpg)

**After — actual renderer recording.**

![Underwater terrain, rock shoulders and rooted vegetation](images/2026-12-01/unified-underwater-after.jpg)

![Held clam relative to the otter and waterline](images/2026-12-01/unified-clam-contact.jpg)

[Play the actual habitat recording](images/2026-12-01/unified-habitat-motion.mp4)

**Checks and limits.** The regional habitat, coastal prop, real GLB rig, ecology-agent and motion checks passed (25 tests) before the final contact-height adjustment. The recording uses the application's actual scene class at pixel ratio 1; frames are captured directly, with no generated or interpolated animation. The source GLB was not re-exported in this pass. Paint remains shader-based rather than a bespoke hand-painted texture atlas. The ecological prey account still represents urchins while the generic held-food asset is a clam; that existing semantic mismatch is not solved by this art pass. No publication, commit or push.

**Next experiment:** Compare the same seed and camera at morning and sunset to check whether the material separation survives the lighting change, before expanding content.

**Final verification for the unified pass:** The production build and targeted lint completed successfully after the contact-height correction; the eight ecology-agent tests passed again. The browser reported no renderer errors during the final recording. The MP4 is 44.607 seconds, 1280 × 720, with 978 captured frames (about 21.9 fps); no frame synthesis or speed-up. Frames at 10 and 25 seconds were inspected. The existing mixed static/dynamic postcard-import build warning remains.

![Actual crab and clam materials in the main application](images/2026-12-01/unified-coastal-props.jpg)

**Playback/documentation check:** Browser playback was observed advancing through descent and ascent (approximately 5 and 19 seconds); the 25-second held-food frame was separately inspected. The canonical files and media exist. Obsidian was opened, but its stale note view and an invalidated accessibility element prevented verification of the newly appended images there; Obsidian rendering of this new entry remains unverified.


## A kept coast — shape, ecology and a birthday postcard

**User request, translated/paraphrased:** Implement the discussed procedural-world loop together, rather than leaving the visitor watching one animal. Keep the birthday and postcard connection, but make native habitat and visible environmental consequences the focus.

**Implemented locally.** The existing Seattle aquarium camera entry leads to a separate illustrative wild coast. The new Habitat workshop keeps the current regional configuration and seed, lets the visitor change bay opening, shallow shelf and rocky ground, and restores the kept configuration on demand. Another coast changes the seed explicitly. Shape changes rebuild the shared bed, substrate, placement and local-flow field. Turbidity changes light penetration.

The connected bay has observation viewpoints for sandy shallows, kelp/reef, deep channel and quiet water. Viewpoints search the generated bed and choose a clear line across it; they are not disconnected scenes. Optional overlays show seabed light, food, current arrows and the agents' actual recent travel paths. Fast growth advances ecology while retaining normal swimming time. Satiated otters can seek a quieter kelp shelter instead of remaining at an arbitrary resting point.

Sand patches now supply clams and rock patches supply grazing urchins. Ground clams use the same cupped painted valves as the discovery and carried clam. The held prey type follows the harvested patch. The internal legacy stock field remains named `urchins`, but sand stock does not graze kelp.

**A controlled comparison.** Compare 12 days rebuilds both variants from the same seed and fixed-step initial agent state. It holds the kept sunlight, population, tide and external current forcing constant. The visible shape controls and turbidity are the only permitted differences. Both captures use the same overview camera and simulation duration; trial controls are locked except cancellation. This compares the habitat consequences of a generation rule, not the fate of identical individual kelp plants. Changing substrate or depth can also change suitable initial resource sites.

**Observed desktop trial.** Washington profile, seed 4822; opening 50% → 90%, other conditions unchanged. After twelve model days, displayed mean flow was 0.17 → 0.23, kelp cover about 31% → 29%, seabed light 28% → 25%, collected meals 2 → 3 and cumulative travel 63.21 → 99.87 model units. These are outcomes of this illustrative run, not ecological measurements or forecasts.

The two actual captures, changed setting and readings feed a single birthday postcard. The user's message and the real Sekiu photo remain; preview and PNG export use the same renderer. This is a postcard, not a new scrapbook. The completed card persists on this device. The kept live experiment still lasts for the mounted session; full simulation persistence across reloads remains future work.

**Before — existing running bay, before the new workshop:**

![Existing bay before the workflow](images/2026-12-01/habitat-workshop-before.jpg)

**After — actual application and downloaded artifact:**

![Embedded official camera entry](images/2026-12-01/habitat-live-entry.jpg)

![Same-coast comparison and habitat observations](images/2026-12-01/habitat-workshop-after.jpg)

![Actual downloaded comparison postcard](images/2026-12-01/habitat-comparison-postcard.png)

**Verification.** The existing full test suite passed 147 tests after the shared-field/agent changes. After final camera/food rendering and postcard validation changes, 19 targeted tests passed and the production build passed. Targeted lint reports four effect-state warnings (two existing Atlas paths, two new workshop synchronization paths), no errors. The pre-existing mixed static/dynamic postcard import warning remains. Browser checks covered Seattle → camera → wild coast, shape application, restoring the kept coast, paired trials, observation controls and a successful PNG download. The official YouTube player loaded and displayed its dark camera image after playback; animal visibility is not guaranteed by the external stream. Mobile layout has not been verified in this pass.

The [official Seattle camera page](https://www.seattleaquarium.org/animals/live-cams/) still links to the embedded video used here. No new paid service, publication, commit or push. Terrain and current are authored teaching approximations; biological calibration, real bathymetry, sediment transport and unlimited world streaming are not implemented.

**Next experiment:** Hold the seed, camera and duration fixed; compare a steeper sandy shelf with a broader rocky shelf and inspect whether food accessibility and resting routes change in understandable ways. Evaluate art fidelity separately from these model outcomes.


**Final browser/document check:** A second completed 50% → 90% opening trial reproduced the same displayed readings. Restore returned the opening to 50%; the workshop then reran successfully with navigation/scene controls inert during calculation. Flow trails were visible in the overview, seabed arrows and cupped clam instances were inspected underwater, and the growth-speed toggle returned to normal. A fresh page opened without console errors and recovered the saved comparison postcard. The earlier development tab retained one hot-refresh dependency-array warning from editing; it did not recur in the fresh page. The final PNG is 1950 × 1380; saved screenshots are genuine JPEGs. The updated tutorial and its exported-card image were visibly verified in Obsidian reading mode.

![Connected underwater observation and local arrows](images/2026-12-01/habitat-connected-underwater.jpg)


## The painted otter on the cove skeleton, in the bay

**Request (translated):** I made a new sea otter in another Cursor project. Bring the new model over, combine it with the earlier skeleton and animations, and put it in the world so I can look. A follow-up asked for only three or four otters for now.

**Which skeleton and clips.** The new model came with its own 18-bone skeleton and four draft clips (Float, Groom, Roll, Stand). The bay's behaviour needs nine: floating, eating, grooming, looking, sleeping, waking, the roll, swimming and searching the seabed. So the new mesh was put on the otter cove skeleton and plays its nine clips. The new model's own skeleton was used once, to lay the standing model into the floating rest pose.

**What changed.**

- `art/otter-cove-rig/painted/fit.py` (new): lays the painted model on its back, moves the cove skeleton's joints onto it, weights it to the 47 cove bones, adds a shut-eye curve for each eye and keeps the rock. Source files are copied under `painted/source/`.
- `clip.py`, `animate.py`, `common.py`: with `OTTER_RIG=painted` the same clip scripts write the clips for the painted otter. Paw places are carried across to the new body. The head lifts back further when swimming belly down, because the painted rest pose curls the head more. `groom.py` has a cheek place measured on the painted head.
- `painted/export_game.py` (new) writes `app/public/otter-cove/otter-painted.glb` and six coat images under `coats/`.
- `app/src/otterWorld/flatMaterial.ts`, `otterAsset.ts`, `OtterClipRig.ts`: the otter material can take a painted coat; the loader knows the painted file and its coats.
- `app/src/BirthdayBayScene.ts`: the bay uses the painted otter, four at most (Sekiu and three companions). Adding `?otter=classic` to the address shows the earlier otter. `otter.glb` is untouched.

The painted model fitted to the cove skeleton, in its rest pose, in Blender:

![Painted otter fitted to the cove skeleton](images/2026-12-01/painted-otter-fitted-rest.png)

The sleep clip on it, with the shut-eye curves:

![Sleep clip on the painted otter](images/2026-12-01/painted-otter-sleep-clip.png)

**Before, in the bay.** Coast view and the follow view, with the earlier otter. Same 1600 × 900 window. The simulation was not at the same moment as in the after frames.

![Before: coast view](images/2026-12-01/painted-otter-before-coast.png)

![Before: follow view under water](images/2026-12-01/painted-otter-before-underwater.png)

**After, in the bay.** Eating an urchin at the surface, with the reddish companion beside it:

![Painted otter eating at the surface](images/2026-12-01/painted-otter-in-bay.png)

Swimming up after collecting an urchin:

![Painted otter swimming up from the seabed](images/2026-12-01/painted-otter-forage.jpg)

Coast view:

![Painted otters from the coast view](images/2026-12-01/painted-otter-coast.png)

[Recording from the running bay, 24 seconds](images/2026-12-01/painted-otter-in-bay.mp4): searching, swimming up, eating at the surface.

**Checks.**

- The clip scripts report nothing passing through anything on eight of the nine painted clips. In `groom` each paw presses 0.020 to 0.021 into the cheek on one frame; the allowance is 0.020. On the painted body the check covers paws, forearms, flippers and rock against the head, trunk and rock. One limb against the other is not checked.
- The cove otter's clips were written again with the changed scripts: all nine clear on 18 pairs, same key counts as before.
- `tests/otter-painted-asset.test.mjs` (new), `otter-clip-rig` and `otter-motion-asset`: 17 passed. Type check passed.
- The bay was opened in headless Chrome at 127.0.0.1:5174. No console errors or warnings. The page drew 60 frames a second at 1600 × 900 with three painted otters, on this machine. The recording was captured at 12 frames a second and plays at true speed; it was sampled as stills, not watched through.
- With `?otter=classic` the earlier otter loads as before.

**Known differences that remain.**

- The painted mesh is 92,000 triangles per otter. It ran at full speed here; other machines were not tried.
- In the surface frame the companion overlaps Sekiu's head. The bay's spacing between otters was not changed.
- The rock is still the earlier flat grey rock.
- The hind flippers trail flat behind, as the cove clips expect. The painted model's own float has the feet up out of the water.
- The preview videos under `art/otter-cove-rig/painted/` were not rendered. Only key poses were.
- Mobile was not checked.

**Next experiment:** Look at the painted otter in the bay through one whole cycle (float, groom, sleep, dive, eat) and note which clip looks least right on the new body.

Local files only; no commit, push or deployment.

---

## Arm and shoulder during swim (user feedback, translation)

> **Withdrawn the same day.** The cause given here was wrong and every change listed in this section was undone. The section stays as a record of what was tried. See "Forelegs while swimming: the clip, not the skin" below.

**User (translated):** While swimming, the arms read like separate cylinders detached from the body; the shoulder join is wrong. Rework the arms at the source, keep the painted look and short proportions, and check the other clips.

**Cause.**

1. **Skin weights.** The sculpted otter melts the upper arm into the chest (`smin` 0.075 in `otter_sdf.py`). Fitting copied only the painted armature's per-bone weights, so the shoulder root stayed 100% on `UpperArm.*` with no `Chest` / `Shoulder.*` share. Under rotation the mesh sheared like a hinged tube.
2. **Shoulder bone.** `Shoulder.*` was anchored with its head at the upper-arm joint instead of on the chest wall, so `shoulder_fore` / `shoulder_lift` did little for the torso surface.
3. **`swim` clip.** Unlike `groom` / `eat` / `idle_float`, `swim` never keyed `shoulder_fore` / `shoulder_lift`, so IK moved the paw while the shoulder stayed rigid.

**What changed.**

- `art/otter-cove-rig/painted/fit.py`: shoulder melt at the root and elbow (Chest + Shoulder.* + upper/forearm blend); `Shoulder.*` head on the chest wall.
- `art/otter-cove-rig/swim.py`: `shoulder_fore`, `shoulder_lift`, wider `elbow_out` through the scull.
- `art/otter-cove-rig/forage.py`: same shoulder keys on each reach (preventive; `groom` / `eat` already had shoulders).
- Rebuilt painted rig, all nine clips, re-exported `app/public/otter-cove/otter-painted.glb`.

**Evidence (swim frame 12, mid stroke).**

![Before and after shoulder join at mid stroke](images/2026-12-01/painted-otter-arm-fix-shoulder.png)

![Mid stroke after fix](images/2026-12-01/painted-otter-arm-fix-midstroke.png)

[Swim loop after fix](images/2026-12-01/painted-otter-arm-fix-swim.mp4)

**Checks.** All nine painted clips still report clear on collision checks. `npm run test:simulation`: 151 passed.

**Next experiment.** Watch `groom` and `eat` in the bay on the revised weights and confirm the chest strokes still read as one surface.

Local files only; no commit, push or deployment.

---

## Arm fix — evidence redo (user feedback on preview)

> **Withdrawn the same day.** These changes did not fix the arm, and a later repaint of the coat textures damaged them. All of it was undone. See the next section.

**User (translated):** The first preview was one Blender frame (0.04 s) and a glide pose where before/after looked the same; redo stroke evidence and a real bay swim clip.

**Further cause.**

4. **Albedo:** `palettes.json` paints forelimbs in the `arm` family, darker than `bib`/body, so even correct weights leave a dark ring at the shoulder in the texture itself.

**Additional fixes.**

- Stronger shoulder melt and torso socket bind in `painted/fit.py` (`MELT` 0.14, chest/spine/shoulder share near the socket).
- Stronger swim shoulder keys.
- Runtime shoulder tint in `flatMaterial.ts`: blend arm UV sample toward chest UV near each shoulder rest position.

**Evidence (measured).**

- Still `world-otter-arm-fix-preview.png`: **1680 × 4536** px, six rows (before/after × reach, mid-pull, recovery × side + three-quarter).
- Video `world-otter-arm-fix-preview.mp4`: **1280 × 720**, **7.21 s**, **173 frames** @ 24 fps (`ffprobe`), from **Birthday Bay** (`?birthdays=1`, Bay tab, ~6.5 s canvas capture while the scene runs).
- Dev server for this capture: **`npm run dev -- --port 5174`** → http://127.0.0.1:5174 (plain `npm run dev` defaults to **5173**).

**Honest read at stroke frames (side view, Sekiu `classic_adult`).**

| Phase | Before | After |
|---|---|---|
| Reach (f4) | Arm reads as a separate stub; dark armpit patch | Shoulder line slightly smoother; dark patch still visible |
| Mid-pull (f10) | Clear cylindrical arm, heavy dark seam at torso | Less “tube floating off the body”; armpit still darker than chest |
| Recovery (f18) | Similar gap when arm tucks | Tuck closer to flank; residual dark paint at inner shoulder |

The structural shear is reduced (weights + shoulder keys); a **painted dark ring** at the limb family boundary can still read at mid-stroke until the texture is repainted or further softened.

Local files only; no commit, push or deployment.

---

## Forelegs while swimming: the clip, not the skin

**User (translated):** Put it back. The fur is frightening now. The hand was not fixed, so why was the fur changed?

**Coordinator review (paraphrase):** The two arm rounds made the otter worse. The coat textures were damaged (a hard cream rectangle on arm and chest, angular blotches in place of brush strokes, face mask and eye lost in side view) and the arm still read as a separate piece. Restore the first-migration look, find the real cause by looking, fix it at the source, and show the whole otter.

**Restored first.**

- The six coat textures in `app/public/otter-cove/coats/` and `art/otter-cove-rig/painted/source/coats/` are again the untouched originals, compared byte for byte against the source copies.
- `painted/fit.py`, `painted/source/paint_variants.py` and `forage.py` are back to their first-migration content. The texture-softening and surface-bake scripts added during the arm rounds were deleted. The shoulder colour blend in `flatMaterial.ts` was removed.
- After this the exported `otter-painted.glb` was byte-identical to the first-migration file.

![Restored coat on the review page: float, eat and swim](images/2026-12-01/painted-otter-restored-coat.png)

**Cause, from renders and measurements on the restored otter.**

- In `swim` the upper arm turns at most 27 degrees from rest. In `idle_float` it turns 37 to 39 degrees and in `forage` 50 to 65, and those clips did not draw the complaint. So skin weights, shoulder bone placement and the mesh were not the cause.
- The `swim` clip was written for the earlier thin-armed otter. It holds the forelegs straight out at the sides and sculls them. The painted otter's foreleg is about as thick as its upper arm is long, so held out sideways it stands off the flank as a peg. The wrist ends 0.41 units from its resting place on the chest; in the other clips it is 0.34 or less.
- The approved painted design keeps the forelegs against the body in every view.

![Before: swim frames 4, 10 and 18 with the forelegs held out at the sides](images/2026-12-01/painted-otter-swim-forelegs-before.png)

**What changed.**

- `art/otter-cove-rig/swim.py`, painted otter only: the forelegs stay folded on the chest and the paws take turns paddling a little under it. The earlier otter keeps its own swim.
- `otter-painted.glb` was exported again. Mesh, skin weights, UVs and all six coat textures are unchanged; only the `swim` animation differs.
- Review helpers, local only: `OtterClipRig.holdPose` now really holds the clip it is asked for, `app/arm-capture.html` frames the whole otter, and `?swimreview` starts the bay on the scripted swim lap with a camera off the otter's left shoulder.

![After: the same frames and views](images/2026-12-01/painted-otter-swim-forelegs-after.png)

![Swim frames 4, 10 and 16: side, three-quarter from above, three-quarter from below, shoulder close-up](images/2026-12-01/painted-otter-swim-forelegs-stroke.png)

![One frame of the bay recording](images/2026-12-01/painted-otter-swim-forelegs-bay.png)

[Recording in Birthday Bay, 8 seconds, 1280 × 720, 192 frames](images/2026-12-01/painted-otter-swim-forelegs-bay.mp4)

**Checks.**

- Development check: the still was opened and four frames of the recording were sampled. The forelegs no longer stand out from the flanks. From the side the foreleg comes out of the chest and hangs a short way below it; the shoulder runs into the chest without a ring.
- The stroke is small. Between frames the visible difference is mostly where the paw sits under the chest.
- Seen from below and in front, the near paw points at the camera and reads as a rounded knob on the chest.
- The dark stroke on the flank behind the shoulder is part of the approved coat texture and was left alone.
- Clip checks after the rebuild: eight painted clips clear. `groom` still presses each paw 0.020 to 0.021 into the cheek on one frame (allowance 0.020), the same as in the first migration.
- `forage`, `idle_float`, `groom` and `eat` were rendered again and the forelegs stay on the body.
- `npm run test:simulation`: 166 passed. Type check passed.
- The recording advances the bay by exactly 1/24 s per frame, so it plays at true speed. The otter moved 2.55 world units in the 8 seconds.
- Not checked: the other five coats in the swim clip, mobile, and the swim as the ecology mode plays it in the normal bay.

![Other clips after the swim change](images/2026-12-01/painted-otter-other-clips-after-swim-fix.png)

**Next experiment:** Watch the normal bay (ecology on) until an otter swims, and note whether the small paw paddle reads at that distance or whether the forelegs should simply rest still on the chest.

Local files only; no commit, push or deployment.


## Depth-led pigments and readable coastal zones

**User request (translated).** Separate warm sand, cool rock and marine kelp colours; reduce grey-green wash, refine the brushwork, keep the otter readable, and explain the reference environments through depth and coastal conditions. Do not add new objects.

**Reference interpretation.** The screenshots are artistic scenes, not bathymetric measurements. A possible teaching sequence is shallow sand (roughly 0–3 m), a sand/rock mosaic (3–10 m), and deeper photic reef (10–20 m). These overlapping design ranges are not surveyed locations or species boundaries. Distance offshore cannot be inferred without the shore slope. Sand occurs offshore too; rocky kelp can begin near shore. Existing scene coordinates remain illustrative units rather than measured metres.

Kelp needs sunlight and hard attachment; eelgrass needs suitable soft sediment and light. Washington DNR reports eelgrass depth limits from about 1 m below MLLW to over 10 m depending on location. NOAA describes kelp forests mainly in shallow rocky subtidal habitats under 30 m. Decorative wrecks and tropical-looking formations in the reference were not added.

Sources: [Washington DNR eelgrass monitoring](https://dnr.wa.gov/aquatics/aquatic-science/nearshore-habitat-program/nearshore-habitat-eelgrass-monitoring), [Monterey Bay Aquarium kelp habitat](https://www.montereybayaquarium.org/animals-the-ocean/ecosystems/kelp-forest), [NOAA kelp forests](https://montereybay.noaa.gov/science/characterization/kelp-forests.html).

**Implementation.**

- Added a deterministic habitat sampler for depth, substrate, bottom light and vegetation suitability. Its attenuation coefficient matches the existing ecology model. It leaves terrain and seed identity intact.
- Ground colours now read that field: warm sand and cooler exposed rock. Vegetation placement uses light, depth, slope, substrate and exposure rather than only a depth cutoff.
- Reduced candidate kelp from 22 to 16 per existing stand. Increased ribbon twist and sweep, added broad longitudinal light/shade folds, and selected occasional muted wine blades by depth rather than arbitrary stand number.
- Strengthened a few rock plane changes, directed strata marks and cool undersides; widened and lowered two existing foreground rocks. No new prop category or structure.
- Applied depth/turbidity attenuation to underwater lighting. Distant cyan haze starts farther away; close pigments stay distinct. Painted shadows retain directional-light influence.
- Follow framing now derives the front from the actual Head bone and prefers front three-quarter views when clear. Rock avoidance remains active.
- Habitat zone cameras search the full coast footprint. Shallow sand views stay below the water surface, rather than looking through the surface film from above.

**Actual captures.** Before and after use the same 821 × 731 viewport and January/noon/15% turbidity settings, but different animal poses and camera positions. They are progress evidence, not a controlled same-frame shader comparison. Development hot reload restarted the preview during edits; saved photographs were not reset.

![Before refinement](images/2026-12-01/habitat-colour-before.jpg)

![Readable otter and separated pigments](images/2026-12-01/habitat-colour-otter-after.jpg)

![Rock planes and folded marine ribbons](images/2026-12-01/habitat-colour-reef-after.jpg)

![Nearshore sand observation](images/2026-12-01/habitat-colour-sand-after.jpg)

**Checks.** Final production build passed, including the shallow-camera correction. The existing postcard static/dynamic import warning remains. The 39 targeted habitat, ecology, agent, movement, environment and prop tests passed. New habitat tests cover seed repeatability, substrate gating, dry-bed exclusion, depth/turbidity attenuation and agreement with ecology. Targeted lint passed. Actual underwater browser rendering produced no console errors at inspection.

**Limits.** This is a stylized teaching coast, not a forecast or accurate reconstruction of Sekiu. Plant types are visual families, not a species inventory. The small bay does not yet span a measured 20 m depth transect. Eelgrass placement is generated at baseline clarity; kelp biomass and underwater light react to the live ecology controls. Offshore-distance generation, measured tidal datums, and species-specific seasonal distributions remain unimplemented. Not all seeds, seasons, devices or occlusion cases were visually reviewed.

**Next experiment.** Keep one coast and vary turbidity only; compare bottom light and kelp after twelve model days using the existing comparison tool.

Local changes only; no commit, push or deployment.


## A visual grammar that survives parameter changes

**User request (translated).** Continue using the agreed reference standards and remember them; procedural parameter changes must preserve this visual language.

**Persistent direction.** Added the binding Birthday Bay visual grammar to STYLE-GUIDE and a pointer in AGENTS. It requires fractured rock forms, flowing marine silhouettes, large pigment regions, restrained strokes and readable open water. Screenshot review remains separate from functional tests.

**Generation, not a colour preset.** Four seeded rock variants replace the previous rounded barrel form. Joined strata carry unequal ledges, bevels and recessed joins. Geometry changes with stable seed/exposure. Shared form rules choose longer canopy blades, narrower exposed streamers and shorter broad understory. Kelp stays on suitable rock; open routes remain unplanted. Small red woody growth is replaced by lobed algal fans. These are stylized form families, not verified species models.

`coastalArtDirection.ts` centralizes the sand, slate/lilac, ochre/wine and light/shade families. Water depth and substrate already gate vegetation and pigment placement. Current animates blades without changing their identity. Biomass changes rooted blade extent. Solar time/month/weather drive light, wetness and haze, keeping stable geometry. Underwater attenuation is now applied after the shared painted-light calculation as well, so the final lighting does not overwrite it.

**Before:** actual January-noon reef view. The after view uses the same seed and zone selector, but clearance changes can choose a different camera; it is not a pixel-aligned comparison.

![Previous rounded rocks and repeated blades](images/2026-12-01/form-language-before.jpg)

**After, January noon:** actual renderer with the revised form vocabulary.

![Fractured rock forms and marine silhouettes at noon](images/2026-12-01/form-language-noon.jpg)

**After, January 15:30 solar time:** same paused world and viewpoint; only time changes.

![Same form vocabulary in afternoon light](images/2026-12-01/form-language-afternoon.jpg)

**Otter readability check:** the paused dive view retains the cream face and dark body against the water. This is a separate viewpoint, not part of the paired lighting comparison.

![Otters in the same coast](images/2026-12-01/form-language-otters.jpg)

**Checks.** Final production build and targeted oxlint passed. All 30 targeted rock-form, habitat, ecology-agent and environment tests passed. The revised rock tests cover broad crown coverage, local shallow recesses, bounds, normals, closure and deterministic variation. The existing postcard import warning remains. Two earlier hot-reload import errors occurred while the new module was being created; no new errors appeared during the final working preview. An attempted ESLint invocation was inappropriate for this oxlint project and was replaced with its configured lint command.

**Visual review.** The noon/15:30 pair uses the same paused simulation and camera; shader/ambient animation can still advance. Sand and rock pigments stay distinct while shadows and brightness change. Rock silhouettes remain more regular than the reference and need further art review; these screenshots do not establish final visual approval. No new content was added.

**Scope.** Existing content only. No new buildings, species, props, paid assets or image generation. Geometry and procedural shading approximate the reference production methods; this is not a claim that reference fidelity is achieved. Exact coastal metric calibration, all-seed camera coverage and a full device performance audit remain outstanding.

**Next experiment.** Keep the coast identity and vary shelf breadth, then compare the rock/soft-bottom distribution and plant silhouettes without changing the shared pigment families.

Local only; not committed, pushed or deployed.


## Four habitat views — visible differences audit

**User request (translated).** Show and explain each depth/environment with actual screenshots. The seabed feels sparse and lifeless, but filling it densely is also unacceptable.

**Method.** Existing local preview, January noon, 15% turbidity, shape sliders at 50%. Paused the observation without resetting it. Selected each habitat view through the UI. No scene implementation changed during this audit. Depth thresholds are illustrative scene units, not measured metres or offshore distances.

- **Sand shallows:** classification uses sand below 2.7 depth units; inspection seeks about 1.8. The actual view is dominated by a bank/wall and does not communicate a shallow meadow.
- **Kelp & reef:** rocky substrate, with inspection seeking about 4 units. Broad stone forms are visible, but kelp is marginal in the frame and low vegetation remains isolated.
- **Deep channel:** classification above 5.8 units; inspection seeks the deepest clear candidate. Large empty sand slopes dominate. Scattered urchins do not establish a distinct deep-water community.
- **Quiet water:** the camera seeks low computed flow around depth 3. The classification fallback itself does not test flow, so these two concepts are not yet aligned. The actual camera presents a bank and waterline, not a readable sheltered habitat.

![Sand shallows audit](images/2026-12-01/zone-audit-sand.jpg)
![Reef audit](images/2026-12-01/zone-audit-reef.jpg)
![Channel audit](images/2026-12-01/zone-audit-channel.jpg)
![Shelter audit](images/2026-12-01/zone-audit-shelter.jpg)

**Diagnosis.** Kelp starts from 16 candidate roots per stand, then substrate, light, depth, corridor and conservative rock-radius exclusions reject candidates. There is no accepted-coverage target or refill step, so surviving plants need not form a readable stand. Camera scoring uses environmental samples and collision checks, not visible vegetation coverage or meaningful framing; the shallow camera also lacks the alternate-eye visibility search used in other zones. This explains why functional generation tests did not establish visual completeness.

**Next implementation target.** Establish 2–3 coherent planted masses in a habitat view, with denser interiors, feathered margins and a continuous open swim route. As an initial artistic screen-space target only: roughly 25–40% vegetation silhouette, 40–55% open sand/water, and the remainder rock structure; tune by zone rather than enforce globally. Refill valid local clusters instead of increasing uniform scatter. Correct sand/shelter viewpoints before making another visual-completion claim. No runtime change, build, deployment or new test was needed for this inspection-only audit.


## Four connected communities — implementation after the audit

**User request (translated).** Implement all the referenced underwater environments. Make each environment visibly different, with coherent planting and open routes instead of sparse scatter or opaque vegetation walls.

**What changed.** A deterministic composition field now selects four separated community centres from the actual bed, substrate, slope and reference flow. Planting and inspection cameras use those same centres. The shallow shelf is broader, with continuous depth transitions and small undulations. These are connected parts of one coast, not separate background pictures.

- **Sand shallows:** low golden ribbon meadows occupy two soft-edged lobes, separated by warm bare sand.
- **Kelp & reef:** uneven, tilted rock groups flank a sandy passage. Ochre and wine blades root on the actual rock surface rather than being rejected by an oversized circular exclusion.
- **Deep channel:** wine-coloured stands frame both sides, with additional distant stands. The middle remains open for swimming and visibility.
- **Quiet water:** shorter green ribbon meadows occupy lower-flow soft bottom. Reference-flow classification now distinguishes sheltered soft bottom from the previous generic fallback.

The plant generator retries valid candidates until it reaches a bounded accepted-root target. Main kelp stands allow at most 14 roots and distant stands at most 8; each root carries two blades. Meadow roots also carry two blades, with a maximum of 320 accepted roots per meadow; substrate, light and open-route rules normally reduce this. These are bounded local clusters, not an increase in uniform scatter. Meadow colour, blade extent and density differ by community.

Rock instances now vary tilt and scale and are seated using transformed lower-rim vertices. Legacy underwater boulders that obstructed the new passages were replaced with side groups; existing shoreline stones remain. The rock mesh vocabulary itself was retained. Downward ray intersections place attached growth on actual visible rock surfaces. Inspection cameras test the centre and side sightlines against geometry and prefer the open passage. Inspection no longer triggers the animal-follow plant-hiding rule.

**Painted lighting.** Raised the shadow pigment contribution and reduced the key-light blend. Disabled receiving self-shadows on narrow kelp/meadow ribbons to remove striped artifacts; blades still cast shadows with matching current displacement. Warm sand, slate/lilac stone, ochre/wine kelp and cyan distance remain separate. Existing current, caustic and underwater attenuation systems are retained.

**Before:** the preceding four-view audit is the real before record. The new cameras and shelf differ, so these are not pixel-aligned comparisons.

![Before: shallow bank blocks the habitat](images/2026-12-01/zone-audit-sand.jpg)

**After: actual local renderer.** January noon, 15% turbidity, baseline shape controls. Zone captures were taken individually; they do not share one exact animal-animation frame. The sand, reef and channel images use the earlier narrow viewport; the final shelter image uses the separate wide verification tab.

![Sand shallows: golden meadow lobes and bare sand](images/2026-12-01/communities-sand.jpg)
![Kelp and reef: rock masses and a sandy passage](images/2026-12-01/communities-reef.jpg)
![Deep channel: wine kelp along an open route](images/2026-12-01/communities-channel.jpg)
![Quiet water: short green meadows and open sandy slope](images/2026-12-01/communities-shelter.jpg)

**Parameter check.** The following pair is one paused coast and fixed camera in a separate verification tab, with only solar time changed from 12:00 to 15:30. Plant locations and pigment families stay consistent while cast shadows change direction/length and the sand warms. Shader/current animation can continue while agent simulation is paused. The time was restored to noon afterward. The original preview reloaded during verification, so a separate tab was used; no saved experiment was intentionally reset.

![Same grass bed at noon](images/2026-12-01/communities-light-noon.jpg)
![Same grass bed at 15:30](images/2026-12-01/communities-light-afternoon.jpg)

**Checks.** Production build passed, with the existing postcard static/dynamic import warning. Targeted lint passed. All 33 selected tests passed across coastal communities, rock forms, native habitat, ecology agents and environment. The new tests check deterministic centres across several seed/shelf combinations, shape response, an empty meadow route, and real built-mesh accepted-root coverage after rock intersections. The clean verification tab reported no console errors. An existing capture-page coat-query type error was narrowed to its supported coat values to restore the build.

**Limits.** This implements the four community compositions, not a claim of final reference fidelity. Rock outlines and blade edges still need artistic review. Scene units are not surveyed metres, and no exact offshore-distance or biological zonation claim is made. Quiet-water placement uses reference flow during generation; changing wind does not instantly relocate plants. Only the baseline four views and the fixed-camera time pair were visually inspected; tests cover additional seeds but do not prove all-seed framing. This pass does not change otter animation, add new species/props, purchase assets or publish the app.

**Next experiment.** Keep the seed, change shelf breadth, and compare how the same four communities redistribute while retaining their pigment and silhouette vocabulary.

**Documentation verification.** All six result JPEGs exist with valid JPEG headers. Tutorial 27 was opened in the shared Obsidian vault; the new four-community section and embedded sheltered-meadow screenshot rendered visibly in reading mode.


## Structural provinces — four environments rather than four viewpoints

**User observation and request (translated).** The reference has distinct environments, but the application looks like one environment everywhere. Implement the different spatial structures now, rather than explaining them again.

**Correction to the previous result.** The earlier community pass reused paired rock shoulders for both reef and channel and the same two-lobe grass template for sand and shelter. Nearby centres and spilling tall plants made them look alike. Its implementation status did not establish visual acceptance. The preceding `communities-*.jpg` images are the actual before record; no new before screenshot was captured before this correction. The new terrain and framing mean before/after images are not pixel-aligned.

**Generation order changed.** Four seeded spatial provinces now shape the shared bathymetry before substrate, planting, ecology and cameras are created. Their arranged topology is art-directed; seed varies centres and coast controls vary extent/height. This is constrained procedural composition, not arbitrary biome discovery or a surveyed map. Smooth boundary blends retain a single connected bed.

| Province | Structural rule | Planting rule |
|---|---|---|
| Sand shallows | Broad low-relief shallow platform | Two small golden edge patches; open central sand; no tall kelp or random stone scatter |
| Kelp & reef | Two unequal bed terraces, four asymmetric rock ledges and a sandy crevice | Short ochre blades and small attached growth on real rock surfaces |
| Deep channel | Deeper bowl with a central glade and small basal rocks | Six stands with slender anchored stipes and upper blades; bounded to six roots per stand and excluded from the central glade |
| Quiet water | Wavy sand ridges rather than a flat shelf | Green low ribbon bands following curved contours; three blades per accepted root and a winding open route |

Tall growth cannot cross from reef/forest into sandy provinces. Reef and forest roots check actual surface intersections. Quiet-water province damping feeds the existing approximate flow field. Existing depth, substrate, slope, food and animal-clearance samplers all read the revised bed. The forest camera now stands inside the generated open glade and looks upward into the upper blades rather than choosing a camera among foreground roots. Sand and meadow do not share a planting-density template.

**Actual captures, baseline January noon.** Same running local server, shape controls at 50%, 15% turbidity. Agent simulation was paused for final captures; water/plant shader motion can continue. Animals are not respawned for each composition, so they are not guaranteed to appear in every environment view.

![Shallow sand platform with low edge planting](images/2026-12-01/provinces-sand.jpg)
![Asymmetric reef terraces and a narrow sandy crevice](images/2026-12-01/provinces-reef.jpg)
![Deep forest glade with upper blades and open lower water](images/2026-12-01/provinces-channel.jpg)
![Sand ridges carrying low green meadow bands](images/2026-12-01/provinces-shelter.jpg)

**Seasonal check.** The following is the same meadow camera and paused coast at July noon. Geology and root positions remain unchanged; higher sun changes the shadow lengths and lit sand. January was restored after capture.

![Same meadow at July noon](images/2026-12-01/provinces-summer.jpg)

**Checks.** Production build, targeted oxlint and whitespace check passed. The existing postcard static/dynamic import warning remains. All 33 targeted community, habitat, ecology-agent, rock-form and environment tests passed. New assertions compare actual reef/meadow relief against the shallow platform, forest versus shallow depth, sand versus rock substrate, distinct planting footprints, boundary-contained roots, and surviving built-mesh coverage. Tests continue to exercise several seeds, regional profiles and extreme shape values. Final browser inspection returned no console errors.

**Visual review and limits.** The four views now differ in terrain relief, height distribution and planting footprint. Exact reference quality is not established: stone outlines remain rather regular, some blade edges remain angular, and the sand transitions can still read as steep banks at province margins. No claim of finished visual approval is made. Depths are scene units; the forest is a stylized marine form, not a species-accurate kelp model. No new animals, props, buildings, paid generation or deployment were added. Additional seeds are functionally tested but were not all visually inspected.

**Next experiment.** Change shelf breadth in the same seed and inspect how shallow-platform area and low grass bands change while the forest retains its deeper, hard-bottom identity.

**Artifact verification.** The five new JPEGs were saved and inspected. The updated structural-province section and its new screenshots render in the shared Obsidian tutorial. The local preview remains open with the four habitat controls available.


## Continuous marine fronds — replacing crowns and stipes

**User request (translated).** The kelp shape is ugly; fix the known defect instead of stopping after acknowledging it.

**Actual correction.** Replaced the detached upper crowns, woody-looking stems and radial leaf fans with continuous curved blades. Each kelp root carries two unequal basal ribbons. Their integrated centreline has a reversing bend and a curled tip; a smooth width envelope, modest twist and soft cup keep the blade continuous. Reef blade width is capped by its actual length so a shallow root does not produce a broad terrestrial leaf. Long forest stands now use four roots rather than six, preserving the central open route. Existing habitat boundaries and real rock-surface rooting remain.

The broad ochre/wine pigment families remain. A softer transverse pigment transition replaces the hard middle stripe. Current-driven bending and flutter are smaller and slower, with the same deformation applied to cast shadows. No new species, props or scene categories were added.

**Before and after: actual local renderer.** Same deep-channel camera, January noon, 50% shape controls and 15% turbidity. Hot reload changed the animal frame; this is a form comparison, not a pixel-aligned animation comparison. Agent simulation was paused for the result captures; shader motion continues.

![Before: thin stems with detached upper crowns](images/2026-12-01/fronds-before.jpg)
![After: continuous wine ribbons with unequal lengths](images/2026-12-01/fronds-after.jpg)
![After: narrower ochre reef ribbons rooted on the ledges](images/2026-12-01/fronds-reef.jpg)

**Parameter verification.** The same channel was inspected at current settings 0.45 and 0.9. Roots and form identity remained stable. The still images show only modest differences, not proof of a full motion cycle; no claim of dramatic current response is made. Current was restored to 0.45.

![Channel with current set to 0.9](images/2026-12-01/fronds-current.jpg)

**Checks.** Production build and targeted lint passed. All 18 selected geometry, coastal-community, native-habitat and environment tests passed. The new geometry check covers short and tall blades across phases, finite vertices/normals, anchored roots, bounded extent and nonzero blade area. Final browser inspection returned no console errors. The existing postcard static/dynamic import build warning remains.

**Scope and limits.** This is a kelp-morphology correction in the existing four-province world. It does not change otter animation, rock geometry, UI or ecology. The blades are stylized marine forms, not a species-identification model. No deployment, paid generation, commit or push occurred. Tests establish geometry/function; the supplied actual images are the evidence for visual review.

**Next experiment.** Review a continuous current cycle from the same camera, checking blade overlap and tip motion without increasing density.

**Artifact verification.** All four JPEGs have valid image headers. The updated tutorial and both new result images rendered in the shared Obsidian vault. New progress links use the note path without a heading slug for cross-reader compatibility.


## Body-aware otter encounters

**User observation (translated).** The sea otters intersect and collide with one another while swimming.

**Cause.** The live ecology loop represented other otters as small round obstacles, with a one-sided height test. This did not cover the elongated animated body, simultaneous translation/turning, or body overlap introduced by render interpolation. The older independent Otter Cove collision logic was not the active Birthday Bay loop.

**Correction.** Added a shared three-dimensional body capsule for each rendered scale. The envelope covers the actual painted rig at its bay scale, including sampled float-to-swim rolls and eating poses; the measured sampled radius was about 0.597, so the collision radius is 0.65 with a small visual margin. Neighbor prediction anticipates nearby travel and the next part of an ascent. Its avoidance footprint narrows with vertical separation, allowing sufficiently deep swimmers to pass below resting animals.

Movement is swept in small translation/rotation increments. Contact stops inward travel; a gentle backward/sideways paddle creates turning room when needed. A deterministic contact solver repairs pre-existing overlap while checking terrain and rock clearance. Rendering applies the same envelope after position/heading smoothing, so smoothing cannot silently reintroduce body overlap. The active ecology and paired experiments still use one simulation loop. No changes to art, kelp, UI or new animal activities were added.

**Actual screenshots.** The before image records the existing paused view; it does not itself prove a collision. The after view follows moving otters, so camera and animal frames differ. Saved experiments/postcards were not intentionally reset; development hot reload restarted the in-memory run.

![Existing scene before contact changes](images/2026-12-01/contacts-before.jpg)
![Actual running view after body-aware contacts](images/2026-12-01/contacts-after.jpg)

**Checks.** All 20 contact/motion/ecology checks passed, including the real generated coast at current 0.45 and 0.9. Production build and targeted lint passed; final browser inspection returned no errors. The existing postcard import warning remains. New regression coverage includes head/tail contact beyond the old circular radius, crossing trajectories, rotation, vertical ascent, separated-depth passage, coincident resting bodies beside a wall, actual animated mesh envelope samples, and a three-way encounter in which every animal must still reach food. The generated-coast check runs the actual bed, rocks and flow for 120 seconds at each of two current strengths.

**Limits.** This is conservative body-envelope collision, not deformable fur-to-fur physics. Still images establish visible states, not every frame of all possible future paths. Existing scripted swim-review mode is separate from the active ecology flow. No purchase, commit, push or deployment occurred.

**Next experiment.** Observe a longer surface raft encounter with opposite current directions, checking that safe spacing does not produce repeated hesitation.


## Round open eyes and clean closed lids

**User observation (translated).** The eyes should be small round dots when open and only curved lines when closed; the current face shows both marks together.

**Cause and correction.** Cross-fading body actions also blended the scale of the eye and lid bones, exposing partial versions of both. The final face pass now chooses one complete mark per eye after the body mixer: an unflattened eye or a full curved lid. Authored blink/sleep timing remains. A small, non-accumulating offset along each eye's local normal clears the cheek fur, which previously obscured the edge of an open eye. This applies to every OtterClipRig instance, including companions. No replacement character or paid generation was used.

**Actual close-ups.** The existing local arm-capture page gained open/closed controls and a face view for review only; these are not additions to the product UI. The images below are real rendered float and sleep frames, so the head poses differ.

![Open: complete round eye beads](images/2026-12-01/eyes-open-after.jpg)
![Closed: curved lids with no pupil overlaid](images/2026-12-01/eyes-closed-after.jpg)

**Checks.** All 16 selected painted-asset, animation and body-envelope tests passed after the eye correction. The new test steps through float, sleep, swim and eat transitions, requires exactly one visible mark per eye, checks equal eye-axis scale and verifies that the fur-clearance offset does not accumulate. Open and closed close-ups were inspected. The body-contact envelope still contains the sampled animated asset.

**Next experiment.** Review the same open/closed states at the normal gameplay camera distance across light/dark coats; keep eye marks simple rather than adding expression symbols.

**Final verification.** The corrected eye build and targeted lint passed. Tutorial 27 was inspected in Obsidian with the new bay and face screenshots rendered. The local bay remains open and paused; the temporary face-review tab was closed.


## Expanded coast, living populations and visible seasons

**User request (translated and paraphrased).** The coast is too small, fog obscures it, and isolated creatures do not read as an ecosystem. Use the supplied underwater light, aerial relief, painterly shore and snow references to make depth, seasons and environmental parameters visibly consequential.

**Reference reading.** The strongest transferable features are layered silhouettes, open illuminated corridors, broad local colour blocks, selectively visible submerged relief and snow resting on upward surfaces. Tropical reef animals and fantasy figures in the references are not a Washington species list. The setting remains an illustrative Washington outer coast associated with the aquarium journey, not the aquarium enclosure or a surveyed Seattle shoreline.

**Implemented.** The continuous bed now extends seaward to z=50 instead of z=22 (a 64 by 90 illustrative-unit domain), with a deeper outer trough, broken rock pinnacles, opening headlands and inland shoulders. Overview and Shelf break viewpoints expose the connected land/water structure. Clear-weather and underwater fog ranges are longer; sea mist remains an explicit scenario. Water transmission depends on viewing angle, retaining a stronger surface at grazing angles while revealing relief from above. Fragment-level meadow boundaries replace the coarse triangle colour edge on the beach.

A seeded, instanced fauna layer places groups of crabs, hinged clams, grazing urchins and schooling fish using the shared bed, substrate, slope and obstacle clearance. Crabs alternate crawling, resting and retreating under stronger flow or shallow water. Urchins crawl slowly on suitable rocky bed. Schools steer with current, spacing and clearance. Clam/urchin display follows the actual ecology food-patch stock; the former duplicate prey display is disabled. Counts vary with suitable sites rather than filling every empty space. Crabs/fish remain illustrative local behavior agents, not a newly calibrated complete food web.

Forest crowns, branches, ground snow and snowfall now respond to season/weather. Broadleaf trees change from spring green through summer crowns and autumn ochre to winter branches; conifers remain evergreen. Snow coverage depends on upward-facing terrain/crown surfaces and tidal clearance. Explicit Winter snow represents a cold weather event, while ordinary winter does not imply permanent coast-wide snow. Sparse depth-tested light shafts follow refracted solar direction and shorten at terrain; they are an artistic approximation, not volumetric fluid simulation.

**Actual captures.** All images are renderer screenshots. The first is the existing paused scene before this turn; the channel pair uses the same zone camera, January noon and turbidity 0.15, but development hot reload restarted the in-memory animal run, so it is not an identical animal frame. The final summer/winter overview pair uses the same camera and paused simulation. Spring, autumn and night were captured before the final seaward terrain extension; autumn also changes the hour to 16:00, so it is an atmosphere example rather than an isolated month experiment.

![Existing view before this expansion](images/2026-12-01/ecosystem-before.jpg)
![Channel before: January noon](images/2026-12-01/ecosystem-channel-before.jpg)
![Channel after: January noon](images/2026-12-01/ecosystem-channel-after.jpg)
![Final summer overview: June noon, clear](images/2026-12-01/ecosystem-summer-overview.jpg)
![Final winter overview: January noon, explicit snowfall](images/2026-12-01/ecosystem-winter-overview.jpg)
![Spring: April noon, clear](images/2026-12-01/ecosystem-spring-overview.jpg)
![Autumn: October at 16:00, clear](images/2026-12-01/ecosystem-autumn-overview.jpg)
![Night: June at 22:00](images/2026-12-01/ecosystem-night-overview.jpg)
![Outer shelf break: connected relief and a fish school](images/2026-12-01/ecosystem-shelf-break.jpg)
![Populated inner reef](images/2026-12-01/ecosystem-reef-after.jpg)

**Verification.** The selected environment, snow, habitat, communities, fauna, ecology-agent and otter-contact suites passed 49 tests. After the final seaward extension, the affected habitat/fauna/ecology suites passed again: 29 tests, no failures. The production build passed. Targeted lint had no errors and retained four existing React effect warnings; the existing postcard static/dynamic import warning remains. The screenshots establish visible parameter differences, not final reference fidelity or all-seed validation.

**Limits and next experiment.** Rock pillars still have overly regular edges, snow patches can look angular, and surface marks remain more mechanical than the supplied paintings. This pass establishes spatial, population and seasonal changes; it does not complete the requested art match. Review one fixed reef composition at noon and late afternoon next, focusing on rock silhouette, selective brush marks and a clear otter silhouette before adding more species. No commit, push or deployment occurred.

**Sources.** Seattle snowfall is documented in the [city snow hazard assessment](https://www.seattle.gov/documents/departments/emergency/plansoem/shiva/shivav7.0-snow.pdf). [NOAA kelp forest inhabitants](https://oceanservice.noaa.gov/facts/kelplives.html) and [kelp ecosystems](https://sanctuaries.noaa.gov/visit/ecosystems/kelpdesc.html) inform the habitat rationale, not numerical population calibration.

**Final viewing check.** The reef population was observed running and then paused; the browser reported no console errors. Tutorial 27 was opened in Obsidian and its appended renderer screenshot was visibly rendered. The local bay preview remains open.


## One reef and an actual feeding-cycle review

**User request (translated/paraphrased):** Stop expanding the world. Refine one underwater scene against the supplied game references, fix swimming, gathering, surfacing and holding a stone, and show the complete action in the renderer rather than reporting only test results.

**Changes in this pass:**
- Replaced the four reef anchor blocks with asymmetrical sloping-crown masses and unequal cut planes. Other coastal rock families remain available. Exposed underwater terrain faces now carry a cool rock pigment instead of inheriting the sand color.
- Kept cream sand, slate/lilac stone, ochre/wine blades and cyan distance distinct. Added a restrained fill to stone shadows; reduced the reef blades' tip curl without increasing root counts. Noon and afternoon images use the same generated reef and inspection camera.
- Added two-link paw reaching using the actual animated skeleton. Bone lengths remain fixed. Food transfers only after the live rendered paws reach the selected patch, and it eases from the pickup position into the carried grip.
- Added a final clearance pass over sampled deformed skin, including the muzzle, limbs and tail. Candidate meal patches must leave enough low-relief ground for the gathering posture. The first real run exposed a steep-patch failure: raising the body cleared the tail but left the paws too far above the meal. That run was rejected and the selection rule was corrected.
- Kept a short settled rest after eating before seeking kelp shelter. Each active animal has a matching pickup representation at its own target. No species, biome, UI redesign or territory expansion was added.
- The development review page records the actual canvas and live ecology loop with one otter. It supplies a continuous recording, phase stills and contact readings. It is not a generated animation or a sequence of posed screenshots. The local save endpoint accepts only bounded same-origin evidence files with fixed names.

**Visual evidence:** the earlier before image is the normal app; the after images use a development review header. Both use the generated reef inspection view and January/noon, but the new geometry can affect camera sight-line selection. This is not a pixel-aligned diff. The animal state is intentionally independent of the fixed habitat comparison.

![Before — stacked reef faces and sand-colored bank](images/2026-12-01/reef-contact-before.jpg)
![After — noon reef and separate terrain materials](images/2026-12-01/reef-contact-after-noon.jpg)
![Same reef — afternoon light](images/2026-12-01/reef-contact-after-afternoon.jpg)

**Checks:** 32 focused tests passed across the ecology decision loop, real otter clips, animated body envelope, paw reach, marine fronds and existing coastal rock geometry. The new reach check uses the actual painted GLB, verifies unchanged limb lengths, checks every body-skin vertex against a flat bed at pickup, then follows cargo through swimming/eating/stone holding. The competing-food fixture was moved out of an impossible coincident pile; it still checks that one finite meal cannot be spent twice. Build passed. Lint reported six existing React warnings outside these changes.

**Limits:** reference-level artistic acceptance remains open. The reef still has more regular facets and cleaner material boundaries than the supplied painted reference. Skin clearance samples plus conservative rock/body bounds are not exact continuous mesh/mesh collision. A completed single-animal cycle does not prove every seed, speed or multi-animal encounter is artifact-free. Headless ecological comparisons use arrival checks; the live renderer additionally requires paw contact. No claim of a scientifically validated feeding or buoyancy simulation is made.

**Next experiment:** review the actual recorded pickup and roll frame by frame against the supplied reference, then test the same contact rules on a second sandy patch before authorizing any expansion.

**Recorded result:** the final renderer run completed one meal and reached settled stone-holding at 25.95 simulation seconds. Its 281 recorded samples contain all six phases. The minimum sampled floor clearance during gathering was 0.025 scene units; the smallest paw-target gap during gathering was 0.0024. These are recorded observations, not a guarantee over all possible worlds.

[Play the continuous actual recording (MP4)](images/2026-12-01/reef-contact-cycle.mp4) · [Original WebM](images/2026-12-01/reef-contact-cycle.webm) · [Contact readings](images/2026-12-01/reef-contact-cycle.json)

![Gathering: actual animated skin above the bed](images/2026-12-01/reef-cycle-forage.jpg)
![Ascent: food carried between the paws](images/2026-12-01/reef-cycle-ascent.jpg)
![Rest: visible face, stone and water contact](images/2026-12-01/reef-cycle-rest.jpg)

The browser download action timed out, so a development-only same-origin save route was added. The final uninterrupted cycle was rerun and saved directly from MediaRecorder; conversion to MP4 changes the codec only. The review page reported successful local saves and no browser errors. Updated reef imagery was also opened and inspected in the shared Obsidian tutorial.


## Separate tool and shell ownership, and a quieter reef

**User request (translated):** Continue refining only the existing reef's planes, painted materials and marine blades. Fix the shell disappearing during ascent. Let the otter keep its stone, collect a shell with the other paw, float, crack it over the belly, eat, groom, retrieve and rub the stone, then sleep holding it.

**Cause and implementation:** The earlier meal and tool shared the animated Rock attachment. That attachment moved toward the body in the prone pose; a visible cargo flag did not prove that the shell remained visible outside the skin. The new prop performance uses the deformed chest frame and independent left/right hand targets. The same tool remains in the left paw during the dive; the right paw gathers and carries the shell. A brief gather hold precedes ascent. This is the held-tool option from the request, not a fur-pocket simulation.

The surface sequence has distinct settling, placement, three lift/impact/hold beats, opening, bites, empty-shell release, crown/cheek grooming, tool retrieval/rubbing and sleep. The stone rests on the belly during eating and grooming. Food depletion starts after the shell-opening beat and stays finite. The clam valves hinge open; the empty shell sinks out of the shot. It is an authored illustrative performance, not a fracture or buoyancy solver.

The four reef anchors now use unequal clipped fracture planes and sloped crowns instead of ring-shaped tiers. Broad face-aligned pigment marks replace circular wall blotches. Sand stays warm, stone stays slate/lilac, and marine ribbons have continuous folds, unequal bends and embedded roots. Existing population limits and the open route are retained; there are no new regions or decorative buildings.

**Actual visual comparison:** Same generated reef, January, noon and late-afternoon inspection controls. The earlier baseline is the previous pass's saved noon view; these are actual renderer captures, not painted mockups. Animated water/animals are not frozen to an identical frame.

![Previous reef pass](images/2026-12-01/reef-contact-after-noon.jpg)
![Reef refinement — noon](images/2026-12-01/reef-tool-environment-noon.png)
![Same refinement — late light](images/2026-12-01/reef-tool-environment-late.png)

**Iteration findings:** Runtime review caught a tool-retrieval reach target that was too far back and an end-of-meal boundary that never entered sleep. Both were corrected, rather than accepting a pass from a manually staged pose test. The test now uses the live fixed-step boundary. Existing roll tests were updated from the superseded hide-the-stone rule to persistent separate prop ownership; continuous body turns and pause behavior remain checked.

**Scope:** The visual review remains a local prototype. This single cycle is not proof of zero collisions across every seed or multiple simultaneous animals. Bounded sampled body clearance is still different from an exact mesh collision solver. Owner acceptance of the reference style is not inferred from tests.

**Next experiment:** Review the recorded three impacts and the crown strokes, then repeat this same handling sequence at another reachable sand patch without changing the visual grammar.


**Final real run:** completed at 39.50 simulation seconds, with 523 recorded readings, one finite meal and zero remaining cargo. The final clip and handling state both report `sleep`; the stone remains visible. All 81 ascent readings show the shell visible. The maximum sampled paw-target gap during ascent was 0.0264 scene units, and during the three knock beats 0.0279. These are observed sample bounds, not a proof for every continuous mesh contact.

[Play the new full tool-use recording](images/2026-12-01/reef-tool-cycle.mp4) · [Original canvas recording](images/2026-12-01/reef-tool-cycle.webm) · [Recorded contacts and handling stages](images/2026-12-01/reef-tool-cycle.json)

![Separate tool and clam during ascent](images/2026-12-01/reef-tool-ascent.jpg)
![Raised tool before a shell impact](images/2026-12-01/reef-tool-knock.jpg)
![Grooming with the tool resting on the belly](images/2026-12-01/reef-tool-groom.jpg)
![Sleeping with the recovered tool](images/2026-12-01/reef-tool-rest.jpg)

**Checks:** 22 rig/contact/rock/frond checks passed, plus 11 ecology checks, including three animals on the actual coast under two current strengths. The two changed contact checks were rerun after the gather-hold and sleep-boundary fixes. TypeScript/production build passed. Lint reported the same six pre-existing React warnings. The shared Obsidian tutorial was opened and its new reef image rendered correctly. No publication or commit was performed.

## Picture-book reel for a short demonstration

**Request (translated):** Record about one and a half minutes of the project, using the existing sea-otter dive and follow camera, with as little extra production as possible.

**What was recorded.** A development page drives the existing bay renderer. It holds the surface raft, cuts to the repeatable reef forage, stays through the surface meal, then pulls back to the coast. English captions are drawn on the captured frames. No new animal motion was authored.

[Play the picture-book reel](images/2026-12-01/picture-book-reel.mp4)

![Forage frame from the reel](images/2026-12-01/picture-book-reel-forage.jpg)

![Meal frame from the reel](images/2026-12-01/picture-book-reel-meal.jpg)

![Coast frame from the reel](images/2026-12-01/picture-book-reel-coast.jpg)

**Capture.** 48.4 seconds, 1280×720. The source webm has 431 frames and uneven timestamps, about nine frames per second while the browser was also being inspected. The mp4 keeps those timestamps. It does not synthesize frames. The stronger-current line appears during the pullback; these stills do not show a clear kelp response to that change. No commit or publication.

## Final-review cut

**Request (translated):** Rebuild the demonstration to the suggested review shape: a short concept, a technical breakdown by layers, then a minute on the finished experience. Use the daily notes to show the creature iteration, including the Blender body, the tried Tripo path, the later face, coat and stroke, and the author's comparison of Fable with Codex.

**Cut.** [Final review film](images/2026-12-01/final-review.mp4), 3 minutes 10 seconds, 1280×720, with a synthetic English voice and on-screen layer titles. Stills are the existing note images. The running section is the earlier canvas reel. A legibility note is in `docs/planning/Final Review - Legibility Notes.md`. The voice states the author's working method: Fable kept one priority at a time; Codex on Astra did not keep procedural changes together. That comparison is the author's reflection, not a measured trial. No public upload and no commit.
