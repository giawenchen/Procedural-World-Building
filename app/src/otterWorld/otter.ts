import * as THREE from 'three'

export type OtterMode = 'float' | 'swim' | 'reach' | 'carry' | 'crack' | 'eat' | 'sleep'

export type OtterInput = {
  mode: OtterMode
  /** Stroke strength, 0 to 1. */
  thrust: number
  /** Stroke rate in radians per second. */
  cadence: number
  /** Path curvature in the otter's own frame: x pitches the spine, y yaws it. */
  bend: THREE.Vector3
  /** World point the head turns toward, if any. */
  lookAt: THREE.Vector3 | null
  /** World point both paws reach for in `reach` mode. */
  reachAt: THREE.Vector3 | null
  /** How much of the held shell has been eaten, 0 to 1. */
  eaten: number
}

type Arm = { side: number; upper: THREE.Mesh; fore: THREE.Mesh; paw: THREE.Mesh; target: THREE.Vector3 }

const MODES: OtterMode[] = ['float', 'swim', 'reach', 'carry', 'crack', 'eat', 'sleep']
const UPPER = .25
const FORE = .24
const SEG = 14
const UP = new THREE.Vector3(0, 1, 0)
const { clamp, smoothstep } = THREE.MathUtils

/**
 * Body cross-sections from tail tip to neck: z, half width, half height.
 * Rest pose is prone: +Z is the nose, +Y is the back, -Y is the belly.
 */
const RINGS: [number, number, number][] = [
  [-1.34, .03, .018], [-1.22, .085, .04], [-1.06, .12, .058], [-.9, .145, .08], [-.75, .2, .13],
  [-.6, .29, .205], [-.42, .35, .255], [-.22, .375, .275], [0, .38, .282], [.2, .37, .276],
  [.38, .345, .262], [.52, .305, .24], [.64, .255, .212], [.74, .21, .185], [.84, .16, .15],
]
const TAIL_TIP = -1.4

/** Spine joints. `mid` is the root; the chest chain runs forward and the hip chain runs back. */
const JOINTS: [string, number, number][] = [
  ['mid', .05, -1], ['chest', .38, 0], ['neck', .66, 1], ['head', .86, 2],
  ['hips', -.32, 0], ['tail1', -.66, 4], ['tail2', -.92, 5], ['tail3', -1.14, 6],
]

const ROCK_CHEST = new THREE.Vector3(.02, -.34, .43)
const ROCK_BELLY = new THREE.Vector3(0, -.345, .1)
const ROCK_ANVIL = new THREE.Vector3(0, -.33, .38)
const ROCK_POUCH = new THREE.Vector3(.27, -.2, .36)
const SHELL_CARRY = new THREE.Vector3(0, -.34, .46)

/** Each ring follows the joints on either side of it, blended across the joint. */
function ringWeights(z: number): number[] {
  const b = .15
  const up = (edge: number) => smoothstep(z, edge - b, edge + b)
  const down = (edge: number) => 1 - smoothstep(z, edge - b, edge + b)
  const chest = up(.38), neck = up(.66), head = up(.86)
  const hips = down(-.32), t1 = down(-.66), t2 = down(-.92), t3 = down(-1.14)
  return [Math.max(0, 1 - chest - hips), chest - neck, neck - head, head, hips - t1, t1 - t2, t2 - t3, t3]
}

function matte(color: string) {
  return new THREE.MeshLambertMaterial({ color })
}

function bodyGeometry() {
  const count = RINGS.length * SEG + 1
  const position = new Float32Array(count * 3)
  const color = new Float32Array(count * 3)
  const dark = new THREE.Color('#3b2921'), warm = new THREE.Color('#5a3f30'), frost = new THREE.Color('#938b85'), tail = new THREE.Color('#2a1c18')
  const c = new THREE.Color()
  RINGS.forEach(([z, w, h], r) => {
    for (let j = 0; j < SEG; j++) {
      const a = j / SEG * Math.PI * 2, s = Math.sin(a), i = (r * SEG + j) * 3
      position[i] = Math.cos(a) * w
      position[i + 1] = s * h * (s < 0 ? .94 : 1)
      position[i + 2] = z
      // Belly is a warmer brown. The hind belly is frosted grey, as in the surface reference.
      const belly = smoothstep(-s, -.1, .9)
      const grey = belly * smoothstep(-z, -.05, .5) * smoothstep(z, -.95, -.7) * (.62 + .16 * Math.sin(a * 3 + z * 9))
      c.copy(dark).lerp(warm, belly * .6).lerp(frost, grey).lerp(tail, smoothstep(-z, .72, 1))
      color[i] = c.r; color[i + 1] = c.g; color[i + 2] = c.b
    }
  })
  const tip = RINGS.length * SEG
  position[tip * 3 + 2] = TAIL_TIP
  color[tip * 3] = tail.r; color[tip * 3 + 1] = tail.g; color[tip * 3 + 2] = tail.b
  const index: number[] = []
  for (let r = 0; r < RINGS.length - 1; r++) for (let j = 0; j < SEG; j++) {
    const a = r * SEG + j, b = r * SEG + (j + 1) % SEG, d = a + SEG, e = b + SEG
    index.push(a, b, d, b, e, d)
  }
  for (let j = 0; j < SEG; j++) index.push(j, tip, (j + 1) % SEG)
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(position, 3))
  geometry.setAttribute('color', new THREE.BufferAttribute(color, 3))
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  return geometry
}

/** A webbed hind foot: narrow at the ankle, fanned and thin at the toes. Runs along -Z. */
function flipperGeometry() {
  const rings = 9, seg = 10
  const position: number[] = [], color: number[] = [], index: number[] = []
  const dark = new THREE.Color('#33241d'), frost = new THREE.Color('#8f8781'), pale = new THREE.Color('#d6cfc6')
  const c = new THREE.Color()
  for (let r = 0; r < rings; r++) {
    const t = r / (rings - 1)
    const fan = smoothstep(t, 0, .7)
    const round = t > .8 ? Math.sqrt(Math.max(0, 1 - ((t - .8) / .2) ** 2)) : 1
    const w = (.06 + .1 * fan) * round + .004, h = (.058 - .042 * t) * (.35 + .65 * round)
    for (let j = 0; j < seg; j++) {
      const a = j / seg * Math.PI * 2
      position.push(Math.cos(a) * w, Math.sin(a) * h, -t * .5)
      c.copy(dark).lerp(frost, smoothstep(t, .08, .6)).lerp(pale, smoothstep(t, .55, 1) * (.3 + .6 * Math.cos(a) ** 2))
      color.push(c.r, c.g, c.b)
    }
  }
  for (let r = 0; r < rings - 1; r++) for (let j = 0; j < seg; j++) {
    const a = r * seg + j, b = r * seg + (j + 1) % seg, d = a + seg, e = b + seg
    index.push(a, d, b, b, d, e)
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(position, 3))
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(color, 3))
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  return geometry
}

/** A small clam: two shallow domes. Used for the prey on the seabed and in the paws. */
export function makeShell() {
  const shell = new THREE.Group()
  const dome = new THREE.SphereGeometry(.085, 9, 5, 0, Math.PI * 2, 0, Math.PI / 2)
  const top = new THREE.Mesh(dome, new THREE.MeshLambertMaterial({ color: '#f4d3b3', flatShading: true }))
  top.scale.y = .5
  const bottom = new THREE.Mesh(dome, new THREE.MeshLambertMaterial({ color: '#dfae8b', flatShading: true }))
  bottom.scale.y = -.38
  shell.add(top, bottom)
  shell.traverse(o => { o.castShadow = true })
  return shell
}

/**
 * One sea otter. The scene owns `root` (where it is and which way it faces).
 * This class owns the pose: spine, head, forelegs, hind feet, and what the paws hold.
 */
export class Otter {
  readonly root = new THREE.Group()
  /** True for the one frame in which the shell strikes the rock. */
  tapped = false
  private readonly body = new THREE.Group()
  private readonly joints: THREE.Object3D[] = []
  private readonly bind: THREE.Matrix4[] = []
  private readonly skinMatrix: THREE.Matrix4[] = []
  private readonly ringWeight = RINGS.map(([z]) => ringWeights(z))
  private readonly geometry = bodyGeometry()
  private readonly rest: Float32Array
  private readonly eyes: THREE.Group[] = []
  private readonly ears: THREE.Mesh[] = []
  private readonly arms: Arm[] = []
  private readonly flippers: THREE.Group[] = []
  private readonly rock: THREE.Mesh
  private readonly shell = makeShell()
  private readonly mouth = new THREE.Object3D()
  private readonly nose = new THREE.Object3D()
  private readonly weights: Record<OtterMode, number> = { float: 1, swim: 0, reach: 0, carry: 0, crack: 0, eat: 0, sleep: 0 }
  private readonly bend = new THREE.Vector3()
  private readonly rockPos = ROCK_CHEST.clone()
  private readonly shellPos = SHELL_CARRY.clone()
  private readonly inverse = new THREE.Matrix4()
  private readonly matrix = new THREE.Matrix4()
  private readonly blend = new Float64Array(16)
  private readonly v = new THREE.Vector3()
  private readonly v2 = new THREE.Vector3()
  private readonly v3 = new THREE.Vector3()
  private readonly goal = new THREE.Vector3()
  private readonly elbow = new THREE.Vector3()
  private time = 0
  private phase = 0
  private thrust = 0
  private lookYaw = 0
  private lookPitch = 0
  private holding = false
  private crackClock = 0
  private taps = 0
  private open = 1

  constructor() {
    this.root.add(this.body)
    for (const [name, z, parent] of JOINTS) {
      const joint = new THREE.Object3D()
      joint.name = name
      joint.position.z = z - (parent < 0 ? 0 : JOINTS[parent][1])
      ;(parent < 0 ? this.body : this.joints[parent]).add(joint)
      this.joints.push(joint)
      this.bind.push(new THREE.Matrix4().makeTranslation(0, 0, -z))
      this.skinMatrix.push(new THREE.Matrix4())
    }
    this.rest = (this.geometry.getAttribute('position').array as Float32Array).slice()
    const trunk = new THREE.Mesh(this.geometry, new THREE.MeshLambertMaterial({ vertexColors: true }))
    trunk.name = 'trunk'
    trunk.frustumCulled = false
    this.body.add(trunk)

    this.buildHead(this.joints[3])
    const limb = matte('#33241d'), pad = matte('#291c17')
    const upper = new THREE.CapsuleGeometry(.088, UPPER, 3, 8).translate(0, UPPER / 2, 0)
    const fore = new THREE.CapsuleGeometry(.072, FORE, 3, 8).translate(0, FORE / 2, 0)
    const paw = new THREE.SphereGeometry(.078, 9, 6).scale(1.1, .8, 1.15)
    for (const side of [-1, 1]) {
      const arm: Arm = { side, upper: new THREE.Mesh(upper, limb), fore: new THREE.Mesh(fore, limb), paw: new THREE.Mesh(paw, pad), target: new THREE.Vector3(side * .13, -.36, .43) }
      arm.paw.name = side < 0 ? 'paw-left' : 'paw-right'
      this.body.add(arm.upper, arm.fore, arm.paw)
      this.arms.push(arm)
      const pivot = new THREE.Group()
      pivot.position.set(side * .2, -.04, -.2)
      pivot.add(new THREE.Mesh(flipperGeometry(), new THREE.MeshLambertMaterial({ vertexColors: true })))
      this.joints[4].add(pivot)
      this.flippers.push(pivot)
    }
    this.rock = new THREE.Mesh(new THREE.DodecahedronGeometry(.15, 0).scale(1.15, .7, .95), new THREE.MeshLambertMaterial({ color: '#99968c', flatShading: true }))
    this.rock.name = 'rock'
    this.shell.name = 'held-shell'
    this.shell.visible = false
    this.body.add(this.rock, this.shell)
    this.root.traverse(o => { o.castShadow = true })
    this.update(0, { mode: 'float', thrust: 0, cadence: 0, bend: new THREE.Vector3(), lookAt: null, reachAt: null, eaten: 0 })
  }

  private buildHead(joint: THREE.Object3D) {
    const cream = matte('#f1dfb6'), patch = matte('#2b1e1b'), ink = matte('#231816')
    const add = (geometry: THREE.BufferGeometry, material: THREE.Material, parent: THREE.Object3D = joint) => {
      const mesh = new THREE.Mesh(geometry, material)
      parent.add(mesh)
      return mesh
    }
    // Skull: a slightly flattened ball with fuller cheeks, centred a little ahead of the neck joint.
    const skull = new THREE.SphereGeometry(1, 20, 14).scale(.31, .285, .295).translate(0, .03, .1)
    const p = skull.getAttribute('position')
    for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) * (1 + .07 * smoothstep(.03 - p.getY(i), 0, .2)))
    skull.computeVertexNormals()
    add(skull, cream)
    add(new THREE.SphereGeometry(1, 14, 10).scale(.125, .09, .095).translate(0, -.05, .345), matte('#f7ead0'))
    add(new THREE.SphereGeometry(1, 10, 8).scale(.06, .042, .034).translate(0, -.014, .448), ink)

    // Mouth: a short line under the nose and two small arcs.
    const mouth = new THREE.Group()
    mouth.position.set(0, -.062, .436)
    mouth.rotation.x = .38
    joint.add(mouth)
    add(new THREE.BoxGeometry(.008, .034, .008).translate(0, .008, 0), ink, mouth)
    for (const side of [-1, 1]) {
      const arc = add(new THREE.TorusGeometry(.027, .0055, 5, 10, Math.PI), ink, mouth)
      arc.position.set(side * .027, -.008, -.004)
      arc.rotation.set(0, side * .25, Math.PI)
    }

    const whisker = matte('#6f5848')
    for (const side of [-1, 1]) {
      // Eye patch on the skull surface, tilted so the top leans in. Scaling the group in Y closes the eye.
      const yaw = side * .44, pitch = .1
      const d = this.v.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch))
      const eye = new THREE.Group()
      eye.position.set(d.x * .318, .03 + d.y * .285, .1 + d.z * .295)
      const n = this.v2.set(d.x / .318, d.y / .285, d.z / .295).normalize()
      const x = this.v3.crossVectors(UP, n).normalize()
      eye.quaternion.setFromRotationMatrix(this.matrix.makeBasis(x, new THREE.Vector3().crossVectors(n, x), n))
      eye.rotateZ(side * .38)
      eye.name = side < 0 ? 'eye-left' : 'eye-right'
      add(new THREE.SphereGeometry(1, 12, 8).scale(.057, .078, .014), patch, eye)
      add(new THREE.SphereGeometry(1, 8, 6).scale(.016, .016, .008).translate(-side * .012, .024, .012), matte('#ffffff'), eye)
      joint.add(eye)
      this.eyes.push(eye)

      const ear = add(new THREE.SphereGeometry(.052, 8, 6).scale(.8, 1, .5), matte('#4a3327'))
      ear.position.set(side * .272, .17, .15)
      ear.rotation.y = side * .9
      this.ears.push(ear)

      for (let i = 0; i < 3; i++) {
        const dir = new THREE.Vector3(side, -.22 + i * .2, .12).normalize()
        const hair = add(new THREE.BoxGeometry(.11, .005, .005), whisker)
        hair.position.set(side * .1, -.062 + i * .012, .395).addScaledVector(dir, .055)
        hair.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), dir)
      }
    }
    this.mouth.position.set(0, -.11, .5)
    this.nose.position.set(0, -.012, .47)
    joint.add(this.mouth, this.nose)
  }

  /** The paws close on the shell where they are now. The scene calls this once they have reached it. */
  grab() {
    if (this.holding) return
    this.holding = true
    this.pawMid(this.shellPos)
    this.shell.position.copy(this.shellPos)
    this.shell.visible = true
  }

  release() {
    this.holding = false
    this.shell.visible = false
  }

  get carrying() { return this.holding }
  /** 1 is open, about 0.16 is shut. */
  get eyesOpen() { return this.open }

  /** Midpoint between the two paws, in body space. */
  private pawMid(out: THREE.Vector3) {
    return out.addVectors(this.arms[0].paw.position, this.arms[1].paw.position).multiplyScalar(.5)
  }

  pawMidWorld(out: THREE.Vector3) { return this.body.localToWorld(this.pawMid(out)) }
  pawWorld(side: number, out: THREE.Vector3) { return this.body.localToWorld(out.copy(this.arms[side < 0 ? 0 : 1].paw.position)) }
  shellWorld(out: THREE.Vector3) { return this.body.localToWorld(out.copy(this.shell.position)) }
  noseWorld(out: THREE.Vector3) { return this.nose.getWorldPosition(out) }

  update(dt: number, input: OtterInput) {
    this.tapped = false
    dt = Number.isFinite(dt) ? clamp(dt, 0, .05) : 0
    this.time += dt
    const t = this.time
    const ease = (rate: number) => 1 - Math.exp(-dt * rate)

    let sum = 0
    for (const m of MODES) { this.weights[m] += ((m === input.mode ? 1 : 0) - this.weights[m]) * ease(5); sum += this.weights[m] }
    for (const m of MODES) this.weights[m] /= sum
    const w = this.weights
    const supine = w.float + w.crack + w.eat + w.sleep
    const prone = 1 - supine
    this.thrust += (clamp(input.thrust, 0, 1) - this.thrust) * ease(4)
    this.phase += dt * input.cadence
    this.bend.lerp(input.bend, ease(6))
    const A = this.thrust, ph = this.phase

    // Spine. Positive x on a forward joint tucks the chin toward the belly; the hip chain is mirrored.
    const [mid, chest, neck, head, hips, tail1, tail2, tail3] = this.joints
    const arc = (length: number, curve: number) => clamp(length * curve, -.4, .4)
    const bx = this.bend.x, by = this.bend.y
    const breath = Math.sin(t * 1.5)
    const tuck = 1.2 * w.float + 1.5 * w.crack + 2.05 * w.eat + 1.08 * w.sleep
    const nibble = w.eat * Math.sin(t * 10) * .05
    mid.rotation.set(A * .05 * Math.sin(ph + 1.2), 0, 0)
    chest.rotation.set(.1 * supine + breath * .018 * supine - A * .05 * Math.sin(ph + .5) + arc(.33, bx), arc(.33, by), 0)
    neck.rotation.set(tuck * .42 - .1 * w.swim - .04 * w.carry + .16 * w.reach + A * .04 * Math.sin(ph + .2) + arc(.28, bx) + this.lookPitch * .4, arc(.28, by) + this.lookYaw * .45, 0)
    head.rotation.set(tuck * .5 - .14 * w.swim - .1 * w.carry + .22 * w.reach + arc(.2, bx) + this.lookPitch * .6 + nibble, this.lookYaw * .55, Math.sin(t * .6) * .05 * supine)
    hips.rotation.set(-.1 * supine + A * .16 * Math.sin(ph - .8) - arc(.37, bx), -arc(.37, by), 0)
    tail1.rotation.set(-.12 * supine + A * .24 * Math.sin(ph - 1.6) - arc(.34, bx), -arc(.34, by) + supine * .14 * Math.sin(t * .9), 0)
    tail2.rotation.set(-.08 * supine + A * .3 * Math.sin(ph - 2.3) - arc(.26, bx), -arc(.26, by) + supine * .12 * Math.sin(t * .9 - .6), 0)
    tail3.rotation.set(A * .3 * Math.sin(ph - 3), supine * .1 * Math.sin(t * .9 - 1.2), 0)
    this.body.position.y = A * .03 * Math.sin(ph)

    // Hind feet kick together when swimming, and fan out of the water when floating.
    this.flippers.forEach((flipper, i) => {
      const side = i ? 1 : -1
      const idle = Math.sin(t * 1.7 + i * 2.1)
      flipper.rotation.set(
        -.8 * supine + A * .55 * Math.sin(ph - 2.1) + supine * .1 * Math.sin(t * 1.1 + i),
        -side * (.28 + .42 * supine + .1 * idle * supine),
        side * .25 * supine,
      )
    })

    const cycle = t % 4.3
    const blink = cycle > 4.14 || (cycle > 1.9 && cycle < 2.02) ? 1 : 0
    const shut = Math.max(blink, smoothstep(w.sleep, .3, .7))
    this.open += ((1 - .84 * shut) - this.open) * ease(shut ? 30 : 16)
    this.eyes.forEach(eye => { eye.scale.y = this.open })
    this.ears.forEach((ear, i) => { ear.rotation.z = (i ? -1 : 1) * .5 * Math.max(0, Math.sin(t * .83 + i * 1.9)) ** 24 })

    this.root.updateMatrixWorld(true)
    this.inverse.copy(this.body.matrixWorld).invert()

    // Head follows a point of interest by nudging neck and head until the face points at it.
    if (input.lookAt) {
      const v = head.worldToLocal(this.v.copy(input.lookAt))
      this.lookYaw = clamp(this.lookYaw + clamp(Math.atan2(v.x, v.z), -1, 1) * ease(3.5), -.75, .75)
      this.lookPitch = clamp(this.lookPitch + clamp(Math.atan2(-v.y, Math.hypot(v.x, v.z)), -1, 1) * ease(3.5), -.45, .45)
    } else {
      this.lookYaw *= Math.exp(-dt * 2.5)
      this.lookPitch *= Math.exp(-dt * 2.5)
    }

    // The rock rides on the chest at the surface and tucks under a foreleg when swimming.
    this.goal.set(0, 0, 0).addScaledVector(ROCK_CHEST, w.float).addScaledVector(ROCK_BELLY, w.sleep)
      .addScaledVector(ROCK_ANVIL, w.crack + w.eat).addScaledVector(ROCK_POUCH, prone)
    this.rockPos.lerp(this.goal, ease(7))
    this.rock.position.copy(this.rockPos)
    this.rock.scale.setScalar(1 - .42 * prone)
    this.rock.rotation.set(.2, .4 + Math.sin(t * .8) * .25 * w.float, .1)

    const shoulder = this.matrix.multiplyMatrices(this.inverse, chest.matrixWorld)
    const size = 1 - .85 * clamp(input.eaten, 0, 1)
    const grip = .035 + .045 * size
    if (this.holding) {
      // Crack: lift slowly, strike quickly. Eat: bring the shell to the mouth and nibble.
      if (w.crack > .8) this.crackClock += dt
      else if (w.crack < .1) { this.crackClock = 0; this.taps = 0 }
      const beat = this.crackClock / .6, f = beat - Math.floor(beat)
      if (Math.floor(beat) > this.taps) { this.taps = Math.floor(beat); this.tapped = true }
      const lift = f < .68 ? .12 * Math.sin(f / .68 * Math.PI / 2) : .12 * (1 - ((f - .68) / .32) ** 2)
      const bite = this.v.setFromMatrixPosition(this.mouth.matrixWorld).applyMatrix4(this.inverse)
      const near = w.eat + w.float + w.sleep, carried = Math.max(0, 1 - w.crack - near)
      this.goal.set(0, 0, 0).addScaledVector(SHELL_CARRY, carried)
        .addScaledVector(this.v2.set(0, ROCK_ANVIL.y - .1 - lift, ROCK_ANVIL.z + .01), w.crack)
        .addScaledVector(bite, near)
      this.shellPos.lerp(this.goal, ease(14))
      // The shell never goes further than both paws can follow; the head comes down to meet it.
      const between = this.v.set(0, -.1, .12).applyMatrix4(shoulder)
      const limit = Math.sqrt((UPPER + FORE - .02) ** 2 - (.25 - grip) ** 2)
      this.shellPos.sub(between).clampLength(0, limit).add(between)
    }
    this.shell.position.copy(this.shellPos)
    this.shell.scale.setScalar(size)
    this.shell.rotation.set(Math.PI + .5 * (w.eat + w.crack), 0, 0)

    const reach = input.reachAt ? this.v3.copy(input.reachAt).applyMatrix4(this.inverse) : null
    for (const arm of this.arms) {
      const s = arm.side
      if (this.holding) {
        // Both paws stay pressed on the shell for as long as it is held.
        arm.target.copy(this.shellPos).x += s * grip
      } else {
        const reaching = reach ? w.reach : 0
        this.goal.set(0, 0, 0)
          .addScaledVector(this.v.copy(this.rockPos).add(this.v2.set(s * .16, -.02, 0)), w.float)
          .addScaledVector(this.v.set(s * .07, -.33, .3), w.sleep)
          .addScaledVector(this.v.set(s * .17, -.25, .27), 1 - w.float - w.sleep - reaching)
        if (reach) this.goal.addScaledVector(this.v.copy(reach).add(this.v2.set(s * .055, 0, 0)), reaching)
        arm.target.lerp(this.goal, ease(12))
      }
      this.solveArm(arm, this.v.set(s * .25, -.1, .12).applyMatrix4(shoulder))
    }
    this.skin()
  }

  /** Two-bone reach: the shoulder and wrist are given, the elbow bends out to the side and back. */
  private solveArm(arm: Arm, shoulder: THREE.Vector3) {
    const to = this.v2.subVectors(arm.target, shoulder)
    const distance = clamp(to.length(), .09, UPPER + FORE - .004)
    to.normalize()
    const along = (UPPER * UPPER + distance * distance - FORE * FORE) / (2 * distance)
    const out = Math.sqrt(Math.max(0, UPPER * UPPER - along * along))
    const pole = this.goal.set(arm.side, -.15, -.55)
    pole.addScaledVector(to, -pole.dot(to)).normalize()
    this.elbow.copy(shoulder).addScaledVector(to, along).addScaledVector(pole, out)
    const wrist = this.goal.copy(shoulder).addScaledVector(to, distance)
    arm.upper.position.copy(shoulder)
    arm.upper.quaternion.setFromUnitVectors(UP, this.v2.subVectors(this.elbow, shoulder).normalize())
    arm.fore.position.copy(this.elbow)
    arm.fore.quaternion.setFromUnitVectors(UP, this.v2.subVectors(wrist, this.elbow).normalize())
    arm.paw.position.copy(wrist)
    arm.paw.quaternion.copy(arm.fore.quaternion)
  }

  /** Linear blend skinning on the CPU, so normals, shadows and bounds follow the bent spine. */
  private skin() {
    const attribute = this.geometry.getAttribute('position') as THREE.BufferAttribute
    const out = attribute.array as Float32Array, rest = this.rest, m = this.blend
    this.joints.forEach((joint, j) => this.skinMatrix[j].multiplyMatrices(this.inverse, joint.matrixWorld).multiply(this.bind[j]))
    for (let r = 0; r <= RINGS.length; r++) {
      const tip = r === RINGS.length
      const weights = this.ringWeight[tip ? 0 : r]
      m.fill(0)
      for (let j = 0; j < weights.length; j++) {
        if (weights[j] < 1e-4) continue
        const e = this.skinMatrix[j].elements
        for (let k = 0; k < 16; k++) m[k] += e[k] * weights[j]
      }
      const start = tip ? RINGS.length * SEG : r * SEG, end = tip ? start + 1 : start + SEG
      for (let i = start * 3; i < end * 3; i += 3) {
        const x = rest[i], y = rest[i + 1], z = rest[i + 2]
        out[i] = m[0] * x + m[4] * y + m[8] * z + m[12]
        out[i + 1] = m[1] * x + m[5] * y + m[9] * z + m[13]
        out[i + 2] = m[2] * x + m[6] * y + m[10] * z + m[14]
      }
    }
    attribute.needsUpdate = true
    this.geometry.computeVertexNormals()
  }
}
