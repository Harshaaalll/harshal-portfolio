import { describe, expect, it } from 'vitest'
import { createElement as h } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import ProjectRow from './ProjectRow.jsx'
import ProjectsSection, { moreWork } from './ProjectsSection.jsx'
import { projects } from '../data/projects.js'
import { featured } from '../data/featured.js'
import { statusOf } from '../demos/registry.js'

const render = (el) => renderToStaticMarkup(h(MemoryRouter, null, el))

describe('Project rows', () => {
  const p = projects.find((x) => x.metrics?.length)

  it('shows name, then role and first result on one line, and a demo link, with the full card closed', () => {
    const html = render(h('ul', null, h(ProjectRow, { project: p })))
    expect(html).toContain(p.title)
    expect(html).toMatch(new RegExp(`<p class="project-row-sub"><span class="project-row-role">[^<]+</span><span class="metric project-row-metric"><strong>[^<]+</strong> ${p.metrics[0].label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}</span></p>`))
    expect(html).toContain(`href="/projects/${p.slug}"`)
    expect(html).toContain('aria-expanded="false"')
    expect(html).not.toContain('project-summary')
  })

  it('keeps "Details: <title>" as the toggle name, with a decorative chevron for the phone layout', () => {
    const html = render(h('ul', null, h(ProjectRow, { project: p })))
    expect(html).toContain('<span class="project-row-details-label">Details</span>')
    expect(html).toContain('<span class="project-row-chevron" aria-hidden="true">›</span>')
    expect(html).toContain(`<span class="sr-only">: ${p.title}</span>`)
    expect(html).toContain('class="btn btn-sm project-row-demo"')
  })

  it('never says "coming soon"', () => {
    const upcoming = { ...p, slug: 'not-built', status: 'upcoming' }
    const html = render(h('ul', null, h(ProjectRow, { project: upcoming })))
    expect(html.toLowerCase()).not.toContain('coming soon')
  })

  it('renders the full card when open, so no card content is lost', () => {
    const html = render(h('ul', null, h(ProjectRow, { project: p, defaultOpen: true })))
    expect(html).toContain('aria-expanded="true"')
    expect(html).toContain('project-summary')
  })
})

describe('More work', () => {
  const html = render(h(ProjectsSection))
  const pool = moreWork()

  it('is headed More work', () => {
    expect(html).toContain('<h2 id="projects-h">More work</h2>')
  })

  it('skips the flagships and anything unbuilt, and lists the clause finder (Experience is another page)', () => {
    const slugs = pool.map((x) => x.slug)
    for (const f of featured) expect(slugs).not.toContain(f.slug)
    expect(slugs).toContain('lma-clause')
    expect(pool.every((x) => statusOf(x) !== 'upcoming')).toBe(true)
    expect(html.match(/class="project-row"/g)).toHaveLength(pool.length)
    expect(pool.length).toBeLessThan(projects.length)
  })

  it('shows 2026 and 2025 open and puts 2024 behind a closed disclosure', () => {
    const earlier = pool.filter((x) => x.year === 2024).length
    expect(earlier).toBeGreaterThan(0)
    expect(html).toMatch(new RegExp(`<button type="button" class="btn btn-sm earlier-toggle" aria-expanded="false" aria-controls="[^"]+">Show ${earlier} earlier projects</button>`))
    const panel = html.slice(html.indexOf('class="earlier-panel"'))
    expect(html.slice(0, html.indexOf('class="earlier"'))).not.toContain('<span>2024</span>')
    expect(panel).toContain('<span>2024</span>')
    expect(html).toMatch(/class="earlier-panel" inert=""/)
  })

  it('only offers filters that match something in the list', () => {
    const tabs = [...html.matchAll(/<button type="button" class="tab" aria-pressed="(?:true|false)">([^<]+)<\/button>/g)].map((m) => m[1])
    expect(tabs[0]).toBe('All')
    expect(tabs).toContain('2026')
    expect(tabs).toContain('2024')
  })
})
