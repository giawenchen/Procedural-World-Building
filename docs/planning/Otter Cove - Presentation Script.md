# Otter Cove — An Interactive Picture Book

November 4, 2026 · spoken draft for the current prototype · allow 3–4 minutes with observation pauses.

Read the **Say** paragraphs aloud. **Do** lines are presentation cues. The rationale below is a proposed framing of the user's stated picture-book ambition, not a report of audience research or a completed learning study.

## 1. Explain what you want to make

**Do:** Leave the bay overview still. Do not start adjusting sliders yet.

**Say:** “Recently, I’ve been exploring creatures and how they interact with a procedural world. My bigger goal is to design an interactive picture book. I want children to follow a character they care about, then discover how its everyday life depends on the world around it.”

## 2. Explain why a sea otter

**Do:** Point to one otter, then to the surrounding water and kelp.

**Say:** “I chose sea otters for more than their appearance. Their actions are easy to turn into small stories: finding food, opening a shell, resting beside another otter. They also connect the surface to the underwater world. The soft visual style is meant to feel welcoming for children, and calm and warm for adults.”

## 3. Move from a character to a need

**Do:** Reset → select Pebble → Follow otter → Play. Reset pauses the world and turns following off.

**Say:** “Let’s follow Pebble. It needs food, so we go underwater with it. I’m thinking of the camera almost like turning a page: each view reveals something the reader needs to understand.”

**Do:** Pause when the inspector says **Searching the seabed**. Use **+1 s** if useful. Point to breath and energy.

**Say:** “Here, food is limited, another otter can claim it first, and breath limits the search. So the story comes from a need meeting an environment.”

## 4. Show the reason for the animation detail

**Do:** Play through collection, ascent, handling and eating. Stay with Pebble; select Sunny only if Sunny is still opening or eating its clam.

**Say:** “It has to collect the food, bring it up and finish eating before gaining energy. Pebble handles an urchin; a clam has a separate opening sequence. These details matter because the action should explain what happened, even without reading the control panel.”

## 5. Give the reader an ecological role

**Do:** **Back to bay** → move **Current** from **0.6** toward **2**. Watch briefly. Point out only changes that are visible. This is a live illustration; a fair comparison needs two resets at the same model time.

**Say:** “The reader can change the conditions. Stronger current changes drifting and swimming effort. The influence also goes the other way: an otter eats an urchin, and that leaves one fewer kelp grazer. In this simplified model, a small feeding decision changes the habitat over time.”

## 6. End with a specific design direction

**Do:** Finish on the bay overview. If a pair is resting, point to it; do not wait for a particular social event.

**Say:** “Next, I want to make those consequences easier to compare, and explore choosing a useful stone or a sheltered place to sleep. Eventually, one otter’s life could connect these chapters. The otter is the way into the story; the relationships are what I want readers to discover.”

## The reasoning behind the presentation

**A character invites attention → a need gives the reader a reason to follow → the environment creates a constraint → an action has a visible consequence → repeated interactions reveal an ecosystem.**

This is the argument to return to if the conversation moves toward whether the work is a game, a picture book or a simulation. The intended form is a picture book that readers can investigate. The simulation supplies consequences; the visual and interaction design make them understandable.

| Design choice | Why it belongs | Evidence or next check |
| --- | --- | --- |
| One coastal habitat and one main species | Keep the initial story small enough to follow, while retaining links to terrain, water and vegetation | The bay already samples the seeded island; the otter study has its own simulation state |
| Warm, rounded, illustrated characters | Invite attention and emotional connection before introducing parameters | An art direction, not evidence that all children prefer otters; audience testing is still needed |
| Follow camera and short everyday actions | Reveal a cause at the scale where it can be seen: searching, carrying, opening, eating | Implemented follow mode; automatic picture-book chapter sequencing is a future design |
| Energy, air and shared food | Give actions reasons and limits; repeated attempts can have different outcomes under changed conditions | Implemented agent states and finite prey; not a global story timeline guaranteeing success |
| Let readers change current or food availability | Let them ask “What changes if I change this?” and observe a response | Existing controls; a guided one-variable comparison and child-friendly wording need development |
| Otter → urchin → kelp feedback | Connect a personal action to a consequence outside the character | Small implemented rate model; the delayed habitat effect still needs clearer visual evidence |

## Further design thinking, if asked

**Why use a simulation for a picture book?**

“I want a reader to revisit a situation, change one condition and discover a different consequence. That makes the world something they can investigate. The illustration helps them enter it, and the rules give their actions meaning.”

**What is the hardest design problem?**

“An action can happen in the code and still be invisible to a reader. I’m working on connecting the behavior, camera and visual feedback, so someone can explain what changed and why.”

**How would you know whether it teaches anything?**

“I would ask a reader to predict what changing the current might do, try it, and explain the result. I haven’t tested that with children yet. For now, this is a prototype of the interactions I would test.”

**How could the book become a larger story?**

“I could follow one otter through repeated needs: feeding, finding shelter and meeting other animals. Each chapter would reveal another relationship. A full life cycle would be a later step; it is not in this version.”

## If there is only time for one sentence

“I’m designing an interactive picture book where following one sea otter helps readers discover how an animal and its environment change each other.”

## Boundaries to remember

- This is an early interactive picture-book direction, not a finished children's book or a validated educational product.
- The present prototype includes agent states, steering, a current field, air and energy, finite prey, social behavior and simplified kelp feedback. These are the procedural-world concepts to demonstrate.
- Detailed shell motions are authored animations attached to states. They are not shell-fracture physics. Stone selection, habitat-based sleeping-site choice and a full life cycle are future work.
- The food web is simplified, not a calibrated ecological prediction. Do not promise immediate kelp recovery during the live demo.
- Holding paws and sleepy responses are authored social rules, not a claim that sea otters form lifelong married pairs.
- If an action is not happening, describe what is visible or reset. Do not claim a guaranteed outcome or an audience finding that has not been tested.
