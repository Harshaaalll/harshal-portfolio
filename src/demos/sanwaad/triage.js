// Rule-based triage, action proposal and validation. Pure functions.
import { LEDGER, CAPS } from './data.js'

const CATS = [
  { id: 'fraud', name: 'Unauthorised transaction', re: /did not make|didn'?t make|unauthori[sz]ed|fraud|otp|scam call|not me/i },
  { id: 'failed', name: 'Failed or duplicate debit', re: /twice|double|duplicate|debited|deducted|failed|not received|money stuck/i },
  { id: 'fee', name: 'Fee or charge dispute', re: /\bfee\b|charge[ds]?\b|penalty|commission/i },
  { id: 'loan', name: 'Loan or EMI request', re: /\bemi\b|\bloan\b|restructur|moratorium/i },
  { id: 'service', name: 'Service or staff conduct', re: /rude|staff|branch|wait(ed|ing)|queue|behaviou?r/i },
]
const URGENT = /urgent|today|tomorrow|rent|salary|medical|hospital|immediately|block/i
const INSULT = /scam|worst|cheat|fraud bank|useless|pathetic/i

export function extractAmounts(text) {
  return [...text.matchAll(/(?:₹|rs\.?|inr)\s?([\d,]+)/gi)].map((m) => Number(m[1].replace(/,/g, '')))
}
export function extractTxn(text) {
  return text.match(/TXN-\d+/i)?.[0].toUpperCase() || null
}

/** Classify author type, category and urgency, with the reasons that fired. */
export function triage(text) {
  const reasons = []
  const txn = extractTxn(text)
  const amounts = extractAmounts(text)
  const letters = text.replace(/[^a-z]/gi, '')
  const caps = letters.length ? letters.replace(/[^A-Z]/g, '').length / letters.length : 0
  const links = (text.match(/https?:\/\//g) || []).length

  let author = 'customer'
  if (links >= 2) { author = 'bot'; reasons.push('Several links: looks automated.') }
  else if (!txn && !amounts.length && (INSULT.test(text) || caps > 0.6)) {
    author = 'troll'
    reasons.push('Insults or shouting with no account specifics.')
  } else reasons.push(txn || amounts.length ? 'Mentions a transaction or amount: likely a real customer.' : 'Specific, civil complaint: treated as a customer.')

  let category = { id: 'general', name: 'General feedback' }
  if (author === 'customer') {
    const hit = CATS.find((c) => c.re.test(text))
    if (hit) {
      category = hit
      reasons.push(`Category "${hit.name}": matched "${text.match(hit.re)[0]}".`)
    }
  } else category = { id: 'public', name: 'Public post, no account action' }

  let urgency = 'low'
  if (category.id === 'fraud') { urgency = 'high'; reasons.push('Fraud reports are always high urgency.') }
  else if (author === 'customer' && URGENT.test(text)) { urgency = 'high'; reasons.push(`Urgency cue: "${text.match(URGENT)[0]}".`) }
  else if (author === 'customer' && category.id !== 'general') urgency = 'medium'

  return { author, category, urgency, reasons, txn, amounts }
}

const ACTION_FOR = { failed: 'refund', fraud: 'temporary_credit', fee: 'fee_waiver' }
export const ACTION_LABEL = { refund: 'Refund', temporary_credit: 'Temporary credit', fee_waiver: 'Fee waiver' }

/** The "model suggests" step: propose a money action, or null when none applies. */
export function proposeAction(t) {
  const type = ACTION_FOR[t.category.id]
  if (!type) return null
  const row = LEDGER.find((r) => r.txn === t.txn)
  return { type, txn: t.txn, account: row?.account || null, amount: t.amounts[0] ?? row?.amount ?? 0 }
}

/** The "code verifies" step: named checks against the mock ledger and policy caps. */
export function validate(action, categoryId) {
  const row = LEDGER.find((r) => r.txn === action.txn)
  const checks = [
    { id: 'ledger', name: 'Transaction exists in the ledger', ok: !!row },
    { id: 'amount', name: 'Amount does not exceed the ledger amount', ok: !!row && action.amount > 0 && action.amount <= row.amount },
    { id: 'not-refunded', name: 'Not already refunded', ok: !!row && !row.refunded },
    { id: 'type', name: 'Action type allowed for this category', ok: ACTION_FOR[categoryId] === action.type },
  ]
  const overCap = action.amount > (CAPS[action.type] ?? 0)
  checks.push({ id: 'cap', name: 'Within the reviewer\'s limit', ok: !overCap, warn: overCap, note: overCap ? 'Needs a senior approver' : '' })
  return { checks, ok: checks.every((c) => c.ok || c.warn) }
}
