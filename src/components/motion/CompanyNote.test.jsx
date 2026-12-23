import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { renderToString } from 'react-dom/server'
import { createElement as h } from 'react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import CompanyNote, { CompanyNoteView } from './CompanyNote.jsx'
import { links } from '../../lib/links.js'

const at = (path) =>
  renderToString(
    h(MemoryRouter, { initialEntries: [path] },
      h(Routes, null,
        h(Route, { path: '/', element: h(CompanyNote) }),
        h(Route, { path: '/hi/:company', element: h(CompanyNote) }),
      ),
    ),
  )
const text = (html) => html.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#x27;/g, "'").replace(/\s+/g, ' ')

describe('CompanyNote', () => {
  it('renders nothing on the plain home page', () => {
    expect(at('/')).toBe('')
  })
  it('greets the company by its cleaned name with links to Start here and the résumé', () => {
    const html = at('/hi/rapidflare')
    expect(text(html)).toContain('Hi Rapidflare team, thanks for stopping by.')
    expect(text(html)).toContain('The four projects under Start here are the fastest way in, and the résumé (opens in a new tab) is one click away.')
    expect(html).toContain('href="#start"')
    expect(html).toContain(`href="${links.resume}"`)
    expect(html).toContain('target="_blank"')
    expect(html).toContain('Dismiss')
    expect(html).not.toMatch(/endorse|trusted by|partner|client/i)
  })
  it('greets an unknown or odd slug with the generic note and never shows the slug', () => {
    for (const slug of ['we-reject-you', 'x'.repeat(60), '%3C%3E', 'acme']) {
      const html = at(`/hi/${slug}`)
      expect(text(html)).toContain('Thanks for stopping by. The four projects under Start here are the fastest way in')
      expect(text(html)).not.toMatch(/Hi .* team/)
      expect(html.toLowerCase()).not.toContain('reject')
      expect(html.toLowerCase()).not.toContain('acme')
    }
  })
  it('uses the brand casing from the allowlist', () => {
    expect(text(at('/hi/open-ai'))).toContain('Hi OpenAI team, thanks for stopping by.')
  })
  it('escapes text instead of rendering HTML', () => {
    const html = renderToString(h(CompanyNoteView, { name: '<b onload=x>&' }))
    expect(html).not.toContain('<b onload')
    expect(html).toContain('&lt;b onload=x&gt;&amp;')
    const routed = at('/hi/%3Cb%3Ebold%3C%2Fb%3E')
    expect(routed).not.toContain('<b>')
    expect(routed).not.toContain('bold')
  })
  it('adds a noindex robots tag only through an effect tied to /hi/ links, and never names the work email', () => {
    const src = readFileSync(new URL('./CompanyNote.jsx', import.meta.url), 'utf8')
    expect(src).toContain("meta.content = 'noindex'")
    expect(src).toContain('meta.remove()')
    expect(src).toContain("'hb-company-note-hidden:'")
    expect(src + at('/hi/acme')).not.toContain('otocapital')
  })
})
