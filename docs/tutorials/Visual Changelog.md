---
tags: [procedural-world-building, design, visual-changelog]
course: Procedural World Building (Cornell Tech)
created: 2026-09-08
---


## 026 — One change, two possibilities

**2026-10-20 · Desktop local review.** Eleven controlled comparisons now expose fixed conditions, applied values and model boundaries. Living coast adds a germination map and local seed checks. A dry seed waits; climate edits keep its identity and clock; rooting leads to continued growth and possible offspring.

![Before the rule controls](images/2026-10-20/06-before-rule-experiments.jpg)

![Matched rainfall comparison](images/2026-10-20/11-rain-desktop.jpg)

![Same seed after improving moisture](images/2026-10-20/10-same-seed-growing.jpg)

The overview baseline and seed close-up use different cameras. Only the two panels within the rainfall image are a matched A/B comparison. Full tests: 51 passed. Build passed; lint has one existing PocketIsland warning. Actual browser outcomes and the drought-to-germination sequence are recorded in [[2026-10-20 - Progress Log]]. See [[21 - One Change, Two Possibilities]] for presentation steps. Phone unchanged; no push or deployment.

## 023 — A woodland backdrop and collected discoveries

**2026-10-14 · Local review.** The opening keeps its paper island and now frames it with softly blurred, left-scrolling 2D woodland. Four animated postcards arrive with the narration: ground rises, rain follows the slopes, moisture creates habitat, and a seed becomes a forest. Pins and threads connect the pictures to their locations.

![The updated woodland and four collected postcards](images/2026-10-14/01-forest-postcard-opening.jpg)

These are explanatory illustrations, not screenshots of the simulations. The introduction remains 14 seconds and the complete journey remains 2:56. The existing MP4 has not been regenerated. Build, lint and all 30 simulation tests passed; playback, seeking and the transition into experiments were checked. No push. See [[2026-10-14 - Progress Log]] for the before/after images and learning notes.

# Visual Changelog

Every visual change to Planet Studio gets an entry here: a before/after pair, what changed, and why. Newest entries on top. Design direction lives in [STYLE-GUIDE](../../STYLE-GUIDE.md); this file is the evidence that we're actually moving toward it.

## 022 — A short journey through passing woodland

**2026-10-13 · Local review.** The default journey is 2:56 with a 14-second introduction, superseding the 8:19 edit. A concise seed story, continuous roadside parallax using the preferred layered crowns, rewritten warm synthetic narration, English captions and actual parameter comparisons lead to the rotating planet.

![Fourteen-second opening](images/2026-10-13/48-short-journey-opening.jpg)

The earlier framing is preserved in screenshot 47; screenshots 49 and 50 record the new scenery at two points in time. This is a presentation change, not a change to the underlying world models. Build, lint and 30 tests passed. Owner review remains pending; no push.

[Film and editing insights](18%20-%20A%20Three-Minute%20World%20-%20Editing%20for%20Clarity.md).

## 021 — Close woodland, complete evidence and a review film / October 13, 2026

**Owner requests, translated:** Keep the earlier large tree background, finish screenshots and checks, make the video, and soften the frightening grandfather audition. No push.

![Before: hybrid map and sparse foreground trees](images/2026-10-13/40-hybrid-map-life-final.jpg)

![After: layered close crowns around the printed map](images/2026-10-13/47-woodland-final-life.jpg)

Both show the Life stop at 1:36. The later view changes tree framing and lighting; the map and procedural-study rules remain separate. The mobile card now uses a continuous vertical flow, with its study button fully visible. All 29 chapter entries, keyboard navigation, pause, reduced motion, story-to-study transition and final stop were checked. These are targeted checks, not a full exhibition screening.

The 8:19 [local film](../exhibition/fieldwork-express-v4-review.mp4) includes the story, measured experiments, captions, quiet music and nature ambience. It retains the complete Daniel narration. A warmer 21-second audition replaces the rejected sample in the app; approval of the new voice is pending. See [[17 - The Fieldwork Express - A Narrated Journey]] for screenshots and verification limits.

## 020 — A sticker map in passing woodland / October 13, 2026

The new direction keeps the island as a flat paper illustration, with a dimensional seed train and larger 3D trees passing behind the sheet. Clickable station stickers lead to narrated chapters. Pausing holds the scenery and voice together.

A desktop interaction and visual spot check passed, followed by build, lint and 28 tests. The browser interruption initially left the after screenshot and mobile/keyboard checks pending. Entry 021 below resolves those items; images under entry 019 remain earlier raised-map checkpoints.

The 34-second elderly narrator audition remains available. The complete track still uses the previous voice. Local preview only; no commit or push.

See [[17 - The Fieldwork Express - A Narrated Journey]] for the layer choices and verification boundaries.

## 019 — Folded paper map and storyteller audition / October 13, 2026

**Owner request, translated and paraphrased:** Keep the earlier map illustration, preserve depth, and hear a short gentle elderly storyteller before replacing the whole voice.

The cream folded sheet, blue wave marks, irregular coast, indigo numbered stops and separate note card return. Raised mountains, firs and the train retain depth. The before frame is paused at 0:00 and the after frame at 0:28. Composition and camera also differ; these are interface checkpoints, not a controlled terrain trial.

![Before: railway diorama](images/2026-10-13/32-before-paper-map.jpg)

![After: raised folded field map](images/2026-10-13/33-folded-paper-map.jpg)

A new 34.08-second AI-generated elderly narrator audition is available in the app. The full narration still uses the previous voice; owner listening review is pending. Build, lint and 28 tests passed, with browser audio and responsive checks. Local preview only.

See [[17 - The Fieldwork Express - A Narrated Journey]] for the script, listening link, limits and next experiment.

## 018 — The Fieldwork Express / October 13, 2026

**Request, translated and paraphrased:** Turn the map into a narrated train story that continues into the detailed experiments.

Before: the visitor selected a static marker. After: a seed rides a small train through an animated map, then the player continues into real studies with changing parameter meters, A/B views and English narration/captions. Warm parchment, muted turquoise, eucalyptus and terracotta connect the story and the studio.

![Before: static opening map](images/2026-10-13/28-before-train-story.jpg)

![After: narrated railway story](images/2026-10-13/29-train-highlands.jpg)

These are interface checkpoints with different framing, not a controlled terrain comparison. Build/lint and 28 tests passed; browser checks covered playback, seeking, transition and studio handoff. The local male narrator is a synthetic preview; the requested expressive elderly voice is still a future quality pass. Existing MP4s remain unchanged. No push.

Details: [[17 - The Fieldwork Express - A Narrated Journey]].

## How to add an entry

1. **Before** — capture a screenshot *before* touching the code (or reuse the previous entry's "after").
2. Make the change.
3. **After** — capture again with the same size and camera angle so the diff is honest.
4. Drop both into `images/ui-style/` with descriptive names, add an entry below.

Repeatable capture command (dev server must be running):

```bash
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --enable-unsafe-swiftshader --screenshot="$HOME/Documents/GitHub/Procedural-World-Building/docs/tutorials/images/ui-style/NAME.png" --window-size=1456,827 --hide-scrollbars --virtual-time-budget=20000 http://localhost:5173
```

---

## 016 — Full course experiments and a planetary closing shot · 2026-10-13

**Request, translated:** fill the missing controlled experiments and course topics; finish with a rotating planet and flowing parameters.

![Before: the three-study exhibition](images/2026-10-13/12-before-course-film.jpg)
![After: recorded equal-step rainfall comparison](images/2026-10-13/13-v3-rain.jpg)
![After: linked visual planet finale](images/2026-10-13/19-v3-planet.jpg)

Revision 3 expands the film to 5:28 with 21 chapters, actual parameter values, matched comparisons, model measurements, camera orbits and a continuous 32-second globe ending. These screenshots compare presentation formats; each A/B study controls its own conditions. The globe uses shared seeded noise, radial ocean level, climate coloring and habitat points. Erosion, density and vector-field insets are labeled independent studies.

[Experiment tutorial and results](15%20-%20Controlled%20Experiments%20and%20the%20Planet%20Finale.md) · [Films](../exhibition/README.md). English documentation and local preview; owner review precedes publishing.

---

## 015 — Visible parameters and matched comparisons · 2026-10-13

**Request, translated:** show how the sliders change the world, rotate each step, and synchronize explanations with visible outcomes.

![Previous exhibition interface](images/2026-10-13/08-before-film-revision.jpg)
![Revised capture with tide comparison and live parameters](images/2026-10-13/09-film-v2-tide.jpg)

The comparison film adds animated parameter readouts, camera orbits, same-camera before/after frames and state-driven captions. These images compare presentation formats; the controlled state comparison is inside the film. The world materials remain unchanged.

[Updated tutorial](13%20-%20From%20Research%20Studio%20to%20Public%20Exhibition.md) · [Course coverage audit](14%20-%20Midterm%20Coverage%20Audit.md) · [Video preview files](../exhibition/README.md). Local preview awaiting owner review.

---

## 014 — A public entrance and a repeatable film · 2026-10-13

**Request, translated:** improve the exhibition experience before recording: a larger world view, simpler controls and three resettable demonstrations. Produce an English-captioned film with gentle ambient electronic music.

![Before: the research studio](images/2026-10-13/01-before-exhibition.jpg)
![After: the forest exhibition study](images/2026-10-13/07-exhibition-forest.jpg)

The exhibition is a separate entry point. It keeps the existing world materials and exposes tide, voxel carving and forest growth through short action sequences. Detailed rules remain available. The views above use different presentation modes and cameras; this is an interface comparison, not a controlled shader comparison.

The [new tutorial](13%20-%20From%20Research%20Studio%20to%20Public%20Exhibition.md) records presets and model boundaries. The [progress log](2026-10-13%20-%20Progress%20Log.md) records checks. A [78-second film](../exhibition/README.md) captures the real renderers with English captions; music and silent MP4 exports are available.

---

## 013 — Connected worlds and detailed woodland · 2026-10-07

**Request, translated:** make trails, reefs, biomes, tides, currents and the missing course systems demonstrable; add richer woodland and shader detail.

![Before: earlier geometric groves](images/2026-10-07/18-before-connected-systems.jpg)
![After: branching forest and terrain trail](images/2026-10-07/19-living-forest-detail.jpg)

Different studies and cameras: this is an implementation comparison, not a controlled shader A/B. New leaf silhouettes, grass, rocks, shadows and depth-aware water give the world detail while controls retain the paper/sage style. Diagnostic colors remain independent of atmosphere.

Three new studies cover connected coastal ecology, voxel CSG/meshing and vector-field/fluid experiments. [Tutorial 12](12%20-%20Connected%20Worlds%20-%20Coast,%20Caves%20and%20Living%20Forests.md) records measured tide, population, chunking and divergence trials, with model limitations. These systems remain bounded educational prototypes.

---

## 012 — Course checkpoint and tree-density comparison · 2026-10-07

**Request, translated:** save this version with screenshots and explanations, align the learning record with Sessions 3–7, and supplement the last three sessions' tutorials and insights.

![Sparse placement: 25 percent density, 62 trees](images/2026-10-07/15-density-25-step0.jpg)
![Denser placement: 75 percent density, 174 trees](images/2026-10-07/16-density-75-step0.jpg)

Same default field, camera, viewport and step zero; clustering 30%, size 1.00×. Restoring density 53% reproduced 125 trees. No solver step advanced. This is a distribution experiment with the existing controls, not new growth functionality.

The checkpoint includes the previously local Nature Studio redesign. The [new progress report](2026-10-07%20-%20Nature%20Studio%20Course%20Progress.md) connects each session to implemented features, parameters, experiments and explicit gaps. Tutorials 09–11 and a separate insights note were authored in the shared Obsidian folder. The earlier entry's local-only status records its state at that time.

---

## 011 — Nature Studio: a clearer instrument and a softer world · 2026-10-07

**Request, paraphrased:** implement the agreed world and panel references while keeping procedural detail readable.

![Before: illustrated atlas](images/2026-10-07/05-before-workbench.jpg)

![After: natural illustration and study inspectors](images/2026-10-07/06-natural-workbench.jpg)

The new shell groups study navigation, world display and controls. Natural illustration adds a restrained palette, actual Simulation map shadows and distance fog. Explore water gains depth-based coloring. The vegetation inspector exposes deterministic density, clustering, size and count. The previous drawing treatment remains selectable.

Same default field and camera, paused at step zero; both captures are 1320 × 960, but the new layout changes viewport width. Seven tests, build and lint passed. A 100-step browser check preserved measurements across material, accent and tree-density changes.

**Status:** local preview for owner review, not pushed in this iteration. See [tutorial 08](08%20-%20Nature%20Studio,%20Shadows%20and%20Tree%20Distribution.md) and Experiment 2 in the [October 7 log](2026-10-07%20-%20Progress%20Log.md).

---

## 010 — Illustrated world checkpoint · 2026-10-07

**Request, translated:** save the current visuals and progress before deciding how new course topics should affect the style.

![Current illustrated coast](images/2026-10-07/02-illustrated-coast.jpg)

This is a fresh capture of the retained design, not a new visual implementation. Four screenshots cover all three workspaces and both Simulation map perspectives. Build, lint and six regression tests passed. The proposed next study adds spatial cues while keeping readable material colors and the panel design.

See the [October 7 progress log](2026-10-07%20-%20Progress%20Log.md) for capture settings, limitations and the proposed next experiment.

---

## 009 — Mountains, trees and water get distinct drawing cues · 2026-09-17

**Request, translated:** try the supplied hand-drawn comic/cartographic reference because the material representations are still too weak.

![Natural materials, same paused field](images/2026-09-17/20-natural-material-comparison.jpg)

![Illustrated map, same field and camera](images/2026-09-17/21-illustrated-terrain.jpg)

The new default uses stepped conifers, ochre ground, green land cover, indigo rock faces, pale high terrain and local pen lines. Blue water remains tied to its actual surface or simulated depth. The control-panel design stays separate. Both captures share the same viewport, field, camera and step zero; the baseline here is the retained Natural materials mode captured after implementation.

**Status:** local preview awaiting owner review. Build, lint and six regression tests passed; style switching preserved the completed 100-step experiment. See Experiment 3 in the [September 17 log](2026-09-17%20-%20Progress%20Log.md) and section 7 of [tutorial 07](07%20-%20A%20Consistent%20Visual%20Language%20for%20Procedural%20Worlds.md).

---

## 008 — Readable world, quiet controls · 2026-09-17

**Owner correction:** the reference applies to control-panel design. The world must first preserve the meaning of water, land, vegetation and mountains.

![Before: material distinctions lost in the monochrome earth](images/2026-09-17/04-planet-after.jpg)

![After: blue ocean, warm coasts, vegetation and rock](images/2026-09-17/13-earth-materials.jpg)

Same default terrain and camera setup, frozen spin; slightly different viewport dimensions. Interface accent and scene rendering are now independent. Natural materials are the default, overlays retain their colors, and real hydraulic depth drives an additional water surface. The solver is unchanged.

**Status:** corrected local preview awaiting review. Entry 007's monochrome world direction was rejected; its restrained interface informed the revision. See Experiment 2 in the [September 17 log](2026-09-17%20-%20Progress%20Log.md) and the revised [tutorial 07](07%20-%20A%20Consistent%20Visual%20Language%20for%20Procedural%20Worlds.md).

---

## 007 — A shared procedural atlas · 2026-09-17

**Request, translated:** a refined, minimal style across all tabs, with coherent world colors and shaders that retain readable phenomena.

![Before: illustrated terrain with a dark frame](images/2026-09-17/03-simulation-before.jpg)

![After: warm paper and forest-ink contours](images/2026-09-17/06-simulation-after.jpg)

All three workspaces now share a visual system, including global Forest ink / Graphite palettes and Relief / Contours / Stipple rendering. Diagnostic views retain fixed scales and exclude fog. Both images use the default field at step zero; the layout and camera framing changed, so this is not a pixel-aligned comparison.

**Status:** implemented local preview, awaiting owner review. [September 17 log](2026-09-17%20-%20Progress%20Log.md) contains all three before/after pairs, actual checks and further trials. [Tutorial 07](07%20-%20A%20Consistent%20Visual%20Language%20for%20Procedural%20Worlds.md) explains the controls.

---

## 006 — Illustrated terrain, inspectable rules · 2026-09-10

**Request, translated:** change the style toward Lake and Nomada Studio's journey game while retaining procedural detail. Neva is the provisional interpretation of the second reference.

![Before: dark terrain study](images/2026-09-10/01-before.jpg)

![After: Lakeside palette and rule-based groves](images/2026-09-10/02-lakeside-after.jpg)

Same initial field and default camera, with a changed interface layout. Added two palettes, broad shader lighting bands, haze, terrain-filtered groves, slope diagnostics, and optional 2-unit height contours. The noise and erosion algorithms are unchanged.

**Status:** first implemented preview; owner review is still pending. [Today's progress log](2026-09-10%20-%20Progress%20Log.md) contains eight screenshots, actual checks, and current limitations.

---

## 005 — Noise and erosion playground · 2026-09-09

**Prompt:** “Make it more playful and interesting,” following requests for a noise-driven simulation map and hydraulic erosion.

**What changed:** shared noise layers feed a terrain window; rain painting, storms, single/batch steps, and original comparison make it possible to test a prediction. Smooth lighting and blended elevation colors soften the terrain. Water and Ground change views explain the state using explicit scales and measurements.

![Original ground preview](images/2026-09-09/00-original-preview.jpg)

*Original ground, viewed without resetting the stored experiment.*

![Current landscape at step 14](images/2026-09-09/01-landscape-step-14.jpg)

*Current ground at step 14, using the same camera. The difference is easier to inspect in a diagnostic view:*

![Ground change at step 14](images/2026-09-09/03-ground-change-step-14.jpg)

*Orange is erosion; teal is deposition. Color saturates at ±0.5 units.*

**Capture note:** these images compare original/current simulation states in the implemented UI. No pre-change screenshot of the earlier simulation UI was saved, so they should not be read as a UI redesign before/after pair. No steps were advanced during capture.

**Status:** implemented; build, lint, and four simulation tests pass. Export delivery and simulation persistence remain open. See the [September 9 progress log](2026-09-09%20-%20Progress%20Log.md) for all five images, readings, prompts, and the next experiment.

---

## 004 — Floating controls, full-bleed world · 2026-09-08

**Goal:** borrow the *feel* of editorial portfolio sites (subdivision.work was the reference) — thin rules, small type, big empty space, dim/bright hierarchy — **without** turning a tool into a poster. Every control stays visible, labelled, and easy to grab.

| Before (panel v2) | After (v3 floating) |
|---|---|
| ![solid sidebar, sand accent](images/ui-style/panel-v2-with-lowpoly-soft.png) | ![floating column over a full-bleed planet](images/ui-style/panel-v3-floating.png) |

**What changed (`App.tsx` markup + `App.css`):**

- The sidebar is gone as a *surface*. The planet is full-bleed; the controls float over it in a 300px column with only a faint left-to-right darkening so text stays legible over bright terrain
- One hairline across the top, wordmark left, course name right — the only "chrome" on the page
- Controls grouped **Terrain / Look / View** with hairline headers, and every row carries a small index `01…08` — the reference's "numbered list" feel, doing real work as a reading aid
- Rows rest at 50 % opacity and light up on hover/focus. That's the whole hierarchy system: no cards, no boxes
- Sliders are now hairlines (2px track, 10px sand thumb that grows on hover). Still a real `<input type=range>` — keyboard arrows work, focus ring is ocean-blue
- `<select>` → inline text choices (`UV sphere · Icosphere`), active one underlined in sand. Proper `role=radio`, large hit area
- Checkboxes → text switches with a dot indicator and an explicit On/Off word, `role=switch`
- Camera view offset nudges the planet ~150px right on desktop so the column never covers it
- Bottom-left status line: current look · topology · segments

**What I deliberately did *not* copy:** the giant centred title, corner year labels, hover-to-reveal lists. Those are for browsing eight projects, not for dragging a slider forty times.

> the reference is a gallery; mine is an instrument panel. what transfers is the *restraint* — one rule, one accent, one weight — not the layout. once I stopped trying to make it look like the screenshot and asked "what does the reference do to make things feel light?" the answer was mostly "remove backgrounds and dim what you're not touching". that's usable.

**Status:** ✅ kept. Next visual work goes back to the world (real noise → taller mountains → snow line, then atmosphere).

---

## 003 — Panel follows the world · 2026-09-08

**Goal:** B is the world's look now (see 002), so the panel gets a *small* restyle so the two stop feeling like different apps. Dark stays. Every panel colour is lifted from the shader palette.

| Before (old panel + B) | After (panel v2 + B) |
|---|---|
| ![old dark panel, purple accent, giant headline](images/ui-style/shading-lowpoly-soft.png) | ![panel v2: sand accent, quieter type, values inline](images/ui-style/panel-v2-with-lowpoly-soft.png) |

**What changed (`app/src/App.css` only):**

- Palette as CSS variables, taken from the scene: `--space` background, **`--sand #dcc27f`** as the *single* accent (the beach line colour → slider thumbs, checkboxes, eyebrow), `--ocean #4a86e6` only for keyboard focus rings
- Purple is gone — it was the one colour that existed nowhere in the world
- Headline 52px → 26px; the panel narrows 340 → 300px; *let the world lead*
- Slider values sit inline on the right with tabular numerals, so nothing jumps while dragging
- Selects and checkboxes get the same dark surface + hairline border instead of browser defaults

> the trick that made it click: pick the accent *from* the render, not from a palette site. the sand thumb next to the sand coastline — you don't notice it consciously, it just stops looking pasted-on.

**Status:** ✅ kept. This is the baseline for future entries.

---

## 002 — Stylized world shader, first pass · 2026-09-08

**Goal:** give the *world* its look before touching the panel again (lesson from 001). A custom `ShaderMaterial` replaces the default `MeshStandardMaterial` for land and ocean. Two flavours to choose between, selectable from a new **Shading** dropdown (or `?shading=lowpoly-hard` / `?shading=lowpoly-soft` in the URL).

| Standard (before) | A · Low-poly hard | B · Low-poly soft |
|---|---|---|
| ![default three.js shading](images/ui-style/shading-standard.png) | ![2-step cel, flat faces](images/ui-style/shading-lowpoly-hard.png) | ![4-step, softer bands](images/ui-style/shading-lowpoly-soft.png) |

**What the shader does (`app/src/App.tsx`):**

- **Flat shading** — the fragment shader rebuilds the face normal from screen-space derivatives (`dFdx`/`dFdy` of world position), so every triangle gets one colour. No geometry change needed.
- **Elevation colour bands** — sand → grass → forest → rock → snow, hard `step()` edges, driven by `length(position) - radius` normalised by the Elevation slider.
- **Toon lighting** — diffuse quantised into *N* steps: A = 2 steps, near-zero blend; B = 4 steps, wide `smoothstep` blend.
- **Coloured shadow** — the dark side is tinted blue-violet, the lit side warm, instead of black/white.
- **Rim light** — fresnel on the smooth normal; warm on land, cool on water. Reads well against black space and is the seed for a future atmosphere.
- Ocean uses the same shader with a flat blue albedo, 82% opacity.

Same camera, same seed, spin frozen (`&spin=0`) so the three are comparable.

**Observations:**

> the *shape* didn't change at all and it suddenly looks like a place. the sand line around every coast is doing a lot — it reads as "beach" instantly.
> A is punchier and more graphic; B keeps more of the roundness because the 4 light steps trace the sphere. the ocean in A shows visible facets (it's a 96×48 sphere being flat-shaded) — either a feature or the first thing to fix depending on which way we go.
> snow only shows on the very highest peaks right now. with real noise later the mountains will be taller and it should show up more.

**Status:** ✅ **B chosen** — now the default shading. A and Standard stay in the dropdown for comparison. Panel restyle to match: see 003.

---

## 001 — Editorial panel restyle · 2026-09-08

**Goal:** first pass at the [STYLE-GUIDE](../../STYLE-GUIDE.md) direction — *minimal editorial interface × stylized miniature world*. Panel only; the 3D scene is untouched.

| Before | After |
|---|---|
| ![dark sidebar, big headline, purple sliders](images/ui-style/panel-before.png) | ![cream editorial panel, terracotta accent](images/ui-style/panel-after-editorial-v1.png) |

**What changed (`app/src/App.css` only):**

- Dark navy sidebar (`#10101a`) → warm paper surface (`#f6f4ef`) with ink text (`#292823`)
- One deliberate accent: terracotta (`#b94f38`) for slider thumbs and the active checkbox
- The huge display-size "Planet Studio" headline stepped down to a quiet 28px — *let the world lead*
- Uppercase letter-spaced eyebrow → plain small text; added a hairline rule to separate intro from controls
- Slider values moved inline, right-aligned next to their labels

**Why:** the old panel competed with the planet — big type, saturated purple, same darkness as space. The new panel reads as "instrument", the canvas reads as "world".

> side note: the planet instantly looks MORE colorful next to the paper panel even though not a single scene value changed. contrast is doing all the work here.

**Verdict: ❌ rejected, reverted to the dark panel** (2026-09-08)

> looked at it next to the scene and… no. the paper panel is pretty on its own but it has nothing to do with the black low-poly space vibe behind it — it feels like a settings page from a different app got pasted onto my planet. and honestly the real problem isn't the panel at all: the *world* still looks like default three.js. I wanted a stylized world — shader-driven color and expressive light/shadow — and no amount of panel restyling gets me there.

**What I learned:**
- Don't restyle the UI before the world has its look. The panel should *follow* the scene, not lead it.
- "Minimal" doesn't have to mean light/paper. Dark + minimal + one accent that comes from the world's palette is the direction.
- Next visual entry must be scene-side: stylized shading first, panel second.

The rejected CSS is kept at `docs/analysis/rejected/panel-editorial-v1.css` for reference.

## 017 — Readable geography and an unfolding field map

**2026-10-13 · Local preview.** Crisp per-pixel coastlines replace the soft planet color field. Volumetric broadleaf and fir crowns replace leaf-card noise. Cream/indigo/brass controls frame the semantic world colors. The app-only opening introduces Sessions 3–7 through six linked studies; it is labeled as an illustrated guide, not a live terrain map.

![Illustrated globe](images/2026-10-13/24-illustrated-planet.jpg)

![Unfolding map and field-study notes](images/2026-10-13/21-field-map-intro.jpg)

[Changes, trials and limitations](16%20-%20A%20Readable%20World%20and%20an%20Unfolding%20Map.md). Existing videos preserved; publication awaits review.


## 024 — Pocket Island / October 14, 2026

An independent phone experience replaces the large research controls with three gestures: Breeze, Rain and Plant. The quiet paper header and muted coastal palette retain Fieldwork’s visual language. Actual wind, moisture and seed state connect interaction to learning. Desktop remains separate and offers only a QR invitation.

![Phone scene after breeze and rain, cropped above the controls](images/2026-10-14/04-pocket-island-phone.jpg)

[Live phone site](https://fieldwork-pocket-island.jc3785.chatgpt.site/) · [[19 - A World in Your Hands]] · [[2026-10-14 - Progress Log]]

Published with owner authorization. Browser, build and 37 model checks passed; physical sensor testing remains pending. GitHub was not pushed.


## 025 — A seed becomes an observer of its world

**October 20, 2026 · Local desktop preview.** Living coast adds Be a seed and Walk the forest. WASD changes airborne drift or walking, arrows/drag look around, Space pauses and Esc leaves. A successful tracked landing adds one actual plant; its viewpoint rises with growth. The phone remains independent.

![First-person seed flight](images/2026-10-20/02-seed-first-person.jpg)

![A rooted plant at 50 model seconds](images/2026-10-20/06-seed-grown-view.jpg)

The test run recorded one birth with background reproduction disabled. Water caused failure in a separate windy trial. These are development observations, not matched A/B comparisons. Close-range foliage and physical walking collisions still need refinement. Build and 45 tests passed; lint has one existing PocketIsland ref warning. The new [tutorial and course audit](20%20-%20A%20Seed%20Finds%20a%20Home.md) distinguishes working rules from future evolution, agents, culture and persistence. [Dated evidence](2026-10-20%20-%20Progress%20Log.md). No push or new deployment.


## October 21 — public midterm checkpoint

The latest desktop studies, seed lifecycle and documented experiments are now published independently of Pocket Island. [Publication checks and screenshot](2026-10-21%20-%20Progress%20Log.md). Rain A/B results were verified on the public page; no new disaster simulation is claimed.

## 022 — Agents in the field / November 3, 2026

A separate desktop Session 8 study makes individual needs, local perception, flock steering and ecosystem feedback visible around the living island. Click a bird to inspect its current finite state and reason; change vision and flock response; add a spill or visitor; trace rain from land into the creek; then compare cleanup with slower downstream recovery. Island, bird-follow and creek cameras support comparisons at different scales.

The UI uses a warm paper inspector and a soft, dimensional island. A small cause panel shows bird attention, plant dispersal, runoff and shoreline response together. The phone build remains an independent experience. [Session 8 tutorial](22%20-%20Session%208%20-%20Agents,%20Flocking%20and%20Ecosystems.md) documents the simplified model and proposes controlled experiments; those trials are not yet personal learning results.


## 023 — November 3: restore the world around the agents

The owner rejected the circular Agents scene. The corrected view uses the original Living coast renderer and adds terrain-aware birds, visitors and feedback. [Before](images/2026-11-03/03-rejected-agents.png) · [restored coast](images/2026-11-03/04-restored-living-coast.png) · [forest close-up](images/2026-11-03/05-bird-in-the-forest.png). Local preview, not yet published. See the day's progress log for model boundaries and checks.


## 024 — November 4: retire the birds, keep the coast

Removed the active bird population and related controls after the user's clipping report. The original landscape remains. [Before](images/2026-11-04/01-before-removing-birds.png) · [after](images/2026-11-04/02-coast-without-birds.png). The new sea otter and painterly coast direction is a proposal, not a completed visual update. [Evidence and next experiment](2026-11-04%20-%20Progress%20Log.md). Local only; no push.


## 025 — November 4: Otter Cove and small social stories

A local inlet now contains eight named sea otters with chestnut, honey and pale-face variants. Shared prey, companion rest and maternal care connect individual choices to one another. A visitor can wake a resting pair; they turn and can take paws again. Current, tide and grazer abundance connect the characters to the coast.

The first prototype was revised after the user reported reversed faces and magnetic movement. Corrected facial direction, compatible body clearance, gradual steering and removal of the connecting rod improve readability. [Earlier rejected close-up](images/2026-11-04/06-before-natural-motion.png) · [bay overview](images/2026-11-04/04-otter-cove.png) · [pair resting again](images/2026-11-04/05-otter-closeup.png).

[New tutorial](23%20-%20Otter%20Cove%20-%20Social%20Agents%20and%20Shared%20Habitat.md) explains the distinction between observed biology and authored social rules. Build, targeted lint and eight model checks passed. Local only; no push or deployment.


## 2026-11-04 — Below the kelp canopy

The follow camera now descends with an otter. Search, collection, shell handling and eating have distinct motions. Sleeping companions have closed eyelids, breathing and small Zzz marks.

![Searching under the kelp canopy, model time 5 s](images/2026-11-04/08-kelp-forest-foraging.png)

![Sleeping companions, model time 14 s](images/2026-11-04/10-sleeping-companions.png)

Default parameters; separate paused moments, not a controlled comparison. See [[23 - Otter Cove - Social Agents and Shared Habitat]] for settings, limitations and verification. Local review; no deployment.

## 2026-11-04 — A held shell, not a bouncing ball

Fixed an oversized food mesh caused by a scale overwrite. Paws now share the clam's lift/strike/hold path; small bites disappear at the mouth before chewing. Body surfaces and lighting are softer.

![Clam grip above the belly stone at 14 s](images/2026-11-04/13-clam-grip-and-stone.png)

![Opened shell and chewing at 19 s](images/2026-11-04/14-small-bites.png)

Actual default-setting captures of Sunny in a separate paused test tab. See Tutorial 23 for the bug explanation and animation limits. Local only.

## 2026-11-17 — Birthday Atlas / Sekiu

A new local birthday atlas links a seasonal Earth, researched institution dates, a companion bay, scene-aware photography and an exportable scrapbook. Sekiu uses a new skinned and articulated rig; the older study scenes remain separate.

![January birthday atlas](images/2026-11-17/02-birthday-atlas-january.jpg)

![A visitor's birthday scrapbook](images/2026-11-17/05-sekiu-birthday-card.jpg)

[Progress and verification](2026-11-17%20-%20Progress%20Log.md) · [Tutorial 24](24%20-%20Birthday%20Atlas%20-%20A%20World%20Worth%20Remembering.md). Local review only; no push or deployment.


## November 17 — rejected Sekiu shape study

The owner rejected the latest animal, sparse planting and mechanical motion. Cut rock shelves and quieter water were explored, but this is not an accepted art direction. The next pass will use a Blender character/animation workflow.

![Rejected local study](images/2026-11-17/13-rejected-sekiu-shape-study.jpg)

[Experiment, checks, and tooling status](2026-11-17%20-%20Progress%20Log.md). No push or deployment.


## November 17 — local Blender shape study

A free, static character study replaces faceted surfaces with shaped subdivision geometry. No animation or app integration yet; owner review pending.

![Actual Blender render](images/2026-11-17/14-blender-sekiu-three-quarter.png)


## November 17 — floating otter reference study v2

Unfinished, static Blender preview; prior study rejected. Continuous body geometry and simplified color regions tested. Not integrated or approved.

![Actual Blender study](images/2026-11-17/17-sekiu-reference-study-v2.png)


## November 17 — face orientation and proportions v3

Reoriented the face toward the camera and shortened the torso by 18 percent. Preserved smooth surfaces and the same floating camera. Static preview, awaiting review.

![Blender proportion study](images/2026-11-17/18-sekiu-face-proportions-v3.png)


## November 17 — park-map interaction UI

The birthday controls now follow the supplied country-park map: white header, grass field, pale key, dark green text plaques. Decorative marks and sticker icons were removed from the interface. The 3D habitat was not restyled in this pass.

![Atlas after the park-map restyle](images/2026-11-17/21-park-map-atlas.png)

![Lettered bay key](images/2026-11-17/23-park-map-key.png)


## November 17 — integrated bay, rejected visual direction

The revised Blender character was connected to a denser procedural bay with follow, coast and underwater views. The owner rejected the environment's reference fidelity; this is not an approved art direction. Tripo was investigated but not run.

![Rejected integrated bay](images/2026-11-17/20-sekiu-bay-world.png)

[Checks and limitations](2026-11-17%20-%20Progress%20Log.md). Local only; no push or deployment.


## November 17 — small procedural shore study

A separate local slice at `?shorestudy=1` adds branched woodland, clustered meadow grass, shallow-water shading and the existing articulated Sekiu. Seasons retain the same geography; wind is shared across vegetation, water and drift. Tide exposes and covers the actual shore. Reference fidelity is awaiting owner review.

![Autumn shore study](images/2026-11-17/22-shore-study-autumn.png)

![Same shore in winter](images/2026-11-17/23-shore-study-winter.png)

Build, targeted lint and seven focused tests passed. See [[25 - A Procedural Shore - Shape, Seasons and Shared Fields]] and [[2026-11-17 - Progress Log]] for controlled comparisons and limits. Local only.


## November 17 — waterline composition study

The owner rejected the dense bay and selected one underwater reference. A separate local view at `?baystudy=1` now tests a single fixed frame: turquoise negative space, a warm ochre island, dark submerged rock planes and a few broad foreground kelp ribbons. One existing otter provides scale. This is an art-direction blockout awaiting review, not a completed habitat or a new ecosystem simulation. The original bay is unchanged by this experiment.

![Fixed waterline composition, paused](images/2026-11-17/34-waterline-composition-study.jpg)

Production build and targeted lint passed. Pause was checked in the browser. No publication or paid asset generation.


## November 17 — waterline study gains depth

The same small scene now uses a low perspective camera, bounded orbit controls, shaped rock volumes, lit materials, shadows and distinct kelp depths. A screen-space water pass distorts the scene behind the surface with a depth guard for nearer silhouettes. The otter is larger and better lit. No additional scenery or animals were added.

![Low-angle waterline revision](images/2026-11-17/36-bay-perspective-volume.jpg)

![Parallax after a small drag while paused](images/2026-11-17/37-bay-parallax-check.jpg)

Build, targeted lint, browser loading, Pause and camera drag passed. Refraction and caustics are illustrative approximations. Reference fidelity remains under review; local only.


## November 17 — visible bottom and water contact

The owner still found the sea floor wall-like and the otter disconnected from the water. The same local study now has a receding, irregular rock face, a visible pale seabed and a smaller repositioned middle rock. Water tint is reduced; near-surface reflection, partial-body wet shading and broken contact ripples provide water cues. The surface shader, otter height and tilt now share the same wave function. Existing kelp roots sample the new seabed.

![Clear-water contact revision](images/2026-11-17/38-bay-clear-water-contact.jpg)

This remains a stylized visual study, not solved buoyancy or a validated optical simulation. No new animals, buildings or plants; no expansion of the original worlds.


## November 17 — a forest coast across the Birthday Atlas

The new direction extends across the seasonal globe, bay, underwater view and card UI: cool forest depth, open trunks, slate rocks, warm sand and quieter paper controls. Procedural conifers replace the earlier fragmented tree foliage. Surface reflections show actual scene silhouettes; underwater views retain a clear sand bed.

![Forest-coast preview](images/2026-11-17/40-forest-coast-after.jpg)

Build, nine relevant tests and focused scene lint passed. Browser checks covered coast, underwater, card rendering and January/June. Visual fidelity remains for owner review; no push or deployment. See the November 17 progress log for the baseline, additional captures and limitations.


Final closer view and matching waterline study:
![Beside Sekiu](images/2026-11-17/45-forest-beside-sekiu.jpg)
![Matching forest palette in the waterline study](images/2026-11-17/44-forest-waterline-study.jpg)


## November 18 — clear shoreline bands

The previous dense planting was rejected. This revision reserves sand between blue water and fine meadow grass, opens the conifer trunks, and frames the low coast view with a few large rocks. Sparse kelp is mainly discovered after diving. The fixed coast camera is now the initial view.

![Revised shoreline composition](images/2026-11-18/01-shore-bands.jpg)

See [[2026-11-18 - Progress Log]] for process captures, rules and checks. This is a local visual revision awaiting owner review, not a claim of reference-level finish.


## 2026-11-18 — A neck that turns, a body that follows

Birthday bay now uses a 14-joint otter with a distributed chest–neck–head bend. Turning starts with a glance, then a small tuck and roll, followed by a settling stroke. Resting, looking and eating change the eyelids, cheeks, ears and mouth. Both paws follow the held stone or shell.

![Sekiu holding a stone at the waterline](images/2026-11-18/16-sekiu-floating-grip.jpg)

![Sekiu returning with a clam underwater](images/2026-11-18/17-sekiu-underwater-swim.jpg)

The useful discovery was a naming mismatch: imported joint names had lost their dots, leaving several limbs undriven. The fix is verified against the actual exported model. Nine focused checks, build and lint pass. These are authored procedural gestures and approximate water contact, not a biological or fluid simulation. Next: compare the same action under two current strengths. See [[2026-11-18 - Progress Log]] and [[25 - A Procedural Shore - Shape, Seasons and Shared Fields]]. Saved locally; not pushed or deployed.


![Eyes fully closed after settling on the surface](images/2026-11-18/18-sekiu-resting-contact.jpg)

Final face check: the closed-eye shape flattens depth as well as height. Other eye expressions fade during a blink or sleep to prevent additive shapes from folding the lid backwards. This screenshot was captured after the rest transition settled. Final verification: 9 tests pass, build passes, and lint exits successfully with five existing warnings in BirthdayGlobe, BirthdayAtlas and PocketIsland; none are in the changed rig or habitat files.


## November 18 — A game interface around the world

The latest UI reference led to a compact ivory status strip, an ochre object tray, circular thumbnails rendered from the actual scene, and a contextual discovery card. The bay opens without a permanent information panel. Notebook and water controls appear only when requested. Atlas, bay and postcard now share this treatment.

![Game HUD and selected discovery](images/2026-11-18/24-game-hud-final.jpg)

![Seasonal atlas with a contextual institution card](images/2026-11-18/23-game-atlas.jpg)

This pass changes the interface, not the animal or habitat. Build passes. Browser checks covered month selection, visiting the bay, water sliders, capturing a clam photo, restoring an edited note, and downloading the card. Reference fidelity still needs the owner’s review. See [[2026-11-18 - Progress Log]] for the baseline and [[24 - Birthday Atlas - A World Worth Remembering]] for the design lesson. Saved locally; not pushed.


## November 18 — Reference colors and grounded discoveries

Corrected the birthday interface to neutral gray-white, sand gold and charcoal, following the supplied game screenshot. Green action buttons are removed. Fixed the crab’s rock-adjacent placement and blocked inspection angle, added grounded walking-leg tips, and replaced the urchin’s ten sparse spikes with 256 tapered spines.

![Crab after the placement and camera correction](images/2026-11-18/27-crab-clearance-after.jpg)

![Urchin silhouette and corrected interface colors](images/2026-11-18/28-urchin-dense-spines.jpg)

See [[2026-11-18 - Progress Log]] for before images, capture differences and checks. Build and seven relevant tests passed. Local preview only; visual approval is still pending.


## November 18 — A translucent field kit

The previous opaque white-and-gold cards were rejected. The new reference is a crafting-game inventory: translucent warm panels, white controls and unframed model previews. The bay now uses a two-part field kit with a compact selected-object pane and a six-object grid. The quick slots, notebook and water controls share the same treatment. This changes the interface only.

![Translucent field kit over the coast](images/2026-11-18/31-field-kit-coast.jpg)

Build passed. Checked object selection, notebook contents, current-slider keyboard adjustment and Escape dismissal; no browser errors were recorded. See [today’s progress](2026-11-18%20-%20Progress%20Log.md) for the matched before/after. Saved locally, not pushed.


## November 18 — One postcard for Sekiu

One card combines the existing photographs, notes and wish. Cream photo borders, tape, a handwritten heading and a small date stamp borrow the scrapbook reference’s material feeling. A compact translucent toolbar keeps the controls aligned with the bay. The card is a single image, not a book or an album.

![Postcard preview](images/2026-11-18/33-postcard-keepsake.jpg)

Build and birthday tests passed. PNG download and portrait toggle checked in the browser. The downloaded composition matches the preview. Local only.


## 2026-11-18 — Coastal light and weather

The bay now shares solar direction, cloud cover, mist, wind and surface wetness across its lighting and shaders. Warm lit faces retain cooler shadows; blue-green water reflects the sky and a directional sun highlight. Distant trees fade by distance, while rain darkens exposed surfaces. The same solar model changes sun height and day length with month.

![Clear afternoon](images/2026-11-18/35-shader-clear-afternoon.jpg)

![Golden hour at the same paused viewpoint](images/2026-11-18/36-shader-golden-hour.jpg)

These two images use the same paused scene and camera, changing solar hour from 15:00 to 19:00 in June. The reference goal is separated light, shadow and atmosphere, with readable water and animals. Existing geometry and the otter rig are unchanged.

Build and three environment tests passed. Browser inspection found no shader errors. The weather is illustrative, not a live feed, and lighting is not yet connected to kelp growth or prey availability. Underwater framing still needs work. Local preview only; no push or deployment.

See [[26 - Coastal Light - Shaders Weather and Time]] for controls, reference analysis, additional screenshots and model limits.

## 2026-11-19 — The Blender otter in Sekiu's bay

Sekiu and her two companions are now the otter authored in Blender: flat two-tone colour, a soft fur edge, a broken white line at the water. Nine hand-keyed clips replace the earlier rig's motion; the scene's observation steps and camera are unchanged.

![Before: the earlier otter](images/2026-11-19/06-bay-before-surface.jpg)

![After: the Blender otter](images/2026-11-19/08-bay-after-surface.jpg)

Both images show the same moment of the observation in Follow view. The before image includes the interface; the after image is the 3D view only, so the framing differs slightly.

All 115 tests pass. The observation was stepped through in the browser with no page errors. Seven clips are first passes not yet reviewed in motion by the user, the frame rate was not measured, and the other otter pages are not switched. Local preview only; no push or deployment. See [[2026-11-19 - Progress Log]].

## 2026-11-20 — A deeper Pacific Northwest shelf

The bay bed deepens away from shore. Eelgrass, bull kelp, tube sponges, soft branching accents, jellies and fish silhouettes sit in depth bands. Water and underwater fog shift toward teal cyan from the art reference.

![Before: shallow underwater view](images/2026-11-20/02-bay-before-underwater.jpg)

![After: dive through the kelp column](images/2026-11-20/05-bay-after-forage.jpg)

All 118 tests pass. The pink and blue accents are stylized, not tropical coral. Local preview only; no push or deployment. See [[2026-11-20 - Progress Log]].

## 2026-11-22 — Face brief, clam clearance, deeper red–grey–green shelf

The Blender otter face follows a pastel brief: tucked cream head, large nose, small close eyes. The carried and seabed clams stay clear of the face; the basin deepens further; reef accents use red branching forms, grey tubes and green kelp.

![Face after the rebuild](images/2026-11-22/01-otter-face-after.png)

![Dive with taller kelp](images/2026-11-22/05-bay-dive.jpg)

Depth and otter tests passed. Local preview only; no push or deployment. See [[2026-11-22 - Progress Log]].

## 2026-11-22 — Eyes restored beside the nose

The eyes had been buried under the nose and cream fur shells. They are clear dark beads beside the nose again, with a soft blue glint, matching the pastel face reference.

![Bay face with eyes](images/2026-11-22/07-bay-eyes-topdown.jpg)

Otter asset tests passed. Local preview only; no push or deployment. See [[2026-11-22 - Progress Log]].

## 2026-11-22 — Face and body remodel; all clips retuned

Cream face disk with eyes on the cream beside the nose; short tucked neck; every cove clip rekeyed for the new proportions and re-exported.

![Dry face confirmation](images/2026-11-22/08-face-dry-confirm.png)

![Rest body](images/2026-11-22/09-body-rest-confirm.png)

Otter clip and asset tests passed (12). Local only. See [[2026-11-22 - Progress Log]].

## 2026-11-28 — Otter head rebuilt from ten face angles

The Blender otter's head is now a broad faceted egg with a short blunt muzzle, two whisker pads, eyes on the front corners, ears behind them, and every dark mark laid onto the surface. A new study script renders the head from one camera per reference still.

![Front and side beside the model](images/2026-11-28/01-face-study-refs-01-02.png)

![Float still and rest pose](images/2026-11-28/06-float-ref-and-rest-pose.png)

Build, face study and all nine clips run. The bay file was not re-exported; the app is unchanged. See [[2026-11-28 - Progress Log]].

**Second pass, same day — fitted by measurement.** The owner pointed to the rear view, where the first pass had no separate lobe under the eye. The head is now a few rounded masses whose numbers are fitted to the ten stills: outlines read from the colours, marks from the dark shapes, one head and ten cameras adjusted together. Outlines agree to within 0.01–0.06 of half the skull's width.

![Rear view: still, first pass, fitted head](images/2026-11-28/14-rear-view-still-first-pass-fitted.png)

![Stills 7 and 8 beside the fitted model](images/2026-11-28/11-face-fit-refs-07-08.png)

![Float still and fitted rest pose](images/2026-11-28/15-float-ref-and-fitted-rest-pose.png)

Build, fit, face study and all nine clips run. The bay file was not re-exported; the app is unchanged. Awaiting the owner's review.

**Third pass, same day — eyes, body, flippers, skeleton.** The owner sent a face crop and a lower-body crop. The eyes are smaller with less black. The body is a pear; the hind legs no longer fold over the belly but trail behind in a V like flukes; the forelegs rest with the elbow at the waterline and the paw on the rock. The skeleton went from 37 to 49 bones, and every clip was re-posed. A new check measures, on every frame, whether paws, flippers or the rock pass into the head, trunk or each other.

![Rest pose before and after](images/2026-11-28/20-rest-pose-before-after.png)

![Float still beside idle frame 78](images/2026-11-28/25-float-ref-and-idle-frame-78.png)

![Skeleton from above and from the side](images/2026-11-28/24-skeleton-top-and-side.png)

Build, face study and all nine clips run; the check reports nothing passing through on any of 930 frames. The bay file was not re-exported; the app is unchanged. Awaiting the owner's review.

## 2026-11-29 — Otter eyes close as lids

Blinking and turning the head used to squash each eye into a thin line. The eye is now a low lens, and shutting swaps it for a short curved lid instead of scaling it flat. A squint only shortens the eye a little.

![Blink, before and after](images/2026-11-29/02-blink-before-after.png)

![Low angle: open, blink, blink with the head turned](images/2026-11-29/03-low-angle-open-blink-turned.png)

Build and all nine clips run; the clearance check still reports nothing passing through. The bay file was not re-exported. See [[2026-11-29 - Progress Log]].

## 2026-11-29 — No short blinks, small white eyeball

The short blinks are out of all nine clips. Longer closes stay: sleep, the flop, grooming, the roll, waking, and the chew squint. The white of each eye is a small ball in the upper part of the dark eye.

![Small white ball in the dark eye, from below](images/2026-11-29/06-small-white-eyeball.png)

![Idle frame 11, blink removed](images/2026-11-29/10-idle-frame-11-before-after.png)

All nine clips still clear the pass-through check, and the preview videos were written again. The bay file was not re-exported. See [[2026-11-29 - Progress Log]].

## 2026-11-30 — Soft teal water, charcoal coat, swim bubbles

Review water is soft teal with olive kelp ribbons. The otter coat is charcoal with a cream head and a soft pale belly. Foam at the waterline is softer. The Birthday Bay bed is a little deeper, underwater fog is closer, and submerged otters leave rising bubble trails.

![Rest pose before and after](images/2026-11-30/05-rest-before-after.png)

![Bay dive with bubbles](images/2026-11-30/04-bay-dive-bubbles-after.png)

All nine clips still clear. The bay `otter.glb` was not re-exported. See [[2026-11-30 - Progress Log]].

## November 30 — A bay with ecological consequences

The birthday invitation now leads into an illustrative wild habitat. Turbidity affects light, kelp and remaining food; otters forage and consume only on arrival. The panel preserves warm translucent game controls. Fixed-camera paired experiments expose the relationship. [Full explanation and limitations](27%20-%20From%20Aquarium%20to%20Wild%20Habitat.md).

![Clear-water ecology](images/2026-11-30/02-clear-water-ecology.jpg)

![Turbid-water ecology](images/2026-11-30/03-turbid-water-ecology.jpg)

## 2026-11-30 — Several sea-otter coat colours

Sekiu is warm brown. Four companions are light gray, warm brown, dark wet brown, and silver-gray. That is the living sea-otter range, simplified. See [[2026-11-30 - Progress Log]].

![Brown and light-gray otters in the bay](images/2026-11-30/06-bay-coat-colors.png)

## 2026-11-30 — Shared otter model, clips, and skeleton

The bay now loads the current otter: one skin, 47 deform bones, and the nine clips. The file does not assign a colour to any individual. See [[2026-11-30 - Progress Log]].

![Bay on the published mesh](images/2026-11-30/07-bay-published-otter.png)

### Researched aquarium silhouettes

Seven distinct aquarium paintings replace the repeated cottage in location cards and map markers. These are transparent camera-facing illustrations, not new 3D architecture. Three zoo models remain unchanged. [Sources and generation record](../../art/aquarium-art-notes.md).

![Aquarium collection in the existing translucent UI](images/2026-11-30/07-painted-aquarium-collection.jpg)


### Simplified painted identities — all ten locations

The previous detailed aquarium illustrations were rejected by the user. All ten North American locations now use simplified broad painted masses with sparse brushwork. Three zoo placeholders are replaced with researched landmark silhouettes. These remain 2D paintings in the map; user acceptance of the style is pending.

![All ten simplified locations](images/2026-11-30/09-simplified-ten-institutions.jpg)

[Before, checks and limits](2026-11-30%20-%20Progress%20Log.md#simplify-institution-paintings-and-close-coverage-gaps) · [Artwork provenance](../../art/institution-art-v2-notes.md). Local revision, not newly deployed.


### Follow-up: one Seattle volume study

The user judged the ten-location v2 set too simplified. A single Seattle v3 candidate restores structural depth and selective detail, using the original references without the rejected v2 style anchor. Nine other locations remain at v2; style acceptance is pending.

![Seattle revised volume](images/2026-11-30/11-seattle-volume-study.jpg)

[Prompt and limits](../../art/institution-art-v3-notes.md).


### Unified v4: quieter surfaces, all ten locations

The user accepted the Seattle volume direction and requested less texture. All ten institutions now share v4 artwork with broad matte planes, structural shadow and selective entrance detail. Map landmarks, selected cards and Places use the same mapping; all ten images loaded successfully. Final style acceptance remains pending.

![All ten v4 paintings in the app](images/2026-11-30/13-unified-ten-volume-paintings.jpg)

The artwork is a 2D invitation layer. The atlas still lacks a connected native-habitat generator: map date/profile transfer, seeded regional coast geometry and spatial flow remain proposed work. [Code audit and next implementation](../planning/Native%20Habitat%20-%20Procedural%20Map%20Audit.md) · [Artwork record](../../art/institution-art-v4-notes.md). Build passed. Local revision; not deployed.


### Procedural implementation: atlas to native coast

The next local revision now connects the map month and recorded sea-otter species to seeded Washington/California teaching coasts. Exposure changes generated shore/depth/substrate; one spatial flow field drives water, kelp and otter cost. The official Seattle camera plays inside the app. Atlas/Postcard navigation preserves the mounted experiment. The existing postcard remains intact; new photos carry habitat context.

![Official live camera embedded](images/2026-11-30/16-embedded-aquarium-observation.jpg)

![Generated exposed coast](images/2026-11-30/18-generated-exposed-coast.jpg)

The sheltered/exposed pair and verification are in [Tutorial 27](27%20-%20From%20Aquarium%20to%20Wild%20Habitat.md). Thirty-seven tests and production build passed. This is an illustrative world generator and ecology, not surveyed geography or a validated conservation model. Local only; not deployed.

### Underwater life follows the place

Kelp is no longer a scatter of thin clumps, and red or grey growth is no longer placed to satisfy a camera colour. Forest centres sit on rock with a water column and open water between them. Blades fill those stands and stop at sand. Eelgrass is shallow sand patches. Growth holds onto rock. Fish stay in the stands. Deep open sand can hold a jelly.

From the coast camera the stands now show as a low dark canopy. Open water between them stays empty. The water itself is still blue; the readable signal is the dark tips at the surface.

![Kelp canopies from the coast](images/2026-11-30/24-surface-kelp-canopy.png)

See [[2026-11-30 - Progress Log]]. Native-habitat tests passed. Local only; not deployed.

### Coat, short limbs, and face preview

A standing reference sheet guided a cream head and belly on deep chocolate fur, shorter thick paws, a flatter cream face with smaller eyes and a larger nose. Brush shells and clips were left alone. Preview stills only; the bay glb was not re-exported.

![Rest pose after the coat pass](images/2026-11-30/27-coat-limbs-face-after.png)

See [[2026-11-30 - Progress Log]].

### 2026-11-30 — Painted discoveries and underwater relief

Shared matte crab, hinged shell (including the held shell), and rounded stone; seeded sand-channel relief, separated kelp blades, denser ecology-urchin spines and distance-aware otter fog. Dive now frames the habitat. Before and after have different camera compositions, documented in the daily log.

![Descending sand channel](images/2026-11-30/habitat-depth-after.jpg)


### 2026-11-30 — Cream sand, layered cool rocks and ochre ribbon kelp

The grey-green material pass and terrestrial-looking paired blades were rejected. The correction preserves local pigments, uses broad painted illumination and sparse rock seams, and replaces the blades with thin twisting straps. Dive follows the otter through the waterline and scores sight lines for foliage and rock obstruction. No new objects were added. The procedural terrain, flow and ecology are retained.

![Actual surface view after the pigment correction](images/2026-11-30/kelp-material-surface-after.jpg)

See the latest daily-log entry for the baseline, capture differences, tests and remaining limits. Local only; not published.

![Final underwater material and silhouette check](images/2026-11-30/kelp-material-underwater-after.jpg)


### 2026-12-01 — Softer rocks, flexible kelp and connected swimming

Irregular rounded rock contours, broad painted patches, cupped kelp with delayed current bending and matching shadows. Bounded otter pitch and smooth turn banking accompany angled descent/ascent. Same scene content. [Checks and camera differences](2026-12-01%20-%20Progress%20Log.md). Local only.

![Actual underwater ascent](images/2026-12-01/soft-material-forage.jpg)


### 2026-12-01 — Directional strokes and real motion evidence

A second pass on the same habitat: tapered paint edges, broad folded kelp, articulated stroke timing, connected shelves and corrected held-clam proportions. [Actual runtime video](images/2026-12-01/habitat-motion-final.mp4). See the daily log for the initial camera obstruction, source-mesh limits and checks. Local only.

![Frame from the recording](images/2026-12-01/stroke-motion-final.jpg)


### 2026-12-01 — Otter face and smaller head from an illustrated reference (preview)

Measured on the owner's illustrated reference: the head is about 0.65 as wide as the body, the eyes are small upright ovals level with the top of the nose, and the face is nearly flat. The rig's head went from 0.79 to 0.64 of the body's width; eyes, nose, mouth and ears follow the measurements. Coat, limbs, fur and clip keys are unchanged. Preview only: the bay glb was not exported. See [the daily log](2026-12-01%20-%20Progress%20Log.md).

![Face: reference, before, after](images/2026-12-01/otter-face-reference-before-after.png)

![Game camera before and after](images/2026-12-01/otter-game-view-before-after.png)


### 2026-12-01 — Environment and props unified in the actual bay

Warm sand, cool ledges, ochre/rose kelp and rooted low meadows; softer grounded growth, matte crab/clam paint and a clearer otter silhouette. Existing types are redistributed through the shared terrain/substrate rules. [Real motion recording](images/2026-12-01/unified-habitat-motion.mp4). The baseline and capture differences are documented in the daily log. Local only.

![Actual underwater recording frame](images/2026-12-01/unified-underwater-after.jpg)


### 2026-12-01 — A coast to keep and change

Same-seed shape controls now connect to habitat observations and a paired twelve-day replay. Actual before/after captures become a birthday postcard. The live camera remains distinct from the illustrative wild habitat. [Checks and limits](2026-12-01%20-%20Progress%20Log.md#a-kept-coast--shape-ecology-and-a-birthday-postcard). Local only.

![Actual comparison postcard UI](images/2026-12-01/habitat-postcard-ui.jpg)


### 2026-12-01 — The painted otter in the bay

The new painted sea otter is fitted to the otter cove skeleton and plays its nine clips. The bay shows it in four coats, four otters at most. The earlier otter is kept; `?otter=classic` shows it. See [the daily log](2026-12-01%20-%20Progress%20Log.md). Local only.

![Before: follow view with the earlier otter](images/2026-12-01/painted-otter-before-underwater.png)

![Painted otter eating at the surface](images/2026-12-01/painted-otter-in-bay.png)


## December 1 — Depth-led pigments

Warm sand, slate/violet rock planes and folded ochre/wine kelp now separate more clearly. Plant suitability and underwater light depend on shared depth/substrate conditions; cameras expose distinct parts of the coast. [Checks and limits](2026-12-01%20-%20Progress%20Log.md#depth-led-pigments-and-readable-coastal-zones). Local only.

![Rock and ribbon kelp](images/2026-12-01/habitat-colour-reef-after.jpg)


## December 1 — Form before surface

Seeded fractured-rock forms replace the rounded barrel mesh; canopy, streamer and understory forms share a marine silhouette grammar. Explicit pigments and broad lighting remain consistent across parameter changes. [Verification and limitations](2026-12-01%20-%20Progress%20Log.md#a-visual-grammar-that-survives-parameter-changes).

![Actual geometry and shader preview](images/2026-12-01/form-language-noon.jpg)


## December 1 — Four readable underwater communities

The audit's blocked/sparse views now have shared generation and camera anchors: golden shallows, rock/kelp passage, wine-kelp channel and green sheltered meadow. Accepted-root targets and open routes replace sparse rejected scatter. [Actual four views and noon/afternoon evidence](2026-12-01%20-%20Progress%20Log.md#four-connected-communities--implementation-after-the-audit). Local only; reference-fidelity review remains open.

![Before: bank blocks the shallow view](images/2026-12-01/zone-audit-sand.jpg)
![After: golden meadow and open sand](images/2026-12-01/communities-sand.jpg)
![After: wine kelp passage](images/2026-12-01/communities-channel.jpg)


## December 1 — Distinct landforms before planting

The similar four-view compositions were rejected. Spatial provinces now alter bathymetry and substrate before vegetation: a shallow sand platform, asymmetric reef terraces, deep forest bowl and wavy meadow. Boundary rules keep tall kelp out of the sandy communities. [Actual views and limitations](2026-12-01%20-%20Progress%20Log.md#structural-provinces--four-environments-rather-than-four-viewpoints).

![Previous shared sand-and-kelp composition](images/2026-12-01/communities-sand.jpg)
![New open shallow platform](images/2026-12-01/provinces-sand.jpg)
![New forest interior](images/2026-12-01/provinces-channel.jpg)


## December 1 — Continuous marine blades

Detached crowns and woody stipes were rejected. Continuous curved ribbons, unequal lengths, softer folds and narrower short blades replace them, retaining rooted current response and open routes. [Evidence and checks](2026-12-01%20-%20Progress%20Log.md). Local only.

![Before: crowns on stems](images/2026-12-01/fronds-before.jpg)
![After: continuous curling ribbons](images/2026-12-01/fronds-after.jpg)


## December 1 — Otter contact correction

The active bay replaces small centre circles with height-aware animated-body envelopes, swept movement and render clearance. Tests cover both safe separation and continued feeding. [Progress log](2026-12-01%20-%20Progress%20Log.md). Local only.

![Actual bay after contact changes](images/2026-12-01/contacts-after.jpg)


## December 1 — Clean eye silhouettes

The eye/lid exchange is now exclusive across body-clip fades; a small fixed clearance prevents cheek fur from cutting into open dots. The normal app uses the same correction for companions.

![Open eyes](images/2026-12-01/eyes-open-after.jpg)
![Closed lids](images/2026-12-01/eyes-closed-after.jpg)


## December 1 — wider coast, visible seasons, habitat populations

Connected outer relief, overview/shelf-break views, clearer default visibility, clustered behaving fauna, seasonal tree structure and explicit snow are implemented locally. Painterly fidelity remains under review. [Evidence and caveats](2026-12-01%20-%20Progress%20Log.md#expanded-coast-living-populations-and-visible-seasons).

![Winter scenario](images/2026-12-01/ecosystem-winter-overview.jpg)
![Reef population](images/2026-12-01/ecosystem-reef-after.jpg)


## December 1 — one reef and contact-driven feeding

Local, focused refinement: irregular reef crowns, cool rock faces distinct from warm sand, reduced tip curl, real paw reach and deformed-body floor clearance. No new biome or species. Reference fidelity remains under review.

![Actual reef, afternoon](images/2026-12-01/reef-contact-after-afternoon.jpg)

[Recorded cycle and evidence](2026-12-01%20-%20Progress%20Log.md#one-reef-and-an-actual-feeding-cycle-review).

[Play the complete actual feeding cycle](images/2026-12-01/reef-contact-cycle.mp4).

![Stone holding after the meal](images/2026-12-01/reef-cycle-rest.jpg)


### December 1 — reef brushwork and continuous tool use

Refined the same reef's fractured crowns, wall pigment and ribbon roots. Tool and meal attachments are now separate; the visible sequence carries a shell upward, cracks it, eats, releases the shell, grooms and sleeps holding the stone. See [implementation and real captures](2026-12-01%20-%20Progress%20Log.md#separate-tool-and-shell-ownership-and-a-quieter-reef).

![Reef material separation](images/2026-12-01/reef-tool-environment-noon.png)
