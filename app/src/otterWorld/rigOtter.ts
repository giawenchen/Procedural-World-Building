import * as THREE from 'three'
import { loadOtter } from './otterAsset.ts'

export type RigState = 'loading' | 'floating' | 'rolling'

const BLEND = .2

/**
 * The otter authored in Blender: one skinned mesh and its keyed clips.
 * The page only plays the clips and blends between them; it does not generate motion.
 */
export class RigOtter {
  readonly object = new THREE.Group()
  state: RigState = 'loading'
  onState?: (state: RigState) => void
  private mixer?: THREE.AnimationMixer
  private actions: Record<string, THREE.AnimationAction> = {}

  async load() {
    const otter = await loadOtter()
    this.object.add(otter.scene)

    this.mixer = new THREE.AnimationMixer(otter.scene)
    for (const clip of otter.clips) this.actions[clip.name] = this.mixer.clipAction(clip)
    const { idle_float: idle, roll } = this.actions
    roll.setLoop(THREE.LoopOnce, 1)
    roll.clampWhenFinished = true
    idle.play()
    // The roll ends on the first pose of the idle, so the idle restarts from its beginning.
    this.mixer.addEventListener('finished', event => {
      if (event.action !== roll) return
      idle.reset().play()
      idle.crossFadeFrom(roll, BLEND, false)
      this.set('floating')
    })
    this.set('floating')
  }

  /** Start the surface roll. Ignored while a roll is already playing. */
  roll() {
    if (this.state !== 'floating') return false
    const { idle_float: idle, roll } = this.actions
    roll.reset().play()
    roll.crossFadeFrom(idle, BLEND, false)
    this.set('rolling')
    return true
  }

  /** Seconds into the roll, or -1 when it is not playing. */
  get rollTime() {
    return this.state === 'rolling' ? this.actions.roll.time : -1
  }

  update(dt: number) {
    this.mixer?.update(dt)
  }

  /** Hold one clip at one moment, for review captures. */
  hold(name: string, seconds: number) {
    if (!this.mixer) return
    for (const [key, action] of Object.entries(this.actions)) {
      action.reset().play()
      action.setEffectiveWeight(key === name ? 1 : 0)
      action.time = key === name ? seconds : 0
    }
    this.mixer.update(0)
  }

  /** Return from a held pose to the floating idle. */
  release() {
    if (!this.mixer) return
    this.mixer.stopAllAction()
    this.actions.idle_float.reset().play()
    this.set('floating')
  }

  private set(state: RigState) {
    this.state = state
    this.onState?.(state)
  }
}
