import { useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { SampleButton, WhatHappened, Prepared } from '../../components/demo-kit.jsx'
import { useReducedMotion } from '../../lib/motion.js'
import { BANK, POLICIES, SAMPLES } from './data.js'
import { buildIndex, search } from './bm25.js'
import { triage, proposeAction, validate } from './triage.js'
import { gateReducer, initialGate } from './gate.js'
import { templateDraft } from './draft.js'
import { Trace, ActionCard } from './parts.jsx'
import './sanwaad.css'

const index = buildIndex(POLICIES)
const now = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
const NODE_MS = 450 // one trace node lights up every 450 ms

// The demo opens on its point: a replay of the "Double debit" case, already at the refund held for approval.
const FIRST = SAMPLES.find((s) => s.id === 'double-debit')

/** What one case produces: the trace notes in order, and the money action to hold (or none). */
function plan(c) {
  const tr = triage(c.text)
  const action = proposeAction(tr)
  const notes = [
    `Intake: complaint from ${c.author || 'anonymous'} recorded.`,
    `Triage: ${tr.author}, ${tr.category.name}, ${tr.urgency} urgency.`,
    `Retrieve: top policy ${search(index, c.text, 1)[0]?.doc.id || 'none'}.`,
    `Draft: ${c.draft ? 'prepared draft attached' : 'template draft filled from policy'}.`,
  ]
  const valid = action ? validate(action, tr.category.id).ok : false
  return { notes, request: { type: 'REQUEST', action, valid } }
}

/** A case already run to its end: every node lit, the action held. Used for the first paint without motion. */
function settled(c) {
  const at = now()
  const { notes, request } = plan(c)
  const gate = gateReducer(initialGate, { ...request, at })
  return { kase: c, step: 4, log: notes.map((msg) => ({ at, msg })), gate, reviewDigest: gate.status === 'awaiting' ? gate.digest : null }
}

export default function Demo() {
  const reduced = useReducedMotion()
  // Never open empty: the first paint is the Double debit case run to the gate, labelled as a replay.
  const [first] = useState(() => settled(FIRST))
  const [replay, setReplay] = useState(true)
  const [author, setAuthor] = useState(FIRST.author)
  const [text, setText] = useState(FIRST.text)
  const [kase, setKase] = useState(first.kase) // { author, text, id?, draft? }
  const [step, setStep] = useState(first.step)
  const [log, setLog] = useState(first.log)
  const [gate, dispatch] = useReducer(gateReducer, first.gate)
  const [reviewDigest, setReviewDigest] = useState(first.reviewDigest)
  const timers = useRef([])

  const t = useMemo(() => (kase ? triage(kase.text) : null), [kase])
  const hits = useMemo(() => (kase ? search(index, kase.text, 3).filter((h) => h.score > 0) : []), [kase])
  const proposed = useMemo(() => (t ? proposeAction(t) : null), [t])
  const checks = gate.action && t ? validate(gate.action, t.category.id) : null

  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  function file(c) {
    if (!c.text.trim()) return
    timers.current.forEach(clearTimeout)
    setReplay(false)
    setAuthor(c.author)
    setText(c.text)
    setKase(c)
    dispatch({ type: 'RESET' })
    setReviewDigest(null)
    const { notes, request } = plan(c)
    const finish = () => dispatch({ ...request, at: now() })
    if (reduced) {
      setLog(notes.map((msg) => ({ at: now(), msg })))
      setStep(4)
      return finish()
    }
    setLog([])
    setStep(0)
    timers.current = notes.map((msg, i) => setTimeout(() => {
      setLog((l) => [...l, { at: now(), msg }])
      setStep(i + 1)
      if (i === notes.length - 1) finish()
    }, NODE_MS * (i + 1)))
  }

  function reset() {
    timers.current.forEach(clearTimeout)
    timers.current = []
    setReplay(false)
    setAuthor('')
    setText('')
    setKase(null)
    setStep(-1)
    setLog([])
    dispatch({ type: 'RESET' })
    setReviewDigest(null)
  }

  useEffect(() => { if (gate.status === 'awaiting' && reviewDigest === null) setReviewDigest(gate.digest) }, [gate.status, gate.digest, reviewDigest])

  const edit = (amount) => dispatch({ type: 'EDIT', amount, valid: validate({ ...gate.action, amount }, t.category.id).ok, at: now() })
  const draft = kase && (kase.draft || templateDraft(kase.author, t, hits[0]?.doc, proposed))
  const audit = [...log, ...gate.log]

  return (
    <div className="sw">
      <p className="sw-note">{BANK}, its policies, ledger and complaints are fictional, written for this demo.</p>
      <div className="sw-grid">
        <div className="sw-col">
          <section className="sw-panel" aria-labelledby="sw-in-h">
            <h2 className="sw-h" id="sw-in-h">File a complaint</h2>
            <div className="sw-samples" role="group" aria-label="Sample complaints">
              {SAMPLES.map((s) => <SampleButton key={s.id} aria-pressed={kase?.id === s.id} onClick={() => file(s)}>{s.label}</SampleButton>)}
            </div>
            <form className="sw-col" style={{ gap: '0.6rem' }} onSubmit={(e) => { e.preventDefault(); file({ author, text }) }}>
              <label className="sw-field">From<input className="sw-input" value={author} onChange={(e) => setAuthor(e.target.value)} placeholder="Name or handle" /></label>
              <label className="sw-field">Complaint<textarea className="sw-text" value={text} onChange={(e) => setText(e.target.value)}
                placeholder="e.g. ₹2,400 was debited twice for TXN-2041, please refund" /></label>
              <div className="sw-row" style={{ justifyContent: 'flex-start' }}>
                <button type="submit" className="btn btn-primary btn-sm" disabled={!text.trim()}>File complaint</button>
                <button type="button" className="btn btn-sm" onClick={reset} disabled={!kase && !text && !author}>Reset</button>
              </div>
            </form>
          </section>
          <section className="sw-panel" aria-labelledby="sw-tr-h">
            <h2 className="sw-h" id="sw-tr-h">Trace</h2>
            {step < 0 || !t ? <p className="muted">Each step appears as the case moves through the graph.</p> : <Trace step={step} kase={kase} t={t} hits={hits} gate={gate} />}
          </section>
        </div>

        <div className="sw-col" aria-live="polite">
          {step < 0 && (
            <div className="sw-empty">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--pa-amber)" strokeWidth="1.6" aria-hidden="true"><path d="M4 5h16v11H8l-4 4z" /><path d="M8 9h8M8 12h5" /></svg>
              <strong>No case yet</strong>
              <span>Pick a sample complaint. "Double debit" ends at a refund waiting for your approval.</span>
            </div>
          )}
          {replay && (
            <p className="sw-replay">
              <Prepared kind="replay">Replay</Prepared>
              <span>The Double debit sample, run when the page opened. Pick a sample or write your own to run it again.</span>
            </p>
          )}
          {/* The held action leads the column, so the approval moment is the first thing in view. */}
          {step >= 4 && gate.action && checks && (
            <ActionCard gate={gate} checks={checks.checks} reviewDigest={reviewDigest} onEdit={edit}
              onApprove={() => dispatch({ type: 'APPROVE', digest: reviewDigest, at: now() })}
              onReject={() => dispatch({ type: 'REJECT', at: now() })}
              onReview={() => setReviewDigest(gate.digest)} />
          )}
          {step >= 1 && t && (
            <section className="sw-panel m-row-enter" style={{ '--i': 1 }} aria-label="Triage">
              <div className="sw-row"><h2 className="sw-h">Triage</h2><span className="sw-pill">Rule-based, live</span></div>
              <dl className="sw-kv">
                <dt>Author</dt><dd>{t.author}</dd>
                <dt>Category</dt><dd>{t.category.name}</dd>
                <dt>Urgency</dt><dd><span className={`sw-pill ${t.urgency}`}>{t.urgency}</span></dd>
              </dl>
              <ul className="sw-reasons">{t.reasons.map((r) => <li key={r}>{r}</li>)}</ul>
            </section>
          )}
          {step >= 2 && (
            <section className="sw-panel m-row-enter" style={{ '--i': 2 }} aria-label="Retrieved policy">
              <div className="sw-row"><h2 className="sw-h">Policy retrieved</h2><span className="sw-pill">BM25, scores live</span></div>
              {hits.length ? (
                <ul className="sw-pols">{hits.map((h) => (
                  <li key={h.doc.id} className="sw-pol"><b>{h.doc.id}, score <span className="m-pop" key={`${kase.text}-${h.doc.id}`}>{h.score.toFixed(2)}</span></b><strong>{h.doc.title}</strong>{h.doc.text}</li>
                ))}</ul>
              ) : <p className="muted">No policy matched. The draft falls back to a general reply.</p>}
            </section>
          )}
          {step >= 3 && (
            <section className="sw-panel m-row-enter" style={{ '--i': 3 }} aria-label="Draft reply">
              <div className="sw-row"><h2 className="sw-h">Draft reply</h2>
                {kase.draft ? <Prepared>Prepared draft</Prepared> : <span className="sw-pill">Template draft, filled live (the original used Gemini)</span>}
              </div>
              <p className="sw-draft">{draft}</p>
            </section>
          )}
          {audit.length > 0 && (
            <section className="sw-panel m-row-enter" style={{ '--i': 4 }} aria-label="Audit log">
              <h2 className="sw-h">Audit log</h2>
              <ol className="sw-log">{audit.map((e, i) => <li key={i} className="m-row-enter" style={{ '--i': i }}><span>{e.at}</span><span>{e.msg}</span></li>)}</ol>
            </section>
          )}
        </div>
      </div>
      <WhatHappened items={[
        { title: 'File complaint.', body: 'The text is captured as a case. Nothing leaves your browser.' },
        { title: 'Triage.', body: 'Keyword and pattern rules decide whether the author looks like a customer, a troll or a bot, then pick a category and urgency, listing every rule that fired.' },
        { title: 'Review draft.', body: 'BM25 ranks the fictional policies against the complaint. Samples show a prepared draft; your own complaints get a template reply filled from the top policy.' },
        { title: 'Approve action.', body: 'Refunds, temporary credits and fee waivers are only proposed. Code checks them against the mock ledger, then the action waits for you. Your approval is bound to a digest of the exact arguments: edit the amount and an old approval is refused. The executor re-validates before it runs.' },
      ]} />
    </div>
  )
}
