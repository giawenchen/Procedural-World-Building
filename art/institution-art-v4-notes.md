# Institution paintings v4 — quieter surfaces, retained volume

The user accepted the direction of Seattle v3 and asked for less texture, closer brushwork/color grouping, and the remaining nine locations to match. This is the requested follow-through, not a record of final user approval.

## Art decisions

Keep substantial roof edges, recessed glazing, cast-shadow planes and recognizable exterior silhouettes. Reduce scratches, repeated small marks and noisy surface texture; group foliage into overlapping painted masses. Detail should concentrate around an entrance or architectural feature. The two supplied references remain the garden tram and the cozy shop, not a generic watercolor or icon preset.

Seattle was edited from its v3 candidate. The other nine were generated against both original references and the new Seattle v4 anchor, with silhouettes from `aquarium-reference-brief.md` and `zoo-reference-brief.md`. All images are artistic interpretations, not official institution illustrations or surveyed buildings. Cincinnati depicts the historic Elephant House; Fort Fisher and Toronto source-view caveats remain in the research briefs.

## Asset contract

All ten visible places use `app/public/birthday/institution-art-v4/<institution-id>.png`. The single mapping in `app/src/institutionArt.ts` supplies the map, selected-place card and Places collection. Old revisions are preserved. These are transparent **2D paintings** anchored in the 3D atlas, not newly modeled 3D buildings or evidence of procedural habitat generation.

Nine-image batch prompts and source paths are recorded in `institution-v4-batch-prompts.md`.

## Seattle provenance

Source candidate: `app/public/birthday/institution-art-v3/seattle-aquarium.png`.

Original style images:
- `/var/folders/hy/_xxj79111s1cdr64jxyc7tg80000gn/T/codex-clipboard-494394be-dd1b-4108-a54a-c470c3b927ca.png`
- `/var/folders/hy/_xxj79111s1cdr64jxyc7tg80000gn/T/codex-clipboard-c96790c6-e17e-47d8-8588-dd26a4753ed4.png`

Generated source: `/Users/dc/.codex/generated_images/01a06f2e-b0da-7c60-84a4-2c397313b56b/exec-70d29e95-f377-4fbf-904e-5968ae11d8f1.png`.

Exact edit prompt:

> Edit IMAGE 1, the Seattle Aquarium artwork the user accepted in direction. Images 2 and 3 are the original art-style references (garden tram and game shop). Preserve EXACT building silhouette, long proportions, raised arched parapet, oval medallion, roof thickness, recessed windows, entrance deck, camera, structural shadows and composition. The requested adjustment is LESS texture and closer painted color grouping, not less volume or a simplified icon. Remove approximately two thirds of the small scuffs, flecks, scratches, plaster noise and brush texture from the walls, roof, sand and timber. Paint these as mostly clean medium-sized color planes with only a few deliberate broken gouache edges and broad color deviations following the surface. Simplify foliage into larger overlapping brush masses with selective leaf dabs as in the garden-tram reference; keep branches, gaps and asymmetric silhouette. Preserve warm cream cornice, cedar brown front, plum side shadows, muted green-blue glass and slate roof. Window depth and cornice/railing cast shadows must remain readable. Retain selective detail only at entrance and window frames; remove the invented fossil skeleton from right front window, replace with quiet dark teal interior shadow. No diagonal highlight repeated on every surface. No homogeneous grain layer, no photoreal lighting, no new ornamental details, no extra lettering. Main surfaces should feel as calm as the shop reference, while the form retains the painterly game volume of this existing image. TRUE transparent background, no halo or outline. Keep 12% margin around complete prop.

## Procedural-world distinction

The new [code audit](../docs/planning/Native%20Habitat%20-%20Procedural%20Map%20Audit.md) separates the implemented atlas/season/ecology rules from the missing regional habitat generator, cross-view date/profile contract and spatial current field. This artwork pass does not implement those proposed systems.
