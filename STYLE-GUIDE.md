---
tags: [world-building, design, style-guide]
status: revised-preview-awaiting-owner-review
version: 0.8
updated: 2026-10-13
---

# Style Guide — A Quiet Instrument, a Readable World

## Decision and priority

The owner rejected the first September 17 world treatment because the monochrome palette removed the distinction between water, land and mountains. The reference images were intended primarily for the control panels. Interface design and world rendering have different purposes and must be evaluated separately.

Priority: **geographical meaning → readability → visual harmony**. Consistency does not require giving every material the interface's accent color.

## 1. Control panels: reference, purpose and boundaries

The study viewport and grouped inspectors retain the earlier research-studio layout. The latest globe and settlement-game references add warm paper, compact information groups, indigo actions and brass selection markers. The held-map reference applies to the app opening only.

- Paper `#f3eddf`; panels `#fffaf0`; text `#373442`; secondary text `#7c746d`; rules `#e0d6c4`.
- Indigo `#665481` or Graphite `#4a4a4d` affects interface accents only; brass `#d1ad64` marks selected studies.
- Georgia serif for the brand and main study/card headings; system sans-serif for controls; sparse monospace for labels and aligned values.
- Rounded cards (8–14 px), subtle borders and low-opacity shadows. No decorative grain over text.
- Desktop: study library on the left, the world in the center, inspector on the right. Navigation becomes a row below 1000 px; controls follow the scene below 760 px.
- Visible focus, explicit selected states, real sliders, units, and English labels are required. Do not add decorative buttons without behavior.

**Boundary:** changing Interface accent must not recolor the earth, trees, oceans or diagnostic data.

## 2. World display: meaning first

The scene helps someone identify what exists and what changes. Preserve useful material distinctions:

- Water: recognizable blue `#327b9d`.
- Coast / exposed earth: sand `#c8ac72` and soil `#96734e`.
- Vegetation: meadow `#75934f` and deeper forest `#365d3d`.
- Rock: mineral gray-brown `#8a837a`.
- Highest terrain: pale snow-like material `#edece1`.

These are illustrative elevation/slope material rules, not measured land-cover data, ecological growth or a climate model. A mountain's geometry and lighting must also convey its shape. Do not rely on color alone, and do not flatten everything to a paper silhouette for visual consistency.

Coordinate the scene with the interface using restrained saturation, warm soil, neutral backgrounds and consistent light. Never remove blue water or green vegetation simply to match an accent.

**Boundary:** the interface reference must not override the semantic roles of these colors. Do not create water, vegetation or snow data merely to make an attractive composition.

### Natural illustration — October 7 baseline for planar studies

The owner's farm illustration informs restrained color and grounded objects. The miniature island informs readable relief and coastlines. The flooded-house illustration is a reference for water response, not permission to flood the default landscape or add unimplemented buildings.

- Water `#82b3c2`; shore `#ddd0a5`; meadow `#a2b77f`; forest `#648569`; rock `#a99b88`; pale summits `#f4f0df`.
- Height and slope select materials. Coherent warm light and cooler shaded faces explain volume without covering every surface in pen marks.
- Simulation map adds actual directional shadow mapping for terrain and instanced trees, plus gentle distance fog in the custom shader. Diagnostic colors remain unlit and unfogged.
- Explore water uses the terrain samples to vary shallow/deep color and a narrow shore treatment. A grazing-angle highlight suggests reflection; it is not a scene reflection or fluid solver. Sparse ripple marks remain static.
- Original planet and Noise laboratory share the material language. Their current scenes do not add the Simulation map's tree shadows or distance fog.
- Vegetation controls alter density, clustering and scale over deterministic candidates. Keep the 650-instance limit and suitability checks. The count reports placed trees; hidden analysis modes must label them hidden. No lifecycle or reproduction is implied.

The older Illustrated map treatment remains selectable for comparison. It preserves the earlier palette and pen language inside the new panel layout; the October checkpoint commit preserves the complete earlier app.

### Illustrated world treatment — September 17, third iteration

The supplied Mont-Blanc poster informs world rendering only. Borrow distinct material shapes, conifer silhouettes, indigo rock faces, warm pale summits and local pen marks. Its historical control-panel design is documented in the September log.

- Low ground / shore: ochre `#e5cb7e`; meadow `#a1af69`; forest `#42684d`.
- Rock faces: indigo `#565b99`, with directional shade and sparse hatching.
- High, less steep ground: warm white `#fff8e6`; this is an illustrative snow mask, not a snowfall simulation.
- Water: blue `#79afd0`, with short pale pen marks. Marks are static texture cues, never flow vectors or measured currents.
- Trees: stepped conifer geometry, with the same deterministic placements and bounded instance count.
- Narrow, slightly irregular elevation transitions and view-dependent ink rims improve separation. Terrain remains three-dimensional and follows the existing field.

The style must not import fictional routes, buildings, labels or glaciers into the simulation. Natural materials and illustrated materials intentionally use different visual thresholds; neither is a measured biome classification. The same terrain geometry, source samples and hydraulic arrays remain the comparison baseline.

## 3. Controls and rendering modes

The toolbar separates **World / Rendering** from **Panel accent**.

Default label: **Game illustration**. The planet and Living coast use the October 13 treatment described below; planar studies retain their prior materials. **Illustrated map · archive** preserves the earlier drawing treatment. **Natural materials** remains available for comparison. Optional **Materials + contours** and **Materials + stipple** add information or shading while retaining the material colors. Neither is a default monochrome replacement.

Contours follow actual height: 0.05 u radial on Original planet, 0.1 u in Noise laboratory, 2 u in Simulation map. Stipple is a screen-space shading overlay, not a point cloud or a particle system. Both preserve the current terrain and simulation.

The planet archive retains its sine terrain; Game illustration now uses seed-17 Perlin sampling with a scalar texture and fragment-level material thresholds. Noise laboratory is an explicitly labeled height study with grayscale source samples: its lowlands are not automatically water. Simulation map uses the shared noise stack and measured slopes. Groves still use deterministic height/slope/water placement rules.

## 4. Water and diagnostic boundaries

- Game-illustration planet: the surface radius is `base radius + 0.32 × max(sea level, field height)`. Per-pixel field height classifies land and water. The archived sine study retains a separate ocean shell at 1.01 × base radius.
- Explore water: a plane at the selected sea level, not a hydraulic-flow result.
- Erosion landscape water: a separate surface at ground height + simulated water depth. Depths below 0.015 u are hidden to suppress nearly dry films; this is a display threshold, not removal of water from the model.
- The erosion surface is a shallow height-field visualization, not a physically complete fluid mesh or an equilibrium lake surface. It can follow wet slopes during rainfall.
- Water analysis: fixed pale-to-blue scale from 0–1 u, with larger values saturated. It still measures water below the landscape display threshold.
- Slope analysis: fixed pale-to-forest scale from 0–60 degrees.
- Ground change: ochre erosion, neutral zero, teal deposition; saturation at ±0.5 u.

Analysis views are unlit and free of fog, decorative overlays, grove occlusion and water-surface occlusion. Numerical measurements accompany the scales. Changing interface styling or world overlays must not change these meanings or advance the solver.

## 5. Acceptance checks and future work

Review the panel and scene independently. First identify water, coast/soil, vegetation and rock without touching a menu; then assess whether the panel feels coherent and easy to operate. If one fails, revise that part without sacrificing the other.

Capture both stages in the learning record. Historical experiments stay visible but are labeled superseded or rejected where appropriate. The planned voxel tab should reuse the panel system while maintaining its own density, material and surface-normal semantics.

See [tutorial 07](docs/tutorials/07%20-%20A%20Consistent%20Visual%20Language%20for%20Procedural%20Worlds.md) and the third experiment in the [September 17 log](docs/tutorials/2026-09-17%20-%20Progress%20Log.md).

The October implementation and comparison method are explained in [tutorial 08](docs/tutorials/08%20-%20Nature%20Studio,%20Shadows%20and%20Tree%20Distribution.md).

## Connected-world rendering update — October 7

The supplied woodland game references guide world detail: dark branching silhouettes, clustered warm foliage, visible grass, stones and paths, soft shadow overlap and atmospheric depth. The reference settings panels inform the paper-like instrument; they do not dictate a monochrome world.

Living coast uses actual L-system branch geometry with bounded, overlapping broadleaf crown volumes and layered fir silhouettes. A three-step toon ramp defines foliage light; alpha-cutout leaf noise has been removed from this study. Smooth terrain normals and procedural surface variation support the form. Coastal water stays blue/teal with sand-colored shoreline foam. Autumn color is an explicit appearance parameter; it does not alter climate or advance growth.

Biome, moisture and temperature maps retain semantic legends and use unlit materials. Never grade a diagnostic map until its values become unreadable. Voxel slices use green for solid and cream for air; fluid dye uses a separate concentration palette. Preserve the same typography, cards and inspector spacing across all six studies.

The result is an implemented stylized prototype, not a claim of matching the reference games’ complete art production. Fine branch mechanics, full weather and photorealistic water are outside this release.


## October 13 — illustrated game world and the field map

The four owner-supplied references have separate roles: the campsite illustration informs tree silhouettes, the blue globe informs sea/land separation, the settlement game informs terrain readability and compact paper controls, and the held map informs the app opening. These are directional references, not imported assets or a claim of matching a commercial production.

- **World:** clear blue ocean, a narrow turquoise shelf, sandy coasts, green habitat, brown rock and pale snow. Classify the planet in the fragment shader from a 512 × 256 scalar field. Use broad light bands and a restrained lilac rim. No bloom, screen grain, or noisy underwater color patches. Radial relief is compressed to 32% for a readable spherical silhouette; classification retains the uncompressed values.
- **Vegetation:** L-system branching remains inspectable. Rounded canopy volumes distinguish broadleaf trees; layered cones distinguish firs. Shape and color are appearance choices, while identity, age, health, growth and reproduction stay in the ecology model. The fir silhouette is an illustrative crown around the grammar, not a species-specific botanical model.
- **Controls:** cream paper `#f3eddf`, warm panels `#fffaf0`, indigo `#665481`, brass `#d1ad64`. Keep legible sans-serif controls, serif headings, restrained corner radii and compact information groups across all research tabs. Diagnostic palettes retain their own scales.
- **App opening only:** a rendered eye-level forest, a folding paper map and six selectable field-study markers. Each marker names its parameters, a trial and the limits of the model. The guide illustration is deliberately labeled as a diagram, not a live map. Existing research links bypass the opening; the masthead can reopen it. Respect reduced motion and keyboard navigation.

The existing MP4 files are historical renders. The new map opening is not a video intro. Review the local art direction before replacing films or publishing.


### The Fieldwork Express / October 13

The app opening combines a flat illustrated map with dimensional scenery. Preserve cream stock, subtle creases, blue wave marks, an irregular sand-and-green island, indigo station stickers and a separate serif note card. Mountains, snow, rivers and forest symbols belong to the printed layer. The little train and railway have shallow 3D depth. Larger 3D woodland trees pass behind the paper at the edges of the frame. Use an almost face-on orthographic map camera; keep scenery behind the controls and captions. This supersedes the raised-terrain map and oval diorama. The flat-map treatment applies to the story guide; actual research worlds must retain readable landforms and diagnostic colors.

Station stickers are buttons: selection starts the matching narration and moves the train along the route. Show selection in both the numbered badge and the card. Provide keyboard focus, ordinary transport controls and reduced-motion behavior. The woodland follows the story clock, pauses with it, and is decorative scenery rather than simulated plant growth. Use Overcooked's world-map journey as an interaction reference, with original artwork and a course-specific route.

Keep station navigation and transport controls quiet. The story should begin with a question, show a consequence, and invite an experiment. Subtitles must remain readable over the scene. Detailed experiments keep their own diagnostic colors and expose live values; cinematic styling must not imply that independent models are physically coupled. Use large, clustered broadleaf crowns at the frame edges against a blue-grey clearing, with quiet green/ochre toon lighting and continuous depth motion along two roadside lanes. The map stays readable and stable as near crowns pass faster than distant ones. On phones, stack the map, complete note card and caption in one reading flow. The default cut is 2:56 with a 14-second opening. Use a warm synthetic elderly narrator, natural pauses and quiet ambience. The earlier ghost-like audition is superseded; the full short narration remains subject to owner listening review.


## November 3 — adding agents must preserve the world

The owner rejected the sparse circular Agents scene. New lesson work must extend the existing Living coast terrain, materials, vegetation, shoreline and atmosphere. Reuse its renderer and habitat samples. Do not replace the landscape with a flat demonstration floor. Characters should belong to the scale and colors of the existing forest. Keep the world visually dominant and put decisions and environment feedback in compact paper inspectors. The corrected Agents view is a local preview awaiting owner review.


## Sea otter coast — November 4, local prototype

The user supplied a painted otter-and-gull coastal illustration. The lead character is a sea otter. Use cream faces, rounded brown bodies, mint water, plum-gray rock shadows, mustard-olive marine vegetation and restrained peach reflections. Favor broad painted light shapes and subtle material texture while keeping depth and collision surfaces readable. This direction applies to the coastal animal study; keep the existing paper controls and preserve the original world geometry. The local prototype now uses these materials and rounded animals in a cropped inlet. Keep facial direction readable in a back-floating pose. Contact must be shown by nearby paws, never a long connector. Use gentle turns and continuous transitions between sleeping, waking and handling a stone. [Reference and scope](docs/tutorials/2026-11-04%20-%20Progress%20Log.md).

## Birthday Atlas / November 17 local exploration

Use warm paper, forest ink, muted sea-glass water and small golden birthday lights. Keep the globe geographically recognizable. Institution information belongs on a quiet invitation card; scene facts belong in a field notebook. Notes and photographs become the final visual artifact.

Illustration may simplify surfaces, but it must not replace anatomy or behavioral continuity. The new Sekiu has a skinned torso and tail, articulated flippers and shoulder–elbow–wrist chains. Hands share a held-object target; a meal begins after reaching and collecting prey, not by spawning food at the mouth. Official portraits remain distinct from the stylized character and retain attribution.


## November 17 — rejected shape study and revised animal direction

This supersedes the rounded procedural animal and deliberate low-polygon treatment for Sekiu. The owner rejected both the original model and the latest faceted revision: the face reads backward, vegetation is sparse, and motion feels robotic. Do not treat reduced polygon count as the art direction. The supplied game references call for clean silhouettes, coherent anatomy, intentional color regions, soft stylized shading, and a convincing inhabited coast. Use enough geometry to support shape and deformation.

The next character must be evaluated from front, side and three-quarter views before integration. Establish a clear muzzle/crown/neck orientation in both back-floating and prone swimming. Build deliberate animation poses, curved movement, acceleration, deceleration, overlap and stable paw contact. Do not substitute uniform translation plus sine-wave limb rotations for authored swimming. A successful build or rig test does not approve the visual result.

Blender 5.0.1 is available locally and its GLB exporter was verified. Community topology, sculpting, rigging/animation and game-export skills were installed from ProkStudio/skills. These are workflow instructions, not downloaded character assets. No replacement Blender character has been completed yet.


## November 17 — shore reference study, pending review

The small `?shorestudy=1` scene tests visible branch structure, irregular leaf sprays, a continuous meadow and a readable shallow-water edge. Use coherent leaf clusters rather than per-leaf color noise. Distinguish broadleaf and evergreen silhouettes. Keep foreground, middle ground and distant mountains legible through lighting and atmosphere. Seasonal variants preserve geography while adjusting foliage, ground color and sunlight together.

Foreground tree anchors may be composed deliberately; label the procedural branching and habitat-selected distribution accurately. The first study is not owner-approved, and its existing Sekiu model still needs a separate character review. Do not expand or claim reference fidelity solely because build checks pass.


## November 17 — forest-coast direction

The current Birthday Atlas uses the supplied forest-river reference: tall open trunks, layered conifer branches, blue distance, slate rocks, warm sand and reflective blue water. The whole-bay camera is lower than the earlier survey view. Trees grow only on sufficiently high sampled terrain; grass and kelp occupy different elevation bands. Preserve readable shoreline foam and animal silhouettes.

The globe keeps recognizable geography, seasonal snow and date confidence. Its ocean uses the same blue/teal family rather than forcing forest colors onto every biome. The interface and birthday card use warm ivory, navy/teal text and small ochre accents. Existing research laboratories and Pocket Island remain independent. This is a local art pass awaiting user review, not a claim of matching the reference game's asset quality.


## December 1 — Binding visual grammar for the sea-otter habitat

This section supersedes earlier soft pebble, uniformly grey-green and generic low-poly treatments **for Birthday Bay**. The user explicitly requested that the style persist across procedural parameter changes. Source references are the supplied Otterly Lost underwater/surface frames. Learn their form, painted light and spatial composition; do not copy their wrecks, clothing or decorative content.

1. **Rock silhouette first.** Use broad asymmetrical fractured planes, offset strata, recessed joins and wide tops. A rounded cylinder with lines painted on it fails. Bevels may soften a few corners, but dominant planes must remain readable. Multiple seeded forms share one geological language. Exposure changes ledge wear; the sun does not reshape geology.
2. **Marine silhouettes.** Long continuous curling blades, narrower current-exposed streamers and shorter broad understory forms. Avoid paired leaves on upright woody stems, identical three-prong fans, spears and origami corners. Holdfasts stay rooted; bending travels along the blade. Vary lengths within coherent patches, not uniform rows.
3. **Pigment identity.** Cream/ochre sand, slate/lilac rock, ochre kelp with restrained wine understory, cyan distant water. Keep broad two/three-value light shapes. Sparse directed marks describe a surface; grain, random spots and glossy gradients cannot substitute for structure.
4. **Parameter changes remain in this language.** Substrate/depth/slope/light gate vegetation; exposure and stable seed select shapes. Current changes bending and cadence. Biomass changes rooted blade extent. Day, season and weather alter illumination, mist and wetness while preserving material identity. Greater depth is not a uniform green overlay.
5. **Composition.** Keep a continuous curved sandy/open-water route. Large masses frame it and smaller growth remains subordinate. Preserve foreground/middle/distance separation. Following the otter favours a readable face and actual water contact; never spawn set dressing merely to fill space.
6. **Acceptance.** Inspect real renderer images at more than one parameter setting. Compare silhouettes, value grouping and empty space to the references. Build/tests establish function, not artistic approval. Do not claim style fidelity without user review.

`app/src/coastalArtDirection.ts` centralizes pigment and form families; `coastalRockForms.ts` generates the rock geometry. Existing tools, objects, birthday/postcard flow and aquarium/native-habitat distinction remain in scope. Do not add new scene content to disguise unresolved art direction.


### Habitat density clarification — December 1 audit

Sparse everywhere and dense everywhere are both rejected. Prefer coherent planted masses with a fuller interior, feathered margin and connected open water. Density is a local composition rule conditioned by substrate, light and flow, not a global object-count increase. Any screen-coverage percentages are artistic trial targets, not ecological measurements. Evaluate all four habitat views: do not infer successful visual zoning from code classifications or tests alone.


### Structural separation — supersedes the four-view composition template

Four cameras or palette variations do not count as four environments. Generate distinct bed morphology first: low-relief shallow sand, unequal reef terraces/crevices, deeper forest bowl with an upper canopy and open glade, and wavy soft-bottom meadow ridges. Exclude tall kelp from sandy provinces. Give each province a different height distribution and planting footprint; keep pigments and brush grammar shared. Province boundaries may blend, but the local structural identities must remain legible. Verify all four real views before reporting a change as visually complete. The arranged province topology is art-directed and must not be described as surveyed geography.


### Kelp morphology correction — December 1

A thin vertical stipe topped with a detached flower crown is rejected, even in the forest province. Use continuous basal ribbons with unequal length, reversing centreline bends, curled tips and soft folds. Short blades must narrow with their actual height; do not shrink a tall plant into broad round leaves. Keep root counts bounded and water routes open. Preserve this form grammar when depth or current changes; do not substitute leaf density for silhouette quality.
