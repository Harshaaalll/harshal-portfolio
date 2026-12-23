import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FIELDS } from '../TerminalCard.jsx'
import { featuredProjects } from '../../data/featured.js'
import { useTheme, switchTheme } from '../../lib/theme.js'
import { check3D } from './capable.js'
import { HOTSPOTS, hotspotHint, hotspotLabel, resolveAction } from './hotspots.js'
import './desk.css'

// Slides the projector cycles through: the Start here flagships in featured.js order, each with the first
// metric featured.js picks for it. Titles and numbers are read from projects.js, never retyped.
export function deskSlides() {
  return featuredProjects().map(({ slug, project, metrics }) => ({
    slug,
    title: project.title,
    metric: metrics[0] ? { value: metrics[0].value, label: metrics[0].label } : null,
  }))
}

const fieldValue = (key) => FIELDS.find(([k]) => k === key)?.[1] ?? ''

/** What the canvas says to screen readers: the desk, the project on the wall, and who this is. */
export function deskLabel(slideTitle) {
  const who = `${fieldValue('name')}, ${fieldValue('role')}`
  const wall = slideTitle ? `a projector showing ${slideTitle} on the wall` : 'a projector'
  return `A 3D desk: a laptop with the profile of ${who}, rulebooks, a headset, a lamp and ${wall}.`
}

const SLOW_FRAME_MS = 40 // a frame still takes longer than 40 ms to draw at the lower resolution: keep the 2D hero

/**
 * The hero's right column. Renders the 2D card (children) for everyone; on capable desktops it loads
 * three.js in the background, draws the 3D desk over the same box and fades the 2D card out.
 * The 2D card stays in the DOM (transparent) so its screen-reader text and the box size are kept.
 */
export default function DeskHero({ children }) {
  const canvasRef = useRef(null)
  const stageRef = useRef(null)
  const sceneRef = useRef(null)
  const [mode, setMode] = useState('flat') // flat | loading | 3d
  const [reason, setReason] = useState('') // why this mode, shown as data-reason for checking
  const [tip, setTip] = useState(null)
  const [slide, setSlide] = useState(null)
  const [theme] = useTheme()
  const themeRef = useRef(theme)
  themeRef.current = theme
  const navigate = useNavigate()

  const run = (id, current) => {
    const action = resolveAction(id, current?.slug)
    if (!action) return
    if (action.type === 'demo') navigate(`/projects/${action.slug}`)
    else if (action.type === 'scroll') document.getElementById(action.target)?.scrollIntoView({ behavior: 'smooth' })
    else if (action.type === 'theme') switchTheme(themeRef.current === 'dark' ? 'light' : 'dark')
  }
  const runRef = useRef(run)
  runRef.current = run

  useEffect(() => {
    const gate = check3D()
    if (!gate.ok) {
      setReason(gate.reason)
      return undefined
    }
    // ?3d=on (for checking the scene) skips the speed check; everyone else must pass it.
    const skipBenchmark = gate.reason === 'forced on'
    let cancelled = false
    setMode('loading')
    import('./deskScene.js')
      .then(async ({ createDeskScene }) => {
        if (cancelled || !canvasRef.current) return
        const scene = createDeskScene(canvasRef.current, {
          theme: themeRef.current,
          terminal: FIELDS,
          slides: deskSlides(),
          onHover: (id, cx, cy) => {
            const r = stageRef.current?.getBoundingClientRect()
            if (!id || !r) return setTip(null)
            const x = cx - r.left
            // Near the right edge the label opens to the left of the pointer, so it never leaves the page.
            setTip({ id, x, y: cy - r.top, left: x > r.width * 0.55 })
          },
          onSelect: (id, current) => runRef.current(id, current),
          onSlide: setSlide,
        })
        sceneRef.current = scene
        let ms = skipBenchmark ? 0 : scene.benchmark()
        if (ms > SLOW_FRAME_MS) {
          scene.lowerResolution()
          ms = scene.benchmark()
        }
        if (cancelled) return
        setReason(`${gate.reason}, ${ms.toFixed(1)} ms a frame`)
        if (ms > SLOW_FRAME_MS) {
          scene.dispose()
          sceneRef.current = null
          setMode('flat')
          return
        }
        setMode('3d')
        scene.intro()
      })
      .catch((err) => {
        if (cancelled) return
        setReason(`error: ${err?.message || err}`)
        setMode('flat')
      })
    return () => {
      cancelled = true
      sceneRef.current?.dispose()
      sceneRef.current = null
    }
  }, [])

  useEffect(() => {
    sceneRef.current?.setTheme(theme)
  }, [theme])

  const is3d = mode === '3d'
  return (
    <div ref={stageRef} className={`desk-stage${is3d ? ' is-3d' : ''}`} data-mode={mode} data-reason={reason || undefined}>
      {/* A still of the same desk (public/hero, captured from this scene in each theme). Phones, slower
          laptops and reduced-motion visitors see it in place of the card; on capable desktops it holds the
          spot while three.js loads, then the live canvas fades in over it. Decorative: the card below keeps
          the screen-reader text. */}
      <div className="desk-poster" aria-hidden="true">
        {['dark', 'light'].map((t) => (
          <img
            key={t}
            className={`desk-poster-${t}`}
            src={`/hero/desk-${t}-640.webp`}
            srcSet={`/hero/desk-${t}-640.webp 640w, /hero/desk-${t}-1100.webp 1100w`}
            sizes="(max-width: 900px) 92vw, 540px"
            width="1100"
            height="1182"
            alt=""
            loading="lazy"
            decoding="async"
            fetchPriority="low"
          />
        ))}
      </div>
      <div className="desk-flat" aria-hidden={is3d || undefined}>
        {children}
      </div>
      {mode !== 'flat' && (
        <>
          <canvas
            ref={canvasRef}
            className="desk-canvas"
            role={is3d ? 'img' : undefined}
            aria-label={is3d ? deskLabel(slide?.title) : undefined}
            aria-hidden={is3d ? undefined : 'true'}
          />
          {is3d && tip && (
            <span className={`desk-tip${tip.left ? ' is-left' : ''}`} style={{ left: tip.x, top: tip.y }} aria-hidden="true">
              {hotspotHint(tip.id, slide?.title)}
            </span>
          )}
          {is3d && (
            <ul className="desk-keys" aria-label="Things on the desk">
              {HOTSPOTS.map((h) => (
                <li key={h.id}>
                  <button
                    type="button"
                    onFocus={() => sceneRef.current?.focus(h.id)}
                    onBlur={() => sceneRef.current?.focus(null)}
                    onClick={() => sceneRef.current?.select(h.id)}
                  >
                    {hotspotLabel(h.id, slide?.title)}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </div>
  )
}
