# Procedural World Building

Student project for Cornell Tech **Procedural World Building**.

I am learning to build a procedural planet in the browser using React, TypeScript, and Three.js. My notes record the prompts I try, the changes I observe, and screenshots of each experiment.

The coastal habitat refinement adds a seeded underwater channel, separate kelp blades and shared matte discovery props. [Progress and screenshots](docs/tutorials/2026-11-30%20-%20Progress%20Log.md) document the current visual checks and limits.

## Final submission

The final hand-in links, documentation map, procedural-content summary, debug-layer notes, asset disclosure and learning journey are collected in [FINAL_SUBMISSION_LINKS.md](FINAL_SUBMISSION_LINKS.md). [Open the public final website](https://procedural-world-building-jiawenhii.vercel.app/).

## Birthday Atlas — local November 17 prototype

Open `?birthdays=1` on the local app to explore 13 researched institution markers, a seasonal globe and one complete Sekiu birthday journey. Photograph discoveries, write notes and download a scrapbook card. The new articulated otter and bay are separate from the earlier study scenes. This route has **not been published**. The November 17 forest-coast art pass unifies the globe, bay, underwater view and card UI with cool blue water, pale paper and seeded conifers. Surface reflections are planar approximations; animal behavior remains the existing bounded journey.

**Local update (November 19):** Sekiu and her two companions in the bay are now an otter authored in Blender that plays nine hand-keyed clips (`art/otter-cove-rig/`). The journey itself is unchanged. The clips are authored for appeal, not recorded behavior; seven are first passes awaiting review. The shore study, bay composition and Otter Cove still use their earlier otters. [November 19 log](docs/tutorials/2026-11-19%20-%20Progress%20Log.md)

**Local update (November 20):** The bay floor deepens away from shore. Eelgrass, bull kelp and stylized deep accents follow an imagined Pacific Northwest shelf; pink branching forms are art accents, not tropical coral. [November 20 log](docs/tutorials/2026-11-20%20-%20Progress%20Log.md)

[Birthday Atlas tutorial](docs/tutorials/24%20-%20Birthday%20Atlas%20-%20A%20World%20Worth%20Remembering.md) · [Progress screenshots](docs/tutorials/2026-11-17%20-%20Progress%20Log.md)

The November 18 local shader study adds a **Light & weather** panel in the bay. Solar hour, month, illustrative weather and wind drive directional light, cooler shadows, distance haze, water reflections and wet surfaces. It is a visual environment model; kelp growth and prey availability are not yet coupled to it. [Controls, comparisons and limits](docs/tutorials/26%20-%20Coastal%20Light%20-%20Shaders%20Weather%20and%20Time.md).

## Procedural shore — local visual study

Open `?shorestudy=1` on the local app. One small bay combines branched trees, clustered grass, depth-colored water and the existing articulated Sekiu. Compare seasons on the same terrain, change tide height, and explore shared wind response. This is a local reference-review slice, not an approved replacement for the full world or a new feeding simulation.

[Shore tutorial and screenshots](docs/tutorials/25%20-%20A%20Procedural%20Shore%20-%20Shape,%20Seasons%20and%20Shared%20Fields.md)

## Pocket Island — independent phone experience

[Open Pocket Island](https://fieldwork-pocket-island.jc3785.chatgpt.site/) · [Scan the QR code](docs/tutorials/images/2026-10-14/06-pocket-island-qr.png) · [Gesture tutorial](docs/tutorials/19%20-%20A%20World%20in%20Your%20Hands.md)

Gentle shaking adds wind, tilting steers it, rain changes soil moisture, and seeds establish only in suitable habitat. Touch controls provide the same experiments. This is a separate mobile build with independent visitor state; it does not control the desktop. Browser checks passed; physical phone sensor testing remains pending.

## Desktop experiments — published October 21

[Open the latest desktop demo](https://fieldwork-procedural-atlas.jc3785.chatgpt.site/?experiments=1) · [Living coast studio](https://fieldwork-procedural-atlas.jc3785.chatgpt.site/?workspace=living&spin=0) · [Exhibition](https://fieldwork-procedural-atlas.jc3785.chatgpt.site/?exhibition=1)

The published desktop demo includes eleven controlled comparisons. Rain, Wind and Forest provide a short presentation route; additional studies cover terrain, grid resolution, shaders, biomes, caves, branching, growth and crowding. Matched views, fixed conditions and optional rule explanations make the results inspectable.

Living coast now preserves its population and clock when climate inputs change. Seeds can wait, germinate and continue growing. **Show rules** exposes establishment conditions. These changes are now published and remain separate from the phone build.

[Experiment tutorial and presentation steps](docs/tutorials/21%20-%20One%20Change,%20Two%20Possibilities.md) · [Verified progress and screenshots](docs/tutorials/2026-10-20%20-%20Progress%20Log.md)

## Explore the project

- [Planning and feature backlog](docs/planning/backlog.md)
- [Tutorials and learning path](docs/tutorials/00%20-%20World%20Building%20Learning%20Path.md)
- [Assignment 1: voxel terrain tutorial and plan](docs/tutorials/06%20-%20Assignment%201%20-%20Voxel%20Terrain,%20CSG%20and%20Meshing.md) — foundations; see Tutorial 12 for the implemented voxel study
- [Inspiration gallery and reference library](docs/library/README.md)
- [Analysis notes](docs/analysis/README.md)
- [Application source](app/)

## Midterm exhibition — October 13 development checkpoint

Revision 3 adds a 5:28 full course film with controlled experiments, measured comparisons, camera orbits and a 32-second rotating procedural planet finale. Local preview pending owner review. [Course coverage audit](docs/tutorials/14%20-%20Midterm%20Coverage%20Audit.md) separates implemented features, recorded evidence and remaining experiments.

Open `http://127.0.0.1:5173/?atlasfilm=1` for the full course film and chapter navigation. [Tutorial 15: experiments and measured results](docs/tutorials/15%20-%20Controlled%20Experiments%20and%20the%20Planet%20Finale.md) documents the comparison conditions.

Open **Open exhibition** in the running app, or visit `http://127.0.0.1:5173/?exhibition=1`. Three resettable demonstrations isolate tides, voxel carving and forest growth. Detailed controls remain behind **Show rules**.

[Exhibition film previews: music and silent versions](docs/exhibition/README.md) · [Tutorial 13](docs/tutorials/13%20-%20From%20Research%20Studio%20to%20Public%20Exhibition.md) · [October 13 progress log](docs/tutorials/2026-10-13%20-%20Progress%20Log.md)

## Current progress

**As of 2026-10-07**, the app has six workspaces:

- **Original planet:** sine-based radial terrain, UV sphere / icosphere comparison, and smooth or faceted shading.
- **Noise laboratory:** seeded Perlin, Cellular and Sine layers, shaping, blending, and linked 2D/3D previews.
- **Simulation map:** a shared-noise height field, keyboard exploration, and simplified hydraulic erosion with rain painting, storms, batch steps and diagnostic views.
- **Living coast:** climate-driven biomes, tides, fixed reef colonies, current vectors, terrain-aware A* trails and a growing L-system forest.
- **Voxel terrain:** 3D density shapes, ordered CSG, Marching Cubes, density slices and local chunk rebuilding.
- **Fluid laboratory:** prescribed wind and a separate 2D advected-dye model with pressure projection.

The current checkpoint is **Fieldwork / Nature Studio**: a warm-paper research interface with study navigation, a central world viewport and grouped inspectors. **Natural illustration** is the new default. The world keeps blue water, green vegetation, earth and rock colors independently of the interface accent. The earlier Illustrated map remains selectable for comparison.

Simulation map adds tree/terrain shadows, restrained distance fog and depth-based coloring for Explore water. Its vegetation inspector controls density, clustering and size and reports actual placed trees. These are distribution rules, not population growth.

![Nature Studio coastline and vegetation inspector](docs/tutorials/images/2026-10-07/08-natural-coast.jpg)

[Tutorial 08](docs/tutorials/08%20-%20Nature%20Studio,%20Shadows%20and%20Tree%20Distribution.md) explains the redesign and tree controls. The [October 7 log](docs/tutorials/2026-10-07%20-%20Progress%20Log.md) records the original checkpoint and the new local experiment with screenshots and checks. The [Visual Changelog](docs/tutorials/Visual%20Changelog.md) preserves earlier iterations.

The new [Connected Worlds tutorial](docs/tutorials/12%20-%20Connected%20Worlds%20-%20Coast,%20Caves%20and%20Living%20Forests.md) explains the implemented systems and real parameter trials. Living coast adds branching trunks, textured leaf clusters, grass, rocks, shadows and depth-aware water; it retains separate biome and climate diagnostics. Simulation map remains a separate hydraulic experiment.

![Living coast woodland detail](docs/tutorials/images/2026-10-07/19-living-forest-detail.jpg)

Tab navigation now retains mounted study state and pauses hidden studies. Reloading still resets runs. Tides and coast currents are prescribed, coral placement is static, and the fluid solver is bounded 2D; no 3D cave water or complete weather model is claimed. See the [backlog](docs/planning/backlog.md) for remaining work and [style guide](STYLE-GUIDE.md) for visual boundaries.

## Course checkpoint — Sessions 3–7

- [New progress report: screenshots, improvements and parameter experiments](docs/tutorials/2026-10-07%20-%20Nature%20Studio%20Course%20Progress.md)
- [Learning insights for all five sessions](docs/tutorials/2026-10-07%20-%20Learning%20Insights%20-%20Sessions%203%20to%207.md)
- [Session 5: Voxels and Spatial Density](docs/tutorials/09%20-%20Session%205%20-%20Voxels%20and%20Spatial%20Density.md)
- [Session 6: Vector Fields, Fluids and Atmosphere](docs/tutorials/10%20-%20Session%206%20-%20Vector%20Fields,%20Fluids%20and%20Atmosphere.md)
- [Session 7: L-systems, Growth and Ecosystems](docs/tutorials/11%20-%20Session%207%20-%20L-systems,%20Growth%20and%20Ecosystems.md)

The earlier report preserves the pre-implementation checkpoint. [Tutorial 12](docs/tutorials/12%20-%20Connected%20Worlds%20-%20Coast,%20Caves%20and%20Living%20Forests.md) is the current implementation record: Sessions 5–7 now have working volume, vector-field and vegetation models, with explicit limitations and measured trials.

## The Fieldwork Express — October 13 development checkpoint

Open `?intro=1&workspace=planet&spin=0` on the running app, or choose **Ride the Fieldwork Express**. The current edit lasts **2:56**, including a **14-second opening**. A little seed links land, water, habitat and life, then the film moves into parameter experiments from Sessions 3–7 and ends on a rotating procedural planet.

The flat illustrated map and small 3D train sit in front of the preferred layered green/ochre tree crowns. Trees pass along two depth lanes with perspective parallax, suggesting forward travel. Pause holds the train, trees and narration together; reduced motion holds the decorative scenery. Map stickers now jump directly to their experiments.

The full short cut uses the warmer synthetic elderly narrator, English captions, restrained original music and nature ambience. Live parameter meters, matching A/B views and the independent-model boundary remain visible. Owner listening and exhibition-device review are pending. The [2:56 review film](docs/exhibition/fieldwork-express-v5-review.mp4) supersedes the [8:19 archive](docs/exhibition/fieldwork-express-v4-review.mp4). Detailed experiments remain available in the studio and the longer course-film view. See [the editing notes](docs/tutorials/18%20-%20A%20Three-Minute%20World%20-%20Editing%20for%20Clarity.md). This revision is included in the October 21 publication. The listening-review limits above still apply.

- [Story, synchronization and progress screenshots](docs/tutorials/17%20-%20The%20Fieldwork%20Express%20-%20A%20Narrated%20Journey.md)
- [Earlier globe and tree art-direction checkpoint](docs/tutorials/16%20-%20A%20Readable%20World%20and%20an%20Unfolding%20Map.md)

## October 20 — a seed's viewpoint

Living coast now offers **Be a seed** and **Walk the forest**. WASD nudges airborne drift or moves the observer; arrows/drag look around, Space pauses the world, and Esc returns to the overview. Successful settlement adds a real population member, and the camera rises with growth. Desktop and Pocket Island remain independent.

[Tutorial and course-alignment audit](docs/tutorials/20%20-%20A%20Seed%20Finds%20a%20Home.md) · [Progress evidence](docs/tutorials/2026-10-20%20-%20Progress%20Log.md). This is included in the October 21 desktop publication. Evolutionary solvers, autonomous scheduled agents, procedural cultures and saved ecology across reloads remain future work. The next priority is controlled transport, habitat and competition experiments.

## Run locally

With Node.js and npm installed:

```bash
cd app
npm install
npm run dev
```

Open the local URL printed by Vite in the terminal.

Validation from `app/`: `npm run build`, `npm run lint`, and `npm run test:simulation` (the simulation tests need a Node.js version that supports `--experimental-strip-types`).

## Repository layout

```text
app/                React + TypeScript + Three.js sandbox
docs/planning/      Feature backlog and plans
docs/tutorials/     Learning notes, visual changelog, and screenshots
docs/analysis/      Observations, comparisons, and rejected experiments
docs/library/       Inspiration gallery and reference reading
STYLE-GUIDE.md      Design direction and palette tokens
```

The tutorials are also accessible through my Obsidian vault. Images stay beside the tutorials in `images/`.

## Session 8 — Agents and ecosystem feedback

The local desktop **Otter Cove** workspace (`?agents=1`) explores a shared coastal habitat with eight sea otters. Residents forage, yield contested food, care for a pup, rest together and respond to close visitors. Tide and current affect movement; consuming urchins changes kelp grazing. The original whole-world workspaces and independent phone experience remain available. [Otter Cove tutorial](docs/tutorials/23%20-%20Otter%20Cove%20-%20Social%20Agents%20and%20Shared%20Habitat.md) · [progress and screenshots](docs/tutorials/2026-11-04%20-%20Progress%20Log.md). This update is local and has not been pushed or deployed.


**Local Otter Cove update (November 4):** use **Follow a meal** to travel through the kelp forest with an otter, then watch surface food handling. Pause and **+1 s** expose each state. Sleep now has visible closed eyes and Zzz. [Tutorial 23](docs/tutorials/23%20-%20Otter%20Cove%20-%20Social%20Agents%20and%20Shared%20Habitat.md) includes the new screenshots and model limits. This revision has not been deployed.

### Local waterline composition study

Open `http://127.0.0.1:5173/?baystudy=1` to review one bounded underwater composition with a low perspective camera and limited orbit movement. This is a separate art-direction blockout with shaped rock volumes, procedural kelp ribbons, approximate screen-space refraction and the existing otter, awaiting visual review. It does not replace the birthday bay. See the November 17 progress log for the screenshot and limits.

### Local wild-habitat experiment — November 30

Birthday Bay now links seeded substrate and depth, underwater light, kelp, finite food and resource-driven otters. Open **Bay → Habitat** to keep a seed, change bay opening/shelf/rockiness or turbidity, and run a fixed-camera 12-day paired experiment. The birthday/postcard flow remains. [Tutorial and limits](docs/tutorials/27%20-%20From%20Aquarium%20to%20Wild%20Habitat.md). Local only; no new deployment.

**Institution art:** All ten visible North American places now share v4 paintings across the map, selected cards and Places collection. Following the accepted Seattle v3 direction, quieter surfaces retain roof thickness, recessed windows and broad painted shadow planes. All ten files and browser images were verified; final style review remains pending. These are transparent 2D landmarks, not surveyed 3D models. [Artwork and provenance](art/institution-art-v4-notes.md).

**Procedural-world follow-up implemented:** Seattle now opens an embedded official camera and a separate northern sea-otter wild habitat. Sea-otter species select an illustrative Washington or central California profile; the map month transfers into the bay. Profile, sheltered/exposed configuration and seed generate the coast, seabed, substrate and planting. A shared approximate local-flow field drives water, kelp and otter effort. Returning to Atlas/Postcard preserves the mounted experiment; new photos retain habitat context. These are teaching profiles, not surveyed coves or a validated fluid/ecological model. [Implementation and limits](docs/tutorials/27%20-%20From%20Aquarium%20to%20Wild%20Habitat.md). Local only; not deployed.

**Local underwater art correction:** Long ochre kelp ribbons replace the rejected paired leaves. Cream sand, blue-grey/mauve rock shoulders and broad painted light bands retain distinct local colours; distance haze no longer stacks with a second teal wash. Dive keeps the animal in its habitat composition. Reference fidelity remains subject to review. [Evidence](docs/tutorials/2026-11-30%20-%20Progress%20Log.md#reference-correction-separate-pigments-not-a-green-wash).

**Local motion/material refinement (December 1):** Irregular rounded rock shapes, sparse painted strokes, flexible current-driven kelp and a connected otter travel layer refine the same scene without additional objects. [Actual screenshots and verification limits](docs/tutorials/2026-12-01%20-%20Progress%20Log.md). Not deployed.


**December 1 local refinement:** Connected shelf/reef/sand morphology replaces the single trench in the same seeded habitat. Directional material strokes, folded current-driven kelp, distributed swimming articulation and stone-sized held clams are under visual review. [Actual video and limits](docs/tutorials/2026-12-01%20-%20Progress%20Log.md#second-pass--directed-brushwork-leaf-recovery-and-visible-articulation). Not deployed.


**December 1 procedural workflow:** Keep/restore one coast; alter its shape; inspect connected sand, reef, channel and shelter zones with light/food/flow and real agent-path overlays. Paired twelve-day trials hold light, population, tide and forcing constant, then export actual before/after captures as a birthday postcard. Sand prey is now clam and rocky prey is urchin, including held food. Full simulation reload persistence and scientific calibration remain future work. [Evidence and limitations](docs/tutorials/2026-12-01%20-%20Progress%20Log.md#a-kept-coast--shape-ecology-and-a-birthday-postcard). Local only.

**December 1 pigment/depth refinement:** Habitat sampling now ties initial sand/rock colour and vegetation suitability to depth, light, slope and substrate. More distinct pigments, ribbon folds and front-biased otter framing refine the existing bay. [Actual screenshots and limits](docs/tutorials/2026-12-01%20-%20Progress%20Log.md#depth-led-pigments-and-readable-coastal-zones). Local only.

**December 1 persistent visual grammar:** Seeded fractured rock masses, continuous marine ribbons and shared pigment families replace the rounded/forked forms. Time changes preserve coast identity. [Same-camera light comparison and remaining visual limits](docs/tutorials/2026-12-01%20-%20Progress%20Log.md#a-visual-grammar-that-survives-parameter-changes). Local only.


**December 1 four-community implementation:** Bay → Habitat now shows golden sand meadows, rock/kelp passages, a wine-kelp channel and green sheltered grass beds in the same generated coast. Bounded clustered planting, actual rock-surface roots, broader shallows and sightline-tested cameras address the earlier blocked/sparse views. [Four actual screenshots and a fixed-camera light comparison](docs/tutorials/2026-12-01%20-%20Progress%20Log.md#four-connected-communities--implementation-after-the-audit). Local only; exact reference fidelity remains under review.


**Structural correction:** The previous four-view compositions were rejected as too similar. Birthday Bay now generates distinct shallow-platform, reef-terrace, forest-bowl and meadow-ridge provinces before planting, with boundary-contained vegetation and shared ecology fields. [Actual four-view and January/July evidence](docs/tutorials/2026-12-01%20-%20Progress%20Log.md#structural-provinces--four-environments-rather-than-four-viewpoints). Local only; final art approval remains open.


**Local kelp correction:** Continuous curling ribbons replace detached crowns and woody-looking stems. Short reef blade widths scale with length; rooted flow deformation and four-province boundaries remain. [Actual before/after](docs/tutorials/2026-12-01%20-%20Progress%20Log.md).


**Local otter contact/face correction:** Animated-body clearance now applies to the active ecology and rendered movement. Open dot eyes and closed curved lids no longer overlap during clip fades. [Evidence and regression checks](docs/tutorials/2026-12-01%20-%20Progress%20Log.md). Not deployed.


**December 1 coast expansion (local):** Overview and Shelf break expose a longer continuous seabed and inland relief. Seeded crab/clam/urchin/fish populations use habitat suitability and simple behavior; seasonal tree structure, terrain/crown snow and clearer default visibility respond to shared environmental controls. Full food-web calibration and reference-level art fidelity remain open. [Actual screenshots and checks](docs/tutorials/2026-12-01%20-%20Progress%20Log.md#expanded-coast-living-populations-and-visible-seasons). Not deployed.


**Focused local update (December 1):** The reef has new irregular masses and stronger sand/rock separation. Live feeding now checks actual paw reach and deformed skin clearance. `motion-review.html` runs and records one complete live cycle for visual review. Reference fidelity and general collision robustness remain open; this pass has not been published. [Evidence](docs/tutorials/2026-12-01%20-%20Progress%20Log.md#one-reef-and-an-actual-feeding-cycle-review).


**Tool-use follow-up (December 1, local):** The same reef has refined fracture planes and quieter directed pigment marks. Tool and meal now remain separate through collection, ascent, shell cracking, eating, grooming and sleep. The development motion review records the full sequence; it is an authored ecological illustration, not a biomechanics or rigid-body simulation. [Progress and evidence](docs/tutorials/2026-12-01%20-%20Progress%20Log.md#separate-tool-and-shell-ownership-and-a-quieter-reef).
