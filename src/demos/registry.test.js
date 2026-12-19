import { describe, it, expect } from 'vitest'
import { demoSlugs, loadDemo, statusOf } from './registry.js'
import { projectBySlug } from '../data/projects.js'

const slugs = [...demoSlugs]

describe('demo registry', () => {
  it('returns null for a slug without a demo folder', async () => {
    expect(await loadDemo('no-such-demo')).toBeNull()
  })

  it('derives status from the registry', () => {
    const p = { slug: 'no-such-demo', status: 'building' }
    expect(statusOf(p)).toBe('building')
  })

  it('every demo folder matches a project slug', () => {
    for (const slug of slugs) expect(projectBySlug[slug], slug).toBeTruthy()
  })

  it.each(slugs.length ? slugs : ['(none registered yet)'])('%s honours the demo contract', async (slug) => {
    if (!demoSlugs.has(slug)) return
    const mod = await loadDemo(slug)
    expect(mod).toBeTruthy()
    const { meta, Demo, design } = mod
    expect(meta.slug).toBe(slug)
    expect(Array.isArray(meta.steps)).toBe(true)
    expect(meta.steps.length).toBeGreaterThanOrEqual(3)
    expect(meta.steps.length).toBeLessThanOrEqual(4)
    for (const s of meta.steps) {
      expect(typeof s.title).toBe('string')
      expect(typeof s.body).toBe('string')
    }
    expect(typeof Demo).toBe('function')

    expect(typeof design.headline).toBe('string')
    const { lanes, nodes, edges } = design.swimlanes
    expect(lanes.length).toBeGreaterThan(0)
    expect(nodes.length).toBeGreaterThan(0)
    const ids = new Set(nodes.map((n) => n.id))
    for (const n of nodes) expect(lanes, `node ${n.id} lane`).toContain(n.lane)
    for (const e of edges) {
      expect(ids.has(e.from), `edge from ${e.from}`).toBe(true)
      expect(ids.has(e.to), `edge to ${e.to}`).toBe(true)
    }
    expect(design.sequence.length).toBeGreaterThan(0)
    for (const s of design.sequence) expect(s.from && s.to).toBeTruthy()
    expect(design.dataModel.length).toBeGreaterThan(0)
    for (const d of design.dataModel) expect(Array.isArray(d.fields)).toBe(true)
    expect(Array.isArray(design.decisions)).toBe(true)
  })
})
