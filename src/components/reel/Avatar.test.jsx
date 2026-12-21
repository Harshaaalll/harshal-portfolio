import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { createElement as h } from 'react'
import Avatar from './Avatar.jsx'
import TerminalCard from '../TerminalCard.jsx'

const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8')
const HEX = /#[0-9a-fA-F]{3,8}\b/

describe('Illustrated avatar', () => {
  const html = renderToStaticMarkup(h(Avatar, null, h('p', null, 'screen')))
  it('is one role="img" SVG labelled as not a likeness', () => {
    expect(html.match(/role="img"/g).length).toBe(1)
    expect(html).toContain('aria-label="Illustration of Harshal at a laptop (not a likeness)"')
  })
  it('puts the screen content in the lid as HTML, not inside the SVG', () => {
    expect(html).toMatch(/<\/svg><div class="avatar-lid"><p>screen<\/p><\/div>/)
    expect(html).not.toContain('foreignObject')
  })
  it('keeps the SVG under 6 KB with no gradients or filters', () => {
    const svg = html.match(/<svg[\s\S]*?<\/svg>/)[0]
    expect(svg.length).toBeLessThan(6 * 1024)
    expect(svg).not.toMatch(/Gradient|filter/)
  })
  it('badge variant is decorative', () => {
    const badge = renderToStaticMarkup(h(Avatar, { variant: 'badge' }))
    expect(badge).toContain('aria-hidden="true"')
    expect(badge).not.toContain('role="img"')
  })
  it('uses no hex literals and never blinks forever', () => {
    expect(read('./Avatar.jsx')).not.toMatch(HEX)
    const css = read('./avatar.css')
    expect(css).not.toMatch(HEX)
    expect(css).not.toMatch(/infinite/)
    expect(css).toMatch(/\.avatar \.t-caret \{ animation: av-caret 1s steps\(1\) 5; \}/)
    expect(css).toMatch(/@media \(prefers-reduced-motion: no-preference\)/)
  })
})

describe('Profile card as the laptop screen', () => {
  const html = renderToStaticMarkup(h(TerminalCard))
  it('has no window dots, title bar or pulsing dot', () => {
    expect(html).not.toContain('tdot')
    expect(html).not.toContain('terminal-bar')
    expect(html).not.toContain('pill-live-dot')
    expect(html).not.toContain('·')
  })
  it('keeps the terminal class, the prompt line and the screen-reader list', () => {
    expect(html).toMatch(/<figure class="terminal"/)
    expect(html).toContain('$ cat profile.card')
    expect(html).toMatch(/<dl class="sr-only">/)
  })
  it('footer is plain text with live and building counts', () => {
    expect(html).toMatch(/<figcaption class="terminal-foot">\d+ live demos?, \d+ building<\/figcaption>/)
  })
})
