import { describe, it, expect } from 'vitest'
import { renderToString } from 'react-dom/server'
import { createElement } from 'react'
import { readFileSync } from 'node:fs'
import mod from './index.jsx'
import { projectBySlug } from '../../data/projects.js'

describe('negotiation-gate demo module', () => {
  it('exports the contract and renders without throwing', () => {
    expect(mod.meta.slug).toBe('negotiation-gate')
    expect(mod.meta.steps.length).toBeGreaterThanOrEqual(3)
    expect(mod.design.swimlanes.nodes.every((n) => mod.design.swimlanes.lanes.includes(n.lane))).toBe(true)
    const html = renderToString(createElement(mod.Demo))
    expect(html).toContain('Fictional borrower')
    expect(html).toContain('Identity check')
  })

  it('never opens empty: the refusal sample is replayed in full as CallRows on mount', () => {
    const html = renderToString(createElement(mod.Demo))
    expect(html).toContain('Replay of a scripted call')
    expect(html).not.toContain('Pick a call to start')
    expect(html).toContain('call-row call-refused')
    expect(html).toContain('call-row call-approved')
    expect(html).toContain('m-row-enter')
    expect(html).toMatch(/<span class="call-fn">offer_amount<\/span>\(<span class="call-args">amount: 1000<\/span>\)/)
    expect(html).toContain('Refused: early-concession')
    expect(html).toContain('m-pop')
  })

  it('lists the refusal sample first, styled as the primary chip', () => {
    const html = renderToString(createElement(mod.Demo))
    const chips = [...html.matchAll(/<button[^>]*class="([^"]*sample-btn[^"]*)"[^>]*>(?:<span[^>]*>[^<]*<\/span>)?\s*(?:<!-- -->)?\s*([^<]*)</g)]
    expect(chips[0][2]).toContain('Model tries to concede early')
    expect(chips[0][1]).toContain('btn-primary')
    expect(chips.slice(1).every((c) => !c[1].includes('btn-primary'))).toBe(true)
  })

  it('has no middle dots and no hex colours or loops in its own files', () => {
    expect(renderToString(createElement(mod.Demo))).not.toContain('\u00b7')
    const css = readFileSync(new URL('./gate.css', import.meta.url), 'utf8')
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b/)
    expect(css).not.toMatch(/\binfinite\b/)
  })

  it('is a 2026 work project with source-tagged KPIs and no repo link', () => {
    const p = projectBySlug['negotiation-gate']
    expect(p.year).toBe(2026)
    expect(p.origin).toBe('work')
    expect(p.repo).toBeUndefined()
    expect(p.kpis.map((k) => k.value)).toEqual(['78%', '201', '49', '10'])
    // Fact-bank ids (OT-02 languages, OT-03 prompt tokens, OT-05 defects and checks, OT-09 replay agreement); SYSTEM_DESIGN_SPEC §5.
    for (const k of [...p.kpis, ...p.metrics]) expect(k.id).toMatch(/^OT-0[2359]$/)
  })
})
