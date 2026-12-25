import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { renderToString } from 'react-dom/server'
import { createElement as h } from 'react'
import { MemoryRouter } from 'react-router-dom'
import { boxWidth, cover, figureFont, Pile, puffedFromMask, resetChance } from './shapes.js'
import { aimAt, createSim, cssColorToVec3, fitZoom, isSettled, lightness, matchPlaces, orderKeys, stepSim } from './grainsEngine.js'
import MetricGrains, { grainsGate } from './MetricGrains.jsx'
import StartHere from '../motion/StartHere.jsx'

/** A W x H RGBA mask with a filled rectangle. */
function rectMask(W, H, [x0, y0, x1, y1]) {
  const ink = new Uint8Array(W * H * 4)
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) ink[(y * W + x) * 4 + 3] = 255
  return ink
}

describe('shapes', () => {
  it('puts every grain down, centred and inside the box it was asked to fit', () => {
    resetChance()
    const shape = puffedFromMask(2000, rectMask(120, 60, [20, 10, 100, 50]), 120, 60, { wide: 4, tall: 1.5 })
    expect(shape.p).toHaveLength(6000)
    expect(shape.size.every((s) => s > 0)).toBe(true)
    let [minX, maxX] = [Infinity, -Infinity]
    for (let i = 0; i < 2000; i++) {
      minX = Math.min(minX, shape.p[i * 3])
      maxX = Math.max(maxX, shape.p[i * 3])
    }
    // 80 x 40 px fits 4 x 1.5 by height (1.5 / 40 per px): 3 wide; the spill reaches a little past it.
    expect(maxX).toBeLessThan(1.5 * 1.06 + 0.01)
    expect(Math.abs(minX + maxX)).toBeLessThan(0.1)
    expect(shape.halfH).toBeGreaterThan(0.7)
    expect(shape.halfW).toBeGreaterThan(1.4)
  })
  it('an empty mask still gives a full shape (a spill), never a crash', () => {
    const shape = puffedFromMask(300, new Uint8Array(40 * 20 * 4), 40, 20)
    expect(shape.size.every((s) => s > 0)).toBe(true)
  })
  it('every grain lies on a unit way', () => {
    const pile = new Pile(50)
    for (let i = 0; i < 20; i++) pile.put([i, 0, 0], [0, 0, 1], 0.1)
    const { a } = pile.spill(0.05)
    for (let i = 0; i < 50; i++) expect(Math.hypot(a[i * 3], a[i * 3 + 1], a[i * 3 + 2])).toBeCloseTo(1, 4)
  })
  it('widens the drawing box for long values and draws in the site font', () => {
    expect(boxWidth(400)).toBe(1200)
    expect(boxWidth(1600)).toBe(1720)
    expect(figureFont("'Inter Variable', sans-serif", 400)).toBe("600 400px 'Inter Variable', sans-serif")
    expect(cover(1, 100)).toBeCloseTo(0.102, 3)
    const tokens = readFileSync(new URL('../../styles/tokens.css', import.meta.url), 'utf8')
    expect(tokens).toMatch(/--font-sans:/)
  })
})

describe('matching and springs', () => {
  const points = (list) => new Float32Array(list.flat())
  it('sorts by a band of x, then y, and keeps each index once', () => {
    const p = points([[1, 0, 0], [-1, 0, 0], [0, 0.5, 0], [0, -0.5, 0]])
    const order = [...orderKeys(p, 4)].map((k) => k % 65536)
    expect(order).toEqual([1, 3, 2, 0])
  })
  it('sends each grain to the place nearest its own rank, every place used once', () => {
    const from = points([[-2, 0, 0], [2, 0, 0], [0, 0, 0]])
    const to = points([[1.9, 0.1, 0], [-1.9, 0.1, 0], [0.1, 0, 0]])
    const match = matchPlaces(from, to, 3)
    expect([...match]).toEqual([1, 0, 2])
    expect(new Set(match).size).toBe(3)
  })
  it('settles on the shape with no idle motion, and a pointer pushes grains off the line', () => {
    resetChance()
    const shape = puffedFromMask(400, rectMask(60, 30, [10, 5, 50, 25]), 60, 30, { wide: 2, tall: 1 })
    const sim = createSim(400)
    aimAt(sim, shape, 0.2)
    let state = stepSim(sim, 0.016)
    expect(isSettled(state)).toBe(false)
    for (let t = 0; t < 600 && !isSettled(state); t++) state = stepSim(sim, 0.016)
    expect(isSettled(state)).toBe(true)
    let off = 0
    for (let i = 0; i < 400 * 3; i++) off = Math.max(off, Math.abs(sim.p[i] - sim.aim.p[i]))
    expect(off).toBeLessThan(0.01)
    // A ray straight down the z axis through the middle.
    const before = sim.p.slice()
    stepSim(sim, 0.016, [0, 0, 5, 0, 0, -1], 0.3)
    let moved = 0
    for (let i = 0; i < 400; i++) {
      const r = Math.hypot(before[i * 3], before[i * 3 + 1])
      if (r < 0.2) moved = Math.max(moved, Math.hypot(sim.p[i * 3], sim.p[i * 3 + 1]) - r)
    }
    expect(moved).toBeGreaterThan(0)
  })
  it('fits wide figures by width and short ones by height', () => {
    expect(fitZoom({ halfW: 0.5, halfH: 0.7 }, 4)).toBeCloseTo(0.75 / 0.8, 5)
    expect(fitZoom({ halfW: 4, halfH: 0.7 }, 3)).toBeCloseTo(4.05 / (3 * 0.94), 5)
  })
})

describe('colours from tokens', () => {
  it('reads hex and rgb, and tells dark pages from light ones', () => {
    expect(cssColorToVec3(' #ffffff')).toEqual([1, 1, 1])
    expect(cssColorToVec3('#000')).toEqual([0, 0, 0])
    expect(cssColorToVec3('rgb(255, 0, 0)')).toEqual([1, 0, 0])
    expect(cssColorToVec3('var(--x)')).toBeNull()
    expect(lightness(cssColorToVec3('#0f1418'))).toBeLessThan(0.5)
    expect(lightness(cssColorToVec3('#f4f7f8'))).toBeGreaterThan(0.5)
  })
})

describe('MetricGrains', () => {
  it('server-renders an empty box: no canvas, no label, nothing heavy', () => {
    const html = renderToString(h(MetricGrains, { value: '49', label: 'live-call defects fixed' }))
    expect(html).toBe('<div class="metric-grains"></div>')
  })
  it('the gate says no without a window', () => {
    expect(grainsGate(undefined).ok).toBe(false)
  })
  it('Start here mounts it in the head only with a stage, and never loads the engine eagerly', () => {
    const withStage = renderToString(h(MemoryRouter, null, h(StartHere, { stage: () => null })))
    expect(withStage).toContain('class="section-head start-head has-stage"')
    expect(withStage).toContain('<div class="metric-grains"></div>')
    const without = renderToString(h(MemoryRouter, null, h(StartHere, {})))
    expect(without).not.toContain('metric-grains')
    const src = readFileSync(new URL('./MetricGrains.jsx', import.meta.url), 'utf8')
    expect(src).not.toMatch(/^import[^\n]*grainsEngine/m)
    expect(src).toMatch(/import\('\.\/grainsEngine\.js'\)/)
  })
})
