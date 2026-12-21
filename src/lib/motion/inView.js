// useInView: is an element on screen? One IntersectionObserver, no scroll listener.
import { useEffect, useState } from 'react'

const hasIO = () => typeof IntersectionObserver !== 'undefined'

/**
 * @param {{ current: Element | null }} ref
 * @param {{ rootMargin?: string, threshold?: number, once?: boolean, initial?: boolean }} [opts]
 *   once:    stop observing after the first time it is in view (stays true).
 *   initial: value before the observer reports (default false). Without IntersectionObserver
 *            (SSR, tests, old browsers) the hook always returns true, so nothing waits on it.
 * @returns {boolean}
 */
export function useInView(ref, { rootMargin = '0px', threshold = 0, once = false, initial = false } = {}) {
  const [inView, setInView] = useState(() => (hasIO() ? initial : true))
  useEffect(() => {
    const el = ref?.current
    if (!el || !hasIO()) return undefined
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.some((e) => e.isIntersecting)
        setInView(hit)
        if (hit && once) io.disconnect()
      },
      { rootMargin, threshold },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [ref, rootMargin, threshold, once])
  return inView
}
