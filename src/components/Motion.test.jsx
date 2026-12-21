import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { createElement } from 'react'
import Hero from './Hero.jsx'
import Mark from './Mark.jsx'
import ThemeToggle, { ThemeIcon } from './ThemeToggle.jsx'
import { initSpotlight } from '../lib/spotlight.js'

const css = (name) => readFileSync(new URL(`../styles/${name}`, import.meta.url), 'utf8')
const tokens = css('tokens.css')
const globalCss = css('global.css')
const homeCss = css('home.css')
const render = (el, props, ...kids) => renderToStaticMarkup(createElement(el, props, ...kids))
const text = (html) => html.replace(/<\/?(h1|span|p|div)[^>]*>/g, ' ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').replace(/ ([.,])/g, '$1').trim()

/** Bodies of every `@media (prefers-reduced-motion: reduce)` block in a stylesheet. */
function reducedBlocks(src) {
  const out = []
  const re = /@media \(prefers-reduced-motion: reduce\)\s*\{/g
  for (const m of src.matchAll(re)) {
    const start = m.index + m[0].length
    let depth = 1
    let i = start
    while (depth && i < src.length) {
      if (src[i] === '{') depth++
      else if (src[i] === '}') depth--
      i++
    }
    out.push(src.slice(start, i))
  }
  return out.join('\n')
}

function tokenOf(theme, name) {
  const block = theme === 'dark' ? tokens.split("[data-theme='dark']")[1] : tokens.split("[data-theme='dark']")[0]
  return block.match(new RegExp(`--${name}:\\s*([^;]+);`))[1].trim()
}

function contrast(a, b) {
  const lum = (hex) => {
    const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
  }
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p)
  return (x + 0.05) / (y + 0.05)
}

describe('Hero line-by-line fade-in', () => {
  const html = render(Hero)
  it('staggers every hero line with an increasing --i', () => {
    const order = [...html.matchAll(/hero-line[^"]*" style="--i:(\d)/g)].map((m) => Number(m[1]))
    expect(order).toEqual([0, 1, 2, 3, 4, 5])
  })
  it('keeps the headline and sentence text unchanged', () => {
    const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1]
    expect(text(h1)).toBe('Messy, regulated processes. Agents that follow the policy.')
    expect(text(html)).toContain('I read the rulebook first, then build agents that work inside it, and test them until I trust them.')
  })
  it('highlights two key phrases with <Mark>', () => {
    const marks = [...html.matchAll(/<mark class="hl"[^>]*>([^<]+)<\/mark>/g)].map((m) => m[1])
    expect(marks).toEqual(['follow the policy', 'test them until I trust them'])
  })
  it('animates only opacity and transform, and switches off under reduced motion', () => {
    const kf = homeCss.match(/@keyframes hero-line-in\s*\{([\s\S]*?)\n\}/)[1]
    expect(kf).not.toMatch(/height|width|margin|padding|top|left/)
    expect(reducedBlocks(homeCss)).toMatch(/\.hero-line\s*\{[^}]*animation:\s*none[^}]*opacity:\s*1/)
  })
})

describe('Mark (highlighter)', () => {
  it('renders a native <mark> with an optional delay', () => {
    expect(render(Mark, null, 'a rule')).toBe('<mark class="hl">a rule</mark>')
    expect(render(Mark, { delay: 300 }, 'a rule')).toBe('<mark class="hl" style="--hl-delay:300ms">a rule</mark>')
  })
  it('is drawn in by IntersectionObserver and fully shown under reduced motion', () => {
    expect(globalCss).toMatch(/mark\.hl\.is-drawn\s*\{\s*background-size:\s*100%/)
    expect(reducedBlocks(globalCss)).toMatch(/mark\.hl\s*\{[^}]*transition:\s*none[^}]*background-size:\s*100%/)
  })
  it('keeps text readable on the stroke in both themes', () => {
    for (const theme of ['light', 'dark']) {
      const mark = tokenOf(theme, 'mark')
      for (const fg of ['text', 'accent', 'muted']) {
        expect(contrast(mark, tokenOf(theme, fg)), `${theme} ${fg} on mark`).toBeGreaterThanOrEqual(4.5)
      }
    }
  })
})

describe('ThemeToggle sun/moon', () => {
  const html = render(ThemeToggle)
  it('keeps its accessible name, buttons and pressed state', () => {
    expect(html).toContain('role="group" aria-label="Colour theme"')
    expect(html).toMatch(/<button type="button" aria-pressed="true">Light<\/button>/)
    expect(html).toMatch(/<button type="button" aria-pressed="false">Dark<\/button>/)
  })
  it('adds a decorative icon whose mask id is referenced correctly', () => {
    expect(html).toMatch(/<svg class="theme-icon" data-mode="light"[^>]*aria-hidden="true" focusable="false"/)
    const id = html.match(/<mask id="([^"]+)"/)[1]
    expect(id).toMatch(/^[\w-]+$/)
    expect(html).toContain(`mask="url(#${id})"`)
  })
  it('morphs to a moon in dark mode, without motion when reduced', () => {
    expect(render(ThemeIcon, { theme: 'dark' })).toContain('data-mode="dark"')
    expect(globalCss).toMatch(/\[data-mode='dark'\] \.ti-cut \{ transform/)
    expect(reducedBlocks(globalCss)).toMatch(/\.ti-rays \{ transition: none; \}/)
  })
})

describe('Project cards: dim the others', () => {
  it('uses :has() inside a mouse-only media query', () => {
    const block = homeCss.split('@media (hover: hover) and (pointer: fine)')[1]
    expect(block).toMatch(/\.project-list:has\(\.project-card:hover, \.project-card:focus-within\)/)
    expect(block).toMatch(/opacity:\s*0\.55/)
  })
})

describe('Mono font', () => {
  it('has a --font-mono token led by JetBrains Mono, used for numbers and code with tabular digits', () => {
    expect(tokens.match(/--font-mono:\s*([^;]+);/)[1]).toMatch(/^'JetBrains Mono Variable'/)
    const rule = globalCss.match(/\.metric strong,\s*\.kpi dd,\s*\.terminal\s*\{([^}]*)\}/)[1]
    expect(rule).toContain('var(--font-mono)')
    expect(rule).toContain('tabular-nums')
    expect(globalCss).toMatch(/code, kbd, samp, pre \{ font-family: var\(--font-mono\)/)
    const main = readFileSync(new URL('../main.jsx', import.meta.url), 'utf8')
    expect(main).toContain("import '@fontsource-variable/jetbrains-mono'")
  })
})

function fakeWindow({ fine = true, reduced = false } = {}) {
  const listeners = {}
  const rootListeners = {}
  const props = {}
  const classes = new Set()
  const mq = (q) => {
    const m = { matches: q.includes('reduce') ? reduced : fine, handlers: [], addEventListener: (_, h) => m.handlers.push(h), removeEventListener: () => {} }
    ;(mq.made ||= {})[q.includes('reduce') ? 'reduced' : 'fine'] = m
    return m
  }
  const root = {
    style: { setProperty: (k, v) => (props[k] = v) },
    classList: { add: (...c) => c.forEach((x) => classes.add(x)), remove: (...c) => c.forEach((x) => classes.delete(x)) },
    addEventListener: (t, h) => (rootListeners[t] = h),
    removeEventListener: (t) => delete rootListeners[t],
  }
  const frames = []
  const win = {
    document: { documentElement: root },
    matchMedia: mq,
    requestAnimationFrame: (cb) => frames.push(cb),
    cancelAnimationFrame: () => {},
    addEventListener: (t, h) => (listeners[t] = h),
    removeEventListener: (t) => delete listeners[t],
  }
  return { win, listeners, rootListeners, props, classes, frames, mq }
}

describe('Pointer spotlight', () => {
  it('follows a mouse, batching moves into one frame', () => {
    const f = fakeWindow()
    const stop = initSpotlight(f.win)
    expect(f.classes.has('has-spotlight')).toBe(true)
    f.listeners.pointermove({ pointerType: 'mouse', clientX: 10.4, clientY: 20 })
    f.listeners.pointermove({ pointerType: 'mouse', clientX: 30, clientY: 40.6 })
    expect(f.frames).toHaveLength(1)
    f.frames[0]()
    expect(f.props).toEqual({ '--spot-x': '30px', '--spot-y': '41px' })
    expect(f.classes.has('spot-on')).toBe(true)
    f.rootListeners.pointerleave()
    expect(f.classes.has('spot-on')).toBe(false)
    stop()
    expect(f.classes.size).toBe(0)
    expect(f.listeners.pointermove).toBeUndefined()
  })
  it('ignores touch input', () => {
    const f = fakeWindow()
    initSpotlight(f.win)
    f.listeners.pointermove({ pointerType: 'touch', clientX: 1, clientY: 1 })
    expect(f.frames).toHaveLength(0)
  })
  it('stays off on touch screens and under reduced motion, and reacts to a setting change', () => {
    const touch = fakeWindow({ fine: false })
    initSpotlight(touch.win)
    expect(touch.classes.has('has-spotlight')).toBe(false)

    const calm = fakeWindow({ reduced: true })
    initSpotlight(calm.win)
    expect(calm.classes.has('has-spotlight')).toBe(false)
    expect(calm.listeners.pointermove).toBeUndefined()

    const live = fakeWindow()
    initSpotlight(live.win)
    live.mq.made.reduced.matches = true
    live.mq.made.reduced.handlers.forEach((h) => h())
    expect(live.classes.has('has-spotlight')).toBe(false)
    expect(reducedBlocks(globalCss)).toMatch(/\.has-spotlight body::before \{ display: none; \}/)
  })
  it('is a no-op without a window (server render)', () => {
    expect(initSpotlight(undefined)).toBeTypeOf('function')
  })
  it('uses theme tokens, not literal colours, for the glow', () => {
    const rule = globalCss.match(/\.has-spotlight body::before \{([\s\S]*?)\}/)[1]
    expect(rule).toContain('var(--spot)')
    expect(rule).not.toMatch(/#[0-9a-f]{3,6}|rgb\(/i)
    expect(tokenOf('light', 'spot')).not.toBe(tokenOf('dark', 'spot'))
  })
})

