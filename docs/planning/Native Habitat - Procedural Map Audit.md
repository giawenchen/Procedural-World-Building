# Native habitat: procedural map audit

> **Implementation follow-up, November 30:** The audit below records the state before the user requested implementation. The subsequent local revision implements species-based profiles, date transfer, seeded coast generation, shared spatial flow, a working Seattle camera embed, in-session navigation preservation and photo habitat metadata. [Recorded implementation, checks and remaining limitations](../tutorials/27%20-%20From%20Aquarium%20to%20Wild%20Habitat.md). The historical gaps below are not the current feature status.

Reviewed November 30, 2026 against the running implementation and the teacher feedback relayed by the user. This is an implementation audit and proposed next scope, not a claim that a course rubric has been satisfied. The artwork pass does not implement the proposed systems below.

## Finding

The atlas already has procedural construction and seasonal presentation. It does not yet function as the connected, geographically grounded habitat generator requested in the feedback. The local bay contains a stronger feedback loop than the atlas: light, depth, substrate, grazers, kelp, finite food and agent effort interact. The gap is primarily the connection between those systems and regional world structure.

A fixed coastline from Natural Earth is a valid constraint. The goal is not to randomly deform North America or move actual institutions. Generate plausible local habitats within researched regional constraints, keeping institutional locations and species ranges distinct.

## Actual code evidence

| Area | Implemented | Gap |
| --- | --- | --- |
| Continental shape | `NorthAmericaMap.tsx` rasterizes `land.geojson` and builds a relief mesh with coastline walls. `mapElevation` supplies stylized mountain bands. | It is one fixed illustrative relief, not local bathymetric reconstruction or a configurable regional generator. |
| Climate and vegetation | `regionAt` uses longitude/latitude thresholds. Seeded samples, patch density, spacing and regional tree types produce varied planting. `regionalSeason` uses latitude, elevation and month for snow/autumn colors. | The regions are hard-coded bins. Moisture, aspect, exposure and soil do not determine the vegetation. Plants are placed once; changing month mostly recolors them. |
| Atlas lighting | Static directional light at `(-10,18,8)`, hemisphere light, terrain fleck shader and animated tree sway. | Month does not move the atlas sun or change its lighting. The sea shader declares `season` but does not use it in the color/wave expression. |
| Transition | `BirthdayAtlas.tsx` selects an institution; Seattle alone enables the habitat button. `go` changes page/panel state. | Map month and regional fields do not enter the bay. Bay starts with its independent month 6, solar hour 15, latitude 48. Other institutions report that the habitat is not open. |
| Local structure | `birthdayBedAt` supplies one continuous shore/basin sampler shared by geometry, flora and animal clearance. | The coast shape has no region/seed parameters. Ecology seed 4822 changes resource patches, not the entire coastline, rocks or coastal forest. |
| Local ecology | Seeded rock/sand patches; depth/turbidity attenuate light; kelp/grazer stock evolve; physical arrival removes food; energy, breath and current affect foraging. Live and paired experiments share the loop. | Rates are teaching choices. Decorative flora are not a complete region-specific species assemblage; only a sampled visual subset responds to biomass. |
| Currents | Direction and strength affect effort, target preference, drift and kelp motion. | Flow is a prescribed uniform direction, not a field deflected by shoreline, rocks and depth. There is no sediment transport or evolving erosion. |
| Weather | Solar geometry affects bay lighting; cloud/humidity/wetness presets affect fog and materials; water extinction responds to turbidity. | Rain does not transport sediment into water. Wetness, turbidity and current remain independently controlled; they should not be described as a coupled weather model. |
| Live observation | The bay has an external official live-camera link. | Embedded live video before entering the habitat, with an unavailable state, is not implemented. |
| Birthday/postcard | Real individual biography is distinguished from fictional wild companion; photographs and notes persist locally. | Postcards do not yet preserve the habitat seed, region, environmental scenario and experimental comparison as reproducible context. |

## Data boundary to establish first

Use explicit relationships rather than assuming the institution's coordinates are an animal's native territory:

`institution → resident → species → researched native-region profile → local world seed`

One institution can keep different species or subspecies, and one species can be associated with more than one institution. A captive-born individual's birthday does not identify a wild birthplace. Seattle's official page identifies Sekiu as a northern sea otter born at the Aquarium; it also lists a southern sea otter, illustrating why institution-to-region cannot be a one-to-one mapping. [Seattle Aquarium](https://www.seattleaquarium.org/animal/sea-otter/).

The atlas also includes three zoos and animals other than sea otters. Keep these as biography/birthday entries until their habitats are implemented. Never route every animal into the same sea-otter coast or invent a local sea-otter population for an inland institution.

## Proposed smallest convincing world-building slice

Implement one researched sea-otter regional profile with two habitat configurations first: a sheltered cove and a more exposed rocky coast. These are proposed teaching scenarios within suitable regional constraints, not claims about specific real coves or uniform behavior. Sea-otter habitat can include both rocky and soft-sediment substrates; California sea otters occur along exposed coasts and protected bays/estuaries. This supports studying different structures rather than only changing the scenery's tint. [US Fish & Wildlife Service](https://www.fws.gov/species/southern-sea-otter-enhydra-lutris-nereis), [Canada recovery strategy](https://www.canada.ca/en/environment-climate-change/services/species-risk-public-registry/recovery-strategies/sea-otter/chapter-1.html).

| Proposed shared input | Generated or calculated consequence | Visible result to test |
| --- | --- | --- |
| Region profile + seed | Shore curvature, shelf slope, rock/sand field, habitat-appropriate plant candidates; clear routes and spacing constraints | Same profile/seed recreates the same coast; changing seed varies its layout while keeping regional constraints. |
| Shore geometry + exposure + tide | A bounded approximate flow field respecting solid boundaries and shelter, with explicitly labeled limitations | Water/foam direction changes around obstacles; kelp bends with the same local vector field; sheltered areas differ from exposed water. |
| Latitude + date + solar time + clouds | Sun direction, direct/diffuse illumination, water reflection and light available at depth | A seasonal scene changes its shadows and ecological light input together, with no independent color-only season switch. |
| Substrate + depth + light + grazing | Kelp suitability and biomass, food availability, ground cover constraints | Sparse/dense patches have an explainable cause and leave readable open water. No indiscriminate scatter. |
| Food + travel/depth cost + local flow + energy | Foraging target, route, diving/feeding/resting transitions | A food-poor or costly patch changes where the animal goes, instead of restarting one scripted animation. |

Humidity should affect mist through temperature/dew-point conditions; surface wetness needs rain, spray or inundation. High humidity alone should not turn every rock glossy. Rain-driven turbidity would require an explicit runoff/sediment source and recovery timescale, not a second renamed fog slider.

## Presentation and UI

Keep the existing painted institution art as the invitation layer. The location card should offer a live observation panel and a clearly named native-habitat entry. On entry, carry the chosen date and an explicit regional profile; show a short region label so users understand that they left the aquarium view. Do not silently reset a running experiment when returning to the atlas.

Use a few art-directed controls rather than an engineering dashboard: season/time, exposure or current, and one environmental experiment such as clarity. Put light/food/flow overlays behind an optional field-guide control. Seed controls belong in a small experiment panel. A postcard can retain the real birthday recipient and the visitor's habitat photo; region/date/seed can be small back-of-card metadata.

## Acceptance evidence for the next implementation

1. Fixed region, seed and inputs reproduce terrain, planting, patches and agent decisions; changing only the seed changes layout.
2. Species-region routing never substitutes institution coordinates for native range. Unimplemented entries are labeled honestly.
3. Map date arrives in the local world, and returning preserves the experiment rather than resetting it.
4. Flow samples differ around a solid obstruction and drive water presentation, plant motion and agent cost consistently. This is an approximation, not a validated fluid solver.
5. Same seed/date/elapsed time, one changed factor: save matched-camera outcomes and record kelp/food/agent response. Existing clarity comparison is a useful starting point.
6. No floating or buried plants, unreachable food, major creature clipping, unreadable subjects or broken mobile controls in the representative views.

## Scope and checks in this revision

This revision unifies ten institution illustrations and audits the code. It does **not** implement the proposed region generator, embedded camera, flow solver or transition contract. Existing map/ecology tests were run for the audit: **19 passed** across `north-america.test.mjs`, `bay-ecology.test.mjs` and `bay-ecology-agents.test.mjs`. These tests verify those existing rules, not visual quality or biological calibration.

No new plugin is needed to begin this bounded work. Existing Three.js shaders, shared samplers and agent rules provide a base. Real bathymetry/climate data would be a separate sourcing and validation task; do not imply that buying a model generator solves the procedural coupling.
