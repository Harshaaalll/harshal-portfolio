import { describe, it, expect } from 'vitest'
import { parseHindiNumber, parseListing, SAMPLE_PHRASES, WORD_VALUE } from './hindi.js'

describe('Hindi numbers', () => {
  it('knows every number word from one to ninety-nine', () => {
    expect(WORD_VALUE['एक']).toBe(1)
    expect(WORD_VALUE['पचास']).toBe(50)
    expect(WORD_VALUE['निन्यानबे']).toBe(99)
  })
  it('composes hundreds, thousands and lakhs', () => {
    expect(parseHindiNumber('बारह सौ पचास')).toBe(1250)
    expect(parseHindiNumber('दो हज़ार पाँच सौ')).toBe(2500)
    expect(parseHindiNumber('तीन लाख बीस हजार')).toBe(320000)
    expect(parseHindiNumber('सौ')).toBe(100)
  })
  it('handles fractions and digits', () => {
    expect(parseHindiNumber('डेढ़ सौ')).toBe(150)
    expect(parseHindiNumber('ढाई हज़ार')).toBe(2500)
    expect(parseHindiNumber('साढ़े तीन सौ')).toBe(350)
    expect(parseHindiNumber('सवा सौ')).toBe(125)
    expect(parseHindiNumber('१२५०')).toBe(1250)
    expect(parseHindiNumber('800')).toBe(800)
    expect(parseHindiNumber('नमस्ते')).toBeNaN()
  })
})

describe('listing parser', () => {
  it('fills fields from the sample phrases', () => {
    expect(parseListing(SAMPLE_PHRASES[0])).toEqual({ craft: 'Madhubani painting', material: 'Paper', price: 1250, qty: 5 })
    expect(parseListing(SAMPLE_PHRASES[1])).toEqual({ craft: 'Diya lamp', material: 'Clay', price: 150, qty: 40 })
    expect(parseListing(SAMPLE_PHRASES[2])).toEqual({ craft: 'Basket', material: 'Bamboo', price: 350, qty: 12 })
    expect(parseListing(SAMPLE_PHRASES[3])).toEqual({ craft: 'Saree', material: 'Silk', price: 2500, qty: 3 })
  })
  it('reads a price after "कीमत" and leaves unknowns empty', () => {
    expect(parseListing('कीमत पाँच सौ').price).toBe(500)
    expect(parseListing('कुछ भी नहीं')).toEqual({ craft: '', material: '', price: null, qty: null })
  })
})
