import { Link } from 'react-router-dom'
import { StatusPill } from './badges.jsx'
import ProjectCover from './ProjectCover.jsx'
import { statusOf } from '../demos/registry.js'
import { accentVar } from '../lib/links.js'
import { useReveal } from '../lib/motion.js'

export default function ProjectCard({ project: p }) {
  const ref = useReveal()
  const status = statusOf(p)
  const hasDemo = status !== 'upcoming'
  const titleId = `proj-${p.slug}`

  return (
    <article ref={ref} className="project-card card" style={{ '--stripe': accentVar(p.accent) }} aria-labelledby={titleId}>
      <div className="project-text">
        <div className="project-meta">
          <span className="eyebrow">{p.category}</span>
          <StatusPill status={status} />
        </div>
        <h3 id={titleId} className="project-title">
          {hasDemo ? <Link to={`/projects/${p.slug}`}>{p.title}</Link> : p.title}
        </h3>
        <p className="project-role">
          <span className="project-role-name">{p.role}</span>
          <span className="project-dates">{p.dates}</span>
        </p>
        <p className="project-summary">{p.summary}</p>

        {p.tags?.length > 0 && (
          <ul className="chip-row" aria-label="Topics">
            {p.tags.map((t) => (
              <li key={t} className="chip">{t}</li>
            ))}
          </ul>
        )}

        {p.metrics?.length > 0 && (
          <ul className="chip-row" aria-label="Results">
            {p.metrics.map((m) => (
              <li key={m.label} className="metric">
                <strong>{m.value}</strong> {m.label}
              </li>
            ))}
          </ul>
        )}

        {p.origin === 'work' && (
          <p className="project-note">Re-created on public/fictional data; the original ran on internal data.</p>
        )}

        <div className="project-links">
          {/* One filled button per card; the rest are outline or text actions. */}
          {hasDemo && (
            <Link className="btn btn-sm btn-primary" to={`/projects/${p.slug}`}>
              Launch demo
            </Link>
          )}
          {hasDemo && (
            <Link className="btn btn-sm" to={`/projects/${p.slug}/system-design`}>
              System design
            </Link>
          )}
          {p.liveApp && (
            <a className="btn btn-sm btn-text" href={p.liveApp} target="_blank" rel="noopener noreferrer">
              Open live app <span aria-hidden="true">↗</span>
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          )}
          {p.repo && (
            <a className="btn btn-sm btn-text" href={p.repo} target="_blank" rel="noopener noreferrer">
              Code <span aria-hidden="true">↗</span>
              <span className="sr-only"> (GitHub, opens in a new tab)</span>
            </a>
          )}
        </div>
      </div>
      <ProjectCover project={p} />
    </article>
  )
}
