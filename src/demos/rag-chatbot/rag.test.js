import { describe, it, expect } from 'vitest'
import { chunkDoc, chunkAll, buildIndex, search, resolveFollowUp, subjectOf, extractAnswer, tokenize, splitSentences } from './rag.js'
import { SAMPLE_DOCS, SAMPLE_CONVERSATION } from './docs.js'

const leave = SAMPLE_DOCS.find((d) => d.id === 'leave')

describe('chunking', () => {
  it('keeps whole sentences and respects the size limit when possible', () => {
    const chunks = chunkDoc(leave, 200, 0)
    expect(chunks.length).toBeGreaterThan(1)
    chunks.forEach((c) => {
      expect(c.text.trim().endsWith('.')).toBe(true)
      if (c.sentEnd - c.sentStart > 1) expect(c.text.length).toBeLessThanOrEqual(200)
    })
    expect(chunks.map((c) => c.text).join(' ')).toBe(splitSentences(leave.text).join(' '))
  })
  it('larger size gives fewer chunks', () => {
    expect(chunkDoc(leave, 600).length).toBeLessThan(chunkDoc(leave, 150).length)
  })
  it('overlap repeats the last sentence and always makes progress', () => {
    const a = chunkDoc(leave, 200, 0)
    const b = chunkDoc(leave, 200, 1)
    expect(b.length).toBeGreaterThanOrEqual(a.length)
    expect(b[1].sentStart).toBe(b[0].sentEnd - 1)
    const tiny = chunkDoc(leave, 10, 1)
    expect(tiny.length).toBe(splitSentences(leave.text).length)
  })
})

describe('BM25', () => {
  const index = buildIndex(chunkAll(SAMPLE_DOCS, 250, 0))
  it('tokenizes without stopwords and with light stemming', () => {
    expect(tokenize('Who approves the trips?')).toEqual(['approve', 'trip'])
  })
  it('ranks the right document first', () => {
    expect(search(index, 'stolen laptop')[0].chunk.docId).toBe('it')
    expect(search(index, 'sick leave doctor note')[0].chunk.docId).toBe('leave')
    expect(search(index, 'expense claim receipt')[0].chunk.docId).toBe('travel')
  })
  it('scores are sorted and zero for unrelated text', () => {
    const hits = search(index, 'annual leave', 5)
    for (let i = 1; i < hits.length; i++) expect(hits[i - 1].score).toBeGreaterThanOrEqual(hits[i].score)
    expect(search(index, 'zebra')[0].score).toBe(0)
  })
})

describe('follow-up resolution', () => {
  it('finds the subject as the longest content-word run', () => {
    expect(subjectOf('How many days of annual leave do I get?')).toBe('annual leave')
  })
  it('replays the sample conversation into standalone questions', () => {
    let prev = null
    const out = SAMPLE_CONVERSATION.map((q) => (prev = resolveFollowUp(q, prev)))
    expect(out[1].standalone).toBe('How many days of sick leave do I get?')
    expect(out[1].rule).toBe('what-about')
    expect(out[2].standalone).toBe("Does sick leave need a doctor's note?")
    expect(out[2].rule).toBe('pronoun')
    expect(out[3].rule).toBe('new')
    expect(out[4].standalone).toBe('Who approves travel bookings, for trips abroad?')
  })
  it('leaves a first question unchanged', () => {
    expect(resolveFollowUp('Does it rain?', null).standalone).toBe('Does it rain?')
  })
})

describe('extractive answers', () => {
  const index = buildIndex(chunkAll(SAMPLE_DOCS, 300, 0))
  const ask = (q) => extractAnswer(index, q, search(index, q, 3))
  it('answers from the source text', () => {
    const a = ask('Does annual leave carry over?')
    expect(a.found).toBe(true)
    expect(a.sentences[0].text).toMatch(/carry over/)
    expect(a.sentences[0].chunkId).toMatch(/^leave#/)
  })
  it('prefers the shorter sentence on equal coverage', () => {
    expect(ask('How many days of annual leave do I get?').sentences[0].text).toMatch(/twenty days/)
  })
  it('abstains when the question is not covered', () => {
    expect(ask('What is the parking policy?').found).toBe(false)
  })
})
