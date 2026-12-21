import { useMemo, useState } from 'react'
import { projects, years } from '../data/projects.js'
import { statusOf } from '../demos/registry.js'
import ProjectCard from './ProjectCard.jsx'
import { useReveal } from '../lib/motion.js'

const FILTERS = [
  { id: 'all', label: 'All', test: () => true },
  ...years.map((y) => ({ id: String(y), label: String(y), test: (p) => p.year === y })),
  { id: 'live', label: 'Live', test: (p) => statusOf(p) === 'live' },
  { id: 'building', label: 'Building', test: (p) => statusOf(p) === 'building' },
  // Projects with their own deployed app (projects.js `liveApp`), not just a demo on this site.
  { id: 'live-apps', label: 'Deployed apps', test: (p) => Boolean(p.liveApp) },
]

export { FILTERS }

export default function ProjectsSection() {
  const [filter, setFilter] = useState('all')
  const headRef = useReveal()

  const groups = useMemo(() => {
    const f = FILTERS.find((x) => x.id === filter) || FILTERS[0]
    const list = projects.filter(f.test)
    return years.map((y) => ({ year: y, items: list.filter((p) => p.year === y) })).filter((g) => g.items.length)
  }, [filter])

  return (
    <section id="projects" className="section" aria-labelledby="projects-h">
      <div className="container">
        <div ref={headRef} className="section-head projects-head">
          <div>
            <span className="eyebrow">Selected work</span>
            <h2 id="projects-h">Projects</h2>
            <p>Each one opens as a working demo with its system design. Start anywhere.</p>
          </div>
          <div className="tabs" role="group" aria-label="Filter projects">
            {FILTERS.map((f) => (
              <button key={f.id} type="button" className="tab" aria-pressed={filter === f.id} onClick={() => setFilter(f.id)}>
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          {groups.length === 0 && <p className="muted empty-note">Nothing here yet. Check back soon.</p>}
          {groups.map((g) => (
            <div key={g.year} className="year-group">
              <div className="year-divider">
                <span>{g.year}</span>
              </div>
              <div className="project-list">
                {g.items.map((p) => (
                  <ProjectCard key={p.slug} project={p} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
