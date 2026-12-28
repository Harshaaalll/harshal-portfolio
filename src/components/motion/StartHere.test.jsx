import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { renderToString } from 'react-dom/server'
import { createElement as h } from 'react'
import { MemoryRouter } from 'react-router-dom'
import StartHere, { WORK_NOTE, originLine } from './StartHere.jsx'
import { featured, featuredProjects } from '../../data/featured.js'
import { projectBySlug } from '../../data/projects.js'

const render = (props) => renderToString(h(MemoryRouter, null, h(StartHere, props)))
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#x27;/g, "'")
const count = (html, needle) => html.split(needle).length - 1
const seen = []
const stage = (slug) => {
  seen.push(slug)
  return h('div', { id: 'projector-stage', 'data-slug': slug }, 'stage')
}

describe('featured data', () => {
  it('lists the four flagships, production work first, and resolves metrics from projects.js by index', () => {
    expect(featured.map((f) => f.slug)).toEqual(['negotiation-gate', 'sanwaad', 'voice-agent-audit', 'regrag'])
    const resolved = featuredProjects()
    expect(resolved).toHaveLength(4)
    for (const [k, f] of featured.entries()) {
      const p = projectBySlug[f.slug]
      expect(resolved[k].project).toBe(p)
      expect(resolved[k].metrics).toEqual(f.metrics.map((i) => p.metrics[i]))
      expect(resolved[k].metrics.every(Boolean)).toBe(true)
    }
  })
  it('skips slugs that do not exist and never retypes numbers in its source', () => {
    expect(featuredProjects([{ slug: 'nope', metrics: [0] }])).toEqual([])
    for (const f of featured) {
      expect(Object.keys(f).sort()).toEqual(['metrics', 'slug'])
      expect(f.metrics.every((i) => Number.isInteger(i) && i >= 0)).toBe(true)
    }
    const src = readFileSync(new URL('../../data/featured.js', import.meta.url), 'utf8').replace(/\/\/.*$/gm, '')
    for (const m of Object.values(projectBySlug).flatMap((p) => p.metrics || [])) {
      expect(src).not.toContain(`'${m.value}'`)
      expect(src).not.toContain(m.label)
    }
  })
  it('leads Negotiation Gate with defects, prompt tokens and languages, and drops the test count from Sanwaad', () => {
    const byslug = Object.fromEntries(featuredProjects().map((f) => [f.slug, f.metrics.map((m) => m.id)]))
    expect(byslug['negotiation-gate']).toEqual(['OT-05', 'OT-03', 'OT-02'])
    const sanwaad = featuredProjects().find((f) => f.slug === 'sanwaad').metrics.map((m) => m.label)
    expect(sanwaad).toEqual(['made-up cases: money moved only after a person approved', 'right policy found, 1,080 unseen made-up complaints'])
    expect(sanwaad).not.toContain('tests')
  })
  it('keeps the analytics replay (OT-09) off the gate, which it does not measure', () => {
    expect(projectBySlug['negotiation-gate'].metrics.map((m) => m.id)).toEqual(['OT-03', 'OT-05', 'OT-02'])
  })
})

describe('StartHere', () => {
  const html = render({ stage })
  const plain = decode(html.replace(/<!-- -->/g, ''))

  it('is the #start section, tight under the hero, with the heading and sentence', () => {
    expect(html).toMatch(/<section id="start" class="section section-tight[^"]*" aria-labelledby="start-h">/)
    expect(plain).toContain('<h2 id="start-h">Start here</h2>')
    expect(plain).toContain('Four projects to try first. Each opens as a working demo with its system design.')
  })

  it('renders four rows in flagship order inside a staggered ordered list', () => {
    expect(html).toMatch(/<ol class="start-list m-stagger">/)
    expect(count(html, 'class="start-row m-scroll-rise')).toBe(4)
    const titles = [...plain.matchAll(/<h3 class="start-title">([^<]+)<\/h3>/g)].map((m) => m[1])
    expect(titles).toEqual(featured.map((f) => projectBySlug[f.slug].title))
    for (const f of featured) expect(plain).toContain(`<p class="start-role">${projectBySlug[f.slug].role}</p>`)
  })

  it('shows chips whose value and label are exactly the projects.js metrics', () => {
    const chips = [...plain.matchAll(/<strong class="metric-value">([^<]+)<\/strong> ([^<]+)<\/li>/g)].map((m) => [m[1], m[2]])
    const expected = featured.flatMap((f) => f.metrics.map((i) => projectBySlug[f.slug].metrics[i])).map((m) => [m.value, m.label])
    expect(chips).toEqual(expected)
  })

  it('shows the origin line under the Negotiation Gate title, read from its summary', () => {
    const line = 'Built at OTO Capital, in production; re-created here on fictional data'
    expect(originLine(projectBySlug['negotiation-gate'])).toBe(line)
    expect(plain).toContain(`<h3 class="start-title">Negotiation Gate</h3><p class="start-origin">${line}</p>`)
    const works = featured.filter((f) => projectBySlug[f.slug].origin === 'work').length
    expect(count(plain, 'class="start-origin"')).toBe(works)
    expect(originLine(projectBySlug.sanwaad)).toBeNull()
    expect(originLine({ origin: 'work', summary: 'Built at Somewhere: a tool.' })).toBe(WORK_NOTE)
  })

  it('has no Preview control: the first card is selected and passed to the stage', () => {
    seen.length = 0
    const out = render({ stage })
    expect(out).not.toContain('Preview')
    expect(out).not.toContain('aria-pressed')
    expect(count(out, 'is-selected')).toBe(1)
    expect(out).toMatch(/<li class="start-row m-scroll-rise is-selected"[^>]*><h3 class="start-title">Negotiation Gate</)
    expect(seen).toEqual(['negotiation-gate'])
    expect(out).toContain('data-slug="negotiation-gate"')
  })

  it('renders no selection and no stage column without a stage prop', () => {
    const out = render({})
    expect(out).not.toContain('is-selected')
    expect(out).not.toContain('start-stage')
    expect(out).toContain('class="start-grid"')
  })

  it('on Home gives each card its picture, linked to the demo and hidden from keyboards and screen readers', () => {
    const covers = render({ more: true }).match(/<a [^>]*class="tile-cover"[^>]*>/g)
    expect(covers).toHaveLength(4)
    covers.forEach((c, i) => {
      expect(c).toContain(`href="/projects/${featured[i].slug}"`)
      expect(c).toContain('tabindex="-1"')
      expect(c).toContain('aria-hidden="true"')
    })
    expect(html).not.toContain('tile-cover')
  })

  it('puts the secondary links in one row: System design, Code, then Live app', () => {
    const rows = [...decode(html).matchAll(/<span class="start-more">([\s\S]*?)<\/span><\/div><\/li>/g)].map((m) =>
      [...m[1].matchAll(/<a [^>]*>([^<]+)</g)].map((a) => a[1].trim()),
    )
    expect(rows).toHaveLength(4)
    const vaa = featured.findIndex((f) => f.slug === 'voice-agent-audit')
    expect(rows[vaa]).toEqual(['System design', 'Code', 'Live app'])
    for (const r of rows) expect(r[0]).toBe('System design')
  })

  it('links each row to its demo and system design, with exactly one filled button per row', () => {
    for (const f of featured) {
      expect(html).toContain(`href="/projects/${f.slug}"`)
      expect(html).toContain(`href="/projects/${f.slug}/system-design"`)
    }
    expect(count(html, 'btn-primary')).toBe(4)
    const p = projectBySlug['voice-agent-audit']
    expect(decode(html)).toContain(`href="${p.liveApp}"`)
  })

  it('marks only external links with ↗ and sr-only new-tab text', () => {
    const anchors = html.match(/<a [^>]*>[\s\S]*?<\/a>/g)
    expect(anchors.length).toBeGreaterThan(8)
    for (const a of anchors) {
      if (a.includes('target="_blank"')) {
        expect(a).toContain('↗')
        expect(a).toMatch(/<span class="sr-only">[^<]*new tab[^<]*<\/span>/)
        expect(a).toContain('rel="noopener noreferrer"')
      } else {
        expect(a).not.toContain('↗')
        expect(a).toMatch(/href="\/projects\//)
      }
    }
  })

  it('never shows the work email', () => {
    expect(html).not.toContain('otocapital')
  })
})
