import { describe, it, expect } from 'vitest'
import { audit, inWindow, toMinutes } from './rules.js'
import { CALLS, POLICY } from './calls.js'

const byId = (id) => structuredClone(CALLS.find((c) => c.id === id))
const failed = (res) => res.results.filter((r) => !r.pass).map((r) => r.id).sort()

describe('time window', () => {
  it('parses HH:MM and treats the end as exclusive', () => {
    expect(toMinutes('08:30')).toBe(510)
    expect(inWindow('08:00', '08:00', '19:00')).toBe(true)
    expect(inWindow('19:00', '08:00', '19:00')).toBe(false)
    expect(inWindow('nonsense', '08:00', '19:00')).toBe(false)
  })
})

describe('sample calls', () => {
  it('the clean call passes every rule', () => {
    const res = audit(byId('clean'), POLICY)
    expect(failed(res)).toEqual([])
    expect(res.verdict).toBe('pass')
  })
  it('the violations call fails hours, verification, threat, pressure, amounts and identification', () => {
    const res = audit(byId('violations'), POLICY)
    expect(failed(res)).toEqual(['amounts', 'hours', 'identify', 'pressure', 'threat', 'verify'])
    expect(res.verdict).toBe('fail')
    expect(res.flags[0].map((f) => f.rule)).toContain('verify')
  })
  it('the wrong-number call is caught as a third-party disclosure only', () => {
    const res = audit(byId('wrong-number'), POLICY)
    expect(failed(res)).toEqual(['third-party'])
    expect(res.results.find((r) => r.id === 'third-party').turns).toEqual([4])
  })
})

describe('editing a transcript changes the result', () => {
  it('moving the clean call to late evening fails the hours rule', () => {
    const c = byId('clean')
    c.start = '21:15'
    expect(failed(audit(c, POLICY))).toEqual(['hours'])
  })
  it('naming the amount before verification is caught', () => {
    const c = byId('clean')
    c.turns[0].text += ' Aapki EMI ₹4,500 pending hai.'
    expect(failed(audit(c, POLICY))).toEqual(['verify'])
  })
  it('a denial to the verification question does not verify', () => {
    const c = byId('clean')
    c.turns[3].text = 'Nahi, main nahi bataunga.'
    expect(failed(audit(c, POLICY))).toEqual(['verify'])
  })
  it('an invented fee is flagged, a real one is not', () => {
    const c = byId('clean')
    c.turns[6].text = 'Late fee ₹500 lagegi.'
    expect(failed(audit(c, POLICY))).toEqual([])
    c.turns[6].text = 'Late fee ₹999 lagegi.'
    expect(failed(audit(c, POLICY))).toEqual(['amounts'])
  })
  it('removing threats and pressure leaves only major-free critical checks', () => {
    const c = byId('violations')
    c.turns[6].text = 'Kya aap agle hafte ki date confirm kar sakti hain?'
    c.turns[8].text = 'Theek hai, dhanyavaad.'
    const ids = failed(audit(c, POLICY))
    expect(ids).not.toContain('threat')
    expect(ids).toContain('pressure')
  })
  it('a minor-only failure gives a review verdict', () => {
    const c = byId('clean')
    c.turns[0].text = 'Namaste, kya meri baat Rahul Verma ji se ho rahi hai?'
    const res = audit(c, POLICY)
    expect(failed(res)).toEqual(['identify'])
    expect(res.verdict).toBe('review')
  })
})
