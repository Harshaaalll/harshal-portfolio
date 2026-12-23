import { describe, it, expect } from 'vitest'
import { companyName, companySlug } from './company.js'
import { COMPANIES } from '../data/companies.js'

describe('companyName', () => {
  it('maps known slugs to their brand casing through the allowlist', () => {
    expect(companyName('rapidflare')).toBe('Rapidflare')
    expect(companyName('stripe')).toBe('Stripe')
    expect(companyName('open-ai')).toBe('OpenAI')
    expect(companyName('OpenAI')).toBe('OpenAI')
    expect(companyName('Rapid%20Flare')).toBe('Rapidflare')
  })
  it('returns null for slugs that are not in the list', () => {
    expect(companyName('we-reject-you')).toBe(null)
    expect(companyName('acme')).toBe(null)
    expect(companyName('<script>')).toBe(null)
    expect(companyName('constructor')).toBe(null)
    expect(companyName('__proto__')).toBe(null)
  })
  it('returns null for empty, too long, malformed or non-string input', () => {
    expect(companyName('')).toBe(null)
    expect(companyName('<>')).toBe(null)
    expect(companyName('---')).toBe(null)
    expect(companyName('a'.repeat(41))).toBe(null)
    expect(companyName('%E0%A4')).toBe(null)
    expect(companyName(undefined)).toBe(null)
    expect(companyName(42)).toBe(null)
  })
  it('normalises slugs to lowercase letters and digits', () => {
    expect(companySlug('Open-AI')).toBe('openai')
    expect(companySlug('a_b c')).toBe('abc')
    expect(companySlug('<>')).toBe(null)
  })
  it('keeps every allowlist key a normalised slug', () => {
    for (const k of Object.keys(COMPANIES)) expect(companySlug(k)).toBe(k)
  })
})
