import { describe, it, expect } from 'vitest'
import { SAMPLE_FINDINGS } from './findings.js'
import { stem, tokenize, sentiment, riskScore, tfidf, kmeans, pca2, topTerms, dot } from './nlp.js'

describe('text', () => {
  it('stems and drops stop words', () => {
    expect(stem('accounts')).toBe('account')
    expect(stem('entries')).toBe('entry')
    expect(stem('process')).toBe('process')
    expect(tokenize('The accounts were not reconciled')).toEqual(['account', 'reconciled'])
  })
  it('scores sentiment with negation', () => {
    expect(sentiment('Controls are operating effectively and reviewed promptly.').label).toBe('positive')
    expect(sentiment('Reconciliations were overdue and not reviewed.').label).toBe('negative')
    expect(sentiment('Data retained beyond the approved period.').label).toBe('negative')
    expect(sentiment('The meeting took place.').label).toBe('neutral')
  })
  it('rates severe negative findings above clean ones', () => {
    const bad = riskScore('Unauthorised payments and a fraud breach were not reported.')
    const good = riskScore('Controls operated effectively.')
    expect(bad.level).toBe('High')
    expect(good.level).toBe('Low')
    expect(bad.score).toBeGreaterThan(good.score)
  })
})

describe('tf-idf, k-means, projection', () => {
  const t = tfidf(SAMPLE_FINDINGS)
  it('makes unit vectors', () => {
    for (const v of t.vectors) expect(dot(v, v)).toBeCloseTo(1)
  })
  it('clusters deterministically and keeps procurement findings together', () => {
    const a = kmeans(t.vectors, 6)
    const b = kmeans(t.vectors, 6)
    expect(a.labels).toEqual(b.labels)
    expect(new Set(a.labels).size).toBe(6)
    expect(a.labels[5]).toBe(a.labels[7])
  })
  it('separates two obvious groups', () => {
    const docs = ['cat cat kitten', 'kitten cat cat', 'stock bond market', 'market bond stock']
    const k = kmeans(tfidf(docs).vectors, 2)
    expect(k.labels[0]).toBe(k.labels[1])
    expect(k.labels[2]).toBe(k.labels[3])
    expect(k.labels[0]).not.toBe(k.labels[2])
  })
  it('projects to 2-D and names clusters by top terms', () => {
    const p = pca2(t.vectors)
    expect(p).toHaveLength(SAMPLE_FINDINGS.length)
    expect(p[0]).toHaveLength(2)
    const k = kmeans(t.vectors, 6)
    expect(topTerms(k.centroids[k.labels[5]], t.vocab)).toContain('procurement')
  })
})
