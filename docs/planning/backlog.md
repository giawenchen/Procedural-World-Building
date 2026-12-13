---
tags: [planning, world-building]
---

# Feature backlog

My next goal is to understand each change before adding another feature. These are plans, not completed work.

## November 18 — shared coastal lighting and shaders

- [x] Connect solar hour, month, illustrative weather and wind to the birthday bay's lighting, haze, reflections and wet surfaces.
- [x] Capture matched afternoon/evening views, inspect mist and underwater views, and record the experiment in Obsidian.
- [x] Pass the build and three solar/weather model tests; inspect the rendered scene for shader errors.
- [ ] Review reference fidelity and underwater readability before expanding the scene.
- [ ] Connect depth-dependent light to kelp growth, prey availability and foraging through an explicit, testable ecological model.

[Shader tutorial and screenshots](../tutorials/26%20-%20Coastal%20Light%20-%20Shaders%20Weather%20and%20Time.md). Local preview only; no new push or deployment.

## November 17 — one procedural shore before expansion

- [x] Add a separate small shore with recursive branches, instanced foliage, clustered grass, depth-colored water and the existing otter rig.
- [x] Preserve terrain and placement across seasonal comparisons; connect wind to foliage, water and bounded otter drift.
- [x] Save actual season/tide screenshots and English learning notes in Obsidian; pass build, targeted lint and seven focused tests.
- [ ] Owner approval of reference fidelity before extending the scene.
- [ ] Review the character silhouette and natural motion separately; do not infer approval from rig tests.
- [ ] Measure frame rate on target devices before increasing vegetation density.

## October 20 — observable rules, local review

- [x] Add eleven interactive A/B studies with matched cameras, repeatable starting conditions, reset and applied values.
- [x] Make dry/cold desktop seeds wait; require two continuous suitable model seconds before rooting.
- [x] Preserve seed identity, current plants and elapsed time when desktop climate changes.
- [x] Expose a germination habitat map and local seed thresholds.
- [x] Keep real parent IDs for offspring; prevent flooded adult growth and reproduction.
- [x] Capture browser evidence and document the same-seed dry-to-wet test in Obsidian.
- [ ] Compare two tracked desktop seed flights at equal duration with no keyboard steering.
- [ ] Add seed viability/expiry rather than indefinite waiting, if useful for the research question.
- [ ] Couple erosion or soil-water transport to desktop habitat only after defining and testing that connection.
- [ ] Owner review and public desktop deployment; no new push or deployment in this update.

## Current coverage checkpoint — October 13, revision 2

See the [course coverage audit](../tutorials/14%20-%20Midterm%20Coverage%20Audit.md) for the current implementation/evidence distinction. Historical unchecked items below may have been implemented later; the connected-world inventory identifies those features. No topic is complete merely because a tutorial exists.

- [x] Build and record a comparison film with parameter animations, camera orbits and state-driven captions.
- [x] Audit Sessions 1–7 and the supplied Assignment 1 checklist against code and existing evidence.
- [ ] Owner review of the revised local film before publishing this revision.
- [ ] Capture fixed-seed noise frequency/resolution comparisons.
- [ ] Capture equal-step rainfall and fixed-terrain climate/biome comparisons.
- [ ] Repeat voxel resolution/chunk timing trials rather than relying on one measurement.
- [ ] Capture pressure iterations 0 vs 40 and constant/reversed wind trials.
- [ ] Compare isolated branch angle/depth and equal-time population rules.
- [ ] Verify a public hosted URL and playback on the exhibition display.

## Exhibition readiness — October 13

- [x] Separate exhibition entrance with a large viewport and three resettable studies.
- [x] Reproducible tide, CSG and forest presets with optional detailed controls.
- [x] Actual-renderer recording with English captions and a repeatable cue script.
- [x] Original ambient music and silent MP4 backup files.
- [ ] Test comprehension with a visitor and test playback on the exhibition display.

## Connected-world implementation — October 7 update

- [x] A* trail with water exclusions, slope cost and flooded-route feedback.
- [x] Explicit moisture/temperature biome classification and diagnostic maps.
- [x] Sinusoidal tides, fixed shallow warm-water reef placement and exposure readout.
- [x] Prescribed current/wind vectors and advected tracers.
- [x] Separate 2D fluid advection and approximate pressure projection with divergence metrics.
- [x] Voxel study: density shapes, ordered CSG, slices and Marching Cubes.
- [x] Cached equal-resolution chunks and local-edit rebuild measurements.
- [x] L-system branches and persistent growth, seeds, competition, health and mortality.
- [x] Detailed leaf cutouts, grass, rocks, shadows, terrain variation and depth-aware coastal water.
- [x] Retain study state during tab navigation and pause hidden studies.
- [x] English parameter tutorial and real screenshots: [Tutorial 12](../tutorials/12%20-%20Connected%20Worlds%20-%20Coast,%20Caves%20and%20Living%20Forests.md).

Remaining boundaries: save/reload sessions, worker meshing, streaming and LOD, alternative meshers, 3D cave flow, coral growth, cloud physics and coupling the erosion arrays into Living coast. Earlier sections below retain their original study-specific plans; new implementations are identified by workspace above.

## Already implemented

- [x] Build a React and Three.js planet sandbox with terrain controls.
- [x] Add a wireframe toggle and switch between UV sphere and icosphere.
- [x] Record the first geometry experiment with screenshots.
- [x] Stylized low-poly world shader (flat shading, elevation bands, toon light, rim). Chose the "soft" variant. *(Visual Changelog 002)*
- [x] Interface follows the world: dark, sand accent sampled from the beach line, floating control column over a full-bleed planet. *(Visual Changelog 003–004)*
- [x] URL presets (`?shading=…&spin=0`) and a repeatable headless-Chrome screenshot command for honest before/after captures.

## Next: terrain and topology

- [x] Add a planar terrain workspace with adjustable relief and wireframe for inspecting the mesh.
- [ ] Show triangle counts when comparing the two sphere types.
- [ ] Migrate the original planet’s sine-based terrain to the shared seeded noise stack.
- [x] Add layered noise controls for frequency, amplitude, and octaves in Noise laboratory; share the stack with Simulation map.

Done when: I can reproduce a planet with the same seed and explain what each control changes.

## Then: textures and shaders

- [ ] Add a checker texture to inspect UV seams and stretching.
- [ ] Compare height-based displacement with a normal map.
- [x] Color the terrain by elevation with a shader. *(done early — stylized low-poly shader, see Visual Changelog 002/003)*
- [x] Add a sea-level control in Simulation map’s Explore perspective.
- [ ] Record a controlled ocean/land/snow comparison; elevation colors currently do not model climate.

Done when: each experiment has a prompt, screenshot, and a short observation in the tutorials.

## Later: sharing the world

- [ ] Save and reload a set of planet parameters.
- [x] Add a labeled image-export action in Simulation map.
- [ ] Verify exported PNG file delivery in the in-app browser (the download request is implemented).
- [ ] Deploy a hosted demo and link it from the main README.

## Learning workflow

Try one prompt → inspect the result → capture a screenshot → write a short note in Obsidian → commit the progress.


## Simulation playground

- [x] Add a Simulation map perspective driven by the shared Noise laboratory stack.
- [x] Add simplified grid hydraulic erosion with pause and single-step controls.
- [x] Paint localized rain and trigger a bounded 50-step storm.
- [x] Run 100 steps with automatic pause; compare current terrain with its initial field.
- [x] Add water and ground-change views with explicit legends and measurements.
- [x] Smooth terrain lighting and blend elevation colors; retain F wireframe shortcut.
- [x] Add a labeled frame-export action to the simulation workspace.
- [x] Save five September 9 screenshots of original/current terrain, water, ground change, and measurements — [progress log](../tutorials/2026-09-09%20-%20Progress%20Log.md).
- [ ] Add my own prediction and observation after the guided experiment in tutorial 04.
- [ ] Save and restore evolving water, ground, and sediment state across sessions.
- [ ] Improve hydraulic flow distribution and assess grid-direction artifacts.
- [ ] Explore optional hand tracking after the pointer/keyboard workflow is comfortable.

## Latest update — 2026-09-09

Shared noise and the erosion playground are implemented. Current screenshots document one retained step-14 experiment. For each future implemented idea, save real progress screenshots and a brief explanation in the dated learning log; update this backlog to distinguish completed work from open questions.

## Illustrated landscape preview — 2026-09-10

- [x] Add Lakeside morning and Storybook dusk palettes without resetting simulation state.
- [x] Add broad lighting bands, slope-based rock color, and restrained atmospheric haze.
- [x] Place deterministic groves using height, slope, and water thresholds.
- [x] Add Slope view, 2-unit contours, and Horizon view while retaining water/change/wireframe inspection.
- [x] Record eight real screenshots and an English learning tutorial.
- [ ] Review the preview with the owner and confirm the Nomada reference.
- [ ] Design a repeatable lake-basin and ridge noise recipe.
- [ ] Refine vegetation silhouettes, clustering, and placement transitions.
- [ ] Add coherent distant terrain layers with a clear simulated-area boundary.

See the [September 10 progress log](../tutorials/2026-09-10%20-%20Progress%20Log.md). These style changes do not complete ecological simulation or physical calibration requirements.

## Assignment 1 — Voxel Terrain (planned September 16)

- [x] Prepare an English learning guide connecting the brief to the current height-field app.
- [ ] Confirm whether “CS techniques” means CSG in the original brief.
- [ ] Add a separate Voxel Terrain tab with a bounded sphere, density slice, and working mesher.
- [ ] Explore box, capsule, terrain-volume, and 3D-noise fields.
- [ ] Implement an ordered union/subtraction/intersection stack and demonstrate a meaningful reorder.
- [ ] Compose a stylized lake-cliff arch and cave opening.
- [ ] Measure generation, meshing, memory estimates, and edit latency across resolutions.
- [ ] Explore equal-resolution chunking, localized rebuilds, and boundary correctness.
- [ ] Document greedy meshing, Marching Tetrahedra, Surface Nets, and Dual Contouring alternatives.
- [ ] Measure one voxel optimization and capture genuine before/after evidence.

The [Assignment 1 tutorial](../tutorials/06%20-%20Assignment%201%20-%20Voxel%20Terrain,%20CSG%20and%20Meshing.md) is a plan, not implementation evidence. Keep the existing hydraulic solver in its height-field workspace.


## Shared atlas style — 2026-09-17

- [x] Apply a consistent warm-paper interface across all three workspaces.
- [x] Share Forest ink / Graphite palettes and Relief / Contours / Stipple surface controls.
- [x] Keep water, slope and ground-change legends stable; remove fog from analysis colors.
- [x] Preserve active simulation measurements when changing appearance.
- [x] Record before/after screenshots, a 100-step trial and narrow-layout checks in English.
- [ ] Review the new visual direction with the owner; the September 10 palettes are superseded by this preview.
- [ ] Reuse the design system in the planned Voxel Terrain workspace.
- [ ] Compare the readability and motion stability of contour and stipple treatments.

See the [September 17 log](../tutorials/2026-09-17%20-%20Progress%20Log.md). The new style does not complete voxel meshing, simulation persistence or physical calibration.


## Owner correction — September 17, second iteration

- [x] Separate interface accent state from world materials.
- [x] Restore blue water, soil/coast, vegetation, rock and highland material distinctions.
- [x] Default to Natural materials; keep colored contours/stipple optional.
- [x] Add material legends and a hydraulic water-depth surface without changing the solver.
- [x] Record the rejected monochrome direction and corrected screenshots in the same day's log.
- [ ] Review scene recognizability separately from control-panel design.

The first September 17 shared-palette world is superseded. Future tabs should follow the revised boundary in `STYLE-GUIDE.md`.


## Illustrated world — September 17, third iteration

- [x] Add an Illustrated map mode with height/slope material shapes, hatching and water marks across all three workspaces.
- [x] Use conifer silhouettes without changing procedural tree placement.
- [x] Preserve the panel system, diagnostic scales and active simulation on appearance changes.
- [x] Capture a matched rendering comparison and record checks in English.
- [ ] Review small-screen separation between indigo rock and blue water with the owner.
- [ ] Assess whether irregular tree silhouettes and fewer, more selective pen marks improve the hand-drawn feel.

This supersedes Natural materials as the default view; that rendering remains available for comparison. It does not add real snowfall, currents, glaciers, routes or landmarks.

## October 7 checkpoint and proposed spatial studies

- [x] Save four fresh screenshots covering the three existing workspaces.
- [x] Document the retained illustrated style and run build, lint and six regression tests.
- [x] Separate completed features from voxel, shader and vector-field plans.
- [x] Add a selectable Natural illustration study and documented before/after captures.
- [x] Add coherent directional light, actual tree shadows and shader fog in Simulation map.
- [x] Add restrained view-dependent water highlights and sample-based shore color in Explore mode.
- [ ] Add visible vector arrows and particles driven by the same wind field.
- [ ] Measure frame time and resolve the existing large-bundle warning where practical.

See the [October 7 log](../tutorials/2026-10-07%20-%20Progress%20Log.md) and [visual depth review](../analysis/2026-10-07%20-%20Visual%20Depth%20Review.md). The implementation status below records the subsequent Nature Studio preview; wind-field particles remain planned.

## Nature Studio preview — October 7, second experiment

- [x] Share study navigation, serif headings and rounded inspector cards across three tabs.
- [x] Keep the archived illustrated material option and independent panel accents.
- [x] Add actual tree count, density, clustering and scale controls without resetting erosion.
- [x] Verify a 100-step run and fixed diagnostic scales; save desktop and narrow-layout screenshots.
- [x] Write tutorial 08 and append the English learning log.
- [ ] Review the new visual direction and tree silhouettes with the owner.
- [ ] Measure shadow-map frame time and test lower-cost settings if needed.
- [ ] Compare sparse and clustered forests under the same paused field conditions.
- [ ] Design explicit age/growth/reproduction rules before describing trees as a dynamic population.

This iteration is a local preview. The previous checkpoint is on GitHub; the redesign has not been pushed in this iteration.


## Course-aligned next work — October 7 checkpoint

The [course progress report](../tutorials/2026-10-07%20-%20Nature%20Studio%20Course%20Progress.md) is the current mapping. Earlier local-preview statuses above are historical. This checkpoint packages the redesign for GitHub submission.

- [x] Save and document a fixed-field density comparison: 25% → 62 trees; 75% → 174; restore 53% → 125.
- [x] Write English tutorials for Sessions 5, 6 and 7 and cross-session learning insights in Obsidian.
- [x] Map all five sessions to current/proposed parameters, evidence and implementation gaps.
- [ ] Session 3: run frequency 1/2/4 and grid-resolution 32/64/128 comparisons with fixed seed and matched captures.
- [ ] Session 4: record equal-step rainfall trials, then implement explicit moisture/temperature fields and biome classification.
- [ ] Session 5: implement a bounded density sphere, slice and working mesh in a separate tab; then ordered cave CSG, chunk seams and measured local rebuilds.
- [ ] Session 6: implement constant/swirl vector fields with arrows and fixed-step particle advection; validate distance, reset and pause. Treat a pressure-based fluid solver as a separate milestone.
- [ ] Session 7: compare clustering with count recorded, implement an isolated bounded L-system tree, then add persistent plant state before growth/reproduction claims.

Keep the Nature Studio visual system. Add diagnostic views and explanatory parameters per session, with real screenshots and measured results. Do not mark a topic complete because a tutorial exists.


## October 13 — full course film evidence (revision 3)

This supersedes earlier pending comparison lists for the experiments named below; it does not turn the wider roadmap into completed work.

- [x] Fixed-seed frequency, fixed-world grid resolution and shader-threshold comparisons.
- [x] Equal-step low/high rainfall and fixed-temperature moisture/biome comparison.
- [x] Density shapes/slices, CSG order, local chunk edits and three-trial resolution/chunk-size measurements.
- [x] Meshing-alternatives comparison in the film; Marching Cubes remains the implemented method.
- [x] Matched wind-direction/displacement and 0/40 pressure-iteration fluid trials.
- [x] Isolated grammar/angle, growth-only, reproduction and crowding trials at matched times.
- [x] Rotating procedural globe finale driven by common noise, relief, sea level, climate and habitat parameters, with labeled separate study insets.
- [x] English tutorial, progress screenshots, raw experiment results, captions, music and silent film previews.
- [ ] Owner review of the 5:28 film, then commit/push the approved revision.
- [ ] Test playback on the actual exhibition display and verify the public hosted app URL.
- [ ] Longer crowding/mortality study; generic CSG stacks, workers/LOD/streaming and 3D cave fluids remain separate future work.

[Experiments and evidence](../tutorials/15%20-%20Controlled%20Experiments%20and%20the%20Planet%20Finale.md). No claim of full weather physics, spherical cave flow or later-course agents.


## October 13 — readable-world art direction (local review)

- [x] Replace interpolated planet colors with per-pixel land/water thresholds, clear blue oceans and restrained relief.
- [x] Add functional sea-level, moisture and temperature controls to the new planet style.
- [x] Replace leaf cutouts with broadleaf crown volumes and a distinct layered fir silhouette; retain L-system inspection and population rules.
- [x] Apply cream, indigo and brass to research controls without changing diagnostic color semantics.
- [x] Add an app-only first-person map opening with six linked studies, parameter trials, skip/reopen actions and keyboard support.
- [ ] Owner review of globe, canopy silhouettes and opening; then finalize the next film render and publication.
- [ ] Art-direct close-range foliage, richer terrain cliffs and a less regular opening forest in a later detail pass.

[Preview evidence](../tutorials/16%20-%20A%20Readable%20World%20and%20an%20Unfolding%20Map.md). The opening is not added to the video.


## October 13 — The Fieldwork Express (local narrated preview)

- [x] An animated railway story with a seed passenger, moving camera, rolling wheels, steam, birds and rain. The initial raised terrain and growing decorative trees were superseded by the printed-map treatment below.
- [x] Archive the original 2:51 introduction and 5:28 studies; replace the default journey with a 14-second introduction and a 2:56 total cut.
- [x] One audio clock for animation, narration and 64 English subtitle cues; pause, seek, chapter jump and restart.
- [x] Original synthesized ambience with independent volume and quiet levels under narration.
- [x] Live parameter meters, matching A/B views, model boundaries and links back to the relevant studio.
- [x] English notes and real progress captures; static-map checkpoint retained.
- [x] Generate one 34-second elderly storyteller audition and add independent playback, transcript and mutual pause behavior to the app.
- [x] Restore the preferred folded-map visual language with numbered indigo stops, blue wave marks and a separate field-note card.
- [x] Keep geography and tree symbols flat; add passing 3D woodland behind the map and a small dimensional train.
- [x] Make map stickers selectable chapter destinations with semantic buttons and a route transition; pause the scenery with the story.
- [x] Save desktop/phone hybrid-map evidence; check all 29 chapters, keyboard controls, reduced motion, pause, automatic transition and the ending. Fix the clipped phone card action. Previous folded-map captures remain historical checkpoints.
- [x] Restore close layered woodland framing, replace the rejected audition with a warmer 21-second sample, and export the full 8:19 local review film with captions and quiet audio.
- [x] Rewrite and generate the complete short narration using the warmer elderly voice; synchronize it with the compact experiment timeline.
- [x] Add continuous roadside tree parallax while preserving the old layered crowns and flat paper map.
- [ ] Review the new short narration with the owner; refine delivery if needed.
- [ ] Review the full story on the exhibition speaker/display; improve character acting and close-up scenic detail after review.
- [ ] Commit/push after owner review. The owner subsequently requested a full video; a 2:56 short MP4 is now available for local review.

## October 14 — independent Pocket Island

- [x] Separate mobile entry point and public HTTPS QR destination.
- [x] Gesture wind, delayed current, airborne seeds, rain/moisture and habitat-gated planting.
- [x] Touch alternatives, pause, repeatable reset and neutral tilt calibration.
- [x] Seven additional model tests; 37 tests total passed.
- [ ] Confirm motion permission and gentle shake/tilt on a physical iPhone and Android phone.
- [ ] Observe whether first-time visitors understand why a seed fails to grow.

Desktop and mobile remain independent. No cross-device control or synchronized ecology.


## October 20 — seed perspective and course alignment

- [x] Desktop seed first-person view and independent keyboard observer camera.
- [x] Real tracked-seed transport, landing validation, one population birth and growth-linked viewpoint.
- [x] Actual screenshots, English Obsidian tutorial and explicit course-coverage audit.
- [ ] Complete reset-matched wind direction, fixed-location moisture and population competition trials with recorded metrics.
- [ ] Refine close-range foliage visibility and walking collisions after evaluating the research interactions.
- [ ] Session 9: implement the assigned evolutionary solver after confirming its objective; categorical species colors do not count as evolution.
- [ ] Session 10: needs-driven autonomous agent, explicit state transitions and schedules.
- [ ] Session 11: settlement or shared-practice rules that produce procedural culture.
- [ ] Sessions 12–13: measured performance budgets, LOD/streaming where justified, and persistent world saves.
- [ ] Verify the latest independent mobile tracked-seed revision on the public host and physical devices.

The new viewpoint does not complete the future-course topics. Existing instancing, population caps and local chunk rebuilding are partial optimization work. No explicit light-competition model is implemented. [Tutorial and model boundaries](../tutorials/20%20-%20A%20Seed%20Finds%20a%20Home.md). No new push or public deployment.

## November 3 — Session 8 agents

- [x] Add an independent desktop Agents workspace with a clickable individual-state inspector and a live agent-to-world connection panel.
- [x] Implement finite perception, energy-driven FSM states, separation/alignment/cohesion flock steering and scheduled visitors from a bounded pool.
- [x] Couple bird berry foraging and seed carrying to plant establishment on open island ground.
- [x] Couple surface residue to rain runoff, creek organic load, a relative oxygen readout and shoreline plant response.
- [x] Distinguish local cleanup from gradual creek recovery; document model boundaries and real references.
- [ ] Run and record personal matched comparisons for 3 m vs 16 m perception and 0.1 vs 1.4 flock response.
- [ ] Compare dry vs rainy shore conditions from a reset state and record creek recovery after cleanup.
- [ ] Explore ant stigmergy, crowd motion, behavior trees, hearing and occlusion if a clear course question motivates them.

See [Session 8 learning tutorial](../tutorials/22%20-%20Session%208%20-%20Agents,%20Flocking%20and%20Ecosystems.md) and [November 3 progress log](../tutorials/2026-11-03%20-%20Progress%20Log.md). Implementation is recorded; personal parameter observations remain open.


### Session 8 visual correction — local preview

- [x] Reuse the original Living coast renderer for Agents, including terrain, trees, ocean, reefs and path.
- [x] Place new resources in actual land habitat; apply real shoreline conditions to seed establishment.
- [x] Restore whole-world orbit and an inspectable bird follow view.
- [ ] Owner review of the corrected scene before publishing it.


### November 4 — current coastal agent scope

The completed bird items above describe a retired experiment, not currently available features. Perception/flocking comparisons are deferred pending the replacement design.

- [x] Remove the active birds, bird inspector and bird controls while retaining the original coast.
- [x] Record the sea otter as lead character and the supplied painterly coastal reference.
- [x] Implement eight sea otters with feeding, resting companions and mother/pup care.
- [x] Implement and test shore/rock clearance, swept movement, body capsules, dive limits and explicit prey handling.
- [x] Add the simplified kelp/urchin feedback model and document its limits.
- [x] Add and inspect the rounded otters, painted palette and local water shader.
- [x] Replace magnetic pursuit with local approach, paw contact, sleeping, interruption, rolling and renewed rest; verify the social sequence.
- [ ] Record matched calm/current visual trials and review longer interactions.
- [ ] Explore supporting seals, sea lions or gulls only after the otter study is stable.


### 2026-11-04 — Visible foraging

- [x] Follow a forager underwater and back to the surface.
- [x] Distinguish searching, collecting, clam opening, urchin handling and eating; preserve finite resources and air limits.
- [x] Add seabed-rooted kelp, underwater cues, closed eyelids and sleep marks.
- [x] Record progress screenshots and the learning insight in Tutorial 23.
- [x] Fix oversized food scaling and replace the clam bounce with shared paw/shell motion, contact pauses and small bites.
- [ ] Refine articulated paw/tool contact and test more steep-seabed camera angles; the current rig uses authored motion, not full contact physics.

## November 17 — Birthday Atlas, local prototype

- [x] Add a separate birthday route with 13 researched institution markers and explicit date confidence.
- [x] Connect monthly lights, seasonal globe shading, a Sekiu observation bay, photographs, stickers, notes and PNG card export.
- [x] Add a jointed, skinned Sekiu rig with continuous carrying and close-eyed rest.
- [x] Store the scrapbook draft locally and credit the real animal portrait.
- [x] November 19, local: replace the bay's otter with the Blender-authored otter playing nine hand-keyed clips (`art/otter-cove-rig/`, `app/src/OtterClipRig.ts`).
- [x] November 20, local: deepen the bay by shore distance and place depth-banded kelp, eelgrass and stylized reef accents (`birthdayBathymetry.ts`, `BirthdayHabitat.ts`).
- [x] November 22, local: rebuild the face from a pastel brief, clear clam clipping on eat/forage, deepen the basin again, and shift reef accents to red / grey / green.
- [ ] Review the seven first-pass clips (swim, forage, eat, sleep, groom, look, wake) in motion with the user and rework the least natural one first.
- [ ] Further sculpt the cream muzzle if the face still reads as a ball rather than an otter.
- [ ] Decide whether the shore study, bay composition and Otter Cove should also use the Blender otter; they still use their earlier rigs.
- [ ] Review the stylized anatomy and transitions with the user; deepen species-specific handling rather than adding more animals immediately.
- [ ] Replace the bounded meal sequence with needs-driven choice, obstacle-aware routes and multiple validated prey-handling behaviors.
- [ ] Add additional animals only after verifying dates, individual facts and content rights.
- [ ] Consider refreshed institution data and actual weather after deciding which variables should affect the experience.
- [ ] Public release and any connection for delivering cards to an institution; neither is implemented or implied.

## Waterline composition checkpoint — November 17

- [x] Isolate a fixed-camera palette and silhouette study at `?baystudy=1`; save a real screenshot.
- [ ] Review the single frame against the selected underwater reference before expanding it.
- [ ] Refine character shape, perspective and material treatment after the composition is accepted.

- [x] Add perspective, limited parallax, lit rock volumes and approximate screen-space refraction to the waterline study; retain the original worlds.


## Forest-coast birthday journey — November 17

- [x] Apply one restrained palette to the globe, exploration controls and birthday-card surfaces.
- [x] Replace fragmented tree foliage with seeded conifers using open trunks and radial branch shelves.
- [x] Add planar water reflections with a separate clear underwater presentation.
- [x] Preserve existing discovery, note and birthday-card flow.
- [ ] Review the resulting art against the forest-coast reference with the owner before deployment.
- [ ] Profile reflections on a lower-power device before enabling them in a separately developed mobile experience.

## Native habitat feedback — November 30

- [x] Separate the real aquarium resident from an illustrative wild-habitat simulation.
- [x] Link seeded substrate/depth, underwater light, kelp, finite prey and arrival-based foraging.
- [x] Expose turbidity, population, current direction and optional observation layers.
- [x] Add same-seed, same-duration clear/turbid comparisons and reset.
- [x] Embed the official Seattle stream with a persistent fallback link; playback verified locally.
- [ ] Calibrate or explicitly redesign distinct regional habitat models using cited local ecology.
- [x] Replace detailed aquarium images and three zoo placeholders with ten simplified painted identities shared by map and cards.
- [x] Extend the accepted Seattle v3 direction into quieter v4 paintings for all ten visible institutions; verify shared map/card/collection coverage.
- [ ] Review the unified v4 set with the user. These paintings are not finished 3D architecture.

### Regional world-building gaps identified in the code audit

The subsequent local implementation connects illustrative regional coast generation to the existing ecology. See [the historical audit and implementation checkpoint](Native%20Habitat%20-%20Procedural%20Map%20Audit.md). Regional calibration and surveyed geography remain future work.

- [x] Route the first supported sea-otter resident through its recorded species to an illustrative Washington/California profile; other species retain biography-only entries. Do not infer native habitat from institution coordinates.
- [ ] Add resident selection and researched regional profiles beyond the two initial sea-otter scenarios.
- [x] Carry month/profile into the bay and preserve the mounted experiment across Atlas/Postcard navigation. Reload persistence is not implemented.
- [x] Generate shore, seabed and substrate from profile, exposure and seed; constrain kelp roots by depth, rock substrate, spacing and obstacles, with light/grazing controlling growth.
- [x] Replace uniform local current with a shore/rock-aware approximation shared by water, kelp and agents; not a fluid solver.
- [x] Couple atlas monthly sun direction to a representative 45° N location; local bay sun uses the selected regional latitude, month and solar time.
- [ ] Evaluate geography-specific regional vegetation and atmospheric calibration against field references.
- [x] Capture same-seed, same-camera sheltered/exposed initial states and attach region/date/seed to new photo records and the postcard footer.
- [ ] Record matched-duration sheltered/exposed ecological outcomes beyond the initial-state comparison.

- [x] Unify coastal discovery materials and held clam; replace broad kelp walls with separate blades and deepen the seeded underwater channel (2026-11-30).
- [ ] Visually compare the refined underwater palette at noon/sunset and across turbidity levels; review every regional seed before claiming uniform art quality.

- [x] Replace rejected paired kelp leaves with long twisting ochre ribbons; separate warm sand, cool layered rocks and distance fog, and keep the otter in the Dive composition (2026-11-30).

- [x] Refine existing rock contours and shader brush patches; give kelp delayed bending/shadows and otter travel bounded pitch, smooth banking and forward ascent (2026-12-01).
- [ ] Review a fixed-camera full swimming cycle against the supplied reference; visual fidelity remains subject to review.


### December 1 motion/material follow-up
- Implemented locally: connected shelf/reef/sand bed, directional paint strokes, cupped kelp recovery, distributed swimming cycle, corrected held-clam scale.
- Pending review: match the reference's intentional hand-drawn edge quality; source character/crab silhouette refinement. Patch-specific carried prey is now implemented; biological diet calibration remains pending.
- Evidence and checks: December 1 progress log and actual canvas recording. Not published.


### December 1 — connected habitat workflow
- [x] Same-seed kept/restore controls and explicit new coast generation.
- [x] Bay opening, shelf and rockiness feed the shared terrain/substrate/current/planting rules.
- [x] Connected zone viewpoints, light/food/current layers and actual agent travel trails.
- [x] Paired twelve-day actual-agent trials holding population, light, tide and forcing fixed.
- [x] Actual comparison photographs and measured model results in a downloadable birthday postcard.
- [x] Sandy clam versus rocky grazing-urchin stock and carried models; shelter-seeking rest.
- [ ] Persist complete live simulation across reloads; currently only the finished postcard is stored.
- [ ] Calibrate current/ecology against field observations and verify mobile workshop layout.

- [x] Dec 1: depth/substrate/light-based planting and separated underwater pigments; review screenshots in the progress log.
- [ ] Calibrate coastal scene units and species depth distributions before presenting exact metre or offshore-distance labels.

- [x] Preserve the Birthday Bay reference grammar in STYLE-GUIDE/AGENTS and shared form/pigment rules; verify the same coast at noon and 15:30.
- [ ] Art review: reduce remaining regularity in fractured rock silhouettes across seeds; test reference readability under additional seasons without changing pigment identity.

- [x] Four-view audit follow-up: shared community/camera centres, shallow shelf, reference-flow shelter classification and bounded accepted plant coverage implemented. Baseline four views and a fixed-camera time pair verified (December 1).
- [ ] Review four-community framing under additional seeds/seasons and refine rock/blade outlines toward the supplied reference. Tests do not replace visual review.


- [x] Replace the rejected shared four-view template with structural bed provinces, distinct planting footprints and exclusion boundaries; verify all four baseline views and the same meadow in January/July.
- [ ] Refine regular rock outlines, angular upper blades and steep transition banks; inspect additional generated seeds visually before declaring reference fidelity.


### December 1 — kelp silhouette correction

Implemented locally: continuous ribbons, unequal basal blades, length-scaled reef widths, softer pigment folds and reduced flow flutter. Geometry/build/lint checks pass; actual channel/reef and current-setting captures are in the progress log. Remaining review: a continuous flow cycle for tip overlap. No deployment.


### December 1 — active bay body contacts

Implemented: predictive depth-aware avoidance, swept body translation/rotation, overlap recovery, a constrained backward/side paddle and matching render clearance. Keep longer crowded-raft motion review open; this is conservative collision geometry, not deformable-body contact.


### December 1 — coast scale and environmental expression

- [x] Expand connected offshore terrain and inland relief; expose overview and shelf-break views.
- [x] Reduce default haze; distinguish top-down relief visibility from grazing water reflection.
- [x] Seed clustered benthic populations and fish schools using shared habitat/clearance fields, with current-sensitive behavior and prey-stock visibility.
- [x] Add seasonal broadleaf/conifer differences, upward-surface snow and an explicit winter snow scenario.
- [x] Check actual spring/summer/autumn/winter/night views and rerun affected habitat/fauna/ecology tests after expansion.
- [ ] Refine regular rock silhouettes, angular snow coverage and mechanical water marks against the paintings.
- [ ] Calibrate physical scale, population density and crab/fish trophic interactions; this remains a simplified educational world.
- [ ] Review performance and camera framing across additional seeds and mobile devices.


## December 1 — focused reef acceptance

- [x] Refine the existing reef masses and terrain material separation; capture noon and afternoon.
- [x] Add live paw-contact pickup, a carried-food transition and deformed-skin floor clearance.
- [x] Verify an actual one-animal feeding cycle in the local renderer.
- [ ] Owner approval of the painterly reference match.
- [ ] Repeat contact review at more meal patches and under multi-animal crowding before expansion.


### December 1 — focused reef and tool-use follow-up

- [x] Separate tool and shell ownership; retain both props through ascent.
- [x] Author shell placement, three impacts, opening, eating, grooming, retrieval and sleeping beats.
- [x] Refine the existing reef crowns, face-aligned paint and continuous rooted ribbons; no territory expansion.
- [ ] Owner visual review of this same reef and the recorded handling sequence.
- [ ] Repeat the handling performance on a second reachable patch and broader multi-animal contacts.
