import { describe, it, expect } from 'vitest'
import { renderToString } from 'react-dom/server'
import { createElement as h } from 'react'
import { MemoryRouter } from 'react-router-dom'
import CommandPalette, { PaletteDialog } from './CommandPalette.jsx'
import Nav from './Nav.jsx'
import ProjectsSection, { FILTERS, moreWork } from './ProjectsSection.jsx'
import AboutSection, { LongBio, ShortBio } from './AboutSection.jsx'
import { projects } from '../data/projects.js'
import { statusOf } from '../demos/registry.js'
import { links } from '../lib/links.js'
import { buildPaletteItems } from '../lib/palette.js'
import { numberTokens } from '../lib/numbers.js'
import { closePalette } from '../lib/palette.js'

const render = (el) => renderToString(h(MemoryRouter, null, el))
const text = (html) => html.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/\s+/g, ' ')
const count = (html, needle) => html.split(needle).length - 1

describe('command palette', () => {
  it('renders nothing while closed', () => {
    closePalette()
    expect(render(h(CommandPalette))).toBe('')
  })

  it('is a modal dialog with a combobox and a listbox of every item', () => {
    const html = render(h(PaletteDialog))
    expect(html).toContain('role="dialog"')
    expect(html).toContain('aria-modal="true"')
    expect(html).toContain('role="combobox"')
    expect(html).toContain('role="listbox"')
    expect(html).toMatch(/aria-activedescendant="[^"]+"/)
    const total = buildPaletteItems({ projects, statusOf, links }).length
    expect(count(html, 'role="option"')).toBe(total)
    expect(count(html, 'aria-selected="true"')).toBe(1)
    expect(html).toContain('Voice Agent Audit: live app')
  })
})

describe('nav', () => {
  it('has a search button that opens a dialog', () => {
    const html = render(h(Nav))
    expect(html).toContain('class="nav-search"')
    expect(html).toContain('aria-haspopup="dialog"')
    expect(html).toContain('aria-keyshortcuts="Control+K Meta+K"')
    expect(text(html)).toContain('Search')
  })
  it('labels the phone menu "Jump to" and gives Experience a short "Work" label for small phones', () => {
    const html = render(h(Nav))
    expect(html).toContain('<span class="nav-search-phone">Jump to</span>')
    expect(html).toContain('<span class="nav-long">Experience</span><span class="nav-short">Work</span>')
  })
  it('lists Experience first, before Projects, and keeps Résumé last', () => {
    const html = render(h(Nav))
    const items = [...html.matchAll(/<li><a [^>]*href="([^"]+)"/g)].map((m) => m[1])
    expect(items).toEqual(['/#experience', '/#projects', '/#skills', '/#about', links.resume])
  })
})

describe('projects: Deployed apps filter', () => {
  it('keeps the old filters and adds Deployed apps last', () => {
    expect(FILTERS.map((f) => f.id)).toEqual(['all', '2026', '2025', '2024', 'live', 'building', 'live-apps'])
  })
  it('More work shows Deployed apps only when a listed project has its own app', () => {
    const f = FILTERS.find((x) => x.id === 'live-apps')
    const listed = moreWork().some(f.test)
    expect(render(h(ProjectsSection)).includes('>Deployed apps</button>')).toBe(listed)
  })
  it('shows only projects with their own deployed app', () => {
    const f = FILTERS.find((x) => x.id === 'live-apps')
    const hits = projects.filter(f.test)
    expect(hits.length).toBeGreaterThan(0)
    expect(hits.every((p) => Boolean(p.liveApp))).toBe(true)
    expect(hits.map((p) => p.slug)).toContain('voice-agent-audit')
  })
})

describe('about: Short / Long switch', () => {
  it('starts on Short with the original text and a two-button pressed group', () => {
    const html = render(h(AboutSection))
    expect(html).toContain('aria-label="About text length"')
    expect(count(html, 'aria-pressed="true"')).toBe(1)
    expect(html).toMatch(/aria-pressed="true"[^>]*>Short</)
    expect(text(html)).toContain('I am an AI Engineer at OTO Capital. I build voice and LLM agents')
  })

  const longText = text(renderToString(h(LongBio)))
  const shortText = text(renderToString(h(ShortBio)))

  it('the long text is longer and keeps the degree wording', () => {
    expect(longText.length).toBeGreaterThan(shortText.length * 2)
    expect(longText).toContain('Electrical and Electronics Engineering, with a minor in Computing & Intelligence')
  })
  it('never names the wrong degree or CGPA', () => {
    for (const t of [longText, shortText]) {
      expect(t).not.toMatch(/computer science/i)
      expect(t).not.toMatch(/cgpa/i)
    }
  })
  it('uses only approved numbers (fact bank OT-02 and the existing class year)', () => {
    expect(numberTokens(longText).sort()).toEqual(['10', '2026', '5'].sort())
  })
})

describe('about: contact and signature', () => {
  const html = render(h(AboutSection))
  it('lists email, LinkedIn and GitHub, and no phone number', () => {
    expect(html).toContain(`mailto:${links.email}`)
    expect(html).toContain(`href="${links.linkedin}"`)
    expect(html).toContain(`href="${links.github}"`)
    expect(html).not.toContain('tel:')
    expect(text(html)).not.toContain('Phone')
  })
  it('owns the hand-drawn signature, under the About heading (the hero already names him)', () => {
    expect(html).toMatch(/<h2 id="about-h">About<\/h2><p class="a-sign about-sign">/)
  })
})

describe('about: highlighter marks', () => {
  it('marks "email below" in the lead and "inside policy" in the short text', () => {
    const html = render(h(AboutSection))
    expect(html).toMatch(/<mark class="hl">email below<\/mark>/)
    expect(html).toMatch(/<mark class="hl">inside policy<\/mark>/)
    expect(count(html, '<mark class="hl"')).toBe(2)
  })
})
