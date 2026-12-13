import * as THREE from 'three'

/** Analytic two-link reach. Preserve the authored elbow plane; do not stretch bones. */
export function solvePawReach(upper:THREE.Object3D,forearm:THREE.Object3D,paw:THREE.Object3D,target:THREE.Vector3,weight=1){
 upper.updateWorldMatrix(true,true)
 const a=upper.getWorldPosition(new THREE.Vector3()),b=forearm.getWorldPosition(new THREE.Vector3()),c=paw.getWorldPosition(new THREE.Vector3())
 const desired=c.clone().lerp(target,THREE.MathUtils.clamp(weight,0,1))
 const l1=a.distanceTo(b),l2=b.distanceTo(c),axis=desired.clone().sub(a),distance=axis.length()
 if(distance<1e-5||l1<1e-5||l2<1e-5)return
 axis.divideScalar(distance)
 const d=THREE.MathUtils.clamp(distance,Math.abs(l1-l2)+.003,l1+l2-.003)
 const along=(l1*l1-l2*l2+d*d)/(2*d),height=Math.sqrt(Math.max(0,l1*l1-along*along))
 const bend=b.clone().sub(a).addScaledVector(axis,-b.clone().sub(a).dot(axis))
 if(bend.lengthSq()<1e-8)bend.set(0,1,0).addScaledVector(axis,-axis.y)
 bend.normalize()
 const elbow=a.clone().addScaledVector(axis,along).addScaledVector(bend,height)
 const rotate=(joint:THREE.Object3D,from:THREE.Vector3,to:THREE.Vector3)=>{
  const q=joint.getWorldQuaternion(new THREE.Quaternion())
  q.premultiply(new THREE.Quaternion().setFromUnitVectors(from.normalize(),to.normalize()))
  joint.quaternion.copy(joint.parent!.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(q))
  joint.updateWorldMatrix(false,true)
 }
 rotate(upper,b.clone().sub(a),elbow.clone().sub(a))
 const nextB=forearm.getWorldPosition(new THREE.Vector3()),nextC=paw.getWorldPosition(new THREE.Vector3())
 rotate(forearm,nextC.sub(nextB),a.clone().addScaledVector(axis,d).sub(nextB))
}
