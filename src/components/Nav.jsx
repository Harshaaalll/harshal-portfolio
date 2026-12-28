import { Link, NavLink } from 'react-router-dom'
import ThemeToggle from './ThemeToggle.jsx'
import SearchButton from './SearchButton.jsx'
import { links } from '../lib/links.js'
import { pages } from '../lib/pages.js'

export default function Nav() {
  return (
    <header className="nav">
      <div className="container nav-inner">
        <Link to="/" className="wordmark" aria-label="Harshal, home">
          Harshal<span aria-hidden="true">.</span>
        </Link>
        <nav aria-label="Main">
          <ul className="nav-links">
            {/* Small phones show "Work": the hidden span drops out of the name, so it matches what is seen. */}
            {pages.map((p) => (
              <li key={p.to}>
                {/* NavLink marks the current page with aria-current="page". */}
                <NavLink to={p.to}>
                  {p.short ? (
                    <>
                      <span className="nav-long">{p.label}</span>
                      <span className="nav-short">{p.short}</span>
                    </>
                  ) : (
                    p.label
                  )}
                </NavLink>
              </li>
            ))}
            <li className="nav-resume">
              <a href={links.resume} target="_blank" rel="noopener noreferrer">
                Résumé <span aria-hidden="true">↗</span>
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
          </ul>
        </nav>
        <SearchButton />
        <ThemeToggle />
      </div>
    </header>
  )
}
