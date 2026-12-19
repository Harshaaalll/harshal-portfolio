import { describe, it, expect } from 'vitest'
import { wrapLines, fitText, fitSize, readingOrder, makeCanvasMeasure, PAD } from './fit.js'
import { BLOCKS, LANGS } from './page.js'

const measure = (t, size) => t.length * size * 0.5

describe('wrap and fit', () => {
  it('wraps greedily and keeps explicit line breaks', () => {
    expect(wrapLines('aa bb cc', 5, (s) => s.length)).toEqual(['aa bb', 'cc'])
    expect(wrapLines('one\ntwo', 100, (s) => s.length)).toEqual(['one', 'two'])
  })
  it('flags overflow when lines exceed the box height', () => {
    const box = { w: 100 + 2 * PAD, h: 20 + 2 * PAD }
    expect(fitText('abcd efgh', box, 10, measure, 1).overflow).toBe(false)
    const long = fitText('abcd efgh ijkl mnop qrst uvwx yzab cdef ghij', box, 10, measure, 1)
    expect(long.overflow).toBe(true)
    expect(long.lines.length).toBe(3)
  })
  it('flags a single word wider than the box', () => {
    expect(fitText('x'.repeat(40), { w: 50, h: 200 }, 10, measure).overflow).toBe(true)
  })
  it('finds a smaller font size that fits, or null', () => {
    const box = { w: 100 + 2 * PAD, h: 20 + 2 * PAD }
    const s = fitSize('abcd efgh ijkl mnop qrst uvwx yzab cdef ghij', box, 10, measure, 1)
    expect(s).toBeGreaterThan(6)
    expect(s).toBeLessThan(10)
    expect(fitText('abcd efgh ijkl mnop qrst uvwx yzab cdef ghij', box, s, measure, 1).overflow).toBe(false)
    expect(fitSize('x '.repeat(500), box, 10, measure, 1)).toBeNull()
  })
  it('falls back to an estimate without a DOM', () => {
    expect(makeCanvasMeasure('sans-serif')('abcd', 10)).toBeCloseTo(22)
  })
})

describe('reading order', () => {
  it('reads two columns top to bottom, left column first', () => {
    const order = readingOrder(BLOCKS).map((b) => b.id)
    expect(order.slice(0, 6)).toEqual(['bank', 'title', 'ref', 'p1', 'p2', 'p3'])
    expect(order.slice(6, 10)).toEqual(['th', 'c00', 'c01', 'c02'])
    expect(order.slice(-2)).toEqual(['sign', 'foot'])
    expect(order.length).toBe(BLOCKS.length)
  })
  it('reads table cells row by row', () => {
    const cells = readingOrder(BLOCKS.filter((b) => b.id.startsWith('c'))).map((b) => b.id)
    expect(cells).toEqual(['c00', 'c01', 'c02', 'c10', 'c11', 'c12', 'c20', 'c21', 'c22', 'c30', 'c31', 'c32'])
  })
})

describe('page data', () => {
  it('has a prepared text for every language in every block, inside the page', () => {
    for (const b of BLOCKS) {
      for (const l of LANGS) expect(b.text[l.id], `${b.id}/${l.id}`).toBeTruthy()
      expect(b.x + b.w).toBeLessThanOrEqual(600)
      expect(b.y + b.h).toBeLessThanOrEqual(800)
    }
  })
})
