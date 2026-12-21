import { describe, it, expect, vi, afterEach } from 'vitest'
import { readFileSync } from 'node:fs'
import { createElement as h, useRef } from 'react'
import { renderToString } from 'react-dom/server'
import * as lib from './index.js'
import * as compat from '../motion.js'
import { createLoop, nextIndex, usePausableLoop, useInView, stagger, prefersReducedMotion } from './index.js'

const css = readFileSync(new URL('../../styles/motion.css', import.meta.url), 'utf8')

function mockReduced(matches) {
  vi.stubGlobal('window', { matchMedia: () => ({ matches, addEventListener() {}, removeEventListener() {} }) })
}

/** Removes every block that starts with `opener` (balanced braces). */
function stripBlocks(text, opener) {
  let out = text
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
const noComments = css.replace(/\/\*[\s\S]*?\*\//g, '')

afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

describe('library surface', () => {
  it('exports every primitive and the old path re-exports the same functions', () => {
    for (const k of ['prefersReducedMotion', 'useReducedMotion', 'useReveal', 'useInView', 'usePausableLoop', 'stagger']) {
      expect(typeof lib[k]).toBe('function')
      expect(compat[k]).toBe(lib[k])
    }
  })
  it('stagger builds the --i / --stagger style', () => {
    expect(stagger(3)).toEqual({ '--i': 3, '--stagger': '60ms' })
    expect(stagger(0, 40)).toEqual({ '--i': 0, '--stagger': '40ms' })
  })
  it('prefersReducedMotion is false without matchMedia and follows it when present', () => {
    expect(prefersReducedMotion()).toBe(false)
    mockReduced(true)
    expect(prefersReducedMotion()).toBe(true)
  })
})

describe('loop engine', () => {
  it('nextIndex stops at the end of one pass, wraps when looping', () => {
    expect(nextIndex(0, 3)).toBe(1)
    expect(nextIndex(2, 3)).toBe(null)
    expect(nextIndex(2, 3, true)).toBe(0)
    expect(nextIndex(0, 0)).toBe(null)
  })

  it('advances on the interval and stops after one pass', () => {
    vi.useFakeTimers()
    const seen = []
    const onEnd = vi.fn()
    const c = createLoop({ steps: 3, interval: 1000, onStep: (i) => seen.push(i), onEnd })
    expect(c.start(0)).toBe(true)
    vi.advanceTimersByTime(999)
    expect(seen).toEqual([])
    vi.advanceTimersByTime(1)
    expect(seen).toEqual([1])
    vi.advanceTimersByTime(1000)
    expect(seen).toEqual([1, 2])
    expect(onEnd).toHaveBeenCalledTimes(1)
    expect(c.isRunning()).toBe(false)
    vi.advanceTimersByTime(10000)
    expect(seen).toEqual([1, 2])
  })

  it('pauses when stopped and can resume from any step', () => {
    vi.useFakeTimers()
    const seen = []
    const c = createLoop({ steps: 4, interval: 500, onStep: (i) => seen.push(i) })
    c.start(0)
    vi.advanceTimersByTime(500)
    c.stop()
    vi.advanceTimersByTime(5000)
    expect(seen).toEqual([1])
    c.start(2)
    vi.advanceTimersByTime(500)
    expect(seen).toEqual([1, 3])
  })

  it('keeps going when loop is true', () => {
    vi.useFakeTimers()
    const seen = []
    const c = createLoop({ steps: 2, interval: 100, loop: true, onStep: (i) => seen.push(i) })
    c.start(0)
    vi.advanceTimersByTime(400)
    expect(seen).toEqual([1, 0, 1, 0])
    c.stop()
  })

  it('never starts under reduced motion', () => {
    vi.useFakeTimers()
    mockReduced(true)
    const onStep = vi.fn()
    const c = createLoop({ steps: 4, interval: 100, onStep })
    expect(c.start(0)).toBe(false)
    vi.advanceTimersByTime(10000)
    expect(onStep).not.toHaveBeenCalled()
    expect(vi.getTimerCount()).toBe(0)
  })

  it('does not schedule anything for a single step or when already at the end', () => {
    vi.useFakeTimers()
    expect(createLoop({ steps: 1 }).start(0)).toBe(false)
    const onEnd = vi.fn()
    expect(createLoop({ steps: 3, onEnd }).start(2)).toBe(false)
    expect(onEnd).toHaveBeenCalled()
    expect(vi.getTimerCount()).toBe(0)
  })
})

describe('hooks (server render)', () => {
  function LoopProbe(props) {
    const l = usePausableLoop(props)
    return h('p', null, `${l.index}|${l.playing}`)
  }
  it('usePausableLoop starts on the given step, playing', () => {
    expect(renderToString(h(LoopProbe, { steps: 4 }))).toContain('0|true')
    expect(renderToString(h(LoopProbe, { steps: 4, start: 2 }))).toContain('2|true')
  })
  it('usePausableLoop reports not playing under reduced motion', () => {
    mockReduced(true)
    expect(renderToString(h(LoopProbe, { steps: 4 }))).toContain('0|false')
  })
  it('useInView returns true when IntersectionObserver is missing', () => {
    function ViewProbe() {
      const ref = useRef(null)
      return h('p', { ref }, String(useInView(ref)))
    }
    expect(typeof globalThis.IntersectionObserver).toBe('undefined')
    expect(renderToString(h(ViewProbe))).toContain('true')
  })
})

describe('motion.css', () => {
  it('defines every primitive and the projector beam rule', () => {
    for (const sel of ['.m-rise', '.m-stagger', '.m-scroll-rise', '.m-flip-enter', '.projector .projector-beam']) {
      expect(noComments).toContain(sel)
    }
  })
  it('keeps every animation and transition inside the no-preference block', () => {
    expect(noComments).toContain('@media (prefers-reduced-motion: no-preference)')
    const outside = stripBlocks(noComments, '@media (prefers-reduced-motion: no-preference)')
    expect(outside).not.toMatch(/animation|transition|@keyframes/)
  })
  it('runs scroll timelines only inside @supports', () => {
    const outside = stripBlocks(noComments, '@supports (animation-timeline: view())')
    expect(outside).not.toContain('animation-timeline')
    expect(noComments.match(/animation-timeline: view\(\)/g).length).toBeGreaterThanOrEqual(2)
  })
  it('never loops forever, never starts the scroll scene invisible, has no hex colours', () => {
    expect(noComments).not.toContain('infinite')
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b/)
    const kf = noComments.match(/@keyframes m-scroll-rise\s*{\s*from\s*{([^}]*)}/)
    expect(kf).not.toBeNull()
    expect(kf[1]).toMatch(/opacity:\s*0\.35/)
    expect(noComments).toMatch(/var\(--dur-short, 220ms\)/)
    expect(noComments).toMatch(/var\(--dur-long, 420ms\)/)
  })
})
