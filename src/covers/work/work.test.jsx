import { describe, it, expect } from 'vitest'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { workCovers } from './index.js'

describe('work pictures', () => {
  const entries = Object.entries(workCovers)
  const html = Object.fromEntries(entries.map(([id, C]) => [id, renderToStaticMarkup(createElement(C))]))

  it.each(entries.map(([id]) => id))('%s: decorative SVG with no lettering, still under reduced motion', (id) => {
    expect(html[id]).toContain('aria-hidden="true"')
    expect(html[id]).toContain('focusable="false"')
    expect(html[id]).toContain('prefers-reduced-motion')
    // The words and numbers are real text under the picture, never drawn inside it.
    expect(html[id]).not.toContain('<text')
    // Blur filters are slow on pictures that move.
    expect(html[id]).not.toMatch(/<filter|filter=/)
  })

  it('gives every picture its own class and ids, so two on one page never share a gradient', () => {
    const classes = entries.map(([id]) => html[id].match(/<svg class="(cv-work-[a-z]+)"/)?.[1])
    expect(new Set(classes).size).toBe(entries.length)
    for (const [i, [id]] of entries.entries()) {
      const ids = [...html[id].matchAll(/ id="([^"]+)"/g)].map((m) => m[1])
      expect(new Set(ids).size, id).toBe(ids.length)
      for (const x of ids) expect(x.startsWith(`${classes[i]}-`), x).toBe(true)
    }
  })
})
