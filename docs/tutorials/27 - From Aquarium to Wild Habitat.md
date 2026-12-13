# From Aquarium to Wild Habitat

## Why the project changed

The teacher's feedback, as reported by the user, challenged the connection between watching an aquarium resident and simulating a wild animal. The revised bay is an **illustrative wild habitat for a northern sea otter**, not a reconstruction of Sekiu's enclosure or her personal behavior. The birthday and postcard remain the emotional invitation; environmental relationships are the experiment.

## One connected system

A fixed seed places 24 separated resource patches on the existing seabed. Slope and a correlated field assign rock or sand. Water depth and turbidity attenuate surface light. Rocky patches support more kelp; grazers consume it. Surviving grazers reproduce slowly, within a local carrying capacity.

Hungry otters choose accessible food using travel distance, dive depth, energy and current. They swim to a patch, descend, collect a finite meal only after arrival, surface, eat and rest. Companions cannot consume the same final meal twice. Breath and blocked approaches can interrupt a dive. Current also changes swimming cost and resting drift. This replaces the bay's default fixed observation sequence.

The model uses accelerated ecological days: twelve animation seconds per model day. These clocks are deliberately educational, not biologically calibrated. It does not predict populations, kelp recovery dates or a real resident's movements.

## Earlier presentation route — superseded by the December 1 workshop

1. Open **Bay → Habitat**. Explain the short chain: depth → light → kelp → food → foraging.
2. Follow the otter. Watch the reason change from hunger to diving, collecting, eating and resting. Food declines only when collection occurs.
3. Choose **Compare clarity**. Both runs start from the same seed and use the same surface light, tide, current, population and 30 model days. Turbidity is the changed input.
4. Switch **Clear water / Turbid water**. The underwater comparison uses a fixed camera. Notice different kelp height, water visibility and remaining food.
5. Reset, set the population to zero, and repeat to examine a no-predator condition. Reset again to restore a chosen population.
6. Photograph a scene and keep the existing birthday postcard workflow.

## Recorded comparison

June, 15:00 solar time, tide 0, current 0.45, three otters, seed 4822. The observed paired run showed approximately 28% mean patch kelp in clear water and 6% in turbid water; food was 81.8 and 77.1 relative units respectively. Percentages average rocky and sandy patches; they are not surveyed area coverage.

![Clear water after 30 model days](images/2026-11-30/02-clear-water-ecology.jpg)

![Turbid water after 30 model days](images/2026-11-30/03-turbid-water-ecology.jpg)

The UI panel scroll differs between these captures. Camera, time, initial habitat and the paired simulation settings match. Animals can choose different paths in the two runs; those are outcomes, not fixed photograph poses.

## What changed visually

The existing warm translucent controls and white symbols remain. A small Habitat panel carries the experiment. Water extinction and underwater fog respond to turbidity. Caustic strength uses the same depth/turbidity relationship as plant light. Existing art-directed kelp stands sample nearby rocky-patch biomass; their individual roots stay anchored while blade height and width change. These stands are a visual sample of the field, not a one-to-one surveyed map.

Follow-camera foreground kelp is temporarily hidden when it blocks the subject; this changes presentation only, not biomass. The fixed comparison view retains the plants. A reserved GLSL variable in the existing otter waterline material was renamed after browser diagnostics showed that it prevented shader compilation.

## Checks and boundaries

- Twenty ecology, environment, movement and birthday-state tests passed.
- Six production-loop tests passed: arrival-only feeding, hunger and recovery, repeatable decisions, degree-based currents, current-dependent effort and competition for finite food.
- Final production build passed after camera, shader and aquarium-art integration changes.
- Browser confirmed the paired result, reset, population zero and changing behavior reasons. No new shader error was recorded after the material fix and reload.
- The aquarium camera remains an external official link. An embedded stream and multiple region-specific ecological models are not implemented in this change.
- Geometry remains a stylized teaching environment. The references are art direction, not proof that every modeled accent belongs to this habitat.
- Reset starts a fresh run under the currently selected controls; it does not restore every slider to defaults.

## Next experiment

Compare zero and three otters with the same seed and water conditions. Record when food declines and whether reduced grazing changes kelp, without treating the rate as a field prediction.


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

## Places replace the underwater colour job

The six reference stills are different places: a kelp forest and its edge, open water, a rocky reef, a sandy shallow, and the inside of the forest. Red and grey forms had been placed so those colours would appear near the camera. They now attach only to rock. Kelp sites are forest centres on rock, with open water between them. Eelgrass is limited to shallow sand patches. Fish stay in the stands. From the coast camera those stands now read as a low dark canopy, with empty water between them. Details and frames are in the November 30 progress log.

Sources: [Seattle sea-otter information](https://www.seattleaquarium.org/animal/sea-otter/), [Seattle official camera](https://www.seattleaquarium.org/animals/live-cams/), [US Fish & Wildlife Service southern sea otter](https://www.fws.gov/species/southern-sea-otter-enhydra-lutris-nereis). Species and broad habitat context informed the profiles; the numerical terrain/flow parameters are authored, not measured from these sources.

## Refinement: let the seabed compose the underwater view

The habitat now generates a descending channel between rock shoulders. The same bed controls attachment, water depth, ecology and movement. Kelp consists of curved stipes and separate blades, leaving space between stands. Dive surveys this terrain, while Follow tracks the animal. Shared matte discoveries and distance fog reduce the mismatch between props and the otter.

![Underwater channel and layered stands](images/2026-11-30/habitat-depth-after.jpg)

See the November 30 progress log for before/after evidence, biological limits and checks. This remains an illustrative habitat; the mesh shapes and units are not a surveyed reconstruction.


## Revision: preserve local pigments under water

The subsequent reference review rejected the short paired kelp blades and the grey-green rendering. The revised stands use long twisting ochre straps and a smaller number of plants; the same attachment, current and biomass rules remain. Cream sand and blue-grey/mauve rocks retain their local colour until distance haze becomes significant. Broad light bands, stepped rock shoulders and sparse painted seams supply volume without dense texture. Removing the duplicate water-colour pass was more effective than increasing ambient light.

Dive now keeps the otter in a wider habitat composition, avoids vegetation where practical and rises with it at the surface. The fixed camera is retained for paired habitat comparisons. See the latest November 30 progress entry for actual screenshots and verification limits.

![Corrected local pigments and kelp silhouette](images/2026-11-30/kelp-material-underwater-after.jpg)


## Refinement: surface shape and motion continuity

Rounded irregular rock shoulders and broad sparse shader strokes replace the block-like treatment. Kelp now has cupped, twisting straps and progressively delayed current bending, including matching shadows. The runtime otter layer combines bounded pitch, distributed spine yielding and smooth banking with the authored clips; foraging and surfacing use connected travel paths. No objects were added. [December 1 evidence and limits](2026-12-01%20-%20Progress%20Log.md).

![Material and swimming refinement](images/2026-12-01/soft-material-forage.jpg)


## Directed brushwork and connected shelf morphology

The second December 1 pass replaces spot-like washes with directional strokes, folds kelp blades through delayed current response, and adds a travelling skeletal swimming layer. Held-clam width now matches the existing stone grip and stays constant during eating. Shelf lobes, a reef bench and sandy connections replace the single narrow trench while sharing the same depth/substrate/flow/food samplers. The bounded scene is still illustrative. [Actual video, reference analysis and limits](2026-12-01%20-%20Progress%20Log.md#second-pass--directed-brushwork-leaf-recovery-and-visible-articulation).


## Unified material and habitat composition

A further pass applies the reference palette across terrain, rock ledges, rooted ribbon meadows, kelp, props and the main otter. Broader shelf transitions and overlapping reef shoulders replace the continuous bank appearance. Placement still reads the common bed/substrate field, and current bending still uses the shared flow. Larger patches contain more plants but retain open routes. This is an illustrative bounded habitat, not a surveyed site.

[Recorded scene, checks and remaining limitations](2026-12-01%20-%20Progress%20Log.md#unified-habitat-pass--environment-and-props-in-the-running-bay).

![Unified underwater composition](images/2026-12-01/unified-underwater-after.jpg)


## December 1 — keep, change, compare, remember

Open **Bay → Habitat**. Keep this coast, change one shape control, then choose **Compare 12 days**. Both cases replay the actual ecology and agents from the same seed under the kept light, population, tide and forcing. The result records flow, kelp, bed light, collected meals and travel. Make this postcard keeps both actual captures alongside the birthday wish; its PNG and on-screen preview match.

The shared bed now exposes mouth openness, shelf breadth and rockiness. These change substrate, planting, food and the approximate local flow. Sand/reef/channel/quiet-water buttons inspect connected locations within that bed. Flow shows actual recent animal paths; faster growth leaves swimming at normal speed. Clams belong to sand and grazing urchins to rock, including the held prey model.

The earlier **Compare clarity** control is replaced by this broader workshop. Kept settings and live simulation survive tab navigation within the mounted app, but not a full reload; the finished postcard is saved locally. A shape comparison may change suitable initial resource sites, so it is a comparison of generation rules as well as subsequent ecology. It is not a field prediction.

[Recorded results, screenshots and checks](2026-12-01%20-%20Progress%20Log.md#a-kept-coast--shape-ecology-and-a-birthday-postcard).

![Comparison postcard exported by the application](images/2026-12-01/habitat-comparison-postcard.png)


## Depth-led colour and vegetation

Shared habitat sampling now connects bottom light, substrate, slope and exposure to initial vegetation placement and sand/rock colour. Underwater lighting uses the ecology attenuation coefficient. The zone camera searches include nearshore shallows. Scene units are illustrative; the reference images do not establish measured depths. [Evidence, sources and limitations](2026-12-01%20-%20Progress%20Log.md#depth-led-pigments-and-readable-coastal-zones).


## A persistent visual grammar

Birthday Bay now uses shared pigment/form families and seeded fractured-rock geometry. Light, flow and growth modify the existing vocabulary rather than switching styles. The latest STYLE-GUIDE section is binding for future changes. [Reference criteria and actual previews](2026-12-01%20-%20Progress%20Log.md#a-visual-grammar-that-survives-parameter-changes).


## Four connected underwater communities

**Bay → Habitat** now frames actual generated meadow, reef, channel and sheltered grass-bed communities. Their centres are selected from the shared depth/substrate/flow fields; bounded plant clusters leave open routes and root onto real rock surfaces. The shallow shelf and camera sightline search address the blocked views found in the audit. Time changes light and shadows without regenerating the planting.

[Four actual views, the fixed-camera time comparison and verification limits](2026-12-01%20-%20Progress%20Log.md#four-connected-communities--implementation-after-the-audit).

![Sheltered meadow and sandy route](images/2026-12-01/communities-shelter.jpg)


## Structural provinces supersede the shared community template

The earlier four-view result was rejected as too similar. The generator now creates distinct landforms before planting: a shallow platform, stepped rock terraces, a deeper forest bowl and wavy meadow ridges. Sand and meadow exclude tall kelp; reef blades stay short; the deeper forest uses continuous tall ribbons around an open glade. The same bed still drives substrate, flow, ecology and animal clearance. This is an art-directed procedural topology, not a surveyed coastline.

[Four actual views, seasonal comparison, tests and remaining art limitations](2026-12-01%20-%20Progress%20Log.md#structural-provinces--four-environments-rather-than-four-viewpoints).

![Deep forest interior](images/2026-12-01/provinces-channel.jpg)
![Shallow platform](images/2026-12-01/provinces-sand.jpg)


## Continuous kelp rather than tree crowns

The earlier crown-and-stipe silhouette was rejected. Kelp now grows as two unequal continuous ribbons per root, with reversing bends, curled tips and softer painted folds. Short reef forms scale width to their actual length; forest root count is reduced to preserve open water. Existing depth/substrate rules, attached roots and current-driven motion remain.

[Before/after, current comparison and checks](2026-12-01%20-%20Progress%20Log.md).

![Continuous wine kelp in the actual renderer](images/2026-12-01/fronds-after.jpg)
![Ochre reef kelp with length-scaled widths](images/2026-12-01/fronds-reef.jpg)


## Body-aware encounters

Birthday Bay now shares one animated-body clearance envelope between simulation and render smoothing. Predictive avoidance is height-aware; swept movement checks both translation and turning. Existing overlaps are recovered without pushing into rock or seabed. Crossing tests require continued feeding as well as separation, so stopping all animals is not an acceptable pass.

[Actual evidence and checks](2026-12-01%20-%20Progress%20Log.md).

![Otters after body-clearance changes](images/2026-12-01/contacts-after.jpg)


## Eyes are one mark at a time

Open eyes retain their round form; closed eyes show only a curved lid. The face pass preserves authored blink timing while preventing body-animation cross-fades from overlapping both marks. A bounded eye offset clears the face fur.

![Open eyes, actual model](images/2026-12-01/eyes-open-after.jpg)
![Closed eyes, actual model](images/2026-12-01/eyes-closed-after.jpg)


## A larger coast with visible seasons and populations

The same coast now connects inland hills, sandy shelves, reef terraces, forest bowls and an outer shelf break. **Overview** exposes the overall relief; **Habitat → Shelf break** enters the deeper extension. **Light and weather** changes the month, solar hour and explicit weather scenario. Snow is an event with surface/tide constraints, not a permanent winter recolour.

Placement uses depth, substrate, slope and clearance. Current changes crab shelter behavior and fish steering; clam/urchin visibility follows existing food stock. These are bounded procedural rules with simplified ecology, not a field-prediction model. Continuous color boundaries, longer clear-water visibility and angle-dependent surface transmission improve readability. Stronger art fidelity remains open, especially rock edges and water marks.

![Summer coast at noon](images/2026-12-01/ecosystem-summer-overview.jpg)
![Same coast and camera during a winter snow event](images/2026-12-01/ecosystem-winter-overview.jpg)
![Reef inhabitants in the actual renderer](images/2026-12-01/ecosystem-reef-after.jpg)

[Before/after, all seasonal views, checks and limitations](2026-12-01%20-%20Progress%20Log.md#expanded-coast-living-populations-and-visible-seasons).


## One reef before further expansion

A focused local pass now uses sloping reef masses, distinct sand/rock material regions and less curled reef blades. Live feeding requires animated paw contact, and deformed skin clearance prevents a pitched muzzle or tail from relying only on root height. The review page records the full real decision loop. Artistic acceptance and broader collision coverage remain open.

![Reef under afternoon light](images/2026-12-01/reef-contact-after-afternoon.jpg)

[Full experiment and limitations](2026-12-01%20-%20Progress%20Log.md#one-reef-and-an-actual-feeding-cycle-review).

[Play the complete actual feeding cycle](images/2026-12-01/reef-contact-cycle.mp4).

![Stone holding after the meal](images/2026-12-01/reef-cycle-rest.jpg)


### Persistent tool and shell handling — December 1

The focused reef now uses broken sloping rock crowns, restrained directional paint and continuous rooted marine ribbons. The otter keeps a tool in one paw and a shell in the other during ascent; on its back it cracks the shell, eats, grooms and returns to sleeping with the tool. These authored handling beats share timing with finite food consumption. The live review captures the intermediate states, including failures discovered during iteration. See [the progress record](2026-12-01%20-%20Progress%20Log.md#separate-tool-and-shell-ownership-and-a-quieter-reef).

![Refined reef under late light](images/2026-12-01/reef-tool-environment-late.png)


[Watch the continuous tool-use cycle](images/2026-12-01/reef-tool-cycle.mp4).

![Shell and tool stay separate during ascent](images/2026-12-01/reef-tool-ascent.jpg)
