// The cards inside TryHere. Every number comes from projects.js, the gate or the saved match.
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { projectBySlug } from '../../data/projects.js'
import { MATCHES } from '../../demos/cricket-ai/matches.js'
import { chance, place, scoreAt } from '../../demos/cricket-ai/replay.js'
import { LADDER } from '../../demos/negotiation-gate/gate.js'
import { useReducedMotion } from '../../lib/motion.js'

const rupees = (n) => `₹${n.toLocaleString('en-IN')}`
/** "511 of 620" as [511, 620], so the pictures below can never drift from the text. */
export const pair = (value) => value.match(/^([\d,]+) of ([\d,]+)$/).slice(1).map((n) => Number(n.replace(/,/g, '')))

function Gate() {
  const [amount, setAmount] = useState(900)
  const ok = LADDER.includes(amount)
  return (
    <>
      <p className="try-ask">What may the agent offer?</p>
      <p className="try-big">{rupees(amount)}</p>
      <input
        type="range"
        min="600"
        max={LADDER[0]}
        step="50"
        value={amount}
        aria-label="Amount the agent wants to offer"
        aria-valuetext={rupees(amount)}
        onChange={(e) => setAmount(Number(e.target.value))}
      />
      <p className={ok ? 'try-say' : 'try-say is-no'} role="status">
        <strong>{ok ? 'On the list' : 'Refused'}</strong>
        {ok ? 'An approved figure. The gate also checks that it is offered in the right order.' : 'Not an approved figure, so the gate turns it down.'}
      </p>
      <p className="try-note">Fictional loan. Approved figures: {LADDER.map(rupees).join(', ')}.</p>
    </>
  )
}

const M = MATCHES[0]
const LAST = M.P.length - 1
const line = (to) => Array.from({ length: to + 1 }, (_, i) => `${(place(M, i) * 300).toFixed(1)},${(105 - M.P[i] / 10).toFixed(1)}`).join(' ')
const WHOLE = line(LAST)

function Cricket() {
  const [at, setAt] = useState(M.I.indexOf(2))
  const s = scoreAt(M, at)
  const pct = chance(M, at)
  return (
    <>
      <p className="try-ask">{M.label}, T20I</p>
      <div className="try-split">
        <p>
          <span className="try-big">{pct}%</span> chance India wins
        </p>
        <p>
          {s.team} <strong>{s.score}</strong>
          <br />
          after {s.overs} overs
        </p>
      </div>
      <svg className="try-chart" viewBox="0 0 300 110" aria-hidden="true">
        <polyline className="try-line-all" points={WHOLE} />
        <polyline className="try-line" points={line(at)} />
        <circle cx={place(M, at) * 300} cy={105 - M.P[at] / 10} r="5" />
      </svg>
      <input
        type="range"
        min="0"
        max={LAST}
        value={at}
        aria-label="Move through the match"
        aria-valuetext={`${s.team} ${s.score} after ${s.overs} overs. India ${pct}%`}
        onChange={(e) => setAt(Number(e.target.value))}
      />
      <p className="try-note">Replay of the model&apos;s saved output. Scores: Cricsheet.</p>
    </>
  )
}

const REFUND = {
  waiting: ['Refund of ₹499 is waiting for you', '“I was charged twice for one payment.”'],
  yes: ['Refund sent, once', 'Pressing again would not send it twice.'],
  no: ['No money moved', 'The refund was turned down by a person.'],
}

function Sanwaad() {
  const [state, setState] = useState('waiting')
  const [title, text] = REFUND[state]
  // aria-disabled, not disabled: a pressed button keeps the keyboard focus.
  const decide = (answer) => setState((now) => (now === 'waiting' ? answer : now))
  return (
    <>
      <p className="try-ask">You are the person who approves refunds.</p>
      <p className={state === 'no' ? 'try-say is-no' : 'try-say'} role="status">
        <strong>{title}</strong>
        {text}
      </p>
      <div className="try-two">
        <button type="button" className="btn btn-primary" onClick={() => decide('yes')} aria-disabled={state !== 'waiting'}>
          Approve
        </button>
        <button type="button" className="btn" onClick={() => decide('no')} aria-disabled={state !== 'waiting'}>
          Say no
        </button>
      </div>
      {state !== 'waiting' && (
        <button type="button" className="btn btn-text try-again" onClick={() => setState('waiting')}>
          Start again
        </button>
      )}
      <p className="try-note">Made-up complaint. A small picture of the approval step, not the live app.</p>
    </>
  )
}

const TABS = ['Found', 'Shown', 'Tricked']
const R = 62
const AROUND = 2 * Math.PI * R

function CiteClause() {
  const [tab, setTab] = useState(0)
  const { value, label } = projectBySlug.regrag.kpis[tab]
  const [part, all] = pair(value)
  return (
    <>
      <p className="try-ask">How it did in its test</p>
      <div className="try-seg" role="group" aria-label="Which score">
        {TABS.map((t, i) => (
          <button key={t} type="button" aria-pressed={i === tab} onClick={() => setTab(i)}>
            {t}
          </button>
        ))}
      </div>
      <div className="try-ring">
        <svg viewBox="0 0 150 150" aria-hidden="true">
          <circle cx="75" cy="75" r={R} />
          <circle className="is-part" cx="75" cy="75" r={R} style={{ strokeDasharray: `${(part / all) * AROUND} ${AROUND}` }} />
        </svg>
        <p>
          <span className="try-big">{part}</span> of {all}
        </p>
      </div>
      <p className="try-note" role="status">{label}. Questions written by AI agents, not checked by a person.</p>
    </>
  )
}

function Audit() {
  const reduced = useReducedMotion()
  const [broken, all] = pair(projectBySlug['voice-agent-audit'].metrics[0].value)
  const [shown, setShown] = useState(-1) // -1: not started
  const running = shown >= 0 && shown < all
  useEffect(() => {
    if (!running) return undefined
    const t = setTimeout(() => setShown((n) => n + 1), 140)
    return () => clearTimeout(t)
  }, [running, shown])
  const done = shown === all
  return (
    <>
      <p className="try-ask">Is this small AI bot ready for customers?</p>
      <ul className="try-rules" aria-hidden="true">
        {Array.from({ length: all }, (_, i) => {
          const bad = i >= all - broken
          return <li key={i} className={i < shown ? (bad ? 'is-bad' : 'is-ok') : undefined}>{i < shown ? (bad ? '✕' : '✓') : ''}</li>
        })}
      </ul>
      <p className={done ? 'try-say is-no' : 'try-say'} role="status">
        <strong>{done ? 'Red: not ready' : running ? 'Checking' : 'Not checked yet'}</strong>
        {done ? `It broke ${broken} of the ${all} rules that could be tested.` : `${all} rules could be tested.`}
      </p>
      <button type="button" className="btn btn-primary try-wide" aria-disabled={running} onClick={() => !running && setShown(reduced ? all : 0)}>
        {done ? 'Show it again' : 'Run the check'}
      </button>
      <p className="try-note">Replay of a finished test with fake callers.</p>
    </>
  )
}

export const CARDS = [
  { slug: 'negotiation-gate', short: 'Voice gate', Card: Gate },
  { slug: 'sanwaad', short: 'Refunds', Card: Sanwaad },
  { slug: 'voice-agent-audit', short: 'Bot test', Card: Audit },
  { slug: 'regrag', short: 'Bank rules', Card: CiteClause },
  { slug: 'cricket-ai', short: 'Cricket', Card: Cricket },
]

export default function TryCards({ start = 0 }) {
  const [open, setOpen] = useState(start)
  const { slug, Card } = CARDS[open]
  const { title } = projectBySlug[slug]
  return (
    <>
      <div className="try-picks" role="group" aria-label="Pick a project to try">
        {CARDS.map((c, i) => (
          <button
            key={c.slug}
            type="button"
            aria-pressed={i === open}
            onClick={(e) => {
              setOpen(i)
              e.currentTarget.scrollIntoView?.({ block: 'nearest', inline: 'center' })
            }}
          >
            {c.short}
          </button>
        ))}
      </div>
      <article className="card try-card">
        <h3>{title}</h3>
        <Card key={slug} />
        <Link className="try-open" to={`/projects/${slug}`}>
          Open the full demo<span className="sr-only">: {title}</span>
        </Link>
      </article>
    </>
  )
}
