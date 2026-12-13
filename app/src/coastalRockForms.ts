import * as THREE from 'three'

type Point = { x: number; z: number }
type Ring = { points: THREE.Vector3[] }

/**
 * One fractured mass with two or three visible ledges, cut faces and chipped edges.
 * Bounds fit x/z [-1, 1], y [-0.70, 0.65], with horizontal radius <= 1.12.
 * Exposure is clamped to [0, 1]:
 * sheltered stone has sharp lips; exposed stone has wider bevels and shallower seams.
 * Non-finite inputs use seed 0 / exposure 0.5. No shared or cached geometry.
 * Use a white material with vertexColors: true; instance colors multiply this paint.
 * Vertices are split for flat normals. The surface is closed when welded by position.
 */
export function createCoastalRockGeometry(seed: number, exposure: number = 0.5): THREE.BufferGeometry {
  const wear = Number.isFinite(exposure) ? THREE.MathUtils.clamp(exposure, 0, 1) : 0.5
  // Hash both halves of the number so fractional and large seeds remain useful.
  const bits = new DataView(new ArrayBuffer(8))
  bits.setFloat64(0, Number.isFinite(seed) ? seed : 0)
  let state = (bits.getUint32(0) ^ bits.getUint32(4) ^ 0x9e3779b9) >>> 0
  const random = () => {
    state = (state + 0x6d2b79f5) >>> 0
    let n = Math.imul(state ^ (state >>> 15), state | 1)
    n ^= n + Math.imul(n ^ (n >>> 7), n | 61)
    return ((n ^ (n >>> 14)) >>> 0) / 4294967296
  }
  const between = (low: number, high: number) => low + (high - low) * random()

  // Cut a substantial corner from a skewed slab. Rotation and the size of that
  // fracture change the silhouette, while the five supporting planes stay convex.
  const fracture = between(0.30, 0.72)
  const outline: Point[] = [
    { x: -1, z: -0.86 },
    { x: 1 - fracture, z: -0.86 },
    { x: 1, z: -0.86 + fracture * between(0.85, 1.35) },
    { x: between(0.72, 0.98), z: 0.94 },
    { x: between(-1.06, -0.82), z: between(0.65, 0.94) },
  ]
  const rotation = between(-Math.PI, Math.PI)
  const shear = between(-0.16, 0.16)
  for (const p of outline) {
    const x = p.x + shear * p.z, z = p.z
    p.x = x * Math.cos(rotation) - z * Math.sin(rotation)
    p.z = x * Math.sin(rotation) + z * Math.cos(rotation)
  }
  const chips = outline.map(() => between(0.025, 0.065) + wear * between(0.035, 0.075))
  const tilt = between(0.08, 0.13)
  const tiltDirection = between(-Math.PI, Math.PI)
  const tiltX = Math.cos(tiltDirection) * tilt
  const tiltZ = Math.sin(tiltDirection) * tilt
  const planes = outline.map((p, i) => {
    const q = outline[(i + 1) % outline.length]
    const length = Math.hypot(q.x - p.x, q.z - p.z)
    const x = (q.z - p.z) / length, z = (p.x - q.x) / length
    return { x, z, distance: x * p.x + z * p.z }
  })
  const rings: Ring[] = []

  function ring(height: number, insets: number[], bevel = 0, chipScale = 1) {
    // Intersect offset supporting planes instead of radially warping vertices:
    // the large wall quads remain planar even where a seam fades around a corner.
    const corners = planes.map((current, i) => {
      const j = (i + planes.length - 1) % planes.length
      const previous = planes[j]
      const a = previous.distance - insets[j] - bevel
      const b = current.distance - insets[i] - bevel
      const determinant = previous.x * current.z - current.x * previous.z
      return {
        x: (a * current.z - b * previous.z) / determinant,
        z: (previous.x * b - current.x * a) / determinant,
      }
    })
    const points: THREE.Vector3[] = []
    for (let i = 0; i < corners.length; i++) {
      const corner = corners[i]
      for (const neighbor of [corners[(i + corners.length - 1) % corners.length], corners[(i + 1) % corners.length]]) {
        const cut = chips[i] * chipScale
        const x = corner.x + (neighbor.x - corner.x) * cut
        const z = corner.z + (neighbor.z - corner.z) * cut
        points.push(new THREE.Vector3(x, height + tiltX * x + tiltZ * z, z))
      }
    }
    rings.push({ points })
  }

  const direction = between(-Math.PI, Math.PI)
  const secondDirection = direction + between(1.0, 2.6)
  const threeLedges = random() > 0.42
  const directional = (angle: number) => planes.map(p =>
    0.025 + 0.975 * Math.max(0, p.x * Math.cos(angle) + p.z * Math.sin(angle)) ** 3)
  const firstWeights = directional(direction)
  const secondWeights = directional(secondDirection)
  const firstStep = between(0.10, 0.18)
  // Some seeds have just one prominent fracture below the crown. The other seam
  // remains a hairline in the same closed shell, rather than an extra brick tier.
  const secondStep = threeLedges ? between(0.10, 0.17) : between(0.008, 0.018)
  const recess = 0.075 - wear * 0.035
  const zero = planes.map(() => 0)
  const middle = firstWeights.map(w => 0.012 + w * firstStep)
  const lowerNeck = middle.map((inset, i) => inset + firstWeights[i] * recess)
  const crown = middle.map((inset, i) => inset + 0.008 + secondWeights[i] * secondStep)
  const upperNeck = crown.map((inset, i) => inset + secondWeights[i] * recess * (threeLedges ? 1 : 0.20))
  // Unequal thicknesses: a thin low fracture or a high fracture around a single
  // dominant block. Tilt is shared so terraces never intersect the wall bands.
  const lowerShelf = between(-0.43, -0.29)
  const upperShelf = threeLedges ? between(0.16, 0.29) : between(-0.02, 0.10)
  const bevel = 0.018 + wear * 0.025
  ring(-0.70, zero, 0.075 + wear * 0.035, 1.15)
  ring(-0.62, zero)
  ring(lowerShelf - bevel, zero)
  ring(lowerShelf, zero, 0.006)
  ring(lowerShelf, lowerNeck)
  ring(lowerShelf + 0.025, lowerNeck)
  ring(lowerShelf + 0.055, middle)
  ring(upperShelf - bevel, middle)
  ring(upperShelf, middle, 0.004)
  ring(upperShelf, upperNeck)
  ring(upperShelf + 0.020, upperNeck)
  ring(upperShelf + 0.050, crown)
  ring(0.60 - bevel, crown)
  ring(0.65, crown, 0.035 + wear * 0.055, 1.3)

  // Normalize once, preserving the planes, offsets and shared ring positions.
  const bounds = new THREE.Box3().setFromPoints(rings.flatMap(r => r.points))
  const size = bounds.getSize(new THREE.Vector3())
  for (const { points } of rings) {
    for (const p of points) {
      p.set((p.x - bounds.min.x) / size.x * 2 - 1,
        (p.y - bounds.min.y) / size.y * 1.35 - 0.70,
        (p.z - bounds.min.z) / size.z * 2 - 1)
    }
  }
  // Uniform horizontal scaling preserves every planar cut and leaves the vertical
  // grounding contract intact. A small margin also covers Float32 rounding.
  const radius = Math.max(...rings.flatMap(r => r.points.map(p => Math.hypot(p.x, p.z))))
  const radialScale = Math.min(1, (1.12 - 1e-6) / radius)
  for (const { points } of rings) {
    for (const p of points) { p.x *= radialScale; p.z *= radialScale }
  }

  const positions: number[] = []
  const colors: number[] = []
  const cool = new THREE.Color(0.55, 0.64, 0.74)
  const pale = new THREE.Color(0.98, 0.96, 0.89)
  const paint = new THREE.Color()
  const normal = new THREE.Vector3()
  const edge = new THREE.Vector3()
  const faceTones = outline.map(() => between(0.94, 1.02))

  function face(vertices: THREE.Vector3[], tone = 1, seam = false) {
    normal.subVectors(vertices[1], vertices[0]).cross(edge.subVectors(vertices[2], vertices[0])).normalize()
    const height = vertices.reduce((sum, p) => sum + p.y, 0) / vertices.length
    const light = THREE.MathUtils.clamp(0.24 + (height + 0.70) / 1.35 * 0.34 + Math.max(0, normal.y) * 0.42, 0, 1)
    paint.copy(cool).lerp(pale, light).multiplyScalar(tone * (seam ? 0.96 : 1))
    // One paint value per plane, so the triangulation never becomes painted noise.
    for (let i = 1; i < vertices.length - 1; i++) {
      for (const p of [vertices[0], vertices[i], vertices[i + 1]]) {
        positions.push(p.x, p.y, p.z)
        colors.push(paint.r, paint.g, paint.b)
      }
    }
  }

  for (let j = 0; j < rings.length - 1; j++) {
    const lower = rings[j].points
    const upper = rings[j + 1].points
    const seam = j === 4 || j === 5 || j === 9 || j === 10
    for (let i = 0; i < lower.length; i++) {
      const next = (i + 1) % lower.length
      const tone = faceTones[Math.floor(i / 2)] * (i % 2 === 0 ? 0.98 : 1)
      face([lower[i], upper[i], upper[next], lower[next]], tone, seam)
    }
  }
  face(rings[0].points, 0.95)
  face([...rings[rings.length - 1].points].reverse())

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
  geometry.computeVertexNormals()
  geometry.computeBoundingBox()
  geometry.computeBoundingSphere()
  return geometry
}

/** A single broad reef fracture, cut by unequal geological planes rather than
 * nested polygon rings. Same conservative envelope as coastal rocks. */
export function createReefRockGeometry(seed: number): THREE.BufferGeometry {
  let state = (Number.isFinite(seed) ? seed : 0) >>> 0
  const rand = () => { state = Math.imul(state, 1664525) + 1013904223 | 0; return (state >>> 0) / 4294967296 }
  const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z)
  const corners = [v(-1,-.70,-1),v(1,-.70,-1),v(1,-.70,1),v(-1,-.70,1),
    v(-1,.85,-1),v(1,.85,-1),v(1,.85,1),v(-1,.85,1)]
  let faces = [[0,1,2,3],[4,7,6,5],[0,4,5,1],[1,5,6,2],[2,6,7,3],[3,7,4,0]]
    .map(ids => ids.map(i => corners[i]))
  function cut(normal: THREE.Vector3, distance: number) {
    const cap: THREE.Vector3[] = [], next: THREE.Vector3[][] = []
    for (const face of faces) {
      const polygon: THREE.Vector3[] = []
      for (let i = 0; i < face.length; i++) {
        const a = face[i], b = face[(i + 1) % face.length]
        const da = normal.dot(a) - distance, db = normal.dot(b) - distance
        if (da <= 0) polygon.push(a)
        if ((da < 0 && db > 0) || (da > 0 && db < 0)) {
          const point = a.clone().lerp(b, da / (da - db))
          polygon.push(point)
          if (!cap.some(p => p.distanceToSquared(point) < 1e-16)) cap.push(point)
        }
      }
      if (polygon.length >= 3) next.push(polygon)
    }
    if (cap.length >= 3) {
      const center = cap.reduce((sum, p) => sum.add(p), new THREE.Vector3()).divideScalar(cap.length)
      const u = cap[0].clone().sub(center).normalize(), w = normal.clone().cross(u).normalize()
      cap.sort((a,b) => Math.atan2(w.dot(a.clone().sub(center)),u.dot(a.clone().sub(center)))
        - Math.atan2(w.dot(b.clone().sub(center)),u.dot(b.clone().sub(center))))
      next.push(cap)
    }
    faces = next
  }
  // Each roof is an offset intersection of broad slopes, not a horizontal lid.
  // Small cut corners soften only the exposed edges; the main faces stay wide.
  const roof = v(.27 + rand()*.23, 1, -.22 - rand()*.20)
  const roofHeight = .44 + rand()*.09
  const east = v(1,.23 + rand()*.20,.12 + rand()*.12)
  const north = v(-.19,.12,-1)
  cut(east, .85)
  cut(v(-1,-.14,.18 + rand()*.20), .86)
  cut(v(.27,.17,1), .84)
  cut(north, .83)
  cut(v(1,.12,-1), 1.08 + rand()*.22)
  cut(v(-1,.17,1), 1.04 + rand()*.24)
  cut(roof, roofHeight)
  cut(v(-.66 - rand()*.14,1,-.10), .64 + rand()*.12)
  cut(v(.18,1,.76 + rand()*.15), .66 + rand()*.13)
  cut(east.clone().add(roof), .85 + roofHeight - .045)
  cut(north.clone().add(roof), .83 + roofHeight - .035)
  // Keep the established horizontal collision radius and exact grounding height.
  const points = faces.flat(), bounds = new THREE.Box3().setFromPoints(points)
  const radius = Math.max(...points.map(p => Math.hypot(p.x,p.z)))
  const scale = Math.min(1, (1.12 - 1e-6) / radius)
  const visited = new Set<THREE.Vector3>()
  for (const p of points) if (!visited.has(p)) {
    visited.add(p)
    p.set(p.x*scale, -.70+(p.y+.70)/(bounds.max.y+.70)*1.35, p.z*scale)
  }
  const positions: number[] = [], colors: number[] = []
  for (const face of faces) {
    const normal = face[1].clone().sub(face[0]).cross(face[2].clone().sub(face[0])).normalize()
    // Three restrained pigment groups; all triangles in a cut share one value.
    const top = normal.y > .55, light = normal.x*.6 + normal.z*.8
    const tint = top ? [.98,.97,.94] : light > .15 ? [.85,.87,.94] : [.72,.75,.86]
    for (let i = 1; i < face.length-1; i++) for (const p of [face[0],face[i],face[i+1]]) {
      positions.push(p.x,p.y,p.z); colors.push(...tint)
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3))
  geometry.setAttribute('color',new THREE.Float32BufferAttribute(colors,3))
  geometry.computeVertexNormals(); geometry.computeBoundingBox(); geometry.computeBoundingSphere()
  return geometry
}
