# Progress Log — 2026-11-23

## Face redo — painted marks, not floating beads

**Request (translated):** Still looks suspended and fake. Did not follow the references. Brush strokes are not unified and not the preferred style. Proportions are not consistent.

**What was wrong.** The previous “large eyes” pass used separate ink beads with cyan glints lifted off the cream, so they read as stickers. Fur shells and a heavy water veil washed the brown body gray and made brush edges fight the soft game stills. A belly-highlight formula also lightened the whole +Z side while floating on the back.

**What changed.**

- Eyes/nose are flat disks embedded in the cream (back under the surface); tiny white highlight is painted on the same disk — no cyan bead.
- Whiskers are short strokes on the muzzle with bones for sway.
- Soft stylized shading: fewer shells, lower water veil on fur so the body stays dark brown; cream/ink stay dry-flat.
- Coat: dark brown body with only a soft pale belly oval and pale tail tip.
- Ratios aimed at the holding-rock float stills (eye diameter ≈ 16% of head width).

Before (sticker eyes + cyan glint):

![Before sticker face](images/2026-11-23/00-before-sticker-eyes.png)

After (dry face):

![Embedded face dry](images/2026-11-23/01-face-embedded-dry.png)

Body pass:

![Brown body float](images/2026-11-23/02-body-brown-pass.png)

Reference kept beside the pass:

![Surface float reference](images/2026-11-23/04-ref-surface-float.png)

**Checks.** Blender rebuild succeeded (37 bones). Dry and game cameras re-rendered.

**Limits.** Top-down wet foam can still soften the eye read. Whisker liveliness still needs motion review. Soft game silhouette is closer but not a match to the reference stills yet — waiting on owner judgment. Bay `otter.glb` not re-exported in this pass.

**Next experiment:** Owner marks the single worst remaining mismatch on the dry face vs the surface-float reference (eye size, cream/brown split, or edge style); fix only that.

Local files only; no commit, push or deployment.

---

## Head and face shape first

**Request (translated):** The head is too small and the shape is wrong. Fix the head form and face first — there should be a philtrum, a nose, eyes with eyeballs, a shaped skull, and two small apple-cheek bulges.

**What changed.**

- Head width raised above the body midsection (`HEAD_W = 1.05`).
- Cream skull sculpt: crown, short muzzle, and two mesh-only apple-cheek drums (cheek centres now use the real head-local scale so the bulges actually fire).
- Nose is a protruding ink blob; clear philtrum strip into a small Y mouth.
- Eyes: socket dent + dark opening pad + shallow black eyeball button + tiny white catchlight (no floating spheres).
- Face review cameras look along the face normal with crown up.

Before (flat cream disk, sticker features):

![Before embedded face](images/2026-11-23/01-face-embedded-dry.png)

After — dry face:

![Head shape dry](images/2026-11-23/05-face-head-shape-dry.png)

Side / three-quarter:

![Head shape side](images/2026-11-23/06-face-head-shape-side.png)

Game float framing:

![Head shape game](images/2026-11-23/07-face-head-shape-game.png)

**Checks.** Blender rebuild OK (2180 skin verts, 37 bones). Dry/front/side/game previews saved under `docs/tutorials/images/2026-11-23/`. Bay `otter.glb` not re-exported.

**Limits.** Soft flat lighting still softens cheek read from some angles. Side silhouette of the muzzle may still need a tighter nose tip. Waiting on owner judgment before motion or export.

**Next experiment:** Owner picks the single worst remaining face mismatch (cheek size, nose tip, eye stack, or overall head size vs body); fix only that.

---

## Soft cheeks — stop the exploding apples

**Request (translated):** The apple cheeks have poked out and burst. Observe the reference carefully on every dimension before changing.

**What was wrong.** The previous head pass used tight Gaussian cheek drums with large forward/lateral push (`~0.5` on Z, `~0.48` on X). That made two separate balloons break the skull silhouette instead of the soft connected muzzle plumpness in the owner face still and the game surface-float refs.

**Observed from refs (then matched).**

- Head: soft wide cream oval, continuous outline — not two side bubbles.
- Apple cheeks: one lower-muzzle pad with gentle left/right fullness; soft shading does most of the read.
- Eyes ≈ 13% of head width, solid dark disks + tiny white glint, mid-face flanking the nose.
- Modest nose pad; short philtrum into a small Y mouth; thin whisker strokes.

**What changed.** Cheek/muzzle displacement cut to gentle plumpness (`~0.12` forward, `~0.10` widen). Head width set to `0.84` (large vs body, not wider than the bean). Eyes simplified to solid ink + seated pupil + glint.

Owner face reference kept beside the pass:

![Owner face reference](images/2026-11-23/09-owner-face-ref.png)

Before (exploding cheeks):

![Exploding cheeks dry](images/2026-11-23/05-face-head-shape-dry.png)

After — dry face:

![Soft cheeks dry](images/2026-11-23/10-face-soft-cheeks-dry.png)

Side:

![Soft cheeks side](images/2026-11-23/11-face-soft-cheeks-side.png)

Game float:

![Soft cheeks game](images/2026-11-23/12-face-soft-cheeks-game.png)

**Checks.** Blender rebuild OK (2156 skin verts, 37 bones). Dry/side/game saved. Bay `otter.glb` not re-exported.

**Limits.** Soft flat light still under-sells cheek volume vs the lit game refs. Waiting on owner judgment.

**Next experiment:** Owner marks the single worst remaining mismatch vs the face reference (cheek softness, eye size/placement, nose, or head size); fix only that.

Local files only; no commit, push or deployment.

---

## Smaller flatter otter oval

**Request (translated):** Make the head a little smaller, less round, more natural sea-otter. First describe how the reference is read and how unseen angles are filled — then, after approval, apply that.

**Reference method (approved before the edit).** Owner face still sets face ratios and silhouette. Float refs only fill side depth, crown flatness, nape→brown body. Conflict → owner still wins.

**What changed.**

- `HEAD_W` `.84` → `.78`.
- Ellipsoid flatter: wider than tall (`/ 1.22`), front–back depth `.42` → `.34`.
- Crown flattened; lower face slightly wider than crown (soft pear, not a ball).
- Same connected muzzle plumpness (no exploding cheek drums).

Before (softer round pass):

![Soft cheeks dry](images/2026-11-23/10-face-soft-cheeks-dry.png)

After — dry:

![Otter oval dry](images/2026-11-23/14-face-otter-oval-dry.png)

Side:

![Otter oval side](images/2026-11-23/15-face-otter-oval-side.png)

Game:

![Otter oval game](images/2026-11-23/16-face-otter-oval-game.png)

Beside owner still:

![Owner face reference](images/2026-11-23/09-owner-face-ref.png)

**Checks.** Rebuild OK (2156 skin verts, 37 bones). Bay `otter.glb` not re-exported.

**Next experiment:** Owner judgment on size / flatness / otter read vs the face still.

Local files only; no commit, push or deployment.
