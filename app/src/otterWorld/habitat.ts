import * as THREE from 'three'
import { makeShell } from './otter.ts'

const { smoothstep, lerp } = THREE.MathUtils

/** Low sun from the near left, so kelp tips throw long shadows up and to the right. */
export const SUN = new THREE.Vector3(-6, 3.4, 4.5).normalize()

function seeded(seed: number) {
  return () => {
    seed = seed + 0x6d2b79f5 | 0
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed)
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t
    return ((t ^ t >>> 14) >>> 0) / 4294967296
  }
}

const hash = (x: number, y: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453
  return s - Math.floor(s)
}

function noise(x: number, y: number) {
  const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy)
  return lerp(lerp(hash(ix, iy), hash(ix + 1, iy), ux), lerp(hash(ix, iy + 1), hash(ix + 1, iy + 1), ux), uy)
}

/** Seabed height. Plants, rocks and the camera floor all read this one function. */
export const bedAt = (x: number, z: number) => -5.9 + noise(x * .16 + 3, z * .16 + 7) * .75 + noise(x * .47, z * .47) * .2

type Triangles = { position: number[]; color: number[] }

function triangle(out: Triangles, a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, color: THREE.Color) {
  out.position.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z)
  for (let i = 0; i < 3; i++) out.color.push(color.r, color.g, color.b)
}

function faceted(out: Triangles, material: THREE.Material) {
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(out.position, 3))
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(out.color, 3))
  const mesh = new THREE.Mesh(geometry, material)
  mesh.castShadow = true
  return mesh
}

const STEPS = 12
type Ribbon = {
  mesh: THREE.Mesh; height: number; width: number; phase: number; turn: number; twist: number
  kink: number[]; wide: number[]; wave: number[]
}

/** Blade outline: a narrow stem, a broad middle, and a pointed tip. */
const blade = (u: number) => (.14 + .86 * Math.sin(Math.PI * Math.pow(u, .72)) ** .7) * (1 - .96 * smoothstep(u, .84, 1))

function makeRibbon(rand: () => number, material: THREE.Material, height: number, width: number): Ribbon {
  const palette = ['#c93f68', '#b6335d', '#d45578', '#a52c54']
  const base = new THREE.Color(palette[Math.floor(rand() * palette.length)])
  const color = new Float32Array(STEPS * 18), c = new THREE.Color()
  for (let i = 0; i < STEPS * 2; i++) {
    c.copy(base).multiplyScalar(.9 + rand() * .2)
    for (let k = 0; k < 3; k++) color.set([c.r, c.g, c.b], i * 9 + k * 3)
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(STEPS * 18), 3))
  geometry.setAttribute('color', new THREE.BufferAttribute(color, 3))
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, height / 2, 0), height)
  const mesh = new THREE.Mesh(geometry, material)
  mesh.castShadow = true
  return {
    mesh, height, width, phase: rand() * 6.28, turn: rand() * 6.28, twist: (rand() - .5) * 3.4,
    kink: Array.from({ length: STEPS + 1 }, () => (rand() - .5) * .9),
    wide: Array.from({ length: STEPS + 1 }, () => .8 + rand() * .4),
    wave: [2 + rand() * 3, .25 + rand() * .45, 2 + rand() * 3, .2 + rand() * .35],
  }
}

/** Rebuild one ribbon for the current time: it meanders, twists, and leans with the current. */
function shapeRibbon(r: Ribbon, t: number, current: number) {
  const attribute = r.mesh.geometry.getAttribute('position') as THREE.BufferAttribute
  const a = attribute.array as Float32Array
  let lx = 0, lz = 0, rx = 0, rz = 0, py = 0
  for (let i = 0; i <= STEPS; i++) {
    const u = i / STEPS
    const sway = (Math.sin(t * .55 + r.phase + u * 2.2) * .24 * u * u + Math.sin(t * .31 + r.phase * 1.7) * .1 * u) * current
    const cx = Math.sin(u * r.wave[0] + r.phase) * r.wave[1] * u + sway * .8
    const cz = Math.cos(u * r.wave[2] + r.phase * .7) * r.wave[3] * u + sway * .45
    const angle = r.turn + u * r.twist + r.kink[i] + Math.sin(t * .4 + r.phase + u * 3) * .16
    const half = r.width * r.wide[i] * blade(u)
    const dx = Math.cos(angle) * half, dz = Math.sin(angle) * half, y = u * r.height
    const nlx = cx - dx, nlz = cz - dz, nrx = cx + dx, nrz = cz + dz
    if (i > 0) a.set([lx, py, lz, rx, py, rz, nlx, y, nlz, rx, py, rz, nrx, y, nrz, nlx, y, nlz], (i - 1) * 18)
    lx = nlx; lz = nlz; rx = nrx; rz = nrz; py = y
  }
  attribute.needsUpdate = true
}

/** A darker kelp with a thin stalk and folded leaflets, as on the right of the underwater reference. */
function makeLeafyKelp(rand: () => number, material: THREE.Material, height: number) {
  const out: Triangles = { position: [], color: [] }
  const palette = [new THREE.Color('#8c2148'), new THREE.Color('#a83258'), new THREE.Color('#74193d')]
  const spine = (u: number, v: THREE.Vector3) => v.set(Math.sin(u * 4 + height) * .16 * u, u * height, Math.cos(u * 3.1 + height) * .12 * u)
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), d = new THREE.Vector3()
  const side = new THREE.Vector3(.035, 0, .02)
  for (let i = 0; i < 9; i++) {
    spine(i / 9, a); spine((i + 1) / 9, b)
    triangle(out, c.copy(a).sub(side), d.copy(a).add(side), b, palette[2])
  }
  const leaves = 12 + Math.floor(rand() * 6)
  const dir = new THREE.Vector3(), flat = new THREE.Vector3(), tip = new THREE.Vector3()
  for (let k = 0; k < leaves; k++) {
    const u = .1 + .88 * k / leaves
    spine(u, a)
    const turn = k * 2.4 + rand()
    const length = lerp(.62, .24, u) * (.75 + rand() * .5)
    dir.set(Math.cos(turn), .5 + rand() * .4, Math.sin(turn)).normalize()
    flat.set(-Math.sin(turn), .2, Math.cos(turn)).normalize().multiplyScalar(length * .4)
    tip.copy(a).addScaledVector(dir, length)
    b.copy(a).addScaledVector(dir, length * .45).add(flat)
    c.copy(a).addScaledVector(dir, length * .5).sub(flat)
    c.y -= length * .12
    triangle(out, a, b, tip, palette[k % 2])
    triangle(out, a, tip, c, palette[(k + 1) % 3])
  }
  return faceted(out, material)
}

/** A tuft of short ochre or olive blades on the seabed. */
function makeWeed(rand: () => number, material: THREE.Material, tones: string[]) {
  const out: Triangles = { position: [], color: [] }
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), d = new THREE.Vector3(), color = new THREE.Color()
  const blades = 6 + Math.floor(rand() * 5)
  for (let k = 0; k < blades; k++) {
    const turn = rand() * 6.28, lean = .2 + rand() * .55, height = .45 + rand() * .85, width = .06 + rand() * .06
    color.set(tones[Math.floor(rand() * tones.length)]).multiplyScalar(.88 + rand() * .24)
    const at = (u: number, s: number, v: THREE.Vector3) => v.set(
      Math.cos(turn) * lean * u * u * height - Math.sin(turn) * s * width * (1 - u * .9),
      u * height,
      Math.sin(turn) * lean * u * u * height + Math.cos(turn) * s * width * (1 - u * .9),
    )
    for (let i = 0; i < 3; i++) {
      at(i / 3, -1, a); at(i / 3, 1, b); at((i + 1) / 3, -1, c); at((i + 1) / 3, 1, d)
      triangle(out, a, b, c, color)
      triangle(out, b, d, c, color)
    }
  }
  return faceted(out, material)
}

/** A rounded rock with a flat base and one colour per face. */
function makeMound(seed: number, rx: number, ry: number, rz: number, light: string, deep: string) {
  const geometry = new THREE.IcosahedronGeometry(1, 2)
  const p = geometry.getAttribute('position')
  const rand = seeded(seed * 97 + 5)
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i)
    const bump = 1 + .16 * Math.sin(x * 3.3 + seed) * Math.cos(z * 2.9 + seed * 1.7) + .1 * Math.sin(y * 4.7 + x * 2.1 + seed)
    p.setXYZ(i, x * bump * rx, (y < 0 ? y * .3 : y) * bump * ry, z * bump * rz)
  }
  const color = new Float32Array(p.count * 3), a = new THREE.Color(light), b = new THREE.Color(deep), c = new THREE.Color()
  for (let face = 0; face < p.count / 3; face++) {
    c.copy(a).lerp(b, rand())
    for (let k = 0; k < 3; k++) color.set([c.r, c.g, c.b], (face * 3 + k) * 3)
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(color, 3))
  const mesh = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }))
  mesh.castShadow = mesh.receiveShadow = true
  return mesh
}

function dashTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 32
  const context = canvas.getContext('2d')!
  context.fillStyle = '#ffffff'
  context.beginPath()
  context.ellipse(16, 16, 14, 5, 0, 0, Math.PI * 2)
  context.fill()
  return new THREE.CanvasTexture(canvas)
}

/**
 * The cove. Above the surface: sage water and golden kelp tips with long shadows.
 * Below: teal water, crimson ribbon kelp, pink and pale rocks, ochre weed, drifting specks.
 */
export class Habitat {
  readonly group = new THREE.Group()
  /** The clam waiting on the rock. Hidden while the otter carries its own. */
  readonly shell = makeShell()
  private readonly ribbons: Ribbon[] = []
  private readonly swaying: { object: THREE.Object3D; phase: number }[] = []
  private readonly tips: THREE.InstancedMesh
  private readonly tipData: number[] = []
  private readonly snow: THREE.Points
  private readonly foam: THREE.Mesh[] = []
  private readonly dummy = new THREE.Object3D()

  constructor(lane: THREE.Vector3[], shellSpot: THREE.Vector3) {
    const rand = seeded(11)
    const laneNear = (x: number, z: number, radius: number, counts: (y: number) => boolean) =>
      lane.some(p => counts(p.y) && (p.x - x) ** 2 + (p.z - z) ** 2 < radius * radius)

    // Seabed.
    const bed = new THREE.PlaneGeometry(90, 70, 60, 46).rotateX(-Math.PI / 2)
    const bp = bed.getAttribute('position')
    const bedColor = new Float32Array(bp.count * 3), sand = new THREE.Color('#b9c69c'), pale = new THREE.Color('#e7e0ba'), c = new THREE.Color()
    for (let i = 0; i < bp.count; i++) {
      const x = bp.getX(i), z = bp.getZ(i)
      bp.setY(i, bedAt(x, z))
      c.copy(sand).lerp(pale, smoothstep(noise(x * .3 + 11, z * .3 + 5), .45, .8))
      bedColor.set([c.r, c.g, c.b], i * 3)
    }
    bed.setAttribute('color', new THREE.BufferAttribute(bedColor, 3))
    bed.computeVertexNormals()
    const floor = new THREE.Mesh(bed, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }))
    floor.receiveShadow = true
    this.group.add(floor)

    // The clam rests on a knob of pink rock. The knob's highest point is placed exactly under the clam.
    const knob = makeMound(3, .42, .52, .38, '#e27a90', '#cc6480')
    const kp = knob.geometry.getAttribute('position')
    const top = new THREE.Vector3(0, -Infinity, 0)
    for (let i = 0; i < kp.count; i++) if (kp.getY(i) > top.y) top.fromBufferAttribute(kp, i)
    knob.position.set(shellSpot.x - top.x, shellSpot.y - .045 - top.y, shellSpot.z - top.z)
    const home = makeMound(4, 2.1, 1.05, 1.6, '#e0728a', '#c95c79')
    home.position.set(shellSpot.x + .3, shellSpot.y - 1.6, shellSpot.z - .35)
    this.shell.position.copy(shellSpot)
    this.shell.position.y -= .01
    this.group.add(knob, home, this.shell)

    const rocks: THREE.Vector3[] = [home.position.clone()]
    for (let i = 0; i < 13; i++) {
      const x = lerp(-13, 13, rand()), z = lerp(-11, 2.2, rand())
      if (laneNear(x, z, 1.7, y => y < -3) || rocks.some(r => r.distanceToSquared(new THREE.Vector3(x, r.y, z)) < 6)) continue
      const pink = i % 2 === 0, size = .8 + rand() * 1.1
      const rock = pink ? makeMound(i + 20, size * 1.5, size * .75, size * 1.15, '#de6f88', '#c25873')
        : makeMound(i + 20, size * 1.2, size * .6, size, '#e9e3bf', '#cfc9a2')
      rock.position.set(x, bedAt(x, z) - .1, z)
      rock.rotation.y = rand() * 6.28
      rocks.push(rock.position.clone())
      this.group.add(rock)
    }

    // Tall crimson ribbons. None may stand in the swimming lane.
    const leaf = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide })
    const placed: THREE.Vector2[] = []
    let front = 0
    for (let tries = 0; this.ribbons.length < 42 && tries < 2000; tries++) {
      const x = lerp(-14, 14, rand()), z = lerp(-11, 3.2, rand())
      const base = bedAt(x, z) - .05
      const height = Math.min(lerp(3.1, 5.3, rand()), -.6 - base)
      if (laneNear(x, z, 1.3, y => y < base + height + .5)) continue
      if (placed.some(p => (p.x - x) ** 2 + (p.y - z) ** 2 < .8)) continue
      if (z > 1.7 && (front++ >= 3 || Math.abs(x - shellSpot.x) < 1.7)) continue
      const ribbon = makeRibbon(rand, leaf, height, z > 1.7 ? .32 : lerp(.26, .46, rand()))
      ribbon.mesh.position.set(x, base, z)
      placed.push(new THREE.Vector2(x, z))
      this.ribbons.push(ribbon)
      this.group.add(ribbon.mesh)
    }

    // Leafy kelp and weed tufts fill the middle and far ground.
    for (let i = 0; i < 14; i++) {
      const x = lerp(-13, 13, rand()), z = lerp(-10, 1, rand())
      if (laneNear(x, z, 1.5, () => true) || placed.some(p => (p.x - x) ** 2 + (p.y - z) ** 2 < 1.4)) continue
      const kelp = makeLeafyKelp(rand, leaf, lerp(2.2, 3.8, rand()))
      kelp.position.set(x, bedAt(x, z) - .05, z)
      placed.push(new THREE.Vector2(x, z))
      this.swaying.push({ object: kelp, phase: rand() * 6.28 })
      this.group.add(kelp)
    }
    const ochre = ['#dcb845', '#c9a23a', '#e3c65a'], olive = ['#8f9642', '#a5a449', '#7b8a3e']
    for (let i = 0; i < 46; i++) {
      const anchor = rocks[Math.floor(rand() * rocks.length)]
      const onRock = rand() < .45
      const x = onRock ? anchor.x + (rand() - .5) * 2.6 : lerp(-13, 13, rand())
      const z = onRock ? anchor.z + (rand() - .5) * 2 : lerp(-11, 1.6, rand())
      // Nothing may stand between the side camera and the clam.
      if (laneNear(x, z, .9, y => y < -3.4) || (Math.abs(x - shellSpot.x) < 1.7 && z > shellSpot.z - 1.2)) continue
      const weed = makeWeed(rand, leaf, rand() < .6 ? ochre : olive)
      weed.position.set(x, bedAt(x, z) - .04, z)
      weed.scale.setScalar(.8 + rand() * .7)
      this.swaying.push({ object: weed, phase: rand() * 6.28 })
      this.group.add(weed)
    }
    const coral = new THREE.MeshLambertMaterial({ color: '#dcb94a', flatShading: true })
    const lump = new THREE.IcosahedronGeometry(.2, 0)
    for (let i = 0; i < 9; i++) {
      const x = lerp(-11, 11, rand()), z = lerp(-9, 2.5, rand())
      if (laneNear(x, z, 1, y => y < -3.4)) continue
      for (let k = 0; k < 5; k++) {
        const piece = new THREE.Mesh(lump, coral)
        piece.position.set(x + (rand() - .5) * .5, 0, z + (rand() - .5) * .5)
        piece.position.y = bedAt(piece.position.x, piece.position.z) + .08
        piece.scale.set(.7 + rand() * .7, .8 + rand() * 1.1, .7 + rand() * .7)
        piece.rotation.set(rand(), rand() * 6, rand())
        this.group.add(piece)
      }
    }

    // Golden kelp tips break the surface in patches, leaving the otter an open channel.
    const box = new THREE.BoxGeometry(.15, .85, .15)
    const tones = ['#d9a23a', '#bf8a30', '#f2c858', '#bf8a30', '#d9a23a', '#bf8a30'].map(t => new THREE.Color(t))
    const boxColor = new Float32Array(72)
    tones.forEach((tone, face) => { for (let k = 0; k < 4; k++) boxColor.set([tone.r, tone.g, tone.b], (face * 4 + k) * 3) })
    box.setAttribute('color', new THREE.BufferAttribute(boxColor, 3))
    for (let gx = -13; gx <= 13; gx += .4) for (let gz = -9.5; gz <= 5; gz += .4) {
      const x = gx + (rand() - .5) * .3, z = gz + (rand() - .5) * .3
      if (noise(x * .33 + 20, z * .33 + 40) < .47 || rand() < .16) continue
      if (laneNear(x, z, 1.2, y => y > -1.3)) continue
      this.tipData.push(x, z, .42 + (rand() - .5) * .24, 3.9 + (rand() - .5) * .5, rand() * 6.28, .85 + rand() * .4)
    }
    const count = this.tipData.length / 6
    this.tips = new THREE.InstancedMesh(box, new THREE.MeshLambertMaterial({ vertexColors: true }), count)
    this.tips.castShadow = true
    this.tips.frustumCulled = false
    for (let i = 0; i < count; i++) this.tips.setColorAt(i, c.setScalar(.9 + rand() * .2))
    this.group.add(this.tips)
    // Water: a nearly opaque sage sheet from above, a pale teal ceiling from below.
    const sheet = new THREE.PlaneGeometry(130, 130, 44, 44).rotateX(-Math.PI / 2)
    const sp = sheet.getAttribute('position')
    const sheetColor = new Float32Array(sp.count * 3), calm = new THREE.Color('#abb68d'), shade = new THREE.Color('#96a884'), far = new THREE.Color('#88a791')
    for (let i = 0; i < sp.count; i++) {
      const x = sp.getX(i), z = sp.getZ(i)
      c.copy(calm).lerp(shade, smoothstep(noise(x * .11 + 5, z * .11 + 9), .35, .75)).lerp(far, smoothstep(Math.hypot(x, z), 14, 44))
      sheetColor.set([c.r, c.g, c.b], i * 3)
    }
    sheet.setAttribute('color', new THREE.BufferAttribute(sheetColor, 3))
    const surface = new THREE.Mesh(sheet, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .94, depthWrite: false }))
    surface.renderOrder = 1
    const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(130, 130).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#74d6cb' }))
    ceiling.position.y = -.004
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(70, 70).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ color: '#35553f', opacity: .42, depthWrite: false }))
    shadow.position.y = .006
    shadow.receiveShadow = true
    shadow.renderOrder = 2
    this.group.add(surface, ceiling, shadow)

    // A few white foam patches, like the one beside the otter in the surface reference.
    const white = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .95, depthWrite: false })
    for (const [x, z, size] of [[-1.4, -1.5, .62], [5.2, -2.6, .4], [-5.6, 1.4, .34], [2.8, 2.6, .3]]) {
      const outline = new THREE.Shape()
      for (let i = 0; i <= 18; i++) {
        const a = i / 18 * Math.PI * 2, r = size * (.8 + .25 * Math.sin(a * 3 + x) + .12 * Math.sin(a * 5 + z))
        const px = Math.cos(a) * r * 1.35, py = Math.sin(a) * r * .8
        if (i) outline.lineTo(px, py); else outline.moveTo(px, py)
      }
      const patch = new THREE.Mesh(new THREE.ShapeGeometry(outline).rotateX(-Math.PI / 2), white)
      patch.position.set(x, .014, z)
      patch.renderOrder = 3
      this.foam.push(patch)
      this.group.add(patch)
    }

    // Pale specks drifting in the water column.
    const specks = new Float32Array(460 * 3)
    for (let i = 0; i < 460; i++) specks.set([lerp(-10, 10, rand()), lerp(-5.7, -.3, rand()), lerp(-10, 8, rand())], i * 3)
    const cloud = new THREE.BufferGeometry()
    cloud.setAttribute('position', new THREE.BufferAttribute(specks, 3))
    this.snow = new THREE.Points(cloud, new THREE.PointsMaterial({ map: dashTexture(), color: '#f2fffb', size: .1, transparent: true, opacity: .85, depthWrite: false }))
    this.snow.frustumCulled = false
    this.group.add(this.snow)
    this.update(0, 0, new THREE.Vector3(0, 4, 6), 1)
  }

  /** `eye` is the camera position; specks stay in a box around it. */
  update(t: number, dt: number, eye: THREE.Vector3, current: number) {
    for (const ribbon of this.ribbons) shapeRibbon(ribbon, t, current)
    for (const { object, phase } of this.swaying) {
      object.rotation.z = Math.sin(t * .6 + phase) * .07 * current
      object.rotation.x = Math.sin(t * .43 + phase * 1.3) * .05 * current
    }
    const d = this.dummy, data = this.tipData
    for (let i = 0, n = data.length / 6; i < n; i++) {
      const k = i * 6, lean = data[k + 2], turn = data[k + 3], phase = data[k + 4]
      const sway = Math.sin(t * .8 + phase) * .07 * current
      d.position.set(data[k], -.22, data[k + 1])
      d.rotation.set(Math.sin(turn) * lean + sway * .6, phase, -Math.cos(turn) * lean - sway, 'XZY')
      d.scale.set(1, data[k + 5], 1)
      d.updateMatrix()
      this.tips.setMatrixAt(i, d.matrix)
    }
    this.tips.instanceMatrix.needsUpdate = true
    d.scale.set(1, 1, 1)
    d.rotation.set(0, 0, 0, 'XYZ')
    this.foam.forEach((patch, i) => {
      patch.position.x += Math.sin(t * .1 + i) * .02 * dt
      patch.rotation.y = Math.sin(t * .13 + i * 2) * .2
    })
    const attribute = this.snow.geometry.getAttribute('position') as THREE.BufferAttribute
    const a = attribute.array as Float32Array
    for (let i = 0; i < a.length; i += 3) {
      a[i] += (.1 + .05 * Math.sin(i)) * current * dt
      a[i + 1] -= .03 * dt
      if (a[i] - eye.x > 10) a[i] -= 20; else if (a[i] - eye.x < -10) a[i] += 20
      if (a[i + 2] - eye.z > 3) a[i + 2] -= 18; else if (a[i + 2] - eye.z < -15) a[i + 2] += 18
      if (a[i + 1] < -5.7) a[i + 1] = -.3
    }
    attribute.needsUpdate = true
  }
}
