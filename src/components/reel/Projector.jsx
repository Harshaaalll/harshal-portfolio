import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { projectBySlug } from '../../data/projects.js'
import { projectorSteps } from '../../data/reel/projectorSteps.js'
import { usePausableLoop, useInView, useReducedMotion } from '../../lib/motion/index.js'
import ProjectCover from '../ProjectCover.jsx'
import { pushIn, shouldPushIn } from './pushin-transition.js'
import './projector.css'
import './pushin.css'

// The Start here preview (F2): a clean frame that holds the selected demo's footage.
// Until a real recording exists (projectorSteps.js `video` is null), it plays a coded walkthrough instead:
// the project's cover fills the frame and the demo's own steps (copied into projectorSteps.js, so the home page
// never loads a demo bundle) run in a caption strip under it, one every 2.5 s, with an accent hairline on the
// cover's bottom edge showing the time left on each. Then it rests on the result: two metrics read from projects.js. One pass, paused off screen,
// on hover and on focus; static on step 1 under reduced motion.
// "Run the demo" pushes in to the demo page (pushin-transition.js).

export const INTERVAL = 2500

export const CAPTIONS = {
  browser: 'Walkthrough of the demo steps. The demo runs in your browser.',
  mixed: 'Walkthrough of the demo steps. Model output in the demo is a labelled replay.',
  replay: 'Walkthrough of a recorded run (replay).',
}

/** Frames are 0..n-1 = the demo's steps, n = the result. */
export function frameLabel(i, total) {
  if (i === total - 1) return 'Result'
  return `Step ${i + 1} of ${total - 1}`
}

export default function Projector({ slug }) {
  const p = projectBySlug[slug]
  const entry = projectorSteps[slug] || { steps: [], video: null }
  const steps = entry.steps
  const video = entry.video
  const total = steps.length + 1
  const reduced = useReducedMotion()

  const ref = useRef(null)
  const inView = useInView(ref, { threshold: 0.35 })
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const [announce, setAnnounce] = useState('')
  const userPaused = useRef(false)
  const wallRef = useRef(null)
  const pushing = useRef(false)
  const navigate = useNavigate()

  const running = inView && !hovered && !focused && !video
  const { index, setIndex, playing, setPlaying } = usePausableLoop({ steps: total, interval: INTERVAL, running })

  // A new slug starts the single pass again from step 1, unless the visitor paused it.
  const lastSlug = useRef(slug)
  useEffect(() => {
    if (lastSlug.current === slug) return
    lastSlug.current = slug
    setAnnounce('')
    if (!userPaused.current) setPlaying(true)
    setIndex(0)
  }, [slug, setIndex, setPlaying])

  if (!p) return null

  const frame = Math.min(Math.max(0, index), total - 1)
  const advancing = playing && running && frame < total - 1

  const go = (to) => {
    const i = (to + total) % total
    setPlaying(false)
    setIndex(i)
    const step = i < total - 1 ? `: ${steps[i].title}` : ''
    setAnnounce(`${frameLabel(i, total)}${step}`)
  }
  const togglePause = () => {
    if (playing) {
      userPaused.current = true
      setPlaying(false)
    } else {
      userPaused.current = false
      setPlaying(true)
    }
  }

  const onBlur = (e) => {
    if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false)
  }

  const to = `/projects/${p.slug}`
  const onRun = (e) => {
    if (pushing.current) {
      e.preventDefault()
      return
    }
    if (!wallRef.current || !shouldPushIn(e, { doc: globalThis.document, reduced })) return
    e.preventDefault()
    pushing.current = true
    pushIn({ wall: wallRef.current, stage: ref.current, navigate, to }).finally(() => {
      pushing.current = false
    })
  }

  const caption = CAPTIONS[p.demoMode] || 'Walkthrough of the demo steps.'
  const chips = (p.metrics || []).slice(0, 2)

  return (
    <figure
      id="projector-stage"
      className="projector m-scroll-rise"
      aria-label={`Walkthrough preview of ${p.title}`}
      ref={ref}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={onBlur}
    >
      <div className="projector-screen" ref={wallRef}>
        {video ? (
          <Footage video={video} title={p.title} play={inView && !reduced} reduced={reduced} />
        ) : (
          <>
            <ProjectCover project={p} />
            <Progress key={`${slug}-${frame}-${advancing}`} frame={frame} total={total} advancing={advancing} />
          </>
        )}
      </div>

      {!video && <Frame key={`${slug}-${frame}`} p={p} frame={frame} total={total} steps={steps} chips={chips} />}

      {!video && (
        <div className="projector-controls">
          <button type="button" className="projector-ctl" onClick={() => go(frame - 1)} aria-label="Previous step">
            <span aria-hidden="true">←</span> Prev
          </button>
          {!reduced && (
            <button type="button" className="projector-ctl" onClick={togglePause} aria-pressed={!playing} aria-label="Pause walkthrough">
              Pause
            </button>
          )}
          <button type="button" className="projector-ctl" onClick={() => go(frame + 1)} aria-label="Next step">
            Next <span aria-hidden="true">→</span>
          </button>
          <span className="projector-count">{frameLabel(frame, total)}</span>
          <Link className="btn btn-primary projector-run" to={to} onClick={onRun}>
            Run the demo
          </Link>
        </div>
      )}
      {video && (
        <div className="projector-controls">
          <Link className="btn btn-primary projector-run" to={to} onClick={onRun}>
            Run the demo
          </Link>
        </div>
      )}
      <span className="sr-only" role="status">
        {announce}
      </span>

      <figcaption className="projector-caption">{caption}</figcaption>
    </figure>
  )
}

/**
 * The caption strip under the cover (never over it, so the cover's own title is never hidden behind text):
 * a step title and body, or the result's two metrics. The step count lives once, in the control row.
 */
export function Frame({ p, frame, total, steps, chips }) {
  const cls = 'projector-frame projector-cap-in'
  if (frame === total - 1) {
    return (
      <div className={`${cls} projector-frame-result`}>
        <p className="projector-step-title">{p.title}</p>
        {chips.length > 0 && (
          <ul className="projector-chips">
            {chips.map((m) => (
              <li key={m.label} className="projector-chip">
                <strong className="metric-value">{m.value}</strong> {m.label}
              </li>
            ))}
          </ul>
        )}
      </div>
    )
  }
  const s = steps[frame]
  return (
    <div className={cls}>
      <p className="projector-step-title">{s.title}</p>
      <p className="projector-step-body">{s.body}</p>
    </div>
  )
}

/**
 * Accent hairline along the bottom of the frame: how far through the walkthrough it is. While a step is
 * playing it fills from this step's start to its end over INTERVAL (linear, because it shows time);
 * otherwise it stands still.
 */
function Progress({ frame, total, advancing }) {
  const from = frame / total
  const to = (frame + 1) / total
  return (
    <span className="projector-progress" aria-hidden="true">
      <span
        className={advancing ? 'projector-progress-fill is-advancing' : 'projector-progress-fill'}
        style={{ '--pj-from': from, '--pj-to': to, '--pj-step': `${INTERVAL}ms` }}
      />
    </span>
  )
}

/**
 * Real footage, when it exists: { src, poster, captions }. Muted, inline, plays only while the frame is on
 * screen; under reduced motion it never starts on its own and shows the poster.
 */
export function Footage({ video, title, play, reduced }) {
  const ref = useRef(null)
  useEffect(() => {
    const v = ref.current
    if (!v) return
    if (play) v.play?.()?.catch?.(() => {})
    else v.pause?.()
  }, [play])
  return (
    <video
      ref={ref}
      className="projector-video"
      muted
      playsInline
      controls
      preload={reduced ? 'none' : 'metadata'}
      poster={video.poster}
      aria-label={`Recorded walkthrough of ${title}`}
    >
      <source src={video.src} />
      {video.captions && <track kind="captions" src={video.captions} srcLang="en" label="English" default />}
    </video>
  )
}
