import './otterWorld.css'
import './motionStudy.css'
import { MotionStage } from './motionStage.ts'
import type { RigState } from './rigOtter.ts'

const LABEL: Record<RigState, string> = {
  loading: 'Loading',
  floating: 'Floating, rock on chest',
  rolling: 'Rolling over',
}
const SPEEDS = [1, .5, .25]

const root = document.getElementById('otter-world')!
root.innerHTML = `
  <div class="ow-stage"></div>
  <header class="ow-sign">
    <h1>Otter motion study</h1>
    <p class="ow-state" aria-live="polite"></p>
  </header>
  <nav class="ow-controls" aria-label="Motion">
    <button type="button" class="ow-act" data-roll>Roll</button>
    <button type="button" data-speed>Speed 1×</button>
    <button type="button" data-pause aria-pressed="false">Pause</button>
  </nav>
  <p class="ow-note">Hand-keyed animation played from a file. Press Space or Roll; drag to look around. It is authored for appeal, not recorded sea otter behaviour.</p>
`

const stage = new MotionStage(root.querySelector<HTMLElement>('.ow-stage')!)
const state = root.querySelector<HTMLElement>('.ow-state')!
const roll = root.querySelector<HTMLButtonElement>('[data-roll]')!
const speed = root.querySelector<HTMLButtonElement>('[data-speed]')!
const pause = root.querySelector<HTMLButtonElement>('[data-pause]')!

stage.otter.onState = next => {
  state.textContent = LABEL[next]
  roll.disabled = next !== 'floating'
}
state.textContent = LABEL.loading
roll.disabled = true
stage.load().catch(() => { state.textContent = 'The otter file could not be loaded' })

roll.addEventListener('click', () => stage.otter.roll())
window.addEventListener('keydown', event => {
  if (event.code !== 'Space' || event.repeat) return
  event.preventDefault()
  stage.otter.roll()
})
speed.addEventListener('click', () => {
  stage.speed = SPEEDS[(SPEEDS.indexOf(stage.speed) + 1) % SPEEDS.length]
  speed.textContent = `Speed ${stage.speed}×`
})
pause.addEventListener('click', () => {
  stage.paused = !stage.paused
  pause.setAttribute('aria-pressed', String(stage.paused))
  pause.textContent = stage.paused ? 'Resume' : 'Pause'
})

// Kept on the window so a single pose can be held and captured from the console.
Object.assign(window, { otterMotion: stage })
