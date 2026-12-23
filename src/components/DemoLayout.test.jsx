import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { createElement as h } from 'react'
import { MemoryRouter } from 'react-router-dom'
import DemoLayout from './DemoLayout.jsx'
import { projects } from '../data/projects.js'

const demoCss = readFileSync(new URL('../styles/demo.css', import.meta.url), 'utf8')
const phone = demoCss.slice(demoCss.indexOf('@media (max-width: 640px)'))
const p = projects.find((x) => x.repo) || projects[0]
const render = (view) => renderToStaticMarkup(h(MemoryRouter, null, h(DemoLayout, { project: p, view }, h('p', null, 'demo'))))

describe('DemoLayout on phones', () => {
  it('keeps the header links in their own group and repeats them as text links under the title', () => {
    const html = render('demo')
    const header = html.match(/<div class="demo-header-links">([\s\S]*?)<\/div>/)[1]
    const inline = html.match(/<p class="demo-links-inline">([\s\S]*?)<\/p>/)[1]
    expect(header).toContain('System design')
    expect(inline).toContain('System design')
    expect(inline).toContain('class="demo-text-link"')
    if (p.repo) expect(inline).toContain('(GitHub, opens in a new tab)')
    expect(render('design').match(/<p class="demo-links-inline">([\s\S]*?)<\/p>/)[1]).toContain('Launch demo')
  })
  it('swaps the header links for the inline row and keeps the header one sticky row', () => {
    expect(demoCss).toMatch(/\.demo-links-inline \{ display: none;/)
    expect(phone).toMatch(/\.demo-header-links \{ display: none; \}/)
    expect(phone).toMatch(/\.demo-links-inline \{ display: flex; \}/)
    expect(phone).toMatch(/\.demo-header-inner \{ flex-wrap: nowrap;/)
    expect(phone).not.toMatch(/\.demo-header \{ position: static; \}/)
  })
  it('stacks the steps as a quiet list on phones, with no sideways swipe or scrollbar', () => {
    expect(phone).toMatch(/\.stepper \{[^}]*grid-template-columns: 1fr;/)
    expect(phone).not.toMatch(/overflow-x: auto|scroll-snap/)
    expect(phone).not.toMatch(/\.stepper li \{[^}]*flex: 0 0/)
  })
})

describe('Demo page hierarchy', () => {
  const rule = (sel) => demoCss.match(new RegExp(`\\n${sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} \\{([^}]*)\\}`))[1]
  it('the how-it-works steps are a numbered list, not cards, so the demo panels lead', () => {
    for (const sel of ['.stepper', '.stepper li', '.stepper-num']) {
      expect(rule(sel), sel).not.toMatch(/background|border|box-shadow/)
    }
  })
})
