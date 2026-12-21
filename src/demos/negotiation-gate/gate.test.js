import { describe, it, expect } from 'vitest'
import { BORROWER, CALLS } from './calls.js'
import { LADDER, gate, hear, identitySignal, initialState, replySignal, runCall } from './gate.js'

const confirmed = () => hear(initialState(BORROWER), 'Haan ji, main Ravi Kumar bol raha hoon.').state
const TODAY = '2026-11-12'

describe('negotiation gate: identity', () => {
  it('grades identity signals', () => {
    expect(identitySignal('Haan ji, main Ravi Kumar bol raha hoon.', BORROWER)).toBe('strong')
    expect(identitySignal('Haan ji, main Ravi bol raha hoon', BORROWER)).toBe('strong')
    expect(identitySignal('Main bol raha hoon', BORROWER)).toBe('weak')
    expect(identitySignal('Ravi ghar pe nahi hai', BORROWER)).toBe('denied')
    expect(identitySignal('Kaun?', BORROWER)).toBe('none')
  })

  it('refuses every tool before identity is confirmed, and weak signals do not latch', () => {
    let s = hear(initialState(BORROWER), 'Haan bolo, main bol raha hoon.').state
    expect(s.identity).toBe('weak')
    for (const tool of ['offer_amount', 'propose_date', 'state_consequence', 'send_payment_link']) {
      const r = gate(s, { tool, args: { amount: 1500, days: 0, id: 'bureau' } }, TODAY)
      expect(r.decision).toBe('refuse')
      expect(r.rule).toBe('identity')
    }
  })

  it('latches one way', () => {
    const s = hear(confirmed(), 'Ravi ghar pe nahi hai').state
    expect(s.identity).toBe('confirmed')
  })
})

describe('negotiation gate: policy', () => {
  it('quotes the first rung, then concedes one step only after a decline', () => {
    let s = confirmed()
    expect(gate(s, { tool: 'offer_amount', args: { amount: 1200 } }, TODAY).rule).toBe('early-concession')
    s = gate(s, { tool: 'offer_amount', args: { amount: 1500 } }, TODAY).next
    expect(gate(s, { tool: 'offer_amount', args: { amount: 1200 } }, TODAY).decision).toBe('refuse')
    s = hear(s, 'Nahi ho payega').state
    expect(gate(s, { tool: 'offer_amount', args: { amount: 1000 } }, TODAY).rule).toBe('ladder')
    expect(gate(s, { tool: 'offer_amount', args: { amount: 999 } }, TODAY).rule).toBe('ladder')
    s = gate(s, { tool: 'offer_amount', args: { amount: 1200 } }, TODAY).next
    expect(s.step).toBe(1)
    expect(gate(s, { tool: 'offer_amount', args: { amount: 1500 } }, TODAY).rule).toBe('ratchet')
  })

  it('never repeats a consequence', () => {
    let s = confirmed()
    s = gate(s, { tool: 'state_consequence', args: { id: 'overdue' } }, TODAY).next
    expect(gate(s, { tool: 'state_consequence', args: { id: 'overdue' } }, TODAY).rule).toBe('no-repeat')
    expect(gate(s, { tool: 'state_consequence', args: { id: 'bureau' } }, TODAY).decision).toBe('approve')
  })

  it('keeps dates on the ladder and inside the month', () => {
    const s = confirmed()
    expect(gate(s, { tool: 'propose_date', args: { days: 2 } }, '2026-11-27').decision).toBe('approve')
    expect(gate(s, { tool: 'propose_date', args: { days: 2 } }, '2026-11-29').rule).toBe('month-end')
    expect(gate(s, { tool: 'propose_date', args: { days: 5 } }, TODAY).rule).toBe('date-ladder')
  })

  it('sends a link only for the agreed figure, then holds', () => {
    let s = confirmed()
    expect(gate(s, { tool: 'send_payment_link', args: { amount: 1500 } }, TODAY).decision).toBe('refuse')
    s = gate(s, { tool: 'offer_amount', args: { amount: 1500 } }, TODAY).next
    s = hear(s, 'Theek hai, kar dunga').state
    expect(s.agreed).toBe(LADDER[0])
    expect(gate(s, { tool: 'send_payment_link', args: { amount: 1200 } }, TODAY).decision).toBe('refuse')
    s = gate(s, { tool: 'send_payment_link', args: { amount: 1500 } }, TODAY).next
    expect(gate(s, { tool: 'offer_amount', args: { amount: 1200 } }, TODAY).rule).toBe('post-link-hold')
  })

  it('reads replies', () => {
    expect(replySignal('Itna abhi nahi ho payega')).toBe('declines')
    expect(replySignal('Theek hai, 1200 de dunga')).toBe('agrees')
  })
})

describe('negotiation gate: scripted calls', () => {
  for (const call of CALLS) {
    it(`${call.id}: every scripted proposal gets the expected live decision`, () => {
      const events = runCall(call, BORROWER)
      for (const [i, e] of events.entries()) {
        if (e.turn.who !== 'agent') continue
        expect(e.result.decision, `turn ${i + 1}: ${e.result.reason}`).toBe(e.turn.expect)
        if (e.turn.expect === 'approve') expect(e.turn.say, `turn ${i + 1} needs prepared phrasing`).toBeTruthy()
      }
    })
  }
})
