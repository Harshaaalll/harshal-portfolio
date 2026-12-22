import { describe, it, expect } from 'vitest'
import { renderToString } from 'react-dom/server'
import { createElement } from 'react'
import mod from './index.jsx'
import { TRY_IT } from './parts.jsx'

const text = (html) => html.replace(/<!--.*?-->/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')

describe('sanwaad demo module', () => {
  it('exports the contract and renders without throwing', () => {
    expect(mod.meta.slug).toBe('sanwaad')
    expect(mod.meta.steps.length).toBeGreaterThanOrEqual(3)
    expect(mod.design.swimlanes.nodes.every((n) => mod.design.swimlanes.lanes.includes(n.lane))).toBe(true)
    const html = renderToString(createElement(mod.Demo))
    expect(html).toContain('Kiran Bank')
  })
})

describe('sanwaad first load: the guardrail moment', () => {
  const html = renderToString(createElement(mod.Demo))
  const plain = text(html)

  it('opens on the Double debit case with the refund held for approval', () => {
    expect(plain).toContain('Refund held for approval')
    expect(html).toMatch(/class="sw-action is-awaiting"/)
    expect(plain).toMatch(/Approve [0-9a-f]{8}/)
    expect(plain).toContain('TXN-2041')
    expect(html).not.toContain('No case yet')
  })
  it('the trace is fully lit and stops at the approval node', () => {
    expect(html).toMatch(/class="sw-node is-waiting"/)
    expect(plain).toContain('waiting for you')
    expect((html.match(/class="sw-node is-done"/g) || []).length).toBe(4)
  })
  it('the held action leads the results column, above triage', () => {
    expect(html.indexOf('sw-action is-awaiting')).toBeLessThan(html.indexOf('aria-label="Triage"'))
  })
  it('says what to try next to the approval control', () => {
    expect(TRY_IT).toBe('Change the amount, then approve: the old approval is refused.')
    expect(plain).toContain(TRY_IT)
    expect(html).toMatch(/aria-describedby="sw-try"/)
  })
  it('marks the loaded sample and keeps the prepared-output label on the draft', () => {
    expect(html).toMatch(/aria-pressed="true"[^>]*>.*?Double debit/)
    expect(plain).toContain('Prepared draft')
    expect(plain).toContain('Reset')
  })
})
