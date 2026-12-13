import * as THREE from 'three'

/** A single unbranched, softly cupped marine ribbon. The integrated centreline
 * preserves length through bends; widening is continuous rather than a top crown.
 * Dimensions are scene units. This is a stylized blade, not a botanical specimen. */
export function createMarineFrond(length:number,width:number,phase:number,height:number,curl=.3,lobes=2){
 const rows=80,columns=9,positions:number[]=[],uv:number[]=[],indices:number[]=[],flex:number[]=[]
 const smooth=(t:number,a:number,b:number)=>THREE.MathUtils.smoothstep(t,a,b)
 const centers:Array<{x:number;y:number;z:number;angle:number}>=[]
 let x=0,y=0
 for(let i=0;i<=rows;i++){
  const t=i/rows
  // Unequal opposing bends develop continuously along the blade, with a soft
  // terminal curl. No narrow neck followed by a leaf-shaped crown.
  const angle=(.36+.09*Math.sin(phase))*Math.sin(t*7.2+phase)*smooth(t,0,.22)
    +.13*Math.sin(t*3.7-phase)*smooth(t,.12,.65)+curl*3.2*smooth(t,.70,1)
  if(i){x+=Math.sin(angle)*length/rows;y+=Math.cos(angle)*length/rows}
  centers.push({x,y,z:length*.025*(Math.sin(t*5+phase)-Math.sin(phase))*t,angle})
 }
 for(let i=0;i<=rows;i++){
  const t=i/rows,c=centers[i]
  const envelope=smooth(t,0,.028)*(.30+.70*smooth(t,0,.14))*(1-.26*t)*(1-smooth(t,.76,1))
  const w=width*envelope*(1+.055*Math.sin(t*lobes*Math.PI*2+phase))
  const twist=.28*Math.sin(t*4.6+phase)*smooth(t,0,.24)
  const ax=Math.cos(c.angle)*Math.cos(twist),ay=-Math.sin(c.angle)*Math.cos(twist),az=Math.sin(twist)
  for(let j=0;j<columns;j++){
   const side=j/(columns-1)*2-1
   const cup=side*side*w*.10
   positions.push(c.x+side*w*ax,c.y+side*w*ay,c.z+side*w*az+cup)
   uv.push(j/(columns-1),t);flex.push(t,phase,height)
  }
  if(i<rows)for(let j=0;j<columns-1;j++){
   const a=i*columns+j;indices.push(a,a+columns,a+1,a+1,a+columns,a+columns+1)
  }
 }
 const g=new THREE.BufferGeometry()
 g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3))
 g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2))
 g.setAttribute('kelpFlex',new THREE.Float32BufferAttribute(flex,3))
 g.setIndex(indices);g.computeVertexNormals();g.computeBoundingBox()
 return g
}
