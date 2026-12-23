import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { renderToString, renderToStaticMarkup } from 'react-dom/server'
import { createElement } from 'react'
import mod from './index.jsx'
import { RULES } from './rules.js'

const css = readFileSync(new URL('./audit.css', import.meta.url), 'utf8')
const src = readFileSync(new URL('./Demo.jsx', import.meta.url), 'utf8') + readFileSync(new URL('./index.jsx', import.meta.url), 'utf8')

describe('voice-agent-audit demo module', () => {
  it('exports the contract and renders without throwing', () => {
    expect(mod.meta.slug).toBe('voice-agent-audit')
    expect(mod.meta.steps.length).toBeGreaterThanOrEqual(3)
    expect(mod.design.swimlanes.nodes.every((n) => mod.design.swimlanes.lanes.includes(n.lane))).toBe(true)
    const html = renderToString(createElement(mod.Demo))
    expect(html).toContain('Fictional Hinglish calls')
  })
})

describe('voice-agent-audit opens on a replay', () => {
  const html = renderToStaticMarkup(createElement(mod.Demo))

  it('never opens empty: the call with violations is loaded and checked, labelled as a replay', () => {
    expect(html).toContain('Transcript: Call with violations')
    expect(html).toContain('Replay of a sample call')
    expect(html).not.toContain('Checks not run yet')
    expect(html).toContain('va-verdict m-row-enter is-fail')
  })

  it('lists the failing sample first and marks it as the primary chip', () => {
    const chips = [...html.matchAll(/<button[^>]*class="([^"]*sample-btn[^"]*)"[^>]*>.*?<\/button>/g)]
    expect(chips[0][0]).toContain('Call with violations')
    expect(chips[0][1]).toContain('va-thesis')
    expect(chips.filter((c) => c[1].includes('va-thesis'))).toHaveLength(1)
  })

  it('shows every rule as a check_rule CallRow with a staggered index', () => {
    const rows = [...html.matchAll(/<details class="call-row call-(approved|refused)[^"]*" style="--i:(\d+)"/g)]
    expect(rows).toHaveLength(RULES.length)
    expect(rows.map((r) => Number(r[2]))).toEqual(RULES.map((_, i) => i))
    for (const r of RULES) expect(html).toContain(`<span class="call-fn">check_rule</span>(<span class="call-args">${r.id}</span>)`)
    expect(html).toContain('Fail: critical')
  })

  it('the passed count pops and the turns use the shared row-enter', () => {
    expect(html).toMatch(/<span class="m-pop">\d+<\/span> of 7 rules passed/)
    expect(html).toMatch(/class="va-turn m-row-enter is-agent/)
  })
})

describe('voice-agent-audit design rules', () => {
  it('has no hex colours, no loops and every animation inside no-preference', () => {
    expect(css.match(/#[0-9a-fA-F]{3,8}\b/g) || []).toEqual([])
    expect(css).not.toMatch(/\binfinite\b/)
    const outside = css.replace(/@media \(prefers-reduced-motion: no-preference\)\s*\{[\s\S]*?\n\}/g, '')
    expect(outside).not.toMatch(/animation:|transition:/)
  })
  it('has no middle dots in its source', () => {
    expect(src).not.toContain('·')
  })
})
