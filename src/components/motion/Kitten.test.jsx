import { readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import Kitten from './Kitten.jsx'
import Footer from '../Footer.jsx'

const css = readFileSync(new URL('./kitten.css', import.meta.url), 'utf8')

describe('kitten', () => {
  const html = renderToStaticMarkup(<Kitten />)

  it('is decorative: hidden from screen readers and never takes clicks', () => {
    expect(html).toMatch(/^<div[^>]*class="kitten"[^>]*aria-hidden="true"/)
    expect(css).toMatch(/\.kitten \{[^}]*pointer-events: none/)
  })

  it('starts sitting, facing right, with its heart and z hidden', () => {
    expect(html).toContain('data-mode="sit"')
    expect(html).toContain('data-face="right"')
    expect(html).toContain('data-petted="no"')
    expect(html).toContain('kitten-heart')
    expect(html).toContain('kitten-z')
  })

  it('stays invisible until the script has placed it', () => {
    expect(css).toMatch(/\.kitten \{[^}]*visibility: hidden/)
    expect(css).toMatch(/\.kitten\[data-ready='yes'\] \{ visibility: visible; \}/)
  })

  it('has no looping animation and no transitions under reduced motion', () => {
    expect(css).not.toMatch(/\binfinite\b|@keyframes/)
    expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\)[\s\S]*transition: none/)
  })

  it('stays off paper', () => {
    expect(css).toMatch(/@media print \{\s*\.kitten \{ display: none; \}/)
  })
})

describe('kitten switch in the footer', () => {
  it('offers to hide the kitten by default', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <Footer />
      </MemoryRouter>,
    )
    expect(html).toMatch(/<button type="button" class="footer-kitten">Hide the kitten<\/button>/)
  })
})
