import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { createElement as h } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import ProjectsSection, { projectsFor } from './ProjectsSection.jsx'
import { WORK_NOTE } from './motion/StartHere.jsx'
import { featured } from '../data/featured.js'
import { projectBySlug, projects } from '../data/projects.js'
import { topics } from '../data/topics.js'
import { statusOf } from '../demos/registry.js'

const render = (path) =>
  renderToStaticMarkup(h(MemoryRouter, { initialEntries: [path] }, h(ProjectsSection))).replace(/&amp;/g, '&')
const titles = (html) => [...html.matchAll(/<h2 class="tile-title">([^<]+)<\/h2>/g)].map((m) => m[1])
const built = projects.filter((p) => statusOf(p) !== 'upcoming').map((p) => p.slug)
const all = render('/projects')

describe('topics', () => {
  it('put every built project in exactly one topic, and nothing unbuilt', () => {
    expect(topics.flatMap((t) => t.slugs).sort()).toEqual([...built].sort())
  })
})

describe('Projects grid', () => {
  it('shows every built project once, flagships first', () => {
    const slugs = projectsFor(null).map((p) => p.slug)
    expect(slugs.slice(0, 4)).toEqual(featured.map((f) => f.slug))
    expect([...slugs].sort()).toEqual([...built].sort())
    expect(titles(all)).toEqual(slugs.map((s) => projectBySlug[s].title))
  })

  it('has a tab per topic with its real count, All pressed first', () => {
    const tabs = [...all.matchAll(/aria-pressed="(true|false)">([^<]+) <span class="tab-count">(\d+)</g)].map((m) => m.slice(1))
    expect(tabs).toEqual([
      ['true', 'All', String(built.length)],
      ...topics.map((t) => ['false', t.label, String(t.slugs.length)]),
    ])
  })

  it('reads the topic from the address, and shows all for an unknown one', () => {
    for (const t of topics) {
      const html = render(`/projects?topic=${t.id}`)
      expect(titles(html)).toEqual(projectsFor(t.id).map((p) => p.title))
      expect(html.match(/aria-pressed="true"/g)).toHaveLength(1)
      expect(html).toContain(`Showing ${t.slugs.length} projects`)
    }
    expect(titles(render('/projects?topic=nope'))).toEqual(titles(all))
  })

  it('gives only the flagships a filled button, and labels work re-creations', () => {
    expect(all.match(/btn-primary/g)).toHaveLength(featured.length)
    const work = built.filter((s) => projectBySlug[s].origin === 'work').length
    expect(all.match(/class="tile-origin"/g)).toHaveLength(work)
    if (work > 1) expect(all).toContain(WORK_NOTE)
  })

  it('leaves the motion to the slow picture clock, so twenty covers never run at once', () => {
    const css = readFileSync(new URL('./ProjectCover.css', import.meta.url), 'utf8')
    expect(css).toMatch(/\.tile-cover \* \{ animation-play-state: paused !important; \}/)
  })

  it('links code and deployed apps, saying they open in a new tab', () => {
    for (const s of built) {
      const p = projectBySlug[s]
      if (p.repo) expect(all).toContain(`href="${p.repo}"`)
      if (p.liveApp) expect(all).toContain(`href="${p.liveApp}"`)
    }
    for (const a of all.match(/<a [^>]*target="_blank"[\s\S]*?<\/a>/g)) expect(a).toMatch(/new tab\)/)
  })
})
