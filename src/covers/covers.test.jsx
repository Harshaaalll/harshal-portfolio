import { describe, it, expect } from 'vitest'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { covers } from './index.js'
import { projects } from '../data/projects.js'

describe('covers', () => {
  it('has exactly one cover per project slug', () => {
    expect(Object.keys(covers).sort()).toEqual(projects.map((p) => p.slug).sort())
  })

  for (const { slug } of projects) {
    it(`${slug}: is a component that renders decorative SVG without digits`, () => {
      expect(typeof covers[slug]).toBe('function')
      const html = renderToStaticMarkup(createElement(covers[slug]))
      expect(html).toContain('aria-hidden="true"')
      expect(html).toContain('focusable="false"')
      expect(html).toContain('prefers-reduced-motion')
      // visible text nodes only: no numbers in title or descriptor
      const texts = [...html.matchAll(/<text[^>]*>([^<]*)<\/text>/g)].map((m) => m[1])
      expect(texts.length).toBeGreaterThan(0)
      for (const t of texts) expect(t).not.toMatch(/\d/)
    })
  }
})
