// Design-rule guard (UPGRADE_SPEC F11). Reads CSS and JSX as text, so it needs no DOM.
// Rules adapted from Unslop and Hallmark: sentence-case labels, no looping decoration,
// colours only from tokens.css, every animation off under reduced motion, honest copy.
import { describe, it, expect } from 'vitest'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { join, relative, extname } from 'node:path'

const ROOT = fileURLToPath(new URL('../../', import.meta.url))
const at = (p) => join(ROOT, p)
const read = (p) => readFileSync(at(p), 'utf8')
const stripComments = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '')

function walk(dir, keep = () => true) {
  const abs = at(dir)
  if (!existsSync(abs)) return []
  const out = []
  for (const name of readdirSync(abs)) {
    const full = join(abs, name)
    if (statSync(full).isDirectory()) out.push(...walk(relative(ROOT, full), keep))
    else if (keep(full)) out.push(relative(ROOT, full).replace(/\\/g, '/'))
  }
  return out
}
const cssIn = (dir) => walk(dir, (f) => f.endsWith('.css'))
const existing = (files) => files.filter((f) => existsSync(at(f)))

/** Every `selector { body }` rule with no nested braces (enough for these flat stylesheets). */
function rules(css) {
  return [...stripComments(css).matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({ sel: m[1].trim(), body: m[2] }))
}

/** Bodies of every `@media (prefers-reduced-motion: reduce)` block. */
function reducedBlocks(src) {
  const out = []
  for (const m of src.matchAll(/@media \(prefers-reduced-motion: reduce\)\s*\{/g)) {
    let depth = 1
    let i = m.index + m[0].length
    const start = i
    while (depth && i < src.length) {
      if (src[i] === '{') depth++
      else if (src[i] === '}') depth--
      i++
    }
    out.push(src.slice(start, i))
  }
  return out.join('\n')
}

const PAGE_CSS = ['src/styles/global.css', 'src/styles/home.css', 'src/styles/demo.css']
const LANE_CSS = [...cssIn('src/components/reel'), ...cssIn('src/components/motion')]

describe('labels are sentence case', () => {
  // kbd keys may be set in capitals; nothing else is.
  const ALLOW = [/(^|[\s,>+~])kbd\b/]
  const files = [...PAGE_CSS, ...cssIn('src/demos')]
  it.each(files)('%s has no uppercase transform outside the allowlist', (file) => {
    const bad = rules(read(file))
      .filter((r) => /text-transform:\s*uppercase/.test(r.body))
      .filter((r) => !ALLOW.some((a) => a.test(r.sel)))
      .map((r) => r.sel)
    expect(bad).toEqual([])
  })
  it('the old eyebrow style is gone (no tracking, muted colour)', () => {
    const eyebrow = rules(read('src/styles/global.css')).find((r) => r.sel === '.eyebrow').body
    expect(eyebrow).toMatch(/color:\s*var\(--muted\)/)
    expect(eyebrow).toMatch(/font-size:\s*var\(--fs-small\)/)
    expect(eyebrow).not.toMatch(/letter-spacing:\s*0\.\d/)
    expect(read('src/styles/tokens.css')).not.toContain('--fs-eyebrow')
  })
})

describe('no looping decoration', () => {
  // The demo loading spinner is the one allowed loop (it means "busy" and has a reduced-motion stop).
  const ALLOW = ['.spinner']
  const files = existing(['src/styles/global.css', 'src/styles/home.css', 'src/styles/motion.css', ...cssIn('src/components/reel')])
  it.each(files)('%s has no infinite animation', (file) => {
    const bad = rules(read(file))
      .filter((r) => /\binfinite\b/.test(r.body))
      .filter((r) => !ALLOW.includes(r.sel))
      .map((r) => r.sel)
    expect(bad).toEqual([])
  })
  it('pulse, drift and grid-drift are gone, and the status pill has no dot', () => {
    const css = read('src/styles/global.css') + read('src/styles/home.css')
    for (const name of ['pulse', 'drift', 'grid-drift', 'blink']) expect(css).not.toMatch(new RegExp(`@keyframes ${name}\\b`))
    expect(css).not.toMatch(/\.tdot|\.terminal-bar/)
    expect(read('src/components/badges.jsx')).not.toContain('className="dot"')
  })
})

describe('colours come from tokens', () => {
  const files = existing(['src/styles/global.css', 'src/styles/home.css', 'src/styles/motion.css', ...LANE_CSS])
  it.each(files)('%s has no hex colour literal', (file) => {
    expect(stripComments(read(file)).match(/#[0-9a-fA-F]{3,8}\b/g) || []).toEqual([])
  })

  const tokens = read('src/styles/tokens.css')
  const [light, dark] = tokens.split("[data-theme='dark']")
  const SHARED = ['room-bg', 'room-text', 'room-muted', 'beam', 'note-bg', 'term-accent', 'skills-accent', 'skills-on-accent', 'warn-text', 'warn-bg']
  it.each(SHARED)('--%s is defined in both themes', (name) => {
    expect(light).toMatch(new RegExp(`--${name}:`))
    expect(dark).toMatch(new RegExp(`--${name}:`))
  })
  it('defines the scale, spacing, motion and control tokens other lanes use', () => {
    for (const name of ['fs-small', 'fs-h3', 'dur-micro', 'dur-short', 'dur-long', 'radius-ctl']) expect(tokens).toMatch(new RegExp(`--${name}:`))
    for (let i = 1; i <= 12; i++) expect(tokens).toMatch(new RegExp(`--s-${i}:`))
    expect(tokens).toMatch(/--fs-h2:\s*clamp\(1\.7rem, 3\.2vw, 2\.4rem\)/)
  })
  it('has no purple accent: violet is an alias of slate', () => {
    expect(tokens).toMatch(/--pa-violet:\s*var\(--pa-slate\)/)
    expect(tokens).not.toMatch(/#6d5bd0/i)
  })

  /** WCAG contrast of two #rrggbb colours. */
  function contrast(a, b) {
    const lum = (hex) => {
      const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
      return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]
    }
    const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p)
    return (x + 0.05) / (y + 0.05)
  }
  const tok = (block, name) => block.match(new RegExp(`--${name}:\\s*(#[0-9a-f]{6});`, 'i'))[1]
  it.each([['light', light], ['dark', dark]])('slate stripe is >= 3:1 on the surface (%s)', (_, block) => {
    expect(contrast(tok(block, 'pa-slate'), tok(block, 'surface'))).toBeGreaterThanOrEqual(3)
  })
  it.each([['light', light], ['dark', dark]])('room text is readable on the room (%s)', (_, block) => {
    expect(contrast(tok(block, 'room-text'), tok(block, 'room-bg'))).toBeGreaterThanOrEqual(4.5)
    expect(contrast(tok(block, 'room-muted'), tok(block, 'room-bg'))).toBeGreaterThanOrEqual(4.5)
    expect(contrast(tok(block, 'warn-text'), tok(block, 'warn-bg'))).toBeGreaterThanOrEqual(4.5)
    expect(contrast(tok(block, 'text'), tok(block, 'note-bg'))).toBeGreaterThanOrEqual(4.5)
  })
})

describe('motion respects prefers-reduced-motion', () => {
  it.each(['src/styles/global.css', 'src/styles/home.css'])('%s turns off every keyframe animation it uses', (file) => {
    const src = read(file)
    const names = [...src.matchAll(/@keyframes ([\w-]+)/g)].map((m) => m[1])
    const reduced = stripComments(reducedBlocks(src))
    for (const name of names) {
      const users = rules(src.replace(/@keyframes [\w-]+\s*\{[\s\S]*?\n\}/g, ''))
        .filter((r) => new RegExp(`animation(-name)?:[^;]*\\b${name}\\b`).test(r.body))
        .flatMap((r) => r.sel.split(',').map((s) => s.trim()))
      expect(users.length, `${name} is defined but unused`).toBeGreaterThan(0)
      for (const sel of users) {
        const esc = sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
        expect(reduced, `${sel} (${name})`).toMatch(new RegExp(`${esc}\\s*[,{][^}]*animation:\\s*none`))
      }
    }
  })
  it('hover never lifts a card or a button', () => {
    const css = rules(read('src/styles/global.css') + read('src/styles/home.css'))
    const hovers = css.filter((r) => /\.(project-card|btn)[^,]*:hover/.test(r.sel))
    expect(hovers.length).toBeGreaterThan(0)
    for (const r of hovers) expect(r.body, r.sel).not.toMatch(/translateY/)
  })
  it('nav bars are solid, not glass', () => {
    for (const f of ['src/styles/home.css', 'src/styles/demo.css']) expect(read(f)).not.toMatch(/backdrop-filter/)
  })
})

describe('honest copy', () => {
  const TEXT = new Set(['.js', '.jsx', '.ts', '.tsx', '.css', '.html', '.json', '.md', '.svg', '.txt', '.xml', '.webmanifest'])
  const files = [...walk('src'), ...walk('public')].filter((f) => TEXT.has(extname(f)))
  // Built from parts so this file does not contain the strings it guards against.
  // Hard rule 2 names the domain; other lanes' guard tests may mention the bare company word.
  const workMail = ['oto', 'capital', '.in'].join('')
  const wrongDegree = ['Computer', 'Science'].join(' ')
  it('never shows the work email domain', () => {
    expect(files.filter((f) => read(f).toLowerCase().includes(workMail))).toEqual([])
  })
  it('never names the wrong degree', () => {
    expect(files.filter((f) => f.startsWith('src/') && read(f).includes(wrongDegree))).toEqual([])
  })
  it.each(existing(['src/components/ProjectCard.jsx', 'src/components/Hero.jsx', 'src/components/TerminalCard.jsx']))('%s has no middle-dot meta', (file) => {
    expect(read(file)).not.toContain('·')
  })
  it('internal links carry no arrow; every new-tab link says so to screen readers', () => {
    const owned = ['ProjectCard', 'DemoLayout', 'Nav', 'AboutSection'].map((n) => read(`src/components/${n}.jsx`))
    for (const src of owned) {
      for (const m of src.matchAll(/<Link\b[^>]*>([\s\S]*?)<\/Link>/g)) expect(m[1]).not.toContain('↗')
      for (const m of src.matchAll(/<a\b[^>]*target="_blank"[^>]*>([\s\S]*?)<\/a>/g)) expect(m[1]).toMatch(/opens in a new tab/)
    }
  })
  it('each project card has exactly one filled button', () => {
    expect(read('src/components/ProjectCard.jsx').match(/btn-primary/g)).toHaveLength(1)
  })
})
