import * as THREE from 'three'

type Mode = 'float' | 'swim' | 'dive' | 'forage' | 'eat' | 'sleep'
type Ring = readonly [z: number, width: number, depth: number, y?: number]
type Arm = {
  side: number
  socket: THREE.Group
  upper: THREE.Bone
  lower: THREE.Bone
  wrist: THREE.Bone
  target: THREE.Vector3
}

const UP = new THREE.Vector3(0, 1, 0)
const UPPER = .36
const LOWER = .34
const damp = (a: number, b: number, k: number) => a + (b - a) * k
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))

/** Low-poly Sekiu. Rest pose: +Z toward the nose, +Y toward the belly.
 * The scene owns the root transform. About 2.3 units from nose to tail.
 * Flat color blocks follow the turquoise-water otter reference:
 * charcoal body, cream face, short muzzle, paws and hind flippers.
 */
export class SekiuRig {
  readonly root = new THREE.Group()
  private readonly pose = new THREE.Group()
  private readonly spine: THREE.Bone[] = []
  private readonly neck = new THREE.Group()
  private readonly head = new THREE.Group()
  private readonly jaw = new THREE.Group()
  private readonly mouthAnchor = new THREE.Object3D()
  private readonly arms: Arm[] = []
  private readonly hips: THREE.Group[] = []
  private readonly ankles: THREE.Group[] = []
  private readonly tail: THREE.Bone[] = []
  private readonly eyes: THREE.Mesh[] = []
  private readonly lids: THREE.Mesh[] = []
  private readonly food = new THREE.Group()
  private readonly shellLid = new THREE.Group()
  private readonly meshes: THREE.SkinnedMesh[] = []
  private readonly geometries = new Set<THREE.BufferGeometry>()
  private readonly materials = new Set<THREE.Material>()
  private readonly v = new THREE.Vector3()
  private readonly v2 = new THREE.Vector3()
  private readonly direction = new THREE.Vector3()
  private readonly elbow = new THREE.Vector3()
  private readonly pole = new THREE.Vector3()
  private readonly rotation = new THREE.Quaternion()
  private readonly palmQuat = new THREE.Quaternion()
  private readonly basis = new THREE.Matrix4()
  private readonly poseRotation = new THREE.Quaternion()
  private readonly xAxis = new THREE.Vector3()
  private readonly yAxis = new THREE.Vector3()
  private readonly zAxis = new THREE.Vector3()
  private readonly palm = new THREE.Vector3()
  private readonly reach = new THREE.Vector3(0, .1, .58)
  private readonly weights: Record<Mode, number> = {
    float: 1, swim: 0, dive: 0, forage: 0, eat: 0, sleep: 0,
  }
  private phase = 0
  private travel = 0
  private animationTime = 0
  private carrying = false
  private eating = false
  private pickupProgress = 1
  private disposed = false
  private lastYaw = 0
  private lastY = 0
  private yawRate = 0
  private vertical = 0

  constructor() {
    this.root.name = 'Sekiu'
    this.pose.name = 'body-pose'
    this.root.add(this.pose)
    const fur = this.lambert('#3a342f')
    const deep = this.lambert('#1c1918')
    const cream = this.lambert('#f4efe4')
    const muzzle = this.lambert('#f7f3ea')
    const nose = this.lambert('#d98984')
    const earInner = this.lambert('#e7b2a8')
    const paw = this.lambert('#241f1d')

    const joints = [-.55, -.12, .22, .5]
    joints.forEach((z, i) => {
      const bone = new THREE.Bone()
      bone.name = ['pelvis', 'lumbar', 'chest', 'neck-base'][i]
      bone.position.z = i ? z - joints[i - 1] : z
      ;(i ? this.spine[i - 1] : this.pose).add(bone)
      this.spine.push(bone)
    })
    // A faceted oval, close to the reference silhouette, with a short neck in front.
    const torso = new THREE.SphereGeometry(1, 10, 8)
    torso.scale(.52, .3, .74)
    torso.translate(0, .04, -.06)
    this.skin(torso, fur, this.pose, this.spine, joints)
    const neckBulb = new THREE.Mesh(new THREE.SphereGeometry(.16, 7, 5), fur)
    neckBulb.scale.set(1, .85, 1.2)
    neckBulb.position.set(0, .06, .08)
    this.neck.add(neckBulb)

    this.neck.position.set(0, .03, .08)
    this.spine[3].add(this.neck)
    const neckMesh = new THREE.Mesh(new THREE.CylinderGeometry(.115, .15, .18, 7), fur)
    neckMesh.rotation.x = Math.PI / 2
    neckMesh.position.set(0, .02, .02)
    this.neck.add(neckMesh)
    this.head.name = 'head'
    this.head.position.set(0, .05, .22)
    this.neck.add(this.head)
    const cranium = new THREE.SphereGeometry(.36, 8, 6)
    this.pushMuzzle(cranium)
    this.mesh(cranium, cream, this.head)
    const cap = new THREE.Mesh(new THREE.SphereGeometry(.335, 8, 5, 0, Math.PI * 2, Math.PI * .52, Math.PI * .48), fur)
    cap.position.set(0, -.07, -.05)
    cap.scale.set(1, .78, .96)
    this.head.add(cap)

    for (const side of [-1, 1]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(.07, .16, 4), deep)
      ear.position.set(side * .3, .34, .02)
      ear.rotation.z = side * -.7
      ear.rotation.x = -.25
      this.head.add(ear)
      const inner = new THREE.Mesh(new THREE.ConeGeometry(.03, .055, 4), earInner)
      inner.position.set(0, -.012, .018)
      ear.add(inner)
      const eye = this.mesh(new THREE.SphereGeometry(1, 6, 4), this.lambert('#171513'), this.head)
      eye.scale.set(.078, .055, .024)
      eye.position.copy(new THREE.Vector3(side * .48, .92, .02).normalize().multiplyScalar(.405))
      eye.name = side < 0 ? 'eye-left' : 'eye-right'
      this.eyes.push(eye)
      const glint = this.mesh(new THREE.SphereGeometry(1, 4, 3), this.lambert('#fffaf2'), eye)
      glint.scale.set(.28, .28, .28)
      glint.position.set(-.25, .35, .7)
      const lid = this.mesh(new THREE.SphereGeometry(1, 6, 3), deep, this.head)
      lid.scale.set(.08, .014, .018)
      lid.position.copy(eye.position).add(new THREE.Vector3(0, .02, .01))
      lid.rotation.z = side * -.15
      lid.visible = false
      this.lids.push(lid)
      const whisker = this.lambert('#e6dccb')
      for (let j = 0; j < 3; j++) {
        const hair = this.mesh(new THREE.BoxGeometry(.16, .006, .006), whisker, this.head)
        hair.position.set(side * .2, .04 - j * .012, .24 + j * .02)
        hair.rotation.y = side * .25
        hair.rotation.z = side * (j - 1) * .08
      }
    }
    const snout = this.mesh(new THREE.SphereGeometry(.15, 6, 5), muzzle, this.head)
    snout.scale.set(.72, .55, .95)
    snout.position.set(0, .02, .28)
    const noseMesh = this.mesh(new THREE.SphereGeometry(.05, 5, 4), nose, this.head)
    noseMesh.name = 'nose'
    noseMesh.scale.set(1.45, .85, 1.05)
    noseMesh.position.set(0, .1, .4)
    this.jaw.position.set(0, -.01, .3)
    this.head.add(this.jaw)
    this.mesh(new THREE.SphereGeometry(.09, 5, 4), muzzle, this.jaw).scale.set(1.1, .45, .8)
    this.mouthAnchor.name = 'mouth-anchor'
    this.mouthAnchor.position.set(0, .02, .08)
    this.jaw.add(this.mouthAnchor)
    const mouth = this.mesh(new THREE.BoxGeometry(.07, .008, .012), deep, this.jaw)
    mouth.position.set(0, .015, .07)

    for (const side of [-1, 1]) {
      const socket = new THREE.Group()
      socket.position.set(side * .4, .1, .02)
      this.spine[2].add(socket)
      const upper = new THREE.Bone(), lower = new THREE.Bone(), wrist = new THREE.Bone()
      upper.name = `${side < 0 ? 'left' : 'right'}-upper-arm`
      lower.name = `${side < 0 ? 'left' : 'right'}-forearm`
      wrist.name = `${side < 0 ? 'left' : 'right'}-wrist`
      socket.add(upper); upper.add(lower); lower.add(wrist)
      lower.position.y = UPPER
      wrist.position.y = LOWER
      const arm = this.loft([
        [0, .075, .068], [.14, .068, .06], [UPPER, .055, .05],
        [UPPER + .04, .05, .046], [UPPER + LOWER - .04, .042, .038], [UPPER + LOWER, .038, .034],
      ], 6)
      this.bindArm(arm, UPPER, LOWER)
      arm.rotateX(-Math.PI / 2)
      this.skin(arm, fur, socket, [upper, lower, wrist])
      this.paw(wrist, paw)
      this.arms.push({
        side, socket, upper, lower, wrist,
        target: new THREE.Vector3(side * .12, .28, .16),
      })

      const hip = new THREE.Group(), ankle = new THREE.Group()
      hip.position.set(side * .3, .04, -.02)
      this.spine[0].add(hip)
      ankle.position.set(side * .08, -.01, -.12)
      hip.add(ankle)
      this.flipper(ankle, deep, side)
      this.hips.push(hip)
      this.ankles.push(ankle)
    }

    const tailParent = new THREE.Group()
    tailParent.position.set(0, .01, -.08)
    tailParent.rotation.y = Math.PI
    this.spine[0].add(tailParent)
    const tailJoints = [0, .16, .3]
    tailJoints.forEach((z, i) => {
      const bone = new THREE.Bone()
      bone.name = `tail-${i}`
      bone.position.z = i ? z - tailJoints[i - 1] : 0
      ;(i ? this.tail[i - 1] : tailParent).add(bone)
      this.tail.push(bone)
    })
    this.skin(this.loft([
      [0, .18, .11], [.14, .12, .07], [.28, .05, .03],
    ], 5), fur, tailParent, this.tail, [0, .16])

    this.food.name = 'held-clam'
    this.pose.add(this.food)
    this.food.visible = false
    const shell = this.lambert('#e8c27a')
    const shellDeep = this.lambert('#b8894a')
    const shellIn = this.lambert('#f4e2c4')
    this.oval(this.food, shell, [.11, .04, .09], [0, 0, 0])
    this.oval(this.food, shellIn, [.09, .012, .072], [0, .028, 0])
    this.shellLid.position.set(0, .03, -.07)
    this.food.add(this.shellLid)
    this.oval(this.shellLid, shell, [.108, .032, .086], [0, .01, .07])
    this.oval(this.shellLid, shellDeep, [.09, .008, .07], [0, .03, .07])
    this.food.scale.setScalar(1.35)

    this.root.updateMatrixWorld(true)
    for (const mesh of this.meshes) mesh.bind(mesh.skeleton)
    this.lastYaw = this.root.rotation.y
    this.lastY = this.root.position.y
    this.update(0, 0, 'float', 0)
  }

  /** Parent owns pickup. A new clam starts at the paw reach point, then settles on the chest. */
  setCarrying(value: boolean): void {
    if (this.disposed || value === this.carrying) return
    this.carrying = value
    if (value && !this.food.visible) {
      this.pickupProgress = 0
      this.food.position.copy(this.reach)
      this.food.rotation.set(-.2, 0, 0)
      this.shellLid.rotation.x = 0
    }
    this.food.visible = this.carrying || this.eating
  }

  /** World-space center of the held clam, or the empty-paw reach point before pickup. */
  getGripWorldPosition(): THREE.Vector3 {
    if (this.food.visible) return this.food.getWorldPosition(new THREE.Vector3())
    return this.pose.localToWorld(this.reach.clone())
  }

  update(t: number, dt: number, mode: Mode, speed: number): void {
    if (this.disposed) return
    dt = Number.isFinite(dt) ? Math.max(0, Math.min(dt, .1)) : 0
    if (dt > 0) {
      this.animationTime = Number.isFinite(t) ? t : this.animationTime + dt
      this.eating = mode === 'eat'
      this.pickupProgress = Math.min(1, this.pickupProgress + dt / .75)
      this.yawRate = wrap(this.root.rotation.y - this.lastYaw) / dt
      this.vertical = (this.root.position.y - this.lastY) / dt
      this.lastYaw = this.root.rotation.y
      this.lastY = this.root.position.y
    }
    t = this.animationTime
    speed = Number.isFinite(speed) ? Math.max(0, Math.min(speed, 4)) : 0
    const settle = 1 - Math.exp(-dt * 3.2)
    for (const key of Object.keys(this.weights) as Mode[]) {
      this.weights[key] = damp(this.weights[key], key === mode ? 1 : 0, settle)
    }
    const w = this.weights
    const swimming = w.swim + w.dive + w.forage
    this.travel = damp(this.travel, speed, 1 - Math.exp(-dt * 4))
    this.phase += dt * (2.2 + this.travel * 2.4)
    const bank = THREE.MathUtils.clamp(-this.yawRate * .12, -.22, .22) * swimming
    // Roll around the long axis. Zero keeps the belly up; a full turn lays the otter prone.
    this.pose.rotation.z = Math.PI * swimming + bank + (1 - swimming) * Math.sin(t * .7) * .03
    const divePitch = .62 * w.dive + .16 * w.forage
    const rise = THREE.MathUtils.clamp(-this.vertical * .28, -.35, .4) * (w.swim + w.dive)
    this.pose.rotation.x = divePitch + rise
    const breathe = Math.sin(t * (1.35 + .2 * (1 - w.sleep))) * (.012 + .01 * w.sleep)
    this.pose.position.y = breathe
    this.spine.forEach((bone, i) => {
      bone.rotation.x = swimming * Math.sin(this.phase - i * .55) * .05 + (i === 2 ? breathe * .8 : 0)
      bone.rotation.y = swimming * Math.sin(this.phase * .5 - i * .4) * .03
    })
    // On the back the face turns up. Prone, the muzzle leads along +Z.
    const look = THREE.MathUtils.clamp(this.yawRate * .18, -.45, .45) * (1 - w.eat)
    this.neck.rotation.x = -.12 * (w.float + w.sleep) - .35 * w.eat + .08 * w.swim + .28 * w.dive + .06 * w.forage
    this.neck.rotation.y = damp(this.neck.rotation.y, look * (1 - w.sleep) + w.forage * Math.sin(t * .9) * .16, settle)
    this.head.rotation.z = Math.sin(t * .45) * .03 * (w.float + w.sleep)
    this.jaw.rotation.x = w.eat * (.04 + Math.max(0, Math.sin(t * 2.4)) * .22)
    this.tail.forEach((bone, i) => {
      bone.rotation.y = Math.sin(this.phase - i * .7) * (.04 + swimming * .16)
      bone.rotation.x = .08 + swimming * Math.sin(this.phase - i * .5) * .08
    })
    this.hips.forEach((hip, i) => {
      const side = i ? 1 : -1
      const kick = Math.sin(this.phase + i * Math.PI)
      hip.rotation.y = side * (1.35 + swimming * .2 * kick)
      hip.rotation.x = -.55 + swimming * kick * .85 + (1 - swimming) * Math.sin(t * .8 + i) * .04
      hip.rotation.z = side * .2
      this.ankles[i].rotation.x = swimming * Math.sin(this.phase + i * Math.PI - .4) * .35
    })
    const blink = ((t % 4.8) + 4.8) % 4.8 > 4.62
    const closed = w.sleep > .45 || blink
    this.eyes.forEach(eye => { eye.visible = !closed })
    this.lids.forEach(lid => { lid.visible = closed })

    this.root.updateWorldMatrix(true, true)
    const pickup = THREE.MathUtils.smoothstep(this.pickupProgress, 0, 1)
    const eatMix = w.eat * pickup
    this.mouthAnchor.getWorldPosition(this.v)
    this.pose.worldToLocal(this.v)
    const chest = this.v2.set(0, .46, .2)
    this.food.position.copy(this.reach).lerp(chest, pickup)
    this.food.position.lerp(this.v, eatMix * .28)
    if (eatMix > .35) {
      const bite = .5 - .5 * Math.cos(t * 2.4)
      this.food.position.lerp(this.v, bite * .06)
    }
    this.food.rotation.set(-.25 - eatMix * .2, 0, 0)
    this.shellLid.rotation.x = -(.15 + .55 * Math.max(0, Math.sin(t * 2.4))) * eatMix
    this.food.visible = this.carrying || this.eating
    this.food.updateWorldMatrix(true, true)
    this.pose.getWorldQuaternion(this.poseRotation)

    for (const arm of this.arms) {
      const side = arm.side
      const paddle = Math.sin(this.phase + (side < 0 ? 0 : Math.PI))
      this.v.set(
        side * (.12 + swimming * .06),
        .3 - swimming * .22 + w.forage * .02,
        .16 + swimming * (.05 + .12 * paddle) + w.forage * .42,
      )
      if (w.forage > .4) this.v.set(side * .07, .12, .58)
      arm.target.lerp(this.v, 1 - Math.exp(-dt * 7))
      this.palm.set(0, 1, 0).applyQuaternion(this.poseRotation)
      if (this.food.visible) {
        this.direction.set(side * .12, .05, 0)
        this.food.localToWorld(this.direction)
        this.food.getWorldPosition(this.v2)
        this.palm.copy(this.direction).sub(this.v2)
        this.v.copy(this.direction)
        this.pose.worldToLocal(this.v)
      } else this.v.copy(arm.target)
      this.pose.localToWorld(this.v)
      arm.socket.worldToLocal(this.v)
      this.solveArm(arm, this.v)
      this.aimWrist(arm, this.palm)
    }
    this.root.updateMatrixWorld(true)
    for (const mesh of this.meshes) mesh.skeleton.update()
  }

  /** Two-link IK. The elbow pole stays out to the side so the arm does not cross the chest. */
  private solveArm(arm: Arm, target: THREE.Vector3): void {
    const distance = THREE.MathUtils.clamp(target.length(), .08, UPPER + LOWER - .001)
    this.direction.copy(target)
    if (this.direction.lengthSq() < 1e-8) this.direction.copy(UP)
    this.direction.normalize()
    const along = (UPPER * UPPER - LOWER * LOWER + distance * distance) / (2 * distance)
    const height = Math.sqrt(Math.max(0, UPPER * UPPER - along * along))
    this.pole.set(arm.side, .2, -.45)
    this.pole.addScaledVector(this.direction, -this.pole.dot(this.direction))
    if (this.pole.lengthSq() < 1e-8) this.pole.set(arm.side, 0, 0)
    this.pole.normalize()
    this.elbow.copy(this.direction).multiplyScalar(along).addScaledVector(this.pole, height)
    arm.upper.quaternion.setFromUnitVectors(UP, this.v.copy(this.elbow).normalize())
    this.v.copy(this.direction).multiplyScalar(distance).sub(this.elbow).normalize()
    this.rotation.copy(arm.upper.quaternion).invert()
    this.v.applyQuaternion(this.rotation)
    arm.lower.quaternion.setFromUnitVectors(UP, this.v)
  }

  /** Palm faces the shell, or the belly when the paws are empty. Fingers continue the forearm. */
  private aimWrist(arm: Arm, palmWorld: THREE.Vector3): void {
    arm.lower.updateWorldMatrix(true, false)
    arm.lower.getWorldQuaternion(this.rotation)
    this.yAxis.set(0, 1, 0).applyQuaternion(this.rotation).normalize()
    this.zAxis.copy(palmWorld)
    if (this.zAxis.lengthSq() < 1e-8) this.zAxis.set(0, 1, 0)
    this.zAxis.addScaledVector(this.yAxis, -this.zAxis.dot(this.yAxis))
    if (this.zAxis.lengthSq() < 1e-8) this.zAxis.set(arm.side, 0, 0)
    this.zAxis.normalize()
    this.xAxis.crossVectors(this.yAxis, this.zAxis).normalize()
    this.zAxis.crossVectors(this.xAxis, this.yAxis).normalize()
    this.basis.makeBasis(this.xAxis, this.yAxis, this.zAxis)
    this.palmQuat.setFromRotationMatrix(this.basis)
    arm.lower.getWorldQuaternion(this.rotation).invert()
    arm.wrist.quaternion.copy(this.rotation).multiply(this.palmQuat)
  }

  private pushMuzzle(geometry: THREE.SphereGeometry): void {
    const position = geometry.getAttribute('position')
    for (let i = 0; i < position.count; i++) {
      let x = position.getX(i), y = position.getY(i), z = position.getZ(i)
      const forward = THREE.MathUtils.clamp((z + .02) / .33, 0, 1)
      if (forward > .2) {
        const f = (forward - .2) / .8
        z += f * f * .1
        y += f * .04
        x *= 1 - f * .25
      }
      position.setXYZ(i, x * 1.02, y * .9, z)
    }
    geometry.computeVertexNormals()
    this.geometries.add(geometry)
  }

  private paw(wrist: THREE.Bone, material: THREE.Material): void {
    this.mesh(new THREE.BoxGeometry(.16, .11, .045), material, wrist).position.set(0, .03, .02)
    for (let i = 0; i < 3; i++) {
      const toe = this.mesh(new THREE.SphereGeometry(.032, 5, 4), material, wrist)
      toe.position.set((i - 1) * .055, .09, .045)
    }
  }

  private flipper(ankle: THREE.Group, material: THREE.Material, side: number): void {
    const shape = new THREE.Shape()
    shape.moveTo(0, 0)
    shape.bezierCurveTo(.02, -.12, .14, -.28, .12, -.46)
    shape.lineTo(.02, -.52)
    shape.lineTo(-.1, -.46)
    shape.lineTo(-.16, -.22)
    shape.lineTo(-.04, -.04)
    shape.closePath()
    const geometry = new THREE.ShapeGeometry(shape, 3)
    geometry.rotateX(-Math.PI / 2)
    this.geometries.add(geometry)
    const visible = material.clone()
    if (visible instanceof THREE.MeshLambertMaterial) visible.side = THREE.DoubleSide
    this.materials.add(visible)
    const mesh = new THREE.Mesh(geometry, visible)
    mesh.scale.x = side
    ankle.add(mesh)
  }

  private lambert(color: string): THREE.MeshLambertMaterial {
    const material = new THREE.MeshLambertMaterial({ color, flatShading: true })
    this.materials.add(material)
    return material
  }

  private mesh(geometry: THREE.BufferGeometry, material: THREE.Material, parent: THREE.Object3D) {
    this.geometries.add(geometry)
    const mesh = new THREE.Mesh(geometry, material)
    parent.add(mesh)
    return mesh
  }

  private oval(parent: THREE.Object3D, material: THREE.Material,
    scale: [number, number, number], position: [number, number, number]) {
    const mesh = this.mesh(new THREE.SphereGeometry(1, 7, 5), material, parent)
    mesh.scale.set(...scale)
    mesh.position.set(...position)
    return mesh
  }

  private loft(rings: readonly Ring[], sides: number): THREE.BufferGeometry {
    const positions: number[] = [], indices: number[] = []
    rings.forEach(([z, width, depth, y = 0], row) => {
      for (let j = 0; j < sides; j++) {
        const a = j / sides * Math.PI * 2 - Math.PI / 2
        positions.push(Math.cos(a) * width, y + Math.sin(a) * depth, z)
        if (row < rings.length - 1) {
          const k = row * sides + j, next = row * sides + (j + 1) % sides
          indices.push(k, next, k + sides, next, next + sides, k + sides)
        }
      }
    })
    for (const end of [0, rings.length - 1]) {
      const ring = rings[end], center = positions.length / 3
      positions.push(0, ring[3] ?? 0, ring[0])
      for (let j = 0; j < sides; j++) {
        const a = end * sides + j, b = end * sides + (j + 1) % sides
        indices.push(center, end ? a : b, end ? b : a)
      }
    }
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    geometry.setIndex(indices)
    geometry.computeVertexNormals()
    this.geometries.add(geometry)
    return geometry
  }

  private bindArm(geometry: THREE.BufferGeometry, upper: number, lower: number): void {
    const position = geometry.getAttribute('position')
    const indices: number[] = [], weights: number[] = []
    const end = upper + lower
    for (let i = 0; i < position.count; i++) {
      const z = position.getZ(i)
      const elbow = THREE.MathUtils.smoothstep(z, upper - .05, upper + .05)
      const hand = THREE.MathUtils.smoothstep(z, end - .05, end)
      indices.push(0, 1, 2, 0)
      weights.push((1 - elbow) * (1 - hand), elbow * (1 - hand), hand, 0)
    }
    geometry.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(indices, 4))
    geometry.setAttribute('skinWeight', new THREE.Float32BufferAttribute(weights, 4))
  }

  private addWeights(geometry: THREE.BufferGeometry, joints: number[]) {
    const position = geometry.getAttribute('position')
    const indices: number[] = [], weights: number[] = []
    for (let i = 0; i < position.count; i++) {
      const z = position.getZ(i)
      let lower = 0
      while (lower < joints.length - 2 && z > joints[lower + 1]) lower++
      const seam = joints[lower + 1]
      const blend = THREE.MathUtils.smoothstep(z, seam - .05, seam + .05)
      indices.push(lower, lower + 1, 0, 0)
      weights.push(1 - blend, blend, 0, 0)
    }
    geometry.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(indices, 4))
    geometry.setAttribute('skinWeight', new THREE.Float32BufferAttribute(weights, 4))
  }

  private skin(geometry: THREE.BufferGeometry, material: THREE.Material,
    parent: THREE.Object3D, bones: THREE.Bone[], joints?: number[]) {
    if (joints) this.addWeights(geometry, joints)
    const mesh = new THREE.SkinnedMesh(geometry, material)
    mesh.skeleton = new THREE.Skeleton(bones)
    mesh.frustumCulled = false
    parent.add(mesh)
    this.meshes.push(mesh)
    return mesh
  }

  dispose(): void {
    if (this.disposed) return
    this.disposed = true
    for (const mesh of this.meshes) mesh.skeleton.dispose()
    for (const geometry of this.geometries) geometry.dispose()
    for (const material of this.materials) material.dispose()
    this.root.removeFromParent()
    this.root.clear()
    this.geometries.clear()
    this.materials.clear()
  }
}
