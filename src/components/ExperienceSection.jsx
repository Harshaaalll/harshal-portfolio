import { Link } from 'react-router-dom'
import { demoSlugs } from '../demos/registry.js'
import './ExperienceSection.css'

/*
 * Experience: dated rows a recruiter can scan in seconds. Every word and number below comes from the
 * resume fact bank (Harshal_Resume_Prompt.md v1.1):
 *   WE-01 OTO Capital: OT-01, OT-02 (what and where), OT-03 (tokens), OT-05 (defects, suite), OT-09 (replay, cost)
 *   WE-02 Standard Chartered GBS: SC-01 (pipeline, audit time), SC-03 (recall)
 *   WE-03 DG Liger Consulting: bullets D1 and D2 (DG-01, DG-02)
 *   EDUCATION: degree, minor and years only.
 * Date ranges are written with "to".
 */
export const EXPERIENCE = [
  {
    id: 'oto',
    role: 'AI Engineer',
    company: 'OTO Capital',
    place: 'Bangalore',
    dates: 'Aug 2026 to present',
    summary: [
      'Real-time Gemini Live voice agent for loan-collection calls (Pipecat, FastAPI, PostgreSQL), live for 5 lenders in 10 languages.',
      'Moved post-call analytics to a new model after a 3,110-call replay showed 99.1% agreement.',
    ],
    metrics: [
      { value: '78%', label: 'fewer prompt tokens per turn (16,558 to 3,596)' },
      { value: '49', label: 'live-call defects, each pinned in a 201-check regression suite' },
      { value: 'INR 0.22', label: 'analytics cost per call, down from INR 0.58 (8,402 calls)' },
    ],
    link: { slug: 'negotiation-gate', label: 'See the re-creation' },
  },
  {
    id: 'scb',
    role: 'Data Science Intern',
    company: 'Standard Chartered Global Business Services',
    place: 'Bangalore',
    dates: 'Jul 2025 to Dec 2025',
    summary: ['NLP clause-extraction pipeline on Dataiku for 100+ page LMA loan agreements.'],
    metrics: [
      { value: '90%', label: 'less audit time' },
      { value: '98.6%', label: 'recall on rare clauses' },
    ],
    link: { slug: 'lma-clause', label: 'See the clause finder' },
  },
  {
    id: 'dg',
    role: 'Machine Learning Engineer Intern',
    company: 'DG Liger Consulting',
    place: 'Gurgaon',
    dates: 'Jun 2024 to Jul 2024',
    summary: [
      'Multi-turn RAG chatbot (LangChain, all-MiniLM-L6-v2, FAISS) over 30+ client PDFs, with answers in under a second.',
      'Quantized StableLM Zephyr 3B from 6 GB to 2 GB so it runs on client laptops without a GPU.',
    ],
    metrics: [],
    link: { slug: 'rag-chatbot', label: 'See the chatbot' },
  },
]

export const EDUCATION = {
  school: 'BITS Pilani Hyderabad',
  degree: 'B.E. Electrical and Electronics Engineering, minor in Computing & Intelligence.',
  dates: '2022 to 2026',
}

export default function ExperienceSection({ hasDemo = (slug) => demoSlugs.has(slug) }) {
  return (
    <section id="experience" className="section experience" aria-labelledby="page-h">
      <div className="container">
        {/* The page head names the page; this keeps the heading order for screen readers. */}
        <h2 className="sr-only">Jobs and education</h2>
        <ol className="exp-list">
          {EXPERIENCE.map((r) => (
            <li key={r.id} className="exp-row">
              <p className="exp-dates">{r.dates}</p>
              <div className="exp-body">
                <h3 className="exp-role">{r.role}</h3>
                <p className="exp-company">
                  {r.company}, {r.place}
                </p>
                {r.summary.map((s) => (
                  <p key={s} className="exp-summary">
                    {s}
                  </p>
                ))}
                {r.metrics.length > 0 && (
                  <ul className="exp-metrics" aria-label={`${r.company} results`}>
                    {r.metrics.map((m) => (
                      <li key={m.label} className="metric">
                        <strong>{m.value}</strong> {m.label}
                      </li>
                    ))}
                  </ul>
                )}
                {r.link && hasDemo(r.link.slug) && (
                  <Link className="exp-link" to={`/projects/${r.link.slug}`}>
                    {r.link.label}
                    <span className="sr-only">, a demo of the {r.company} work</span>
                  </Link>
                )}
              </div>
            </li>
          ))}
        </ol>
        <div className="exp-row exp-edu">
          <p className="exp-dates">{EDUCATION.dates}</p>
          <div className="exp-body">
            <h3 className="exp-role">Education</h3>
            <p className="exp-company">{EDUCATION.school}</p>
            <p className="exp-summary">{EDUCATION.degree}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
