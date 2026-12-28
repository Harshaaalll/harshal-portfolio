import '../styles/pages.css'

/** The top of a page: its name and one line saying what is on it. */
export default function PageHead({ title, children }) {
  return (
    <header className="container page-head">
      <h1 id="page-h">{title}</h1>
      <p>{children}</p>
    </header>
  )
}
