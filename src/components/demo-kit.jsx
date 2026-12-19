// Shared building blocks for demos. Demo builders import from here; they never edit this file.
import { useId, useState } from 'react'

export { ModeBadge } from './badges.jsx'

/** Numbered "how to use it" walkthrough from meta.steps. `active` (0-based) highlights a step. */
export function Stepper({ steps = [], active = -1 }) {
  return (
    <ol className="stepper" aria-label="How to use this demo">
      {steps.map((s, i) => (
        <li key={s.title} className={i === active ? 'is-active' : i < active ? 'is-done' : ''} aria-current={i === active ? 'step' : undefined}>
          <span className="stepper-num" aria-hidden="true">{i + 1}</span>
          <div>
            <strong>{s.title}</strong>
            <p>{s.body}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}

/** One-click sample case. */
export function SampleButton({ children = 'Try a sample', onClick, disabled, ...rest }) {
  return (
    <button type="button" className="btn btn-sm sample-btn" onClick={onClick} disabled={disabled} {...rest}>
      <span aria-hidden="true">▶</span> {children}
    </button>
  )
}

/**
 * "What just happened" panel. `items`: [{ title, body }] explained in order.
 * Pass `children` instead for custom content.
 */
export function WhatHappened({ items, children, title = 'What just happened', defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen)
  const id = useId()
  return (
    <section className="what-happened" aria-labelledby={`${id}-h`}>
      <button type="button" className="what-happened-head" aria-expanded={open} aria-controls={`${id}-b`} onClick={() => setOpen((o) => !o)}>
        <span id={`${id}-h`}>{title}</span>
        <span aria-hidden="true">{open ? '−' : '+'}</span>
      </button>
      {open && (
        <div id={`${id}-b`} className="what-happened-body">
          {items ? (
            <ol>
              {items.map((it, i) => (
                <li key={i}>
                  <strong>{it.title}</strong>
                  {it.body && <span> {it.body}</span>}
                </li>
              ))}
            </ol>
          ) : (
            children
          )}
        </div>
      )}
    </section>
  )
}

/** Inline label for anything not computed live. */
export function Prepared({ kind = 'prepared', children }) {
  const text = children || (kind === 'replay' ? 'Replay of a recorded run' : 'Prepared output')
  return <span className={`prepared-label prepared-${kind}`}>{text}</span>
}
