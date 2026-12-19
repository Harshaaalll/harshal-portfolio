import { describe, it, expect } from 'vitest'
import { SAMPLE_RESUME, JOBS } from './data.js'
import { tokenize, tfidf, cosine, keywords, rankJobs, topShared, suggestBullet } from './match.js'

describe('text and vectors', () => {
  it('tokenises without stop words', () => {
    expect(tokenize('We use Python and SQL dashboards')).toEqual(['python', 'sql', 'dashboard'])
  })
  it('gives identical documents cosine 1 and disjoint ones 0', () => {
    const [a, b, c] = tfidf(['python sql pandas', 'python sql pandas', 'kubernetes airflow'])
    expect(cosine(a, b)).toBeCloseTo(1)
    expect(cosine(a, c)).toBe(0)
  })
})

describe('keywords', () => {
  it('matches whole words and plurals only', () => {
    expect(keywords('Ran A/B tests with Git')).toEqual(expect.arrayContaining(['A/B testing', 'Git']))
    expect(keywords('a digit in storage on average')).toEqual([])
    expect(keywords('Built RAG pipelines with LangChain')).toEqual(expect.arrayContaining(['RAG', 'LangChain']))
  })
})

describe('ranking', () => {
  it('ranks the analyst role first for the analyst resume', () => {
    const r = rankJobs(SAMPLE_RESUME, JOBS)
    expect(r[0].job.id).toBe('analyst')
    expect(r).toHaveLength(JOBS.length)
    expect(r[0].missing).toContain('Power BI')
  })
  it('lists gaps and closes them when the resume mentions them', () => {
    const before = rankJobs(SAMPLE_RESUME, JOBS).find((x) => x.job.id === 'ml-eng')
    expect(before.missing).toEqual(expect.arrayContaining(['Docker', 'FastAPI', 'AWS']))
    const after = rankJobs(`${SAMPLE_RESUME}\n- Packaged the model in Docker behind FastAPI on AWS.`, JOBS).find((x) => x.job.id === 'ml-eng')
    expect(after.missing).not.toContain('Docker')
    expect(after.score).toBeGreaterThan(before.score)
  })
  it('explains shared terms and suggests template bullets', () => {
    expect(topShared(SAMPLE_RESUME, JOBS[1].text)).toContain('sql')
    expect(suggestBullet('Docker')).toContain('[project]')
    expect(suggestBullet('Something')).toContain('Something')
  })
})
