import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { createElement } from 'react'
import SystemDesign from './SystemDesign.jsx'
import { pickActive } from '../lib/useActiveSection.js'
import vaa from '../demos/voice-agent-audit/index.jsx'
import { projectBySlug } from '../data/projects.js'

const render = (props) => renderToStaticMarkup(createElement(SystemDesign, props))
const css = readFileSync(new URL('../styles/demo.css', import.meta.url), 'utf8')

describe('pickActive', () => {
  it('picks the last section whose top has passed the reading line', () => {
    expect(pickActive([50, 400, 900], { line: 300 })).toBe(0)
    expect(pickActive([-600, 250, 900], { line: 300 })).toBe(1)
    expect(pickActive([-1600, -800, 120], { line: 300 })).toBe(2)
  })
  it('keeps the first section active before any section reaches the line', () => {
    expect(pickActive([500, 1200], { line: 300 })).toBe(0)
  })
  it('makes the last section active at the bottom of the page, even if it is short', () => {
    expect(pickActive([-1600, -800, 600], { line: 300, atBottom: true })).toBe(2)
  })
  it('returns -1 when there are no sections', () => {
    expect(pickActive([], { line: 300 })).toBe(-1)
  })
})

describe('On this page nav', () => {
  const html = render({ design: vaa.design, project: projectBySlug['voice-agent-audit'] })
  const nav = html.match(/<nav class="sd-toc"[\s\S]*?<\/nav>/)?.[0] ?? ''

  it('sits between the header and the first section, so it reads in order on every screen', () => {
    expect(html.indexOf('</header>')).toBeLessThan(html.indexOf('<nav class="sd-toc"'))
    expect(html.indexOf('</nav>')).toBeLessThan(html.indexOf('>At a glance</h2>'))
  })

  it('links to every section heading, with the first one current on load', () => {
    const hrefs = [...nav.matchAll(/href="#([^"]+)"/g)].map((m) => m[1])
    expect(hrefs).toEqual(['sd-glance', 'sd-how', 'sd-arch', 'sd-decide', 'sd-diff'])
    for (const id of hrefs) expect(html).toContain(`id="${id}"`)
    expect(nav.match(/aria-current="true"/g)).toHaveLength(1)
    expect(nav).toMatch(/<a href="#sd-glance" aria-current="true">/)
  })

  it('hides the decorative line from screen readers and keeps the label as text', () => {
    expect(nav.match(/<span class="sd-toc-line" aria-hidden="true"><\/span>/g)).toHaveLength(5)
    expect(nav).toContain('<span class="sd-toc-label">Decisions and results</span>')
  })

  it('tells the grid how many rows the sticky column spans (header + sections)', () => {
    expect(html).toMatch(/^<div class="system-design sd-has-rail" style="--sd-rows:6"/)
  })

  it('has no nav and no rail when the page has two parts or fewer', () => {
    const small = { headline: 'Tiny', decisions: [{ title: 'One', body: 'Only one part.' }], demoDiffers: 'Differs.' }
    const out = render({ design: small })
    expect(out).not.toContain('sd-toc')
    expect(out).toMatch(/^<div class="system-design">/)
  })
})

describe('On this page nav styles', () => {
  it('turns sticky only on wide screens and uses theme variables, not colour literals', () => {
    const wide = css.slice(css.indexOf('@media (min-width: 1100px)'))
    expect(wide).toMatch(/position: sticky/)
    const block = css.slice(css.indexOf('.sd-toc {'), css.indexOf('/* KPI strip'))
    expect(block).not.toMatch(/#[0-9a-f]{3,8}\b|rgb\(/i)
    expect(block).toMatch(/\[aria-current='true'\] \.sd-toc-line \{[^}]*var\(--accent\)/)
  })
  it('turns the line animation off under reduced motion', () => {
    const rm = css.slice(css.lastIndexOf('@media (prefers-reduced-motion: reduce)'))
    expect(rm).toMatch(/\.sd-toc-line \{ transition: none; \}/)
  })
})
