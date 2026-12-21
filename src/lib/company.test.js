import { describe, it, expect } from 'vitest'
import { companyName } from './company.js'

describe('companyName', () => {
  it('title-cases plain names and turns - and _ into spaces', () => {
    expect(companyName('rapidflare')).toBe('Rapidflare')
    expect(companyName('open-ai')).toBe('Open Ai')
    expect(companyName('acme_labs')).toBe('Acme Labs')
    expect(companyName('  big   co  ')).toBe('Big Co')
  })
  it('keeps short all-caps words', () => {
    expect(companyName('IBM')).toBe('IBM')
    expect(companyName('AT&T')).toBe('AT&T')
    expect(companyName('TCS digital')).toBe('TCS Digital')
  })
  it('decodes URL escapes', () => {
    expect(companyName('Goldman%20Sachs')).toBe('Goldman Sachs')
  })
  it('strips markup and unsafe characters', () => {
    expect(companyName('<script>')).toBe('Script')
    expect(companyName('%3Cimg%20src%3Dx%3E')).toBe('Img Srcx')
    expect(companyName('a"b\'c`d')).toBe('Abcd')
  })
  it('returns null for empty, too long, malformed or non-string input', () => {
    expect(companyName('')).toBe(null)
    expect(companyName('<>')).toBe(null)
    expect(companyName('---')).toBe(null)
    expect(companyName('a'.repeat(41))).toBe(null)
    expect(companyName('a'.repeat(40))).toBe('A' + 'a'.repeat(39))
    expect(companyName('%E0%A4')).toBe(null)
    expect(companyName(undefined)).toBe(null)
    expect(companyName(42)).toBe(null)
  })
})
