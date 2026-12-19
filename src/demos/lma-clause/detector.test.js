import { describe, it, expect } from 'vitest'
import { SAMPLE_TEXT, GOLD } from './agreement.js'
import { segment, classify, detect, applyThreshold, evaluate, toCsv, softmax } from './detector.js'

describe('segment', () => {
  it('splits at numbered headings', () => {
    const c = segment(SAMPLE_TEXT)
    expect(c.map((x) => x.no)).toEqual(Array.from({ length: c.length }, (_, i) => i + 1))
    expect(c[14].heading).toBe('Governing law')
  })
  it('falls back to blank-line paragraphs', () => {
    expect(segment('First para.\n\nSecond para.').map((c) => c.body)).toEqual(['First para.', 'Second para.'])
    expect(segment('   ')).toEqual([])
  })
})

describe('classify', () => {
  it('softmax sums to one', () => {
    expect(softmax([1, 2, 3]).reduce((a, b) => a + b, 0)).toBeCloseTo(1)
  })
  it('tags typical clauses', () => {
    expect(classify({ no: 1, heading: 'Governing law', body: 'This Agreement is governed by English law.' }).type).toBe('governing-law')
    expect(classify({ no: 1, heading: '', body: 'Any dispute shall be referred to arbitration.' }).type).toBe('jurisdiction')
    expect(classify({ no: 1, heading: 'Notices', body: 'Communications shall be in writing.' }).type).toBe('none')
  })
  it('matches every reviewer label on the sample except the confidentiality decoy', () => {
    const wrong = detect(SAMPLE_TEXT).filter((p) => p.type !== GOLD[p.no]).map((p) => p.no)
    expect(wrong).toEqual([13])
  })
  it('damps definition clauses', () => {
    const def = classify({ no: 1, heading: 'Definitions', body: '"Sanctions" means sanctions.' })
    const real = classify({ no: 2, heading: 'Sanctions', body: '"Sanctions" means sanctions.' })
    expect(def.confidence).toBeLessThan(real.confidence)
  })
})

describe('threshold', () => {
  const preds = detect(SAMPLE_TEXT)
  it('trades recall for fewer false positives', () => {
    const low = evaluate(applyThreshold(preds, 0.5), GOLD)
    const high = evaluate(applyThreshold(preds, 0.75), GOLD)
    expect(low.recall).toBe(1)
    expect(low.fp).toBe(1)
    expect(high.fp).toBe(0)
    expect(high.recall).toBeLessThan(1)
  })
  it('exports flagged clauses as CSV with escaped quotes', () => {
    const csv = toCsv(applyThreshold(preds, 0.9))
    const lines = csv.split('\n')
    expect(lines[0]).toContain('clause_type')
    expect(lines.length).toBe(1 + applyThreshold(preds, 0.9).filter((p) => p.flagged).length)
    expect(toCsv([{ no: 1, heading: 'A "B"', type: 'sanctions', confidence: 1, hits: [], body: 'x', flagged: true }])).toContain('"A ""B"""')
  })
})
