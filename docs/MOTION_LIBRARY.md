# Motion library

Copy, don't rebuild. Every moving thing on this site comes from the primitives below. Before writing a new
`@keyframes` or a new timer, check whether one of these already does the job; if it nearly does, extend it here
and document it, so every page keeps moving the same way.

- JS: `src/lib/motion/` (import from `src/lib/motion/index.js`; the old `src/lib/motion.js` re-exports it)
- CSS: `src/styles/motion.css` (imported once in `src/main.jsx`)
- Components with their own stylesheets: `src/components/anim/` (round 2, below; each component imports its CSS)
- Live examples: the `/colophon` page ("How this site is built")

## House rules

1. **One scroll scene per page.** The home page's scene is Start here plus the projector beam. The two quiet
   scroll-linked effects chosen in round 2 (scroll-lit About text, hero parallax) are not scenes: they move
   opacity or a few pixels and never pin or hijack the scroll.
2. **Parallax only in `src/components/anim/parallax.css`**, a few pixels (at most 12 px in all), fine pointers only,
   never on touch or under reduced motion. No scroll-jacking, no pinned sections.
3. **No infinite loops without a pause control.** Loops stop after one pass by default (`usePausableLoop`), pause off
   screen, and never run under reduced motion. `infinite` does not appear in `motion.css`. The one endless loop is
   the Say-hello marquee in `src/components/anim/marquee.css`: visible Pause button, pauses on hover, focus and off
   screen. The design-rule guard (`src/styles/designRules.test.js`) allows exactly these two files.
4. **Transform and opacity only.** Nothing animates layout, colour or blur. Two deliberate exceptions: the hand-drawn
   name animates `stroke-dashoffset`, and the lights-out theme switch animates `filter: brightness` on the view
   transition snapshot and the projector wall (`src/components/reel/lights.css`).
5. **Content is visible without the motion.** No element waits at `opacity: 0` for JavaScript: anything that
   starts hidden (a sticker before it pops) is hidden by a class that JavaScript adds only when it can reveal it. The scroll scene starts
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

## Round 2: animations from the reference reels (`src/components/anim/`)

Ideas taken from the references, redrawn for this site. Each one is off (final state, fully visible) under
reduced motion and under the colophon's `.motion-off` switch, and each runs live on `/colophon`.

| Piece | Where | What it does | Without motion |
|-------|-------|--------------|----------------|
| `<Signature />` + `sign.css` | Hero, under the avatar card | An original hand-drawn "Harshal": each stroke draws in once (`stroke-dashoffset` on `pathLength="1"` paths, in pen order via `--at` / `--d` × `--dur-long`), then a 2 deg settle. Name is sr-only text; drawing is `aria-hidden`. | Fully drawn. |
| `<SayHello motionOff? />` + `marquee.css` | Footer, home page only (`/`, `/hi/:company`; `Footer sayHello` forces it) | Endless "Say hello" strip linking to email. Two identical halves slide by -50%. Pause button (WCAG 2.2.2), pauses on hover, focus and off screen (`useInView`). Clips inside its own box. | Static; Pause button hidden. |
| `<ScrollLit as? />` + `lit.css` | About short and long bios | Words go from opacity 0.3 to 1 in reading order as the paragraph crosses the viewport (named view timeline `--a-lit`, word i of n offset by `--w / --n`). | All words lit (also without scroll timelines). |
| `<Sticker kind delay? tilt? enabled? />` + `sticker.css` | Hero sub (rulebook, check), About lead (wave) | A small original sticker pops in once (scale + turn, `--dur-long`) the first time it is in view; wiggles once on hover (fine pointers). Decorative, `aria-hidden`. | Shown at rest. |
| `.projector-flip` (`reel/projector.css`) | Projector frames, together with `.m-flip-enter` | Overrides the frame enter with a page flip: `perspective(900px) rotateY(75deg)` to rest around the left edge over `--dur-long`, starting at opacity 0.3. | Frame swaps instantly. |
| `switchTheme(next)` + `html.lights-out` / `lights-up` / `lights-power` (`reel/lights.css`) | Theme toggle and command palette | Going dark: the View Transition's old page dims (`filter: brightness`), the dark page fades up, then the projector lamp flickers on and the wall brightens. Going light: a quick crossfade. Without the API the theme swaps at once and only the power-on plays. A deliberate exception to "no filters": only on the transition snapshot and the projector wall. | Plain theme swap. |
| `pushIn()` + `html.is-pushin` / `.pushin-target` (`reel/pushin-transition.js`, `reel/pushin.css`) | "Run the demo" in the projector band, demo page title row | The wall scales up to fit the viewport (Web Animations, transform only), then the route changes inside `startViewTransition` and the wall morphs into the demo title row (`view-transition-name: pushin-wall` only while `html.is-pushin`). Plain primary clicks only; middle/modifier clicks keep normal link behaviour. | Normal navigation. |
| `.a-parallax` / `.a-depth` + `parallax.css` | Hero avatar card (figure far, profile card near via `.a-depth-near`) | Pointer: `translate` by `--px × --depth × 6px`. Scroll: as the layer leaves the top, `transform` drifts by `--depth × 6px`. | No movement; touch never moves. |

JS primitives added for these (in `src/lib/motion/`):

| Primitive | Use it for | Reduced motion |
|-----------|------------|----------------|
| `usePointerParallax(ref, { enabled })` | Writes `--px` / `--py` (-1..1) on the host as the mouse moves, rAF-throttled. Ignores touch. `enabled: false` resets to rest. | Never listens; vars stay 0. |
| `pointerOffset(x, y, w, h)`, `hasFinePointer()` | The maths and the fine-pointer check behind it (tests, non-React use). | Not affected. |
| `usePopIn({ enabled, rootMargin, threshold })` | Returns a ref; the element gets `.is-armed` (hidden) and then `.is-in` (pop) the first time it is in view. Never armed without IntersectionObserver. | Gets `.is-in` at once, never hidden. |
| `splitWords(children)` | Wraps each word in `<span class="a-word" style="--w: i">` and returns `{ nodes, count }`. Whitespace stays plain text, spans have no role; a nested element (a `<Mark>`) is lit whole as one unit. | Not affected (no motion). |

## Adding a primitive

1. Write it in `src/lib/motion/` or `src/styles/motion.css`, inside the reduced-motion guard.
2. Add a row to the tables above and a live example to `/colophon`.
3. Add a case to `src/lib/motion/motion.test.js` (the test fails on `infinite` and on any animation outside the guard).
