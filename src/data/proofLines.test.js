// The Start here proof lines must be real demo output: each one is rebuilt here from the demo's own logic.
import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { renderToString } from 'react-dom/server'
import { createElement as h } from 'react'
import { MemoryRouter } from 'react-router-dom'
import StartHere from '../components/motion/StartHere.jsx'
import { proofLines } from './proofLines.js'
import { featured } from './featured.js'
import { runCall } from '../demos/negotiation-gate/gate.js'
import { CALLS as NG_CALLS, BORROWER } from '../demos/negotiation-gate/calls.js'
import { triage, proposeAction } from '../demos/sanwaad/triage.js'
import { SAMPLES as SW_SAMPLES } from '../demos/sanwaad/data.js'
import { traceRows } from '../demos/sanwaad/parts.jsx'
import { audit } from '../demos/voice-agent-audit/rules.js'
import { CALLS as VA_CALLS, POLICY } from '../demos/voice-agent-audit/calls.js'
import { buildIndex, search, gate } from '../demos/regrag/bm25.js'
import { corpus } from '../demos/regrag/corpus.js'
import { SAMPLES as RG_SAMPLES, DEFAULT_THRESHOLD } from '../demos/regrag/samples.js'

const argsText = (args = {}) => Object.entries(args).map(([k, v]) => `${k}: ${typeof v === 'string' ? `"${v}"` : v}`).join(', ')

describe('Start here proof lines', () => {
  it('there is exactly one line per flagship, with no middle dots', () => {
    expect(Object.keys(proofLines).sort()).toEqual(featured.map((f) => f.slug).sort())
    for (const line of Object.values(proofLines)) expect(line).not.toContain('·')
  })

  it('negotiation-gate: the first early-concession refusal in the opening call', () => {
    const call = NG_CALLS.find((c) => c.id === 'early')
    const e = runCall(call, BORROWER).find((x) => x.result?.rule === 'early-concession')
    expect(e.result.decision).toBe('refuse')
    expect(proofLines['negotiation-gate']).toBe(`${e.turn.propose.tool}(${argsText(e.turn.propose.args)}) → Refused: ${e.result.rule}`)
  })

  it('sanwaad: the held refund on the Double debit sample', () => {
    const s = SW_SAMPLES[0]
    const t = triage(s.text)
    const action = proposeAction(t)
    const row = traceRows({ kase: s, t, hits: [], gate: { status: 'awaiting', action } }).find((r) => r.fn === 'approve')
    expect(proofLines.sanwaad).toBe(`${row.fn}(${row.args}) → ${row.verdictText}`)
  })

  it('voice-agent-audit: a failing critical rule on the violations call', () => {
    const r = audit(VA_CALLS.find((c) => c.id === 'violations'), POLICY).results.find((x) => x.id === 'threat')
    expect(r.pass).toBe(false)
    expect(proofLines['voice-agent-audit']).toBe(`check_rule(${r.id}) → Fail: ${r.severity}`)
  })

  it('regrag: the abstain on the preloaded unanswerable sample', () => {
    const q = RG_SAMPLES[0].q
    const v = gate(search(buildIndex(corpus), q, 5), q, DEFAULT_THRESHOLD)
    expect(v.best).toBeLessThan(DEFAULT_THRESHOLD)
    const best = v.best.toFixed(2)
    const th = DEFAULT_THRESHOLD.toFixed(2)
    expect(proofLines.regrag).toBe(`gate(best=${best}, threshold=${th}) → Abstained: ${best} < ${th}`)
  })

  it('each Start here card shows its line once, as static muted mono text', () => {
    const html = renderToString(h(MemoryRouter, null, h(StartHere)))
    const lines = [...html.matchAll(/<p class="start-proof"><code>([^<]*)<\/code><\/p>/g)].map((m) => m[1].replace(/&lt;/g, '<').replace(/&gt;/g, '>'))
    expect(lines).toEqual(featured.map((f) => proofLines[f.slug]))
    const css = readFileSync(new URL('../components/motion/StartHere.css', import.meta.url), 'utf8')
    const proofCss = [...css.matchAll(/\.start-proof[^{]*\{([^}]*)\}/g)].map((m) => m[1]).join('\n')
    expect(proofCss).toMatch(/color:\s*var\(--muted\)/)
    expect(proofCss).toMatch(/font-family:\s*var\(--font-mono\)/)
    expect(proofCss).toMatch(/overflow-wrap:\s*normal/)
    expect(proofCss).not.toMatch(/animation|transition|nowrap|overflow-x/)
  })
})
