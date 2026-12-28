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

/** [start, end) ranges of the bodies of every `@media (prefers-reduced-motion: <value>)` block. */
function motionMediaRanges(src, value) {
  const out = []
  for (const m of src.matchAll(new RegExp(`@media \\(prefers-reduced-motion: ${value}\\)\\s*\\{`, 'g'))) {
    let depth = 1
    let i = m.index + m[0].length
    const start = i
    while (depth && i < src.length) {
      if (src[i] === '{') depth++
      else if (src[i] === '}') depth--
      i++
    }
    out.push([start, i])
  }
  return out
}
/** Bodies of every `@media (prefers-reduced-motion: reduce)` block. */
const reducedBlocks = (src) => motionMediaRanges(src, 'reduce').map(([a, b]) => src.slice(a, b)).join('\n')
/** The stylesheet with every `@media (prefers-reduced-motion: no-preference)` block cut out. */
function outsideNoPreference(src) {
  let out = src
  for (const [a, b] of motionMediaRanges(src, 'no-preference').reverse()) out = out.slice(0, a) + out.slice(b)
  return out
}

const PAGE_CSS = ['src/styles/global.css', 'src/styles/home.css', 'src/styles/demo.css', 'src/components/ProjectsSection.css']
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
  // Round 2 allowlist (UPGRADE_SPEC "Animations and polish, round 2"): the Say-hello marquee may loop,
  // but only in its own stylesheet, only inside @media (prefers-reduced-motion: no-preference),
  // and only with a paused state for its Pause button, hover and focus. Nothing else may loop.
  const MARQUEE = 'src/components/anim/marquee.css'
  const files = existing(['src/styles/global.css', 'src/styles/home.css', 'src/styles/motion.css', ...cssIn('src/components/reel'), ...cssIn('src/components/motion'), ...cssIn('src/components/anim')])
  it.each(files)('%s has no infinite animation', (file) => {
    const src = file === MARQUEE ? outsideNoPreference(read(file)) : read(file)
    const bad = rules(src)
      .filter((r) => /\binfinite\b/.test(r.body))
      .filter((r) => !ALLOW.includes(r.sel))
      .map((r) => r.sel)
    expect(bad).toEqual([])
  })
  it.skipIf(!existsSync(at(MARQUEE)))('the marquee loop can be paused and only runs for no-preference', () => {
    const src = stripComments(read(MARQUEE))
    const inside = motionMediaRanges(src, 'no-preference').map(([a, b]) => src.slice(a, b)).join('\n')
    expect(inside, 'the loop lives inside the no-preference block').toMatch(/\binfinite\b/)
    expect(src).toMatch(/animation-play-state:\s*paused/)
    // Hover and focus pause may come from CSS (:hover, :focus-within) or a class/attribute the component sets.
    expect(src).toMatch(/:hover|:focus-within|paused/)
  })
  it('the allowlist stays narrow: the outside-no-preference helper really cuts the block', () => {
    const css = '.a { animation: x 1s infinite; }\n@media (prefers-reduced-motion: no-preference) {\n  .b { animation: y 1s infinite; }\n}'
    expect(rules(outsideNoPreference(css)).filter((r) => /infinite/.test(r.body)).map((r) => r.sel)).toEqual(['.a'])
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

describe('parallax only where it was chosen', () => {
  // Round 2 allowlist: the hero parallax (avatar and terminal, a few pixels) lives in one stylesheet,
  // moves only with transform, stays within 12px and is off under reduced motion. No parallax elsewhere.
  const PARALLAX = 'src/components/anim/parallax.css'
  const allCss = walk('src', (f) => f.endsWith('.css'))
  it.each(allCss.filter((f) => f !== PARALLAX))('%s has no parallax', (file) => {
    expect(stripComments(read(file))).not.toMatch(/parallax/i)
  })
  it.skipIf(!existsSync(at(PARALLAX)))('parallax.css moves with transform only, at most 12px, and respects reduced motion', () => {
    const src = stripComments(read(PARALLAX))
    // No layout properties in rules or keyframes.
    for (const r of rules(src)) expect(r.body, r.sel).not.toMatch(/(^|[\s;])(top|left|right|bottom|width|height|margin[\w-]*)\s*:/)
    expect(src).not.toMatch(/transition:[^;]*\b(all|top|left|width|height|margin)\b/)
    expect(src).toMatch(/prefers-reduced-motion/)
    for (const m of src.matchAll(/translate[XYZ3d]*\(([^)]*)\)/g)) {
      for (const px of m[1].matchAll(/(-?\d+(?:\.\d+)?)px/g)) expect(Math.abs(Number(px[1])), m[0]).toBeLessThanOrEqual(12)
    }
  })
})

describe('polish pass (round 2, decision A)', () => {
  const OWNED = [...PAGE_CSS, 'src/components/motion/StartHere.css']
  const HEADING = /(^|[\s,>])(h[1-4])\b|title|headline|wordmark/
  it.each(OWNED)('%s: headings are weight 500 (600 at most, never 650+)', (file) => {
    for (const r of rules(read(file))) {
      const w = r.body.match(/font-weight:\s*(\d+)/)
      if (!w) continue
      expect(Number(w[1]), r.sel).toBeLessThanOrEqual(600)
      if (HEADING.test(r.sel) && !/wordmark/.test(r.sel)) expect(Number(w[1]), r.sel).toBe(500)
    }
  })
  it.each(OWNED)('%s has no italic', (file) => {
    expect(stripComments(read(file))).not.toMatch(/font-style:\s*italic/)
  })
  it('chips are small rounded rectangles, not pills; tabs use the control radius', () => {
    expect(read('src/styles/tokens.css')).toMatch(/--radius-chip:\s*8px/)
    const all = [...rules(read('src/styles/global.css')), ...rules(read('src/styles/home.css')), ...rules(read('src/styles/demo.css'))]
    for (const sel of ['.chip', '.skill-chip', '.wf-chip']) {
      const r = all.find((x) => x.sel === sel)
      expect(r, sel).toBeTruthy()
      expect(r.body, sel).toMatch(/border-radius:\s*var\(--radius-chip\)/)
    }
    expect(all.find((x) => x.sel === '.tab').body).toMatch(/border-radius:\s*var\(--radius-ctl\)/)
  })
  it('cover descriptor labels are sentence case with normal tracking', () => {
    const frame = read('src/covers/Frame.jsx')
    expect(frame).not.toMatch(/toUpperCase\(\)/)
    expect(frame).not.toMatch(/letterSpacing="[\d.]+"/)
    for (const f of walk('src/covers', (p) => p.endsWith('.jsx'))) {
      for (const m of read(f).matchAll(/\bsub="([^"]+)"/g)) expect(m[1], f).not.toMatch(/^[^a-z]*$/)
    }
  })
  it('the selected Start here card has no bullet dot, just a surface step', () => {
    const css = read('src/components/motion/StartHere.css')
    expect(css).not.toMatch(/\.start-preview[^{]*::?before/)
    expect(css).toMatch(/\.start-row\.is-selected\s*\{[^}]*background:\s*var\(--surface-2\)/)
  })
})

describe('metrics read as proof', () => {
  // Mono digits (slashed zero) made 0 and 8 hard to tell apart in small metric values.
  it('no rule that sets the mono font targets a .metric selector', () => {
    const files = existing([...PAGE_CSS, 'src/styles/motion.css', ...LANE_CSS, 'src/components/ExperienceSection.css'])
    const bad = files.flatMap((f) =>
      rules(read(f))
        .filter((r) => /var\(--font-mono\)/.test(r.body) && r.sel.includes('.metric'))
        .map((r) => `${f}: ${r.sel}`),
    )
    expect(bad).toEqual([])
  })
  // On a 390px phone "78%" broke into "78" over "%": a value must never break inside itself.
  it('no .metric rule lets the value break, and the value is nowrap', () => {
    const files = existing([...PAGE_CSS, 'src/styles/motion.css', ...LANE_CSS, 'src/components/ExperienceSection.css'])
    const bad = files.flatMap((f) =>
      rules(read(f))
        .filter((r) => r.sel.includes('metric') && /overflow-wrap:\s*anywhere|word-break:/.test(r.body))
        .map((r) => `${f}: ${r.sel}`),
    )
    expect(bad).toEqual([])
    const value = rules(read('src/styles/global.css')).find((r) => r.sel === '.metric strong').body
    expect(value).toMatch(/white-space:\s*nowrap/)
    expect(value).toMatch(/flex:\s*none/)
  })
  it('a metric is unfilled text with a sans, tabular, text-coloured value', () => {
    const all = rules(read('src/styles/global.css'))
    const metric = all.find((r) => r.sel === '.metric').body
    expect(metric).toMatch(/background:\s*none/)
    expect(metric).toMatch(/padding:\s*0/)
    expect(metric).toMatch(/color:\s*var\(--muted\)/)
    const value = all.find((r) => r.sel === '.metric strong').body
    expect(value).toMatch(/font-family:\s*var\(--font-sans\)/)
    expect(value).toMatch(/font-variant-numeric:\s*tabular-nums/)
    expect(value).toMatch(/color:\s*var\(--text\)/)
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
    const css = rules(read('src/styles/global.css') + read('src/styles/home.css') + read('src/components/ProjectsSection.css'))
    const hovers = css.filter((r) => /\.(tile|btn)[^,]*:hover/.test(r.sel))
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
  it.each(existing(['src/components/ProjectsSection.jsx', 'src/components/Hero.jsx', 'src/components/TerminalCard.jsx']))('%s has no middle-dot meta', (file) => {
    expect(read(file)).not.toContain('·')
  })
  it('internal links carry no arrow; every new-tab link says so to screen readers', () => {
    const owned = ['ProjectsSection', 'DemoLayout', 'Nav', 'AboutSection'].map((n) => read(`src/components/${n}.jsx`))
    for (const src of owned) {
      for (const m of src.matchAll(/<Link\b[^>]*>([\s\S]*?)<\/Link>/g)) expect(m[1]).not.toContain('↗')
      for (const m of src.matchAll(/<a\b[^>]*target="_blank"[^>]*>([\s\S]*?)<\/a>/g)) expect(m[1]).toMatch(/opens in a new tab/)
    }
  })
  it('each project card has exactly one filled button', () => {
    expect(read('src/components/ProjectsSection.jsx').match(/btn-primary/g)).toHaveLength(1)
  })
})

describe('demos follow the same rules (legacy allowlist only shrinks)', () => {
  // Older non-flagship demos that still break a rule below: hex colours, an 'infinite' animation, or
  // middle dots in their copy. This list should only ever shrink: fix a file, then delete its line.
  // Never add a file to it, and never add a flagship demo (negotiation-gate, sanwaad, voice-agent-audit, regrag).
  const ALLOWLIST = [
  'src/demos/airfare-ml/AirfareDemo.jsx',
  'src/demos/airfare-ml/afm.css',
  'src/demos/airfare-ml/d25.css',
  'src/demos/airfare-ml/index.jsx',
  'src/demos/audit-insight/AuditDemo.jsx',
  'src/demos/audit-insight/aud.css',
  'src/demos/audit-insight/d25.css',
  'src/demos/audit-insight/index.jsx',
  'src/demos/audit-insight/parts.jsx',
  'src/demos/autotransflow/AtfDemo.jsx',
  'src/demos/autotransflow/atf.css',
  'src/demos/autotransflow/d25.css',
  'src/demos/autotransflow/index.jsx',
  'src/demos/autotransflow/page.js',
  'src/demos/career-copilot/CareerDemo.jsx',
  'src/demos/career-copilot/d25.css',
  'src/demos/career-copilot/index.jsx',
  'src/demos/hastkala-setu/ArtisanTab.jsx',
  'src/demos/hastkala-setu/StudyTab.jsx',
  'src/demos/hastkala-setu/d25.css',
  'src/demos/hastkala-setu/hks.css',
  'src/demos/hastkala-setu/index.jsx',
  'src/demos/hydrera/HydDemo.jsx',
  'src/demos/hydrera/d25.css',
  'src/demos/hydrera/hyd.css',
  'src/demos/hydrera/index.jsx',
  'src/demos/kg-rag/Demo.jsx',
  'src/demos/kg-rag/index.jsx',
  'src/demos/kg-rag/kg.css',
  'src/demos/lma-clause/LmaDemo.jsx',
  'src/demos/lma-clause/d25.css',
  'src/demos/lma-clause/index.jsx',
  'src/demos/lma-clause/lma.css',
  'src/demos/market-sentiment/MarketDemo.jsx',
  'src/demos/market-sentiment/index.jsx',
  'src/demos/market-sentiment/kit.css',
  'src/demos/market-sentiment/market.css',
  'src/demos/medical-bill-ocr/BillDemo.jsx',
  'src/demos/medical-bill-ocr/bill.css',
  'src/demos/medical-bill-ocr/d25.css',
  'src/demos/medical-bill-ocr/index.jsx',
  'src/demos/medical-bill-ocr/parts.jsx',
  'src/demos/nvidia-catalog/Results.jsx',
  'src/demos/nvidia-catalog/index.jsx',
  'src/demos/nvidia-catalog/nv.css',
  'src/demos/opsagent/MockApp.jsx',
  'src/demos/opsagent/index.jsx',
  'src/demos/opsagent/opsagent.css',
  'src/demos/rag-chatbot/index.jsx',
  'src/demos/rag-chatbot/kit.css',
  'src/demos/rag-chatbot/rag.css',
  'src/demos/road-safety/MapSvg.jsx',
  'src/demos/road-safety/RoadDemo.jsx',
  'src/demos/road-safety/index.jsx',
  'src/demos/road-safety/kit.css',
  'src/demos/road-safety/road.css',
  'src/demos/stemcells-dbms/StemDemo.jsx',
  'src/demos/stemcells-dbms/kit.css',
  'src/demos/stemcells-dbms/stem.css',
  'src/demos/urdu-asr/UrduDemo.jsx',
  'src/demos/urdu-asr/index.jsx',
  'src/demos/urdu-asr/kit.css',
  'src/demos/urdu-asr/urdu.css',
  ]
  const FLAGSHIPS = ['negotiation-gate', 'sanwaad', 'voice-agent-audit', 'regrag']
  const demoCss = cssIn('src/demos')
  const demoSrc = walk('src/demos', (f) => /\.jsx?$/.test(f) && !/\.test\.jsx?$/.test(f))
  const hasHex = (f) => /#[0-9a-fA-F]{3,8}\b/.test(stripComments(read(f)))
  const hasInfinite = (f) => /\binfinite\b/.test(stripComments(read(f)))
  const hasDot = (f) => read(f).includes('\u00b7')
  const fails = (f) => (f.endsWith('.css') ? hasHex(f) || hasInfinite(f) : hasDot(f))

  it.each(demoCss.filter((f) => !ALLOWLIST.includes(f)))('%s has no hex colour literal', (file) => {
    expect(stripComments(read(file)).match(/#[0-9a-fA-F]{3,8}\b/g) || []).toEqual([])
  })
  it.each(demoCss.filter((f) => !ALLOWLIST.includes(f)))('%s has no infinite animation', (file) => {
    expect(hasInfinite(file)).toBe(false)
  })
  it.each(demoSrc.filter((f) => !ALLOWLIST.includes(f)))('%s has no middle dots', (file) => {
    expect(hasDot(file)).toBe(false)
  })
  it('no flagship demo is on the allowlist', () => {
    for (const slug of FLAGSHIPS) expect(ALLOWLIST.filter((f) => f.startsWith(`src/demos/${slug}/`))).toEqual([])
  })
  it('every allowlisted file still exists and still fails, so fixed files leave the list', () => {
    for (const f of ALLOWLIST) {
      expect(existsSync(at(f)), f).toBe(true)
      expect(fails(f), `${f} passes now: remove it from ALLOWLIST`).toBe(true)
    }
  })
})
