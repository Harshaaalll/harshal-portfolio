// Primitives added in round 2: usePointerParallax, usePopIn, splitWords.
import { describe, it, expect, vi, afterEach } from 'vitest'
import { createElement as h, useRef } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import * as lib from './index.js'
import { pointerOffset, hasFinePointer, splitWords, usePopIn, usePointerParallax } from './index.js'

afterEach(() => vi.unstubAllGlobals())

describe('library surface (round 2)', () => {
  it('exports the new primitives from index.js', () => {
    for (const k of ['usePointerParallax', 'pointerOffset', 'hasFinePointer', 'usePopIn', 'splitWords']) {
      expect(typeof lib[k]).toBe('function')
    }
  })
})

describe('pointer parallax', () => {
  it('maps the pointer to -1..1 from the viewport centre, clamped', () => {
    expect(pointerOffset(500, 300, 1000, 600)).toEqual({ x: 0, y: 0 })
    expect(pointerOffset(0, 0, 1000, 600)).toEqual({ x: -1, y: -1 })
    expect(pointerOffset(1000, 600, 1000, 600)).toEqual({ x: 1, y: 1 })
    expect(pointerOffset(750, 150, 1000, 600)).toEqual({ x: 0.5, y: -0.5 })
    expect(pointerOffset(5000, -50, 1000, 600)).toEqual({ x: 1, y: -1 })
    expect(pointerOffset(10, 10, 0, 0)).toEqual({ x: 0, y: 0 })
  })
  it('only counts fine pointers, and is off when matchMedia is missing', () => {
    expect(hasFinePointer()).toBe(false)
    vi.stubGlobal('window', { matchMedia: (q) => ({ matches: q.includes('pointer: fine') }) })
    expect(hasFinePointer()).toBe(true)
  })
  it('the hook renders on the server without touching the element', () => {
    function Probe() {
      const ref = useRef(null)
      usePointerParallax(ref)
      return h('div', { ref, className: 'a-parallax' }, 'x')
    }
    expect(renderToStaticMarkup(h(Probe))).toBe('<div class="a-parallax">x</div>')
  })
})

describe('usePopIn', () => {
  it('leaves the element visible (no armed class) on the server', () => {
    function Probe() {
      const ref = usePopIn()
      return h('span', { ref, className: 'a-sticker' })
    }
    expect(renderToStaticMarkup(h(Probe))).toBe('<span class="a-sticker"></span>')
  })
})

describe('splitWords', () => {
  const Mark = ({ children }) => h('mark', null, children)
  it('wraps every word in order and keeps the whitespace as plain text', () => {
    const { nodes, count } = splitWords('I read  the rulebook.')
    expect(count).toBe(4)
    const html = renderToStaticMarkup(h('p', null, nodes))
    expect(html).toBe(
      '<p><span class="a-word" style="--w:0">I</span> <span class="a-word" style="--w:1">read</span>  ' +
        '<span class="a-word" style="--w:2">the</span> <span class="a-word" style="--w:3">rulebook.</span></p>',
    )
    expect(html.replace(/<[^>]+>/g, '')).toBe('I read  the rulebook.')
  })
  it('lights a nested element (a highlighted phrase) as one unit and keeps counting after it', () => {
    const { nodes, count } = splitWords(['keep them ', h(Mark, null, 'inside policy'), '.'])
    expect(count).toBe(4)
    const html = renderToStaticMarkup(h('p', null, nodes))
    expect(html).toContain('<span class="a-word" style="--w:2"><mark>inside policy</mark></span>')
    expect(html).toContain('<span class="a-word" style="--w:3">.</span>')
    expect(html.replace(/<[^>]+>/g, '')).toBe('keep them inside policy.')
  })
  it('adds no roles or aria attributes to the word spans', () => {
    const html = renderToStaticMarkup(h('p', null, splitWords('one two').nodes))
    expect(html).not.toMatch(/role=|aria-/)
  })
})
