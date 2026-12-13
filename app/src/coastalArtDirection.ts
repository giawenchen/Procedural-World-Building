/** Shared visual grammar. Conditions change forms within these families, never their identity.
 * Depth is illustrative scene scale; palette choices are artistic, not species predictions. */
export const coastalPigments = {
  sand: ['#f4dfae', '#d9be89', '#c2b49b'],
  rock: ['#71879a', '#8d758f', '#667a92', '#a987a1'],
  kelp: ['#c4a044', '#dbb85c', '#9f7c35', '#ba9650', '#985871', '#b37691'],
  shade: '#7d89af', key: '#fff0d1', sunset: '#ffc28d', dusk: '#9a78a1',
} as const
const clamp=(n:number)=>Math.max(0,Math.min(1,n))
export function coastalForm(depth:number,exposure:number,identity:number){
 const deep=clamp((depth-2)/5), exposed=clamp(exposure)
 // Stable anatomical variation: no time-dependent randomization or category popping.
 const variety=clamp(identity), understory=deep>.42&&variety>.68
 return {
  family:understory?'understory':exposed>.6?'streamer':'canopy',
  height:understory?.40+.17*variety:.69+.25*variety,
  width:(understory?.24:.22)*(1-.40*exposed)*(1+.25*variety),
  curl:understory?.42:.20+.16*(1-exposed),
  lobes:understory?5:2,
  blades:understory?2:variety>.55?2:1,
  pigment:understory?4+(variety>.84?1:0):Math.min(3,Math.floor(variety*4)),
  rockPigment:Math.min(3,Math.floor((deep*.55+variety*.45)*4)),
 }
}
/** A curved, width-aware open route leaves uninterrupted water around the animal. */
export function coastalOpening(x:number,z:number,phase:number){
 const center=.8*Math.sin(z*.32+phase)
 const halfWidth=1.35+.65*clamp((z+5)/10)
 return Math.abs(x-center)<halfWidth&&z>-8&&z<7
}
