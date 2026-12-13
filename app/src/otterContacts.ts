import type { BayMotion } from './bayMotion'

// Envelope of the actual .7-scale painted rig, including its tail and rolling limbs.
// Keep this independent of feeding state so a cross-fade cannot shrink a collider.
export const OTTER_BODY_RADIUS = .65
export const OTTER_SCALES = [1, .9, .86] as const
export type OtterBody = { motion: BayMotion; scale: number }
const clamp01 = (v:number) => Math.max(0,Math.min(1,v))
export function otterContact(a:OtterBody,b:OtterBody) {
  const ends=(o:OtterBody)=>[-.52,.18].map(t=>({x:o.motion.x+Math.sin(o.motion.heading)*t*o.scale,z:o.motion.z+Math.cos(o.motion.heading)*t*o.scale}))
  const [a0,a1]=ends(a),[b0,b1]=ends(b)
  const closest=(p:{x:number;z:number},s:{x:number;z:number},e:{x:number;z:number})=>{const x=e.x-s.x,z=e.z-s.z,t=clamp01(((p.x-s.x)*x+(p.z-s.z)*z)/(x*x+z*z));return{x:s.x+x*t,z:s.z+z*t}}
  let dx=0,dz=0,best=Infinity
  const consider=(p:{x:number;z:number},q:{x:number;z:number})=>{const x=q.x-p.x,z=q.z-p.z,d=x*x+z*z;if(d<best){best=d;dx=x;dz=z}}
  for(const p of [a0,a1])consider(p,closest(p,b0,b1))
  for(const p of [b0,b1])consider(closest(p,a0,a1),p)
  const cross=(x:number,z:number,y:number,w:number)=>x*w-z*y
  const ax=a1.x-a0.x,az=a1.z-a0.z,bx=b1.x-b0.x,bz=b1.z-b0.z,den=cross(ax,az,bx,bz)
  if(Math.abs(den)>1e-9){const x=b0.x-a0.x,z=b0.z-a0.z,t=cross(x,z,bx,bz)/den,u=cross(x,z,ax,az)/den;if(t>=0&&t<=1&&u>=0&&u<=1){best=0;dx=dz=0}}
  const dy=b.motion.y-a.motion.y,r=OTTER_BODY_RADIUS*(a.scale+b.scale),horizontal=Math.sqrt(best)
  const gap=Math.hypot(horizontal,dy)-r
  if(horizontal<1e-6){dx=b.motion.x-a.motion.x;dz=b.motion.z-a.motion.z;if(Math.hypot(dx,dz)<1e-6){dx=Math.cos(a.motion.heading);dz=-Math.sin(a.motion.heading)}}
  const length=Math.hypot(dx,dz)
  return {gap,nx:dx/length,nz:dz/length,push:Math.max(0,Math.sqrt(Math.max(0,r*r-dy*dy))-horizontal)}
}

/** Reject swept translations AND rotations, including dives through another body. */
export function safeOtterStep(previous:BayMotion,next:BayMotion,scale:number,others:OtterBody[]) {
  const turn=Math.atan2(Math.sin(next.heading-previous.heading),Math.cos(next.heading-previous.heading))
  const steps=Math.max(4,Math.ceil(Math.hypot(next.x-previous.x,next.y-previous.y,next.z-previous.z)/.04),Math.ceil(Math.abs(turn)/.04))
  let safe={...previous}
  for(let k=1;k<=steps;k++){
    const t=k/steps,m={...next,x:previous.x+(next.x-previous.x)*t,y:previous.y+(next.y-previous.y)*t,z:previous.z+(next.z-previous.z)*t,heading:previous.heading+turn*t}
    if(others.some(o=>otterContact({motion:m,scale},o).gap<.015)){safe.speed=0;safe.turn=0;return safe}
    safe=m
  }
  return safe
}

/** Recover existing overlap without pushing an animal through rock or seabed. */
export function resolveOtterContacts(bodies:OtterBody[],valid:(m:BayMotion)=>boolean) {
  for(let pass=0;pass<16;pass++){
    let changed=false
    for(let i=0;i<bodies.length;i++)for(let j=i+1;j<bodies.length;j++){
      const a=bodies[i],b=bodies[j],c=otterContact(a,b)
      if(c.gap>=.014)continue
      const push=c.push+.02
      const move=(o:OtterBody,sign:number,amount:number)=>{const m={...o.motion,x:o.motion.x+c.nx*amount*sign,z:o.motion.z+c.nz*amount*sign};if(!valid(m))return false;Object.assign(o.motion,m,{speed:0});return true}
      const am=move(a,-1,push*.5),bm=move(b,1,push*.5)
      if(am&&!bm)move(a,-1,push*.5)
      if(bm&&!am)move(b,1,push*.5)
      changed=changed||am||bm
    }
    if(!changed)break
  }
}
