import type { NativeHabitat } from './nativeHabitat'
export type CommunityKind = 'sand'|'reef'|'channel'|'shelter'
export type CoastalCommunity = {kind:CommunityKind;x:number;z:number;depth:number;radius:number}
/** Composition centres are selected from the same generated bed and substrate as ecology.
 * No camera-dependent spawning, and no claim that scene units are measured metres. */
export function createCoastalCommunities(world:NativeHabitat):CoastalCommunity[]{
 return world.provinces.map(c=>({...c,depth:-world.bed(c.x,c.z)}))
}
/** Soft, irregular lobes form a meadow, with a bare swim lane through its middle. */
export function communityPatchWeight(x:number,z:number,c:CoastalCommunity,phase:number){
 const dx=x-c.x,dz=z-c.z
 if(Math.hypot(dx,dz)>c.radius*.9)return 0
 if(c.kind==='sand'){
  // Two small edge patches leave most of this province visibly bare and sunlit.
  const a=Math.exp(-((dx+2.5)**2/.8+(dz-.9)**2/2.5))
  const b=Math.exp(-((dx-2.9)**2/.65+(dz+1.7)**2/1.4))
  return Math.max(a,b)*.85
 }
 // Broad contour-following bands with a winding unplanted route through them.
 const lane=.70+.12*Math.sin(dz+phase)
 if(Math.abs(dx-.6*Math.sin(dz*.65+phase))<lane)return 0
 const band=Math.pow(.5+.5*Math.sin(dz*1.3+dx*.25+phase),2)
 return band*(1-Math.min(1,Math.pow(Math.hypot(dx,dz)/(c.radius*.9),4)))
}
