import { Link } from 'react-router-dom'

export default function Footer() {
  const toTop = (e) => {
    e.preventDefault()
    window.scrollTo({ top: 0, behavior: 'smooth' })
    document.getElementById('main')?.focus({ preventScroll: true })
  }
  return (
    <footer className="footer">
      <div className="container footer-inner">
        <span>
          <Link to="/">Harshal</Link> <span className="muted">/</span> <Link to="/#projects">Projects</Link>
        </span>
        <a href="#top" onClick={toTop}>
          Back to top <span aria-hidden="true">↑</span>
        </a>
      </div>
    </footer>
  )
}
