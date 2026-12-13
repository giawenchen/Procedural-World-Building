import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { LEVEL, WATER, flatMaterial } from './flatMaterial.ts'
import { RigOtter } from './rigOtter.ts'

type Ripple = { mesh: THREE.Mesh; material: THREE.MeshBasicMaterial; age: number; life: number; from: number; to: number; strength: number }

/** Moments in the roll, in seconds, when the body pushes water: wind-up, belly down, splash down. */
const PUSHES: [number, number][] = [[.38, .7], [1.0, .9], [2.0, 1.25], [2.25, 1.0]]
/** The middle of the floating body, in page space. The otter lies along Z with its tail toward -Z. */
const MIDDLE = new THREE.Vector3(0, LEVEL, -.35)

/** A small seeded generator, so the kelp is the same on every visit. */
function seeded(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) >>> 0
    return seed / 4294967296
  }
}

/**
 * The review stage for the Blender-authored otter: flat sage water, golden kelp tips fading into it,
 * and rings where the body pushes the water. Seen from above only; the water is drawn by the materials.
 */
export class MotionStage {
  readonly otter = new RigOtter()
  paused = false
  speed = 1
  private renderer: THREE.WebGLRenderer
  private scene = new THREE.Scene()
  private camera = new THREE.PerspectiveCamera(30, 1, .1, 60)
  private controls: OrbitControls
  private clock = new THREE.Clock()
  private ripples: Ripple[] = []
  private lastRoll = -1
  private idleRing = 1.2
  private host: HTMLElement

  constructor(host: HTMLElement) {
    this.host = host
    this.renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    this.renderer.setClearColor(WATER)
    host.append(this.renderer.domElement)

    // The same view as the Blender review renders: 58 degrees up, a little toward the tail.
    const target = new THREE.Vector3(0, .15, -.3)
    const elevation = THREE.MathUtils.degToRad(58), around = THREE.MathUtils.degToRad(25)
    this.camera.position.set(Math.cos(elevation) * Math.cos(around), Math.sin(elevation), -Math.cos(elevation) * Math.sin(around)).multiplyScalar(4.6).add(target)
    this.controls = new OrbitControls(this.camera, this.renderer.domElement)
    this.controls.target.copy(target)
    this.controls.enablePan = false
    this.controls.enableDamping = true
    this.controls.minDistance = 3
    this.controls.maxDistance = 8
    // The water has no surface of its own, so the camera stays well above it.
    this.controls.minPolarAngle = .1
    this.controls.maxPolarAngle = 1.02
    this.controls.update()

    this.scene.add(this.otter.object, this.kelp())
    for (let i = 0; i < 10; i++) {
      const material = new THREE.MeshBasicMaterial({ color: '#cdd4b9', transparent: true, opacity: 0, depthWrite: false })
      const mesh = new THREE.Mesh(new THREE.RingGeometry(.965, 1, 72), material)
      mesh.rotation.x = -Math.PI / 2
      mesh.visible = false
      this.scene.add(mesh)
      this.ripples.push({ mesh, material, age: 0, life: 1, from: 1, to: 2, strength: 0 })
    }

    new ResizeObserver(() => this.resize()).observe(host)
    this.resize()
    this.renderer.setAnimationLoop(() => this.frame())
  }

  load() {
    return this.otter.load()
  }

  /** Draw one frame now, for review captures of a held pose. */
  draw() {
    this.controls.update()
    this.renderer.render(this.scene, this.camera)
  }

  private kelp() {
    const random = seeded(7)
    const box = new THREE.BoxGeometry(1, 1, 1).translate(0, -.5, 0)
    const mesh = new THREE.InstancedMesh(box, flatMaterial({ colour: '#cfa434', shade: .82, lit: .6, veil: .3, depth: .8, foam: false }), 400)
    const place = new THREE.Object3D()
    let count = 0
    for (let i = -9; i <= 9; i++) {
      for (let j = -9; j <= 7; j++) {
        const x = (i + (random() - .5) * .76) * .5, z = (j + (random() - .5) * .76) * .5
        const top = LEVEL - .45 + random() * .49, width = .1 + random() * .04
        const leanX = (random() - .5) * .14, leanZ = -random() * .14
        // Keep the water around the otter open.
        if ((x / .95) ** 2 + ((z + .35) / 1.75) ** 2 < 1) continue
        place.position.set(x, top, z)
        place.rotation.set(-leanZ, 0, leanX)
        place.scale.set(width, 1.8, width)
        place.updateMatrix()
        mesh.setMatrixAt(count++, place.matrix)
      }
    }
    mesh.count = count
    mesh.frustumCulled = false
    return mesh
  }

  private ring(strength: number) {
    const ripple = this.ripples.find(r => !r.mesh.visible)
    if (!ripple) return
    ripple.age = 0
    ripple.strength = Math.min(1, strength)
    ripple.life = 1.6 + strength
    ripple.from = .55 + .1 * strength
    ripple.to = ripple.from + .5 + .7 * strength
    ripple.mesh.position.copy(MIDDLE).setY(LEVEL + .004)
    ripple.mesh.visible = true
  }

  private frame() {
    const dt = this.paused ? 0 : Math.min(this.clock.getDelta(), .05) * this.speed
    if (this.paused) this.clock.getDelta()
    this.otter.update(dt)

    // Rings leave the body when it pushes the water, and slowly while it only bobs.
    const roll = this.otter.rollTime
    for (const [at, strength] of PUSHES) if (this.lastRoll < at && roll >= at) this.ring(strength)
    this.lastRoll = roll
    if (roll < 0 && this.otter.state === 'floating' && (this.idleRing -= dt) < 0) {
      this.idleRing = 2.25
      this.ring(.25)
    }
    for (const ripple of this.ripples) {
      if (!ripple.mesh.visible) continue
      ripple.age += dt
      const t = ripple.age / ripple.life
      if (t >= 1) {
        ripple.mesh.visible = false
        continue
      }
      // Rings are longer than wide, like the body they leave, and thin out as they spread.
      const radius = THREE.MathUtils.lerp(ripple.from, ripple.to, 1 - (1 - t) ** 2)
      ripple.mesh.scale.set(radius, radius * 1.75, 1)
      // A quiet bob leaves a faint ring; a splash leaves a clear one.
      ripple.material.opacity = (.2 + .55 * ripple.strength) * (1 - t) ** 1.5
    }

    this.draw()
  }

  private resize() {
    const { clientWidth: width, clientHeight: height } = this.host
    if (!width || !height) return
    this.renderer.setSize(width, height)
    this.camera.aspect = width / height
    // The otter is long, so narrow screens get a wider lens to keep head and tail in view.
    const across = Math.tan(THREE.MathUtils.degToRad(15)) * 1.65
    this.camera.fov = Math.min(75, Math.max(30, THREE.MathUtils.radToDeg(Math.atan(across / this.camera.aspect)) * 2))
    this.camera.updateProjectionMatrix()
  }
}
