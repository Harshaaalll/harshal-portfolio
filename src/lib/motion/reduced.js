// Reduced-motion detection. Every primitive in this library checks it; nothing animates under `reduce`.
import { useEffect, useState } from 'react'

const QUERY = '(prefers-reduced-motion: reduce)'

/** True when the visitor asked for reduced motion. False when matchMedia is unavailable (SSR, tests). */
export function prefersReducedMotion() {
  try {
    return window.matchMedia(QUERY).matches
  } catch {
    return false
  }
}

/** Same as prefersReducedMotion, but re-renders when the setting changes. */
export function useReducedMotion() {
  const [reduced, setReduced] = useState(prefersReducedMotion)
  useEffect(() => {
    let mq
    try {
      mq = window.matchMedia(QUERY)
    } catch {
      return undefined
    }
    const onChange = () => setReduced(mq.matches)
    mq.addEventListener?.('change', onChange)
    return () => mq.removeEventListener?.('change', onChange)
  }, [])
  return reduced
}
