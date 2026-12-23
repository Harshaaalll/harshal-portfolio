import { useEffect, useMemo, useRef, useState } from 'react'
import { CallRow, Prepared, SampleButton, WhatHappened } from '../../components/demo-kit.jsx'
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

/** Numbers that change (slider, new question) re-key so .m-pop plays once; static under reduced motion. */
function Num({ value, animate }) {
  return <span key={value} className={animate ? 'm-pop' : 'rg-num'}>{value}</span>
}

/** The gate decision as one call row, using the values gate() actually computed. */
function GateRow({ verdict, threshold, animate, index }) {
  const best = verdict.best.toFixed(2)
  const th = threshold.toFixed(2)
  const n = verdict.terms.length
  const covered = Math.round(verdict.coverage * n)
  let kind = 'approved'
  let branch = 'score' // which gate() branch decided; used only to re-key the row
  let text = <>Approved: <Num value={best} animate={animate} /> ≥ <Num value={th} animate={animate} /></>
  if (!n) {
    kind = 'abstained'
    branch = 'terms'
    text = 'Abstained: no searchable words'
  } else if (verdict.best < threshold) {
    kind = 'abstained'
    text = <>Abstained: <Num value={best} animate={animate} /> &lt; <Num value={th} animate={animate} /></>
  } else if (!verdict.pass) {
    kind = 'abstained'
    branch = 'coverage'
    text = <>Abstained: <Num value={`${covered} of ${n}`} animate={animate} /> terms covered, under half</>
  }
  return (
    <CallRow key={kind + branch} fn="gate" args={`best=${best}, threshold=${th}`} verdict={kind} verdictText={text}
      reason={verdict.reason} index={index} animate={animate} className="rg-call" />
  )
}

export default function Demo() {
  const reduced = useReducedMotion()
  // The demo never opens empty: it starts on the first sample's finished result, labelled as a replay.
  const [draft, setDraft] = useState(SAMPLES[0].q)
  const [query, setQuery] = useState(SAMPLES[0].q)
  const [threshold, setThreshold] = useState(DEFAULT_THRESHOLD)
  const [stage, setStage] = useState(4) // 0..3 animating, 4 done
  const [replay, setReplay] = useState(true)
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
    setReplay(false)
    timers.current.forEach(clearTimeout)
    if (reduced) return setStage(4)
    setStage(0)
    timers.current = [1, 2, 3, 4].map((s) => setTimeout(() => setStage(s), s * 380))
  }

  const maxScore = Math.max(results[0]?.score || 0, threshold, 1) * 1.1
  const animate = !reduced
  const stageClass = (i) => {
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
              <SampleButton key={s.q} onClick={() => ask(s.q)} data-unanswerable={!!s.unanswerable}
                className={`btn btn-sm sample-btn${s.unanswerable ? ' btn-primary' : ''}`}>{s.label}</SampleButton>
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
          <div className="rg-res-head">
            <h2 className="rg-h" id="rg-res-h">Result</h2>
            {replay && <Prepared kind="replay">Replay of the first sample, scored live in your browser</Prepared>}
          </div>
          {stage < 2 && <div className="m-skeleton rg-skel" aria-label="Checking evidence" />}
          {stage >= 2 && (
            <div className="rg-calls">
              <CallRow key={query} fn="bm25.search" args="q, k=5" verdict="info" index={0} animate={animate} className="rg-call"
                verdictText={<>top score <Num value={(results[0]?.score || 0).toFixed(2)} animate={animate} /></>}
                reason={`Ranks the ${corpus.length} passages for q = "${query}" and keeps the best five.`}>
                <ol className="rg-scores" aria-label="Top five scores">
                  {results.map((r, i) => (
                    <li key={r.doc.id} className={r.score < threshold ? 'is-below' : ''}>
                      <span className="rg-rank">[{i + 1}]</span>
                      <span className="rg-scores-title">{r.doc.title}</span>
                      <span className="rg-score">{r.score.toFixed(2)}</span>
                    </li>
                  ))}
                </ol>
              </CallRow>
              {stage >= 3 && verdict && <GateRow verdict={verdict} threshold={threshold} animate={animate} index={1} />}
            </div>
          )}
          {stage >= 3 && verdict && <AnswerCard verdict={verdict} answer={answer} results={results} />}
          {stage >= 1 && (
            <>
              <h3 className="rg-h">Top 5 passages <span className="rg-score">(BM25 scores computed live)</span></h3>
              {stage < 2 ? [0, 1, 2].map((i) => <div key={i} className="m-skeleton rg-skel" />) : (
                <ol className="rg-list">
                  {results.map((r, i) => (
                    <li key={`${query}|${r.doc.id}`} className={`rg-hit${animate ? ' m-row-enter' : ''}${r.score < threshold ? ' is-below' : ''}`} style={{ '--i': i }}>
                      <div className="rg-hit-head">
                        <span className="rg-hit-title"><span className="rg-rank">[{i + 1}]</span>{r.doc.title}</span>
                        <span className="rg-score">score {r.score.toFixed(2)}</span>
                      </div>
                      <div className="rg-bar" aria-hidden="true">
                        <div className="rg-bar-fill" style={{ transform: `scaleX(${Math.min(r.score / maxScore, 1)})` }} />
                        <div className="rg-bar-th" style={{ left: `${(threshold / maxScore) * 100}%` }} />
                      </div>
                      <span className="rg-meta">{r.doc.section}, {r.doc.chapter}, demo p. {r.doc.page}</span>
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
