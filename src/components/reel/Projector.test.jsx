import { describe, it, expect, vi, afterEach } from 'vitest'
import { readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { createElement as h } from 'react'
import { MemoryRouter } from 'react-router-dom'
import Projector, { CAPTIONS, Frame, Footage, INTERVAL, frameLabel } from './Projector.jsx'
import { projectorSteps } from '../../data/reel/projectorSteps.js'
import { projectBySlug } from '../../data/projects.js'
import { featured } from '../../data/featured.js'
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

  it('renders the stage contract: cover in a clean frame, step 1 captioned, named controls', () => {
    const html = render(h(Projector, { slug: 'sanwaad' }))
    expect(html).toMatch(/<figure id="projector-stage" class="projector m-scroll-rise" aria-label="Walkthrough preview of Sanwaad"/)
    expect(html).toMatch(/<div class="projector-screen"><div class="project-cover">/)
    // The caption strip is a sibling after the screen, never laid over the cover.
    expect(html).toMatch(/<\/span><\/span><\/div><div class="projector-frame projector-cap-in">/)
    expect(text(html)).toContain('File complaint')
    expect(text(html).match(/Step 1 of 4/g)).toHaveLength(1)
    expect(html).toContain('aria-label="Previous step"')
    expect(html).toContain('aria-label="Next step"')
    expect(html).toMatch(/aria-pressed="false" aria-label="Pause walkthrough"/)
    expect(html).toContain('>Step 1 of 4</span>')
    expect(html).toMatch(/<a class="btn btn-primary projector-run" href="\/projects\/sanwaad"[^>]*>Run the demo<\/a>/)
    expect(html).not.toContain('<video')
  })

  it('has no clip-art projector and no beam', () => {
    const html = render(h(Projector, { slug: 'sanwaad' }))
    expect(html).not.toMatch(/projector-device|projector-beam|projector-lamp|<svg class="projector/)
    expect(read('./Projector.jsx')).not.toMatch(/ProjectorDevice|projector-beam/)
  })

  it('draws an accent time hairline that steps every 2.5 s', () => {
    expect(INTERVAL).toBe(2500)
    const html = render(h(Projector, { slug: 'regrag' }))
    expect(html).toMatch(/<span class="projector-progress" aria-hidden="true"><span class="projector-progress-fill[^"]*" style="--pj-from:0;--pj-to:0.2;--pj-step:2500ms"><\/span><\/span>/)
    const css = read('./projector.css')
    expect(css).toMatch(/\.projector-progress-fill \{[^}]*background: var\(--accent\);/)
  })

  it('default selection is the first featured project, and it has steps to play', () => {
    expect(projectorSteps[featured[0].slug].steps.length).toBeGreaterThan(1)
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

  it('shows a step as real text; the step count appears once, in the controls', () => {
    const p = projectBySlug['voice-agent-audit']
    const steps = projectorSteps[p.slug].steps
    const html = renderToStaticMarkup(h(Frame, { p, frame: 1, total: steps.length + 1, steps, chips: [] }))
    expect(text(html)).not.toContain('Step 2 of 4')
    expect(text(html)).toContain(steps[1].title)
    expect(text(html)).toContain(steps[1].body)
    expect(frameLabel(1, steps.length + 1)).toBe('Step 2 of 4')
    expect(frameLabel(steps.length, steps.length + 1)).toBe('Result')
  })

  it('last frame chips are the first two metrics from projects.js', () => {
    for (const slug of Object.keys(demos)) {
      const p = projectBySlug[slug]
      const steps = projectorSteps[slug].steps
      const chips = p.metrics.slice(0, 2)
      const html = renderToStaticMarkup(h(Frame, { p, frame: steps.length, total: steps.length + 1, steps, chips }))
      const got = [...html.matchAll(/<li[^>]*><strong class="metric-value">([^<]+)<\/strong> ([^<]+)<\/li>/g)].map((m) => [m[1], m[2]])
      expect(got).toEqual(chips.map((m) => [m.value, m.label]))
    }
  })

  it('renders nothing for an unknown slug', () => {
    expect(render(h(Projector, { slug: 'nope' }))).toBe('')
  })

  it('frame is a hairline with the site radius; tokens only, no loops', () => {
    const css = read('./projector.css')
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b/)
    expect(css).not.toMatch(/infinite|blur\(|filter:|gradient/)
    expect(css).toMatch(/\.projector \{[^}]*border: 1px solid var\(--border\);[^}]*border-radius: var\(--radius\);/)
    expect(css).toMatch(/var\(--room-bg, var\(--term-bg\)\)/)
  })
})

describe('Projector footage slot', () => {
  const video = { src: '/v/sanwaad.mp4', poster: '/v/sanwaad.jpg', captions: '/v/sanwaad.vtt' }
  it('is muted, inline, captioned and labelled, with the poster', () => {
    const html = renderToStaticMarkup(h(Footage, { video, title: 'Sanwaad', play: false, reduced: false }))
    expect(html).toContain('class="projector-video"')
    expect(html).toContain('muted=""')
    expect(html).toMatch(/playsinline=""/i)
    expect(html).toContain('poster="/v/sanwaad.jpg"')
    expect(html).toContain('aria-label="Recorded walkthrough of Sanwaad"')
    expect(html).toContain('<track kind="captions" src="/v/sanwaad.vtt"')
    expect(html).not.toContain('autoplay')
  })
  it('loads nothing up front under reduced motion', () => {
    const html = renderToStaticMarkup(h(Footage, { video, title: 'Sanwaad', play: false, reduced: true }))
    expect(html).toContain('preload="none"')
  })
  it('plays only while on screen and never under reduced motion', () => {
    const src = read('./Projector.jsx')
    expect(src).toContain('play={inView && !reduced}')
    expect(src).toMatch(/if \(play\) v\.play/)
  })
})

describe('Projector under reduced motion', () => {
  const saved = globalThis.window
  afterEach(() => {
    vi.useRealTimers()
    if (saved === undefined) delete globalThis.window
    else globalThis.window = saved
  })

  it('stays on step 1, hides Pause and starts no timer', () => {
    vi.useFakeTimers()
    globalThis.window = {
      matchMedia: (q) => ({ matches: q.includes('reduce'), addEventListener() {}, removeEventListener() {} }),
    }
    const html = render(h(Projector, { slug: 'sanwaad' }))
    expect(text(html)).toContain('File complaint')
    expect(html).toContain('>Step 1 of 4</span>')
    expect(html).not.toContain('Pause walkthrough')
    expect(html).not.toContain('is-advancing')
    expect(vi.getTimerCount()).toBe(0)
  })
})

describe('Projector motion: captions, hairline, push-in', () => {
  const css = read('./projector.css').replace(/\/\*[\s\S]*?\*\//g, '')

  it('gives the wall nothing extra to announce', () => {
    const html = render(h(Projector, { slug: 'sanwaad' }))
    expect(html).toContain('<div class="projector-screen">')
  })

  it('Run the demo stays a real link (new tab and middle click still work)', () => {
    const html = render(h(Projector, { slug: 'regrag' }))
    expect(html).toMatch(/<a class="btn btn-primary projector-run" href="\/projects\/regrag"[^>]*>Run the demo<\/a>/)
    expect(read('./Projector.jsx')).toMatch(/shouldPushIn\(e, \{ doc: globalThis\.document, reduced \}\)/)
  })

  it('captions rise in and the hairline fills only without reduced motion, and both stop', () => {
    const frame = renderToStaticMarkup(
      h(Frame, { p: projectBySlug.sanwaad, frame: 0, total: 5, steps: projectorSteps.sanwaad.steps, chips: [] }),
    )
    expect(frame).toContain('class="projector-frame projector-cap-in"')
    const block = css.slice(css.indexOf('@media (prefers-reduced-motion: no-preference)'))
    expect(block).toMatch(/\.projector-cap-in \{ animation: pj-cap-in var\(--dur-short, 220ms\) var\(--ease\) both; \}/)
    expect(block).toMatch(/\.projector-progress-fill\.is-advancing \{ animation: pj-progress var\(--pj-step, 2500ms\) linear both; \}/)
    expect(css.indexOf('@keyframes pj-cap-in')).toBeGreaterThan(css.indexOf('@media (prefers-reduced-motion: no-preference)'))
    expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\) \{[^@]*animation: none;/)
  })
})
