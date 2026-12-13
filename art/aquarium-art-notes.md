# Painted aquarium location art

Created November 30, 2026. User request (translated): redraw the aquarium buildings from their real exterior silhouettes using the attached garden-tram gouache and cozy-shop references. Keep the buildings recognizable and the painting style consistent.

## Delivered and integrated

Seven original PNG illustrations are saved in `app/public/birthday/aquarium-art/`. `app/src/institutionArt.ts` supplies these same files to the institution cards and inventory. On the North America map they are **camera-facing painted 2D markers anchored in the 3D world**, not newly modeled 3D architecture. Transparent contours replace the repeated cottage for these seven aquariums. The three zoo entries retain their earlier geometry because they were outside this art task.

The existing map selection and birthday label contract remains intact. The illustrations use their own painted lighting rather than being recolored by scene illumination. No other UI, scene, habitat, or ecology source file was edited by this art task.

## Research and source provenance

[Full exterior research brief](aquarium-reference-brief.md) records inspected photos, dates, attribution, documented facts, observations and uncertainty. Photographs informed silhouettes; no photograph was pasted into an asset or used as a downloaded texture. These are generated artistic interpretations, not official institution illustrations, architectural surveys, or current-visit guarantees. Signs were deliberately left blank; functional institution names remain in accessible UI text.

| Final file | Exterior retained | Source photograph / provenance |
| --- | --- | --- |
| `seattle-aquarium.png` | Historic Pier 59: arched false front, oval medallion, dark wood and pale yellow-green trim | [Official Pier 59 front](https://www.seattleaquarium.org/wp-content/uploads/2023/10/campus-pier59.jpg). Separate from the newer Ocean Pavilion. |
| `oregon-coast-aquarium.png` | Layered gray gables, raised roof monitor, blue triangular entrance face | [Official 2022 aerial](https://aquarium.org/wp-content/uploads/2022/07/2022.jpg); [2023 entrance, OCAQMarketing on Commons](https://commons.wikimedia.org/wiki/File:OCAq_Entrance.jpg). See brief for attribution limitations. |
| `monterey-bay-aquarium.png` | White cannery massing, factory glazing, three unequal silver stacks | [Official entrance photograph](https://d1v5k86lqgwnzg.cloudfront.net/assets/images/accessibility/entrance-TR21-0082-1.jpg); [official history](https://www.montereybayaquarium.org/about-us/about-the-aquarium/our-history). |
| `nc-aquarium-fort-fisher.png` | Low beige complex, paired hipped roofs and skylight strips | [Official aerial](https://e1.nmcdn.io/assets/ncas50th/wp-content/uploads/2026/02/Drone-Exterior-NCAFF-1-600x600.webp). Established pre-expansion building; not the future renovation. Fountain sculpture omitted in this simplified aerial interpretation. |
| `aquarium-of-the-pacific.png` | Blue biomorphic Pacific Visions volume beside cream wave-roof building | [Official entrance/fountain photograph, Tom Bonner](https://www.aquariumofpacific.org/images/pacificvisions/PV_Entrance_Fountain_900.jpg). |
| `georgia-aquarium.png` | Newer blue curved fascia, silver kinetic band and recessed entrance | [Facade manufacturer case study](https://extechinc.com/case-studies/ga-aquarium-kineticwall/). Uses the newer entrance description, not a hybrid of old and new facades. |
| `shedd-aquarium.png` | Pale neoclassical pediment, columns, recessed doors and broad stairs | [Official architectural history](https://www.sheddaquarium.org/about-shedd/vision/history); exact inspected direct photograph is recorded in the research brief. Small rear rotunda is an artistic simplification; its proportions are not surveyed. |

## Generation method and prompts

Used the built-in `image_gen` tool, `transparent_background: true`, one call per illustration. No Fal, Tripo, paid external generation workflow, or API-key CLI fallback was used. Images were generated from written architectural observations and the visible user style references; reference photos were not supplied as edit targets. Originals remain under `/Users/dc/.codex/generated_images/01a22d54-c2c4-7000-89ab-2a841f39ec0d/`.

Shared final prompt:

> Use case: stylized-concept. Individual TRANSPARENT cutout game-location architectural illustration. Broad, bold, sparse hand-painted gouache color planes, imperfect dry-brush edges like an indie-game concept painting of a garden tram and cozy shop. Simplified readable shapes and hand-painted brushwork, NOT highly detailed botanical watercolor. Matte ivory, ochre, muted teal, forest green and terracotta, cool plum shaded side, warm upper-left sunlight. 3/4 elevated isometric view, whole building in frame with roof and two walls, little irregular ground island, 10% transparent margins. Sparse organic native planting at edges. Absolutely NO TEXT or numerals or logos or people or UI, no generic cottage replacement. Avoid photorealistic details, fine repetitive hatching, shiny plastic, intricate flowers, heavy outlines.

Per-asset subject prompts:

- **Seattle:** Historic Pier 59. Tall nearly rectangular charcoal-brown timber front facade topped by a broad shallow arch-shaped false-front parapet, pale yellow-green trim following the crest and horizontal band. Empty oval medallion centered high up. Wide ground-level glazed doors/windows. Long low warehouse behind the high front; unobtrusive roof, not a peaked triangular front. Pier deck and pilings with turquoise water sliver, sparse conifers. No cathedral gable, tower, chimney or Ocean Pavilion.
- **Pacific:** Right-hand smoothly bulging asymmetric blue-teal opaque glass-clad biomorphic volume, rounded upper silhouette and dipping lower edge; irregular panels simplified into broad blue brushstrokes. Left original cream ribbed building with silver-gray wave roof and tall glazing. Glazed entry at connection. Stepped sandy plaza, shallow circular fountain, two sparse palms. No transparent aquarium tank, dome or cottage roof.
- **Fort Fisher:** Established pre-expansion low beige complex with paired faceted hipped roof masses, light silver-gray seams and rectangular blue skylight strips; tall blue-green gridded windows toward wooded courtyard; flat-roof side wings. Curved sandy path and uneven maritime evergreen trees/shrubs. No tower, castle, steeple, house or futuristic expansion.
- **Monterey:** White/off-white low industrial cannery blocks, shallow gray pitched roofs, dark gridded factory windows, three silver cylindrical exhaust stacks of unequal height over entrance. Recessed glass entrance between taller street-front block and low wing. Empty dark former sardine-sign panel. Waterfront deck/pilings, tiny turquoise water sliver, sparse Monterey cypress. No lighthouse or dome. Actual transparent alpha, no dark gradient or hazy halo.
- **Oregon:** Low interconnected gray buildings with layered pitched gabled roofs and raised narrow clerestory/roof monitor over main hall. Vertical gray siding, muted blue/teal trim, blue triangular entrance face with blank white circular medallion, dark rectangular windows and glass doors. Wood canopy underside, asymmetrical conifers and ferns. Broad low complex, not a cottage; no tower. Actual transparent alpha, no dark gradient or hazy halo.
- **Georgia:** Newer entrance interpretation, broad contemporary building with deep-blue curved fascia, long silver fish-scale kinetic band simplified into brush marks, light-gray base and recessed glass entrance. Dark-blue rear volume, curving plaza, sparse deciduous trees and grasses. No gables, dome, lighthouse, words or fish logo. Do not merge historical glass entrance with newer facade. Actual transparent alpha.
- **Shedd:** Pale ivory marble neoclassical aquarium, broad symmetrical temple-front facade, triangular pediment over tall fluted columns, low side wings, recessed dark-teal entry, shallow broad stairs. Restrained small roof rotunda, not giant blue dome. Irregular lakeside grass vignette, sparse deciduous tree and rocks. Matte gouache blocks, rough brush edges, blank frieze. Actual transparent alpha.

Generated source mapping:

| Asset | Original PNG filename |
| --- | --- |
| Seattle | `exec-0b45c4ef-708f-4fcb-a0b1-fb1db08cb810.png` |
| Oregon | `exec-89a037b9-3054-4ffc-869f-90e2a4daa935.png` |
| Monterey | `exec-07fbb89c-3d09-493d-8e71-e44b4bf2b520.png` |
| Fort Fisher | `exec-4f8c7a09-9438-431c-979d-efec170b316b.png` |
| Pacific | `exec-453f7367-11d2-4c4c-b9ee-6dfa2f64b8cd.png` |
| Georgia | `exec-3fff5d8d-9617-4b65-b984-265fb6ae8e52.png` |
| Shedd | `exec-c33973cd-b05e-4323-9a0d-b81c74fc9ee9.png` |

An initial Seattle gable-roof draft was rejected after the inspected official front photograph clarified the arched false front. That draft is not shipped or referenced.

## Verification and limits

- All seven generated outputs were visually inspected. Main architectural volumes are visible; some peripheral foliage/ground brushwork reaches the image boundary. No cropped main roof or entrance was observed. Final images retain their generated alpha; no automatic background replacement was applied.
- PNG alpha was inspected with Pillow, and transparent corners were checked. Several assets have softly painted semitransparent fringes; map sprites use a low alpha-test threshold to suppress faint edge haze.
- Browser at `http://127.0.0.1:5173/?birthdays=1&artproof=1`: opened Places and verified seven distinct painted thumbnails. The screenshot below is an actual browser capture. No matching before capture was made in this scoped art task.
- Full TypeScript check and scoped lint ran; final production build result is recorded below once complete.
- Painterly detail is finer and more architectural than the broadest color blocks in the user's tram reference. It is a coherent first integrated set, not a claim of exact visual equivalence.
- Map paintings face the camera and have no back or side geometry. They must not be described as modeled 3D buildings.

![Painted aquarium thumbnails in Places](../app/public/birthday/aquarium-art/places-proof.jpg)

Next visual experiment: review the seven silhouettes at final map size and simplify secondary window/plant detail while preserving the researched roofline and entrance.

Alpha inspection: all seven files are RGBA. Fully transparent pixels range from 25.0% (Seattle) to 37.1% (Pacific). Corner alpha is 0 except one Seattle corner and one Fort Fisher corner at 1/255 (effectively transparent). Architectural bodies are visible and not cut off; Oregon peripheral foliage reaches the top edge.

Map readability refinement: painted sprites retain their ground anchor but use render order 8 and disable depth testing, so nearby trees cannot hide the location illustration. Width is 1.7 map units before the existing map scale. This is deliberately a map-marker presentation, not physical geometry. Label positioning is handled by the main UI task.

Production verification: `npm run build` passed (TypeScript plus Vite, 160 modules). Existing unrelated warning: `birthdayPostcardArt.ts` is both statically and dynamically imported, so it is not split into a separate chunk. Scoped `oxlint` was run on `institutionArt.ts`. No commits, pushes or deployment were performed by this art task.
