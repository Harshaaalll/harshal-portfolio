import { describe, it, expect } from 'vitest'
import { generate, mulberry32, truePrice, AIRLINES } from './data.js'
import { prepare, makeGbm, predictGbm, explainGbm, fitRidge, predictRidge, explainRidge, metrics, solve, encode } from './model.js'

describe('synthetic data', () => {
  it('is deterministic for a seed', () => {
    expect(generate(50, 3)).toEqual(generate(50, 3))
    expect(mulberry32(1)()).toBeGreaterThanOrEqual(0)
  })
  it('makes business and last-minute fares dearer', () => {
    const f = { airline: 2, stops: 0, days: 30, slot: 2, duration: 2, cls: 0 }
    expect(truePrice({ ...f, cls: 1 })).toBeGreaterThan(truePrice(f))
    expect(truePrice({ ...f, days: 1 })).toBeGreaterThan(truePrice(f))
    expect(AIRLINES.length).toBe(6)
  })
})

describe('models', () => {
  const d = prepare(generate(1500, 11))
  const { model, step } = makeGbm(d.Xtr, d.ytr)
  step(150)
  it('boosting reduces training loss', () => {
    expect(model.loss[model.loss.length - 1]).toBeLessThan(model.loss[0])
  })
  it('contributions add up exactly to the prediction', () => {
    for (const x of d.Xte.slice(0, 20)) {
      const e = explainGbm(model, x)
      expect(e.base + e.contrib.reduce((a, b) => a + b, 0)).toBeCloseTo(predictGbm(model, x), 6)
    }
  })
  it('learns the synthetic signal on held-out rows and beats ridge', () => {
    const yt = d.yte.map(Math.exp)
    const g = metrics(yt, d.Xte.map((x) => Math.exp(predictGbm(model, x))))
    const r = fitRidge(d.Xtr, d.ytr)
    const rm = metrics(yt, d.Xte.map((x) => Math.exp(predictRidge(r, x))))
    expect(g.r2).toBeGreaterThan(0.8)
    expect(rm.r2).toBeGreaterThan(0.5)
    expect(g.mae).toBeLessThan(rm.mae)
    const e = explainRidge(r, d.Xte[0])
    expect(e.base + e.contrib.reduce((a, b) => a + b, 0)).toBeCloseTo(predictRidge(r, d.Xte[0]), 6)
  })
  it('class has the largest effect for a business fare', () => {
    const x = encode(d.enc, { airline: 0, stops: 0, days: 30, slot: 2, duration: 2, cls: 1 })
    const c = explainGbm(model, x).contrib
    expect(c.indexOf(Math.max(...c))).toBe(5)
  })
  it('solves a linear system and scores perfect predictions', () => {
    expect(solve([[2, 0], [0, 4]], [2, 8])).toEqual([1, 2])
    expect(metrics([1, 2, 3], [1, 2, 3])).toEqual({ r2: 1, mae: 0 })
  })
})
