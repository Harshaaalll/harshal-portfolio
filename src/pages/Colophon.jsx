// /colophon: "How this site is built". The design rules applied, the motion library running live
// (with a page-local reduce-motion switch) and credits. No numbers or counts on this page.
import { useEffect, useRef, useState } from 'react'
import Nav from '../components/Nav.jsx'
import Footer from '../components/Footer.jsx'
import { links } from '../lib/links.js'
import { stagger, usePausableLoop, useReveal, useInView, usePointerParallax } from '../lib/motion/index.js'
import Signature from '../components/anim/Signature.jsx'
import Sticker from '../components/anim/Sticker.jsx'
import ScrollLit from '../components/anim/ScrollLit.jsx'
import SayHello from '../components/anim/SayHello.jsx'
import '../components/anim/parallax.css'
import './colophon.css'

const REPO = `${links.github}/harshal-portfolio`

export const DESIGN_RULES = [
  'Labels in sentence case, with no letter-spaced capitals and no numbered eyebrows above headings.',
  'No pulsing dots, floating chips, glows or purple gradients.',
  'One accent colour, used for actions and state, never for decoration.',
  'Colours come from tokens, so the light and dark themes stay in step.',
  'One filled button per group; the rest are outlined buttons or text links.',
  'Numbers use tabular figures and stay still: no count-up counters.',
  'Spacing and type sizes come from one shared scale, never typed by eye.',
]

export const CREDITS = [
  {
    name: 'Unslop',
    href: 'https://github.com/heydamir/unslop',
    note: 'by Damir Sokolovsky, under the Creative Commons Attribution licence. Rules adapted, not copied.',
    license: 'https://creativecommons.org/licenses/by/4.0/',
  },
  {
    name: 'Hallmark',
    href: 'https://github.com/Nutlope/hallmark',
    note: 'by the Hallmark contributors, MIT licence. Rules adapted, not copied.',
  },
]

const FRAMES = [
  { title: 'Plan', body: 'Write down what the step must prove.' },
  { title: 'Build', body: 'Make the smallest thing that can prove it.' },
  { title: 'Test', body: 'Run it against cases written before the code.' },
  { title: 'Ship', body: 'Keep the test, so the next change cannot break it quietly.' },
]
const WORDS = ['Read', 'Retrieve', 'Check', 'Answer', 'Cite']

function RevealDemo() {
  const ref = useReveal()
  return (
    <div ref={ref} className="reveal m-rise colo-sample">
      A block that settles into place once, the first time it scrolls into view.
    </div>
  )
}

function FlipDemo({ motionOff }) {
  const boxRef = useRef(null)
  const visible = useInView(boxRef, { threshold: 0.3 })
  const [hover, setHover] = useState(false)
  const loop = usePausableLoop({ steps: FRAMES.length, interval: 2400, running: visible && !hover && !motionOff })
  const f = FRAMES[loop.index]
  const playing = loop.playing && !motionOff
  return (
    <div
      ref={boxRef}
      className="colo-flip"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocus={() => setHover(true)}
      onBlur={() => setHover(false)}
    >
      <div className="colo-flip-screen">
        <div key={loop.index} className="m-flip-enter colo-flip-frame">
          <strong>{f.title}</strong>
          <span>{f.body}</span>
        </div>
      </div>
      <div className="colo-controls">
        <button type="button" className="btn btn-sm" onClick={loop.prev}>Previous frame</button>
        <button
          type="button"
          className="btn btn-sm"
          disabled={motionOff}
          onClick={() => loop.setPlaying(!loop.playing)}
        >
          {playing ? 'Pause' : 'Play'}
        </button>
        <button type="button" className="btn btn-sm" onClick={loop.next}>Next frame</button>
        <span className="colo-frame-name mono">Frame: {f.title}</span>
      </div>
    </div>
  )
}

function ParallaxDemo({ motionOff }) {
  const ref = useRef(null)
  usePointerParallax(ref, { enabled: !motionOff })
  return (
    <div ref={ref} className="a-parallax a-par-demo colo-sample">
      <span className="a-depth">Far layer</span>
      <span className="a-depth a-depth-near">Near layer</span>
    </div>
  )
}

export function ColophonContent() {
  const [motionOff, setMotionOff] = useState(false)
  const [replay, setReplay] = useState(0)
  return (
    <div className={motionOff ? 'colophon motion-off' : 'colophon'}>
      <header className="container colo-head">
        <h1 id="colophon-h">How this site is built</h1>
        <p className="colo-lede">
          This site was shaped by a design audit against AI-looking defaults, a shared motion library that every
          page copies from, and a few animations taken as ideas from reference reels and redrawn for this site.
          This page shows each of them.
        </p>
      </header>

      <section className="container colo-section" aria-labelledby="colo-design-h">
        <h2 id="colo-design-h">Design rules</h2>
        <p className="colo-sub">The layout and content stayed; these rules decided what changed.</p>
        <ul className="colo-rules">
          {DESIGN_RULES.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
        <p className="colo-credit">Design rules adapted from Unslop and Hallmark:</p>
        <ul className="colo-credits">
          {CREDITS.map((c) => (
            <li key={c.name}>
              <a href={c.href} target="_blank" rel="noopener noreferrer">
                {c.name} <span aria-hidden="true">↗</span>
                <span className="sr-only"> (opens in a new tab)</span>
              </a>{' '}
              <span className="muted">{c.note}</span>
              {c.license && (
                <>
                  {' '}
                  <a href={c.license} target="_blank" rel="noopener noreferrer">
                    Licence <span aria-hidden="true">↗</span>
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </>
              )}
            </li>
          ))}
        </ul>
        <p className="colo-credit">Grain motion in Start here adapted from the website of Stoop, my startup.</p>
      </section>

      <section className="container colo-section" aria-labelledby="colo-motion-h">
        <div className="colo-motion-head">
          <div>
            <h2 id="colo-motion-h">Motion, running live</h2>
            <p className="colo-sub">
              Each primitive below is the same code the home page uses. With reduced motion set on your device, all
              of them show their final state.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-sm colo-switch"
            aria-pressed={motionOff ? 'true' : 'false'}
            onClick={() => setMotionOff((v) => !v)}
          >
            Reduce motion on this page
          </button>
        </div>

        <div className="colo-grid">
          <figure className="colo-demo">
            <figcaption>
              <code>useReveal</code> with <code>.m-rise</code>: one settle on first view.
            </figcaption>
            <RevealDemo key={`r${replay}`} />
          </figure>

          <figure className="colo-demo">
            <figcaption>
              <code>.m-stagger</code> with <code>stagger(i)</code>: a short, ordered entrance.
            </figcaption>
            <ol key={`s${replay}`} className="m-stagger colo-stagger">
              {WORDS.map((w, i) => (
                <li key={w} className="m-rise" style={stagger(i, 40)}>
                  {w}
                </li>
              ))}
            </ol>
          </figure>

          <figure className="colo-demo">
            <figcaption>
              <code>.m-scroll-rise</code>: the scroll scene. It rises as it enters the viewport, driven by CSS
              alone. Browsers without scroll timelines show it still.
            </figcaption>
            <div className="m-scroll-rise colo-sample">Scroll this block in and out of view.</div>
          </figure>

          <figure className="colo-demo">
            <figcaption>
              <code>usePausableLoop</code> with <code>.m-flip-enter</code>: a flip-book that plays one pass,
              pauses on hover, focus or off screen, and never runs under reduced motion.
            </figcaption>
            <FlipDemo motionOff={motionOff} />
          </figure>

          <figure className="colo-demo">
            <figcaption>
              <code>Signature</code>: the name drawn as one hand-drawn line, once, then it settles.
            </figcaption>
            <div className="colo-sample">
              <Signature key={`n${replay}`} />
            </div>
          </figure>

          <figure className="colo-demo">
            <figcaption>
              <code>Sticker</code> with <code>usePopIn</code>: a small sticker pops in beside a key word once, and
              wiggles on hover.
            </figcaption>
            <p key={`p${replay}`} className="colo-sample">
              Read the rulebook
              <Sticker kind="rulebook" enabled={!motionOff} />, speak with a voice
              <Sticker kind="wave" tilt={-4} enabled={!motionOff} />, and test it
              <Sticker kind="check" tilt={5} enabled={!motionOff} />.
            </p>
          </figure>

          <figure className="colo-demo">
            <figcaption>
              <code>ScrollLit</code> with <code>splitWords</code>: words light up in reading order as the
              paragraph scrolls through the viewport. CSS alone; without scroll timelines it is simply lit.
            </figcaption>
            <ScrollLit className="colo-sample">
              Each word starts dim and lights up a moment after the one before it, so the paragraph reads in as
              you scroll. Screen readers still hear one plain sentence.
            </ScrollLit>
          </figure>

          <figure className="colo-demo">
            <figcaption>
              <code>usePointerParallax</code> with <code>.a-depth</code>: layers shift a few pixels with the
              mouse and with scroll. Mouse and trackpad only, never on touch.
            </figcaption>
            <ParallaxDemo motionOff={motionOff} />
          </figure>

          <figure className="colo-demo">
            <figcaption>
              <code>SayHello</code>: an endless strip with a Pause button. It also pauses on hover, on focus and
              off screen, and stands still under reduced motion.
            </figcaption>
            <SayHello motionOff={motionOff} />
          </figure>
        </div>
        <p>
          <button type="button" className="btn btn-sm" onClick={() => setReplay((n) => n + 1)}>
            Replay the entrances
          </button>
        </p>
      </section>

      <section className="container colo-section" aria-labelledby="colo-lib-h">
        <h2 id="colo-lib-h">The library</h2>
        <p className="colo-sub">
          New motion starts from the library instead of new keyframes: copy, don&apos;t rebuild. The rules are
          transform and opacity only (the dark-mode switch also dims the page with a brightness filter), parallax
          of a few pixels for mouse users only, and no loop without a pause control.
        </p>
        <ul className="colo-credits">
          <li>
            <a href={`${REPO}/blob/main/docs/MOTION_LIBRARY.md`} target="_blank" rel="noopener noreferrer">
              Motion library notes <span aria-hidden="true">↗</span>
              <span className="sr-only"> (opens GitHub in a new tab)</span>
            </a>
          </li>
          <li>
            <a href={`${REPO}/tree/main/src/lib/motion`} target="_blank" rel="noopener noreferrer">
              Library source <span aria-hidden="true">↗</span>
              <span className="sr-only"> (opens GitHub in a new tab)</span>
            </a>
          </li>
        </ul>
      </section>
    </div>
  )
}

export default function Colophon() {
  useEffect(() => {
    document.title = 'How this site is built | Harshal Bhambhani'
  }, [])
  return (
    <>
      <Nav />
      <main id="main" tabIndex={-1} aria-labelledby="colophon-h">
        <ColophonContent />
      </main>
      <Footer />
    </>
  )
}
