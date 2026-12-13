# 2026-11-20 - Progress Log

## Deeper water, kelp forest, and depth-banded reef life

**Request (translated from the user's message):** "Make the water deeper so there can be coral, seagrass and a seaweed forest. Simulate the sea otter habitat near Seattle by shore distance and depth. The image shows species that only appear in deeper water. The water is too shallow now. Modelling and colour can follow the image I gave you."

**What changed.**

- Bathymetry moved into `app/src/birthdayBathymetry.ts`. Open water drops to about 4.8 m; the bed rises toward shore so land stays dry. The water shader's `bed()` function matches the same formula.
- Depth bands place flora by water column height: eelgrass and rockweed near shore, taller bull kelp with floats in the mid shelf, and deeper rock life farther out.
- Deeper accents follow the art reference palette: pink branching soft forms, light blue tube sponges, moon-jelly shapes, and small fish silhouettes. These are stylized cold-water accents, not a claim that tropical coral grows in Puget Sound.
- Water and underwater fog shift toward teal cyan from the reference. The Dive view sits mid-column so the kelp reads even while Sekiu floats.
- The observation path and discoveries stay the same; the clam now sits on the deeper basin floor.

**Why.** A flat 1.7 m bowl could not hold a kelp column or the layered look in the reference. Depth that grows with distance from shore gives each band a place without redesigning the journey.

**Art reference.**

![User art reference for depth, kelp and accent colour](images/2026-11-20/00-depth-art-reference.png)

**Before and after.**

![Before: coast view over the shallow bay](images/2026-11-20/01-bay-before-coast.jpg)

![Before: underwater view of the shallow bed](images/2026-11-20/02-bay-before-underwater.jpg)

![After: underwater mid-column with tall kelp](images/2026-11-20/03-bay-after-underwater.jpg)

![After: coast view with teal water](images/2026-11-20/04-bay-after-coast.jpg)

![After: dive through the kelp toward the basin](images/2026-11-20/05-bay-after-forage.jpg)

![After: reaching near the clam on the deeper floor](images/2026-11-20/06-bay-after-reach.jpg)

**Checks.**

- Prey height in the running bay is about −4.56; Sekiu's dive path reaches about −3.1 before ascent.
- `tests/birthday-habitat-depth.test.mjs` (3 tests): open basin deeper than 3.5 m; land banks stay dry; eelgrass and kelp bands exist.
- All 118 tests pass. `tsc -b` reports nothing.
- Browser: Dive view shows the kelp column; the observation still reaches the clam with no page errors.

**Limits.**

- This is an imagined Pacific Northwest shelf, not a survey of any real cove and not Sekiu's enclosure.
- Pink soft forms and tube sponges are art accents from the reference; they are not tropical reef coral.
- Pink and pale blue accents mute under the teal fog; they may need stronger local colour later.
- Coast view still reads mostly as a surface composition; depth is clearest underwater.
- Frame rate with the denser reef was not measured.
- Bubbles, current trails and interactive new discoveries were not added.

**Next experiment:** Punch the pink and sponge colours so they hold under water fog, or add one more mid-water accent the user names from the reference.

Local files only; no commit, push or deployment.
