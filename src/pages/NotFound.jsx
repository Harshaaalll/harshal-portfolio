import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Nav from '../components/Nav.jsx'
import Footer from '../components/Footer.jsx'
import { projectBySlug } from '../data/projects.js'
import { featuredProjects } from '../data/featured.js'
import { closest, projectSlugFromPath } from '../lib/closest.js'

/** A mistyped /projects/<slug>[/system-design] link: the nearest real project path, or null. */
export function suggestionFor(pathname) {
  const typed = projectSlugFromPath(pathname)
  const slug = typed && !projectBySlug[typed] ? closest(typed, Object.keys(projectBySlug)) : null
  if (!slug) return null
  const design = /\/system-design\/?$/.test(pathname)
  return { project: projectBySlug[slug], to: `/projects/${slug}${design ? '/system-design' : ''}` }
}

export default function NotFound() {
  const { pathname } = useLocation()
  const suggestion = suggestionFor(pathname)
  const start = featuredProjects()
  useEffect(() => {
    document.title = 'Page not found | Harshal Bhambhani'
  }, [])
  return (
    <>
      <Nav />
      <main id="main" tabIndex={-1} className="not-found container">
        <h1>This page does not exist.</h1>
        <p className="muted">The link may be old, or the project may have moved (error 404).</p>
        {suggestion && (
          <p className="not-found-suggest">
            Did you mean <Link to={suggestion.to}>{suggestion.project.title}</Link>?
          </p>
        )}
        <Link className="btn btn-primary" to="/">
          <span aria-hidden="true">←</span> Go home
        </Link>
        {start.length > 0 && (
          <section className="not-found-start" aria-labelledby="not-found-start-h">
            <h2 id="not-found-start-h">Or open one of these:</h2>
            <ul className="not-found-list">
              {start.map(({ slug, project }) => (
                <li key={slug}>
                  <Link to={`/projects/${slug}`}>{project.title}</Link>
                  <span className="muted">{project.role}</span>
                  <Link className="not-found-design" to={`/projects/${slug}/system-design`}>
                    System design<span className="sr-only">: {project.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <p className="muted not-found-hint">
              <span className="not-found-hint-desk">
                Press <kbd>Ctrl K</kbd> to jump to any project.
              </span>
              <span className="not-found-hint-phone">Use Jump to above to find any project.</span>
            </p>
          </section>
        )}
      </main>
      <Footer />
    </>
  )
}
