// The separate pages: what each holds, one h1 each, the current menu item, and old one-page links.
import { describe, it, expect } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { createElement as h } from 'react'
import { MemoryRouter } from 'react-router-dom'
import Home from './Home.jsx'
import Projects from './Projects.jsx'
import Experience from './Experience.jsx'
import About from './About.jsx'
import { EXPERIENCE } from '../components/ExperienceSection.jsx'
import { featured } from '../data/featured.js'
import { projects } from '../data/projects.js'
import { statusOf } from '../demos/registry.js'
import { canonicalFor, movedTo, pages } from '../lib/pages.js'

const render = (page, path) => renderToStaticMarkup(h(MemoryRouter, { initialEntries: [path] }, h(page)))
const home = render(Home, '/')
const built = { '/projects': render(Projects, '/projects'), '/experience': render(Experience, '/experience'), '/about': render(About, '/about') }

describe('pages', () => {
  it('every menu page is built, has one h1, and marks itself in the menu', () => {
    expect(Object.keys(built)).toEqual(pages.map((p) => p.to))
    for (const { to, label } of pages) {
      expect(built[to].match(/<h1/g), to).toHaveLength(1)
      expect(built[to]).toContain(`<h1 id="page-h">${label}</h1>`)
      const current = [...built[to].matchAll(/<a [^>]*aria-current="page"[^>]*>/g)].map((m) => m[0])
      expect(current).toHaveLength(1)
      expect(current[0]).toContain(`href="${to}"`)
    }
    expect(home.match(/<h1/g)).toHaveLength(1)
    expect(home).not.toContain('aria-current="page"')
  })

  it('no page uses an id twice, or links to an old home section', () => {
    for (const html of [home, ...Object.values(built)]) {
      const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1])
      expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([])
      expect(html).not.toMatch(/href="\/#(projects|experience|skills|about)"/)
    }
  })

  it('home keeps every job and all four flagships, and links to the full pages', () => {
    for (const r of EXPERIENCE) {
      expect(home).toContain(r.role)
      expect(home).toContain(r.company)
    }
    for (const { slug } of featured) expect(home).toContain(`href="/projects/${slug}"`)
    expect(home).toContain('>All experience and skills</a>')
    expect(home).toContain('>All projects</a>')
    for (const id of ['projects', 'skills', 'about', 'experience']) expect(home).not.toContain(`id="${id}"`)
  })

  it('the Projects page reaches every built project', () => {
    for (const p of projects.filter((x) => statusOf(x) !== 'upcoming')) expect(built['/projects']).toContain(`/projects/${p.slug}"`)
  })
})

describe('old links to the one-page site', () => {
  it('go to the page that now holds the section', () => {
    expect(movedTo('#projects')).toBe('/projects')
    expect(movedTo('#experience')).toBe('/experience')
    expect(movedTo('#skills')).toBe('/experience#skills')
    expect(movedTo('#about')).toBe('/about')
    expect(built['/experience']).toContain('id="skills"')
  })
  it('leave Start here, no hash and odd hashes on home', () => {
    for (const x of ['', '#start', '#constructor', '#nope']) expect(movedTo(x)).toBeNull()
    expect(home).toContain('id="start"')
  })
})

describe('canonicalFor', () => {
  it('names each page, and folds company links into home', () => {
    const site = 'https://harshal-portfolio-umber.vercel.app'
    expect(canonicalFor('/')).toBe(`${site}/`)
    expect(canonicalFor('/hi/stripe')).toBe(`${site}/`)
    expect(canonicalFor('/projects/')).toBe(`${site}/projects`)
    expect(canonicalFor('/projects/regrag')).toBe(`${site}/projects/regrag`)
  })
})
