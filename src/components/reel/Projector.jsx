import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { projectBySlug } from '../../data/projects.js'
import { projectorSteps } from '../../data/reel/projectorSteps.js'
import { usePausableLoop, useInView, useReducedMotion } from '../../lib/motion/index.js'
import ProjectCover from '../ProjectCover.jsx'
import { pushIn, shouldPushIn } from './pushin-transition.js'
import './projector.css'
import './pushin.css'

// A small projector throws a flip-book walkthrough of the selected demo onto a wall (F2).
// Frames: 0 = the project's cover, 1..n = the demo's own steps (copied into projectorSteps.js, so the home page
// never loads a demo bundle), n + 1 = the result: two metrics read from projects.js.
// One pass every 3 s, then it rests on the result. Never auto-advances under reduced motion.
// Frames change with a short page flip (projector.css). "Run the demo" pushes in to the demo page
// (pushin-transition.js); the lamp powers on after a switch to dark (reel/lights.css).

const INTERVAL = 3000

export const CAPTIONS = {
  browser: 'Walkthrough of the demo steps. The demo runs in your browser.',
  mixed: 'Walkthrough of the demo steps. Model output in the demo is a labelled replay.',
  replay: 'Walkthrough of a recorded run (replay).',
}

function frameLabel(i, total) {
  if (i === 0) return 'Cover'
  if (i === total - 1) return 'Result'
  return `Step ${i} of ${total - 2}`
}

function ProjectorDevice() {
  // Decorative: two film reels on a body with a lens at the vertical centre (y 32 of 64), where the beam starts.
  return (
    <svg className="projector-device" viewBox="0 0 72 64" aria-hidden="true" focusable="false">
      <circle className="pj-line" cx="20" cy="12" r="9" />
      <circle className="pj-line" cx="44" cy="12" r="9" />
      <circle className="pj-dot" cx="20" cy="12" r="2" />
      <circle className="pj-dot" cx="44" cy="12" r="2" />
      <rect className="pj-body" x="6" y="22" width="52" height="20" rx="4" />
      <rect className="pj-body" x="58" y="26" width="10" height="12" rx="2" />
      <path className="pj-line" d="M18 42L12 60M46 42L52 60" />
    </svg>
  )
}

export default function Projector({ slug }) {
  const p = projectBySlug[slug]
  const entry = projectorSteps[slug] || { steps: [], video: null }
  const steps = entry.steps
  const total = steps.length + 2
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

  const { index, setIndex, playing, setPlaying } = usePausableLoop({
    steps: total,
    interval: INTERVAL,
    running: inView && !hovered && !focused,
    start: reduced ? 1 : 0,
  })

  // A new slug starts the single pass again from the cover (step 1 under reduced motion), unless paused.
  const lastSlug = useRef(slug)
  useEffect(() => {
    if (lastSlug.current === slug) return
    lastSlug.current = slug
    setAnnounce('')
    if (!userPaused.current) setPlaying(true)
    setIndex(reduced ? 1 : 0)
  }, [slug, reduced, setIndex, setPlaying])

  if (!p) return null

  const frame = Math.min(Math.max(0, index), total - 1)

  const go = (to) => {
    const i = (to + total) % total
    setPlaying(false)
    setIndex(i)
    const label = frameLabel(i, total)
    const step = i > 0 && i < total - 1 ? `: ${steps[i - 1].title}` : ''
    setAnnounce(`${label}${step}`)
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
      <div className="projector-rig">
        <ProjectorDevice />
        <div className="projector-lamp" aria-hidden="true">
          <div className="projector-beam" />
        </div>
        <div className="projector-screen" ref={wallRef}>
          <Frame key={`${slug}-${frame}`} p={p} frame={frame} total={total} steps={steps} chips={chips} />
        </div>
      </div>

      {entry.video && <VideoSlot video={entry.video} title={p.title} />}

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
      <span className="sr-only" role="status">
        {announce}
      </span>

      <figcaption className="projector-caption">{caption}</figcaption>
    </figure>
  )
}

export function Frame({ p, frame, total, steps, chips }) {
  const cls = 'projector-frame m-flip-enter projector-flip'
  if (frame === 0) {
    return (
      <div className={`${cls} projector-frame-cover`}>
        <ProjectCover project={p} />
      </div>
    )
  }
  if (frame === total - 1) {
    return (
      <div className={`${cls} projector-frame-result`}>
        <p className="projector-step-n">Result</p>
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
  const s = steps[frame - 1]
  return (
    <div className={cls}>
      <p className="projector-step-n">
        Step {frame}
      </p>
      <p className="projector-step-title">{s.title}</p>
      <p className="projector-step-body">{s.body}</p>
    </div>
  )
}

function VideoSlot({ video, title }) {
  // No autoplay, muted by default, captions when provided. Nothing ships here until a real recording exists.
  return (
    <video className="projector-video" controls preload="none" muted poster={video.poster} aria-label={`Recorded walkthrough of ${title}`}>
      <source src={video.src} />
      {video.captions && <track kind="captions" src={video.captions} srcLang="en" label="English" default />}
    </video>
  )
}
