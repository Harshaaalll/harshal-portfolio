import { useEffect, useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

const positions = new Map()

/** Scroll restoration: hash → section, back/forward → saved position, new page → top. */
export default function ScrollManager() {
  const { pathname, hash, key } = useLocation()
  const navType = useNavigationType()
  const keyRef = useRef(key)

  useEffect(() => {
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual'
    const save = () => positions.set(keyRef.current, window.scrollY)
    window.addEventListener('scroll', save, { passive: true })
    return () => window.removeEventListener('scroll', save)
  }, [])

  useLayoutEffect(() => {
    keyRef.current = key
    if (hash) {
      const id = decodeURIComponent(hash.slice(1))
      let tries = 0
      const tryScroll = () => {
        const el = document.getElementById(id)
        if (el) el.scrollIntoView({ block: 'start' })
        else if (tries++ < 30) requestAnimationFrame(tryScroll)
      }
      tryScroll()
      return
    }
    if (navType === 'POP' && positions.has(key)) {
      const y = positions.get(key)
      let tries = 0
      // Lazy pages may not be tall enough yet; retry briefly.
      const restore = () => {
        window.scrollTo(0, y)
        if (Math.abs(window.scrollY - y) > 2 && tries++ < 30) requestAnimationFrame(restore)
      }
      requestAnimationFrame(restore)
      return
    }
    window.scrollTo(0, 0)
  }, [pathname, hash, key, navType])

  return null
}
