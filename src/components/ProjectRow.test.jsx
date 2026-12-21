import { describe, expect, it } from 'vitest'
import { createElement as h } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import ProjectRow from './ProjectRow.jsx'
import ProjectsSection from './ProjectsSection.jsx'
import { projects } from '../data/projects.js'

const render = (el) => renderToStaticMarkup(h(MemoryRouter, null, el))

describe('Project rows', () => {
  const p = projects.find((x) => x.metrics?.length)

  it('shows name, role, first result and a demo link, with the full card closed', () => {
    const html = render(h('ul', null, h(ProjectRow, { project: p })))
    expect(html).toContain(p.title)
    expect(html).toContain(p.role)
    expect(html).toContain(p.metrics[0].label)
    expect(html).toContain(`href="/projects/${p.slug}"`)
    expect(html).toContain('aria-expanded="false"')
    expect(html).not.toContain('project-summary')
  })

  it('renders the full card when open, so no card content is lost', () => {
    const html = render(h('ul', null, h(ProjectRow, { project: p, defaultOpen: true })))
    expect(html).toContain('aria-expanded="true"')
    expect(html).toContain('project-summary')
  })

  it('lists every project as a row', () => {
    const html = render(h(ProjectsSection))
    expect(html.match(/class="project-row"/g)).toHaveLength(projects.length)
  })
})
