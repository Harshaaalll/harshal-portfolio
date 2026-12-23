import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { createElement as h } from 'react'
import { CallRow, WhatHappened } from './demo-kit.jsx'
import { Loading } from './DemoStatus.jsx'

const render = (el) => renderToStaticMarkup(el)
const demoCss = readFileSync(new URL('../styles/demo.css', import.meta.url), 'utf8')

describe('CallRow', () => {
  const refused = render(h(CallRow, { fn: 'propose_offer', args: '1200', verdict: 'refused', rule: 'ladder_skip', reason: 'The offer skipped a rung of the ladder.' }))

  it('is a native details row whose summary is the one-line call', () => {
    expect(refused).toMatch(/^<details class="call-row call-refused m-row-enter"/)
    const summary = refused.match(/<summary class="call-summary">([\s\S]*?)<\/summary>/)[1]
    const text = summary.replace(/<[^>]+>/g, '')
    expect(text).toBe('propose_offer(1200)→Refused: ladder_skip')
    expect(summary).toContain('<span class="call-fn">propose_offer</span>')
    expect(summary).toContain('<span class="call-arrow" aria-hidden="true">→</span>')
  })

  it('shows args, rule id and reason in the body', () => {
    const body = refused.match(/<div class="call-body">([\s\S]*)<\/div>/)[1]
    expect(body).toContain('<dt>Args</dt><dd><code>1200</code></dd>')
    expect(body).toContain('<dt>Rule</dt><dd><code>ladder_skip</code></dd>')
    expect(body).toContain('<dt>Reason</dt><dd>The offer skipped a rung of the ladder.</dd>')
  })

  it('shakes refused and abstained verdicts, draws a tick on approved, and does neither for info', () => {
    expect(refused).toContain('class="call-verdict m-shake"')
    expect(refused).not.toContain('m-check')
    const abstained = render(h(CallRow, { fn: 'propose_date', args: 'days: 3', verdict: 'abstained', rule: 'no_signal' }))
    expect(abstained).toContain('call-abstained')
    expect(abstained).toContain('class="call-verdict m-shake"')
    const approved = render(h(CallRow, { fn: 'offer_amount', args: 'amount: 1500', verdict: 'approved', rule: 'ladder_ok' }))
    expect(approved).toContain('call-approved')
    expect(approved).toContain('class="m-check"')
    expect(approved).not.toContain('m-shake')
    expect(approved.replace(/<[^>]+>/g, '')).toContain('→Approved')
    expect(approved.replace(/<[^>]+>/g, '')).not.toContain('Approved: ladder_ok')
    const info = render(h(CallRow, { fn: 'lookup', args: '', verdict: 'info', verdictText: 'Read only' }))
    expect(info).toContain('call-info')
    expect(info).not.toMatch(/m-shake|m-check|<svg/)
  })

  it('takes custom verdict text, children, defaultOpen and a stagger index', () => {
    const html = render(h(CallRow, { fn: 'f', args: 'x', verdict: 'approved', verdictText: 'Sent', defaultOpen: true, index: 3 }, h('p', null, 'extra')))
    expect(html).toMatch(/<details[^>]* open=""/)
    expect(html).toContain('--i:3')
    expect(html.replace(/<[^>]+>/g, '')).toContain('→Sent')
    expect(html).toContain('<p>extra</p>')
  })

  it('can opt out of motion', () => {
    const html = render(h(CallRow, { fn: 'f', verdict: 'refused', rule: 'r', animate: false }))
    expect(html).not.toMatch(/m-row-enter|m-shake|m-check/)
  })

  it('falls back to info for an unknown verdict', () => {
    expect(render(h(CallRow, { fn: 'f', verdict: 'maybe' }))).toContain('call-info')
  })
})

describe('WhatHappened', () => {
  it('keeps the body mounted when closed so aria-controls never dangles', () => {
    const html = render(h(WhatHappened, { defaultOpen: false, items: [{ title: 'One', body: 'two' }] }))
    const controls = html.match(/aria-controls="([^"]+)"/)[1]
    expect(html).toContain(`id="${controls}"`)
    expect(html).toMatch(/aria-expanded="false"/)
    expect(html).toMatch(/class="m-accordion"[^>]*inert=""/)
    expect(html).toContain('<strong>One</strong>')
  })
  it('is open and not inert by default', () => {
    const html = render(h(WhatHappened, { items: [{ title: 'One' }] }))
    expect(html).toContain('class="m-accordion is-open"')
    expect(html).not.toContain('inert')
  })
})

describe('Loading', () => {
  it('shows a static skeleton, not a spinner', () => {
    const html = render(h(Loading))
    expect(html).toContain('role="status"')
    expect(html).toContain('m-skeleton')
    expect(html).not.toContain('spinner')
    expect(demoCss).not.toMatch(/\.spinner|@keyframes spin\b/)
  })
})

describe('demo motion primitives', () => {
  const start = demoCss.lastIndexOf('@media (prefers-reduced-motion: no-preference)')
  const motion = demoCss.slice(start)
  it('every animation and keyframe lives inside the no-preference block', () => {
    expect(start).toBeGreaterThan(-1)
    expect(demoCss.slice(0, start)).not.toMatch(/@keyframes|animation:/)
    for (const name of ['m-row-enter', 'm-check', 'm-shake', 'm-pop']) expect(motion).toMatch(new RegExp(`@keyframes ${name} \\{`))
  })
  it('nothing loops and travel stays small', () => {
    expect(demoCss).not.toMatch(/\binfinite\b/)
    for (const m of motion.matchAll(/translate[XY]?\((-?\d+)px\)/g)) expect(Math.abs(Number(m[1]))).toBeLessThanOrEqual(12)
    const shake = motion.match(/@keyframes m-shake \{([\s\S]*?)\n  \}/)[1]
    for (const m of shake.matchAll(/translateX\((-?\d+)px\)/g)) expect(Math.abs(Number(m[1]))).toBeLessThanOrEqual(4)
  })
  it('the stagger is 40ms a row and capped so the run stays under 300ms', () => {
    expect(motion).toMatch(/\.m-row-enter \{[^}]*var\(--dur-short\)[^}]*animation-delay: min\(calc\(var\(--i, 0\) \* 40ms\), 70ms\)/)
  })
  it('the accordion closes faster than it opens', () => {
    expect(motion).toMatch(/\.m-accordion \{ transition: grid-template-rows var\(--dur-micro\)/)
    expect(motion).toMatch(/\.m-accordion\.is-open \{ transition-duration: var\(--dur-short\)/)
  })
})
