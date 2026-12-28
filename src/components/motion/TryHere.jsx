// Phones only: small working cards near the top of Home, one per project, so a recruiter can try the
// work without leaving the page. Wider screens keep Home as it was and never download the cards.
import { Suspense, lazy, useSyncExternalStore } from 'react'
import './TryHere.css'

const QUERY = '(max-width: 640px)'
const TryCards = lazy(() => import('./TryCards.jsx'))

const watch = (onChange) => {
  const mq = window.matchMedia(QUERY)
  mq.addEventListener('change', onChange)
  return () => mq.removeEventListener('change', onChange)
}

export default function TryHere() {
  const phone = useSyncExternalStore(watch, () => window.matchMedia(QUERY).matches, () => false)
  if (!phone) return null
  return (
    <section id="try" className="section section-tight try-here" aria-labelledby="try-h">
      <div className="container">
        <h2 id="try-h">Try my work here</h2>
        <Suspense fallback={<div className="try-space" />}>
          <TryCards />
        </Suspense>
      </div>
    </section>
  )
}
