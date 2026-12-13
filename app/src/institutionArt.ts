import * as T from 'three'

/** Painted landmarks with restrained texture, not surveyed models or official artwork. */
export const aquariumArtwork:Record<string,string> = Object.fromEntries([
 'seattle-aquarium', 'oregon-coast-aquarium', 'monterey-bay-aquarium',
 'nc-aquarium-fort-fisher', 'aquarium-of-the-pacific', 'georgia-aquarium', 'shedd-aquarium',
 'smithsonian-national-zoo', 'cincinnati-zoo', 'toronto-zoo',
].map(id => [id, `${import.meta.env.BASE_URL}birthday/institution-art-v4/${id}.png`]))

/** Camera-facing 2D paintings anchored in the 3D map, with organic alpha edges. */
export function createInstitutionPlace(id:string){
 const art=aquariumArtwork[id]
 if(!art)return createLegacyInstitutionPlace(id)
 const root=new T.Group()
 root.userData.artRepresentation='painted-billboard'
 const texture=new T.TextureLoader().load(art, loaded=>{
  const image=loaded.image as HTMLImageElement
  painting.scale.set(1.7,1.7*image.height/image.width,1)
 })
 texture.colorSpace=T.SRGBColorSpace
 const material=new T.SpriteMaterial({map:texture,transparent:true,alphaTest:.035,depthWrite:false,depthTest:false,toneMapped:false})
 const painting=new T.Sprite(material)
 painting.name=`${id}-painted-exterior`
 painting.center.set(.5,0)
 painting.scale.set(1.7,1.13,1)
 painting.renderOrder=8
 root.add(painting)
 // Keep NorthAmericaMap's birthday label/glow contract without tinting the painting.
 root.userData.flagMaterial=new T.MeshStandardMaterial({color:'#6e8f72',emissive:'#000000'})
 return root
}

/** Fallback for locations outside the current ten-institution North American atlas. */
function createLegacyInstitutionPlace(id:string){
 const root=new T.Group(),zoo=/zoo/.test(id),warm=/georgia|pacific|nc-/.test(id)
 const wall=new T.MeshStandardMaterial({color:'#d9c79e',roughness:1}),side=new T.MeshStandardMaterial({color:'#b59172',roughness:1}),roof=new T.MeshStandardMaterial({color:warm?'#a96143':'#356c5c',roughness:1}),window=new T.MeshStandardMaterial({color:'#356c79',roughness:.45}),stone=new T.MeshStandardMaterial({color:'#b5ae8a',roughness:1}),wood=new T.MeshStandardMaterial({color:'#705d48',roughness:1})
 function box(w:number,h:number,d:number,x:number,y:number,z:number,mat:T.Material){const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),mat);mesh.position.set(x,y,z);mesh.castShadow=mesh.receiveShadow=true;root.add(mesh);return mesh}
 function gable(w:number,h:number,d:number,x:number,y:number,z:number){const shape=new T.Shape();shape.moveTo(-w/2,0);shape.lineTo(0,h);shape.lineTo(w/2,0);shape.closePath();const g=new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false});g.translate(x,y,z-d/2);const m=new T.Mesh(g,roof);m.castShadow=true;root.add(m)}
 box(1.35,.06,1.05,0,.03,0,stone)
 box(.83,.46,.56,.06,.29,0,wall);gable(.99,.3,.72,.06,.52,0)
 box(.35,.27,.42,-.48,.2,.08,side);gable(.44,.15,.53,-.48,.35,.08)
 box(.22,.29,.045,.08,.215,.3,wood)
 for(const x of [-.25,.34]){box(.14,.2,.04,x,.33,.3,window);box(.17,.025,.07,x,.225,.315,wall)}
 for(const z of [-.15,.12])box(.035,.2,.13,.49,.34,z,window)
 box(.3,.055,.17,.08,.06,.39,side);box(.37,.03,.19,.08,.018,.5,stone)
 const tower=box(.25,.66,.27,.25,.38,-.29,wall);if(zoo){tower.scale.y=.7;tower.position.y=.28}
 gable(.34,.19,.36,.25,zoo?.51:.72,-.29)
 box(.025,.35,.025,-.19,.88,0,wood)
 const flagMat=new T.MeshStandardMaterial({color:'#b7aa7a',roughness:1,side:T.DoubleSide,emissive:'#000000'})
 const flagGeo=new T.BufferGeometry();flagGeo.setAttribute('position',new T.Float32BufferAttribute([0,0,0,.24,-.07,0,0,-.14,0],3));flagGeo.computeVertexNormals();const flag=new T.Mesh(flagGeo,flagMat);flag.position.set(-.18,1.05,0);root.add(flag)
 for(const [x,z,s] of [[-.55,-.3,.18],[.56,-.34,.23]]){box(.035,.28,.035,x,.17,z,wood);const foliage=new T.Mesh(new T.IcosahedronGeometry(s,1),new T.MeshStandardMaterial({color:zoo?'#a0a35f':'#6d8c56',roughness:1}));foliage.scale.set(1,1.3,1);foliage.position.set(x,.36,z);foliage.castShadow=true;root.add(foliage)}
 root.userData.flagMaterial=flagMat
 return root
}
export function disposeInstitutionPlace(root:T.Object3D){
 root.traverse(o=>{
  if(o instanceof T.Mesh || o instanceof T.Sprite){
   if(o instanceof T.Mesh)o.geometry.dispose()
   for(const m of Array.isArray(o.material)?o.material:[o.material]){
    if('map' in m)(m.map as T.Texture|null)?.dispose()
    m.dispose()
   }
  }
 })
 if(root.userData.artRepresentation==='painted-billboard')root.userData.flagMaterial?.dispose()
}
export function institutionThumbnails(ids:string[]){
 const pictures:Record<string,string>={}
 const legacy=ids.filter(id=>!aquariumArtwork[id])
 for(const id of ids)if(aquariumArtwork[id])pictures[id]=aquariumArtwork[id]
 if(!legacy.length)return pictures
 let renderer:T.WebGLRenderer|undefined
 try{
  renderer=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true})
  renderer.setSize(144,144);renderer.setPixelRatio(1);renderer.setClearColor(0,0);renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-.93,.93,.93,-.93,.1,20);camera.position.set(2.5,2.5,3.5);camera.lookAt(0,.4,0);scene.add(new T.HemisphereLight('#fff4d6','#647362',2));const sun=new T.DirectionalLight('#fff4da',2.8);sun.position.set(-3,5,4);scene.add(sun)
  for(const id of legacy){const place=createLegacyInstitutionPlace(id);scene.add(place);renderer.render(scene,camera);pictures[id]=renderer.domElement.toDataURL('image/png');scene.remove(place);disposeInstitutionPlace(place)}
 }catch{/* Painted locations remain available if the optional fallback renderer fails. */}
 finally{renderer?.dispose()}
 return pictures
}
