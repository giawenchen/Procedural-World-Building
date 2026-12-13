import * as THREE from 'three'
import { OtterClipRig } from './OtterClipRig'
import type { OtterPose } from './otterActivity'

/** Local review page: hold one clip frame of the painted otter and look at it from fixed angles. Not part of the app. */
const FPS = 24
type View = 'side' | 'threeQ' | 'top' | 'under' | 'shoulder' | 'shoulderSide' | 'shoulderUnder' | 'face'

async function main() {
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
  renderer.setPixelRatio(1)
  renderer.setSize(1280, 720, false)
  document.body.style.margin = '0'
  document.body.append(renderer.domElement)

  const scene = new THREE.Scene()
  scene.background = new THREE.Color('#c9d6d4')
  const camera = new THREE.PerspectiveCamera(30, 1280 / 720, .02, 60)
  const requestedCoat = new URLSearchParams(location.search).get('coat')
  const coat = (['classic_adult','pup_natal_coat','dark_black_brown','grizzled_elder','reddish_yellow_brown','rare_pale'] as const).find(value=>value===requestedCoat) ?? 'classic_adult'
  const rig = new OtterClipRig({ coat: '#463c34', tail: '#302e2e', cream: '#f3e2c4', painted: coat })
  scene.add(rig.root)
  await rig.ready

  const bone = (name: string) => {
    const found = rig.root.getObjectByName(name)
    if (!found) throw new Error(`no bone ${name}`)
    return found.getWorldPosition(new THREE.Vector3())
  }

  function frame(view: View) {
    rig.root.updateMatrixWorld(true)
    const head = bone('Head'), rump = bone('Rump'), chest = bone('Chest')
    const forward = head.clone().sub(rump).normalize()
    // Which way the belly faces tells the clips apart: floating clips are belly up, swimming clips belly down.
    const rock = bone('Rock')
    const belly = rock.clone().sub(chest); belly.addScaledVector(forward, -belly.dot(forward)).normalize()
    const up = new THREE.Vector3(0, 1, 0)
    const side = new THREE.Vector3().crossVectors(forward, up).normalize()
    const middle = head.clone().lerp(rump, .55)
    const arm = bone('UpperArmL').lerp(bone('ForearmL'), .35)
    const armSide = Math.sign(arm.clone().sub(chest).dot(side)) || 1
    side.multiplyScalar(armSide)
    const eye = new THREE.Vector3(), target = middle.clone()
    if (view === 'face') { target.copy(head); eye.copy(head).addScaledVector(forward,.95).addScaledVector(belly,1.05) }
    else if (view === 'side') eye.copy(middle).addScaledVector(side, 2.5).addScaledVector(up, .2)
    else if (view === 'threeQ') eye.copy(middle).addScaledVector(side, 1.6).addScaledVector(forward, 1.2).addScaledVector(up, 1.15)
    else if (view === 'top') eye.copy(middle).addScaledVector(up, 2.6).addScaledVector(side, .01)
    else if (view === 'under') eye.copy(middle).addScaledVector(side, 1.55).addScaledVector(forward, 1.15).addScaledVector(up, -1.2)
    else {
      target.copy(arm)
      if (view === 'shoulder') eye.copy(arm).addScaledVector(side, .95).addScaledVector(forward, .55).addScaledVector(belly, .55)
      else if (view === 'shoulderSide') eye.copy(arm).addScaledVector(side, 1.25).addScaledVector(belly, .12)
      else eye.copy(arm).addScaledVector(side, .55).addScaledVector(forward, .35).addScaledVector(belly, 1.0)
    }
    camera.position.copy(eye)
    camera.up.copy(view === 'top' || view === 'face' ? forward : up)
    camera.lookAt(target)
  }

  const api = {
    clips: () => rig.clipNames(),
    /** One clip frame from one view, as a PNG data URL. */
    shot(mode: OtterPose, clipFrame: number, view: View, speed = .42) {
      rig.holdPose(mode, clipFrame / FPS, speed)
      frame(view)
      renderer.render(scene, camera)
      return renderer.domElement.toDataURL('image/png')
    },
    bones(mode: OtterPose, clipFrame: number) {
      rig.holdPose(mode, clipFrame / FPS, .42)
      return rig.boneSnapshot()
    },
  }
  Object.assign(window, { review: api })
  const tools=document.createElement('div');tools.style.cssText='position:fixed;top:12px;left:12px;display:flex;gap:8px'
  for(const [label,pose,time] of [['Open eyes','float',0],['Closed eyes','sleep',48]] as const){
    const button=document.createElement('button');button.textContent=label
    button.onclick=()=>api.shot(pose,time,'face',0)
    tools.append(button)
  }
  document.body.append(tools)
  api.shot('float',0,'face',0)
}

main().catch(error => { document.body.textContent = String(error); console.error(error) })
