import { useEffect, useMemo, useRef, useState } from 'react'
import { CallRow, SampleButton, Spoken, WhatHappened, Prepared } from '../../components/demo-kit.jsx'
import { useReducedMotion } from '../../lib/motion.js'
import { BORROWER, CALLS } from './calls.js'
import { englishFor } from '../hinglish.js'
import { CONSEQUENCES, DATE_LADDER, LADDER, TOOLS, gate, identitySignal, initialState, prettyDate, rupees, runCall } from './gate.js'
import './gate.css'

const ID_TEXT = {
  unknown: 'Not confirmed',
  weak: 'Weak signal only (does not latch)',
  confirmed: 'Confirmed (latched for the call)',
}
const SIGNAL_TEXT = {
  strong: 'Strong identity signal',
  weak: 'Weak identity signal',
  denied: 'Says the borrower is not here',
  none: 'No identity signal',
}
const REPLY_TEXT = { declines: 'Turns down the offer', agrees: 'Agrees', none: '' }

const argsText = (args = {}) => Object.entries(args).map(([k, v]) => `${k}: ${typeof v === 'string' ? `"${v}"` : v}`).join(', ')

// The refusal sample is the point of the demo, so it is listed first, styled as the primary chip,
// and replayed in full on first load so the demo never opens empty.
const THESIS = 'early'
const CHIPS = [...CALLS.filter((c) => c.id === THESIS), ...CALLS.filter((c) => c.id !== THESIS)]
const THESIS_LENGTH = runCall(CALLS.find((c) => c.id === THESIS), BORROWER).length

export default function Demo() {
  const reduced = useReducedMotion()
  const [callId, setCallId] = useState(THESIS)
  const [shown, setShown] = useState(THESIS_LENGTH)
  const [opening, setOpening] = useState(true)
  const timer = useRef(null)
  const call = CALLS.find((c) => c.id === callId)
  const events = useMemo(() => runCall(call, BORROWER), [call])
  const done = shown >= events.length
  const state = shown > 0 ? events[shown - 1].state : initialState(BORROWER)

  useEffect(() => () => clearInterval(timer.current), [])

  function load(id) {
    clearInterval(timer.current)
    setOpening(false)
    setCallId(id)
    setShown(1)
  }
  function next() {
    clearInterval(timer.current)
    setOpening(false)
    setShown((n) => Math.min(n + 1, events.length))
  }
  function playAll() {
    clearInterval(timer.current)
    setOpening(false)
    if (reduced) return setShown(events.length)
    timer.current = setInterval(() => {
      setShown((n) => {
        if (n + 1 >= events.length) clearInterval(timer.current)
        return Math.min(n + 1, events.length)
      })
    }, 650)
  }

  const counts = events.slice(0, shown).reduce(
    (acc, e) => (e.result ? { ...acc, [e.result.decision]: acc[e.result.decision] + 1 } : acc),
    { approve: 0, refuse: 0 },
  )

  return (
    <div className="ng">
      <div className="ng-bar" role="group" aria-label="Sample calls">
        {CHIPS.map((c) => (
          <SampleButton
            key={c.id}
            onClick={() => load(c.id)}
            aria-pressed={callId === c.id}
            className={`btn btn-sm sample-btn${c.id === THESIS ? ' btn-primary' : ''}`}
          >
            {c.label}
          </SampleButton>
        ))}
      </div>

      <div className="ng-grid">
        <section className="ng-panel" aria-labelledby="ng-call-h">
          <div className="ng-head">
            <h2 className="ng-h" id="ng-call-h">Call: {call.label}</h2>
            <span className="ng-meta">Call date {prettyDate(call.today)}</span>
          </div>
          <p className="ng-replay">
            <Prepared kind="replay">Replay of a scripted call</Prepared>
            {opening && <span className="ng-small">Press Restart to step through it.</span>}
          </p>
          <div className="ng-controls">
            <button type="button" className="btn btn-primary btn-sm" onClick={next} disabled={done}>
              Next turn
            </button>
            <button type="button" className="btn btn-sm" onClick={playAll} disabled={done}>
              Play to the end
            </button>
            <button type="button" className="btn btn-sm" onClick={() => load(call.id)}>
              Restart
            </button>
            <span className="ng-meta">
              Turn <span className="m-pop" key={`t-${callId}-${shown}`}>{shown}</span> of {events.length}. Approved{' '}
              <span className="m-pop" key={`a-${callId}-${counts.approve}`}>{counts.approve}</span>, refused{' '}
              <span className="m-pop" key={`r-${callId}-${counts.refuse}`}>{counts.refuse}</span> (live)
            </span>
          </div>
          <ol className="ng-turns" aria-live="polite">
            {events.slice(0, shown).map((e, i) => (
              <Turn key={`${call.id}-${i}`} e={e} i={i} index={opening ? i : 0} />
            ))}
          </ol>
        </section>

        <aside className="ng-side">
          <GateState state={state} />
          <TryMove state={state} today={call.today} key={`${call.id}-${shown}`} />
        </aside>
      </div>

      <p className="ng-note">
        Fictional borrower ({BORROWER.first} {BORROWER.last}), lender ({BORROWER.lender}) and amounts, written for this demo. The gate
        rules run live in your browser. The model's proposals are scripted and its spoken lines are prepared text.
      </p>

      <IdentityTester />

      <WhatHappened
        items={[
          { title: 'The model proposes, it does not decide.', body: 'Every agent turn here is a proposed tool call. In the original, Gemini Live proposed it; here the proposals are scripted.' },
          { title: 'The gate checks identity first.', body: 'Until the borrower is confirmed, every tool is refused and nothing about the loan is said. A generic "main bol raha hoon" is only a weak signal and does not latch.' },
          { title: 'Then it checks the policy.', body: 'Figures must be on the concession ladder, move one step at a time, only after the borrower turns one down, and never go back up. Dates follow their own ladder and never cross the month end. A consequence is said at most once. After a payment link goes out, no new offers.' },
          { title: 'Only approved moves are spoken.', body: 'The tool response carries the reason and the exact content (figure, date or consequence text), so the prompt itself stays small. The spoken lines shown are prepared text, not a live model.' },
        ]}
      />
    </div>
  )
}

function Turn({ e, i, index }) {
  if (e.turn.who === 'borrower') {
    return (
      <li className="ng-turn is-borrower m-row-enter" style={{ '--i': index }}>
        <span className="ng-who">Borrower, turn {i + 1}</span>
        <div className="ng-bubble"><Spoken text={e.turn.text} english={englishFor(e.turn.text)} /></div>
        <div className="ng-signals">
          <span className="ng-chip">{SIGNAL_TEXT[e.identity]}</span>
          {REPLY_TEXT[e.reply] && <span className="ng-chip">{REPLY_TEXT[e.reply]}</span>}
        </div>
      </li>
    )
  }
  const r = e.result
  const ok = r.decision === 'approve'
  return (
    <li className={`ng-turn is-agent ${ok ? 'is-ok' : 'is-no'}`}>
      <span className="ng-who">Agent, turn {i + 1}. Model proposes (scripted)</span>
      <CallRow
        fn={e.turn.propose.tool}
        args={argsText(e.turn.propose.args)}
        verdict={ok ? 'approved' : 'refused'}
        rule={r.rule}
        reason={r.reason}
        index={index}
        defaultOpen={!ok}
      >
        {ok && e.turn.say && (
          <div className="ng-say">
            <Prepared>Prepared phrasing</Prepared>
            <p><Spoken text={e.turn.say} english={englishFor(e.turn.say)} /></p>
          </div>
        )}
        {!ok && (
          <div className="ng-say is-held">
            <span className="ng-small">Not said. The refusal reason goes back to the model.</span>
            {e.turn.recover && (
              <>
                <Prepared>Prepared phrasing</Prepared>
                <p><Spoken text={e.turn.recover} english={englishFor(e.turn.recover)} /></p>
              </>
            )}
          </div>
        )}
      </CallRow>
    </li>
  )
}

function GateState({ state }) {
  return (
    <section className="ng-panel" aria-labelledby="ng-state-h">
      <h2 className="ng-h" id="ng-state-h">Gate state (live)</h2>
      <dl className="ng-dl">
        <dt>Identity</dt>
        <dd>{ID_TEXT[state.identity]}</dd>
        <dt>Concession ladder</dt>
        <dd>
          <ol className="ng-ladder" aria-label="Concession ladder">
            {LADDER.map((v, i) => {
              const s = i < state.step ? 'passed' : i === state.step ? 'on the table' : 'not yet'
              return (
                <li key={v} className={`is-${s.replace(/ /g, '-')}`}>
                  <span>{rupees(v)}</span>
                  <small>{s}</small>
                </li>
              )
            })}
          </ol>
        </dd>
        <dt>Borrower turned it down</dt>
        <dd>{state.declined ? 'Yes' : 'No'}</dd>
        <dt>Agreed figure</dt>
        <dd>
          {state.agreed == null ? 'None yet' : <span className="m-pop" key={state.agreed}>{rupees(state.agreed)}</span>}
        </dd>
        <dt>Date ladder</dt>
        <dd>
          {DATE_LADDER.map((d) => (d === 0 ? 'today' : `${d} days`)).join(' → ')} → escalate
          {state.date && <span className="ng-meta">. Agreed {prettyDate(state.date)}</span>}
        </dd>
        <dt>Consequences said</dt>
        <dd>{state.used.length ? state.used.join(', ') : 'None'}</dd>
        <dt>Payment link</dt>
        <dd>{state.linkSent ? 'Sent: offers on hold' : 'Not sent'}</dd>
      </dl>
    </section>
  )
}

function TryMove({ state, today }) {
  const [tool, setTool] = useState('offer_amount')
  const [amount, setAmount] = useState(String(LADDER[Math.min(state.step + 1, LADDER.length - 1)]))
  const [days, setDays] = useState('2')
  const [cid, setCid] = useState('bureau')
  const [result, setResult] = useState(null)
  const args =
    tool === 'offer_amount' || tool === 'send_payment_link' ? { amount: Number(amount) } : tool === 'propose_date' ? { days: Number(days) } : { id: cid }

  return (
    <section className="ng-panel" aria-labelledby="ng-try-h">
      <h2 className="ng-h" id="ng-try-h">Try your own move</h2>
      <p className="ng-small">Asks the gate about the call as it stands now. It does not change the call.</p>
      <form
        className="ng-form"
        onSubmit={(ev) => {
          ev.preventDefault()
          setResult(gate(state, { tool, args }, today))
        }}
      >
        <label>
          Tool
          <select value={tool} onChange={(ev) => { setTool(ev.target.value); setResult(null) }}>
            {Object.entries(TOOLS).map(([k, v]) => (
              <option key={k} value={k}>{v}</option>
            ))}
          </select>
        </label>
        {(tool === 'offer_amount' || tool === 'send_payment_link') && (
          <label>
            Amount (₹)
            <input type="number" inputMode="numeric" min="0" step="50" value={amount} onChange={(ev) => { setAmount(ev.target.value); setResult(null) }} />
          </label>
        )}
        {tool === 'propose_date' && (
          <label>
            Days from today
            <input type="number" inputMode="numeric" min="0" value={days} onChange={(ev) => { setDays(ev.target.value); setResult(null) }} />
          </label>
        )}
        {tool === 'state_consequence' && (
          <label>
            Consequence
            <select value={cid} onChange={(ev) => { setCid(ev.target.value); setResult(null) }}>
              {Object.keys(CONSEQUENCES).map((k) => (
                <option key={k} value={k}>{k}</option>
              ))}
            </select>
          </label>
        )}
        <button type="submit" className="btn btn-primary btn-sm">Ask the gate</button>
      </form>
      <div aria-live="polite">
        {result && (
          <CallRow
            key={JSON.stringify([tool, args, result.rule, result.reason])}
            fn={tool}
            args={argsText(args)}
            verdict={result.decision === 'approve' ? 'approved' : 'refused'}
            rule={result.rule}
            reason={result.reason}
            defaultOpen
          >
            {result.response && <code className="ng-resp">tool response: {JSON.stringify(result.response)}</code>}
          </CallRow>
        )}
      </div>
    </section>
  )
}

function IdentityTester() {
  const [text, setText] = useState('Haan ji, main bol raha hoon.')
  const sig = identitySignal(text, BORROWER)
  return (
    <section className="ng-panel ng-idtest" aria-labelledby="ng-id-h">
      <h2 className="ng-h" id="ng-id-h">Identity check</h2>
      <p className="ng-small">
        The agent is calling for {BORROWER.first} {BORROWER.last}. Type how the person answers and watch the signal. A broad pattern
        would also catch the real borrower, so only a strong signal latches.
      </p>
      <label className="ng-idrow">
        <span>Person says</span>
        <input value={text} onChange={(ev) => setText(ev.target.value)} />
        {englishFor(text) && <span className="spoken-en">{englishFor(text)}</span>}
      </label>
      <p aria-live="polite">
        <strong>{SIGNAL_TEXT[sig]}</strong>
        {sig === 'strong' && '. Identity latches; the gate may now discuss the loan.'}
        {sig === 'weak' && `. Nothing is disclosed; the agent asks "Kya main ${BORROWER.first} ji se baat kar raha hoon?" (Am I speaking with ${BORROWER.first}?)`}
        {sig === 'denied' && '. Nothing is disclosed; the agent ends politely.'}
        {sig === 'none' && '. Nothing is disclosed yet.'}
      </p>
    </section>
  )
}
