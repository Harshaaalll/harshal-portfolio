import { useEffect, useMemo, useRef, useState } from 'react'
import { SampleButton, WhatHappened } from '../../components/demo-kit.jsx'
import { useReducedMotion } from '../../lib/motion.js'
import { corpus, SOURCE } from './corpus.js'
import { buildIndex, search, gate, extractAnswer, tokenize } from './bm25.js'
import { SAMPLES, DEFAULT_THRESHOLD } from './samples.js'
import './regrag.css'

const index = buildIndex(corpus)
const STAGES = ['Ask', 'Retrieve', 'Gate', 'Cite']

function Highlight({ text, terms }) {
  const set = new Set(terms)
  return text.split(/(\s+)/).map((w, i) => {
    const t = tokenize(w)[0]
    return t && set.has(t) ? <mark key={i}>{w}</mark> : w
  })
}

export default function Demo() {
  const reduced = useReducedMotion()
  const [draft, setDraft] = useState('')
  const [query, setQuery] = useState('')
  const [threshold, setThreshold] = useState(DEFAULT_THRESHOLD)
  const [stage, setStage] = useState(-1) // -1 idle, 0..3 animating, 4 done
  const timers = useRef([])

  const results = useMemo(() => (query ? search(index, query, 5) : []), [query])
  const verdict = useMemo(() => (query ? gate(results, query, threshold) : null), [results, query, threshold])
  const answer = useMemo(
    () => (verdict?.pass ? extractAnswer(index, results, query, threshold) : []),
    [verdict, results, query, threshold],
  )

  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  function ask(q) {
    const text = q.trim()
    if (!text) return
    setDraft(text)
    setQuery(text)
    timers.current.forEach(clearTimeout)
    if (reduced) return setStage(4)
    setStage(0)
    timers.current = [1, 2, 3, 4].map((s) => setTimeout(() => setStage(s), s * 380))
  }

  const maxScore = Math.max(results[0]?.score || 0, threshold, 1) * 1.1
  const stageClass = (i) => {
    if (stage < 0) return ''
    if (i === 2 && stage > 2 && verdict && !verdict.pass) return 'is-fail'
    if (i === 3 && stage > 3 && verdict && !verdict.pass) return 'is-fail'
    return i < stage ? 'is-done' : i === stage ? 'is-active' : ''
  }

  return (
    <div className="rg">
      <p className="rg-note">
        Paraphrased excerpts of a public RBI Master Direction, for demonstration ({SOURCE}). Section labels follow the
        Direction; page labels number this demo corpus.
      </p>
      <div className="rg-grid">
        <section className="rg-panel" aria-labelledby="rg-ask-h">
          <h2 className="rg-h" id="rg-ask-h">Ask</h2>
          <form className="rg-form" onSubmit={(e) => { e.preventDefault(); ask(draft) }}>
            <label htmlFor="rg-q" className="sr-only">Question about RBI KYC rules</label>
            <input id="rg-q" className="rg-input" value={draft} onChange={(e) => setDraft(e.target.value)}
              placeholder="e.g. Is an Aadhaar number mandatory for KYC?" autoComplete="off" />
            <button type="submit" className="btn btn-primary btn-sm" disabled={!draft.trim()}>Ask</button>
          </form>
          <div className="rg-samples" role="group" aria-label="Sample questions">
            {SAMPLES.map((s) => (
              <SampleButton key={s.q} onClick={() => ask(s.q)} data-unanswerable={!!s.unanswerable}>{s.label}</SampleButton>
            ))}
          </div>
          <div className="rg-slider">
            <label htmlFor="rg-th" className="rg-slider-row">
              <span>Evidence gate threshold</span>
              <span className="mono">{threshold.toFixed(2)}</span>
            </label>
            <input id="rg-th" className="rg-range" type="range" min="0" max="12" step="0.25" value={threshold}
              onChange={(e) => setThreshold(Number(e.target.value))} />
            <span className="rg-reason">Move it and the gate re-checks instantly. Higher means stricter: more questions get "not found".</span>
          </div>
          <ol className="rg-pipe" aria-label="Pipeline progress">
            {STAGES.map((s, i) => (
              <li key={s} className={stageClass(i)}><strong>{s}</strong>{['question', 'BM25 top-5', 'abstain?', 'quote + cite'][i]}</li>
            ))}
          </ol>
          <details className="rg-corpus">
            <summary>Browse the {corpus.length} passages in this demo corpus</summary>
            <ul>{corpus.map((d) => <li key={d.id}>{d.section}: {d.title}</li>)}</ul>
          </details>
        </section>

        <section className="rg-panel" aria-labelledby="rg-res-h" aria-live="polite">
          <h2 className="rg-h" id="rg-res-h">Result</h2>
          {stage < 0 && (
            <div className="rg-empty">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                <circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" />
              </svg>
              <strong>Ask a question or pick a sample</strong>
              <span>Try the unanswerable one to watch the gate refuse.</span>
            </div>
          )}
          {stage >= 0 && stage < 3 && <div className="rg-skel" aria-label="Checking evidence" />}
          {stage >= 3 && verdict && <AnswerCard verdict={verdict} answer={answer} results={results} />}
          {stage >= 1 && (
            <>
              <h3 className="rg-h">Top 5 passages <span className="rg-score">(BM25 scores computed live)</span></h3>
              {stage < 2 ? [0, 1, 2].map((i) => <div key={i} className="rg-skel" />) : (
                <ol className="rg-list">
                  {results.map((r, i) => (
                    <li key={r.doc.id} className={`rg-hit ${r.score < threshold ? 'is-below' : ''}`} style={{ animationDelay: reduced ? '0ms' : `${i * 70}ms` }}>
                      <div className="rg-hit-head">
                        <span className="rg-hit-title"><span className="rg-rank">[{i + 1}]</span>{r.doc.title}</span>
                        <span className="rg-score">score {r.score.toFixed(2)}</span>
                      </div>
                      <div className="rg-bar" aria-hidden="true">
                        <div className="rg-bar-fill" style={{ width: `${(r.score / maxScore) * 100}%` }} />
                        <div className="rg-bar-th" style={{ left: `${(threshold / maxScore) * 100}%` }} />
                      </div>
                      <span className="rg-meta">{r.doc.section} · {r.doc.chapter} · demo p. {r.doc.page}</span>
                      <p><Highlight text={r.doc.text} terms={r.matched} /></p>
                    </li>
                  ))}
                </ol>
              )}
            </>
          )}
        </section>
      </div>
      <WhatHappened items={[
        { title: 'Ask.', body: 'Your question is lower-cased, stop words are dropped and simple suffixes are folded, so "updated" and "updation" meet.' },
        { title: 'Retrieve.', body: 'BM25 scores every passage: rare words that appear often in a short passage count most. The five best are shown, matched words highlighted.' },
        { title: 'Gate.', body: verdict ? `${verdict.reason} At least half of the question's terms must also appear in the evidence. Otherwise the answer is "Not found in the provided documents".` : 'The best score must clear the threshold you set, and enough of the question must be covered, or the system abstains.' },
        { title: 'Cite.', body: 'The answer is extractive: the sentences that best overlap your question, quoted from passages near the top score, each with its passage number. No language model writes anything.' },
      ]} />
    </div>
  )
}

function AnswerCard({ verdict, answer, results }) {
  if (!verdict.pass || !answer.length) {
    return (
      <div className="rg-answer is-abstain">
        <div className="rg-answer-head"><h3>Not found in the provided documents</h3><span className="rg-tag">Abstained</span></div>
        <p className="rg-reason">{verdict.pass ? 'No sentence in the evidence overlaps the question.' : verdict.reason}</p>
      </div>
    )
  }
  const cites = [...new Set(answer.map((s) => s.cite))]
  return (
    <div className="rg-answer">
      <div className="rg-answer-head"><h3>Answer</h3><span className="rg-tag">Extractive answer, no LLM</span></div>
      <p>{answer.map((s, i) => <span key={i}>{s.text}<span className="rg-cite">[{s.cite}]</span> </span>)}</p>
      <p className="rg-reason">
        Sources: {cites.map((c) => `[${c}] ${results[c - 1].doc.section}, demo p. ${results[c - 1].doc.page}`).join('; ')}
      </p>
    </div>
  )
}
