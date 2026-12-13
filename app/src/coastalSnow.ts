import * as T from 'three'
import type { BayEnvironment } from './bayEnvironment.ts'

export type CoastalSnowEnvironment = Pick<BayEnvironment, 'snowCover' | 'coldness' | 'weather'>
export type CoastalSnowOptions = {
  seed?: number
  /** Bounds in the same coordinates as the bed and tide. */
  bounds?: { minX: number; maxX: number; minZ: number; maxZ: number }
  patchCount?: number
  /** Actual uppermost solid surface, including placed rocks. Defaults to the bed.
   * Return NaN where no surface exists. Recreate after terrain/rocks change. */
  sampleSurface?: (x: number, z: number) => number
  /** Always leave this vertical band above the current waterline exposed. */
  shoreClearance?: number
}

/** Broad, irregular veneers draped onto real surfaces, never floating snowballs.
 * Static geometry is seeded once; changing weather/tide only selects faces.
 * This is an illustrative accumulation mask, not a snowfall simulation. */
export function createCoastalSnow(sampleBed: (x: number, z: number) => number, options: CoastalSnowOptions = {}) {
  const seed = options.seed ?? 0
  const random = (n: number) => { const v = Math.sin(n*127.1+seed*.731+93.7)*43758.5453; return v-Math.floor(v) }
  const bounds = options.bounds ?? { minX: -30, maxX: 30, minZ: -48, maxZ: 15 }
  // Rock samplers may raycast many meshes. Shared edge probes need only one hit
  // during construction; discard the cache once the surface has been baked.
  const surfaceCache = new Map<string,number>()
  const sample = options.sampleSurface ? (x:number,z:number) => {
    const key = `${x.toFixed(6)}/${z.toFixed(6)}`
    const cached = surfaceCache.get(key)
    if (cached !== undefined) return cached
    const y = options.sampleSurface!(x,z)
    surfaceCache.set(key,y)
    return y
  } : sampleBed
  const clearance = Math.max(.12, options.shoreClearance ?? .28)
  const count = Math.min(800, Math.max(0, Math.round(options.patchCount ?? 320)))
  const positions: number[] = [], colors: number[] = []
  const faces: { low: number; retention: number; patch: number }[] = []
  const cream = new T.Color('#fff3df'), lavender = new T.Color('#aaa4c4')
  const edge1 = new T.Vector3(), edge2 = new T.Vector3(), normal = new T.Vector3()
  const inside = (x: number, z: number) => x >= bounds.minX && x <= bounds.maxX && z >= bounds.minZ && z <= bounds.maxZ
  const addFace = (a: T.Vector3, b: T.Vector3, c: T.Vector3, patch: number) => {
    if (![a,b,c].every(p => Number.isFinite(p.y) && inside(p.x,p.z))) return
    normal.crossVectors(edge1.subVectors(b,a), edge2.subVectors(c,a)).normalize()
    if (normal.y < .73) return // Snow rests on shoulders, not cliff walls.
    const x = (a.x+b.x+c.x)/3, z = (a.z+b.z+c.z)/3, y = sample(x,z)
    // Reject bridging a crevice or a discontinuity at a rock edge. Intermediate
    // samples also stop a broad cap from hovering over a concave bed.
    const probes = [[x,z,(a.y+b.y+c.y)/3,y], ...[[a,b],[b,c],[c,a]].map(([p,q]) => {
      const px = (p.x+q.x)/2, pz = (p.z+q.z)/2
      return [px,pz,(p.y+q.y)/2,sample(px,pz)]
    })]
    if (probes.some(p => !Number.isFinite(p[3]) || Math.abs(p[2]-p[3]) > .055)) return
    const low = Math.min(a.y,b.y,c.y,...probes.map(p => p[3]))
    const retention = T.MathUtils.smoothstep(normal.y,.73,.97)
    const shade = T.MathUtils.clamp(.68+normal.y*.22-normal.x*.26+normal.z*.12, .25, 1)
    const color = lavender.clone().lerp(cream,shade)
    for (const p of [a,b,c]) { positions.push(p.x,p.y+.022,p.z); colors.push(color.r,color.g,color.b) }
    faces.push({ low, retention, patch })
  }
  for (let i = 0; i < count; i++) {
    const cx = T.MathUtils.lerp(bounds.minX,bounds.maxX,random(i*19+1))
    const cz = T.MathUtils.lerp(bounds.minZ,bounds.maxZ,random(i*19+2))
    const radius = 1.05+random(i*19+3)*2.4, stretch = .58+random(i*19+4)*.5
    const rotation = random(i*19+5)*Math.PI*2, phase = random(i*19+6)*6.28
    const rings: T.Vector3[][] = []
    const center = new T.Vector3(cx,sample(cx,cz),cz)
    for (let ring = 1; ring <= 4; ring++) {
      const points: T.Vector3[] = []
      for (let j = 0; j < 16; j++) {
        const angle = j*Math.PI/8
        const lobe = 1+.17*Math.sin(angle*3+phase)+.10*Math.cos(angle*5-phase)
        const u = Math.cos(angle)*radius*lobe*ring/4, v = Math.sin(angle)*radius*stretch*lobe*ring/4
        const x = cx+u*Math.cos(rotation)-v*Math.sin(rotation), z = cz+u*Math.sin(rotation)+v*Math.cos(rotation)
        points.push(new T.Vector3(x,sample(x,z),z))
      }
      rings.push(points)
    }
    const patch = random(i*19+7)
    rings.forEach((ring,k) => ring.forEach((p,j) => {
      const next = (j+1)%ring.length
      if (k === 0) addFace(center,ring[next],p,patch)
      else {
        addFace(rings[k-1][j],ring[next],p,patch)
        addFace(rings[k-1][j],rings[k-1][next],ring[next],patch)
      }
    }))
  }
  surfaceCache.clear()
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geometry.computeVertexNormals()
  const indices = new T.BufferAttribute(new Uint32Array(faces.length*3),1).setUsage(T.DynamicDrawUsage)
  geometry.setIndex(indices); geometry.setDrawRange(0,0); geometry.computeBoundingSphere()
  const material = new T.MeshStandardMaterial({ color: '#ffffff', vertexColors: true,
    roughness: 1, emissive: '#817398', emissiveIntensity: .12, transparent: true,
    opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 })
  const mesh = new T.Mesh(geometry,material); mesh.name = 'Terrain-following snow caps'
  mesh.receiveShadow = true
  const group = new T.Group(); group.name = 'Coastal seasonal snow'; group.add(mesh); group.visible = false
  let previous = ''
  return {
    group,
    update(environment: CoastalSnowEnvironment, tide = 0) {
      const cover = T.MathUtils.clamp(environment.snowCover,0,1)
      const cold = T.MathUtils.clamp(environment.coldness,0,1)
      const explicit = environment.weather === 'snow'
      const signature = `${cover}/${cold}/${explicit}/${tide}`
      if (signature === previous) return
      previous = signature
      material.opacity = cover > 0 ? Math.min(.98,.48+cover*.54) : 0
      // Clear-winter traces stay on high ground; explicit weather reaches the
      // lower dry ledges while the tide always retains its bare shore rim.
      const snowLine = tide+(explicit ? clearance : Math.max(clearance,1.45))
      let written = 0
      faces.forEach((face,i) => {
        const amount = cover*face.retention*(.65+.35*cold)
        if (face.low <= snowLine || face.patch >= amount) return
        indices.array[written++] = i*3
        indices.array[written++] = i*3+1
        indices.array[written++] = i*3+2
      })
      indices.needsUpdate = true; geometry.setDrawRange(0,written)
      group.visible = written > 0 && cover > 0
    },
    dispose() { geometry.dispose(); material.dispose() },
  }
}
