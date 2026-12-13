/** Shared world-space wave used by the surface, buoyancy and wet-material boundary. */
export const STUDY_WATER_LEVEL = 1.55
export const studyWaveGLSL = `
float bayWave(vec2 p,float t){return 1.55+sin(p.x*.7+t*.55)*.025-sin(p.y*.58+t*.35)*.018;}
`
export function studyWaterHeight(x:number,z:number,t:number){
  return STUDY_WATER_LEVEL + Math.sin(x*.7+t*.55)*.025-Math.sin(z*.58+t*.35)*.018
}
export function studyWaterSlope(x:number,z:number,t:number){
  return { x:Math.cos(x*.7+t*.55)*.0175, z:-Math.cos(z*.58+t*.35)*.01044 }
}
export function studyFloatPose(x:number,z:number,t:number){
  const slope=studyWaterSlope(x,z,t)
  return {y:studyWaterHeight(x,z,t)-.12,roll:-slope.x*.8,pitch:slope.z*.8}
}
export function studyBedHeight(x:number,z:number){
  return -4.55+.22*Math.sin(x*.34)*Math.cos(z*.38)+.12*Math.sin(z*.68+x*.23)
}
