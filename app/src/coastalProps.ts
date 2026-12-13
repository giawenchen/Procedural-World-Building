import * as THREE from 'three'

export type CoastalLook = {
  colour: string
  patch: string
  /** Approximate width of one broad colour patch, in geometry-local units. */
  patchScale?: number
  motif?: 'shell' | 'carapace' | 'stone'
}

/** Matte painted albedo; stays Standard so bayShaderStyle can wrap this hook. */
export function createCoastalMaterial({ colour, patch, patchScale = .3, motif }: CoastalLook) {
  const material = new THREE.MeshStandardMaterial({
    color: colour, roughness: 1, metalness: 0, envMapIntensity: 0,
  })
  material.name = 'Coastal matte paint'
  material.onBeforeCompile = shader => {
    shader.uniforms.coastalPatch = { value: new THREE.Color(patch) }
    shader.uniforms.coastalPatchScale = { value: Math.max(.001, patchScale) }
    shader.vertexShader = 'varying vec3 vCoastalRest;\n' + shader.vertexShader
    shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>', `
      #include <begin_vertex>
      vCoastalRest = position;
    `)
    shader.fragmentShader = `varying vec3 vCoastalRest;
      uniform vec3 coastalPatch;
      uniform float coastalPatchScale;
    ` + shader.fragmentShader
    shader.fragmentShader = shader.fragmentShader.replace('#include <color_fragment>', `
      #include <color_fragment>
      vec3 p = vCoastalRest / coastalPatchScale;
      // A broad dragged stroke, tapering at its ends; two broken dry-brush edges.
      float along=clamp((p.x+.65)/1.3,0.,1.);
      float taper=pow(max(0.,sin(along*3.14159)),.65);
      float path=p.z+.20*p.x-.08*sin(p.x*3.4);
      float wash=(1.-smoothstep(.09*taper,.19*taper+.012,abs(path-.08)))*taper;
      float dry=(1.-smoothstep(.008,.025,abs(path+.24+.013*sin(p.x*19.))))
        *smoothstep(-.55,-.30,p.x)*(1.-smoothstep(.18,.42,p.x));
      diffuseColor.rgb=mix(diffuseColor.rgb,coastalPatch,wash*.48);
      diffuseColor.rgb=mix(diffuseColor.rgb,coastalPatch*1.12,dry*.38);
      ${motif==='shell'?`vec2 q=vec2(vCoastalRest.x/.205,(vCoastalRest.z-.015)/.15);
      float r=length(q),ang=atan(q.y,q.x);
      float ridge=1.-smoothstep(.009,.028,abs(r-(.71+.025*sin(ang*3.))));
      ridge*=smoothstep(-.8,-.2,q.y)*(1.-smoothstep(.7,.95,q.x));
      float rim=smoothstep(.89,.96,r)*(1.-smoothstep(.98,1.04,r));
      diffuseColor.rgb=mix(diffuseColor.rgb,coastalPatch*1.16,max(ridge*.46,rim*.72));
      diffuseColor.rgb*=1.-.10*(1.-smoothstep(-.55,.15,q.y));`:''}
      ${motif==='carapace'?`float crown=smoothstep(.025,.055,vCoastalRest.y+.06*vCoastalRest.z);
      diffuseColor.rgb=mix(diffuseColor.rgb,coastalPatch,crown*.40);
      float mark=1.-smoothstep(.003,.009,abs(vCoastalRest.z-.05+.18*abs(vCoastalRest.x)));
      mark*=1.-smoothstep(.13,.19,abs(vCoastalRest.x));
      diffuseColor.rgb*=1.-mark*.16;`:''}
    `)
    shader.fragmentShader = shader.fragmentShader.replace('#include <lights_fragment_end>', `
      #include <lights_fragment_end>
      // Keep diffuse light and shadows, but remove the plastic highlight entirely.
      reflectedLight.directSpecular = vec3(0.0);
      reflectedLight.indirectSpecular = vec3(0.0);
    `)
  }
  material.customProgramCacheKey = () => `coastal-illustrated-v3-${motif??'wash'}`
  return material
}

/** A thin, hollow valve: exterior, concave interior, and a narrow connecting lip. */
function clamValve(upper: boolean) {
  const segments = 64, rings = 32, stride = segments + 1
  const vertices: number[] = [], indices: number[] = []
  const sign = upper ? 1 : -1, height = upper ? .079 : .067
  for (let surface = 0; surface < 2; surface++) {
    for (let ring = 0; ring <= rings; ring++) {
      // Equal angular spacing keeps the steep, thin lip smooth.
      const phi = ring / rings * Math.PI / 2, r = Math.sin(phi)
      for (let i = 0; i <= segments; i++) {
        const angle = i / segments * Math.PI * 2
        const front = Math.sin(angle)
        // Full anterior, narrower hinge shoulders, gently uneven growth edge.
        const scallop = 1 + .009 * Math.cos(angle * 7) * r * r
        const x = .2 * r * Math.cos(angle) * (1 + .25 * front) * scallop
        const z = .015 + .15 * r * front - .045*(1-r)
        const dome = Math.cos(phi) * (1 - .14 * r * front)
        const growth = surface === 0 ? .0025 * Math.sin(r * Math.PI * 5) * Math.sin(phi * 2) : 0
        // The inner lips meet at y=.07 when closed; the walls never cross each other.
        const y = .07 + sign * ((height - surface * .006) * dome + growth + .0015 * (1 - surface))
        vertices.push(x, y, z)
      }
    }
  }
  const surfaceVertices = (rings + 1) * stride
  const triangle = (a: number, b: number, c: number, reverse: boolean) => {
    if (reverse) indices.push(a, c, b)
    else indices.push(a, b, c)
  }
  for (let surface = 0; surface < 2; surface++) {
    const offset = surface * surfaceVertices
    for (let ring = 0; ring < rings; ring++) for (let i = 0; i < segments; i++) {
      const a = offset + ring * stride + i, b = a + stride
      // Skip the degenerate half of the fan at the dome pole.
      if (ring > 0) triangle(a, a + 1, b, (surface === 0) !== upper)
      triangle(a + 1, b + 1, b, (surface === 0) !== upper)
    }
  }
  const faceCount = indices.length / 2
  for (let i = 0; i < segments; i++) {
    const a = rings * stride + i, b = a + surfaceVertices
    triangle(a, b, a + 1, upper)
    triangle(a + 1, b, b + 1, upper)
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3))
  geometry.setIndex(indices)
  geometry.addGroup(0, faceCount, 0)
  geometry.addGroup(faceCount, indices.length - faceCount, 1)
  geometry.computeVertexNormals()
  return geometry
}

export type CoastalClam = { group: THREE.Group; lid: THREE.Group }

/**
 * Closed clam ~.40 wide × .15 high × .30 deep, resting just above y=0.
 * Front is +Z. The lid pivots about the rear hinge at (0, .07, -.135).
 * lid.rotation.x = 0 is CLOSED; negative radians open it (try -.85).
 * Use the native width for the authored otter stone grip; animate the returned lid.
 * The caller owns/disposes geometries and materials (some are shared within this prop).
 */
export function createCoastalClam(): CoastalClam {
  const group = new THREE.Group(), lid = new THREE.Group()
  group.name = 'Coastal clam'; lid.name = 'Clam rear hinge'
  const exterior = createCoastalMaterial({ colour: '#a88c56', patch: '#cbb17a', patchScale: .48, motif:'shell' })
  const interior = createCoastalMaterial({ colour: '#f2e2c2', patch: '#dbc6a3' })
  const lower = new THREE.Mesh(clamValve(false), [exterior, interior])
  lower.name = 'Cupped lower valve'
  const upperGeometry = clamValve(true)
  lid.position.set(0, .07, -.135)
  const upper = new THREE.Mesh(upperGeometry, [exterior, interior])
  upper.position.copy(lid.position).negate()
  upper.name = 'Cupped upper valve'
  lid.add(upper); group.add(lower, lid)
  for (const mesh of [lower, upper]) mesh.castShadow = mesh.receiveShadow = true
  return { group, lid }
}

/** An asymmetric water-worn stone, .55 wide × .26 high × .40 deep; base at y=0. */
export function createCoastalStone(): THREE.Group {
  const group = new THREE.Group()
  group.name = 'Coastal rounded stone'
  const geometry = new THREE.SphereGeometry(1, 40, 28)
  const positions = geometry.getAttribute('position')
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i), y = positions.getY(i), z = positions.getZ(i)
    // Low-frequency deformation rounds off a few large shoulders without faceting.
    const swell = 1 + .10 * Math.sin(x * 2.7 + z * 1.8) + .065 * Math.cos(z * 3.1 - y * 2.2)
    positions.setXYZ(i, x * swell + .09 * y * z, y * swell + .06 * x, z * swell + .07 * x * y)
  }
  geometry.computeBoundingBox()
  const box = geometry.boundingBox!, size = box.getSize(new THREE.Vector3()), centre = box.getCenter(new THREE.Vector3())
  geometry.translate(-centre.x, -box.min.y, -centre.z)
  geometry.scale(.55 / size.x, .26 / size.y, .40 / size.z)
  geometry.computeVertexNormals(); geometry.computeBoundingBox(); geometry.computeBoundingSphere()
  const stone = new THREE.Mesh(geometry, createCoastalMaterial({ colour: '#8b8f9f', patch: '#c5bdaf', patchScale: .42, motif:'stone' }))
  stone.name = 'Water-worn stone'; stone.castShadow = stone.receiveShadow = true
  group.add(stone)
  return group
}
