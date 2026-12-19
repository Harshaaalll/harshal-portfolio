import { describe, it, expect } from 'vitest'
import { buildIndex, search, gate, extractAnswer, tokenize, stem } from './bm25.js'
import { corpus } from './corpus.js'
import { SAMPLES, DEFAULT_THRESHOLD } from './samples.js'

const idx = buildIndex(corpus)

describe('tokenize / stem', () => {
  it('drops stop words and folds simple suffixes', () => {
    expect(tokenize('Is the Aadhaar number mandatory?')).toEqual(['aadhaar', 'number', 'mandatory'])
    expect(stem('accounts')).toBe('account')
    expect(stem('updation')).toBe(stem('updated'))
  })
})

describe('BM25 ranking', () => {
  it('ranks the Aadhaar passage first for the Aadhaar question', () => {
    const r = search(idx, 'Is an Aadhaar number mandatory for KYC?')
    expect(r[0].doc.id).toBe('p06')
    expect(r).toHaveLength(5)
  })
  it('returns scores in descending order', () => {
    const r = search(idx, 'periodic updation high risk customer')
    for (let i = 1; i < r.length; i++) expect(r[i - 1].score).toBeGreaterThanOrEqual(r[i].score)
    expect(r[0].doc.id).toBe('p13')
  })
  it('rarer terms weigh more than common ones', () => {
    expect(idx.idf('pep')).toBeGreaterThan(idx.idf('bank'))
  })
  it('a document with no query terms scores zero', () => {
    const r = search(idx, 'zebra quantum', 19)
    expect(r.every((x) => x.score === 0)).toBe(true)
  })
})

describe('evidence gate', () => {
  it('passes a supported question at the default threshold', () => {
    const q = 'How long must banks keep transaction records?'
    expect(gate(search(idx, q), q, DEFAULT_THRESHOLD).pass).toBe(true)
  })
  it('abstains on the unanswerable sample', () => {
    const s = SAMPLES.find((x) => x.unanswerable)
    expect(gate(search(idx, s.q), s.q, DEFAULT_THRESHOLD).pass).toBe(false)
  })
  it('a higher threshold turns a pass into an abstention', () => {
    const q = 'How long must banks keep transaction records?'
    const r = search(idx, q)
    expect(gate(r, q, r[0].score).pass).toBe(true)
    expect(gate(r, q, r[0].score + 0.01).pass).toBe(false)
  })
  it('abstains on an empty question', () => {
    expect(gate(search(idx, 'the of'), 'the of', 0).pass).toBe(false)
  })
})

describe('extractive answer', () => {
  it('quotes sentences from the top passage with a citation', () => {
    const q = 'Is an Aadhaar number mandatory for KYC?'
    const a = extractAnswer(idx, search(idx, q), q, DEFAULT_THRESHOLD)
    expect(a.length).toBeGreaterThan(0)
    expect(a[0].cite).toBe(1)
    expect(a.some((s) => /not mandatory/.test(s.text))).toBe(true)
  })
  it('every sample marked answerable passes the gate and yields an answer', () => {
    for (const s of SAMPLES.filter((x) => !x.unanswerable)) {
      const r = search(idx, s.q)
      expect(gate(r, s.q, DEFAULT_THRESHOLD).pass, s.q).toBe(true)
      expect(extractAnswer(idx, r, s.q, DEFAULT_THRESHOLD).length, s.q).toBeGreaterThan(0)
    }
  })
})
