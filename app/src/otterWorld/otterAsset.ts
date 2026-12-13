import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { flatMaterial, type FlatLook, type FlatShared } from './flatMaterial.ts'

/** The otter authored in art/otter-cove-rig: one skin, its fur lengths and its keyed clips. */
export const OTTER_URL = `${import.meta.env?.BASE_URL ?? '/'}otter-cove/otter.glb`
/**
 * The painted otter on the same skeleton, playing the same clips: art/otter-cove-rig/painted.
 * Its coat is a painted image, one per coat colour, kept beside the file.
 */
export const PAINTED_OTTER_URL = `${import.meta.env?.BASE_URL ?? '/'}otter-cove/otter-painted.glb`
const COAT_URL = (coat: string) => `${import.meta.env?.BASE_URL ?? '/'}otter-cove/coats/${coat}.png`
/** The painted coats, with the eye and whisker colour that goes with each. */
export const PAINTED_COATS = {
  classic_adult: { eye: '#221d1d', whisker: '#f3e7d4' },
  pup_natal_coat: { eye: '#221d1d', whisker: '#faf4e4' },
  dark_black_brown: { eye: '#141111', whisker: '#e2d6c4' },
  grizzled_elder: { eye: '#221d1d', whisker: '#beb4a8' },
  reddish_yellow_brown: { eye: '#221d1d', whisker: '#f6e8d0' },
  rare_pale: { eye: '#221d1d', whisker: '#fffdf7' },
} as const
export type PaintedCoat = keyof typeof PAINTED_COATS

/** Colours by material name, as authored in art/otter-cove-rig/build.py. */
const LOOKS: Record<string, FlatLook> = {
  fur: { colour: '#2a2420', tail: '#1c1816', shade: .78 },
  tail: { colour: '#1c1816', shade: .78 },
  cream: { colour: '#f2e2b8', shade: .9 },
  ink: { colour: '#1d1614' },
  white: { colour: '#ffffff' },
  glint: { colour: '#5b7ea8' },
  rock: { colour: '#98968a', shade: .78 },
  ear: { colour: '#1c1816' },
  whisker: { colour: '#c9a877' },
}
/** Materials that carry fur. */
const FURRED = new Set(['fur', 'tail', 'cream'])

export type OtterLook = {
  /** Use the painted otter, in this coat, instead of the flat-coloured one. */
  painted?: PaintedCoat
  /** Layers of fur tufts. More layers give a finer edge and cost more to draw. */
  shells?: number
  /** Coat, tail and face colours, to tell one otter from another. */
  coat?: string
  tail?: string
  cream?: string
  /** How the part below the water is drawn: the pale film, the fade with depth, the broken white line. */
  veil?: number
  depth?: number
  foam?: boolean
  shared?: FlatShared
  /** Local review only: load another painted GLB instead of the default export. */
  paintedGlb?: string
}

export type OtterAsset = {
  scene: THREE.Group
  clips: THREE.AnimationClip[]
  /** Every drawn layer: the skin of each part, then its fur layers. */
  meshes: THREE.SkinnedMesh[]
  /** The skin of each part, by material name. */
  parts: Map<string, THREE.SkinnedMesh>
}

/** Load the otter and dress it in the flat materials and fur layers of the reference look. */
export async function loadOtter(look: OtterLook = {}, url = look.paintedGlb ?? (look.painted ? PAINTED_OTTER_URL : OTTER_URL)): Promise<OtterAsset> {
  const gltf = await new GLTFLoader().loadAsync(url)
  const coat = look.painted ? PAINTED_COATS[look.painted] : undefined
  // Without a page there is nothing to decode an image with; the painted parts then keep a flat colour.
  let paint: THREE.Texture | undefined
  if (look.painted && typeof document !== 'undefined') {
    paint = await new THREE.TextureLoader().loadAsync(COAT_URL(look.painted))
    // The file's texture coordinates run top down, as in every glTF file.
    paint.flipY = false
    paint.colorSpace = THREE.SRGBColorSpace
    paint.anisotropy = 4
  }
  const skins: THREE.SkinnedMesh[] = []
  gltf.scene.traverse(node => {
    if ((node as THREE.SkinnedMesh).isSkinnedMesh) skins.push(node as THREE.SkinnedMesh)
  })
  const shells = look.shells ?? 8
  const meshes: THREE.SkinnedMesh[] = []
  const parts = new Map<string, THREE.SkinnedMesh>()
  for (const skin of skins) {
    const name = (skin.material as THREE.Material).name
    const base = { ...(LOOKS[name] ?? LOOKS.fur) }
    if (name === 'fur') { base.colour = look.coat ?? base.colour; base.tail = look.tail ?? base.tail }
    if (name === 'tail') base.colour = look.tail ?? base.colour
    if (name === 'cream') base.colour = look.cream ?? base.colour
    if (coat) {
      // The painted coat already holds its own shading, so its parts take no second tone.
      if (name === 'painted') { base.colour = '#816a5f'; base.shade = 1; base.map = paint }
      if (name === 'ink') base.colour = coat.eye
      if (name === 'whisker' || name === 'white') base.colour = coat.whisker
    }
    if (look.veil !== undefined) base.veil = look.veil
    if (look.depth !== undefined) base.depth = look.depth
    if (look.foam !== undefined) base.foam = look.foam
    const geometry = skin.geometry
    const fur = geometry.getAttribute('_fur')
    if (fur) geometry.setAttribute('fur', fur)
    if (name === 'rock') {
      geometry.computeBoundingBox()
      base.pivot = geometry.boundingBox!.getCenter(new THREE.Vector3())
    }
    ;(skin.material as THREE.Material).dispose()
    skin.material = flatMaterial(base, look.shared)
    skin.frustumCulled = false
    // Face marks must draw above cream fur shells or the eyes vanish into the face disk.
    if (name === 'ink' || name === 'white' || name === 'glint') skin.renderOrder = 3
    meshes.push(skin)
    parts.set(name, skin)
    if (!FURRED.has(name)) continue
    for (let layer = 1; layer <= shells; layer++) {
      const tufts = new THREE.SkinnedMesh(geometry, flatMaterial({ ...base, shell: layer / shells }, look.shared))
      tufts.bind(skin.skeleton, skin.bindMatrix)
      tufts.frustumCulled = false
      tufts.renderOrder = name === 'cream' ? 1 : 0
      skin.parent!.add(tufts)
      meshes.push(tufts)
    }
  }
  return { scene: gltf.scene, clips: gltf.animations, meshes, parts }
}
