import { describe, it, expect } from 'vitest'
import { PRESETS, FEATURES, generate, auc, trainLogistic, predict, runStudy } from './study.js'

describe('auc', () => {
  it('is 1 for perfect ranking, 0.5 for ties, 0 for reversed', () => {
    expect(auc([0.1, 0.2, 0.8, 0.9], [0, 0, 1, 1])).toBe(1)
    expect(auc([0.5, 0.5, 0.5, 0.5], [0, 1, 0, 1])).toBe(0.5)
    expect(auc([0.9, 0.8, 0.2, 0.1], [0, 0, 1, 1])).toBe(0)
  })
})

describe('logistic regression', () => {
  it('learns a separable toy problem', () => {
    const Z = [[-2], [-1], [1], [2]]
    const m = trainLogistic(Z, [0, 0, 1, 1], { epochs: 200 })
    expect(predict(m, [2])).toBeGreaterThan(0.8)
    expect(predict(m, [-2])).toBeLessThan(0.2)
    expect(m.loss[m.loss.length - 1]).toBeLessThan(m.loss[0])
  })
})

describe('study pipeline', () => {
  it('generates deterministic synthetic data', () => {
    const a = generate(PRESETS.attitudes.weights, 50)
    expect(a).toEqual(generate(PRESETS.attitudes.weights, 50))
    expect(a.X[0]).toHaveLength(FEATURES.length)
  })
  it('recovers the factor the generator weighted most', () => {
    const top = (imp) => imp.indexOf(Math.max(...imp))
    const att = runStudy(PRESETS.attitudes.weights)
    expect(FEATURES[top(att.importance)].id).toBe('instrumental')
    expect(att.testAuc).toBeGreaterThan(0.75)
    const dem = runStudy(PRESETS.demographics.weights)
    expect(FEATURES[top(dem.importance)].kind).toBe('demo')
  })
})
