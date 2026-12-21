// usePointerParallax: a few pixels of depth that follow the mouse. Fine pointers only, rAF-throttled,
// transform only (CSS reads --px / --py, see src/components/anim/parallax.css). Never runs on touch
// or under prefers-reduced-motion; the variables then stay at 0, so every layer sits at rest.
import { useEffect } from 'react'
import { useReducedMotion } from './reduced.js'

const FINE = '(hover: hover) and (pointer: fine)'

/** True for a mouse or trackpad. False on touch, and when matchMedia is unavailable (SSR, tests). */
export function hasFinePointer() {
  try {
    return window.matchMedia(FINE).matches
  } catch {
    return false
  }
}

const clamp1 = (v) => Math.max(-1, Math.min(1, v))
const round2 = (v) => Math.round(v * 100) / 100 || 0

/** Pointer position (x, y) in a w × h viewport as offsets from the centre, each -1..1, two decimals. */
export function pointerOffset(x, y, w, h) {
  if (!w || !h) return { x: 0, y: 0 }
  return { x: round2(clamp1((x / w) * 2 - 1)), y: round2(clamp1((y / h) * 2 - 1)) }
}

/**
 * Writes --px and --py (-1..1) on ref.current as the mouse moves. Layers inside with `.a-depth`
 * (and an optional --depth) translate by --px × --depth × --par-max.
 * @param {{ current: HTMLElement | null }} ref
 * @param {{ enabled?: boolean }} [opts] enabled: false resets to rest (the colophon's local switch).
 */
export function usePointerParallax(ref, { enabled = true } = {}) {
  const reduced = useReducedMotion()
  useEffect(() => {
    const el = ref?.current
    if (!el) return undefined
    const set = (x, y) => {
      el.style.setProperty('--px', String(x))
      el.style.setProperty('--py', String(y))
    }
    if (!enabled || reduced || !hasFinePointer() || typeof requestAnimationFrame !== 'function') {
      set(0, 0)
      return undefined
    }
    let frame = 0
    let last = null
    const apply = () => {
      frame = 0
      if (!last) return
      const o = pointerOffset(last.x, last.y, window.innerWidth, window.innerHeight)
      set(o.x, o.y)
    }
    const onMove = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return
      last = { x: e.clientX, y: e.clientY }
      if (!frame) frame = requestAnimationFrame(apply)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      window.removeEventListener('pointermove', onMove)
      if (frame) cancelAnimationFrame(frame)
      set(0, 0)
    }
  }, [ref, enabled, reduced])
}
