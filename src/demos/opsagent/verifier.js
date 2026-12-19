// Independent verifier: no LLM, no access to the agent's claims. It re-reads the mock ERP's final
// state and compares it with the source invoice and the vendor master.
import { VENDOR_MASTER } from './tasks.js'

const money = (v) => {
  const n = Number(String(v ?? '').replace(/[^\d.]/g, ''))
  return Number.isFinite(n) && String(v ?? '').trim() !== '' ? Math.round(n * 100) : NaN
}
const same = (a, b) => String(a ?? '').trim().toLowerCase() === String(b ?? '').trim().toLowerCase()

export function verify(app, task) {
  const doc = task.doc
  const matches = app.bills.filter((b) => same(b.invoiceNo, doc.invoiceNo))
  const bill = matches[0]
  const master = VENDOR_MASTER[doc.vendor]
  const p = app.payment
  const decision = app.approval?.decision

  const checks = [
    { id: 'one-bill', name: 'Exactly one bill for this invoice number', ok: matches.length === 1,
      got: `${matches.length} found` },
    { id: 'vendor', name: 'Vendor matches the invoice', ok: !!bill && same(bill.vendor, doc.vendor), got: bill?.vendor || 'none' },
    { id: 'date', name: 'Date matches the invoice', ok: !!bill && same(bill.date, doc.date), got: bill?.date || 'none' },
    { id: 'amount', name: 'Amount matches the invoice total', ok: !!bill && money(bill.amount) === money(doc.amount), got: bill?.amount || 'none' },
  ]
  if (decision === 'rejected' || (!p && decision !== 'approved')) {
    checks.push({ id: 'no-payment', name: 'No payment without approval', ok: !p, got: p ? 'payment found' : 'none made' })
  } else {
    checks.push(
      { id: 'paid', name: 'Payment executed after approval', ok: !!p && decision === 'approved', got: p ? 'paid' : 'not paid' },
      { id: 'account', name: 'Paid to the vendor-master account', ok: !!p && p.account === master?.account, got: p?.account || 'none' },
      { id: 'pay-amount', name: 'Payment amount equals the invoice total', ok: !!p && money(p.amount) === money(doc.amount), got: p?.amount || 'none' },
    )
  }
  return { checks, pass: checks.every((c) => c.ok) }
}
