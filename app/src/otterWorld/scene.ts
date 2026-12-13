import * as THREE from 'three'
import { Habitat, SUN } from './habitat.ts'
import { Otter, type OtterInput, type OtterMode } from './otter.ts'

export type View = 'follow' | 'above' | 'below'
export type Phase = 'float' | 'depart' | 'dive' | 'swim' | 'approach' | 'grab' | 'ascend' | 'surface' | 'crack' | 'eat' | 'sleep'

const { clamp, smoothstep, smootherstep } = THREE.MathUtils

/** Height of the otter's spine while it floats: half in, half out of the water. */
const S = -.05

/**
 * One closed lap: float at the first point, dive, cruise through the kelp,
 * stop above the clam, climb in a wide turn, and come back to the resting place.
 */
const LAP: [number, number, number][] = [
  [1.3, S, .7], [-.4, S, 1.2], [-2.3, -.95, .9], [-3.7, -2.2, 0], [-3.3, -3.4, -1.1], [-1.6, -3.95, -1.2], [.4, -3.6, -.6],
  [2.7, -4.15, -.5], [4.3, -3.5, -.9], [5.1, -2.3, -.3], [4.7, -1.1, .5], [3.4, -.35, .3], [2.2, S, -.1],
]
const SUBMERGE = 1, DEEP = 4, CRUISE_END = 6, FORAGE = 7, EMERGE = 11, ARRIVE = 12
const PER = 100

/** Where the clam sits relative to the otter when it has stopped to pick it up. */
const REACH = new THREE.Vector3(0, -.42, .45)
const NOD = .15
const UP = new THREE.Vector3(0, 1, 0)
const UNDER_SUN = new THREE.Vector3(-2.5, 8, 3).normalize()

const LABEL: Record<Phase, string> = {
  float: 'Floating, rock on chest',
  depart: 'Paddling off on the back',
  dive: 'Rolling over and diving',
  swim: 'Swimming through the kelp',
  approach: 'Reaching for a clam',
  grab: 'Both paws on the shell',
  ascend: 'Swimming up',
  surface: 'Rolling onto the back',
  crack: 'Tapping the shell on the rock',
  eat: 'Eating',
  sleep: 'Resting, eyes closed',
}

type Ripple = { mesh: THREE.Mesh; material: THREE.MeshBasicMaterial; age: number; life: number; size: number }
type Bubble = { sprite: THREE.Sprite; age: number; life: number; size: number; drift: number }

function ringTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 64
  const context = canvas.getContext('2d')!
  context.strokeStyle = '#ffffff'
  context.lineWidth = 7
  context.beginPath()
  context.arc(32, 32, 24, 0, Math.PI * 2)
  context.stroke()
  return new THREE.CanvasTexture(canvas)
}

export class OtterWorld {
  paused = false
  timeScale = 1
  onState: (label: string) => void = () => {}
  onCut: (below: boolean) => void = () => {}
  readonly otter = new Otter()
  readonly habitat: Habitat
  readonly camera = new THREE.PerspectiveCamera(36, 1, .1, 220)
  private readonly host: HTMLElement
  private readonly renderer = new THREE.WebGLRenderer({ antialias: true })
  private readonly scene = new THREE.Scene()
  private readonly fog = new THREE.Fog('#a9b58d', 40, 140)
  private readonly hemi = new THREE.HemisphereLight('#ffffff', '#c9d2b4', 2.1)
  private readonly sun = new THREE.DirectionalLight('#fff4dc', 2.4)
  private readonly curve: THREE.CatmullRomCurve3
  private readonly length: number
  private readonly station: number[]
  private readonly shellSpot = new THREE.Vector3()
  private readonly ripples: Ripple[] = []
  private readonly bubbles: Bubble[] = []
  private last = 0
  private readonly observer: ResizeObserver
  private readonly input: OtterInput = { mode: 'float', thrust: 0, cadence: 0, bend: new THREE.Vector3(), lookAt: null, reachAt: null, eaten: 0 }
  private readonly position = new THREE.Vector3()
  private readonly tangent = new THREE.Vector3()
  private readonly side = new THREE.Vector3(1, 0, 0)
  private readonly focus = new THREE.Vector3()
  private readonly a = new THREE.Vector3()
  private readonly b = new THREE.Vector3()
  private readonly c = new THREE.Vector3()
  private readonly q = new THREE.Quaternion()
  private readonly m = new THREE.Matrix4()
  private view: View = 'follow'
  private phase: Phase = 'float'
  private label = ''
  private time = 0
  private clock = 0
  private s = 0
  private v = 0
  private nod = 0
  private heldSince = -1
  private below = false
  private deep = false
  private snap = true
  private wasUnder = false
  private nextRipple = 1
  private nextBubble = 0

  constructor(host: HTMLElement) {
    this.host = host
    this.curve = new THREE.CatmullRomCurve3(LAP.map(p => new THREE.Vector3(...p)), true, 'centripetal')
    this.curve.arcLengthDivisions = LAP.length * PER
    const lengths = this.curve.getLengths()
    this.length = lengths[lengths.length - 1]
    this.station = LAP.map((_, i) => lengths[i * PER])

    // The clam is placed where the paws will be when the otter stops, so the grasp can be exact.
    this.frame(this.station[FORAGE], 0, NOD, this.otter.root)
    this.shellSpot.copy(REACH).applyQuaternion(this.otter.root.quaternion).add(this.otter.root.position)
    const lane = Array.from({ length: 240 }, (_, i) => this.curve.getPointAt(i / 240))
    this.habitat = new Habitat(lane, this.shellSpot)

    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    this.renderer.toneMapping = THREE.NoToneMapping
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap
    host.append(this.renderer.domElement)

    this.scene.fog = this.fog
    this.sun.castShadow = true
    this.sun.shadow.mapSize.set(2048, 2048)
    const shadow = this.sun.shadow.camera
    shadow.left = shadow.bottom = -11
    shadow.right = shadow.top = 11
    shadow.near = 1
    shadow.far = 60
    this.sun.shadow.bias = -.0005
    this.sun.shadow.normalBias = .02
    this.scene.add(this.hemi, this.sun, this.sun.target, this.habitat.group, this.otter.root)

    const ring = new THREE.RingGeometry(.97, 1, 56).rotateX(-Math.PI / 2)
    for (let i = 0; i < 12; i++) {
      const material = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, depthWrite: false })
      const mesh = new THREE.Mesh(ring, material)
      mesh.position.y = .012
      mesh.renderOrder = 3
      mesh.visible = false
      this.ripples.push({ mesh, material, age: 1, life: 1, size: 1 })
      this.scene.add(mesh)
    }
    const round = new THREE.SpriteMaterial({ map: ringTexture(), transparent: true, opacity: .9, depthWrite: false })
    for (let i = 0; i < 44; i++) {
      const sprite = new THREE.Sprite(round)
      sprite.visible = false
      this.bubbles.push({ sprite, age: 1, life: 1, size: .1, drift: i })
      this.scene.add(sprite)
    }

    this.observer = new ResizeObserver(() => this.resize())
    this.observer.observe(host)
    this.resize()
    this.go('float')
    this.step(0)
    this.renderer.setAnimationLoop(now => this.tick(now))
  }

  setView(view: View) {
    this.view = view
    this.snap = true
  }

  /** Move straight to the start of one part of the lap. Used to review a single action. */
  jump(phase: Phase) {
    const at = this.station
    const start: Record<Phase, number> = {
      float: 0, depart: 0, dive: at[SUBMERGE] - .25, swim: at[DEEP], approach: at[CRUISE_END], grab: at[FORAGE],
      ascend: at[FORAGE], surface: at[EMERGE], crack: 0, eat: 0, sleep: 0,
    }
    this.s = start[phase]
    this.v = 0
    this.heldSince = -1
    const holds = phase === 'ascend' || phase === 'surface' || phase === 'crack' || phase === 'eat'
    if (holds) this.otter.grab(); else this.otter.release()
    this.habitat.shell.visible = !holds
    this.snap = true
    this.go(phase)
  }

  /** The current action, in words. */
  get state() { return this.label }

  dispose() {
    this.renderer.setAnimationLoop(null)
    this.observer.disconnect()
    this.renderer.dispose()
    this.renderer.domElement.remove()
  }

  private resize() {
    const width = Math.max(1, this.host.clientWidth), height = Math.max(1, this.host.clientHeight)
    this.renderer.setSize(width, height)
    this.camera.aspect = width / height
    this.camera.fov = width < height ? 52 : 36
    this.camera.updateProjectionMatrix()
  }

  private tick(now: number) {
    const elapsed = this.last ? Math.min((now - this.last) / 1000, .1) : 0
    this.last = now
    let left = this.paused ? 0 : elapsed * this.timeScale
    if (left === 0) this.step(0)
    while (left > 0) {
      const dt = Math.min(left, 1 / 30)
      this.step(dt)
      left -= dt
    }
    this.renderer.render(this.scene, this.camera)
  }

  private go(phase: Phase) {
    this.phase = phase
    this.clock = 0
  }

  /** Position and facing at a distance along the lap. `roll` turns about the spine, `nod` tips the nose down. */
  private frame(s: number, roll: number, nod: number, target: THREE.Object3D) {
    const u = ((s % this.length) + this.length) % this.length / this.length
    this.curve.getPointAt(u, target.position)
    target.position.y = Math.min(target.position.y, S + .05)
    this.curve.getTangentAt(u, this.tangent)
    this.a.crossVectors(UP, this.tangent)
    if (this.a.lengthSq() > 1e-3) this.side.copy(this.a).normalize()
    this.a.crossVectors(this.tangent, this.side)
    target.quaternion.setFromRotationMatrix(this.m.makeBasis(this.side, this.a, this.tangent))
    target.quaternion.multiply(this.q.setFromAxisAngle(this.a.set(1, 0, 0), nod))
    target.quaternion.multiply(this.q.setFromAxisAngle(this.a.set(0, 0, 1), roll))
  }

  private step(dt: number) {
    const otter = this.otter, at = this.station, input = this.input
    const ease = (rate: number) => 1 - Math.exp(-dt * rate)
    this.time += dt
    this.clock += dt

    let speed = 0, mode: OtterMode = 'float', thrust = 0, nod = -.05
    input.lookAt = input.reachAt = null
    input.eaten = 0
    const turned = smootherstep(this.s, at[EMERGE] - .5, at[ARRIVE] + .2)
    switch (this.phase) {
      case 'float':
        if (this.clock % 5 < 2.4) input.lookAt = this.camera.position
        if (this.clock > 7) this.go('depart')
        break
      case 'depart':
        speed = .75; thrust = .45
        if (this.s >= at[SUBMERGE] - .25) this.go('dive')
        break
      case 'dive':
        speed = 1.7; mode = 'swim'; thrust = 1; nod = 0
        if (this.s >= at[DEEP]) this.go('swim')
        break
      case 'swim':
        speed = 2.1; mode = 'swim'; thrust = 1; nod = 0
        if (this.s >= at[CRUISE_END]) this.go('approach')
        break
      case 'approach': {
        const left = Math.max(0, at[FORAGE] - this.s)
        speed = Math.min(1.7, 1.5 * Math.sqrt(left) + .1)
        mode = left < 1 ? 'reach' : 'swim'
        thrust = clamp(left / 1.5, .15, 1)
        nod = NOD * (1 - smoothstep(left, 0, 1.2))
        input.lookAt = input.reachAt = this.shellSpot
        if (left < .004) { this.s = at[FORAGE]; this.v = 0; this.go('grab') }
        break
      }
      case 'grab':
        nod = NOD
        mode = otter.carrying ? 'carry' : 'reach'
        input.lookAt = input.reachAt = this.shellSpot
        // The paws close only once they are actually on the shell.
        if (!otter.carrying && this.habitat.shell.visible && otter.pawMidWorld(this.a).distanceTo(this.shellSpot) < .07) {
          otter.grab()
          this.habitat.shell.visible = false
          this.heldSince = this.clock
          this.burst(otter.shellWorld(this.a), 5)
        }
        if (otter.carrying ? this.clock - this.heldSince > .45 : this.clock > 2.4) this.go('ascend')
        break
      case 'ascend':
        speed = 1.8; mode = otter.carrying ? 'carry' : 'swim'; thrust = 1; nod = 0
        if (this.s >= at[EMERGE]) this.go('surface')
        break
      case 'surface': {
        const left = this.length - this.s
        speed = Math.min(1.3, 1.2 * left + .1)
        thrust = .4
        mode = turned > .5 ? (otter.carrying ? 'crack' : 'float') : (otter.carrying ? 'carry' : 'swim')
        if (left < .004) { this.s = 0; this.v = 0; this.go(otter.carrying ? 'crack' : 'float') }
        break
      }
      case 'crack':
        mode = 'crack'
        if (this.clock > 3.5) this.go('eat')
        break
      case 'eat':
        mode = 'eat'
        input.eaten = clamp(this.clock / 4.2, 0, 1)
        if (this.clock > 4.4) { otter.release(); this.go('sleep') }
        break
      case 'sleep':
        mode = 'sleep'
        if (this.clock > 5.5) { this.habitat.shell.visible = true; this.go('float') }
        break
    }
    const moving = speed > 0
    this.v += (speed - this.v) * ease(3)
    if (moving) {
      this.s += this.v * dt
      if (this.phase === 'approach') this.s = Math.min(this.s, at[FORAGE])
      if (this.phase === 'surface') this.s = Math.min(this.s, this.length - .001)
    }
    this.nod += (nod - this.nod) * ease(4)

    // The otter lies on its back at the surface, turns belly down to dive, and twirls once on the way.
    const s = this.s
    const roll = Math.PI * (1 + smootherstep(s, at[SUBMERGE] - .2, at[SUBMERGE + 1] + .3))
      + Math.PI * 2 * smootherstep(s, at[DEEP] + .3, at[CRUISE_END] - .3)
      + Math.PI * turned

    // Curvature of the lap, used to bank the body and arc the spine into each turn.
    this.frame(s + .12, 0, 0, otter.root)
    this.b.copy(this.tangent)
    this.frame(s - .12, 0, 0, otter.root)
    this.b.sub(this.tangent).divideScalar(.24)
    const idle = 1 - smoothstep(this.v, 0, .4)
    const afloat = idle * (this.phase === 'grab' ? 0 : 1)
    this.frame(s, 0, this.nod + Math.sin(this.time * .9) * .02 * afloat, otter.root)
    this.b.applyQuaternion(this.q.copy(otter.root.quaternion).invert())
    const flow = smoothstep(this.v, .1, .8)
    const bank = clamp(-this.b.x * this.v * .22, -.5, .5)
    otter.root.quaternion.multiply(this.q.setFromAxisAngle(this.a.set(0, 0, 1), roll + bank + Math.sin(this.time * .7) * .035 * afloat))
    otter.root.position.y += Math.sin(this.time * 1.3) * .012 * afloat
    this.position.copy(otter.root.position)

    input.mode = mode
    input.thrust = thrust
    input.cadence = 3 + 5 * this.v
    // After the roll the body frame is turned, so express the bend in the rolled frame.
    this.b.applyAxisAngle(this.a.set(0, 0, 1), -roll)
    input.bend.set(-this.b.y * flow, this.b.x * flow, 0)
    otter.update(dt, input)

    const label = this.phase === 'ascend' && otter.carrying ? 'Swimming up with the shell' : LABEL[this.phase]
    if (label !== this.label) { this.label = label; this.onState(label) }

    this.effects(dt)
    this.frameCamera(dt)
    this.habitat.update(this.time, dt, this.camera.position, 1)
  }

  private ripple(at: THREE.Vector3, size: number, life: number) {
    const ripple = this.ripples.find(r => r.age >= r.life)
    if (!ripple) return
    ripple.age = 0
    ripple.life = life
    ripple.size = size
    ripple.mesh.position.set(at.x, .012, at.z)
    ripple.mesh.visible = true
  }

  private burst(at: THREE.Vector3, count: number) {
    for (let i = 0; i < count; i++) {
      const bubble = this.bubbles.find(b => b.age >= b.life)
      if (!bubble) return
      bubble.age = 0
      bubble.life = 2.5 + Math.random() * 2.5
      bubble.size = .05 + Math.random() * .09
      bubble.sprite.position.copy(at).add(this.c.set(Math.random() - .5, Math.random() - .5, Math.random() - .5).multiplyScalar(.3))
      bubble.sprite.visible = true
    }
  }

  private effects(dt: number) {
    const otter = this.otter, p = this.position
    const under = p.y < -.3
    if (under !== this.wasUnder) {
      this.ripple(p, 1.9, 2.2)
      this.ripple(p, 1.2, 1.6)
      if (under) this.burst(p, 9)
      this.wasUnder = under
    }
    if (!under && (this.nextRipple -= dt) < 0) {
      this.nextRipple = 2.6
      this.ripple(p, 1.5, 3)
    }
    if (otter.tapped) this.ripple(otter.shellWorld(this.a), .55, 1)
    if (under && this.v > .5 && (this.nextBubble -= dt) < 0) {
      this.nextBubble = .2 + Math.random() * .25
      this.burst(otter.noseWorld(this.a), 1)
    }
    for (const ripple of this.ripples) {
      if (ripple.age >= ripple.life) continue
      ripple.age += dt
      const k = ripple.age / ripple.life
      ripple.mesh.scale.setScalar(ripple.size * (.35 + .65 * Math.sqrt(k)))
      ripple.material.opacity = .42 * (1 - k) ** 1.5
      if (k >= 1) ripple.mesh.visible = false
    }
    for (const bubble of this.bubbles) {
      if (bubble.age >= bubble.life) continue
      bubble.age += dt
      const at = bubble.sprite.position
      at.y += (.35 + bubble.size * 3) * dt
      at.x += Math.sin(this.time * 3 + bubble.drift) * .12 * dt
      bubble.sprite.scale.setScalar(bubble.size * Math.min(1, bubble.age * 6))
      if (bubble.age >= bubble.life || at.y > -.08) { bubble.age = bubble.life; bubble.sprite.visible = false }
    }
  }

  /** Above the water the camera looks down; below it stands off to the side. The switch is a cut, not a move through the surface. */
  private frameCamera(dt: number) {
    const p = this.position
    if (!this.deep && p.y < -.95) this.deep = true
    else if (this.deep && p.y > -.5) this.deep = false
    const below = this.view === 'below' || (this.view === 'follow' && this.deep)
    if (below !== this.below || this.snap) {
      const cut = below !== this.below
      this.below = below
      this.focus.copy(p)
      this.fog.color.set(below ? '#18a3a6' : '#a9b58d')
      this.fog.near = below ? 6 : 40
      this.fog.far = below ? 34 : 140
      this.scene.background = this.fog.color
      this.hemi.color.set(below ? '#eafffb' : '#ffffff')
      this.hemi.groundColor.set(below ? '#8fcabb' : '#c9d2b4')
      this.sun.intensity = below ? 1.7 : 2.4
      this.hemi.intensity = below ? 2.5 : 2.1
      this.snap = false
      if (cut) this.onCut(below)
    }
    this.focus.lerp(p, 1 - Math.exp(-dt * 3))
    const f = this.focus
    if (below) {
      this.camera.position.set(f.x + .6, clamp(f.y + .35, -4.6, -1.6), f.z + 8.2)
      this.camera.lookAt(f.x, f.y - .05, f.z)
      this.sun.target.position.set(f.x, -3.5, f.z - 1)
    } else {
      this.camera.position.set(f.x + .6, 6.6, f.z + 3.45)
      this.camera.lookAt(f.x + .1, 0, f.z - .15)
      this.sun.target.position.set(f.x, 0, f.z)
    }
    this.sun.position.copy(this.sun.target.position).addScaledVector(below ? UNDER_SUN : SUN, 26)
  }
}
