import { describe, expect, it } from 'vitest'
import { createElement as h } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { readFileSync } from 'node:fs'
import { check3D } from './capable.js'
import { HOTSPOTS, hotspotLabel, resolveAction } from './hotspots.js'
import DeskHero, { deskSlides } from './DeskHero.jsx'
import Hero from '../Hero.jsx'
import { featured } from '../../data/featured.js'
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
    expect(hotspotLabel('wall', 'RegRAG')).toBe('Projector: run the RegRAG demo')
  })
  it('demo hotspots point at real projects', () => {
    for (const h of HOTSPOTS) {
      const a = resolveAction(h.id, 'sanwaad')
      if (a.type === 'demo') expect(projectBySlug[a.slug]).toBeTruthy()
    }
  })
  it('slides are the Start here flagships, with numbers taken from projects.js', () => {
    const slides = deskSlides()
    expect(slides.map((s) => s.slug)).toEqual(featured.map((f) => f.slug))
    for (const s of slides) {
      const p = projectBySlug[s.slug]
      expect(s.title).toBe(p.title)
      expect(s.role).toBe(p.role)
      if (s.metric) expect(p.metrics.some((m) => s.metric === `${m.value} ${m.label}`)).toBe(true)
    }
  })
})

describe('3D desk: rendering', () => {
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
