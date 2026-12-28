import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { canonicalFor } from '../lib/pages.js'

/** Points the canonical link at the page being viewed, so each page can be found in search on its own. */
export default function Canonical() {
  const { pathname } = useLocation()
  useEffect(() => {
    document.querySelector('link[rel="canonical"]')?.setAttribute('href', canonicalFor(pathname))
  }, [pathname])
  return null
}
