import * as THREE from 'three'

/** World units; heading follows bayMotion (+Z at zero). Keep IDs stable across frames. */
export type OtterWaterState = {
  id: string | number
  x: number
  y: number
  z: number
  heading: number
  speed: number
  /** 0 at the surface, 1 fully submerged. Omit to use root height. */
  submergence?: number
  /** Body half-width, after root scale. */
  radius?: number
}

const WAKE_LIFETIME = 3.2
const SAMPLE_INTERVAL = .1
const SAMPLE_COUNT = 34
const MAX_OTTERS = 4
const smooth = THREE.MathUtils.smoothstep
type WakeSample = { x: number; z: number; nx: number; nz: number; radius: number; strength: number; time: number }

/** Fixed-time samples preserve turns; stopped/diving animals leave only a fading old trail. */
export class OtterWakeHistory {
  readonly samples: WakeSample[] = []
  private previous?: OtterWaterState & { time: number }
  private nextSample = 0

  update(time: number, state: OtterWaterState | undefined, tide: number) {
    if (!Number.isFinite(time) || !Number.isFinite(tide)) return
    while (this.samples.length && time - this.samples[0].time > WAKE_LIFETIME) this.samples.shift()
    if (this.samples.length && time < this.samples[this.samples.length - 1].time - 1e-7) this.samples.length = 0
    if (!state || ![state.x, state.y, state.z, state.heading, state.speed, state.radius ?? .23, state.submergence ?? 0].every(Number.isFinite)) {
      this.previous = undefined
      return
    }
    const previous = this.previous
    const dt = previous ? time - previous.time : 0
    // Pausing must not regenerate or age the wake. Reset/teleport must not draw a connecting stripe.
    if (previous && dt === 0) return
    const distance = previous ? Math.hypot(state.x - previous.x, state.z - previous.z) : 0
    if (!previous || dt < 0 || dt > .5 || distance > Math.max(.35, dt * 2)) {
      if (previous) this.samples.length = 0
      this.nextSample = time + SAMPLE_INTERVAL
      this.previous = { ...state, time }
      return
    }
    const radius = THREE.MathUtils.clamp(state.radius ?? .23, .08, .5)
    const actualSpeed = distance / dt
    const strength = smooth(Math.min(Math.abs(state.speed), actualSpeed), .035, .45)
      * (1 - smooth(Math.abs(tide - state.y), .12, .42))
      * (1 - smooth(state.submergence ?? 0, .2, .95))
    const motionHeading = distance > .00001 ? Math.atan2(state.x - previous.x, state.z - previous.z) : state.heading
    const headingDelta = Math.atan2(Math.sin(state.heading - previous.heading), Math.cos(state.heading - previous.heading))
    while (this.nextSample <= time + 1e-8) {
      const fraction = THREE.MathUtils.clamp((this.nextSample - previous.time) / dt, 0, 1)
      const heading = previous.heading + headingDelta * fraction
      this.samples.push({
        x: THREE.MathUtils.lerp(previous.x, state.x, fraction) - Math.sin(heading) * radius * 1.65,
        z: THREE.MathUtils.lerp(previous.z, state.z, fraction) - Math.cos(heading) * radius * 1.65,
        nx: Math.cos(motionHeading), nz: -Math.sin(motionHeading), radius, strength, time: this.nextSample,
      })
      if (this.samples.length > SAMPLE_COUNT) this.samples.shift()
      this.nextSample += SAMPLE_INTERVAL
    }
    this.previous = { ...state, time }
  }
}

/** At most four tiny ribbons; no extra render target or full-screen wake loop. */
export function createOtterWakes(bedAt: (x: number, z: number) => number) {
  const group = new THREE.Group()
  group.name = 'Otter motion wakes'
  const material = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true,
    uniforms: { time: { value: 0 } },
    vertexShader: `attribute float strength; varying vec2 wakeUv; varying float wakeStrength;
      void main(){wakeUv=uv;wakeStrength=strength;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `uniform float time;varying vec2 wakeUv;varying float wakeStrength;
      void main(){float age=max(0.,time-wakeUv.y);
      float edge=pow(max(0.,sin(wakeUv.x*3.141593)),1.3);
      float fade=smoothstep(0.,.16,age)*(1.-smoothstep(.35,${WAKE_LIFETIME.toFixed(1)},age));
      float broken=.65+.35*sin(wakeUv.y*23.+age*2.);
      gl_FragColor=vec4(.32,.59,.59,edge*fade*broken*wakeStrength*.22);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`,
  })
  const tracks = new Map<OtterWaterState['id'], { history: OtterWakeHistory; mesh: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial> }>()
  const indices: number[] = []
  for (let i = 0; i < SAMPLE_COUNT - 1; i++) for (let side = 0; side < 2; side++) {
    const a = i * 4 + side * 2
    indices.push(a, a + 4, a + 1, a + 1, a + 4, a + 5)
  }
  function addTrack(id: OtterWaterState['id']) {
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(SAMPLE_COUNT * 12), 3).setUsage(THREE.DynamicDrawUsage))
    geometry.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(SAMPLE_COUNT * 8), 2).setUsage(THREE.DynamicDrawUsage))
    geometry.setAttribute('strength', new THREE.BufferAttribute(new Float32Array(SAMPLE_COUNT * 4), 1).setUsage(THREE.DynamicDrawUsage))
    geometry.setIndex(indices)
    geometry.setDrawRange(0, 0)
    const mesh = new THREE.Mesh(geometry, material)
    mesh.frustumCulled = false
    mesh.renderOrder = 4
    group.add(mesh)
    const track = { history: new OtterWakeHistory(), mesh }
    tracks.set(id, track)
    return track
  }
  return {
    group,
    update(time: number, states: readonly OtterWaterState[], tide: number) {
      material.uniforms.time.value = time
      const active = new Map(states.slice(0, MAX_OTTERS).map(state => [state.id, state]))
      for (const [id, track] of tracks) {
        if (!active.has(id)) {
          track.history.update(time, undefined, tide)
          if (!track.history.samples.length) {
            group.remove(track.mesh); track.mesh.geometry.dispose(); tracks.delete(id)
          }
        }
      }
      for (const [id, state] of active) {
        const track = tracks.get(id) ?? (tracks.size < MAX_OTTERS ? addTrack(id) : undefined)
        track?.history.update(time, state, tide)
      }
    },
    updateSurface(time: number, tide: number, above: boolean) {
      material.uniforms.time.value = time
      group.visible = above
      group.position.y = tide + .003
      for (const { history, mesh } of tracks.values()) {
        const geometry = mesh.geometry, positions = geometry.getAttribute('position'), uvs = geometry.getAttribute('uv'), strengths = geometry.getAttribute('strength')
        history.samples.forEach((sample, i) => {
          const age = Math.max(0, time - sample.time), spread = sample.radius + Math.min(age, WAKE_LIFETIME) * .065
          const width = .018 + Math.min(age, WAKE_LIFETIME) * .012
          for (let side = 0; side < 2; side++) for (let edge = 0; edge < 2; edge++) {
            const offset = (side ? 1 : -1) * spread + (edge ? width : -width)
            const x = sample.x + sample.nx * offset, z = sample.z + sample.nz * offset, index = i * 4 + side * 2 + edge
            positions.setXYZ(index, x, 0, z)
            uvs.setXY(index, edge, sample.time)
            strengths.setX(index, sample.strength * smooth(tide - bedAt(x, z), .015, .10))
          }
        })
        positions.needsUpdate = uvs.needsUpdate = strengths.needsUpdate = true
        geometry.setDrawRange(0, Math.max(0, history.samples.length - 1) * 12)
      }
    },
    dispose() {
      for (const { mesh } of tracks.values()) mesh.geometry.dispose()
      tracks.clear(); group.clear(); material.dispose()
    },
  }
}
