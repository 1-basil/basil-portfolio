import 'lenis/dist/lenis.css'
import Lenis from 'lenis'
import { Badge } from './badge'
import { STEPS } from './formations'
import { Stage } from './stage'

const still = matchMedia('(prefers-reduced-motion: reduce)')
const sections = [...document.querySelectorAll<HTMLElement>('.scene')]
const nav = document.getElementById('nav')!
const canvas = document.getElementById('stage') as HTMLCanvasElement
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))

const tag = document.getElementById('badge')!
const badge = still.matches ? null : new Badge(tag)

const lenis = still.matches ? null : new Lenis({ lerp: 0.09, anchors: { duration: 1.6 } })

let stage: Stage | null = null
try {
  stage = new Stage(canvas, document.getElementById('labels')!)
  canvas.classList.add('ready')
} catch {
  canvas.remove() // No WebGL: the words and colours still make a complete page.
}

// The stack section shows one case at a time, chosen by scroll or by its buttons.
const stack = document.getElementById('stack')!
const tabs = [...stack.querySelectorAll<HTMLButtonElement>('.tabs button')]
const cases = [...stack.querySelectorAll<HTMLElement>('.case')]
let step = -1
const show = (n: number) => {
  if (n === step) return
  step = n
  tabs.forEach((b, i) => b.setAttribute('aria-pressed', String(i === n)))
  cases.forEach((c, i) => c.classList.toggle('on', i === n))
}
if (lenis) {
  stack.classList.add('stepped')
  show(0)
}
tabs.forEach((b, i) =>
  b.addEventListener('click', () => {
    if (!lenis) return
    const box = boxes[sections.indexOf(stack)]
    lenis.scrollTo(box.top + ((i + 0.5) / STEPS) * (box.height - vh), { duration: 1 })
  }),
)

// Dashed boxes: click anywhere on one to copy its text.
document.querySelectorAll<HTMLElement>('.copy').forEach((box) => {
  const button = box.querySelector('button')!
  let timer = 0
  box.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(box.dataset.copy!)
      button.textContent = 'Copied'
    } catch {
      // Copying was blocked, so select the text for the visitor instead.
      getSelection()?.selectAllChildren(box.querySelector('code')!)
      button.textContent = 'Selected'
    }
    box.classList.add('done')
    clearTimeout(timer)
    timer = window.setTimeout(() => {
      button.textContent = 'Copy'
      box.classList.remove('done')
    }, 2000)
  })
})

let vh = innerHeight
let boxes: { top: number; height: number; over: number }[] = []
const measure = () => {
  // The canvas height, unlike innerHeight, stays put while a phone's address bar slides away.
  vh = canvas.clientHeight || innerHeight
  const under = nav.offsetHeight + 4
  const rooms = sections.map((s) => ({
    // On phones the ID card hangs beside the block, so the block starts lower.
    top: s.id === 'top' ? Math.max(under, tag.offsetTop + tag.offsetHeight - 56) : under,
    bottom: (s.querySelector<HTMLElement>('h1, .panel')?.offsetTop ?? vh / 2) - 10,
  }))
  boxes = sections.map((s) => {
    const over = Math.max(0, s.querySelector<HTMLElement>('.pin')!.offsetHeight - vh)
    s.style.setProperty('--stick', `${-over}px`)
    return { top: s.offsetTop, height: s.offsetHeight, over }
  })
  stage?.resize(rooms)
}
measure()
new ResizeObserver(measure).observe(document.body)
addEventListener('resize', measure)
document.fonts?.ready.then(measure)

const pointer = { x: 0, y: 0, on: 0 }
const aim = { x: 0, y: 0, on: 0 }
if (!still.matches && matchMedia('(hover: hover)').matches) {
  addEventListener('pointermove', (e) => {
    aim.x = (e.clientX / innerWidth) * 2 - 1
    aim.y = 1 - (e.clientY / innerHeight) * 2
    aim.on = 1
  }, { passive: true })
  document.documentElement.addEventListener('pointerleave', () => (aim.on = 0))
}

let y = scrollY
let last = 0
let lastScroll = scrollY

function frame(ms: number) {
  const dt = Math.min(0.05, (ms - last) / 1000)
  last = ms
  lenis?.raf(ms)

  // A little extra glide so touch scrolling looks as smooth as a wheel.
  y = still.matches || Math.abs(scrollY - y) > vh * 4 ? scrollY : y + (scrollY - y) * (1 - Math.exp(-dt * 12))
  const follow = 1 - Math.exp(-dt * 7)
  pointer.x += (aim.x - pointer.x) * follow
  pointer.y += (aim.y - pointer.y) * follow
  pointer.on += (aim.on - pointer.on) * follow

  if (boxes[0] && scrollY < boxes[0].height) badge?.step(dt, scrollY - lastScroll, pointer.x * pointer.on)
  lastScroll = scrollY

  let at = 0
  const progress = boxes.map((b, i) => {
    if (i > 0) at = Math.max(at, y + vh > b.top ? i - 1 + clamp((y + vh - b.top) / vh) : 0)
    return clamp((y - b.top) / Math.max(1, b.height - vh))
  })

  stage?.render({
    at: still.matches ? Math.round(at) : at,
    progress: still.matches ? progress.map(() => 1) : progress,
    shift: boxes.map((b) => clamp(y - b.top, 0, b.over)),
    time: still.matches ? 0 : ms / 1000,
    pointer,
  })

  if (lenis) show(Math.min(STEPS - 1, Math.floor(progress[sections.indexOf(stack)] * STEPS)))

  // Titles widen as their section arrives.
  if (!still.matches) {
    boxes.forEach((b, i) => {
      if (Math.abs(y - b.top) > b.height + vh) return
      const arrive = i === 0 ? 1 - progress[0] : clamp((y + vh - b.top) / vh)
      const w = i === 0 ? 60 + 46 * arrive : 50 + 48 * arrive ** 2
      sections[i].style.setProperty('--w', w.toFixed(1))
    })
  }

  // The menu steps aside while one section scrolls over another.
  const between = at % 1 > 0.04 && at % 1 < 0.97
  nav.classList.toggle('away', between || boxes.some((b) => b.over > 0 && scrollY > b.top + 8 && scrollY < b.top + b.height))
  const under = boxes.findIndex((b) => scrollY + 34 < b.top + b.height)
  nav.classList.toggle('on-dark', sections[under]?.classList.contains('deep') ?? true)
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
