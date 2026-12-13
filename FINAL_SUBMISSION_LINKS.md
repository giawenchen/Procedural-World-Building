# Final submission

## Public links

- Main studio: <https://procedural-world-building.vercel.app/>
- Birthday Atlas: <https://procedural-world-building.vercel.app/?birthdays=1>
- Compare Experiments: <https://procedural-world-building.vercel.app/?experiments=1>
- Exhibition: <https://procedural-world-building.vercel.app/?exhibition=1>
- Living Coast: <https://procedural-world-building.vercel.app/?workspace=living&spin=0>
- Procedural Shore Study: <https://procedural-world-building.vercel.app/?shorestudy=1>
- Bay / Waterline Study: <https://procedural-world-building.vercel.app/?baystudy=1>
- Agents and Ecosystems: <https://procedural-world-building.vercel.app/?agents=1>
- Course Film: <https://procedural-world-building.vercel.app/?atlasfilm=1>
- GitHub repository: <https://github.com/giawenchen/Procedural-World-Building>

## Table of contents

1. [What to open](#what-to-open)
2. [Procedural content](#procedural-content)
3. [Images and diagrams](#images-and-diagrams)
4. [Debug layers](#debug-layers)
5. [Disclosure](#disclosure)
6. [Learning journey](#learning-journey)

## What to open

Each link opens a different playable route. The Birthday Atlas is the narrative habitat journey; Compare Experiments exposes controlled procedural comparisons; Exhibition is the short presentation route; Living Coast exposes biomes, tides and life; Shore Study and Bay Study focus on waterline, seasonal vegetation and underwater depth; Agents exposes the ecosystem simulation; and Course Film provides the guided overview. These routes share the same seeded world systems while exposing different views of the project.

## Procedural content

The project is not a collection of hand-placed screenshots. A seed is passed through the bay generator to produce connected terrain, shoreline, substrate, water depth, current, kelp sites, rocks and habitat zones. The output is then filtered by light, depth, turbidity, season and tide before organisms are placed.

Key parameters include:

- `seed`, region and bay-shape controls for reproducible world variation;
- water depth, tide height, shelf break, slope and substrate for habitat suitability;
- solar hour, month, weather, wind, humidity and turbidity for the shader and atmosphere;
- plant density, clumping, height and seasonal pigment for coastal vegetation;
- otter activity, target food, reach/contact constraints and shared current for behavior.

The important design relationship is: **environment fields change the available habitat, habitat changes the ecology, and ecology gives the otter a reason to move**. Changing a parameter therefore changes both the view and the interaction opportunities.

## Images and diagrams

The repository keeps dated visual evidence in `docs/tutorials/images/`. The most relevant comparisons are:

- `docs/tutorials/images/2026-12-01/` — shore season and material review;
- `docs/tutorials/images/2026-11-30/` — native habitat and bay depth review;
- `docs/tutorials/images/2026-11-19/` — articulated otter clips and contact checks.

```mermaid
flowchart LR
  A[Seed + region] --> B[Terrain, shelf and shoreline]
  B --> C[Depth, tide and current fields]
  C --> D[Light, weather and water shader]
  D --> E[Kelp, eelgrass, rocks and prey]
  E --> F[Otter behavior and contact constraints]
  F --> G[Camera, postcard and debug views]
```

## Debug layers

The project exposes debug views instead of hiding simulation state:

- habitat and depth overlays show why a patch is suitable or unsuitable;
- current vectors and water-depth bands expose the field driving motion;
- seasonal controls compare the same seeded shore across spring, summer, autumn, winter and snow;
- the shore review page records before/after images and an autumn motion clip;
- otter review routes expose clip state, contact readings and the meal sequence.

## Disclosure

The repository includes downloaded or generated gap-filling assets. The painted otter GLB and its textures are kept in `app/public/otter-cove/`; the project also contains generated image/video evidence in the dated documentation folders. These assets support the presentation but are not claimed as original procedural geometry. The procedural terrain, environment fields, habitat routing, UI, behavior state, tests and documentation are authored in this repository. AI assistance was used for coding, iteration and filling visual gaps, and is disclosed here as required.

## Learning journey

The project began as a procedural planet and noise study, then moved through controlled terrain, water, vegetation and ecosystem experiments. Early versions overused generic UI symbols, flat green seabeds, repeated otter poses and ungrounded props. The later revisions separate the aquarium reference from the wild habitat, keep the otter connected to depth/current/food fields, and add explicit seasonal and weather parameters.

The dated progress logs and rejected screenshots document what went wrong and how each revision was tested. Start with [the learning path](docs/tutorials/00%20-%20World%20Building%20Learning%20Path.md), then read the [native habitat audit](docs/planning/Native%20Habitat%20-%20Procedural%20Map%20Audit.md), [coastal light tutorial](docs/tutorials/26%20-%20Coastal%20Light%20-%20Shaders%20Weather%20and%20Time.md), and [Birthday Atlas tutorial](docs/tutorials/24%20-%20Birthday%20Atlas%20-%20A%20World%20Worth%20Remembering.md).
