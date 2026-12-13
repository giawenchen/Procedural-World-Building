/** Deterministic arrival and broad-phase clearance for the illustrated bay. */
export type BayObstacle = {x:number;z:number;radius:number;top:number}
export type BayMotion = {x:number;y:number;z:number;heading:number;speed:number;turn:number}
export const bayWrap=(a:number)=>Math.atan2(Math.sin(a),Math.cos(a))
export function bayClearance(x:number,z:number,y:number,obstacles:BayObstacle[],radius=.72){
 return obstacles.every(o=>y-.28>o.top||Math.hypot(x-o.x,z-o.z)>o.radius+radius)
}
export function stepBayMotion(s:BayMotion,goal:{x:number;y:number;z:number},dt:number,bed:(x:number,z:number)=>number,obstacles:BayObstacle[]){
 const out={...s},dx=goal.x-s.x,dz=goal.z-s.z,d=Math.hypot(dx,dz)
 let desired=d>.06?Math.atan2(dx,dz):s.heading
 // A temporary tangent waypoint avoids the entire body footprint, not just its centre.
 for(const o of obstacles){
  if(s.y-.28>o.top||d<.05)continue
  const gx=dx/d,gz=dz/d,along=(o.x-s.x)*gx+(o.z-s.z)*gz
  const nearest=Math.max(0,Math.min(d,along)),gap=Math.hypot(o.x-s.x-gx*nearest,o.z-s.z-gz*nearest),r=o.radius+.95
  if(along>0&&along<Math.min(d,2.5)&&gap<r){
   const px=-gz,pz=gx,reach=r+.45
   const left={x:o.x+px*reach,z:o.z+pz*reach},right={x:o.x-px*reach,z:o.z-pz*reach}
   const cost=(p:{x:number;z:number})=>Math.hypot(p.x-s.x,p.z-s.z)+Math.hypot(goal.x-p.x,goal.z-p.z)
   const target=cost(left)<=cost(right)?left:right
   desired=Math.atan2(target.x-s.x,target.z-s.z);break
  }
 }
 const err=bayWrap(desired-s.heading),targetTurn=Math.max(-1.15,Math.min(1.15,err*2.2))
 out.turn+=(targetTurn-out.turn)*(1-Math.exp(-dt*5));out.heading+=out.turn*dt
 const wanted=Math.min(.70,d*.85)*(.3+.7*Math.max(0,Math.cos(err)))
 out.speed+=(wanted-s.speed)*(1-Math.exp(-dt*2.8))
 const step=Math.min(out.speed*dt,d),nx=s.x+Math.sin(out.heading)*step,nz=s.z+Math.cos(out.heading)*step
 if(bayClearance(nx,nz,s.y,obstacles)&&bed(nx,nz)+.36<s.y){out.x=nx;out.z=nz}else {
  // Remove only inward motion at contact, keeping a continuous tangential glide.
  let vx=nx-s.x,vz=nz-s.z
  for(const o of obstacles){if(s.y-.28>o.top)continue;const ox=s.x-o.x,oz=s.z-o.z,r=Math.hypot(ox,oz);if(r>o.radius+.9)continue;const ux=ox/Math.max(r,.001),uz=oz/Math.max(r,.001),inward=Math.min(0,vx*ux+vz*uz);vx-=ux*inward;vz-=uz*inward}
  if(bayClearance(s.x+vx,s.z+vz,s.y,obstacles)&&bed(s.x+vx,s.z+vz)+.36<s.y){out.x+=vx;out.z+=vz}else out.speed*=Math.exp(-dt*8)
 }
 out.y+=Math.max(-.42*dt,Math.min(.42*dt,(goal.y-out.y)*1.8))
 out.y=Math.max(out.y,bed(out.x,out.z)+.36)
 return out
}
/** Accumulating phase avoids jumps when speed changes. */
export const advanceStroke=(phase:number,speed:number,dt:number)=>phase+dt*(1.55+Math.min(1,Math.max(0,speed))*2.2)
