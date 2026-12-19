// QA: one contract + server-render check for every registered demo (SPEC §5, §6).
import { describe, it, expect } from 'vitest'
import { renderToString } from 'react-dom/server'
import { createElement } from 'react'
import { MemoryRouter } from 'react-router-dom'
import { projectBySlug } from '../data/projects.js'

const modules = import.meta.glob('./*/index.jsx', { eager: true })
const entries = Object.entries(modules).map(([path, m]) => [path.split('/')[1], m.default ?? m])

describe('all registered demos', () => {
  it('finds every non-upcoming project as a demo folder', () => {
    const slugs = entries.map(([s]) => s)
    expect(slugs.length).toBeGreaterThan(0)
    for (const s of slugs) expect(projectBySlug[s], `${s} missing from projects.js`).toBeTruthy()
  })

  for (const [slug, mod] of entries) {
    describe(slug, () => {
      const { meta, Demo, design } = mod

      it('meta: slug matches and 3-4 steps', () => {
        expect(meta.slug).toBe(slug)
        expect(meta.steps.length).toBeGreaterThanOrEqual(3)
        expect(meta.steps.length).toBeLessThanOrEqual(4)
        for (const st of meta.steps) {
          expect(st.title).toBeTruthy()
          expect(st.body).toBeTruthy()
        }
      })

      it('design: has every required part', () => {
        const sw = design.swimlanes
        for (const k of ['lanes', 'nodes', 'edges']) expect(Array.isArray(sw[k]) && sw[k].length, k).toBeTruthy()
        for (const k of ['sequence', 'dataModel', 'decisions']) expect(Array.isArray(design[k]) && design[k].length, k).toBeTruthy()
        expect(typeof design.demoDiffers === 'string' && design.demoDiffers.length > 0).toBe(true)
      })

      it('design: node lanes and edge ends resolve', () => {
        const sw = design.swimlanes
        const ids = new Set(sw.nodes.map((n) => n.id))
        expect(ids.size, 'duplicate node ids').toBe(sw.nodes.length)
        for (const n of sw.nodes) expect(sw.lanes, `${n.id} lane ${n.lane}`).toContain(n.lane)
        for (const e of sw.edges) {
          expect(ids.has(e.from), `edge from ${e.from}`).toBe(true)
          expect(ids.has(e.to), `edge to ${e.to}`).toBe(true)
        }
      })

      it('server-renders without throwing', () => {
        const project = projectBySlug[slug]
        const html = renderToString(createElement(MemoryRouter, null, createElement(Demo, { project, meta })))
        expect(html.length).toBeGreaterThan(0)
      })
    })
  }
})
