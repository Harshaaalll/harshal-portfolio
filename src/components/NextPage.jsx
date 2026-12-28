import { Link } from 'react-router-dom'
import '../styles/pages.css'

/** One quiet line at the end of a page that leads to the next one, so no page is a dead end. */
export default function NextPage({ to, label, children }) {
  return (
    <nav className="container next-page" aria-label="Next page">
      <Link to={to}>
        <span className="next-page-label">Next: {label}</span>
        <span className="next-page-note">{children}</span>
      </Link>
    </nav>
  )
}
