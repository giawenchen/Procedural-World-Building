import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { createCoastalMaterial } from './coastalProps.ts'
import { coastalOpening } from './coastalArtDirection.ts'
import type { NativeHabitat, FlowObstacle, FlowVector } from './nativeHabitat.ts'
import type { BayPatch } from './bayEcology.ts'

/** A scalar uses the world's default bearing (35 degrees). Supply a sampler to
 * share the scene's actual directional/obstacle-deflected current. Scene units,
 * illustrative behaviour; neither these animals nor grazing mutate ecology. */
export type CoastalFaunaCurrent = number | FlowVector | ((x: number, z: number) => FlowVector)
export type CoastalFaunaStats = {
  crabs: number; clams: number; urchins: number; fish: number; schools: number
  crawling: number; resting: number; retreating: number
  patches: number; ecologyLinked: boolean; drawCalls: number
}
type Site = { x: number; z: number; y: number; heading: number; scale: number; phase: number; patch: number; rank: number }
type Grazer = Site & { homeX: number; homeZ: number }
type Crab = Grazer & { shelterX: number; shelterZ: number; gait: number; travel: number; mode: 'crawl' | 'rest' | 'retreat' }
type Swimmer = { x: number; y: number; z: number; heading: number; speed: number; phase: number; scale: number; side: number; behind: number; rise: number }
type School = { x: number; y: number; z: number; homeX: number; homeZ: number; heading: number; phase: number; fish: Swimmer[] }
const TAU = Math.PI * 2
const clamp = (n: number, a = 0, b = 1) => Math.max(a, Math.min(b, n))
const finite = (n: number, fallback = 0) => Number.isFinite(n) ? n : fallback
const LIMIT = { crabs: 24, clams: 96, urchins: 80, schools: 5, fish: 60 }

/** Instanced, bounded communities. Create AFTER the habitat's rock obstacles.
 * Recreate when world/obstacles change. `seconds` is animation time, `dt` is
 * elapsed simulation seconds (zero pauses); large catch-up steps are capped.
 * setEcology replaces unlinked clam/urchin scenery with actual finite patches.
 * Stats count displayed representatives, never model populations or biomass.
 * The returned group is owned by this module; dispose() is idempotent. */
export function createCoastalFauna(root: THREE.Object3D, world: NativeHabitat, obstacles: readonly FlowObstacle[]) {
  const group = new THREE.Group(); group.name = 'Native coastal fauna'; root.add(group)
  const random = (i: number) => world.random(i + 73109)
  const corridorPhase = world.random(91) * Math.PI
  const crabs: Crab[] = [], clams: Site[] = [], urchins: Grazer[] = [], schools: School[] = []
  let patches: readonly BayPatch[] | undefined, patchKey = '', stockKey = '', disposed = false
  let clock = 0, accumulator = 0, benthicElapsed = 0, level = 0, light = 1
  let current: CoastalFaunaCurrent = 0
  const stats: CoastalFaunaStats = { crabs: 0, clams: 0, urchins: 0, fish: 0, schools: 0,
    crawling: 0, resting: 0, retreating: 0, patches: 0, ecologyLinked: false, drawCalls: 0 }
  const stock = new Map<number, BayPatch>()
  const meshes: THREE.InstancedMesh[] = []
  const materials = new Set<THREE.Material>(), geometries = new Set<THREE.BufferGeometry>()
  const paint = (colour: string, patch: string, motif?: 'shell' | 'carapace') => {
    const m = createCoastalMaterial({ colour, patch, motif, patchScale: .4 }); materials.add(m); return m
  }
  const crabPaint = paint('#976951', '#c4a077', 'carapace')
  const limbPaint = paint('#b49a74', '#d4bd94')
  const shellPaint = paint('#aa946e', '#d3bc8d', 'shell')
  const urchinPaint = paint('#534555', '#80637c')
  const fishPaint = paint('#788d8e', '#aebcb2')
  const finPaint = paint('#657c7a', '#9daca0')
  const batch = (name: string, geometry: THREE.BufferGeometry, material: THREE.Material, count: number) => {
    const mesh = new THREE.InstancedMesh(geometry, material, count)
    mesh.name = name; mesh.count = 0; mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
    // Small bounded groups move; avoid stale automatically computed instance bounds.
    mesh.frustumCulled = false; mesh.receiveShadow = true
    group.add(mesh); meshes.push(mesh); geometries.add(geometry); return mesh
  }
  const sphere = (x: number, y: number, z: number, tx = 0, ty = 0, tz = 0) =>
    new THREE.SphereGeometry(1, 16, 10).scale(x, y, z).translate(tx, ty, tz)
  const merge = (pieces: THREE.BufferGeometry[]) => {
    const g = mergeGeometries(pieces); pieces.forEach(p => p.dispose()); return g
  }
  // Broad low carapace, forward pincers with a real gap; no oversized eyes/icons.
  const crabParts = [sphere(.22, .075, .16, 0, .14)]
  for (const side of [-1, 1]) {
    crabParts.push(sphere(.045, .032, .115, side * .245, .13, .20))
    for (const finger of [-1, 1]) crabParts.push(sphere(.012, .018, .055, side * .245 + finger * .027, .13, .32))
  }
  const bodies = batch('Crab carapaces and pincers', merge(crabParts), crabPaint, LIMIT.crabs)
  const legs = batch('Articulated crab walking legs', new THREE.CylinderGeometry(.65, 1, 1, 6), limbPaint, LIMIT.crabs * 16)
  // Lightweight cupped valves in the same pigment/hinge language as coastalProps.
  const valve = (upper: boolean) => {
    const g = new THREE.SphereGeometry(1, 24, 12, 0, TAU, 0, Math.PI / 2)
    g.scale(.17, upper ? .055 : -.045, .125); g.translate(0, .025, 0)
    if (!upper) { // Reflection changes winding.
      const indices = g.index!; for (let i = 0; i < indices.count; i += 3) {
        const a = indices.getX(i); indices.setX(i, indices.getX(i + 2)); indices.setX(i + 2, a)
      }
    }
    g.computeVertexNormals(); return g
  }
  const lowerValves = batch('Clams embedded in sand', valve(false), shellPaint, LIMIT.clams)
  const upperValves = batch('Subtle hinged clam valves', valve(true), shellPaint, LIMIT.clams)
  const spinyParts: THREE.BufferGeometry[] = [sphere(.12, .085, .12, 0, .085)]
  const up = new THREE.Vector3(0, 1, 0), direction = new THREE.Vector3(), q = new THREE.Quaternion()
  for (let i = 0; i < 42; i++) {
    const y = .08 + .92 * (i + .5) / 42, r = Math.sqrt(1 - y * y), a = i * 2.399963
    direction.set(Math.sin(a) * r, y, Math.cos(a) * r)
    const length = .07 + .04 * random(i + 900)
    const g = new THREE.ConeGeometry(.0065, length, 4)
    q.setFromUnitVectors(up, direction); g.applyQuaternion(q)
    g.translate(direction.x * (.115 + length / 2), .085 + direction.y * (.08 + length / 2), direction.z * (.115 + length / 2))
    spinyParts.push(g)
  }
  const grazers = batch('Rock grazing urchins', merge(spinyParts), urchinPaint, LIMIT.urchins)
  // Slender temperate baitfish: tapered peduncle, forked tail, broad dorsal value.
  const fishGeometry = sphere(.06, .08, .24)
  const fp = fishGeometry.getAttribute('position'), colours: number[] = [], fc = new THREE.Color()
  for (let i = 0; i < fp.count; i++) {
    const taper = fp.getZ(i) < 0 ? .4 + .6 * clamp((fp.getZ(i) + .24) / .24) : 1
    fp.setX(i, fp.getX(i) * taper); fp.setY(i, fp.getY(i) * taper)
    fc.set(fp.getY(i) > .015 ? '#879b95' : '#e0ddc9'); colours.push(fc.r, fc.g, fc.b)
  }
  fishGeometry.setAttribute('color', new THREE.Float32BufferAttribute(colours, 3)); fishGeometry.computeVertexNormals()
  fishPaint.vertexColors = true
  const fishBodies = batch('Small coastal schooling fish', fishGeometry, fishPaint, LIMIT.fish)
  const tail = new THREE.BufferGeometry()
  tail.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0, .115, -.13, 0, .025, -.085, 0, 0, 0, 0, -.025, -.085, 0, -.115, -.13], 3))
  tail.computeVertexNormals(); finPaint.side = THREE.DoubleSide
  const tails = batch('Forked swimming tails', tail, finPaint, LIMIT.fish)

  const opening = (x: number, z: number, margin = .35) => {
    if (coastalOpening(x, z, corridorPhase) || coastalOpening(x - margin, z, corridorPhase) || coastalOpening(x + margin, z, corridorPhase)) return true
    const p = world.provinceAt(x, z)
    return !!p && Math.abs(x - p.x - .6 * Math.sin((z - p.z) * .65 + corridorPhase)) < .7 + margin
  }
  const clear = (x: number, z: number, y: number, radius: number) => obstacles.every(o =>
    y - radius > o.top || Math.hypot(x - o.x, z - o.z) > o.radius + radius)
  const suitable = (x: number, z: number, kind: 'sand' | 'rock' | 'crab', radius: number, tide = 0) => {
    const y = world.bed(x, z), depth = tide - y
    if (!Number.isFinite(y) || depth < .45 || depth > 9 || opening(x, z, radius) || !clear(x, z, y, radius)) return false
    if (kind !== 'crab' && world.substrate(x, z) !== kind) return false
    const slope = world.slope(x, z)
    return Math.hypot(slope.x, slope.z) < (kind === 'sand' ? .48 : .85)
  }
  const site = (x: number, z: number, seed: number, patch = -1, rank = 0): Site => ({
    x, z, y: world.bed(x, z), heading: random(seed + 10) * TAU, phase: random(seed + 20) * TAU,
    scale: .72 + random(seed + 30) * .35, patch, rank,
  })
  const populate = (x: number, z: number, kind: 'sand' | 'rock', seed: number, count: number, radius: number, patch = -1) => {
    const target = kind === 'sand' ? clams : urchins, limit = kind === 'sand' ? LIMIT.clams : LIMIT.urchins
    let accepted = 0
    for (let i = 0; i < count * 30 && accepted < count && target.length < limit; i++) {
      const a = random(seed + i * 3) * TAU, r = Math.sqrt(random(seed + i * 3 + 1)) * radius
      const px = x + Math.sin(a) * r, pz = z + Math.cos(a) * r
      if (!suitable(px, pz, kind, .27) || target.some(p => Math.hypot(p.x - px, p.z - pz) < .43)) continue
      const p = site(px, pz, seed + i * 3 + 2, patch, accepted++)
      if (kind === 'sand') clams.push(p)
      else urchins.push({ ...p, homeX: px, homeZ: pz })
    }
  }
  const populateDefault = () => {
    // Unequal lobes flank existing open lanes, with larger reef skirts to survive
    // conservative exclusion around the broad fractured rock meshes.
    for (const [i, p] of world.provinces.entries()) for (const side of [-1, 1]) {
      const sand = p.kind === 'sand' || p.kind === 'shelter'
      const x = p.x + side * p.radius * .48, z = p.z + (random(i + 70) - .5) * 2
      populate(x, z, sand ? 'sand' : 'rock', 2000 + i * 800 + side * 200, sand ? 18 : 24, sand ? 1.5 : 1.9)
    }
  }
  populateDefault()
  // Crabs have an actual nearby shelter obstacle. Its conservative radius is an
  // exclusion envelope, NOT a rendered rock top; never place grazers on that top.
  for (const [i, o] of obstacles.entries()) {
    if (crabs.length >= LIMIT.crabs || o.top < world.bed(o.x, o.z) + .25) continue
    for (let j = 0; j < 16 && crabs.length < LIMIT.crabs; j++) {
      const angle = random(i * 37 + j + 8000) * TAU, r = o.radius + .6
      const x = o.x + Math.sin(angle) * r, z = o.z + Math.cos(angle) * r
      if (!suitable(x, z, 'crab', .5) || crabs.some(c => Math.hypot(c.x - x, c.z - z) < 1.1)) continue
      crabs.push({ ...site(x, z, i * 37 + j + 9000), homeX: x, homeZ: z,
        shelterX: o.x, shelterZ: o.z, gait: 0, travel: 0, mode: 'rest' })
      if (j > 5) break
    }
  }
  const swimY = (x: number, z: number, desired: number) => {
    const floor = world.bed(x, z) + .38, ceiling = level - .35
    return floor < ceiling ? clamp(desired, floor, ceiling) : NaN
  }
  const schoolSites = [{x:0,z:18},...world.kelpSites, ...world.provinces.filter(p => p.kind !== 'sand')]
  for (let i = 0; i < schoolSites.length && schools.length < LIMIT.schools; i++) {
    const anchor = schoolSites[i]
    if (schools.some(s => Math.hypot(s.homeX - anchor.x, s.homeZ - anchor.z) < 2.8)) continue
    const school: School = { x: anchor.x, z: anchor.z, y: 0, homeX: anchor.x, homeZ: anchor.z,
      heading: random(i + 10000) * TAU, phase: random(i + 10010) * TAU, fish: [] }
    for (let j = 0; j < 50 && school.fish.length < 12; j++) {
      const x = anchor.x + (random(i * 90 + j + 11000) - .5) * 2.2
      const z = anchor.z + (random(i * 90 + j + 12000) - .5) * 2.2
      const y = swimY(x, z, world.bed(x, z) + 1.4)
      if (!Number.isFinite(y) || !clear(x, z, y, .32) || school.fish.some(f => Math.hypot(f.x - x, f.z - z) < .32)) continue
      const index = school.fish.length
      school.fish.push({ x, y, z, heading: school.heading, speed: .22,
        phase: random(i * 90 + j + 13000) * TAU, scale: .62 + random(j + 14000) * .3,
        side: ((index % 3) - 1) * .42, behind: Math.floor(index / 3) * .38, rise: (random(j + 15000) - .5) * .35 })
    }
    if (school.fish.length >= 6) {
      school.x = school.fish[0].x; school.y = school.fish[0].y; school.z = school.fish[0].z; schools.push(school)
    }
  }

  const localFlow = (x: number, z: number) => {
    const f = typeof current === 'function' ? current(x, z) : typeof current === 'number'
      ? world.flowAt(x, z, clamp(finite(current), 0, 3), 35, level, obstacles) : current
    return { x: clamp(finite(f.x), -3, 3), z: clamp(finite(f.z), -3, 3) }
  }
  const visiblePrey = (p: Site) => {
    if (level - p.y < .12) return false
    if (!patches) return true
    const patch = stock.get(p.patch)
    // Existing stock is illustrative FOOD UNITS, not a census. Two visible
    // representatives per unit make small colonies readable; zero stock always
    // removes the entire colony. This never creates/consumes ecological stock.
    return !!patch && patch.depth > 0 && p.rank < Math.ceil(2 * Math.min(Math.max(0, finite(patch.urchins)), Math.max(0, finite(patch.capacity))))
  }
  const moveBenthos = (dt: number) => {
    for (const c of crabs) {
      const flow = localFlow(c.x, c.z), stress = Math.hypot(flow.x, flow.z) > .48 || level - c.y < .65
      const cycle = (clock + c.phase * 5) % 24
      c.mode = stress || cycle > 17 ? 'retreat' : cycle < 6 ? 'rest' : 'crawl'
      const away = Math.atan2(c.homeX - c.shelterX, c.homeZ - c.shelterZ)
      const reach = c.mode === 'crawl' ? .5 + .3 * (1 - light) : 0
      const tx = c.homeX + Math.sin(away + .35 * Math.sin(c.phase)) * reach
      const tz = c.homeZ + Math.cos(away + .35 * Math.sin(c.phase)) * reach
      const dx = tx - c.x, dz = tz - c.z, d = Math.hypot(dx, dz)
      const step = c.mode === 'rest' ? 0 : Math.min(d, dt * (c.mode === 'retreat' ? .17 : .065))
      c.travel = 0
      if (step > .001 && level - c.y > .12) {
        const x = c.x + dx / d * step, z = c.z + dz / d * step
        if (suitable(x, z, 'crab', .5, level)) {
          c.x = x; c.z = z; c.y = world.bed(x, z); c.gait += step * 32; c.travel = step / dt
          // Sideways walking; claws continue to face across the direction of travel.
          const heading = Math.atan2(dx, dz) - Math.PI / 2
          c.heading += Math.atan2(Math.sin(heading - c.heading), Math.cos(heading - c.heading)) * Math.min(1, dt * 3)
        }
      }
      if (c.travel === 0 && c.mode === 'crawl') c.mode = 'rest'
    }
    for (const u of urchins) {
      if (!visiblePrey(u)) continue
      const a = clock * .018 + u.phase, tx = u.homeX + Math.sin(a) * .22, tz = u.homeZ + Math.cos(a) * .22
      const dx = tx - u.x, dz = tz - u.z, d = Math.hypot(dx, dz), step = Math.min(d, dt * .008)
      if (d < .0001) continue
      const x = u.x + dx / d * step, z = u.z + dz / d * step
      if (suitable(x, z, 'rock', .27, level)) { u.x = x; u.z = z; u.y = world.bed(x, z) }
    }
  }
  const steer = (s: { x: number; y: number; z: number; heading: number }, tx: number, tz: number, dt: number, speed: number, f: FlowVector) => {
    let dx = tx - s.x, dz = tz - s.z
    const d = Math.hypot(dx, dz); dx /= Math.max(.1, d); dz /= Math.max(.1, d)
    for (const o of obstacles) {
      if (s.y - .32 > o.top) continue
      const ox = s.x - o.x, oz = s.z - o.z, distance = Math.hypot(ox, oz), reach = o.radius + 1.15
      if (distance < reach) {
        const force = clamp((reach - distance) / .7, 0, 2)
        dx += ox / Math.max(.01, distance) * force; dz += oz / Math.max(.01, distance) * force
      }
    }
    const desired = Math.atan2(dx, dz), turn = Math.atan2(Math.sin(desired - s.heading), Math.cos(desired - s.heading))
    s.heading += clamp(turn, -dt * 1.8, dt * 1.8)
    const x = s.x + (Math.sin(s.heading) * speed + f.x * .16) * dt
    const z = s.z + (Math.cos(s.heading) * speed + f.z * .16) * dt
    const y = swimY(x, z, s.y)
    // Full footprint + column gate at every step, including when tide falls.
    if (Number.isFinite(y) && Math.abs(y - s.y) < .10 && clear(x, z, y, .32)) { s.x = x; s.z = z; s.y = y }
    else s.heading += dt * 2
  }
  const moveSchools = (dt: number) => {
    for (const s of schools) {
      const a = clock * .075 + s.phase, flow = localFlow(s.x, s.z)
      // A compact school shares its local water parcel; each fish still checks
      // its own bed and obstacles. Avoid sixty full flow-field evaluations/tick.
      steer(s, s.homeX + Math.sin(a) * 1.8, s.homeZ + Math.cos(a) * 1.2, dt, .24 + light * .13, flow)
      const sin = Math.sin(s.heading), cos = Math.cos(s.heading)
      for (const f of s.fish) {
        let tx = s.x + cos * f.side - sin * f.behind, tz = s.z - sin * f.side - cos * f.behind
        for (const n of s.fish) {
          if (n === f) continue
          const dx = f.x - n.x, dz = f.z - n.z, d = Math.hypot(dx, dz)
          if (d > .001 && d < .35) { tx += dx / d * (.35 - d); tz += dz / d * (.35 - d) }
        }
        f.speed = .20 + light * .12 + Math.min(.22, Math.hypot(tx - f.x, tz - f.z) * .12)
        steer(f, tx, tz, dt, f.speed, flow)
        const desiredY = swimY(f.x, f.z, s.y + f.rise)
        if (Number.isFinite(desiredY)) {
          const y = f.y + clamp(desiredY - f.y, -dt * .2, dt * .2)
          if (clear(f.x, f.z, y, .32)) f.y = y
        }
      }
    }
  }

  const dummy = new THREE.Object3D(), base = new THREE.Matrix4(), part = new THREE.Matrix4()
  const normal = new THREE.Vector3(), yaw = new THREE.Quaternion(), scale = new THREE.Vector3()
  const a = new THREE.Vector3(), b = new THREE.Vector3(), delta = new THREE.Vector3()
  const pose = (p: Site, bury = 0) => {
    const slope = world.slope(p.x, p.z)
    normal.set(-slope.x, 1, -slope.z).normalize(); q.setFromUnitVectors(up, normal)
    yaw.setFromAxisAngle(up, p.heading); q.multiply(yaw)
    a.set(p.x, p.y + bury * p.scale, p.z); scale.setScalar(p.scale); base.compose(a, q, scale)
  }
  const segment = (index: number, ax: number, ay: number, az: number, bx: number, by: number, bz: number, radius: number) => {
    a.set(ax, ay, az).applyMatrix4(base); b.set(bx, by, bz).applyMatrix4(base)
    // Articulated toes sample the actual bed, not a floating average plane.
    if (by < .02) b.y = world.bed(b.x, b.z) + .006 + Math.max(0, by)
    delta.subVectors(b, a); dummy.position.copy(a).add(b).multiplyScalar(.5)
    const length = delta.length()
    dummy.quaternion.setFromUnitVectors(up, delta.normalize()); dummy.scale.set(radius, length, radius)
    dummy.updateMatrix(); legs.setMatrixAt(index, dummy.matrix)
  }
  const renderBenthos = () => {
    bodies.count = legs.count = lowerValves.count = upperValves.count = grazers.count = 0
    stats.crawling = stats.resting = stats.retreating = 0
    for (const c of crabs) {
      if (level - c.y < .12) continue
      pose(c); bodies.setMatrixAt(bodies.count++, base)
      if (c.mode === 'crawl') stats.crawling++; else if (c.mode === 'retreat') stats.retreating++; else stats.resting++
      for (const side of [-1, 1]) for (let j = 0; j < 4; j++) {
        const phase = c.gait + j * Math.PI + (side < 0 ? Math.PI : 0)
        const stride = c.travel > .001 ? Math.sin(phase) * .045 : 0
        const lift = c.travel > .001 ? Math.max(0, Math.cos(phase)) * .012 : 0
        const z = .095 - j * .065, spread = .10 - j * .065
        segment(legs.count++, side * .16, .14, z, side * .29, .12 + lift, z + spread + stride * .5, .016 * c.scale)
        segment(legs.count++, side * .29, .12 + lift, z + spread + stride * .5, side * .40, lift, z + spread * 1.5 + stride, .011 * c.scale)
      }
    }
    for (const c of clams) {
      if (!visiblePrey(c)) continue
      pose(c, -.045); lowerValves.setMatrixAt(lowerValves.count++, base)
      const flow = localFlow(c.x, c.z), calm = clamp(1 - Math.hypot(flow.x, flow.z))
      const gape = level - c.y > .3 ? (.018 + .018 * Math.sin(clock * .45 + c.phase)) * calm : 0
      // T(hinge) R T(-hinge), so the buried rear edge never detaches.
      part.makeTranslation(0, .025, -.125); dummy.rotation.set(-gape, 0, 0); dummy.position.set(0, 0, 0); dummy.scale.setScalar(1); dummy.updateMatrix()
      part.multiply(dummy.matrix); dummy.matrix.makeTranslation(0, -.025, .125); part.multiply(dummy.matrix)
      part.premultiply(base); upperValves.setMatrixAt(upperValves.count++, part)
    }
    for (const u of urchins) { if (visiblePrey(u)) { pose(u); grazers.setMatrixAt(grazers.count++, base) } }
    for (const mesh of [bodies, legs, lowerValves, upperValves, grazers]) mesh.instanceMatrix.needsUpdate = true
    stats.crabs = bodies.count; stats.clams = lowerValves.count; stats.urchins = grazers.count
  }
  const renderFish = () => {
    fishBodies.count = tails.count = 0; stats.schools = 0
    for (const s of schools) {
      let shown = 0
      for (const f of s.fish) {
        if (f.y < world.bed(f.x, f.z) + .30 || f.y > level - .25 || !clear(f.x, f.z, f.y, .29)) continue
        dummy.position.set(f.x, f.y, f.z); dummy.rotation.set(0, f.heading, 0); dummy.scale.setScalar(f.scale); dummy.updateMatrix()
        base.copy(dummy.matrix); fishBodies.setMatrixAt(fishBodies.count++, base)
        part.makeTranslation(0, 0, -.21); dummy.rotation.set(0, Math.sin(clock * (8 + f.speed * 10) + f.phase) * .32, 0)
        dummy.position.set(0, 0, 0); dummy.scale.setScalar(1); dummy.updateMatrix(); part.multiply(dummy.matrix).premultiply(base)
        tails.setMatrixAt(tails.count++, part); shown++
      }
      if (shown) stats.schools++
    }
    fishBodies.instanceMatrix.needsUpdate = tails.instanceMatrix.needsUpdate = true; stats.fish = fishBodies.count
    stats.drawCalls = meshes.filter(m => m.count > 0).length
  }
  renderBenthos(); renderFish()
  return {
    group, stats,
    /** Pass undefined to restore the default unlinked presentation. Empty [] means
     * no modeled prey. Safe to call after each ecology step; never mutates patches. */
    setEcology(next?: readonly BayPatch[]) {
      if (disposed) return
      const key = next ? JSON.stringify(next.map(p => [p.id, p.x, p.z, p.substrate])) : ''
      const amounts = next ? JSON.stringify(next.map(p => [Math.ceil(2 * Math.min(Math.max(0, finite(p.urchins)), Math.max(0, finite(p.capacity)))), p.depth > 0])) : ''
      const rebuild = key !== patchKey || (!!next !== !!patches)
      const changed = amounts !== stockKey
      patches = next; patchKey = key; stockKey = amounts; stock.clear()
      next?.forEach(p => stock.set(p.id, p)); stats.ecologyLinked = !!next; stats.patches = next?.length ?? 0
      if (rebuild) {
        clams.length = urchins.length = 0
        if (next) for (const p of next) {
          const peers = next.filter(n => n.substrate === p.substrate).length
          const budget = Math.min(8, Math.floor((p.substrate === 'sand' ? LIMIT.clams : LIMIT.urchins) / peers))
          if (Number.isFinite(p.x) && Number.isFinite(p.z)) populate(p.x, p.z, p.substrate, 17000 + p.id * 311, budget, 2.4, p.id)
        }
        else populateDefault()
      }
      if (rebuild || changed) renderBenthos()
      stats.drawCalls = meshes.filter(m => m.count > 0).length
    },
    update(seconds: number, dt: number, flow: CoastalFaunaCurrent, tide: number, daylight: number) {
      if (disposed) return
      const elapsed = clamp(finite(dt), 0, .25), previousLevel = level
      current = flow; level = finite(tide); light = clamp(finite(daylight, 1))
      if (elapsed > 0) clock = finite(seconds, clock + elapsed)
      accumulator += elapsed; benthicElapsed += elapsed
      while (accumulator >= 1 / 30) { moveSchools(1 / 30); accumulator -= 1 / 30 }
      // The many small grounded parts only upload at 10 Hz. Schools stay smooth.
      if (benthicElapsed >= .1 || previousLevel !== level) {
        moveBenthos(benthicElapsed); benthicElapsed = 0; renderBenthos()
      }
      renderFish()
    },
    dispose() {
      if (disposed) return
      disposed = true; group.removeFromParent()
      meshes.forEach(m => m.dispose()); geometries.forEach(g => g.dispose()); materials.forEach(m => m.dispose())
      group.clear()
    },
  }
}
