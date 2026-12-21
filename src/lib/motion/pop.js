// usePopIn: a sticker pops in (scale + slight turn) once, the first time it scrolls into view.
// Progressive enhancement: the element is visible by default. JS adds `.is-armed` (hidden, waiting)
// only when IntersectionObserver exists and motion is allowed, then `.is-in` plays the pop.
// Styles: src/components/anim/sticker.css.
import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from './reduced.js'

/**
 * @param {{ enabled?: boolean, rootMargin?: string, threshold?: number }} [opts]
 * @returns {{ current: Element | null }} ref for the element that pops
 */
export function usePopIn({ enabled = true, rootMargin = '0px 0px -8% 0px', threshold = 0.5 } = {}) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    if (!enabled || prefersReducedMotion() || typeof IntersectionObserver === 'undefined') {
      el.classList.remove('is-armed')
      el.classList.add('is-in')
      return undefined
    }
    el.classList.remove('is-in')
    el.classList.add('is-armed')
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          el.classList.add('is-in')
          io.disconnect()
        }
      },
      { rootMargin, threshold },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [enabled, rootMargin, threshold])
  return ref
}
