# Progress Log — 2026-11-30

## Soft teal water, charcoal coat, foam, swim bubbles, deeper bed

**Request (translated):** Look carefully at all of these references — the environment, the otter’s material, floating on the water, the splash, swimming underwater, and the depth of the seabed — and use them together.

Owner stills saved for this pass:

![Surface float reference A](images/2026-11-30/00-ref-surface-float-a.png)

![Surface float reference B](images/2026-11-30/00-ref-surface-float-b.png)

![Surface foam reference](images/2026-11-30/00-ref-surface-foam.png)

![Underwater swim reference A](images/2026-11-30/00-ref-underwater-swim-a.png)

![Underwater swim reference B](images/2026-11-30/00-ref-underwater-swim-b.png)

![Underwater depth reference](images/2026-11-30/00-ref-underwater-depth.png)

**What the stills ask for.** Soft teal water. Cream head on a charcoal body with a soft pale belly. Soft white foam patches at the waterline, not a hard fringe. Olive or green kelp ribbons fading into depth. Tiny white pin-pricks in large black eyes. Underwater: murk, a readable bed, and rising bubbles while swimming.

**What changed.**

- `art/otter-cove-rig/common.py`: review water is soft teal (`#5a9ea4`) instead of sage green. Foam at the waterline is larger, softer patches. Kelp tips are thin ribbons in olive-gold, not square orange pillars.
- `art/otter-cove-rig/build.py`: charcoal coat (`#2a2420`), brighter cream head, a wider soft pale belly oval, and a smaller white eye ball that still reads from the game camera.
- `app/src/otterWorld/flatMaterial.ts` and `otterAsset.ts`: the same teal water, softer foam, and charcoal / cream defaults for the bay otter materials.
- `app/src/BirthdayHabitat.ts`: softer mid-bay foam flecks; rising swim bubbles that trail submerged otters; basin depth matches a deeper bed.
- `app/src/birthdayBathymetry.ts`: open-water basin deepened from about −6.4 m to −7.2 m.
- `app/src/BirthdayBayScene.ts`: companion coats darkened; underwater fog pulls in closer so the bed falls into teal murk; otter submergence is passed to the bubble trail.

**Before and after.** Review rest pose: sage water and warm brown on the left; teal water, charcoal coat and olive kelp on the right.

![Rest pose before and after](images/2026-11-30/05-rest-before-after.png)

Idle float and swim review frames after the pass:

![Idle float after](images/2026-11-30/02-after-idle-float.png)

![Swim after](images/2026-11-30/02-after-swim.png)

Birthday Bay coast and dive after the app pass. Dive shows rising bubble points while she swims back up.

![Bay coast after](images/2026-11-30/03-bay-coast-after.png)

![Bay dive with bubbles](images/2026-11-30/04-bay-dive-bubbles-after.png)

**Checks.**

- `build.py` runs: 3799 skin vertices, 7317 with fur, 51 bones.
- `animate.py -- each none` (and later `each all`) reports nothing passing through on all nine clips.
- Rest, idle and swim stills were inspected: water reads teal; coat is charcoal with a cream head; kelp reads as ribbons.
- Bay coast and dive screenshots were taken from the running app. Dive caption was “Swimming back to the surface”; white bubble points were visible in the column.
- `npm run build` completes.
- Preview videos in `art/otter-cove-rig/preview/` were written again after the full-frame render. They were not watched through at full speed.
- The bay file `app/public/otter-cove/otter.glb` was **not** re-exported (still the November 22 mesh). Coat colour in the bay comes from the flat materials; the smaller eye ball and fitted head from Blender are not in the live glb yet.

**Known differences that remain.**

- The Blender review stage has no sand bed or green underwater kelp forest — only teal water and olive tips. The Birthday Bay holds the deeper bed and green stands.
- Foam on the otter mesh is softer than before, but still a material line, not a separate splash mesh.
- Swim bubbles in the bay are small white points. They are not the soft rounded bubbles of the stills.
- The live glb still has the older eye and head mesh until an export is approved.

**Next experiment:** Re-export a scratch glb and play float → dive → swim in the bay, to see the pin-prick eyes and charcoal coat on the current mesh together with the new bubbles.

## Several coat colours in the bay

**Request (translated):** Make a few otters in different colours. In the picture, the one swimming is brown and some are light gray. What colours do sea otters actually have?

**What living sea otters look like.** One species. The coat runs from reddish brown and chocolate brown to dark brown, and looks nearly black when it is wet. The head, neck and chest are usually paler: cream, pale brown, or silver-gray. Older otters often go grizzled on the head. Pups are born in a fluffy yellow-brown coat and then molt. Wild sea otters are not pure white, pure black, or blue. The light gray in the drawing is a simplification of that pale, grizzled fur.

**What changed.** Sekiu is a warm brown. Four companions use light gray, warm brown, dark wet brown, and silver-gray. They keep cream faces. They start in different parts of the bay and do not all swim at once. The ecology view still only poses as many otters as that model asks for; the extra companions hide there.

![Brown and light-gray otters in the bay](images/2026-11-30/06-bay-coat-colors.png)

**Checks.** The coast view was opened in the running app. A brown otter and a light-gray otter were both on the surface. The other two were outside that frame. `otter.glb` was not re-exported; the colours are materials on the existing mesh.

**Next experiment:** Orbit the bay once and check that the dark brown and the silver-gray otter stay in the water and do not sit on the shore.

Local files only; no commit, push or deployment.

## The shared otter model, clips, and skeleton

**Request (translated):** Publish the sea otter model and animations. Do not define which animal is which colour. Publish the model, the motion, and the skeleton first.

**What changed.** `art/otter-cove-rig/export_game.py` wrote `app/public/otter-cove/otter.glb` from the current clip file. The file is one shared skin: 3,799 vertices, 47 deform bones, and the nine clips (`idle_float`, `eat`, `groom`, `look`, `roll`, `sleep`, `swim`, `forage`, `wake`). Control bones are left out. Material names are slots the page recolours (`fur`, `tail`, `cream`, `ink`, `white`, `rock`, `ear`, `whisker`). The file does not say which otter is brown or gray.

**In the bay.** The page loaded this file (2,461,836 bytes) and followed an otter that was swimming. The new head is the one in the frame: cream face, dark eyes, charcoal body under the page's existing tint.

![Bay swimming on the published mesh](images/2026-11-30/07-bay-published-otter.png)

**Checks.** The asset tests passed: one skin, fur lengths, nine clip lengths, looping clips close, belly-up clips stay on the back, swim and forage stay belly-down, the roll is one turn, and the wake ends on the idle. The clip-rig tests passed on the same file. The file is on `main` as `2cdf4a9`. The bay player that loads it is still only on this machine.

**Limits.** Coat variety is still applied by the page, not stored as an identity in the file. The Blender review stage is not the bay.

**Next experiment:** Pause on the idle float and confirm the small white eye bead reads at the follow camera.

## Native habitat feedback and researched aquarium identities

**User request — paraphrase translated into English:** Make the stylized atmosphere and procedural-world relationships concrete before the deadline. Delegate exterior research to one agent and repaint aquarium identities with another, using the supplied painterly references.

**Changed:** The birthday journey now distinguishes a real aquarium resident from the illustrative wild coast. Seeded rock/sand patches feed depth-dependent light, kelp, grazer stock and energy-based foraging. Food is removed only at arrival. A small translucent Habitat panel offers water turbidity, zero to three foraging otters, current direction and optional overlays. A fixed-camera paired experiment compares thirty days with only turbidity changed. Water extinction, underwater mist, caustic intensity and kelp blade volume respond to those fields. Follow-camera plants are culled only while obstructing the subject.

**Unexpected defect fixed:** Browser logs showed GLSL rejecting the reserved variable `patch` in the existing otter material. Renamed it to `foamPatch`. The refreshed browser then recorded no new shader errors.

**Before — existing coast presentation:**

![Before ecology implementation](images/2026-11-30/01-before-ecology.jpg)

**After — same-duration underwater experiment:** These are paired outcomes, not before/after art frames. The panel scroll differs, but the underwater camera and experimental inputs are matched except for turbidity.

![Clear-water result](images/2026-11-30/02-clear-water-ecology.jpg)

![Turbid-water result](images/2026-11-30/03-turbid-water-ecology.jpg)

**Foraging — a separate camera and simulation moment:**

![Otter returning after resource collection](images/2026-11-30/04-resource-driven-otter.jpg)

**Actual checks:** Twenty model/environment/motion/birthday tests and six production-agent tests passed. Browser interaction confirmed the paired results, reset, zero-otter condition, and reasons progressing through diving and meal collection. Four existing photographs stayed present. Build completed before the last camera adjustment; final build and artwork review are appended below. Lint had four existing React warnings. Screenshots are real 1280×720 JPEGs.

**Architecture research:** Seven aquarium exteriors were inspected and documented in `art/aquarium-reference-brief.md`. Historical photos and artistic inferences are explicitly marked. The separate art task uses those silhouettes for original hand-painted interpretations. Aquarium illustrations are not surveyed 3D models.

**Limits:** Ecological time and rates are teaching choices, not forecasts. The camera remains an official external link; embedded streaming is still pending. Existing underwater decorative species and geometry are stylized, not a measured regional reconstruction. There was no new commit, push or deployment.

**Next experiment:** Hold seed and clarity fixed and compare zero versus three otters. Record actual food removal and subsequent kelp change before making claims about the ecological rate.

See [From Aquarium to Wild Habitat](27%20-%20From%20Aquarium%20to%20Wild%20Habitat.md).

### Aquarium art integration review

Seven aquarium paintings are now used consistently in the map and location cards: Seattle, Oregon Coast, Monterey Bay, Georgia, Fort Fisher, Aquarium of the Pacific and Shedd. The three zoo entries retain their prior geometry. The seven aquarium paintings are original generated interpretations informed by researched exteriors, with transparent edges and shared gouache-style lighting. They are camera-facing 2D artwork in the 3D map. Labels were moved below the painted facades so the architecture remains visible.

![Earlier repeated cottage at Seattle](images/2026-11-30/05-atlas-before-painted-buildings.jpg)

![Seattle painted exterior in the same January map view](images/2026-11-30/06-atlas-painted-seattle.jpg)

![Seven aquarium paintings in the location collection](images/2026-11-30/07-painted-aquarium-collection.jpg)

Browser review confirmed the new Seattle card and map landmarks, all seven new thumbnails, and the retained birthday information. The tutorial and both comparison images were opened in the shared Obsidian vault. Final focused tests: **26 passed, zero failures**. [Artwork provenance](../../art/aquarium-art-notes.md) and [exterior research](../../art/aquarium-reference-brief.md) are saved beside the project.

**Final verification:** Production build passed after all camera, shader and aquarium-art changes. Vite retains the pre-existing mixed static/dynamic postcard import warning. No new deployment was made.


## Simplify institution paintings and close coverage gaps

**User observation — translated:** The buildings were too detailed and did not match the supplied brushwork; several locations still had not been updated.

**Changed:** Repainted all ten visible North American institution identities using the garden-tram and cozy-shop images as direct style inputs. Broad two-tone masses replace planks, railings, window grids and elaborate foliage. Seven aquariums and three zoos now share the same versioned asset mapping for map landmarks, the Places grid and selected cards. The formerly repeated zoo cottage is replaced by Smithsonian's planted letter gateway, Cincinnati's historic domed landmark and Toronto's photographed admission gates. The desktop grid artwork grew from 85×70 to 110×84 CSS pixels so simplified forms remain legible.

**Before — detailed aquarium images and repeated zoo cottages:**

![Before simplification](images/2026-11-30/08-before-simplified-place-art.jpg)

**After — all ten painted identities:**

![Ten simplified institution paintings](images/2026-11-30/09-simplified-ten-institutions.jpg)

Both captures use the same January map view and 1280×720 viewport. The panel is slightly taller because the thumbnails are larger.

**Previously missing location — matching map and card:**

![Toronto updated in map and detail card](images/2026-11-30/10-toronto-updated-card-and-map.jpg)

**Actual checks:** All ten visible grid images loaded from `institution-art-v2`, each with a valid natural image size. All ten source PNGs have RGBA channels. Browser inspection confirmed clean compositing and Toronto's updated detail card; no browser errors were recorded after reload. Production build passed with the existing postcard mixed-import warning. This was an artwork mapping/CSS change; ecology tests were not rerun because simulation code was untouched. Earlier assets remain available for comparison. No commit, push or deployment in this revision.

**Limits:** These remain original 2D painted interpretations anchored in the 3D map, not finished 3D architecture or official illustrations. Historical and construction caveats are recorded in the source briefs. Style approval remains with the user; simpler artwork is not evidence that the user has accepted the match.

**Next experiment:** Review the ten-location sheet at actual map scale against the two supplied references before increasing detail.

[Artwork and prompt provenance](../../art/institution-art-v2-notes.md) · [Zoo exterior sources](../../art/zoo-reference-brief.md).


## Follow-up: restore volume without returning to architectural miniatures

**User observation — translated:** Revision 2 now looks too much like a simple drawing; examine the references again before continuing.

**Response:** Re-read both original images and revised only Seattle. The tram reference has interior window depth, roof thickness and plant overlap; the shop has material-specific structure, cast shadows and localized detail around the entrance. The v3 study restores long hall proportions, cornice shadows, recessed glazing and a small entrance deck. Brushwork follows wall/roof/foliage form. All ten locations remain covered, but only Seattle uses v3; the other nine are intentionally held at v2 until the direction is settled.

The new candidate still carries more surface texture than the shop reference. It is not recorded as user-approved or an exact style match. Generated interior silhouettes are artistic invention, not verified aquarium exhibits. Prior v2 art was judged overly simplified by the user; it should not be presented as final approved art.

![Seattle volume and brushwork candidate in the app](images/2026-11-30/11-seattle-volume-study.jpg)

[Exact prompt, source and limitations](../../art/institution-art-v3-notes.md). No new world geometry, ecological simulation change or deployment was made.

**Final v3 checks:** Seattle’s candidate was visible in both its map landmark and detail card; the saved 1280×720 JPEG was verified. The updated tutorial and image entries were opened in Obsidian. Final production build passed with the existing postcard mixed-import warning.


## Unified v4 paintings and procedural-map audit

**User request — translated:** The direction works; reduce texture, move the brushwork and color masses closer to the references, and update the other nine without omissions. Does the map actually meet the procedural-world-building concept?

**Changed:** Seattle's accepted-direction v3 candidate became a quieter v4 edit. A parallel art task supplied the other six aquariums and three zoos using the two original references and Seattle v4 as a style anchor. Roof thickness, recessed windows and shadow planes remain; small scuffs and surface noise are reduced. One mapping now points every visible institution to v4 for map, detail card and collection. The older versions remain on disk. Final user acceptance of these new images is pending.

**Before — mixed Seattle v3 and nine v2 paintings:**

![Before the unified revision](images/2026-11-30/12-before-unified-volume-art.jpg)

**After — all ten v4 paintings:**

![All ten quieter volume paintings](images/2026-11-30/13-unified-ten-volume-paintings.jpg)

Both collection captures use the same January atlas and 1280×720 viewport. The artwork is changed; no simulation result is implied.

**Previously omitted zoo — map and selected card:**

![Toronto v4 in both surfaces](images/2026-11-30/14-toronto-v4-map-and-card.jpg)

**Checks:** The ten visible data IDs all have mapped v4 files, with zero omissions. All ten collection images loaded in the browser at valid natural sizes. Toronto's new image was visible in its map marker and card. No browser errors were recorded after reload. The production build passed with the existing postcard mixed-import warning. The code audit's existing map/ecology tests passed: 19 tests across three files. These tests establish the existing logic, not aesthetic approval or scientific calibration.

**Finding:** The atlas has generated regional planting and seasonal colors, but it is not yet a connected regional habitat generator. Its month does not transfer to the bay; local coast geometry is fixed; current is uniform; aquarium location and native range need an explicit species-based connection. The bay's depth/light/kelp/food/foraging loop is a useful foundation. [Full audit, source evidence and proposed acceptance checks](../planning/Native%20Habitat%20-%20Procedural%20Map%20Audit.md).

**Limits:** Artwork remains 2D painted interpretation. No regional generator, embedded live camera or spatial flow field was implemented in this revision. No commit, push or deployment.

**Next experiment:** Implement a documented regional profile with reproducible sheltered/exposed coastal configurations. Generate shore, depth and substrate together; use shared light and flow samples for water, kelp and foraging, then compare matched seeds/cameras/durations.

[Artwork and exact Seattle prompt](../../art/institution-art-v4-notes.md) · [Nine-place batch prompts](../../art/institution-v4-batch-prompts.md).

**Documentation verification limit:** Canonical Markdown and image files were saved and checked on disk. Obsidian continued displaying the prior Seattle section after the update; a native scroll attempt returned no available window. The new section's in-app rendering could not be confirmed in this turn. Browser screenshots and the application artwork were verified directly.


## Implementation follow-up — regional coasts and one shared water field

**User request — translated:** Why was the proposed change not implemented?

The earlier entry above is the historical art/audit pass. This follow-up implements a bounded version of that proposal in the existing birthday experience.

### Connected journey

1. Choose June and Seattle Aquarium on the atlas. **Watch the aquarium** opens the official Seattle YouTube camera inside the app; playback was verified, with the official website always available as a fallback.
2. **Explore native habitat** follows the recorded resident's sea-otter species, not the aquarium coordinates. Northern sea otters use an illustrative Washington outer-coast profile; southern sea otters use central California. Other species remain biography entries. The first supported resident is used; individual selection is future work.
3. The month transfers to the local world. Regional latitude, month and solar time drive the existing light/weather model. The atlas also changes sun direction using a representative 45° N seasonal setting.
4. **Habitat → Sheltered cove / Exposed coast → Coast seed → Generate** creates shore curvature, basin depth, substrate, rock positions, coastal planting and spaced rocky-bottom kelp sites. A new world resets that experiment; Atlas/Postcard navigation does not.
5. Water, kelp and agents share an approximate two-dimensional flow field. Shore gradients bend the flow; rocks reduce normal flow and shelter their lee. A sampled GPU texture supplies the same field and seabed to the shader. The waterline therefore follows the generated terrain rather than the old hard-coded coast.
6. Depth, clarity and sunlight control plant light; finite prey and grazing affect kelp. Local flow affects swimming effort and resting drift. Existing **Light / Food / Flow** observation layers expose these relationships.
7. Birthdays and postcards remain. New photo records store region, exposure, month, solar time and seed; the postcard footer identifies the first photo carrying that context. Existing photographs and notes were not overwritten during testing.

### Actual evidence

Before: selecting January still entered the old June bay. This historical screenshot uses a different time from the new June noon comparison, so it is not a controlled visual comparison.

![Before the connected generator](images/2026-11-30/15-before-regional-generation.jpg)

![Official Seattle camera playing inside the app](images/2026-11-30/16-embedded-aquarium-observation.jpg)

The next pair uses Washington, seed 4822, June noon, tide 0, current 0.45, three otters and the same coast camera. Both show the initial state, rounded to day 0.0; UI clicks do not guarantee identical sub-frame simulation ticks. Sheltered: approximately 29% mean patch kelp and 79.1 food units. Exposed: approximately 39% and 92.0. These differences are generated initial conditions, not evidence that exposure causes those changes in a real ecosystem. The later rock-grounding fix is not in this pair.

![Seed 4822 sheltered configuration](images/2026-11-30/17-generated-sheltered-coast.jpg)

![Seed 4822 exposed configuration](images/2026-11-30/18-generated-exposed-coast.jpg)

![Seed 731 experiment retained after returning from the atlas](images/2026-11-30/19-preserved-regenerated-experiment.jpg)

The paused round trip retained day 3.4, 32% kelp, 91.9 food units, seed 731 and the exposed configuration. The active run also resumed rather than restarting. Bay rendering and simulation stop while the atlas/postcard is open.

![Central California entry with final grounded rocks](images/2026-11-30/20-california-generated-coast.jpg)

Monterey's southern sea-otter entry selected central California and retained June. This profile changes latitude, basin offset, substrate bias and planting density. It still reuses the current conifer asset set; it is not a completed regional vegetation catalogue. Rock lower rims now sample the generated slope to avoid placement based only on their centre.

### Checks and remaining limits

- Production build passed. The existing mixed static/dynamic postcard import produces a bundling warning.
- **37 relevant tests passed**: regional generation, species routing, 16 region/exposure/seed combinations, flow around obstacles, actual production-loop agent effort/drift, finite prey, light/season, deterministic replay, navigation-independent model rules and birthday saves. Navigation itself was checked in the browser.
- Targeted lint reported two effect-state warnings in existing persistence/scene-initialization paths; no lint error. A hot-refresh effect-dependency warning was recorded during editing, before the clean reload; subsequent browser checks recorded no new shader error.
- Actual camera playback, month transfer, two regional entries, exposed/sheltered controls, seed regeneration, paused round-trip preservation and the existing four-photo postcard were checked in the browser. Desktop viewport 1280×720. Mobile and new-photo export metadata have not been visually verified.
- The terrain is generated within illustrative constraints, not real bathymetry. Flow is a bounded approximation, not a numerical fluid solver. Ecological rates are teaching parameters, not field predictions. Seasonal color changes do not establish biological calibration.
- Rain/runoff/sediment transport, humidity/dew-point coupling, regional plant taxonomy, long-duration exposure comparisons and simulation persistence across browser reloads remain future work. Decorative underwater accents remain art-directed.
- Local implementation only: no commit, push or deployment.

**Next experiment:** Hold seed/date/camera/duration fixed and compare sheltered versus exposed coastal outcomes, recording local flow, grazing and energy trajectories. Do not compare the different initial patch totals as though they were a controlled ecological outcome.

Sources: [Seattle sea-otter information](https://www.seattleaquarium.org/animal/sea-otter/), [Seattle official camera](https://www.seattleaquarium.org/animals/live-cams/), [US Fish & Wildlife Service southern sea otter](https://www.fws.gov/species/southern-sea-otter-enhydra-lutris-nereis). Species and broad habitat context informed the profiles; the numerical terrain/flow parameters are authored, not measured from these sources.

**Documentation verification:** Reopened the canonical progress log in Obsidian. The new implementation section and the embedded seed-731 and California screenshots rendered correctly. Screenshot files were verified as 1280×720 JPEGs.

## Places, not a colour job

**Request (translated):** Do these environments still have problems? The richness, and the idea of a procedural world, still have not come through. Look carefully at what each of these places is, why these things are there, and where they should appear. Then build from that.

The six stills already saved this morning are six different places, not one seabed with extra props.

- A kelp forest has an edge. From the surface you see a wall of blades and open water beside it.
- Open water is almost empty: a few stalks, foam, and the bottom showing through.
- A rocky reef keeps colourful growth on the rock. Sand fills the gaps. Fish use those gaps.
- A sandy shallow is mostly bare. Grass grows in patches. A lone rock can carry a little growth.
- Inside the forest, small fish live among the blades, and the forest still has an edge.

**What was wrong.** Kelp was up to nine thin clumps. Red branches and grey tubes were placed so a colour would show near the camera, including on open sand. Fish schools sat in any water deeper than a threshold. Empty water was not allowed to stay empty.

**What changed.**

- `app/src/nativeHabitat.ts`: kelp sites are forest centres. They need a rocky bottom and a water column, and they stay far enough apart that open water remains between them. A seed that cannot find five still fills up to three.
- `app/src/BirthdayHabitat.ts`: each centre grows a stand of blades that stops at sand, at the swim corridor, and at rocks. Eelgrass is shallow sand patches. Red branches and grey tubes sit on rock, including a rock in sand, and not inside a forest. Fish schools stay in the stands. Jellies stay in deep open sand, outside the forests.

Inside a stand, Washington outer coast, seed 4822. The blades fill the column. Through a gap the bed is open sand.

![Inside a kelp stand](images/2026-11-30/21-inside-kelp-stand.png)

At the edge of that stand the water opens up. One blade remains in frame. The rock beyond it is bare in this view; growth is limited to rock skirts and was not in this frame.

![Edge of a kelp stand](images/2026-11-30/22-kelp-stand-edge.png)

The coast camera, same run. The surface still reads as open water and a forested shore. The underwater stands do not yet show through the surface the way the stills do.

![Surface view, forests not yet visible](images/2026-11-30/23-surface-still-open.png)

**Checks.**

- `tests/native-habitat.test.mjs`: 4 passed. Same seed still repeats. Every seed in the test keeps at least three rock kelp sites, separated by at least 2.2.
- The bay was opened in the running app at 127.0.0.1:5174, Washington outer coast. The three frames above were taken there. The inside frame was the kelp discovery camera. The edge frame was reached by moving that camera. The surface frame is the coast view.
- The frames were not a timed comparison, and the simulation was not watched through.

**Known differences that remain.**

- From the surface, a kelp forest still does not read as a dark canopy under the water.
- Fish are small coloured marks. This check did not frame a school.
- The red and grey forms are still stylized stand-ins for “something living on rock,” not a species list.
- The close view inside a stand fills the frame with a few blades. It does not yet read as a forest you can see across.

**Next experiment:** From the coast camera, find whether any stand darkens the water, and frame one school of fish inside a stand without moving into a single blade.

Local files only; no commit, push or deployment.

## A canopy the shore can see

**Request (translated):** Do it. The previous note said the coast camera still could not see the underwater forest as a dark canopy. Make that canopy visible.

**What was wrong.** Stand centres already sat on rock, but almost every blade stopped short of the surface. A count on seed 4822 found at most three blades per stand that reached the waterline, and those were thin and bright. From the shore the bay still looked like open blue water. Image 23 is that earlier coast frame.

**What changed.** In `app/src/BirthdayHabitat.ts` each stand now grows a low canopy: the tip sits a short way above the water, shorter toward the edge, and the blades are wider and dark olive. Grazing still shortens them, but only a little, so a living stand is not pulled back under the surface. The habitat field stores a canopy footprint, and the water shader darkens toward olive where that footprint is deep. The coast camera looks across the surface, so the part that actually reads is the dark tips, not a tinted patch of water.

Same coast camera, Washington outer coast, seed 4822. Dark stands sit on the left, along the far water, and on the right. The open water in front of them stays empty.

![Kelp canopies visible from the coast](images/2026-11-30/24-surface-kelp-canopy.png)

The dive camera in this check was under an otter at the surface, looking toward distant columns. It was not moved into a stand. The columns are still there.

![Distant kelp columns from under an otter](images/2026-11-30/25-underwater-columns.png)

**Checks.**

- `tests/native-habitat.test.mjs`: 4 passed. Forest centres, spacing, and the three-site guarantee are unchanged.
- Both frames are from the running app at 127.0.0.1:5174, Bay, Washington outer coast. The first is Coast view. The second is Dive underwater, without moving the camera into a stand.
- The frames were not a timed comparison, and the simulation was not watched through.

**Known differences that remain.**

- The water between the tips is still blue. From this grazing view the canopy reads as dark blades at the surface, not as a darkened patch of water.
- Fish were not framed inside a stand.
- The blades are stylized ribbons. They are not a species-accurate kelp morphology.

**Next experiment:** Move close to one stand and look down, to see whether the water itself goes dark over the footprint, and frame the fish that live in that stand.

Local files only; no commit, push or deployment.

## Coat, limbs, and face toward a standing reference

**Request (translated):** Can the fur gradient and the length of the paws and feet follow this reference? The face can follow it too. Keep the brushstrokes and the motion as they are. Show a preview first; do not publish.

Owner reference sheet (standing views; cream head and belly, deep chocolate body, short thick limbs, small eyes, large nose):

![Standing coat and face reference](images/2026-11-30/00-ref-coat-limbs-face.png)

**What changed (preview only).**

- `art/otter-cove-rig/build.py`: deep chocolate fur (`#2a160e`) with a cream belly oval and a cream hood into the neck; shorter thicker forelegs and hind flippers that still reach the rock and trail in a V; a soft W mouth.
- `art/otter-cove-rig/head_form.py`: a slightly flatter skull, smaller beady eyes, and a larger rounded-diamond nose.
- Fur shell brushstrokes and the nine clips were not rewritten. `export_game.py` was not run. The bay `otter.glb` is unchanged.

Rest pose before this pass (charcoal coat, longer limbs):

![Rest pose before the coat pass](images/2026-11-30/26-coat-limbs-face-before.png)

Rest pose after:

![Rest pose after cream and chocolate coat](images/2026-11-30/27-coat-limbs-face-after.png)

Closer face:

![Face after the reference pass](images/2026-11-30/28-face-after.png)

Paws and rock:

![Short paws after the reference pass](images/2026-11-30/29-paws-after.png)

**Checks.**

- `build.py` finished: 3503 skin vertices, 6377 with fur, 51 bones. The IK rest-pose assert still passed.
- Preview stills were written under `art/otter-cove-rig/preview/` (`rest-game`, `rest-face`, `rest-paws`, and the usual side/body/top views).
- The frames above are those Blender stills. Clips and the published glb were not re-exported. No bay reload was required for this preview.

**Known differences that remain.**

- The floating rest pose still shows the belly up, so the cream oval reads on top. The standing reference shows the same colours on an upright otter.
- Hind flippers are shorter than before, but still longer than the stubby standing feet in the sheet, because the float pose keeps a V trail.
- Wet-water shading still lifts the painted chocolate a little toward warm brown in the game-style preview light.

**Next experiment:** If the proportions look right, re-render one idle float clip for a motion check, still without publishing the glb.

Local files only; no commit, push or deployment.

## Soften the failed coat pass

**Request (translated):** It looks terrible. I do not know exactly what is wrong, but it really looks early / unfinished.

**What was wrong.** Pushing the standing reference too hard in one step made three blockout signals: a hard circular cream spotlight on the belly, eyes shrunk to pin dots with a scribble mouth, and limbs cut down to stub nubs. The charcoal float look was more finished than that pass.

**What changed.** Soft warm chocolate body with a soft pale belly again. Eyes and nose near the earlier float sizes. Mouth back to a soft curve. Limb length mostly restored, only a little thicker. Still preview only; glb not published.

The failed spotlight pass, kept for comparison:

![Failed spotlight belly](images/2026-11-30/30-failed-spotlight-before-fix.png)

After the soften:

![Softer coat after the fix](images/2026-11-30/31-coat-soft-fix.png)

**Checks.** `build.py` finished: 3775 skin vertices, 7245 with fur, 51 bones. Preview stills rewritten. No publish.

**Known differences that remain.** The standing reference is still a different pose and sculpt language. This pass only removes the unfinished look; it does not claim to match that sheet.

**Next experiment:** Decide whether the soft chocolate direction is worth keeping, or revert the body colour all the way to the charcoal float pass.

Local files only; no commit, push or deployment.

## Painted discoveries and a descending seabed

**Request (translated):** Continue refining the habitat. Crab, shell and stone do not share the otter's brushwork; the underwater world lacks atmosphere and depth. Incorporate suitable structures from four game references and explain ecological limits.

**Implementation.** A shared matte material now gives the crab, hollow hinged clam and rounded stone broad quiet colour patches without specular highlights. The held clam uses the same geometry as the discovery and inventory portrait. The otter retains its authored skin, clips and fur edge; it now receives scene-distance fog, so distant animals belong to the water column. Small ecology urchins now have 64 tapered spines instead of nine, and their heights sample the bed at each animal's position.

The seeded bathymetry has a winding depression between reef shoulders. At seed 4822, the channel sample at (0, 5) is 8.67 scene units deep; this is a designed teaching landscape, not surveyed bathymetry. Depth and substrate still feed kelp placement, ecology, water optics and local flow. Related submerged outcrops occupy rocky shoulders; the middle remains open. Boulders now have shoulder and crown planes rather than straight prism sides.

The previous 64 full-height wide ribbons per stand were replaced by up to 18 curved stipes with individual short blades. They retain flow-driven sway and biomass response. Near sand keeps more warmth, underwater surfaces retain matte shading, and distant plants fade into water colour. Dive now surveys the channel; Follow keeps the animal camera. The props settle on sampled terrain; shell and stone also tilt to its slope.

**Actual visual record.** Both views use Washington, seed 4822, June noon and a 1280 × 720 viewport. They are not a matched camera or simulation-step comparison: changing Dive's composition is part of the work. No old photograph was deleted or replaced in user storage.

![Before: wide leaves block a close otter view](images/2026-11-30/habitat-depth-before.jpg)

![After: descending sand, rock shoulders, separated kelp and distance layers](images/2026-11-30/habitat-depth-after.jpg)

![Hollow clam with a rear hinge and broad growth ridges](images/2026-11-30/coastal-clam-after.jpg)

![Matte crab on the sand](images/2026-11-30/coastal-crab-after.jpg)

![Rounded stone with quiet colour patches](images/2026-11-30/coastal-stone-after.jpg)

**Reference boundary.** Open sand, rock shelves and layered kelp translate well. The decorative forms in a game screenshot cannot establish species. This bay uses stylized red-algae and sponge-like accents, not a claimed tropical reef. [Olympic Coast's kelp description](https://olympiccoast.noaa.gov/science/habitat/kelp.html) and [invertebrate habitat account](https://olympiccoast.noaa.gov/living/marinelife/invert/) support using rocky attachment, currents and depth as placement constraints. Individual plant and sponge meshes remain artistic approximations.

**Checks.** Production build passed. Thirty-five relevant tests passed (native habitat, ecology and agents, motion, environment, real otter rig, and new clam-hinge/prop-grounding tests). The final shell geometry revision also passed the seven prop/rig tests. Browser verification covered Dive and object focus. The build still reports the existing mixed static/dynamic postcard import warning.

**Next experiment:** Compare the same view at noon and sunset, then vary turbidity at fixed light; assess whether sand warmth and distant silhouette separation remain legible. This has not yet been visually validated across every season and seed. Local changes only; no commit, push or deployment.


## Reference correction: separate pigments, not a green wash

**Request (translated):** Refine the existing scene without adding objects. The previous result is too grey-green, its kelp resembles land plants, and sand, rocks, kelp and the otter need distinct painted colours and light.

**Changes.** The previous short paired leaves were rejected. Existing stands now carry sparse long twisting ochre ribbons, with narrow connecting stipes ending inside the blades. Blades still sample the shared local current and change width/height with existing biomass; placement still follows depth, rocky substrate and seeded stand spacing. Self-shadow reception is disabled on the very thin blades to remove the striped shadow artefact; they still cast shadows onto the bed.

Sand uses cream and warm ochre base colours even in the deeper channel. Nearby materials no longer receive an extra teal absorption pass followed by another fog pass. Distance fog remains, and the far underwater background now uses the same colour as the fog, removing the hard colour boundary. Direct illumination and cast shadows still supply volume. Shared lighting uses broader painted bands, less photographic tone mapping and quieter highlights. Existing rock meshes now have broad stepped shoulders, flatter crowns and restrained painted seams, with blue-grey and mauve pigments. No new set dressing was added.

Dive now follows the animal at a wider distance, preferring sight lines away from rock footprints and kelp stands. It rises above the surface when the animal surfaces and descends with it; this avoids hiding its face behind the underside of the water plane. Follow remains the closer camera. The old fixed habitat camera remains in the controlled comparison. Existing square swim particles now use a faint circular rim.

**Visual evidence.** The baseline below was captured from the previous running scene before reloading the changed code. Both runs use Washington, June noon, seed 4822 and a 1280 × 720 viewport. They differ in camera and simulation state because the Dive camera changed. These are development screenshots, not a controlled ecological comparison or a claim of matching the reference exactly.

![Before: grey-green water, paired leaves and an empty survey composition](images/2026-11-30/kelp-material-before.jpg)

**Checks.** Production build and targeted lint passed. Thirty-five existing tests passed across environment, terrain, movement, props, otter clips, ecology and agents. The existing postcard import bundling warning remains. The final browser reload reported no console errors. Final screenshots and remaining visual limitations are recorded below.


![After: a wider, higher surface view keeps the animal and the blue water visible](images/2026-11-30/kelp-material-surface-after.jpg)

**Remaining limits.** These are stylized 3D shader washes, not hand-painted texture maps. The otter's imported geometry and animation clips are unchanged in this correction. Sight-line scoring reduces occlusion but is not a guarantee for every seed or for manual orbit positions. Seasonal and turbidity sweeps have not been visually revalidated in this pass; matching the reference's full artistic finish is not claimed.

**Next experiment:** Record a fixed-camera noon/sunset and clear/turbid set with the corrected palette, keeping seed, world state and viewport fixed. Local changes only; no commit, push or publication.


![Final underwater frame: warm sand, cool rock shoulders, ochre straps and the visible animal](images/2026-11-30/kelp-material-underwater-after.jpg)

The final frame is paused immediately after a meal was collected. The wider Dive camera has followed the animal down and the face/body are in frame. The surrounding stand casts shadows onto the cream floor. Both the surface and underwater captures are from the final local code; no generated image substitutes for the live renderer. Final browser console errors: none observed.
