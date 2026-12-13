import * as THREE from 'three'

/** Soft teal surface water, the pale film just below it, and the height of the surface. */
export const WATER = '#5a9ea4'
export const VEIL = '#8a9a94'
export const LEVEL = .19

/** Where the lit band of the two-tone shading faces. */
const LIGHT = new THREE.Vector3(.3, .9, .3).normalize()
/** Size of one fur tuft, in rest-pose units. */
const CELL = .02

export type FlatLook = {
  colour: string
  /** A second colour that the coat blends into toward the tail. */
  tail?: string
  /** How dark the unlit tone is, as a share of the base colour. */
  shade?: number
  /** How squarely a surface must face the light to take the lit tone. */
  lit?: number
  veil?: number
  depth?: number
  foam?: boolean
  /** 0 for the skin; up to 1 for the outermost layer of fur tufts. */
  shell?: number
  /** A point, in rest-pose units, that the part can shrink into to be put away. */
  pivot?: THREE.Vector3
  /** A painted coat. Where it is set, it replaces the flat colour. */
  map?: THREE.Texture
}

/** Values that every material of one otter reads from the same place, so the scene can change them at once. */
export type FlatShared = {
  /** World height of the water surface. */
  level?: { value: number }
  /** Multiplies every colour: the time of day. */
  tint?: { value: THREE.Color }
  water?: string
  veil?: string
}

const VERTEX = /* glsl */ `
#include <common>
#include <skinning_pars_vertex>
#include <fog_pars_vertex>
attribute float fur;
uniform float shell;
uniform float grow;
uniform vec3 pivot;
varying vec3 vRest;
varying vec3 vWorld;
varying vec3 vFacing;
varying vec2 vPaint;

void main() {
  vPaint = uv;
  vec3 objectNormal = normal;
  // Fur layers are the skin pushed out along its normals before it is posed.
  vec3 transformed = pivot + (position - pivot) * grow + normal * (fur * shell);
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <skinning_vertex>
  vec4 world = vec4(transformed, 1.0);
  #ifdef USE_INSTANCING
    world = instanceMatrix * world;
    objectNormal = mat3(instanceMatrix) * objectNormal;
  #endif
  world = modelMatrix * world;
  vRest = position;
  vWorld = world.xyz;
  vFacing = mat3(modelMatrix) * objectNormal;
  vec4 mvPosition = viewMatrix * world;
  gl_Position = projectionMatrix * mvPosition;
  #include <fog_vertex>
}
`

const FRAGMENT = /* glsl */ `
#include <fog_pars_fragment>
uniform vec3 base;
uniform vec3 tail;
uniform vec3 water;
uniform vec3 veil;
uniform vec3 light;
uniform vec3 tint;
uniform float coat;
uniform float shade;
uniform float lit;
uniform float shell;
uniform float level;
uniform float veilAmount;
uniform float depth;
uniform float foam;
uniform sampler2D map;
uniform float painted;
varying vec3 vRest;
varying vec3 vWorld;
varying vec3 vFacing;
varying vec2 vPaint;

float hash(vec3 p) {
  p = fract(p * vec3(.1031, .1030, .0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.x + p.y) * p.z);
}

float patches(vec2 p) {
  vec2 cell = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash(vec3(cell, 1.0));
  float b = hash(vec3(cell + vec2(1.0, 0.0), 1.0));
  float c = hash(vec3(cell + vec2(0.0, 1.0), 1.0));
  float d = hash(vec3(cell + vec2(1.0, 1.0), 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

void main() {
  // Each tuft is one cell of the rest pose and reaches a random number of layers high,
  // so the outline breaks into small hard steps and the pattern never slides on the body.
  if (shell > 0.0 && hash(floor(vRest / ${CELL.toFixed(3)})) <= shell) discard;

  // In the file the otter lies along Z with its tail toward -Z.
  vec3 colour = mix(base, tail, coat * smoothstep(.98, 1.15, -vRest.z));
  // A painted coat is the finished colour: brushwork and shading are already in it.
  if (painted > .5) colour = texture2D(map, vPaint).rgb;
  if (dot(normalize(vFacing), light) <= lit) colour *= shade;

  float below = level - vWorld.y;
  if (below > 0.0) {
    colour = mix(colour, veil, veilAmount);
    colour = mix(colour, water, clamp(below / depth, 0.0, 1.0));
    // Soft painterly waterline patches — larger broken shapes, not a hard fringe.
    if (foam > .5 && below < .038) {
      float foamPatch = patches(vWorld.xz * 2.2);
      float soft = clamp((foamPatch - .38) * 2.4, 0.0, 1.0);
      colour = mix(colour, vec3(1.0), soft);
    }
  }
  gl_FragColor = vec4(colour * tint, 1.0);
  #include <colorspace_fragment>
  #include <fog_fragment>
}
`

/** Unlit two-tone colour with the waterline and fur edge of the reference look. */
export function flatMaterial(look: FlatLook, shared: FlatShared = {}) {
  return new THREE.ShaderMaterial({
    fog: true,
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    uniforms: {
      ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog),
      base: { value: new THREE.Color(look.colour) },
      tail: { value: new THREE.Color(look.tail ?? look.colour) },
      water: { value: new THREE.Color(shared.water ?? WATER) },
      veil: { value: new THREE.Color(shared.veil ?? VEIL) },
      light: { value: LIGHT },
      tint: shared.tint ?? { value: new THREE.Color(1, 1, 1) },
      grow: { value: 1 },
      pivot: { value: look.pivot ?? new THREE.Vector3() },
      coat: { value: look.tail ? 1 : 0 },
      shade: { value: look.shade ?? 1 },
      lit: { value: look.lit ?? .8 },
      shell: { value: look.shell ?? 0 },
      level: shared.level ?? { value: LEVEL },
      veilAmount: { value: look.veil ?? .6 },
      depth: { value: look.depth ?? .55 },
      foam: { value: look.foam === false ? 0 : 1 },
      map: { value: look.map ?? null },
      painted: { value: look.map ? 1 : 0 },
    },
  })
}
