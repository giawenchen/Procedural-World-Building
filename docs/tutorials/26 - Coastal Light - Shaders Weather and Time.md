# Coastal Light — Shaders, Weather and Time

The goal is to make one bay feel different as light and weather change. The important part is how its materials respond together.

## First comparison

Same coast camera, June, tide 0, current 0.45 and wind 0.4. The observation is paused. Only solar time changes between these two captures.

![June, 15:00 solar time: cool water and separate sunlit surfaces](images/2026-11-18/35-shader-clear-afternoon.jpg)

![June, 19:00 solar time: warm distance, cooler shadows and water](images/2026-11-18/36-shader-golden-hour.jpg)

The earlier app is recorded in the [progress log](2026-11-18%20-%20Progress%20Log.md). Loading the new code restarted the authored observation, so the older image is not a matched animation frame.

## What the references taught us

The supplied sunset harbor separates warm sky from cool water. Its highlights are local, and foreground silhouettes stay readable. The swamp builds distance through overlapping shapes with progressively less contrast. The sunset landscape uses warm horizontal reflections against purple silhouettes.

These are observations of the images, not claims about the games' source code. The current implementation borrows these relationships; it does not reproduce the references exactly. Existing tree geometry still looks more angular and repetitive, and the underwater camera can frame the otter from an unhelpful underside angle.

## Try it

1. Open the bay and click the sun symbol at the top left.
2. Pause the observation. Set June, Clear, 15:00.
3. Move Solar time toward 19:00. Watch the same rocks, trunks and water rather than changing the camera.
4. Keep 19:00 and choose Sea mist. The distant forest loses contrast first.
5. Choose December and 12:00. At this representative latitude, the sun is lower and daylight is shorter.
6. Choose After rain to inspect darker, smoother wet surfaces. Resume and change Wind to see foliage and surface ripples respond.

![Same June evening with sea mist](images/2026-11-18/37-shader-sea-mist.jpg)

![December noon, after rain: a separate seasonal scenario](images/2026-11-18/38-shader-winter-after-rain.jpg)

The last image changes month, time and weather together. It is a scenario demonstration, not a one-variable experiment.

## How the shader system connects

Month + latitude + solar hour determine an approximate sun direction and daylight duration. That one environment state feeds the directional light, sky gradient, material highlights, shadows and water reflection. The scene represents a northern coastal location at 48 degrees latitude; solar time is not Seattle clock time.

The painted material response groups direct lighting into broad, softly joined bands while retaining actual shadow occlusion. Cool shadow color and warm light color are applied to the material's own base color. Grass, stone and fur keep distinct identities.

Water has a blue-green body color, moving normals, a viewing-angle-dependent sky reflection and a directional sunlight highlight broken into small wave facets. Existing screen-depth contact foam still follows mesh intersections. A low-resolution planar reflection supplies scenery. This is a stylized approximation, not a fluid solver or full ray-traced refraction.

Mist affects air visibility. The illustrative presets use relative humidity and an approximate dew point to drive an artistic mist amount. Humidity alone does not wet every rock: surface wetness is a separate After rain setting. Underwater attenuation remains separate from air fog.

Conifers remain evergreen. Grass receives a restrained seasonal tint. This pass does not simulate plant growth, leaf loss or snow accumulation.

## What is procedural, and what remains a hypothesis?

The solar direction, shader response, wind motion and fog are computed from shared parameters. Terrain and vegetation placement remain seeded. Moving a slider does not regenerate a different landscape.

A useful next connection is surface light → light at seabed → kelp growth → prey habitat → foraging choices. Underwater light can be modeled as I(z) = I(0) × exp(-K × z), where depth and water clarity reduce available light. That ecological chain was added on November 30; see [From Aquarium to Wild Habitat](27%20-%20From%20Aquarium%20to%20Wild%20Habitat.md). The original shader pass did not yet include it. Kelp growth needs its own slower clock and tested assumptions; an hour slider should not instantly grow a forest.

A real weather feed could supply dated temperature, humidity, cloud and wind inputs for a chosen wild habitat. The current controls use illustrative presets, not live readings. An aquarium camera and a wild-habitat model must remain clearly distinguished; this is not a prediction of Sekiu's behavior.

## Development checks

Production build passed. Three environment tests cover solar geometry, day length, night lighting, deterministic presets, and the distinction between mist and wetness. Lint completed with four pre-existing React warnings. The browser showed changes in time, month and weather, and no console errors were recorded. Four stored photographs remained present. The submerged view was inspected; its camera framing and creature underside still need refinement.

No new paid plugin, asset generation, push or deployment was used.

## Technical references

- [Three.js directional light](https://threejs.org/docs/pages/DirectionalLight.html): directional lighting and shadows.
- [Three.js standard material](https://threejs.org/docs/pages/MeshStandardMaterial.html): material response and roughness.
- [National Weather Service fog tutorial](https://www.weather.gov/lmk/fog_tutorial): why near-saturated air matters for fog.
- [Open-Meteo documentation](https://open-meteo.com/en/docs): a possible source of weather-model inputs, not data already connected here.

Next experiment: keep the same terrain seed and camera, compare June and December at 12:00 under Clear weather, then inspect the directional reflection from an open-water viewpoint.
