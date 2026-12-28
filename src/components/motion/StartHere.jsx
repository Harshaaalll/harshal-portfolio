// Start here (F1): the four flagship projects first, production work on top, each with its results,
// one primary action and a quiet row of secondary links. Hovering, focusing or clicking a card picks
// what the projector shows. The right column (the projector) comes in through the `stage` render prop,
// so this file never imports reel code. Numbers come from projects.js via featured.js; nothing is retyped.
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { featuredProjects } from '../../data/featured.js'
import { proofLines } from '../../data/proofLines.js'
import { statusOf } from '../../demos/registry.js'
import { CoverLink } from '../ProjectCover.jsx'
import { stagger } from '../../lib/motion/index.js'
import './StartHere.css'

export const WORK_NOTE = 'Re-created on public/fictional data; the original ran on internal data.'

/**
 * The origin line for work projects, read from the project's own summary ("Built at <employer>: ...").
 * A production system re-created on fictional data says so plainly; any other work project keeps WORK_NOTE.
 */
export function originLine(p) {
  if (p.origin !== 'work') return null
  const at = p.summary?.match(/^Built at ([^:,.]+)/)?.[1]
  if (at && /\bproduction\b/.test(p.summary) && /\bfictional\b/.test(p.summary)) {
    return `Built at ${at}, in production; re-created here on fictional data`
  }
  return WORK_NOTE
}

export function NewTab({ href, children, hint = ' (opens in a new tab)' }) {
  return (
    <a className="start-link" href={href} target="_blank" rel="noopener noreferrer">
      {children} <span aria-hidden="true">↗</span>
      <span className="sr-only">{hint}</span>
    </a>
  )
}

/**
 * On Projects: with the projector (`stage`), the page head doing the talking (`intro={false}`).
 * On Home: two columns of cards, each with its picture, and a link to every project (`more`).
 */
export default function StartHere({ stage, intro = true, more = false }) {
  const items = featuredProjects()
  const [selected, setSelected] = useState(items[0]?.slug)
  if (!items.length) return null

  return (
    <section id="start" className="section section-tight start-here" aria-labelledby="start-h">
      <div className="container">
        <div className="section-head">
          <h2 id="start-h">Start here</h2>
          {intro && <p>Four projects to try first. Each opens as a working demo with its system design.</p>}
        </div>

        <div className={stage ? 'start-grid has-stage' : 'start-grid'}>
          <ol className="start-list m-stagger">
            {items.map(({ slug, project: p, metrics }, i) => {
              const hasDemo = statusOf(p) !== 'upcoming'
              const isSel = stage && slug === selected
              const origin = originLine(p)
              // Pointer, focus and click all pick this card for the projector (focus covers keyboard users).
              const pick = stage ? () => setSelected(slug) : undefined
              return (
                <li
                  key={slug}
                  className={isSel ? 'start-row m-scroll-rise is-selected' : 'start-row m-scroll-rise'}
                  style={stagger(i, 40)}
                  onMouseEnter={pick}
                  onFocus={pick}
                  onClick={pick}
                >
                  {!stage && hasDemo && <CoverLink project={p} />}
                  <h3 className="start-title">{p.title}</h3>
                  {origin && <p className="start-origin">{origin}</p>}
                  <p className="start-role">{p.role}</p>
                  {metrics.length > 0 && (
                    <ul className="start-metrics" aria-label={`${p.title} results`}>
                      {metrics.map((m) => (
                        <li key={m.label} className="metric">
                          <strong className="metric-value">{m.value}</strong> {m.label}
                        </li>
                      ))}
                    </ul>
                  )}
                  {proofLines[slug] && <p className="start-proof"><code>{proofLines[slug]}</code></p>}
                  <div className="start-actions">
                    {hasDemo && (
                      <Link className="btn btn-sm btn-primary" to={`/projects/${slug}`}>
                        Run the demo<span className="sr-only">: {p.title}</span>
                      </Link>
                    )}
                    <span className="start-more">
                      {hasDemo && (
                        <Link className="start-link" to={`/projects/${slug}/system-design`}>
                          System design<span className="sr-only">: {p.title}</span>
                        </Link>
                      )}
                      {p.repo && <NewTab href={p.repo} hint=" (opens GitHub in a new tab)">Code</NewTab>}
                      {p.liveApp && <NewTab href={p.liveApp}>Live app</NewTab>}
                    </span>
                  </div>
                </li>
              )
            })}
          </ol>
          {stage && <div className="start-stage">{stage(selected)}</div>}
        </div>
        {more && <Link className="more-link" to="/projects">All projects</Link>}
      </div>
    </section>
  )
}
