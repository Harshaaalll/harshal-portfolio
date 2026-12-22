import { useId, useState } from 'react'
import { Link } from 'react-router-dom'
import ProjectCard from './ProjectCard.jsx'
import { statusOf } from '../demos/registry.js'

/**
 * One compact line per project: name, then role and its first result on one line, and a demo link.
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
          <p className="project-row-sub">
            <span className="project-row-role">{p.role}</span>
            {metric && (
              <span className="metric project-row-metric">
                <strong>{metric.value}</strong> {metric.label}
              </span>
            )}
          </p>
        </div>
        <div className="project-row-actions">
          {hasDemo && (
            <Link className="btn btn-sm" to={`/projects/${p.slug}`}>
              Demo<span className="sr-only">: {p.title}</span>
            </Link>
          )}
          <button
            type="button"
            className="btn btn-sm btn-text"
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
