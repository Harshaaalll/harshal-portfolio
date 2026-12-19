import { useEffect, useMemo, useRef, useState } from 'react'
import { SampleButton, WhatHappened, Prepared } from '../../components/demo-kit.jsx'
import { useReducedMotion } from '../../lib/motion.js'
import { CALLS, POLICY } from './calls.js'
import { audit, RULES } from './rules.js'
import './audit.css'

const VERDICT = {
  pass: { title: 'Pass', body: 'Every rule check passed.' },
  review: { title: 'Needs review', body: 'No critical rule failed, but some did.' },
  fail: { title: 'Fail', body: 'At least one critical rule failed.' },
}

export default function Demo() {
  const reduced = useReducedMotion()
  const [call, setCall] = useState(null)
  const [revealed, setRevealed] = useState(-1) // number of rules shown; -1 = checks not run
  const [editing, setEditing] = useState(false)
  const [focusRule, setFocusRule] = useState(null)
  const timer = useRef(null)
  const turnRefs = useRef([])

  const result = useMemo(() => (call ? audit(call, POLICY) : null), [call])
  const original = call && CALLS.find((c) => c.id === call.id)
  const edited = call && original && JSON.stringify({ s: call.start, t: call.turns }) !== JSON.stringify({ s: original.start, t: original.turns })

  useEffect(() => () => clearInterval(timer.current), [])

  function load(c) {
    clearInterval(timer.current)
    setCall(structuredClone(c))
    setRevealed(-1)
    setFocusRule(null)
  }

  function run() {
    clearInterval(timer.current)
    if (reduced) return setRevealed(RULES.length)
    setRevealed(0)
    let n = 0
    timer.current = setInterval(() => {
      n += 1
      setRevealed(n)
      if (n >= RULES.length) clearInterval(timer.current)
    }, 220)
  }

  function pick(ruleId) {
    const next = focusRule === ruleId ? null : ruleId
    setFocusRule(next)
    const r = result?.results.find((x) => x.id === ruleId)
    if (next && r?.turns.length) turnRefs.current[r.turns[0]]?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'nearest' })
  }

  const setTurn = (i, text) => setCall((c) => ({ ...c, turns: c.turns.map((t, j) => (j === i ? { ...t, text } : t)) }))
  const checked = revealed >= RULES.length
  const focusTurns = new Set(result?.results.find((r) => r.id === focusRule)?.turns || [])

  return (
    <div className="va">
      <p className="va-note">Fictional Hinglish calls written for this demo. The lender, people and amounts are invented.</p>
      <div className="va-bar" role="group" aria-label="Sample calls">
        {CALLS.map((c) => <SampleButton key={c.id} onClick={() => load(c)} aria-pressed={call?.id === c.id}>{c.label}</SampleButton>)}
      </div>

      {!call ? (
        <div className="va-empty">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--pa-violet)" strokeWidth="1.6" aria-hidden="true">
            <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />
          </svg>
          <strong>Load a call to audit</strong>
          <span>Start with "Call with violations" to see the checks fire, then fix it by editing the transcript.</span>
        </div>
      ) : (
        <div className="va-grid">
          <section className="va-panel" aria-labelledby="va-t-h">
            <div className="va-head">
              <h2 className="va-h" id="va-t-h">Transcript · {call.label}</h2>
              <label className="va-switch"><input type="checkbox" checked={editing} onChange={(e) => setEditing(e.target.checked)} /> Edit transcript</label>
            </div>
            <div className="va-meta">
              <label>Call started <input className="va-time" value={call.start} onChange={(e) => setCall({ ...call, start: e.target.value })} aria-describedby="va-window" /></label>
              <span id="va-window">Allowed window {POLICY.windowStart} to {POLICY.windowEnd}</span>
              {edited && <button type="button" className="btn btn-sm" onClick={() => load(original)}>Reset sample</button>}
            </div>
            <ol className="va-turns">
              {call.turns.map((t, i) => {
                const fl = checked ? result.flags[i] || [] : []
                return (
                  <li key={i} ref={(el) => (turnRefs.current[i] = el)}
                    className={`va-turn is-${t.who} ${fl.length ? 'is-flagged' : ''} ${focusTurns.has(i) && checked ? 'is-focus' : ''}`}
                    style={{ animationDelay: reduced ? '0ms' : `${i * 40}ms` }}>
                    <span className="va-who">{t.who === 'agent' ? 'Agent' : 'Borrower'} · turn {i + 1}</span>
                    {editing ? (
                      <textarea className="va-edit" value={t.text} onChange={(e) => setTurn(i, e.target.value)} aria-label={`Edit turn ${i + 1}`} />
                    ) : (
                      <div className="va-bubble">{t.text}</div>
                    )}
                    {fl.length > 0 && (
                      <div className="va-flags">
                        {fl.map((f, k) => <button type="button" key={k} className="va-flag" onClick={() => pick(f.rule)}>{f.msg}</button>)}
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
              <button type="button" className="btn btn-primary btn-sm" onClick={run}>{revealed < 0 ? 'Run checks' : 'Re-run checks'}</button>
            </div>
            {revealed < 0 ? (
              <div className="va-empty"><strong>Checks not run yet</strong><span>{RULES.length} deterministic rules will run on this transcript in your browser.</span></div>
            ) : (
              <>
                {checked && <Verdict result={result} />}
                <ul className="va-rules">
                  {result.results.map((r, i) => {
                    const shown = i < revealed
                    return (
                      <li key={r.id}>
                        <button type="button" className={`va-rule ${shown ? '' : 'is-pending'}`} aria-pressed={focusRule === r.id} onClick={() => pick(r.id)} disabled={!shown}>
                          <span className={`va-icon ${!shown ? 'wait' : r.pass ? 'ok' : 'bad'}`} aria-hidden="true">{!shown ? '' : r.pass ? '✓' : '!'}</span>
                          <span>{r.name}{shown && !r.pass && <span className="va-sev"> · turn {r.turns.map((t) => t + 1).join(', ')}</span>}</span>
                          <span className="va-sev">{shown ? (r.pass ? 'pass' : r.severity) : '…'}</span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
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
      )}

      <WhatHappened items={[
        { title: 'Load call.', body: 'A sample transcript is copied into the page. Every turn and the start time can be edited.' },
        { title: 'Run checks.', body: 'Deterministic pattern and state rules run in order. A small state machine tracks whether the agent asked a verification question and got a non-denial answer, or heard "wrong number", before any amount or EMI is mentioned.' },
        { title: 'Inspect turns.', body: 'Each failure is pinned to the turn that caused it. Click a rule or a red chip to highlight its turns. Edit a turn and the flags update as you type.' },
        { title: 'Read verdict.', body: 'Any critical failure (hours, verification, third-party disclosure, threats) means Fail; other failures mean Needs review. The judge panel shows a prepared judgement for the unedited sample, as a second layer the rules cannot cover, like tone.' },
      ]} />
    </div>
  )
}

function Verdict({ result }) {
  const v = VERDICT[result.verdict]
  const passed = result.results.filter((r) => r.pass).length
  const total = result.results.length
  const C = 2 * Math.PI * 18
  return (
    <div className={`va-verdict is-${result.verdict}`}>
      <svg className="va-dial" viewBox="0 0 44 44" aria-hidden="true">
        <circle cx="22" cy="22" r="18" fill="none" stroke="var(--border)" strokeWidth="5" />
        <circle cx="22" cy="22" r="18" fill="none" strokeWidth="5" strokeLinecap="round" transform="rotate(-90 22 22)"
          stroke={result.verdict === 'pass' ? 'var(--pa-teal)' : result.verdict === 'review' ? 'var(--pa-amber)' : 'var(--pa-rose)'}
          strokeDasharray={`${(passed / total) * C} ${C}`} />
      </svg>
      <div>
        <strong>{v.title}</strong>
        <span>{v.body} {passed} of {total} rules passed (computed live).</span>
      </div>
    </div>
  )
}
