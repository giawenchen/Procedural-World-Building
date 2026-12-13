# Sekiu: Blender shape study

A local, zero third-party-cost Blender 5.0.1 study responding to the owner's reference images. This is an original scripted mesh study, not an imported commercial asset or a reconstruction of a game's original model.

- `sekiu-shape-study.blend`: editable scene with named body parts, materials, cameras and lights.
- `build_study.py`: repeatable authoring and rendering script.
- `three-quarter.png`, `front.png`, `side.png`: actual Cycles renders from the Blender scene.

The face combines remeshed cranium and cheek surfaces. The torso, tail and webbed hind flippers use subdivision surfaces. The limbs have shaped bends rather than exposed sphere joints. The small face features are positioned separately and must be checked for occlusion from each camera.

This is a static shape study. It has no armature, skin weights, game animation or ecological logic yet. Smooth surfaces alone do not guarantee convincing anatomy or motion. Review the silhouette and face before spending work on retopology, rigging and animation. The running website has not been replaced by this study.

Run locally with:

```sh
/Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup --python build_study.py
```
