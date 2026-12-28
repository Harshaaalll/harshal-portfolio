import { Link } from 'react-router-dom'
import { EXPERIENCE } from './ExperienceSection.jsx'
import '../styles/pages.css'

/** Jobs in brief, for Home: role, company, dates and one result each. All text comes from EXPERIENCE. */
export default function ExperienceBrief() {
  return (
    <section id="jobs" className="section section-tight exp-brief" aria-labelledby="jobs-h">
      <div className="container">
        <div className="section-head">
          <h2 id="jobs-h">Experience</h2>
        </div>
        <ol className="exp-list">
          {EXPERIENCE.map((r) => (
            <li key={r.id} className="exp-row">
              <p className="exp-dates">{r.dates}</p>
              <div className="exp-body">
                <h3 className="exp-role">{r.role}</h3>
                <p className="exp-company">
                  {r.company}, {r.place}
                </p>
                {r.metrics[0] ? (
                  <p className="metric">
                    <strong>{r.metrics[0].value}</strong> {r.metrics[0].label}
                  </p>
                ) : (
                  <p className="metric">{r.summary.at(-1)}</p>
                )}
              </div>
            </li>
          ))}
        </ol>
        <Link className="more-link" to="/experience">All experience and skills</Link>
      </div>
    </section>
  )
}
