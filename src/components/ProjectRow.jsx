import { useId, useState } from 'react'
import { Link } from 'react-router-dom'
import ProjectCard from './ProjectCard.jsx'
import { statusOf } from '../demos/registry.js'

/**
 * One compact line per project: name, role, its first result and a demo link.
 * "Details" opens the full ProjectCard underneath, so no card content is lost.
 */
export default function ProjectRow({ project: p, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen)
  const panelId = useId()
  const hasDemo = statusOf(p) !== 'upcoming'
  const metric = p.metrics?.[0]

  return (
    <li className="project-row" data-open={open || undefined}>
      <div className="project-row-line">
        <div className="project-row-name">
          <h3 className="project-row-title">
            {hasDemo ? <Link to={`/projects/${p.slug}`}>{p.title}</Link> : p.title}
          </h3>
          <span className="project-row-role">{p.role}</span>
        </div>
        {metric ? (
          <span className="metric project-row-metric">
            <strong>{metric.value}</strong> {metric.label}
          </span>
        ) : (
          <span className="project-row-metric" aria-hidden="true" />
        )}
        <div className="project-row-actions">
          {hasDemo ? (
            <Link className="btn btn-sm btn-text" to={`/projects/${p.slug}`}>
              Demo<span className="sr-only">: {p.title}</span>
            </Link>
          ) : (
            <span className="muted project-row-soon">Coming soon</span>
          )}
          <button
            type="button"
            className="btn btn-sm"
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? 'Hide' : 'Details'}
            <span className="sr-only">: {p.title}</span>
          </button>
        </div>
      </div>
      <div id={panelId} className="project-row-panel" hidden={!open}>
        {open && <ProjectCard project={p} />}
      </div>
    </li>
  )
}
