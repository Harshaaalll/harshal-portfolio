import { describe, it, expect } from 'vitest'
import { scoreHeadline, aggregate, byDay, byTicker, labelOf, tokenize } from './sentiment.js'
import { FEED, DAYS } from './feed.js'

describe('scoreHeadline', () => {
  it('scores clear good and bad news with the right sign', () => {
    expect(scoreHeadline('Kestrel Bank beats profit estimates').label).toBe('positive')
    expect(scoreHeadline('Shares slump after plant shutdown').label).toBe('negative')
    expect(scoreHeadline('Company names new auditor').label).toBe('neutral')
  })
  it('keeps compound inside (-1, 1)', () => {
    const c = scoreHeadline('surge rally gains record profit beats upgrade wins').compound
    expect(c).toBeLessThan(1)
    expect(c).toBeGreaterThan(0.9)
  })
  it('flips a word when a negator is in the previous three words', () => {
    const plain = scoreHeadline('Company expects job cuts')
    const neg = scoreHeadline('Company does not expect job cuts')
    expect(plain.compound).toBeLessThan(0)
    expect(neg.compound).toBeGreaterThan(0)
    expect(neg.tokens.find((t) => t.word === 'cuts').negated).toBe(true)
  })
  it('boosters scale the next word', () => {
    const a = scoreHeadline('shares fall').sum
    const b = scoreHeadline('shares fall sharply').sum
    const c = scoreHeadline('shares sharply fall').sum
    expect(b).toBe(a)
    expect(c).toBeLessThan(a)
  })
  it('ignores object prototype names', () => {
    expect(scoreHeadline('constructor toString valueOf').compound).toBe(0)
  })
  it('tokenizes apostrophes', () => {
    expect(tokenize("Bank doesn't expect losses")).toContain("doesn't")
  })
})

describe('aggregation', () => {
  const scored = FEED.map((f) => ({ ...f, ...scoreHeadline(f.headline) }))
  it('every sample headline gets a score and the feed has all three labels', () => {
    const agg = aggregate(scored)
    expect(agg.n).toBe(FEED.length)
    expect(agg.positive + agg.neutral + agg.negative).toBe(FEED.length)
    expect(agg.positive).toBeGreaterThan(0)
    expect(agg.negative).toBeGreaterThan(0)
    expect(agg.neutral).toBeGreaterThan(0)
  })
  it('groups by day and ticker', () => {
    const days = byDay(scored, DAYS)
    expect(days.map((d) => d.n).reduce((a, b) => a + b, 0)).toBe(FEED.length)
    expect(byDay([], DAYS)[0].mean).toBe(null)
    const t = byTicker(scored)
    for (let i = 1; i < t.length; i++) expect(t[i - 1].mean).toBeLessThanOrEqual(t[i].mean)
  })
  it('empty aggregate is neutral', () => {
    expect(aggregate([])).toMatchObject({ n: 0, mean: 0, label: 'neutral' })
    expect(labelOf(0.5)).toBe('positive')
  })
})
