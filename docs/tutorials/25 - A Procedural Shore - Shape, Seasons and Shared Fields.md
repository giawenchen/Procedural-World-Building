# A Procedural Shore: Shape, Seasons and Shared Fields

November 17, 2026 · Local visual study · Reference fidelity awaiting review

Open [the shore study](http://127.0.0.1:5173/?shorestudy=1). This small scene tests whether one set of world rules can support a composed, readable environment. It is separate from the Birthday Atlas journey.

![Autumn shore](images/2026-11-17/22-shore-study-autumn.png)

## 1. Read the reference before adding detail

The autumn reference has layered vegetation: a continuous meadow, lower shrubs, branched broadleaf trees and darker evergreens. Its effect depends on silhouette, density, light and distance together. Adding more objects does not automatically reproduce that relationship.

In this study, trees contain tapered branches and many curved leaf sprays. Foreground tree anchors are composed deliberately. Seeded variation changes branch directions, leaf clusters and background placement. This is recursive branching, not a demonstrated string-rewriting L-system.

## 2. Let the ground select the plants

A shared function returns terrain height at each horizontal position. Finite differences estimate slope. Grass candidates survive above height 0.22 with slope below 0.65; tree candidates need height above 0.68 and slope below 0.48. Kelp candidates need water depth between 0.65 and 2.5 scene units. Spatial masks group grasses and flowers instead of scattering everything uniformly. These are chosen design thresholds, not measured ecological tolerances.

The renderer and water shader use the same terrain shape. This makes the water-depth color and shoreline refer to the actual shore.

## 3. Compare seasons without changing the place

Pause, choose The shore, and press Reset the same shore. Keep tide at 0 and wind at 0.45. Switch Autumn, Winter and Spring. The land, tree positions and camera remain the same. Leaf amount, foliage color, grass color, flower visibility, sky and sunlight change. Evergreens stay green. Winter does not yet accumulate snow.

![Winter at the same location](images/2026-11-17/23-shore-study-winter.png)

![Spring at the same location](images/2026-11-17/24-shore-study-spring.png)

## 4. Change the water, not the terrain

In Autumn, move Tide from -0.35 to +0.45. Watch the same rocks and sand become exposed or submerged. Sekiu follows the water height. This is a controlled water-level experiment, not an astronomical tide forecast or erosion simulation. Plant placement remains fixed during this short experiment; drowning and regrowth are not modeled.

![Low tide](images/2026-11-17/25-shore-study-low-tide.png)

![High tide](images/2026-11-17/26-shore-study-high-tide.png)

## 5. One wind field, several visible effects

Resume. Compare wind 0 with 1.5. A spatial gust function drives leaf and grass deformation, water waves and damped otter drift. The organism and scenery share a changing condition. Drift remains inside a bounded, sufficiently deep part of the bay. This is an illustrative coupling, not a validated ocean-current model.

Choose Beside Sekiu for the close camera. The existing articulated model supplies floating motion and blinking; this route does not add new foraging behavior.

![Close camera](images/2026-11-17/27-shore-study-sekiu-close.png)

## Course connections

| Topic | What this slice demonstrates | What it does not establish |
| --- | --- | --- |
| Maps and shaders | Shared height field, slope, depth color and material grain | A surveyed real coastline |
| Biomes | Habitat thresholds and clustered placement | A complete climate or succession model |
| Vector fields | Shared wind response across plants, water and otter | Computational fluid dynamics |
| Procedural vegetation | Recursive branches, instanced foliage and seeded distribution | Full L-system growth or population dynamics |
| Agents | Water-aware, damped floating movement | New feeding or social decision rules |

## Evidence and next step

Production build, targeted lint and seven focused tests passed. Browser inspection covered the season controls, tide limits, both cameras, pause/resume and reset, with no console errors returned. No frame-rate benchmark was performed. Screenshots show the running app, not generated concept art.

The next decision is visual: compare tree silhouettes, meadow density, shoreline clarity and light with the supplied reference before expanding. The character still needs its own visual and animation review.


## Class 10 follow-up — making a body belong in the water

November 18, 2026. This experiment is in the Birthday Atlas bay (`?birthdays=1&bay=1`), not the separate shore or otter-cove study.

The [Class 10 deck](https://www.figma.com/deck/8WMU4m21AqR9qvieLyVkvQ/PWB---Class-10?node-id=18008-90) connects body morphology, anatomy, locomotion and procedural animation. The reviewed architecture and morphology slides show why proportions and joint placement affect what a creature can do. A cute silhouette alone does not make a convincing creature.

### Try the same short observation

1. Open the bay, choose Follow, then Find Sekiu. Replay the observation. Notice how the body sits partly below the water while the face and hands stay readable.
2. Watch the stone. The two palm anchors determine its position; the stone does not follow an unrelated animation.
3. Watch grooming and looking around. The chest, neck base, neck and head share the bend. Cheek-reaching uses the same palm anchors. Facial shape changes distinguish relaxed eyes, attention and small chewing movements.
4. Watch the turn into swimming: the head leads, the paws tuck, the body rolls, and the feet brace before steady strokes resume. Swimming and diving share the same prone pose, so a mode change does not trigger another roll.
5. Follow the dive and return. Underwater framing moves gradually toward the face, choosing the more open side of the bay. Pause to inspect contact instead of judging only the silhouette.

### What this exposed

The earlier asset contained joints, but its imported names did not match the animation lookups: `Arm.L` became `ArmL`. Counting bones was not enough. A regression test now loads the actual GLB and checks that the wrists, feet, neck and tail really move.

The neck now has three articulated sections after the chest, with blended skin weights. Relaxed, alert and chewing shapes deform the model itself. These are authored expressions and timed gestures, not inferred emotions. The turn is a staged procedural animation, not a rigid 180-degree rotation alone.

![Floating and holding the stone](images/2026-11-18/16-sekiu-floating-grip.jpg)

Water contact uses scene depth and the actual water height. Motion history produces trailing wakes that fade after stopping. This is an illustrative renderer and character controller, not a hydrodynamic or biological model. The game reference remains an art target; this pass does not establish game-level animation quality.

Next experiment: replay at two current strengths with the same tide and camera, and compare drifting, stroke timing and wake length. Keep anatomy and environment unchanged during that comparison.
