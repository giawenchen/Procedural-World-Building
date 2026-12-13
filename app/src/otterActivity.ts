/** Authored observation beats, blended by the rig. They are not predictions of a real animal. */
export type OtterPose = 'float' | 'swim' | 'dive' | 'forage' | 'eat' | 'sleep' | 'groom' | 'look' | 'hold'
export function restingActivity(seconds: number): { pose: OtterPose; label: string } {
  const t = ((seconds % 44) + 44) % 44
  if (t < 8) return { pose: 'hold', label: 'A little stone between her paws' }
  if (t < 15) return { pose: 'groom', label: 'Rubbing her cheeks, then smoothing her fur' }
  if (t < 20) return { pose: 'look', label: 'A small pause to look around' }
  if (t < 37) return { pose: 'sleep', label: 'Eyes closed, resting on the water' }
  return { pose: 'float', label: 'Waking with a gentle stretch' }
}
/** A held gesture with ease at both ends, rather than a perpetual sinusoid. */
export function gestureEnvelope(time: number, start: number, end: number, ease = .45) {
  const smooth = (x: number) => { const u = Math.max(0, Math.min(1, x)); return u * u * (3 - 2 * u) }
  return smooth((time - start) / ease) * smooth((end - time) / ease)
}
