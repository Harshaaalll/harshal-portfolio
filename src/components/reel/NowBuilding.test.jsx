import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { createElement as h } from 'react'
import { MemoryRouter } from 'react-router-dom'
import NowBuilding, { NowBuildingPanel, pickNowBuilding, firstSentence } from './NowBuilding.jsx'
import { projects, projectBySlug } from '../../data/projects.js'
import { links } from '../../lib/links.js'

// Built from parts so this file never contains the work domain itself (designRules guard).
const WORK_MAIL = new RegExp(['oto', 'capital'].join(''), 'i')

const render = (el) => renderToStaticMarkup(h(MemoryRouter, null, el))
const css = readFileSync(new URL('./now-building.css', import.meta.url), 'utf8')

describe('Now building: data', () => {
  it('picks RegRAG today, from the data', () => {
    expect(pickNowBuilding()?.slug).toBe('regrag')
  })
  it('picks nothing when no project runs to the present', () => {
    expect(pickNowBuilding(projects.map((p) => ({ ...p, dates: String(p.dates).replace(/present/gi, 'Dec 2026') })))).toBeNull()
  })
  it('skips upcoming projects', () => {
    const upcoming = { slug: 'zz-none', dates: 'Nov 2026 – present', status: 'upcoming', title: 'X', summary: 'Y.' }
    expect(pickNowBuilding([upcoming])).toBeNull()
  })
  it('takes the first sentence of the summary', () => {
    expect(firstSentence('One thing. Two things.')).toBe('One thing.')
    expect(projectBySlug.regrag.summary.startsWith(firstSentence(projectBySlug.regrag.summary))).toBe(true)
  })
})

describe('Now building: widget', () => {
  it('collapsed pill names the project and is not expanded', () => {
    const html = render(h(NowBuilding, { variant: 'demo' }))
    expect(html).toMatch(/<aside class="now-building"/)
    expect(html).toMatch(/<button type="button" class="nb-pill" aria-expanded="false">Now building<span class="nb-name">: RegRAG<\/span><\/button>/)
    expect(html).not.toContain('role="dialog"')
  })
  it('panel holds demo, system design, start here, résumé, email copy, LinkedIn, GitHub and Hide', () => {
    const p = projectBySlug.regrag
    const html = render(h(NowBuildingPanel, { project: p, id: 'nb', headingId: 'nb-h', onHide() {} }))
    expect(html).toMatch(/role="dialog" aria-labelledby="nb-h"/)
    expect(html).toContain('href="/projects/regrag"')
    expect(html).toContain('href="/projects/regrag/system-design"')
    expect(html).toContain('href="/#start"')
    expect(html).toContain(`href="${links.resume}"`)
    expect(html).toContain(`mailto:${links.email}`)
    expect(html).toContain('bhambhaniharshal@gmail.com')
    expect(html).toContain('aria-label="Copy email address"')
    expect(html).toContain(`href="${links.linkedin}"`)
    expect(html).toContain(`href="${links.github}"`)
    expect(html).toContain('>Hide</button>')
    for (const m of html.matchAll(/<a [^>]*target="_blank"[^>]*>([\s\S]*?)<\/a>/g)) expect(m[1]).toContain('(opens in a new tab)')
    expect(html).not.toMatch(WORK_MAIL)
  })
  it('CSS: fixed, z-index 60, safe-area inset, no pulsing, no infinite loops, no hex', () => {
    expect(css).toMatch(/position: fixed/)
    expect(css).toMatch(/z-index: 60/)
    expect(css).toMatch(/env\(safe-area-inset-bottom\)/)
    expect(css).not.toMatch(/infinite|pulse/)
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b/)
    expect(css).toMatch(/body:has\(\.now-building\) \.footer \{ padding-bottom/)
  })
  it('stores Hide in sessionStorage inside try/catch', () => {
    const src = readFileSync(new URL('./NowBuilding.jsx', import.meta.url), 'utf8')
    expect(src).toContain("'hb-nowbuilding-hidden'")
    expect(src).toMatch(/try \{\s*window\.sessionStorage\.setItem\(HIDE_KEY, '1'\)/)
    expect(src).toContain('usePaletteOpen()')
  })
})
