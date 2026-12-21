// Start here (F1): the four flagship projects first, each with result chips and one-click links.
// The right column (the projector) comes in through the `stage` render prop, so this file never
// imports reel code. Numbers come from projects.js via featured.js; nothing is retyped.
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { featuredProjects } from '../../data/featured.js'
import { statusOf } from '../../demos/registry.js'
import { stagger } from '../../lib/motion/index.js'
import './StartHere.css'

export const WORK_NOTE = 'Re-created on public/fictional data; the original ran on internal data.'

function NewTab({ href, children, hint = ' (opens in a new tab)' }) {
  return (
    <a className="start-link" href={href} target="_blank" rel="noopener noreferrer">
      {children} <span aria-hidden="true">↗</span>
      <span className="sr-only">{hint}</span>
    </a>
  )
}

export default function StartHere({ stage }) {
  const items = featuredProjects()
  const [selected, setSelected] = useState(items[0]?.slug)
  if (!items.length) return null

  return (
    <section id="start" className="section section-tight start-here" aria-labelledby="start-h">
      <div className="container">
        <div className="section-head">
          <h2 id="start-h">Start here</h2>
          <p>Four projects to try first. Each opens as a working demo with its system design.</p>
        </div>

        <div className={stage ? 'start-grid has-stage' : 'start-grid'}>
          <ol className="start-list m-stagger">
            {items.map(({ slug, project: p, metrics }, i) => {
              const hasDemo = statusOf(p) !== 'upcoming'
              const isSel = stage && slug === selected
              return (
                <li key={slug} className={isSel ? 'start-row m-scroll-rise is-selected' : 'start-row m-scroll-rise'} style={stagger(i, 40)}>
                  <h3 className="start-title">{p.title}</h3>
                  <p className="start-role">{p.role}</p>
                  {p.origin === 'work' && <p className="project-note start-note">{WORK_NOTE}</p>}
                  {metrics.length > 0 && (
                    <ul className="start-metrics" aria-label={`${p.title} results`}>
                      {metrics.map((m) => (
                        <li key={m.label} className="metric">
                          <strong className="metric-value">{m.value}</strong> {m.label}
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="start-actions">
                    {hasDemo && (
                      <Link className="btn btn-sm btn-primary" to={`/projects/${slug}`}>
                        Run the demo<span className="sr-only">: {p.title}</span>
                      </Link>
                    )}
                    {stage && (
                      <button
                        type="button"
                        className="start-link start-preview"
                        aria-pressed={isSel ? 'true' : 'false'}
                        aria-controls="projector-stage"
                        onClick={() => setSelected(slug)}
                      >
                        Preview<span className="sr-only"> {p.title}</span>
                      </button>
                    )}
                    {hasDemo && (
                      <Link className="start-link" to={`/projects/${slug}/system-design`}>
                        System design<span className="sr-only">: {p.title}</span>
                      </Link>
                    )}
                    {p.liveApp && <NewTab href={p.liveApp}>Open live app</NewTab>}
                    {p.repo && <NewTab href={p.repo} hint=" (opens GitHub in a new tab)">Code</NewTab>}
                  </div>
                </li>
              )
            })}
          </ol>
          {stage && <div className="start-stage">{stage(selected)}</div>}
        </div>
      </div>
    </section>
  )
}
