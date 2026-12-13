# Birthday Atlas — A World Worth Remembering

The question behind this experiment is: **Can a real animal give someone a reason to explore a procedural world carefully?**

A birthday is the invitation. A small journey is how the visitor learns. A card is the visitor's own record of what they noticed.

## Try the complete loop

1. Open the local app at `http://127.0.0.1:5173/?birthdays=1`.
2. Change January to June. Watch the northern snow and daylight change. The absence of birthday lights is meaningful: the collection has no verified June birthday.
3. Return to January, select Seattle Aquarium, and choose **Spend a day with Sekiu**.
4. Follow Sekiu, or select a subject in the bay or the six-icon discovery tray. Drag to look around; focus the canvas and use arrow keys to move the viewpoint.
5. Use the round camera button. The subject must be near the center of the view. A photo and matching sticker appear in the notebook.
6. Write one thing you noticed. Photograph another discovery. The birthday card uses those actual captures and notes.
7. Choose **Make her card**. Edit the wish, optionally add the real Sekiu's portrait, and download a PNG.

## What comes from the real world?

Sekiu's birthday, institution and Dungeness-crab preference come from her aquarium's caretaker Q&A. Her photograph also comes from that official article. These are different kinds of evidence from general sea-otter behavior. A statement that some sea otters use stones does not establish that Sekiu owns the particular stone shown in this imagined bay.

Institution data stores confidence explicitly. An estimated birth date must not quietly turn into an exact date. A celebration date is useful for the invitation, but it is not necessarily the animal's actual birthday.

## What comes from procedural rules?

| Course concept | Observable role in this experiment | Present limit |
| --- | --- | --- |
| Maps and shaders | Real coastlines become a globe texture; latitude and month change land shading and snow. | Temperature is a simple proxy, not a weather API. |
| Biomes and environment | Kelp, prey and shallow water provide distinct observation sites. | No coupled growth or population feedback in this birthday bay yet. |
| Vector fields | Current changes kelp sway and gentle surface drift. | Prescribed motion, not solved fluid dynamics. |
| Vegetation | Repeated kelp stems and leaves vary procedurally in placement and phase. | These fronds do not use the older world's L-system growth model. |
| Agents and state transitions | Arrival, grasp, surfacing, eating and rest are different states. | One bounded feeding trip, not a full autonomous life history. |
| Geometry and animation | Weighted bones bend the torso; joint chains and inverse kinematics keep paws on the shell. | Stylized anatomy; not motion capture or a biomechanics model. |
| Voxels | The existing voxel laboratory remains available separately. | No reason to force voxel caves into this birthday journey. |

This feature does not need every course technique in every scene. A visible reason for a system is more useful than a checklist of disconnected effects.

## Why the animation needed to change

Moving an entire object does not explain how an animal moves. A body needs joints and coordinated poses. The new rig has a skinned torso and tail, articulated flippers, and shoulder–elbow–wrist chains. The hands share a shell target while the head and mouth make smaller movements. Looking at an object, arriving beside it, collecting it and eating it should remain distinct actions.

In this first version, the designed sequence waits for spatial conditions before changing state. It is not evidence of the real Sekiu's current activity. The camera follows the simulated companion; the official live-camera link opens a separate source.

## What the camera actually recognizes

Every discovery already has a semantic identity in the 3D scene. The camera checks the selected object's screen position, captures the rendered frame, and attaches a hand-drawn SVG sticker for that identity. This is reliable scene-aware recognition. It is not an arbitrary image-recognition service or automatic photo cutout.

## A useful next comparison

Hold the creature, target and tide fixed. Increase current and compare kelp sway and surface drift. Ask whether those changes help the visitor understand the animal's surroundings, or merely add visual movement. Keep the comparison small enough that its cause is obvious.

See [the progress log and real screenshots](2026-11-17%20-%20Progress%20Log.md). This tutorial is the same canonical file used by the Obsidian vault.


## Revision: a rig is not yet a convincing character

The owner rejected the November 17 character and its faceted revision. Correct skin weights and finite transforms are necessary engineering checks, but they do not establish appealing anatomy or natural animation. The next study uses a Blender asset workflow: shape and topology first, deliberate key poses next, timing and contact refinement afterward, then game export. Keep the birthday journey and saved notebooks separate from this unfinished visual work. See the rejected-study screenshots in the progress log.


### Visual experiment: separate asset quality from system behavior

The November 17 integrated bay uses a shared seabed sampler for terrain, plant roots and movement clearance, plus instancing for vegetation and a depth-based water shader. A reviewed static mesh was exported with joints and blink morphs. The user rejected the resulting landscape style. More vegetation instances do not automatically produce richer composition: silhouettes, spacing, material variation and light direction must agree with the reference. The next checkpoint is a small shore scene, not another complete-world replacement. See the dated progress log for the rejected screenshot and verification limits.

A later pass changed only the birthday interaction chrome to match a country-park map: text plaques and a lettered key, without decorative icons. It did not revise the habitat.


## One frame before another world

The November 17 waterline study (`?baystudy=1`) separates composition review from simulation development. Begin with three readable value groups: light water, warm shore, dark foreground. Reserve the central opening for the animal. Procedural variation is bounded by those areas; filling every available position is not the objective. Curved kelp ribbons vary from a fixed seed, and their roots stay anchored as their tips move.

![Waterline composition review](images/2026-11-17/34-waterline-composition-study.jpg)

This view currently contains prescribed ambient motion and one existing weighted otter mesh. It is not an autonomous ecosystem or a finished game-art result. The current Blender rig uses procedural bone rotations, not a verified paw-contact IK solver; earlier rig descriptions above should not be read as validation of this version. Review the composition before connecting it to the birthday journey.


## Giving the waterline study real depth

The owner found the first frame too flat. The revised `?baystudy=1` keeps the same subjects but replaces the orthographic camera with a low perspective camera. Limited orbit movement makes near kelp move relative to the otter and distant shore. The rocks have depth-changing cross sections and outward-facing normals, so their sides receive different light. The warm bank and submerged wall share their boundary instead of being separate flat stickers.

Water renders the scene into a half-float color target and a depth texture before drawing the surface. Animated waves offset the sampled image, with a depth check to reduce distortion across nearer silhouettes. This is screen-space refraction: it does not solve Snell’s law, total internal reflection or off-screen geometry. Water-path tint and animated light bands are illustrative. The current rig and float animation are reused.

![Low perspective with volume and refraction](images/2026-11-17/36-bay-perspective-volume.jpg)

![The same paused scene after a small camera drag](images/2026-11-17/37-bay-parallax-check.jpg)

Try pausing first, then dragging gently sideways. The scene still has depth when its motion stops. Build, targeted lint, scene loading, pause and limited camera movement were checked. No new plants or animals were added, and the original birthday world was not changed. Visual fidelity still awaits review.


## Study: making water contact readable

Transparent water needs something visible beneath it and a few cues at its surface. Turning down opacity alone can make an animal look suspended in air. In the small ?baystudy=1 experiment, a pale procedural sand bed, recessed rock contours and separated foreground rocks establish depth. Kelp roots use the same bed-height sampler.

The surface height, floating torso and wet-color boundary now share one wave function. Its gradient supplies gentle body tilt. A broken ripple and narrow contact shadow mark where the torso meets water. The underwater color treatment remains restrained so the floor does not disappear into a green overlay.

Try pausing motion and gently dragging the view: nearby kelp should move against the more distant cliff, while the sand remains visible between rocks. Resume motion and watch the wet boundary and ripple around the torso. The current distortion is screen-space and the float is kinematic; neither is a validated optical or fluid simulation.

![Water-contact study](images/2026-11-17/38-bay-clear-water-contact.jpg)

Two focused tests check wave/float consistency, the height gradient and finite seabed samples. Build and lint pass. These checks do not establish that the art matches the reference; that remains a separate visual review.


## Extending an art direction through a procedural world

The new forest-coast reference uses tall trunks, layered conifer crowns, cool distant trees, slate rocks, warm shoreline sand and dark reflected water. The Birthday Atlas now uses this palette across its globe, bay and card controls. Geographic distinctions and seasonal snow remain visible.

Tree placement is seeded and filtered by sampled ground height. Each conifer uses radial branch tiers with varied height and orientation; repeated geometry is instanced. Grass is rooted at the terrain surface. Kelp grows below the waterline in patches around an open observation corridor. Shared time and current control gentle plant motion. These are explicit generation rules, not a background picture.

The bay uses a 512-pixel planar reflection pass with a small animated distortion. Below the surface, that pass is hidden so the sand, rocks and kelp remain visible. It is an art-directed approximation, not a general ocean simulation. The existing otter journey and collision logic were preserved.

![Forest coast](images/2026-11-17/40-forest-coast-after.jpg)
![Underwater view](images/2026-11-17/41-forest-underwater.jpg)

Try The whole bay, Below the surface and Daylight. Compare January and June on the globe. A useful next experiment is to change forest spacing while keeping the camera and lighting fixed: does the animal remain readable? Visual similarity to the reference still needs the owner’s review.


## November 18: the shoreline is a rule, not a decoration

The owner rejected the dense, blue-tinted bay. The next iteration separates four bands: opaque blue water, a narrow warm sand edge, fine meadow grass, and open conifer trunks. The height sampler gates grass placement; a path mask reserves empty space; rock footprints are shared with movement constraints. The coast camera stays fixed so the composition can be judged while Sekiu moves.

Compare the actual previews in [[2026-11-18 - Progress Log]]. A clearer scene should let a visitor predict where grass grows and where the otter can swim. Reflection and foam remain rendering approximations, and visual approval is still pending.


## November 18 — Give the world room to speak

The supplied game UI references use compact edge controls and a selected-object card. The important lesson is where information appears: the habitat stays visible, and the visitor asks for detail by choosing an object.

The revised interface uses an ivory status strip, ochre category tabs and circular thumbnails rendered from the actual otter, crab, clam, urchin, stone and kelp. Sources stay under “A closer look.” Water controls and the notebook share the same toolbelt. The seasonal atlas and the postcard use the same colors and type hierarchy.

### Try it

1. In Atlas, choose January, select Seattle, then visit Sekiu.
2. Choose a subject in the bottom tray. Take a photograph and open Notebook to add an observation.
3. Open Water. Change current while holding tide fixed; watch the kelp. Then change tide and watch the waterline.
4. Make a postcard from the photographs and notes. Download it to keep locally.

![A contextual game interface around the habitat](images/2026-11-18/24-game-hud-final.jpg)

![The notebook opens when needed](images/2026-11-18/22-game-notebook.jpg)

The UI makes existing procedural controls easier to find; it does not make the simulation more biologically accurate. Current and tide remain separate inputs, and the animal sequence is authored. A useful next check is whether a visitor can explain one cause and effect after changing a single parameter. See [[2026-11-18 - Progress Log]] for the actual verification and baseline.


### November 18 — Match the palette, then check contact

The next correction follows the reference more closely: neutral gray-white panels (#eef0ef), sand-gold emphasis (#cbb066), and charcoal text. The green action buttons are removed. These UI colors do not tint the habitat.

A prop needs a footprint, not just a center point. The crab previously sat beside a boulder, and its inspection camera looked through that boulder. The revised view tests sightlines against the actual terrain and rock meshes. The crab has eight bent walking legs; their tips adapt to the ground. The clam, stone and urchin also settle against the shared height field.

The purple urchin now uses 256 tapered, radially oriented spines in one instanced mesh. This gives it a readable silhouette without making a separate draw call for every spine. Its lowest spines support it above the sand.

![The revised sea urchin and reference-based UI palette](images/2026-11-18/28-urchin-dense-spines.jpg)

Next experiment: move a discovery to sloping terrain and compare its ground contact and camera visibility. The current crab is an inspectable prop; autonomous crab behavior has not been added.


### November 18 — Read the reference as a UI system

The latest crafting-game reference uses translucent surfaces, white icons, compact text and actual object previews. Copying only a palette missed that structure. The revised field kit puts a short object detail pane beside a six-object model grid; the world stays visible behind it. The round portrait frames and opaque gold heading blocks are removed.

**Current controls:** choose **Visit Sekiu** from the atlas. In the bay, **Explore** opens the field kit. Select a model, then **Photograph**. The camera quick slot also takes a photograph; it is now rectangular. **Notebook** holds photographs and notes, **Water** opens the current and tide sliders, and **Escape** closes the open pane. These labels supersede the older walkthrough labels above.

![Model-based translucent field kit](images/2026-11-18/31-field-kit-coast.jpg)

A useful design check: look at the world through the panel, then look at the selected item. Both should remain easy to read. Transparency alone is not the goal; the reference also uses spacing, concise labels and one consistent icon treatment. This is an interface experiment, not an added ecosystem rule.


### November 18 — Finish with one postcard

Select Postcard after taking a photograph. The single card assembles your existing photographs and notes on the left, with your wish and optional real Sekiu portrait on the right. Your message opens the small editor; Sekiu’s photo toggles the credited aquarium portrait; Save postcard downloads a 1950 × 1380 PNG. It does not send anything to the aquarium.

![Single postcard and translucent toolbar](images/2026-11-18/33-postcard-keepsake.jpg)

The reference informs paper, tape, photo placement and handwriting. It does not change the outcome into a book. One shared drawing function makes the preview and export agree. This is the visitor’s record of an exploration, rather than a new simulation mechanic. The four-photo composition and export were checked; a full six-photo layout remains the next visual check.


### November 19 — Rules decide where, hand-set poses decide how

The otter in the bay is now the one authored in Blender (`art/otter-cove-rig/`). The scene's rules are the same as before: they decide where Sekiu goes, when she dives, and when the paws have reached the clam. What changed is the body. Each activity plays a clip whose poses were set by hand: float, look, groom, sleep, wake, swim, search, eat, and a roll that turns her over between floating and swimming.

![The Blender otter rubbing her cheeks in the bay](images/2026-11-19/08-bay-after-surface.jpg)

**Try it:** open `?birthdays=1`, choose **Bay**, then **Follow Sekiu**. After about 20 seconds she rolls onto her belly, swims, dives, finds the clam, comes up and rolls back to eat. **Dive underwater** shows the search from the side. **Replay observation** starts again.

A useful thing to notice: a rule can say "swim to the clam", but it cannot say how a turn should feel. That part is drawn, pose by pose, and then judged by eye.

The clips are authored for appeal. They are not recorded sea otter behaviour, and the bay is not a live view of Sekiu. Seven of the nine clips are first passes that the user has not yet reviewed in motion. See [[2026-11-19 - Progress Log]] for the before and after images, the checks and the limits.


### November 20 — Depth follows the shore

The bay floor is no longer a shallow bowl. Away from land the bed drops to about five metres; near the bank it rises again. That gradient places eelgrass in the shallows, bull kelp in the mid shelf, and stylized sponges, soft branching forms, jellies and fish farther down. The Dive view sits mid-column so the forest can be read.

![Dive through the deepened kelp column](images/2026-11-20/05-bay-after-forage.jpg)

The pink and blue accents follow an art reference. They are not a claim that tropical coral grows in Puget Sound. The habitat remains an imagined shelf, not Sekiu’s enclosure. See [[2026-11-20 - Progress Log]].


## November 30 — institution art simplification

Detailed architectural miniatures were replaced after user feedback. The ten-location collection now uses direct visual references for broad color masses and sparse brush strokes. Map markers, location cards and the Places collection use one versioned asset mapping; all seven aquariums and three zoos are covered. Real exterior references establish distinct silhouettes, while colors and simplification remain artistic interpretation.

![Ten painted institution identities](images/2026-11-30/09-simplified-ten-institutions.jpg)

All ten browser images loaded successfully and the production build passed. The images are camera-facing 2D art, not surveyed 3D models; user acceptance is pending. [Source and prompt record](../../art/institution-art-v2-notes.md).


### Style correction after review

The user subsequently judged v2 too icon-like. Seattle alone now uses a v3 volume-and-brushwork study: recessed windows, a substantial cornice, a structural entrance deck and selective foliage overlap. The nine remaining v2 paintings are covered but not accepted as the final style. [Candidate and limits](../../art/institution-art-v3-notes.md).

![Seattle candidate](images/2026-11-30/11-seattle-volume-study.jpg)


### Unified v4: quieter surfaces, all ten locations

The user accepted the Seattle volume direction and requested less texture. All ten institutions now share v4 artwork with broad matte planes, structural shadow and selective entrance detail. Map landmarks, selected cards and Places use the same mapping; all ten images loaded successfully. Final style acceptance remains pending.

![All ten v4 paintings in the app](images/2026-11-30/13-unified-ten-volume-paintings.jpg)

The artwork is a 2D invitation layer. The atlas still lacks a connected native-habitat generator: map date/profile transfer, seeded regional coast geometry and spatial flow remain proposed work. [Code audit and next implementation](../planning/Native%20Habitat%20-%20Procedural%20Map%20Audit.md) · [Artwork record](../../art/institution-art-v4-notes.md). Build passed. Local revision; not deployed.
