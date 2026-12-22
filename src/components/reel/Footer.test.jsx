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
    expect(html).toContain('href="/#projects"')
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

describe('Footer say-hello strip', () => {
  const at = (path, props) => renderToStaticMarkup(h(MemoryRouter, { initialEntries: [path] }, h(Footer, props)))
  it('shows on the home page and on /hi/:company, above the contact links', () => {
    for (const path of ['/', '/hi/acme']) {
      const page = at(path)
      expect(page).toContain('class="say-hello')
      expect(page.indexOf('say-hello')).toBeLessThan(page.indexOf('footer-contact'))
    }
  })
  it('is absent on other pages unless asked for', () => {
    for (const path of ['/colophon', '/projects/regrag']) expect(at(path)).not.toContain('say-hello')
    expect(at('/colophon', { sayHello: true })).toContain('say-hello')
    expect(at('/', { sayHello: false })).not.toContain('say-hello')
  })
  it('links to email and has a visible Pause button', () => {
    expect(html).toMatch(new RegExp(`<a class="say-hello-link" href="mailto:${links.email}"><span class="sr-only">Say hello by email</span>`))
    expect(html).toMatch(/<button type="button" class="btn btn-sm say-hello-toggle">Pause<span class="sr-only"> the say hello strip<\/span><\/button>/)
  })
})
