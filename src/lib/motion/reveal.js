// Reveal on scroll: fade + 12px rise, once. Styles: `.reveal` in global.css (`.m-rise` in motion.css tunes it).
import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from './reduced.js'

/** Returns a ref; the element gets `.reveal` styling and `.is-visible` once it scrolls into view. */
export function useReveal() {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    el.classList.add('reveal')
    if (prefersReducedMotion() || typeof IntersectionObserver === 'undefined') {
      el.classList.add('is-visible')
      return undefined
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-visible')
            io.unobserve(e.target)
          }
        })
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return ref
}
