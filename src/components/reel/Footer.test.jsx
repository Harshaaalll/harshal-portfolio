import { describe, it, expect } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { createElement as h } from 'react'
import { MemoryRouter } from 'react-router-dom'
import Footer from '../Footer.jsx'
import { links } from '../../lib/links.js'

// Built from parts so this file never contains the work domain itself (designRules guard).
const WORK_MAIL = new RegExp(['oto', 'capital'].join(''), 'i')

const html = renderToStaticMarkup(h(MemoryRouter, null, h(Footer)))
const text = (s) => s.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()

describe('Footer contact and colophon', () => {
  it('has the contact row: email, LinkedIn, GitHub, résumé', () => {
    expect(html).toContain(`mailto:${links.email}`)
    expect(html).toContain(`href="${links.linkedin}"`)
    expect(html).toContain(`href="${links.github}"`)
    expect(html).toContain(`href="${links.resume}"`)
  })
  it('gives every new-tab link the sr-only note', () => {
    const blanks = [...html.matchAll(/<a [^>]*target="_blank"[^>]*>([\s\S]*?)<\/a>/g)]
    expect(blanks.length).toBe(3)
    for (const m of blanks) expect(m[1]).toContain('(opens in a new tab)')
  })
  it('keeps the existing links and Back to top', () => {
    expect(html).toContain('href="/"')
    for (const p of ['/projects', '/experience', '/about']) expect(html).toContain(`href="${p}"`)
    expect(text(html)).toContain('Back to top')
  })
  it('ends with one colophon line linking to /colophon', () => {
    expect(html).toMatch(/<p class="footer-colophon">[\s\S]*<a href="\/colophon"[^>]*>see how this site was built<\/a>\.<\/p>/)
    expect(text(html)).toContain('Designed and built by Harshal. Demos run in your browser; see how this site was built .')
    expect(text(html)).not.toMatch(/anti-slop|motion library/)
  })
  it('never shows the work email', () => {
    expect(html).not.toMatch(WORK_MAIL)
  })
})

