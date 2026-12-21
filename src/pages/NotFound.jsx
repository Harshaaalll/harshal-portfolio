import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import Nav from '../components/Nav.jsx'
import Footer from '../components/Footer.jsx'

export default function NotFound() {
  useEffect(() => {
    document.title = 'Page not found | Harshal Bhambhani'
  }, [])
  return (
    <>
      <Nav />
      <main id="main" tabIndex={-1} className="not-found container">
        <h1>This page does not exist.</h1>
        <p className="muted">The link may be old, or the project may have moved (error 404).</p>
        <Link className="btn btn-primary" to="/">
          <span aria-hidden="true">←</span> Go home
        </Link>
      </main>
      <Footer />
    </>
  )
}
