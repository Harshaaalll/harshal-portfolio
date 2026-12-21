import { useRef, useState } from 'react'
import { links } from '../../lib/links.js'
import { useInView, useReducedMotion } from '../../lib/motion/index.js'
import './marquee.css'

const REPEAT = 4
const ITEMS = Array.from({ length: REPEAT }, (_, i) => i)

/** One half of the strip. The track holds two identical halves and slides by -50%, so it never jumps. */
function Half() {
  return (
    <span className="say-hello-half">
      {ITEMS.map((i) => (
        <span key={i} className="say-hello-item">
          Say hello
          <span className="say-hello-sep">/</span>
        </span>
      ))}
    </span>
  )
}

/**
 * Endless "Say hello" strip linking to email. Pauses on hover, on focus, off screen and with the
 * visible Pause button (WCAG 2.2.2). Static under reduced motion (the button is then not needed).
 * The moving words are aria-hidden; the link's name is "Say hello by email".
 * @param {{ motionOff?: boolean, href?: string }} props motionOff: the colophon's local switch.
 */
export default function SayHello({ motionOff = false, href = `mailto:${links.email}` }) {
  const ref = useRef(null)
  const onScreen = useInView(ref)
  const reduced = useReducedMotion()
  const [paused, setPaused] = useState(false)
  const stopped = paused || motionOff
  const cls = ['say-hello', stopped && 'is-paused', !onScreen && 'is-offscreen'].filter(Boolean).join(' ')
  return (
    <div ref={ref} className={cls}>
      <a className="say-hello-link" href={href}>
        <span className="sr-only">Say hello by email</span>
        <span className="say-hello-track" aria-hidden="true">
          <Half />
          <Half />
        </span>
      </a>
      {!reduced && (
        <button
          type="button"
          className="btn btn-sm say-hello-toggle"
          disabled={motionOff}
          onClick={() => setPaused((p) => !p)}
        >
          {stopped ? 'Play' : 'Pause'}
          <span className="sr-only"> the say hello strip</span>
        </button>
      )}
    </div>
  )
}
