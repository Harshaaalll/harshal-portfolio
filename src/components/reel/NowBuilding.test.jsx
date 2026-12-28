import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { createElement as h } from 'react'
import { MemoryRouter } from 'react-router-dom'
import NowBuilding, { NowBuildingPanel, pickNowBuilding, firstSentence, pillShown } from './NowBuilding.jsx'
import { projects, projectBySlug } from '../../data/projects.js'
import { links } from '../../lib/links.js'

// Built from parts so this file never contains the work domain itself (designRules guard).
const WORK_MAIL = new RegExp(['oto', 'capital'].join(''), 'i')

const render = (el) => renderToStaticMarkup(h(MemoryRouter, null, el))
const css = readFileSync(new URL('./now-building.css', import.meta.url), 'utf8')

describe('Now building: data', () => {
  it('picks CiteClause today, from the data', () => {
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
  it('collapsed pill is a round button named "Now building: <name>", hidden until placed', () => {
    const html = render(h(NowBuilding, { variant: 'demo' }))
    expect(html).toMatch(/<aside class="now-building" aria-label="Now building" data-variant="demo" data-shown="false" inert="">/)
    expect(html).toMatch(/<button type="button" class="nb-pill" aria-label="Now building: CiteClause" aria-expanded="false">/)
    expect(html).toContain('<span class="nb-label" aria-hidden="true">Now building: CiteClause</span>')
    expect(html).not.toContain('role="dialog"')
  })
  it('home: shows only after the hero has gone, and never over Start here, All projects or the footer', () => {
    const base = { variant: 'home', mounted: true, hero: false, heroExists: true, start: false, projects: false, footer: false }
    expect(pillShown(base)).toBe(true)
    expect(pillShown({ ...base, mounted: false })).toBe(false)
    expect(pillShown({ ...base, hero: true })).toBe(false)
    expect(pillShown({ ...base, start: true })).toBe(false)
    expect(pillShown({ ...base, projects: true })).toBe(false)
    expect(pillShown({ ...base, footer: true })).toBe(false)
  })
  it('demo pages: shows until the footer comes into view', () => {
    const base = { variant: 'demo', mounted: true, hero: true, heroExists: false, start: true, projects: true, footer: false }
    expect(pillShown(base)).toBe(true)
    expect(pillShown({ ...base, footer: true })).toBe(false)
  })
  it('phones: home only while the footer is on screen, demo pages never', () => {
    const home = { variant: 'home', mounted: true, hero: false, heroExists: true, start: false, projects: false, footer: false, phone: true }
    expect(pillShown(home)).toBe(false)
    expect(pillShown({ ...home, footer: true })).toBe(true)
    expect(pillShown({ ...home, footer: true, mounted: false })).toBe(false)
    const demo = { ...home, variant: 'demo', heroExists: false }
    expect(pillShown(demo)).toBe(false)
    expect(pillShown({ ...demo, footer: true })).toBe(false)
  })
  it('CSS: below 720px demo pages drop it entirely', () => {
    const phone = css.slice(css.indexOf('@media (max-width: 719.98px) {'))
    expect(phone).toMatch(/\.now-building\[data-variant='demo'\] \{ display: none; \}/)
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
  it('CSS: fixed, z-index 60, safe-area offset, no pulsing, no infinite loops, no hex', () => {
    expect(css).toMatch(/position: fixed/)
    expect(css).toMatch(/z-index: 60/)
    expect(css).toMatch(/bottom: calc\(1rem \+ env\(safe-area-inset-bottom, 0px\)\)/)
    expect(css).not.toMatch(/infinite|pulse/)
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b/)
    expect(css).toMatch(/body:has\(\.now-building\) \.footer \{ padding-bottom/)
  })
  it('CSS: 44px round button that opens to the full label from 720px up, never truncated', () => {
    expect(css).toMatch(/\.nb-pill \{[^}]*min-width: 44px;[^}]*min-height: 44px;/)
    expect(css).not.toMatch(/text-overflow|ellipsis/)
    const wide = css.slice(css.indexOf('@media (min-width: 720px) {'))
    expect(wide).toMatch(/\.nb-pill:focus-visible \.nb-label[\s\S]*?white-space: normal;/)
    expect(css.slice(0, css.indexOf('@media (min-width: 720px) {'))).toMatch(/\.nb-label \{[^}]*max-width: 0;/)
  })
  it('CSS: shows and hides with opacity and a small lift at --dur-short, instantly under reduced motion', () => {
    expect(css).toMatch(/\.now-building\[data-shown='false'\] \{[^}]*opacity: 0;[^}]*transform: translateY\(8px\);/)
    expect(css).toMatch(/opacity var\(--dur-short, 220ms\) var\(--ease\)/)
    expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\) \{[^@]*transition: none;/)
  })
  it('stores Hide in sessionStorage inside try/catch', () => {
    const src = readFileSync(new URL('./NowBuilding.jsx', import.meta.url), 'utf8')
    expect(src).toContain("'hb-nowbuilding-hidden'")
    expect(src).toMatch(/try \{\s*window\.sessionStorage\.setItem\(HIDE_KEY, '1'\)/)
    expect(src).toContain('usePaletteOpen()')
  })
})
