# 2026-11-22 - Progress Log

## Face brief, no clipping on the clam, deeper shelf, red–grey–green reef

**Request (translated from the user's messages):** "Do this carefully. There is clipping; no behaviour should clip. Eating the clam showed clipping. The seabed can be deeper. The living matter can follow the reference — the reds, greys and greens are especially good; think about the designer's intent. The otters also need changing: the head is too big and sits too far away; it does not look like a sea otter." Then: "Look carefully at this face."

**What the face reference asks for.**

- A round cream head tucked against the chest, almost no neck stalk.
- A large soft black nose as the main feature.
- Two small dark dots for eyes, close beside the nose — not big patches on the sides.
- Only a tiny mark for the mouth.
- Soft whiskers; ears small.

![Pastel face reference](images/2026-11-22/00-face-reference.png)

**What changed.**

- `art/otter-cove-rig/build.py`: smaller cream skull, shorter neck, head pulled onto the chest, larger nose, smaller closer eyes, soft mouth mark. Rock raised and shrunk so it sits on the belly instead of inside it.
- `eat.py`: food lifts less far toward the face; head nods less deep on the bites.
- `OtterClipRig.ts`: carried clam is smaller, lifted out of the chest, and shrinks slightly while eating so the shell stays short of the face.
- `BirthdayBayScene.ts`: forage stops short of the world clam; dive floor stays higher; the seabed clam is smaller.
- Basin deepened to about 6.4 m. Reef accents use saturated red branching forms, grey tube sponges, and stronger green kelp, with red placed on the dive path.

![Rebuilt face in Blender](images/2026-11-22/01-otter-face-after.png)

![Rest pose with raised rock](images/2026-11-22/02-otter-rest-after.png)

![Bay follow view after the face rebuild](images/2026-11-22/03-bay-face.jpg)

![Dive toward the clam with taller kelp](images/2026-11-22/05-bay-dive.jpg)

**Checks.**

- Depth and otter asset/clip tests: 15 passed. `tsc -b` reports nothing.
- Prey height in the bay is about −6.08; dive reaches about −5.4.
- Browser stepped to forage with no page errors.

**Limits.**

- The face is closer to the pastel brief, but still a stylized ball — not a sculpted otter muzzle. Further face work would need more shape sculpting in Blender.
- Paw-on-rock contact can still look tight in some angles; full contact physics is not used.
- Red accents can mute under teal fog when far from the camera.
- Eating was verified in the clip test and by softened keys; a perfect matched eat still in the bay UI was not captured in the same run as the dive shot.

**Next experiment:** Ask which still looks wrong first — the face silhouette, a leftover clip, or the reef colour balance — and fix that one.

Local files only; no commit, push or deployment.

## Eyes vanished into the nose — restored as clear face dots

**Request (translated from the user's message):** "Why did the eyes disappear? Did you follow my reference?"

**What was wrong.** The earlier face rebuild put the eyes too close to the large nose and nearly flush with the cream. From above, the nose silhouette hid them, and cream fur shells covered the rest. The pastel reference wants two small dark beads beside the nose on the cream, with a soft blue glint on one eye — not a blank cream disk.

**What changed.**

- `art/otter-cove-rig/build.py`: eyes sit beside the nose (not under it), lifted clear of cream fur-shell depth; bare cream on the face disk; soft blue `glint` material on one eye.
- `otterAsset.ts`: `glint` colour; ink / white / glint draw above cream fur shells.
- Exported a new `otter.glb`. Asset test updated for the new material name.

![Blender face after the eye fix](images/2026-11-22/06-eyes-face-close.png)

![Bay top-down face with eyes beside the nose](images/2026-11-22/07-bay-eyes-topdown.jpg)

**Checks.** Magenta debug render confirmed two eye beads flanking the nose. Otter asset tests pass. Bay top-down capture shows the dark eye dots and glints on the cream.

**Limits.** Eyes are still simple beads, not sculpted lids. At a glancing follow angle the cream crown can hide them until the camera looks more into the face.

**Next experiment:** If the face still feels off, adjust eye spacing versus the nose, or the cream head silhouette — one change at a time.

Local files only; no commit, push or deployment.

## Remodel face and body, then retune every clip

**Request (translated from the user's message):** "Remodel this properly. Break every action down and animate it correctly — you only fixed part of it and the rest looks unnatural. First confirm the face and the body proportions. The eyes are not even on the face. Did you really do this carefully?"

**What was wrong.**

- Eyes had been pushed with a world-Z offset and a large normal lift, so from some cameras they left the cream face.
- Later, eyes sat so close to a large nose that they merged into one black blot; water foam made that worse in wet previews.
- Neck/head bone lengths and floating clip amplitudes still matched an older longer-neck rest pose, so curls into the chest/rock looked stiff or clipped.

**What changed.**

- `build.py`: flat cream face disk tucked on a short thick collar; nose sized to leave cream gaps; two clear ink eye beads on the cream beside and slightly above the nose (lift only along the face normal); smaller rock on the belly; arms retargeted to the rock; dry face review camera (`rest-face-dry.png`).
- `clip.py`: face tuck angle matched to the mesh (72°).
- Retuned keyed clips for the short neck: `idle_float`, `eat`, `groom`, `look`, `roll`, `forage` (swim / sleep / wake kept, re-exported on the new rig).
- Re-exported `app/public/otter-cove/otter.glb`.

![Dry face confirmation — eyes on cream beside the nose](images/2026-11-22/08-face-dry-confirm.png)

![Body rest proportions](images/2026-11-22/09-body-rest-confirm.png)

![Side rest proportions](images/2026-11-22/10-body-side-confirm.png)

**Checks.**

- Pixel and dry render: eyes are separate dark beads on the cream, flanking the nose.
- `node --experimental-strip-types --test tests/otter-clip-rig.test.mjs tests/otter-motion-asset.test.mjs`: 12 passed.

**Limits.**

- Face is still a stylized cream disk with ink beads, not a sculpted muzzle.
- Wet waterline foam can still confuse a glancing top-down read; use the dry face still for feature placement.
- Clip retunes reduce clipping and over-curl; full bay playthrough of every activity after this export was not re-captured in the same pass.

**Next experiment:** Play the bay through float → look → eat → roll → swim → forage on the new glb and note any remaining clip that still reads stiff.

Local files only; no commit, push or deployment.

## Face ratio draft for confirmation (doodle brief)

**Request (translated):** Use body refs from image 1 and 2; fix the face using image 2 ratios — head width:height 1.2:1, eye diameter 3% of head width, nose width 14%, eye-centre spacing 39%, ear diameter 9%; include the small philtrum under the nose; show a new draft first; keep the hand-drawn doodle edge, not a smooth low-poly AI ball.

**What changed (draft only — clips not retuned yet).**

- `build.py` face placed on a face plane with those exact ratios; philtrum + tiny U mouth from the line drawing; cream rim wobble + more fur shells for a crayon outline; plumper bean body and shorter paddle from the doodle/line floats.
- References saved under `images/2026-11-22/11`–`13`. Confirmation stills: dry face and rest body.

![Ratio face draft (dry)](images/2026-11-22/14-face-ratio-confirm.png)

![Body rest draft](images/2026-11-22/15-body-ratio-confirm.png)

**Checks.** Eye-centre spacing measures 39.0% of head width in the rig. Dry face shows philtrum and U mouth.

**Limits.** Waiting for approval before rekeying clips / re-exporting the bay glb. Face tip silhouette still ~1.3:1 after rim wobble (target 1.2:1).

Local files only; no commit, push or deployment.


## Face pass from the game stills — larger seated eyes, bone whiskers

**Request (translated from the user's message):** Eyes are too small and look suspended; whiskers look fake and lifeless. Keep skeletal animation modeling. Match the art feeling of the supplied stills. Of the first seven underwater images, the first four are floating in place and the last three are swimming or dashing with natural water flow; later images are surface floating and rolling, after which the otter may keep floating or dive. Look carefully at the face in the references.

**What the stills show (kept separate from invention).**

- Face: cream round head, dark body; eyes are large solid black ovals/circles on the cream (not tiny freckles), with a quiet nose and short muzzle whiskers. Underwater float often reads more “panda” / large oval; surface float keeps big ink disks on cream.
- Motion sets: underwater float (vertical, calm particles) → underwater swim/dash (bubbles + wake streaks) → surface float with rock → surface roll → either stay up or dive.
- Style: soft flat painterly shapes, stubby limbs — not a smooth AI ball and not the extreme 3% doodle eye ratio.

**What was wrong.** The previous confirmation pass locked eye diameter at 3% of head width from a line doodle. Those beads sat lifted off the cream, so they read as floating freckles. Whiskers were static mesh strips with no bones.

**What changed (rig only — bay glb not re-exported in this pass).**

- `build.py`: eye diameter ≈ 18% of head width; shallow oval disks seated in a bare cream face disk (no fur shells over the eyes); soft blue glints; nose ≈ 12%; six `Whisker.*.*` deform bones with curved tapered tubes; softer shell count for a quieter painterly fringe.
- `clip.py` / `idle_float.py`: whisker sway and fan channels keyed on the water bob so tips trail the roots.
- Saved user refs and new stills under `images/2026-11-22/16`–`22`.

Before (3% doodle eyes):

![Previous tiny-eye face draft](images/2026-11-22/14-face-ratio-confirm.png)

After (dry face from the game stills):

![Larger seated eyes with glints](images/2026-11-22/16-face-game-eyes-dry.png)

Idle face crops:

![Idle face strip after the game-face pass](images/2026-11-22/17-face-game-idle-strip.png)

Reference saved for the log — underwater float, underwater dash, surface float, surface roll/float:

![Underwater float reference](images/2026-11-22/19-ref-underwater-float.png)

![Underwater dash reference](images/2026-11-22/20-ref-underwater-dash.png)

![Surface float reference](images/2026-11-22/21-ref-surface-float.png)

![Surface roll/float reference](images/2026-11-22/22-ref-surface-roll-float.png)

**Checks.** Blender rebuild: 1,618 skin verts, 37 bones (six whiskers added). `animate.py -- idle_float keys` wrote without errors (478 keys on 54 channels). Dry face shows large ink disks with glints; whiskers are separate weighted tubes.

**Limits.** Whisker liveliness only shows in motion — stills still look like short strokes. Top-down wet foam can still soften the eye read; use the dry still for feature size. Water wake / bubble trails for swim and dash are not in this face pass. Other clips still use the previous amplitudes and have not been retuned for the new face. Bay `otter.glb` was not re-exported here — waiting on face approval.

**Next experiment:** Confirm the dry face. Then pick one motion set to key next: underwater float, underwater swim/dash (with wake), or surface roll — one at a time.

Local files only; no commit, push or deployment.
