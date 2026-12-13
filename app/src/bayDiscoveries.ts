import * as THREE from 'three'
import { createCoastalMaterial } from './coastalProps.ts'

const material = (color: string) => new THREE.MeshStandardMaterial({ color, roughness: .82 })

/** Dense, tapered spines. Their long axis follows the surface normal, not a lookAt axis. */
export function createPurpleUrchin() {
  const group = new THREE.Group()
  group.name = 'Purple sea urchin'
  const body = new THREE.Mesh(new THREE.SphereGeometry(.145, 24, 16), material('#51334f'))
  body.scale.y = .85
  group.add(body)
  const count = 256
  const spines = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 1, 5), material('#94619a'), count)
  spines.name = 'Radial tapered spines'
  const dummy = new THREE.Object3D(), up = new THREE.Vector3(0, 1, 0)
  const direction = new THREE.Vector3(), color = new THREE.Color()
  for (let i = 0; i < count; i++) {
    const y = 1 - 2 * (i + .5) / count, radius = Math.sqrt(1 - y * y)
    const angle = i * Math.PI * (3 - Math.sqrt(5))
    direction.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius)
    const length = .105 + .072 * (.5 + .5 * Math.sin(i * 13.71))
    const root = .139 * Math.sqrt(1 - .27 * y * y)
    dummy.position.copy(direction).multiplyScalar(root + length * .5)
    dummy.quaternion.setFromUnitVectors(up, direction)
    dummy.scale.set(.007 + (i % 5) * .0008, length, .007 + (i % 5) * .0008)
    dummy.updateMatrix(); spines.setMatrixAt(i, dummy.matrix)
    color.set(i % 4 === 0 ? '#c69abb' : i % 3 === 0 ? '#7b4e83' : '#95659c')
    spines.setColorAt(i, color)
  }
  spines.castShadow = spines.receiveShadow = true
  group.add(spines)
  return group
}

/** Low, broad carapace; eight bent walking legs and two separate pincers. */
export function createDungenessCrab() {
  const group = new THREE.Group()
  group.name = 'Dungeness crab'
  const shell = createCoastalMaterial({ colour: '#ac715b', patch: '#d2a879', motif:'carapace' })
  const underside = createCoastalMaterial({ colour: '#d4b78d', patch: '#e8d7b2' })
  const tip = createCoastalMaterial({ colour: '#e2c9a0', patch: '#f0dfbd' })
  const up = new THREE.Vector3(0, 1, 0)
  const segment = (from: number[], to: number[], radius: number, mat = shell, endRadius = radius * .65) => {
    const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to), delta = b.clone().sub(a)
    const mesh = new THREE.Mesh(new THREE.LatheGeometry(Array.from({length:7},(_,j)=>{
      const t=j/6;return new THREE.Vector2(THREE.MathUtils.lerp(radius,endRadius,t)*(1+.18*Math.sin(t*Math.PI)),(t-.5)*delta.length())
    }),10), mat)
    mesh.position.copy(a).add(b).multiplyScalar(.5)
    mesh.quaternion.setFromUnitVectors(up, delta.normalize())
    group.add(mesh)
    return mesh
  }
  const carapace = new THREE.SphereGeometry(1, 64, 32)
  const positions = carapace.getAttribute('position')
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i), y = positions.getY(i), z = positions.getZ(i)
    const angle = Math.atan2(z, x)
    // Broad shoulders, a tucked rear, and shallow lateral teeth in the silhouette.
    const shoulder = 1 + .10 * z - .08 * z * z
    const edge = Math.pow(Math.max(0, 1 - y * y), 6) * Math.pow(Math.abs(x), 3)
    const teeth = .012 * edge * (.5 + .5 * Math.cos(angle * 20))
    const crown = y > 0 ? Math.pow(y, .78) : y
    positions.setXYZ(i, .245 * x * shoulder + Math.sign(x) * teeth, .079 * crown, .171 * z)
  }
  carapace.computeVertexNormals()
  const body = new THREE.Mesh(carapace, shell)
  body.name = 'Broad painted carapace'
  body.position.y = .16; group.add(body)
  const belly = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 12).scale(.205, .045, .145), underside)
  belly.position.y = .13; group.add(belly)
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const z = .095 - i * .065, spread = .10 - i * .074
      segment([side * .16, .15, z], [side * (.31 + Math.sin(i) * .025), .13, z + spread], .023)
      // Tapered foot tips meet the sand. They do not extend below the origin.
      const knee = [side * (.31 + Math.sin(i) * .025), .13, z + spread]
      const foot = [side * (.43 - i * .012), .009, z + spread * 1.6]
      const lowerLeg = segment(knee, foot, .017, underside, .003)
      lowerLeg.userData.foot = { knee, foot, length: new THREE.Vector3(...knee).distanceTo(new THREE.Vector3(...foot)) }
    }
    segment([side * .15, .17, .10], [side * .28, .15, .23], .036)
    segment([side * .28, .15, .23], [side * .30, .19, .32], .035)
    const palm = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10).scale(.066, .04, .08), shell)
    palm.position.set(side * .30, .19, .34); group.add(palm)
    segment([side * .34, .19, .37], [side * .325, .19, .46], .024, tip, .003)
    segment([side * .265, .19, .37], [side * .285, .19, .445], .020, tip, .003)
    segment([side * .095, .20, .12], [side * .115, .255, .16], .012)
    const eye = new THREE.Mesh(new THREE.SphereGeometry(.014, 10, 8), createCoastalMaterial({ colour: '#24201d', patch: '#342a22' }))
    eye.position.set(side * .115, .26, .16); group.add(eye)
  }
  group.traverse(object => { if (object instanceof THREE.Mesh) object.castShadow = object.receiveShadow = true })
  return group
}

/** Every vertex is checked, including instances, so the lowest spine/foot supports the prop. */
export function settleOnSeabed(object: THREE.Object3D, heightAt: (x: number, z: number) => number) {
  object.updateMatrixWorld(true)
  let lift = -Infinity
  const vertex = new THREE.Vector3(), instance = new THREE.Matrix4(), world = new THREE.Matrix4()
  object.traverse(child => {
    if (!(child instanceof THREE.Mesh)) return
    child.castShadow = child.receiveShadow = true
    const positions = child.geometry.getAttribute('position')
    const count = child instanceof THREE.InstancedMesh ? child.count : 1
    for (let i = 0; i < count; i++) {
      world.copy(child.matrixWorld)
      if (child instanceof THREE.InstancedMesh) { child.getMatrixAt(i, instance); world.multiply(instance) }
      for (let j = 0; j < positions.count; j++) {
        vertex.fromBufferAttribute(positions, j).applyMatrix4(world)
        lift = Math.max(lift, heightAt(vertex.x, vertex.z) - vertex.y)
      }
    }
  })
  if (Number.isFinite(lift)) object.position.y += lift + .004
  object.updateMatrixWorld(true)
  // Keep the shell level while individual walking legs reach the uneven sand.
  object.traverse(child => {
    if (!(child instanceof THREE.Mesh) || !child.userData.foot) return
    const { knee, foot, length } = child.userData.foot
    const a = new THREE.Vector3(...knee), b = new THREE.Vector3(...foot)
    object.localToWorld(b); b.y = heightAt(b.x, b.z) + .004; object.worldToLocal(b)
    const delta = b.clone().sub(a)
    child.position.copy(a).add(b).multiplyScalar(.5)
    child.scale.y = delta.length() / length
    child.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), delta.normalize())
  })
  object.updateMatrixWorld(true)
}
