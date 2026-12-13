import * as THREE from 'three'
import type { BayEnvironment } from './bayEnvironment'
import { coastalPigments } from './coastalArtDirection'

/** Broad painted light bands still use Three's direct-light shadow result. */
export function createBayShaderStyle() {
  const shade={value:new THREE.Color(coastalPigments.shade)}, key={value:new THREE.Color(coastalPigments.key)}, day={value:1}
  const registered=new WeakSet<THREE.Material>()
  function attach(root: THREE.Object3D) {
    root.traverse(object => {
      if (!(object instanceof THREE.Mesh)) return
      for (const material of Array.isArray(object.material)?object.material:[object.material]) {
        if (!(material instanceof THREE.MeshStandardMaterial) || registered.has(material)) continue
        registered.add(material)
        material.toneMapped=false
        const previous=material.onBeforeCompile.bind(material), cache=material.customProgramCacheKey.bind(material)
        const cacheKey=cache()
        material.onBeforeCompile=(shader,renderer)=>{
          previous(shader,renderer)
          shader.uniforms.paintShade=shade; shader.uniforms.paintKey=key; shader.uniforms.paintDay=day
          shader.fragmentShader='uniform vec3 paintShade,paintKey;uniform float paintDay;\n'+shader.fragmentShader
          shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
            float albedoLuma=max(.025,dot(diffuseColor.rgb,vec3(.2126,.7152,.0722)));
            float directLuma=dot(reflectedLight.directDiffuse,vec3(.2126,.7152,.0722))/albedoLuma;
            float band=.38*smoothstep(.08,.12,directLuma)+.62*smoothstep(.38,.46,directLuma);
            vec3 painted=diffuseColor.rgb*(paintShade*.84+paintKey*band*.72)*paintDay;
            ${material.userData.coastalUnderwater?'painted*=mix(.72,1.06,sqrt(bedLight));':''}
            painted+=totalEmissiveRadiance*.45;
            outgoingLight=mix(outgoingLight,painted,.86);
            #include <opaque_fragment>`)
        }
        material.customProgramCacheKey=()=>`${cacheKey}-coastal-painted-light-v5`
        material.needsUpdate=true
      }
    })
  }
  return { attach, update(environment: BayEnvironment) {
    shade.value.set(coastalPigments.shade).lerp(new THREE.Color(coastalPigments.dusk),environment.warmth)
    key.value.set(coastalPigments.key).lerp(new THREE.Color(coastalPigments.sunset),environment.warmth)
    day.value=.22+.78*environment.daylight
  } }
}
