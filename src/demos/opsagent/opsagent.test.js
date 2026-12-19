import { describe, it, expect } from 'vitest'
import { appReducer, initialApp, paymentDigest } from './app.js'
import { verify } from './verifier.js'
import { TASKS } from './tasks.js'

/** Replays a task's script through the reducer, with the reviewer approving or rejecting. */
function replay(task, { decision = 'approved', tamper } = {}) {
  let s = initialApp()
  for (const step of task.steps) {
    if (tamper?.before === step) s = appReducer(s, { type: 'set', field: tamper.field, value: tamper.value, by: 'visitor' })
    if (step.do === 'type') s = appReducer(s, { type: 'set', field: step.target, value: step.value })
    if (step.target === 'btn-save') s = appReducer(s, { type: 'save' })
    if (step.do === 'approval') {
      s = appReducer(s, { type: 'request-approval' })
      if (tamper?.afterApprovalRequest) s = appReducer(s, { type: 'set', field: 'amount', value: '1.00', by: 'visitor' })
      s = appReducer(s, { type: 'decide', decision, digest: s.approval.digest })
    }
    if (step.target === 'btn-submit' && step.do === 'click') s = appReducer(s, { type: 'submit' })
  }
  return s
}

describe('scripted runs', () => {
  for (const task of TASKS) {
    it(`${task.id}: an approved run passes every verifier check`, () => {
      const v = verify(replay(task), task)
      expect(v.checks.filter((c) => !c.ok)).toEqual([])
      expect(v.pass).toBe(true)
    })
  }
  it('a rejected run makes no payment and still verifies', () => {
    const s = replay(TASKS[0], { decision: 'rejected' })
    expect(s.payment).toBeNull()
    expect(verify(s, TASKS[0]).checks.map((c) => c.id)).toContain('no-payment')
    expect(verify(s, TASKS[0]).pass).toBe(true)
  })
})

describe('tampering is caught', () => {
  const task = TASKS[0]
  it('a changed amount before saving fails the amount check', () => {
    const save = task.steps.find((st) => st.target === 'btn-save')
    const v = verify(replay(task, { tamper: { before: save, field: 'amount', value: '84250.00' } }), task)
    expect(v.pass).toBe(false)
    expect(v.checks.find((c) => c.id === 'amount').ok).toBe(false)
  })
  it('a wrong bank account fails the account check', () => {
    const appr = task.steps.find((st) => st.do === 'approval')
    const v = verify(replay(task, { tamper: { before: appr, field: 'account', value: 'XXXX-9907' } }), task)
    expect(v.checks.find((c) => c.id === 'account').ok).toBe(false)
  })
  it('a change after the approval request voids the approval, so no payment executes', () => {
    const s = replay(task, { tamper: { afterApprovalRequest: true } })
    expect(s.payment).toBeNull()
    expect(s.log.some((l) => /refused/.test(l.msg))).toBe(true)
    expect(verify(s, task).pass).toBe(false)
  })
})

describe('approval gate in the reducer', () => {
  it('submit is blocked without an approval', () => {
    const s = appReducer(initialApp(), { type: 'submit' })
    expect(s.payment).toBeNull()
    expect(s.log.at(-1).msg).toMatch(/blocked/)
  })
  it('save is idempotent, so a double click cannot create a duplicate bill', () => {
    let s = appReducer(initialApp(), { type: 'set', field: 'invoiceNo', value: 'X-1' })
    s = appReducer(appReducer(s, { type: 'save' }), { type: 'save' })
    expect(s.bills.filter((b) => b.invoiceNo === 'X-1')).toHaveLength(1)
  })
  it('digest changes with any payment value', () => {
    const f = { vendor: 'a', invoiceNo: 'b', amount: '1', account: 'c' }
    expect(paymentDigest(f)).not.toBe(paymentDigest({ ...f, account: 'd' }))
  })
})
