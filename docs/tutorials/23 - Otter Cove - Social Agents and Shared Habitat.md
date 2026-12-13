---
tags: [tutorial, agents, session-8, ecosystems, simulation]
---

# Otter Cove — Social Agents and Shared Habitat

November 4, 2026 · local desktop prototype · no new publication

The question for this study is: **how can one animal's choice change the next animal's choice, and eventually the habitat?** Eight otters share a small inlet sampled from the existing seeded island. This is a local view of the world, with its own experiment state. It does not synchronize with other desktop tabs or Pocket Island.

![The local inlet with eight residents](images/2026-11-04/04-otter-cove.png)

## What the user noticed

Translated and paraphrased feedback: the first faces were reversed, the otters seemed magnetically attached, and their movement could stall. The desired experience is warmer: approach a willing companion, touch paws, drift asleep, react to a neighbor, then settle, play or eat.

The first attempt used conflicting rules. Social steering asked an otter to move closer while personal-space steering pushed it away. Correcting the distances, slowing acceleration and giving each interaction a beginning and an end worked better than adding random movement.

![Rejected early face and resting pose](images/2026-11-04/06-before-natural-motion.png)

This is an earlier development capture, not a matched experiment. It preserves the face/orientation problem reported by the user.

## Try the small story

Open the local **Otter Cove** tab (`?agents=1`). Use 1× time for the gestures; 3× is for longer habitat changes.

1. Select **Miso** and choose **Follow otter**. A nearby, sufficiently fed companion can settle alongside. The paws reach only when the bodies are close and similarly oriented.
2. Around 20 model seconds after a reset, try **A curious neighbor**. The control asks an available neighbor to investigate an existing resting pair. It does not teleport anyone or force a successful encounter. If no pair or suitable visitor is available, the status explains why.
3. Watch the visitor slow down before reaching the bodies. A close visitor can wake the pair. The sleepers look around, turn onto one side, and can take the familiar paw again. The visitor either gives them room or briefly paddles around them, depending on its current energy and individual rule.
4. Wait longer. Hunger can break a resting bond. Feeding, grooming, handling a stone and resting have separate poses and durations. Hazel returns close to Pip before sharing the modeled benefit of a meal.

![After a visitor, the pair has settled back to sleep](images/2026-11-04/05-otter-closeup.png)

Actual browser observation: a visitor was invited at approximately 21 model seconds. The pair was back in the sleeping state by 41 seconds. This close-up was saved paused at approximately 53 seconds; the inspector reported one sleepy interruption. The overview and close-up use different cameras and times.

## What each control changes

| Control | Model change | Look for |
| --- | --- | --- |
| Current / Direction | The shared velocity field changes | Passive drift, swimming effort, and the path of a visitor |
| Tide | Sea level moves gradually | A different shoreline and dive depth; floating remains tied to the surface |
| Clam supply | Replaces unclaimed clam resources | More or fewer choices; another animal can claim a limited item first |
| Food patch / Shift-click open water | Places a small patch of real resources | Nearby hungry animals can discover it; distant animals do not instantly know |
| Urchins | Adds grazers that are also prey | More grazing reduces kelp cover over model time |
| A curious neighbor | Gives a free, sufficiently fed neighbor a local visit intention | Approach, interruption, withdrawal or brief play |
| Pause / 1×–3× / Reset | Controls observation and repeatability | The same initial conditions can be compared with one changed parameter |

Clam supply is a resource intervention, not natural instant reproduction. Food cannot be consumed twice. An otter claims prey, dives close to the seabed, brings it to the surface and spends time handling it. Only then does its energy increase.

## The course connections

| Course concept | Evidence in this study |
| --- | --- |
| Maps / topography | The visible shore and navigation sample the same height field |
| Shaders | Mint water, restrained peach reflections and broad light bands preserve readable water/land/animal differences |
| Vector fields | One current affects all swimmers and drifting animals |
| Agent needs and finite states | Energy, breath, nearby resources and companions determine the next action |
| Steering and collision | Local avoidance anticipates obstacles; swept movement and oriented body capsules constrain overlap |
| Ecosystems | Otters consume urchins; fewer grazers change the future rate of kelp loss; kelp shelter changes drift |

A wake-up is triggered by another agent actually arriving nearby. The response has a short animation duration, but there is no global scene timeline scheduling every otter's story. Different interventions can prevent a visit, separate a pair or draw an animal back to food.

## Biology, art and model boundaries

Sea otter fur varies from brown to reddish tones, and older animals can have very pale heads. Honey-gold fur here is an art choice. Feeding, grooming, using stones and maternal care are informed by [National Park Service observations](https://www.nps.gov/places/sea-otter.htm).

These familiar companions are not presented as lifelong married couples. Real sea otter mating and social organization are more complex; the [COSEWIC sea otter assessment](https://www.canada.ca/en/environment-climate-change/services/species-risk-public-registry/cosewic-assessments-status-reports/sea-otter-2022.html) describes polygyny and short pair associations. The model's sleepy interruption, willingness threshold and playful visitor preference are authored simplifications. There is no body-temperature benefit assigned to clustering.

The otter–urchin–kelp connection is grounded in the [NOAA food-web overview](https://www.noaa.gov/education/resource-collections/marine-life/aquatic-food-webs). It is represented by a small rate model, not a calibrated ecosystem forecast. More otters do not instantly restore kelp; see the [Monterey Bay Aquarium discussion of ecosystem recovery](https://www.montereybayaquarium.org/about-us/stories/furry-climate-heroes).

Other limits: model seconds are not biological seconds; there is no reproduction, mortality or thermal physiology yet. Water is a velocity field plus a surface shader, not a full fluid solver around articulated bodies. Collision uses conservative shore volumes and body capsules, not a complete skeletal physics simulation. Seals, sea lions and gulls remain later ideas. Coat color does not alter an animal's abilities.

## Development checks and next experiment

Eight automated checks passed: resource accounting; return-before-sharing and pup dive limits; body/shore collision under strong flow and tidal extremes; no distant companion homing; exclusive prey ownership and yielding; grazer/kelp response; deterministic current comparisons; and social encounter sequences. Some checks cover several related assertions. Production build and targeted lint passed. Browser inspection confirmed corrected faces, sleeping contact, a visitor interruption and returning to sleep.

Next learning trial: reset twice with the same resource supply. Keep current at 0 in one run and 1.5 in the other. At the same model time, compare the pair's position, visitor arrival and energy. Save both captures before drawing a conclusion; this controlled visual comparison has not yet been recorded.


## Follow a meal: making hidden decisions visible

**November 4, 2026 — local revision.** The first version said an otter was diving, but the camera stayed above water. Prey disappeared before its collection was visible. That made the simulation hard to read. This revision gives each decision a visible action.

The sequence is now **approach → dive → search → collect → surface → open → eat → groom**. The same animal carries the actual claimed resource. A clam uses a stone on the belly as an anvil; an urchin is turned and handled with the paws. Calories arrive only when eating finishes. The modeled handling durations and three-strike clam animation are authored for readability, not biological measurements.

The [National Park Service sea otter account](https://www.nps.gov/places/sea-otter.htm) describes seabed foraging, whisker-assisted searching, agile forepaws, surface feeding and stone use for shelled prey. The design uses those observations to distinguish food types.

### What to try

1. Open **Otter Cove**, press **Reset**, then **Follow a meal** and **Play**. Select **Pebble** to follow the initial urchin search, or **Sunny** for the initial clam meal. The follow camera travels through the water surface with the animal.
2. Pause whenever a transition needs a closer look. **+1 s** advances the whole simulation by one model second; it does not force the selected animal to succeed.
3. Select **Miso** while following to inspect sleep: curved closed eyelids, breathing and small rising z marks. These cues stop with model time and disappear on waking.
4. Compare current strength **0.6** and **2.0**, starting from Reset each time. Watch travel, air and arrival rather than assuming stronger flow means the same meal happens faster. A swimmer counters drift near its goal, at an energy cost; a resting animal continues to drift.

### Visual record

All new captures use default current **0.6**, direction **30°**, tide **0.0**, clam supply **18**, and **1×** time. They were taken in an independent test tab using Pause and +1 s, without resetting the user's presentation tab. The saved files contain the WebGL world, not the surrounding controls. These are development views, not a matched A/B experiment.

![Earlier surface-only close-up](images/2026-11-04/07-before-foraging-details.png)

Before: the previous 53-second companion view, retained from the earlier capture. Different camera and time.

![Pebble searches in the kelp forest](images/2026-11-04/08-kelp-forest-foraging.png)

At **5 seconds**, Pebble searches below the surface. Kelp has seabed-rooted stipes, blades and floats. Foreground fronds fade around the tracked animal so its paws remain readable. Sand ripples, stones, modeled urchin spines and moving light patterns give the search a place to happen.

![Sunny handles a clam at the surface](images/2026-11-04/09-opening-a-clam.png)

At **14 seconds**, Sunny is opening a clam. Its shell lifts toward and falls against the belly stone; the hinged shell opens before the separate bite animation. A still image only records one point in that motion.

![Miso and Mochi with closed eyes and sleep marks](images/2026-11-04/10-sleeping-companions.png)

At the same **14 seconds**, Miso and Mochi are asleep. Sleep can now be identified from the animals, without reading a state label.

### Design insight

A state machine is only half of the design. The viewer needs to see the evidence for each state: searching paws, a carried resource, an opened shell, a bite, closed eyes. Camera placement is part of explaining the rules. This connects Session 08 agent needs and transitions with Session 06 currents and Session 07's otter–urchin–kelp feedback.

The seabed search can still fail: insufficient air releases the claim and sends the otter back up. Kelp cover responds to grazing over time; detailed leaves do not turn this small rate model into a complete ecosystem. The foreground fade and Zzz marks are visual aids. Limb motion, tool contact and shell opening are procedural animations, not contact-force or shell-fracture physics. Kelp is flexible scenery, not a solid navigation obstacle.

### Verification of this revision

**11 model tests passed**, including resource conservation, exclusive prey ownership, the full meal sequence, no early energy reward, low-air aborts, strong-current foraging, body/shore clearance and the existing social interactions. Build and targeted lint passed. Browser inspection found no logged rendering errors and confirmed underwater search, surface clam handling and visible sleep. A sloping-seabed clearance correction now considers the muzzle as well as the body center. No push or deployment was made.

## Feeding revision: grip, contact and small bites

**User feedback, translated:** “Eating a clam looks like playing ball. A strange large sphere appears and clips through the animal.”

The sphere was a rendering bug: an animation replaced the small food mesh's three radius values with a uniform scale of one. Food now keeps its small dimensions and disappears at the mouth before the chewing phase. This fixes the oversized food, rather than hiding it with the camera.

The clam and both paws now share one handling path. The motion has a lift, a short strike against the belly stone, a pause and a small inspection turn. The stone stays on the belly. After opening, one paw supports the shell while the other brings small bites toward the mouth. Smoother surfaces and softer body lighting reduce the faceted appearance.

![Clam held by both paws above the belly stone](images/2026-11-04/13-clam-grip-and-stone.png)

Sunny at **14 model seconds**, default settings, paused in an independent test tab. This replaces the motion shown in image 09; the closer camera and new lighting mean it is not a controlled shader comparison.

![Opened clam and a paw at the mouth, without the oversized food sphere](images/2026-11-04/14-small-bites.png)

Sunny at **19 model seconds**. The food is hidden during this chewing phase. The shell, supporting paw and belly stone remain separate readable objects.

Two animation checks cover the contact pauses, stable food dimensions and visibility during chewing. These complement the eleven simulation checks. This remains an authored procedural rig, not a full joint/contact physics system. Next trial: inspect the complete meal from the side to refine elbow bending and palm contact at every pose.

## Design rationale: an interactive picture book

**User-stated intention:** develop a story-led educational picture book, using the warmth of a sea otter character to invite children into the world and offer adults a calm experience too. This is an intended audience and tone, not a tested learning outcome.

The proposed design chain is:

**Care about a character → follow a need → encounter an environmental limit → observe an action and consequence → discover a wider ecological relationship.**

An otter's meal makes this concrete. Hunger starts the search. Terrain places food below the surface; current affects travel; breath limits time underwater; other animals can claim the same resource. Collection and handling make the effort visible. Eating an urchin then changes something outside the otter: one fewer grazer remains in the kelp habitat. The current model represents that last step with a simplified rate of kelp change.

The illustrated style is intended to invite attention. The follow camera reveals the relevant place, much as a new picture-book page can reveal a new part of a story. Visible paws, food, breath and rest cues explain an action. Changing current or resource availability gives the reader a way to ask a question of the world. These choices support the same purpose, rather than treating the artwork, narrative and controls as separate projects.

The prototype already has the agent states, limits, follow view and small food web. It does not yet have a finished page sequence, child-tested controls, stone selection or a complete otter life cycle. A useful next design test is a short prediction–observation–explanation activity: ask what stronger current will change, compare two runs from the same reset, then ask the reader to explain what happened. No audience testing has been conducted for this revision.

The [presentation script](../planning/Otter%20Cove%20-%20Presentation%20Script.md) connects each rationale to a specific computer operation and separates current features from future work.
