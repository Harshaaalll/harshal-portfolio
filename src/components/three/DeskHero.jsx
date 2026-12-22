import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FIELDS } from '../TerminalCard.jsx'
import { featuredProjects } from '../../data/featured.js'
import { useTheme, switchTheme } from '../../lib/theme.js'
import { check3D } from './capable.js'
import { HOTSPOTS, hotspotLabel, resolveAction } from './hotspots.js'
import './desk.css'

// Slides the projector shows: the Start here flagships, with text already on the site.
export function deskSlides() {
  return featuredProjects().map(({ slug, project, metrics }) => ({
    slug,
    title: project.title,
    role: project.role,
    metric: metrics[0] ? `${metrics[0].value} ${metrics[0].label}` : '',
  }))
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
      <div className="desk-flat" aria-hidden={is3d || undefined}>
        {children}
      </div>
      {mode !== 'flat' && (
        <>
          <canvas ref={canvasRef} className="desk-canvas" aria-hidden="true" />
          {is3d && tip && (
            <span className={`desk-tip${tip.left ? ' is-left' : ''}`} style={{ left: tip.x, top: tip.y }} aria-hidden="true">
              {hotspotLabel(tip.id, slide?.title)}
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
