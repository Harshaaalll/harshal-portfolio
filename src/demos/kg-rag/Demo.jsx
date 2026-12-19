import { useEffect, useMemo, useRef, useState } from 'react'
import { SampleButton, WhatHappened } from '../../components/demo-kit.jsx'
import { useReducedMotion } from '../../lib/motion.js'
import { SAMPLE_QUESTIONS } from './data.js'
import { buildGraph, hybridSearch, makeIndex, irac } from './graph.js'
import GraphView, { layoutFrames } from './GraphView.jsx'
import './kg.css'

const graph = buildGraph()
const index = makeIndex()
let framesCache = null
const getFrames = () => (framesCache ||= layoutFrames(graph))

const VIA = (r) => {
  if (r.via.kind === 'bm25') return `BM25 match: ${r.via.matched.join(', ')}`
  if (r.via.statute) return `graph: shares ${r.via.statute} with ${r.via.from}`
  return `graph: ${r.via.type} edge with ${r.via.from}`
}

export default function Demo() {
  const reduced = useReducedMotion()
  const frames = useMemo(getFrames, [])
  const [draft, setDraft] = useState('')
  const [query, setQuery] = useState('')
  const [expand, setExpand] = useState(true)
  const [stage, setStage] = useState(0) // 0 idle, 1 search, 2 expand, 3 irac
  const [selected, setSelected] = useState(null)
  const timers = useRef([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const res = useMemo(() => (query ? hybridSearch(graph, index, query, { expand }) : null), [query, expand])
  const answer = useMemo(() => (res ? irac(graph, query, res.results) : null), [res, query])

  function ask(q) {
    if (!q.trim()) return
    setDraft(q); setQuery(q); setSelected(null)
    timers.current.forEach(clearTimeout)
    if (reduced) return setStage(3)
    setStage(1)
    timers.current = [setTimeout(() => setStage(2), 900), setTimeout(() => setStage(3), 1800)]
  }

  const roles = {}
  if (res && stage >= 1) {
    res.seeds.forEach((id) => (roles[id] = 'seed'))
    if (stage >= 2) {
      res.results.forEach((r) => { if (r.via.kind === 'graph') roles[r.id] = 'expanded' })
      res.edges.filter((e) => e.type === 'applies').forEach((e) => (roles[e.to] = 'statute'))
    }
    res.results.forEach((r) => { if (r.overruledBy && stage >= 2) roles[r.id] = 'overruled' })
  }
  const activeEdges = res && stage >= 2 ? res.edges : []
  const shown = res ? res.results.filter((r) => stage >= 2 || r.via.kind === 'bm25') : []
  const sel = selected && graph.byId[selected]

  return (
    <div className="kg">
      <p className="kg-note"><strong>Fictional cases and statutes</strong>, written for this demo. They are not Indian law. The original project used real Supreme Court judgments.</p>
      <div className="kg-grid">
        <section className="kg-panel" aria-labelledby="kg-g-h">
          <div className="kg-row">
            <h2 className="kg-h" id="kg-g-h">Knowledge graph</h2>
            <label className="kg-switch"><input type="checkbox" checked={expand} onChange={(e) => setExpand(e.target.checked)} /> Graph expansion</label>
          </div>
          <GraphView graph={graph} frames={frames} reduced={reduced} roles={roles} activeEdges={activeEdges} selected={selected} onSelect={setSelected} />
          <div className="kg-legend" aria-hidden="true">
            <span><i style={{ borderColor: 'var(--accent)' }} />BM25 seed</span>
            <span><i style={{ borderColor: 'var(--pa-amber)' }} />added by graph</span>
            <span><i style={{ borderColor: 'var(--pa-blue)', borderRadius: 3 }} />statute applied</span>
            <span><i style={{ borderColor: 'var(--pa-rose)', borderStyle: 'dashed' }} />overruled</span>
          </div>
          {sel && (
            <div className="kg-detail" aria-live="polite">
              <strong>{sel.id} · {sel.label}{sel.kind === 'case' && ` (${sel.data.year}, ${sel.data.court})`}</strong>
              {sel.kind === 'case' ? (<><span>{sel.data.facts}</span><span><b>Held:</b> {sel.data.holding}</span>
                <span className="muted">Outcome: {sel.data.outcome}. Applies {sel.data.statutes.join(', ')}.{graph.overruledBy[sel.id] && ` Overruled by ${graph.overruledBy[sel.id]}.`}</span></>)
                : <span>{sel.data.text}</span>}
            </div>
          )}
        </section>

        <section className="kg-panel" aria-labelledby="kg-a-h">
          <h2 className="kg-h" id="kg-a-h">Ask</h2>
          <form className="kg-form" onSubmit={(e) => { e.preventDefault(); ask(draft) }}>
            <label htmlFor="kg-q" className="sr-only">Legal question</label>
            <input id="kg-q" className="kg-input" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="e.g. Can a landlord evict for renovation?" autoComplete="off" />
            <button className="btn btn-primary btn-sm" type="submit" disabled={!draft.trim()}>Search</button>
          </form>
          <div className="kg-samples" role="group" aria-label="Sample questions">
            {SAMPLE_QUESTIONS.map((q) => <SampleButton key={q} onClick={() => ask(q)}>{q}</SampleButton>)}
          </div>
          <div aria-live="polite">
            {!res ? (
              <div className="kg-empty"><strong>Pick a question</strong><span>Watch BM25 light the seed cases, then the graph pull in their neighbours.</span></div>
            ) : shown.length === 0 ? (
              <div className="kg-empty"><strong>No case matched</strong><span>None of the question's words appear in the case summaries.</span></div>
            ) : (
              <ol className="kg-results" aria-label="Retrieved cases">
                {shown.map((r, i) => (
                  <li key={r.id}>
                    <button type="button" aria-pressed={selected === r.id} onClick={() => setSelected(r.id)} style={{ animationDelay: `${i * 50}ms` }}>
                      <span className="kg-id">{r.id}</span>
                      <span>{r.node.label}{r.overruledBy && <span className="kg-badge">overruled by {r.overruledBy}</span>}<span className="kg-via">{VIA(r)}</span></span>
                      <span className="kg-score">{r.score.toFixed(2)}</span>
                    </button>
                  </li>
                ))}
              </ol>
            )}
            {res && shown.length > 0 && <p className="kg-via" style={{ marginTop: '0.5rem' }}>Scores computed live: BM25 for seeds, plus the strongest graph bonus.</p>}
          </div>
        </section>
      </div>

      {stage >= 3 && answer && (
        <section className="kg-panel" aria-labelledby="kg-irac-h">
          <div className="kg-row"><h2 className="kg-h" id="kg-irac-h">IRAC answer</h2><span className="kg-score">Template answer from retrieved cases, no LLM</span></div>
          <div className="kg-irac">
            <section><h3><b>I</b>ssue</h3><p>{answer.issue}<span className="kg-cite">[{answer.application[0].cite}]</span></p></section>
            <section><h3><b>R</b>ule</h3>{answer.rule.map((r) => <p key={r.cite}>{r.text}<span className="kg-cite">[{r.cite}]</span></p>)}</section>
            <section><h3><b>A</b>pplication</h3>{answer.application.map((a) => <p key={a.cite}>{a.text}<span className="kg-cite">[{a.cite}]</span></p>)}
              {answer.caution.map((c) => <p key={c.cite} className="kg-caution">{c.text}<span className="kg-cite">[{c.cite}]</span></p>)}</section>
            <section><h3><b>C</b>onclusion</h3><p>{answer.conclusion.text}<span className="kg-cite">[{answer.conclusion.cite}]</span></p></section>
          </div>
        </section>
      )}

      <WhatHappened items={[
        { title: 'Ask.', body: 'Your question is tokenised the same way as the case summaries (facts plus holding).' },
        { title: 'Search.', body: 'BM25 picks the best few cases as seeds. They light up green in the graph.' },
        { title: 'Expand graph.', body: 'Each seed passes part of its score along citation, distinguishing and overruling edges, and to cases that apply the same statute. A case that was overruled is kept but flagged, and the case that overruled it is pulled in. Turn expansion off to compare.' },
        { title: 'IRAC answer.', body: 'A fixed template is filled from the top cases that are still good law: the statutes they apply are the Rule, their facts and holdings are the Application, and the Conclusion follows the closest case and names any that went the other way.' },
      ]} />
    </div>
  )
}
