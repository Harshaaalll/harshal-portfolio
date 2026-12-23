import { describe, it, expect } from 'vitest'
import { renderToString } from 'react-dom/server'
import { createElement as h } from 'react'
import { MemoryRouter } from 'react-router-dom'
import NotFound, { suggestionFor } from './NotFound.jsx'

const at = (path) => renderToString(h(MemoryRouter, { initialEntries: [path] }, h(NotFound)))

describe('NotFound', () => {
  it('suggests the closest project for a mistyped project link', () => {
    expect(suggestionFor('/projects/regrg')).toEqual(expect.objectContaining({ to: '/projects/regrag' }))
    expect(suggestionFor('/projects/negotiaton-gate/system-design')?.to).toBe('/projects/negotiation-gate/system-design')
    expect(suggestionFor('/projects/zzzzzzzz')).toBe(null)
    expect(suggestionFor('/nope')).toBe(null)
    const html = at('/projects/regrg')
    expect(html).toContain('Did you mean')
    expect(html).toContain('href="/projects/regrag"')
  })
  it('lists the Start here projects with their demo and system design links', () => {
    const html = at('/nope')
    expect(html).not.toContain('Did you mean')
    expect(html).toContain('Or open one of these:')
    for (const slug of ['negotiation-gate', 'sanwaad', 'voice-agent-audit', 'regrag']) {
      expect(html).toContain(`href="/projects/${slug}"`)
      expect(html).toContain(`href="/projects/${slug}/system-design"`)
    }
    expect(html).toContain('Go home')
  })
})
