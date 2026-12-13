/**
 * Educational habitat feedback model, NOT calibrated ecological predictions.
 * Positions/bed/tide share scene units. Biomass and food units are illustrative;
 * rates are per simulated day, independently of animation seconds.
 */
export type BaySubstrate = 'rock' | 'sand'
export type BayBedAt = (x: number, z: number) => number
export type BayEcologyParams = { turbidity: number; tide: number; light: number }
export type BayPatch = {
  id: number; x: number; z: number; bed: number; substrate: BaySubstrate
  /** Normalized kelp biomass, 0..1; sand supports only sparse growth. */
  kelp: number
  /** Finite local prey stock: urchins on rock, clams in sand. Legacy field name retained. */
  urchins: number; capacity: number
  /** Irradiance at the bed (0..1), and nonnegative water depth. */
  light: number; depth: number
}
export type BayEcologyState = { seed: number; days: number; patches: BayPatch[] }
export type BayEcologySummary = {
  days: number; patchCount: number; rockPatches: number; sandPatches: number
  totalKelp: number; meanKelp: number; totalUrchins: number; totalCapacity: number
  meanLight: number; depletedPatches: number
}

const clamp = (n: number, low = 0, high = 1) => Math.max(low, Math.min(high, n))
const finite = (n: number, fallback: number) => Number.isFinite(n) ? n : fallback
const defaults: BayEcologyParams = { turbidity: .15, tide: 0, light: 1 }

function illuminate(patch: BayPatch, params: BayEcologyParams) {
  patch.depth = Math.max(0, params.tide - patch.bed)
  // Beer–Lambert-shaped attenuation; coefficients are teaching choices.
  patch.light = patch.depth > 0
    ? params.light * Math.exp(-(.10 + 1.1 * params.turbidity) * patch.depth) : 0
}

/**
 * Reset by recreating with the same seed and pure bed sampler. Targets 24 spatially
 * separated underwater patches. A bounded search returns fewer (possibly zero)
 * if the terrain cannot supply them; it never invents water or duplicates sites.
 */
export function createBayEcology(seed: number, bedAt: BayBedAt, substrateAt?: (x:number,z:number)=>BaySubstrate): BayEcologyState {
  const state: BayEcologyState = { seed: finite(seed, 0) >>> 0, days: 0, patches: [] }
  let bits = state.seed
  const random = () => {
    bits = (Math.imul(bits, 1664525) + 1013904223) >>> 0
    return bits / 4294967296
  }
  const phase = random() * Math.PI * 2
  const add = (x: number, z: number) => {
    const bed = bedAt(x, z)
    if (!Number.isFinite(bed) || bed > -.5 ||
      state.patches.some(p => Math.hypot(p.x - x, p.z - z) < .55)) return false
    // Correlated substrate mosaic, with steeper local terrain favoring rock.
    const bx = finite(bedAt(clamp(x + .2, -7, 7), z), bed)
    const bz = finite(bedAt(x, clamp(z + .2, -5, 4)), bed)
    const slope = Math.hypot(bx - bed, bz - bed) / .2
    const substrate: BaySubstrate = substrateAt?.(x,z) ?? (Math.sin(x * .7 + phase) +
      .7 * Math.cos(z * .9 - phase) + .4 * Math.min(1, slope) > 0 ? 'rock' : 'sand')
    const capacity = (substrate === 'rock' ? 10 : 5) * (.8 + random() * .4)
    const patch: BayPatch = {
      id: state.patches.length, x, z, bed, substrate, capacity,
      kelp: (substrate === 'rock' ? 1 : .12) * (.35 + random() * .3),
      urchins: capacity * (.3 + random() * .3), light: 0, depth: 0,
    }
    illuminate(patch, defaults)
    state.patches.push(patch)
    return true
  }
  // Stratification distributes patches across the bay before rejection filling.
  for (let cell = 0; cell < 24; cell++) {
    for (let attempt = 0; attempt < 12; attempt++) {
      if (add(-7 + (cell % 6 + .15 + random() * .7) * 14 / 6,
        -5 + (Math.floor(cell / 6) + .15 + random() * .7) * 9 / 4)) break
    }
  }
  for (let attempt = 0; state.patches.length < 24 && attempt < 4096; attempt++) {
    add(-7 + random() * 14, -5 + random() * 9)
  }
  return state
}

/**
 * Mutates and returns state, retaining patch identity for scene consumers.
 * dtDays=0 refreshes light/depth only. Negative/nonfinite time is a no-op.
 * Inputs outside 0..1 are clamped; nonfinite environment values use defaults.
 * Quarter-day substeps keep stock and biomass bounded for large time advances.
 */
export function stepBayEcology(
  state: BayEcologyState, params: BayEcologyParams, dtDays: number,
): BayEcologyState {
  if (!Number.isFinite(dtDays) || dtDays < 0 || !Number.isFinite(state.days + dtDays)) return state
  const environment = {
    turbidity: clamp(finite(params.turbidity, defaults.turbidity)),
    tide: finite(params.tide, defaults.tide),
    light: clamp(finite(params.light, defaults.light)),
  }
  for (const patch of state.patches) illuminate(patch, environment)
  const steps = Math.ceil(dtDays / .25)
  const dt = steps ? dtDays / steps : 0
  for (let i = 0; i < steps; i++) {
    for (const patch of state.patches) {
      const kelpLimit = patch.substrate === 'rock' ? 1 : .12
      const attachment = patch.substrate === 'rock' ? 1 : .25
      const wet = patch.depth > 0
      const photosynthesis = .18 * attachment * patch.light / (patch.light + .12)
      const grazing = patch.substrate === 'rock' ? .10 * patch.urchins / patch.capacity : 0
      const kelpRate = photosynthesis * (1 - patch.kelp / kelpLimit) -
        (wet ? .012 : .25) - grazing
      // No biomass floor or spontaneous recolonization: extinction is absorbing.
      const nextKelp = clamp(patch.kelp + dt * patch.kelp * kelpRate, 0, kelpLimit)
      // Survivors reproduce slowly. A small detrital food contribution permits
      // grazer persistence after kelp loss; carrying stock differs by substrate.
      const reproduction = wet ? .025 * (.2 + .8 * patch.kelp) : 0
      const stockRate = reproduction * (1 - patch.urchins / patch.capacity) - (wet ? .003 : .2)
      patch.urchins = clamp(patch.urchins + dt * patch.urchins * stockRate, 0, patch.capacity)
      patch.kelp = nextKelp
    }
  }
  state.days += dtDays
  return state
}

/** Remove only the stock still available; returns actual food obtained. */
export function consumeBayPrey(state: BayEcologyState, patchId: number, amount: number): number {
  if (!Number.isFinite(amount) || amount <= 0) return 0
  const patch = state.patches.find(p => p.id === patchId)
  if (!patch || patch.depth <= 0) return 0
  const consumed = Math.min(amount, patch.urchins)
  patch.urchins -= consumed
  return consumed
}

/**
 * Read-only choice of a live patch reference, or null when no submerged food
 * remains. Energy is 0..1: tired agents weight travel and dive depth more heavily.
 * No reservation is made; consumeBayPrey must be called upon actual arrival.
 * Scene obstacles/arrival clearance remain the caller's responsibility.
 */
export function selectBayFood(
  state: BayEcologyState, x: number, z: number, energy: number,
): BayPatch | null {
  if (!Number.isFinite(x) || !Number.isFinite(z)) return null
  const stamina = clamp(finite(energy, 0))
  let best: BayPatch | null = null
  let bestScore = 0
  for (const patch of state.patches) {
    if (patch.urchins <= 0 || patch.depth <= 0) continue
    const cost = 1 + Math.hypot(patch.x - x, patch.z - z) * (1.6 - stamina) +
      patch.depth * (1.2 - .8 * stamina)
    const score = Math.min(1, patch.urchins) / cost
    if (score > bestScore) { bestScore = score; best = patch }
  }
  return best
}

export function bayEcologySummary(state: BayEcologyState): BayEcologySummary {
  const count = state.patches.length
  const totalKelp = state.patches.reduce((sum, p) => sum + p.kelp, 0)
  const rockPatches = state.patches.filter(p => p.substrate === 'rock').length
  return {
    days: state.days, patchCount: count, rockPatches, sandPatches: count - rockPatches,
    totalKelp, meanKelp: count ? totalKelp / count : 0,
    totalUrchins: state.patches.reduce((sum, p) => sum + p.urchins, 0),
    totalCapacity: state.patches.reduce((sum, p) => sum + p.capacity, 0),
    meanLight: count ? state.patches.reduce((sum, p) => sum + p.light, 0) / count : 0,
    depletedPatches: state.patches.filter(p => p.urchins === 0).length,
  }
}
