import { describe, it, expect } from 'vitest'
import { buildGraph, hybridSearch, makeIndex, irac, forceLayout } from './graph.js'
import { CASES, STATUTES, SAMPLE_QUESTIONS } from './data.js'

const g = buildGraph()
const idx = makeIndex()

describe('graph', () => {
  it('has a node per case and statute and only valid edge endpoints', () => {
    expect(g.nodes).toHaveLength(CASES.length + STATUTES.length)
    for (const e of g.edges) {
      expect(g.byId[e.from], e.from).toBeTruthy()
      expect(g.byId[e.to], e.to).toBeTruthy()
    }
  })
  it('records which case overruled which', () => {
    expect(g.overruledBy.C5).toBe('C4')
  })
})

describe('hybrid search', () => {
  it('finds BM25 seeds for every sample question', () => {
    for (const q of SAMPLE_QUESTIONS) expect(hybridSearch(g, idx, q).seeds.length, q).toBeGreaterThan(0)
  })
  it('graph expansion adds neighbours that BM25 alone missed', () => {
    const q = SAMPLE_QUESTIONS[1]
    const plain = hybridSearch(g, idx, q, { expand: false }).results.map((r) => r.id)
    const hybrid = hybridSearch(g, idx, q).results
    const added = hybrid.filter((r) => !plain.includes(r.id))
    expect(added.length).toBeGreaterThan(0)
    expect(added.every((r) => r.via.kind === 'graph')).toBe(true)
  })
  it('expanded nodes rank below the seeds that reached them', () => {
    const r = hybridSearch(g, idx, SAMPLE_QUESTIONS[3]).results
    expect(r[0].via.kind).toBe('bm25')
    expect(r[0].id).toBe('C15')
  })
  it('flags an overruled case and pulls in the overruling one', () => {
    const r = hybridSearch(g, idx, 'mental agony compensation automatic defective sofa', { k: 1 }).results
    const c5 = r.find((x) => x.id === 'C5')
    expect(c5.overruledBy).toBe('C4')
    expect(r.some((x) => x.id === 'C4')).toBe(true)
  })
  it('returns nothing for a query with no matching words', () => {
    expect(hybridSearch(g, idx, 'zebra quantum').results).toEqual([])
  })
})

describe('IRAC template', () => {
  it('cites only good law and follows the closest case', () => {
    const q = SAMPLE_QUESTIONS[4]
    const a = irac(g, q, hybridSearch(g, idx, q).results)
    expect(a.application.map((x) => x.cite)).not.toContain('C5')
    expect(a.caution.map((x) => x.cite)).toContain('C5')
    expect(a.rule.length).toBeGreaterThan(0)
    expect(a.conclusion.cite).toBe(a.application[0].cite)
  })
  it('returns null when nothing was retrieved', () => {
    expect(irac(g, 'x', [])).toBeNull()
  })
})

describe('force layout', () => {
  const pos = forceLayout(g.nodes, g.edges, { w: 600, h: 400 })
  it('places every node inside the box', () => {
    for (const n of g.nodes) {
      const p = pos[n.id]
      expect(p.x).toBeGreaterThanOrEqual(0); expect(p.x).toBeLessThanOrEqual(600)
      expect(p.y).toBeGreaterThanOrEqual(0); expect(p.y).toBeLessThanOrEqual(400)
    }
  })
  it('puts linked nodes closer together than unlinked ones on average', () => {
    const d = (a, b) => Math.hypot(pos[a].x - pos[b].x, pos[a].y - pos[b].y)
    const linked = g.edges.map((e) => d(e.from, e.to))
    const keys = new Set(g.edges.map((e) => [e.from, e.to].sort().join()))
    const unlinked = []
    g.nodes.forEach((a, i) => g.nodes.slice(i + 1).forEach((b) => !keys.has([a.id, b.id].sort().join()) && unlinked.push(d(a.id, b.id))))
    const avg = (xs) => xs.reduce((s, x) => s + x, 0) / xs.length
    expect(avg(linked)).toBeLessThan(avg(unlinked))
  })
  it('is deterministic', () => {
    expect(forceLayout(g.nodes, g.edges, { w: 600, h: 400 })).toEqual(pos)
  })
})
