import { useEffect, useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

const positions = new Map()

/** Scroll restoration: hash → section, back/forward → saved position, new page → top. */
export default function ScrollManager() {
  const { pathname, hash, key, state } = useLocation()
  const navType = useNavigationType()
  const keyRef = useRef(key)
  const pathRef = useRef(pathname)

  useEffect(() => {
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual'
    const save = () => positions.set(keyRef.current, window.scrollY)
    window.addEventListener('scroll', save, { passive: true })
    return () => window.removeEventListener('scroll', save)
  }, [])

  useLayoutEffect(() => {
    keyRef.current = key
    // Every page renders its own menu, so the link just used is gone and keyboard focus falls to <body>.
    // Put it on the new page's content instead.
    if (pathRef.current !== pathname) {
      pathRef.current = pathname
      if (document.activeElement === document.body) document.getElementById('main')?.focus({ preventScroll: true })
    }
    // Retries stop when the address changes, so an old section link that redirects never scrolls the new page.
    let frame = 0
    const stop = () => cancelAnimationFrame(frame)
    if (hash) {
      const id = decodeURIComponent(hash.slice(1))
      let tries = 0
      const tryScroll = () => {
        const el = document.getElementById(id)
        if (el) el.scrollIntoView({ block: 'start' })
        else if (tries++ < 30) frame = requestAnimationFrame(tryScroll)
      }
      tryScroll()
      return stop
    }
    if (navType === 'POP' && positions.has(key)) {
      const y = positions.get(key)
      let tries = 0
      // Lazy pages may not be tall enough yet; retry briefly.
      const restore = () => {
        window.scrollTo(0, y)
        if (Math.abs(window.scrollY - y) > 2 && tries++ < 30) frame = requestAnimationFrame(restore)
      }
      frame = requestAnimationFrame(restore)
      return stop
    }
    // A filter that only rewrites the address (?topic= on Projects) asks to leave the reader where they are.
    if (navType === 'REPLACE' && state?.keepScroll) {
      positions.set(key, window.scrollY)
      return undefined
    }
    window.scrollTo(0, 0)
    return undefined
  }, [pathname, hash, key, navType, state])

  return null
}
