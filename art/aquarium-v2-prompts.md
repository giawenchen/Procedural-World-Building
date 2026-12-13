# Aquarium v2 image prompts

Generated 2026-11-30 using the built-in image generation tool, one separate call per asset. Six calls ran independently in parallel. Original files copied unchanged; no cropping, recoloring or alpha editing.

Scope: six aquarium PNGs only. Seattle, three zoos and app integration belong to the main task. The Seattle image is a main-task-reviewed style anchor, not user-approved artwork.

## References supplied to every call

1. `/var/folders/hy/_xxj79111s1cdr64jxyc7tg80000gn/T/codex-clipboard-494394be-dd1b-4108-a54a-c470c3b927ca.png`
2. `/var/folders/hy/_xxj79111s1cdr64jxyc7tg80000gn/T/codex-clipboard-c96790c6-e17e-47d8-8588-dd26a4753ed4.png`
3. `/Users/dc/.codex/generated_images/01a06f2e-b0da-7c60-84a4-2c397313b56b/exec-bd8ed9c4-c445-4cbe-baf0-b1c87f7b535e.png`

Reference 1: garden-tram painting, broad irregular painted color masses. Reference 2: cozy-shop game screenshot, simplified architecture and restrained value groupings. Reference 3: simplified Seattle asset, consistent asset-scale brushwork and transparency target.

Architecture follows [the inspected exterior research brief](aquarium-reference-brief.md). These are intentionally simplified identity illustrations, not surveys or accurate floor plans. Fort Fisher uses its established pre-expansion silhouette; Georgia uses the newer blue/silver entrance, not the older glass landmark.

## Verification

All six generated images were visually inspected in tool output. They use broad roof/wall/window masses and sparse large brush marks; Monterey keeps three stacks, Oregon its gables and raised roof monitor, Georgia the curved blue/silver entry, Fort Fisher the paired hip roofs, Pacific the blue biomorphic volume and wave-roof neighbor, and Shedd the pediment and six-column front. All six files exist and decode as RGBA PNGs. Dimensions vary because the built-in tool controls its output canvas; no resizing was applied.

The tool previews for Oregon and Fort Fisher appear to show a soft colored surround. Read-only Pillow alpha inspection found that sampled surrounding pixels have alpha 0 despite nonzero RGB, including top-center samples at y=100. Do not infer an opaque halo from the preview alone. Main-task integration must inspect actual composited thumbnails before deciding whether an edge correction is needed. No visual app verification or code changes were performed in this asset-only subtask.

## Output records and exact prompts

### oregon-coast-aquarium

- Output: `../app/public/birthday/institution-art-v2/oregon-coast-aquarium.png`
- Generated source: `/Users/dc/.codex/generated_images/01a22d7e-6427-78e0-a493-a1fc3e9346ad/exec-1bbecd5e-d748-4030-bbca-974c7d422e75.png`

```text
Use case: stylized-concept. Create ONE transparent-background aquarium building asset for a cozy game map. Images 1 and 2 are the ORIGINAL PAINTING STYLE references; image 3 is the approved simplified Seattle building STYLE ANCHOR. Match image 3 in scale of brush strokes, simplicity and matte colors, and images 1-2 in chunky irregular painted masses. Change the architecture to the subject described below, do NOT reuse Seattle's arched facade. This asset displays only 110 pixels wide. Broad simple contiguous color masses, 6-8 muted colors total, two flat tones per material, just a FEW large scumbled brush strokes, imperfect painted silhouette. Elevated orthographic three-quarter view, front and RIGHT side visible. Compact complete building centered, 15% transparent margin on every side, tiny sandy grounding patch. Window glazing is large flat dark teal masses with at most one broad painted highlight. Sparse foliage in 2-3 irregular painted blobs per tree. TRUE TRANSPARENT background. No writing, no logos, no watermark. NO realistic architectural rendering, dense grain, woodgrain, tiny windows, window grids, tile patterns, tiny pilings, railings, ornament, brick pattern, realistic light, glow, halo, vignette, sky, photoreal reflections, elaborate landscaping or finely detailed foliage. Use sparse large brush marks, never noise texture everywhere. 
SUBJECT: Oregon Coast Aquarium: low, wide interconnected warm-gray buildings with two layered slate-gray gabled roof masses and a raised NARROW clerestory roof monitor above the main hall. The main front gable has a broad muted blue triangular sign face and one blank pale circular medallion. Below it just three broad dark teal window/door rectangles, teal trim, small ochre entrance door. Right wing steps down to a smaller gable. One dark green coastal conifer reduced to three asymmetrical flat lobes and two loose shrub dabs. Retain layered gables + raised narrow monitor + blue triangular face. No Seattle arch, no towers.
```

### monterey-bay-aquarium

- Output: `../app/public/birthday/institution-art-v2/monterey-bay-aquarium.png`
- Generated source: `/Users/dc/.codex/generated_images/01a22d7e-6427-78e0-a493-a1fc3e9346ad/exec-67de3f19-933d-447f-9b3f-eba51413f6fd.png`

```text
Use case: stylized-concept. Create ONE transparent-background aquarium building asset for a cozy game map. Images 1 and 2 are the ORIGINAL PAINTING STYLE references; image 3 is the approved simplified Seattle building STYLE ANCHOR. Match image 3 in scale of brush strokes, simplicity and matte colors, and images 1-2 in chunky irregular painted masses. Change the architecture to the subject described below, do NOT reuse Seattle's arched facade. This asset displays only 110 pixels wide. Broad simple contiguous color masses, 6-8 muted colors total, two flat tones per material, just a FEW large scumbled brush strokes, imperfect painted silhouette. Elevated orthographic three-quarter view, front and RIGHT side visible. Compact complete building centered, 15% transparent margin on every side, tiny sandy grounding patch. Window glazing is large flat dark teal masses with at most one broad painted highlight. Sparse foliage in 2-3 irregular painted blobs per tree. TRUE TRANSPARENT background. No writing, no logos, no watermark. NO realistic architectural rendering, dense grain, woodgrain, tiny windows, window grids, tile patterns, tiny pilings, railings, ornament, brick pattern, realistic light, glow, halo, vignette, sky, photoreal reflections, elaborate landscaping or finely detailed foliage. Use sparse large brush marks, never noise texture everywhere. 
SUBJECT: Monterey Bay Aquarium: off-white low industrial CANNERY blocks, shallow gray pitched roofs, THREE UNEQUAL-HEIGHT silver-gray cylindrical smoke stacks above the main block. Simple squared pale facade with one dark factory-window mass and a recessed teal entrance; low adjoining gabled wing to the right with a broad dark window rectangle. A blank dark small rectangular sardine-sign panel. One short muted sandy boardwalk slab beneath, just two broad brush strokes suggest the deck. Tiny blue-gray waterfront edge. Preserve cannery silhouette and THREE stacks, no lighthouse, no domes, no boats, no detailed pilings or railings.
```

### georgia-aquarium

- Output: `../app/public/birthday/institution-art-v2/georgia-aquarium.png`
- Generated source: `/Users/dc/.codex/generated_images/01a22d7e-6427-78e0-a493-a1fc3e9346ad/exec-889c8042-a7bc-4f3f-8831-bb0db52acc87.png`

```text
Use case: stylized-concept. Create ONE transparent-background aquarium building asset for a cozy game map. Images 1 and 2 are the ORIGINAL PAINTING STYLE references; image 3 is the approved simplified Seattle building STYLE ANCHOR. Match image 3 in scale of brush strokes, simplicity and matte colors, and images 1-2 in chunky irregular painted masses. Change the architecture to the subject described below, do NOT reuse Seattle's arched facade. This asset displays only 110 pixels wide. Broad simple contiguous color masses, 6-8 muted colors total, two flat tones per material, just a FEW large scumbled brush strokes, imperfect painted silhouette. Elevated orthographic three-quarter view, front and RIGHT side visible. Compact complete building centered, 15% transparent margin on every side, tiny sandy grounding patch. Window glazing is large flat dark teal masses with at most one broad painted highlight. Sparse foliage in 2-3 irregular painted blobs per tree. TRUE TRANSPARENT background. No writing, no logos, no watermark. NO realistic architectural rendering, dense grain, woodgrain, tiny windows, window grids, tile patterns, tiny pilings, railings, ornament, brick pattern, realistic light, glow, halo, vignette, sky, photoreal reflections, elaborate landscaping or finely detailed foliage. Use sparse large brush marks, never noise texture everywhere. 
SUBJECT: Georgia Aquarium NEWER ENTRY facade only: a compact low broad contemporary building with a deep muted-blue CURVED fascia across the front, a single pale silver curved kinetic band suggested by just TWO broad broken brush strokes underneath, recessed dark teal glazed entrance as two broad shapes, light cream side/base. The roof is a simple low gray mass, not an invented dramatic ship or tower. Warm-gray tiny plaza patch and two green shrub dabs. No lettering or fish-scale detail; preserve broad blue curved face and contrasting silver ribbon. Do not mix the historic tall glass G-logo facade into this newer entrance.
```

### nc-aquarium-fort-fisher

- Output: `../app/public/birthday/institution-art-v2/nc-aquarium-fort-fisher.png`
- Generated source: `/Users/dc/.codex/generated_images/01a22d7e-6427-78e0-a493-a1fc3e9346ad/exec-6188af56-eb68-42ee-a9fa-487a222e5d0e.png`

```text
Use case: stylized-concept. Create ONE transparent-background aquarium building asset for a cozy game map. Images 1 and 2 are the ORIGINAL PAINTING STYLE references; image 3 is the approved simplified Seattle building STYLE ANCHOR. Match image 3 in scale of brush strokes, simplicity and matte colors, and images 1-2 in chunky irregular painted masses. Change the architecture to the subject described below, do NOT reuse Seattle's arched facade. This asset displays only 110 pixels wide. Broad simple contiguous color masses, 6-8 muted colors total, two flat tones per material, just a FEW large scumbled brush strokes, imperfect painted silhouette. Elevated orthographic three-quarter view, front and RIGHT side visible. Compact complete building centered, 15% transparent margin on every side, tiny sandy grounding patch. Window glazing is large flat dark teal masses with at most one broad painted highlight. Sparse foliage in 2-3 irregular painted blobs per tree. TRUE TRANSPARENT background. No writing, no logos, no watermark. NO realistic architectural rendering, dense grain, woodgrain, tiny windows, window grids, tile patterns, tiny pilings, railings, ornament, brick pattern, realistic light, glow, halo, vignette, sky, photoreal reflections, elaborate landscaping or finely detailed foliage. Use sparse large brush marks, never noise texture everywhere. 
SUBJECT: North Carolina Aquarium at Fort Fisher, ESTABLISHED PRE-EXPANSION building: low sprawling pale sandy-beige complex compressed into TWO clearly faceted light silver-gray HIPPED roof masses, one larger and one smaller. One broad muted teal skylight strip on each roof, no grid. Broad green-teal window wall under front roof, a short recessed entry. A very simple low dark stone fountain block in front with just TWO small fish/reed silhouette strokes, not detailed sculpture. One small maritime green shrub mass beside the sandy patch. Important silhouette is paired pale angular hip roofs over low beige walls. No invented towers, no triangular sign front, no future expansion.
```

### aquarium-of-the-pacific

- Output: `../app/public/birthday/institution-art-v2/aquarium-of-the-pacific.png`
- Generated source: `/Users/dc/.codex/generated_images/01a22d7e-6427-78e0-a493-a1fc3e9346ad/exec-9047430a-605c-4845-ac3c-2a3bcaf8d052.png`

```text
Use case: stylized-concept. Create ONE transparent-background aquarium building asset for a cozy game map. Images 1 and 2 are the ORIGINAL PAINTING STYLE references; image 3 is the approved simplified Seattle building STYLE ANCHOR. Match image 3 in scale of brush strokes, simplicity and matte colors, and images 1-2 in chunky irregular painted masses. Change the architecture to the subject described below, do NOT reuse Seattle's arched facade. This asset displays only 110 pixels wide. Broad simple contiguous color masses, 6-8 muted colors total, two flat tones per material, just a FEW large scumbled brush strokes, imperfect painted silhouette. Elevated orthographic three-quarter view, front and RIGHT side visible. Compact complete building centered, 15% transparent margin on every side, tiny sandy grounding patch. Window glazing is large flat dark teal masses with at most one broad painted highlight. Sparse foliage in 2-3 irregular painted blobs per tree. TRUE TRANSPARENT background. No writing, no logos, no watermark. NO realistic architectural rendering, dense grain, woodgrain, tiny windows, window grids, tile patterns, tiny pilings, railings, ornament, brick pattern, realistic light, glow, halo, vignette, sky, photoreal reflections, elaborate landscaping or finely detailed foliage. Use sparse large brush marks, never noise texture everywhere. 
SUBJECT: Aquarium of the Pacific, Pacific Visions entrance: distinctive asymmetrical BULGING muted turquoise-blue BIOMORPHIC volume on the RIGHT with rounded upper silhouette and a dipped lower edge above pale base; render blue volume as TWO large flat curved painted color masses, NO panels or grid. On the LEFT, a low cream original-building wing with gently UNDULATING pale gray wave roof and a dark teal glazed connection/entry. Tiny sand-colored plaza with ONE small flat oval blue-gray fountain patch. Blue volume must read as opaque architecture, NOT transparent fish tank or dome. No fish, no boats, no towers, no excessive curves; simple architectural identity.
```

### shedd-aquarium

- Output: `../app/public/birthday/institution-art-v2/shedd-aquarium.png`
- Generated source: `/Users/dc/.codex/generated_images/01a22d7e-6427-78e0-a493-a1fc3e9346ad/exec-3a040960-3970-40e1-9a9d-037f27cc86eb.png`

```text
Use case: stylized-concept. Create ONE transparent-background aquarium building asset for a cozy game map. Images 1 and 2 are the ORIGINAL PAINTING STYLE references; image 3 is the approved simplified Seattle building STYLE ANCHOR. Match image 3 in scale of brush strokes, simplicity and matte colors, and images 1-2 in chunky irregular painted masses. Change the architecture to the subject described below, do NOT reuse Seattle's arched facade. This asset displays only 110 pixels wide. Broad simple contiguous color masses, 6-8 muted colors total, two flat tones per material, just a FEW large scumbled brush strokes, imperfect painted silhouette. Elevated orthographic three-quarter view, front and RIGHT side visible. Compact complete building centered, 15% transparent margin on every side, tiny sandy grounding patch. Window glazing is large flat dark teal masses with at most one broad painted highlight. Sparse foliage in 2-3 irregular painted blobs per tree. TRUE TRANSPARENT background. No writing, no logos, no watermark. NO realistic architectural rendering, dense grain, woodgrain, tiny windows, window grids, tile patterns, tiny pilings, railings, ornament, brick pattern, realistic light, glow, halo, vignette, sky, photoreal reflections, elaborate landscaping or finely detailed foliage. Use sparse large brush marks, never noise texture everywhere. 
SUBJECT: Shedd Aquarium classic temple front: compact pale warm-cream neoclassical building with a broad triangular PEDIMENT over a deep dark muted teal recessed portico. SIX chunky cream columns, each a single brush shape, no fluting/capitals/ornamental details. Broad front staircase rendered as only THREE flat pale taupe bands. Low side mass recedes to the RIGHT with only two dark rectangular window masses. Very small low slate-gray dome peeks behind roof, no elaborate finial. Tiny sandy ground patch and two subdued green shrub dabs. Architecture must feel painted and deliberately simplified, not miniature architectural precision. No lettering or banners.
```

