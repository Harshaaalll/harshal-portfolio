import { describe, it, expect } from 'vitest'
import { renderToString } from 'react-dom/server'
import { createElement } from 'react'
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
