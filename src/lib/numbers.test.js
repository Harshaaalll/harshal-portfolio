import { describe, it, expect } from 'vitest'
import { numberTokens, allStrings, normalise } from './numbers.js'

describe('numberTokens', () => {
  it('finds stand-alone claims', () => {
    expect(numberTokens('cut tokens by 43.5% (806 to 455), right 119/120 times, 1,000 cases, recall 0.53.')).toEqual([
      '43.5%', '806', '455', '119/120', '1,000', '0.53',
    ])
  })
  it('skips digits that are part of a name', () => {
    expect(numberTokens('BM25, recall@3, SHA-256, Qwen 7B, a 3D cover, a 2-D map, gpt4o')).toEqual([])
  })
  it('does not split a number to dodge the check', () => {
    expect(numberTokens('12B parameters')).toEqual([])
    expect(numberTokens('97% accurate')).toEqual(['97%'])
  })
})

describe('allStrings / normalise', () => {
  it('walks nested data', () => {
    expect(allStrings({ a: 'x', b: [{ c: 'y' }, 3, null], d: { e: 'z' } })).toEqual(['x', 'y', 'z'])
  })
  it('ignores punctuation, emoji and case', () => {
    expect(normalise('🖼️  Scanned Bill')).toBe('scanned bill')
    expect(normalise('Langfuse · Dashboard')).toBe(normalise('langfuse dashboard'))
  })
})
