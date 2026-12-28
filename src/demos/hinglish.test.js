import { describe, expect, it } from 'vitest'
import { englishFor, hasEnglish } from './hinglish.js'
import { CALLS as GATE } from './negotiation-gate/calls.js'
import { CALLS as AUDIT } from './voice-agent-audit/calls.js'
import { numberTokens } from '../lib/numbers.js'

const lines = [
  ...GATE.flatMap((c) => c.turns.flatMap((t) => [t.text, t.say, t.recover])),
  ...AUDIT.flatMap((c) => c.turns.map((t) => t.text)),
].filter(Boolean)

describe('English under the Hinglish lines', () => {
  it('covers every spoken line in both voice demos', () => {
    expect(lines.filter((l) => !hasEnglish(l))).toEqual([])
  })
  it('keeps every rupee amount', () => {
    for (const l of lines.filter((x) => englishFor(x))) {
      for (const n of l.match(/₹[\d,]+/g) ?? []) expect(englishFor(l), l).toContain(n)
      expect(numberTokens(englishFor(l)).length, l).toBeGreaterThanOrEqual((l.match(/₹[\d,]+/g) ?? []).length)
    }
  })
  it('gives nothing for a line a visitor edited', () => {
    expect(englishFor('Kuch aur')).toBeNull()
    expect(englishFor('constructor')).toBeNull()
  })
})
