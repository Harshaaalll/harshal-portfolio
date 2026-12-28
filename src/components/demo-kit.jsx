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
 * The body stays mounted (so aria-controls always points at something) and collapses with the
 * grid-rows accordion in demo.css; when closed it is inert, so it is out of the tab order and
 * the accessibility tree.
 */
export function WhatHappened({ items, children, title = 'What just happened', defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen)
  const id = useId()
  return (
    <section className="what-happened" aria-labelledby={`${id}-h`}>
      <button type="button" className="what-happened-head" aria-expanded={open} aria-controls={`${id}-b`} onClick={() => setOpen((o) => !o)}>
        <span id={`${id}-h`}>{title}</span>
        <span className="what-happened-sign" aria-hidden="true">{open ? '−' : '+'}</span>
      </button>
      <div id={`${id}-b`} className={`m-accordion${open ? ' is-open' : ''}`} inert={!open}>
        <div className="m-accordion-inner">
          <div className="what-happened-body">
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
        </div>
      </div>
    </section>
  )
}

const VERDICT_LABEL = { approved: 'Approved', refused: 'Refused', abstained: 'Abstained', info: '' }

/** Small verdict mark. The approved tick draws itself (.m-check); the others are static. */
function VerdictIcon({ verdict, draw }) {
  if (verdict === 'info') return null
  const path = verdict === 'approved' ? 'M3 8.5l3.2 3.2L13 5' : verdict === 'refused' ? 'M4 4l8 8M12 4l-8 8' : 'M4 8h8'
  return (
    <svg className="call-icon" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false">
      <path className={draw && verdict === 'approved' ? 'm-check' : undefined} d={path} pathLength="1" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/**
 * One tool call as a native <details> row. Collapsed it is one mono line,
 * `propose_offer(1200) → Refused: ladder_skip`; open it shows the args, the rule id and the reason.
 *
 * Props:
 *   fn          function name, e.g. 'propose_offer'
 *   args        argument string shown inside the brackets, e.g. '1200' or 'amount: 1200'
 *   verdict     'approved' | 'refused' | 'abstained' | 'info' (default 'info')
 *   verdictText text after the arrow; default is the verdict word, plus `: rule` when not approved
 *   rule        rule id, e.g. 'ladder_skip'
 *   reason      plain sentence saying why
 *   children    extra body content, after the args, rule and reason
 *   defaultOpen start open (default false)
 *   index       position in a list; sets --i for the 40ms row-enter stagger (default 0)
 *   animate     play the row-enter, check and shake motion on mount (default true)
 *   className   extra classes on the <details>
 */
export function CallRow({ fn, args = '', verdict = 'info', verdictText, rule, reason, children, defaultOpen = false, index = 0, animate = true, className = '' }) {
  const v = VERDICT_LABEL[verdict] !== undefined ? verdict : 'info'
  const text = verdictText ?? (VERDICT_LABEL[v] ? `${VERDICT_LABEL[v]}${rule && v !== 'approved' ? `: ${rule}` : ''}` : rule || '')
  const shake = animate && (v === 'refused' || v === 'abstained')
  const cls = ['call-row', `call-${v}`, animate && 'm-row-enter', className].filter(Boolean).join(' ')
  const hasBody = Boolean(args || rule || reason || children)
  return (
    <details className={cls} open={defaultOpen || undefined} style={{ '--i': index }}>
      <summary className="call-summary">
        <span className="call-chevron" aria-hidden="true" />
        <code className="call-line">
          <span className="call-fn">{fn}</span>(<span className="call-args">{args}</span>)
        </code>
        {text && (
          <>
            <span className="call-arrow" aria-hidden="true">→</span>
            <span className={`call-verdict${shake ? ' m-shake' : ''}`}>
              <VerdictIcon verdict={v} draw={animate} />
              {text}
            </span>
          </>
        )}
      </summary>
      {hasBody && (
        <div className="call-body">
          <dl className="call-facts">
            {args !== '' && (
              <>
                <dt>Args</dt>
                <dd><code>{args}</code></dd>
              </>
            )}
            {rule && (
              <>
                <dt>Rule</dt>
                <dd><code>{rule}</code></dd>
              </>
            )}
            {reason && (
              <>
                <dt>Reason</dt>
                <dd>{reason}</dd>
              </>
            )}
          </dl>
          {children}
        </div>
      )}
    </details>
  )
}

/** Inline label for anything not computed live. */
export function Prepared({ kind = 'prepared', children }) {
  const text = children || (kind === 'replay' ? 'Replay of a recorded run' : 'Prepared output')
  return <span className={`prepared-label prepared-${kind}`}>{text}</span>
}

/** A spoken Hinglish line with its plain English underneath, when there is one. */
export function Spoken({ text, english }) {
  return (
    <>
      <span lang="hi-Latn">{text}</span>
      {english && <span className="spoken-en">{english}</span>}
    </>
  )
}
