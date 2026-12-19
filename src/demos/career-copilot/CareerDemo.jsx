import { useMemo, useState } from 'react'
import { SampleButton, WhatHappened, Prepared } from '../../components/demo-kit.jsx'
import { SAMPLE_RESUME, JOBS } from './data.js'
import { keywords, rankJobs, topShared, suggestBullet } from './match.js'
import './d25.css'
import './cc.css'

const STEPS = ['Paste resume', 'Rank jobs', 'See gaps', 'Improve']
const pct = (x) => `${Math.round(x * 100)}%`

export default function CareerDemo() {
  const [resume, setResume] = useState('')
  const [ranked, setRanked] = useState(false)
  const [sel, setSel] = useState(null)
  const [baseline, setBaseline] = useState({})
  const [added, setAdded] = useState(0)

  const ranking = useMemo(() => (ranked && resume.trim() ? rankJobs(resume, JOBS) : null), [ranked, resume])
  const have = useMemo(() => keywords(resume), [resume])
  const current = ranking?.find((r) => r.job.id === sel) || null
  const step = added ? 3 : sel ? 2 : ranking ? 1 : resume ? 0 : -1

  const rank = (text = resume) => {
    const r = rankJobs(text, JOBS)
    setBaseline(Object.fromEntries(r.map((x) => [x.job.id, x.score])))
    setRanked(true)
    setAdded(0)
    return r
  }
  const sample = () => { setResume(SAMPLE_RESUME); const r = rank(SAMPLE_RESUME); setSel(r[0].job.id) }
  const addBullet = (kw) => { setResume((t) => `${t.trimEnd()}\n- ${suggestBullet(kw)}`); setAdded((n) => n + 1) }

  return (
    <div className="d25 cc">
      <div className="d25-toolbar">
        <SampleButton onClick={sample}>Try it: match the sample resume</SampleButton>
        <ol className="d25-steps" aria-label="Progress">
          {STEPS.map((s, i) => <li key={s} className={i === step ? 'is-active' : i < step ? 'is-done' : ''}>{i + 1}. {s}</li>)}
        </ol>
      </div>

      <div className="d25-grid">
        <section className="d25-panel" aria-label="Resume">
          <h3 className="d25-h">1 · Paste resume</h3>
          <div className="d25-toolbar" style={{ marginBottom: '.5rem' }}>
            <button type="button" className="btn btn-sm" onClick={() => setResume(SAMPLE_RESUME)}>Load fictional resume</button>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => rank()} disabled={!resume.trim()}>2 · Rank jobs</button>
          </div>
          <label className="d25-field">
            <span>Resume text (stays in your browser)</span>
            <textarea className="d25-textarea cc-resume" value={resume} onChange={(e) => setResume(e.target.value)} placeholder="Paste a resume as plain text" />
          </label>
          <p className="d25-note">Keywords found ({have.length}):</p>
          <div className="cc-chips">{have.map((k) => <span key={k} className="d25-chip" data-tone="ok">{k}</span>)}</div>
          <p className="d25-note">Matched against {JOBS.length} fictional job posts.</p>
        </section>

        <section className="d25-panel" aria-label="Ranked jobs" aria-live="polite">
          {!ranking ? (
            <div className="d25-empty">Paste or load a resume, then rank the jobs.</div>
          ) : (
            <ol className="cc-jobs">
              {ranking.map((r, i) => {
                const delta = r.score - (baseline[r.job.id] ?? r.score)
                return (
                  <li key={r.job.id} className="d25-fade" style={{ animationDelay: `${i * 60}ms` }}>
                    <button type="button" className={`cc-job${sel === r.job.id ? ' is-on' : ''}`} aria-pressed={sel === r.job.id} onClick={() => setSel(r.job.id)}>
                      <span className="cc-rank">{i + 1}</span>
                      <span className="cc-job-main">
                        <strong>{r.job.title}</strong>
                        <small>{r.job.company}</small>
                        <span className="d25-bar"><span style={{ width: pct(r.score) }} /></span>
                        <small>Match {pct(r.score)}{delta > 0.0005 && <b className="cc-up"> ▲ {pct(delta)}</b>} · keywords {r.matched.length}/{r.matched.length + r.missing.length} · cosine {r.sim.toFixed(2)}</small>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ol>
          )}
        </section>
      </div>

      {current && (
        <section className="d25-grid d25-fade" key={sel} aria-label="Gaps and suggestions">
          <div className="d25-panel">
            <h3 className="d25-h">3 · See gaps: {current.job.title}</h3>
            <p className="cc-jd">{current.job.text}</p>
            <p className="d25-note">Missing keywords</p>
            <div className="cc-chips">{current.missing.length ? current.missing.map((k) => <span key={k} className="d25-chip" data-tone="bad">{k}</span>) : <span className="d25-chip" data-tone="ok">No gaps</span>}</div>
            <p className="d25-note">Matched keywords</p>
            <div className="cc-chips">{current.matched.map((k) => <span key={k} className="d25-chip" data-tone="ok">{k}</span>)}</div>
            <p className="d25-note">Words that drive the cosine score: {topShared(resume, current.job.text).join(', ') || 'none'}</p>
          </div>
          <div className="d25-panel">
            <h3 className="d25-h">4 · Improve</h3>
            <p className="d25-note"><Prepared>Template suggestion</Prepared> Replace the [brackets] with real experience, and only add skills you actually have.</p>
            <ul className="cc-sugs">
              {current.missing.map((k) => (
                <li key={k}>
                  <span><strong>{k}:</strong> {suggestBullet(k)}</span>
                  <button type="button" className="btn btn-sm" onClick={() => addBullet(k)}>Add to resume</button>
                </li>
              ))}
              {!current.missing.length && <li className="muted">Nothing missing for this role.</li>}
            </ul>
            {added > 0 && <p className="d25-note" role="status">Added {added} template bullet(s). The ranking above updated live; edit the brackets in the resume.</p>}
          </div>
        </section>
      )}

      <WhatHappened items={[
        { title: 'Paste resume.', body: 'The resume is read in your browser. A dictionary of ATS keywords (with aliases such as “sklearn” for scikit-learn) finds the skills it mentions.' },
        { title: 'Rank jobs.', body: 'Resume and job posts become TF-IDF vectors and each job gets a cosine similarity to the resume. The match score mixes keyword coverage with cosine similarity, weighted towards coverage because that is closer to how ATS filters behave.' },
        { title: 'See gaps.', body: 'Keywords in the job post that the resume never mentions are listed as gaps, next to the shared words that drive the similarity.' },
        { title: 'Improve.', body: 'Each gap has a template bullet. Adding one re-runs the match live so you can see the score move. The templates are generic prompts, not generated text.' },
      ]} />
    </div>
  )
}
