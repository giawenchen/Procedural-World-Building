# November 17, 2026 — Birthday Atlas: a day with Sekiu

## Request, paraphrased and translated

Build a rotatable Earth with institutions that light up during an animal's birthday month. Let the year change the world. Start with one complete Sekiu journey: become her companion, observe objects and habits, photograph discoveries, write notes, and turn the collection into a birthday scrapbook. Keep a playful illustrated style, but use articulated bodies and continuous, physically plausible actions rather than sliding rigid shapes.

## What changed

A separate local route, `?birthdays=1`, now connects three chapters:

1. **Find a friend.** Natural Earth coastlines, 12 selectable months, 13 researched institution markers and source-linked animal dates. Confirmed birthdays, celebration dates, estimated dates and unknown dates remain distinct. All markers can be selected through the institution list, including those behind the globe.
2. **A day together.** An imagined coastal bay for Sekiu. Six subjects can be framed and photographed: Sekiu, Dungeness crab, clam, sea urchin, stone and kelp. A photograph creates an illustrated sticker and a place to write a note. Current and tide controls change kelp movement, drift and water height.
3. **Make a wish.** The collected photographs, stickers and notes become a birthday card. The wish is editable, a real official Sekiu photograph is optional, and the card downloads as a PNG. Drafts stay in browser storage.

The existing research worlds and independent Pocket Island remain separate. This change is local; nothing was pushed or deployed.

## Before

![Existing Living coast before the new route](images/2026-11-17/01-existing-world.jpg)

This records the existing world at its paused initial state. It is context, not a matched visual comparison: the birthday atlas is a new route with a different purpose and camera.

## The seasonal invitation

![Birthday atlas in January](images/2026-11-17/02-birthday-atlas-january.jpg)

![The same atlas in June](images/2026-11-17/03-birthday-atlas-june.jpg)

Month changes solar declination and the day/night boundary. A latitude-based temperature proxy changes snow coverage; snow particles appear on cold land. At 75 degrees north, the model shows polar night in January and continuous daylight in June. Equatorial daylight remains approximately 12 hours. This is an illustrative seasonal model, not an observed weather product or an ecological forecast.

## Looking, collecting and remembering

![A kelp observation with a photograph and note](images/2026-11-17/04-sekiu-bay-notebook.jpg)

![A card assembled from three observed subjects](images/2026-11-17/05-sekiu-birthday-card.jpg)

The sample notes in these screenshots were entered during development checks. They are not presented as the student's own reflection. Photography identifies the selected, visible scene object and creates its corresponding sticker. It does not claim to recognize arbitrary uploaded photographs with AI. Objects remain in the world; the player collects memories, not wildlife.

## A body, not a rigid mascot

![Sekiu resting after a foraging trip](images/2026-11-17/06-sekiu-resting.jpg)

The new rig uses a four-bone skinned torso, a jointed neck and head, two-segment skinned arms with inverse kinematics, articulated hind flippers and a skinned tail. Grasp targets keep the paws on the held shell. The shell moves from pickup position to carrying position, then toward the mouth. Pausing freezes these motions.

The bay sequence waits for arrival at the prey location and a nearby grasp before collecting a clam. It then waits for arrival at the surface before eating. Afterwards, the otter swims toward a kelp-side resting location and closes her eyes. One finite prey item is removed after collection; another clam remains available for observation. This is a bounded authored observation, not a complete autonomous feeding or welfare simulation. Stone cracking and individual prey preferences are not simulated by this new rig yet.

![The articulated grip after surfacing and rolling onto the back](images/2026-11-17/09-sekiu-held-clam.jpg)

The meal stays available for observation for 30 model seconds. A separate caption identifies the transition onto the back.

[Download the actual exported sample card](images/2026-11-17/10-sekiu-keepsake.png). The sample contains development-test notes.

## Actual checks

- Production TypeScript and Vite build passed.
- Four new automated checks passed: polar/equatorial daylight, seasonal reversal, data/date confidence, save recovery and articulated-rig invariants (some checks combine related assertions).
- The rig check exercises all six animation modes, normalized skin weights, finite transforms, persistent carrying, an unchanged scene-owned root transform, pause behavior and safe disposal.
- Browser: changed January to June; observed birthday lights and daylight changing; entered Sekiu's bay; captured three subjects; entered notes; assembled a card; downloaded and inspected its PNG.
- Browser: observed the sequence reach sleep after diving and foraging; no captured console errors or warnings.
- Saved notes survived a page refresh.
- Desktop (1440 × 1000) and narrow (390 × 844) layouts were checked. The atlas and bay had no horizontal overflow at the narrow size. Institution selection also moved the globe to Melbourne, with its January birthday and incomplete-adventure status shown honestly.

## Next experiment

Observe the same clam trip from the companion camera and a fixed side camera. Check the paw-to-shell handoff and whether the camera makes the movement understandable without a caption. Then compare still water with stronger current without changing anything else.

## Sources and boundaries

- [Sekiu: Seattle Aquarium caretaker Q&A](https://www.seattleaquarium.org/stories/get-know-sekiu-sea-otter-caretaker-qa/) — birthday, personal food preference and official photograph.
- [National Park Service: sea otter](https://www.nps.gov/chis/learn/nature/sea-otter.htm) — species-level behavior.
- [Monterey Bay Aquarium: sea otter](https://www.montereybayaquarium.org/animals/animals-a-to-z/sea-otter) — habitat and ecological relationships.
- [Natural Earth land data](https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-land/) — real coastlines, public-domain geography.

The institution list is a curated starting collection, not every zoo and aquarium worldwide. Coordinates identify public institutions, not tracked animals. Animal records are dated research snapshots, not live APIs. Only Sekiu has an explorable journey. A digital card is not automatically sent to the aquarium. The official photo is credited; no open license is asserted.


## Rejected visual study — moving to a character asset workflow

**Owner feedback, translated and paraphrased:** Match the supplied game animal references. The face looks backward; the vegetation is sparse; the animal is too crude and its movement feels robotic. Stop using low polygon count as the visual goal and use 3D game tools.

### What was tried

A local study replaced rounded shoreline boulders with cut rock shelves, changed water to a quieter turquoise layer, made kelp blades narrower, reduced simultaneous labels, and changed the otter's proportions and face frame. This is a rejected experiment, not an approved visual milestone. The final camera/face combination still does not communicate the intended character well.

![Before: rounded rocks and large water patterns](images/2026-11-17/11-bay-before-art-pass.jpg)

![Intermediate: cut rocks and quieter water, still an unsatisfactory animal](images/2026-11-17/12-bay-after-art-pass.jpg)

The first two images use the same viewport and follow-camera setting during the dive, but were paused at slightly different simulation times. They are visual comparisons, not a controlled parameter experiment.

![Rejected character study after the head and camera changes](images/2026-11-17/13-rejected-sekiu-shape-study.jpg)

The last image uses the new surface camera and a paused floating pose. The notebook image below the scene is an older saved photograph, not a render of the new character.

### Checks and limits

- Production build passed after the edits.
- Five focused tests passed, including head-frame direction in floating and prone swimming. These test coordinate invariants; they do not prove that the face looks right or the movement feels natural.
- The revised bay was opened and inspected in the browser. The owner rejected the visual result.
- Blender 5.0.1 was launched successfully in background mode; GLB export capability was present.
- Installed the community skills `blender-topology-and-retopology`, `blender-sculpting`, `blender-rigging-and-animation`, and `blender-to-engine-export` from [ProkStudio/skills](https://github.com/ProkStudio/skills/tree/main/skills/blender). Read the topology and animation workflow guidance.
- Found a fal integration advertising 3D asset generation; it is not connected yet. Animal rigging through that integration is not verified.
- No new Blender animal asset, complete animation clip, or publication was produced in this study. Changes remain local.

### Learning and next experiment

A reference's visual simplification does not imply primitive geometry or simplified motion. Separate the character silhouette, deformation topology, animation poses, movement trajectory, and camera framing. Validate one animal in a neutral scene from three views, then a short floating-to-swimming action, before returning it to the ecosystem.


## Free Blender shape study

**Owner request, translated:** Try Blender first and work quickly.

Used installed Blender 5.0.1 locally, without fal or any paid generation. Built an editable static character study with subdivision torso, tail and flippers, a remeshed cream head, small face features and posed forelimbs. Rendered front, side and three-quarter views with Cycles. Corrected initially occluded eyes/nose and overlapping flippers after inspecting actual renders.

![Blender three-quarter shape study](images/2026-11-17/14-blender-sekiu-three-quarter.png)

![Blender front shape study](images/2026-11-17/15-blender-sekiu-front.png)

![Blender side shape study](images/2026-11-17/16-blender-sekiu-side.png)

These are Blender renders, not screenshots of the running app. This is an unapproved shape study: proportions and limb attachment still need artistic review. There is no armature or animation yet. The website was not replaced, committed or published.

Editable source and repeatable script: `art/sekiu-blender-study/`. Next: evaluate this silhouette against the supplied game reference before rigging.


## Reference-led floating otter study, v2

User request (translated): Quickly produce a single floating otter based on the supplied game reference.

Created an isolated Blender study with continuous body/head geometry, small eyes, ivory facial color, bent forearms and flattened hind paws. Iterated the camera and nose placement after inspecting actual renders. The existing app remains unchanged. No purchase, push or deployment occurred.

![Actual Blender render: unfinished shape study](images/2026-11-17/17-sekiu-reference-study-v2.png)

Validation: rendered and visually inspected the floating view. This remains a static, unrigged study; animation and export deformation have not been tested. The tubular torso and facial silhouette still differ from the reference. Next experiment: refine head-to-neck shape and limb attachment before any animation work. The prior Blender study was rejected by the user.


## Face orientation and head-to-body proportions, v3

User feedback (translated): The smoother surface is acceptable, but the face points the wrong way and the head/body proportions need to match the reference.

Defined a new face coordinate system facing the chest-side camera. Rebuilt the head as a shorter, broader skull with an integrated muzzle; moved eyes, nose, mouth and ears into that frame. Shortened the torso and corresponding limb/tail placement by 18 percent. Kept the floating camera, materials and resolution for comparison.

Before:

![Previous face and proportions](images/2026-11-17/17-sekiu-reference-study-v2.png)

After:

![Corrected face direction and compact proportions](images/2026-11-17/18-sekiu-face-proportions-v3.png)

Checks: actual floating render inspected for visible eyes, nose and mouth. The study remains static and unrigged; it is not evidence of natural animation. Existing app untouched. Next experiment: evaluate this silhouette against the reference before rigging.


## Integrated bay experiment — visual direction rejected

Owner request (translated): Bring the revised character into a richer world matching the supplied game references. Later feedback: the landscape has no convincing material quality and does not match the references; investigate Tripo instead.

Implemented a Blender GLB with ten weighted joints and two blink morphs, a shared terrain-height sampler, instanced trees and ground cover, kelp patches, depth-colored water, warm/dusk lighting, and three camera modes. Existing photos and notes were preserved.

![Before the habitat replacement](images/2026-11-17/19-bay-before-world-refresh.png)

![Rejected integrated habitat](images/2026-11-17/20-sekiu-bay-world.png)

These views use different camera settings and are progress evidence, not a controlled visual comparison. The owner rejected the repeated rounded vegetation, generic surfaces and weak reference fidelity. Functional progress does not establish visual acceptance.

Checks: production build passed. Eight targeted tests passed, including two new GLB checks for joints, blink morphs, finite vertices and normalized skin weights. The older rig's animation tests do not validate the replacement rig's paw contact. Browser observation reached diving, clam pickup, resurfacing and eating. No shader errors were observed; a development hot-reload hook warning occurred during editing. Sleep, full card export and final hand-to-shell contact were not fully rechecked after the last adjustment.

Tripo Studio and official pricing documentation were inspected. No generation or paid request was submitted. The owner chose not to log in for now. No commit, push or deployment.

Next experiment: one small reference-matched shore composition, evaluated for silhouette, vegetation layering, material response and lighting before building more scenery. Do not treat switching generation providers as proof of quality.


## Interaction UI aligned to the park-map reference

User request (translated): Leave the world alone. Restyle only the interaction UI to match the supplied country-park map. Remove decorative marks, generated-sounding slogans, and icons.

The birthday atlas chrome now uses the map’s information design: a white header, grass-green field, pale legend card, and dark green text plaques. Navigation, the month index, and the bay key use words and letters. Star marks, arrows, emoji, the camera reticle, the round shutter, and sticker icons were removed from these controls. A saved discovery is labeled “Kept”. The 3D bay, globe rendering, and card export logic were not rewritten in this pass.

![Atlas page after the park-map restyle](images/2026-11-17/21-park-map-atlas.png)

![Bay controls as text plaques](images/2026-11-17/22-park-map-bay.png)

![Lettered discovery key](images/2026-11-17/23-park-map-key.png)

Checks: the atlas and bay pages were reloaded in the browser. The header, entrance button, viewpoint plaques, photograph control, and A–F key were visible without the removed symbols. Selecting the crab entry through its click handler changed the note title to “Dungeness crab” before this copy pass. The habitat itself was not part of this edit.

Limit: the globe still uses circular institution pins, and the month index still uses numerals. Those are map markers, not the removed icon set. No commit or deployment.


## Small procedural shore — reference-led visual slice

Owner request (translated): Build one small bay with trees, grass, water and an otter. Check it against the supplied references before expanding, and use actual procedural world-building rules.

Added a separate local study at `http://127.0.0.1:5173/?shorestudy=1`. Recursive branches and instanced leaf sprays replace rounded canopy masses. Grass grows in patches selected by height and slope; kelp uses water depth. Warm autumn light, violet flower patches, layered mountains, shallow water and shoreline rocks form one composition. Foreground tree anchors are art-directed; branching and background placement are procedural and seeded.

![Previous bay before this separate study](images/2026-11-17/21-before-shore-study.png)

![Autumn shore study](images/2026-11-17/22-shore-study-autumn.png)

The before image uses a different route and camera. It records the starting point, not a controlled comparison. The following season and tide experiments retain the same study terrain, camera and paused simulation time.

![Winter: reduced broadleaf foliage and cooler light](images/2026-11-17/23-shore-study-winter.png)

![Spring: green meadow and foliage](images/2026-11-17/24-shore-study-spring.png)

![Low tide exposes more shore](images/2026-11-17/25-shore-study-low-tide.png)

![High tide covers the same shore](images/2026-11-17/26-shore-study-high-tide.png)

![Existing articulated Sekiu in the close camera](images/2026-11-17/27-shore-study-sekiu-close.png)

Checks: production build and targeted lint passed. Seven tests passed: five cover reproducibility, habitat constraints, tide depth, wind-driven drift and time-step stability; two validate the existing GLB structure. Browser checks covered seasonal buttons, tide limits, pause/resume, reset and both cameras. No browser console errors were returned in the final inspection. No mobile frame-rate benchmark was performed.

Limits: this is a visual and shared-field study awaiting owner review. Wind deforms grass, leaves and water and drives damped otter drift; it is not a fluid solver. Winter changes foliage and light but does not simulate snow accumulation. Sekiu reuses the existing rig and floating motion; new foraging, food-web and contact animations were not added here. No paid generation, commit, push or deployment.

Next experiment: judge the actual tree silhouettes, meadow density and water against the references before expanding the bay. See [[25 - A Procedural Shore - Shape, Seasons and Shared Fields]].


## Waterline composition reset — November 17

**Request, translated:** Stop stacking objects. Use the selected underwater reference to get one small composition, palette and depth arrangement right before expanding the world.

The dense bay was rejected by the owner. This experiment is isolated at `?baystudy=1` and does not replace the birthday journey. It uses a fixed orthographic camera, a continuous ochre shore, large dark submerged rock planes, a restrained turquoise background and six foreground kelp stands. A windmill and small landing establish scale. The existing articulated otter is reused; its mesh has not been redesigned.

The coastline profile generates connected shore and submerged forms. Seeded variation changes curved kelp ribbons within deliberately bounded positions. Their bases remain fixed while tips sway. These are procedural geometry and motion rules; the study does not add an ecological simulation, physical refraction or autonomous feeding.

### Before: rejected dense bay

![Existing bay before the isolated study](images/2026-11-17/33-before-composition-study.jpg)

### After: one fixed composition, paused

![Waterline composition study](images/2026-11-17/34-waterline-composition-study.jpg)

These are different views and layouts, not a controlled same-camera comparison. Production build and targeted lint passed. The scene loaded in the browser and Pause changed to Play motion. Reference fidelity still needs owner review: the result is a composition blockout, not finished game art. No paid generation, push or deployment.

**Next experiment:** review this single frame before adding detail, replacing character assets or connecting the broader world.


## Waterline study: perspective, volume and refraction

**Request, translated:** The scene looks like paper cutouts. Keep the same small frame and improve the low upward-looking camera, surface refraction, rock volume, kelp depth and otter readability. Do not add more objects.

Replaced the orthographic camera and unlit surfaces with a 43-degree perspective camera, bounded orbit controls, lit materials and shadows. The bank now has depth-varying sections; three existing foreground rocks are closed volumes. The same nine kelp stands occupy distinct depth layers, with curved, twisted blades. The same otter is brought forward, enlarged slightly and given softer fill light. The windmill was seated farther back on the plateau after inspecting its contact with the ground.

The water uses a half-float scene-color pass and a depth texture, then samples a wave-offset image on an actual water surface. This is an approximate screen-space effect, not physically complete refraction. Nearby silhouettes have a depth guard; water attenuation and light bands remain stylized.

![Before: orthographic composition](images/2026-11-17/35-before-volume-pass.jpg)

![After: low perspective and shaded volume](images/2026-11-17/36-bay-perspective-volume.jpg)

![Same paused scene, camera moved sideways](images/2026-11-17/37-bay-parallax-check.jpg)

**Checks:** production build and targeted lint passed; browser loaded without reported console errors; Pause and a bounded camera drag were checked. The second camera view visibly changes the relative positions of the near kelp, otter and shore. Camera projection changed intentionally, so the first pair is not a same-camera comparison. No mobile performance benchmark or physical water validation was performed. Original worlds remain untouched; no push or deployment.

**Next experiment:** review depth and water readability in this single frame before expanding scope.


## Water contact and visible seabed — local revision

The previous pass still looked like a green wall, with the otter pasted over it. This revision stays within the same small bay. The underwater cliff now retreats into irregular coves, the middle rock is smaller, and a pale, gently varying sand bed is visible between the existing rocks. Kelp roots sample that bed height.

The water has less color absorption, a restrained surface sheen and depth-checked screen-space distortion. The otter straddles the surface; submerged fragments receive a cooler, darker wet tint. Its height and tilt use the same wave function as the water, and a broken contact ripple follows its position. This is a kinematic float approximation, not a buoyancy solver or physically validated refraction.

Previous pass:
![Previous volume study](images/2026-11-17/36-bay-perspective-volume.jpg)

Current local capture:
![Clearer water, recessed rock and visible bottom](images/2026-11-17/38-bay-clear-water-contact.jpg)

These captures have different framing and viewport dimensions, so they document progress rather than a controlled image comparison. Build, focused lint and two wave/float consistency tests passed. The tests check surface contact mathematics and finite bed heights, not artistic fidelity or every animation pose. Visual quality still needs review against the reference. No expansion, push or deployment.


## Forest-coast style across the birthday journey

Request, paraphrased and translated: extend the agreed visual direction using the new forest-and-water reference.

Changed the current Birthday Atlas flow: seeded tall conifers, smaller shoreline ground cover, slate-blue rocks, warm sand, cooler distance and planar water reflections. Lowered the whole-bay camera. Reduced kelp blade crowding around the observation corridor. The globe and card controls now share ivory, navy/teal and restrained ochre; seasonal geography and birthday data remain intact. The bounded waterline study also uses the forest palette and conifer generator. Earlier course laboratories and the independent mobile island are outside this visual pass.

Before:
![Earlier birthday bay](images/2026-11-17/39-forest-coast-before.jpg)
After:
![Forest coast](images/2026-11-17/40-forest-coast-after.jpg)
![Below the water](images/2026-11-17/41-forest-underwater.jpg)
![Birthday card](images/2026-11-17/42-forest-card.jpg)
![Seasonal atlas](images/2026-11-17/43-forest-atlas.jpg)

These are actual browser captures at the same browser viewport. Camera height and animal stage differ deliberately; they are not controlled simulation comparisons. A separate preview was reloaded to instantiate the edited scene. Existing saved notes and photographs were retained.

Checks: production build passed; focused scene lint passed; nine birthday, motion and water tests passed. Browser review covered coast, underwater, pause, card rendering and January/June seasonal selection; no browser errors were reported. The new card download and lower-power device frame rate were not re-tested. Reflections are planar, plant motion is prescribed and the existing finite feeding journey is not a full ecological simulator. Art quality still needs review. No push or deployment.

Next experiment: hold the camera fixed and compare two forest spacings, judging whether trunks, shoreline and Sekiu remain distinguishable.
