import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '../lib/motion/index.js'

/**
 * Highlighter stroke behind a short phrase, drawn left to right when it scrolls into view.
 * Usage: <Mark>follow the policy</Mark>   optional `delay` in ms (e.g. to wait for a fade-in).
 * Styles: `.hl` in global.css. Under reduced motion (or with no IntersectionObserver) it is
 * shown fully drawn at once.
 */
export default function Mark({ children, delay = 0 }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return undefined
    if (prefersReducedMotion() || typeof IntersectionObserver === 'undefined') {
      el.classList.add('is-drawn')
      return undefined
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-drawn')
            io.unobserve(e.target)
          }
        })
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0.6 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <mark ref={ref} className="hl" style={delay ? { '--hl-delay': `${delay}ms` } : undefined}>
      {children}
    </mark>
  )
}
