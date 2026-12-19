import { describe, it, expect } from 'vitest'
import { generate, LOCALITIES } from './data.js'
import { ntile, scorecards, delayRisk, gap, filterProjects, byLocality, DEFAULT_WEIGHTS } from './analytics.js'

const { builders, projects } = generate()
const B = Object.fromEntries(builders.map((b) => [b.name, b]))

describe('ntile', () => {
  it('splits into near-equal buckets like SQL NTILE', () => {
    expect(ntile([10, 40, 20, 30], 4)).toEqual([1, 4, 2, 3])
    expect(ntile([5, 1, 3, 2, 4, 6, 7, 8], 4)).toEqual([3, 1, 2, 1, 2, 3, 4, 4])
  })
})

describe('generator', () => {
  it('is deterministic and fictional-shaped', () => {
    expect(generate()).toEqual(generate())
    expect(projects.every((p) => LOCALITIES.includes(p.locality) && p.sold <= p.units && p.progress <= 100)).toBe(true)
  })
})

describe('scorecards', () => {
  it('ranks builders with tiers and better on-time records score higher on average', () => {
    const s = scorecards(builders, projects)
    expect(s).toHaveLength(builders.length)
    expect(s[0].score).toBeGreaterThanOrEqual(s[s.length - 1].score)
    expect(['A', 'B', 'C']).toContain(s[0].tier)
    const top = s.slice(0, 3).reduce((a, r) => a + r.onTimeRate, 0)
    const bottom = s.slice(-3).reduce((a, r) => a + r.onTimeRate, 0)
    expect(top).toBeGreaterThan(bottom)
  })
})

describe('delay risk', () => {
  const base = { units: 100, sold: 100, complaints: 0, promised: 36, elapsed: 18, progress: 50, approvalsPending: false }
  it('is zero for an on-track, sold-out project with a perfect builder', () => {
    expect(delayRisk(base, { past: 5, onTime: 5 }).score).toBe(0)
  })
  it('rises when behind schedule and parts add up to the score', () => {
    const r = delayRisk({ ...base, progress: 10, approvalsPending: true }, { past: 5, onTime: 2 })
    expect(r.score).toBeGreaterThan(50)
    expect(Object.values(r.parts).reduce((a, b) => a + b, 0)).toBeCloseTo(r.score, 0)
    expect(gap({ ...base, progress: 10 })).toBeCloseTo(0.4)
  })
  it('responds to weights', () => {
    const p = { ...base, approvalsPending: true }
    const onlyApprovals = delayRisk(p, { past: 5, onTime: 5 }, { schedule: 0, history: 0, complaints: 0, sales: 0, approvals: 10 })
    expect(onlyApprovals.score).toBe(100)
    expect(delayRisk(p, { past: 5, onTime: 5 }, DEFAULT_WEIGHTS).score).toBe(10)
  })
  it('scores every generated project in range', () => {
    for (const p of projects) { const r = delayRisk(p, B[p.builder]); expect(r.score).toBeGreaterThanOrEqual(0); expect(r.score).toBeLessThanOrEqual(100) }
  })
})

describe('filters and aggregates', () => {
  it('filters by locality, builder and price', () => {
    const f = filterProjects(projects, { localities: ['Kokapet'], builder: '', maxPrice: Infinity })
    expect(f.every((p) => p.locality === 'Kokapet')).toBe(true)
    expect(filterProjects(projects, { localities: [], builder: '', maxPrice: 0 })).toEqual([])
    const agg = byLocality(projects)
    expect(agg.reduce((a, s) => a + s.n, 0)).toBe(projects.length)
    expect(agg[0].avgPrice).toBeGreaterThanOrEqual(agg[agg.length - 1].avgPrice)
  })
})
