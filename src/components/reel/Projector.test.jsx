import { describe, it, expect, vi, afterEach } from 'vitest'
import { readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { createElement as h } from 'react'
import { MemoryRouter } from 'react-router-dom'
import Projector, { CAPTIONS, Frame } from './Projector.jsx'
import { projectorSteps } from '../../data/reel/projectorSteps.js'
import { projectBySlug } from '../../data/projects.js'
import sanwaad from '../../demos/sanwaad/index.jsx'
import regrag from '../../demos/regrag/index.jsx'
import voiceAgentAudit from '../../demos/voice-agent-audit/index.jsx'
import negotiationGate from '../../demos/negotiation-gate/index.jsx'

const demos = { sanwaad, regrag, 'voice-agent-audit': voiceAgentAudit, 'negotiation-gate': negotiationGate }
const render = (el) => renderToStaticMarkup(h(MemoryRouter, null, el))
const read = (p) => readFileSync(new URL(p, import.meta.url), 'utf8')
const text = (s) => s.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()

describe('projectorSteps.js', () => {
  it('copies each flagship demo\'s meta.steps word for word', () => {
    expect(Object.keys(projectorSteps).sort()).toEqual(Object.keys(demos).sort())
    for (const [slug, mod] of Object.entries(demos)) {
      const steps = (mod.default ?? mod).meta.steps
      expect(projectorSteps[slug].steps).toEqual(steps.map(({ title, body }) => ({ title, body })))
      expect(projectorSteps[slug].video).toBeNull()
    }
  })
})

describe('Projector', () => {
  it('never imports a demo bundle and uses the motion library', () => {
    const src = read('./Projector.jsx')
    expect(src).not.toMatch(/from ['"][^'"]*demos\//)
    expect(src).toMatch(/from '\.\.\/\.\.\/lib\/motion\/index\.js'/)
  })

  it('renders the stage contract, the cover frame and named controls', () => {
    const html = render(h(Projector, { slug: 'sanwaad' }))
    expect(html).toMatch(/<figure id="projector-stage" class="projector m-scroll-rise" aria-label="Walkthrough preview of Sanwaad"/)
    expect(html).toContain('class="projector-beam"')
    expect(html).toContain('projector-frame-cover')
    expect(html).toContain('aria-label="Previous step"')
    expect(html).toContain('aria-label="Next step"')
    expect(html).toMatch(/aria-pressed="false" aria-label="Pause walkthrough"/)
    expect(html).toContain('>Cover</span>')
    expect(html).toMatch(/<a class="btn btn-primary projector-run" href="\/projects\/sanwaad"[^>]*>Run the demo<\/a>/)
    expect(html).not.toContain('<video')
  })

  it('does not put the auto-advancing text in a live region; the status starts empty', () => {
    const html = render(h(Projector, { slug: 'regrag' }))
    expect(html).not.toContain('aria-live')
    expect(html).toMatch(/<span class="sr-only" role="status"><\/span>/)
  })

  it('labels the walkthrough honestly by demoMode', () => {
    for (const slug of Object.keys(demos)) {
      const p = projectBySlug[slug]
      expect(text(render(h(Projector, { slug })))).toContain(CAPTIONS[p.demoMode])
    }
    expect(CAPTIONS.replay).toContain('replay')
    expect(CAPTIONS.mixed).toContain('labelled replay')
  })

  it('shows a step as real text with its number', () => {
    const p = projectBySlug['voice-agent-audit']
    const steps = projectorSteps[p.slug].steps
    const html = renderToStaticMarkup(h(Frame, { p, frame: 2, total: steps.length + 2, steps, chips: [] }))
    expect(text(html)).toContain('Step 2')
    expect(text(html)).toContain(steps[1].title)
    expect(text(html)).toContain(steps[1].body)
  })

  it('last frame chips are the first two metrics from projects.js', () => {
    for (const slug of Object.keys(demos)) {
      const p = projectBySlug[slug]
      const steps = projectorSteps[slug].steps
      const chips = p.metrics.slice(0, 2)
      const html = renderToStaticMarkup(h(Frame, { p, frame: steps.length + 1, total: steps.length + 2, steps, chips }))
      const got = [...html.matchAll(/<li[^>]*><strong class="metric-value">([^<]+)<\/strong> ([^<]+)<\/li>/g)].map((m) => [m[1], m[2]])
      expect(got).toEqual(chips.map((m) => [m.value, m.label]))
    }
  })

  it('renders nothing for an unknown slug', () => {
    expect(render(h(Projector, { slug: 'nope' }))).toBe('')
  })

  it('beam is one flat trapezoid, hidden below 900px; tokens only, no loops', () => {
    const css = read('./projector.css')
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b/)
    expect(css).not.toMatch(/infinite|blur\(|filter:|gradient/)
    expect(css).toMatch(/var\(--room-bg, var\(--term-bg\)\)/)
    expect(css).toMatch(/@media \(max-width: 900px\)[\s\S]*\.projector-beam \{ display: none; \}/)
  })
})

describe('Projector under reduced motion', () => {
  const saved = globalThis.window
  afterEach(() => {
    vi.useRealTimers()
    if (saved === undefined) delete globalThis.window
    else globalThis.window = saved
  })

  it('starts on step 1, hides Pause and starts no timer', () => {
    vi.useFakeTimers()
    globalThis.window = {
      matchMedia: (q) => ({ matches: q.includes('reduce'), addEventListener() {}, removeEventListener() {} }),
    }
    const html = render(h(Projector, { slug: 'sanwaad' }))
    expect(html).not.toContain('projector-frame-cover')
    expect(text(html)).toContain('File complaint')
    expect(html).toContain('>Step 1 of 4</span>')
    expect(html).not.toContain('Pause walkthrough')
    expect(vi.getTimerCount()).toBe(0)
  })
})
