import { Link } from 'react-router-dom'
import ThemeToggle from './ThemeToggle.jsx'
import { ModeBadge } from './badges.jsx'
import Footer from './Footer.jsx'
import { accentVar } from '../lib/links.js'

/**
 * Shared frame for /projects/:slug and /projects/:slug/system-design.
 * `view`: 'demo' shows a "System design" link; 'design' shows "Launch demo".
 */
export default function DemoLayout({ project: p, view = 'demo', children }) {
  return (
    <div className="demo-shell" style={{ '--stripe': accentVar(p.accent) }}>
      <header className="demo-header">
        <div className="container demo-header-inner">
          <Link to="/#projects" className="back-link">
            <span aria-hidden="true">←</span> All projects
          </Link>
          <div className="demo-header-actions">
            {view === 'demo' ? (
              <Link className="btn btn-sm" to={`/projects/${p.slug}/system-design`}>
                System design
              </Link>
            ) : (
              <Link className="btn btn-sm" to={`/projects/${p.slug}`}>
                Launch demo
              </Link>
            )}
            {p.liveApp && (
              <a className="btn btn-sm" href={p.liveApp} target="_blank" rel="noopener noreferrer">
                Live app <span aria-hidden="true">↗</span>
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            )}
            {p.repo && (
              <a className="btn btn-sm" href={p.repo} target="_blank" rel="noopener noreferrer">
                Code <span aria-hidden="true">↗</span>
                <span className="sr-only"> (GitHub, opens in a new tab)</span>
              </a>
            )}
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main id="main" tabIndex={-1} className="demo-main">
        <div className="container">
          <div className="demo-title-row pushin-target">
            <div>
              <span className="eyebrow demo-category">{p.category}</span>
              <h1 className="demo-title">{p.title}</h1>
              <p className="demo-role">{p.role}</p>
            </div>
            <ModeBadge mode={p.demoMode} />
          </div>
          {p.origin === 'work' && (
            <p className="project-note">Re-created on public/fictional data; the original ran on internal data.</p>
          )}
          {children}
        </div>
      </main>
      <Footer />
    </div>
  )
}
