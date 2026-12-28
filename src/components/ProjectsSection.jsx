import { Link, useSearchParams } from 'react-router-dom'
import { featuredProjects } from '../data/featured.js'
import { projectBySlug } from '../data/projects.js'
import { topics } from '../data/topics.js'
import ProjectCover from './ProjectCover.jsx'
import { NewTab, originLine } from './motion/StartHere.jsx'
import './ProjectsSection.css'

// The flagships lead with the result featured.js picks; the others with their first one.
const flagships = new Map(featuredProjects().map((f) => [f.slug, f.metrics[0]]))
const ORDER = [...flagships.keys(), ...topics.flatMap((t) => t.slugs).filter((s) => !flagships.has(s))]

/** The projects under a topic id, flagships first. An unknown or missing id means all of them. */
export function projectsFor(id) {
  const topic = topics.find((t) => t.id === id)
  return ORDER.filter((s) => !topic || topic.slugs.includes(s)).map((s) => projectBySlug[s])
}

const TABS = [{ id: null, label: 'All' }, ...topics].map((t) => ({ ...t, count: projectsFor(t.id).length }))

function ProjectTile({ project: p }) {
  const flagship = flagships.has(p.slug)
  const metric = flagships.get(p.slug) ?? p.metrics?.[0]
  const origin = originLine(p)
  const demo = `/projects/${p.slug}`
  return (
    <li className={flagship ? 'tile is-flagship' : 'tile'}>
      {/* The picture is a bigger target for the same link, so keyboards and screen readers skip it.
          preventDefault on press keeps a mouse click from focusing a hidden link. */}
      <Link className="tile-cover" to={demo} tabIndex={-1} aria-hidden="true" onMouseDown={(e) => e.preventDefault()}>
        <ProjectCover project={p} />
      </Link>
      <div className="tile-text">
        <h2 className="tile-title">{p.title}</h2>
        {origin && <p className="tile-origin">{origin}</p>}
        <p className="tile-role">{p.role}</p>
        {metric && (
          <p className="metric">
            <strong className="metric-value">{metric.value}</strong> {metric.label}
          </p>
        )}
        <div className="tile-actions">
          <Link className={flagship ? 'btn btn-sm btn-primary' : 'start-link'} to={demo}>
            Run the demo<span className="sr-only">: {p.title}</span>
          </Link>
          <span className="start-more">
            {flagship && (
              <Link className="start-link" to={`${demo}/system-design`}>
                System design<span className="sr-only">: {p.title}</span>
              </Link>
            )}
            {p.repo && <NewTab href={p.repo} hint={`: ${p.title} (opens GitHub in a new tab)`}>Code</NewTab>}
            {p.liveApp && <NewTab href={p.liveApp} hint={`: ${p.title} (opens in a new tab)`}>Live app</NewTab>}
          </span>
        </div>
      </div>
    </li>
  )
}

/** Every built project as a picture card. The topic sits in the address (?topic=voice), so Back keeps it. */
export default function ProjectsSection() {
  const [params, setParams] = useSearchParams()
  const topic = topics.find((t) => t.id === params.get('topic'))?.id ?? null
  const list = projectsFor(topic)

  return (
    <section id="projects" className="section" aria-labelledby="page-h">
      <div className="container">
        <div className="tabs tile-tabs" role="group" aria-label="Filter projects by topic">
          {TABS.map((t) => (
            <button
              key={t.label}
              type="button"
              className="tab"
              aria-pressed={topic === t.id}
              onClick={() => setParams(t.id ? { topic: t.id } : {}, { replace: true, state: { keepScroll: true } })}
            >
              {t.label} <span className="tab-count">{t.count}</span>
            </button>
          ))}
        </div>
        <p className="sr-only" role="status">{`Showing ${list.length} projects`}</p>
        <ul className="tiles">
          {list.map((p) => (
            <ProjectTile key={p.slug} project={p} />
          ))}
        </ul>
      </div>
    </section>
  )
}
