import { describe, it, expect } from 'vitest'
import { PRODUCTS, FLAGS, test as t, isEol, sourced, missingValue } from './catalog.js'
import { search, ranking, parseBasis, basisConflict, compare } from './search.js'
import { QUESTIONS } from './questions.js'

const names = (xs) => xs.map((e) => e.p.name)
const q = (id) => QUESTIONS.find((x) => x.id === id)

describe('shipped data', () => {
  it('has the 20 products, each with a source file and sourced values', () => {
    expect(PRODUCTS).toHaveLength(20)
    for (const p of PRODUCTS) {
      expect(p.file).toMatch(/\.pdf$/)
      for (const f of Object.keys(p.v)) expect(p.src[f]?.p, `${p.name} ${f}`).toBeGreaterThan(0)
    }
    expect(FLAGS.length).toBeGreaterThan(0)
  })
  it('every derived value carries its rule', () => {
    for (const p of PRODUCTS) for (const f of Object.keys(p.v)) if (p.src[f].t === 'derived') expect(sourced(p, f).rule, `${p.name} ${f}`).toBeTruthy()
  })
})

describe('filter operators', () => {
  it('compares numbers, text and booleans like catalog_api._test', () => {
    expect(t(-25, 'lte', -20)).toBe(true)
    expect(t('Fanless', 'eq', 'fanless')).toBe(true)
    expect(t('Fan/Fanless', 'eq', 'Fanless')).toBe(false)
    expect(t('Yes', 'eq', true)).toBe(true)
    expect(t('EN50155', 'contains', 'EN 50155')).toBe(true)
    expect(t('5G', 'in', ['5G', '4G/LTE'])).toBe(true)
    expect(() => t('abc', 'gt', 3)).toThrow()
  })
})

describe('search, matching the recorded query 3', () => {
  it('customer mode: one match, one partial, Blox excluded, one end-of-life product counted, not named', () => {
    const r = search({ ...q('q3').query, mode: 'customer', limit: 20 })
    expect(names(r.matches)).toEqual(['EAC-2100'])
    expect(names(r.partials)).toEqual(['AIB-MN33-S1'])
    expect(r.partials[0].unknown[0]).toMatchObject({ field: 'cooling', status: 'not_stated' })
    expect(names(r.excluded)).toEqual(['Blox - MX1010-1'])
    expect(r.eolHidden).toBe(1)
    expect(JSON.stringify(names([...r.matches, ...r.partials, ...r.excluded]))).not.toMatch(/reComputer|NRU/)
  })
  it('Sales mode: the same query lists the EOL products, one as a conditional match', () => {
    const r = search({ ...q('q3').query, mode: 'sales', limit: 20 })
    expect(names(r.matches).sort()).toEqual(['EAC-2100', 'reComputer Industrial J2012'])
    expect(r.matches.find((e) => e.eol).matchType).toBe('conditional match')
    expect(names(r.excluded).sort()).toEqual(['Blox - MX1010-1', 'NRU-120S'])
    expect(r.eolHidden).toBeNull()
  })
  it('an excluded row keeps the failing value with its page', () => {
    const r = search({ ...q('q3').query, mode: 'customer' })
    const f = r.excluded[0].failed[0]
    expect(f).toMatchObject({ field: 'cellular', value: '4G/LTE' })
    expect(f.page).toBeGreaterThan(0)
  })
})

describe('power budget and ranking, matching the recorded query 4', () => {
  const r = search({ ...q('q4').query, mode: 'customer', limit: 20 })
  it('ranks Jetson T4000 first and excludes the 130 W products', () => {
    expect(r.ranking.comparable).toBe(true)
    expect(r.ranking.order.slice(0, 3)).toEqual(['Jetson T4000', 'Jetson AGX Orin 64GB', 'Jetson AGX Orin Industrial'])
    expect(names(r.excluded).sort()).toEqual(['IGX T5000', 'IGX Thor Developer Kit Mini', 'Jetson AGX Thor T5000'])
    expect(r.eolHidden).toBe(2)
  })
  it('tests the base value and shows the Super twin beside it', () => {
    const nano = r.matches.find((e) => e.p.name === 'Jetson Orin Nano 8GB')
    const c = nano.checks.find((x) => x.field === 'power_max_w')
    expect(c.pass).toBe(true)
    expect(c.superMode.value).toBe(25)
  })
  it('a missing power envelope is partial, with the system max shown for context only', () => {
    const aib = search({ requirements: [{ field: 'power_max_w', op: 'lte', value: 75 }] }).partials.find((e) => e.p.name === 'AIB-MN33-S1')
    expect(aib.unknown[0].related.value).toBe(78)
  })
  it('flags base-passes-but-Super-fails', () => {
    const s = search({ requirements: [{ field: 'power_max_w', op: 'lte', value: 20 }], limit: 20 })
    const nano = s.matches.find((e) => e.p.name === 'Jetson Orin Nano 8GB')
    expect(nano.checks[0].superMode.flag).toMatch(/Super mode does not/)
  })
})

describe('comparability of AI performance', () => {
  it('parses a basis part by part and finds conflicts only on stated parts', () => {
    expect(parseBasis('INT8 TOPS (sparse, Base)')).toEqual({ precision: 'INT8', sparsity: 'sparse' })
    expect(basisConflict(parseBasis('INT8 TOPS (sparse)'), parseBasis('INT8 TOPS'))).toBeNull()
    expect(basisConflict(parseBasis('INT8 TOPS (sparse)'), parseBasis('INT8 TOPS (dense)'))).toBe('sparsity')
  })
  it('does not rank a sparse figure against a dense one', () => {
    const ps = PRODUCTS.filter((p) => ['Jetson AGX Orin 32GB', 'NRU-120S'].includes(p.name))
    const r = ranking(ps, 'ai_perf_tops')
    expect(r.comparable).toBe(false)
    expect(r.order).toBeUndefined()
  })
})

describe('missing values and compare', () => {
  it('a missing value is "not stated" unless the summary mentions it', () => {
    const eac = PRODUCTS.find((p) => p.name === 'EAC-2100')
    expect(missingValue(eac, 'wifi_bluetooth').status).toBe('not_stated')
  })
  it('compare marks one-sided fields as not compared', () => {
    const c = compare(['Jetson AGX Orin 64GB', 'Jetson AGX Orin Industrial'])
    expect(c.rows.find((r) => r.field === 'memory_gb').same).toBe('same')
    expect(c.rows.find((r) => r.field === 'power_max_w').same).toBe('different')
    expect(c.rows.every((r) => ['same', 'different', 'not compared'].includes(r.same))).toBe(true)
  })
  it('knows which products are end of life', () => {
    expect(PRODUCTS.filter(isEol).map((p) => p.name).sort()).toEqual(['Jetson TX2', 'NRU-120S', 'reComputer Industrial J2012'])
  })
})
