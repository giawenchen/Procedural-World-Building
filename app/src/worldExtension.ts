import type * as THREE from 'three'
import type { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import type { Ecology, Habitat } from './worldSystems'

export type WorldContext = {
  scene: THREE.Scene
  camera: THREE.PerspectiveCamera
  renderer: THREE.WebGLRenderer
  controls: OrbitControls
  height: (x: number, z: number) => number
  habitat: Habitat
  ecology: Ecology
  waterMaterial: THREE.ShaderMaterial
}
export type WorldExtension = (context: WorldContext) => {
  update: (dt: number, sea: number) => void
  dispose: () => void
}
