import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { createElement } from 'react'
import { MemoryRouter } from 'react-router-dom'
import Hero from './Hero.jsx'
import Mark from './Mark.jsx'
import ThemeToggle, { ThemeIcon } from './ThemeToggle.jsx'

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
  const html = render(MemoryRouter, null, createElement(Hero)) // the 3D desk opens demos through the router
  it('staggers every hero line with an increasing --i', () => {
    const order = [...html.matchAll(/hero-line[^"]*" style="--i:(\d)/g)].map((m) => Number(m[1]))
    expect(order).toEqual([0, 1, 2, 3, 4, 5, 6, 7])
  })
  it('keeps the headline and sentence text unchanged', () => {
    const h1 = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1]
    expect(text(h1)).toBe('Messy, regulated processes. Agents that follow the policy.')
    expect(text(html)).toContain('I read the rulebook first, then build agents that work inside it, and test them until I trust them.')
  })
  it('highlights one key phrase with <Mark> (panel round 1: one emphasis only)', () => {
    const marks = [...html.matchAll(/<mark class="hl"[^>]*>([^<]+)<\/mark>/g)].map((m) => m[1])
    expect(marks).toEqual(['follow the policy'])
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
  it('has one 44px phone button with a stable name and a pressed state', () => {
    expect(html).toMatch(/<button type="button" class="theme-switch" aria-label="Dark theme" aria-pressed="false">/)
    const ids = [...html.matchAll(/<mask id="([^"]+)"/g)].map((m) => m[1])
    expect(new Set(ids).size).toBe(ids.length)
    expect(globalCss).toMatch(/\.theme-switch \{ display: none; \}/)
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
    expect(block).toMatch(/opacity:\s*0\.7\b/)
  })
})

describe('Mono font', () => {
  it('has a --font-mono token led by JetBrains Mono, used for numbers and code with tabular digits', () => {
    expect(tokens.match(/--font-mono:\s*([^;]+);/)[1]).toMatch(/^'JetBrains Mono Variable'/)
    // Metrics and KPI figures moved to sans tabular digits (0 and 8 were hard to tell apart in mono); the terminal stays mono.
    const rule = globalCss.match(/\n\.terminal\s*\{([^}]*)\}/)[1]
    expect(rule).toContain('var(--font-mono)')
    expect(rule).toContain('tabular-nums')
    expect(globalCss).not.toMatch(/\.kpi dd/)
    const demoCss = readFileSync(new URL('../styles/demo.css', import.meta.url), 'utf8')
    const kpi = demoCss.match(/\.kpi dd \{([^}]*)\}/)[1]
    expect(kpi).toContain('tabular-nums')
    expect(kpi).not.toContain('--font-mono')
    expect(globalCss).toMatch(/code, kbd, samp, pre \{ font-family: var\(--font-mono\)/)
    const main = readFileSync(new URL('../main.jsx', import.meta.url), 'utf8')
    expect(main).toContain("import '@fontsource-variable/jetbrains-mono'")
  })
})

describe('Pointer spotlight (removed)', () => {
  it('is gone: no glow rule, no token, no init call', () => {
    expect(globalCss).not.toMatch(/has-spotlight|--spot\b/)
    expect(tokens).not.toMatch(/--spot\b/)
    expect(readFileSync(new URL('../main.jsx', import.meta.url), 'utf8')).not.toContain('Spotlight')
  })
})

