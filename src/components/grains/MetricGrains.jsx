// A band of grains that forms the selected flagship's first result ("49", "15/15", ...) and re-forms when the
// selection changes; the pointer pushes the grains aside. Grain motion adapted from the Stoop website.
// Capable desktops only (check3D, WebGL 2, no reduced motion). Everyone else gets an empty, zero-height box,
// so the page reads as it did; the real number and label stay as text in the card either way.
// The engine (grainsEngine.js + shapes.js) is a separate chunk, loaded only when Start here is near.
import { useEffect, useRef, useState } from 'react'
import { check3D } from '../three/capable.js'

const COUNT = 7000
const SLOW_FRAME_MS = 40

/** Who gets the grains: the 3D gate, plus WebGL 2 itself (check3D also accepts WebGL 1). */
export function grainsGate(w = typeof window === 'undefined' ? undefined : window) {
  const gate = check3D(w)
  if (!gate.ok) return gate
  let gl = null
  try {
    gl = w.document.createElement('canvas').getContext('webgl2')
  } catch {
    gl = null
  }
  if (!gl) return { ok: false, reason: 'no WebGL 2' }
  gl.getExtension('WEBGL_lose_context')?.loseContext()
  return gate
}

/** The site's colours, read from its tokens (so both themes stay in step). */
function readColors(toVec3) {
  const css = getComputedStyle(document.documentElement)
  const get = (name, fallback) => toVec3(css.getPropertyValue(name)) || fallback
  return {
    ink: get('--text', [0.5, 0.5, 0.5]),
    muted: get('--muted', [0.5, 0.5, 0.5]),
    accent: get('--accent', [0.5, 0.5, 0.5]),
    page: get('--bg', [1, 1, 1]),
  }
}

/**
 * @param {{ value?: string, label?: string }} props the metric to show, straight from featured.js
 */
export default function MetricGrains({ value, label }) {
  const hostRef = useRef(null)
  const canvasRef = useRef(null)
  const engineRef = useRef(null)
  const libRef = useRef(null)
  const valueRef = useRef(value)
  valueRef.current = value
  const [armed, setArmed] = useState(false) // near the viewport and passed the gate: mount the canvas
  const [on, setOn] = useState(false) // engine running and fast enough
  const [reason, setReason] = useState('')

  // The gate, then wait until Start here is about to scroll in.
  useEffect(() => {
    const host = hostRef.current
    if (!host) return undefined
    const gate = grainsGate()
    if (!gate.ok || typeof IntersectionObserver !== 'function') {
      setReason(gate.ok ? 'no IntersectionObserver' : gate.reason)
      return undefined
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return
        io.disconnect()
        setReason(gate.reason)
        setArmed(true)
      },
      { rootMargin: '300px 0px' },
    )
    io.observe(host)
    return () => io.disconnect()
  }, [])

  // Load the engine, check it is fast enough, and keep it in step with theme, visibility and motion settings.
  useEffect(() => {
    if (!armed) return undefined
    let cancelled = false
    let cleanup = () => {}
    const off = (why) => {
      engineRef.current?.dispose()
      engineRef.current = null
      setOn(false)
      setArmed(false)
      setReason(why)
    }
    import('./grainsEngine.js')
      .then((lib) => {
        if (cancelled || !canvasRef.current) return
        libRef.current = lib
        const canvas = canvasRef.current
        const engine = lib.startGrains(canvas, {
          count: COUNT,
          colors: readColors(lib.cssColorToVec3),
          onLost: () => off('context lost'),
        })
        engineRef.current = engine
        const forced = check3D().reason === 'forced on'
        let ms = forced ? 0 : engine.benchmark()
        if (ms > SLOW_FRAME_MS) {
          engine.lowerResolution()
          ms = engine.benchmark()
        }
        if (ms > SLOW_FRAME_MS) return off(`slow: ${ms.toFixed(1)} ms a frame`)
        setReason((r) => `${r}, ${ms.toFixed(1)} ms a frame`)

        // Theme: re-read the tokens whenever <html data-theme> changes.
        const themeWatch = new MutationObserver(() => engine.setColors(readColors(lib.cssColorToVec3)))
        themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] })
        // Off screen: no frames at all.
        const seen = new IntersectionObserver((entries) => engine.setVisible(entries.some((e) => e.isIntersecting)))
        seen.observe(canvas)
        // Reduced motion switched on later: back to text.
        const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
        const onMotion = () => motion.matches && off('reduced motion')
        motion.addEventListener?.('change', onMotion)
        // The pointer pushes grains: canvas-relative, -1 to 1 across and up.
        const onMove = (e) => {
          if (e.pointerType !== 'mouse') return
          const r = canvas.getBoundingClientRect()
          engine.touch([((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2])
        }
        const onLeave = () => engine.touch(null)
        canvas.addEventListener('pointermove', onMove)
        canvas.addEventListener('pointerleave', onLeave)
        cleanup = () => {
          themeWatch.disconnect()
          seen.disconnect()
          motion.removeEventListener?.('change', onMotion)
          canvas.removeEventListener('pointermove', onMove)
          canvas.removeEventListener('pointerleave', onLeave)
        }
        setOn(true)
      })
      .catch((err) => {
        if (!cancelled) off(`error: ${err?.message || err}`)
      })
    return () => {
      cancelled = true
      cleanup()
      engineRef.current?.dispose()
      engineRef.current = null
    }
  }, [armed])

  // Form the figure for the selected card; a newer pick wins over a figure still being drawn.
  const shapes = useRef(new Map())
  useEffect(() => {
    const lib = libRef.current
    const engine = engineRef.current
    if (!on || !lib || !engine || !value) return
    const family = getComputedStyle(document.documentElement).getPropertyValue('--font-sans').trim()
    const cached = shapes.current.get(value)
    const made = cached ? Promise.resolve(cached) : lib.figure(COUNT, value, { family })
    made.then((shape) => {
      shapes.current.set(value, shape)
      if (valueRef.current === value && engineRef.current === engine) engine.show(shape)
    }).catch(() => {})
  }, [on, value])

  return (
    <div ref={hostRef} className={`metric-grains${armed ? ' is-armed' : ''}${on ? ' is-on' : ''}`} data-reason={reason || undefined}>
      {armed && <canvas ref={canvasRef} className="metric-grains-canvas" aria-hidden="true" />}
      {on && label && (
        <p className="metric-grains-label">
          <span className="sr-only">{value} </span>
          {label}
        </p>
      )}
    </div>
  )
}
