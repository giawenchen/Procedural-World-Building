import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import ts from 'typescript'
import { stepBayEcology } from '../src/bayEcology.ts'
import { birthdayBedAt } from '../src/birthdayBathymetry.ts'

// Load the production loop without a browser. Only resolve Vite's extensionless
// imports for Node; no agent, ecology, collision, or Three.js behavior is mocked.
const sourceUrl = new URL('../src/bayEcologyView.ts', import.meta.url)
const source = await readFile(sourceUrl, 'utf8')
const compiled = ts.transpileModule(source, {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
}).outputText.replace(/from ['"]([^'"]+)['"]/g, (statement, specifier) => {
  if (specifier.startsWith('./')) return `from '${new URL(`${specifier}.ts`, sourceUrl).href}'`
  if (specifier === 'three') return `from '${import.meta.resolve('three')}'`
  return statement
})
const { createEcologyRun, stepEcologyRun, ecologySnapshot, ECOLOGY_STEP: dt, ECOLOGY_DAY_SECONDS } =
  await import(`data:text/javascript;base64,${Buffer.from(compiled).toString('base64')}`)

const controls = { turbidity: .15, population: 1, currentDirection: 0, speed: 1, overlay: 'none' }
const context = { tide: 0, light: 1, current: 0, bed: () => -2, obstacles: [] }
const patch = (changes = {}) => ({
  id: 0, x: 1.5, z: -.5, bed: -2, substrate: 'rock', kelp: .4,
  urchins: 3, capacity: 8, light: 0, depth: 2, ...changes,
})
const fixture = (changes = {}) => {
  const run = createEcologyRun(4822, context)
  run.state.patches = [patch(changes)]
  return run
}
function advance(run, seconds, params = controls, ctx = context) {
  for (let i = 0; i < Math.round(seconds / dt); i++) stepEcologyRun(run, params, ctx, dt)
}
function until(run, condition, params = controls, ctx = context, seconds = 90) {
  for (let i = 0; i < Math.round(seconds / dt); i++) {
    stepEcologyRun(run, params, ctx, dt)
    if (condition()) return
  }
  assert.fail(`Condition not reached within ${seconds}s: ${run.agents.map(a => a.phase).join(', ')}`)
}
const near = (actual, expected, label) => assert.ok(Math.abs(actual - expected) < 1e-10, `${label}: ${actual} vs ${expected}`)

// Compare each step against the real plant/grazer update without otter harvests:
// normal regeneration must not be mistaken for consumption or a conservation bug.
function ungrazedStep(state, params = controls, ctx = context) {
  const result = structuredClone(state)
  stepBayEcology(result, { turbidity: params.turbidity, tide: ctx.tide, light: ctx.light }, dt / ECOLOGY_DAY_SECONDS)
  return result
}

test('food is removed only after physical arrival; collected food becomes energy only at the surface', () => {
  const run = fixture(), phases = new Set(['rest'])
  let meals = 0, digesting = false
  for (let tick = 0; tick < 2400; tick++) {
    const before = structuredClone(run.agents[0]), natural = ungrazedStep(run.state)
    stepEcologyRun(run, controls, context, dt)
    const agent = run.agents[0], food = run.state.patches[0]
    phases.add(agent.phase)
    const removed = natural.patches[0].urchins - food.urchins
    if (removed > 1e-10) {
      meals++
      assert.equal(before.phase, 'forage')
      assert.equal(before.target, food.id)
      assert.ok(Math.hypot(before.motion.x - food.x, before.motion.y - (food.bed + .9), before.motion.z - food.z) < .25)
      near(removed, agent.cargo - before.cargo, 'harvest equals cargo actually obtained')
      assert.equal(agent.phase, 'surface')
      assert.ok(agent.energy < before.energy, 'collecting a meal must not feed the otter underwater')
    } else near(food.urchins, natural.patches[0].urchins, 'no harvest while travelling, resting or eating')
    if (agent.energy > before.energy) {
      digesting = true
      assert.ok(agent.phase === 'eat' || before.phase === 'eat')
      assert.ok(Math.abs(agent.motion.y - (context.tide + .025)) < .07)
    }
    const displacement = Math.hypot(agent.motion.x - before.motion.x, agent.motion.y - before.motion.y, agent.motion.z - before.motion.z)
    assert.ok(displacement <= Math.hypot(.7, .42) * dt + 1e-9, 'feeding must not teleport the agent')
    assert.ok(agent.motion.y >= context.bed(agent.motion.x, agent.motion.z) + .36)
    if (meals && agent.phase === 'rest') break
  }
  assert.equal(meals, 1)
  assert.ok(digesting)
  assert.deepEqual([...phases], ['rest', 'swim', 'dive', 'forage', 'surface', 'eat'])
  assert.equal(run.agents[0].phase, 'rest')
  assert.equal(run.agents[0].cargo, 0)
})

test('hunger initiates a full feeding cycle; a satiated otter rests and can forage again when hungry', () => {
  const run = fixture(), agent = run.agents[0]
  agent.energy = .95
  advance(run, 35)
  assert.equal(agent.phase, 'rest')
  assert.equal(agent.target, null)
  assert.equal(agent.cargo, 0)
  agent.energy = .5
  const transitions = ['rest']
  until(run, () => {
    if (transitions.at(-1) !== agent.phase) transitions.push(agent.phase)
    return transitions.length > 1 && agent.phase === 'rest'
  })
  // Resting can already have carried the otter above food while seeking shelter.
  assert.deepEqual(transitions.filter(phase => phase !== 'swim'), ['rest', 'dive', 'forage', 'surface', 'eat', 'rest'])
  assert.ok(agent.energy > .66, 'the completed meal should satisfy hunger')
  assert.ok(agent.breath > .94)
  agent.energy = .5
  // Already above the same patch, the next search may proceed straight to a dive.
  until(run, () => agent.phase === 'swim' || agent.phase === 'dive')
  assert.equal(agent.target, run.state.patches[0].id, 'feeding repeats through hunger, not a fixed one-off sequence')
  until(run, () => agent.cargo > 0)
})

test('the same seed, controls and fixed steps replay all agent decisions and ecology exactly', () => {
  const ctx = { ...context, bed: birthdayBedAt, current: .45, obstacles: [
    { x: -4.4, z: -.6, radius: 1.36, top: birthdayBedAt(-4.4, -.6) + 2.1 * 1.21 },
    { x: 5.4, z: -.5, radius: 1.105, top: birthdayBedAt(5.4, -.5) + 2.05 * 1.21 },
  ] }
  const params = { ...controls, population: 3, currentDirection: 90 }
  const a = createEcologyRun(4822, ctx), b = createEcologyRun(4822, ctx)
  const initial = structuredClone(a), phases = new Set()
  for (let tick = 0; tick < 3000; tick++) {
    stepEcologyRun(a, params, ctx, dt)
    stepEcologyRun(b, params, ctx, dt)
    a.agents.forEach(agent => phases.add(agent.phase))
    if (tick % 200 === 0) assert.deepEqual(a, b)
  }
  assert.deepEqual(a, b)
  assert.deepEqual(ecologySnapshot(a, params), ecologySnapshot(b, params))
  assert.ok(phases.has('eat'), 'replay must include actual feeding, not only identical idle runs')
  assert.deepEqual(createEcologyRun(4822, ctx), initial, 'reset recreates the initial state')
  assert.notDeepEqual(createEcologyRun(4823, ctx).state.patches, initial.state.patches)
})

test('current direction is in degrees: cardinal drift and wraparound follow the selected flow', () => {
  const ctx = { ...context, current: .8 }
  const drift = direction => {
    const run = fixture(), agent = run.agents[0]
    run.state.patches = []
    agent.energy = 1
    Object.assign(agent.motion, { x: 0, z: 0, heading: direction * Math.PI / 180 })
    advance(run, 12, { ...controls, currentDirection: direction }, ctx)
    assert.equal(agent.phase, 'rest')
    return agent.motion
  }
  for (const [direction, axis, sign, cross] of [[0, 'z', 1, 'x'], [90, 'x', 1, 'z'], [180, 'z', -1, 'x'], [270, 'x', -1, 'z']]) {
    const motion = drift(direction)
    assert.ok(sign * motion[axis] > .5, `${direction} degrees drifts along ${axis}`)
    assert.ok(Math.abs(motion[cross]) < .01, `${direction} degrees must not be interpreted as radians`)
  }
  const zero = drift(0), fullTurn = drift(360)
  near(zero.x, fullTurn.x, '0 and 360 degrees have equal x drift')
  near(zero.z, fullTurn.z, '0 and 360 degrees have equal z drift')
})

test('swimming against a current costs more energy than the same heading with the current', () => {
  const withFlow = fixture(), againstFlow = structuredClone(withFlow)
  for (const run of [withFlow, againstFlow]) {
    Object.assign(run.agents[0], { phase: 'swim', target: 0, energy: .8 })
    Object.assign(run.agents[0].motion, { heading: Math.PI / 2, speed: .5 })
  }
  const ctx = { ...context, current: .8 }
  stepEcologyRun(withFlow, { ...controls, currentDirection: 90 }, ctx, dt)
  stepEcologyRun(againstFlow, { ...controls, currentDirection: 270 }, ctx, dt)
  assert.deepEqual(withFlow.agents[0].motion, againstFlow.agents[0].motion, 'compare equal movement, not unequal journeys')
  assert.ok(againstFlow.agents[0].energy < withFlow.agents[0].energy)
})

test('competing arrivals cannot double-spend the last meal, and depleted patches stay finite', () => {
  const run = fixture({ x: 0, z: 0, urchins: .4 }), params = { ...controls, population: 3 }
  // Three competing targets can become stale before arrival. Start with clear
  // bodies: the old coincident fixture tested recovery from an impossible pile.
  for (const [i, agent] of run.agents.entries()) {
    Object.assign(agent, { phase: 'forage', target: 0, timer: 2, energy: .5 })
    Object.assign(agent.motion, { x: i===0?0:i===1?-2:2, y: -1.22, z: .16, heading: 0 })
  }
  const available = ungrazedStep(run.state, params).patches[0].urchins
  stepEcologyRun(run, params, context, dt)
  near(run.agents.reduce((n, agent) => n + agent.cargo, 0), available, 'all collected cargo equals the finite stock')
  assert.equal(run.agents.filter(agent => agent.cargo > 0).length, 1)
  assert.equal(run.state.patches[0].urchins, 0)
  for (let tick = 0; tick < 1800; tick++) {
    stepEcologyRun(run, params, context, dt)
    for (const food of run.state.patches) {
      assert.ok(Number.isFinite(food.urchins) && food.urchins >= 0 && food.urchins <= food.capacity)
      assert.ok(Number.isFinite(food.kelp) && food.kelp >= 0 && food.kelp <= 1)
      assert.equal(food.urchins, 0, 'depleted food cannot spontaneously refill')
    }
    for (const agent of run.agents) {
      assert.ok(Number.isFinite(agent.energy) && agent.energy >= 0 && agent.energy <= 1)
      assert.ok(Number.isFinite(agent.breath) && agent.breath >= 0 && agent.breath <= 1)
      assert.ok(Number.isFinite(agent.cargo) && agent.cargo >= 0 && agent.cargo <= 1)
      assert.ok(Object.values(agent.motion).every(Number.isFinite))
    }
  }
  assert.ok(run.agents.every(agent => agent.cargo === 0))
})


test('spatial water field overrides the uniform control for swimming effort and resting drift', () => {
  const withFlow=fixture(), againstFlow=structuredClone(withFlow)
  for(const run of [withFlow,againstFlow]){
    Object.assign(run.agents[0],{phase:'swim',target:0,energy:.8})
    Object.assign(run.agents[0].motion,{heading:Math.PI/2,speed:.5})
  }
  // Same UI strength/direction; only the sampled local flow differs.
  stepEcologyRun(withFlow,controls,{...context,flow:()=>({x:.8,z:0})},dt)
  stepEcologyRun(againstFlow,controls,{...context,flow:()=>({x:-.8,z:0})},dt)
  assert.ok(againstFlow.agents[0].energy<withFlow.agents[0].energy)
  const sheltered=fixture(), exposed=structuredClone(sheltered)
  for(const run of [sheltered,exposed])run.agents[0].energy=1
  advance(sheltered,4,controls,{...context,current:.8,flow:()=>({x:0,z:0})})
  advance(exposed,4,controls,{...context,current:.8,flow:()=>({x:.8,z:0})})
  assert.ok(exposed.agents[0].motion.x>sheltered.agents[0].motion.x+.1)
})


test('a deep forager ascends along a swimming arc instead of a vertical elevator', () => {
  const ctx={...context,bed:()=>-5}
  const run=fixture({bed:-5,x:2,z:-1})
  until(run,()=>run.agents[0].phase==='surface'&&run.agents[0].cargo>0,controls,ctx)
  const start={...run.agents[0].motion}
  until(run,()=>run.agents[0].phase==='eat',controls,ctx)
  const end=run.agents[0].motion
  assert.ok(Math.hypot(end.x-start.x,end.z-start.z)>1.2,'surfacing includes forward travel')
  assert.ok(Math.abs(end.y-(ctx.tide+.025))<.07,'the meal still reaches the actual surface')
})

test('collected food matches substrate, and fast growth does not accelerate swimming',()=>{
 for(const substrate of ['sand','rock']){
  const run=fixture({substrate})
  until(run,()=>run.agents[0].cargo>0)
  assert.equal(run.agents[0].cargoKind,substrate==='sand'?'clam':'urchin')
  assert.equal(run.agents[0].meals,1)
  assert.ok(run.agents[0].distance>0)
 }
 const a=fixture(),b=structuredClone(a)
 advance(a,.8,controls);advance(b,.8,{...controls,speed:6})
 assert.deepEqual(a.agents.map(x=>x.motion),b.agents.map(x=>x.motion))
 near(b.state.days,a.state.days*6,'ecological clock advances independently')
})

test('three crossing swimmers keep body clearance and make progress through the live loop', async () => {
  const {otterContact,OTTER_SCALES}=await import('../src/otterContacts.ts')
  const run=createEcologyRun(4822,context)
  run.state.patches=[patch({id:0,x:4,z:0}),patch({id:1,x:-4,z:0}),patch({id:2,x:0,z:4})]
  const starts=[[-4,0,Math.PI/2],[4,0,-Math.PI/2],[0,-4,0]]
  run.agents.forEach((a,i)=>{const [x,z,heading]=starts[i];Object.assign(a.motion,{x,z,y:.025,heading});a.phase='swim';a.target=i;a.energy=.5})
  const visited=new Set()
  for(let k=0;k<2400;k++){
    stepEcologyRun(run,{...controls,population:3},context,dt)
    for(let i=0;i<3;i++){
      if(run.agents[i].meals)visited.add(i)
      for(let j=i+1;j<3;j++)assert.ok(otterContact({motion:run.agents[i].motion,scale:OTTER_SCALES[i]},{motion:run.agents[j].motion,scale:OTTER_SCALES[j]}).gap>=.013,`pair ${i}/${j} overlaps at ${k}`)
    }
  }
  assert.equal(visited.size,3,JSON.stringify(run.agents.map(a=>({motion:a.motion,phase:a.phase,reason:a.reason,meals:a.meals}))))
})

test('actual generated coast keeps three otters separated under two current strengths',async()=>{
 const {createServer}=await import('vite'),T=await import('three')
 const {createNativeHabitat,defaultNativeHabitat}=await import('../src/nativeHabitat.ts')
 const {otterContact,OTTER_SCALES}=await import('../src/otterContacts.ts')
 const server=await createServer({server:{middlewareMode:true},appType:'custom'})
 try{
  const {createBirthdayHabitat}=await server.ssrLoadModule('/src/BirthdayHabitat.ts')
  const world=createNativeHabitat(defaultNativeHabitat),habitat=createBirthdayHabitat(new T.Scene(),world)
  for(const current of [.45,.9]){
   const ctx={...context,current,bed:world.bed,substrate:world.substrate,obstacles:habitat.obstacles,flow:(x,z)=>world.flowAt(x,z,current,0,0,habitat.obstacles)}
   const run=createEcologyRun(defaultNativeHabitat.seed,ctx)
   for(let tick=0;tick<2400;tick++){
    stepEcologyRun(run,{...controls,population:3},ctx,dt)
    for(let i=0;i<3;i++)for(let j=i+1;j<3;j++)assert.ok(otterContact({motion:run.agents[i].motion,scale:OTTER_SCALES[i]},{motion:run.agents[j].motion,scale:OTTER_SCALES[j]}).gap>=.013,`current ${current}, tick ${tick}`)
   }
   assert.ok(run.agents.some(a=>a.meals>0),'feeding remains active on the real coast')
  }
 }finally{await server.close()}
})
