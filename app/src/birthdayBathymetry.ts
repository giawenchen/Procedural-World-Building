/** Smoothstep matching Three.js MathUtils.smoothstep. */
const smooth = (v: number, a: number, b: number) => {
  const t = Math.max(0, Math.min(1, (v - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

/**
 * Shared ground sampler for rendering, discoveries, vegetation and the otter floor constraint.
 * Shore proximity lifts the bed; open water drops into a deeper basin so kelp and rock life can stack.
 * The numbers are illustrative of a Pacific Northwest shelf, not a survey of any real cove.
 */
export function birthdayBedAt(x: number, z: number) {
  const inlet = Math.sin(x * .27 + .5) * 2.0 + Math.sin(x * .68) * .55
  const back = smooth(-z + inlet, 6.4, 11.8)
  const left = smooth(-x + Math.sin(z * .32) * 1.8, 7.8, 12.8)
  const right = smooth(x + Math.sin(z * .44 + 1) * 1.5, 9.5, 14.5)
  const shore = Math.max(back, left, right)
  const basin = -7.2 + Math.sin(x * .42) * Math.cos(z * .35) * .45
  const shelf = -.48 + shore * 2.55
  return lerp(basin, shelf, smooth(shore, .02, .55)) + Math.sin(x * .65) * Math.cos(z * .48) * .12
}

/** Water column height at a given tide; used to place flora by depth band. */
export function birthdayDepthAt(x: number, z: number, tide = 0) {
  return tide - birthdayBedAt(x, z)
}
