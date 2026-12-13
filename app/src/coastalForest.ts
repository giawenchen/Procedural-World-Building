import * as T from 'three'
import type { BayEnvironment } from './bayEnvironment.ts'

export type CoastalForestEnvironment = Pick<BayEnvironment, 'season' | 'coldness' | 'snowCover' | 'weather'>

/** Broad scalloped masses, displaced tops and closed undersides. */
function crownGeometry(round: boolean) {
  const geometry = new T.BufferGeometry(), positions: number[] = [], indices: number[] = []
  const rings = round ? [[.12,-.22],[.8,-.15],[1,.08],[.8,.46],[.13,.63]] :
    [[.08,-.16],[.78,-.06],[1,.06],[.66,.46],[.08,.78]]
  const segments = 16
  rings.forEach(([radius,y],k) => {
    for (let j=0;j<segments;j++) {
      const a=j/segments*Math.PI*2
      const lobe=1+.16*Math.sin(a*3+.4)+.1*Math.cos(a*5-1)
      // Evergreen shoulders rise toward an off-centre leader. The uneven skirt
      // is part of the mass, rather than a level umbrella around the trunk.
      positions.push(Math.cos(a)*radius*lobe*.76+(round?.08:.22)*k/4,
        y+radius*(round?.025:.11)*Math.sin(a*2+.4),
        -.55+Math.sin(a)*radius*lobe*.74+(round?-.06:.30)*k/4)
    }
  })
  for(let k=0;k<rings.length-1;k++)for(let j=0;j<segments;j++) {
    const a=k*segments+j,b=k*segments+(j+1)%segments,c=a+segments,d=b+segments
    indices.push(a,c,b,b,c,d)
  }
  for(let j=1;j<segments-1;j++)indices.push(0,j,j+1,64,64+j+1,64+j)
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));geometry.setIndex(indices)
  geometry.computeVertexNormals()
  const normal=geometry.getAttribute('normal'), colors: number[]=[]
  const shade=new T.Color('#7d8c83'),light=new T.Color('#f0edc6')
  for(let i=0;i<normal.count;i++) {
    const value=normal.getY(i)>.55?.94:normal.getX(i)<-.2?.57:.23
    const color=shade.clone().lerp(light,value);colors.push(color.r,color.g,color.b)
  }
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  return geometry
}

/** Thin veneers taken from the actual foliage upper faces. */
function crownSnowGeometry(crown: T.BufferGeometry) {
  const surface=crown.toNonIndexed(),p=surface.getAttribute('position')
  const positions:number[]=[],colors:number[]=[]
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),normal=new T.Vector3()
  for(let i=0;i<p.count;i+=3) {
    a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1);c.fromBufferAttribute(p,i+2)
    normal.crossVectors(b.clone().sub(a),c.clone().sub(a)).normalize()
    if(normal.y<.5 || Math.min(a.y,b.y,c.y)<.005)continue
    const color=new T.Color(normal.x>.15?'#c1b7d3':'#fff2dc')
    for(const q of [a,b,c]) {positions.push(q.x,q.y+.012,q.z);colors.push(color.r,color.g,color.b)}
  }
  surface.dispose()
  const snow=new T.BufferGeometry()
  snow.setAttribute('position',new T.Float32BufferAttribute(positions,3));snow.setAttribute('color',new T.Float32BufferAttribute(colors,3));snow.computeVertexNormals()
  return snow
}

/** Seeded mixed groves with open trunks and irregular, overlapping crown masses. */
export function createCoastalForest(sample: (x: number, z: number) => number, options = { count: 52, width: 35, front: -8, depth: 23 }, seed=0, density=1) {
  const random=(n:number)=>{const v=Math.sin(n*127.1+71.7+seed*.731)*43758.5453;return v-Math.floor(v)}
  const broadleafCluster=Math.floor(random(811)*5)
  const group=new T.Group();group.name='Procedural mixed coastal forest'
  const trees: {x:number;y:number;z:number;h:number;id:number;broadleaf:boolean}[]=[]
  for(let i=0;i<options.count*7&&trees.length<Math.round(options.count*density);i++) {
    const cluster=i%5,cx=(cluster/4-.5)*options.width*.8
    const x=cx+(random(i+2)-.5)*options.width*.28
    const z=options.front-2-random(cluster+912)*options.depth*.65+(random(i+400)-.5)*options.depth*.52
    const y=sample(x,z)
    if(!Number.isFinite(y)||y<.82||Math.hypot(x-6,z+13)<4||(Math.abs(x+1)<2.8&&z>-14))continue
    if(trees.some(q=>Math.hypot(q.x-x,q.z-z)<1.05+random(i+32)*.6))continue
    // Shared cluster preference forms broadleaf patches instead of alternating rows.
    const broadleaf=cluster!==(broadleafCluster+2)%5 && (cluster===broadleafCluster||random(cluster+811)<.35)
    const h=(3.8+Math.pow(random(i+71),.7)*8.5)*(broadleaf?.8:1)
    trees.push({x,y,z,h,id:i,broadleaf})
  }
  const bark=new T.MeshStandardMaterial({color:'#a48180',roughness:1})
  const trunks=new T.InstancedMesh(new T.CylinderGeometry(.08,.19,1,8),bark,trees.length)
  trunks.name='Open coastal trunks'
  const pose=new T.Object3D(),up=new T.Vector3(0,1,0)
  trees.forEach((q,i)=>{
    pose.position.set(q.x,q.y+q.h/2,q.z);pose.scale.set(.65+q.h*.04,q.h,.65+q.h*.04)
    pose.rotation.set(0,0,0);pose.updateMatrix();trunks.setMatrixAt(i,pose.matrix)
  })
  trunks.castShadow=trunks.receiveShadow=true;group.add(trunks)
  const twigs=new T.InstancedMesh(new T.CylinderGeometry(.025,.065,1,7),bark,trees.length*6)
  twigs.name='Visible broadleaf and conifer branches'
  const branchPositions:number[]=[],branchGround:number[]=[]
  trees.forEach((q,i)=>{for(let j=0;j<6;j++) {
    const a=q.id+j*2.4,len=q.broadleaf?q.h*(.17+random(q.id+j)*.08):.4+j*.1
    const from=new T.Vector3(q.x,q.y+q.h*(q.broadleaf?.47+j*.07:.25+j*.05),q.z)
    const direction=new T.Vector3(Math.cos(a),q.broadleaf?.55:.35,Math.sin(a)).normalize()
    pose.position.copy(from).addScaledVector(direction,len/2);pose.quaternion.setFromUnitVectors(up,direction)
    pose.scale.set(1,len,1);pose.updateMatrix();twigs.setMatrixAt(i*6+j,pose.matrix)
    if(q.broadleaf) {
      // A narrow top ribbon physically rests on the bare woody branch.
      const side=new T.Vector3().crossVectors(direction,up).normalize()
      const top=new T.Vector3().crossVectors(side,direction).normalize()
      const points=[from.clone().addScaledVector(top,.063).addScaledVector(side,-.04),
        from.clone().addScaledVector(top,.063).addScaledVector(side,.04),
        from.clone().addScaledVector(direction,len*.91).addScaledVector(top,.033).addScaledVector(side,-.021),
        from.clone().addScaledVector(direction,len*.91).addScaledVector(top,.033).addScaledVector(side,.021)]
      for(const k of [0,1,2,1,3,2])branchPositions.push(...points[k].toArray())
      branchGround.push(q.y)
    }
  }})
  twigs.castShadow=true;group.add(twigs)
  const foliageMat=new T.MeshStandardMaterial({color:'#ffffff',roughness:1,vertexColors:true})
  const broadleafMat=foliageMat.clone()
  const conifers=new T.InstancedMesh(crownGeometry(false),foliageMat,trees.length*30)
  const broadleaves=new T.InstancedMesh(crownGeometry(true),broadleafMat,trees.length*8)
  conifers.name='Broad clumped conifer crowns';broadleaves.name='Seasonal broadleaf patches'
  const snowMat=new T.MeshStandardMaterial({color:'#ffffff',vertexColors:true,roughness:1,
    emissive:'#817398',emissiveIntensity:.12,transparent:true,opacity:0})
  const snow=new T.InstancedMesh(crownSnowGeometry(conifers.geometry),snowMat,trees.length*30)
  snow.name='Snow resting on evergreen crowns';snow.count=0;snow.receiveShadow=true;group.add(snow)
  const branchGeometry=new T.BufferGeometry()
  branchGeometry.setAttribute('position',new T.Float32BufferAttribute(branchPositions,3));branchGeometry.computeVertexNormals()
  const branchMat=snowMat.clone();branchMat.vertexColors=false;branchMat.color.set('#e9dfee')
  const branchSnow=new T.Mesh(branchGeometry,branchMat);branchSnow.name='Snow on bare branches';branchSnow.visible=false;branchSnow.receiveShadow=true;group.add(branchSnow)
  const caps:{matrix:T.Matrix4;ground:number;chance:number}[]=[]
  let nc=0,nb=0
  const palette=['#586b43','#75824d','#405b44','#697448']
  trees.forEach(q=>{
    const tiers=q.broadleaf?2:4+q.id%3,arms=q.broadleaf?4:3+q.id%2,base=q.broadleaf?.69:.38+random(q.id+21)*.16
    for(let tier=0;tier<tiers;tier++)for(let arm=0;arm<arms;arm++) {
      const id=q.id*53+tier*7+arm
      const a=arm*Math.PI*2/arms+tier*.83+q.id+random(id)*(q.broadleaf?.46:.85)
      const w=q.h*(q.broadleaf?.24-tier*.065:.23-tier/tiers*.175)*(.76+random(id+18)*.48)
      pose.position.set(q.x+Math.sin(q.id)*q.h*.018*tier,
        q.y+q.h*(base+tier/tiers*(.98-base))+(random(id+91)-.5)*w*(q.broadleaf?.16:.6),
        q.z+Math.cos(q.id)*q.h*.018*tier)
      pose.rotation.set(q.broadleaf?.02+random(id)*.09:.12+random(id)*.32,
        a,(q.broadleaf?.07:.24)*Math.sin(id))
      pose.scale.set(w*(.9+random(id+73)*.3),w*(q.broadleaf?1.08:.92+random(id+52)*.3),w)
      pose.updateMatrix()
      if(q.broadleaf) {broadleaves.setMatrixAt(nb,pose.matrix);broadleaves.setColorAt(nb++,new T.Color('#92a65a'))}
      else {
        conifers.setMatrixAt(nc,pose.matrix);conifers.setColorAt(nc++,new T.Color(palette[(q.id+tier)%palette.length]))
        caps.push({matrix:pose.matrix.clone(),ground:q.y,chance:random(id+719)})
      }
    }
  })
  conifers.count=nc;broadleaves.count=nb
  for(const mesh of [conifers,broadleaves]){mesh.castShadow=mesh.receiveShadow=true;group.add(mesh)}
  const time={value:0},strength={value:.45},dry={value:0}
  const evergreenTint={value:new T.Color('#ffffff')}
  const broadleafTint={value:new T.Color('#ffffff')}
  const animate=(material:T.MeshStandardMaterial,tint?:{value:T.Color})=>{
    material.onBeforeCompile=s=>{
      s.uniforms.forestTime=time;s.uniforms.forestWind=strength
      if(tint) {
        s.uniforms.forestTint=tint;s.uniforms.forestDry=dry
        s.fragmentShader='uniform vec3 forestTint;uniform float forestDry;\n'+s.fragmentShader
        s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n diffuseColor.rgb*=forestTint*mix(vec3(1.),vec3(1.05,1.015,.95),forestDry);')
      }
      s.vertexShader='uniform float forestTime,forestWind;\n'+s.vertexShader
      s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>\ntransformed.y+=sin(forestTime*.8+instanceMatrix[3].x*.4+instanceMatrix[3].z*.3)*.025*forestWind*length(position.xz);`)
    }
    material.customProgramCacheKey=()=>`coastal-clumped-crowns-v4-${!!tint}`
  }
  animate(foliageMat,evergreenTint);animate(broadleafMat,broadleafTint);animate(snowMat)
  let snowState=''
  return {
    group,
    /** Fifth argument opts old callers into seasonal foliage and branch snow. */
    update(t:number,wind:number,wet=0,drySeason=0,environment?:CoastalForestEnvironment) {
      time.value=t;strength.value=wind;dry.value=drySeason
      bark.roughness=1-wet*.48;foliageMat.roughness=broadleafMat.roughness=1-wet*.22
      bark.color.set('#a48180').multiplyScalar(1-wet*.16)
      const season=environment?.season
      evergreenTint.value.set(season==='spring'?'#e4efbb':season==='autumn'?'#e8cd98':season==='winter'?'#bbc4d6':'#ffffff')
      broadleafTint.value.set(season==='spring'?'#e4f4b0':season==='autumn'?'#ffc063':'#ffffff')
      broadleaves.visible=season!=='winter'
      const cold=T.MathUtils.clamp(environment?.coldness??0,0,1),cover=T.MathUtils.clamp(environment?.snowCover??0,0,1)
      const explicit=environment?.weather==='snow'
      if(season==='winter')bark.color.lerp(new T.Color('#95879f'),cold*.38)
      const state=`${cover}/${cold}/${explicit}/${season}`
      if(state!==snowState) {
        snowState=state;let count=0
        for(const cap of caps) {
          if(cap.chance>=cover*(.7+.3*cold)||(!explicit&&cap.ground<1.45))continue
          snow.setMatrixAt(count++,cap.matrix)
        }
        snow.count=count;snow.instanceMatrix.needsUpdate=true;snow.visible=count>0&&cover>0
        snowMat.opacity=cover>0?Math.min(1,.6+cover*.45):0
        if(count>0)snow.computeBoundingSphere()
        const branchIndices:number[]=[]
        branchGround.forEach((ground,i)=>{
          if(random(i+911)>=cover||(!explicit&&ground<1.45))return
          for(let j=0;j<6;j++)branchIndices.push(i*6+j)
        })
        branchGeometry.setIndex(branchIndices);branchSnow.visible=cover>0&&season==='winter'&&branchIndices.length>0
        branchMat.opacity=snowMat.opacity
      }
    },
    dispose() {
      for(const mesh of [trunks,twigs,conifers,broadleaves,snow]){mesh.geometry.dispose();mesh.dispose()}
      branchGeometry.dispose()
      for(const material of [bark,foliageMat,broadleafMat,snowMat,branchMat])material.dispose()
    },
  }
}
