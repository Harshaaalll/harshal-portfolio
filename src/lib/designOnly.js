import { useEffect, useState } from 'react'

/**
 * Design-only modules (docs/SYSTEM_DESIGN_SPEC.md §6): a project with a write-up but no browser
 * demo (e.g. Negotiation Gate) ships `src/designs/<slug>.js` default-exporting a `design` object.
 * It gets a System design page; it does not make the project "live".
 */
const modules = import.meta.glob('../designs/*.js')
const loaders = Object.fromEntries(Object.entries(modules).map(([p, load]) => [p.split('/').pop().replace(/\.js$/, ''), load]))

export const designOnlySlugs = new Set(Object.keys(loaders))

/** { state: 'idle' | 'loading' | 'ready' | 'missing' | 'error', design } */
export function useDesignOnly(slug, enabled) {
  const [res, setRes] = useState({ slug, state: 'idle', design: null })
  useEffect(() => {
    let alive = true
    if (!enabled) return undefined
    if (!loaders[slug]) {
      setRes({ slug, state: 'missing', design: null })
      return undefined
    }
    setRes({ slug, state: 'loading', design: null })
    loaders[slug]()
      .then((m) => alive && setRes({ slug, state: 'ready', design: m.default ?? m.design }))
      .catch(() => alive && setRes({ slug, state: 'error', design: null }))
    return () => {
      alive = false
    }
  }, [slug, enabled])
  if (!enabled) return { state: 'idle', design: null }
  if (res.slug !== slug || res.state === 'idle') return { state: loaders[slug] ? 'loading' : 'missing', design: null }
  return res
}
