import { Link } from 'react-router-dom'
import CopyEmail from './reel/CopyEmail.jsx'
import { links } from '../lib/links.js'
import { pages } from '../lib/pages.js'
import { setKittenOn, useKittenOn } from '../lib/kitten.js'

const NEW_TAB = <span className="sr-only"> (opens in a new tab)</span>

/**
 * Shared by Home, demo pages, system design pages, the colophon and 404, so contact is one click from anywhere.
 */
export default function Footer() {
  const kitten = useKittenOn()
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
          <span className="footer-pages">
            <Link to="/">Home</Link>
            {pages.map((p) => (
              <Link key={p.to} to={p.to}>{p.label}</Link>
            ))}
          </span>
          <span className="footer-end">
            <button type="button" className="footer-kitten" onClick={() => setKittenOn(!kitten)}>
              {kitten ? 'Hide the kitten' : 'Bring the kitten back'}
            </button>
            <a href="#top" onClick={toTop}>
              Back to top <span aria-hidden="true">↑</span>
            </a>
          </span>
        </div>
        <p className="footer-colophon">
          Designed and built by Harshal. Demos run in your browser;{' '}
          <Link to="/colophon">see how this site was built</Link>.
        </p>
      </div>
    </footer>
  )
}
