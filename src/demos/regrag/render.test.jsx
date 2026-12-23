import { describe, it, expect } from 'vitest'
import { renderToString } from 'react-dom/server'
import { createElement } from 'react'
import { readFileSync } from 'node:fs'
import mod from './index.jsx'
import { corpus } from './corpus.js'
import { buildIndex, search, gate } from './bm25.js'
import { SAMPLES, DEFAULT_THRESHOLD } from './samples.js'

const html = () => renderToString(createElement(mod.Demo))

describe('regrag demo module', () => {
  it('exports the contract and renders without throwing', () => {
    expect(mod.meta.slug).toBe('regrag')
    expect(mod.meta.steps.length).toBeGreaterThanOrEqual(3)
    expect(mod.design.swimlanes.nodes.every((n) => mod.design.swimlanes.lanes.includes(n.lane))).toBe(true)
    expect(html()).toContain('Paraphrased excerpts')
  })

  it('never opens empty: the first sample is preloaded and labelled as a replay', () => {
    const out = html()
    expect(out).not.toContain('rg-empty')
    expect(out).toContain('Replay of the first sample')
    expect(out).toContain('Top 5 passages')
  })

  it('the unanswerable sample is listed first and is the primary chip', () => {
    expect(SAMPLES[0].unanswerable).toBe(true)
    const chips = [...html().matchAll(/<button[^>]*class="([^"]*sample-btn[^"]*)"/g)].map((m) => m[1])
    expect(chips[0]).toContain('btn-primary')
    expect(chips.slice(1).every((c) => !c.includes('btn-primary'))).toBe(true)
  })

  it('shows retrieval and the gate as call rows with the real computed values', () => {
    const q = SAMPLES[0].q
    const results = search(buildIndex(corpus), q, 5)
    const v = gate(results, q, DEFAULT_THRESHOLD)
    expect(v.pass).toBe(false)
    const out = html()
    expect(out).toContain('bm25.search')
    expect(out).toContain('call-info')
    expect(out).toContain('call-abstained')
    expect(out).toMatch(/m-row-enter/)
    for (const r of results) expect(out).toContain(r.score.toFixed(2))
    expect(v.best).toBeLessThan(DEFAULT_THRESHOLD)
    expect(out.replace(/<!-- -->/g, '').replace(/<[^>]+>/g, '')).toContain(
      `Abstained: ${v.best.toFixed(2)} &lt; ${DEFAULT_THRESHOLD.toFixed(2)}`,
    )
  })

  it('has no middle dots, hex colours or loops', () => {
    for (const f of ['Demo.jsx', 'index.jsx']) expect(readFileSync(new URL(f, import.meta.url), 'utf8')).not.toContain('·')
    const css = readFileSync(new URL('regrag.css', import.meta.url), 'utf8')
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b/)
    expect(css).not.toMatch(/\binfinite\b/)
  })
})
