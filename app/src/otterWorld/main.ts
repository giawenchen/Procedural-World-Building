import './otterWorld.css'
import { OtterWorld, type View } from './scene.ts'

const root = document.getElementById('otter-world')!
root.innerHTML = `
  <div class="ow-stage"></div>
  <div class="ow-wash"></div>
  <header class="ow-sign">
    <h1>Otter cove study</h1>
    <p class="ow-state" aria-live="polite"></p>
  </header>
  <nav class="ow-controls" aria-label="View">
    <button type="button" data-view="follow" aria-pressed="true">Follow</button>
    <button type="button" data-view="above" aria-pressed="false">Above water</button>
    <button type="button" data-view="below" aria-pressed="false">Underwater</button>
    <button type="button" data-pause aria-pressed="false">Pause</button>
  </nav>
  <p class="ow-note">An imagined cove. The otter repeats one authored lap; it is not a behaviour simulation or a view of a real animal.</p>
`

const world = new OtterWorld(root.querySelector<HTMLElement>('.ow-stage')!)
const state = root.querySelector<HTMLElement>('.ow-state')!
const wash = root.querySelector<HTMLElement>('.ow-wash')!
const views = [...root.querySelectorAll<HTMLButtonElement>('[data-view]')]
const pause = root.querySelector<HTMLButtonElement>('[data-pause]')!

world.onState = label => { state.textContent = label }
state.textContent = world.state
// A short wash of water colour covers the cut between the two cameras.
world.onCut = below => {
  wash.style.background = below ? '#18a3a6' : '#a9b58d'
  wash.classList.remove('ow-wash-run')
  void wash.offsetWidth
  wash.classList.add('ow-wash-run')
}

for (const button of views) {
  button.addEventListener('click', () => {
    world.setView(button.dataset.view as View)
    for (const other of views) other.setAttribute('aria-pressed', String(other === button))
  })
}
pause.addEventListener('click', () => {
  world.paused = !world.paused
  pause.setAttribute('aria-pressed', String(world.paused))
  pause.textContent = world.paused ? 'Resume' : 'Pause'
})

// Kept on the window so a single action can be reviewed from the console.
Object.assign(window, { otterWorld: world })
