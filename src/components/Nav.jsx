import { Link } from 'react-router-dom'
import ThemeToggle from './ThemeToggle.jsx'
import SearchButton from './SearchButton.jsx'
import { links } from '../lib/links.js'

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
            <li>
              <Link to="/#experience">
                <span className="nav-long">Experience</span>
                <span className="nav-short">Work</span>
              </Link>
            </li>
            <li><Link to="/#projects">Projects</Link></li>
            <li><Link to="/#skills">Skills</Link></li>
            <li><Link to="/#about">About</Link></li>
            <li>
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
