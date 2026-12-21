import { describe, it, expect, vi, afterEach } from 'vitest'
import { readFileSync } from 'node:fs'
import { switchTheme, LIGHTS } from './theme.js'

const lightsCss = readFileSync(new URL('../components/reel/lights.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')

function fakeDoc({ theme = 'light', vt = true } = {}) {
  const set = new Set()
  const root = {
    attr: theme,
    getAttribute: () => root.attr,
    classList: { add: (c) => set.add(c), remove: (...cs) => cs.forEach((c) => set.delete(c)), contains: (c) => set.has(c) },
  }
  const doc = { documentElement: root, calls: 0 }
  if (vt) {
    doc.startViewTransition = (cb) => {
      doc.calls++
      doc.classDuring = [...set]
      cb()
      return { finished: Promise.resolve() }
    }
  }
  const apply = vi.fn((t) => {
    root.attr = t
  })
  return { doc, root, apply, has: (c) => set.has(c) }
}
const flush = () => new Promise((r) => setTimeout(r, 0))

afterEach(() => vi.useRealTimers())

describe('switchTheme (lights out + projector on)', () => {
  it('under reduced motion just swaps the theme', () => {
    const { doc, apply, has } = fakeDoc()
    expect(switchTheme('dark', { doc, reduced: true, apply })).toBeNull()
    expect(apply).toHaveBeenCalledWith('dark')
    expect(doc.calls).toBe(0)
    expect(has(LIGHTS.power)).toBe(false)
  })

  it('does nothing animated when the theme is already set', () => {
    const { doc, apply } = fakeDoc({ theme: 'dark' })
    switchTheme('dark', { doc, reduced: false, apply })
    expect(doc.calls).toBe(0)
    expect(apply).toHaveBeenCalledWith('dark')
  })

  it('going dark: dims inside a view transition, then powers the projector on and cleans up', async () => {
    const timers = { setTimeout: vi.fn((fn) => fn()) }
    const { doc, apply, has } = fakeDoc()
    const seen = []
    const origAdd = doc.documentElement.classList.add
    doc.documentElement.classList.add = (c) => {
      seen.push(c)
      origAdd(c)
    }
    switchTheme('dark', { doc, reduced: false, apply, timers })
    expect(doc.calls).toBe(1)
    expect(doc.classDuring).toEqual([LIGHTS.out])
    expect(apply).toHaveBeenCalledWith('dark')
    await flush()
    expect(has(LIGHTS.out)).toBe(false)
    expect(seen).toEqual([LIGHTS.out, LIGHTS.power])
    expect(has(LIGHTS.power)).toBe(false)
  })

  it('going light: a quick crossfade and no power-on', async () => {
    const { doc, apply, has } = fakeDoc({ theme: 'dark' })
    switchTheme('light', { doc, reduced: false, apply, timers: { setTimeout: vi.fn() } })
    expect(doc.classDuring).toEqual([LIGHTS.up])
    await flush()
    expect(has(LIGHTS.up)).toBe(false)
    expect(has(LIGHTS.power)).toBe(false)
  })

  it('without the View Transitions API: plain swap plus the projector power-on', () => {
    const timers = { setTimeout: vi.fn() }
    const { doc, apply, has } = fakeDoc({ vt: false })
    switchTheme('dark', { doc, reduced: false, apply, timers })
    expect(apply).toHaveBeenCalledWith('dark')
    expect(has(LIGHTS.power)).toBe(true)
    expect(timers.setTimeout).toHaveBeenCalledTimes(1)
  })
})

describe('lights.css', () => {
  it('keeps every animation inside no-preference and uses the duration tokens', () => {
    const at = lightsCss.indexOf('@media (prefers-reduced-motion: no-preference)')
    expect(at).toBeGreaterThan(-1)
    expect(lightsCss.slice(0, at)).not.toMatch(/animation|@keyframes/)
    expect(lightsCss).toContain('var(--dur-long, 420ms)')
    expect(lightsCss).toContain('var(--ease)')
    expect(lightsCss).not.toMatch(/infinite|#[0-9a-fA-F]{3,8}\b/)
  })
  it('animates only opacity and filter, and the projector never starts invisible', () => {
    const frames = [...lightsCss.matchAll(/(\d+%|from|to)\s*\{([^}]*)\}/g)].map((m) => m[2])
    for (const body of frames) {
      for (const prop of body.split(';').map((d) => d.split(':')[0].trim()).filter(Boolean)) expect(['opacity', 'filter']).toContain(prop)
    }
    const lamp = lightsCss.match(/@keyframes lights-lamp\s*\{\s*0%\s*\{([^}]*)\}/)[1]
    expect(lamp).toMatch(/opacity: 0\.15/)
    expect(lightsCss).toMatch(/\.lights-power \.projector-lamp/)
    expect(lightsCss).toMatch(/\.lights-power \.projector-screen/)
    expect(lightsCss).toMatch(/:root\.lights-out::view-transition-old\(root\)/)
  })
})
