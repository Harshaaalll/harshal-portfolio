import { describe, it, expect } from 'vitest'
import { triage, proposeAction, validate, extractAmounts } from './triage.js'
import { gateReducer, initialGate, digest } from './gate.js'
import { SAMPLES, POLICIES } from './data.js'
import { buildIndex, search } from './bm25.js'

const sample = (id) => SAMPLES.find((s) => s.id === id)

describe('triage', () => {
  it('classifies the samples', () => {
    expect(triage(sample('double-debit').text)).toMatchObject({ author: 'customer', urgency: 'high', category: { id: 'failed' }, txn: 'TXN-2041' })
    expect(triage(sample('fraud').text)).toMatchObject({ category: { id: 'fraud' }, urgency: 'high' })
    expect(triage(sample('service').text)).toMatchObject({ category: { id: 'service' }, urgency: 'medium' })
    expect(triage(sample('troll').text)).toMatchObject({ author: 'troll', urgency: 'low' })
  })
  it('flags link-heavy posts as bots', () => {
    expect(triage('win now http://a.x http://b.y').author).toBe('bot')
  })
  it('parses rupee amounts with commas', () => {
    expect(extractAmounts('paid ₹2,400 and Rs. 50')).toEqual([2400, 50])
  })
})

describe('action proposal and validation', () => {
  it('proposes a refund for a duplicate debit that passes every check', () => {
    const t = triage(sample('double-debit').text)
    const a = proposeAction(t)
    expect(a).toMatchObject({ type: 'refund', txn: 'TXN-2041', amount: 2400, account: 'SB-1187' })
    expect(validate(a, t.category.id).ok).toBe(true)
  })
  it('proposes nothing for a service complaint', () => {
    expect(proposeAction(triage(sample('service').text))).toBeNull()
  })
  it('fails validation when the amount exceeds the ledger', () => {
    const a = { type: 'refund', txn: 'TXN-2041', account: 'SB-1187', amount: 9999 }
    const v = validate(a, 'failed')
    expect(v.ok).toBe(false)
    expect(v.checks.find((c) => c.id === 'amount').ok).toBe(false)
  })
  it('fails validation for unknown or already refunded transactions', () => {
    expect(validate({ type: 'refund', txn: 'TXN-0000', amount: 10 }, 'failed').ok).toBe(false)
    expect(validate({ type: 'fee_waiver', txn: 'TXN-1150', amount: 590 }, 'fee').ok).toBe(false)
  })
  it('warns, but does not fail, above the reviewer cap', () => {
    const t = triage(sample('fraud').text)
    const v = validate(proposeAction(t), t.category.id)
    expect(v.ok).toBe(true)
    expect(v.checks.find((c) => c.id === 'cap').warn).toBe(true)
  })
})

describe('approval gate state machine', () => {
  const action = { type: 'refund', txn: 'TXN-2041', account: 'SB-1187', amount: 2400 }
  const held = gateReducer(initialGate, { type: 'REQUEST', action, valid: true, at: 1 })

  it('holds a money action until approved', () => {
    expect(held.status).toBe('awaiting')
    const done = gateReducer(held, { type: 'APPROVE', digest: held.digest, at: 2 })
    expect(done.status).toBe('executed')
    expect(done.log).toHaveLength(2)
  })
  it('skips the gate when there is no action', () => {
    expect(gateReducer(initialGate, { type: 'REQUEST', action: null, at: 1 }).status).toBe('no_action')
  })
  it('rejecting moves no money and blocks later approval', () => {
    const r = gateReducer(held, { type: 'REJECT', at: 2 })
    expect(r.status).toBe('rejected')
    expect(gateReducer(r, { type: 'APPROVE', digest: held.digest, at: 3 }).status).toBe('rejected')
  })
  it('an approval for old arguments is refused after an edit', () => {
    const edited = gateReducer(held, { type: 'EDIT', amount: 2000, valid: true, at: 2 })
    expect(edited.digest).not.toBe(held.digest)
    const stale = gateReducer(edited, { type: 'APPROVE', digest: held.digest, at: 3 })
    expect(stale.status).toBe('awaiting')
    expect(stale.log.at(-1).msg).toMatch(/refused/)
  })
  it('the executor refuses when validation fails', () => {
    const bad = gateReducer(initialGate, { type: 'REQUEST', action: { ...action, amount: 9999 }, valid: false, at: 1 })
    expect(gateReducer(bad, { type: 'APPROVE', digest: bad.digest, at: 2 }).status).toBe('blocked')
  })
  it('digest is stable and argument-sensitive', () => {
    expect(digest(action)).toBe(digest({ ...action }))
    expect(digest(action)).not.toBe(digest({ ...action, amount: 2401 }))
  })
})

describe('policy retrieval', () => {
  const idx = buildIndex(POLICIES)
  it('finds the right policy for each sample', () => {
    expect(search(idx, sample('double-debit').text)[0].doc.id).toBe('POL-01')
    expect(search(idx, sample('fraud').text)[0].doc.id).toBe('POL-02')
    expect(search(idx, sample('service').text)[0].doc.id).toBe('POL-04')
  })
})
