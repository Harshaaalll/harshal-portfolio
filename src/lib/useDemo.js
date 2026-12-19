import { useEffect, useState } from 'react'
import { demoSlugs, loadDemo } from '../demos/registry.js'

/** { state: 'loading' | 'ready' | 'missing' | 'error', mod, error } for a slug's demo module. */
export function useDemo(slug) {
  const [res, setRes] = useState(() => ({ slug, state: demoSlugs.has(slug) ? 'loading' : 'missing', mod: null }))

  useEffect(() => {
    let alive = true
    if (!demoSlugs.has(slug)) {
      setRes({ slug, state: 'missing', mod: null })
      return undefined
    }
    setRes({ slug, state: 'loading', mod: null })
    loadDemo(slug)
      .then((mod) => alive && setRes({ slug, state: mod ? 'ready' : 'missing', mod }))
      .catch((error) => alive && setRes({ slug, state: 'error', mod: null, error }))
    return () => {
      alive = false
    }
  }, [slug])

  // Ignore a result that belongs to the previous slug during a route change.
  if (res.slug !== slug) return { state: demoSlugs.has(slug) ? 'loading' : 'missing', mod: null }
  return res
}
