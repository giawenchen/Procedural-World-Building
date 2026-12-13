# November 4 — Retire the birds and define the sea otter study

## Request and observed problem

Translated and paraphrased user request: remove the current birds because they clip through the scene and their interaction with the world is unconvincing. Brainstorm coastal animal behavior together. The lead character is a sea otter; seals, sea lions and gulls are possible supporting species. Use the supplied painted coastal illustration as the visual reference.

## Completed locally

- Removed the active bird population and its meshes, picking, following camera and perception overlay.
- Removed bird counts, flock and vision sliders, and claims about active bird-driven seed dispersal. The inspector now shows existing coast conditions.
- Preserved the original island, woodland, tide shader, reefs, paths and existing environmental experiment. Desktop and mobile remain independent.
- Kept the earlier bird algorithms as inactive historical study code; the current world starts and resets with zero birds. This is a withdrawal of an unsatisfactory experiment, not a claim that animal collision has been solved.
- No commit, push or deployment in this change.

## Actual captures

![Before removal, existing coast with the earlier bird experiment](images/2026-11-04/01-before-removing-birds.png)

![After removal, original coast without the active bird population](images/2026-11-04/02-coast-without-birds.png)

These are canvas captures using the whole-coast camera. The before capture was paused at approximately 15,543 model seconds. Development reloads restarted the after scene, captured paused at approximately 82 seconds. They are visual records, not a controlled ecology comparison; growth and tide differ between the two states.

## Proposed art direction, not implemented

![User-supplied sea otter coast style reference](images/2026-11-04/03-sea-otter-style-reference.png)

Reference supplied by the user; original source URL and authorship have not been verified. Keep its visible credit in the reference. Use it for direction, not as a shipped scene texture.

Use rounded dark-brown bodies, cream faces, restrained eyes and expressive poses. The water is mint blue, shaded rocks are plum gray, marine vegetation is mustard olive, and sunset reflections are pale peach. Broad painted light shapes and subtle object-space texture should keep the terrain readable. Preserve the existing navigable 3D coast and paper control panel; avoid covering the whole scene with blur or grain.

## Proposed interaction, not implemented

The working premise is **a hungry otter changes a coastline while trying to eat and rest**. A sea otter can search, dive, surface, handle prey, feed, groom and rest. Each choice should depend on its energy, dive budget, perceived food and reachable habitat.

- First experiment: a clam meal. Find reachable prey, retrieve it, surface, use a stone to open it, then eat. Carrying and opening are explicit states; a clam must not vanish into an automatic hunger score.
- Second experiment: a drifting nap. Change the existing current strength. The otter drifts while floating and can seek a kelp resting patch. Holding kelp reduces drift in the proposed model; it is not an invisible stop command.
- Longer experiment: otter predation can reduce urchin grazing and help retain kelp. This is conditional ecological feedback, not a promise that adding one otter instantly restores a barren coast. Changes in kelp cover must take modeled time.
- Supporting species can occupy different spaces: a seal resting site, sea lions around shared haul-out space, and a gull searching for accessible food scraps. These are candidate behaviors to research and tune, not an implemented food web or claims about particular interspecies encounters.

The existing coast, tide and vector-field ideas provide a starting point. Kelp, prey populations, underwater habitat, animal navigation and collision still need implementation. A temperate kelp cove needs its own habitat rules; the existing decorative reef mesh is not automatically a kelp ecosystem.

The proposed corner inspector should contain only: **current need → sensed condition → chosen action → world consequence**. For example: low energy → reachable clam → dive → one fewer clam. The camera should make waterline contact, diving depth, held food and obstacles visible.

## Simulation acceptance criteria for the next prototype

1. All movement respects a finite body radius and swept collision checks against the shore, seabed, rocks and other animals. Separation steering alone is insufficient.
2. Surface floating follows the actual sea height. Diving has an explicit depth and breath budget. Land and water states have different movement rules.
3. The same fixed seed can be replayed with one changed parameter. Record the selected action and its cause.
4. Character charm comes from pose, timing and material choices while the behavior remains explainable.

## Checks

Production build passed. A direct model check passed for zero birds on start/reset, no bird-carried seeds or bird-driven births, continued rainfall transfer into coastal load, and cleanup preserving material already in the water. The original world was visible in the browser after removal; play/pause and image capture worked. A transient hot-reload error occurred while model and UI edits were incomplete; a fresh page subsequently loaded successfully and returned no console errors.

## References

- [Monterey Bay Aquarium — Sea otter](https://www.montereybayaquarium.org/animals-the-ocean/animals-a-to-z/sea-otter): feeding, grooming and tool use.
- [NOAA — Aquatic food webs](https://www.noaa.gov/education/resource-collections/marine-life/aquatic-food-webs): the otter–urchin–kelp trophic cascade.
- [Monterey Bay National Marine Sanctuary — Iconic kelp forests](https://montereybay.noaa.gov/science/characterization/kelp-forests.html): kelp as habitat and an anchor that reduces drift while otters rest.
- [Monterey Bay Aquarium — Sea otters and coastal ecosystems](https://www.montereybayaquarium.org/about-us/stories/furry-climate-heroes): limits to restoring existing urchin barrens.

## Next experiment

Agree on the otter's first feeding-and-resting loop, then prototype one animal with valid coast collisions before adding the other species. Record a calm-water and stronger-current comparison from the same starting state.


## Later update — Otter Cove implemented locally

Translated and paraphrased request: add a small population with repeated and varied coats, shared food, familiar resting partners and maternal care; merge the painted reference with the existing world and show only a local coastal habitat. Follow-up: fix reversed faces, magnetic following and stalling, then make close encounters lead to a small, readable social story.

### What changed

- The separate desktop Agents tab is now **Otter Cove**, with eight named residents, three coat palettes and one dependent pup. The original whole-world workspaces remain accessible.
- Shared, finite clams and urchins support search, diving, retrieval, handling, eating and competition. The mother returns near the pup before sharing food benefits.
- Fed, nearby companions can approach and touch paws. A real close visitor can wake them, after which they turn and can settle together again. Visiting animals may play briefly or give room. Hunger interrupts rest.
- Fixed the face orientation; removed the connecting rod and distant partner pursuit. Added acceleration/braking, limited turning speed, softened pose changes and compatible contact/personal-space distances.
- Current, sea level, food and grazers act on this inlet. Foraging changes grazing pressure and later kelp cover. This is a simplified local model, independent of Pocket Island and other open world instances.
- The painted palette uses cream faces, brown/honey coats, mint water, plum rocks and olive kelp. Rounded geometry and a follow camera keep the residents readable. Rendering is capped near 30 fps, with limited pixel density and no costly moving shadow pass; this is a rendering budget, not a measured device-performance guarantee.

### Saved evidence

![Otter Cove overview](images/2026-11-04/04-otter-cove.png)

![Corrected faces and the pair asleep again after an interruption](images/2026-11-04/05-otter-closeup.png)

![Earlier rejected face orientation and overly attached behavior](images/2026-11-04/06-before-natural-motion.png)

The final close-up was paused around 53 model seconds. A neighbor was invited around 21 seconds, and the browser showed the pair sleeping again by 41 seconds, after one interruption. These development captures differ in camera, viewport and simulation time; they are not a controlled A/B experiment. The source illustration above remains a reference, not a texture shipped in the app.

### Verification

- Production build passed; targeted lint of the new bay model, renderer and React panel passed.
- Eight model tests passed, including finite resource accounting, mother/pup proximity, strong-current and tidal collision cases, no distant homing, prey competition, kelp grazing and deterministic replay.
- The social tests check that a nearby visitor wakes a pair, that rolling is followed by renewed sleep, that a sufficiently energetic visitor can briefly play, and that hunger breaks a bond. A quiet isolated pair is not awakened by a global story timer.
- Visual inspection confirmed the corrected face orientation and actual adjacent paws. The browser displayed the full visitor-to-rest sequence. Simplified collision geometry and animation still need longer interaction review; this is not a claim of anatomically complete physics.

[New tutorial and experiments](23%20-%20Otter%20Cove%20-%20Social%20Agents%20and%20Shared%20Habitat.md).

Next experiment: record a matched calm/current comparison from reset. No commit, push or deployment was made.


## Follow-up — underwater foraging and readable sleep

Request: show what an otter actually does in the kelp forest, how it handles food, and whether it is asleep.

Implemented separate search, collection, clam-opening, urchin-handling and eating states; a submerged follow camera; seabed-rooted kelp and spiny prey; visible closed eyelids, breathing and Zzz. Added **Follow a meal** and paused **+1 s** observation controls. Air reserves can interrupt a search. Calories are not awarded before eating finishes.

Inspection caught three issues: dense foreground leaves hid the paws, slope clearance needed to include the muzzle, and strong current could prevent a swimmer from arriving at its prey. The renderer now fades obstructing kelp; body height samples the forward seabed; purposeful swimmers counter drift near a goal. Resting drift is preserved.

Saved and inspected captures **08** (Pebble, 5 s), **09** (Sunny, 14 s), **10** (Miso, 14 s). Defaults: current 0.6, direction 30°, tide 0, clams 18, speed 1×. Previous capture 05 is preserved as 07. Different moments and cameras, not an A/B comparison.

Validation: 11 model tests, production build and targeted lint passed. Browser error log empty. Full explanation and images are appended to [[23 - Otter Cove - Social Agents and Shared Habitat]]. Local preview only; not pushed or deployed.

## Follow-up — oversized food and bouncing clam

User feedback, translated: the clam looked like a ball game, and a large unexplained sphere clipped through the otter.

Found a scale overwrite in the food animation: a tiny ellipsoid became a unit sphere. Preserved its small radii throughout the eating cycle and hid it during chewing. Replaced the repeating bounce with held lifts, three short strikes, contact pauses and inspection turns. Both paws follow the same clam trajectory. Added connected forearms, smoother body surfaces and soft body lighting.

![New clam grip, Sunny at 14 s](images/2026-11-04/13-clam-grip-and-stone.png)

![Eating without the oversized sphere, Sunny at 19 s](images/2026-11-04/14-small-bites.png)

Saved and inspected these real captures from an independent test tab at default settings. Image 12 preserves the previous clam view. Camera distance and lighting changed, so the images are not a controlled visual comparison. Browser inspection confirmed opening and eating; the error log was empty. Two animation regression checks supplement the eleven model checks. The model still uses procedural poses rather than articulated contact physics.

Next experiment: inspect the meal from the side and refine elbow/palm placement, then repeat with stronger current. No push or deployment.

## Presentation revision — explain the picture-book intention

User request, translated and paraphrased: make the picture-book ambition explicit and strengthen the reasoning connecting the chosen creature, visual style, interactions and ecological learning.

Revised the English presentation script around a single chain: character → need → environmental constraint → visible consequence → ecosystem. Each spoken section has an operation cue and a reason for that design choice. Added concise follow-up answers about why a simulation belongs in a picture book, how to test learning, and what remains unfinished. Linked the rationale into Tutorial 23 for the shared Obsidian record.

This was a writing revision; no app visuals or behavior changed, so no new screenshot was needed. The language describes design intent and proposed evaluation, not invented audience research. Next step: rehearse with one meal and one current change, and check whether the explanation follows what is actually visible. No push or deployment.
