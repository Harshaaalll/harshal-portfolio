import { useEffect, useState } from 'react'
import { projects } from '../data/projects.js'
import { statusOf } from '../demos/registry.js'
import { prefersReducedMotion } from '../lib/motion.js'

const FIELDS = [
  ['name', 'Harshal Bhambhani'],
  ['education', 'BITS Pilani Hyderabad'],
  ['role', 'AI Engineer at OTO Capital'],
  ['focus', 'voice and LLM agents for regulated finance'],
  ['method', 'build → evaluate → ship'],
]

const FULL = FIELDS.map(([k, v]) => `${k}: "${v}"`)
const TOTAL = FULL.reduce((n, l) => n + l.length, 0)

export default function TerminalCard() {
  const [typed, setTyped] = useState(() => (prefersReducedMotion() ? TOTAL : 0))

  useEffect(() => {
    if (typed >= TOTAL) return undefined
    const t = setTimeout(() => setTyped((n) => Math.min(TOTAL, n + 2)), 22)
    return () => clearTimeout(t)
  }, [typed])

  const live = projects.filter((p) => statusOf(p) === 'live').length
  const building = projects.filter((p) => statusOf(p) === 'building').length

  let left = typed
  const done = typed >= TOTAL

  return (
    <figure className="terminal" aria-label="Profile summary">
      <div className="terminal-bar" aria-hidden="true">
        <span className="tdot" />
        <span className="tdot" />
        <span className="tdot" />
        <span className="terminal-title">profile.card</span>
      </div>
      {/* Screen readers get the full text at once; the typing is visual only. */}
      <dl className="sr-only">
        {FIELDS.map(([k, v]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <pre className="terminal-body" aria-hidden="true">
        <span className="t-prompt">$ cat profile.card</span>
        {'\n'}
        {FIELDS.map(([k], i) => {
          const line = FULL[i]
          const shown = Math.max(0, Math.min(line.length, left))
          left -= line.length
          if (shown === 0) return null
          const keyPart = line.slice(0, Math.min(shown, k.length + 1))
          const valPart = shown > k.length + 1 ? line.slice(k.length + 1, shown) : ''
          const typingHere = shown < line.length
          return (
            <span key={k} className="t-line">
              <span className="t-key">{keyPart}</span>
              <span className="t-val">{valPart}</span>
              {typingHere && <span className="t-caret" />}
              {'\n'}
            </span>
          )
        })}
        {done && <span className="t-caret" />}
      </pre>
      <figcaption className="terminal-foot">
        <span className="pill-live-dot" aria-hidden="true" />
        {live} live {live === 1 ? 'demo' : 'demos'} · {building} building
      </figcaption>
    </figure>
  )
}
