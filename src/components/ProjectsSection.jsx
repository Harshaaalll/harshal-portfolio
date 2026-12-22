import { Fragment, useId, useMemo, useState } from 'react'
import { projects, years } from '../data/projects.js'
import { featured } from '../data/featured.js'
import { statusOf } from '../demos/registry.js'
import ProjectRow from './ProjectRow.jsx'
import { useReveal } from '../lib/motion.js'

const FILTERS = [
  { id: 'all', label: 'All', test: () => true },
  ...years.map((y) => ({ id: String(y), label: String(y), test: (p) => p.year === y })),
  { id: 'live', label: 'Live', test: (p) => statusOf(p) === 'live' },
  { id: 'building', label: 'Building', test: (p) => statusOf(p) === 'building' },
  // Projects with their own deployed app (projects.js `liveApp`), not just a demo on this site.
  { id: 'live-apps', label: 'Deployed apps', test: (p) => Boolean(p.liveApp) },
]

// Shown elsewhere on the page, so never listed twice: Start here owns the flagships, and the
// Standard Chartered row in Experience links to the clause finder.
const ELSEWHERE = new Set([...featured.map((f) => f.slug), 'lma-clause'])
const isYear = (f) => /^\d{4}$/.test(f.id)
// Years shown open; older years sit behind one disclosure.
const OPEN_YEARS = new Set([2026, 2025])

/** The projects this section lists: not featured, not shown in Experience, not unbuilt. */
export const moreWork = (list = projects) => list.filter((p) => !ELSEWHERE.has(p.slug) && statusOf(p) !== 'upcoming')

export { FILTERS }

export default function ProjectsSection() {
  const [filter, setFilter] = useState('all')
  const [earlierOpen, setEarlierOpen] = useState(false)
  const headRef = useReveal()
  const earlierId = useId()

  const pool = useMemo(() => moreWork(), [])
  // Only offer filters that match something in this list.
  const filters = useMemo(() => FILTERS.filter((f) => f.id === 'all' || pool.some(f.test)), [pool])

  const groups = useMemo(() => {
    const f = FILTERS.find((x) => x.id === filter) || FILTERS[0]
    const list = pool.filter(f.test)
    return years.map((y) => ({ year: y, items: list.filter((p) => p.year === y) })).filter((g) => g.items.length)
  }, [filter, pool])

  const open = groups.filter((g) => OPEN_YEARS.has(g.year) || filter === String(g.year))
  const earlier = groups.filter((g) => !open.includes(g))
  const earlierCount = earlier.reduce((n, g) => n + g.items.length, 0)

  const yearGroup = (g) => (
    <div key={g.year} className="year-group">
      <div className="year-divider">
        <span>{g.year}</span>
      </div>
      <ul className="project-rows">
        {g.items.map((p) => (
          <ProjectRow key={p.slug} project={p} />
        ))}
      </ul>
    </div>
  )

  return (
    <section id="projects" className="section more-work" aria-labelledby="projects-h">
      <div className="container">
        <div ref={headRef} className="section-head projects-head">
          <div>
            <h2 id="projects-h">More work</h2>
            <p>One line each. Open Details for the full card, or go straight to the demo.</p>
          </div>
          <div className="tabs" role="group" aria-label="Filter projects">
            {filters.map((f, i) => (
              <Fragment key={f.id}>
                {/* A hairline between the year filters and the first filter of another kind (Live). */}
                {i > 0 && isYear(filters[i - 1]) && !isYear(f) && <span className="tabs-sep" aria-hidden="true" />}
                <button type="button" className="tab" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
                  {f.label}
                </button>
              </Fragment>
            ))}
          </div>
        </div>

        <div>
          {groups.length === 0 && <p className="muted empty-note">Nothing matches this filter.</p>}
          {open.map(yearGroup)}
          {earlierCount > 0 && (
            <div className="earlier">
              <button
                type="button"
                className="btn btn-sm earlier-toggle"
                aria-expanded={earlierOpen}
                aria-controls={earlierId}
                onClick={() => setEarlierOpen((o) => !o)}
              >
                {earlierOpen
                  ? `Hide ${earlierCount} earlier ${earlierCount === 1 ? 'project' : 'projects'}`
                  : `Show ${earlierCount} earlier ${earlierCount === 1 ? 'project' : 'projects'}`}
              </button>
              {/* Kept in the DOM so it can open with a height and opacity transition; inert while closed. */}
              <div id={earlierId} className="earlier-panel" data-open={earlierOpen || undefined} inert={!earlierOpen}>
                <div className="earlier-inner">{earlier.map(yearGroup)}</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
