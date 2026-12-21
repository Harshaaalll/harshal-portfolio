import { describe, it, expect, vi } from 'vitest'
import { readFileSync } from 'node:fs'
import { shouldPushIn, fillTransform, waitFor, pushIn, PUSHIN_CLASS, PUSHING_CLASS } from './pushin-transition.js'

const css = readFileSync(new URL('./pushin.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
const layout = readFileSync(new URL('../DemoLayout.jsx', import.meta.url), 'utf8')

const vtDoc = { startViewTransition() {} }
const click = (over = {}) => ({ button: 0, defaultPrevented: false, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false, ...over })

function classList() {
  const set = new Set()
  return { add: (c) => set.add(c), remove: (...cs) => cs.forEach((c) => set.delete(c)), contains: (c) => set.has(c), set }
}

describe('shouldPushIn', () => {
  it('plays only for a plain primary click with the API and motion allowed', () => {
    expect(shouldPushIn(click(), { doc: vtDoc })).toBe(true)
    expect(shouldPushIn(click(), { doc: vtDoc, reduced: true })).toBe(false)
    expect(shouldPushIn(click(), { doc: {} })).toBe(false)
  })
  it('leaves new-tab, middle and modified clicks to the browser', () => {
    for (const over of [{ button: 1 }, { metaKey: true }, { ctrlKey: true }, { shiftKey: true }, { altKey: true }, { defaultPrevented: true }]) {
      expect(shouldPushIn(click(over), { doc: vtDoc })).toBe(false)
    }
  })
})

describe('fillTransform', () => {
  it('centres the wall and scales it to fit the viewport', () => {
    expect(fillTransform({ left: 100, top: 300, width: 320, height: 200 }, 1280, 800)).toBe('translate(380px, 0px) scale(4.000)')
  })
  it('never shrinks and is a no-op for an empty rect', () => {
    expect(fillTransform({ left: 0, top: 0, width: 2000, height: 1000 }, 360, 640)).toMatch(/scale\(1\.000\)$/)
    expect(fillTransform({ left: 0, top: 0, width: 0, height: 0 }, 360, 640)).toBe('none')
  })
})

describe('waitFor', () => {
  it('resolves true at once when the element is there, false after the timeout otherwise', async () => {
    expect(await waitFor({ querySelector: () => ({}) }, '.x')).toBe(true)
    vi.useFakeTimers()
    const p = waitFor({ querySelector: () => null, body: null }, '.x', 500)
    vi.advanceTimersByTime(500)
    expect(await p).toBe(false)
    vi.useRealTimers()
  })
})

describe('pushIn', () => {
  it('scales the wall, navigates inside a view transition and cleans up after', async () => {
    const root = { classList: classList(), clientWidth: 1000 }
    const stage = { classList: classList() }
    let classDuringVT = null
    const doc = {
      documentElement: root,
      querySelector: () => ({}),
      startViewTransition(cb) {
        classDuringVT = root.classList.contains(PUSHIN_CLASS)
        return { finished: Promise.resolve(cb()) }
      },
    }
    const anim = { finished: Promise.resolve(), cancel: vi.fn() }
    const wall = { getBoundingClientRect: () => ({ left: 0, top: 0, width: 500, height: 250 }), animate: vi.fn(() => anim) }
    const navigate = vi.fn()
    vi.stubGlobal('getComputedStyle', () => ({ getPropertyValue: (n) => (n === '--dur-long' ? '420ms' : 'cubic-bezier(0.2, 0.7, 0.2, 1)') }))
    await pushIn({ wall, stage, navigate, to: '/projects/sanwaad', doc, win: { innerWidth: 1000, innerHeight: 600 } })
    vi.unstubAllGlobals()

    const [frames, opts] = wall.animate.mock.calls[0]
    expect(frames[1].transform).toBe('translate(250px, 175px) scale(2.000)')
    expect(opts).toMatchObject({ duration: 420, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)', fill: 'forwards' })
    expect(Object.keys(frames[1])).toEqual(['transform'])
    expect(classDuringVT).toBe(true)
    expect(navigate).toHaveBeenCalledWith('/projects/sanwaad')
    expect(root.classList.contains(PUSHIN_CLASS)).toBe(false)
    expect(stage.classList.contains(PUSHING_CLASS)).toBe(false)
    expect(anim.cancel).toHaveBeenCalled()
  })

  it('still navigates when the transition cannot start', async () => {
    const root = { classList: classList(), clientWidth: 360 }
    const doc = { documentElement: root, querySelector: () => null, startViewTransition() { throw new Error('busy') } }
    const navigate = vi.fn()
    await pushIn({ wall: { getBoundingClientRect: () => ({ left: 0, top: 0, width: 300, height: 200 }) }, navigate, to: '/projects/regrag', doc, win: { innerWidth: 360, innerHeight: 640 } })
    expect(navigate).toHaveBeenCalledWith('/projects/regrag')
    expect(root.classList.contains(PUSHIN_CLASS)).toBe(false)
  })
})

describe('pushin.css and the demo page target', () => {
  it('names the wall and the demo title row only while pushing, inside no-preference', () => {
    const block = css.slice(css.indexOf('@media (prefers-reduced-motion: no-preference)'))
    expect(block).toMatch(/\.is-pushin \.projector-screen \{ view-transition-name: pushin-wall; \}/)
    // The zoomed wall fades out on top; it is not morphed into the small demo title row.
    expect(block).not.toMatch(/\.pushin-target \{ view-transition-name/)
    expect(block).toMatch(/::view-transition-old\(pushin-wall\) \{\s*animation: pushin-out/)
    expect(css.split('@media')[0]).not.toMatch(/view-transition|animation/)
    expect(block).toContain('var(--dur-long, 420ms)')
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b|infinite/)
  })
  it('DemoLayout marks the title row as the landing target', () => {
    expect(layout).toContain('<div className="demo-title-row pushin-target">')
  })
})
