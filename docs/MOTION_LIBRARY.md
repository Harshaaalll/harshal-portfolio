# Motion library

Copy, don't rebuild. Every moving thing on this site comes from the primitives below. Before writing a new
`@keyframes` or a new timer, check whether one of these already does the job; if it nearly does, extend it here
and document it, so every page keeps moving the same way.

- JS: `src/lib/motion/` (import from `src/lib/motion/index.js`; the old `src/lib/motion.js` re-exports it)
- CSS: `src/styles/motion.css` (imported once in `src/main.jsx`)
- Live examples: the `/colophon` page ("How this site is built")

## House rules

1. **One scroll scene per page.** The home page's scene is Start here plus the projector beam. No second one.
2. **No parallax** (scroll or mouse), no scroll-jacking, no pinned sections.
3. **No infinite loops without a pause control.** Loops stop after one pass by default (`usePausableLoop`), pause off
   screen, and never run under reduced motion. `infinite` does not appear in `motion.css`.
4. **Transform and opacity only.** Nothing animates layout, colour, blur or filters.
5. **Content is visible without the motion.** No element waits at `opacity: 0` for JavaScript. The scroll scene starts
   at opacity 0.35, never 0. Browsers without scroll timelines show the final state.
6. **Reduced motion means none.** Every CSS primitive sits inside `@media (prefers-reduced-motion: no-preference)`, and
   every JS primitive checks `prefersReducedMotion()`.
7. **Durations from tokens:** `--dur-micro` 120 ms (press, tick), `--dur-short` 220 ms (hover, frame change),
   `--dur-long` 420 ms (reveal). Easing `--ease`. Stagger 40 to 60 ms between rows, the whole run under 500 ms.

## JS primitives (`src/lib/motion/`)

| Primitive | Use it for | Reduced motion |
|-----------|------------|----------------|
| `prefersReducedMotion()` | One-off checks outside React or inside effects. | Returns `true`. |
| `useReducedMotion()` | Components that branch on the setting; re-renders when it changes. | Returns `true`. |
| `useReveal()` | Returns a ref. The element gets `.reveal` and then `.is-visible` the first time it scrolls into view (fade + 12 px rise, once). Pair with `.m-rise` for token durations. | Shown at once. |
| `useInView(ref, { rootMargin, threshold, once, initial })` | Is the element on screen? One IntersectionObserver, no scroll listener. Pause loops off screen; show the "Now building" widget after the hero leaves. | Not affected (no motion). Returns `true` with no IntersectionObserver (SSR, tests). |
| `usePausableLoop({ steps, interval, running, loop, start })` | Auto-advancing steps (the projector flip-book). Returns `{ index, setIndex, playing, setPlaying, next, prev }`. One pass then rests on the last step unless `loop: true`. Pass `running: false` while hovered, focused or off screen; `setPlaying` is the visitor's Play/Pause. `setPlaying(true)` at the end restarts from the first step. | Never starts a timer; `playing` is `false`; `next`/`prev` still work. |
| `createLoop({ steps, interval, loop, onStep, onEnd })` | The framework-free timer behind `usePausableLoop` (tests, non-React code). | `start()` returns `false` and schedules nothing. |
| `stagger(i, base = 60)` | Inline style for the i-th child of `.m-stagger`: `{ '--i': i, '--stagger': '60ms' }`. | Delay has no effect (nothing animates). |

```jsx
import { useInView, usePausableLoop, stagger } from '../../lib/motion/index.js'

const ref = useRef(null)
const onScreen = useInView(ref, { threshold: 0.3 })
const [hover, setHover] = useState(false)
const loop = usePausableLoop({ steps: frames.length, interval: 3000, running: onScreen && !hover })
// <div key={loop.index} className="m-flip-enter">{frames[loop.index]}</div>
```

## CSS primitives (`src/styles/motion.css`)

| Class | What it does | Use it for | Without motion |
|-------|--------------|-----------|----------------|
| `.m-rise` | One settle: fade + 12 px rise over `--dur-long`. With `.reveal` it tunes the reveal transition; alone it plays once on mount. | The page's one entrance (hero lines, a revealed block). | Final state. |
| `.m-stagger` | On a parent: each child waits `--i × --stagger`. Set `style={stagger(i)}` on children. | Lists that enter together (Start here rows, chips). | No delay, final state. |
| `.m-scroll-rise` | The scroll scene: rises from 16 px and opacity 0.35 to rest as it enters the viewport (`animation-timeline: view()`, range `entry 0%` to `entry 60%`). Inside `.m-stagger`, each row's range starts a little later. | Start here rows and the projector figure. Nothing else on the home page. | Final state (also in browsers without scroll timelines). |
| `.m-flip-enter` | Frame enter: 8 px rise + fade over `--dur-short`. Re-key the element to replay. | Flip-book frames (projector, colophon demo). | Frame swaps instantly. |
| `.projector .projector-beam` | The projector beam opens (`scaleX(0.6)` and opacity 0.3 to rest) as the band scrolls in, range `entry 10%` to `cover 40%`. | Only the projector's beam element. | Beam fully open. |

The `/colophon` page adds a page-local switch: `.motion-off` on a wrapper turns every `.m-*` primitive (and `.reveal`)
into its final state. Use the same pattern if another page needs a local switch.

## Adding a primitive

1. Write it in `src/lib/motion/` or `src/styles/motion.css`, inside the reduced-motion guard.
2. Add a row to the tables above and a live example to `/colophon`.
3. Add a case to `src/lib/motion/motion.test.js` (the test fails on `infinite` and on any animation outside the guard).
