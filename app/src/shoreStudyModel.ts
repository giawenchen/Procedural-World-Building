/** An illustrative coastal patch. Units are scene metres, not surveyed geography. */
export type ShoreSeason = 'spring' | 'summer' | 'autumn' | 'winter'
export function seededRandom(seed: number) {
  let a=seed>>>0
  return () => { a+=0x6D2B79F5; let t=Math.imul(a^(a>>>15),1|a);t^=t+Math.imul(t^(t>>>7),61|t);return ((t^(t>>>14))>>>0)/4294967296 }
}
export function shoreHeight(x:number,z:number) {
  const edge=-2.8 + Math.sin(x*.32)*.95 + Math.sin(x*.79)*.22
  const d=edge-z
  return .55*Math.tanh(d*.65)+.105*d + Math.sin(x*.58+z*.24)*.10 + Math.sin(z*.82-x*.2)*.055
}
export function shoreSlope(x:number,z:number){const e=.15;return Math.hypot((shoreHeight(x+e,z)-shoreHeight(x-e,z))/(2*e),(shoreHeight(x,z+e)-shoreHeight(x,z-e))/(2*e))}
export function habitatAt(x:number,z:number,tide=0){
  const height=shoreHeight(x,z),slope=shoreSlope(x,z),depth=tide-height
  return {height,slope,depth,grass:height>.22&&slope<.65,tree:height>.68&&slope<.48,kelp:depth>.65&&depth<2.5}
}
/** A shared spatial phase makes neighbouring blades move in the same gust. */
export function windField(x:number,z:number,t:number,strength:number){return strength*(.65+.24*Math.sin(x*.22+z*.17-t*.85)+.11*Math.sin(z*.55-t*1.2))}
export type DriftState={x:number;z:number;vx:number;vz:number}
export function stepDrift(s:DriftState,dt:number,time:number,strength:number,tide:number):DriftState {
  const wind=windField(s.x,s.z,time,strength)
  const vx=s.vx+(wind*.075-Math.max(0,s.x-2.8)*.04-s.vx)*(1-Math.exp(-dt*1.5)), vz=s.vz+(.015*Math.sin(time*.3)*strength-s.vz)*(1-Math.exp(-dt*1.5))
  const x=s.x+vx*dt,z=s.z+vz*dt
  // The otter stays in water; the tide shifts the actual navigable boundary.
  if(habitatAt(x,z,tide).depth<.38)return {...s,vx:-Math.abs(vx)*.25,vz:Math.abs(vz)+.025}
  return {x,z,vx,vz}
}
export const shoreSeasons:Record<ShoreSeason,{leaf:string[];grass:string[];sun:string;sky:string;fog:string;leafFraction:number;sunHeight:number}>={
 spring:{leaf:['#719d48','#9eb75c','#b2c878','#678b43'],grass:['#829a45','#9eb45a','#b0bc74'],sun:'#fff1cf',sky:'#bad9db',fog:'#c2d9d2',leafFraction:1,sunHeight:10},
 summer:{leaf:['#59764a','#778d48','#8e9c50','#53724b'],grass:['#91974e','#a9a55a','#c1b875'],sun:'#ffe5b1',sky:'#a8cbd4',fog:'#c2cfc0',leafFraction:1,sunHeight:12},
 autumn:{leaf:['#c99f4e','#d6b15c','#c5aa56','#bb9145'],grass:['#bb934e','#ccaa62','#a58b47'],sun:'#ffdb9d',sky:'#b8ccd0',fog:'#d5cabb',leafFraction:.82,sunHeight:7},
 winter:{leaf:['#a38d70','#b6a58b','#8b826f','#b79e78'],grass:['#b1aa8d','#bcb69e','#949d8f'],sun:'#e8e5da',sky:'#bbcbd4',fog:'#c7d1d4',leafFraction:.025,sunHeight:5},
}
