import { describe, expect, it } from 'vitest'
import { createElement as h } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { readFileSync } from 'node:fs'
import { check3D } from './capable.js'
import { HOTSPOTS, hotspotHint, hotspotLabel, resolveAction } from './hotspots.js'
import DeskHero, { deskLabel, deskSlides } from './DeskHero.jsx'
import Hero from '../Hero.jsx'
import { featuredProjects } from '../../data/featured.js'
import { projectBySlug } from '../../data/projects.js'

function fakeWin({ reduced = false, desktop = true, memory = 8, cores = 8, gl = true, renderer = 'ANGLE (NVIDIA GeForce)', search = '' } = {}) {
  const ctx = gl
    ? { getExtension: () => ({ UNMASKED_RENDERER_WEBGL: 1 }), getParameter: () => renderer, RENDERER: 2 }
    : null
  return {
    location: { search },
    matchMedia: (q) => ({ matches: q.includes('reduce') ? reduced : desktop }),
    navigator: { deviceMemory: memory, hardwareConcurrency: cores },
    document: { createElement: () => ({ getContext: () => ctx }) },
  }
}

describe('3D desk: who gets it', () => {
  it('capable desktops get 3D', () => {
    expect(check3D(fakeWin())).toEqual({ ok: true, reason: 'capable' })
  })
  it.each([
    ['reduced motion', { reduced: true }],
    ['not a desktop', { desktop: false }],
    ['low memory', { memory: 2 }],
    ['few cores', { cores: 2 }],
    ['no WebGL', { gl: false }],
    ['software graphics', { renderer: 'Google SwiftShader' }],
    ['turned off in the URL', { search: '?3d=off' }],
  ])('%s keeps the 2D hero', (reason, opts) => {
    expect(check3D(fakeWin(opts))).toEqual({ ok: false, reason })
  })
  it('no window (server render) keeps the 2D hero', () => {
    expect(check3D(undefined).ok).toBe(false)
  })
  it('?3d=on forces it on a phone-sized screen, but never under reduced motion', () => {
    expect(check3D(fakeWin({ desktop: false, search: '?3d=on' })).ok).toBe(true)
    expect(check3D(fakeWin({ reduced: true, search: '?3d=on' })).ok).toBe(false)
  })
})

describe('3D desk: objects and actions', () => {
  it('every hotspot resolves to an action', () => {
    for (const h of HOTSPOTS) expect(resolveAction(h.id, 'sanwaad')).toBeTruthy()
  })
  it('the projector runs the project it is showing', () => {
    expect(resolveAction('wall', 'regrag')).toEqual({ type: 'demo', slug: 'regrag' })
    expect(hotspotLabel('wall', 'CiteClause')).toBe('Projector: run the CiteClause demo')
  })
  it('demo hotspots point at real projects', () => {
    for (const h of HOTSPOTS) {
      const a = resolveAction(h.id, 'sanwaad')
      if (a.type === 'demo') expect(projectBySlug[a.slug]).toBeTruthy()
    }
  })
  it('the click hint lives in the tooltip, not on the slide', () => {
    expect(hotspotHint('wall', 'CiteClause')).toBe('Click to run the CiteClause demo')
    expect(hotspotHint('lamp')).toBe(hotspotLabel('lamp'))
    const scene = readFileSync(new URL('./deskScene.js', import.meta.url), 'utf8')
    expect(scene).not.toMatch(/Click to run|Now showing|slide\.role/)
  })
  it('slides follow featuredProjects() order, each with its first resolved metric', () => {
    const slides = deskSlides()
    const fp = featuredProjects()
    expect(slides.map((s) => s.slug)).toEqual(fp.map((f) => f.slug))
    slides.forEach((s, i) => {
      const p = projectBySlug[s.slug]
      expect(s.title).toBe(p.title)
      expect(s).not.toHaveProperty('role')
      const m = fp[i].metrics[0]
      expect(s.metric).toEqual(m ? { value: m.value, label: m.label } : null)
      if (s.metric) expect(p.metrics.some((x) => x.value === s.metric.value && x.label === s.metric.label)).toBe(true)
    })
  })
  it('the scene cycles about every 4 s, crossfades, pauses off screen and stays still under reduced motion', () => {
    const scene = readFileSync(new URL('./deskScene.js', import.meta.url), 'utf8')
    expect(scene).toMatch(/const SLIDE_MS = 4000/)
    expect(scene).toMatch(/const INTRO_MS = 1200/)
    expect(scene).toMatch(/!reduced && !disposed && visible && !document\.hidden/)
    expect(scene).toMatch(/intro\(\) \{\s*if \(reduced/)
    expect(scene).toContain("'--surface-3'")
    expect(scene).toMatch(/requestAnimationFrame\(step\)/)
    expect(scene).not.toMatch(/setInterval/)
  })
  it('opens on the first flagship: no cycling before the intro lands, a longer first dwell, reset on return', () => {
    const scene = readFileSync(new URL('./deskScene.js', import.meta.url), 'utf8')
    expect(scene).toMatch(/const FIRST_MS = 6000/)
    expect(scene).toMatch(/armed && slides\.length > 1/)
    expect(scene).toMatch(/slideIndex === 0 \? FIRST_MS : SLIDE_MS/)
    expect(scene).toMatch(/if \(visible && !was\) resetSlides\(\)/)
  })
  it('the light wall is the page colour and the canvas fades out on an ellipse, not a box', () => {
    const scene = readFileSync(new URL('./deskScene.js', import.meta.url), 'utf8')
    expect(scene).toContain("cssVar('--bg'")
    const css = readFileSync(new URL('./desk.css', import.meta.url), 'utf8')
    expect(css).toMatch(/mask-image:\s*radial-gradient\(ellipse/)
  })
})

describe('3D desk: rendering', () => {
  it('the canvas names the desk, the projected project and who this is', () => {
    const label = deskLabel('Negotiation Gate')
    expect(label).toContain('3D desk')
    expect(label).toContain('projector showing Negotiation Gate')
    expect(label).toContain('Harshal Bhambhani, AI Engineer at OTO Capital')
    expect(deskLabel(undefined)).toContain('Harshal Bhambhani, AI Engineer at OTO Capital')
    const src = readFileSync(new URL('./DeskHero.jsx', import.meta.url), 'utf8')
    expect(src).toMatch(/role=\{is3d \? 'img' : undefined\}/)
    expect(src).toMatch(/aria-label=\{is3d \? deskLabel\(slide\?\.title\) : undefined\}/)
  })
  it('server render shows the 2D card, no canvas', () => {
    const html = renderToStaticMarkup(h(MemoryRouter, null, h(DeskHero, null, h('p', null, 'flat card'))))
    expect(html).toContain('flat card')
    expect(html).toContain('data-mode="flat"')
    expect(html).not.toContain('<canvas')
  })
  it('the hero wraps its card in the desk stage and keeps the signature outside it', () => {
    const html = renderToStaticMarkup(h(MemoryRouter, null, h(Hero)))
    expect(html).toContain('desk-stage')
    expect(html.indexOf('desk-stage')).toBeLessThan(html.indexOf('terminal'))
  })
  it('three.js is only loaded lazily', () => {
    const src = readFileSync(new URL('./DeskHero.jsx', import.meta.url), 'utf8')
    expect(src).toContain("import('./deskScene.js')")
    expect(src).not.toMatch(/from 'three'/)
    const hero = readFileSync(new URL('../Hero.jsx', import.meta.url), 'utf8')
    expect(hero).not.toMatch(/deskScene|from 'three'/)
  })
  it('the desk styles turn transitions off under reduced motion', () => {
    const css = readFileSync(new URL('./desk.css', import.meta.url), 'utf8')
    expect(css).toMatch(/prefers-reduced-motion: reduce\)[\s\S]*transition: none/)
  })
})

describe('desk still (poster)', () => {
  const html = renderToStaticMarkup(h(MemoryRouter, null, h(DeskHero, null, h('p', null, 'card'))))
  it('ships a lazy, low-priority still for each theme that exists in public/hero', () => {
    for (const t of ['dark', 'light']) {
      expect(html).toContain(`desk-poster-${t}`)
      for (const w of [640, 1100]) {
        expect(readFileSync(new URL(`../../../public/hero/desk-${t}-${w}.webp`, import.meta.url)).length).toBeGreaterThan(5000)
      }
    }
    expect(html).toMatch(/<div class="desk-poster" aria-hidden="true">/)
    expect(html.match(/loading="lazy"/g)).toHaveLength(2)
    expect(html.match(/fetchPriority="low"|fetchpriority="low"/gi)).toHaveLength(2)
    expect(html).toContain('width="1100" height="1182"')
  })
  it('keeps the card in the page for screen readers and hides the still once 3D is live', () => {
    expect(html).toContain('<div class="desk-flat"><p>card</p>')
    const css = readFileSync(new URL('./desk.css', import.meta.url), 'utf8')
    expect(css).toMatch(/\.desk-stage\.is-3d \.desk-poster \{ opacity: 0; \}/)
    expect(css).toMatch(/max-width: 900px\)[\s\S]*\.desk-poster \{[\s\S]*position: relative/)
  })
})
