// Round 2 animations: hand-drawn name, say-hello marquee, scroll-lit text, sticker pops, parallax CSS.
import { describe, it, expect } from 'vitest'
import { readFileSync, readdirSync } from 'node:fs'
import { createElement as h } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import Signature from './Signature.jsx'
import Sticker from './Sticker.jsx'
import ScrollLit from './ScrollLit.jsx'
import SayHello from './SayHello.jsx'
import AboutSection, { LongBio, ShortBio } from '../AboutSection.jsx'
import { links } from '../../lib/links.js'

const read = (name) => readFileSync(new URL(`./${name}`, import.meta.url), 'utf8')
const noComments = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '')
const text = (html) => html.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim()
const WORK_MAIL = new RegExp(['oto', 'capital'].join(''), 'i')

/** Removes every block that starts with `opener` (balanced braces). */
function strip(src, opener) {
  let out = src
  let at = out.indexOf(opener)
  while (at !== -1) {
    let i = out.indexOf('{', at)
    let depth = 0
    for (; i < out.length; i++) {
      if (out[i] === '{') depth++
      else if (out[i] === '}' && --depth === 0) break
    }
    out = out.slice(0, at) + out.slice(i + 1)
    at = out.indexOf(opener)
  }
  return out
}
const NOPREF = '@media (prefers-reduced-motion: no-preference'
const CSS = readdirSync(new URL('./', import.meta.url)).filter((f) => f.endsWith('.css'))

describe('every anim stylesheet', () => {
  it.each(CSS)('%s animates only inside no-preference, uses tokens, and has a .motion-off reset', (file) => {
    const css = noComments(read(file))
    // Outside the guard only resets are allowed (animation: none for the colophon's .motion-off switch).
    expect(strip(css, NOPREF)).not.toMatch(/animation:(?!\s*none)|@keyframes|transition:(?!\s*none)/)
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b/)
    expect(css).toContain('.motion-off')
    expect(css).not.toMatch(/(transition|animation)[^;]*\b(width|height|top|left)\b/)
    for (const kf of css.matchAll(/@keyframes [\w-]+\s*\{([\s\S]*?)\n {2}\}/g)) {
      expect(kf[1]).not.toMatch(/\b(width|height|top|left|margin)\s*:/)
    }
    for (const d of css.matchAll(/animation:\s*[\w-]+\s+([^\s;]+)/g)) {
      if (d[1] !== 'linear') expect(d[1]).toMatch(/var\(--dur-/)
    }
  })
  it('only marquee.css loops, and only marquee.css has the marquee keyframes', () => {
    for (const f of CSS) {
      const css = noComments(read(f))
      if (f === 'marquee.css') continue
      expect(css, f).not.toContain('infinite')
      expect(css, f).not.toContain('a-marquee')
    }
  })
  it('scroll timelines run only inside @supports', () => {
    for (const f of CSS) {
      const css = noComments(read(f))
      expect(strip(css, '@supports (animation-timeline: view())'), f).not.toMatch(/animation-timeline|view-timeline/)
    }
  })
})

describe('Signature (hand-drawn name)', () => {
  const html = renderToStaticMarkup(h(Signature))
  it('keeps the name as text and hides the drawing', () => {
    expect(html).toMatch(/^<p class="a-sign"><span class="sr-only">Harshal<\/span><svg [^>]*aria-hidden="true" focusable="false">/)
    expect(html).not.toContain('role="img"')
  })
  it('draws each stroke in pen order with pathLength 1', () => {
    const paths = [...html.matchAll(/<path [^>]*>/g)].map((m) => m[0])
    expect(paths.length).toBe(4)
    for (const p of paths) expect(p).toContain('pathLength="1"')
    const at = paths.map((p) => Number(p.match(/--at:([\d.]+)/)[1]))
    expect(at).toEqual([...at].sort((a, b) => a - b))
  })
  it('is fully drawn without motion (dash only inside no-preference)', () => {
    const css = noComments(read('sign.css'))
    expect(strip(css, NOPREF)).not.toMatch(/stroke-dash/)
  })
})

describe('Sticker pops', () => {
  it.each(['rulebook', 'wave', 'check'])('%s is decorative and visible by default', (kind) => {
    const html = renderToStaticMarkup(h(Sticker, { kind }))
    expect(html).toMatch(new RegExp(`^<span class="a-sticker a-sticker-${kind}" style="--tilt:-6deg" aria-hidden="true"><svg viewBox="0 0 32 32" focusable="false">`))
    expect(html).not.toMatch(/is-armed|<text|<title/)
  })
  it('passes the delay and tilt as custom properties', () => {
    expect(renderToStaticMarkup(h(Sticker, { kind: 'check', delay: 900, tilt: 5 }))).toContain('style="--tilt:5deg;--pop-delay:900ms"')
  })
  it('hides only an armed sticker that has not popped', () => {
    const css = noComments(read('sticker.css'))
    expect(css).toMatch(/\.a-sticker\.is-armed:not\(\.is-in\)\s*\{\s*opacity:\s*0/)
    expect(strip(css, NOPREF)).not.toMatch(/opacity:\s*0[;\s]/)
  })
})

describe('ScrollLit and the About text', () => {
  it('wraps words but reads as the same sentence', () => {
    const html = renderToStaticMarkup(h(ScrollLit, null, 'Each word lights up.'))
    expect(html).toMatch(/^<p class="a-lit" style="--n:4">/)
    expect(text(html)).toBe('Each word lights up.')
  })
  it('the About bios keep their exact text and become lit paragraphs', () => {
    for (const Bio of [ShortBio, LongBio]) {
      const html = renderToStaticMarkup(h(Bio))
      expect(html).toMatch(/<p class="a-lit" style="--n:\d+">/)
      expect(html).not.toMatch(/role=|aria-hidden/)
      expect(text(html)).not.toMatch(/computer science|cgpa/i)
    }
    expect(text(renderToStaticMarkup(h(ShortBio)))).toContain(
      'I am an AI Engineer at OTO Capital. I build voice and LLM agents, and the checks that keep them inside policy.',
    )
  })
  it('lit words never start invisible', () => {
    const kf = noComments(read('lit.css')).match(/@keyframes a-lit\s*\{\s*from\s*\{([^}]*)\}/)
    expect(kf[1]).toMatch(/opacity:\s*0\.3/)
  })
  it('the About lead has the voice sticker and unchanged text', () => {
    const html = renderToStaticMarkup(h(AboutSection))
    const lead = html.match(/<p class="about-lead">([\s\S]*?)<\/p>/)[1]
    expect(lead).toContain('a-sticker-wave')
    expect(text(lead)).toBe('I build voice and LLM agents for finance, where every answer has to respect a rule.')
    expect(html).not.toMatch(WORK_MAIL)
  })
})

describe('SayHello marquee', () => {
  const html = renderToStaticMarkup(h(MemoryRouter, null, h(SayHello)))
  it('is one email link whose moving words are hidden from screen readers', () => {
    expect(html.match(/<a /g)).toHaveLength(1)
    expect(html).toContain(`href="mailto:${links.email}"`)
    expect(html).toMatch(/<span class="say-hello-track" aria-hidden="true">/)
    expect(text(html.replace(/<span class="say-hello-track"[\s\S]*<\/span><\/a>/, '</a>'))).toBe('Say hello by emailPause the say hello strip')
  })
  it('has two identical halves so the -50% slide is seamless', () => {
    const halves = [...html.matchAll(/<span class="say-hello-half">([\s\S]*?)<\/span><\/span><\/span>/g)].map((m) => m[1])
    expect(halves).toHaveLength(2)
    expect(halves[0]).toBe(halves[1])
  })
  it('shows Play and disables the button under the colophon switch', () => {
    const off = renderToStaticMarkup(h(SayHello, { motionOff: true }))
    expect(off).toContain('class="say-hello is-paused')
    expect(off).toMatch(/<button[^>]*disabled=""[^>]*>Play/)
  })
  it('clips inside its own box and pauses on hover, focus, off screen and the button', () => {
    const css = noComments(read('marquee.css'))
    expect(css).toMatch(/\.say-hello-link\s*\{[^}]*overflow:\s*hidden/)
    expect(css).toMatch(/\.say-hello-link\s*\{[^}]*min-width:\s*0/)
    for (const sel of [':hover', ':focus-within', '.is-paused', '.is-offscreen']) expect(css).toContain(`.say-hello${sel} .say-hello-track`)
    expect(css).toMatch(/animation-play-state:\s*paused/)
    expect(css).toMatch(/translateX\(-50%\)/)
  })
})

describe('parallax.css', () => {
  const css = noComments(read('parallax.css'))
  it('runs only for fine pointers with no reduced-motion preference', () => {
    expect(css).toContain('@media (prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)')
    expect(strip(css, NOPREF)).not.toMatch(/var\(--px|animation:(?!\s*none)|translateY/)
  })
  it('moves a layer 12px at most (6px pointer + 6px scroll)', () => {
    const px = [...css.matchAll(/--par-(max|scroll),\s*(\d+)px/g)].map((m) => Number(m[2]))
    expect(px.length).toBeGreaterThanOrEqual(3)
    expect(Math.max(...px) * 2).toBeLessThanOrEqual(12)
  })
})
