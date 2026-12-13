// Local-space poses: the shell and gripping paws share one trajectory.
// Slow preparation, a short downward strike, then a pause (no bouncing loop).
const poses = [
 [0,.85,.06,0], [.55,1.00,.18,-.10], [.85,1.00,.18,-.10],
 [1.08,.78,-.12,0], [1.42,.78,-.12,0], [1.8,.87,.03,.18],
 [2.05,1.01,.17,-.08], [2.25,1.01,.17,-.08], [2.48,.78,-.12,0],
 [2.85,.78,-.12,0], [3.2,.88,.03,-.18], [3.48,1.02,.18,-.10],
 [3.70,1.02,.18,-.10], [3.94,.78,-.12,0], [4.25,.78,-.12,0],
 [4.7,.86,.04,.12], [5.2,.84,.04,0],
]
const smooth=(t:number)=>{const v=Math.max(0,Math.min(1,t));return v*v*(3-2*v)}
export function clamHandlingPose(time:number){
 let i=0;while(i<poses.length-2&&time>poses[i+1][0])i++
 const a=poses[i],b=poses[i+1],s=smooth((time-a[0])/(b[0]-a[0]))
 return{y:a[1]+(b[1]-a[1])*s,z:a[2]+(b[2]-a[2])*s,turn:a[3]+(b[3]-a[3])*s,open:smooth((time-4.25)/.95)}
}
export function bitePose(time:number){
 const phase=(Math.max(0,time)%1.3)/1.3
 const reach=phase<.55?smooth((phase-.12)/.43):1-smooth((phase-.7)/.3)
 return{reach,visible:phase<.55,chewing:phase>=.55&&phase<.88,
  // Explicit radii, never a unit-scale reset on a scaled sphere.
  scale:[.075,.045,.06] as const}
}
