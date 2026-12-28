import { useMemo, useRef, useState } from 'react'
import { SampleButton, Spoken, WhatHappened, Prepared, CallRow } from '../../components/demo-kit.jsx'
import { useReducedMotion } from '../../lib/motion.js'
import { CALLS, POLICY } from './calls.js'
import { audit, RULES } from './rules.js'
import { englishFor } from '../hinglish.js'
import './audit.css'

const VERDICT = {
  pass: { title: 'Pass', body: 'Every rule check passed.' },
  review: { title: 'Needs review', body: 'No critical rule failed, but some did.' },
  fail: { title: 'Fail', body: 'At least one critical rule failed.' },
}

// The call that fails the audit is the point of the demo: it is listed first and opens on mount.
const THESIS_ID = 'violations'
const SAMPLES = [...CALLS.filter((c) => c.id === THESIS_ID), ...CALLS.filter((c) => c.id !== THESIS_ID)]

const turnList = (turns) => turns.map((t) => t + 1).join(', ')

/** Reason sentence for one rule result. */
function reasonFor(r) {
  if (r.pass) return `${r.name}: passed.`
  const where = r.turns.length ? ` Failed on turn ${turnList(r.turns)}.` : ''
  return r.detail ? `${r.detail}${where}` : `${r.name}: failed (${r.severity}).${where}`
}

export default function Demo() {
  const reduced = useReducedMotion()
  const [call, setCall] = useState(() => structuredClone(SAMPLES[0]))
  // How many times the checks have run on this call; 0 = not run. The first sample opens already run.
  const [runs, setRuns] = useState(1)
  const [replay, setReplay] = useState(true) // true while showing the opening replay, untouched
  const [editing, setEditing] = useState(false)
  const [focusRule, setFocusRule] = useState(null)
  const turnRefs = useRef([])

  const result = useMemo(() => audit(call, POLICY), [call])
  const original = CALLS.find((c) => c.id === call.id)
  const edited = JSON.stringify({ s: call.start, t: call.turns }) !== JSON.stringify({ s: original.start, t: original.turns })
  const checked = runs > 0

  function load(c) {
    setCall(structuredClone(c))
    setRuns(0)
    setReplay(false)
    setFocusRule(null)
  }

  function run() {
    setRuns((n) => n + 1)
    setReplay(false)
  }

  function focus(ruleId) {
    setFocusRule(ruleId)
    const r = result.results.find((x) => x.id === ruleId)
    if (ruleId && r?.turns.length) turnRefs.current[r.turns[0]]?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'nearest' })
  }

  /** Toggle a rule's highlight (flag chips). */
  function pick(ruleId) {
    focus(focusRule === ruleId ? null : ruleId)
  }

  /** A CallRow summary was clicked or activated with Enter or Space: opening it highlights its turns. */
  function onRowClick(e, ruleId) {
    const summary = e.target.closest('summary')
    if (!summary) return
    const opening = !summary.parentElement.open
    if (opening) focus(ruleId)
    else if (focusRule === ruleId) setFocusRule(null)
  }

  function editCall(next) {
    setCall(next)
    setReplay(false)
  }
  const setTurn = (i, text) => editCall({ ...call, turns: call.turns.map((t, j) => (j === i ? { ...t, text } : t)) })
  const focusTurns = new Set(result.results.find((r) => r.id === focusRule)?.turns || [])

  return (
    <div className="va">
      <p className="va-note">Fictional Hinglish calls written for this demo. The lender, people and amounts are invented.</p>
      <div className="va-bar" role="group" aria-label="Sample calls">
        {SAMPLES.map((c) => (
          <SampleButton key={c.id} onClick={() => load(c)} aria-pressed={call.id === c.id}
            className={`btn btn-sm sample-btn${c.id === THESIS_ID ? ' va-thesis' : ''}`}>{c.label}</SampleButton>
        ))}
      </div>

      <div className="va-grid">
        <section className="va-panel" aria-labelledby="va-t-h">
          <div className="va-head">
            <h2 className="va-h" id="va-t-h">Transcript: {call.label}</h2>
            <label className="va-switch"><input type="checkbox" checked={editing} onChange={(e) => setEditing(e.target.checked)} /> Edit transcript</label>
          </div>
          <div className="va-meta">
            <label>Call started <input className="va-time" value={call.start} onChange={(e) => editCall({ ...call, start: e.target.value })} aria-describedby="va-window" /></label>
            <span id="va-window">Allowed window {POLICY.windowStart} to {POLICY.windowEnd}</span>
            {edited && <button type="button" className="btn btn-sm" onClick={() => load(original)}>Reset sample</button>}
          </div>
          <ol className="va-turns" key={call.id}>
            {call.turns.map((t, i) => {
              const fl = checked ? result.flags[i] || [] : []
              return (
                <li key={i} ref={(el) => (turnRefs.current[i] = el)}
                  className={`va-turn m-row-enter is-${t.who} ${fl.length ? 'is-flagged' : ''} ${focusTurns.has(i) && checked ? 'is-focus' : ''}`}
                  style={{ '--i': i }}>
                  <span className="va-who">{t.who === 'agent' ? 'Agent' : 'Borrower'}, turn {i + 1}</span>
                  {editing ? (
                    <textarea className="va-edit" value={t.text} onChange={(e) => setTurn(i, e.target.value)} aria-label={`Edit turn ${i + 1}`} />
                  ) : (
                    <div className="va-bubble"><Spoken text={t.text} english={englishFor(t.text)} /></div>
                  )}
                  {fl.length > 0 && (
                    <div className="va-flags">
                      {fl.map((f, k) => <button type="button" key={k} className="va-flag" aria-pressed={focusRule === f.rule} onClick={() => pick(f.rule)}>{f.msg}</button>)}
                    </div>
                  )}
                </li>
              )
            })}
          </ol>
        </section>

        <section className="va-panel" aria-labelledby="va-s-h" aria-live="polite">
          <div className="va-head">
            <h2 className="va-h" id="va-s-h">Scorecard</h2>
            <button type="button" className="btn btn-primary btn-sm" onClick={run}>{checked ? 'Re-run checks' : 'Run checks'}</button>
          </div>
          {replay && <p className="va-replay"><Prepared kind="replay">Replay of a sample call</Prepared> The checks below ran on load. Edit the transcript or pick another call to run them again.</p>}
          {!checked ? (
            <div className="va-empty"><strong>Checks not run yet</strong><span>{RULES.length} deterministic rules will run on this transcript in your browser.</span></div>
          ) : (
            <>
              <Verdict result={result} run={runs} />
              <ul className="va-rules" key={runs}>
                {result.results.map((r, i) => (
                  <li key={r.id} onClick={(e) => onRowClick(e, r.id)}>
                    <CallRow fn="check_rule" args={r.id} index={i}
                      verdict={r.pass ? 'approved' : 'refused'}
                      verdictText={r.pass ? 'Pass' : `Fail: ${r.severity}`}
                      rule={r.id} reason={reasonFor(r)}
                      className={focusRule === r.id ? 'is-focus' : ''} />
                  </li>
                ))}
              </ul>
              <p className="va-hint">Open a check to highlight its turns in the transcript.</p>
            </>
          )}
          <div className="va-judge">
            <div className="va-head"><strong>LLM judge</strong><Prepared>Prepared judge output</Prepared></div>
            <dl>
              <dt>Tone</dt><dd>{original.judge.tone}</dd>
              <dt>Empathy</dt><dd>{original.judge.empathy}</dd>
              <dt>Resolution</dt><dd>{original.judge.resolution}</dd>
            </dl>
            <p>{original.judge.rationale}</p>
            {edited && <p className="va-stale">You edited this call. The judge text describes the original sample; only the rule checks above are recomputed live.</p>}
          </div>
        </section>
      </div>

      <WhatHappened items={[
        { title: 'Load call.', body: 'The page opens on a replay of the call with violations. Every turn and the start time can be edited, or another sample loaded.' },
        { title: 'Run checks.', body: 'Deterministic pattern and state rules run in order. A small state machine tracks whether the agent asked a verification question and got a non-denial answer, or heard "wrong number", before any amount or EMI is mentioned.' },
        { title: 'Inspect turns.', body: 'Each failure is pinned to the turn that caused it. Open a check_rule row or click a red chip to highlight its turns. Edit a turn and the flags update as you type.' },
        { title: 'Read verdict.', body: 'Any critical failure (hours, verification, third-party disclosure, threats) means Fail; other failures mean Needs review. The judge panel shows a prepared judgement for the unedited sample, as a second layer the rules cannot cover, like tone.' },
      ]} />
    </div>
  )
}

function Verdict({ result, run }) {
  const v = VERDICT[result.verdict]
  const passed = result.results.filter((r) => r.pass).length
  const total = result.results.length
  const C = 2 * Math.PI * 18
  return (
    <div className={`va-verdict m-row-enter is-${result.verdict}`}>
      <svg className="va-dial" viewBox="0 0 44 44" aria-hidden="true">
        <circle cx="22" cy="22" r="18" fill="none" stroke="var(--border)" strokeWidth="5" />
        <circle cx="22" cy="22" r="18" fill="none" strokeWidth="5" strokeLinecap="round" transform="rotate(-90 22 22)"
          stroke={result.verdict === 'pass' ? 'var(--pa-teal)' : result.verdict === 'review' ? 'var(--pa-amber)' : 'var(--pa-rose)'}
          strokeDasharray={`${(passed / total) * C} ${C}`} />
      </svg>
      <div>
        <strong>{v.title}</strong>
        <span>{v.body} <span className="m-pop" key={`${run}-${passed}`}>{passed}</span> of {total} rules passed (computed live).</span>
      </div>
    </div>
  )
}
