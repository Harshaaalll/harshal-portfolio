import { Link } from 'react-router-dom'
import CopyEmail from './reel/CopyEmail.jsx'
import { links } from '../lib/links.js'

const NEW_TAB = <span className="sr-only"> (opens in a new tab)</span>

/** Shared by Home, demo pages, system design pages, the colophon and 404, so contact is one click from anywhere. */
export default function Footer() {
  const toTop = (e) => {
    e.preventDefault()
    window.scrollTo({ top: 0, behavior: 'smooth' })
    document.getElementById('main')?.focus({ preventScroll: true })
  }
  return (
    <footer className="footer">
      <div className="container footer-stack">
        <div className="footer-contact">
          <CopyEmail compact />
          <a href={links.linkedin} target="_blank" rel="noopener noreferrer">
            LinkedIn <span aria-hidden="true">↗</span>
            {NEW_TAB}
          </a>
          <a href={links.github} target="_blank" rel="noopener noreferrer">
            GitHub <span aria-hidden="true">↗</span>
            {NEW_TAB}
          </a>
          <a href={links.resume} target="_blank" rel="noopener noreferrer">
            Résumé (PDF) <span aria-hidden="true">↗</span>
            {NEW_TAB}
          </a>
        </div>
        <div className="footer-inner">
          <span>
            <Link to="/">Harshal</Link> <span className="muted">/</span> <Link to="/#projects">Projects</Link>
          </span>
          <a href="#top" onClick={toTop}>
            Back to top <span aria-hidden="true">↑</span>
          </a>
        </div>
        <p className="footer-colophon">
          Built with an anti-slop design audit, one shared motion library and one scroll scene. Demos run in your
          browser where they can. <Link to="/colophon">How this site is built</Link>
        </p>
      </div>
    </footer>
  )
}
