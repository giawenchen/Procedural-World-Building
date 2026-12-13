# Shore composition: separating water, sand and forest

## Request — translated and condensed

Follow the reference’s separation of grass, sand, rocks, waves and trees. The earlier bay felt cluttered and unpleasant; changing the overall tint was not enough. Keep kelp sparse and reveal it after diving.

## What changed

- A narrow sand band separates the water from the meadow. Height thresholds, with a small spatial variation at the edge, control the vegetation boundary.
- Fine upright grass replaces broad leaf clumps and scattered flowers. A seeded exclusion strip leaves a path through the grass.
- Taller conifers have open lower trunks, smaller crowns and sparse bare branches. Directional sunlight creates lit bark and shadows across the ground.
- A few large irregular rocks frame the view instead of evenly scattered pebbles. Their footprints also enter the existing obstacle system.
- A fixed, low coast camera makes the layers readable. Close following and diving remain separate viewpoints.
- Water has a blue body, reflected silhouettes, shoreline bands and rock-contact foam. The surface conceals most seabed detail. Only two small kelp patches remain underwater.

## Actual previews

Earlier dense version, captured before this correction:

![Before: dense planting and cool cast](images/2026-11-17/46-dense-water-before.jpg)

Intermediate brighter surface, before the owner requested stronger spatial separation:

![Intermediate surface](images/2026-11-17/47-clear-blue-surface.jpg)

The captures use different viewpoints and behavior stages; they are process evidence, not a controlled before/after experiment.

## Checks and limits

Production build passed. Nine existing atlas, motion and water-study tests passed. Focused lint completed with three warnings in the existing BirthdayAtlas effects; no new lint errors. These tests do not establish artistic quality or validate every possible collision in the changed scene.

This is still a stylized habitat. Shoreline foam is an appearance model derived from terrain depth; rock foam approximates footprints, rather than simulating waves hitting rocks. No claim is made that this matches the reference yet. No push or deployment.

## Learning and next experiment

Procedural placement needs deliberate empty regions. A repeatable rule can reserve a sand shore and movement corridor just as easily as it can fill every available point. Next, review the fixed coast view beside the reference before adding any assets.


## Final local captures

The coast camera shows distinct water, sand, grass and trunk bands, with framing rocks and reflected trees:

![Final coast](images/2026-11-18/01-shore-bands.jpg)

The underwater view retains a clear sand corridor and sparse side planting:

![Sparse seabed](images/2026-11-18/02-sparse-bed.jpg)

A closer surface view checks the warm body and light face against the blue water:

![Sekiu at the surface](images/2026-11-18/03-sekiu-surface.jpg)

Browser checks found no reported rendering errors. The rest pose was observed after the feeding trip. Notes and saved photographs were preserved. Underwater optical transitions and the character still need art review; this pass concentrates on habitat composition.


## Character and interface study — late update

I separated the visual reference from its subject matter: the useful pieces are a full-screen landscape, a small cream-and-gold observation card, and circular object portraits. The bay now uses its own rendered otter, shell, stone and kelp models in those portraits.

The new otter asset has twelve deform bones, blended swimming and floating poses, blinking eyes, cheek grooming and a stone held against the chest. Companion otters use different activity phases and steering avoidance. This is a stylized prototype; it still needs animation and contact refinement before it matches the game references.

![Before articulation](images/2026-11-18/12-otter-before-articulation.jpg)

![Stone pose and game interface](images/2026-11-18/13-otter-stone-game-hud.jpg)

![Underwater composition](images/2026-11-18/14-underwater-layering.jpg)

The underwater study keeps open sand between rock and kelp groups. The feeding sequence is authored observation logic, not live tracking or a validated animal simulation. Build and twelve focused model, movement and journey checks passed. This version remains local for review.


## Otter cove study — a separate space built from two references

### Request — translated and condensed

Translation of the request: "Do not change anything now. Open a new space and, based on these scenes and the matching sea-otter character, build this otter, the above-water and underwater space it lives in, and a lively, agile otter." Two reference images came with it: a top-down view of an otter floating on sage-green water among golden kelp tips, and an underwater view with crimson kelp, pink rocks and a small diving otter.

### What changed

Nothing in the existing atlas, bay or shore scenes was edited. The study lives in new files only and opens at its own address on the development server: `http://127.0.0.1:5173/otter-world.html`.

- `app/otter-world.html` and `app/src/otterWorld/` hold the page, the otter, the habitat and the scene.
- The otter is built in code: a lofted body that bends along eight spine joints, a cream head with dark eye patches, forelegs that reach with two-bone solving, webbed hind feet, a grey rock and a clam.
- One world has two looks. Above the surface: opaque sage water, golden block-shaped kelp tips with long shadows, white foam patches. Below: teal water, tall faceted crimson kelp, pink and pale rocks, ochre weed, yellow coral lumps, drifting specks and ring bubbles.
- The otter repeats one authored lap of about 36 seconds: float with the rock on its chest, paddle off, roll and dive, swim and twirl once, stop over a clam, close both paws on it, swim up, roll onto its back, tap the shell on the rock, eat, rest with eyes closed.
- The camera looks down while the otter is at the surface and stands to the side under water. The change is a cut with a short colour wash. Buttons: Follow, Above water, Underwater, Pause.

### Why

The request was for a fresh space rather than more edits to existing scenes. Starting empty made it possible to work from the two references directly without disturbing work already in progress.

### Actual captures

There is no before image: this space did not exist. All captures are from the running page, saved at 3840 × 2160.

Floating with the rock on the chest, default camera:

![Otter cove surface float](images/2026-11-18/15-otter-cove-surface-float.png)

Rolling over to dive; tail and one hind foot are the last parts above water:

![Otter cove dive](images/2026-11-18/16-otter-cove-dive.png)

Swimming through the kelp, default underwater camera:

![Otter cove underwater swim](images/2026-11-18/17-otter-cove-underwater-swim.png)

Stopped over the clam with both paws on it:

![Otter cove clam grasp](images/2026-11-18/18-otter-cove-clam-grasp.png)

Tapping the shell on the rock. The camera was zoomed for this capture and the next one so the paws can be checked; the page itself does not zoom:

![Otter cove shell on rock](images/2026-11-18/19-otter-cove-shell-on-rock.png)

Resting with eyes closed, paws folded, rock on the belly:

![Otter cove resting](images/2026-11-18/20-otter-cove-resting.png)

### Checks and limits

- `node --experimental-strip-types --test tests/otter-world.test.mjs`: four rig checks passed (body stays well formed in every pose, a zero time step holds the pose, both paws stay within reach of the shell while it is carried, tapped and eaten, eyes close for rest and reopen).
- That test first failed: while eating, the shell went to the mouth but the paws could not reach it and stopped about 0.2 units short. The shell is now limited to where both paws can follow, the forelegs are slightly longer, and the head comes down to the shell.
- `npx tsc -b` passed with the new files included.
- In the browser, one full lap at normal speed ran through every action in order with no page errors, at 60 frames per second on this machine. Pause was checked by reading the otter, paw and camera positions one second apart; they were identical. The Underwater and Pause buttons were clicked and responded.
- Not checked: phone-sized layout, other browsers, and the production build. The page is a development entry only; `vite build` does not include it because the build configuration was left untouched.
- The match to the references was judged by eye from the captures above. Kelp tips are plain boxes with no stems, and the underwater planting is sparser than the reference.
- The cove is imagined and the lap is authored. It is not a behaviour simulation, not Sekiu's enclosure, and not a record of a real animal. The page says so on screen.
- No commit, push or deployment.

### Next experiment

Put the underwater capture beside its reference and compare kelp density and blade shape before adding anything else.


## Birthday bay — neck, expressions and water contact

### Request — translated

"Keep working on the otter and its contact with the water. Let the body lie naturally, make holding a stone and swimming lively, and do not add new things. The neck should not bend at only one hinge. Expressions need to change, and rolling over needs supporting actions."

### What changed and why

This update edits the original Birthday Atlas bay, not the separate `otter-world.html` study above. The reference was used for the cream muzzle, soft elongated silhouette, short forepaws and a body sitting partly in the water. No scenery was added.

A real animation bug was found: GLTFLoader removes dots from bone names. The earlier `Arm.L` lookups therefore did not drive imported `ArmL` joints. The runtime now resolves the imported names. The old statement that the asset had twelve joints did not prove those joints were animated.

The revised Blender asset has fourteen bones, including NeckBase, Neck and Head after the chest. Adjacent skin weights distribute the bend. It includes relaxed, alert and chewing facial shapes, plus blinking and closed eyes. The mouth, cheeks, eyes and ears change subtly with activity. The stone follows the actual palms; cheek grooming also targets the palms to the face.

Rolling now has an anticipation, paw tuck, eased body rotation and stabilizing paddle. Chest, neck, paws, rear feet and tail overlap instead of rotating as one stiff object. The underwater camera eases toward a side-front view. The surface uses scene-depth contact, wet shading and speed-dependent trailing wakes; deep objects are less visible from above.

### Actual app captures

Before this pass, Follow camera near the start of the observation:

![Before body and contact revision](images/2026-11-18/15-before-body-and-buoyancy.jpg)

After, the same Follow view while holding the stone, paused at about five seconds. The activity phase differs from the baseline; this is a visual revision comparison, not a controlled performance measurement.

![Revised floating body and stone grip](images/2026-11-18/16-sekiu-floating-grip.jpg)

Underwater after picking up the clam, paused during the return. The Dive camera makes the face and rear flippers visible.

![Underwater return with the shell](images/2026-11-18/17-sekiu-underwater-swim.jpg)

### Checks and limits

Production build and focused lint passed. Nine asset, runtime and movement checks passed, including actual imported-joint motion, normalized weights, palm contact, partial immersion, pause stability, neck continuity and facial-state changes. The GLB is about 886 KB. Browser inspection reached the clam grasp and return; screenshots above are app captures.

The swimming and feeding sequence is still authored, not live animal tracking or a validated ecological simulation. Water contact is a rendering approximation rather than solved buoyancy. Facial subtlety and game-reference fidelity still need visual review. No new environments, no paid tools, no push or deployment.

### Learning and next experiment

See the Class 10 follow-up in [[25 - A Procedural Shore - Shape, Seasons and Shared Fields]]. The useful chain is body shape → joints and weights → action timing → contact with the shared world. Next, compare the same observation with two current strengths while keeping tide, anatomy and camera fixed.


## Game HUD — an interface that belongs to the world

**User request, translated and paraphrased:** Restyle the UI using the supplied game references. Avoid generic website cards and default-looking AI interface elements.

The reference separates the world from its tools: a thin status strip, a small object tray, and an item card that appears on selection. This pass applies that structure to Atlas, Bay and Postcard. Ivory panels, ochre tabs, restrained serif headings and actual scene-rendered object thumbnails form the shared visual language. Sources and longer explanations remain available under disclosures.

### Before

![Previous permanent panels and separate controls](images/2026-11-18/19-before-game-hud.jpg)

### After

![Game HUD with contextual discovery card](images/2026-11-18/24-game-hud-final.jpg)

![Notebook with photographs and an editable note](images/2026-11-18/22-game-notebook.jpg)

![Seasonal atlas with the same interface language](images/2026-11-18/23-game-atlas.jpg)

These are actual app captures. The baseline used the narrow preview; the later desktop captures use a wider viewport. The scene was paused for inspection, but remounting between atlas and bay restarted the observation. They document UI layout, not a controlled comparison of animal animation or rendering.

### Checks

- Production build passes; lint exits successfully with four existing effect/ref warnings across BirthdayAtlas, BirthdayGlobe and PocketIsland.
- January and July selections update the atlas season and daylight display. Seattle opens the bay.
- Current and tide respond to keyboard slider adjustments; both were restored to their original values.
- A clam photograph was added during the browser check. Existing photographs were retained.
- A temporary note edit survived closing/reopening the notebook, then the original wording was restored.
- The postcard downloaded successfully as a PNG. No browser errors were reported during the final checks.
- Narrow and desktop layouts were inspected; the temporary viewport override was reset.

This is a UI revision only. It does not add creature behavior or change the environment. No paid generation, push or deployment.

**Next experiment:** Ask a first-time visitor to find Sekiu, change the current, and keep one observation without spoken instructions. Check whether the world remains readable while the tools are open.


## Palette correction and seabed contact

**User request, translated:** Match the supplied game UI colors, fix the crab and other objects clipping, and give the sea urchin more spines.

### What changed

- Sampled the supplied reference: neutral gray-white panels, sand-gold tabs and charcoal text. Removed green action buttons and olive selection treatments. The habitat lighting was not recolored.
- Moved the crab out of the boulder edge and rebuilt it with eight bent walking legs, two pincers and raised eyes. Leg tips adapt separately to the uneven sand.
- Settled the crab, clams, stone and urchin against the shared terrain height field using their geometry, rather than a center-point height offset.
- Added a clear-sightline search for discovery close-ups using the actual rock and ground meshes. The old crab view was substantially blocked by a rock.
- Increased the urchin from 10 spines to 256 tapered radial spines, rendered with one instanced mesh. The object tray uses the revised scene models.
- Show Sekiu’s behavior caption only while observing Sekiu, so a crab close-up is not captioned with an otter action.

### Actual captures

![Before: previous UI colors](images/2026-11-18/25-before-palette-and-seabed.jpg)

![Before: the crab view blocked by a boulder](images/2026-11-18/26-crab-before.jpg)

![After: crab on open sand with articulated leg shapes](images/2026-11-18/27-crab-clearance-after.jpg)

![After: dense radial urchin spines and the corrected UI palette](images/2026-11-18/28-urchin-dense-spines.jpg)

Capture conditions: tide 0 and current 0.45. The observation was paused for inspection. Before captures are 1440 × 900; the browser was narrowed to 615 × 704 during the session, so these are not pixel-matched comparisons. Loading the revised geometry required refreshing the bay; stored photographs and notes were retained, but the authored observation restarted.

### Checks

Production build passed. Lint completed with the same four existing React warnings. Seven birthday-data and movement tests passed. A geometry check found no crab or urchin vertices below the sampled seabed: minimum clearances were approximately 0.002 and 0.004 world units. The crab and urchin close-ups were inspected in the browser. This does not claim that every possible free-camera angle or animal interaction is collision-free.

**Next experiment:** place an object on a steeper slope and check both its support and the camera sightline. The crab remains a static discovery prop. Changes and screenshots remain local; no push or deployment.


## A translucent game inventory

**Request — translated:** The interface still looks like a generic website. Follow the supplied crafting-game reference: translucent panels, white icons and consistent model previews.

Replaced opaque white-and-gold cards with warm translucent surfaces. A compact selected-object pane now sits beside a six-object inventory. Model images are rendered from the actual bay objects, without circular frames. Navigation uses white tools; labels are small and the main action is a quiet outlined button. The notebook, current/tide controls and shared journey controls use the same material. The keepsake itself remains paper. No habitat, creature motion or simulation rules changed in this pass.

### Visual comparison

Before, paused on the sea urchin:

![Before: opaque card and circular slots](images/2026-11-18/29-before-transparent-hud.jpg)

After, with the same viewport, subject, camera and paused simulation:

![After: transparent inventory and model previews](images/2026-11-18/30-transparent-game-inventory.jpg)

A separate coast view shows how the world remains visible through the panels:

![Field kit over the coast](images/2026-11-18/31-field-kit-coast.jpg)

### Checks

- Production build passed.
- Selecting Clam in the new inventory updated the inspected subject and camera.
- Notebook still showed the four existing photographs; notes were not overwritten.
- The current slider responded to the keyboard (0.45 to 0.50), then returned to 0.45. The simulation stayed paused.
- Escape closed the water and notebook panels.
- No browser console errors were recorded during these checks.
- Screenshots use the normal 615 × 704 browser viewport. Wide desktop and touch-device layouts were not separately verified in this pass.

**Next experiment:** Review whether the translucent material and white icons match the intended game feeling before changing any more world art. Reference fidelity remains for the owner to judge. Local preview only; no push or deployment.


## A single postcard, with a handmade finish

Request — translated: keep this a postcard. Borrow the reference’s photo borders, tape and handwritten feeling, and align the tools with the translucent game UI.

The result is one downloadable card with the existing four photographs, their notes, a handwritten wish, small model cutouts and an optional real portrait of Sekiu. Editing is tucked into a compact translucent toolbar with white icons. No album or page-turning flow was added. The preview and PNG download share one renderer, so their composition matches.

Before:

![Previous postcard layout](images/2026-11-18/32-before-postcard.jpg)

After:

![Single postcard with compact game controls](images/2026-11-18/33-postcard-keepsake.jpg)

Checks: production build passed; all three birthday data/save tests passed; portrait toggle and PNG download worked in the browser; exported 1950 × 1380 image inspected; no browser errors. Existing photographs, notes and wish were preserved. The browser pane widened between captures, so the viewport sizes differ.

Next experiment: review a six-photo card with longer personal observations. That full-content layout has not yet been visually checked. Local preview only; no push or deployment.


## Coastal atmosphere driven by shared shader parameters

**Request — translated and condensed:** Prioritize the stylized shader atmosphere in the sunset harbor, misty swamp and sunset landscape references. Connect time, season, humidity, reflection and vegetation response in the existing bay.

The local bay now has a solar-hour/month model, broad painted lighting bands using actual shadows, warm highlights with cooler shadows, distance-based air haze, separate rain wetness, moving water normals and directional water highlights. Grass has restrained seasonal color; conifers remain evergreen. Wind drives foliage and water ripples; the existing current remains a separate control. No new scene objects were added.

Before the environment shader pass:

![Before: existing bay lighting](images/2026-11-18/34-before-environment-light.jpg)

After, June at 19:00 solar time:

![After: warm distance, cool water and shadows](images/2026-11-18/40-shader-golden-coast.jpg)

The before and after use the same coast viewpoint and 1280 × 720 viewport, but reloading restarted the observation. They are not animation-frame-matched. The new tutorial contains a paused, matching-camera comparison of 15:00 and 19:00, followed by a mist comparison. Four stored photographs remained present.

**Checks:** Production build passed. The three environment-model tests passed; lint completed with four existing React warnings. Time, weather and month controls changed the rendered scene. Night removed direct sunlight; the submerged camera was checked. No browser console errors were recorded. Reloading temporarily stalled browser automation before the page recovered.

**Remaining limits:** This is a visual environment study, not live weather or a calibrated wild-habitat simulation. The current otter sequence is still authored and is not driven by the new climate parameters. The underwater check exposes weak underside framing and simplified creature/kelp geometry; those have not been solved by this shader pass. The screenshots document progress, not a claim of game-reference fidelity.

![Underwater check: framing still needs work](images/2026-11-18/39-shader-underwater-check.jpg)

**Next experiment:** Compare June and December at the same solar hour and weather, then test how underwater irradiance could drive kelp growth on a slower ecological clock.

Read [Coastal Light](26%20-%20Coastal%20Light%20-%20Shaders%20Weather%20and%20Time.md). Notes were created directly in Obsidian and comparison images rendered there. Local changes only; no commit, push or deployment.


## Floating idle — first keyframed pass in Blender

**Request — translated and condensed:** The otter in the separate cove study still moves like a simulated robot and not like a character in a game. How can we work together to make natural game animation? Chosen route: key poses are authored in Blender and reviewed as stills and motion, starting with one action only — floating on the back with the rock on the chest.

**What changed.** A new folder, `art/otter-cove-rig/`, holds a scripted Blender pipeline. No existing file or page was changed, and the cove study page still plays its earlier formula-driven motion.

- `build.py` builds one skinned otter (1,410 vertices, 31 bones) in the floating base pose. The water's bob and the otter's own shifts of weight sit on separate bones, the paws follow the rock through IK, and the grey hind belly is painted per vertex so its edge is soft.
- `animate_idle.py` keys a 9-second loop (216 frames at 24 fps, 388 keys on 42 channels) as five beats: a quiet hold; the head lifts to look at the rock; the rock is turned and patted, twice with one paw and once with the other; a sigh, with the head dropping back, the eyes closing and the hind feet fanning; a look toward the camera before settling.

**Why.** The earlier motion was sums of sine waves, so every part moved all the time at the same weight. Here each beat has a start, a peak and a settle; fast moves have anticipation and a small overshoot; the tail and feet arrive later than the body; and the pats land on sharp keys while everything else eases.

Twelve key poses, frames 0 to 200:

![Twelve key poses of the floating idle](images/2026-11-18/41-otter-idle-key-poses.png)

The pats, every second frame from 72 to 102:

![Paw lifting onto the rock and patting it](images/2026-11-18/42-otter-idle-rock-pats.png)

The sigh and rest, every third frame from 106 to 148 (the last cell of the sheet is empty):

![Head dropping back, eyes closing, feet fanning](images/2026-11-18/43-otter-idle-sigh-and-rest.png)

The loop at half frame rate:

![Floating idle loop](images/2026-11-18/44-otter-idle-loop.gif)

**Checks.** Both scripts ran in Blender 5.0.1 without errors and all 216 frames rendered. A script measured the speed of the head, both paws, one toe and the tail tip on every frame: speeds across the loop seam match to within 0.005 units per second, and no tracked point is ever frozen. In the first render the pats could not be seen (dark paws on dark fur), so they were restaged to land on top of the grey rock. A first version of the grey belly followed the quad grid and looked stair-stepped; it was repainted per vertex.

**Limits.** The development review used still frames and frame strips only; nobody has yet judged the loop in motion, and the user has not reviewed it. The fanning of the hind feet is small at this camera distance. The far arm reads as a dark lump behind the rock. There is no squash or facial expression beyond blinks and ear twitches. The clip has not been exported or played in the browser. The performance is authored for appeal; it is not a record of real sea otter behaviour.

**Next experiment:** Watch `art/otter-cove-rig/preview/idle-float.mp4` beside a reference clip from the game, name the single beat that feels least alive, and re-time only that beat.

Local files only; no commit, push or deployment.


## Floating otter — restyled toward the game reference

**Request — translated and condensed:** The otter does not match the art style of the reference screenshots; it looks like a few primitive shapes joined together. The sixteen screenshots show the actions wanted: four of hovering upright underwater; three of swimming or dashing underwater with water trails and bubbles; the rest floating on the surface and rolling over, after which the otter either keeps floating or goes under.

**What changed.** Only the look of the Blender character and its review stage in `art/otter-cove-rig/`. The idle animation keeps the same five beats; the pats were re-aimed because the forelegs are now too short to reach the top of the rock.

- Flat, unlit colour in two tones instead of lit, graded shading with a cast shadow.
- One coat colour for body, forelegs and hind feet, with thicker, shorter limbs, so the otter reads as one soft shape.
- Fur edge: eight copies of the skin pushed outward, each keeping a random share of small square tufts. The outline breaks into hard steps.
- A larger head (nearly as wide as the body), larger eye patches set wider apart, a larger nose, and a short broad tail.
- The grey belly patch from the first pass was removed. It was a misreading: in the reference the grey is the part of the body under the water. The otter now sits lower, and the material adds a pale veil below the surface and a broken white line at the waterline.
- The review stage has golden kelp tips that fade into the water.

Before (first pass; the camera was farther away):

![First pass: lit shading, thin limbs, painted grey patch](images/2026-11-18/45-otter-style-before.png)

After:

![Flat two-tone colour, stepped fur edge, body partly under water](images/2026-11-18/46-otter-style-flat-fur.png)

![Face: wide-set eye patches, large nose, short whiskers](images/2026-11-18/47-otter-style-face.png)

The same idle in the new look, twelve key poses and the loop at half frame rate:

![Twelve key poses in the new look](images/2026-11-18/48-otter-idle-poses-restyled.png)

![Floating idle loop in the new look](images/2026-11-18/49-otter-idle-loop-restyled.gif)

**Checks.** Both scripts ran in Blender 5.0.1 without errors; the mesh has 1,786 skin vertices (10,562 with fur layers) and 31 bones; all 216 frames rendered. The loop-seam speed check still passes. The result was compared by eye with the surface reference screenshots.

**Limits.** The new look exists only in Blender renders. The cove study page still shows the earlier code-built otter, and the fur layers and waterline have not been rebuilt for the browser. The pats are small and hard to read, dark paw on dark fur. The water has no ripples or wake around the body. The user has not yet reviewed this pass. Hovering, swimming, dashing and rolling have not been started.

**Next experiment:** Author the surface roll as its own short clip, ending in a pose that can lead either back to floating or into a dive.

Local files only; no commit, push or deployment.
